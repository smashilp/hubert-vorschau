// Abschnitte der Familie „Unternehmen“ (T-011, Ausbau T-019) für den einen Bewegungs-Controller:
// Unternehmen (Zeitstrahl mit Jahresanzeige, Linie Nürnberg–Bochum, Stationen),
// Karriere (Team-Fächer, Abfahrtstafel), Kontakt (Linie, Signale), Downloads (Ablage am Gleis)
// und Stellenseiten (Tagesuhr, Fortschrittsleiste, Bewerben-Leiste).
// T-018: Die Bausteine stecken in einem eigenen Teil (teil-unternehmen.js), der erst
// nachgeladen wird, wenn eine Seite einen davon trägt.
import { nachgeladen } from '../nachladen.js';

export const abschnitte = nachgeladen(() => import('./teil-unternehmen.js'), [
  'strecke',
  'ablage',
  'stationen',
  'faecher',
  'signale',
  'tagesuhr',
  'abfahrt',
  'landlinie',
  'lesefortschritt',
  'bewerbeleiste',
]);
