// „Nach dem LCP“: wartet, bis das Posterbild des Abschnitts geladen ist, und
// dann auf Leerlauf (requestIdleCallback, Rückfall 1500 ms; performance-budgets.md 3a).
// Die Lauscher am Poster teilen sich einen AbortController: sobald einer feuert
// oder ein neuer Aufbau beginnt, sind beide wieder weg.

export function erstelleLeerlaufWarter(fenster) {
  const offene = new WeakMap(); // Poster → AbortController des laufenden Wartens

  function aufBild(poster) {
    if (!poster || poster.complete) return Promise.resolve();
    const vorher = offene.get(poster);
    if (vorher) vorher.abort();
    const schalter = new AbortController();
    offene.set(poster, schalter);
    return new Promise((fertig) => {
      const erledigt = () => {
        if (offene.get(poster) === schalter) offene.delete(poster);
        schalter.abort();
      };
      // Auch ein abgelöstes Warten endet: der alte Lauf merkt dann selbst, dass er abgebrochen ist.
      schalter.signal.addEventListener('abort', () => fertig(), { once: true });
      poster.addEventListener('load', erledigt, { signal: schalter.signal });
      poster.addEventListener('error', erledigt, { signal: schalter.signal });
    });
  }

  return function warteAufLeerlauf(element) {
    return aufBild(element.querySelector('img[fetchpriority="high"]')).then(
      () =>
        new Promise((fertig) => {
          if (typeof fenster.requestIdleCallback === 'function') fenster.requestIdleCallback(() => fertig(), { timeout: 1500 });
          else fenster.setTimeout(fertig, 1500);
        }),
    );
  };
}
