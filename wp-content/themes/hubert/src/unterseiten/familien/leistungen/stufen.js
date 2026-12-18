// Stufenbühne (T-016): Eine Zeichnung bleibt beim Scrollen stehen, daneben läuft
// eine Liste von Stufen durch. Jede Stufe schaltet die Teile der Zeichnung, die
// zu ihr gehören:
//   Gleistiefbau:       der Querschnitt schichtet sich von unten nach oben
//   Schweißtechnik:     die Naht wird vorgewärmt, glüht auf, kühlt ab, wird geschliffen
//   Baustellenlogistik: der Zug fährt von Station zu Station und wechselt die Ladung
// Ein Teil trägt data-ab (erste Stufe, in der es zu sehen ist) und wahlweise
// data-bis (letzte Stufe). Die Bewegung steht im CSS (transform, opacity); dieses
// Modul setzt nur Klassen und den Stand. Ohne JavaScript, bei Fehlern und bei
// reduzierter Bewegung zeigt die Zeichnung ihren Endzustand und die Liste alle Stufen.

export const BEREIT_KLASSE = 'stufen-bereit';
export const DA_KLASSE = 'ist-da';
export const AKTIV_KLASSE = 'ist-aktiv';
export const STAND_MERKMAL = 'data-stand';
// Eine Stufe gilt, sobald sie diese Höhe im Fenster erreicht. Tief genug, damit ihr Text noch
// unter der stehenden Zeichnung zu lesen ist, bis die nächste Stufe übernimmt.
export const MARKE = 'top 75%';

/** Höchste erreichte Stufe (0-basiert); -1, solange keine erreicht ist. */
export const standAus = (erreicht) => erreicht.lastIndexOf(true);

/** Ist ein Teil mit den Grenzen ab/bis im Stand zu sehen? Ohne „bis“ bleibt es stehen. */
export function sichtbar(stand, ab, bis) {
  const von = Number(ab) || 0;
  const ende = bis === null || bis === undefined || bis === '' ? Infinity : Number(bis);
  return stand >= von && stand <= ende;
}

const setze = (knoten, klasse, an) => (an ? knoten.classList.add(klasse) : knoten.classList.remove(klasse));

export function init(element, { ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const stufen = Array.from(element.querySelectorAll('[data-stufe]'));
  if (!stufen.length) return {};
  const teile = Array.from(element.querySelectorAll('[data-ab]'));
  const erreicht = stufen.map(() => false);

  const stelle = () => {
    const stand = standAus(erreicht);
    element.setAttribute(STAND_MERKMAL, String(stand));
    stufen.forEach((stufe, nr) => {
      setze(stufe, DA_KLASSE, nr <= stand);
      setze(stufe, AKTIV_KLASSE, nr === stand);
    });
    teile.forEach((teil) => setze(teil, DA_KLASSE, sichtbar(stand, teil.getAttribute('data-ab'), teil.getAttribute('data-bis'))));
  };

  const ausloeser = stufen.map((stufe, nr) => {
    const melde = (an) => {
      if (erreicht[nr] === an) return;
      erreicht[nr] = an;
      stelle();
    };
    const trigger = ScrollTrigger.create({
      trigger: stufe,
      start: MARKE,
      onEnter: () => melde(true),
      onLeaveBack: () => melde(false),
      onRefresh: (selbst) => melde(selbst.scroll() >= selbst.start),
    });
    erreicht[nr] = trigger.scroll() >= trigger.start;
    return trigger;
  });

  // Erst jetzt gilt der Ausgangszustand im CSS (stehende Zeichnung, verdeckte Teile).
  element.classList.add(BEREIT_KLASSE);
  stelle();

  return {
    zerstoere() {
      ausloeser.forEach((trigger) => trigger.kill());
      element.classList.remove(BEREIT_KLASSE);
      element.removeAttribute(STAND_MERKMAL);
      stufen.forEach((stufe) => stufe.classList.remove(DA_KLASSE, AKTIV_KLASSE));
      teile.forEach((teil) => teil.classList.remove(DA_KLASSE));
    },
  };
}
