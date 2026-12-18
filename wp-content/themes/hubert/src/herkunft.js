// Gemeinsame Herkunftsprüfung für alles, was das Theme nachlädt (Manifest,
// Bilder, Clips). Eigenes Modul, damit das Sofort-Paket dafür nicht die
// Scrollfilm-Logik mitlädt.

/**
 * Adresse relativ zu `basis` auflösen. Zurück kommt sie nur, wenn sie per http(s)
 * von derselben Herkunft stammt; fremde Hosts, data:, blob: und Ähnliches ergeben null.
 */
export function gleicheHerkunft(adresse, basis) {
  if (typeof adresse !== 'string' || adresse === '') return null;
  let ziel;
  let heimat;
  try {
    heimat = new URL(basis);
    ziel = new URL(adresse, heimat);
  } catch {
    return null;
  }
  if (ziel.protocol !== 'http:' && ziel.protocol !== 'https:') return null;
  return ziel.origin === heimat.origin ? ziel.href : null;
}
