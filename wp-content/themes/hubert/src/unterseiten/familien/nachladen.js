// Nachladen je Familie (T-018): Jede Familie der Unterseiten hat einen eigenen Teil
// (teil-<familie>.js) mit all ihren Bausteinen. Der Einstieg kennt nur die Namen; der
// Teil wird erst geholt, wenn der Controller einen Abschnitt mit einem dieser Namen
// auf der Seite findet, und dann genau einmal. Lädt der Teil nicht, lehnt `lade` ab:
// Der Controller lässt den Abschnitt dann unbewegt im fertigen Zustand stehen.

/**
 * @param {() => Promise<{ bausteine: Record<string, { init: Function }> }>} hole  dynamischer Import des Teils
 * @param {string[]} namen  Bausteine der Familie
 * @returns {Record<string, { lade: () => Promise<{ init: Function }> }>}
 */
export function nachgeladen(hole, namen) {
  let teil = null;
  const lade = (name) => () => {
    // Ein gescheiterter Abruf wird beim nächsten Aufbau noch einmal versucht.
    teil = teil || hole().catch((fehler) => ((teil = null), Promise.reject(fehler)));
    return teil.then((modul) => {
      const baustein = modul.bausteine[name];
      if (!baustein || typeof baustein.init !== 'function') throw new Error(`Baustein „${name}“ fehlt im nachgeladenen Teil`);
      return baustein;
    });
  };
  return Object.fromEntries(namen.map((name) => [name, { lade: lade(name) }]));
}
