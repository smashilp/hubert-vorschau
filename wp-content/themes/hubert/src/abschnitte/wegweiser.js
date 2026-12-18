// Zug-Szene (E14): Die sechs Kacheln liegen auf dem gehaltenen letzten Filmbild und
// öffnen ihr Feld IM BILD. Ablauf beim Öffnen: Kacheln treten zurück, die Kamera
// fährt zum Bereich (Clip als echtes Video, ohne Clip ein Zoom), kurz vor ihrem Ende
// fährt das Feld auf. Schließen: das Feld geht, der Clip läuft rückwärts und
// schneller, danach stehen die Kacheln wieder da und der Fokus ist zurück.
// Jeder Bereich hat seine Adresse (?bereich=…); Zurück im Browser schließt.
// Ohne dieses Skript bleiben die Kacheln normale Links auf die Unterseiten.
import { adresseMit, feldSeite, leseBereich, leseKameradaten, vorladenErlaubt } from '../wegweiser/logik.js';
import { DAUER_HIN, erstelleKamera } from '../wegweiser/kamera.js';

const FELD_EIN = 0.35;
const FELD_AUS = 0.2;
// Das Feld beginnt, wenn die Kamera fast angekommen ist: eine Bewegung, keine Warteschlange.
const FELD_START = 0.7;

export function init(element, { gsap, umgebung }) {
  const nav = element.querySelector('[data-wegweiser-nav]');
  const bild = element.querySelector('[data-wegweiser-kamera]');
  const video = element.querySelector('[data-wegweiser-clip]');
  const rueckVideo = element.querySelector('[data-wegweiser-clip-rueck]');
  const kacheln = Array.from(element.querySelectorAll('[data-bereich]'));
  const felder = new Map(Array.from(element.querySelectorAll('[data-feld]'), (feld) => [feld.dataset.feld, feld]));
  const bereiche = kacheln.map((kachel) => kachel.dataset.bereich).filter((bereich) => felder.has(bereich));
  if (!nav || !bild || bereiche.length === 0) return {};

  const datenQuelle = element.querySelector('[data-wegweiser-daten]');
  const kameradaten = leseKameradaten(datenQuelle ? datenQuelle.textContent : '', bereiche, { mobil: umgebung.mobil });
  const kamera = erstelleKamera({
    gsap,
    bild,
    video,
    rueckVideo,
    reduziert: umgebung.reduziert,
    herkunft: document.baseURI,
    erzeugeVideo: () => document.createElement('video'),
  });
  const ruhig = umgebung.reduziert;
  // T-015: Ohne Clip und ohne Zoom (wie im Entwurfsvideo) gibt es keine Kamerafahrt;
  // das Feld fährt dann sofort auf, statt auf eine unsichtbare Fahrt zu warten.
  const ohneFahrt = (eintrag) => !eintrag.clip && !(eintrag.fokus.zoom > 1);
  const kachelVon = (bereich) => kacheln.find((kachel) => kachel.dataset.bereich === bereich);

  let offen = null;
  let lauf = 0; // zählt hoch; ein älterer Ablauf merkt daran, dass er überholt wurde
  let feldTween = null;
  let warten = null;
  let schliessend = false; // ein Schließen läuft noch (Feld fährt gerade weg)
  let wartetAufZurueck = false; // history.back() ist ausgelöst, popstate steht noch aus

  function brichAb() {
    if (feldTween) feldTween.kill();
    if (warten) warten.kill();
    feldTween = null;
    warten = null;
  }

  /** Scrollstand, an dem die Zug-Szene im Bild steht. */
  function szenenZiel() {
    const film = element.closest('.film');
    const buehne = element.closest('[data-film-buehne]');
    if (film && buehne && getComputedStyle(buehne).position === 'sticky') {
      const kante = parseFloat(getComputedStyle(buehne).top) || 0;
      const start = film.getBoundingClientRect().top + window.scrollY - kante;
      return start + (film.offsetHeight - buehne.offsetHeight);
    }
    // Ohne Filmmodus: die Szene bündig unter die feste Kopfleiste stellen.
    const kopf = document.querySelector('[data-hubert-abschnitt="kopf"]');
    const kante = kopf ? kopf.getBoundingClientRect().bottom : 0;
    return window.scrollY + element.getBoundingClientRect().top - kante;
  }

  // Steht der Nutzer noch an der Szene? Wird bei jedem Scrollen neu gemerkt.
  let amPlatz = true;

  /** Bringt die Zug-Szene ins Bild (Direktaufruf, Zurück aus einer anderen Scrollstelle). */
  function zeigeSzene() {
    const ziel = szenenZiel();
    if (Math.abs(window.scrollY - ziel) > 4) window.scrollTo({ top: ziel, behavior: 'instant' });
    amPlatz = true;
  }

  function setzeZustand(bereich) {
    offen = bereich;
    element.classList.toggle('wegweiser--offen', Boolean(bereich));
    // Ohne Clip zoomt die Kamera im Standbild: dann muss es auch im Film zu sehen sein.
    element.classList.toggle('wegweiser--zoom', Boolean(bereich) && !ruhig && !kamera.hatClip(kameradaten[bereich]) && !ohneFahrt(kameradaten[bereich]));
    if (bereich) element.dataset.wegweiserOffen = bereich;
    else delete element.dataset.wegweiserOffen;
    nav.inert = Boolean(bereich);
    for (const kachel of kacheln) kachel.setAttribute('aria-expanded', String(kachel.dataset.bereich === bereich));
  }

  /** Ein Feld, das gerade geht, nimmt keine Klicks mehr an (kein Geisterklick auf einen Verweis). */
  function sperreFeld(feld) {
    feld.inert = true;
    feld.classList.add('feld--schliesst');
  }

  function versteckeFeld(feld) {
    feld.inert = false;
    feld.classList.remove('feld--offen', 'feld--links', 'feld--rechts', 'feld--schliesst');
    gsap.set(feld, { clearProps: 'transform,opacity' });
  }

  function fahreFeld(feld, hinein) {
    const mobil = umgebung.mobil;
    const seite = feld.classList.contains('feld--links') ? -1 : 1;
    const weg = mobil ? { yPercent: 100 } : { x: 48 * seite, opacity: 0 };
    return new Promise((fertig) => {
      const optionen = { ease: hinein ? 'power3.out' : 'power2.in', duration: hinein ? FELD_EIN : FELD_AUS, onComplete: fertig, onInterrupt: fertig };
      feldTween = hinein
        ? gsap.fromTo(feld, weg, { x: 0, yPercent: 0, opacity: 1, clearProps: 'transform,opacity', ...optionen })
        : gsap.to(feld, { ...weg, ...optionen });
    });
  }

  async function oeffne(bereich, { sofort = false, fokus = true } = {}) {
    if (!felder.has(bereich) || offen === bereich) return;
    if (offen) schliesseSofort();
    const ich = (lauf += 1);
    const feld = felder.get(bereich);
    const eintrag = kameradaten[bereich];
    brichAb();
    setzeZustand(bereich);
    zeigeSzene();

    if (sofort || ruhig || ohneFahrt(eintrag)) {
      kamera.sofort(eintrag);
    } else {
      // Kamera läuft; das Feld setzt ein, wenn sie fast angekommen ist (beim Clip
      // kurz vor seinem Ende): eine Bewegung, keine Warteschlange.
      const fahrt = kamera.hin(eintrag);
      const vorlauf = eintrag.clip
        ? fahrt.fast || fahrt
        : new Promise((weiter) => (warten = gsap.delayedCall(DAUER_HIN * FELD_START, weiter)));
      await Promise.race([vorlauf, fahrt]);
      if (ich !== lauf) return;
    }
    // Solange das Feld offen ist, lädt der Rückweg schon vor.
    kamera.waermeRueck(eintrag);

    feld.inert = false;
    feld.classList.remove('feld--schliesst');
    feld.classList.add('feld--offen', `feld--${feldSeite(eintrag.fokus)}`);
    feld.scrollTop = 0;
    const titel = feld.querySelector('[data-feld-titel]');
    if (fokus && titel) titel.focus({ preventScroll: true });
    if (!sofort && !ruhig) await fahreFeld(feld, true);
  }

  function schliesseSofort() {
    lauf += 1;
    schliessend = false;
    brichAb();
    for (const feld of felder.values()) versteckeFeld(feld);
    kamera.sofort(null);
    setzeZustand(null);
  }

  async function schliesse({ sofort = false, fokus = true } = {}) {
    if (!offen) return;
    const bereich = offen;
    const feld = felder.get(bereich);
    const kachel = kachelVon(bereich);
    if (sofort || ruhig) {
      schliesseSofort();
      if (fokus && kachel) kachel.focus({ preventScroll: true });
      return;
    }
    const ich = (lauf += 1);
    brichAb();
    schliessend = true;
    sperreFeld(feld);
    // Feld und Kamera gehen zusammen: das Feld fährt weg, die Kamera schon zurück.
    const eintrag = kameradaten[bereich];
    const zurueck = kamera.zurueck(eintrag);
    await fahreFeld(feld, false);
    if (ich !== lauf) return;
    versteckeFeld(feld);
    // Mit Clip kommen die Kacheln erst wieder, wenn das Bild zurück am Zug steht:
    // über einer laufenden Kamerafahrt hätten sie keinen festen Grund.
    if (eintrag.clip) {
      await zurueck;
      if (ich !== lauf) return;
    }
    schliessend = false;
    setzeZustand(null);
    if (fokus && kachel) kachel.focus({ preventScroll: true });
    await zurueck;
  }

  // --- Adresse ---

  function oeffneMitAdresse(bereich) {
    if (offen === bereich) return;
    // Die Scrollstelle dieses (älteren) Eintrags stellt der Browser nicht selbst wieder her,
    // solange unser Eintrag darüber liegt: sonst spränge die Seite beim Zurückgeben des Eintrags
    // nach dem Wegscrollen zur Szene zurück. beiVerlauf schaltet es wieder ein.
    if (!(window.history.state && window.history.state.hubertFeld)) window.history.scrollRestoration = 'manual';
    window.history.pushState({ hubertFeld: bereich }, '', adresseMit(window.location.href, bereich));
    oeffne(bereich);
  }

  function schliesseMitAdresse(optionen) {
    // Ein zweiter Druck während des Schließens tut nichts (kein doppeltes Zurück).
    if (!offen || schliessend || wartetAufZurueck) return;
    // Selbst geöffnet: der Browser geht einen Schritt zurück und popstate schließt.
    if (window.history.state && window.history.state.hubertFeld) {
      wartetAufZurueck = true;
      // Schon jetzt sperren: popstate kommt erst einen Moment später.
      sperreFeld(felder.get(offen));
      window.history.back();
      return;
    }
    // Direktaufruf mit ?bereich=: kein Schritt zurück vorhanden, Adresse nur bereinigen.
    window.history.replaceState(null, '', adresseMit(window.location.href, null));
    schliesse(optionen);
  }

  /**
   * Das Feld wurde durch Wegscrollen geschlossen: der beim Öffnen angelegte Verlaufseintrag
   * geht zurück, damit kein toter Schritt bleibt (ein Zurück spränge sonst zur Szene, statt
   * die Seite zu verlassen). Die Scrollstelle bleibt, wo der Nutzer gerade ist.
   */
  let stillesZurueck = null;
  function gibEintragZurueck() {
    stillesZurueck = { oben: window.scrollY };
    wartetAufZurueck = true;
    window.history.back();
  }

  const beiVerlauf = () => {
    wartetAufZurueck = false;
    // Wieder auf einem Eintrag ohne eigenes Feld: der Browser darf dessen Scrollstelle künftig
    // wieder selbst herstellen (siehe oeffneMitAdresse).
    const eigener = Boolean(window.history.state && window.history.state.hubertFeld);
    if (!eigener) window.history.scrollRestoration = 'auto';
    if (stillesZurueck) {
      const { oben } = stillesZurueck;
      stillesZurueck = null;
      const halte = () => {
        if (Math.abs(window.scrollY - oben) > 1) window.scrollTo({ top: oben, behavior: 'instant' });
      };
      halte();
      // Sicherheitsnetz, falls ein Browser die alte Scrollstelle erst nach diesem Ereignis setzt.
      window.requestAnimationFrame(halte);
      // Das Feld ist schon zu; nur wenn die Adresse jetzt doch einen Bereich nennt, geht es unten weiter.
      if (!leseBereich(window.location.search, bereiche)) return;
    }
    const ziel = leseBereich(window.location.search, bereiche);
    // Die Adresse ist maßgeblich. Läuft gerade ein Schließen und die Adresse nennt
    // (wieder) einen Bereich, wird sauber neu geöffnet statt halb geschlossen.
    if (ziel === offen && !schliessend) return;
    if (ziel) {
      if (schliessend) schliesseSofort();
      oeffne(ziel);
    } else schliesse();
  };

  // --- Bedienung ---

  const normalerKlick = (ereignis) =>
    ereignis.button === 0 && !ereignis.metaKey && !ereignis.ctrlKey && !ereignis.shiftKey && !ereignis.altKey;

  const beiKlick = (ereignis) => {
    const kachel = ereignis.target.closest('[data-bereich]');
    if (kachel && felder.has(kachel.dataset.bereich)) {
      // Mit Strg/Cmd oder Mitteltaste bleibt es ein normaler Verweis auf die Unterseite.
      if (!normalerKlick(ereignis)) return;
      ereignis.preventDefault();
      oeffneMitAdresse(kachel.dataset.bereich);
      return;
    }
    if (ereignis.target.closest('[data-feld-zu]')) schliesseMitAdresse();
  };

  const beiTaste = (ereignis) => {
    if (ereignis.key === ' ') {
      const kachel = ereignis.target.closest && ereignis.target.closest('[data-bereich]');
      if (kachel && felder.has(kachel.dataset.bereich)) {
        ereignis.preventDefault();
        oeffneMitAdresse(kachel.dataset.bereich);
      }
    }
  };

  const beiEscape = (ereignis) => {
    if (ereignis.key === 'Escape' && offen) {
      ereignis.preventDefault();
      schliesseMitAdresse();
    }
  };

  // Wer aus der Zug-Szene herausscrollt, lässt das Feld nicht offen zurück.
  const grenze = document.querySelector('[data-wegweiser-grenze]');
  // Fenster wird umgebaut (Größe, Drehen): das offene Feld bleibt, die Szene wird
  // sofort wieder ins Bild gestellt. Der Beobachter schweigt so lange kurz.
  // Ausnahme: Wer schon von der Szene weggescrollt ist (am Handy klappt dabei die
  // Adressleiste ein und ändert die Höhe), wird nicht zurückgeholt. Dann entscheidet
  // wie sonst die Lage, und das Feld schließt, sobald die Szene verlassen ist.
  let umbau = 0;
  let ausrichten = 0;
  const beiScroll = () => {
    // Eine Größenänderung allein löst kein Scrollen aus: der Merker bleibt dann stehen.
    if (!offen) return;
    amPlatz = Math.abs(window.scrollY - szenenZiel()) <= 4;
    // T-020: Der Beobachter meldet sich erst, wenn die Szene das Fenster ganz verlässt. Verschwindet
    // sie schon hinter der Kopfleiste, entscheidet die Lage beim Scrollen (nur bei offenem Feld).
    if (!amPlatz) pruefeLage();
  };
  const beiGroesse = () => {
    if (!offen) return;
    window.clearTimeout(umbau);
    window.cancelAnimationFrame(ausrichten);
    umbau = 0;
    ausrichten = 0;
    if (!amPlatz) return;
    // Im nächsten Bild: dann steht das neue Layout, und es wird nur einmal gemessen.
    ausrichten = window.requestAnimationFrame(() => {
      ausrichten = 0;
      if (offen && amPlatz) zeigeSzene();
    });
    umbau = window.setTimeout(() => {
      umbau = 0;
      if (!offen) return;
      // Inzwischen selbst weitergescrollt: nicht zurückholen, die Lage entscheidet.
      if (amPlatz) zeigeSzene();
      else pruefeLage();
    }, 400);
  };

  // Lädt das Zugbild nicht, bleibt ruhiger Grund statt eines kaputten, gezoomten Bildes.
  const foto = bild.querySelector('img');
  const pruefeFoto = () => element.classList.toggle('film__halt--ohne-bild', Boolean(foto && foto.complete && foto.naturalWidth === 0));
  if (foto) {
    foto.addEventListener('error', pruefeFoto);
    foto.addEventListener('load', pruefeFoto);
    pruefeFoto();
  }

  /** Unterkante der festen Kopfleiste im Fenster (0, wenn es keine gibt oder sie nicht fest steht). */
  function kopfkante() {
    const kopf = document.querySelector('[data-hubert-abschnitt="kopf"]');
    if (!kopf || !['fixed', 'sticky'].includes(getComputedStyle(kopf).position)) return 0;
    return Math.max(0, kopf.getBoundingClientRect().bottom);
  }

  function pruefeLage() {
    if (!offen || umbau) return;
    // Die Meldung ist nur der Anstoß; sie kann verspätet und veraltet ankommen.
    // Entschieden wird nach der Lage in diesem Moment.
    const szene = element.getBoundingClientRect();
    // T-020: Was hinter der festen Kopfleiste liegt, ist nicht mehr zu sehen. Steht die nächste
    // Fläche bündig unter der Kopfleiste, ist die Szene weg, auch wenn ihr Rest noch im Fenster liegt.
    const szeneWeg = szene.bottom <= kopfkante() + 1 || szene.top >= window.innerHeight;
    const streifen = grenze ? grenze.getBoundingClientRect() : null;
    const inDerFahrt = Boolean(streifen && streifen.height > 0 && streifen.bottom > 0 && streifen.top < window.innerHeight);
    if (!szeneWeg && !inDerFahrt) return;
    // Selbst angelegter Eintrag (Kachel-Klick): er geht zurück. Läuft schon ein Zurück
    // (Schließen-Knopf kurz vor dem Wegscrollen), räumt dessen popstate die Adresse auf.
    // Direktaufruf mit ?bereich=: kein eigener Eintrag, die Adresse wird nur bereinigt.
    if (wartetAufZurueck) {
      // nichts zu tun
    } else if (window.history.state && window.history.state.hubertFeld) gibEintragZurueck();
    else window.history.replaceState(null, '', adresseMit(window.location.href, null));
    // Stand der Fokus im Feld, geht er an die Kachel, statt ins Leere zu fallen.
    const feld = felder.get(offen);
    // Ein Feld, das gerade schließt, ist gesperrt und hat den Fokus schon abgegeben:
    // auch dann geht er an die Kachel.
    schliesse({ sofort: true, fokus: Boolean(feld && (feld.contains(document.activeElement) || schliessend)) });
  }
  const beobachter = new IntersectionObserver(pruefeLage);
  beobachter.observe(element);
  if (grenze) beobachter.observe(grenze);

  for (const kachel of kacheln) {
    kachel.setAttribute('aria-haspopup', 'dialog');
    kachel.setAttribute('aria-expanded', 'false');
  }

  // Clips vorladen: nach dem ersten Bildaufbau leise die Kopfdaten aller Clips, den
  // ganzen Clip erst, wenn Zeiger oder Fokus auf seiner Kachel stehen. Nicht bei
  // Datensparen oder langsamer Verbindung; bei reduzierter Bewegung gibt es keine Clips.
  const netz = navigator.connection || {};
  const darfVorladen = !ruhig && vorladenErlaubt({ saveData: netz.saveData, effectiveType: netz.effectiveType });
  let leerlauf = 0;
  let mitLeerlaufRueckruf = false;
  let loeseLeerlauf = () => {};
  const ladeKopfdaten = () => {
    leerlauf = 0;
    for (const bereich of bereiche) kamera.waerme(kameradaten[bereich], 'metadata');
  };
  const beiAbsicht = (ereignis) => {
    const kachel = ereignis.target.closest && ereignis.target.closest('[data-bereich]');
    if (kachel && !offen && felder.has(kachel.dataset.bereich)) kamera.waerme(kameradaten[kachel.dataset.bereich], 'auto');
  };
  if (darfVorladen) {
    const starteLeerlauf = () => {
      mitLeerlaufRueckruf = typeof window.requestIdleCallback === 'function';
      leerlauf = mitLeerlaufRueckruf ? window.requestIdleCallback(ladeKopfdaten, { timeout: 3000 }) : window.setTimeout(ladeKopfdaten, 2500);
    };
    // „Nach dem LCP“: erst wenn die Seite geladen ist, dann im Leerlauf.
    if (document.readyState === 'complete') starteLeerlauf();
    else window.addEventListener('load', starteLeerlauf, { once: true });
    loeseLeerlauf = () => {
      window.removeEventListener('load', starteLeerlauf);
      if (!leerlauf) return;
      if (mitLeerlaufRueckruf) window.cancelIdleCallback(leerlauf);
      else window.clearTimeout(leerlauf);
    };
    nav.addEventListener('pointerover', beiAbsicht, { passive: true });
    nav.addEventListener('focusin', beiAbsicht);
  }
  element.addEventListener('click', beiKlick);
  element.addEventListener('keydown', beiTaste);
  document.addEventListener('keydown', beiEscape);
  window.addEventListener('popstate', beiVerlauf);
  window.addEventListener('resize', beiGroesse, { passive: true });
  window.addEventListener('scroll', beiScroll, { passive: true });

  // Direktaufruf mit ?bereich=…: Feld ohne Fahrt öffnen.
  const start = leseBereich(window.location.search, bereiche);
  if (start) oeffne(start, { sofort: true });

  return {
    zerstoere() {
      beobachter.disconnect();
      element.removeEventListener('click', beiKlick);
      element.removeEventListener('keydown', beiTaste);
      document.removeEventListener('keydown', beiEscape);
      window.removeEventListener('popstate', beiVerlauf);
      window.removeEventListener('resize', beiGroesse);
      window.removeEventListener('scroll', beiScroll);
      window.clearTimeout(umbau);
      window.cancelAnimationFrame(ausrichten);
      stillesZurueck = null;
      if (foto) {
        foto.removeEventListener('error', pruefeFoto);
        foto.removeEventListener('load', pruefeFoto);
      }
      if (darfVorladen) {
        loeseLeerlauf();
        nav.removeEventListener('pointerover', beiAbsicht);
        nav.removeEventListener('focusin', beiAbsicht);
      }
      schliesseSofort();
      kamera.beende();
      gsap.set(bild, { clearProps: 'transform,transformOrigin' });
      for (const kachel of kacheln) {
        kachel.removeAttribute('aria-haspopup');
        kachel.removeAttribute('aria-expanded');
      }
    },
  };
}
