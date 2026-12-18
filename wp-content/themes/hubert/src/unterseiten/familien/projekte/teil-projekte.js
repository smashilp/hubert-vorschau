// Alle Bausteine der Familie Projekte in einem nachgeladenen Teil (T-018): Der Einstieg
// der Unterseiten lädt diese Datei erst, wenn eine Seite einen der Bausteine trägt.
import * as liste from './liste.js';
import * as linie from './linie.js';
import * as band from './band.js';
import * as ablauf from './ablauf.js';
import * as mengen from './mengen.js';
import * as tafel from './tafel.js';
import * as fahrt from './fahrt.js';

export const bausteine = {
  projektliste: liste,
  streckenlinie: linie,
  streckenband: band,
  ablaufschritte: ablauf,
  mengenzaehler: mengen,
  fahrplantafel: tafel,
  bildfahrt: fahrt,
};
