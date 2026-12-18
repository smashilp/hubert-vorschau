// Einstieg für alle Unterseiten (build/unterseiten.js). Derselbe eine
// Bewegungs-Controller wie auf der Startseite, mit den Abschnitten der Unterseiten.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { erstelleController } from '../motion/controller.js';
import * as menue from './menue.js';
import * as filmkopf from './filmkopf.js';
import * as lesen from './lesen.js';
import * as formular from './formular.js';
import * as uebergang from './uebergang.js';
// T-018: Die Familien melden hier nur die Namen ihrer Bausteine an. Der Code jeder Familie ist ein
// eigener Teil (build/unterseiten-teile/), den der Controller erst holt, wenn die Seite ihn braucht.
// T-011: Abschnitte der Familie Unternehmen (Unternehmen, Karriere, Stellen, Kontakt).
import { abschnitte as familieUnternehmen } from './familien/unternehmen/index.js';
import { abschnitte as familieLeistungen } from './familien/leistungen/index.js'; // T-012
import { abschnitte as familieProjekte } from './familien/projekte/index.js'; // T-012
import { abschnitte as familieMaschinen } from './familien/maschinen/index.js'; // T-017
// T-014: Unternehmen und Leistungen nennen einen Baustein beide „strecke“; die Weiche wählt nach dem Markup.
// T-020: Die Weiche selbst ist klein und wählt nur; den Baustein holt sie aus dem nachgeladenen Teil der Familie.
import * as streckeWeiche from './familien/strecke-weiche.js';

gsap.registerPlugin(ScrollTrigger);

const controller = erstelleController({
  gsap,
  ScrollTrigger,
  fenster: window,
  dokument: document,
  melde: (name, fehler) => console.warn(`[hubert] Abschnitt „${name}“ läuft ohne Bewegung weiter:`, fehler),
  abschnitte: {
    menue: { lade: () => menue },
    filmkopf: { lade: () => filmkopf },
    lesen: { lade: () => lesen },
    formular: { lade: () => formular },
    uebergang: { lade: () => uebergang },
    ...familieUnternehmen,
    ...familieLeistungen, // T-012
    ...familieProjekte, // T-012
    ...familieMaschinen, // T-017: Arbeitsschritte und Einfahrt
    // T-014: steht nach den Familien, sonst gewinnt die zuletzt genannte.
    strecke: { lade: () => streckeWeiche },
    // T-013: Familie Maschinen
    zug: { lade: () => import('./familien/maschinen/zug.js') },
    kennwerte: { lade: () => import('./familien/maschinen/kennwerte.js') },
    tafel: { lade: () => import('./familien/maschinen/tafel.js') },
  },
});

controller.starte();
window.hubertBewegung = controller;
