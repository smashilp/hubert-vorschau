// Unternehmen und Kontakt (T-019): die Linie Nürnberg–Bochum. Das Gleis zeichnet
// sich beim Scrollen vom Hauptsitz zur Niederlassung (Hülle und Raster fahren
// gegenläufig, nur transform). Erreicht die Zeichenspitze einen Ort, leuchtet sein
// Punkt auf und der Name erscheint; rückwärts läuft alles zurück.
// Ohne JavaScript und bei reduzierter Bewegung steht die fertige Linie da.
import { DA_KLASSE } from './gleis.js';

export const BEREIT_KLASSE = 'landlinie-bereit';
// So weit vor seinem Ort darf die Zeichenspitze sein, damit der Punkt schon leuchtet.
export const VORLAUF = 0.02;

/** Ist der Ort bei diesem Fortschritt (0 bis 1) erreicht? Der Startort erst, wenn die Linie losläuft. */
export const ortErreicht = (anteil, fortschritt) => fortschritt > 0 && fortschritt >= Math.min(Math.max(anteil - VORLAUF, VORLAUF), 1 - VORLAUF);

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const huelle = element.querySelector('[data-gleis-huelle]');
  const raster = element.querySelector('[data-gleis-raster]');
  const orte = Array.from(element.querySelectorAll('[data-linie-ort]'));
  if (!huelle || !raster) return {};

  const stelle = (fortschritt) => {
    for (const ort of orte) {
      if (ortErreicht(Number(ort.getAttribute('data-linie-ort')), fortschritt)) ort.classList.add(DA_KLASSE);
      else ort.classList.remove(DA_KLASSE);
    }
  };

  // clamp: Reicht die Seite unter der Linie nicht aus, endet die Strecke am Seitenende, damit Bochum immer erreicht wird.
  const strecke = umgebung.mobil ? { trigger: element, start: 'clamp(top 86%)', end: 'clamp(top 34%)' } : { trigger: element, start: 'clamp(top 80%)', end: 'clamp(top 24%)' };
  let waechter = null;
  const kontext = gsap.context(() => {
    // Gezeichnet wird von rechts (Nürnberg) nach links (Bochum).
    const zeit = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { ...strecke, scrub: 0.4 } });
    zeit.fromTo(huelle, { xPercent: 100 }, { xPercent: 0 }, 0);
    zeit.fromTo(raster, { xPercent: -100 }, { xPercent: 0 }, 0);
    waechter = ScrollTrigger.create({
      ...strecke,
      onUpdate: (selbst) => stelle(selbst.progress),
      onRefresh: (selbst) => stelle(selbst.progress),
    });
  }, element);

  element.classList.add(BEREIT_KLASSE);
  stelle(waechter && typeof waechter.progress === 'number' ? waechter.progress : 0);

  return {
    zerstoere() {
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
      orte.forEach((ort) => ort.classList.remove(DA_KLASSE));
    },
  };
}
