// Bild im Schwellenraster: Acht senkrechte „Schwellen“ in der Farbe des
// Abschnitts decken das Foto ab und ziehen sich gestaffelt zusammen (nur
// transform, die Bewegung steht im CSS). Dieses Modul meldet nur den Eintritt.
// Ohne JavaScript, bei Fehlern und bei reduzierter Bewegung ist das Foto einfach da.

export const BEREIT_KLASSE = 'raster-bereit';
export const DA_KLASSE = 'ist-da';
export const SOFORT_KLASSE = 'ist-sofort';

export function init(element, { ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};

  const zeige = (sofort) => {
    if (sofort) element.classList.add(SOFORT_KLASSE);
    element.classList.add(DA_KLASSE);
  };
  const trigger = ScrollTrigger.create({
    trigger: element,
    start: 'top 86%',
    once: true,
    onEnter: () => zeige(false),
    // Nach einer Größenänderung: was dann schon im Bild liegt, bleibt nicht verdeckt.
    onRefresh: (selbst) => {
      if (selbst.scroll() >= selbst.start) zeige(true);
    },
  });
  // Was beim Start schon im Bild oder darüber liegt, steht ohne Bewegung da.
  if (trigger.scroll() >= trigger.start) zeige(true);

  // Tastatur: Liegt das Bild in einem Verweis, zeigt der Fokus es sofort.
  const halter = element.closest('a');
  const beiFokus = () => zeige(true);
  if (halter) halter.addEventListener('focusin', beiFokus);

  // Erst jetzt gilt der verdeckte Ausgangszustand im CSS.
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      if (halter) halter.removeEventListener('focusin', beiFokus);
      trigger.kill();
      element.classList.remove(BEREIT_KLASSE, DA_KLASSE, SOFORT_KLASSE);
    },
  };
}
