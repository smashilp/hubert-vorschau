// Standorte (T-024): die Linie von Bochum nach Nürnberg zieht sich mit dem Scrollen, die Orte
// erscheinen, wenn die Linie sie erreicht; die drei Adressen blenden gestaffelt ein.

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const karte = element.querySelector('[data-orte-karte]');
  const weg = element.querySelector('[data-orte-weg]');
  const punkte = Array.from(element.querySelectorAll('[data-orte-punkt]'));
  const orte = Array.from(element.querySelectorAll('[data-orte-ort]'));
  if (!karte || !weg) return {};

  const kontext = gsap.context(() => {
    const zeitleiste = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: karte, start: 'top 80%', end: 'bottom 55%', scrub: 0.5 },
    });
    zeitleiste.fromTo(weg, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, 0);
    // Bochum steht am Anfang der Linie, Fürth und Nürnberg an ihrem Ende.
    const wann = [0, 0.86, 0.92];
    punkte.forEach((punkt, i) => {
      zeitleiste.fromTo(punkt, { opacity: 0 }, { opacity: 1, duration: 0.08 }, wann[Math.min(i, wann.length - 1)]);
    });
    zeitleiste.set({}, {}, 1);
    if (orte.length) {
      gsap.from(orte, {
        opacity: 0,
        y: 24,
        duration: 0.55,
        ease: 'power3.out',
        stagger: { each: 0.07, ease: 'power1.out' },
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: orte[0], start: 'top 88%', once: true },
      });
    }
  }, element);

  return {
    zerstoere() {
      kontext.revert();
    },
  };
}
