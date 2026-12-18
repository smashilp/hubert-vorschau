// T-026/T-029: Baut die fünf Konzept-Prototypen als fertige Seiten und die Material-Wunschliste.
//   node demo-scrollfilm/konzept/baue.mjs            schreibt die Seiten und docs/Hubert-Material-Wunschliste.md/.csv
//   node demo-scrollfilm/konzept/baue.mjs --pruefe   Exit 1, wenn eine Datei nicht dem Stand entspricht
// Eigenes kleines Skript, getrennt vom Generator scripts/seiten/. Die Fließtexte kommen aus
// content/seiten/**, Bestandsangaben aus daten.mjs, Bild- und Videoplätze aus medien.mjs.
// Fehlt ein Text, ein Bild oder ein Platz, bricht der Bau ab. Runde 2 (T-029): Bild zuerst; wo Material
// fehlt, steht ein erkennbarer Platzhalter mit Kennung, der in der Wunschliste landet.
// Runde 3 (R3-F): Bausteine, Stil und Bewegung kommen aus dem gemeinsamen System, das auch alle
// Unterseiten nutzen (scripts/seiten/bausteine.mjs, demo-scrollfilm/system/hubert.css und hubert.js).
// Die Plätze behalten hier ihre Kennungen aus medien.mjs.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FRUEH, PFEIL, bausteine, bildAus, kern } from '../../scripts/seiten/bausteine.mjs';
import { STANDORTE } from '../../scripts/seiten/daten.mjs';
import { BEWERBUNGSPORTAL, BILDER, GLEISBAU, KARRIERE, MASCHINENBILD, NAMEN, RM800, SFS, STELLE } from './daten.mjs';
import { MEDIEN, belegt, mindestgroesse, wunschliste } from './medien.mjs';

export { kern };

// Plätze, die nur mit einem kleinen Foto (bis 480 Pixel breit) belegt sind: in der Wunschliste als „größeres erwünscht“
const kleinBelegt = () => Object.keys(MEDIEN).filter((k) => MEDIEN[k].art === 'foto' && MEDIEN[k].foto && BILDER[MEDIEN[k].foto].b <= 480);

const hier = dirname(fileURLToPath(import.meta.url));
const wurzel = resolve(hier, '..', '..');
// Die Musterseiten zeigen den Textstand vom 10.12.2026 vor der Überarbeitung nach E20 (eingefrorene Kopie von content/seiten/).
export const INHALT_STAND = join(hier, 'inhalt-stand-1012');
const inhalt = (...pfad) => JSON.parse(readFileSync(join(INHALT_STAND, ...pfad), 'utf8'));

// Die fünf Prototypen: Route der echten Seite → Ordner unter konzept/
export const PROTOTYPEN = {
  '/leistungen/gleisbau/': { ordner: 'leistungen/gleisbau', name: 'Gleisbau', familie: 'Leistung' },
  '/maschinen/rm-800-super-3s/': { ordner: 'maschinen/rm-800-super-3s', name: 'RM 800 Super 3S', familie: 'Maschine' },
  '/projekte/sfs-1733-fulda-wuerzburg/': { ordner: 'projekte/sfs-1733-fulda-wuerzburg', name: 'SFS 1733 Fulda-Würzburg', familie: 'Projekt' },
  '/karriere/': { ordner: 'karriere', name: 'Karriere', familie: 'Karriere' },
  '/gleisbaumaschinist/': { ordner: 'gleisbaumaschinist', name: 'Gleisbaumaschinist (m/w/d)', familie: 'Stelle' },
};

// ---------- Hilfen ----------
export const esc = (text2) => String(text2).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tiefe = (ordner) => (ordner ? ordner.split('/').length : 0);

/** Adresse einer Route von einer Konzeptseite aus: Prototyp, sonst die bestehende Vorschauseite. */
export function adresse(route, von) {
  const [pfad, anker = ''] = route.split('#');
  const hoch = '../'.repeat(tiefe(von));
  const marke = anker ? `#${anker}` : '';
  if (PROTOTYPEN[pfad]) return `${hoch}${PROTOTYPEN[pfad].ordner}/${marke}`;
  if (pfad === '/') return `${hoch}../`;
  return `${hoch}../seiten/${pfad.replace(/^\/|\/$/g, '')}/${marke}`;
}
/** Adresse fertig maskiert für ein href-Attribut. */
const zu = (route, von) => esc(adresse(route, von));

/** Ort einer Konzeptseite für die gemeinsamen Bausteine (scripts/seiten/bausteine.mjs). */
const ort = (von) => {
  const hoch = '../'.repeat(tiefe(von));
  return { film: `${hoch}../`, bilder: `${hoch}../seiten/bilder/`, link: (route) => adresse(route, von) };
};
const b = (von) => bausteine(ort(von));

/** Fließtext mit den beiden Verweis-Schreibweisen der Inhalte: [Text](/route/) und [[/route/|Text]]. */
export const text = (roh, von) => b(von).text(roh);
const lies = (liste, von, optionen) => b(von).lies(liste, optionen);

/** Foto aus daten.mjs (Kennung der Stufen-Dateien in demo-scrollfilm/seiten/bilder, Bildtext). */
function bild(name) {
  const eintrag = BILDER[name];
  if (!eintrag) throw new Error(`Bild „${name}“ ist in daten.mjs nicht eingetragen`);
  return bildAus(eintrag.id, eintrag.alt);
}
const picture = (name, von, optionen) => b(von).picture(bild(name), optionen);

// Kennungen der gebauten Plätze in Baureihenfolge (für die Wunschliste)
let gebaut = [];

/** Platz nach Kennung aus medien.mjs, übersetzt in einen Platz der gemeinsamen Bausteine. */
function platz(kennung) {
  const p = MEDIEN[kennung];
  if (!p) throw new Error(`Platz „${kennung}“ ist in medien.mjs nicht eingetragen`);
  if (gebaut.includes(kennung)) throw new Error(`Platz „${kennung}“ wird zweimal gebaut`);
  gebaut.push(kennung);
  const video = p.art === 'video';
  if (video && p.video?.ton && !BILDER[p.video.poster]) throw new Error(`Standbild „${p.video.poster}“ zu ${kennung} ist in daten.mjs nicht eingetragen`);
  return {
    kennung,
    art: p.art,
    format: p.format,
    folge: p.folge,
    bild: p.foto ? bild(p.foto) : undefined,
    video: p.video ? { datei: p.video.datei, ton: p.video.ton, untertitel: p.video.untertitel, poster: p.video.poster ? bild(p.video.poster) : undefined, alt: BILDER[p.video.poster]?.alt ?? p.motiv } : undefined,
    platzhalter: { kennung, motiv: p.motiv, angabe: `${p.format}, mindestens ${mindestgroesse(p)}${video ? `, ${p.laenge}` : ''}` },
  };
}

/** Ein Bild- oder Videoplatz nach Kennung (Belegung aus medien.mjs; offen: Platzhalter, ohne ?platzhalter unsichtbar). */
const medium = (kennung, von, optionen) => b(von).medium(platz(kennung), optionen);

const zeile = (route, name, zusatz, von, optionen) => b(von).zeile(route, name, zusatz, optionen);
const fragen = (liste, von) => b(von).fragen(liste);
/** Angeheftete Bildstrecke: links stehen die Bilder und wechseln, rechts läuft die Liste in Gruppen durch. */
const strecke = (kennungen, gruppen, von, optionen) => b(von).strecke(kennungen.map(platz), gruppen, optionen);
/** Vorher/Nachher: zwei Plätze übereinander, ein Regler zieht die Trennlinie. */
const vorherNachher = (vorher, nachher, von, id) => b(von).vorherNachher(platz(vorher), platz(nachher), id);
/** Videobühne über die volle Breite: Platz mit Pause-Knopf, darüber optional Inhalt. */
const kino = (kennung, von, optionen) => b(von).kino(platz(kennung), optionen);

// ---------- Seitenrahmen ----------

// fakten: Der Auftakt zeigt Fakten in Barlow 600; die Schrift wird dann vorgeladen, damit der größte Textblock nicht spät umspringt.
function rahmen({ von, route, titel, beschreibung, aktiv, kapitel, haupt, weiter, leiste = '', vorladen, fakten = false }) {
  const hoch = '../'.repeat(tiefe(von));
  const w = PROTOTYPEN[weiter.route];
  const teile = b(von);
  const vorladeBild = vorladen ? (() => { const bi = bild(vorladen); const avif = [...bi.stufen].filter((s) => s.avif).sort((x, y) => x.breite - y.breite); return `\n  <link rel="preload" as="image" type="image/avif" imagesrcset="${avif.map((s) => `${hoch}../seiten/bilder/${s.avif} ${s.breite}w`).join(', ')}" imagesizes="100vw" fetchpriority="high">`; })() : '';
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titel)}</title>
  <meta name="description" content="${esc(beschreibung)}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#0d0e11">
  <link rel="icon" href="${hoch}../assets/hubert-logo-144.png">
  <link rel="preload" href="${hoch}../../wp-content/themes/hubert/assets/fonts/barlow-condensed-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${hoch}../../wp-content/themes/hubert/assets/fonts/fraunces-italic-400.woff2" as="font" type="font/woff2" crossorigin>${fakten ? `
  <link rel="preload" href="${hoch}../../wp-content/themes/hubert/assets/fonts/barlow-600.woff2" as="font" type="font/woff2" crossorigin>` : ''}${vorladeBild}
  <link rel="stylesheet" href="${hoch}../system/hubert.css">
  <script>${FRUEH}</script>
  <script type="module" src="${hoch}../system/hubert.js" onerror="document.documentElement.classList.remove('film')"></script>
</head>
<body${leiste ? ' class="mit-leiste"' : ''}>
  <a class="sprung" href="#inhalt">Zum Inhalt springen</a>
  ${teile.kopf({ aktiv })}
  ${teile.leiste(kapitel)}

  <main id="inhalt">
${haupt}
  </main>

  ${teile.abspann({
    weiter: { route: weiter.route, bild: bild(weiter.bild), art: w.familie, name: w.name },
    orte: STANDORTE,
    vorschau: `<span>Konzept-Prototyp, Runde 3, nicht die fertige Seite. Plätze, für die noch Fotos oder Videos fehlen, sind ausgeblendet; mit ?platzhalter in der Adresse werden sie als Platzhalter sichtbar.</span> <span><a href="${hoch}../seiten/${route.replace(/^\/|\/$/g, '')}/">Bisherige Fassung dieser Seite</a></span> <span><a href="${hoch}">Alle fünf Prototypen</a></span>`,
  })}
${leiste}</body>
</html>
`;
}


/** Auftakt: Bild- oder Videoplatz über die ganze erste Bildschirmhöhe, Titel groß darauf. */
const auftakt = ({ kennung, von, ...rest }) => b(von).auftakt({ platz: platz(kennung), ...rest });

const szeneKopf = (id, titel, zusatz = '') => b('').szeneKopf(id, titel, zusatz);

// ---------- 1 Leistung: Gleisbau ----------
function gleisbau() {
  const von = PROTOTYPEN['/leistungen/gleisbau/'].ordner;
  const c = inhalt('leistungen', 'gleisbau.json');
  const d = GLEISBAU;
  const haupt = `${auftakt({ kennung: 'V-GLEIS-01', von, stil: '--fokus: 42% 40%', krume: [['/leistungen/', 'Leistungen'], [null, 'Gleisbau']],
    titel: `<h1 class="auftakt__titel" id="titel"><span>${esc(d.h1[0])}<span class="nv">: </span></span><span class="auftakt__unter">${esc(d.h1[1])}</span></h1>`,
    fuss: `<p class="auftakt__lede">${esc(d.beschreibung)}</p>` })}

    <section class="kapitel blatt" id="ueberblick" aria-labelledby="ueberblick-titel">
      <div class="innen duo" data-szene="durch">
        <h2 class="nv" id="ueberblick-titel">Überblick</h2>
        <div class="duo__text">${lies(c.ueberblick, von)}</div>
        <div class="duo__bilder">${medium('F-GLEIS-01', von, { klasse: 'duo__gross', sizes: '(min-width: 900px) 36vw, 100vw', attr: 'data-zeig="tor"' })}${medium('F-GLEIS-02', von, { klasse: 'duo__klein', sizes: '(min-width: 900px) 30vw, 70vw', attr: 'data-p' })}</div>
      </div>
    </section>

    <section class="kapitel blatt blatt--2" id="umfang" aria-labelledby="umfang-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="umfang-titel">Leistungsumfang</h2>
        <p class="lauf">${text(c.umfang.text, von)}</p>
        ${strecke(['F-GLEIS-03', 'F-GLEIS-04', 'F-GLEIS-05'], [d.leistungsumfang.slice(0, 3), d.leistungsumfang.slice(3, 7), d.leistungsumfang.slice(7)], von)}
      </div>
    </section>

    <section class="szene dunkel" id="ablauf" aria-labelledby="ablauf-titel">
      ${szeneKopf('ablauf-titel', c.ablauf.titel, `<p class="lauf">${text(c.ablauf.einleitung.text, von)}</p>`)}
      <div class="szene__strecke" data-szene="zug" style="--laenge: 520">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">${esc(c.ablauf.titel)}</p>
        <div class="zug">
          <ol class="zug__spur" data-p>
            ${c.ablauf.schritte.map((s, i) => `<li class="zug__halt" data-schritt>
              ${medium(d.schrittplatz[i], von, { klasse: 'zug__bild', knopf: true, sizes: '(min-width: 900px) 58vw, 84vw' })}
              <div class="zug__kopf"><p class="zug__nr zahlen" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p><h3 class="zug__titel">${esc(s.titel)}</h3></div>
              <p class="zug__text">${text(s.text, von)}</p>
            </li>`).join('\n            ')}
          </ol>
        </div>
        <span class="zug__stelle" aria-hidden="true"></span>
      </div>
      </div>
    </section>

    <section class="kapitel blatt" id="verfahren" aria-labelledby="verfahren-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="verfahren-titel">${esc(c.verfahren.titel)}</h2>
        ${vorherNachher('F-GLEIS-13', 'F-GLEIS-14', von, 'vn-bettung')}
        <div class="klapp klapp--gross">${c.verfahren.begriffe.map((b, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(b.name)}</summary><div class="lauf"><p>${text(b.text, von)}</p></div></details>`).join('')}</div>
      </div>
    </section>

    <section class="szene dunkel" id="maschinen" aria-labelledby="maschinen-titel">
      ${szeneKopf('maschinen-titel', 'Eingesetzte Maschinen', `<p class="lauf">${text(c.maschinen.einleitung.text, von)}</p>`)}
      <div class="szene__strecke szene__strecke--streifen" data-szene="zug" style="--laenge: 240">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">Eingesetzte Maschinen</p>
        <ul class="streifen" data-p>
          ${c.maschinen.liste.map((m, i) => `<li class="streifen__bild" data-schritt>${d.maschinenplatz[i] ? medium(d.maschinenplatz[i], von, { sizes: '(min-width: 900px) 34vw, 78vw' }) : `<div class="medium" style="--verh: 4 / 3">${picture(MASCHINENBILD[m.route], von, { sizes: '(min-width: 900px) 34vw, 78vw' })}</div>`}<a class="streifen__name" href="${zu(m.route, von)}">${esc(NAMEN[m.route])}</a><p class="streifen__text">${text(m.text, von)}</p></li>`).join('\n          ')}
        </ul>
      </div>
      </div>
    </section>

    ${kino('V-GLEIS-03', von, { einfahrt: true })}

    <section class="kapitel blatt" id="einsatz" aria-labelledby="einsatz-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="einsatz-titel">${esc(c.einsatz.titel)}</h2>
        ${lies(c.einsatz.absaetze, von)}
        <div class="kacheln kacheln--5" data-szene="durch">${c.einsatz.punkte.map((p, i) => `<article class="kachel" data-p>${medium(d.einsatzplatz[i], von, { sizes: '(min-width: 900px) 48vw, 100vw' })}<h3 class="kachel__titel">${esc(p.name)}</h3><p class="kachel__text">${text(p.text, von)}</p></article>`).join('')}</div>
        <p class="lies__kern lies__kern--schluss">${text(c.einsatz.schluss.text, von)}</p>
      </div>
    </section>

    <section class="kapitel dunkel" id="projekte" aria-labelledby="projekte-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="projekte-titel">Passende Projekte</h2>
        <p class="lauf">${text(c.projekte.einleitung.text, von)}</p>
        <ul class="zeilen" style="margin-top: 2.5rem">${c.projekte.routen.map((r) => zeile(r, NAMEN[r], d.projekte[r], von)).join('')}</ul>
      </div>
    </section>

    <section class="kino kino--text dunkel" id="qualitaet" aria-labelledby="qualitaet-titel" data-szene="durch">
      <div class="kino__bild" data-p>${medium('F-GLEIS-22', von, { fuell: true, sizes: '100vw' })}</div>
      <div class="kino__inhalt"><h2 class="display" id="qualitaet-titel">${esc(c.qualitaet.titel)}</h2>${lies(c.qualitaet.absaetze, von)}</div>
    </section>

    <section class="kapitel blatt" id="fragen" aria-labelledby="fragen-titel">
      <div class="innen innen--eng raster">
        <h2 class="display lese__spalte-l" id="fragen-titel">Häufige Fragen</h2>
        <div class="lese__spalte-r">${fragen(c.fragen, von)}</div>
      </div>
    </section>`;
  return rahmen({ von, route: '/leistungen/gleisbau/', titel: d.titel, beschreibung: d.beschreibung, aktiv: '/leistungen/', haupt, vorladen: 'messlatte',
    kapitel: [['ueberblick', 'Überblick'], ['umfang', 'Leistungsumfang'], ['ablauf', 'Ablauf'], ['verfahren', 'Verfahren'], ['maschinen', 'Maschinen'], ['einsatz', 'Einsatzgebiete'], ['projekte', 'Projekte'], ['qualitaet', 'Qualität'], ['fragen', 'Fragen']],
    weiter: { route: '/maschinen/rm-800-super-3s/', bild: 'rm800' } });
}

// ---------- 2 Maschine: RM 800 Super 3S ----------
function maschine() {
  const von = PROTOTYPEN['/maschinen/rm-800-super-3s/'].ordner;
  const c = inhalt('maschinen', 'rm-800-super-3s.json');
  const d = RM800;
  const hoch = '../'.repeat(tiefe(von));
  const pdf = esc(`${hoch}../../${d.datenblatt.adresse}`);
  const laengste = d.laengen[0].meter;
  const laenge = d.kennwerte[0];
  const haupt = `${auftakt({ kennung: 'V-RM800-01', von, stil: '--fokus: 30% 55%; --zug-x: -3%', krume: [['/maschinenpark/', 'Maschinenpark'], [d.gruppe, NAMEN[d.gruppe]], [null, 'RM 800 SUPER-3S']],
    titel: `<h1 class="auftakt__titel auftakt__titel--lang" id="titel"><span>${esc(d.h1[0])}<span class="nv">: </span></span><span class="auftakt__unter">${esc(d.h1[1])}</span></h1>`,
    fuss: `<p class="auftakt__lede">${esc(d.beschreibung)}</p>
          <dl class="fakten">
            <div><dt>Maschinengruppe</dt><dd><a class="verweis" href="${zu(d.gruppe, von)}">${esc(NAMEN[d.gruppe])}</a></dd></div>
            <div><dt>Bauart</dt><dd>${esc(d.bauart)}</dd></div>
            <div><dt>Datenblatt</dt><dd><a class="verweis" href="${pdf}">${esc(d.datenblatt.name)}</a></dd></div>
          </dl>` })}

    <section class="szene dunkel" id="laenge" aria-labelledby="laenge-titel">
      <div class="szene__strecke szene__strecke--pano" data-szene="pano" style="--laenge: 260">
      <div class="szene__buehne">
        <div class="pano__kopf"><h2 class="pano__titel" id="laenge-titel"><span class="marke">${esc(laenge.name)}</span> <span class="pano__zahl zahlen">${esc(laenge.wert)} <small>${esc(laenge.einheit)}</small></span></h2></div>
        <div class="pano" tabindex="0" role="group" aria-label="Panorama der Maschine, seitlich verschiebbar"><div class="pano__spur" data-p>${medium('F-RM800-01', von, { klasse: 'pano__bild', sizes: '260vw' })}<div class="pano__mass" aria-hidden="true"></div></div></div>
      </div>
      </div>
    </section>

    <section class="szene dunkel" id="kennwerte" aria-labelledby="kennwerte-titel">
      ${szeneKopf('kennwerte-titel', 'Kennwerte')}
      <div class="szene__strecke" data-szene="mass" style="--laenge: 300">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">Kennwerte</p>
        <dl class="mass__werte">
          ${d.kennwerte.map((k) => `<div class="mass__wert" data-schritt><dt>${esc(k.name)}</dt><dd class="zahlen">${esc(k.wert)} <small>${esc(k.einheit)}</small></dd></div>`).join('\n          ')}
        </dl>
        <figure class="mass__band">
          <figcaption class="marke" style="margin-bottom: 0.75rem"><span>Länge im Vergleich</span><span class="nv">: </span> <span>BR- u. PLV-Technik</span></figcaption>
          ${d.laengen.map((l) => `<div class="mass__zeile${l.selbst ? ' mass__zeile--selbst' : ''}"><span>${l.route ? `<a href="${zu(l.route, von)}">${esc(l.name)}</a>` : esc(l.name)}</span><span class="mass__balken" style="--anteil: ${(l.meter / laengste * 0.86).toFixed(4)}"><i data-p></i><b data-p><span>${esc(l.text)}</span>${l.zusatz ? ` <span>(${esc(l.zusatz)})</span>` : ''}</b></span></div>`).join('\n          ')}
          <p class="hinweis" style="margin-top: 1rem">Längen aus den Datenblättern der Gruppe, wie in der Vergleichstabelle der Maschinenseite; maßstäblich zueinander gezeichnet.</p>
        </figure>
      </div>
      </div>
    </section>

    <section class="kapitel blatt" id="einsatz" aria-labelledby="einsatz-titel">
      <div class="innen duo duo--klein">
        <h2 class="nv" id="einsatz-titel">Einsatz und Besonderheiten</h2>
        <div class="duo__text">${lies(c.einsatz, von)}</div>
        <div class="duo__bilder duo__bilder--paar">${medium('F-RM800-02', von, { sizes: '(min-width: 900px) 30vw, 480px', attr: 'data-zeig="tor"' })}${medium('F-RM800-03', von, { sizes: '(min-width: 900px) 30vw, 480px', attr: 'data-zeig="tor"' })}</div>
      </div>
    </section>

    ${kino('V-RM800-02', von, { einfahrt: true })}

    <section class="szene dunkel" id="arbeitsweise" aria-labelledby="arbeitsweise-titel">
      ${szeneKopf('arbeitsweise-titel', c.arbeitsweise.titel, `<p class="lauf">${text(c.arbeitsweise.einleitung[0].text, von)}</p>`)}
      <div class="szene__strecke" data-szene="stufen" style="--laenge: 460">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">${esc(c.arbeitsweise.titel)}</p>
        <figure class="kette">
          <div class="kette__reihe">${d.wagen.map((w) => `<span class="kette__wagen" data-wagen="${w.id}">${esc(w.name)}</span>`).join('')}</div>
          <div class="kette__lauf" data-p aria-hidden="true"></div>
          <figcaption class="kette__richtung"><svg viewBox="0 0 48 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M48 6H2M8 1 2 6l6 5"/></svg>vorn: Abraumförderband. Schema nach der Beschreibung von Joseph Hubert, nicht maßstäblich.</figcaption>
        </figure>
        <p class="szene__stand zahlen" aria-hidden="true"><b data-stand>01</b> <span>von</span> <span>${String(c.arbeitsweise.schritte.length).padStart(2, '0')}</span></p>
        <ol class="stufen stufen--bild">
          ${c.arbeitsweise.schritte.map((s, i) => `<li class="stufe" data-schritt data-teil="${d.schritt_teil[i]}">${medium(d.schrittplatz[i], von, { klasse: 'stufe__bild', sizes: '(min-width: 900px) 40vw, 92vw' })}<div class="stufe__inhalt"><p class="stufe__nr zahlen nur-ruhig" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p><h3 class="stufe__titel">${esc(s.titel)}</h3><p class="stufe__text">${text(s.text, von)}</p></div></li>`).join('\n          ')}
        </ol>
      </div>
      </div>
    </section>

    <section class="kapitel blatt blatt--2" id="besonderheiten" aria-labelledby="besonderheiten-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="besonderheiten-titel">Besonder&shy;heiten</h2>
        ${strecke(['F-RM800-10', 'F-RM800-11', 'F-RM800-12'], [d.besonderheiten.slice(0, 3), d.besonderheiten.slice(3, 6), d.besonderheiten.slice(6)], von, { klasse: 'strecke--lang' })}
      </div>
    </section>

    <section class="kapitel blatt" id="daten" aria-labelledby="daten-titel">
      <div class="innen innen--eng">
        <h2 class="display kapitel__titel" id="daten-titel">Technische Daten</h2>
        <p class="lauf">Alle Werte aus dem Datenblatt RM 800 SUPER-3S, wörtlich übernommen.</p>
        <div class="daten" data-zeig style="margin-top: 2.5rem">
          ${d.datenblattGruppen.map((g) => `<section class="daten__gruppe"><h3>${esc(g.titel)}</h3><dl>${g.zeilen.map(([k, w]) => `<div><dt>${esc(k)}</dt><dd>${esc(w)}</dd></div>`).join('')}</dl></section>`).join('\n          ')}
        </div>
        <p style="margin-top: 2.5rem"><a class="knopf" href="${pdf}">${esc(d.datenblatt.name)}</a></p>
      </div>
    </section>

    <section class="kapitel dunkel" id="projekte" aria-labelledby="projekte-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="projekte-titel">Projekte mit dieser Maschine</h2>
        <ul class="zeilen">${d.projekte.map((r) => zeile(r, NAMEN[r], '', von)).join('')}</ul>
        <h2 class="display" style="margin-top: var(--luft); font-size: var(--t-gross)">Einsatz in unseren Leistungen</h2>
        <ul class="zeilen" style="margin-top: 1.5rem">${c.leistungen.map((l) => zeile(l.route, NAMEN[l.route], l.text, von, { ganz: true })).join('')}</ul>
      </div>
    </section>

    <section class="kapitel blatt" id="fragen" aria-labelledby="fragen-titel">
      <div class="innen innen--eng raster">
        <h2 class="display lese__spalte-l" id="fragen-titel">Häufige Fragen</h2>
        <div class="lese__spalte-r">${fragen(c.fragen, von)}</div>
      </div>
    </section>`;
  return rahmen({ von, route: '/maschinen/rm-800-super-3s/', titel: d.titel, beschreibung: d.beschreibung, aktiv: '/maschinenpark/', haupt, vorladen: 'rm800', fakten: true,
    kapitel: [['laenge', 'Länge'], ['kennwerte', 'Kennwerte'], ['einsatz', 'Einsatz'], ['arbeitsweise', 'Arbeitsweise'], ['besonderheiten', 'Besonderheiten'], ['daten', 'Technische Daten'], ['projekte', 'Projekte'], ['fragen', 'Fragen']],
    weiter: { route: '/projekte/sfs-1733-fulda-wuerzburg/', bild: 'mfsReihe' } });
}

// ---------- 3 Projekt: SFS 1733 Fulda-Würzburg ----------
function projekt() {
  const von = PROTOTYPEN['/projekte/sfs-1733-fulda-wuerzburg/'].ordner;
  const c = inhalt('projekte', 'sfs-1733-fulda-wuerzburg.json');
  const d = SFS;
  const km = (wert) => Number(wert.replace(',', '.'));
  const halte = c.strecke.halte;
  const von_km = km(halte[0].km);
  const bis_km = km(halte[halte.length - 1].km);
  const lage = (h) => ((km(h.km) - von_km) / (bis_km - von_km)).toFixed(4);
  const streckentexte = [...c.strecke.absaetze, ...c.hintergrund.slice(0, 1)];
  const haupt = `${auftakt({ kennung: 'F-SFS-01', von, klasse: 'auftakt--platz', krume: [['/referenzen/', 'Referenzen'], [null, 'SFS 1733 Fulda-Würzburg']],
    davor: `<div class="auftakt__gleis" aria-hidden="true"><span>${esc(halte[0].name)}</span><i></i><span>${esc(halte[halte.length - 1].name)}</span></div>
      `,
    titel: `<h1 class="auftakt__titel auftakt__titel--lang" id="titel"><span>${esc(d.h1[0])} </span><span>${esc(d.h1[1])}<span class="nv">: </span></span><span class="auftakt__unter">${esc(d.h1[2])}</span></h1>`,
    fuss: `<p class="auftakt__lede">${esc(d.beschreibung)}</p>
          <dl class="fakten">
            <div><dt>Auftraggeber</dt><dd>${esc(d.auftraggeber)}</dd></div>
            <div><dt>Bauzeit</dt><dd>${esc(d.bauzeit)}</dd></div>
            <div><dt>Streckenkilometer</dt><dd class="zahlen"><span>${esc(halte[0].km)}</span> <span>bis</span> <span>${esc(halte[halte.length - 1].km)}</span></dd></div>
          </dl>` })}

    <section class="szene dunkel" id="strecke" aria-labelledby="strecke-titel">
      ${szeneKopf('strecke-titel', 'Strecke und Ort', `<p class="marke" style="margin-top: 0.75rem; color: var(--hell-leise)">${esc(c.strecke.name)}</p>`)}
      <div class="szene__strecke" data-szene="km" data-von="${von_km}" data-bis="${bis_km}" style="--laenge: 520">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">Strecke und Ort</p>
        <div class="km">
          <div class="km__kopf"><div><p class="km__stand zahlen" aria-hidden="true"><small>km</small><span data-km>${esc(halte[0].km)}</span></p>
          <p class="km__ort" data-km-ort aria-hidden="true">${esc(halte[0].name)}</p></div>
          <div class="km__texte">
            ${streckentexte.map((a, i) => `<div class="km__blatt" data-schritt>${medium(d.streckenplatz[i], von, { klasse: 'km__bild', sizes: '(min-width: 900px) 30vw, 92vw' })}<p>${text(a.text, von)}</p></div>`).join('\n            ')}
          </div></div>
          <div class="km__linie">
            <ol class="km__halte" data-p aria-label="Betriebsstellen mit Streckenkilometer">
              ${halte.map((h) => `<li class="km__halt" data-km-halt="${lage(h)}" data-name="${esc(h.name)}" style="--lage: ${lage(h)}"><b>${esc(h.name)}</b><span class="zahlen"><span>km ${esc(h.km)}</span>${h.notiz ? `<span class="nv">, </span> <span>${esc(h.notiz)}</span>` : ''}</span></li>`).join('\n              ')}
            </ol>
            <span class="km__zeiger" aria-hidden="true"></span>
          </div>
          <p class="hinweis" style="margin-top: 1rem">Lage der Betriebsstellen nach Streckenkilometer, als gerade Linie gezeichnet.</p>
        </div>
      </div>
      </div>
    </section>

    ${kino('V-SFS-01', von, { klasse: 'kino--zahlen', id: 'auftrag', titel: 'auftrag-titel', innen: `<h2 class="display" id="auftrag-titel">Auftrag und Leistungsumfang</h2>
        <dl class="mengen" data-einmal>
          ${d.mengen.map((m) => `<div class="menge"><dt>${esc(m.name)}</dt><dd class="zahlen"><span class="nv">${esc(m.wert)} ${esc(m.einheit)}</span><span aria-hidden="true"><span data-zaehl="${m.zahl}" data-stellen="${m.stellen}">${esc(m.wert)}</span><small>${esc(m.einheit)}</small></span></dd></div>`).join('\n          ')}
        </dl>` })}

    <section class="kapitel blatt" id="umfang" aria-labelledby="umfang-titel">
      <div class="innen">
        <h2 class="nv" id="umfang-titel">Leistungsumfang im Einzelnen</h2>
        <p class="lies__kern lies__kern--dazu">${esc(d.dazu)}</p>
        ${lies(c.auftrag, von)}
        ${vorherNachher('F-SFS-05', 'F-SFS-06', von, 'vn-gleis')}
      </div>
    </section>

    <section class="kapitel dunkel" id="ablauf" aria-labelledby="ablauf-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="ablauf-titel">So laufen die Arbeiten ab</h2>
        <p class="lauf" style="margin-bottom: 2.5rem; color: var(--hell-leise)">Die Schritte beschreiben das übliche Verfahren nach öffentlichen Fachquellen und den Angaben im Maschinenpark. Sie sind kein Protokoll dieser Baustelle.</p>
        <ol class="stapel">
          ${c.ablauf.map((s, i) => `<li class="tafel" style="--i: ${i}"><p class="tafel__nr zahlen" aria-hidden="true">${i + 1}</p><div><h3 class="tafel__titel">${esc(s.titel)}</h3><p class="tafel__text">${text(s.text, von)}</p></div>${medium(d.schrittplatz[i], von, { sizes: '(min-width: 900px) 40vw, 100vw', zeile: belegt(MEDIEN[d.schrittplatz[i]]) ? 'Foto aus dem Maschinenpark, nicht von dieser Baustelle.' : '' })}</li>`).join('\n          ')}
        </ol>
      </div>
    </section>

    <section class="szene dunkel" id="maschinen" aria-labelledby="maschinen-titel">
      ${szeneKopf('maschinen-titel', 'Eingesetzte Großmaschinen', `<p class="lauf">${esc(d.grossmaschinen.einleitung)}</p>`)}
      <div class="szene__strecke szene__strecke--streifen" data-szene="zug" style="--laenge: 230">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">Eingesetzte Großmaschinen</p>
        <ul class="streifen" data-p>
          ${d.grossmaschinen.kette.map((r) => `<li class="streifen__bild" data-schritt><div class="medium" style="--verh: 4 / 3">${picture(MASCHINENBILD[r], von, { sizes: '(min-width: 900px) 34vw, 78vw' })}</div><a class="streifen__name" href="${zu(r, von)}">${esc(NAMEN[r])}</a></li>`).join('\n          ')}
        </ul>
        <p class="hinweis streifen__hinweis">${esc(d.grossmaschinen.hinweis)}</p>
      </div>
      </div>
    </section>

    <section class="kapitel blatt" id="hintergrund" aria-labelledby="hintergrund-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="hintergrund-titel">Hintergrund zur Strecke</h2>
        ${lies([c.hintergrund[1], c.hintergrund[2]], von)}
      </div>
    </section>

    <section class="kapitel dunkel galerie" id="bilder" aria-labelledby="bilder-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="bilder-titel">Bilder</h2>
        <ul class="streifen streifen--frei" tabindex="0" aria-label="Platzhalter-Bilder, seitlich verschiebbar">
          ${['F-SFS-11', 'F-SFS-12', 'F-SFS-13', 'F-SFS-14', 'F-SFS-15'].map((k) => `<li class="streifen__bild">${medium(k, von, { sizes: '(min-width: 900px) 34vw, 78vw' })}</li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="kapitel blatt" id="fragen" aria-labelledby="fragen-titel">
      <div class="innen innen--eng raster">
        <h2 class="display lese__spalte-l" id="fragen-titel">Häufige Fragen</h2>
        <div class="lese__spalte-r">${fragen(c.fragen, von)}</div>
      </div>
    </section>

    <section class="kapitel dunkel" id="verwandt" aria-labelledby="verwandt-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="verwandt-titel">Verwandte Projekte</h2>
        <ul class="zeilen">${c.verwandt.map((w) => zeile(w.route, NAMEN[w.route], w.grund, von, { ganz: true })).join('')}</ul>
      </div>
    </section>`;
  return rahmen({ von, route: '/projekte/sfs-1733-fulda-wuerzburg/', titel: d.titel, beschreibung: d.beschreibung, aktiv: '/referenzen/', haupt, fakten: true,
    kapitel: [['strecke', 'Strecke'], ['auftrag', 'Auftrag'], ['ablauf', 'Arbeiten'], ['maschinen', 'Großmaschinen'], ['hintergrund', 'Hintergrund'], ['bilder', 'Bilder'], ['fragen', 'Fragen'], ['verwandt', 'Verwandte Projekte']],
    weiter: { route: '/karriere/', bild: 'dreiKollegen' } });
}

// ---------- 4 Karriere ----------
function karriere() {
  const von = PROTOTYPEN['/karriere/'].ordner;
  const c = inhalt('unternehmen', 'karriere.json');
  const d = KARRIERE;
  const teil = (id) => c.abschnitte.find((a) => a.id === id);
  const absatzBloecke = (a) => a.bloecke.filter((b) => b.art === 'absatz');
  const berufe = teil('berufe');
  const karten = berufe.bloecke.find((b) => b.art === 'karten').karten;
  const ablauf = teil('ablauf').bloecke.find((b) => b.art === 'ablauf').schritte;
  const haupt = `${auftakt({ kennung: 'V-KARR-01', von, stil: '--fokus: 70% 40%', krume: [[null, 'Karriere']],
    titel: `<h1 class="auftakt__titel" id="titel"><span>${esc(d.h1[0])} </span><span class="auftakt__unter">${esc(d.h1[1])}</span></h1>`,
    fuss: `<p class="auftakt__lede">${esc(c.leitsatz.text)}</p>
          <p class="auftakt__knoepfe"><a class="knopf" href="#stellen">Offene Stellen</a> <span><a class="knopf knopf--linie" href="${BEWERBUNGSPORTAL}" rel="noopener">Zum Bewerbungsportal</a></span></p>` })}

    <section class="kapitel blatt" id="einstieg" aria-labelledby="einstieg-titel">
      <div class="innen duo duo--drei" data-szene="durch">
        <div class="duo__text"><h2 class="display kapitel__titel" id="einstieg-titel">${esc(d.einstieg.satz)}</h2>${lies(d.einstieg.absaetze, von)}</div>
        <div class="duo__bilder">${medium('F-KARR-01', von, { klasse: 'duo__gross', sizes: '(min-width: 900px) 36vw, 100vw', attr: 'data-zeig="tor"' })}${medium('F-KARR-02', von, { klasse: 'duo__klein', sizes: '(min-width: 900px) 22vw, 60vw', attr: 'data-p' })}${medium('F-KARR-03', von, { klasse: 'duo__quer', sizes: '(min-width: 900px) 30vw, 100vw' })}</div>
      </div>
    </section>

    <!-- Recherche 09.12.2026 (docs/seo/karriereseite-recherche-2026-12.md): Stellenliste vor der Berufe-Szene -->
    <section class="kapitel blatt" id="stellen" aria-labelledby="stellen-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="stellen-titel">Offene Stellen</h2>
        <ul class="zeilen stellen">
          ${d.stellen.map((s) => `<li class="zeile"><a class="zeile__name" href="${zu(s.route, von)}">${esc(s.name)}</a><p class="stelle__daten"><span><b>Ort</b> <span>${esc(s.ort)}</span></span><span><b>Beschäftigung</b> <span>${esc(s.art)}</span></span><span><b>Start</b> <span>${esc(s.start)}</span></span></p><a class="knopf stelle__bewerben" href="${BEWERBUNGSPORTAL}" rel="noopener">Bewerben<span class="nv"> als ${esc(s.kurz)}</span></a></li>`).join('\n          ')}
        </ul>
        <p class="lauf" style="margin-top: 2rem"><span>Die Bewerbung läuft über unser Bewerbungsportal.</span> <span><a href="${zu('/bewerberdaten/', von)}">Hinweise zur Verarbeitung von Bewerberdaten</a></span></p>
      </div>
    </section>

    <section class="szene dunkel szene--plaetze" id="berufe" aria-labelledby="berufe-titel">
      ${szeneKopf('berufe-titel', berufe.titel, `<p class="lauf">${text(absatzBloecke(berufe)[0].text, von)}</p>`)}
      <div class="szene__strecke" data-szene="plaetze" style="--laenge: 380">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">${esc(berufe.titel)}</p>
        <ol class="plaetze">
          ${karten.map((k, i) => `<li class="platz" data-p>${medium(d.platzplatz[i], von, { klasse: 'platz__bild', fuell: true, sizes: '100vw', attr: 'data-p' })}<div class="platz__inhalt"><h3 class="platz__titel">${esc(k.titel)}</h3><p class="platz__text">${text(k.text, von)}</p></div></li>`).join('\n          ')}
        </ol>
      </div>
      </div>
    </section>

    <section class="kapitel dunkel" id="personalpolitik" aria-labelledby="personal-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="personal-titel">${esc(d.personalpolitik.titel)}</h2>
        <p class="lauf" style="margin-bottom: clamp(2.5rem, 5vw, 5rem)">${esc(d.personalpolitik.einleitung)}</p>
        <div class="kacheln kacheln--4" data-szene="durch">${d.personalpolitik.werte.map((w, i) => `<article class="kachel" data-p>${medium(d.werteplatz[i], von, { sizes: '(min-width: 900px) 24vw, 100vw' })}<h3 class="kachel__titel">${esc(w.titel)}</h3>${w.text.map((t) => `<p class="kachel__text">${esc(t)}</p>`).join('')}</article>`).join('')}</div>
      </div>
    </section>

    ${kino('V-KARR-02', von)}

    <section class="kapitel blatt" id="alltag" aria-labelledby="alltag-titel">
      <div class="innen raster">
        <h2 class="display lese__satz" id="alltag-titel">${esc(teil('alltag').titel)}</h2>
        <div class="lese__spalte-l">${lies(absatzBloecke(teil('alltag')).slice(0, 2), von)}</div>
        <div class="lese__spalte-r">
          <p class="lauf">${text(absatzBloecke(teil('alltag'))[2].text, von)}</p>
          <figure class="band" data-einmal>
            <div class="band__leiste" role="img" aria-label="24 Stunden: 8 Stunden Arbeitszeit, bis zu 2 weitere Stunden nur mit Ausgleich, danach mindestens 11 Stunden Ruhezeit"><span class="band__teil band__teil--arbeit"></span><span class="band__teil band__teil--mehr"></span><span class="band__teil band__teil--ruhe"></span><span></span></div>
            <ul class="band__legende">${d.band.map((b) => `<li><b class="zahlen">${esc(b.stunden)}</b><span>${esc(b.text)}</span></li>`).join('')}</ul>
            <figcaption class="hinweis" style="margin-top: 1rem">Der gesetzliche Rahmen aus dem Absatz darüber, auf 24 Stunden gezeichnet.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    ${kino('F-KARR-11', von, { einfahrt: true })}

    <section class="kapitel blatt" id="ausbildung" aria-labelledby="ausbildung-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="ausbildung-titel">${esc(teil('ausbildung').titel)}</h2>
        ${lies(absatzBloecke(teil('ausbildung')), von)}
        <ul class="streifen streifen--frei" tabindex="0" aria-label="Bilder zur Ausbildung, seitlich verschiebbar">
          ${['F-KARR-12', 'F-KARR-13', 'F-KARR-14', 'F-KARR-15'].map((k) => `<li class="streifen__bild">${medium(k, von, { sizes: '(min-width: 900px) 34vw, 78vw' })}</li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="kapitel dunkel" id="bewerbung" aria-labelledby="bewerbung-titel">
      <div class="innen innen--eng">
        <h2 class="display kapitel__titel" id="bewerbung-titel">${esc(teil('ablauf').titel)}</h2>
        <ol class="punkte punkte--3 folge">${ablauf.map((s) => `<li class="punkt"><h3>${esc(s.titel)}</h3><p>${text(s.text, von)}</p></li>`).join('')}</ol>
        <p style="margin-top: 3rem"><a class="knopf" href="${BEWERBUNGSPORTAL}" rel="noopener">Zum Bewerbungsportal</a></p>
      </div>
    </section>

    <section class="kapitel blatt" id="fragen" aria-labelledby="fragen-titel">
      <div class="innen innen--eng raster">
        <h2 class="display lese__spalte-l" id="fragen-titel">Häufige Fragen</h2>
        <div class="lese__spalte-r">${fragen(c.antworten, von)}</div>
      </div>
    </section>`;
  return rahmen({ von, route: '/karriere/', titel: d.titel, beschreibung: d.beschreibung, aktiv: '/karriere/', haupt, vorladen: 'dreiKollegen',
    kapitel: [['einstieg', 'Einstieg'], ['stellen', 'Offene Stellen'], ['berufe', 'Neun Berufe'], ['personalpolitik', 'Personalpolitik'], ['alltag', 'Arbeiten im Gleisbau'], ['ausbildung', 'Ausbildung'], ['bewerbung', 'Bewerbung'], ['fragen', 'Fragen']],
    weiter: { route: '/gleisbaumaschinist/', bild: 'fahrstand' } });
}

// ---------- 5 Stelle: Gleisbaumaschinist ----------
function stelle() {
  const von = PROTOTYPEN['/gleisbaumaschinist/'].ordner;
  const c = inhalt('unternehmen', 'gleisbaumaschinist.json');
  const d = STELLE;
  const teil = (id) => c.abschnitte.find((a) => a.id === id);
  const tag = teil('arbeitstag');
  const berufsbild = teil('berufsbild').bloecke;
  // Das wörtliche Zitat aus der Imagebroschüre steht im zweiten Absatz des Berufsbilds.
  const zitat = /„([^“]+)“/.exec(berufsbild[1].text);
  if (!zitat) throw new Error('Zitat der Imagebroschüre im Berufsbild nicht gefunden');
  const haupt = `${auftakt({ kennung: 'V-MASCH-01', von, stil: '--fokus: 60% 45%', krume: [['/karriere/', 'Karriere'], [null, d.name]],
    titel: `<h1 class="auftakt__titel auftakt__titel--zeilen" id="titel"><span>${esc(d.h1[0])} </span><span class="auftakt__unter">${esc(d.h1[1])}</span></h1>`,
    fuss: `<div><p class="auftakt__lede">${esc(c.leitsatz.text)}</p><p class="auftakt__knoepfe" style="margin-top: 1.5rem"><a class="knopf" href="${BEWERBUNGSPORTAL}" rel="noopener">Jetzt bewerben</a></p></div>
          <dl class="fakten">${d.fakten.map(([k, w]) => `<div><dt>${esc(k)}</dt><dd>${esc(w)}</dd></div>`).join('')}</dl>` })}

    <section class="kapitel blatt" id="aufgaben" aria-labelledby="aufgaben-titel">
      <div class="innen">
        <h2 class="display kapitel__titel" id="aufgaben-titel">Aufgaben&shy;stellungen</h2>
        <ul class="kacheln kacheln--3" data-szene="durch">${d.aufgaben.map((a, i) => `<li class="kachel kachel--auf" data-p>${medium(d.aufgabenplatz[i], von, { sizes: '(min-width: 900px) 30vw, 100vw' })}<p class="kachel__titel">${esc(a)}</p></li>`).join('')}</ul>
        <div class="raster" style="margin-top: var(--luft)">
          <h2 class="display lese__spalte-l" style="font-size: var(--t-gross)">Ausbildung / Anforderungen</h2>
          <ul class="strichliste lese__spalte-r">${d.anforderungen.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="kino kino--text dunkel" id="berufsbild" aria-labelledby="berufsbild-titel" data-szene="durch">
      <div class="kino__bild" data-p>${medium('F-MASCH-04', von, { fuell: true, sizes: '100vw' })}</div>
      <div class="kino__inhalt"><h2 class="marke" id="berufsbild-titel">${esc(teil('berufsbild').titel)}</h2>
        <blockquote class="zitat"><p>„${esc(zitat[1])}“</p><footer>Joseph Hubert, Imagebroschüre</footer></blockquote>
        ${lies(berufsbild, von)}</div>
    </section>

    <section class="szene dunkel szene--uhr" id="arbeitstag" aria-labelledby="arbeitstag-titel">
      ${szeneKopf('arbeitstag-titel', tag.titel, `<p class="lauf">${text(tag.bloecke[0].text, von)}</p>`)}
      <div class="szene__strecke" data-szene="stufen" style="--laenge: 460">
      <div class="szene__buehne">
        <p class="szene__marke marke" aria-hidden="true">${esc(tag.titel)}</p>
        <div class="szene__inhalt">
          <div class="uhr" aria-hidden="true">
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="53.05" pathLength="100"/><circle class="uhr__gang" data-p cx="60" cy="60" r="53.05" pathLength="100"/><circle class="uhr__teiler" cx="60" cy="60" r="53.05" pathLength="100"/></svg>
          </div>
          <p class="szene__stand zahlen" aria-hidden="true"><b data-stand>01</b> <span>von</span> <span>${String(tag.schritte.length).padStart(2, '0')}</span></p>
          <ol class="stufen stufen--ring">
            ${tag.schritte.map((s, i) => `<li class="stufe" data-schritt>${medium(d.schrittplatz[i], von, { klasse: 'stufe__bild', sizes: '(min-width: 900px) 30vw, 60vw' })}<div class="stufe__inhalt"><p class="stufe__nr zahlen nur-ruhig" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p><h3 class="stufe__titel">${esc(s.titel)}</h3><p class="stufe__text">${text(s.text, von)}</p></div></li>`).join('\n            ')}
          </ol>
        </div>
      </div>
      </div>
    </section>

    <section class="kapitel blatt" id="voraussetzungen" aria-labelledby="voraus-titel">
      <div class="innen duo duo--klein">
        <div class="duo__text"><h2 class="display kapitel__titel" id="voraus-titel">${esc(teil('voraussetzungen').titel)}</h2>${lies(teil('voraussetzungen').bloecke, von)}</div>
        <div class="duo__bilder">${medium('F-MASCH-11', von, { sizes: '(min-width: 900px) 36vw, 100vw' })}</div>
      </div>
    </section>

    ${kino('V-MASCH-02', von, { einfahrt: true, klasse: 'einfahrt--text', id: 'technik', titel: 'technik-titel', innen: `<h2 class="display" id="technik-titel">${esc(teil('technik').titel)}</h2>${lies(teil('technik').bloecke, von)}` })}

    <section class="kapitel blatt" id="bewerbung" aria-labelledby="bewerbung-titel">
      <div class="innen raster">
        <div class="lese__spalte-l">
          <h2 class="display kapitel__titel" id="bewerbung-titel">Bewerbung</h2>
          <p class="lauf">${esc(d.bewerbung)}</p>
          <p style="margin-top: 1.75rem"><a class="knopf" href="${BEWERBUNGSPORTAL}" rel="noopener">Jetzt bewerben</a></p>
          <p class="lauf" style="margin-top: 1.25rem"><a href="${zu('/bewerberdaten/', von)}">Hinweise zur Verarbeitung von Bewerberdaten</a></p>
        </div>
        <div class="lese__spalte-r">
          <h2 class="display kapitel__titel" style="font-size: var(--t-gross)">Was Joseph Hubert bietet</h2>
          <p class="lauf">${text(d.bietet, von)}</p>
          <h2 class="display" style="font-size: var(--t-gross); margin: 3rem 0 1rem">Häufige Fragen</h2>
          ${fragen(c.antworten, von)}
        </div>
      </div>
    </section>`;
  const leiste = `  <aside class="bewerbeleiste" aria-label="Bewerbung"><span>${esc(d.name)}</span><a class="knopf" href="${BEWERBUNGSPORTAL}" rel="noopener">Jetzt bewerben</a></aside>\n`;
  return rahmen({ von, route: '/gleisbaumaschinist/', titel: d.titel, beschreibung: d.beschreibung, aktiv: '/karriere/', haupt, leiste, vorladen: 'drehgestellQuer', fakten: true,
    kapitel: [['aufgaben', 'Aufgaben'], ['berufsbild', 'Berufsbild'], ['arbeitstag', 'Maschineneinsatz'], ['voraussetzungen', 'Voraussetzungen'], ['technik', 'Maschinen'], ['bewerbung', 'Bewerbung']],
    weiter: { route: '/leistungen/gleisbau/', bild: 'messlatte' } });
}

// ---------- Übersicht ----------
function uebersicht(offen, alle) {
  const eintraege = [
    ['/leistungen/gleisbau/', 'Bildzug: acht Arbeitsschritte als große Bilder quer durchs Bild, Vorher/Nachher, Maschinen als Filmstreifen.'],
    ['/maschinen/rm-800-super-3s/', 'Panorama: die 110 m lange Maschine zieht in voller Länge vorbei, dann Maßband und Wagenkette mit Bild je Schritt.'],
    ['/projekte/sfs-1733-fulda-wuerzburg/', 'Kilometerfahrt mit Streckenbildern, Mengen in großer Zahl über einer Videobühne, Bilder von der Baustelle.'],
    ['/karriere/', 'Drei Arbeitsplätze als Vollbild-Tore, Bildkacheln zur Personalpolitik, Videobühne für Mitarbeiter.'],
    ['/gleisbaumaschinist/', 'Maschineneinsatz am Ring mit einem Bild je Schritt, Aufgaben als Bildkacheln, Bewerben bleibt unten stehen.'],
  ];
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Unterseiten neu, Runde 2: fünf Prototypen | J. Hubert</title>
  <meta name="description" content="Konzept-Prototypen der neuen Unterseiten von Joseph Hubert, Runde 2: Leistung, Maschine, Projekt, Karriere und Stelle, mit Platzhaltern für Fotos und Videos.">
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" href="../assets/hubert-logo-144.png">
  <link rel="stylesheet" href="../system/hubert.css">
  <script>${FRUEH}</script>
  <script type="module" src="../system/hubert.js"></script>
</head>
<body>
  <header class="kopf kopf--tief"><a class="kopf__marke" href="../" aria-label="Joseph Hubert, Startseite"><img class="kopf__logo" src="../assets/hubert-logo-144.png" width="144" height="144" alt=""><span translate="no">Joseph Hubert</span></a></header>
  <main class="uebersicht dunkel">
    <h1>Unterseiten neu, Runde 2: fünf Prototypen</h1>
    <p class="lauf">Je Seitenfamilie ein Prototyp mit den echten Inhalten, jetzt mit großen Bild- und Videoflächen. Wo noch Material fehlt, steht ein Platzhalter mit Kennung: ${offen} von ${alle} Plätzen sind offen und stehen in der Material-Wunschliste (docs/Hubert-Material-Wunschliste.md). Am Ende jeder Seite führt „Weiter“ zur nächsten; im Fuß steht der Verweis auf die bisherige Fassung.</p>
    <ul class="zeilen">${eintraege.map(([r, t]) => `<li class="zeile"><a class="zeile__name" href="${zu(r, '')}">${esc(`${PROTOTYPEN[r].familie}: ${PROTOTYPEN[r].name}`)}</a><span class="zeile__zusatz">${esc(t)}</span><span class="zeile__pfeil">${PFEIL}</span></li>`).join('')}</ul>
  </main>
</body>
</html>
`;
}

/** Alle Dateien des Baus: Pfad ab demo-scrollfilm/konzept/ → Inhalt. */
export function baueAlle() {
  gebaut = [];
  const seiten = [
    [`${PROTOTYPEN['/leistungen/gleisbau/'].ordner}/index.html`, gleisbau()],
    [`${PROTOTYPEN['/maschinen/rm-800-super-3s/'].ordner}/index.html`, maschine()],
    [`${PROTOTYPEN['/projekte/sfs-1733-fulda-wuerzburg/'].ordner}/index.html`, projekt()],
    [`${PROTOTYPEN['/karriere/'].ordner}/index.html`, karriere()],
    [`${PROTOTYPEN['/gleisbaumaschinist/'].ordner}/index.html`, stelle()],
  ];
  const fehlen = Object.keys(MEDIEN).filter((k) => !gebaut.includes(k));
  if (fehlen.length) throw new Error(`Plätze ohne Verwendung in medien.mjs: ${fehlen.join(', ')}`);
  const liste = wunschliste(gebaut, kleinBelegt());
  return new Map([['index.html', uebersicht(liste.offen.length, gebaut.length)], ...seiten]);
}

/** Die Wunschliste zum letzten Bau: Pfad ab Wurzel des Repos → Inhalt. */
export function baueWunschliste() {
  baueAlle();
  const liste = wunschliste(gebaut, kleinBelegt());
  return new Map([['docs/Hubert-Material-Wunschliste.md', liste.md], ['docs/Hubert-Material-Wunschliste.csv', liste.csv]]);
}

/** Kennungen aller gebauten Plätze in Baureihenfolge. */
export function gebautePlaetze() {
  baueAlle();
  return [...gebaut];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pruefe = process.argv.includes('--pruefe');
  let alt = 0;
  const dateien = [...Array.from(baueAlle(), ([pfad, html]) => [join(hier, pfad), html, `demo-scrollfilm/konzept/${pfad}`]), ...Array.from(baueWunschliste(), ([pfad, text2]) => [join(wurzel, pfad), text2, pfad])];
  for (const [datei, soll, name] of dateien) {
    if (pruefe) {
      if (!existsSync(datei) || readFileSync(datei, 'utf8') !== soll) { console.error(`veraltet: ${name}`); alt += 1; }
      continue;
    }
    mkdirSync(dirname(datei), { recursive: true });
    writeFileSync(datei, soll);
    console.log(`geschrieben: ${name} (${Math.round(soll.length / 1024)} KB)`);
  }
  if (pruefe) { console.log(alt ? `${alt} Datei(en) veraltet` : 'alle Seiten und die Wunschliste aktuell'); process.exit(alt ? 1 : 0); }
}
