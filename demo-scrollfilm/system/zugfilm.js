// Zug-Film der Startseite (Runde 4, T-034a, E22). Herausgelöst aus dem Scrollfilm des Themes
// (wp-content/themes/hubert/src/scrollfilm/: Lader, Player, Ladeplan, Überblenden) und dem Wegweiser (src/wegweiser/),
// ohne GSAP und ohne die Seitenfenster: die Schilder am Zug sind gewöhnliche Verweise.
// Läuft nur mit html.film (das kleine Skript im Kopf und hubert.js setzen die Klasse; ohne Skript, bei „Bewegung
// reduzieren“ und in flachen Fenstern steht der ruhige Aufbau: Überschrift, Standbild des Zugs, sechs Schilder).
//
// Vor dem Scrollen (E37, 26.12.2026): Die Seite öffnet schon in Fahrt. Bis PLAN.titelWeg rollt die Kamera dauerhaft über
// die Schienen (FAHRT): der Anfang der Bildfolge mit gleichbleibendem Tempo, am Ende weich in den Anfang überblendet; weil
// die Schienen in jedem Bild an derselben Stelle liegen, ziehen Masten vorbei und die nächsten tauchen auf. Wer
// weiterscrollt, fährt von genau dieser Stelle zum Zug. Ein Knopf hält die Fahrt an (WCAG 2.2.2).
//
// Ablauf über die Strecke (p = 0 bis 1, die Bühne haftet dabei; Runde 10, Wim 25.12.2026: länger, durchgehend, ohne Einrasten):
//   0 bis PLAN.filmEnde      die Bildfolge läuft vom Gleisfeld bis zum stehenden Zug; das letzte Filmbild IST der stehende Zug
//   ab PLAN.titelWeg         Überschrift und Satz darunter blenden als Ganzes aus (Klasse ist-titel-weg, CSS-Übergang)
//   ab PLAN.halt             Linien und Schilder kommen (Klasse ist-halt), aber erst, wenn auch der nachlaufende Film
//                            angekommen ist. Es wird kein zweites Bild darübergeblendet.
// Gescrollt wird ganz normal: Rad, Finger und Tasten gehören dem Browser, die Seite greift nirgends ein.
// Geschrieben werden je Bild nur Klassen am Abschnitt und die Zeichenfläche; gelesen wird einmal die Lage der Strecke.

/** Anteile der Strecke. Die Überschrift ist weg, lange bevor der Zug steht; danach bleibt ein kurzes Stück zum Lesen. */
export const PLAN = Object.freeze({ titelWeg: 0.1, filmEnde: 0.84, halt: 0.85 });
export const SCHEMA = 'hubert-bildfolge/1';
export const LADESCHRITT = 4;
/** Weicher Nachlauf: in dieser Zeit (ms) holt der Film rund zwei Drittel des Abstands zum Scrollstand auf, bei jeder Bildrate gleich. */
export const NACHLAUF_MS = 120;
/** Ab diesem Anteil der Bildfolge gilt der Zug als angekommen (Schilder dürfen kommen). */
export const ANGEKOMMEN = 0.975;

/**
 * Dauerfahrt am Anfang. bis: Anteil der Bildfolge, den sie nutzt; runde und naht in ms. weg: zurückgelegter Weg an gleich
 * verteilten Stellen dieses Anteils, gemessen am Abstand des vorderen Lichtmasts (die Kamera beschleunigt in der Vorlage).
 */
export const FAHRT = Object.freeze({ bis: 0.385, runde: 5200, naht: 1500, weg: Object.freeze([0, 0.17, 0.44, 0.79, 1.22, 1.7, 2.3]) });

/** Lage in der Bildfolge (0 bis bis) nach dem Anteil s des Wegs, damit das Tempo gleich bleibt. */
export function fahrtLage(s, { bis, weg } = FAHRT) {
  const ziel = grenze(s) * weg[weg.length - 1];
  let i = 1;
  while (i < weg.length - 1 && weg[i] < ziel) i += 1;
  return (bis * (i - 1 + (ziel - weg[i - 1]) / (weg[i] - weg[i - 1]))) / (weg.length - 1);
}

/**
 * Was die Dauerfahrt nach zeit ms zeigt: lage ist das stärkere Bild, andere das schwächere mit seinem Anteil (höchstens
 * 0,5; 0 außerhalb der Naht). In der Naht läuft die alte Runde weiter, während die neue schon fährt.
 */
export function fahrtStand(zeit, plan = FAHRT) {
  const { runde, naht } = plan;
  const lauf = Math.max(0, Number.isFinite(zeit) ? zeit : 0);
  const phase = lauf % runde;
  const neu = fahrtLage(phase / (runde + naht), plan);
  if (lauf < runde || phase >= naht) return { lage: neu, andere: neu, anteil: 0 };
  const alt = fahrtLage((phase + runde) / (runde + naht), plan);
  const x = phase / naht;
  const w = x * x * (3 - 2 * x);
  return w >= 0.5 ? { lage: neu, andere: alt, anteil: 1 - w } : { lage: alt, andere: neu, anteil: w };
}

/** Lage beim Scrollen: von der Stelle der Dauerfahrt (von) bis zum stehenden Zug (1). bild: Anteil aus stand(). */
export function weiterfahrt(bild, von, plan = PLAN) {
  const ab = plan.titelWeg / plan.filmEnde;
  return von + (1 - von) * grenze((bild - ab) / (1 - ab));
}

/** Nächste Lage des Films: nähert sich dem Wunsch weich an (exponentiell), ohne je darüber hinauszulaufen. */
export function nachlauf(ist, wunsch, ms, zeit = NACHLAUF_MS) {
  const neu = ist + (wunsch - ist) * (1 - Math.exp(-Math.max(0, ms) / zeit));
  return Math.abs(wunsch - neu) < 0.0004 ? wunsch : neu;
}

const grenze = (wert, min = 0, max = 1) => Math.min(max, Math.max(min, wert));

/** Fortschritt der haftenden Strecke aus ihrer Lage: oben = Abstand ihrer Oberkante zum Fenster (negativ beim Scrollen). */
export function fortschritt(oben, hoehe, fenster) {
  if (![oben, hoehe, fenster].every(Number.isFinite)) return 0;
  return grenze(-oben / Math.max(1, hoehe - fenster));
}

/** Was bei Fortschritt p zu sehen ist: Anteil der Bildfolge, Überschrift weg, Zug steht. */
export function stand(p, plan = PLAN) {
  const q = Number.isFinite(p) ? grenze(p) : 0;
  return { bild: grenze(q / plan.filmEnde), titelWeg: q >= plan.titelWeg, halt: q >= plan.halt };
}

/** Bildnummern in Ladereihenfolge: erst jedes vierte Bild (und das letzte, der stehende Zug), dann der Rest; sparsam nur die erste Runde. */
export function ladeplan(anzahl, erstes = 1, { sparmodus = false } = {}) {
  const zuerst = [];
  const danach = [];
  for (let i = 0; i < anzahl; i += 1) (i % LADESCHRITT === 0 ? zuerst : danach).push(erstes + i);
  const letztes = erstes + anzahl - 1;
  if (!zuerst.includes(letztes)) {
    danach.splice(danach.indexOf(letztes), 1);
    zuerst.push(letztes);
  }
  return sparmodus ? zuerst : zuerst.concat(danach);
}

/** Wie ladeplan, aber zuerst alle Bilder der Dauerfahrt (grob, dann fein). anfang: so viele braucht es vor dem Scrollen. */
export function ladefolge(anzahl, erstes = 1, { sparmodus = false, bis = FAHRT.bis } = {}) {
  const grob = ladeplan(anzahl, erstes, { sparmodus: true });
  if (sparmodus) return { nummern: grob, anfang: grob.length };
  const letztes = erstes + Math.ceil(bis * (anzahl - 1));
  const alle = ladeplan(anzahl, erstes);
  const fahrt = alle.filter((n) => n <= letztes);
  const danachGrob = grob.filter((n) => n > letztes);
  const rest = alle.filter((n) => n > letztes && !danachGrob.includes(n));
  return { nummern: [...fahrt, ...danachGrob, ...rest], anfang: fahrt.length + danachGrob.length };
}

/** Lage in der Bildfolge mit Nachkommastelle: unteres und oberes Bild und Anteil des oberen (auf 1/32 gerundet). */
export function bildlage(anteil, anzahl) {
  if (!Number.isFinite(anteil) || !(anzahl > 1)) return { unten: 0, oben: 0, mischung: 0 };
  const lage = grenze(anteil) * (anzahl - 1);
  const unten = Math.min(anzahl - 1, Math.floor(lage));
  const oben = Math.min(anzahl - 1, unten + 1);
  const mischung = oben === unten ? 0 : Math.round((lage - unten) * 32) / 32;
  return mischung >= 1 ? { unten: oben, oben, mischung: 0 } : { unten, oben, mischung };
}

/** Desktop- oder Hochkant-Fassung aus dem Manifest; nichts wird geraten. */
export function waehleVariante(manifest, { hoch = false } = {}) {
  if (!manifest || manifest.schema !== SCHEMA) throw new Error(`Zug-Film: Manifest ist nicht im Format ${SCHEMA}`);
  const quelle = hoch && manifest.mobil ? manifest.mobil : manifest.desktop;
  if (!quelle || !(quelle.anzahl > 0) || typeof quelle.muster !== 'string' || !(quelle.breite > 0) || !(quelle.hoehe > 0)) {
    throw new Error('Zug-Film: Bildfolge im Manifest unvollständig (anzahl, muster, breite, hoehe)');
  }
  return { anzahl: quelle.anzahl, breite: quelle.breite, hoehe: quelle.hoehe, muster: quelle.muster, erstes: Number.isInteger(quelle.erstes) ? quelle.erstes : 1 };
}

/** Adresse nur von derselben Herkunft (Manifest und Bilder), sonst null. */
export function gleicheHerkunft(adresse, basis, herkunft) {
  try {
    const ziel = new URL(adresse, basis);
    return ziel.origin === herkunft ? ziel.href : null;
  } catch {
    return null;
  }
}

/** Dateimuster (%04d) mit der Bildnummer füllen, relativ zum Manifest. */
export const bildpfad = (muster, nummer) => muster.replace(/%(?:0(\d+))?d/, (_, stellen) => String(nummer).padStart(stellen ? Number(stellen) : 0, '0'));

/**
 * Sparmodus nur bei ausdrücklichem Datensparen (Wim 17.12.2026: alles soll immer von selbst laufen; ein langsames Netz
 * wie „slow-2g“ am Handy-Hotspot oder wenig Speicher halten den Film nicht mehr an). effectiveType und deviceMemory
 * werden noch angenommen, damit Aufrufer gleich bleiben, aber nicht mehr ausgewertet.
 */
export function sparmodusAktiv({ saveData } = {}) {
  return saveData === true;
}

// ---------- Browser ----------

// Nur im Browser starten: unter node --test laden andere Prüfungen Attrappen von document und window.
if (typeof document !== 'undefined' && typeof document.querySelector === 'function' && !globalThis.process?.versions?.node) {
  const abschnitt = document.querySelector('[data-zugfilm]');
  if (abschnitt) {
    try {
      starte(abschnitt);
    } catch (fehler) {
      // Lieber ruhig und vollständig als halb bewegt: zurück zum Aufbau ohne Film
      document.documentElement.classList.remove('film');
      console.error(fehler);
    }
  }
}

function starte(abschnitt) {
  const html = document.documentElement;
  if (!html.classList.contains('film')) return;
  const strecke = abschnitt.querySelector('.zugfilm__strecke');
  const buehne = abschnitt.querySelector('.zugfilm__buehne');
  const leinwand = abschnitt.querySelector('.zugfilm__leinwand');
  const schilder = abschnitt.querySelector('.schilder');
  if (!strecke || !leinwand) throw new Error('Zug-Film: Strecke oder Zeichenfläche fehlt');
  abschnitt.classList.add('ist-an');

  const hoch = window.matchMedia('(orientation: portrait)');
  let player = null;
  let p = -1;
  let geplant = false;
  let zuletzt = { titelWeg: null, halt: null };
  let filmLage = null; // Lage des nachlaufenden Films; null = kein Film da, dann zählt nur der Scrollstand

  const setze = (klasse, an) => abschnitt.classList.toggle(klasse, an);
  function bild() {
    geplant = false;
    const r = strecke.getBoundingClientRect();
    const neu = fortschritt(r.top, r.height, window.innerHeight);
    if (neu === p) return;
    p = neu;
    const s = stand(p);
    if (player) player.zeige(s.bild, !s.titelWeg);
    if (s.titelWeg !== zuletzt.titelWeg) setze('ist-titel-weg', s.titelWeg);
    zuletzt = { ...s, halt: zuletzt.halt };
    pruefeHalt();
  }
  // Die Schilder kommen erst, wenn der Zug auch im Bild steht (der Film läuft dem Scrollen kurz nach)
  function pruefeHalt() {
    const halt = stand(p).halt && (filmLage === null || filmLage >= ANGEKOMMEN);
    if (halt === zuletzt.halt) return;
    zuletzt.halt = halt;
    setze('ist-halt', halt);
  }
  const plane = () => {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(bild);
  };
  window.addEventListener('scroll', plane, { passive: true });
  window.addEventListener('resize', () => { p = -1; plane(); });
  bild();

  /** Scrollstand, an dem der Zug steht und die Bühne gerade noch das Fenster füllt. */
  const zugLage = () => {
    const r = strecke.getBoundingClientRect();
    return Math.round(window.scrollY + r.top + r.height - (buehne?.offsetHeight || window.innerHeight));
  };

  // Tastatur: Wer per Tab auf ein Schild kommt, bevor der Zug steht, wird zum stehenden Zug gefahren.
  schilder?.addEventListener('focusin', () => {
    if (abschnitt.classList.contains('ist-halt')) return;
    window.scrollTo({ top: zugLage(), behavior: 'instant' });
  });

  // Bildfolge erst nach dem Laden der Seite: das Poster ist das größte Element im ersten Bildschirm und lädt zuerst.
  const adresse = gleicheHerkunft(abschnitt.dataset.manifest || '', document.baseURI, location.origin);
  if (!adresse) { setze('ist-ohne-folge', true); return; } // ohne Manifest bleibt das Poster stehen, am Ende kommt das Standbild
  const netz = navigator.connection || {};
  const sparmodus = sparmodusAktiv({ saveData: netz.saveData, effectiveType: netz.effectiveType, deviceMemory: navigator.deviceMemory });
  let manifest = null;
  // Punkt 36: Den Rest der Folge erst laden, wenn jemand scrollt, wischt oder eine Taste drückt (oder die Seite schon
  // gescrollt geöffnet wurde); vorher reicht die erste Runde für den Anfang des Films.
  let bewegt = window.scrollY > 0;
  const bewegung = () => {
    if (bewegt) return;
    bewegt = true;
    for (const art of ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown']) window.removeEventListener(art, bewegung);
    player?.ladeAlles();
  };
  if (!bewegt) for (const art of ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(art, bewegung, { passive: true });

  const baue = () => {
    if (player) player.beende();
    player = null;
    abschnitt.classList.remove('ist-bereit');
    const variante = waehleVariante(manifest, { hoch: hoch.matches });
    player = erstellePlayer({ leinwand, variante, basis: adresse, sparmodus, alles: bewegt, beiErstemBild: () => setze('ist-bereit', true), beiLage: (lage) => { filmLage = lage; pruefeHalt(); } });
    const s = stand(p);
    player.halte(angehalten);
    player.zeige(s.bild, !s.titelWeg);
    beobachter.observe(abschnitt);
  };
  // Knopf „Pause“: hält nur die Dauerfahrt an, gescrollt werden kann weiter
  let angehalten = false;
  const knopf = abschnitt.querySelector('[data-fahrt-pause]');
  knopf?.addEventListener('click', () => {
    angehalten = !angehalten;
    setze('ist-pause', angehalten);
    knopf.querySelector('[data-pause-text]').textContent = angehalten ? (document.documentElement.lang === 'en' ? 'Resume' : 'Weiterfahren') : 'Pause';
    player?.halte(angehalten);
  });

  // Laden ruht, solange der Abschnitt weit außer Sicht ist
  const beobachter = new IntersectionObserver((treffer) => {
    if (!player) return;
    if (treffer[treffer.length - 1].isIntersecting) player.weiter();
    else player.pausiere();
  }, { rootMargin: '100% 0px 100% 0px' });

  const los = async () => {
    try {
      const antwort = await fetch(adresse, { credentials: 'same-origin' });
      if (!antwort.ok) throw new Error(`Zug-Film: Manifest nicht ladbar (${antwort.status})`);
      manifest = await antwort.json();
      baue();
      hoch.addEventListener('change', baue);
    } catch (fehler) {
      // Kein Film möglich: Poster, Überschrift und am Ende das Standbild mit den Schildern bleiben
      filmLage = null;
      setze('ist-ohne-folge', true);
      pruefeHalt();
      console.warn(fehler);
    }
  };
  if (document.readyState === 'complete') los();
  else window.addEventListener('load', los, { once: true });
}

/** Lädt die Bilder der Folge (wenige zugleich) und zeichnet die Stelle, gebremst nachlaufend, mit Überblenden. */
function erstellePlayer({ leinwand, variante, basis, sparmodus, beiErstemBild, beiLage = () => {}, alles = true }) {
  const { anzahl, breite, hoehe, erstes, muster } = variante;
  leinwand.width = breite;
  leinwand.height = hoehe;
  const stift = leinwand.getContext('2d', { alpha: false });
  const bilder = new Array(anzahl);
  const geladen = new Array(anzahl).fill(false);
  const { nummern, anfang } = ladefolge(anzahl, erstes, { sparmodus });
  // Punkt 36, E37: Ohne alles laden zunächst die Bilder der Dauerfahrt und vom Rest jedes vierte samt dem stehenden Zug;
  // den Rest holt ladeAlles(), sobald jemand die Seite bewegt.
  let bis = alles ? nummern.length : anfang;
  const laufend = new Set();
  let zeiger = 0;
  let pausiert = false;
  let beendet = false;
  let gemalt = '';
  let nochLeer = true;
  let wunsch = 0;
  let ist = 0;
  let takt = false;
  let vorher = 0;
  // Dauerfahrt: zeit läuft nur, solange sie fährt; von = Stelle, an der sie zuletzt war; geist = das schwächere Bild der
  // Naht, das beim Losscrollen ausläuft und beim Zurückkommen wieder einblendet (staerke 0 bis 1)
  let fahrend = false;
  let gehalten = false;
  let fahrzeit = 0;
  let von = 0;
  let filmAnteil = 0;
  let geist = { lage: 0, anteil: 0 };
  let staerke = 1;
  const fahrtBilder = Math.ceil(FAHRT.bis * (anzahl - 1)) + 1;
  const fahrtBereit = () => {
    for (let i = 0; i < fahrtBilder; i += 1) if (!geladen[i]) return false;
    return true;
  };

  const naechstesGeladenes = (index) => {
    for (let abstand = 0; abstand < anzahl; abstand += 1) {
      if (index - abstand >= 0 && geladen[index - abstand]) return index - abstand;
      if (index + abstand < anzahl && geladen[index + abstand]) return index + abstand;
    }
    return -1;
  };

  /** Ein oder zwei geladene Nachbarbilder für eine Lage der Folge, oder null. */
  function schicht(stelle) {
    const lage = bildlage(stelle, anzahl);
    const beide = lage.mischung > 0 && geladen[lage.unten] && geladen[lage.oben];
    const index = beide ? lage.unten : naechstesGeladenes(lage.mischung >= 0.5 ? lage.oben : lage.unten);
    if (index < 0) return null;
    return { index, oben: beide ? lage.oben : -1, mischung: lage.mischung, schluessel: beide ? `${lage.unten}:${lage.oben}:${lage.mischung}` : `${index}` };
  }
  function male({ index, oben, mischung }, deckung) {
    stift.globalAlpha = deckung;
    stift.drawImage(bilder[index], 0, 0, breite, hoehe);
    if (oben < 0) return;
    stift.globalAlpha = deckung * mischung;
    stift.drawImage(bilder[oben], 0, 0, breite, hoehe);
  }

  function zeichne() {
    if (beendet) return;
    const lage = schicht(ist);
    if (!lage) return;
    const deckung = Math.round(geist.anteil * staerke * 64) / 64;
    const hinten = deckung > 0 ? schicht(geist.lage) : null;
    const schluessel = `${lage.schluessel}${hinten ? `|${hinten.schluessel}:${deckung}` : ''}`;
    if (schluessel === gemalt) return;
    male(lage, 1);
    if (hinten) male(hinten, deckung);
    stift.globalAlpha = 1;
    gemalt = schluessel;
    if (nochLeer) {
      nochLeer = false;
      beiErstemBild();
    }
  }

  function folge(zeit) {
    takt = false;
    if (beendet) return;
    // nach einer Pause zählt das erste Bild wie eine Auffrischung, ein Ruck höchstens wie drei
    const ms = vorher && zeit ? Math.min(50, zeit - vorher) : 16;
    vorher = zeit || 0;
    const faehrt = fahrend && !gehalten && ist === von && fahrtBereit();
    if (faehrt) {
      fahrzeit += ms;
      const s = fahrtStand(fahrzeit);
      von = s.lage;
      ist = von;
      wunsch = von;
      geist = { lage: s.andere, anteil: s.anteil };
      staerke = Math.min(1, staerke + ms / 400);
    } else {
      wunsch = fahrend ? von : weiterfahrt(filmAnteil, von);
      ist = nachlauf(ist, wunsch, ms);
      if (!fahrend) staerke = Math.max(0, staerke - ms / 400);
    }
    zeichne();
    beiLage(ist);
    // steht: nichts mehr zu tun (angehaltene Fahrt, angekommener Film); sonst weiter mit dem nächsten Bild
    if (!faehrt && ist === wunsch && !(fahrend && !gehalten && fahrtBereit()) && (fahrend || staerke === 0 || geist.anteil === 0)) { vorher = 0; return; }
    takt = true;
    requestAnimationFrame(folge);
  }

  function lade() {
    while (!pausiert && !beendet && laufend.size < 4 && zeiger < bis) {
      const nummer = nummern[zeiger];
      zeiger += 1;
      const ziel = gleicheHerkunft(bildpfad(muster, nummer), basis, location.origin);
      if (!ziel) continue;
      const bild = new Image();
      bild.decoding = 'async';
      const fertig = (ok) => {
        laufend.delete(bild);
        if (beendet) return;
        if (ok) {
          bilder[nummer - erstes] = bild;
          geladen[nummer - erstes] = true;
          gemalt = '';
          zeichne();
          if (fahrend && !gehalten && fahrtBereit()) weck();
        }
        lade();
      };
      bild.onload = () => (typeof bild.decode === 'function' ? bild.decode().catch(() => {}) : Promise.resolve()).then(() => fertig(true));
      bild.onerror = () => fertig(false);
      laufend.add(bild);
      bild.src = ziel;
    }
  }
  function weck() {
    if (takt || beendet) return;
    takt = true;
    requestAnimationFrame(folge);
  }
  lade();

  return {
    /** anteil: Stand der Bildfolge beim Scrollen; anfangs: noch ganz oben, die Dauerfahrt läuft. */
    zeige(anteil, anfangs = false) {
      filmAnteil = grenze(Number.isFinite(anteil) ? anteil : 0);
      fahrend = anfangs && !sparmodus;
      weck();
    },
    halte(an) { gehalten = an; weck(); },
    pausiere() { pausiert = true; },
    ladeAlles() {
      if (bis >= nummern.length) return;
      bis = nummern.length;
      lade();
    },
    weiter() {
      if (!pausiert) return;
      pausiert = false;
      lade();
    },
    beende() {
      beendet = true;
      for (const bild of laufend) { bild.onload = null; bild.onerror = null; bild.src = ''; }
      laufend.clear();
      bilder.length = 0;
    },
    get geladen() { return geladen.filter(Boolean).length; },
  };
}
