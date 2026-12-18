// Karriere (T-019): offene Stellen als Abfahrtstafel. Kommt eine Zeile ins Bild,
// klappen ihre Felder (Ort, Beschäftigung, Start) nacheinander um wie die Blätter
// einer Fallblattanzeige. Die Bewegung steht im CSS (nur transform und opacity);
// dieses Modul meldet nur, wann eine Zeile da ist. Die Titel und „Bewerben“ sind
// immer lesbar. Ohne JavaScript und bei reduzierter Bewegung steht die Tafel fertig da.
import { DA_KLASSE, SOFORT_KLASSE, einmalImBild } from './gleis.js';

export const BEREIT_KLASSE = 'abfahrt-bereit';
// Abstand zwischen zwei Feldern einer Zeile in Millisekunden (steht auch im CSS als --klappen-takt).
export const KLAPPEN_TAKT = 90;

export function init(element, { ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const zeilen = Array.from(element.querySelectorAll('[data-abfahrt-zeile]'));
  if (!zeilen.length) return {};

  const zeige = (zeile, sofort) => {
    if (sofort) zeile.classList.add(SOFORT_KLASSE);
    zeile.classList.add(DA_KLASSE);
  };
  // Gemessen wird an der ganzen Zeile der Tafel: Die Feldliste selbst hat am Desktop keinen eigenen Kasten (display: contents).
  const zeileVon = (trigger) => zeilen.find((zeile) => zeile === trigger || zeile.parentNode === trigger);
  const ausloeser = einmalImBild(
    ScrollTrigger,
    zeilen.map((zeile) => zeile.parentNode || zeile),
    'top 86%',
    (trigger, sofort) => zeige(zeileVon(trigger), sofort),
  );

  // Tastatur: Wer per Tab in eine Zeile kommt, sieht ihre Felder sofort.
  const beiFokus = (ereignis) => {
    for (const zeile of zeilen) if (zeile.parentNode && zeile.parentNode.contains(ereignis.target)) zeige(zeile, true);
  };
  element.addEventListener('focusin', beiFokus);
  element.style.setProperty('--klappen-takt', `${KLAPPEN_TAKT}ms`);
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      ausloeser.forEach((trigger) => trigger.kill());
      element.style.removeProperty('--klappen-takt');
      element.classList.remove(BEREIT_KLASSE);
      zeilen.forEach((zeile) => zeile.classList.remove(DA_KLASSE, SOFORT_KLASSE));
    },
  };
}
