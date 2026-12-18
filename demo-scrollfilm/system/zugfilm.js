// Zug-Film der Startseite (Runde 4, T-034a, E22). Herausgelöst aus dem Scrollfilm des Themes
// (wp-content/themes/hubert/src/scrollfilm/: Lader, Player, Ladeplan, Überblenden) und dem Wegweiser (src/wegweiser/),
// ohne GSAP und ohne die Seitenfenster: die Schilder am Zug sind gewöhnliche Verweise.
// Läuft nur mit html.film (das kleine Skript im Kopf und hubert.js setzen die Klasse; ohne Skript, bei „Bewegung
// reduzieren“ und in flachen Fenstern steht der ruhige Aufbau: Überschrift, Standbild des Zugs, sechs Schilder).
//
// Ablauf über die Strecke (p = 0 bis 1, die Bühne haftet dabei):
//   0 bis PLAN.filmEnde      die Bildfolge läuft vom Gleisfeld bis zum stehenden Zug
//   ab PLAN.titelWeg         Überschrift und Satz darunter blenden als Ganzes aus (Klasse ist-titel-weg, CSS-Übergang)
//   ab PLAN.halt             der Zug steht: scharfes Standbild darüber, Linien und Schilder kommen (Klasse ist-halt)
// Geschrieben werden je Bild nur Klassen am Abschnitt und die Zeichenfläche; gelesen wird einmal die Lage der Strecke.

/** Anteile der Strecke. Die Überschrift ist weg, lange bevor der Zug steht. */
export const PLAN = Object.freeze({ titelWeg: 0.16, filmEnde: 0.72, halt: 0.78 });
export const SCHEMA = 'hubert-bildfolge/1';
export const LADESCHRITT = 4;
/** Höchster Schritt je Auffrischung in Bildern: ein Ruck am Mausrad wird zu einem kurzen, gleichmäßigen Nachlauf. */
export const MAX_SCHRITT = 1.9;
/** Weit entferntes Ziel (Taste „Ende“): in rund so vielen Auffrischungen aufholen statt sekundenlang hinterherzulaufen. */
export const NACHHOL_BILDER = 24;
/**
 * Einrasten (Runde 7, Wim 16.12.2026): Die Strecke kennt zwei Ruhelagen, den Auftakt (oben) und den stehenden Zug
 * (unten, die Bühne füllt dort gerade noch das Fenster). Wer mit Mausrad, Finger oder Taste in die Strecke hinein
 * scrollt, wird genau in die nächste Ruhelage gefahren und bleibt dort; erst die nächste Eingabe geht weiter. Auch
 * Schwung (Trackpad, Wischen) fährt nicht über den Zug hinweg. Wer am Rollbalken zieht oder per Skript scrollt
 * (Sprungmarken), wird nicht geführt. Ohne html.film (auch bei „Bewegung reduzieren“) gibt es kein Einrasten.
 *   ab/bis      Anteil der Strecke, der als „dazwischen“ gilt
 *   eingabeMs   so lange nach einer Eingabe darf die Seite noch nachgeführt werden
 *   ruheMs      Ersatz für „scrollend“ in Browsern, die das Ereignis nicht kennen
 *   pauseMs     Lücke im Mausrad-Strom, nach der eine neue Geste beginnen kann (Nachlauf des Trackpads wird geschluckt)
 *   langePauseMs  nach so langer Lücke beginnt immer eine neue Geste
 *   radSchritt  ab dieser Schrittgröße in px gilt ein Schritt als ganzer Rad-Schritt (nicht als Nachlauf)
 *   haltMs      so lange nach der Ankunft in einer Ruhelage bleibt das Mausrad noch stehen (der Zug „hält“)
 *   sperreMs    längste Zeit, in der Nachlauf geschluckt wird: danach ist jede Eingabe wieder frei (kein Festhängen)
 *   wisch       Fingerweg in px, ab dem eine Wischgeste gilt
 */
export const RAST = Object.freeze({ ab: 0.03, bis: 0.985, eingabeMs: 1500, ruheMs: 140, pauseMs: 130, langePauseMs: 450, radSchritt: 40, haltMs: 320, sperreMs: 3000, wisch: 10 });

/** Wohin, wenn die Seite nach einer Eingabe zwischen den Ruhelagen stehen bleibt: 'zug', 'auftakt' oder null. richtung > 0 = nach unten. */
export function rastziel(p, richtung, rast = RAST) {
  if (!Number.isFinite(p) || !richtung) return null;
  if (p <= rast.ab || p >= rast.bis) return null;
  return richtung > 0 ? 'zug' : 'auftakt';
}

/**
 * Wohin eine Eingabe in Richtung `richtung` (1 = nach unten, -1 = nach oben) führt, bevor der Browser scrollt:
 * y = Scrollstand, lagen = { auftakt, zug }. Rückgabe 'zug', 'auftakt' oder null (Browser scrollt normal).
 *   oberhalb des Zugs nach unten        → zum Zug
 *   am Zug oder dazwischen nach oben    → zum Auftakt
 *   unterhalb des Zugs nach oben, wenn der Schritt `weite` über den Zug hinausginge → zum Zug
 */
export function eingabeziel(y, richtung, lagen, weite = 0) {
  if (![y, lagen?.auftakt, lagen?.zug].every(Number.isFinite) || !richtung || lagen.zug <= lagen.auftakt) return null;
  if (richtung > 0) return y >= lagen.auftakt - 1 && y < lagen.zug - 1 ? 'zug' : null;
  if (y > lagen.auftakt + 1 && y <= lagen.zug + 1) return 'auftakt';
  if (y > lagen.zug + 1 && y - Math.abs(weite) < lagen.zug) return 'zug';
  return null;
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

  const setze = (klasse, an) => abschnitt.classList.toggle(klasse, an);
  function bild() {
    geplant = false;
    const r = strecke.getBoundingClientRect();
    const neu = fortschritt(r.top, r.height, window.innerHeight);
    if (neu === p) return;
    p = neu;
    const s = stand(p);
    if (player) player.zeige(s.bild);
    if (s.titelWeg !== zuletzt.titelWeg) setze('ist-titel-weg', s.titelWeg);
    if (s.halt !== zuletzt.halt) setze('ist-halt', s.halt);
    zuletzt = s;
  }
  const plane = () => {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(bild);
  };
  window.addEventListener('scroll', plane, { passive: true });
  window.addEventListener('resize', () => { p = -1; plane(); });
  bild();

  // Ruhelagen der Strecke: oben der Auftakt, unten der stehende Zug (die Bühne füllt dort gerade noch das Fenster).
  const lagen = () => {
    const r = strecke.getBoundingClientRect();
    const oben = window.scrollY + r.top;
    return { auftakt: Math.max(0, Math.round(oben)), zug: Math.round(oben + r.height - (buehne?.offsetHeight || window.innerHeight)) };
  };

  // Tastatur: Wer per Tab auf ein Schild kommt, bevor der Zug steht, wird zum stehenden Zug gefahren.
  schilder?.addEventListener('focusin', () => {
    if (abschnitt.classList.contains('ist-halt')) return;
    window.scrollTo({ top: lagen().zug, behavior: 'instant' });
  });

  // ---------- Einrasten (siehe RAST) ----------
  let eingabe = -Infinity;   // Zeitpunkt der letzten Eingabe
  let richtung = 0;          // Richtung des letzten Scrollens
  let letztesY = window.scrollY;
  let ruhe = 0;
  let fahrt = null;          // laufende Fahrt in eine Ruhelage: { y, seit }
  let angekommen = -Infinity; // Zeitpunkt der letzten Ankunft in einer Ruhelage
  let schlucken = 0;         // bis dahin wird Nachlauf des Mausrads geschluckt
  let letztesRad = -Infinity;
  let letzteStaerke = 0;
  let radZiel = NaN;         // Scrollstand, auf den die laufende Rad-Geste den Browser schon geschickt hat
  let finger = null;         // laufende Berührung: { x0, y0, ziel, gefahren }
  const jetzt = () => performance.now();
  const fahre = (name) => {
    const y = lagen()[name];
    fahrt = { y, seit: jetzt() };
    schlucken = jetzt() + RAST.sperreMs;
    eingabe = -Infinity; // die Fahrt selbst löst kein Nachführen aus
    if (Math.abs(y - window.scrollY) < 2) { fahrt = null; return; }
    window.scrollTo({ top: y, behavior: 'smooth' });
  };
  const faehrt = () => {
    if (!fahrt) return false;
    if (Math.abs(window.scrollY - fahrt.y) < 2 || jetzt() - fahrt.seit > 1600) { fahrt = null; angekommen = jetzt(); return false; }
    return true;
  };

  // Mausrad und Trackpad: in der Strecke übernimmt die Seite den Schritt; Nachlauf derselben Geste wird geschluckt.
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (document.querySelector('dialog[open]') || e.target.closest?.('.mega, .menue')) return;
    const t = jetzt();
    const staerke = Math.abs(e.deltaY);
    // Neue Geste: nach einer langen Pause; nach einer kurzen Pause nur, wenn der Schritt ein ganzer Rad-Schritt ist oder
    // wieder wächst (ausrollender Nachlauf wird nur kleiner, auch wenn er stockend ankommt); oder wenn die Schritte
    // ohne Pause wieder deutlich größer werden
    const pause = t - letztesRad;
    const neueGeste = pause > RAST.langePauseMs || (pause > RAST.pauseMs && (staerke >= RAST.radSchritt || staerke > letzteStaerke)) || (staerke > 3 && staerke > letzteStaerke * 1.6);
    letztesRad = t;
    letzteStaerke = staerke;
    if (faehrt() || t - angekommen < RAST.haltMs || (!neueGeste && t < schlucken)) { e.preventDefault(); return; }
    const weite = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
    // Der Browser scrollt weich und hinkt seinem Ziel hinterher: gerechnet wird mit dem Ziel, das die Geste schon erreicht hat
    const von = neueGeste || !Number.isFinite(radZiel) ? window.scrollY : (e.deltaY < 0 ? Math.min(window.scrollY, radZiel) : Math.max(window.scrollY, radZiel));
    const ziel = eingabeziel(von, Math.sign(e.deltaY), lagen(), weite);
    if (!ziel) { eingabe = t; radZiel = von + weite; return; }
    e.preventDefault();
    radZiel = NaN;
    fahre(ziel);
  }, { passive: false });

  // Tasten, die die Seite scrollen (nicht in Feldern, Filmen oder offenen Menüs; Pos1 und Ende bleiben, wie sie sind)
  const TASTEN = { ArrowDown: [1, 40], PageDown: [1, 0.875], ' ': [1, 0.875], ArrowUp: [-1, 40], PageUp: [-1, 0.875] };
  window.addEventListener('keydown', (e) => {
    eingabe = jetzt();
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const taste = TASTEN[e.key];
    if (!taste) return;
    const el = e.target;
    if (el instanceof Element && el.closest('input, textarea, select, video, audio, dialog, [contenteditable], [role="slider"], .mega, .menue')) return;
    if (e.key === ' ' && el instanceof Element && el.closest('a, button, summary, [role="button"]')) return;
    const r = e.key === ' ' && e.shiftKey ? -1 : taste[0];
    const weite = taste[1] <= 1 ? taste[1] * window.innerHeight : taste[1];
    const ziel = eingabeziel(window.scrollY, r, lagen(), weite);
    if (!ziel) return;
    e.preventDefault();
    if (!faehrt()) fahre(ziel);
  });

  // Finger: eine senkrechte Wischgeste in der Strecke fährt in die Ruhelage, statt frei (mit Schwung) zu scrollen.
  window.addEventListener('touchstart', (e) => {
    eingabe = jetzt();
    finger = e.touches.length === 1 && !document.querySelector('dialog[open]') && !e.target.closest?.('.mega, .menue') ? { x0: e.touches[0].clientX, y0: e.touches[0].clientY, ziel: undefined, gefahren: false } : null;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!finger || e.touches.length !== 1) { finger = null; return; }
    const dx = e.touches[0].clientX - finger.x0;
    const dy = e.touches[0].clientY - finger.y0;
    if (finger.ziel === undefined) {
      if (Math.abs(dy) < 2 && Math.abs(dx) < 2) return;
      // Richtung der Geste: Finger nach oben = Seite nach unten
      finger.ziel = Math.abs(dy) > Math.abs(dx) ? eingabeziel(window.scrollY, dy < 0 ? 1 : -1, lagen(), window.innerHeight) : null;
      if (finger.ziel && window.scrollY > lagen().zug + 1) finger.ziel = null; // von unten kommend frei scrollen, das Nachführen fängt auf
    }
    if (!finger.ziel) return;
    // Hat der Browser das Scrollen schon selbst übernommen, wird nicht dagegen gearbeitet: frei scrollen, danach nachführen
    if (!e.cancelable) { if (!finger.gefahren) finger.ziel = null; return; }
    e.preventDefault();
    if (!finger.gefahren && Math.abs(dy) >= RAST.wisch) { finger.gefahren = true; fahre(finger.ziel); }
  }, { passive: false });
  for (const name of ['touchend', 'touchcancel']) {
    window.addEventListener(name, (e) => {
      eingabe = jetzt();
      if (e.touches.length === 0) { finger = null; if (!mitScrollende) { clearTimeout(ruhe); ruhe = setTimeout(fuehreNach, RAST.ruheMs); } }
    }, { passive: true });
  }

  // Nachführen: bleibt die Seite nach einer Eingabe doch zwischen den Ruhelagen stehen (Schwung von unten, alter Browser),
  // fährt sie in Scrollrichtung in die nächste Ruhelage.
  const mitScrollende = 'onscrollend' in window;
  function fuehreNach() {
    ruhe = 0;
    if (finger || faehrt() || jetzt() - eingabe > RAST.eingabeMs) return;
    const ziel = rastziel(p, richtung);
    if (ziel) fahre(ziel);
  }
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y !== letztesY) richtung = y > letztesY ? 1 : -1;
    letztesY = y;
    faehrt(); // Ankunft sofort festhalten, nicht erst bei der nächsten Eingabe
    if (mitScrollende) return;
    clearTimeout(ruhe);
    ruhe = setTimeout(fuehreNach, RAST.ruheMs);
  }, { passive: true });
  if (mitScrollende) window.addEventListener('scrollend', () => { clearTimeout(ruhe); fuehreNach(); });

  // Bildfolge erst nach dem Laden der Seite: das Poster ist das größte Element im ersten Bildschirm und lädt zuerst.
  const adresse = gleicheHerkunft(abschnitt.dataset.manifest || '', document.baseURI, location.origin);
  if (!adresse) return; // ohne Manifest bleibt das Poster stehen, am Ende kommt das Standbild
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
    setze('ist-nah', true);
  };
  // Das Standbild des stehenden Zugs (am Ende der Strecke) lädt ebenfalls erst mit der ersten Bewegung, nicht im ersten Bildschirm
  if (bewegt) setze('ist-nah', true);
  else for (const art of ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(art, bewegung, { passive: true });

  const baue = () => {
    if (player) player.beende();
    player = null;
    abschnitt.classList.remove('ist-bereit');
    const variante = waehleVariante(manifest, { hoch: hoch.matches });
    player = erstellePlayer({ leinwand, variante, basis: adresse, sparmodus, alles: bewegt, beiErstemBild: () => setze('ist-bereit', true) });
    player.zeige(stand(p).bild);
    beobachter.observe(abschnitt);
  };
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
      console.warn(fehler);
    }
  };
  if (document.readyState === 'complete') los();
  else window.addEventListener('load', los, { once: true });
}

/** Lädt die Bilder der Folge (wenige zugleich) und zeichnet die Stelle, gebremst nachlaufend, mit Überblenden. */
function erstellePlayer({ leinwand, variante, basis, sparmodus, beiErstemBild, alles = true }) {
  const { anzahl, breite, hoehe, erstes, muster } = variante;
  leinwand.width = breite;
  leinwand.height = hoehe;
  const stift = leinwand.getContext('2d', { alpha: false });
  const bilder = new Array(anzahl);
  const geladen = new Array(anzahl).fill(false);
  const nummern = ladeplan(anzahl, erstes, { sparmodus });
  // Punkt 36: Ohne alles lädt zunächst nur die erste Runde (jedes vierte Bild und der stehende Zug); den Rest holt
  // ladeAlles(), sobald jemand die Seite bewegt. Wer nicht scrollt, lädt rund ein Viertel der Folge.
  let bis = alles ? nummern.length : ladeplan(anzahl, erstes, { sparmodus: true }).length;
  const laufend = new Set();
  let zeiger = 0;
  let pausiert = false;
  let beendet = false;
  let gemalt = '';
  let nochLeer = true;
  let wunsch = 0;
  let ist = 0;
  let takt = false;

  const naechstesGeladenes = (index) => {
    for (let abstand = 0; abstand < anzahl; abstand += 1) {
      if (index - abstand >= 0 && geladen[index - abstand]) return index - abstand;
      if (index + abstand < anzahl && geladen[index + abstand]) return index + abstand;
    }
    return -1;
  };

  function zeichne() {
    if (beendet) return;
    const lage = bildlage(ist, anzahl);
    const beide = lage.mischung > 0 && geladen[lage.unten] && geladen[lage.oben];
    const index = beide ? lage.unten : naechstesGeladenes(lage.mischung >= 0.5 ? lage.oben : lage.unten);
    if (index < 0) return;
    const schluessel = beide ? `${lage.unten}:${lage.oben}:${lage.mischung}` : `${index}`;
    if (schluessel === gemalt) return;
    stift.globalAlpha = 1;
    stift.drawImage(bilder[index], 0, 0, breite, hoehe);
    if (beide) {
      stift.globalAlpha = lage.mischung;
      stift.drawImage(bilder[lage.oben], 0, 0, breite, hoehe);
      stift.globalAlpha = 1;
    }
    gemalt = schluessel;
    if (nochLeer) {
      nochLeer = false;
      beiErstemBild();
    }
  }

  function folge() {
    takt = false;
    if (beendet) return;
    const abstand = (wunsch - ist) * (anzahl - 1);
    const max = Math.max(MAX_SCHRITT, Math.abs(abstand) / NACHHOL_BILDER);
    ist = Math.abs(abstand) <= max ? wunsch : ist + (Math.sign(abstand) * max) / (anzahl - 1);
    zeichne();
    if (ist !== wunsch && !takt) {
      takt = true;
      requestAnimationFrame(folge);
    }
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
        }
        lade();
      };
      bild.onload = () => (typeof bild.decode === 'function' ? bild.decode().catch(() => {}) : Promise.resolve()).then(() => fertig(true));
      bild.onerror = () => fertig(false);
      laufend.add(bild);
      bild.src = ziel;
    }
  }
  lade();

  return {
    zeige(anteil) {
      wunsch = grenze(Number.isFinite(anteil) ? anteil : 0);
      if (!takt) folge();
    },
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
