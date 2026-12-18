// Familie Karriere (Runde 7, Punkt 31; Runde 9, Punkte 13 und 15): Stellen-Schnellcheck „Welche Stelle passt zu mir?“
// auf /karriere/. Geladen nach hubert.js als Modul (scripts/seiten/familien/karriere.mjs). Ohne dieses Skript bleibt der
// Schnellcheck verborgen und die Kacheln zeigen alle Stellen.
//
// Der Schnellcheck steht in einem eigenen Abschnitt nach „Welcher Platz passt zu mir?“, unter den Stellenkacheln. Eine Frage nach der anderen; ein Klick auf eine Antwort führt zur
// nächsten Frage (Fokus auf deren erste bzw. gewählte Antwort), „Zurück“ geht eine Frage zurück. Nach der letzten Frage
// springt die Seite hoch zu den Kacheln (weich, bei „Bewegung reduzieren“ sofort): Die passenden stehen vorn, mit pinkem
// Rahmen und der Marke „Passt zu dir“, die übrigen bleiben gedimmt sichtbar. Der Fokus geht auf die erste passende
// Kachel, die Live-Region in der Leiste über den Kacheln meldet die Zahl. Die Leiste hat Knöpfe zum Ändern der Antworten
// und zum Zurücksetzen.
// Wertung (Regeln aus content/seiten/karriere/schnellcheck.json, als data-Merkmale an den Kacheln): Erfahrung 2 Punkte,
// Arbeitsplatz 1 Punkt; Führerschein und Standort filtern. Trifft keine Stelle, gelten alle Stellen als passend, die zu
// Führerschein und Standort passen.
// Datenschutz: Die Antworten bleiben im Speicher dieser Seite. Nichts wird gespeichert (kein Cookie, kein localStorage)
// und nichts übertragen.

const STUFE = { keiner: 0, b: 1, c: 2, ce: 3 };
const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');

function schnellcheck(box) {
  // Runde 9 (Punkt 13): der Schnellcheck steht in einem eigenen Abschnitt nach „Welcher Platz passt zu mir?“, Kacheln und
  // Ergebnis-Leiste im Abschnitt „Offene Stellen“ weiter oben
  const liste = document.querySelector('#offene-stellen .jobkacheln');
  const leiste = document.querySelector('#offene-stellen [data-treffer]');
  if (!liste || !leiste) return;
  const kacheln = Array.from(liste.querySelectorAll('.jobkachel')).filter((k) => k.querySelector('.jobkachel__text[data-platz]'));
  if (!kacheln.length) return;
  const fragen = Array.from(box.querySelectorAll('[data-frage]'));
  const ergebnis = box.querySelector('[data-ergebnis]');
  const status = leiste.querySelector('[data-status]');
  const leistenKnoepfe = leiste.querySelector('[data-trefferknoepfe]');
  const stand = Array.from(box.querySelectorAll('.kcheck__stand li'));
  const texte = leiste.dataset;
  const antworten = {};
  let schritt = 0;

  const weich = () => (ruhig.matches ? 'auto' : 'smooth');

  const zeige = (i, { fokus = true, block = 'nearest' } = {}) => {
    schritt = i;
    fragen.forEach((f, j) => { f.hidden = j !== i; });
    ergebnis.hidden = i < fragen.length;
    stand.forEach((li, j) => {
      li.classList.toggle('ist-fertig', j < i);
      li.classList.toggle('ist-dran', j === i);
    });
    if (!fokus) return;
    // Frage ganz ins Bild holen (scroll-margin hält die Kopfleiste frei), dann den Fokus setzen
    const ziel = fragen[i];
    ziel.scrollIntoView({ block, behavior: block === 'start' ? weich() : 'auto' });
    (ziel.querySelector('[aria-pressed="true"]') || ziel.querySelector('[data-antwort]')).focus({ preventScroll: true });
  };

  const merkmal = (k, feld) => k.querySelector('.jobkachel__text').dataset[feld];
  const hat = (k, feld, wert) => merkmal(k, feld).split(' ').includes(wert);
  const wertung = (k) => (hat(k, 'erfahrung', antworten.erfahrung) ? 2 : 0) + (hat(k, 'platz', antworten.platz) ? 1 : 0);
  const name = (frage, id) => box.querySelector(`[data-frage="${frage}"] [data-antwort="${id}"] .kcheck__wort`)?.textContent ?? '';

  const aufraeumen = () => {
    for (const k of kacheln) {
      k.hidden = false;
      k.classList.remove('ist-passend', 'ist-gedimmt');
      k.querySelector('.jobkachel__treffer')?.remove();
      k.querySelector('.jobkachel__passt')?.remove();
      const quer = k.querySelector('[data-quer]');
      if (quer) quer.hidden = true;
      liste.append(k); // ursprüngliche Reihenfolge
    }
  };

  const auswerten = () => {
    aufraeumen();
    const passend = kacheln.filter((k) => STUFE[merkmal(k, 'fuehrerschein')] <= STUFE[antworten.fuehrerschein] && hat(k, 'ort', antworten.ort));
    const treffer = passend.filter((k) => wertung(k) > 0).sort((a, b) => wertung(b) - wertung(a) || kacheln.indexOf(a) - kacheln.indexOf(b));
    const zeigen = treffer.length ? treffer : passend;
    for (const k of zeigen) {
      liste.append(k);
      k.classList.add('ist-passend');
      const text = k.querySelector('.jobkachel__text');
      const marke = document.createElement('p');
      marke.className = 'jobkachel__treffer';
      marke.textContent = texte.marke;
      text.prepend(marke);
      const gruende = [];
      if (hat(k, 'platz', antworten.platz)) gruende.push(name('platz', antworten.platz));
      if (hat(k, 'erfahrung', antworten.erfahrung)) gruende.push(name('erfahrung', antworten.erfahrung));
      if (gruende.length) {
        const zeile = document.createElement('p');
        zeile.className = 'jobkachel__passt';
        zeile.textContent = `${texte.grund}: ${gruende.join(', ')}`;
        text.append(zeile);
      }
      const quer = k.querySelector('[data-quer]');
      if (quer) quer.hidden = antworten.erfahrung !== 'neu';
    }
    for (const k of kacheln) if (!zeigen.includes(k)) { k.classList.add('ist-gedimmt'); liste.append(k); }
    const n = zeigen.length;
    const satz = (treffer.length ? (n === 1 ? texte.eins : texte.viele) : texte.ohne).replace('{n}', String(n));
    status.textContent = satz;
    box.querySelector('[data-ergebnissatz]').textContent = satz;
    box.querySelector('[data-auswahl]').textContent = fragen.map((f) => name(f.dataset.frage, antworten[f.dataset.frage])).join(' · ');
    box.classList.add('ist-fertig');
    leiste.classList.add('ist-aktiv');
    leistenKnoepfe.hidden = false;
    return zeigen;
  };

  // Hoch zu den Stellen: Leiste (Zahl, Knöpfe) und erste Reihe ins Bild, Fokus auf die erste passende Kachel
  const zuDenStellen = () => {
    leiste.scrollIntoView({ block: 'start', behavior: weich() });
    (liste.querySelector('.jobkachel.ist-passend .jobkachel__link') || liste.querySelector('.jobkachel__link'))?.focus({ preventScroll: true });
  };

  const zuruecksetzen = () => {
    aufraeumen();
    for (const k of box.querySelectorAll('[data-antwort]')) k.setAttribute('aria-pressed', 'false');
    for (const f of Object.keys(antworten)) delete antworten[f];
    box.classList.remove('ist-fertig');
    leistenKnoepfe.hidden = true;
    leiste.classList.remove('ist-aktiv');
    status.textContent = texte.alleText.replace('{n}', String(kacheln.length));
    zeige(0, { fokus: false });
    liste.querySelector('.jobkachel__link')?.focus();
  };

  const klick = (e) => {
    const knopf = e.target.closest('button');
    if (!knopf || !(box.contains(knopf) || leiste.contains(knopf))) return;
    if (knopf.dataset.antwort) {
      const frage = knopf.closest('[data-frage]');
      antworten[frage.dataset.frage] = knopf.dataset.antwort;
      for (const k of frage.querySelectorAll('[data-antwort]')) k.setAttribute('aria-pressed', String(k === knopf));
      if (schritt === fragen.length - 1) {
        auswerten();
        zeige(fragen.length, { fokus: false });
        zuDenStellen();
      } else zeige(schritt + 1);
    } else if ('zurueck' in knopf.dataset) zeige(Math.max(0, schritt - 1));
    else if ('aendern' in knopf.dataset) {
      box.classList.remove('ist-fertig');
      zeige(0, { block: leiste.contains(knopf) ? 'start' : 'nearest' });
    }
    else if ('zustellen' in knopf.dataset) zuDenStellen();
    else if ('alle' in knopf.dataset) zuruecksetzen();
  };

  box.hidden = false;
  box.addEventListener('click', klick);
  leiste.addEventListener('click', klick);
  const verweis = document.querySelector('[data-zumcheck]');
  if (verweis) verweis.hidden = false;
  zeige(0, { fokus: false });
}

for (const box of document.querySelectorAll('[data-kcheck]')) schnellcheck(box);
