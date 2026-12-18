// Entscheidungen des Seitenübergangs als reine Funktionen (ohne Browser testbar).

/**
 * Soll sich der Magenta-Verschluss beim Laden dieser Seite öffnen?
 * Nur nach einem Klick von einer eigenen Seite, nie bei Zurück/Vorwärts,
 * Neuladen oder reduzierter Bewegung.
 */
export function sollOeffnen({ reduziert, herkunft, ursprung, art }) {
  if (reduziert) return false;
  if (typeof herkunft !== 'string' || !herkunft.startsWith(`${ursprung}/`)) return false;
  return art === undefined || art === 'navigate';
}

/**
 * Ist dieser Klick ein Wechsel auf eine andere eigene Seite, den der Verschluss
 * begleiten darf? Neue Tabs, Downloads, PDFs, Sprungmarken und fremde Adressen nicht.
 */
export function istSeitenwechsel(klick, ort) {
  if (klick.verhindert || klick.taste !== 0 || klick.zusatztaste) return false;
  if (klick.download || (klick.ziel && klick.ziel !== '_self')) return false;
  let hin;
  let hier;
  try {
    hier = new URL(ort);
    hin = new URL(klick.href, hier);
  } catch {
    return false;
  }
  if (hin.protocol !== 'http:' && hin.protocol !== 'https:') return false;
  if (hin.origin !== hier.origin) return false;
  if (/\.(pdf|zip|jpe?g|png|webp|mp4)$/i.test(hin.pathname)) return false;
  // Gleiche Seite, nur andere Sprungmarke: kein Seitenwechsel.
  return !(hin.pathname === hier.pathname && hin.search === hier.search);
}
