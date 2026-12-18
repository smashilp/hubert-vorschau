// Technische Daten als Anzeigetafel (T-013): Jede Tabelle baut sich zeilenweise
// auf, sobald sie ins Bild kommt. Die Bewegung steht im CSS (Zellen klappen per
// transform auf); dieses Modul nummeriert nur die Zeilen und meldet den Eintritt.
// Ohne JavaScript und bei reduzierter Bewegung steht die Tabelle einfach da.

export const BEREIT_KLASSE = 'tafel-bereit';
export const AN_KLASSE = 'ist-an';
export const SOFORT_KLASSE = 'ist-sofort';
// Lange Tabellen stauen sich nicht: ab dieser Zeile kommen alle gemeinsam.
export const ZEILEN_GRENZE = 9;

export const zeilenStufe = (index) => Math.min(Math.max(index, 0), ZEILEN_GRENZE);

export function init(element, { ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const tabellen = Array.from(element.querySelectorAll('table'));
  const zeilen = [];
  const ausloeser = [];

  const zeige = (tabelle, sofort) => {
    if (sofort) tabelle.classList.add(SOFORT_KLASSE);
    tabelle.classList.add(AN_KLASSE);
  };

  for (const tabelle of tabellen) {
    Array.from(tabelle.querySelectorAll('tr')).forEach((zeile, index) => {
      zeile.style.setProperty('--i', String(zeilenStufe(index)));
      zeilen.push(zeile);
    });
    const eintritt = ScrollTrigger.create({
      trigger: tabelle,
      start: 'top 85%',
      once: true,
      onEnter: () => zeige(tabelle, false),
      onRefresh: (selbst) => {
        if (selbst.scroll() >= selbst.start) zeige(tabelle, true);
      },
    });
    ausloeser.push(eintritt);
    if (eintritt.scroll() >= eintritt.start) zeige(tabelle, true);
  }
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      ausloeser.forEach((eintritt) => eintritt.kill());
      tabellen.forEach((tabelle) => tabelle.classList.remove(AN_KLASSE, SOFORT_KLASSE));
      zeilen.forEach((zeile) => zeile.style.removeProperty('--i'));
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
