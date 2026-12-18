// Kontakt: drei Standorte als Karten mit Signal. Kommt eine Karte ins Bild,
// geht ihr Signal an (Licht, ein Ring, Magenta-Kante). Stehen die Karten
// nebeneinander, schalten sie nacheinander wie Signale an einer Strecke.
// Die Karten selbst sind immer lesbar; nur das Licht wartet auf das Scrollen.
import { einmalImBild } from './gleis.js';

export const BEREIT_KLASSE = 'signale-bereit';
export const AN_KLASSE = 'ist-an';
// Abstand zwischen zwei Signalen einer Reihe in Millisekunden.
export const SIGNAL_TAKT = 140;

export function init(element, { ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const karten = Array.from(element.querySelectorAll('[data-signal]'));

  const schalte = (karte, sofort, index) => {
    // Untereinander (Handy) kommt jede Karte für sich; nebeneinander zählt die Reihenfolge.
    karte.style.setProperty('--signal-wartezeit', `${sofort || umgebung.mobil ? 0 : index * SIGNAL_TAKT}ms`);
    karte.classList.add(AN_KLASSE);
  };
  // Die Karte ist schon gut zu sehen, wenn ihr Signal schaltet (Kartenmitte im unteren Drittel).
  const ausloeser = einmalImBild(ScrollTrigger, karten, 'center 66%', schalte);
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      ausloeser.forEach((trigger) => trigger.kill());
      element.classList.remove(BEREIT_KLASSE);
      karten.forEach((karte) => {
        karte.classList.remove(AN_KLASSE);
        karte.style.removeProperty('--signal-wartezeit');
      });
    },
  };
}
