// Familie Maschinen (Runde 7, Wim 16.12.2026): Bewegung, die hubert.js nicht kennt. Geladen nach hubert.js als Modul,
// nur auf Seiten der Familie, die es brauchen (scripts/seiten/familien/maschinen.mjs, familienSkript). Alles nur unter
// html.film (kein „Bewegung reduzieren“, Skripte laufen); sonst bleibt der ruhige Aufbau aus maschinen.css.
//
//   Umdreh-Kacheln (.mdreh)      Tippen oder Klick dreht die Kachel, der Knopf meldet den Zustand (aria-pressed).
//                                Maus: Drüberfahren dreht per CSS, beim Verlassen dreht sie zurück.
//   Rast (.mlaenge)              Am Längenvergleich hält die Seite kurz an, auch bei schnellem Scrollen: Wer den
//                                Rastpunkt nach unten überfährt, landet genau dort und bleibt 0,7 s stehen, während die
//                                Umrisse ausfahren; danach geht es frei weiter. Rastpunkt: der ganze Vergleich im Bild
//                                (passt er nicht, oben unter der Kopfleiste), in der angehefteten Kennwerte-Szene die
//                                Marke .mlaenge__rast (alle Werte stehen). Nicht bei Sprüngen (Verweise, Pos1/Ende,
//                                Tabulator und jeder Fokuswechsel, Laden mit Anker).

//   Filter (.mfilter)            Maschinenpark, „Alle Maschinen“: Knöpfe nach Einsatz blenden Kacheln ohne Neuladen aus,
//                                Zustand in der Adresse (#filter=…), Anzahl als Statusmeldung. Läuft auch ohne html.film.
//   Vergleich (.mwahl)           Maschinenpark: zwei Auswahlfelder, darunter Zug-Umrisse und die Werte beider
//                                Datenblätter nebeneinander (vergleichsZeilen, auch vom Seitenbau genutzt).
//   Drucken (.mdruck-knopf)      Maschinenseiten: „Datenblatt drucken“ öffnet den Druckdialog (Druckstil maschinen-druck.css).
//
// Der Seitenbau (scripts/seiten/familien/maschinen.mjs) importiert vergleichsZeilen aus dieser Datei; ohne document läuft
// hier nichts an.

const html = typeof document === 'undefined' ? null : document.documentElement;
const englisch = html?.lang === 'en'; // englische Fassung (E52)
const film = () => Boolean(html && html.classList.contains('film'));

// ---------- Vergleich: Zeilen zweier Datenblätter ----------
/**
 * Werte zweier Maschinen nebeneinander, gegliedert wie die Datenblätter (Technische Daten, Allgemeine Daten, Daten für
 * den Einsatz). Eine Zeile je Bezeichnung; was nur ein Blatt nennt, hat beim anderen null („keine Angabe“). Die Werte
 * bleiben wörtlich. maschine.b: [[Gruppe, Bezeichnung, Wert], …] in der Reihenfolge des Datenblatts.
 * @returns {Array<{ titel: string, zeilen: Array<{ name: string, a: string|null, b: string|null }> }>}
 */
export function vergleichsZeilen(a, b) {
  const gruppen = new Map();
  for (const [seite, maschine] of [['a', a], ['b', b]]) {
    const zaehler = new Map();
    for (const [titel, name, wert] of maschine.b) {
      if (!gruppen.has(titel)) gruppen.set(titel, new Map());
      const zeilen = gruppen.get(titel);
      // Dieselbe Bezeichnung zweimal in einer Gruppe: eigene Zeile je Vorkommen
      const n = (zaehler.get(`${titel}|${name}`) ?? 0) + 1;
      zaehler.set(`${titel}|${name}`, n);
      const schluessel = `${name}|${n}`;
      if (!zeilen.has(schluessel)) zeilen.set(schluessel, { name, a: null, b: null });
      zeilen.get(schluessel)[seite] = wert;
    }
  }
  return Array.from(gruppen, ([titel, zeilen]) => ({ titel, zeilen: [...zeilen.values()] }));
}

// ---------- Umdreh-Kacheln ----------
function kacheln() {
  for (const liste of document.querySelectorAll('.mdreh')) {
    liste.classList.add('mdreh--bereit');
    for (const platz of liste.querySelectorAll('.mdreh__platz')) {
      const knopf = platz.querySelector('.mdreh__knopf');
      const setze = (an) => {
        platz.classList.toggle('ist-gedreht', an);
        knopf?.setAttribute('aria-pressed', String(an));
      };
      platz.addEventListener('click', (e) => {
        if (e.target.closest('a')) return; // Verweis auf der Rückseite: einfach folgen
        setze(!platz.classList.contains('ist-gedreht'));
      });
      platz.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') setze(false);
      });
    }
  }
}

// ---------- Rast am Längenvergleich ----------
// Mindestens 0,7 s Halt; läuft die Geste noch (Schwung vom Trackpad, gedrückte Taste), bis sie 0,2 s ruht, höchstens 1,6 s.
const HALT_MS = 700;
const RUHE_MS = 200;
const HALT_MAX_MS = 1600;
// Touch (Runde 8, Punkt 28): Ein Finger, der während des Halts weiterwischt, verlängert ihn nicht; nach 0,6 s ist die Seite
// sicher wieder frei, damit sich nichts „hängend“ anfühlt (iPhone und iPad schieben nach dem Loslassen noch nach).
const TOUCH = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
const HALT_TOUCH_MS = 600;
const SCROLLTASTEN = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);

function rast(band) {
  const strecke = band.closest('.szene__strecke');
  const marke = strecke?.querySelector(':scope > .mlaenge__rast');
  const buehne = strecke?.querySelector('.szene__buehne');
  const kopf = document.querySelector('.kopf');

  const ziel = () => {
    if (marke && buehne && getComputedStyle(buehne).position === 'sticky') return marke.getBoundingClientRect().top + window.scrollY;
    const r = band.getBoundingClientRect();
    const oben = (kopf ? kopf.getBoundingClientRect().height : 64) + 16;
    const y = r.height + oben + 24 <= window.innerHeight ? r.bottom - window.innerHeight + 24 : r.top - oben;
    return window.scrollY + y;
  };

  let vorher = window.scrollY;
  let scharf = true;
  let freiAb = performance.now() + 1500; // Laden mit Anker oder wiederhergestellter Lage: kein Halt
  let haelt = false;
  let halteZiel = 0;
  let letzteGeste = 0;
  const sperre = (e) => {
    if (e.type === 'keydown' && !SCROLLTASTEN.has(e.key)) return;
    e.preventDefault();
    letzteGeste = performance.now();
  };
  const halte = (z) => {
    haelt = true;
    halteZiel = z;
    const beginn = performance.now();
    letzteGeste = beginn;
    window.addEventListener('wheel', sperre, { passive: false });
    window.addEventListener('touchmove', sperre, { passive: false });
    window.addEventListener('keydown', sperre);
    const pruefe = () => {
      const jetzt = performance.now();
      const weiter = TOUCH ? jetzt - beginn < HALT_TOUCH_MS : jetzt - beginn < HALT_MAX_MS && (jetzt - beginn < HALT_MS || jetzt - letzteGeste < RUHE_MS);
      if (weiter) {
        setTimeout(pruefe, 50);
        return;
      }
      haelt = false;
      window.removeEventListener('wheel', sperre);
      window.removeEventListener('touchmove', sperre);
      window.removeEventListener('keydown', sperre);
      vorher = window.scrollY;
    };
    setTimeout(pruefe, 50);
  };
  const lass = (ms) => { freiAb = Math.max(freiAb, performance.now() + ms); };

  // Sprünge sind kein Scrollen: Verweise auf der Seite, Pos1/Ende, Tabulator (der Browser holt den Fokus ins Bild)
  document.addEventListener('click', (e) => { if (e.target.closest?.('a[href*="#"]')) lass(1500); }, true);
  window.addEventListener('hashchange', () => lass(1500));
  window.addEventListener('keydown', (e) => { if (e.key === 'Home' || e.key === 'End' || e.key === 'Tab') lass(900); }, true);
  // Fokus, der den Browser scrollen lässt (Tabulator, Sprungmarke, Skript), wird nie am Rastpunkt festgehalten (WCAG 2.4.11)
  document.addEventListener('focusin', () => lass(900), true);

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (haelt) {
      // Schwung, der trotzdem ankommt (Handy nach dem Loslassen), hält die Seite am Rastpunkt
      if (Math.abs(y - halteZiel) > 2) window.scrollTo({ top: halteZiel, behavior: 'instant' });
      return;
    }
    if (!film()) { vorher = y; return; }
    const z = ziel();
    if (scharf && performance.now() > freiAb && vorher < z - 1 && y > z + 1) {
      scharf = false;
      window.scrollTo({ top: z, behavior: 'instant' });
      halte(z);
    } else if (y < z - window.innerHeight * 0.6) {
      scharf = true; // erst wieder scharf, wenn man deutlich darüber ist
    }
    vorher = window.scrollY;
  }, { passive: true });
}

if (film()) {
  kacheln();
  for (const band of document.querySelectorAll('.mlaenge')) rast(band);
}

// ---------- Filter nach Einsatz (Maschinenpark) ----------
// Ohne Skript stehen alle Kacheln da und die Knöpfe sind verborgen; mit Skript erscheinen die Knöpfe.
const FILTER_ADRESSE = /^#filter=([a-z-]+)$/;

function filter(wurzel) {
  const katalog = wurzel.closest('.kapitel') ?? document;
  const knoepfe = [...wurzel.querySelectorAll('[data-filter-wert]')];
  const kacheln = [...katalog.querySelectorAll('.mkachel[data-einsatz]')];
  const gruppen = [...katalog.querySelectorAll('.mgruppe')];
  const sprung = [...katalog.querySelectorAll('.mgruppen a[href^="#"]')];
  const stand = wurzel.querySelector('.mfilter__stand');
  const namen = new Map(knoepfe.map((k) => [k.dataset.filterWert, k.dataset.filterName]));
  let aktiv = 'alle';

  const setze = (gewuenscht, { adresse = true } = {}) => {
    const wert = namen.has(gewuenscht) ? gewuenscht : 'alle';
    let sichtbar = 0;
    const neu = [];
    for (const kachel of kacheln) {
      const an = wert === 'alle' || kachel.dataset.einsatz === wert;
      if (an && kachel.hidden) neu.push(kachel);
      kachel.hidden = !an;
      kachel.classList.remove('ist-neu');
      if (an) sichtbar += 1;
    }
    // Neu erscheinende Kacheln gleiten kurz hoch (nur mit Bewegung); ein Umbruch für alle statt je Kachel
    if (neu.length && film()) {
      void katalog.offsetWidth;
      for (const kachel of neu) kachel.classList.add('ist-neu');
    }
    for (const gruppe of gruppen) gruppe.hidden = !gruppe.querySelector('.mkachel:not([hidden])');
    for (const a of sprung) a.parentElement.hidden = Boolean(document.getElementById(decodeURIComponent(a.hash.slice(1)))?.hidden);
    for (const knopf of knoepfe) knopf.setAttribute('aria-pressed', String(knopf.dataset.filterWert === wert));
    if (wert !== aktiv || stand.textContent === '') {
      stand.textContent = wert === 'alle' ? (englisch ? `All ${sichtbar} machines` : `Alle ${sichtbar} Maschinen`) : `${sichtbar} ${englisch ? (sichtbar === 1 ? 'machine' : 'machines') : (sichtbar === 1 ? 'Maschine' : 'Maschinen')}: ${namen.get(wert)}`;
    }
    aktiv = wert;
    if (adresse) history.replaceState(history.state, '', wert === 'alle' ? `${location.pathname}${location.search}` : `#filter=${wert}`);
  };

  for (const knopf of knoepfe) knopf.addEventListener('click', () => setze(knopf.dataset.filterWert));
  window.addEventListener('hashchange', () => {
    const treffer = FILTER_ADRESSE.exec(location.hash);
    if (treffer) setze(treffer[1], { adresse: false });
  });
  wurzel.hidden = false;
  const treffer = FILTER_ADRESSE.exec(location.hash);
  if (treffer && namen.has(treffer[1])) {
    setze(treffer[1], { adresse: false });
    // Geteilte Adresse mit Filter: gleich beim Katalog beginnen
    requestAnimationFrame(() => katalog.scrollIntoView({ block: 'start' }));
  } else {
    setze('alle', { adresse: false });
  }
}

// ---------- Zwei Maschinen vergleichen (Maschinenpark) ----------
function wertZelle(zelle, wert) {
  if (wert === null) {
    const leer = document.createElement('span');
    leer.className = 'mwahl__leer';
    leer.textContent = englisch ? 'not specified' : 'keine Angabe';
    zelle.append(leer);
    return;
  }
  wert.split('\n').forEach((teil, i) => {
    if (i) zelle.append(document.createElement('br'));
    zelle.append(teil);
  });
}

function vergleich(wurzel) {
  const daten = JSON.parse(wurzel.querySelector('script[type="application/json"]').textContent);
  const nach = new Map(daten.maschinen.map((m) => [m.r, m]));
  const wahl = [...wurzel.querySelectorAll('.mwahl__feld select')];
  const koerper = wurzel.querySelector('.mwahl__tafel tbody');
  const koepfe = [...wurzel.querySelectorAll('[data-kopf]')];
  const titel = wurzel.querySelector('.mwahl__tafel caption [data-titel]');
  const bahnen = [...wurzel.querySelectorAll('[data-bahn]')];
  const stand = wurzel.querySelector('.mwahl__stand');

  const zeichne = () => {
    const paar = wahl.map((feld) => nach.get(feld.value));
    if (paar.some((m) => !m)) return;
    // Dieselbe Maschine nicht zweimal: im anderen Feld gesperrt
    wahl.forEach((feld, i) => {
      for (const option of feld.options) option.disabled = option.value === wahl[1 - i].value;
    });
    koepfe.forEach((kopf, i) => { kopf.textContent = paar[i].n; });
    if (titel) titel.textContent = `${paar[0].n} ${englisch ? 'and' : 'und'} ${paar[1].n}`;

    const neu = document.createDocumentFragment();
    for (const gruppe of vergleichsZeilen(paar[0], paar[1])) {
      const kopf = document.createElement('tr');
      kopf.className = 'mwahl__gruppe';
      const th = document.createElement('th');
      th.scope = 'colgroup';
      th.colSpan = 3;
      th.textContent = gruppe.titel;
      kopf.append(th);
      neu.append(kopf);
      for (const z of gruppe.zeilen) {
        const tr = document.createElement('tr');
        if (z.a === null || z.b === null) tr.className = 'mwahl__einseitig';
        const name = document.createElement('th');
        name.scope = 'row';
        name.textContent = z.name;
        const a = document.createElement('td');
        const b = document.createElement('td');
        wertZelle(a, z.a);
        wertZelle(b, z.b);
        tr.append(name, a, b);
        neu.append(tr);
      }
    }
    koerper.replaceChildren(neu);

    // Zug-Umrisse: beide in echter Länge zueinander (längere = volle Breite)
    const laengste = Math.max(...paar.map((m) => m.m ?? 0));
    bahnen.forEach((bahn, i) => {
      const m = paar[i];
      bahn.querySelector('.mwahl__bahnname').textContent = m.n;
      bahn.querySelector('.mwahl__bahnwert').textContent = m.l ?? (englisch ? 'no length given in the data sheet' : 'keine Längenangabe im Datenblatt');
      bahn.style.setProperty('--anteil', m.m && laengste ? (m.m / laengste).toFixed(4) : '0');
      const gleis = bahn.querySelector('.mwahl__gleis');
      const vorlage = wurzel.querySelector(`template[data-umriss="${CSS.escape(m.r)}"]`);
      gleis.replaceChildren(vorlage ? vorlage.content.cloneNode(true) : '');
      bahn.classList.toggle('mwahl__bahn--ohne', !m.m);
      if (film()) {
        bahn.classList.remove('ist-neu');
        void bahn.offsetWidth;
        bahn.classList.add('ist-neu');
      }
    });
    stand.textContent = `${englisch ? 'Comparison' : 'Vergleich'}: ${paar[0].n} ${englisch ? 'and' : 'und'} ${paar[1].n}`;
  };

  for (const feld of wahl) {
    feld.disabled = false;
    feld.addEventListener('change', zeichne);
  }
  wurzel.classList.add('mwahl--bereit');
  zeichne();
  stand.textContent = '';
}

// ---------- Datenblatt drucken (Maschinenseiten) ----------
function druckKnoepfe() {
  for (const knopf of document.querySelectorAll('.mdruck-knopf')) {
    knopf.hidden = false;
    knopf.addEventListener('click', () => window.print());
  }
  // Ohne Datenblatt druckt die Seite den Einsatztext: zugeklappte Absätze für den Druck öffnen, danach wie vorher
  const zu = [];
  window.addEventListener('beforeprint', () => {
    if (!document.querySelector('.mdruck-kopf') || document.getElementById('daten')) return;
    for (const klapp of document.querySelectorAll('#einsatz details:not([open])')) {
      klapp.open = true;
      zu.push(klapp);
    }
  });
  window.addEventListener('afterprint', () => {
    while (zu.length) zu.pop().open = false;
  });
}

if (html) {
  for (const wurzel of document.querySelectorAll('.mfilter')) filter(wurzel);
  for (const wurzel of document.querySelectorAll('.mwahl')) vergleich(wurzel);
  druckKnoepfe();
}
