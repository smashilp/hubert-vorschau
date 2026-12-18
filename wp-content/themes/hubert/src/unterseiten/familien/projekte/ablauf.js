// Ablauf in Schritten: Links füllt sich eine Schiene beim Scrollen, jeder Schritt
// wird aktiv, sobald er die Lesehöhe erreicht (und wieder ruhig, wenn man
// zurückscrollt). Die Bewegung selbst steht im CSS (transform, opacity). Ohne
// JavaScript und bei reduzierter Bewegung stehen alle Schritte fertig da.

export const BEREIT_KLASSE = 'pablauf-bereit';
export const AKTIV_KLASSE = 'ist-aktiv';

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const schritte = Array.from(element.querySelectorAll('[data-ablauf-schritt]'));
  if (!schritte.length) return {};
  const fortschritt = element.querySelector('[data-ablauf-fortschritt]');
  const ausloeser = schritte.map((schritt) =>
    ScrollTrigger.create({
      trigger: schritt,
      start: 'clamp(top 72%)',
      onEnter: () => schritt.classList.add(AKTIV_KLASSE),
      // Ein Schritt mit Tastaturfokus bleibt lesbar, auch wenn man zurückscrollt.
      onLeaveBack: () => schritt.contains(element.ownerDocument.activeElement) || schritt.classList.remove(AKTIV_KLASSE),
      // Nach einer Größenänderung: was dann schon über der Lesehöhe liegt, ist aktiv.
      onRefresh: (selbst) => schritt.classList.toggle(AKTIV_KLASSE, selbst.scroll() >= selbst.start || schritt.contains(element.ownerDocument.activeElement)),
    }),
  );
  ausloeser.forEach((trigger, i) => {
    if (trigger.scroll() >= trigger.start) schritte[i].classList.add(AKTIV_KLASSE);
  });

  // Tastatur: Wer per Tab in einen Schritt kommt, sieht ihn sofort.
  const beiFokus = (ereignis) => {
    for (const schritt of schritte) if (schritt.contains(ereignis.target)) schritt.classList.add(AKTIV_KLASSE);
  };
  element.addEventListener('focusin', beiFokus);

  const kontext = gsap.context(() => {
    if (!fortschritt) return;
    gsap.fromTo(fortschritt, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: element, start: 'clamp(top 72%)', end: 'clamp(bottom 72%)', scrub: 0.3 } });
  }, element);

  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      ausloeser.forEach((trigger) => trigger.kill());
      kontext.revert();
      schritte.forEach((schritt) => schritt.classList.remove(AKTIV_KLASSE));
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
