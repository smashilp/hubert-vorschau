// Projekte (T-024): je Projekt zieht sich beim Erscheinen die Linie über die Spalte, der Inhalt
// rückt nach und die Menge zählt hoch. Das große Projekt führt, die drei anderen folgen dicht.
import { leseZahl, schreibeZahl, sperreBreite, stelleZahlenHer } from './zaehler.js';

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const strecken = Array.from(element.querySelectorAll('[data-strecke]'));
  if (strecken.length === 0) return {};

  const kontext = gsap.context(() => {
    strecken.forEach((strecke, i) => {
      const linie = strecke.querySelector('.vorhaben__linie');
      const inhalt = Array.from(strecke.children).filter((kind) => kind !== linie);
      const zahlKnoten = strecke.querySelector('[data-zaehler]');
      const zahl = zahlKnoten ? leseZahl(zahlKnoten.dataset.zaehler) : null;
      const zeitleiste = gsap.timeline({
        // Die drei kleinen Projekte stehen untereinander und erscheinen fast zugleich: kleiner Versatz.
        delay: i === 0 ? 0 : 0.06 * i,
        scrollTrigger: { trigger: strecke, start: 'top 86%', once: true },
      });
      if (linie) zeitleiste.fromTo(linie, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power3.out' }, 0);
      zeitleiste.from(inhalt, { opacity: 0, y: 28, duration: 0.6, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' }, 0.1);
      if (zahl) {
        const stand = { wert: 0 };
        const ziel = zahlKnoten.dataset.zaehler;
        let loese = () => {};
        zeitleiste.to(
          stand,
          {
            wert: zahl.wert,
            duration: 1.1,
            ease: 'power2.out',
            onStart: () => (loese = sperreBreite(zahlKnoten)),
            onUpdate: () => (zahlKnoten.textContent = schreibeZahl(stand.wert, zahl.stellen)),
            onComplete: () => {
              zahlKnoten.textContent = ziel;
              loese();
            },
          },
          0.1,
        );
      }
    });
  }, element);

  return {
    zerstoere() {
      kontext.revert();
      // Ein abgebrochener Zähler darf keinen Zwischenstand stehen lassen.
      stelleZahlenHer(element);
    },
  };
}
