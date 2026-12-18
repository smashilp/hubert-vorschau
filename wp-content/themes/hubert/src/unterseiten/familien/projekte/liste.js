// Projektliste (M09): Am Rechner folgt das Foto der berührten Zeile dem Zeiger,
// aber nur in einer eigenen Bahn rechts neben der Liste. So überdeckt es keinen
// Verweis. Per Tastatur steht die Vorschau ruhig neben der Zeile mit dem Fokus.
// Auf dem Handy, ohne feinen Zeiger, ohne JavaScript und bei reduzierter
// Bewegung steht jedes Foto im Fluss unter seinem Projekt.
// Dazu zählen die Kennzahlen jeder Zeile einmal hoch, wenn sie ins Bild kommt.
// Der Streckenverlauf beim Überfahren ist reines CSS.
import { zaehleHoch } from './zaehler.js';

export const BAHN_KLASSE = 'pliste--bahn';
export const AKTIV_KLASSE = 'ist-aktiv';
export const ZEIGER_ABFRAGE = '(hover: hover) and (pointer: fine)';
// Dieselbe Breite wie im CSS (familien/projekte.css): Erst ab hier hat die Bahn Platz neben der Liste.
export const BAHN_ABFRAGE = '(min-width: 1000px)';

/** Lage des Fotos in der Bahn: mittig am Zeiger, aber nie über die Liste hinaus. */
export const lageInBahn = (zeigerY, listeOben, listeHoehe, bildHoehe) =>
  Math.min(Math.max(zeigerY - listeOben - bildHoehe / 2, 0), Math.max(0, listeHoehe - bildHoehe));

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const zeilen = Array.from(element.querySelectorAll('[data-projekt]'));
  const ausloeser = [];
  const laeufe = [];

  for (const zeile of zeilen) {
    if (!zeile.querySelector('[data-zaehler]')) continue;
    const trigger = ScrollTrigger.create({
      trigger: zeile,
      start: 'top 88%',
      once: true,
      onEnter: () => laeufe.push(...zaehleHoch(zeile, gsap)),
    });
    ausloeser.push(trigger);
  }

  const fenster = element.ownerDocument.defaultView;
  const bilder = Array.from(element.querySelectorAll('[data-vorschau]'));
  const moeglich = !umgebung.mobil && bilder.length > 0 && fenster.matchMedia(ZEIGER_ABFRAGE).matches;
  const breite = moeglich ? fenster.matchMedia(BAHN_ABFRAGE) : null;
  let aktiv = null;
  let raeumeAuf = null;

  function baueBahn() {
    element.classList.add(BAHN_KLASSE);
    // Jedes Foto hängt an seiner Zeile; bewegt wird immer nur das Foto der gewählten Zeile.
    const fahrten = new Map();
    const fahre = (zeile, zeigerY, sofort) => {
      const bild = zeile.querySelector('[data-vorschau]');
      if (!bild) return;
      if (!fahrten.has(bild)) fahrten.set(bild, gsap.quickTo(bild, 'y', { duration: 0.45, ease: 'power3.out' }));
      const liste = element.getBoundingClientRect();
      const y = lageInBahn(zeigerY, liste.top, liste.height, bild.offsetHeight) - (zeile.getBoundingClientRect().top - liste.top);
      // Beim Wechsel der Zeile steht das Foto gleich am Zeiger, danach gleitet es nach.
      if (sofort) fahrten.get(bild)(y, y);
      else fahrten.get(bild)(y);
    };
    const waehle = (zeile) => {
      if (zeile === aktiv) return false;
      if (aktiv) aktiv.classList.remove(AKTIV_KLASSE);
      aktiv = zeile;
      if (aktiv) aktiv.classList.add(AKTIV_KLASSE);
      return true;
    };
    const beiZeiger = (ereignis) => {
      const zeile = ereignis.target.closest('[data-projekt]');
      if (!zeile) return;
      fahre(zeile, ereignis.clientY, waehle(zeile));
    };
    const beiVerlassen = () => waehle(null);
    const beiFokus = (ereignis) => {
      const zeile = ereignis.target.closest('[data-projekt]');
      if (!zeile) return;
      waehle(zeile);
      // Tastatur: Die Vorschau steht ruhig neben der Zeile, sie braucht keine Mausposition.
      const flaeche = zeile.getBoundingClientRect();
      fahre(zeile, flaeche.top + flaeche.height / 2, true);
    };
    const beiFokusEnde = (ereignis) => {
      if (!element.contains(ereignis.relatedTarget)) waehle(null);
    };
    element.addEventListener('pointermove', beiZeiger);
    element.addEventListener('pointerleave', beiVerlassen);
    element.addEventListener('focusin', beiFokus);
    element.addEventListener('focusout', beiFokusEnde);
    raeumeAuf = () => {
      element.removeEventListener('pointermove', beiZeiger);
      element.removeEventListener('pointerleave', beiVerlassen);
      element.removeEventListener('focusin', beiFokus);
      element.removeEventListener('focusout', beiFokusEnde);
      waehle(null);
      gsap.set(bilder, { clearProps: 'transform' });
      element.classList.remove(BAHN_KLASSE);
      raeumeAuf = null;
    };
  }

  // Die Bahn folgt der Fensterbreite: Wird das Fenster schmal, stehen die Fotos wieder im Fluss.
  const beiBreite = () => {
    if (breite.matches && !raeumeAuf) baueBahn();
    else if (!breite.matches && raeumeAuf) raeumeAuf();
  };
  if (breite) {
    breite.addEventListener('change', beiBreite);
    beiBreite();
  }

  return {
    zerstoere() {
      ausloeser.forEach((trigger) => trigger.kill());
      // Laufende Zähler enden auf dem belegten Wert.
      laeufe.forEach(({ lauf, fertig }) => {
        lauf.kill();
        fertig();
      });
      if (breite) breite.removeEventListener('change', beiBreite);
      if (raeumeAuf) raeumeAuf();
    },
  };
}
