// Kennzahlen zählen einmal hoch. Die Zahl im HTML ist der belegte Endwert; hier
// wird sie nur gelesen und in deutscher Schreibweise wieder geschrieben.

/** „95,0“ → { wert: 95, stellen: 1 }; „1.200“ → { wert: 1200, stellen: 0 }. */
export function leseZahl(text) {
  const sauber = String(text).trim();
  if (!/^\d{1,3}(?:\.\d{3})*(?:,\d+)?$|^\d+(?:,\d+)?$/.test(sauber)) return null;
  const [ganz, bruch = ''] = sauber.replace(/\./g, '').split(',');
  return { wert: Number(`${ganz}.${bruch || '0'}`), stellen: bruch.length };
}

export const schreibeZahl = (wert, stellen) => wert.toFixed(stellen).replace('.', ',');

/** Zählt alle Kennzahlen eines Elements einmal von null zum Endwert. Gibt die Läufe zurück. */
export function zaehleHoch(element, gsap) {
  const laeufe = [];
  for (const feld of element.querySelectorAll('[data-zaehler]')) {
    const ende = feld.textContent;
    const zahl = leseZahl(ende);
    if (!zahl) continue;
    const stand = { wert: 0 };
    // Feste Breite, damit die Einheit daneben beim Zählen nicht wandert.
    feld.style.setProperty('min-width', `${ende.length}ch`);
    feld.textContent = schreibeZahl(0, zahl.stellen);
    const fertig = () => {
      feld.textContent = ende;
      feld.style.removeProperty('min-width');
    };
    const lauf = gsap.to(stand, {
      wert: zahl.wert,
      duration: 1.1,
      ease: 'power2.out',
      onUpdate: () => (feld.textContent = schreibeZahl(stand.wert, zahl.stellen)),
      onComplete: fertig,
    });
    laeufe.push({ lauf, fertig });
  }
  return laeufe;
}
