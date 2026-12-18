// Abspann wie im Entwurf: die Kopfleiste tritt zurück, das Logo blendet in der
// Mitte ein. Fußzeile, Impressum und Datenschutz bleiben lesbar und erreichbar; mit
// Tastatur-Fokus ist auch die Kopfleiste sofort wieder da (CSS :focus-within).

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  const kopf = document.querySelector('[data-hubert-abschnitt="kopf"]');
  const logo = element.querySelector('[data-abspann-logo]');

  const kontext = gsap.context(() => {
    // Die Kopfleiste geht, sobald der Abspann den größten Teil des Bildes füllt.
    if (kopf) {
      ScrollTrigger.create({
        trigger: element,
        start: 'top 35%',
        onToggle: (trigger) => kopf.classList.toggle('kopf--weg', trigger.isActive),
      });
    }
    if (logo && !umgebung.reduziert) {
      gsap.fromTo(
        logo,
        // Wie im Entwurfsvideo: das Logo steht mittig und blendet nur ein.
        { opacity: 0 },
        {
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: element, start: 'top 85%', end: 'top 15%', scrub: 0.5 },
        },
      );
    }
  }, element);

  return {
    zerstoere() {
      kontext.revert();
      if (kopf) kopf.classList.remove('kopf--weg');
    },
  };
}
