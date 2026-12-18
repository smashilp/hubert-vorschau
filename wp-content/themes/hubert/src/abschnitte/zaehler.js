// Zählt eine belegte Zahl beim Erscheinen einmal hoch (T-024). Die Zahl steht fertig im Markup;
// gezählt wird nur, wenn das Skript läuft. Deutsche Schreibweise mit Komma bleibt erhalten.

/** „95,0“ → { wert: 95, stellen: 1 }; nichts Lesbares ergibt null. */
export function leseZahl(text) {
  const treffer = /^(\d+)(?:,(\d+))?$/.exec(String(text || '').trim());
  if (!treffer) return null;
  const stellen = treffer[2] ? treffer[2].length : 0;
  return { wert: Number(`${treffer[1]}.${treffer[2] || 0}`), stellen };
}

/** Zwischenstand in deutscher Schreibweise; am Ende steht genau die Zahl aus dem Markup. */
export function schreibeZahl(wert, stellen) {
  return new Intl.NumberFormat('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen, useGrouping: false }).format(wert);
}

/**
 * Hält die Breite der fertigen Zahl fest, solange gezählt wird: „0,0“ ist schmaler als „95,0“,
 * ohne feste Breite verschöbe das Zählen die Nachbarn (gemessen als Layoutsprung).
 * Zurück kommt die Funktion, die die Sperre wieder löst.
 */
export function sperreBreite(knoten) {
  const breite = knoten.getBoundingClientRect ? knoten.getBoundingClientRect().width : 0;
  if (!(breite > 0) || !knoten.style) return () => {};
  knoten.style.display = 'inline-block';
  knoten.style.minWidth = `${breite}px`;
  return () => {
    knoten.style.display = '';
    knoten.style.minWidth = '';
  };
}

/** Nach einem Abbau mitten im Zählen: jede Zahl steht wieder wie im Markup, ohne Breitensperre. */
export function stelleZahlenHer(wurzel) {
  for (const knoten of wurzel.querySelectorAll('[data-zaehler]')) {
    knoten.textContent = knoten.dataset.zaehler;
    if (knoten.style) {
      knoten.style.display = '';
      knoten.style.minWidth = '';
    }
  }
}

/** Legt für jedes [data-zaehler] in `wurzel` einen einmaligen Zähler an (innerhalb eines gsap.context). */
export function zaehle(gsap, wurzel, { ausloeser = wurzel, start = 'top 80%' } = {}) {
  for (const knoten of wurzel.querySelectorAll('[data-zaehler]')) {
    const zahl = leseZahl(knoten.dataset.zaehler);
    if (!zahl) continue;
    const stand = { wert: 0 };
    // Ziel ist die Zahl aus dem Markup-Merkmal, nicht der gerade sichtbare Text (der kann ein Zwischenstand sein).
    const ziel = knoten.dataset.zaehler;
    let loese = () => {};
    gsap.to(stand, {
      wert: zahl.wert,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: { trigger: ausloeser, start, once: true },
      onStart: () => (loese = sperreBreite(knoten)),
      onUpdate: () => (knoten.textContent = schreibeZahl(stand.wert, zahl.stellen)),
      onComplete: () => {
        knoten.textContent = ziel;
        loese();
      },
    });
  }
}
