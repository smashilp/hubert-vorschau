// Leistungen als Bildbühne (T-024): Am Desktop ist die Bühne per CSS angeheftet. Links stehen die
// vier Sparten, rechts liegen ihre Fotos übereinander; mit dem Scrollen deckt sich das nächste Foto
// von unten auf, und die zugehörige Sparte wird hervorgehoben. Am Handy steht jede Sparte mit ihrem
// Foto untereinander und blendet beim Erscheinen ein.
import { beobachteGrenze } from './chronik.js';

/** Welche Sparte bei diesem Fortschritt (0..1) vorn steht. */
export function aktivePunkt(fortschritt, anzahl) {
  if (!(anzahl > 0)) return 0;
  const p = Number.isFinite(fortschritt) ? Math.min(1, Math.max(0, fortschritt)) : 0;
  return Math.min(anzahl - 1, Math.floor(p * anzahl));
}

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const halter = element.querySelector('[data-buehne]');
  const punkte = Array.from(element.querySelectorAll('[data-buehne-punkt]'));
  const bilder = punkte.map((punkt) => punkt.querySelector('[data-buehne-bild]'));
  if (!halter || punkte.length === 0) return {};

  let aktiv = -1;
  const markiere = (index) => {
    if (index === aktiv) return;
    aktiv = index;
    punkte.forEach((punkt, i) => punkt.classList.toggle('ist-da', i === index));
  };

  const baue = () => gsap.context(() => {
    const angeheftet = getComputedStyle(halter).position === 'sticky';
    aktiv = -1;
    if (angeheftet) {
      const kante = () => parseFloat(getComputedStyle(halter).top) || 0;
      const anzahl = punkte.length;
      const zeitleiste = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: element,
          start: () => `top ${kante()}px`,
          end: () => `bottom ${kante() + halter.offsetHeight}px`,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          markiere(aktivePunkt(this.progress(), anzahl));
        },
      });
      bilder.forEach((bild, i) => {
        if (!bild) return;
        const foto = bild.querySelector('img');
        // Jedes Foto rückt über seine ganze Standzeit leicht zurück (ruhige Tiefe).
        if (foto) zeitleiste.fromTo(foto, { scale: 1.12 }, { scale: 1, duration: 1.4 }, Math.max(0, i - 0.4));
        if (i === 0) return;
        // Das Aufdecken sitzt mittig auf dem Wechsel zur Sparte i.
        zeitleiste.fromTo(bild, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power1.inOut' }, i - 0.25);
      });
      zeitleiste.set({}, {}, anzahl);
      markiere(0);
    } else {
      for (const punkt of punkte) {
        gsap.from(punkt, {
          opacity: 0,
          y: 36,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: punkt, start: 'top 88%', once: true },
        });
      }
    }
  }, element);

  let kontext = baue();
  // Wie in der Chronik: an der 900-px-Grenze des CSS baut der Abschnitt sich selbst neu auf.
  const lauscher = beobachteGrenze(() => {
    kontext.revert();
    for (const punkt of punkte) punkt.classList.remove('ist-da');
    kontext = baue();
  });

  return {
    zerstoere() {
      lauscher();
      kontext.revert();
      for (const punkt of punkte) punkt.classList.remove('ist-da');
    },
  };
}
