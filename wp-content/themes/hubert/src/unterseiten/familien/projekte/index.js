// Familie Projekte (T-012, ausgebaut in T-018): Abschnitte für den einen Bewegungs-Controller.
// Die Bausteine stecken in einem eigenen Teil (teil-projekte.js), der erst nachgeladen wird,
// wenn eine Seite einen davon trägt. So bleibt die Grundlast der Unterseiten klein.
import { nachgeladen } from '../nachladen.js';

export const abschnitte = nachgeladen(() => import('./teil-projekte.js'), [
  'projektliste',
  'streckenlinie',
  // T-018
  'streckenband',
  'ablaufschritte',
  'mengenzaehler',
  'fahrplantafel',
  'bildfahrt',
]);
