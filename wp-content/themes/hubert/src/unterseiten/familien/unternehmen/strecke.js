// Unternehmen: Firmengeschichte als Zeitstrahl an einer Gleislinie. Das Gleis
// zeichnet sich beim Scrollen von oben nach unten; die Zeichenspitze liegt auf
// derselben Höhe im Fenster, an der ein Halt eintrifft. Dessen Ereignis fährt
// dann seitlich an die Linie. Die Jahreszahlen enthüllt die Wischfläche der
// Lesefläche (lesen.js, [data-wisch]).
import { DA_KLASSE, SOFORT_KLASSE, einmalImBild, zeichneGleis } from './gleis.js';

export const BEREIT_KLASSE = 'strecke-bereit';
// Die Anzeige zeigt statt einer Jahreszahl ein Wort (Halt ohne Jahr).
export const WORT_KLASSE = 'strecke__anzeige--wort';
// Abstand der Anzeige zur Kopfleiste in Pixeln (im CSS: top = Kopfhöhe, also bündig).
export const ANZEIGE_ABSTAND = 0;
// Höhe im Fenster, an der gezeichnet wird und ein Halt eintrifft.
export const ZEICHENHOEHE = '78%';

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const halte = Array.from(element.querySelectorAll('[data-halt]'));

  const zeige = (halt, sofort) => {
    if (sofort) halt.classList.add(SOFORT_KLASSE);
    halt.classList.add(DA_KLASSE);
  };
  const ausloeser = einmalImBild(ScrollTrigger, halte, `top ${ZEICHENHOEHE}`, zeige);

  // Tastatur: Wer per Tab in ein noch verdecktes Ereignis kommt, sieht es sofort.
  const beiFokus = (ereignis) => {
    for (const halt of halte) if (halt.contains(ereignis.target)) zeige(halt, true);
  };
  element.addEventListener('focusin', beiFokus);

  const kontext = gsap.context(() => {
    zeichneGleis(gsap, element, 'y', { trigger: element, start: `top ${ZEICHENHOEHE}`, end: `bottom ${ZEICHENHOEHE}`, scrub: 0.4 });
  }, element);

  // T-019: Jahresanzeige neben dem Zeitstrahl. Sie nennt den Halt, an dem gerade verlegt wird,
  // vorwärts wie rückwärts. Fehlt sie im Markup (Downloads), entfällt dieser Teil.
  const anzeige = element.querySelector('[data-strecke-anzeige]');
  const jahr = anzeige ? anzeige.querySelector('[data-strecke-jahr]') : null;
  const nr = anzeige ? anzeige.querySelector('[data-strecke-nr]') : null;
  const anfang = jahr ? { text: jahr.textContent, nr: nr ? nr.textContent : '' } : null;
  let stand = -1;
  const nenne = (index) => {
    const ziel = Math.min(index, halte.length - 1);
    if (!jahr || ziel === stand) return;
    stand = ziel;
    // Vor dem ersten Halt tritt die Anzeige zurück: Dort steht die Jahreszahl noch selbst im Bild.
    if (ziel < 0) {
      anzeige.classList.remove(DA_KLASSE);
      return;
    }
    anzeige.classList.add(DA_KLASSE);
    const marke = halte[ziel].querySelector('.strecke__jahr');
    jahr.textContent = marke ? marke.textContent.trim() : '';
    if (marke && marke.classList.contains('strecke__jahr--wort')) anzeige.classList.add(WORT_KLASSE);
    else anzeige.classList.remove(WORT_KLASSE);
    if (nr) nr.textContent = String(ziel + 1);
    // Kurzer Wechsel nur mit transform und opacity.
    if (typeof jahr.animate === 'function') {
      jahr.animate([{ transform: 'translateY(35%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
    }
  };
  /** Letzter Halt, dessen Übernahmepunkt schon überscrollt ist (−1: noch keiner). */
  function messe() {
    let letzter = -1;
    zaehler.forEach((trigger, index) => {
      if (trigger.scroll() >= trigger.start) letzter = index;
    });
    nenne(letzter);
  }
  // Die Anzeige übernimmt einen Halt genau dann, wenn dessen Jahreszahl unter ihr verschwindet.
  const kopfleiste = typeof document !== 'undefined' ? document.querySelector('.kopf') : null;
  const uebernahme = () => `top ${(kopfleiste ? kopfleiste.offsetHeight : 0) + ANZEIGE_ABSTAND}px`;
  // Mit var-ähnlicher Sichtbarkeit: messe() läuft erst, wenn alle Auslöser angelegt sind.
  let zaehler = [];
  zaehler = jahr
    ? halte.map((halt, index) =>
        ScrollTrigger.create({
          trigger: halt,
          start: uebernahme,
          onEnter: () => nenne(index),
          onLeaveBack: () => nenne(index - 1),
          // Nach dem Neuvermessen (Größenänderung, Schriften) zählt nur der Scrollstand, auch rückwärts.
          onRefresh: () => messe(),
        }),
      )
    : [];

  // Erst jetzt gilt der verdeckte Ausgangszustand im CSS.
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      ausloeser.forEach((trigger) => trigger.kill());
      zaehler.forEach((trigger) => trigger.kill());
      if (anfang) {
        jahr.textContent = anfang.text;
        if (nr) nr.textContent = anfang.nr;
        anzeige.classList.remove(WORT_KLASSE, DA_KLASSE);
      }
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
      halte.forEach((halt) => halt.classList.remove(DA_KLASSE, SOFORT_KLASSE));
    },
  };
}
