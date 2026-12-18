// Familienskript „projekte“ (Runde 7, Punkt 32): verbindet die Projektkarte auf /referenzen/ mit der Liste daneben.
// Die Liste (details mit gemeinsamem Namen) ist die eigentliche Bedienung und funktioniert ohne dieses Skript, auch mit
// Tastatur und Vorleseprogramm. Das Skript ergänzt nur: Punkt oder Linie anklicken öffnet den Eintrag, der offene Eintrag
// färbt seinen Punkt pink, Zeigen auf einen Eintrag hebt seinen Punkt hervor und umgekehrt. Keine Bewegung im Skript.

const karte = document.querySelector('[data-pkarte]');

if (karte) {
  const eintraege = [...karte.querySelectorAll('.pkarte__eintrag')];
  const zeichen = (slug) => karte.querySelectorAll(`.pkarte__svg [data-projekt="${CSS.escape(slug)}"]`);
  const eintrag = (slug) => eintraege.find((e) => e.dataset.projekt === slug);

  const markiere = (klasse, slug) => {
    for (const el of karte.querySelectorAll(`.pkarte__svg .${klasse}`)) el.classList.remove(klasse);
    if (slug) for (const el of zeichen(slug)) el.classList.add(klasse);
  };
  // Der zuletzt gezeichnete Punkt liegt oben: den aktiven ans Ende seiner Gruppe holen, damit sein Name frei steht
  const nachVorn = (slug) => {
    const ort = karte.querySelector(`.pkarte__ort[data-projekt="${CSS.escape(slug)}"]`);
    if (ort) ort.parentNode.appendChild(ort);
  };

  const zeigeAktiv = () => {
    const offen = eintraege.find((e) => e.open);
    markiere('ist-aktiv', offen ? offen.dataset.projekt : null);
    if (offen) nachVorn(offen.dataset.projekt);
  };

  for (const e of eintraege) {
    e.addEventListener('toggle', () => {
      // Ältere Browser ohne gemeinsamen Namen: höchstens ein Eintrag offen
      if (e.open) for (const andere of eintraege) if (andere !== e && andere.open) andere.open = false;
      zeigeAktiv();
    });
    e.addEventListener('pointerenter', () => markiere('ist-nah', e.dataset.projekt));
    e.addEventListener('pointerleave', () => markiere('ist-nah', null));
  }

  const svg = karte.querySelector('.pkarte__svg');
  const slugAm = (ziel) => ziel.closest('[data-projekt]')?.dataset.projekt;
  svg.addEventListener('click', (ereignis) => {
    const slug = slugAm(ereignis.target);
    const ziel = slug && eintrag(slug);
    if (!ziel) return;
    ziel.open = true;
    // Am Handy steht die Liste unter der Karte: den Eintrag ins Bild holen, ohne die Seite springen zu lassen
    const lage = ziel.getBoundingClientRect();
    if (lage.top < 0 || lage.bottom > window.innerHeight) {
      const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
      ziel.scrollIntoView({ block: 'nearest', behavior: ruhig ? 'auto' : 'smooth' });
    }
  });
  svg.addEventListener('pointerover', (ereignis) => {
    const slug = slugAm(ereignis.target);
    markiere('ist-nah', slug || null);
    for (const e of eintraege) e.classList.toggle('ist-nah', e.dataset.projekt === slug);
  });
  svg.addEventListener('pointerleave', () => {
    markiere('ist-nah', null);
    for (const e of eintraege) e.classList.remove('ist-nah');
  });

  // Was beim Zeigen erscheint (Name am Punkt), lässt sich mit Escape wieder ausblenden (WCAG 1.4.13)
  document.addEventListener('keydown', (ereignis) => {
    if (ereignis.key !== 'Escape') return;
    markiere('ist-nah', null);
    for (const e of eintraege) e.classList.remove('ist-nah');
  });

  karte.classList.add('ist-verbunden');
  zeigeAktiv();
}

// Runde 9 (Prüfer 3, Fund 13): Kurzfilm der Bühne „Aus unserem Arbeitsalltag“. Das Video liegt über seinem Standbild und
// erschien beim Start schlagartig. Mit diesem Skript ist es unsichtbar, bis es wirklich läuft, und blendet dann weich
// über das Standbild (projekte.css, .peinfahrt--blende). Ohne Skript bleibt alles wie in hubert.css.
for (const buehne of document.querySelectorAll('.peinfahrt--film')) {
  const video = buehne.querySelector('video');
  if (!video) continue;
  buehne.classList.add('peinfahrt--blende');
  const da = () => buehne.classList.add('ist-da');
  if (!video.paused && video.readyState >= 3) da();
  else video.addEventListener('playing', da, { once: true });
}
