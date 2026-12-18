// Scrollfilm V1 bis V3: ein durchgehender Film als Bildfolge (Gleisfeld bis zum
// stehenden Zug), zerspringender Claim, auf dem gehaltenen letzten Bild der
// Wegweiser. Wird vom Controller erst nach dem LCP geladen (eigener Baustein).
//
// Das Anheften macht CSS (`position: sticky` in einem vorab hohen Abschnitt):
// die Strecke ist damit schon im ersten Layout reserviert, nichts rutscht nach.
// ScrollTrigger liefert nur den Fortschritt für die Zeitleiste.
import { SplitText } from 'gsap/SplitText';
import {
  KACHEL_EINFLUG,
  SCRUB_SEKUNDEN,
  ZEITPLAN,
  einflugStart,
  filmErlaubt,
  filmBildAnteil,
  kachelnStehenAb,
  linieZurKachel,
  gleicheHerkunft,
  sparmodusAktiv,
  waehleVariante,
} from './logik.js';
import { erstellePlayer } from './player.js';

const ZEIT = ZEITPLAN;
const WEGWEISER_SICHTBAR = ZEITPLAN.wegweiserSichtbar;

function leseNetz() {
  const verbindung = navigator.connection || {};
  return {
    saveData: verbindung.saveData,
    effectiveType: verbindung.effectiveType,
    deviceMemory: navigator.deviceMemory,
  };
}

async function ladeManifest(adresse) {
  const antwort = await fetch(adresse, { credentials: 'same-origin' });
  if (!antwort.ok) throw new Error(`Manifest nicht ladbar (${antwort.status}): ${adresse}`);
  return antwort.json();
}

/** Poster nur dann umsetzen, wenn das Manifest ein anderes nennt als das HTML. */
function gleichePoster(buehne, manifest, basis) {
  const poster = manifest.poster;
  const bild = buehne.querySelector('[data-film-poster]');
  if (!poster || !poster.datei || !bild) return;
  const setze = (element, attribut, datei, masse) => {
    // Auch das Poster kommt nur von der eigenen Herkunft.
    const ziel = gleicheHerkunft(datei, basis);
    if (!ziel) return;
    if (new URL(element.getAttribute(attribut) || '', document.baseURI).href === ziel) return;
    element.setAttribute(attribut, ziel);
    if (masse.breite && masse.hoehe) {
      element.setAttribute('width', masse.breite);
      element.setAttribute('height', masse.hoehe);
    }
  };
  const quelle = buehne.querySelector('[data-film-poster-mobil]');
  if (quelle && poster.mobil && poster.mobil.datei) setze(quelle, 'srcset', poster.mobil.datei, poster.mobil);
  setze(bild, 'src', poster.datei, poster);
}

export async function init(element, { gsap, ScrollTrigger, umgebung, abgebrochen }) {
  if (!filmErlaubt({ reduzierteBewegung: umgebung.reduziert })) return {};

  const buehne = element.querySelector('[data-film-buehne]');
  const canvas = element.querySelector('[data-film-canvas]');
  const claim = element.querySelector('[data-film-claim]');
  const unterzeile = element.querySelector('[data-film-unterzeile]');
  const halt = element.querySelector('[data-film-halt]');
  // Die Clip-Ebenen der Kamerafahrten liegen deckungsgleich über der Zeichenfläche.
  const clips = Array.from(element.querySelectorAll('[data-wegweiser-clip], [data-wegweiser-clip-rueck]'));
  // Ebenso das Standbild der Szene (es trägt sie, bis das letzte Filmbild geladen ist).
  const standbild = element.querySelector('[data-wegweiser-kamera] img');
  const kacheln = Array.from(element.querySelectorAll('[data-film-kachel]'));
  const adresse = element.dataset.folge;
  if (!buehne || !canvas || !adresse) throw new Error('Scrollfilm: Bühne, Zeichenfläche oder data-folge fehlt');

  const klebekante = () => parseFloat(getComputedStyle(buehne).top) || 0;
  let player = null;
  let split = null;
  let kontext = null;
  let beobachter = null;
  let zeitleiste = null;
  let einflug = null; // T-024: Einflug der Kacheln, läuft nach der Uhr
  let richteLinien = null; // T-028: legt die Enden der Kachel-Linien an die Kacheln
  // Solange die Kacheln fliegen, ruht ihre CSS-Transition (Klasse am Halt): sonst zöge sie jeder
  // Bewegung der Zeitleiste 240 ms hinterher und der Einflug wirkte verwaschen.
  const setzeFlug = (an) => halt && halt.classList.toggle('wegweiser--fliegt', an);
  // Am Ziel gehören transform, clip-path und Deckkraft wieder dem CSS (Überfahren, Fokus).
  const lande = () => {
    gsap.set(kacheln, { clearProps: 'transform,clipPath,opacity,pointerEvents' });
    setzeFlug(false);
  };
  let haltDa = false;
  // Kleiner Abzug: die geglättete Zeitleiste kommt nur fast an ihrem Ziel an.
  const klickbarAb = kachelnStehenAb(kacheln.length) - 0.002;

  try {
    const basis = gleicheHerkunft(adresse, document.baseURI);
    if (!basis) throw new Error('Scrollfilm: Manifest muss von derselben Herkunft kommen');
    const manifest = await ladeManifest(basis);
    // Inzwischen abgebaut (Wechsel Handy/Desktop): nichts mehr anlegen.
    if (abgebrochen && abgebrochen()) return {};
    const variante = waehleVariante(manifest, { mobil: umgebung.mobil });
    gleichePoster(buehne, manifest, basis);

    const sparmodus = sparmodusAktiv(leseNetz());
    element.dataset.filmVariante = variante.name;
    element.dataset.filmSparmodus = sparmodus ? 'an' : 'aus';

    player = erstellePlayer({
      canvas,
      variante,
      basis,
      sparmodus,
      // Erst wenn ein Bild gemalt ist, legt sich die Zeichenfläche über das Poster.
      beiErstemBild: () => element.classList.add('film--bereit'),
      // Steht das letzte Filmbild, ist es die Zug-Szene: das Standbild darunter
      // wird dann nicht mehr gebraucht (CSS blendet es aus).
      beiZeichnung: (index) => element.classList.toggle('film--endbild', index === variante.anzahl - 1),
      beiFertig: () => {
        element.dataset.filmGeladen = String(player.geladen);
      },
    });

    kontext = gsap.context(() => {
      if (claim) split = SplitText.create(claim, { type: 'words,chars', aria: 'auto', charsClass: 'film__zeichen' });
      const zeichen = split ? split.chars : [];
      const mitte = (zeichen.length - 1) / 2;
      const vonMitte = (i) => (i - mitte) / (mitte || 1); // -1 (links) bis 1 (rechts)

      zeitleiste = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: element,
          // Die Bühne klebt unter der Kopfleiste; Maße nur beim Auffrischen lesen.
          start: () => `top ${klebekante()}px`,
          end: () => `bottom ${klebekante() + buehne.offsetHeight}px`,
          // Geglättet: auch nach schnellem Scrollen läuft der Film weich nach.
          scrub: SCRUB_SEKUNDEN,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          const fortschritt = this.progress();
          player.zeige(filmBildAnteil(fortschritt));
          // Der Wegweiser nimmt erst Klicks an, wenn der Film steht und alle Kacheln
          // ganz da sind: eine halb eingeblendete Kachel soll niemand versehentlich treffen.
          const da = fortschritt >= klickbarAb;
          if (da !== haltDa) {
            haltDa = da;
            element.classList.toggle('film--halt', da);
            // Der Film steht: die Kacheln fliegen ein. Zurück nach oben gehen alle zusammen und schnell.
            if (einflug) {
              if (da) {
                // Schon gelandet (etwa nach einem Tastatur-Fokus): nichts noch einmal abspielen.
                if (einflug.progress() < 1) {
                  setzeFlug(true);
                  einflug.timeScale(1).play();
                }
              } else {
                setzeFlug(true);
                einflug.timeScale(einflug.duration() / KACHEL_EINFLUG.weg).reverse();
              }
            }
          }
        },
      });

      // V1: ruhige Fahrt. Der Claim steht und wächst nur leicht.
      if (claim) zeitleiste.fromTo(claim, { scale: 1 }, { scale: ZEIT.claimWachstum, duration: ZEIT.v1Ende }, 0);
      if (unterzeile) zeitleiste.to(unterzeile, { autoAlpha: 0, y: -16, duration: 0.05 }, ZEIT.unterzeileWeg);

      if (zeichen.length) {
        const breite = buehne.clientWidth;
        const flug = ZEIT.claimEnde - ZEIT.claimFlug;
        // Auf schmalen Bühnen (Claim zweizeilig) wachsen die Buchstaben weniger und
        // fliegen weiter: sonst ballen sie sich in der Mitte, statt nach außen zu ziehen.
        const schmal = breite < 768;
        const gross = schmal ? 2.1 : 3.4;
        const weite = schmal ? 1.9 : 1.25;
        // V2, erster Schritt: die Buchstaben gehen auseinander (wie gesperrte Schrift).
        zeitleiste.to(
          zeichen,
          { x: (i) => vonMitte(i) * breite * 0.045, ease: 'power1.in', duration: ZEIT.claimFlug - ZEIT.claimSpreizen },
          ZEIT.claimSpreizen,
        );
        // Zweiter Schritt, wuchtig wie im Entwurf: sie fliegen groß und kräftig bis über
        // den Bildrand. Der Flug beginnt schnell und läuft aus; die Bühne schneidet ab.
        zeitleiste.to(
          zeichen,
          {
            x: (i) => vonMitte(i) * breite * weite + Math.sign(vonMitte(i) || 1) * breite * 0.12,
            // Wie im Entwurfsvideo bleiben alle Buchstaben auf einer Linie (kein Tanzen nach oben/unten).
            scale: (i) => gross + Math.abs(vonMitte(i)) * gross * 0.7,
            ease: 'power2.out',
            duration: flug,
          },
          ZEIT.claimFlug,
        );
        // Sie bleiben dabei lange voll deckend und blenden erst am Schluss aus.
        zeitleiste.to(zeichen, { opacity: 0, ease: 'power1.in', duration: flug * 0.45 }, ZEIT.claimFlug + flug * 0.55);
        // Keine Bewegungsunschärfe auf der Schrift (im Video sind die Buchstaben verwischt): ein
        // animierter Weichzeichner kostet auf dieser Fläche Bildrate; es bleibt bei transform und opacity.
      }
      // Die Beschleunigung steckt in den Filmbildern selbst (Entwurfsvideo). Kein
      // Weichzeichner und kein Zoom auf der großen Fläche.

      // V3: der Film steht auf seinem letzten Bild. Alle Kacheln erscheinen gemeinsam.
      if (halt) {
        // Nur Deckkraft, kein visibility: die Kacheln bleiben per Tastatur erreichbar.
        zeitleiste.fromTo(halt, { opacity: 0 }, { opacity: 1, duration: ZEIT.kachelDauer }, ZEIT.kachelnAb);
      }
      // Das gehaltene Bild zoomt langsam weiter heran (Ken Burns). Clip-Ebenen und
      // Standbild gehen mit, damit eine Kamerafahrt genau auf diesem Bild beginnt und endet.
      zeitleiste.fromTo([canvas, ...clips, ...(standbild ? [standbild] : [])], { scale: 1 }, { scale: ZEIT.zoom, duration: ZEIT.zoomEnde - ZEIT.haltSteht }, ZEIT.haltSteht);
      // Die Kacheln wandern beim Zoom minimal mit (Parallaxe).
      const liste = element.querySelector('[data-film-kacheln]');
      if (liste) zeitleiste.fromTo(liste, { y: 0 }, { y: -10, duration: ZEIT.zoomEnde - ZEIT.kachelnAb }, ZEIT.kachelnAb);

      // T-024: Einflug der Kacheln. Je Kachel zieht sich erst die Linie von der Maschine herüber,
      // auf ihrem letzten Stück klappt die Kachel von der Maschinenseite her auf und kommt aus der
      // Tiefe, zuletzt läuft ein Glanz darüber. Eine eigene Zeitleiste nach der Uhr (nicht am
      // Scrollen): sie startet, wenn der Film steht, und ist jederzeit umkehrbar.
      if (kacheln.length) {
        const plan = KACHEL_EINFLUG;
        const linien = Array.from(element.querySelectorAll('[data-kachel-linie]'));
        const anker = Array.from(element.querySelectorAll('[data-kachel-anker]'));
        // Am Handy liegen die Kacheln im Raster unten: dort ohne Linien, nur aus der Tiefe.
        const mitLinien = buehne.clientWidth >= 900 && linien.length === kacheln.length;
        einflug = gsap.timeline({ paused: true });
        kacheln.forEach((kachel, i) => {
          const start = einflugStart(i);
          const glanz = kachel.querySelector('.wegweiser__glanz');
          // Obere Reihe: die Maschine liegt darunter, die Kachel klappt von unten auf; untere Reihe umgekehrt.
          const oben = i < kacheln.length / 2;
          const zu = oben ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)';
          let ab = start;
          if (mitLinien) {
            // Die Linie wächst von ihrem Anfang an der Maschine aus (erster Punkt des Pfads).
            const anfang = /M\s*([\d.]+)[\s,]+([\d.]+)/.exec(linien[i].getAttribute('d') || '');
            einflug.fromTo(
              linien[i],
              { scale: 0, svgOrigin: anfang ? `${anfang[1]} ${anfang[2]}` : '50 50' },
              { scale: 1, duration: plan.linie, ease: 'power2.out' },
              start,
            );
            if (anker[i]) einflug.fromTo(anker[i], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' }, start);
            ab = start + plan.kachelNachLinie;
          }
          // Eine Kachel, die noch nicht zu sehen ist, nimmt keinen Klick an (kein Feld aus dem Nichts).
          einflug.set(kachel, { pointerEvents: 'none' }, 0);
          einflug.set(kachel, { pointerEvents: 'auto' }, ab + 0.08);
          einflug.fromTo(
            kachel,
            { opacity: 0, scale: plan.tiefe, y: mitLinien && !oben ? -plan.hub : plan.hub, clipPath: mitLinien ? zu : 'inset(0% 0% 0% 0%)' },
            { opacity: 1, scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: plan.kachel, ease: 'power3.out' },
            ab,
          );
          if (glanz) {
            einflug.fromTo(
              glanz,
              { xPercent: -130, opacity: 0.9 },
              { xPercent: 130, opacity: 0, duration: plan.glanz, ease: 'power1.inOut' },
              ab + plan.glanzNachKachel,
            );
          }
        });
        einflug.eventCallback('onComplete', lande);
        setzeFlug(true);
      }

      // Zeitleiste auf genau 1 strecken.
      zeitleiste.set({}, {}, 1);
    }, element);

    // Tastatur: Wer per Tab in den Wegweiser springt, bekommt ihn auch zu sehen.
    const beiFokus = () => {
      // Wer per Tastatur ankommt, wartet nicht auf den Einflug: die Kacheln stehen sofort.
      // progress() ruft onComplete nicht auf: deshalb hier ausdrücklich landen.
      if (einflug && einflug.progress() < 1) {
        einflug.timeScale(1).progress(1);
        lande();
      }
      if (!zeitleiste || zeitleiste.progress() >= WEGWEISER_SICHTBAR - 0.005) return;
      // Ziel aus den Maßen der Seite, nicht aus ScrollTrigger: direkt nach dem
      // Aufbau hat der seine Strecke noch nicht vermessen.
      const start = element.getBoundingClientRect().top + window.scrollY - klebekante();
      const strecke = element.offsetHeight - buehne.offsetHeight;
      window.scrollTo({ top: start + strecke * (WEGWEISER_SICHTBAR + 0.005), behavior: 'instant' });
    };
    // T-028: In flachen Fenstern weichen die oberen Kacheln nach oben aus (CSS). Die Linien enden deshalb
    // nicht an festen Punkten, sondern an der Kante ihrer Kachel: obere Reihe unten, untere Reihe oben.
    // Gemessen wird die Lage im Layout (ohne die Bewegung des Einflugs), neu bei jeder Größenänderung.
    richteLinien = () => {
      const liste = element.querySelector('[data-film-kacheln]');
      const linien = Array.from(element.querySelectorAll('[data-kachel-linie]'));
      if (!liste || !liste.clientHeight || linien.length !== kacheln.length) return;
      kacheln.forEach((kachel, i) => {
        const eintrag = kachel.parentElement;
        if (!eintrag || eintrag.offsetParent !== liste) return;
        const oben = i < kacheln.length / 2;
        const kante = ((eintrag.offsetTop + (oben ? eintrag.offsetHeight : 0)) / liste.clientHeight) * 100;
        const neu = linieZurKachel(linien[i].getAttribute('d'), kante);
        if (neu !== linien[i].getAttribute('d')) linien[i].setAttribute('d', neu);
      });
    };
    richteLinien();
    window.addEventListener('resize', richteLinien);

    if (halt) {
      halt.addEventListener('focusin', beiFokus);
      // Stand der Fokus schon vor dem Filmstart im Wegweiser, sofort dorthin fahren.
      if (halt.contains(document.activeElement)) beiFokus();
    }

    // Laden pausiert, solange der Film weit außer Sicht ist.
    let inSicht = true;
    let verdeckt = false;
    const steuereLader = () => {
      if (inSicht && !verdeckt) player.lader.setzeFort();
      else player.lader.pausiere();
    };
    beobachter = new IntersectionObserver(
      (eintraege) => {
        inSicht = eintraege[eintraege.length - 1].isIntersecting;
        steuereLader();
      },
      { rootMargin: '100% 0px 100% 0px' },
    );
    beobachter.observe(element);
    player.lader.starte();

    return {
      pausiere() {
        verdeckt = true;
        steuereLader();
      },
      setzeFort() {
        verdeckt = false;
        steuereLader();
      },
      zerstoere() {
        if (halt) halt.removeEventListener('focusin', beiFokus);
        if (richteLinien) window.removeEventListener('resize', richteLinien);
        beobachter.disconnect();
        // Erst die Zeitleiste zurücknehmen (sie zeichnet dabei noch einmal),
        // dann die Bilder freigeben.
        try {
          if (split) split.revert();
          kontext.revert();
        } finally {
          player.beende();
          element.classList.remove('film--bereit', 'film--halt', 'film--endbild');
          setzeFlug(false);
          delete element.dataset.filmGeladen;
        }
      },
    };
  } catch (fehler) {
    // Kein Film möglich: Poster und Inhalt laufen als normaler Seitenfluss weiter.
    if (beobachter) beobachter.disconnect();
    try {
      if (split) split.revert();
      if (kontext) kontext.revert();
    } finally {
      if (player) player.beende();
    }
    element.classList.remove('film--bereit', 'film--halt', 'film--endbild');
    // Der Controller markiert den Abschnitt (data-hubert-fehler); das CSS fällt
    // damit auf Poster plus normalen Seitenfluss zurück.
    throw fehler;
  }
}
