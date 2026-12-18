// Einstieg des Themes („JS sofort“): GSAP-Kern, ScrollTrigger und der eine
// Controller. Der Scrollfilm samt SplitText ist ein eigener Baustein und wird
// erst nach dem LCP per import() nachgeladen (performance-budgets.md 3a).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { erstelleController } from './motion/controller.js';
import { erstelleLeerlaufWarter } from './motion/leerlauf.js';
import * as kopf from './abschnitte/kopf.js';
import * as wegweiser from './abschnitte/wegweiser.js';
import * as chronik from './abschnitte/chronik.js';
import * as leistungen from './abschnitte/leistungen.js';
import * as maschinenzug from './abschnitte/maschinenzug.js';
import * as projekte from './abschnitte/projekte.js';
import * as standorte from './abschnitte/standorte.js';
import * as team from './abschnitte/team.js';
import * as schluss from './abschnitte/schluss.js';
import * as abspann from './abschnitte/abspann.js';
// Derselbe Seitenübergang wie auf den Unterseiten (Magenta-Verschluss).
import * as uebergang from './unterseiten/uebergang.js';

gsap.registerPlugin(ScrollTrigger);

const controller = erstelleController({
  gsap,
  ScrollTrigger,
  fenster: window,
  dokument: document,
  warteAufLeerlauf: erstelleLeerlaufWarter(window),
  melde: (name, fehler) => console.warn(`[hubert] Abschnitt „${name}“ läuft ohne Bewegung weiter:`, fehler),
  abschnitte: {
    kopf: { lade: () => kopf },
    scrollfilm: { nachLcp: true, lade: () => import('./scrollfilm/abschnitt.js') },
    wegweiser: { lade: () => wegweiser },
    // T-024: die Abschnitte zwischen Zug-Szene und Team.
    chronik: { lade: () => chronik },
    leistungen: { lade: () => leistungen },
    maschinenzug: { lade: () => maschinenzug },
    projekte: { lade: () => projekte },
    standorte: { lade: () => standorte },
    team: { lade: () => team },
    // T-024: die Schlussfahrt ist eine Videoschleife; das Video selbst lädt erst kurz vor dem Abschnitt.
    schluss: { lade: () => schluss },
    abspann: { lade: () => abspann },
    uebergang: { lade: () => uebergang },
  },
});

controller.starte();
// Für Seitenwechsel und den Editor: dort ruft das Theme controller.zerstoere().
window.hubertBewegung = controller;
