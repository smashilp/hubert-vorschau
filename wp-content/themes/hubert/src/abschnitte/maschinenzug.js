// Maschinenpark als Zug (T-024): die vier Maschinen fahren beim Hereinscrollen von rechts ein. Die
// hinteren Wagen hängen dabei etwas nach, als zöge die Kupplung sie mit; am Ziel steht der Zug bündig.
// Darunter zählen die Zahlen der Website einmal hoch. Ohne JavaScript steht alles da.
import { stelleZahlenHer, zaehle } from './zaehler.js';

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const reihe = element.querySelector('[data-zug-reihe]');
  const wagen = Array.from(element.querySelectorAll('[data-zug-wagen]'));
  if (!reihe || wagen.length === 0) return {};

  const kontext = gsap.context(() => {
    const zeitleiste = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: reihe, start: 'top 95%', end: 'top 30%', scrub: 0.6 },
    });
    // Der ganze Zug kommt von rechts; jeder Wagen startet zusätzlich ein Stück weiter hinten.
    zeitleiste.fromTo(reihe, { xPercent: 42 }, { xPercent: 0, duration: 1, ease: 'power2.out' }, 0);
    wagen.forEach((einer, i) => {
      zeitleiste.fromTo(einer, { xPercent: i * 14, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1, ease: 'power2.out' }, 0);
    });
    zaehle(gsap, element, { ausloeser: element.querySelector('.fuhrpark__zahlen') || element, start: 'top 85%' });
  }, element);

  return {
    zerstoere() {
      kontext.revert();
      // Ein abgebrochener Zähler darf keinen Zwischenstand stehen lassen.
      stelleZahlenHer(element);
    },
  };
}
