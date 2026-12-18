// Lädt die Bilder der Folge in der vorgegebenen Reihenfolge, wenige zugleich.
// Kann pausieren (Film weit außer Sicht, Tab verdeckt) und sauber enden.

export function erstelleLader({ nummern, pfadFuer, beiBild, beiFertig, gleichzeitig = 4, Bild = globalThis.Image }) {
  const laufend = new Set();
  let zeiger = 0;
  let pausiert = false;
  let beendet = false;
  let erledigt = 0;

  function abgeschlossen(bild, nummer, ok) {
    laufend.delete(bild);
    if (beendet) return;
    erledigt += 1;
    if (ok) beiBild(nummer, bild);
    if (erledigt === nummern.length) {
      if (beiFertig) beiFertig();
      return;
    }
    weiter();
  }

  function weiter() {
    while (!pausiert && !beendet && laufend.size < gleichzeitig && zeiger < nummern.length) {
      const nummer = nummern[zeiger];
      zeiger += 1;
      const bild = new Bild();
      bild.decoding = 'async';
      bild.onload = () => {
        // Vorab dekodieren, damit das erste Zeichnen beim Scrollen nicht hakt.
        const dekodiert = typeof bild.decode === 'function' ? bild.decode().catch(() => {}) : Promise.resolve();
        dekodiert.then(() => abgeschlossen(bild, nummer, true));
      };
      bild.onerror = () => abgeschlossen(bild, nummer, false);
      laufend.add(bild);
      bild.src = pfadFuer(nummer);
    }
  }

  return {
    starte() {
      if (nummern.length === 0 && beiFertig) beiFertig();
      else weiter();
    },
    pausiere() {
      pausiert = true;
    },
    setzeFort() {
      if (!pausiert) return;
      pausiert = false;
      weiter();
    },
    beende() {
      beendet = true;
      for (const bild of laufend) {
        bild.onload = null;
        bild.onerror = null;
        bild.src = '';
      }
      laufend.clear();
    },
    get angefragt() {
      return zeiger;
    },
    get erledigt() {
      return erledigt;
    },
  };
}
