// Stellenseiten (T-019): Schichtfolge als Tagesuhr. Die Uhr bleibt neben den
// Schritten stehen (position: sticky im CSS, kein Anheften per Skript). Kommt ein
// Schritt in die Lesezone, springt der Zeiger auf seine Marke, die Marken bis
// dorthin leuchten, der Schritt tritt hervor. Rückwärts läuft es ebenso zurück.
// Die Uhr zeigt die Abfolge, keine Uhrzeiten: so viele Marken wie Schritte.
// Ohne JavaScript und bei reduzierter Bewegung stehen alle Schritte gleich da.

export const BEREIT_KLASSE = 'tagesuhr-bereit';
export const AKTIV_KLASSE = 'ist-aktiv';
export const DA_KLASSE = 'ist-da';
// Höhe im Fenster, an der ein Schritt als „gerade gelesen“ gilt.
export const LESEZONE = '62%';

/** Winkel des Zeigers für Schritt `index` von `anzahl`; Schritt 0 steht oben. */
export const zeigerWinkel = (index, anzahl) => (anzahl > 0 ? (360 * index) / anzahl : 0);

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const schritte = Array.from(element.querySelectorAll('[data-uhr-schritt]'));
  const marken = Array.from(element.querySelectorAll('[data-uhr-marke]'));
  const zeiger = element.querySelector('[data-uhr-zeiger]');
  const nr = element.querySelector('[data-uhr-nr]');
  if (!schritte.length) return {};
  const schluss = nr ? nr.textContent : '';
  let aktiv = -1;

  const schalte = (liste, klasse, bedingung) =>
    liste.forEach((eintrag, index) => {
      if (bedingung(index)) eintrag.classList.add(klasse);
      else eintrag.classList.remove(klasse);
    });

  const stelle = (index) => {
    if (index === aktiv || index < 0) return;
    aktiv = index;
    schalte(schritte, AKTIV_KLASSE, (i) => i === index);
    schalte(schritte, DA_KLASSE, (i) => i <= index);
    schalte(marken, DA_KLASSE, (i) => i <= index);
    if (nr) nr.textContent = String(index + 1);
    if (zeiger) gsap.to(zeiger, { rotation: zeigerWinkel(index, schritte.length), duration: 0.45, ease: 'power2.out', overwrite: true });
  };

  const ausloeser = schritte.map((schritt, index) =>
    ScrollTrigger.create({
      trigger: schritt,
      start: `top ${LESEZONE}`,
      end: `bottom ${LESEZONE}`,
      onToggle: (selbst) => {
        if (selbst.isActive) stelle(index);
      },
      onRefresh: (selbst) => {
        if (selbst.isActive) stelle(index);
      },
    }),
  );

  // Tastatur: Fokus in einem Schritt macht ihn zum aktuellen.
  const beiFokus = (ereignis) => {
    const index = schritte.findIndex((schritt) => schritt.contains(ereignis.target));
    stelle(index);
  };
  element.addEventListener('focusin', beiFokus);

  element.classList.add(BEREIT_KLASSE);
  // Start: der Schritt in der Lesezone, sonst der letzte schon gelesene, sonst der erste.
  const laufend = ausloeser.findIndex((trigger) => trigger.isActive);
  const gelesen = ausloeser.reduce((letzter, trigger, index) => (typeof trigger.scroll === 'function' && trigger.scroll() >= trigger.start ? index : letzter), 0);
  stelle(laufend >= 0 ? laufend : gelesen);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      ausloeser.forEach((trigger) => trigger.kill());
      if (zeiger) {
        gsap.killTweensOf(zeiger);
        gsap.set(zeiger, { clearProps: 'transform' });
      }
      if (nr) nr.textContent = schluss;
      element.classList.remove(BEREIT_KLASSE);
      schritte.forEach((schritt) => schritt.classList.remove(AKTIV_KLASSE, DA_KLASSE));
      marken.forEach((marke) => marke.classList.remove(DA_KLASSE));
    },
  };
}
