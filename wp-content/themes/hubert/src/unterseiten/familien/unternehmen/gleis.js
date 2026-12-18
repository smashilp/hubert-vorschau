// Gezeichnetes Gleis: Die Hülle fährt auf, das Raster darin fährt gleich weit
// gegenläufig. So stehen Schienen und Schwellen still und werden nur aufgedeckt
// (nur transform, kein Neuzeichnen der Linie je Bild).

export const DA_KLASSE = 'ist-da';
export const SOFORT_KLASSE = 'ist-sofort';

/**
 * @param achse 'x' (von links nach rechts) oder 'y' (von oben nach unten)
 * @param scrollTrigger Strecke, an der die Zeichnung hängt
 */
export function zeichneGleis(gsap, wurzel, achse, scrollTrigger) {
  const huelle = wurzel.querySelector('[data-gleis-huelle]');
  const raster = Array.from(wurzel.querySelectorAll('[data-gleis-raster]'));
  if (!huelle || !raster.length) return null;
  const weg = achse === 'x' ? 'xPercent' : 'yPercent';
  const zeit = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger });
  zeit.fromTo(huelle, { [weg]: -100 }, { [weg]: 0 }, 0);
  zeit.fromTo(raster, { [weg]: 100 }, { [weg]: 0 }, 0);
  return zeit;
}

/** Was beim Start schon im Bild oder darüber liegt, steht ohne Bewegung da; der Rest kommt einmal beim Scrollen. */
export function einmalImBild(ScrollTrigger, elemente, start, zeige) {
  return elemente.map((element, index) => {
    const trigger = ScrollTrigger.create({
      trigger: element,
      start,
      once: true,
      onEnter: () => zeige(element, false, index),
      // Nach einer Größenänderung: was dann schon im Bild liegt, bleibt nicht verdeckt.
      onRefresh: (selbst) => {
        if (selbst.scroll() >= selbst.start) zeige(element, true, index);
      },
    });
    if (trigger.scroll() >= trigger.start) zeige(element, true, index);
    return trigger;
  });
}
