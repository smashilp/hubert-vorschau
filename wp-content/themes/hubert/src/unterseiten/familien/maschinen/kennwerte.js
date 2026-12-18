// Kennwerte einer Maschine (T-013): Leistung, Gewicht und Länge zählen einmal
// hoch, sobald sie ins Bild kommen; die Maßstabsleiste darunter zeichnet sich
// per CSS (Klasse ist-an). Gezählt wird nur, was im Datenblatt steht, und am
// Ende steht wörtlich der Text aus dem HTML. Ohne JavaScript und bei
// reduzierter Bewegung sind die Werte einfach da.
import { schreibeZahl, zerlegeZahl } from './zahl.js';

export const BEREIT_KLASSE = 'kennwerte-bereit';
export const AN_KLASSE = 'ist-an';
export const SOFORT_KLASSE = 'ist-sofort';
export const DAUER = 1.1;
export const VERSATZ = 0.12;

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const zahlen = Array.from(element.querySelectorAll('[data-zaehle]'), (knoten) => ({ knoten, text: knoten.textContent, teile: zerlegeZahl(knoten.textContent) }))
    // Nur reine Zahlen zählen; alles andere bleibt stehen, wie es ist.
    .filter((z) => z.teile && !z.teile.vor && !z.teile.nach);
  const laeufe = [];
  let gelaufen = false;

  const raeume = (z) => {
    z.knoten.textContent = z.text;
    z.knoten.style.removeProperty('min-width');
  };

  const laufe = (sofort) => {
    if (gelaufen) return;
    gelaufen = true;
    if (sofort) element.classList.add(SOFORT_KLASSE);
    element.classList.add(AN_KLASSE);
    if (sofort) return;
    // Erst alle Breiten lesen, dann schreiben: die Einheit hinter der Zahl springt nicht.
    const breiten = zahlen.map((z) => z.knoten.getBoundingClientRect().width);
    zahlen.forEach((z, index) => {
      const stand = { wert: 0 };
      z.knoten.style.setProperty('min-width', `${breiten[index]}px`);
      z.knoten.textContent = schreibeZahl(z.teile, 0);
      laeufe.push(
        gsap.to(stand, {
          wert: z.teile.zahl,
          duration: DAUER,
          delay: index * VERSATZ,
          ease: 'power2.out',
          onUpdate: () => {
            const text = schreibeZahl(z.teile, stand.wert);
            if (text !== z.knoten.textContent) z.knoten.textContent = text;
          },
          onComplete: () => raeume(z),
        }),
      );
    });
  };

  const ausloeser = ScrollTrigger.create({
    trigger: element,
    start: 'top 82%',
    once: true,
    onEnter: () => laufe(false),
    onRefresh: (selbst) => {
      if (selbst.scroll() >= selbst.start) laufe(true);
    },
  });
  // Was beim Start schon im Bild oder darüber liegt, steht ohne Bewegung da.
  if (ausloeser.scroll() >= ausloeser.start) laufe(true);
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      ausloeser.kill();
      laeufe.forEach((lauf) => lauf.kill());
      zahlen.forEach(raeume);
      element.classList.remove(BEREIT_KLASSE, AN_KLASSE, SOFORT_KLASSE);
    },
  };
}
