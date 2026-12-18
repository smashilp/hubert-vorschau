// Karriere: Team-Fächer. Ohne JavaScript und bei reduzierter Bewegung stehen
// die Fotos als Reihe. Desktop: Die Fotos liegen als Stapel und öffnen sich beim
// Scrollen zum Fächer (rückwärts faltet er wieder); ein gewähltes Foto hebt
// sich (Klick, Eingabe- oder Leertaste; Escape legt es zurück). Handy: Fotofolge,
// jedes Foto fährt einmal von seiner Seite herein.
import { DA_KLASSE, SOFORT_KLASSE, einmalImBild } from './gleis.js';

export const BEREIT_KLASSE = 'faecher-bereit';
export const FOLGE_KLASSE = 'faecher--folge';
export const GEWAEHLT_KLASSE = 'ist-gewaehlt';

const versatz = (index, anzahl) => index - (anzahl - 1) / 2;

/** Lage im geschlossenen Stapel: fast deckungsgleich, leicht verdreht. */
export const stapelLage = (index, anzahl) => {
  const v = versatz(index, anzahl);
  return { xPercent: v * 4, yPercent: 0, rotation: v * -2 };
};

/** Lage im offenen Fächer: seitlich auseinander, außen tiefer und stärker geneigt. */
export const faecherLage = (index, anzahl) => {
  const v = versatz(index, anzahl);
  return { xPercent: v * 66, yPercent: Math.abs(v) * 7, rotation: v * 6 };
};

export function init(element, { gsap, ScrollTrigger, umgebung }) {
  if (umgebung.reduziert) return {};
  const karten = Array.from(element.querySelectorAll('[data-faecher-karte]'));
  if (!karten.length) return {};

  if (umgebung.mobil) {
    const zeige = (karte, sofort) => {
      if (sofort) karte.classList.add(SOFORT_KLASSE);
      karte.classList.add(DA_KLASSE);
    };
    const ausloeser = einmalImBild(ScrollTrigger, karten, 'top 85%', zeige);
    element.classList.add(BEREIT_KLASSE, FOLGE_KLASSE);
    return {
      zerstoere() {
        ausloeser.forEach((trigger) => trigger.kill());
        element.classList.remove(BEREIT_KLASSE, FOLGE_KLASSE);
        karten.forEach((karte) => karte.classList.remove(DA_KLASSE, SOFORT_KLASSE));
      },
    };
  }

  const wahlen = karten.map((karte) => karte.querySelector('[data-faecher-wahl]')).filter(Boolean);
  const waehle = (ziel) => {
    karten.forEach((karte, index) => {
      const an = wahlen[index] === ziel && !karte.classList.contains(GEWAEHLT_KLASSE);
      if (an) karte.classList.add(GEWAEHLT_KLASSE);
      else karte.classList.remove(GEWAEHLT_KLASSE);
      if (wahlen[index]) wahlen[index].setAttribute('aria-pressed', an ? 'true' : 'false');
    });
  };
  const beiKlick = (ereignis) => waehle(ereignis.currentTarget);
  const beiTaste = (ereignis) => {
    if (ereignis.key === 'Enter' || ereignis.key === ' ') {
      ereignis.preventDefault();
      waehle(ereignis.currentTarget);
    } else if (ereignis.key === 'Escape') waehle(null);
  };
  for (const wahl of wahlen) {
    wahl.setAttribute('role', 'button');
    wahl.setAttribute('tabindex', '0');
    wahl.setAttribute('aria-pressed', 'false');
    wahl.addEventListener('click', beiKlick);
    wahl.addEventListener('keydown', beiTaste);
  }

  const kontext = gsap.context(() => {
    karten.forEach((karte, index) => {
      gsap.fromTo(karte, stapelLage(index, karten.length), {
        ...faecherLage(index, karten.length),
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top 88%', end: 'top 34%', scrub: 0.5 },
      });
    });
  }, element);

  element.classList.add(BEREIT_KLASSE);

  return {
    zerstoere() {
      for (const wahl of wahlen) {
        wahl.removeEventListener('click', beiKlick);
        wahl.removeEventListener('keydown', beiTaste);
        wahl.removeAttribute('role');
        wahl.removeAttribute('tabindex');
        wahl.removeAttribute('aria-pressed');
      }
      kontext.revert();
      element.classList.remove(BEREIT_KLASSE);
      karten.forEach((karte) => karte.classList.remove(GEWAEHLT_KLASSE));
    },
  };
}
