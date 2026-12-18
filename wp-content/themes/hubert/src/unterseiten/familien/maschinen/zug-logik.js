// Rechenregeln des Arbeitszugs (T-013), ohne Browser prüfbar.

// So viel senkrechtes Scrollen kostet ein Pixel Fahrt zur Seite. Unter 1 fährt
// der Zug schneller, als man scrollt: 24 Wagen bleiben eine überschaubare Strecke.
export const SCROLL_JE_PIXEL = 0.7;
// Unter dieser Fensterhöhe passt ein Wagen nicht sauber in die angeheftete Bühne.
export const MINDEST_HOEHE = 600;

/** Weg, den die Wagenkette zur Seite fährt, bis der letzte Wagen im Bild steht. */
export const fahrweg = (ketteBreite, buehneBreite) => Math.max(0, Math.round(ketteBreite - buehneBreite));

/** Angeheftete Fahrt nur am großen Bildschirm, mit Bewegung und wenn es etwas zu fahren gibt. */
export const darfFahren = ({ mobil, reduziert, hoehe, weg }) => !mobil && !reduziert && hoehe >= MINDEST_HOEHE && weg > 0;

const begrenze = (wert) => Math.min(1, Math.max(0, wert));

/** Fortschritt der Fahrt (0 bis 1), bei dem ein Fahrzeug mittig in der Bühne steht. */
export function fortschrittFuer({ links, breite, buehneBreite, weg }) {
  if (weg <= 0) return 0;
  return begrenze((links + breite / 2 - buehneBreite / 2) / weg);
}

/**
 * Welche Gruppe gerade gestellt ist: die letzte Weiche, die die Bildmitte
 * erreicht hat. Vor der ersten Weiche gilt die erste Gruppe.
 * @param {number[]} weichen  linke Kanten der Weichen in der Kette, aufsteigend
 */
export function gestellteGruppe(weichen, { fortschritt, weg, buehneBreite }) {
  const mitte = fortschritt * weg + buehneBreite / 2;
  let gestellt = 0;
  weichen.forEach((kante, index) => {
    if (kante <= mitte) gestellt = index;
  });
  return gestellt;
}

/**
 * T-017: Index des Wagens, dessen Mitte der Bildmitte am nächsten liegt (für die Anzeige „Wagen 07 / 24“).
 * @param {number[]} mitten  Mitten der Wagen in der Kette
 */
export function naechsterWagen(mitten, bildmitte) {
  let bester = 0;
  mitten.forEach((mitte, index) => {
    if (Math.abs(mitte - bildmitte) < Math.abs(mitten[bester] - bildmitte)) bester = index;
  });
  return bester;
}
