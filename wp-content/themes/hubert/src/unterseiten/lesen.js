// Grundbausteine der Lesefläche, je Abschnitt über den einen Controller:
//   [data-wisch]       Überschrift, enthüllt von einer Magenta-Wischfläche
//   [data-maske]       Bild mit Masken-Reveal
//   [data-staffel]     Liste, deren Einträge gestaffelt einblenden
//   [data-einblenden]  Inhalt, dessen übrige Blöcke einzeln einblenden
//   [data-vorhang]     Hell/Dunkel-Wechsel: der dunkle Abschnitt zieht auf
// Die Bewegung selbst steht im CSS (nur transform und opacity); dieses Modul
// meldet nur, wann ein Baustein ins Bild kommt. Ohne JavaScript, bei Fehlern
// und bei reduzierter Bewegung ist alles einfach sichtbar.

export const BEREIT_KLASSE = 'lesen-bereit';
export const DA_KLASSE = 'ist-da';
export const SOFORT_KLASSE = 'ist-sofort';
// Als Attribut, damit Stilregeln für klassenlose Listen und Absätze weiter greifen.
export const BLOCK_MERKMAL = 'data-einblendung';
// Lange Listen stauen sich nicht: ab dem siebten Eintrag kommen alle gemeinsam.
export const STAFFEL_GRENZE = 6;

export const staffelStufe = (index) => Math.min(Math.max(index, 0), STAFFEL_GRENZE);

/** Welche Elemente eines Abschnitts einzeln ins Bild kommen. */
export function sammleBausteine(element, { ruhig }) {
  const sonder = ruhig ? [] : Array.from(element.querySelectorAll('[data-wisch], [data-staffel], [data-maske]'))
    // Ein Bild in einer gestaffelten Liste kommt mit seinem Eintrag (eine Bewegung je Element).
    .filter((baustein) => !(baustein.matches('[data-maske]') && baustein.closest('[data-staffel]')));
  const bloecke = [];
  for (const inhalt of element.querySelectorAll('[data-einblenden]')) {
    for (const kind of Array.from(inhalt.children)) {
      const traegtSonder = sonder.some((baustein) => baustein === kind || kind.contains(baustein));
      if (!traegtSonder) bloecke.push(kind);
    }
  }
  return { sonder, bloecke };
}

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const ruhig = Boolean(element.closest('.bewegung--ruhig'));
  const { sonder, bloecke } = sammleBausteine(element, { ruhig });
  const alle = sonder.concat(bloecke);
  const staffelKinder = [];
  const ausloeser = [];

  for (const liste of sonder.filter((baustein) => baustein.matches('[data-staffel]'))) {
    Array.from(liste.children).forEach((kind, index) => {
      kind.style.setProperty('--i', String(staffelStufe(index)));
      staffelKinder.push(kind);
    });
  }
  bloecke.forEach((block) => block.setAttribute(BLOCK_MERKMAL, ''));

  const zeige = (baustein, sofort) => {
    if (sofort) baustein.classList.add(SOFORT_KLASSE);
    baustein.classList.add(DA_KLASSE);
  };

  for (const baustein of alle) {
    const trigger = ScrollTrigger.create({
      trigger: baustein,
      start: 'top 88%',
      once: true,
      onEnter: () => zeige(baustein, false),
      // Nach einer Größenänderung: was dann schon im Bild liegt, bleibt nicht verdeckt.
      onRefresh: (selbst) => {
        if (selbst.scroll() >= selbst.start) zeige(baustein, true);
      },
    });
    ausloeser.push(trigger);
    // Was beim Start schon im Bild oder darüber liegt, steht ohne Bewegung da.
    if (trigger.scroll() >= trigger.start) zeige(baustein, true);
  }

  // Tastatur: Wer per Tab in einen noch verdeckten Baustein kommt, sieht ihn sofort.
  const beiFokus = (ereignis) => {
    for (const baustein of alle) {
      if (baustein.contains(ereignis.target)) zeige(baustein, true);
    }
  };
  element.addEventListener('focusin', beiFokus);

  const vorhang = ruhig ? null : element.querySelector('[data-vorhang]');
  const kontext = gsap.context(() => {
    if (!vorhang) return;
    gsap.fromTo(
      vorhang,
      { yPercent: 0 },
      {
        yPercent: 101,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top bottom', end: 'clamp(top 40%)', scrub: 0.4 },
      },
    );
  }, element);

  // Erst jetzt gilt der verdeckte Ausgangszustand im CSS.
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      ausloeser.forEach((trigger) => trigger.kill());
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
      alle.forEach((baustein) => baustein.classList.remove(DA_KLASSE, SOFORT_KLASSE));
      bloecke.forEach((block) => block.removeAttribute(BLOCK_MERKMAL));
      staffelKinder.forEach((kind) => kind.style.removeProperty('--i'));
    },
  };
}
