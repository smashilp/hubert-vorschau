// Läuft als kleines Skript im <head>, vor dem ersten Bild der Seite: Kommt der
// Besuch per Klick von einer eigenen Seite und übernimmt der Browser den
// Übergang nicht selbst (View Transitions), öffnet sich der Magenta-Verschluss
// rein per CSS (Klasse uebergang-auf). Ohne dieses Skript bleibt die Seite
// einfach sofort sichtbar.
import { sollOeffnen } from './uebergang-logik.js';

const wurzel = document.documentElement;
const eintrag = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : undefined;
const oeffnen = sollOeffnen({
  reduziert: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  herkunft: document.referrer,
  ursprung: window.location.origin,
  art: eintrag ? eintrag.type : undefined,
});

if (oeffnen) {
  if ('onpagereveal' in window) {
    // pagereveal kennt den Übergang des Browsers; nur ohne ihn springt der eigene ein.
    window.addEventListener('pagereveal', (ereignis) => {
      if (!ereignis.viewTransition) wurzel.classList.add('uebergang-auf');
    }, { once: true });
  } else {
    wurzel.classList.add('uebergang-auf');
  }
}
