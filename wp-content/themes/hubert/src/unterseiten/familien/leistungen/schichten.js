// Gleistiefbau: Die Schichten unter dem Gleis liegen im Seitenfluss schon
// auseinander und sind beschriftet (so steht es ohne JavaScript und bei
// reduzierter Bewegung da). Mit Bewegung starten sie zusammengeschoben und
// fahren beim Scrollen als Explosionsansicht auseinander; die Namen blenden am
// Ende ein. Nur transform und opacity.

export const BEREIT_KLASSE = 'schichten-bereit';

/** Versatz einer Schicht im zusammengeschobenen Zustand: zur Mitte des Stapels hin. */
export const versatz = (index, anzahl, luft) => ((anzahl - 1) / 2 - index) * luft;

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const schichten = Array.from(element.querySelectorAll('[data-schicht]'));
  if (schichten.length < 2) return {};
  const namen = Array.from(element.querySelectorAll('[data-schicht-name]'));
  // Abstand zweier Schichten im Seitenfluss; neu gemessen bei jeder Auffrischung.
  const luft = () => schichten[1].offsetTop - schichten[0].offsetTop - schichten[0].offsetHeight;

  const kontext = gsap.context(() => {
    const zeit = gsap.timeline({
      scrollTrigger: { trigger: element, start: 'clamp(top 80%)', end: 'clamp(center 60%)', scrub: 0.5, invalidateOnRefresh: true },
    });
    zeit.fromTo(schichten, { y: (index) => versatz(index, schichten.length, luft()) }, { y: 0, ease: 'none', duration: 1 }, 0);
    zeit.fromTo(namen, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.3 }, 0.7);
  }, element);

  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
