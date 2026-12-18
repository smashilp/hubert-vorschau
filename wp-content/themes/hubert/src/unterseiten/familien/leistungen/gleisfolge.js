// Ablauf als Schrittfolge entlang eines Gleises (T-016). Beim Scrollen zeichnet
// sich das Gleis von oben nach unten (clip-path, ans Scrollen gekoppelt), und
// jeder Schritt tritt nach vorn, sobald das Gleis ihn erreicht. Zurückscrollen
// baut den Ablauf wieder ab. Die Bewegung der Schritte steht im CSS (transform,
// opacity); dieses Modul meldet nur den Stand. Ohne JavaScript, bei Fehlern und
// bei reduzierter Bewegung steht die Liste einfach da.

export const BEREIT_KLASSE = 'gleisfolge-bereit';
export const DA_KLASSE = 'ist-da';
// Höhe im Fenster, an der das Gleis „ankommt“: dort endet die Zeichnung, dort tritt ein Schritt vor.
export const MARKE = 'top 72%';

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const schritte = Array.from(element.querySelectorAll('[data-gleisfolge-schritt]'));
  if (!schritte.length) return {};
  const gleis = element.querySelector('[data-gleisfolge-gleis]');

  const ausloeser = schritte.map((schritt) => {
    const trigger = ScrollTrigger.create({
      trigger: schritt,
      start: MARKE,
      onEnter: () => schritt.classList.add(DA_KLASSE),
      onLeaveBack: () => schritt.classList.remove(DA_KLASSE),
      // Nach einer Größenänderung gilt der neue Stand, in beide Richtungen.
      onRefresh: (selbst) => {
        if (selbst.scroll() >= selbst.start) schritt.classList.add(DA_KLASSE);
        else schritt.classList.remove(DA_KLASSE);
      },
    });
    if (trigger.scroll() >= trigger.start) schritt.classList.add(DA_KLASSE);
    return trigger;
  });

  const kontext = gsap.context(() => {
    if (!gleis) return;
    gsap.fromTo(
      gleis,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: element, start: MARKE, end: 'bottom 72%', scrub: 0.3 } },
    );
  }, element);

  // Tastatur: Wer per Tab in einen Schritt kommt, sieht ihn sofort ganz.
  // Erst hier, nach allem, was scheitern kann: so bleibt bei einem Fehler kein Lauscher zurück.
  const beiFokus = (ereignis) => {
    for (const schritt of schritte) if (schritt.contains(ereignis.target)) schritt.classList.add(DA_KLASSE);
  };
  element.addEventListener('focusin', beiFokus);
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      ausloeser.forEach((trigger) => trigger.kill());
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
      schritte.forEach((schritt) => schritt.classList.remove(DA_KLASSE));
    },
  };
}
