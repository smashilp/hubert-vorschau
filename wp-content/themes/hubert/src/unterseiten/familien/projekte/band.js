// Streckenband der Projektseiten: Die Kilometerlinie zeichnet sich beim Scrollen
// von der ersten zur letzten Station, eine Marke fährt mit, die Stationen
// erscheinen, sobald die Linie sie erreicht, und oben zählt der Kilometerstand
// zwischen den belegten Werten mit. Gezeichnet wird ohne Verzerrung (Rahmen und
// Inhalt gegenläufig, nur transform). Auf dem Handy steht die Linie fertig da und
// die Stationen kommen einzeln ins Bild. Ohne JavaScript und bei reduzierter
// Bewegung ist das fertige Band sichtbar.
import { leseZahl, schreibeZahl } from './zaehler.js';

export const BEREIT_KLASSE = 'pband-bereit';
export const ERREICHT_KLASSE = 'ist-erreicht';
// Abstand der Stationsmarke von der Oberkante ihrer Zeile (Pixel, wie im CSS: top 1.5rem plus halbe Marke).
export const MARKE_OBEN = 31;

const begrenzt = (fortschritt) => Math.min(1, Math.max(0, Number(fortschritt) || 0));

/** Lage der Stationen auf der Linie (0 bis 1), wenn nichts gemessen werden kann: gleichmäßig verteilt. */
export const gleichmaessig = (anzahl) => Array.from({ length: anzahl }, (_, i) => (anzahl <= 1 ? 0 : i / (anzahl - 1)));

/**
 * Wie viele Stationen die Linie beim Fortschritt 0 bis 1 erreicht hat. `lagen` ist die Lage
 * jeder Station auf der Linie (0 bis 1, aufsteigend). Die erste Station ist immer erreicht,
 * am Ende der Linie sind es alle.
 */
export function erreichteHalte(fortschritt, lagen) {
  const p = begrenzt(fortschritt);
  if (p >= 0.995) return lagen.length;
  return Math.max(Math.min(1, lagen.length), lagen.filter((lage) => lage <= p + 1e-6).length);
}

/**
 * Kilometerstand zwischen den belegten Werten der Stationen. `werte` sind die
 * Kilometer der Stationen in ihrer Reihenfolge (null = Station ohne Angabe), `lagen`
 * ihre Lage auf der Linie; gerechnet wird nur zwischen zwei Nachbarn mit Wert.
 */
export function kilometerstand(fortschritt, werte, lagen = gleichmaessig(werte.length)) {
  const p = begrenzt(fortschritt);
  if (werte.length < 2) return werte[0] ?? null;
  // Abschnitt zwischen den zwei Stationen, zwischen denen die Marke gerade steht.
  let i = 0;
  while (i < werte.length - 2 && lagen[i + 1] <= p) i += 1;
  const von = werte[i];
  const bis = werte[i + 1];
  if (von === null || bis === null) return von ?? bis ?? null;
  const spanne = lagen[i + 1] - lagen[i];
  const anteil = spanne > 0 ? Math.min(1, Math.max(0, (p - lagen[i]) / spanne)) : 1;
  return von + (bis - von) * anteil;
}

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const halte = Array.from(element.querySelectorAll('[data-band-halt]'));
  if (halte.length < 2) return {};
  const feld = element.querySelector('.pband__feld') || element;
  const zug = element.querySelector('[data-band-zug]');
  const linie = element.querySelector('[data-band-linie]');
  const lok = element.querySelector('[data-band-lok]');
  const stand = element.querySelector('[data-band-stand]');
  const zahlen = halte.map((halt) => {
    const feldKm = halt.querySelector('[data-band-wert]');
    return feldKm ? leseZahl(feldKm.textContent) : null;
  });
  const werte = zahlen.map((zahl) => (zahl ? zahl.wert : null));
  const stellen = Math.max(0, ...zahlen.map((zahl) => (zahl ? zahl.stellen : 0)));
  const endstand = stand ? stand.textContent : '';
  const spur = element.querySelector('.pband__spur');
  const ausloeser = [];
  let gezeigt = -1;
  let lagen = gleichmaessig(halte.length);
  // Lage jeder Station auf der Spur, gemessen an ihrer Marke: So erscheint sie, wenn die Linie sie wirklich erreicht.
  const messe = () => {
    const hoehe = spur ? spur.offsetHeight : 0;
    if (!hoehe) return;
    const oben = spur.offsetTop;
    lagen = halte.map((halt) => Math.min(1, Math.max(0, (halt.offsetTop + MARKE_OBEN - oben) / hoehe)));
    lagen[0] = 0;
    lagen[lagen.length - 1] = 1;
  };

  const zeige = (anzahl) => {
    if (anzahl === gezeigt) return;
    gezeigt = anzahl;
    halte.forEach((halt, i) => halt.classList.toggle(ERREICHT_KLASSE, i < anzahl));
  };
  const schreibeStand = (fortschritt) => {
    if (!stand) return;
    const km = kilometerstand(fortschritt, werte, lagen);
    if (km === null) return;
    const text = schreibeZahl(km, stellen);
    if (stand.textContent !== text) stand.textContent = text;
  };

  const kontext = gsap.context(() => {
    if (umgebung.mobil || !zug || !linie) {
      // Handy: keine gekoppelte Zeichnung, jede Station kommt einmal ins Bild.
      halte.forEach((halt) => {
        ausloeser.push(ScrollTrigger.create({ trigger: halt, start: 'clamp(top 88%)', once: true, onEnter: () => halt.classList.add(ERREICHT_KLASSE) }));
      });
      return;
    }
    const zeit = gsap.timeline({
      scrollTrigger: {
        trigger: feld,
        // clamp: Auch auf einer kurzen Seite endet die Zeichnung spätestens am Seitenende.
        start: 'clamp(top 72%)',
        end: 'clamp(bottom 60%)',
        scrub: 0.4,
        invalidateOnRefresh: true,
        onRefresh: messe,
        onUpdate: (selbst) => {
          zeige(erreichteHalte(selbst.progress, lagen));
          schreibeStand(selbst.progress);
        },
      },
    });
    zeit.fromTo(zug, { yPercent: -101 }, { yPercent: 0, ease: 'none', duration: 1 }, 0);
    zeit.fromTo(linie, { yPercent: 101 }, { yPercent: 0, ease: 'none', duration: 1 }, 0);
    if (lok) zeit.fromTo(lok, { y: 0 }, { y: () => Math.max(0, (spur ? spur.offsetHeight : feld.offsetHeight) - lok.offsetHeight), ease: 'none', duration: 1 }, 0);
    messe();
    zeige(1);
    schreibeStand(0);
  }, element);

  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      ausloeser.forEach((trigger) => trigger.kill());
      kontext.revert();
      halte.forEach((halt) => halt.classList.remove(ERREICHT_KLASSE));
      if (stand) stand.textContent = endstand;
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
