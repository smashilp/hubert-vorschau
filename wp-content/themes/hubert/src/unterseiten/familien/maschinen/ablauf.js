// Arbeitsschritte als angeheftete Sequenz (T-017): Maschinenseiten („So arbeitet
// die Maschine“) und Gruppenseiten („Ablauf auf der Baustelle“).
//   [data-ablauf-schritt]  ein Schritt der Liste
//   [data-ablauf-zahl]     große Schrittnummer in der angehefteten Anzeige (Schmuck)
//   [data-ablauf-titel]    Titel des aktuellen Schritts in der Anzeige (Schmuck)
//   [data-ablauf-linie]    Gleis neben den Schritten, es zeichnet sich mit dem Scrollen
// Angeheftet wird per CSS (position: sticky); dieses Modul meldet nur, welcher
// Schritt gerade in der Bildmitte steht, und zeichnet die Linie (nur transform).
// Ohne JavaScript und bei reduzierter Bewegung ist es eine gewöhnliche Liste.

export const BEREIT_KLASSE = 'ablauf-bereit';
export const AKTIV_KLASSE = 'ist-aktiv';
export const DURCH_KLASSE = 'ist-durch';
// Ein Schritt gilt, sobald seine Oberkante diese Höhe des Fensters erreicht.
export const MARKE = '58%';

export const zweistellig = (nummer) => String(nummer).padStart(2, '0');

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const schritte = Array.from(element.querySelectorAll('[data-ablauf-schritt]'));
  if (!schritte.length) return {};
  const zahl = element.querySelector('[data-ablauf-zahl]');
  const titel = element.querySelector('[data-ablauf-titel]');
  const linie = element.querySelector('[data-ablauf-linie]');
  const titelVon = schritte.map((schritt) => {
    const kopf = schritt.querySelector('[data-ablauf-name]');
    return kopf ? kopf.textContent : '';
  });
  const anfang = { zahl: zahl ? zahl.textContent : '', titel: titel ? titel.textContent : '' };
  let aktiv = -1;

  const setze = (index) => {
    if (index === aktiv) return;
    aktiv = index;
    schritte.forEach((schritt, nummer) => {
      schritt.classList[nummer === index ? 'add' : 'remove'](AKTIV_KLASSE);
      schritt.classList[nummer < index ? 'add' : 'remove'](DURCH_KLASSE);
    });
    if (zahl) zahl.textContent = zweistellig(index + 1);
    if (titel) titel.textContent = titelVon[index];
  };

  // Tastatur: Wer per Tab in einen Schritt kommt, sieht ihn als aktuellen Schritt.
  const beiFokus = (ereignis) => {
    const index = schritte.findIndex((schritt) => schritt.contains(ereignis.target));
    if (index >= 0) setze(index);
  };
  element.addEventListener('focusin', beiFokus);

  // Klappt auf der Seite ein <details> auf oder zu (Datentabellen, Quellen), verschiebt sich
  // alles darunter. „toggle“ steigt nicht auf, deshalb in der Fangphase am Dokument.
  const dokument = element.ownerDocument;
  const beiKlappen = () => ScrollTrigger.refresh();
  if (dokument) dokument.addEventListener('toggle', beiKlappen, true);

  const kontext = gsap.context(() => {
    schritte.forEach((schritt, index) => {
      ScrollTrigger.create({
        trigger: schritt,
        start: `top ${MARKE}`,
        end: `bottom ${MARKE}`,
        onToggle: (selbst) => {
          if (selbst.isActive) setze(index);
        },
        // Rückwärts über die Oberkante hinaus: In der Lücke gilt wieder der Schritt davor,
        // über dem Anfang der Folge der erste. Sonst bliebe der untere Schritt stehen.
        onLeaveBack: () => setze(Math.max(0, index - 1)),
      });
    });
    if (linie) {
      gsap.fromTo(
        linie,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: element, start: `top ${MARKE}`, end: `bottom ${MARKE}`, scrub: 0.4 } },
      );
    }
  }, element);

  setze(0);
  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      element.removeEventListener('focusin', beiFokus);
      if (dokument) dokument.removeEventListener('toggle', beiKlappen, true);
      kontext.revert();
      schritte.forEach((schritt) => schritt.classList.remove(AKTIV_KLASSE, DURCH_KLASSE));
      if (zahl) zahl.textContent = anfang.zahl;
      if (titel) titel.textContent = anfang.titel;
      element.classList.remove(BEREIT_KLASSE);
    },
  };
}
