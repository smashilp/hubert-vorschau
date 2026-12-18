// Alle Bausteine der Familie Unternehmen in einem nachgeladenen Teil (T-018, siehe ../nachladen.js).
import * as strecke from './strecke.js';
import * as stationen from './stationen.js';
import * as faecher from './faecher.js';
import * as signale from './signale.js';
import * as tagesuhr from './tagesuhr.js';
import * as abfahrt from './abfahrt.js';
import * as landlinie from './landlinie.js';
import { bewerbeleiste, lesefortschritt } from './stelle.js';

export const bausteine = {
  strecke,
  // Downloads: Maschinengruppen als Halte am Gleis, derselbe Baustein wie der Zeitstrahl.
  ablage: strecke,
  stationen,
  faecher,
  signale,
  tagesuhr,
  abfahrt,
  landlinie,
  lesefortschritt,
  bewerbeleiste,
};
