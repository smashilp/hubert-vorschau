// Familie Maschinen, Ausbau T-017: zusätzliche Bausteine der Maschinen-, Gruppen-
// und Maschinenpark-Seiten. Die Namen tragen die Familie, damit sie mit keinem
// Baustein einer anderen Familie zusammenfallen. Zug, Kennwerte und Tafel (T-013)
// stehen weiter direkt im Einstieg (src/unterseiten/main.js).
export const abschnitte = {
  maschinenablauf: { lade: () => import('./ablauf.js') },
  maschineneinfahrt: { lade: () => import('./einfahrt.js') },
};
