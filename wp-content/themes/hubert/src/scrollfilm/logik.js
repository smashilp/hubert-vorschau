// Reine Funktionen des Scrollfilms. Kein DOM, kein GSAP: so laufen sie unter
// `node --test` (tests/motion/logik.test.mjs) und im Browser gleich.

import { gleicheHerkunft } from '../herkunft.js';

export { gleicheHerkunft };

export const SCHEMA = 'hubert-bildfolge/1';
export const LADESCHRITT = 4;

// Zeitplan des Films als Anteile der angehefteten Strecke (0..1). Die Strecke
// selbst steht im CSS (--film-strecke: Desktop 360svh, Handy 280svh; T-024: rund 38 % kürzer
// als zuvor mit 580 und 450svh, die Anteile sind gleich geblieben).
// Eine einzige Bildfolge läuft vom Gleisfeld bis zur stehenden Maschine. Die Anteile
// der Strecke folgen dem Entwurfsvideo: Fahrt 3,5 s, Zerspringen 1 s, Ankunft 0,8 s;
// danach steht das letzte Filmbild, und die Kacheln liegen darauf.
// T-015: Die Bildfolge r4-a ist das Entwurfsvideo selbst (0 bis 5,6 s, ohne Schrift).
// Die Bildanteile folgen deshalb der Zeit im Video; das Anziehen der Fahrt steckt in
// den Bildern und wird nicht mehr durch schnelleres Abspielen erzeugt.
export const ZEITPLAN = Object.freeze({
  v1Ende: 0.545, // bis hier ruhige, gleichmäßige Fahrt mit stehendem Claim (Video 3,5 s)
  v1Bildanteil: 0.625, // 3,5 s von 5,6 s
  flugBildanteil: 0.804, // Ende des Zerspringens (Video 4,5 s)
  // Die Maschine steht im Video bei rund 5,3 s scharf im Bild und rückt danach nur noch
  // langsam näher. Dieses Stück läuft kurz ab, damit vor den Kacheln keine tote Strecke liegt.
  ankunftDa: 0.795,
  ankunftBildanteil: 0.946, // Video 5,3 s
  filmEnde: 0.825, // hier steht das letzte Filmbild; es wird bis zum Schluss gehalten
  unterzeileWeg: 0.49,
  claimWachstum: 1.05, // der Claim wächst während der Fahrt leicht
  claimSpreizen: 0.545, // erst gehen die Buchstaben auseinander
  claimFlug: 0.585, // nach einem kurzen Moment fliegen sie nach außen
  claimEnde: 0.7,
  haltKommt: 0.7, // die Maschine kommt im Film heran
  haltSteht: 0.825,
  // Die Szene mit den Kacheln wird mit dem Scrollen nur kurz freigegeben. Ihr Einflug selbst
  // läuft seit T-024 nach der Uhr (KACHEL_EINFLUG), nicht mehr mit dem Scrollen.
  kachelnAb: 0.825,
  kachelDauer: 0.012,
  kachelVersatz: 0,
  // Das gehaltene Bild zoomt bis zum Schluss langsam heran: so rückt die Maschine wie
  // im Video (5,6 bis 7,8 s) weiter näher, ohne dass dafür Bilder geladen werden.
  zoomEnde: 1,
  zoom: 1.06,
  wegweiserSichtbar: 0.97, // Ziel für Tastatur-Fokus: sicher in der stehenden Szene
});

/**
 * Welcher Anteil der Bildfolge bei welchem Streckenanteil zu sehen ist: in der
 * ruhigen Fahrt gleichmäßig, während des Zerspringens deutlich schneller, dann
 * die Ankunft; ab filmEnde steht das letzte Bild.
 */
export function filmBildAnteil(fortschritt, plan = ZEITPLAN) {
  if (!Number.isFinite(fortschritt) || fortschritt <= 0) return 0;
  if (fortschritt >= plan.filmEnde) return 1;
  const stuecke = [
    [0, 0],
    [plan.v1Ende, plan.v1Bildanteil],
    [plan.claimEnde, plan.flugBildanteil],
    [plan.ankunftDa, plan.ankunftBildanteil],
    [plan.filmEnde, 1],
  ];
  for (let i = 1; i < stuecke.length; i += 1) {
    const [bis, bildBis] = stuecke[i];
    if (fortschritt <= bis) {
      const [von, bildVon] = stuecke[i - 1];
      return bildVon + ((fortschritt - von) / (bis - von)) * (bildBis - bildVon);
    }
  }
  return 1;
}

/** Ab diesem Streckenanteil stehen alle Kacheln ganz da; erst dann nehmen sie Klicks an. */
export function kachelnStehenAb(anzahl, plan = ZEITPLAN) {
  const letzte = Math.max(0, (Number.isFinite(anzahl) ? anzahl : 0) - 1);
  return Math.min(1, plan.kachelnAb + plan.kachelDauer + letzte * plan.kachelVersatz);
}

// T-024: Einflug der Kacheln, sobald der Film steht. Zeiten in Sekunden, nach der Uhr: so sieht
// er bei jedem Scrolltempo gleich aus. Reihenfolge von der Maschine nach außen (erst die Kacheln
// dicht am Fahrzeug); die Abstände werden kleiner, damit es eine Welle wird und kein Taktschlag.
// Je Kachel: erst zieht sich die Linie von der Maschine zur Kachel, auf ihrem letzten Stück kommt
// die Kachel aus der Tiefe (kleiner, tiefer, durchsichtig), zuletzt läuft einmal ein Glanz darüber.
export const KACHEL_EINFLUG = Object.freeze({
  // Index der Kachel im Markup → Platz in der Welle (0 zuerst).
  reihenfolge: Object.freeze([1, 4, 0, 3, 2, 5]),
  versatz: Object.freeze([0, 0.09, 0.17, 0.24, 0.3, 0.35]),
  linie: 0.42,
  kachelNachLinie: 0.24, // die Kachel setzt ein, wenn ihre Linie gut zur Hälfte gezogen ist
  kachel: 0.62,
  glanzNachKachel: 0.34,
  glanz: 0.55,
  tiefe: 0.82, // Startgröße der Kachel
  hub: 26, // px, um die sie von unten kommt
  // Zurück (wer wieder hochscrollt): alles geht zusammen und schneller.
  weg: 0.22,
});

/** Start der Welle je Kachel in Sekunden; unbekannte Kacheln kommen mit der letzten. */
export function einflugStart(index, plan = KACHEL_EINFLUG) {
  const platz = plan.reihenfolge.indexOf(index);
  return plan.versatz[platz < 0 ? plan.versatz.length - 1 : Math.min(platz, plan.versatz.length - 1)];
}

/** Gesamtdauer des Einflugs in Sekunden (bis der letzte Glanz durch ist). */
/**
 * T-028: Ende einer Kachel-Linie an die Kante ihrer Kachel legen. `d` ist der Pfad „M x y L x y“
 * (Anteile der Bühne, 0 bis 100), `kante` die Höhe der Kachelkante in denselben Anteilen. Der Anfang
 * an der Maschine und die Richtung quer bleiben, nur die Höhe des Endpunkts folgt der Kachel.
 * Passt der Pfad nicht oder ist die Kante keine Zahl, bleibt er, wie er ist.
 */
export function linieZurKachel(d, kante) {
  const teile = /^\s*M\s*([\d.]+)[\s,]+([\d.]+)\s*L\s*([\d.]+)[\s,]+([\d.]+)\s*$/.exec(String(d || ''));
  if (!teile || !Number.isFinite(kante)) return d;
  const y = Math.min(100, Math.max(0, Math.round(kante * 10) / 10));
  return `M${teile[1]} ${teile[2]} L${teile[3]} ${y}`;
}

export function einflugDauer(plan = KACHEL_EINFLUG) {
  return plan.versatz[plan.versatz.length - 1] + plan.kachelNachLinie + plan.glanzNachKachel + plan.glanz;
}

// Weiches Nachlaufen: so viele Sekunden holt die Zeitleiste den Scrollstand ein.
export const SCRUB_SEKUNDEN = 0.6;

const begrenze = (wert, min, max) => Math.min(max, Math.max(min, wert));

/** Scrollfortschritt 0..1 → nullbasierter Bildindex 0..anzahl-1. */
export function bildindex(fortschritt, anzahl) {
  if (!Number.isFinite(fortschritt) || !(anzahl > 1)) return 0;
  return Math.round(begrenze(fortschritt, 0, 1) * (anzahl - 1));
}

/**
 * T-024: Lage in der Bildfolge mit Nachkommastelle. Zwischen zwei Bildern wird überblendet,
 * damit jede Bildschirmauffrischung ein neues Bild zeigt (die Folge hat nur 24 Bilder je Sekunde
 * Film; ohne Überblenden wechselt das Bild beim Scrollen nur 14- bis 24-mal je Sekunde).
 * Zurück kommen das untere Bild, das obere und der Anteil des oberen (0..1).
 */
export function bildlage(fortschritt, anzahl) {
  if (!Number.isFinite(fortschritt) || !(anzahl > 1)) return { unten: 0, oben: 0, mischung: 0 };
  const lage = begrenze(fortschritt, 0, 1) * (anzahl - 1);
  const unten = Math.min(anzahl - 1, Math.floor(lage));
  const oben = Math.min(anzahl - 1, unten + 1);
  // Auf 1/32 runden: feiner sieht niemand, und gleiche Lagen werden nicht neu gezeichnet.
  const mischung = oben === unten ? 0 : Math.round((lage - unten) * 32) / 32;
  if (mischung >= 1) return { unten: oben, oben, mischung: 0 };
  return { unten, oben, mischung };
}

// T-024: Ring fertig dekodierter Bilder um die aktuelle Stelle. Der Browser darf dekodierte
// Bilder jederzeit verwerfen; drawImage dekodiert dann mitten im Scrollen neu und hält das Bild an.
// Der Ring hält deshalb die nächsten Bilder in Fahrtrichtung als ImageBitmap bereit.
export const RING = Object.freeze({ voraus: 10, zurueck: 4 });

/** Indizes des Rings in der Reihenfolge, in der sie gebraucht werden (das aktuelle zuerst). */
export function ringFenster(index, richtung, anzahl, ring = RING) {
  if (!(anzahl > 0)) return [];
  const mitte = begrenze(Math.round(index), 0, anzahl - 1);
  const vor = richtung < 0 ? -1 : 1;
  const liste = [mitte];
  for (let i = 1; i <= Math.max(ring.voraus, ring.zurueck); i += 1) {
    if (i <= ring.voraus && mitte + vor * i >= 0 && mitte + vor * i < anzahl) liste.push(mitte + vor * i);
    if (i <= ring.zurueck && mitte - vor * i >= 0 && mitte - vor * i < anzahl) liste.push(mitte - vor * i);
  }
  return liste;
}

/** Anteil der angehefteten Strecke, über den der Film läuft, auf 0..1 strecken. */
export function filmFortschritt(fortschritt, ende) {
  if (!Number.isFinite(fortschritt) || !(ende > 0)) return 0;
  return begrenze(fortschritt / ende, 0, 1);
}

/** Bildnummern in Ladereihenfolge: erst jedes `schritt`-te Bild, dann der Rest. */
export function ladereihenfolge(anzahl, schritt = LADESCHRITT, erstes = 1) {
  const zuerst = [];
  const danach = [];
  for (let i = 0; i < anzahl; i += 1) {
    (i % schritt === 0 ? zuerst : danach).push(erstes + i);
  }
  return zuerst.concat(danach);
}

/**
 * Was wirklich geladen wird: im Sparmodus nur die erste Runde (≈ 25 %). Das letzte
 * Bild gehört immer zur ersten Runde: es ist die Zug-Szene und wird gehalten.
 */
export function ladeplan(variante, { sparmodus = false } = {}) {
  const folge = ladereihenfolge(variante.anzahl, LADESCHRITT, variante.erstes);
  const runde = Math.ceil(variante.anzahl / LADESCHRITT);
  const letztes = variante.erstes + variante.anzahl - 1;
  const stelle = folge.indexOf(letztes);
  if (stelle >= runde) {
    folge.splice(stelle, 1);
    folge.splice(runde, 0, letztes);
    return sparmodus ? folge.slice(0, runde + 1) : folge;
  }
  return sparmodus ? folge.slice(0, runde) : folge;
}

/**
 * Sparmodus nur bei ausdrücklichem Datensparen (Wim 17.12.2026: alles soll immer von selbst laufen; ein langsames Netz
 * wie „slow-2g“ am Handy-Hotspot oder wenig Speicher halten den Film nicht mehr an). effectiveType und deviceMemory
 * werden noch angenommen, damit Aufrufer gleich bleiben, aber nicht mehr ausgewertet.
 */
export function sparmodusAktiv({ saveData } = {}) {
  return saveData === true;
}

/** Bei reduzierter Bewegung bleibt das Poster, es wird keine Folge geladen. */
export function filmErlaubt({ reduzierteBewegung = false } = {}) {
  return !reduzierteBewegung;
}

/** Desktop- oder Mobilfassung aus dem Manifest lesen; nichts wird geraten. */
export function waehleVariante(manifest, { mobil = false } = {}) {
  if (!manifest || manifest.schema !== SCHEMA) {
    throw new Error(`Manifest ist nicht im Format ${SCHEMA}`);
  }
  const nimmtMobil = mobil && Boolean(manifest.mobil);
  const quelle = nimmtMobil ? manifest.mobil : manifest.desktop;
  if (!quelle || !(quelle.anzahl > 0) || typeof quelle.muster !== 'string' || !(quelle.breite > 0) || !(quelle.hoehe > 0)) {
    throw new Error('Bildfolge im Manifest ist unvollständig (anzahl, muster, breite, hoehe)');
  }
  const poster = manifest.poster || {};
  const posterQuelle = nimmtMobil && poster.mobil ? poster.mobil : poster;
  return {
    name: nimmtMobil ? 'mobil' : 'desktop',
    anzahl: quelle.anzahl,
    breite: quelle.breite,
    hoehe: quelle.hoehe,
    format: quelle.format || manifest.format,
    muster: quelle.muster,
    erstes: Number.isInteger(quelle.erstes) ? quelle.erstes : 1,
    poster: posterQuelle.datei
      ? { datei: posterQuelle.datei, breite: posterQuelle.breite, hoehe: posterQuelle.hoehe }
      : null,
  };
}

/** Dateimuster (`%04d`, `%d`) mit der Bildnummer füllen, optional relativ zum Manifest. */
export function bildpfad(muster, nummer, basis) {
  const datei = muster.replace(/%(?:0(\d+))?d/, (_, stellen) =>
    String(nummer).padStart(stellen ? Number(stellen) : 0, '0'),
  );
  if (!basis) return datei;
  const ziel = gleicheHerkunft(datei, basis);
  if (!ziel) throw new Error(`Bildfolge: Dateimuster zeigt auf eine andere Herkunft (${muster})`);
  return ziel;
}

/** Nächstliegender schon geladener Index; bei Gleichstand der frühere, sonst -1. */
export function naechstesGeladenes(index, geladen) {
  const anzahl = geladen.length;
  if (anzahl === 0) return -1;
  const start = begrenze(index, 0, anzahl - 1);
  for (let abstand = 0; abstand < anzahl; abstand += 1) {
    const davor = start - abstand;
    const danach = start + abstand;
    if (davor >= 0 && geladen[davor]) return davor;
    if (danach < anzahl && geladen[danach]) return danach;
  }
  return -1;
}
