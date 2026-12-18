// Fahrplan-Tafel je Zeitraum auf /referenzen/: Kommt die Tafel ins Bild, klappen
// die Zeichen der Jahreszahl und danach Zeile für Zeile die Projekte um (wie eine
// Fallblatt-Anzeige, nur transform und opacity). Die Ziffern laufen dabei einmal
// bis zu ihrem Wert durch. Wer per Tastatur in die Tafel kommt, sieht sie sofort
// fertig. Ohne JavaScript und bei reduzierter Bewegung steht die Tafel einfach da.

export const BEREIT_KLASSE = 'pfahrplan-bereit';
// Abstand zwischen zwei Zeilen und zwischen zwei Zeichen der Jahreszahl (Sekunden).
export const ZEILEN_TAKT = 0.09;
export const ZEICHEN_TAKT = 0.045;

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert) return {};
  const klappen = Array.from(element.querySelectorAll('[data-klappe]'));
  const zeilen = Array.from(element.querySelectorAll('[data-fahrplan-zeile]'));
  if (!klappen.length && !zeilen.length) return {};
  const endwerte = klappen.map((klappe) => klappe.textContent);
  let zeit = null;

  const kontext = gsap.context(() => {
    zeit = gsap.timeline({ scrollTrigger: { trigger: element, start: 'clamp(top 82%)', once: true } });
    klappen.forEach((klappe, i) => {
      const beginn = i * ZEICHEN_TAKT;
      zeit.from(klappe, { rotationX: -90, opacity: 0, transformPerspective: 700, transformOrigin: '50% 0%', duration: 0.42, ease: 'power2.out' }, beginn);
      const ziffer = /^\d$/.test(endwerte[i]) ? Number(endwerte[i]) : null;
      if (ziffer) {
        // Die Ziffer blättert von 0 bis zu ihrem Wert.
        const stand = { wert: 0 };
        zeit.to(stand, { wert: ziffer, duration: 0.5, ease: 'none', onUpdate: () => (klappe.textContent = String(Math.round(stand.wert))), onComplete: () => (klappe.textContent = endwerte[i]) }, beginn);
      }
    });
    const nachJahr = klappen.length * ZEICHEN_TAKT + 0.12;
    zeilen.forEach((zeile, i) => {
      zeit.from(Array.from(zeile.children), { rotationX: -90, opacity: 0, transformPerspective: 900, transformOrigin: '50% 0%', duration: 0.5, ease: 'power2.out' }, nachJahr + i * ZEILEN_TAKT);
    });
  }, element);

  const beiFokus = () => zeit && zeit.progress(1);
  element.addEventListener('focusin', beiFokus);
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      kontext.revert();
      klappen.forEach((klappe, i) => (klappe.textContent = endwerte[i]));
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
