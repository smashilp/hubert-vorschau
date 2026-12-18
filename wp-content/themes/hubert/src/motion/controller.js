// Der eine Bewegungs-Controller des Themes (E03): Er kennt alle Abschnitte mit
// `data-hubert-abschnitt`, ruft je Abschnitt init und destroy, baut bei einem
// Wechsel der Umgebung (Handy/Desktop, reduzierte Bewegung) neu auf, pausiert
// bei verdecktem Tab und ist die einzige Stelle, die ScrollTrigger anfasst.
//
// Alles, was von außen kommt (gsap, ScrollTrigger, window, document), wird
// hereingereicht. So läuft der Controller auch im Test ohne Browser.

export const MOBIL_ABFRAGE = '(max-width: 767px)';
export const REDUZIERT_ABFRAGE = '(prefers-reduced-motion: reduce)';
export const BEWEGUNG_KLASSE = 'bewegung-an';

export function erstelleController({
  gsap,
  ScrollTrigger,
  fenster,
  dokument,
  abschnitte = {},
  warteAufLeerlauf = () => Promise.resolve(),
  melde = () => {},
}) {
  const laufende = new Map(); // Element → { name, instanz, abgebrochen }
  const mobil = fenster.matchMedia(MOBIL_ABFRAGE);
  const reduziert = fenster.matchMedia(REDUZIERT_ABFRAGE);
  let gestartet = false;
  let verdeckt = false;
  let auffrischung = 0;

  const umgebung = () => ({ mobil: mobil.matches, reduziert: reduziert.matches });

  function frischeAuf() {
    fenster.clearTimeout(auffrischung);
    auffrischung = fenster.setTimeout(() => ScrollTrigger.refresh(), 120);
  }

  /**
   * Ruft init. Wirft der Aufbau mittendrin, hat er vielleicht schon Auslöser angelegt;
   * die gehören niemandem mehr und würden weiterlaufen (auch bei „Bewegung reduzieren“,
   * weil kein Abbau sie kennt). Alles, was während dieses Aufrufs neu dazukam, wird entfernt.
   * Das gilt für den Teil von init, der sofort läuft; währenddessen baut kein anderer Abschnitt.
   */
  function baueAuf(modul, element, lauf) {
    const vorher = new Set(ScrollTrigger.getAll());
    try {
      return modul.init(element, { gsap, ScrollTrigger, umgebung: umgebung(), abgebrochen: () => lauf.abgebrochen });
    } catch (fehler) {
      for (const trigger of ScrollTrigger.getAll()) {
        if (vorher.has(trigger)) continue;
        const animation = trigger.animation;
        trigger.kill(true);
        if (animation && animation.revert) animation.revert();
      }
      throw fehler;
    }
  }

  async function initAbschnitt(element) {
    const name = element.dataset.hubertAbschnitt;
    const eintrag = abschnitte[name];
    if (!eintrag || laufende.has(element)) return;

    const lauf = { name, instanz: null, abgebrochen: false };
    laufende.set(element, lauf);
    delete element.dataset.hubertFehler;
    try {
      if (eintrag.nachLcp) await warteAufLeerlauf(element);
      if (lauf.abgebrochen) return;
      const modul = await eintrag.lade();
      if (lauf.abgebrochen) return;
      const instanz = (await baueAuf(modul, element, lauf)) || {};
      if (lauf.abgebrochen) {
        if (instanz.zerstoere) instanz.zerstoere();
        return;
      }
      lauf.instanz = instanz;
      if (verdeckt && instanz.pausiere) instanz.pausiere();
      frischeAuf();
    } catch (fehler) {
      // Ein Fehler in einem Abschnitt lässt den Inhalt stehen und stört die anderen nicht.
      // Scheitert ein schon abgebrochener Lauf, gehört der Eintrag längst einem neuen.
      if (laufende.get(element) !== lauf) return;
      laufende.delete(element);
      element.dataset.hubertFehler = name;
      melde(name, fehler);
    }
  }

  function zerstoereAbschnitt(element) {
    const lauf = laufende.get(element);
    if (!lauf) return;
    lauf.abgebrochen = true;
    laufende.delete(element);
    // Ein Abbau, der wirft, darf weder die anderen Abschnitte noch den Neuaufbau aufhalten.
    try {
      if (lauf.instanz && lauf.instanz.zerstoere) lauf.instanz.zerstoere();
    } catch (fehler) {
      melde(lauf.name, fehler);
    }
  }

  function alleElemente() {
    return Array.from(dokument.querySelectorAll('[data-hubert-abschnitt]'));
  }

  function bauNeu() {
    for (const element of Array.from(laufende.keys())) zerstoereAbschnitt(element);
    // Pins und Strecken in Seitenreihenfolge anlegen (performance-budgets.md 4).
    for (const element of alleElemente()) initAbschnitt(element);
  }

  function beiSichtbarkeit() {
    verdeckt = dokument.visibilityState === 'hidden';
    if (verdeckt) gsap.globalTimeline.pause();
    else gsap.globalTimeline.resume();
    for (const lauf of laufende.values()) {
      const instanz = lauf.instanz;
      if (!instanz) continue;
      if (verdeckt && instanz.pausiere) instanz.pausiere();
      if (!verdeckt && instanz.setzeFort) instanz.setzeFort();
    }
  }

  return {
    starte() {
      if (gestartet) return;
      gestartet = true;
      // Erst jetzt gilt der Filmmodus im CSS: fehlt oder scheitert dieses Skript,
      // bleibt die Seite normaler Seitenfluss mit sichtbarem Wegweiser.
      if (dokument.documentElement) dokument.documentElement.classList.add(BEWEGUNG_KLASSE);
      ScrollTrigger.config({ ignoreMobileResize: true });
      mobil.addEventListener('change', bauNeu);
      reduziert.addEventListener('change', bauNeu);
      fenster.addEventListener('resize', frischeAuf, { passive: true });
      dokument.addEventListener('visibilitychange', beiSichtbarkeit);
      if (dokument.fonts && dokument.fonts.ready) dokument.fonts.ready.then(frischeAuf);
      bauNeu();
      beiSichtbarkeit();
    },
    initAbschnitt,
    zerstoereAbschnitt,
    zerstoere() {
      if (!gestartet) return;
      gestartet = false;
      if (dokument.documentElement) dokument.documentElement.classList.remove(BEWEGUNG_KLASSE);
      fenster.clearTimeout(auffrischung);
      mobil.removeEventListener('change', bauNeu);
      reduziert.removeEventListener('change', bauNeu);
      fenster.removeEventListener('resize', frischeAuf);
      dokument.removeEventListener('visibilitychange', beiSichtbarkeit);
      for (const element of Array.from(laufende.keys())) zerstoereAbschnitt(element);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    },
    get aktive() {
      return Array.from(laufende.values(), (lauf) => lauf.name);
    },
  };
}
