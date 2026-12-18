// „Komm in unser Team“ als Abfahrtstafel (T-024): die Zeilen klappen einmal wie Fallblätter von
// oben auf, die ersten schneller hintereinander als die letzten. Ohne JavaScript und bei reduzierter
// Bewegung stehen sie einfach da.

export function init(element, { gsap, umgebung }) {
  const zeilen = element.querySelectorAll('[data-team-zeile]');
  if (umgebung.reduziert || zeilen.length === 0) return {};

  const kontext = gsap.context(() => {
    gsap.from(zeilen, {
      // Nur Deckkraft und Drehung: visibility:hidden nähme alle Stellenverweise aus der Tab-Folge.
      opacity: 0,
      rotationX: -80,
      y: 12,
      transformOrigin: '50% 0%',
      duration: 0.55,
      ease: 'power3.out',
      // Die ganze Tafel ist nach rund 0,8 s da; die Abstände werden nach hinten kleiner.
      stagger: { amount: 0.32, ease: 'power1.out' },
      // Danach gehören transform und opacity wieder dem CSS (Überfahren, Fokus).
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: element.querySelector('[data-team-tafel]') || element,
        start: 'top 82%',
        once: true,
      },
    });
  }, element);

  return {
    zerstoere() {
      kontext.revert();
    },
  };
}
