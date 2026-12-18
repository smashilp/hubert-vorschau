// Zeichnet die Bildfolge auf eine Zeichenfläche. Maße, Format und Dateimuster
// kommen ausschließlich aus der gewählten Manifest-Variante.
//
// T-024, drei Dinge gegen das Ruckeln:
// 1. Zwischen zwei Bildern wird überblendet (bildlage): jede Auffrischung zeigt ein neues Bild,
//    statt dass dasselbe Filmbild mehrere Auffrischungen lang steht und dann springt.
// 2. Ein Ring fertig dekodierter Bilder (ImageBitmap) um die aktuelle Stelle: verwirft der Browser
//    ein dekodiertes Bild, muss drawImage es nicht mitten im Scrollen neu dekodieren.
// 3. Das gezeigte Bild folgt dem gewünschten mit höchstens zwei Bildern je Auffrischung: ein Ruck am
//    Mausrad wird so zu einem kurzen, gleichmäßigen Nachlauf statt zu einem Sprung.
import { RING, bildlage, bildpfad, ladeplan, naechstesGeladenes, ringFenster } from './logik.js';
import { erstelleLader } from './lader.js';

// So viele Bilder dekodiert der Ring höchstens zugleich vor.
const RING_GLEICHZEITIG = 2;
// Bis zu diesem Tempo (Bilder je Aufruf) folgt der Ring dem Film.
const RING_TEMPO = 1;
// Höchster Schritt je Auffrischung in Bildern (knapp unter 2: gerundet sind es dann nie mehr als 2).
export const MAX_SCHRITT = 1.9;
// Liegt das Ziel sehr weit weg (Sprung über die halbe Seite, Taste „Ende“), holt der Film in rund
// so vielen Auffrischungen auf, statt sekundenlang hinterherzulaufen.
export const NACHHOL_BILDER = 24;

export function erstellePlayer({
  canvas,
  variante,
  basis,
  sparmodus = false,
  beiErstemBild,
  beiFertig,
  beiZeichnung,
  Bild,
  // Im Test und in alten Browsern fehlt createImageBitmap: dann zeichnet der Player die Bilder direkt.
  erzeugeBitmap = typeof globalThis.createImageBitmap === 'function' ? (bild) => globalThis.createImageBitmap(bild) : null,
  // Taktgeber der Bremse. Ohne ihn (Test, sehr alte Browser) zeigt der Player das gewünschte Bild sofort.
  naechsterTakt = typeof globalThis.requestAnimationFrame === 'function' ? (fn) => globalThis.requestAnimationFrame(fn) : null,
}) {
  const { anzahl, breite, hoehe, erstes } = variante;
  // Die Zeichenfläche hat genau die Bildmaße; das Einpassen (cover) macht CSS.
  canvas.width = breite;
  canvas.height = hoehe;
  const stift = canvas.getContext('2d', { alpha: false });

  const bilder = new Array(anzahl);
  const geladen = new Array(anzahl).fill(false);
  const ring = new Map(); // Index → ImageBitmap
  const inArbeit = new Set(); // Indizes, die gerade dekodiert werden
  const ohneBitmap = new Set(); // Indizes, deren Vordekodieren scheiterte: kein zweiter Versuch
  let gezeigt = -1;
  let stand = ''; // was gerade auf der Fläche steht (unten:oben:mischung)
  let wunsch = 0; // gewünschter Fortschritt 0..1
  let ist = 0; // gezeigter Fortschritt 0..1 (läuft dem Wunsch gebremst nach)
  let richtung = 1;
  let beendet = false;
  let taktGeplant = false;

  const quelle = (index) => ring.get(index) || bilder[index];

  function pflegeRing() {
    if (!erzeugeBitmap || beendet) return;
    const fenster = ringFenster(ist * (anzahl - 1), richtung, anzahl, RING);
    const behalten = new Set(fenster);
    for (const [index, bitmap] of ring) {
      if (behalten.has(index)) continue;
      ring.delete(index);
      if (bitmap.close) bitmap.close();
    }
    for (const index of fenster) {
      if (inArbeit.size >= RING_GLEICHZEITIG) break;
      if (ring.has(index) || inArbeit.has(index) || ohneBitmap.has(index) || !geladen[index]) continue;
      inArbeit.add(index);
      Promise.resolve()
        .then(() => erzeugeBitmap(bilder[index]))
        .then(
          (bitmap) => {
            inArbeit.delete(index);
            // Inzwischen beendet oder aus dem Fenster gefahren: gleich wieder freigeben.
            if (beendet || !ringFenster(ist * (anzahl - 1), richtung, anzahl, RING).includes(index)) {
              if (bitmap && bitmap.close) bitmap.close();
            } else {
              // Für die Messung (tests/motion/messung-fps.mjs): ein ImageBitmap hat keinen Dateinamen.
              bitmap.hubertNr = index + erstes;
              ring.set(index, bitmap);
            }
            pflegeRing();
          },
          () => {
            // Dekodieren nicht möglich: das Bild wird dann direkt gezeichnet und nicht noch einmal versucht.
            inArbeit.delete(index);
            ohneBitmap.add(index);
          },
        );
    }
  }

  function zeichne() {
    if (beendet) return;
    const lage = bildlage(ist, anzahl);
    const ziel = lage.mischung >= 0.5 ? lage.oben : lage.unten;
    // Überblendet wird nur, wenn beide Nachbarn da sind; sonst steht das nächstliegende geladene Bild.
    const beide = lage.mischung > 0 && geladen[lage.unten] && geladen[lage.oben] && quelle(lage.unten) && quelle(lage.oben);
    const index = beide ? ziel : naechstesGeladenes(ziel, geladen);
    // Auch ein schon freigegebenes Bild darf das Zeichnen nicht zum Absturz bringen.
    if (index < 0 || !quelle(index)) return;
    const neu = beide ? `${lage.unten}:${lage.oben}:${lage.mischung}` : `${index}`;
    if (neu === stand) return;
    if (beide) {
      stift.globalAlpha = 1;
      stift.drawImage(quelle(lage.unten), 0, 0, breite, hoehe);
      stift.globalAlpha = lage.mischung;
      stift.drawImage(quelle(lage.oben), 0, 0, breite, hoehe);
      stift.globalAlpha = 1;
    } else {
      stift.drawImage(quelle(index), 0, 0, breite, hoehe);
    }
    stand = neu;
    if (index === gezeigt) return;
    gezeigt = index;
    // Wer wissen muss, welches Bild gerade steht (etwa das gehaltene Schlussbild), hört hier mit.
    if (beiZeichnung) beiZeichnung(index);
  }

  /** Ein Schritt der Bremse: das gezeigte Bild rückt dem Wunsch näher, höchstens MAX_SCHRITT Bilder. */
  function folge() {
    const abstand = (wunsch - ist) * (anzahl - 1);
    if (abstand !== 0) richtung = abstand < 0 ? -1 : 1;
    const grenze = naechsterTakt ? Math.max(MAX_SCHRITT, Math.abs(abstand) / NACHHOL_BILDER) : Infinity;
    const schritt = Math.max(-grenze, Math.min(grenze, abstand));
    ist = Math.abs(abstand) <= grenze ? wunsch : ist + schritt / (anzahl - 1 || 1);
    zeichne();
    // Läuft der Film gerade schneller als ein Bild je Schritt, wandert das Fenster des Rings schneller,
    // als er dekodieren kann: dann ruht der Ring und die Bilder werden direkt gezeichnet.
    // Gemessen: sonst hält das Nachdekodieren den Film an.
    if (Math.abs(schritt) <= RING_TEMPO) pflegeRing();
    if (ist !== wunsch && naechsterTakt && !taktGeplant) {
      taktGeplant = true;
      naechsterTakt(() => {
        taktGeplant = false;
        if (!beendet) folge();
      });
    }
  }

  const lader = erstelleLader({
    nummern: ladeplan(variante, { sparmodus }),
    pfadFuer: (nummer) => bildpfad(variante.muster, nummer, basis),
    Bild,
    beiFertig,
    beiBild(nummer, bild) {
      const index = nummer - erstes;
      bilder[index] = bild;
      geladen[index] = true;
      const warLeer = gezeigt < 0;
      // Jedes neue Bild kann die Anzeige genauer machen (näher am Wunsch oder der fehlende Nachbar).
      zeichne();
      pflegeRing();
      if (warLeer && gezeigt >= 0 && beiErstemBild) beiErstemBild();
    },
  });

  return {
    lader,
    /** Filmfortschritt 0..1 anzeigen (überblendet zwischen den zwei nächsten Bildern, gebremst nachlaufend). */
    zeige(fortschritt) {
      const neu = Number.isFinite(fortschritt) ? Math.min(1, Math.max(0, fortschritt)) : 0;
      wunsch = neu;
      if (beendet) return;
      folge();
    },
    get gezeigt() {
      return gezeigt;
    },
    /** Steht gerade das letzte Bild der Folge auf der Zeichenfläche? */
    get amEnde() {
      return gezeigt === anzahl - 1;
    },
    get geladen() {
      return geladen.filter(Boolean).length;
    },
    /** Zahl der gerade vordekodierten Bilder (für Prüfungen). */
    get imRing() {
      return ring.size;
    },
    beende() {
      beendet = true;
      lader.beende();
      for (const bitmap of ring.values()) if (bitmap.close) bitmap.close();
      ring.clear();
      inArbeit.clear();
      ohneBitmap.clear();
      bilder.length = 0;
      geladen.fill(false);
    },
  };
}
