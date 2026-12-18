// Film-Kopf der Unterseiten: Das Bild zieht beim Scrollen langsam nach (nur
// transform). Die Überschrift mit Magenta-Wischfläche läuft ohne JavaScript per CSS.

export function init(element, { gsap, umgebung }) {
  const bild = element.querySelector('[data-filmkopf-bild] img');
  if (!bild || umgebung.reduziert) return {};

  const kontext = gsap.context(() => {
    gsap.fromTo(
      bild,
      { yPercent: 0, scale: 1.08 },
      {
        yPercent: 9,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 0, end: 'bottom top', scrub: true },
      },
    );
  }, element);

  return {
    zerstoere() {
      kontext.revert();
    },
  };
}
