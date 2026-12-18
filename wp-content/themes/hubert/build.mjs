// Baut das Theme mit esbuild nach build/ (wird committet, node_modules nicht).
//   build/hubert.js      Einstieg, „JS sofort“ (GSAP-Kern, ScrollTrigger, Controller)
//   build/teile/*.js     gemeinsame und nachgeladene Bausteine (Scrollfilm, SplitText)
//   build/hubert.css     gesamtes CSS
//   build/unterseiten.js        Einstieg der Unterseiten (eigenes Paket, Grundlast)
//   build/unterseiten-teile/*.js nachgeladene Teile je Seitenfamilie
//   build/unterseiten-sofort.js kleines Kopf-Skript des Seitenübergangs (wird eingebettet)
//   build/unterseiten.css       CSS der Unterseiten (zusätzlich zu hubert.css)
import { build } from 'esbuild';
import { readdir, readFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const wurzel = dirname(fileURLToPath(import.meta.url));
const ziel = join(wurzel, 'build');

await rm(ziel, { recursive: true, force: true });

await build({
  absWorkingDir: wurzel,
  entryPoints: { hubert: 'src/main.js' },
  outdir: 'build',
  bundle: true,
  format: 'esm',
  splitting: true,
  chunkNames: 'teile/[name]-[hash]',
  minify: true,
  target: ['es2020'],
  legalComments: 'eof',
  logLevel: 'warning',
});

await build({
  absWorkingDir: wurzel,
  entryPoints: { hubert: 'src/css/hubert.css' },
  outdir: 'build',
  bundle: true,
  minify: true,
  // Schriften bleiben eigene Dateien unter assets/fonts (Pfad relativ zu build/).
  external: ['*.woff2'],
  target: ['chrome100', 'firefox100', 'safari15'],
  logLevel: 'warning',
});

// Unterseiten (T-010): eigener Einstieg, damit das Paket der Startseite unverändert bleibt.
// T-018: Die Bausteine jeder Familie liegen als eigener Teil unter build/unterseiten-teile/
// (teil-<familie>-….js, bei den Maschinen je Baustein) und werden erst auf Seiten dieser
// Familie nachgeladen. build/unterseiten.js ist die Grundlast aller Unterseiten.
await build({
  absWorkingDir: wurzel,
  entryPoints: { unterseiten: 'src/unterseiten/main.js' },
  outdir: 'build',
  bundle: true,
  format: 'esm',
  splitting: true,
  chunkNames: 'unterseiten-teile/[name]-[hash]',
  minify: true,
  target: ['es2020'],
  legalComments: 'eof',
  logLevel: 'warning',
});

await build({
  absWorkingDir: wurzel,
  entryPoints: { 'unterseiten-sofort': 'src/unterseiten/sofort.js' },
  outdir: 'build',
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['es2018'],
  logLevel: 'warning',
});

await build({
  absWorkingDir: wurzel,
  entryPoints: { unterseiten: 'src/css/unterseiten.css' },
  outdir: 'build',
  bundle: true,
  minify: true,
  target: ['chrome100', 'firefox100', 'safari15'],
  logLevel: 'warning',
});

async function liste(ordner, vorsatz = '') {
  const zeilen = [];
  for (const eintrag of (await readdir(ordner, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const pfad = join(ordner, eintrag.name);
    if (eintrag.isDirectory()) zeilen.push(...(await liste(pfad, `${vorsatz}${eintrag.name}/`)));
    else {
      const inhalt = await readFile(pfad);
      zeilen.push(
        `${(vorsatz + eintrag.name).padEnd(44)} ${String(inhalt.length).padStart(8)} B  gzip ${String(gzipSync(inhalt).length).padStart(7)} B`,
      );
    }
  }
  return zeilen;
}

console.log((await liste(ziel)).join('\n'));
