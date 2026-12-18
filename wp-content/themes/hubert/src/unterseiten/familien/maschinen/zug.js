// Der gekuppelte Arbeitszug (T-013): Maschinenpark und die fünf Gruppenseiten.
//   [data-zug-strecke]  hohe Strecke, in der die Bühne angeheftet bleibt
//   [data-zug-buehne]   Bühne; ohne Fahrt ein gewöhnlicher Seitwärts-Scroller
//   [data-zug-kette]    die Wagenkette, sie fährt beim Scrollen zur Seite (nur transform)
//   [data-wagen]        Fahrzeug mit Maske ([data-wagen-maske]) und Schalter ([data-wagen-schalter])
//   [data-zug-weiche]   Weiche vor jeder Gruppe, [data-stellwerk-ziel] der Verweis darauf
// Ohne JavaScript stehen Foto und Kennwerte offen untereinander. Am Handy ist der
// Zug eine senkrechte Liste, bei reduzierter Bewegung fährt und kuppelt nichts.
import { SCROLL_JE_PIXEL, darfFahren, fahrweg, fortschrittFuer, gestellteGruppe, naechsterWagen } from './zug-logik.js';

export const BEREIT_KLASSE = 'zug-bereit';
export const FAHRT_KLASSE = 'ist-fahrt';
export const KUPPELT_KLASSE = 'zug-kuppelt';
export const OFFEN_KLASSE = 'ist-offen';
export const GESTELLT_KLASSE = 'ist-gestellt';
export const AN_KLASSE = 'ist-an';
// Der Name des Schalters bleibt gleich; offen oder zu sagt aria-expanded.
export const SCHALTER_TEXT = 'Kennwerte';

/**
 * Sprungmarke der Adresse ohne „#“, entschlüsselt. Eine kaputte Kodierung („#%“)
 * lässt decodeURIComponent werfen; dann gilt die rohe Marke (sie trifft einfach kein Fahrzeug).
 */
export function leseMarke(hash) {
  const roh = hash ? hash.slice(1) : '';
  try {
      return decodeURIComponent(roh);
    } catch {
      return roh;
    }
  }

  export function init(element, { gsap, ScrollTrigger, umgebung }) {
    const strecke = element.querySelector('[data-zug-strecke]');
    const buehne = element.querySelector('[data-zug-buehne]');
    const kette = element.querySelector('[data-zug-kette]');
    if (!strecke || !buehne || !kette) return {};
    const dokument = element.ownerDocument;
    const fenster = dokument.defaultView;
    const weichen = Array.from(element.querySelectorAll('[data-zug-weiche]'));
    const ziele = Array.from(element.querySelectorAll('[data-stellwerk-ziel]'));
    // T-017: Anzeige „Wagen 07 / 24“ und Fortschrittslinie der angehefteten Fahrt.
    const stand = element.querySelector('[data-zug-stand]');
    const standNr = element.querySelector('[data-zug-nr]');
    const fortschrittLinie = element.querySelector('[data-zug-fortschritt]');
    const alleWagen = Array.from(element.querySelectorAll('[data-wagen]'));
    const abbau = [];
    const eintritte = [];
    const hatteTabindex = buehne.getAttribute('tabindex');
    let kontext = null;
    let zeitgeber = 0;
    const hoere = (ziel, typ, fn) => {
      ziel.addEventListener(typ, fn);
      abbau.push(() => ziel.removeEventListener(typ, fn));
    };

    // ---------- Masken: Zeiger, Tastatur und Tippen ----------
    const wagen = Array.from(element.querySelectorAll('[data-wagen]'), (knoten) => ({
      knoten,
      schalter: knoten.querySelector('[data-wagen-schalter]'),
      kasten: knoten.querySelector('[data-wagen-kasten]'),
      offen: false,
      fest: false,
    })).filter((w) => w.schalter);

    const setze = (w, offen, fest = false) => {
      w.offen = offen;
      w.fest = offen && fest;
      w.knoten.classList[offen ? 'add' : 'remove'](OFFEN_KLASSE);
      w.schalter.setAttribute('aria-expanded', String(offen));
      // Festgestellt (Schalter oder Tippen aufs Foto) zeigt der Schalter als gefüllte Fläche.
      if (w.fest) w.schalter.setAttribute('data-fest', '');
      else w.schalter.removeAttribute('data-fest');
    };

    // Fährt der Zug unter einem ruhenden Zeiger durch, meldet der Browser „betreten“,
    // ohne dass sich der Zeiger bewegt hat. Nur eine neue Zeigerlage öffnet.
    let zeigerLage = null;
    const bewegt = (ereignis) => {
      const lage = `${ereignis.clientX}|${ereignis.clientY}`;
      const neu = lage !== zeigerLage;
      zeigerLage = lage;
      return neu;
    };
    const stelleFest = (w) => {
      const oeffnen = !w.fest;
      for (const anderer of wagen) if (anderer !== w && anderer.fest) setze(anderer, false);
      setze(w, oeffnen, oeffnen);
    };

    // Nimmt alles zurück, was dieser Baustein angelegt hat. Gilt für den regulären Abbau
    // und ebenso, wenn der Aufbau mittendrin scheitert: Nichts Halbes bleibt stehen.
    const raeumeAuf = () => {
      if (zeitgeber) fenster.clearTimeout(zeitgeber);
      abbau.forEach((fn) => fn());
      abbau.length = 0;
      eintritte.forEach((eintritt) => eintritt.kill());
      eintritte.length = 0;
      if (kontext) kontext.revert();
      kontext = null;
      for (const w of wagen) {
        w.knoten.classList.remove(OFFEN_KLASSE);
        w.schalter.hidden = true;
        w.schalter.removeAttribute('aria-expanded');
        w.schalter.removeAttribute('data-fest');
      }
      Array.from(kette.children).forEach((fahrzeug) => fahrzeug.classList.remove(AN_KLASSE));
      weichen.forEach((weiche) => weiche.classList.remove(GESTELLT_KLASSE));
      ziele.forEach((ziel) => ziel.removeAttribute('aria-current'));
      if (hatteTabindex !== null) buehne.setAttribute('tabindex', hatteTabindex);
      strecke.style.removeProperty('--zug-weg');
      if (stand) stand.hidden = true;
      if (standNr) standNr.textContent = '01';
      if (fortschrittLinie) fortschrittLinie.style.removeProperty('transform');
      element.classList.remove(BEREIT_KLASSE, FAHRT_KLASSE, KUPPELT_KLASSE);
    };

    try {
    for (const w of wagen) {
      w.schalter.hidden = false;
      setze(w, false);
      const beiZeiger = (ereignis) => {
        if (ereignis.pointerType === 'mouse' && bewegt(ereignis) && !w.offen) setze(w, true);
      };
      hoere(w.knoten, 'pointerenter', beiZeiger);
      hoere(w.knoten, 'pointermove', beiZeiger);
      hoere(w.knoten, 'pointerleave', (ereignis) => {
        if (ereignis.pointerType === 'mouse' && !w.fest) setze(w, false);
      });
      hoere(w.knoten, 'focusin', () => {
        if (!w.offen) setze(w, true);
      });
      hoere(w.knoten, 'focusout', (ereignis) => {
        if (!w.fest && !w.knoten.contains(ereignis.relatedTarget)) setze(w, false);
      });
      // Der Schalter hält die Maske fest offen und schließt sie wieder; Tippen aufs Foto tut dasselbe.
      hoere(w.schalter, 'click', () => stelleFest(w));
      if (w.kasten) hoere(w.kasten, 'click', () => stelleFest(w));
    }
    // Escape schließt jede offene Maske, auch eine nur überfahrene (ohne Zeigerbewegung).
    hoere(dokument, 'keydown', (ereignis) => {
      if (ereignis.key !== 'Escape') return;
      for (const w of wagen) if (w.offen) setze(w, false);
    });

    element.classList.add(BEREIT_KLASSE);

    // ---------- Fahrt: angeheftete Strecke am großen Bildschirm ----------
    let weg = 0;
    let kanten = [];
    let mitten = [];
    let wagenNr = -1;
    let buehneBreite = 0;
    let oberkante = 0;
    let gestellt = -1;
    let ausloeser = null;

    const messe = () => {
      buehneBreite = buehne.clientWidth;
      weg = fahrweg(kette.scrollWidth, buehneBreite);
      kanten = weichen.map((weiche) => weiche.offsetLeft);
      mitten = alleWagen.map((fahrzeug) => fahrzeug.offsetLeft + fahrzeug.offsetWidth / 2);
      strecke.style.setProperty('--zug-weg', `${Math.round(weg * SCROLL_JE_PIXEL)}px`);
    };

    const stelle = (index) => {
      if (index === gestellt) return;
      gestellt = index;
      weichen.forEach((weiche, i) => weiche.classList[i === index ? 'add' : 'remove'](GESTELLT_KLASSE));
      ziele.forEach((ziel, i) => {
        if (i === index) ziel.setAttribute('aria-current', 'true');
        else ziel.removeAttribute('aria-current');
      });
    };

    // Anzeige des Wagens, bei dem die Fahrt gerade steht; die Linie folgt dem Fortschritt (nur transform).
    const zeigeStand = (fortschritt) => {
      if (fortschrittLinie) fortschrittLinie.style.transform = `scaleX(${fortschritt.toFixed(4)})`;
      if (!standNr || !mitten.length) return;
      // Der Zeiger wandert von der Mitte des ersten zur Mitte des letzten Wagens:
      // am Anfang der Fahrt gilt Wagen 1, am Ende der letzte.
      const nummer = naechsterWagen(mitten, mitten[0] + fortschritt * (mitten[mitten.length - 1] - mitten[0]));
      if (nummer === wagenNr) return;
      wagenNr = nummer;
      standNr.textContent = String(nummer + 1).padStart(2, '0');
    };

    const fahreZu = (knoten, weich) => {
      if (!ausloeser) return;
      const fortschritt = fortschrittFuer({ links: knoten.offsetLeft, breite: knoten.offsetWidth, buehneBreite, weg });
      fenster.scrollTo({ top: ausloeser.start + fortschritt * (ausloeser.end - ausloeser.start), behavior: weich ? 'smooth' : 'auto' });
    };

    // In der Fahrt sind die Wagen größer: Gemessen wird mit der Klasse, und sie
    // bleibt nur stehen, wenn der Zug dann wirklich länger als die Bühne ist.
    const fahrtMoeglich = darfFahren({ mobil: umgebung.mobil, reduziert: umgebung.reduziert, hoehe: fenster.innerHeight, weg: 1 });
    if (fahrtMoeglich) element.classList.add(FAHRT_KLASSE);
    messe();
    const faehrt = fahrtMoeglich && weg > 0;
    if (fahrtMoeglich && !faehrt) {
      element.classList.remove(FAHRT_KLASSE);
      messe();
    }
    // Nur als Seitwärts-Scroller braucht die Bühne einen eigenen Tastaturhalt:
    // angeheftet und am Handy (senkrechte Liste) scrollt sie nicht.
    if (faehrt || umgebung.mobil) buehne.removeAttribute('tabindex');
    let fokusOhneFahrt = false;

    kontext = gsap.context(() => {
      if (!faehrt) return;
      oberkante = parseFloat(fenster.getComputedStyle(buehne).top) || 0;
      const fahrt = gsap.fromTo(
        kette,
        { x: 0 },
        {
          x: () => -weg,
          ease: 'none',
          scrollTrigger: {
            trigger: strecke,
            start: () => `top top+=${oberkante}`,
            end: () => `+=${Math.round(weg * SCROLL_JE_PIXEL)}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefreshInit: messe,
            onUpdate: (selbst) => {
              stelle(gestellteGruppe(kanten, { fortschritt: selbst.progress, weg, buehneBreite }));
              zeigeStand(selbst.progress);
            },
          },
        },
      );
      ausloeser = fahrt.scrollTrigger;
      stelle(0);
      if (stand) stand.hidden = false;
      zeigeStand(0);
    }, element);

    if (faehrt) {
      // Tastatur: Wer per Tab auf ein Fahrzeug außerhalb des Bildes kommt, fährt dorthin.
      hoere(kette, 'focusin', (ereignis) => {
        const fahrzeug = ereignis.target.closest('[data-wagen], [data-zug-weiche]');
        if (!fahrzeug || !ausloeser || fokusOhneFahrt) return;
        const links = fahrzeug.offsetLeft - ausloeser.progress * weg;
        if (links < 0 || links + fahrzeug.offsetWidth > buehneBreite) fahreZu(fahrzeug, false);
      });
      // Stellwerk: Der Verweis fährt zur Weiche der Gruppe, statt die Seite springen zu lassen.
      ziele.forEach((ziel, index) => {
        hoere(ziel, 'click', (ereignis) => {
          const weiche = weichen[index];
          if (!weiche) return;
          ereignis.preventDefault();
          fahreZu(weiche, true);
          // Die Adresse nennt die Gruppe weiter, auch wenn die Seite nicht springt.
          if (fenster.history && fenster.history.replaceState) fenster.history.replaceState(null, '', ziel.getAttribute('href'));
          const verweis = weiche.querySelector('a[href]');
          // Der Fokus an der Weiche darf die weiche Fahrt dorthin nicht durch einen Sprung ersetzen.
          fokusOhneFahrt = true;
          if (verweis) verweis.focus({ preventScroll: true });
          fokusOhneFahrt = false;
        });
      });
      // Direktlink (#gruppe oder #maschine): Der Browser kann nicht in die angeheftete Kette
      // springen; die Fahrt stellt sich deshalb gleich auf das genannte Fahrzeug.
      const marke = fenster.location ? leseMarke(fenster.location.hash) : '';
      const genannt = marke ? Array.from(kette.children).find((fahrzeug) => fahrzeug.id === marke) : null;
      if (genannt) {
        // Der Browser springt nach dem Laden selbst noch zur Sprungmarke; erst danach gilt die Fahrt.
        if (dokument.readyState && dokument.readyState !== 'complete') {
          hoere(fenster, 'load', () => {
            zeitgeber = fenster.setTimeout(() => fahreZu(genannt, false), 80);
          });
        } else fahreZu(genannt, false);
      }
    } else if (umgebung.mobil && !umgebung.reduziert) {
      // Handy: Die Wagen kuppeln einzeln an, sobald sie ins Bild kommen.
      element.classList.add(KUPPELT_KLASSE);
      for (const fahrzeug of Array.from(kette.children)) {
        const eintritt = ScrollTrigger.create({
          trigger: fahrzeug,
          start: 'top 90%',
          once: true,
          onEnter: () => fahrzeug.classList.add(AN_KLASSE),
        });
        eintritte.push(eintritt);
        if (eintritt.scroll() >= eintritt.start) fahrzeug.classList.add(AN_KLASSE);
      }
      hoere(kette, 'focusin', (ereignis) => {
        const fahrzeug = ereignis.target.closest('[data-wagen], [data-zug-weiche]');
        if (fahrzeug) fahrzeug.classList.add(AN_KLASSE);
      });
    }

  } catch (fehler) {
    raeumeAuf();
    throw fehler;
  }

  return { zerstoere: raeumeAuf };
}
