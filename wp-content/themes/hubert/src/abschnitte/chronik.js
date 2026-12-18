// „Gleisbau seit 1905“ (T-024): Am Desktop ist die Bühne per CSS angeheftet und die Reihe der
// Stationen fährt mit dem Scrollen quer durchs Bild; die Schiene füllt sich, erreichte Jahre werden
// voll. Am Handy bleiben die Stationen untereinander und blenden beim Erscheinen ein.
// Ohne JavaScript und bei reduzierter Bewegung stehen alle Stationen im Seitenfluss.

// Ab dieser Breite heftet das CSS Chronik und Leistungsbühne an (hubert.css, Block T-024).
export const BUEHNEN_ABFRAGE = '(min-width: 900px)';

/** Wie viele Stationen bei diesem Fortschritt (0..1) erreicht sind; die erste steht von Anfang an. */
export function erreichteHalte(fortschritt, anzahl) {
  if (!(anzahl > 0)) return 0;
  const p = Number.isFinite(fortschritt) ? Math.min(1, Math.max(0, fortschritt)) : 0;
  return Math.min(anzahl, 1 + Math.floor(p * (anzahl - 1) + 0.35));
}

/**
 * Ruft `beiWechsel`, wenn das Fenster die 900-px-Grenze des CSS überschreitet. Zurück kommt die
 * Funktion, die den Lauscher wieder löst. Ohne matchMedia (Test) geschieht nichts.
 */
export function beobachteGrenze(beiWechsel, fenster = typeof window !== 'undefined' ? window : null) {
  if (!fenster || typeof fenster.matchMedia !== 'function') return () => {};
  const abfrage = fenster.matchMedia(BUEHNEN_ABFRAGE);
  abfrage.addEventListener('change', beiWechsel);
  return () => abfrage.removeEventListener('change', beiWechsel);
}

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const buehne = element.querySelector('[data-chronik-buehne]');
  const spur = element.querySelector('[data-chronik-spur]');
  const fahrt = element.querySelector('[data-chronik-fahrt]');
  const halte = Array.from(element.querySelectorAll('[data-chronik-halt]'));
  if (!buehne || !spur || halte.length === 0) return {};

  let erreicht = -1;
  const markiere = (anzahl) => {
    if (anzahl === erreicht) return;
    erreicht = anzahl;
    halte.forEach((halt, i) => halt.classList.toggle('ist-da', i < anzahl));
  };

  const baue = () => gsap.context(() => {
    // Angeheftet ist die Bühne nur, wenn das CSS es so will (ab 900 px Breite).
    const angeheftet = getComputedStyle(buehne).position === 'sticky';
    erreicht = -1;
    if (angeheftet) {
      const kante = () => parseFloat(getComputedStyle(buehne).top) || 0;
      // So weit muss die Reihe nach links, bis die letzte Station ganz im Bild steht.
      // Gemessen an der Bühne ohne ihre Seitenränder (die Reihe selbst ist so breit wie ihr Inhalt).
      const weg = () => {
        const stil = getComputedStyle(buehne);
        const platz = buehne.clientWidth - (parseFloat(stil.paddingLeft) || 0) - (parseFloat(stil.paddingRight) || 0);
        return Math.max(0, spur.scrollWidth - platz);
      };
      const zeitleiste = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: element,
          start: () => `top ${kante()}px`,
          end: () => `bottom ${kante() + buehne.offsetHeight}px`,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          markiere(erreichteHalte(this.progress(), halte.length));
        },
      });
      zeitleiste.fromTo(spur, { x: 0 }, { x: () => -weg(), duration: 1 }, 0);
      if (fahrt) zeitleiste.fromTo(fahrt, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
      markiere(1);
    } else {
      markiere(halte.length);
      for (const halt of halte) {
        gsap.from(halt, {
          opacity: 0,
          y: 32,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: halt, start: 'top 88%', once: true },
        });
      }
    }
  }, element);

  let kontext = baue();
  // Die Grenze des CSS (900 px) ist eine andere als die des Controllers (Handy bis 767 px): wechselt
  // das Fenster über sie (Tablet drehen, Fenster ziehen), baut der Abschnitt sich selbst neu auf.
  const lauscher = beobachteGrenze(() => {
    kontext.revert();
    for (const halt of halte) halt.classList.remove('ist-da');
    kontext = baue();
  });

  return {
    zerstoere() {
      lauscher();
      kontext.revert();
      for (const halt of halte) halt.classList.remove('ist-da');
    },
  };
}
