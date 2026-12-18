// Mengen-Tabelle der Projektseiten: Kommt sie ins Bild, zählen die belegten Mengen
// einmal hoch und die Längenbalken wachsen auf ihren Anteil (CSS, nur transform).
// Die Zahl im HTML ist der belegte Endwert; er steht am Ende wieder wörtlich da.
import { leseZahl, schreibeZahl } from './zaehler.js';

export const BEREIT_KLASSE = 'pmengen-bereit';
export const GEZAEHLT_KLASSE = 'ist-gezaehlt';

/** „ca. 2,1 km“ → { vor: 'ca. ', zahl: '2,1', nach: ' km' }; ohne Zahl am Anfang null. */
export function zerlegeMenge(text) {
  const treffer = /^((?:ca\.\s*)?)(\d[\d.]*(?:,\d+)?)(\s*\S.*)?$/.exec(String(text).trim());
  return treffer ? { vor: treffer[1], zahl: treffer[2], nach: treffer[3] || '' } : null;
}

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const laeufe = [];
  let fertig = false;

  const zaehle = () => {
    if (fertig) return;
    fertig = true;
    element.classList.add(GEZAEHLT_KLASSE);
    for (const zelle of element.querySelectorAll('tbody td')) {
      const ende = zelle.textContent;
      const teile = zerlegeMenge(ende);
      const zahl = teile ? leseZahl(teile.zahl) : null;
      if (!zahl) continue;
      const stand = { wert: 0 };
      // Feste Breite, damit Spalte und Balken beim Zählen nicht wandern.
      zelle.style.setProperty('min-width', `${ende.length}ch`);
      const schliesse = () => {
        zelle.textContent = ende;
        zelle.style.removeProperty('min-width');
      };
      const lauf = gsap.to(stand, {
        wert: zahl.wert,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: () => (zelle.textContent = `${teile.vor}${schreibeZahl(stand.wert, zahl.stellen)}${teile.nach}`),
        onComplete: schliesse,
      });
      laeufe.push({ lauf, schliesse });
    }
  };

  const trigger = ScrollTrigger.create({ trigger: element, start: 'clamp(top 80%)', once: true, onEnter: zaehle });
  element.classList.add(BEREIT_KLASSE);
  // Liegt die Tabelle beim Start schon im Bild oder darüber, steht sie ohne Zählen da.
  if (trigger.scroll() >= trigger.start) {
    fertig = true;
    element.classList.add(GEZAEHLT_KLASSE);
  }

  return {
    zerstoere() {
      trigger.kill();
      laeufe.forEach(({ lauf, schliesse }) => {
        lauf.kill();
        schliesse();
      });
      element.classList.remove(BEREIT_KLASSE, GEZAEHLT_KLASSE);
    },
  };
}
