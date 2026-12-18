// Einfahrt (T-017): Das Foto der Maschine fährt beim Scrollen von rechts ins Bild,
// darunter zeichnet sich das Gleis.
//   [data-einfahrt-bild]   Rahmen des Fotos, fährt ein (transform) und deckt auf (clip-path)
//   [data-einfahrt-gleis]  Linie unter dem Foto, zeichnet sich von links (transform)
// Am Handy ist der Weg kürzer, damit nichts über den Rand ragt. Ohne JavaScript
// und bei reduzierter Bewegung steht das Foto einfach da.

export const BEREIT_KLASSE = 'einfahrt-bereit';
// Weg der Einfahrt in Prozent der Bildbreite.
export const WEG = { gross: 22, mobil: 8 };

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const bild = element.querySelector('[data-einfahrt-bild]');
  if (!bild) return {};
  const gleis = element.querySelector('[data-einfahrt-gleis]');
  const weg = umgebung.mobil ? WEG.mobil : WEG.gross;

  const kontext = gsap.context(() => {
    const ablauf = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: element, start: 'top 92%', end: 'top 38%', scrub: 0.5 },
    });
    ablauf.fromTo(bild, { xPercent: weg, clipPath: 'inset(0% 0% 0% 100%)' }, { xPercent: 0, clipPath: 'inset(0% 0% 0% 0%)' }, 0);
    if (gleis) ablauf.fromTo(gleis, { scaleX: 0 }, { scaleX: 1 }, 0);
  }, element);
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
