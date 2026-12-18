// Bildfahrt entlang der Strecke: Am Rechner fährt der Arbeitszug (die Kette der
// eingesetzten Maschinen) beim Scrollen durchs Bild, bis der letzte Wagen zu sehen
// ist (nur transform). Passt der Zug ohnehin ins Bild, bewegt sich nichts. Auf dem
// Handy, per Tastatur, ohne JavaScript und bei reduzierter Bewegung bleibt die
// Kette ein gewöhnlicher, seitlich verschiebbarer Bereich.

export const BEREIT_KLASSE = 'pfahrt-bereit';
// Erst ab diesem Überstand lohnt die Fahrt (Pixel).
export const MINDEST_WEG = 24;

/** Weg des Zuges: wie weit er über seinen Rahmen hinausragt, nie negativ. */
export const fahrweg = (zugBreite, rahmenBreite) => Math.max(0, Math.round(zugBreite - rahmenBreite));

export function init(element, { gsap, umgebung }) {
  if (umgebung.reduziert || umgebung.mobil) return {};
  const rahmen = element.querySelector('.kette');
  const zug = element.querySelector('.kette__zug');
  if (!rahmen || !zug) return {};
  const weg = () => fahrweg(rahmen.scrollWidth, rahmen.clientWidth);
  const fenster = element.ownerDocument.defaultView;

  let aktiv = true;
  let kontext = null;
  const starte = () => {
    if (!aktiv || kontext || weg() < MINDEST_WEG) return;
    kontext = gsap.context(() => {
      gsap.fromTo(zug, { x: 0 }, { x: () => -weg(), ease: 'none', scrollTrigger: { trigger: element, start: 'clamp(top 78%)', end: 'clamp(bottom 38%)', scrub: 0.5, invalidateOnRefresh: true } });
    }, element);
    element.classList.add(BEREIT_KLASSE);
  };
  starte();
  // Sind die Fotos der Wagen beim Start noch nicht geladen, wird nach dem Laden noch einmal gemessen.
  if (!kontext && fenster && fenster.document.readyState !== 'complete') fenster.addEventListener('load', starte, { once: true });

  const beende = () => {
    if (!aktiv) return;
    aktiv = false;
    if (fenster) fenster.removeEventListener('load', starte);
    if (kontext) kontext.revert();
    element.classList.remove(BEREIT_KLASSE);
  };
  // Tastatur: Sobald der Fokus in die Kette kommt, endet die Fahrt und der Bereich
  // lässt sich wieder selbst verschieben; der Wagen mit dem Fokus rückt ins Bild.
  const beiFokus = (ereignis) => {
    beende();
    if (ereignis.target && ereignis.target.scrollIntoView) ereignis.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  element.addEventListener('focusin', beiFokus);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      beende();
    },
  };
}
