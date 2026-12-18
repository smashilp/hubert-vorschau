// /leistungen/ als Strecke: Jede Leistung ist ein Streckenabschnitt mit einer
// Kilometertafel. Oben steht der Kilometer, unten zählt die Hundert-Meter-Ziffer
// beim Scrollen durch den Abschnitt mit. Am Rechner zeichnet sich dazu links ein
// Gleis über die ganze Strecke (nur transform). Die Tafeln sind Schmuck und für
// Vorleseprogramme ausgeblendet.

export const BEREIT_KLASSE = 'strecke-bereit';

/** Hundert-Meter-Ziffer (0 bis 9) für den Fortschritt durch einen Abschnitt (0 bis 1). */
export const hektometer = (fortschritt) => Math.min(9, Math.max(0, Math.floor((Number(fortschritt) || 0) * 10)));

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};

  const ausloeser = [];
  const ziffern = [];
  for (const abschnitt of element.querySelectorAll('[data-strecke-abschnitt]')) {
    const ziffer = abschnitt.querySelector('[data-tafel-hm]');
    if (!ziffer) continue;
    ziffern.push(ziffer);
    let stand = 0;
    ausloeser.push(
      ScrollTrigger.create({
        trigger: abschnitt,
        start: 'top 62%',
        end: 'bottom 62%',
        onUpdate: (selbst) => {
          const neu = hektometer(selbst.progress);
          // Nur schreiben, wenn sich die Ziffer ändert (zehn Schritte je Abschnitt).
          if (neu !== stand) {
            stand = neu;
            ziffer.textContent = String(neu);
          }
        },
      }),
    );
  }

  const gleis = umgebung.mobil ? null : element.querySelector('[data-strecke-fortschritt]');
  const kontext = gsap.context(() => {
    if (!gleis) return;
    gsap.fromTo(
      gleis,
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { trigger: element, start: 'top 62%', end: 'bottom 62%', scrub: 0.3 } },
    );
  }, element);

  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      ausloeser.forEach((trigger) => trigger.kill());
      kontext.revert();
      ziffern.forEach((ziffer) => (ziffer.textContent = '0'));
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
