// Stellenseiten, bewusst ruhig:
//   lesefortschritt  schmale Leiste unter der Kopfleiste, die mit dem Lesen wächst
//   bewerbeleiste    fest stehendes „Jetzt bewerben“; tritt zurück, solange derselbe
//                    Knopf im Abschnitt „Bewerbung“ im Bild ist
// Die Leiste steht ohne JavaScript per CSS (position: sticky) schon fest.

export const FORTSCHRITT_BEREIT = 'lesefortschritt-bereit';
export const WEG_KLASSE = 'ist-weg';
// Pixel, um die die Leiste früher wiederkommt, als der Knopf unter der Kopfleiste verschwindet.
export const VORLAUF = 24;

export const lesefortschritt = {
  init(element, { gsap, umgebung }) {
    const balken = element.querySelector('[data-fortschritt]');
    const lese = element.closest('.lese');
    if (umgebung.reduziert || !balken || !lese) return {};
    const kontext = gsap.context(() => {
      gsap.fromTo(balken, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: lese, start: 'top 20%', end: 'bottom bottom', scrub: true } });
    }, element);
    element.classList.add(FORTSCHRITT_BEREIT);
    return {
      zerstoere() {
        kontext.revert();
        element.classList.remove(FORTSCHRITT_BEREIT);
      },
    };
  },
};

export const bewerbeleiste = {
  init(element, { ScrollTrigger }) {
    // Gemessen wird am Knopf im Abschnitt selbst: Die Leiste weicht erst, wenn er
    // wirklich im Bild ist, und kommt wieder, sobald er oben hinausläuft.
    const abschnitt = document.getElementById('bewerbung');
    const ziel = abschnitt ? abschnitt.querySelector('.knopf') : null;
    if (!ziel) return {};
    // Oben endet das Bild an der fest stehenden Kopfleiste, nicht am Fensterrand. Dazu etwas
    // Vorlauf: Beim Vermessen kann der Knopf noch um den Einblend-Versatz der Lesefläche tiefer liegen.
    const kopf = document.querySelector('.kopf');
    const trigger = ScrollTrigger.create({
      trigger: ziel,
      start: 'bottom 88%',
      end: () => `bottom ${(kopf ? kopf.offsetHeight : 0) + VORLAUF}px`,
      onToggle: (selbst) => {
        if (selbst.isActive) element.classList.add(WEG_KLASSE);
        else element.classList.remove(WEG_KLASSE);
      },
    });
    if (trigger.isActive) element.classList.add(WEG_KLASSE);
    return {
      zerstoere() {
        trigger.kill();
        element.classList.remove(WEG_KLASSE);
      },
    };
  },
};
