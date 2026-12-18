// Reine Funktionen der Zug-Szene (E14): Adressen der Felder und Kameradaten.
// Kein DOM, kein GSAP (tests/motion/wegweiser.test.mjs).

export const BEREICH_PARAMETER = 'bereich';

const begrenze = (wert, min, max) => Math.min(max, Math.max(min, wert));
const zahl = (wert, ersatz) => (Number.isFinite(wert) ? wert : ersatz);

/** Offenen Bereich aus der Adresse lesen; nur bekannte Namen zählen. */
export function leseBereich(suche, erlaubte) {
  const wert = new URLSearchParams(suche || '').get(BEREICH_PARAMETER);
  return wert && erlaubte.includes(wert) ? wert : null;
}

/** Adresse derselben Seite mit gesetztem (oder entferntem) Bereich; alles andere bleibt. */
export function adresseMit(seite, bereich) {
  const adresse = new URL(seite);
  if (bereich) adresse.searchParams.set(BEREICH_PARAMETER, bereich);
  else adresse.searchParams.delete(BEREICH_PARAMETER);
  return adresse.pathname + adresse.search + adresse.hash;
}

/** Das Feld steht gegenüber dem Bildausschnitt, damit der sichtbar bleibt. */
export function feldSeite(fokus) {
  return fokus && fokus.x > 50 ? 'links' : 'rechts';
}

/** Bildausschnitt → Drehpunkt und Maßstab für den Platzhalter-Zoom. */
export function kameraZiel(fokus) {
  const x = begrenze(zahl(fokus && fokus.x, 50), 0, 100);
  const y = begrenze(zahl(fokus && fokus.y, 50), 0, 100);
  return { transformOrigin: `${x}% ${y}%`, scale: begrenze(zahl(fokus && fokus.zoom, 1), 1, 3) };
}

/** Clips nur vorladen, wenn die Verbindung es hergibt (kein Datensparen, kein 2g/3g). */
export function vorladenErlaubt({ saveData, effectiveType } = {}) {
  if (saveData === true) return false;
  return !(effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g');
}

const text = (wert) => (typeof wert === 'string' && wert ? wert : null);

/**
 * Kameradaten je Bereich: { clip, rueckwaerts, fokus }. Mit Clip läuft die Fahrt
 * als Video, ohne Clip als Zoom im Standbild. `mobil: { clip, rueckwaerts }` nennt
 * die Hochformat-Fassung; sie gilt am Handy, sonst die Querformat-Fassung.
 */
export function leseKameradaten(inhalt, erlaubte, { mobil = false } = {}) {
  let roh = {};
  try {
    roh = JSON.parse(inhalt) || {};
  } catch {
    roh = {};
  }
  const daten = {};
  for (const bereich of erlaubte) {
    const eintrag = roh[bereich] || {};
    const fokus = eintrag.fokus || {};
    const hoch = mobil && eintrag.mobil && typeof eintrag.mobil === 'object' ? eintrag.mobil : {};
    daten[bereich] = {
      clip: text(hoch.clip) || text(eintrag.clip),
      rueckwaerts: text(hoch.clip) ? text(hoch.rueckwaerts) : text(eintrag.rueckwaerts),
      fokus: { x: zahl(fokus.x, 50), y: zahl(fokus.y, 50), zoom: zahl(fokus.zoom, 1) },
    };
  }
  return daten;
}
