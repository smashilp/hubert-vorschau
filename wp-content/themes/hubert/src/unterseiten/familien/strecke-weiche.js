// Weiche für den Baustein „strecke“ (T-014). Zwei Familien haben ihn unabhängig
// voneinander so genannt:
//   Unternehmen: der Zeitstrahl der Firmengeschichte (Halte mit Jahreszahl)
//   Leistungen:  die Strecke mit Kilometrierung über die Leistungsübersicht
// Der Controller kennt je Namen nur einen Baustein. Ohne Weiche gewinnt die
// zuletzt eingetragene Familie, und der andere Baustein bleibt stehen. Welcher
// gemeint ist, sagt das Markup des Elements selbst.
// T-020: Die Weiche bindet keinen der beiden Bausteine mehr fest ein. Sie wählt nach
// dem Markup die Familie und holt den Baustein aus deren nachgeladenem Teil
// (siehe nachladen.js); in der Grundlast bleibt nur diese Wahl.
import { abschnitte as unternehmen } from './unternehmen/index.js';
import { abschnitte as leistungen } from './leistungen/index.js';

/** @returns {{ lade: () => Promise<{ init: Function }> }} Eintrag der Familie, zu der das Element gehört */
export function waehle(element) {
  return element.querySelector('[data-halt]') ? unternehmen.strecke : leistungen.strecke;
}

export async function init(element, kontext, { waehle: wahl = waehle } = {}) {
  // Lädt der Teil nicht, lehnt init ab: Der Controller lässt den Abschnitt unbewegt stehen.
  const baustein = await wahl(element).lade();
  // Inzwischen abgebaut (Umbau der Seite während des Nachladens): nichts mehr anlegen.
  if (kontext.abgebrochen && kontext.abgebrochen()) return {};
  // Der Controller räumt nur ab, was ein Baustein anlegt, bevor er wirft und solange init noch
  // nicht gewartet hat. Hier ist schon gewartet worden, also räumt die Weiche selbst ab.
  const { ScrollTrigger } = kontext;
  const vorher = new Set(ScrollTrigger ? ScrollTrigger.getAll() : []);
  try {
    return baustein.init(element, kontext);
  } catch (fehler) {
    for (const trigger of ScrollTrigger ? ScrollTrigger.getAll() : []) {
      if (vorher.has(trigger)) continue;
      const animation = trigger.animation;
      trigger.kill(true);
      if (animation && animation.revert) animation.revert();
    }
    throw fehler;
  }
}
