// Kamerafahrt-Baustein der Zug-Szene. Je Bereich gibt es { clip, rueckwaerts, fokus }:
//   clip gesetzt  → der Clip läuft als echtes Video über dem gehaltenen Filmbild,
//                   zurück der Rück-Clip (etwas schneller).
//   clip null     → weicher Zoom per transform im Standbild.
// Bei reduzierter Bewegung passiert nichts: keine Fahrt, das Feld erscheint sofort.
//
// Zwei Video-Ebenen: `video` spielt hin und hält danach sein letztes Bild, solange
// das Feld offen ist. `rueckVideo` liegt darüber, lädt in dieser Zeit den Rück-Clip
// vor und übernimmt erst, wenn sein erstes Bild läuft. So blitzt beim Schließen
// nie das Grundbild durch. Fehlt `rueckVideo`, läuft alles über `video`.
import { gleicheHerkunft } from '../herkunft.js';
import { kameraZiel } from './logik.js';

export const DAUER_HIN = 0.9;
// Der Rückweg ist kürzer: wer schließt, hat sich schon entschieden.
export const DAUER_ZURUECK = 0.55;
// Dasselbe für Clips: der Rück-Clip läuft schneller als der Hinweg.
export const TEMPO_ZURUECK = 1.5;

// Lädt ein Clip nicht in dieser Zeit an, geht es ohne ihn weiter.
export const CLIP_FRIST_MS = 6000;

// Läuft ein Clip, darf er seine Länge plus diesen Nachlauf brauchen, dann ist Schluss.
export const CLIP_NACHLAUF_MS = 2000;

// So viele Sekunden vor dem Clipende meldet die Fahrt „fast da“: dann setzt das Feld ein.
export const VOR_ENDE_S = 0.5;

export function erstelleKamera({
  gsap,
  bild,
  video,
  rueckVideo = null,
  reduziert,
  herkunft,
  clipFrist = CLIP_FRIST_MS,
  clipNachlauf = CLIP_NACHLAUF_MS,
  vorEnde = VOR_ENDE_S,
  tempoZurueck = TEMPO_ZURUECK,
  erzeugeVideo = null,
}) {
  let zoom = null;
  let loeseClip = null;
  let loeseEndbild = null;
  let laufNr = 0; // zählt Clip-Läufe; ein älterer Lauf räumt nichts mehr um
  const vorgeladen = new Map(); // Adresse → abgelöstes Videoelement (nur Metadaten)

  function stopp() {
    if (zoom) {
      const lauf = zoom;
      zoom = null;
      lauf.kill();
    }
    if (loeseClip) loeseClip();
    if (loeseEndbild) loeseEndbild();
  }

  function fahreZoom(scale, dauer) {
    return new Promise((fertig) => {
      zoom = gsap.to(bild, {
        scale,
        duration: dauer,
        ease: 'power2.inOut',
        overwrite: true,
        onComplete: fertig,
        onInterrupt: fertig,
      });
    });
  }

  /** Gleiche Adresse nicht neu setzen: ein vorgeladener Clip startet dann ohne Wartezeit. */
  function setzeQuelle(spieler, adresse) {
    if (spieler.src !== adresse) spieler.src = adresse;
  }

  /**
   * Spielt einen Clip bis zum Ende; ein Ladefehler zählt als sofort fertig.
   * Das Versprechen trägt `.fast`: erfüllt kurz vor dem Clipende (spätestens am Ende).
   */
  function spiele(spieler, adresse, { danachZeigen, tempo = 1, ab = 0, beiErstemBild = null }) {
    let meldeFast = () => {};
    const fast = new Promise((erfuellt) => (meldeFast = erfuellt));
    const lauf = new Promise((fertig) => {
      // Jeder Clip-Lauf endet genau einmal. Ein abgelöster Lauf (etwa ein spät
      // scheiterndes play()) darf den nächsten nicht mehr anfassen.
      let laeuft = true;
      const loese = () => {
        if (!laeuft) return false;
        laeuft = false;
        clearTimeout(frist);
        spieler.removeEventListener('ended', beiEnde);
        spieler.removeEventListener('error', beiFehler);
        spieler.removeEventListener('playing', beiStart);
        spieler.removeEventListener('timeupdate', beiZeit);
        loeseClip = null;
        meldeFast();
        return true;
      };
      const ende = (zeigen) => {
        if (!loese()) return;
        spieler.hidden = !zeigen;
        fertig();
      };
      const beiEnde = () => ende(danachZeigen);
      const beiFehler = () => ende(false);
      const beiZeit = () => {
        if (Number.isFinite(spieler.duration) && spieler.duration - spieler.currentTime <= vorEnde * tempo) meldeFast();
      };
      // Gesamtfrist: erst die Frist bis zum Start, ab dann Cliplänge plus Nachlauf.
      // Ein Clip, der bei langsamem Netz immer wieder stockt, hält das Feld so nicht auf.
      let frist = setTimeout(beiFehler, clipFrist);
      let gestartet = false;
      const beiStart = () => {
        // „playing“ kommt nach jedem Stocken erneut: nur das erste Mal zählt,
        // sonst begänne die Gesamtfrist immer wieder von vorn.
        if (gestartet) return;
        gestartet = true;
        clearTimeout(frist);
        const laenge =
          Number.isFinite(spieler.duration) && spieler.duration > 0 ? (Math.max(0, spieler.duration - ab) * 1000) / tempo : clipFrist;
        frist = setTimeout(beiEnde, laenge + clipNachlauf);
        if (beiErstemBild) beiErstemBild();
      };
      loeseClip = () => {
        // Abgelöst: der nächste Lauf bestimmt, was zu sehen ist.
        if (!loese()) return;
        spieler.pause();
        fertig();
      };
      spieler.addEventListener('ended', beiEnde);
      spieler.addEventListener('error', beiFehler);
      spieler.addEventListener('playing', beiStart);
      spieler.addEventListener('timeupdate', beiZeit);
      setzeQuelle(spieler, adresse);
      // Vor dem Laden gesetzt gilt die Zeit als Startstelle des Clips.
      spieler.currentTime = ab;
      // Nach dem Setzen der Quelle: ein Neuladen stellt das Tempo sonst zurück.
      spieler.defaultPlaybackRate = tempo;
      spieler.playbackRate = tempo;
      spieler.hidden = false;
      const start = spieler.play();
      if (start && start.catch) start.catch(beiFehler);
    });
    lauf.fast = fast;
    return lauf;
  }

  /** Ohne Fahrt das letzte Bild des Clips zeigen (Direktaufruf): die Lage wie nach dem Hinweg. */
  function zeigeEndbild(adresse) {
    let aktiv = true;
    const aufsEnde = () => {
      if (!aktiv || !Number.isFinite(video.duration)) return;
      video.currentTime = Math.max(0, video.duration - 0.05);
    };
    const beiFehler = () => {
      if (aktiv) video.hidden = true;
    };
    loeseEndbild = () => {
      aktiv = false;
      video.removeEventListener('loadedmetadata', aufsEnde);
      video.removeEventListener('error', beiFehler);
      loeseEndbild = null;
    };
    video.addEventListener('loadedmetadata', aufsEnde);
    video.addEventListener('error', beiFehler);
    video.preload = 'auto';
    setzeQuelle(video, adresse);
    video.pause();
    video.hidden = false;
    aufsEnde();
  }

  const clipAdresse = (pfad) => (video && pfad ? gleicheHerkunft(pfad, herkunft) : null);

  function versteckeVideos() {
    if (video) {
      video.pause();
      video.hidden = true;
    }
    if (rueckVideo) {
      rueckVideo.pause();
      rueckVideo.hidden = true;
    }
  }

  return {
    stopp,
    /** Läuft für diesen Bereich wirklich ein Clip? Sonst gilt der Zoom im Standbild. */
    hatClip(eintrag) {
      return !reduziert && Boolean(eintrag && clipAdresse(eintrag.clip));
    },
    /** Fahrt vom Grundbild zum Bereich. Das Versprechen trägt bei Clips `.fast`. */
    hin(eintrag) {
      stopp();
      if (reduziert) return Promise.resolve();
      const clip = clipAdresse(eintrag.clip);
      if (clip) {
        laufNr += 1;
        if (rueckVideo) {
          rueckVideo.pause();
          rueckVideo.hidden = true;
        }
        return spiele(video, clip, { danachZeigen: true });
      }
      const ziel = kameraZiel(eintrag.fokus);
      gsap.set(bild, { transformOrigin: ziel.transformOrigin });
      return fahreZoom(ziel.scale, DAUER_HIN);
    },
    /** Fahrt zurück zum Grundbild. */
    zurueck(eintrag) {
      stopp();
      if (reduziert) return Promise.resolve();
      if (clipAdresse(eintrag.clip)) {
        // Unter dem Clip steht wieder das unbewegte Grundbild.
        gsap.set(bild, { scale: 1 });
        const rueck = clipAdresse(eintrag.rueckwaerts);
        if (!rueck) {
          versteckeVideos();
          return Promise.resolve();
        }
        const spieler = rueckVideo || video;
        const eigene = spieler !== video;
        let ab = 0;
        if (!spieler.hidden && spieler.src === rueck) {
          // Der Rückweg läuft schon (zweites Schließen): er geht dort weiter, wo er ist.
          ab = Number.isFinite(spieler.currentTime) ? spieler.currentTime : 0;
        } else if (video.hidden) {
          // Die Hinfahrt war nie zu sehen (Clip nicht geladen): dann steht schon das
          // Grundbild, und ein Rück-Clip begänne aus dem Nichts im herangefahrenen Bild.
          versteckeVideos();
          return Promise.resolve();
        } else if (Number.isFinite(video.duration) && video.duration > 0) {
          // Wie weit war die Hinfahrt? Der Rück-Clip steigt beim selben Bild ein: wer
          // mittendrin schließt, sieht keinen Sprung ans Ende der Fahrt.
          ab = Math.min(Math.max(0, video.duration - video.currentTime), video.duration);
        }
        const ich = (laufNr += 1);
        const lauf = spiele(spieler, rueck, {
          danachZeigen: false,
          tempo: tempoZurueck,
          ab,
          // Erst wenn der Rück-Clip wirklich läuft, geht das stehende Bild des Hinwegs weg.
          beiErstemBild: eigene
            ? () => {
                video.pause();
                video.hidden = true;
              }
            : null,
        });
        // Auch wenn der Rück-Clip nicht lädt: am Ende steht das Grundbild.
        return lauf.then(() => {
          if (eigene && ich === laufNr) video.hidden = true;
        });
      }
      return fahreZoom(1, DAUER_ZURUECK);
    },
    /** Ohne Fahrt in den Endzustand (Direktaufruf, Abbau). */
    sofort(eintrag) {
      stopp();
      if (reduziert) return;
      laufNr += 1;
      const clip = eintrag ? clipAdresse(eintrag.clip) : null;
      if (clip) {
        // Mit Clip: sein letztes Bild zeigt, wo man ist; der Rückweg läuft dann wie sonst.
        if (rueckVideo) {
          rueckVideo.pause();
          rueckVideo.hidden = true;
        }
        gsap.set(bild, { scale: 1 });
        zeigeEndbild(clip);
        return;
      }
      versteckeVideos();
      if (!eintrag) {
        gsap.set(bild, { scale: 1 });
        return;
      }
      const ziel = kameraZiel(eintrag.fokus);
      gsap.set(bild, { transformOrigin: ziel.transformOrigin, scale: ziel.scale });
    },
    /**
     * Vorladen. 'metadata': leise im Hintergrund (abgelöstes Element, nur Kopfdaten).
     * 'auto': der Clip lädt im sichtbaren Spieler, solange der gerade frei ist
     * (Zeiger oder Fokus auf der Kachel).
     */
    waerme(eintrag, stufe = 'metadata') {
      if (reduziert || !eintrag) return;
      const clip = clipAdresse(eintrag.clip);
      if (!clip) return;
      if (stufe === 'auto') {
        if (!video.hidden || loeseClip || loeseEndbild) return;
        video.preload = 'auto';
        if (video.src !== clip) {
          video.src = clip;
          if (video.load) video.load();
        }
        return;
      }
      if (!erzeugeVideo || vorgeladen.has(clip)) return;
      const element = erzeugeVideo();
      element.muted = true;
      element.preload = 'metadata';
      element.src = clip;
      vorgeladen.set(clip, element);
    },
    /** Solange das Feld offen ist, lädt der Rück-Clip in seiner eigenen Ebene vor. */
    waermeRueck(eintrag) {
      if (reduziert || !rueckVideo || !eintrag) return;
      const rueck = clipAdresse(eintrag.rueckwaerts);
      if (!rueck || !rueckVideo.hidden) return;
      rueckVideo.preload = 'auto';
      if (rueckVideo.src !== rueck) {
        rueckVideo.src = rueck;
        if (rueckVideo.load) rueckVideo.load();
      }
    },
    /** Abbau: Fahrten enden, vorgeladene Elemente geben ihre Verbindung frei. */
    beende() {
      stopp();
      for (const element of vorgeladen.values()) {
        element.removeAttribute('src');
        if (element.load) element.load();
      }
      vorgeladen.clear();
    },
  };
}
