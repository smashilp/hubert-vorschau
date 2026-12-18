// Kopf der Projektseiten: Die Strecke von Ort A nach Ort B zeichnet sich beim
// Scrollen als Gleis. Gezeichnet wird ohne Verzerrung: Ein Rahmen fährt von
// links herein, sein Inhalt gegenläufig (nur transform). Am Ende erscheinen der
// Zielort und die belegte Menge. Ohne JavaScript und bei reduzierter Bewegung
// steht die fertige Zeichnung da.

export const BEREIT_KLASSE = 'linie-bereit';
// Scrollweg, über den sich die Strecke zeichnet (die Seite hat kein Kopfbild,
// der Abschnitt liegt also schon beim Laden im Bild).
export const ZEICHENWEG = 420;

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const zug = element.querySelector('.verlauf__zug');
  const linie = element.querySelector('.verlauf__linie');
  if (!zug || !linie) return {};
  const ziel = Array.from(element.querySelectorAll('.verlauf__ort--b, .verlauf__marke'));

  const fenster = element.ownerDocument.defaultView;
  // Beginn: sobald der Abschnitt zu 18 % im Bild ist, frühestens ganz oben auf der Seite.
  const beginn = () => Math.max(0, element.getBoundingClientRect().top + fenster.scrollY - fenster.innerHeight * 0.82);

  // Ende: nach dem Zeichenweg, spätestens am Seitenende. So steht die Strecke auch auf
  // einer kurzen Seite fertig da, und Zielort und Menge bleiben nie verdeckt.
  const ende = () => {
    const erreichbar = fenster.document.documentElement.scrollHeight - fenster.innerHeight - beginn();
    return `+=${Math.max(1, Math.min(ZEICHENWEG, erreichbar))}`;
  };

  const kontext = gsap.context(() => {
    const zeit = gsap.timeline({
      scrollTrigger: { trigger: element, start: beginn, end: ende, scrub: 0.4, invalidateOnRefresh: true },
    });
    zeit.fromTo(zug, { xPercent: -101 }, { xPercent: 0, ease: 'none', duration: 1 }, 0);
    zeit.fromTo(linie, { xPercent: 101 }, { xPercent: 0, ease: 'none', duration: 1 }, 0);
    if (ziel.length) zeit.fromTo(ziel, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.18 }, 0.82);
  }, element);

  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
