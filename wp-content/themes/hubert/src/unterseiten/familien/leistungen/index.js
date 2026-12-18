// Familie Leistungen (T-012, T-016): Abschnitte für den einen Bewegungs-Controller.
// T-018: Die Bausteine stecken in einem eigenen Teil (teil-leistungen.js), der erst
// nachgeladen wird, wenn eine Seite einen davon trägt.
import { nachgeladen } from '../nachladen.js';

export const abschnitte = nachgeladen(() => import('./teil-leistungen.js'), [
  'raster',
  'strecke',
  'schichten',
  'gleisfolge', // T-016
  'stufen', // T-016
]);
