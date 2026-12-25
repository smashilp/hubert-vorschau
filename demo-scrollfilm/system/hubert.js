// Gemeinsames Bewegungsgerüst aller Unterseiten (Runde 3, Paket R3-F): Musterseiten unter konzept/ und
// alle Seiten unter seiten/ laden dieses Skript. Herkunft: T-026/T-029 (eigener Code, keine Bibliothek).
// Grundsatz: Ohne dieses Skript und bei „Bewegung reduzieren“ steht jede Seite vollständig
// und ruhig da. Erst die Klasse „film“ am <html> heftet Kapitel an und bindet Bewegung ans Scrollen.
// Je Bild: erst alle Maße lesen, dann schreiben. Geschrieben wird nur --p auf die wenigen
// bewegten Elemente ([data-p]) und Klassen beim Wechsel eines Schritts, nie pro Bild Text oder Layout.
const html = document.documentElement;
const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
// Sehr flache Fenster (Handy quer) bekommen den ruhigen Aufbau: eine angeheftete Bühne hätte dort keinen Platz.
const hoch = window.matchMedia('(min-height: 600px)');
// Die Klasse setzt schon ein kleines Skript im Kopf der Seite (kein Umspringen); hier dieselbe Bedingung.
// „js“: Bausteine, die ein Skript brauchen (Vorher/Nachher-Regler), wechseln von der ruhigen Grundform in die bediente.
html.classList.add('js');
// Helle und dunkle Ansicht (E32) und Cookie-Banner (E33). Ohne Einwilligung gilt die dunkle Ansicht bis zum Schließen des
// Tabs (sessionStorage), mit Einwilligung höchstens sechs Monate (localStorage). Die Entscheidung selbst steht als
// „Fassung|ja oder nein|Datum“ ohne Kennung in localStorage. Nichts wird übertragen. FRUEH im Seitenkopf setzt die Ansicht
// vor dem ersten Malen. Gedruckt wird immer hell. Ohne Speicher (gesperrt) wird nicht gefragt.
{
  const FASSUNG = '1';
  const TAGE = 182;
  const speicher = (art) => { try { const s = window[art]; s.getItem('hubert-einwilligung'); return s; } catch { return null; } };
  const dauer = speicher('localStorage');
  const sitzung = speicher('sessionStorage');
  const schreibe = (s, name, wert) => { try { if (wert === null) s?.removeItem(name); else s?.setItem(name, wert); } catch { /* voll oder gesperrt */ } };
  const lies = () => {
    const [fassung, wahl, tag] = (dauer?.getItem('hubert-einwilligung') ?? '').split('|');
    const alter = (Date.now() - Date.parse(tag)) / 864e5;
    if (fassung === FASSUNG && (wahl === 'ja' || wahl === 'nein') && alter > -2 && alter <= TAGE) return { ja: wahl === 'ja', tag };
    // abgelaufen, alte Fassung oder unlesbar: alles Dauerhafte weg, neu fragen
    schreibe(dauer, 'hubert-einwilligung', null);
    schreibe(dauer, 'hubert-thema', null);
    return null;
  };
  let stand = lies();
  const dunkel = () => html.dataset.thema === 'dunkel';
  // Einwilligung gerade abgelaufen: die gezeigte dunkle Ansicht gilt noch bis zum Schließen des Tabs
  if (!stand && dunkel()) schreibe(sitzung, 'hubert-thema', 'dunkel');
  const merke = () => {
    schreibe(sitzung, 'hubert-thema', dunkel() ? 'dunkel' : null);
    schreibe(dauer, 'hubert-thema', dunkel() && stand?.ja ? 'dunkel' : null);
  };

  const schalterThema = [...document.querySelectorAll('[data-thema-schalter]')];
  const farbe = document.querySelector('meta[name="theme-color"]');
  const zeige = (an) => {
    if (an) html.dataset.thema = 'dunkel'; else delete html.dataset.thema;
    for (const s of schalterThema) s.setAttribute('aria-pressed', String(an));
    farbe?.setAttribute('content', an ? '#0d0e11' : '#ffffff');
  };
  if (schalterThema.length) {
    zeige(dunkel());
    for (const s of schalterThema) s.addEventListener('click', () => { zeige(!dunkel()); merke(); });
    let vorDruck = false;
    addEventListener('beforeprint', () => { vorDruck = dunkel(); if (vorDruck) zeige(false); });
    addEventListener('afterprint', () => { if (vorDruck) zeige(true); });
  }

  const banner = document.querySelector('[data-einwilligung]');
  if (banner && dauer) {
    const zeile = banner.querySelector('[data-einwilligung-stand]');
    let zurueck = null;
    const oeffne = () => {
      zeile.hidden = !stand;
      if (stand) zeile.textContent = `${stand.ja ? zeile.dataset.ja : zeile.dataset.nein} ${new Date(stand.tag).toLocaleDateString(html.lang === 'en' ? 'en-GB' : 'de-DE')}`;
      banner.hidden = false;
      html.classList.add('fragt');
    };
    for (const k of banner.querySelectorAll('[data-einwilligung-wahl]')) k.addEventListener('click', () => {
      stand = { ja: k.dataset.einwilligungWahl === 'ja', tag: new Date().toISOString().slice(0, 10) };
      schreibe(dauer, 'hubert-einwilligung', `${FASSUNG}|${stand.ja ? 'ja' : 'nein'}|${stand.tag}`);
      merke();
      banner.hidden = true;
      html.classList.remove('fragt');
      zurueck?.focus();
      zurueck = null;
    });
    for (const k of document.querySelectorAll('[data-einwilligung-auf]')) k.addEventListener('click', () => { zurueck = k; oeffne(); banner.focus(); });
    if (!stand) oeffne();
  }
}
// Kontaktseite (E34): Google Maps lädt erst nach Klick auf „Karte laden“. „Karte ausblenden“ entfernt sie wieder
// (Widerruf); gemerkt wird nichts. Ein anderer Standort tauscht Anschrift und, falls geladen, die Karte.
for (const teil of document.querySelectorAll('[data-wegkarte]')) {
  const flaeche = teil.querySelector('[data-karte-flaeche]');
  const vorhang = teil.querySelector('[data-karte-vorhang]');
  const laden = teil.querySelector('[data-karte-laden]');
  const weg = teil.querySelector('[data-karte-weg]');
  const ziel = () => teil.querySelector('input[name="karte-standort"]:checked');
  let karte = null;
  const zeige = () => {
    karte?.remove();
    karte = document.createElement('iframe');
    karte.className = 'wegkarte__karte';
    karte.title = `Google Maps: ${ziel().dataset.ort}`;
    karte.referrerPolicy = 'strict-origin-when-cross-origin';
    karte.allowFullscreen = true;
    karte.src = ziel().dataset.karte;
    flaeche.prepend(karte);
  };
  laden.addEventListener('click', () => { zeige(); vorhang.hidden = true; weg.hidden = false; weg.focus({ preventScroll: true }); });
  weg.addEventListener('click', () => { karte?.remove(); karte = null; vorhang.hidden = false; weg.hidden = true; laden.focus({ preventScroll: true }); });
  for (const z of teil.querySelectorAll('input[name="karte-standort"]')) z.addEventListener('change', () => {
    const zeilen = ziel().value.split(', ');
    teil.querySelectorAll('[data-karte-adresse] span').forEach((feld, i) => { feld.textContent = zeilen[i] ?? ''; });
    if (karte) zeige();
  });
}
// Plätze ohne Material sind ausgeblendet; ?platzhalter in der Adresse zeigt sie (für die Materialplanung)
if (new URLSearchParams(location.search).has('platzhalter')) html.classList.add('mit-platzhalter');
// Prüfansicht (E20): ?pruefen zeigt die internen Notizen (<template class="pruefnotiz">) als Kasten direkt hinter ihrer Stelle.
// Ohne den Schalter und ohne Skript bleiben sie unsichtbar und gehören nicht zum Text der Seite.
if (new URLSearchParams(location.search).has('pruefen')) {
  html.classList.add('pruefen');
  for (const notiz of document.querySelectorAll('template.pruefnotiz')) {
    const kasten = document.createElement('span');
    kasten.className = 'pruefkasten';
    kasten.setAttribute('role', 'note');
    const marke = document.createElement('b');
    marke.textContent = 'Prüfnotiz: ';
    kasten.append(marke, notiz.content.textContent.trim());
    notiz.after(kasten);
  }
}
const film = !ruhig.matches && hoch.matches && 'IntersectionObserver' in window;
html.classList.toggle('film', film);
// Wie auf der Startseite: bei „Datensparen“ und sehr langsamem Netz keine Schleifen und kein Daumenkino, Standbilder bleiben.
// Punkt 36: „sehr langsam“ heißt wie auf der Startseite (sparmodusAktiv) 2g und 3g; die Schleife lädt dann erst auf
// Wunsch über den Knopf „Abspielen“.
const netz = navigator.connection;
// Wim 17.12.: Schleifen laufen immer von selbst. Nur ausdrückliches „Datensparen“ hält sie an; die Netz-Schätzung
// (effectiveType) nicht mehr, sie meldet z. B. am Handy-Hotspot „slow-2g“ und hielt dann jedes Video an.
const sparen = Boolean(netz && netz.saveData);

// ---------- Bildschärfe (Wim 25.12.2026: unscharfe Fotos am Handy) ----------
// Ein Foto, das seine Fläche füllt (object-fit: cover), ist oft viel breiter als sein Platz: Querformat im Hochformat
// wird nach der Höhe skaliert. „sizes“ im Markup kennt nur den Platz, der Browser nimmt dann eine zu kleine Stufe.
// Deshalb je Foto die wirklich gezeigte Breite messen, bevor es in die Nähe kommt, und als sizes eintragen, wenn das
// Markup zu wenig nennt. Höchstens zwei Bildpunkte je CSS-Punkt (mehr sieht man nicht, kostet am Handy nur Daten).
// Ohne Skript und bei Datensparen bleibt es beim Markup.
if (!sparen && 'IntersectionObserver' in window) {
  const dichte = window.devicePixelRatio || 1;
  const schaerfe = (img) => {
    const [b, h] = [img.offsetWidth, img.offsetHeight];
    const format = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
    if (!b || !h || !(format > 0)) return;
    const fit = getComputedStyle(img).objectFit;
    const gezeigt = fit === 'cover' ? Math.max(b, h * format) : fit === 'contain' ? Math.min(b, h * format) : b;
    const px = Math.ceil(gezeigt * Math.min(1, 2 / dichte));
    if (Number(img.dataset.px || 0) >= px) return;
    img.dataset.px = px;
    for (const q of img.parentElement.tagName === 'PICTURE' ? img.parentElement.querySelectorAll('source, img') : [img]) if (q.srcset.includes('w')) q.sizes = `${px}px`;
  };
  const fotos = [...document.querySelectorAll('main img[srcset], .weiter img[srcset]')].filter((img) => !img.closest('.zugfilm'));
  // Wächst ein Foto erst später (Rad, Bühnen, Kacheln), meldet es sich über seine Größe noch einmal
  const wuchs = 'ResizeObserver' in window ? new ResizeObserver((e) => { for (const x of e) schaerfe(x.target); }) : null;
  const nah = new IntersectionObserver((e) => { for (const x of e) if (x.isIntersecting) { nah.unobserve(x.target); schaerfe(x.target); wuchs?.observe(x.target); } }, { rootMargin: '250% 100%' });
  for (const img of fotos) nah.observe(img);
}
ruhig.addEventListener('change', () => window.location.reload());
// Punkt 35: Wird das Fenster flacher als 600 px (z. B. Zoom auf 400 %, WCAG 1.4.10), lädt die Seite nicht neu, sondern
// wechselt in den ruhigen Aufbau (Klasse „film“ weg); Lage, Fokus und Eingaben bleiben. Wird es wieder hoch genug,
// kommt die Bewegung zurück (beim ersten Mal startet sie erst dann).
hoch.addEventListener('change', () => {
  const an = !ruhig.matches && hoch.matches && 'IntersectionObserver' in window;
  html.classList.toggle('film', an);
  if (an && !filmLaeuft) {
    try {
      starteFilm();
    } catch (fehler) {
      html.classList.remove('film');
      console.error(fehler);
    }
  }
});

const alle = (wahl, von = document) => Array.from(von.querySelectorAll(wahl));
const grenze = (wert, a = 0, b = 1) => Math.min(b, Math.max(a, wert));

// ---------- Menü (Handy) ----------
const menue = document.querySelector('[data-menue]');
const schalter = document.querySelector('[data-menue-auf]');
if (menue && schalter && typeof menue.showModal === 'function') {
  // Ohne Skript führt „Menü“ als Verweis zur Fußnavigation; mit Skript öffnet der Knopf das Menü.
  schalter.setAttribute('role', 'button');
  schalter.setAttribute('aria-haspopup', 'dialog');
  schalter.addEventListener('click', (e) => { e.preventDefault(); menue.showModal(); });
  schalter.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); menue.showModal(); } });
  menue.querySelector('[data-menue-zu]')?.addEventListener('click', () => menue.close());
  menue.addEventListener('close', () => schalter.focus());
}

// ---------- Großes Menü (Rechner ab 900 px, T-033, E26) ----------
// Die Hauptpunkte sind Verweise auf ihre Hauptseite und klappen trotzdem auf. Öffnen: Zeigen mit kurzer Verzögerung
// (gegen versehentliches Öffnen beim Vorbeifahren) oder der kleine Pfeil-Knopf daneben (Klick, Enter, Leertaste, Pfeil
// nach unten; er trägt aria-expanded und aria-controls). Schließen: Escape (Fokus zurück auf den Pfeil-Knopf), Klick
// außerhalb, Fokus verlässt den Bereich, Zeiger verlässt eine nur durch Zeigen geöffnete Fläche, Fenster schmaler als
// 900 px. Die Flächen stehen im HTML; hier wird nur hidden umgeschaltet.
const kopfLeiste = document.querySelector('.kopf--mega');
if (kopfLeiste) {
  const breit = window.matchMedia('(min-width: 900px)');
  const punkte = alle('[data-mega-auf]', kopfLeiste)
    .map((knopf) => ({ knopf, flaeche: document.getElementById(knopf.dataset.megaAuf), li: knopf.closest('[data-punkt]') }))
    .filter((p) => p.flaeche && p.li);
  let offen = null; // { p, art: 'zeigen' | 'fest' }
  let uhr = 0;
  const spaeter = (tun, ms) => { clearTimeout(uhr); uhr = setTimeout(tun, ms); };

  const zu = (fokus) => {
    clearTimeout(uhr);
    if (!offen) return;
    const { p } = offen;
    offen = null;
    p.flaeche.hidden = true;
    p.knopf.setAttribute('aria-expanded', 'false');
    kopfLeiste.classList.remove('kopf--offen');
    if (fokus) p.knopf.focus();
  };
  const auf = (p, art) => {
    clearTimeout(uhr);
    if (offen?.p === p) { if (art === 'fest') offen.art = 'fest'; return; }
    zu(false);
    offen = { p, art };
    p.flaeche.hidden = false;
    p.knopf.setAttribute('aria-expanded', 'true');
    kopfLeiste.classList.add('kopf--offen');
  };
  const umschalten = (p) => {
    if (offen?.p === p && offen.art === 'fest') zu(false);
    else auf(p, 'fest');
  };
  breit.addEventListener('change', () => zu(false));

  for (const p of punkte) {
    p.knopf.addEventListener('click', (e) => {
      e.preventDefault();
      umschalten(p);
    });
    p.li.addEventListener('keydown', (e) => {
      if (!breit.matches || e.key !== 'ArrowDown') return;
      e.preventDefault();
      auf(p, 'fest');
      p.flaeche.querySelector('a')?.focus();
    });
    p.li.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !breit.matches) return;
      if (offen?.p === p) clearTimeout(uhr);
      else if (offen) auf(p, 'zeigen'); // eine Fläche ist schon offen: sofort wechseln
      else spaeter(() => auf(p, 'zeigen'), 160);
    });
    p.li.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (offen?.p === p && offen.art === 'zeigen') spaeter(() => zu(false), 280);
      else if (!offen) clearTimeout(uhr);
    });
    p.li.addEventListener('focusout', (e) => {
      if (offen?.p === p && e.relatedTarget && !p.li.contains(e.relatedTarget)) zu(false);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && offen) { e.preventDefault(); zu(true); }
  });
  document.addEventListener('pointerdown', (e) => {
    if (offen && !offen.p.li.contains(e.target)) zu(false);
  });
  // Punkt 35 (WCAG 2.4.11): Geht der Tastaturfokus woandershin (z. B. zu den Brotkrumen), schließt auch eine durch
  // Zeigen geöffnete Fläche; sonst läge sie über dem fokussierten Element
  document.addEventListener('focusin', (e) => {
    if (offen && !offen.p.li.contains(e.target)) zu(false);
  });
}

// ---------- Handy-Menü: Name öffnet die Seite, der Pfeil daneben klappt die Unterseiten auf ----------
for (const gruppe of alle('[data-gruppe]')) {
  const pfeil = gruppe.querySelector('.menue__pfeil');
  const liste = pfeil && document.getElementById(pfeil.getAttribute('aria-controls'));
  if (!pfeil || !liste) continue;
  pfeil.addEventListener('click', () => {
    const auf = liste.hidden;
    for (const andere of alle('[data-gruppe]')) {
      const q = andere.querySelector('.menue__pfeil');
      const l = q && document.getElementById(q.getAttribute('aria-controls'));
      if (l && andere !== gruppe) { l.hidden = true; q.setAttribute('aria-expanded', 'false'); }
    }
    liste.hidden = !auf;
    pfeil.setAttribute('aria-expanded', String(auf));
  });
}

// ---------- Kopfleiste: fließend schmaler und Milchglas beim Scrollen (Runde 7, Wim 16.12., Punkt 1) ----------
// --kopf-t läuft an die Scroll-Lage gekoppelt von 0 (oben) bis 1 (nach KOPF_WEG Pixeln); CSS leitet daraus Höhe, Logo,
// Deckkraft und Unschärfe ab. Geschrieben wird nur, wenn sich der Wert ändert, höchstens einmal je Bild.
const kopfRahmen = document.querySelector('.kopf');
if (kopfRahmen) {
  const KOPF_WEG = 160;
  let kopfGeplant = false;
  let kopfStand = -1;
  const kopfMalen = () => {
    kopfGeplant = false;
    const t = Math.round(grenze(window.scrollY / KOPF_WEG) * 100) / 100;
    if (t === kopfStand) return;
    kopfStand = t;
    kopfRahmen.style.setProperty('--kopf-t', String(t));
  };
  window.addEventListener('scroll', () => { if (!kopfGeplant) { kopfGeplant = true; requestAnimationFrame(kopfMalen); } }, { passive: true });
  kopfMalen();
}

// ---------- Kapitelleiste für lange Texte (Runde 7, Punkt 8): aktuelles Kapitel markieren, am Handy aufklappen ----------
// Markiert ist das letzte Kapitel, dessen Überschrift das obere Drittel des Fensters erreicht hat (nur Lesen der Lage,
// höchstens einmal je Bild). Am Handy (unter 1000 px) ist die Leiste anfangs zu und schließt nach einem Sprung; die
// Zeile zeigt das aktuelle Kapitel. Am Rechner bleibt sie offen, die Zeile „Inhalt“ klappt dort nichts zu.
const leisteBreit = window.matchMedia('(min-width: 1000px)');
for (const nav of alle('[data-spy]')) {
  const klapp = nav.querySelector('[data-seitenleiste]');
  const jetzt = nav.querySelector('[data-spy-jetzt]');
  const eintraege = alle('a[href^="#"]', nav)
    .map((a) => ({ a, ziel: document.getElementById(decodeURIComponent(a.hash.slice(1))) }))
    .filter((e) => e.ziel);
  if (!eintraege.length) continue;
  // Am Rechner ist die Zeile „Inhalt“ nur Überschrift: offen, nicht zuklappbar und nicht in der Tab-Folge
  const zeile = klapp?.querySelector('summary');
  const passe = () => {
    if (!klapp) return;
    klapp.open = leisteBreit.matches;
    if (zeile) zeile.tabIndex = leisteBreit.matches ? -1 : 0;
  };
  passe();
  leisteBreit.addEventListener('change', passe);
  zeile?.addEventListener('click', (e) => { if (leisteBreit.matches) e.preventDefault(); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a') && klapp && !leisteBreit.matches) klapp.open = false; });
  let aktiv = null;
  let geplantSpy = false;
  const markiere = () => {
    geplantSpy = false;
    const linie = window.innerHeight * 0.33;
    let neu = eintraege[0];
    for (const e of eintraege) if (e.ziel.getBoundingClientRect().top <= linie) neu = e;
    if (neu === aktiv) return;
    aktiv?.a.removeAttribute('aria-current');
    neu.a.setAttribute('aria-current', 'true');
    aktiv = neu;
    if (jetzt) jetzt.textContent = neu.a.textContent;
    // Am Rechner das markierte Kapitel in der (eigenen, scrollbaren) Liste sichtbar halten, ohne die Seite zu bewegen
    const liste = neu.a.closest('ol');
    if (liste && leisteBreit.matches && liste.scrollHeight > liste.clientHeight) {
      const oben = neu.a.offsetTop - liste.offsetTop;
      if (oben < liste.scrollTop || oben > liste.scrollTop + liste.clientHeight - neu.a.offsetHeight) liste.scrollTop = Math.max(0, oben - liste.clientHeight / 3);
    }
  };
  window.addEventListener('scroll', () => { if (!geplantSpy) { geplantSpy = true; requestAnimationFrame(markiere); } }, { passive: true });
  window.addEventListener('resize', markiere);
  markiere();
}

// ---------- Vorher/Nachher: der Regler setzt die Trennlinie (ein Wert je Eingabe, kein Layout) ----------
for (const vn of alle('[data-vn]')) {
  const regler = vn.querySelector('[data-vn-regler]');
  const stelle = () => {
    vn.style.setProperty('--s', (Number(regler.value) / 100).toFixed(2));
    regler.setAttribute('aria-valuetext', `${regler.value} %`);
  };
  regler.addEventListener('input', stelle);
  stelle();
}

// ---------- Videobühnen: Pause-Knopf; echte Videos laden erst im Bild und laufen nur dort ----------
function pausiere(platz, pause) {
  const knopf = platz.querySelector('[data-pause]');
  platz.classList.toggle('ist-pause', pause);
  if (knopf) {
    knopf.querySelector('[data-pause-text]').textContent = pause ? 'Abspielen' : 'Pause';
  }
  const video = platz.querySelector('video');
  if (!video) return;
  if (pause) video.pause();
  else if (!video.src && video.dataset.src && ladeSchleife) ladeSchleife(video);
  else if (platz.dataset.imBild === '1') video.play().catch(() => {});
}
// Lädt eine gesparte Schleife auf Wunsch; gesetzt unten, wo die Fassung gewählt wird
let ladeSchleife = null;
for (const knopf of alle('[data-pause]')) {
  const platz = knopf.closest('.medium');
  knopf.addEventListener('click', () => pausiere(platz, !platz.classList.contains('ist-pause')));
  // „Bewegung reduzieren“: nichts läuft von selbst, der Knopf startet
  if (ruhig.matches) pausiere(platz, true);
  // Sparen (Punkt 36): die Schleife lädt nicht von selbst; „Abspielen“ lädt sie
  else if (sparen && platz.querySelector('video[data-src]')) pausiere(platz, true);
}
// Fassung der Videoschleife nach Fenster, gezeigter Fläche und Format (Paket C, 11.12.2026):
//   Handy (Fenster unter 900 px): die kleine Fassung (data-src-mobil, 960 × 540). Füllt das Video dort eine hohe
//   Fläche (Auftakt, Bühne), die hochkant beschnittene (data-src-hoch, 810 × 1080): derselbe Ausschnitt, den
//   object-fit: cover aus dem Querformat zeigt, nur ohne die unsichtbaren Ränder und deshalb schärfer.
//   Sonst nach gezeigten Bildpunkten (Pixelverhältnis höchstens 2): 1280, 1920 oder 2560 breit.
//   Je Fassung zuerst WebM (AV1, data-webm…), wenn der Browser es abspielt, sonst MP4 (H.264, data-src…).
const schmal = window.matchMedia('(max-width: 899px)');
const AV1 = 'video/webm; codecs="av01.0.05M.08"';
const kannAv1 = (() => {
  try {
    return document.createElement('video').canPlayType(AV1) !== '';
  } catch {
    return false;
  }
})();
function fassung(video) {
  const d = video.dataset;
  const breite = video.clientWidth;
  const hoehe = video.clientHeight;
  // Handy quer und iPad hochkant (Platz ab 600 px breit) ist die 960er Fassung zu klein: dort gilt die Auswahl nach Punkten unten
  if (schmal.matches && breite < 600) {
    if (d.srcHoch && hoehe > 0 && breite / hoehe <= 0.95) return { mp4: d.srcHoch, webm: d.webmHoch };
    if (d.srcMobil) return { mp4: d.srcMobil, webm: d.webmMobil };
  }
  // Handy quer: die 1280er reicht, die 1920er wäre für unterwegs zu schwer
  if (schmal.matches && breite >= 600 && hoehe < 600) return { mp4: d.src, webm: d.webm };
  // Schmale, hohe Kachel (iPad, Rechner): die Hochfassung (1080 hoch) ist dort schärfer als die beschnittene 1280er
  if (d.srcHoch && breite < 600 && hoehe > 500 && breite / hoehe <= 0.75) return { mp4: d.srcHoch, webm: d.webmHoch };
  const punkte = breite * Math.min(2, window.devicePixelRatio || 1);
  // data-src-2560 heißt im dataset „src-2560“ (nach einem Bindestrich folgt eine Ziffer, kein Buchstabe)
  if (punkte > 2000 && d['src-2560']) return { mp4: d['src-2560'], webm: d['webm-2560'], gross: [2560, 1440, 3200000] };
  if (punkte > 1300 && d['src-1920']) return { mp4: d['src-1920'], webm: d['webm-1920'], gross: [1920, 1080, 2000000] };
  return { mp4: d.src, webm: d.webm };
}
// Große AV1-Fassungen nur, wenn das Gerät sie flüssig entschlüsselt (sonst ruckelt ein älterer Rechner): Auskunft des Browsers
const fluessig = new Map();
function av1Fluessig([breite, hoehe, bitrate]) {
  const auskunft = navigator.mediaCapabilities;
  if (!auskunft || typeof auskunft.decodingInfo !== 'function') return Promise.resolve(false);
  if (!fluessig.has(breite)) {
    fluessig.set(breite, auskunft.decodingInfo({ type: 'file', video: { contentType: 'video/webm; codecs="av01.0.12M.08"', width: breite, height: hoehe, bitrate, framerate: 25 } })
      .then((antwort) => Boolean(antwort.supported && antwort.smooth), () => false));
  }
  return fluessig.get(breite);
}
async function quelle(video) {
  const f = fassung(video);
  if (!f.webm || !kannAv1) return { adresse: f.mp4 };
  if (f.gross && !(await av1Fluessig(f.gross))) return { adresse: f.mp4 };
  return { adresse: f.webm, ersatz: f.mp4 };
}
if ('IntersectionObserver' in window) {
  const gewaehlt = new WeakSet();
  const spiele = (video) => {
    const platz = video.closest('.medium');
    if (platz.dataset.imBild === '1' && !platz.classList.contains('ist-pause') && !ruhig.matches) video.play().catch(() => {});
    else video.pause();
  };
  const sicht = new IntersectionObserver((treffer) => {
    for (const t of treffer) {
      const video = t.target;
      video.closest('.medium').dataset.imBild = t.isIntersecting ? '1' : '0';
      if (t.isIntersecting && !gewaehlt.has(video)) {
        gewaehlt.add(video);
        quelle(video).then(({ adresse, ersatz }) => {
          // Lässt sich die WebM-Fassung doch nicht abspielen, übernimmt einmal die MP4-Fassung
          if (ersatz) video.addEventListener('error', () => { video.src = ersatz; spiele(video); }, { once: true });
          video.src = adresse;
          spiele(video);
        });
      } else if (video.src) spiele(video);
    }
  }, { rootMargin: '10% 0px 10% 0px' });
  // Gesparte Schleife (Punkt 36): „Abspielen“ meldet sie beim Beobachter an, der sie im Bild lädt und startet; danach
  // hält sie wie jede andere an, wenn sie das Bild verlässt. Per Knopf gestartet läuft sie auch bei „Bewegung reduzieren“.
  ladeSchleife = (video) => {
    if (ruhig.matches) video.addEventListener('loadeddata', () => video.play().catch(() => {}), { once: true });
    sicht.observe(video);
  };
  // Erst wenn die Seite fertig geladen ist: Das Video nimmt dem Kopfbild und den Schriften keine Leitung weg
  const beobachte = () => { for (const video of alle('video[data-src]')) sicht.observe(video); };
  if (!sparen) {
    if (document.readyState === 'complete') beobachte();
    else window.addEventListener('load', beobachte, { once: true });
  }
  // Video mit Ton: startet nur per Klick; verlässt es das Bild, hält es an
  const tonSicht = new IntersectionObserver((treffer) => {
    for (const t of treffer) if (!t.isIntersecting) t.target.pause();
  });
  for (const video of alle('video[data-ton]')) tonSicht.observe(video);
}

// ---------- Klick-Filme: großer Abspielknopf auf dem Standbild (T-038) ----------
// Der Knopf (data-filmstart, im Markup hidden) liegt über dem ganzen Standbild: Klick darauf oder irgendwo aufs Bild
// startet den Film mit Ton. Sobald der Film läuft (auch über die Bedienleiste gestartet), ist der Knopf weg; Pause
// und Ende regelt danach die Bedienleiste des Browsers. Wer per Tastatur gestartet hat, landet mit dem Fokus auf
// dem Film (Leertaste hält an). Solange der Knopf steht, ist die Bedienleiste aus (sonst lägen beide übereinander);
// ohne Skript bleibt sie, wie im Markup (controls). Lehnt der Browser das Abspielen ab, steht der Knopf wieder da.
// E24: kein „Video speichern unter“ über das Kontextmenü (die Bedienleiste hat controlslist="nodownload").
for (const video of alle('video[data-ton]')) video.addEventListener('contextmenu', (e) => e.preventDefault());
for (const knopf of alle('[data-filmstart]')) {
  const video = knopf.parentElement.querySelector('video[data-ton]');
  if (!video) continue;
  const knopfZeigen = (an) => { knopf.hidden = !an; video.controls = !an; };
  knopf.addEventListener('click', () => {
    video.muted = false;
    video.play()?.catch(() => { if (video.paused) knopfZeigen(true); });
  });
  video.addEventListener('play', () => {
    const hatteFokus = document.activeElement === knopf;
    knopfZeigen(false);
    if (hatteFokus) video.focus({ preventScroll: true });
  });
  knopfZeigen(video.paused);
}

// ---------- Daumenkino: Serienaufnahme läuft beim Scrollen ab (Runde 3) ----------
// Erst in der Nähe laden; gemalt wird nur, wenn sich der Stand ändert. Zwischen zwei Aufnahmen wird überblendet,
// damit 8 bis 12 Fotos weich wirken. Ohne Bewegung, beim Datensparen oder bei einem Ladefehler bleibt das Standbild.
const folgen = alle('[data-folge]');
if (film && !sparen && folgen.length) {
  const laufend = new Set();
  let geplantFolge = false;
  const anfrage = () => { if (!geplantFolge) { geplantFolge = true; requestAnimationFrame(() => { geplantFolge = false; for (const m of laufend) m(); }); } };
  const starte = (platz) => {
    const n = Number(platz.dataset.anzahl);
    const [gross, klein] = platz.dataset.breiten.split(',').map(Number);
    const breite = platz.clientWidth * Math.min(2, window.devicePixelRatio || 1) > klein * 1.15 ? gross : klein;
    const bilder = Array.from({ length: n }, (_, i) => {
      const bild = new Image();
      bild.src = platz.dataset.folge + platz.dataset.muster.replace('<breite>', breite).replace('%02d', String(i + 1).padStart(2, '0'));
      return bild;
    });
    const flaeche = document.createElement('canvas');
    flaeche.setAttribute('aria-hidden', 'true');
    const stift = flaeche.getContext('2d');
    let stand = -1;
    // Fortschritt = Scrollweg, seit die Folge sichtbar ist (eine Fensterhöhe lang). So läuft sie auch in Bühnen,
    // die haften oder seitlich ziehen; beim Zurückscrollen läuft sie rückwärts.
    let anker = null;
    const decke = (bild) => {
      const s = Math.max(flaeche.width / bild.naturalWidth, flaeche.height / bild.naturalHeight);
      const b = bild.naturalWidth * s;
      const h = bild.naturalHeight * s;
      stift.drawImage(bild, (flaeche.width - b) / 2, (flaeche.height - h) / 2, b, h);
    };
    const male = () => {
      const r = platz.getBoundingClientRect();
      const fenster = window.innerHeight;
      const spanne = fenster * 0.9;
      const sichtbar = r.bottom > 0 && r.top < fenster && r.right > 0 && r.left < window.innerWidth;
      let p;
      if (!sichtbar) {
        anker = null;
        p = r.bottom <= 0 || r.right <= 0 ? 1 : 0;
      } else {
        if (anker === null) anker = window.scrollY - grenze((fenster - r.top) / (fenster + r.height)) * spanne;
        p = grenze((window.scrollY - anker) / spanne);
      }
      const f = p * (n - 1);
      if (Math.abs(f - stand) < 0.01) return;
      stand = f;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const b = Math.round(r.width * dpr);
      const h = Math.round(r.height * dpr);
      if (flaeche.width !== b || flaeche.height !== h) { flaeche.width = b; flaeche.height = h; }
      const a = Math.floor(f);
      stift.globalAlpha = 1;
      decke(bilder[a]);
      if (a < n - 1 && f - a > 0.01) { stift.globalAlpha = f - a; decke(bilder[a + 1]); }
    };
    Promise.all(bilder.map((b) => b.decode())).then(() => {
      platz.append(flaeche);
      laufend.add(male);
      male();
    }).catch(() => {});
  };
  const nahe = new IntersectionObserver((treffer) => {
    for (const t of treffer) if (t.isIntersecting) { nahe.unobserve(t.target); starte(t.target); }
  }, { rootMargin: '60% 0px 60% 0px' });
  for (const platz of folgen) nahe.observe(platz);
  window.addEventListener('scroll', anfrage, { passive: true });
  window.addEventListener('resize', () => { for (const m of laufend) m(); });
}

// ---------- Kapitelleiste: Escape blendet die Beschriftung aus (WCAG 1.4.13) ----------
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') html.classList.add('leiste-still'); });
// Punkt 35 (WCAG 1.4.13): Escape blendet auch den „Bewerben“-Knopf aus, der beim Zeigen auf einer Stellenkachel erscheint;
// er kommt wieder, sobald Zeiger oder Fokus woandershin gehen
let stillKachel = null;
const kachelWieder = () => { stillKachel = null; html.classList.remove('kachel-still'); };
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  stillKachel = document.querySelector('.jobkachel:hover');
  if (stillKachel) html.classList.add('kachel-still');
});
document.addEventListener('pointerover', (e) => { if (stillKachel && e.target.closest?.('.jobkachel') !== stillKachel) kachelWieder(); });
document.addEventListener('focusin', () => { if (stillKachel) kachelWieder(); });
for (const art of ['pointerover', 'focusin']) document.addEventListener(art, (e) => { if (e.target.closest?.('.leiste a')) html.classList.remove('leiste-still'); });

// ---------- Kapitelleiste: aktuelles Kapitel markieren ----------
const marken = new Map(alle('.leiste a').map((a) => [a.getAttribute('href').slice(1), a]));
if (marken.size && 'IntersectionObserver' in window) {
  const blick = new IntersectionObserver((treffer) => {
    for (const t of treffer) {
      if (!t.isIntersecting) continue;
      for (const a of marken.values()) a.removeAttribute('aria-current');
      marken.get(t.target.id)?.setAttribute('aria-current', 'true');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const id of marken.keys()) { const ziel = document.getElementById(id); if (ziel) blick.observe(ziel); }
}

let filmLaeuft = false;
if (film) {
  try {
    starteFilm();
  } catch (fehler) {
    // Lieber ruhig und vollständig als halb bewegt und verdeckt.
    html.classList.remove('film');
    console.error(fehler);
  }
}

function starteFilm() {
  filmLaeuft = true;
  // ---------- einmaliges Auftauchen und Zählen ----------
  const einmal = new IntersectionObserver((treffer) => {
    for (const t of treffer) {
      if (!t.isIntersecting) continue;
      t.target.classList.add('ist-da');
      for (const z of alle('[data-zaehl]', t.target)) zaehle(z);
      einmal.unobserve(t.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  for (const el of alle('[data-zeig], [data-einmal]')) einmal.observe(el);
  // Wer per Tastatur in einen noch verdeckten Block kommt, sieht ihn sofort.
  document.addEventListener('focusin', (e) => e.target.closest?.('[data-zeig]')?.classList.add('ist-da'));

  // ---------- Angeheftete Bildstrecke: die Gruppe in der Bildmitte bestimmt das Bild ----------
  for (const strecke of alle('[data-strecke]')) {
    const bilder = alle('[data-strecke-bild]', strecke);
    const punkte = alle('[data-strecke-punkt]', strecke);
    const mitte = new IntersectionObserver((treffer) => {
      const da = treffer.filter((t) => t.isIntersecting).pop();
      if (!da) return;
      const gruppe = Number(da.target.dataset.streckePunkt);
      for (const b of bilder) b.classList.toggle('ist-auf', Number(b.dataset.streckeBild) <= gruppe);
      for (const q of punkte) q.classList.toggle('ist-aktiv', Number(q.dataset.streckePunkt) === gruppe);
    }, { rootMargin: '-42% 0px -42% 0px' });
    for (const q of punkte) mitte.observe(q);
  }

  // ---------- Szenen ----------
  const szenen = alle('[data-szene]').map((el) => ({
    el,
    art: el.dataset.szene,
    ziele: alle('[data-p]', el),
    schritte: alle('[data-schritt]', el),
    stand: el.querySelector('[data-stand]'),
    buehne: el.querySelector('.szene__buehne'),
    haftet: true,
    p: -1,
    soll: 0,
    nah: false,
    aktiv: -1,
  }));
  const auftakt = document.querySelector('.auftakt');
  // Runde 3: Fokus im haftenden Auftakt (Brotkrumen, Knöpfe, Pause) beim Zurückspringen per Tab: Seite an den Anfang,
  // sonst liegt er verdeckt unter dem Inhalt (WCAG 2.4.11)
  // Punkt 35: und ohne Nachlaufen, sonst stünden Brotkrumen und Knöpfe noch einige Bilder lang hochgeschoben unter der Kopfleiste
  if (auftakt) {
    auftakt.addEventListener('focusin', () => {
      // auch ganz oben: dort kann der Auftakt vom Zurückscrollen noch nachlaufen (halb ausgeblendet, hochgeschoben)
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' });
      for (const s of szenen) if (s.el === auftakt) s.nah = true;
      sofort = true;
      bild(performance.now());
    });
  }
  let ueberhang = 0;
  // Nach jeder Größenänderung: Welche Bühnen haften wirklich, und ragt der Auftakt über das Fenster hinaus?
  function vermiss() {
    for (const s of szenen) s.haftet = !s.buehne || getComputedStyle(s.buehne).position === 'sticky';
    if (auftakt) {
      ueberhang = Math.max(0, auftakt.offsetHeight - window.innerHeight);
      auftakt.style.setProperty('--oben', `${-ueberhang}px`);
    }
    plane();
  }
  const zuSzene = new Map(szenen.map((s) => [s.el, s]));
  const naehe = new IntersectionObserver((treffer) => {
    for (const t of treffer) zuSzene.get(t.target).nah = t.isIntersecting;
    plane();
  }, { rootMargin: '25% 0px 25% 0px' });
  for (const s of szenen) naehe.observe(s.el);
  // E26: Bilder in Bühnen nicht erst beim Aktivwerden laden, sondern sobald die Bühne nah ist (anderthalb Bildschirme
  // Vorlauf); sonst blitzt beim schnellen Einblenden eine leere Fläche auf.
  const vorlade = new IntersectionObserver((treffer) => {
    for (const t of treffer) {
      if (!t.isIntersecting) continue;
      vorlade.unobserve(t.target);
      for (const bild of t.target.matches('img') ? [t.target] : alle('img[loading="lazy"]', t.target)) bild.loading = 'eager';
    }
  }, { rootMargin: '150% 0px 150% 0px' });
  for (const s of szenen) vorlade.observe(s.el);
  for (const el of alle('.einfahrt, [data-zeig], .stufen--bild, .strecke, .km')) vorlade.observe(el);

  const fortschritt = document.querySelector('.fortschritt');
  const kopf = document.querySelector('.kopf');
  const leiste = document.querySelector('.bewerbeleiste:not(.alt-rumpf *)');
  let geplant = false;
  let kopfTief = null;
  let zuletzt = 0;
  let sofort = false;

  function plane() {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(bild);
  }

  function bild(jetzt) {
    geplant = false;
    // Nachlaufen unabhängig von der Bildrate: 16 % der Reststrecke je 1/60 s; nach einem Fokussprung ohne Nachlaufen
    const zug = sofort ? 1 : 1 - 0.84 ** (Math.min(64, zuletzt ? jetzt - zuletzt : 16.7) / 16.7);
    sofort = false;
    zuletzt = jetzt;
    const hoehe = window.innerHeight;
    const lage = window.scrollY;
    const gesamt = html.scrollHeight - hoehe;
    // 1) lesen
    for (const s of szenen) {
      if (!s.nah) continue;
      const r = s.el.getBoundingClientRect();
      // „durch“: vom Eintritt unten bis zum Austritt oben; sonst: Strecke, auf der die Bühne haftet
      if (s.art === 'auftakt') s.soll = grenze((lage - ueberhang) / hoehe); // haftet selbst, deshalb über den Scrollstand
      else if (!s.haftet) s.soll = grenze((hoehe * 0.8 - r.top) / (r.height * 0.7)); // steht im Fluss: wächst beim Hereinscrollen
      else if (s.art === 'durch') s.soll = grenze((hoehe - r.top) / (hoehe + r.height));
      // Runde 9 (Helfer F): Hineinscrollen öffnet sich schon beim Eintritt unten und endet, wenn die Bühne oben ausläuft
      else if (s.art === 'einfahrt') s.soll = grenze((hoehe - r.top) / Math.max(1, r.height));
      else s.soll = grenze(-r.top / Math.max(1, r.height - hoehe));
    }
    // 2) schreiben
    let unruhig = false;
    for (const s of szenen) {
      if (!s.nah) continue;
      const neu = s.p < 0 ? s.soll : s.p + (s.soll - s.p) * zug; // weiches Nachlaufen
      const fertig = Math.abs(s.soll - neu) < 0.0004;
      const wert = fertig ? s.soll : neu;
      if (!fertig) unruhig = true;
      if (wert === s.p) continue;
      s.p = wert;
      setze(s);
    }
    if (fortschritt) fortschritt.style.setProperty('--p', gesamt > 0 ? grenze(lage / gesamt).toFixed(4) : '0');
    const tief = lage > hoehe * 0.7;
    if (tief !== kopfTief) {
      kopfTief = tief;
      kopf?.classList.toggle('kopf--tief', tief);
      leiste?.classList.toggle('ist-da', tief);
    }
    if (unruhig) plane();
    else zuletzt = 0;
  }

  function setze(s) {
    const p = s.p;
    if (s.art === 'plaetze') {
      // Jeder weitere Platz bekommt sein eigenes Stück der Strecke.
      const teile = s.ziele.length / 2; // je Platz: Tor und Bild
      const stueck = 0.8 / Math.max(1, teile - 1);
      s.ziele.forEach((ziel, i) => {
        const nr = Math.floor(i / 2);
        ziel.style.setProperty('--p', (nr === 0 ? 1 : grenze((p - 0.1 - (nr - 1) * stueck) / (stueck * 0.8))).toFixed(4));
      });
    } else if (s.art === 'mass') {
      // erste Hälfte: Werte nacheinander, zweite Hälfte: Balken wachsen
      for (const ziel of s.ziele) ziel.style.setProperty('--p', grenze((p - 0.45) / 0.45).toFixed(4));
    } else {
      for (const ziel of s.ziele) ziel.style.setProperty('--p', p.toFixed(4));
    }
    if (s.art === 'auftakt') {
      s.el.classList.toggle('ist-weg', p >= 1);
      s.el.classList.toggle('knopf-weg', p > 0.12); // Runde 9 F: Pause-Knopf nicht halb unter der Kopfleiste
    }
    if (s.art === 'km') kilometer(s, p);
    const n = s.schritte.length;
    if (!n) return;
    const anteil = s.art === 'mass' ? grenze(p / 0.45) : p;
    // Arbeitszug: der Schritt an der Arbeitsstelle (links); sonst gleich lange Stücke der Strecke
    const nr = s.art === 'zug' ? Math.round(anteil * (n - 1)) : Math.min(n - 1, Math.floor(anteil * n * 0.9999));
    if (nr === s.aktiv) return;
    s.aktiv = nr;
    s.schritte.forEach((el, i) => {
      el.classList.toggle('ist-aktiv', i === nr);
      el.classList.toggle('war', i < nr);
    });
    if (s.stand) s.stand.textContent = String(nr + 1).padStart(2, '0');
    // Wagenkette: das Bauteil des Schritts leuchtet; ohne Angabe die ganze Maschine
    const wagen = alle('[data-wagen]', s.el);
    if (wagen.length) {
      const dran = (s.schritte[nr].dataset.teil || '').split(' ').filter(Boolean);
      for (const w of wagen) {
        w.classList.toggle('ist-dran', dran.includes(w.dataset.wagen));
        w.classList.toggle('ist-ganz', dran.includes('alle'));
      }
    }
  }

  // Kilometerstand und Betriebsstelle der Kilometerfahrt
  function kilometer(s, p) {
    s.km ??= {
      zahl: s.el.querySelector('[data-km]'),
      ort: s.el.querySelector('[data-km-ort]'),
      halte: alle('[data-km-halt]', s.el).map((el) => ({ lage: Number(el.dataset.kmHalt), name: el.dataset.name })),
      von: Number(s.el.dataset.von),
      bis: Number(s.el.dataset.bis),
      text: '',
      name: null,
    };
    const k = s.km;
    const text = (k.von + (k.bis - k.von) * p).toFixed(1).replace('.', ',');
    if (text !== k.text) { k.text = text; k.zahl.textContent = text; }
    const nah = k.halte.find((h) => Math.abs(h.lage - p) < 0.035);
    const name = nah ? nah.name : '';
    if (name !== k.name) { k.name = name; k.ort.textContent = name; k.ort.style.opacity = name ? '1' : '0'; }
  }

  // Zahl einmal hochzählen (Mengen). Endstand ist der Text aus dem HTML, wörtlich.
  function zaehle(el) {
    const ende = el.textContent;
    const ziel = Number(el.dataset.zaehl);
    const stellen = Number(el.dataset.stellen || 0);
    const beginn = performance.now();
    const dauer = 1100;
    const schritt = (jetzt) => {
      const t = grenze((jetzt - beginn) / dauer);
      if (t >= 1) { el.textContent = ende; return; }
      el.textContent = (ziel * (1 - (1 - t) ** 3)).toFixed(stellen).replace('.', ',');
      requestAnimationFrame(schritt);
    };
    requestAnimationFrame(schritt);
  }

  // Tastatur: Liegt der Fokus in einem Schritt, der gerade nicht im Bild ist, fährt die Seite dorthin.
  function zeigeSchritt(ziel) {
    // Punkt 35: auch Verweise im Text einer Einfahrt (der Text öffnet sich erst am Ende der Strecke)
    const schritt = ziel.closest?.('[data-schritt], .platz, .einfahrt__inhalt');
    const s = schritt && szenen.find((x) => x.el.contains(schritt));
    // Steht die Bühne im Fluss (Handy: Bildzug zum Schieben), holt der Browser den Schritt selbst ins Bild.
    if (!s || !s.haftet) return;
    const buehne = s.el.querySelector('.szene__buehne');
    if (buehne) { buehne.scrollLeft = 0; buehne.scrollTop = 0; }
    let p;
    if (s.art === 'einfahrt') {
      if (s.p >= 0.99) return;
      p = 1;
    } else if (s.art === 'plaetze') {
      const plaetze = alle('.platz', s.el);
      const nr = plaetze.indexOf(schritt);
      p = nr <= 0 ? 0 : 0.1 + nr * (0.8 / Math.max(1, plaetze.length - 1));
    } else {
      const nr = s.schritte.indexOf(schritt);
      const n = s.schritte.length;
      if (nr < 0 || nr === s.aktiv) return;
      p = s.art === 'zug' ? nr / Math.max(1, n - 1) : ((nr + 0.5) / n) * (s.art === 'mass' ? 0.45 : 1);
    }
    const r = s.el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + grenze(p) * Math.max(0, r.height - window.innerHeight), behavior: 'instant' });
    // Punkt 35 (WCAG 2.4.11): Bühne sofort auf den neuen Stand setzen, ohne Nachlaufen und ohne Überblendung; sonst läge
    // das fokussierte Element einige Bilder lang außerhalb der Bühne oder hinter der Maske.
    html.classList.add('fokus-sofort');
    s.nah = true;
    sofort = true;
    bild(performance.now());
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('fokus-sofort')));
  }
  document.addEventListener('focusin', (e) => zeigeSchritt(e.target));

  window.addEventListener('scroll', plane, { passive: true });
  window.addEventListener('resize', vermiss);
  vermiss();
}
