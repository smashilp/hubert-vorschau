// T-029: Fotos der Konzept-Prototypen je Abschnitt und Vergleichsbogen Runde 1 ↔ Runde 2.
//   node demo-scrollfilm/konzept/werkzeug/fotos.mjs --ziel <ordner> [--nur <wort>]
//       je Seite und Gerät (Rechner 1440 × 900, Handy 390 × 844) ein Foto je Abschnitt;
//       angeheftete Kapitel an drei Stellen ihrer Strecke. Ablage: <ordner>/<seite>/<geraet>/NN-<abschnitt>.jpg
//   node demo-scrollfilm/konzept/werkzeug/fotos.mjs --bogen <runde1> <runde2> --ziel <ordner>
//       je Seite ein Bogen: oben Runde 1, unten Runde 2, je Gerät gleichmäßig verteilte Fotos.
//   node demo-scrollfilm/konzept/werkzeug/fotos.mjs --blatt <ordner mit Fotos> <ziel.jpg> [--spalten 8]
//       alle Fotos eines Ordners auf einem Blatt.
// Braucht Google Chrome und puppeteer-core aus dem Theme. Server nur auf 127.0.0.1.
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const hier = dirname(fileURLToPath(import.meta.url));
const wurzel = resolve(hier, '..', '..', '..');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const warte = (ms) => new Promise((fertig) => setTimeout(fertig, ms));
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };

export const SEITEN = [
  ['gleisbau', 'leistungen/gleisbau'],
  ['rm-800-super-3s', 'maschinen/rm-800-super-3s'],
  ['sfs-1733-fulda-wuerzburg', 'projekte/sfs-1733-fulda-wuerzburg'],
  ['karriere', 'karriere'],
  ['gleisbaumaschinist', 'gleisbaumaschinist'],
];
export const FENSTER = {
  rechner: { width: 1440, height: 900, deviceScaleFactor: 1 },
  handy: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

const TYPEN = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.svg': 'image/svg+xml' };

export function starteServer(ordner = wurzel) {
  const server = createServer((anfrage, antwort) => {
    let pfad = decodeURIComponent(new URL(anfrage.url, 'http://127.0.0.1').pathname);
    if (pfad.endsWith('/')) pfad += 'index.html';
    const datei = resolve(ordner, `.${pfad}`);
    if (!datei.startsWith(ordner + sep) || !existsSync(datei) || !statSync(datei).isFile()) { antwort.writeHead(404).end('nicht gefunden'); return; }
    antwort.writeHead(200, { 'Content-Type': TYPEN[extname(datei)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    createReadStream(datei).pipe(antwort);
  });
  return new Promise((fertig, fehler) => {
    // Portbereich für lokale Server dieses Projekts: 20000 bis 20979; belegte Ports überspringen
    // Der Port kommt aus server.address(): bei mehreren Versuchen wäre der Wert des ersten Versuchs falsch.
    server.once('listening', () => fertig({ server, basis: `http://127.0.0.1:${server.address().port}` }));
    const versuche = (port) => server.once('error', () => (port < 20979 ? versuche(port + 1) : fehler(new Error('kein freier Port')))).listen(port, '127.0.0.1');
    versuche(20500);
  });
}

export async function starteBrowser() {
  let haupt = wurzel;
  try { haupt = /^worktree (.+)$/m.exec(execFileSync('git', ['worktree', 'list', '--porcelain'], { cwd: wurzel, encoding: 'utf8' }))?.[1] || wurzel; } catch { /* ohne Git */ }
  let puppeteer;
  for (const ort of [wurzel, haupt]) {
    try { puppeteer = createRequire(join(ort, 'wp-content', 'themes', 'hubert', 'package.json'))('puppeteer-core'); break; } catch { /* nächster Ort */ }
  }
  if (!puppeteer) throw new Error('puppeteer-core fehlt: npm ci in wp-content/themes/hubert');
  if (!process.env.MAC_CHROMIUM_TMPDIR) process.env.MAC_CHROMIUM_TMPDIR = tmpdir();
  const grund = ['--hide-scrollbars', '--disable-breakpad', '--disable-background-networking'];
  for (const zusatz of [[], ['--no-sandbox', '--disable-gpu']]) {
    let kandidat = null;
    try {
      kandidat = await puppeteer.launch({ executablePath: chrome, headless: true, args: grund.concat(zusatz) });
      const probe = await kandidat.newPage();
      await Promise.race([probe.goto('about:blank'), warte(8000).then(() => Promise.reject(new Error('Chrome antwortet nicht')))]);
      await probe.close();
      return kandidat;
    } catch (fehler) {
      if (kandidat) await kandidat.close().catch(() => {});
      if (zusatz.length) throw fehler;
    }
  }
  throw new Error('Chrome ließ sich nicht starten');
}

/* c8 ignore start */
/** Fotostellen einer Seite: je Abschnitt eine, angeheftete Kapitel (höher als 1,6 Fenster) an drei Stellen. */
function stellen() {
  const hoehe = window.innerHeight;
  const ende = document.documentElement.scrollHeight - hoehe;
  const teile = Array.from(document.querySelectorAll('main > *, footer > *')).filter((el) => el.getBoundingClientRect().height > 40);
  const liste = [];
  for (const el of teile) {
    const r = el.getBoundingClientRect();
    const oben = Math.round(window.scrollY + r.top);
    const name = (el.id || el.dataset.foto || el.className.split(' ')[0] || el.tagName).toLowerCase();
    if (r.height > hoehe * 1.6) {
      for (const [anteil, zusatz] of [[0.04, 'a'], [0.36, 'b'], [0.66, 'c'], [0.94, 'd']]) liste.push({ name: `${name}-${zusatz}`, y: Math.min(ende, Math.round(oben + (r.height - hoehe) * anteil)) });
    } else liste.push({ name, y: Math.min(ende, Math.max(0, oben - 68)) });
  }
  return liste;
}
/* c8 ignore stop */

async function fotografiere(ziel, nur) {
  const { server, basis } = await starteServer();
  const browser = await starteBrowser();
  try {
    for (const [name, ordner] of SEITEN.filter(([n]) => !nur || n.includes(nur))) {
      for (const [geraet, fenster] of Object.entries(FENSTER)) {
        const tab = await browser.newPage();
        await tab.setViewport(fenster);
        await tab.goto(`${basis}/demo-scrollfilm/konzept/${ordner}/`, { waitUntil: 'networkidle2', timeout: 60000 });
        await warte(1200);
        const wohin = join(ziel, name, geraet);
        mkdirSync(wohin, { recursive: true });
        // einmal ganz durchfahren, damit nachgeladene Bilder da sind
        const gesamt = await tab.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < gesamt; y += fenster.height) { await tab.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y); await warte(70); }
        await tab.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await warte(500);
        const liste = await tab.evaluate(stellen);
        let nr = 0;
        for (const s of liste) {
          await tab.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), s.y);
          await warte(750);
          nr += 1;
          await tab.screenshot({ path: join(wohin, `${String(nr).padStart(2, '0')}-${s.name}.jpg`), type: 'jpeg', quality: 72 });
        }
        console.log(`${name} ${geraet}: ${nr} Fotos, Seitenhöhe ${(gesamt / fenster.height).toFixed(1)} Fenster`);
        await tab.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

/** Gleichmäßig verteilte Auswahl von höchstens n Einträgen. */
const auswahl = (liste, n) => (liste.length <= n ? liste : Array.from({ length: n }, (_, i) => liste[Math.round((i * (liste.length - 1)) / (n - 1))]));

async function bogen(runde1, runde2, ziel) {
  mkdirSync(ziel, { recursive: true });
  const browser = await starteBrowser();
  try {
    for (const [name] of SEITEN) {
      const reihe = (ordner, geraet, n) => {
        const o = join(ordner, name, geraet);
        if (!existsSync(o)) return '<p>keine Fotos</p>';
        return auswahl(readdirSync(o).filter((d) => d.endsWith('.jpg')).sort(), n).map((d) => `<figure><img src="data:image/jpeg;base64,${readFileSync(join(o, d)).toString('base64')}"><figcaption>${d.replace(/\.jpg$/, '')}</figcaption></figure>`).join('');
      };
      const html = `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><style>
        body { margin: 0; padding: 28px; background: #0d0e11; color: #f4f5f6; font: 16px/1.4 Arial, sans-serif; width: 2440px; }
        h1 { font-size: 40px; margin: 0 0 6px; } h2 { font-size: 24px; margin: 28px 0 10px; padding: 6px 12px; background: #dc0062; display: inline-block; }
        h2.alt { background: #50555d; }
        .reihe { display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; } .reihe.handy { grid-template-columns: repeat(12, 1fr); }
        figure { margin: 0; } img { display: block; width: 100%; } figcaption { font-size: 11px; color: #b9bec6; padding: 3px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      </style><h1>${name}: Runde 1 ↔ Runde 2</h1><p>Je Reihe gleichmäßig über die Seite verteilte Fotos, mit Bewegung. Oben der Stand von T-026, unten T-029.</p>
      <h2 class="alt">Runde 1, Rechner 1440 × 900</h2><div class="reihe">${reihe(runde1, 'rechner', 16)}</div>
      <h2>Runde 2, Rechner 1440 × 900</h2><div class="reihe">${reihe(runde2, 'rechner', 16)}</div>
      <h2 class="alt">Runde 1, Handy 390 × 844</h2><div class="reihe handy">${reihe(runde1, 'handy', 12)}</div>
      <h2>Runde 2, Handy 390 × 844</h2><div class="reihe handy">${reihe(runde2, 'handy', 12)}</div></html>`;
      const datei = join(ziel, `_bogen-${name}.html`);
      writeFileSync(datei, html);
      const tab = await browser.newPage();
      await tab.setViewport({ width: 2496, height: 1200, deviceScaleFactor: 1 });
      await tab.goto(pathToFileURL(datei).href, { waitUntil: 'load' });
      await warte(400);
      await tab.screenshot({ path: join(ziel, `vergleich-${name}.jpg`), type: 'jpeg', quality: 80, fullPage: true });
      await tab.close();
      console.log(`Bogen: ${join(ziel, `vergleich-${name}.jpg`)}`);
    }
  } finally {
    await browser.close();
  }
}

/** Alle Fotos eines Ordners (eine Seite, ein Gerät) auf einem Blatt. */
async function blatt(ordner, datei, spalten) {
  const bilder = readdirSync(ordner).filter((d) => d.endsWith('.jpg')).sort();
  const html = `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><style>body { margin: 0; padding: 16px; background: #0d0e11; color: #b9bec6; font: 12px Arial, sans-serif; } div { display: grid; grid-template-columns: repeat(${spalten}, 1fr); gap: 10px; } figure { margin: 0; } img { display: block; width: 100%; }</style><div>${bilder.map((d) => `<figure><img src="data:image/jpeg;base64,${readFileSync(join(ordner, d)).toString('base64')}"><figcaption>${d}</figcaption></figure>`).join('')}</div></html>`;
  const zwischen = `${datei}.html`;
  mkdirSync(dirname(datei), { recursive: true });
  writeFileSync(zwischen, html);
  const browser = await starteBrowser();
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width: 2000, height: 1000, deviceScaleFactor: 1 });
    await tab.goto(pathToFileURL(zwischen).href, { waitUntil: 'load' });
    await warte(300);
    await tab.screenshot({ path: datei, type: 'jpeg', quality: 78, fullPage: true });
  } finally {
    await browser.close();
  }
  console.log(`Blatt: ${datei} (${bilder.length} Fotos)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ziel = resolve(arg('--ziel') || join(wurzel, 'material', 'vorschau-T-029', 'runde2'));
  const i = process.argv.indexOf('--bogen');
  const b = process.argv.indexOf('--blatt');
  if (b > 0) await blatt(resolve(process.argv[b + 1]), resolve(process.argv[b + 2]), Number(arg('--spalten') || 8));
  else if (i > 0) await bogen(resolve(process.argv[i + 1]), resolve(process.argv[i + 2]), ziel);
  else await fotografiere(ziel, arg('--nur'));
}
