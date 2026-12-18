// Schlussfahrt (T-024, Nachtrag des Eigentümers: „soll einfach dauerhaft laufen, ohne dass man
// scrollen muss“): die Fahrt über die Gleise ist eine nahtlose Videoschleife, die von selbst läuft.
//
// Das Video hat im Markup keine Quelle. Erst wenn der Abschnitt näher rückt (eine Fensterhöhe
// Vorlauf), setzt dieses Skript die Quellen; gespielt wird nur im Bild und bei sichtbarem Tab.
// Wegen WCAG 2.2.2 (Bewegung über fünf Sekunden) gibt es einen Knopf zum Anhalten und Abspielen.
// Bei reduzierter Bewegung, Datensparen und ohne JavaScript bleibt das Standbild stehen.
import { TEXT_ABSPIELEN, TEXT_ANHALTEN, VORLAUF, sollLaufen, videoErlaubt, videoQuellen } from '../scrollfilm/schluss-logik.js';

export function init(element, { umgebung }) {
  const netz = (typeof navigator !== 'undefined' && navigator.connection) || {};
  if (!videoErlaubt({ reduzierteBewegung: umgebung.reduziert, saveData: netz.saveData, effectiveType: netz.effectiveType })) return {};

  const video = element.querySelector('[data-schluss-video]');
  const knopf = element.querySelector('[data-schluss-pause]');
  if (!video) throw new Error('Schlussfahrt: Video fehlt');
  const quellen = videoQuellen(
    { webm: video.dataset.webm, mp4: video.dataset.mp4, webmMobil: video.dataset.webmMobil, mp4Mobil: video.dataset.mp4Mobil },
    { mobil: umgebung.mobil, basis: document.baseURI },
  );
  if (quellen.length === 0) throw new Error('Schlussfahrt: Video muss von derselben Herkunft kommen');

  let geladen = false;
  let nah = false;
  let imBild = false;
  let verdeckt = false;
  let angehalten = false;

  function lade() {
    if (geladen) return;
    geladen = true;
    for (const quelle of quellen) {
      const knoten = document.createElement('source');
      knoten.src = quelle.adresse;
      knoten.type = quelle.typ;
      video.appendChild(knoten);
    }
    video.muted = true;
    video.load();
    if (knopf) knopf.hidden = false;
  }

  function zeigeKnopf() {
    if (!knopf) return;
    knopf.setAttribute('aria-pressed', String(angehalten));
    knopf.textContent = angehalten ? TEXT_ABSPIELEN : TEXT_ANHALTEN;
  }

  function steuere() {
    if (nah) lade();
    if (!geladen) return;
    if (sollLaufen({ imBild, verdeckt, angehalten })) {
      const lauf = video.play();
      // Verweigert der Browser das Abspielen (Stromsparen, Sperre für Selbstlauf), bleibt das Standbild.
      // Der Knopf zeigt dann ehrlich „Film abspielen“: ein Klick darauf ist die Geste, die der Browser verlangt.
      // Ein bloßer Abbruch (pause() kam dem Start zuvor) ist kein Verweigern.
      if (lauf && lauf.catch) {
        lauf.catch((grund) => {
          if (!grund || grund.name !== 'NotAllowedError' || angehalten) return;
          angehalten = true;
          zeigeKnopf();
        });
      }
    } else video.pause();
  }

  const beiLauf = () => {
    element.classList.add('schluss--laeuft');
    element.classList.remove('schluss--angehalten');
  };
  const beiPause = () => {
    element.classList.remove('schluss--laeuft');
    // Von Hand angehalten: das stehende Videobild bleibt zu sehen, statt aufs Standbild zu springen.
    element.classList.toggle('schluss--angehalten', angehalten);
  };
  const beiKlick = () => {
    angehalten = !angehalten;
    zeigeKnopf();
    steuere();
  };
  // Lädt das Video nicht, bleibt das Standbild; der Knopf hätte dann nichts zu steuern.
  const beiFehler = () => {
    if (video.networkState !== 3) return; // 3 = keine Quelle brauchbar
    if (knopf) knopf.hidden = true;
    element.classList.remove('schluss--laeuft', 'schluss--angehalten');
  };

  video.addEventListener('playing', beiLauf);
  video.addEventListener('pause', beiPause);
  video.addEventListener('error', beiFehler, true);
  if (knopf) knopf.addEventListener('click', beiKlick);

  const naehe = new IntersectionObserver(
    (eintraege) => {
      nah = nah || eintraege.some((eintrag) => eintrag.isIntersecting);
      steuere();
    },
    { rootMargin: `${VORLAUF * 100}% 0px ${VORLAUF * 100}% 0px` },
  );
  const sicht = new IntersectionObserver((eintraege) => {
    imBild = eintraege[eintraege.length - 1].isIntersecting;
    steuere();
  });
  naehe.observe(element);
  sicht.observe(element);

  return {
    pausiere() {
      verdeckt = true;
      steuere();
    },
    setzeFort() {
      verdeckt = false;
      steuere();
    },
    zerstoere() {
      naehe.disconnect();
      sicht.disconnect();
      video.removeEventListener('playing', beiLauf);
      video.removeEventListener('pause', beiPause);
      video.removeEventListener('error', beiFehler, true);
      if (knopf) {
        knopf.removeEventListener('click', beiKlick);
        knopf.hidden = true;
        knopf.setAttribute('aria-pressed', 'false');
        knopf.textContent = TEXT_ANHALTEN;
      }
      video.pause();
      // Quellen wieder entfernen: nach einem Neuaufbau (Handy/Desktop) kommt die passende Fassung.
      while (video.firstChild) video.removeChild(video.firstChild);
      if (geladen) video.load();
      element.classList.remove('schluss--laeuft', 'schluss--angehalten');
    },
  };
}
