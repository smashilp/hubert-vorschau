// Zahlen der Datenblätter (T-013): zerlegen, wieder zusammensetzen und als
// Maßstab aufteilen. Reine Funktionen ohne Browser; der Seiten-Generator und
// die Bewegung im Browser nutzen dieselben. Werte werden nie umgerechnet oder
// gerundet: Am Ende steht immer wörtlich der Text aus dem Datenblatt.

const ZAHL = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/;

/**
 * Erste Zahl eines Werts in deutscher Schreibweise („1.100 PS / 808 kW“,
 * „394,98 t“, „33,540 m“). Punkt mit drei Ziffern danach ist ein
 * Tausenderpunkt, das Komma trennt die Nachkommastellen.
 * @returns {{ vor: string, roh: string, nach: string, zahl: number, stellen: number, tausender: boolean } | null}
 */
export function zerlegeZahl(text) {
  const treffer = ZAHL.exec(text);
  if (!treffer) return null;
  const roh = treffer[0];
  const [ganz, bruch = ''] = roh.split(',');
  const zahl = Number(`${ganz.replace(/\./g, '')}${bruch ? `.${bruch}` : ''}`);
  if (!Number.isFinite(zahl)) return null;
  return {
    vor: text.slice(0, treffer.index),
    roh,
    nach: text.slice(treffer.index + roh.length),
    zahl,
    stellen: bruch.length,
    tausender: ganz.includes('.'),
  };
}

/** Zwischenstand beim Hochzählen in derselben Schreibweise wie das Original. */
export function schreibeZahl(teile, wert) {
  const fest = Math.max(0, Math.min(wert, teile.zahl)).toFixed(teile.stellen);
  const [ganz, bruch] = fest.split('.');
  const gruppiert = teile.tausender ? ganz.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ganz;
  return bruch ? `${gruppiert},${bruch}` : gruppiert;
}

/** Länge in Metern aus einem Wert wie „76,41 m“; alles andere ergibt null. */
export function leseMeter(text) {
  const teile = zerlegeZahl(text);
  // Nur „<Zahl> m“: „700 m/h“ oder „16 m lang“ sind keine eindeutige Länge.
  if (!teile || teile.vor.trim() || !/^\s*m\s*$/.test(teile.nach)) return null;
  return teile.zahl > 0 ? teile.zahl : null;
}

const SCHRITTE = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];

/**
 * Teilung der Maßstabsleiste: runde Marken in Metern, die letzte liegt auf oder
 * hinter der Maschinenlänge. Vier bis acht Abschnitte, damit die Beschriftung
 * auch am Handy Platz hat.
 * @returns {{ ende: number, schritt: number, marken: number[], anteil: number }}
 */
export function massstab(meter) {
  const schritt = SCHRITTE.find((s) => Math.ceil(meter / s) <= 8) || 1000;
  const ende = Math.ceil(meter / schritt) * schritt;
  const marken = [];
  for (let m = 0; m <= ende; m += schritt) marken.push(m);
  return { ende, schritt, marken, anteil: meter / ende };
}
