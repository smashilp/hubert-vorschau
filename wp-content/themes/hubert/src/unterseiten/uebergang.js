// Seitenübergang: linearer Magenta-Verschluss zwischen eigenen Seiten
// (Startseite und Unterseiten).
// Browser mit View Transitions zwischen Dokumenten machen das allein per CSS
// (uebergang.css, @view-transition). Für alle anderen schließt dieses Modul
// den Verschluss vor dem Wechsel; das Öffnen auf der Zielseite stößt sofort.js an.
// Reduzierte Bewegung: direkter Wechsel. Zurück/Vorwärts: nie verdeckt.
import { istSeitenwechsel } from './uebergang-logik.js';

export const ZU_KLASSE = 'uebergang-zu';
export const AUF_KLASSE = 'uebergang-auf';
// Läuft die Animation nicht (verdeckter Tab, fehlendes CSS), wechselt die Seite nach dieser Zeit trotzdem.
export const NOTFALL_MS = 700;
// Kommt der Wechsel nicht zustande (Stopp, Netzfehler, Antwort ohne Seite), gibt der Verschluss
// die Seite wieder frei: gerechnet ab dem Klick, damit sie nie länger als gut eine Sekunde zu ist.
export const FREIGABE_MS = 1200;

export function init(element, { umgebung }) {
  const wurzel = document.documentElement;
  const nativ = 'CSSViewTransitionRule' in window;
  let timer = 0;
  let freigabe = 0;
  let unterwegs = false;

  const raeumeAuf = () => {
    window.clearTimeout(timer);
    window.clearTimeout(freigabe);
    unterwegs = false;
    wurzel.classList.remove(ZU_KLASSE, AUF_KLASSE);
  };

  const beiEnde = (ereignis) => {
    if (ereignis.animationName === 'verschluss-auf') wurzel.classList.remove(AUF_KLASSE);
  };

  // Seite kommt aus dem Zwischenspeicher zurück (Zurück/Vorwärts): Verschluss weg.
  const beiZeigen = (ereignis) => {
    if (ereignis.persisted) raeumeAuf();
  };

  const beiKlick = (ereignis) => {
    if (nativ || umgebung.reduziert || unterwegs) return;
    const verweis = ereignis.target && ereignis.target.closest ? ereignis.target.closest('a[href]') : null;
    if (!verweis) return;
    const wechsel = istSeitenwechsel(
      {
        href: verweis.getAttribute('href'),
        ziel: verweis.getAttribute('target'),
        download: verweis.hasAttribute('download'),
        taste: ereignis.button,
        zusatztaste: ereignis.metaKey || ereignis.ctrlKey || ereignis.shiftKey || ereignis.altKey,
        verhindert: ereignis.defaultPrevented,
      },
      window.location.href,
    );
    if (!wechsel) return;
    ereignis.preventDefault();
    unterwegs = true;
    // Ein offenes Vollbildmenü läge über dem Verschluss: erst schließen.
    const offenesMenue = document.querySelector('dialog[open]');
    if (offenesMenue) offenesMenue.close();
    const adresse = verweis.href;
    let gegangen = false;
    const geh = () => {
      if (gegangen) return;
      gegangen = true;
      window.clearTimeout(timer);
      window.location.assign(adresse);
    };
    const beiZu = (ende) => {
      if (ende.animationName !== 'verschluss-zu') return;
      element.removeEventListener('animationend', beiZu);
      geh();
    };
    element.addEventListener('animationend', beiZu);
    // Läuft die Animation nicht (verdeckter Tab, fehlendes CSS), geht es trotzdem weiter.
    timer = window.setTimeout(geh, NOTFALL_MS);
    freigabe = window.setTimeout(() => {
      element.removeEventListener('animationend', beiZu);
      raeumeAuf();
    }, FREIGABE_MS);
    wurzel.classList.remove(AUF_KLASSE);
    wurzel.classList.add(ZU_KLASSE);
  };

  element.addEventListener('animationend', beiEnde);
  window.addEventListener('pageshow', beiZeigen);
  document.addEventListener('click', beiKlick);

  return {
    zerstoere() {
      element.removeEventListener('animationend', beiEnde);
      window.removeEventListener('pageshow', beiZeigen);
      document.removeEventListener('click', beiKlick);
      raeumeAuf();
    },
  };
}
