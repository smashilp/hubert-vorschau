// Unternehmen: die drei Standorte als Stationen an einer Strecke. Das Gleis
// zeichnet sich beim Scrollen (Desktop von links nach rechts, Handy von oben
// nach unten); erreicht die Zeichenspitze eine Station, leuchtet ihre Marke auf
// und ihr Schild fährt heran. Beim Zurückscrollen läuft alles rückwärts.
import { DA_KLASSE, zeichneGleis } from './gleis.js';

export const BEREIT_KLASSE = 'stationen-bereit';

/** Anteil der Strecke, ab dem die Station `index` von `anzahl` erreicht ist. */
export const stationSchwelle = (index, anzahl) => (anzahl > 0 ? index / anzahl + 0.04 : 0);

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const stationen = Array.from(element.querySelectorAll('[data-station]'));
  let alleDa = false;

  const stelle = (fortschritt) => {
    stationen.forEach((station, index) => {
      const da = alleDa || fortschritt >= stationSchwelle(index, stationen.length);
      if (da) station.classList.add(DA_KLASSE);
      else station.classList.remove(DA_KLASSE);
    });
  };

  // Tastatur: Fokus in einer Station zeigt alle, und sie bleiben stehen.
  const beiFokus = () => {
    alleDa = true;
    stelle(1);
  };
  element.addEventListener('focusin', beiFokus);

  const strecke = umgebung.mobil
    ? { trigger: element, start: 'top 80%', end: 'bottom 80%' }
    : { trigger: element, start: 'top 82%', end: 'top 30%' };
  let waechter = null;
  const kontext = gsap.context(() => {
    zeichneGleis(gsap, element, umgebung.mobil ? 'y' : 'x', { ...strecke, scrub: 0.4 });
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
      element.removeEventListener('focusin', beiFokus);
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
      stationen.forEach((station) => station.classList.remove(DA_KLASSE));
    },
  };
}
