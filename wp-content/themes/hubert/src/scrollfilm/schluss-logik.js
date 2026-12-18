// Reine Funktionen der Schlussfahrt (T-024: selbstlaufende Videoschleife statt Bildfolge am Scrollen).
// Kein DOM, kein GSAP: läuft unter `node --test` (tests/motion/schluss.test.mjs) und im Browser gleich.
import { gleicheHerkunft } from '../herkunft.js';

// So weit vor dem Abschnitt beginnt das Laden des Videos (Anteil der Fensterhöhe).
export const VORLAUF = 1;

export const TEXT_ANHALTEN = 'Film anhalten';
export const TEXT_ABSPIELEN = 'Film abspielen';

/**
 * Quellen des Videos in der Reihenfolge, in der der Browser sie versuchen soll: erst WebM/AV1
 * (kleiner), dann MP4/H.264 (läuft überall). Am Handy die Hochformat-Fassung, wenn es sie gibt.
 * Fremde Herkunft, data: und blob: fallen heraus.
 */
export function videoQuellen(daten, { mobil = false, basis } = {}) {
  const d = daten || {};
  const paare = [
    [mobil && d.webmMobil ? d.webmMobil : d.webm, 'video/webm; codecs="av01.0.05M.08"'],
    [mobil && d.mp4Mobil ? d.mp4Mobil : d.mp4, 'video/mp4'],
  ];
  const liste = [];
  for (const [adresse, typ] of paare) {
    const ziel = gleicheHerkunft(adresse, basis);
    if (ziel) liste.push({ adresse: ziel, typ });
  }
  return liste;
}

/** Das Video läuft nur im Bild, bei sichtbarem Tab und solange niemand es angehalten hat. */
export function sollLaufen({ imBild = false, verdeckt = false, angehalten = false } = {}) {
  return imBild && !verdeckt && !angehalten;
}

/** Datensparen oder sehr langsames Netz: kein Video, das Standbild bleibt. */
export function videoErlaubt({ reduzierteBewegung = false, saveData = false } = {}) {
  // Wim 17.12.2026: Filme laufen immer von selbst; nur „Bewegung reduzieren“ und ausdrückliches Datensparen halten sie an
  return !(reduzierteBewegung || saveData === true);
}
