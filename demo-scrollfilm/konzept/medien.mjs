// T-029: Alle Bild- und Videoplätze der Konzept-Prototypen, je Platz eine Kennung.
// Ein Platz ohne Datei wird als gestalteter Platzhalter gebaut (reines CSS, keine Bilddatei) und steht
// in der Material-Wunschliste (docs/Hubert-Material-Wunschliste.md und .csv, erzeugt von baue.mjs).
//
// Material einsetzen (späteres Ticket, ohne Handarbeit im HTML):
//   Foto:  am Platz  foto: '<Name aus BILDER in daten.mjs>'  eintragen (Datei liegt in demo-scrollfilm/seiten/bilder)
//   Video: am Platz  video: { datei: '<Pfad ab demo-scrollfilm/>', poster: '<Name aus BILDER>' }  eintragen
//   dann  node demo-scrollfilm/konzept/baue.mjs  ausführen. Der Platz verschwindet aus der Wunschliste.
//
// Felder: seite (Kürzel), art (foto | video), format (Seitenverhältnis), rolle (buehne = volle Breite,
// gross = halbe Breite und mehr, kachel = Kachel oder Streifen), motiv (was zu sehen sein soll),
// laenge (nur Video), foto (vorhandenes Foto: bei art foto ist der Platz damit belegt, bei art video
// dient es als Standbild, bis das Video da ist).

export const SEITENNAMEN = {
  GLEIS: 'Leistung Gleisbau',
  RM800: 'Maschine RM 800 Super 3S',
  SFS: 'Projekt SFS 1733 Fulda-Würzburg',
  KARR: 'Karriere',
  MASCH: 'Stelle Gleisbaumaschinist',
};

// Mindestbreite je Rolle (Pixel, lange Kante bei Querformat); die Höhe folgt aus dem Format.
export const MINDESTBREITE = { buehne: 2560, gross: 1920, kachel: 1280 };

const f = (seite, format, rolle, motiv, mehr = {}) => ({ seite, art: 'foto', format, rolle, motiv, ...mehr });
const v = (seite, format, rolle, laenge, motiv, mehr = {}) => ({ seite, art: 'video', format, rolle, laenge, motiv, ...mehr });

export const MEDIEN = {
  // ---------- Leistung Gleisbau ----------
  'V-GLEIS-01': v('GLEIS', '16:9', 'buehne', '10 bis 20 s, Schleife, ohne Ton', 'Video: Gleisbauer bei der Arbeit am Gleis, ruhige Kamerafahrt entlang der Schiene', { video: { datei: 'assets/konzept/gleisbauer-am-gleis-schleife.mp4', poster: 'gleisbauerAmGleisSchleifeStandbild' } }),
  'F-GLEIS-01': f('GLEIS', '4:5', 'gross', 'Foto: Gleisbauer bei der Arbeit unter der Maschine, Hochformat', { foto: 'unterMaschine' }),
  'F-GLEIS-02': f('GLEIS', '3:2', 'gross', 'Foto: Kolonne beim Gleisumbau, Totale mit Maschine und Mannschaft', { foto: 'bauzugDaemmerungWierenWrestedt' }),
  'F-GLEIS-03': f('GLEIS', '4:5', 'gross', 'Foto: Maschinen im Fließbandverfahren, Hochformat', { foto: 'bls' }),
  'F-GLEIS-04': f('GLEIS', '4:5', 'gross', 'Foto: Kran hebt ein Gleisjoch oder ein Weichenteil ein, Hochformat', { foto: 'kran' }),
  'F-GLEIS-05': f('GLEIS', '4:5', 'gross', 'Foto: Bahnübergang im Umbau, Hochformat'),
  'F-GLEIS-06': f('GLEIS', '16:9', 'buehne', 'Foto: gesperrtes Gleis vor Arbeitsbeginn, Vermessung am Gleis'),
  'F-GLEIS-07': f('GLEIS', '16:9', 'buehne', 'Foto: Räumkette hebt den Schotter aus, nah, von der Seite', { foto: 'raeumketteSchotterNah' }),
  'V-GLEIS-02': v('GLEIS', '16:9', 'buehne', '8 bis 15 s, Schleife, ohne Ton', 'Video: Bettungsreinigungsmaschine arbeitet, Schotter läuft über die Siebe', { video: { datei: 'assets/konzept/raeumkette-schotter-schleife.mp4', poster: 'raeumketteSchotterSchleifeStandbild' } }),
  'F-GLEIS-08': f('GLEIS', '16:9', 'buehne', 'Foto: Materialförderwagen in langer Reihe', { foto: 'mfsReihe' }),
  'F-GLEIS-09': f('GLEIS', '16:9', 'buehne', 'Foto: gereinigter Schotter fällt zurück ins Gleis, das Gleis wird abgesenkt', { foto: 'schotterEinbauHinterMaschine' }),
  'F-GLEIS-10': f('GLEIS', '16:9', 'buehne', 'Foto: Stopfmaschine im Gleis', { foto: 'stopfexpress' }),
  'F-GLEIS-11': f('GLEIS', '16:9', 'buehne', 'Foto: Schotterpflug profiliert die Bettung', { foto: 'ssp' }),
  'F-GLEIS-12': f('GLEIS', '16:9', 'buehne', 'Foto: Schweißer verschweißt die Schienen, Funken, gern bei Nacht', { foto: 'folgeSchweisserFunkenStandbild', folge: 'schweisser-funken' }),
  'F-GLEIS-13': f('GLEIS', '16:9', 'buehne', 'Foto: Gleisbett vor der Bettungsreinigung, verschmutzter Schotter; gleicher Standpunkt wie F-GLEIS-14'),
  'F-GLEIS-14': f('GLEIS', '16:9', 'buehne', 'Foto: dasselbe Gleisbett nach der Bettungsreinigung; gleicher Standpunkt wie F-GLEIS-13'),
  'F-GLEIS-15': f('GLEIS', '4:3', 'kachel', 'Foto: Maschinen der Bettungsreinigung und Planumsverbesserung als Gruppe'),
  'F-GLEIS-16': f('GLEIS', '4:3', 'kachel', 'Foto: Stopf- und Messmaschinen als Gruppe'),
  'V-GLEIS-03': v('GLEIS', '21:9', 'buehne', '10 bis 20 s, Schleife, ohne Ton', 'Video: Fahrt über das fertige Gleis, Blick nach vorn', { foto: 'gleisblick' }),
  'F-GLEIS-17': f('GLEIS', '3:2', 'gross', 'Foto: Arbeiten auf freier Strecke oder im Bahnhof', { foto: 'bauzugKilometertafel' }),
  'F-GLEIS-18': f('GLEIS', '4:5', 'kachel', 'Foto: Gleisbau im Tunnel einer U-Bahn oder an einer Straßenbahn'),
  'F-GLEIS-19': f('GLEIS', '4:5', 'kachel', 'Foto: Bahnübergang mit neuer Überwegskonstruktion'),
  'F-GLEIS-20': f('GLEIS', '4:5', 'kachel', 'Foto: Rangieranlage mit Gleisbremse oder Prellbock'),
  'F-GLEIS-21': f('GLEIS', '3:2', 'gross', 'Foto: Gleisanschluss eines Werks oder Geländes'),
  'F-GLEIS-22': f('GLEIS', '21:9', 'buehne', 'Foto: Gleisbauer arbeiten an der Schiene, nah', { foto: 'schiene' }),

  // ---------- Maschine RM 800 Super 3S ----------
  'V-RM800-01': v('RM800', '16:9', 'buehne', '10 bis 20 s, Schleife, ohne Ton', 'Video: RM 800 Super 3S fährt langsam durchs Bild, von der Seite', { foto: 'rm800Seitenansicht' }),
  'F-RM800-01': f('RM800', '32:9', 'buehne', 'Foto: die ganze Maschine von der Seite, als Panorama zusammengesetzt, mindestens 5120 Pixel breit'),
  'F-RM800-02': f('RM800', '3:2', 'kachel', 'Foto: Aushubeinheit im Schotter', { foto: 'aushub' }),
  'F-RM800-03': f('RM800', '3:2', 'kachel', 'Foto: Seitenansicht mit Schriftzug', { foto: 'rm800Super3sSchriftzug' }),
  'V-RM800-02': v('RM800', '21:9', 'buehne', '15 bis 30 s, Schleife, ohne Ton', 'Video: Maschine im Einsatz bei Nacht oder Dämmerung, Drohne oder Stativ, Totale', { foto: 'rm800FeldTotale' }),
  'F-RM800-04': f('RM800', '4:3', 'gross', 'Foto: Hebeeinrichtung hebt das Gleis an'),
  'F-RM800-05': f('RM800', '4:3', 'gross', 'Foto: Räumkette unter dem Gleis, nah'),
  'F-RM800-06': f('RM800', '4:3', 'gross', 'Foto: Siebanlage im Siebwagen'),
  'F-RM800-07': f('RM800', '4:3', 'gross', 'Foto: Abraumförderband vorn am Antriebswagen'),
  'F-RM800-08': f('RM800', '4:3', 'gross', 'Foto: gereinigter Schotter wird hinter der Räumkette eingebaut'),
  'F-RM800-09': f('RM800', '4:3', 'gross', 'Foto: Führerstand des Tank- und Messwagens mit Messanzeigen'),
  'F-RM800-10': f('RM800', '4:5', 'gross', 'Foto: Blick an der Maschine entlang, Hochformat'),
  'F-RM800-11': f('RM800', '4:5', 'gross', 'Foto: Kabine mit Führerstand, Hochformat', { foto: 'folgeFuehrerstandStandbild', folge: 'fuehrerstand' }),
  'F-RM800-12': f('RM800', '4:5', 'gross', 'Foto: Förderbänder und Schotterspeicher, Hochformat', { foto: 'bauzugDrehgestell' }),

  // ---------- Projekt SFS 1733 ----------
  'F-SFS-01': f('SFS', '16:9', 'buehne', 'Foto: Bauzug auf der Schnellfahrstrecke, Totale mit Landschaft'),
  'F-SFS-02': f('SFS', '4:3', 'gross', 'Foto: Streckenabschnitt bei Fulda'),
  'F-SFS-03': f('SFS', '4:3', 'gross', 'Foto: Tunnelportal im Abschnitt'),
  'F-SFS-04': f('SFS', '4:3', 'gross', 'Foto: Streckenabschnitt bei Würzburg'),
  'V-SFS-01': v('SFS', '16:9', 'buehne', '15 bis 30 s, Schleife, ohne Ton', 'Video: Flug oder Fahrt entlang des Bauzugs auf der Strecke'),
  'F-SFS-05': f('SFS', '16:9', 'buehne', 'Foto: Gleis im Abschnitt vor der Erneuerung; gleicher Standpunkt wie F-SFS-06'),
  'F-SFS-06': f('SFS', '16:9', 'buehne', 'Foto: dasselbe Gleis nach der Erneuerung; gleicher Standpunkt wie F-SFS-05'),
  'F-SFS-07': f('SFS', '3:2', 'gross', 'Foto: Bettungsreinigungsmaschine', { foto: 'rm800' }),
  'F-SFS-08': f('SFS', '3:2', 'gross', 'Foto: Materialförderwagen auf dieser Baustelle'),
  'F-SFS-09': f('SFS', '3:2', 'gross', 'Foto: Auswechseln von Gleis oder Weichen auf dieser Baustelle'),
  'F-SFS-10': f('SFS', '3:2', 'gross', 'Foto: Stopfmaschine auf dieser Baustelle'),
  'F-SFS-11': f('SFS', '3:2', 'kachel', 'Foto von der Baustelle: Bauzug im Tunnel'),
  'F-SFS-12': f('SFS', '4:5', 'kachel', 'Foto von der Baustelle: Mannschaft am Gleis, Hochformat'),
  'F-SFS-13': f('SFS', '3:2', 'kachel', 'Foto von der Baustelle: Weichenerneuerung'),
  'F-SFS-14': f('SFS', '3:2', 'kachel', 'Foto von der Baustelle: Maschinen im Einsatz'),
  'F-SFS-15': f('SFS', '4:5', 'kachel', 'Foto von der Baustelle: fertiges Gleis, Hochformat'),

  // ---------- Karriere ----------
  'V-KARR-01': v('KARR', '16:9', 'buehne', '10 bis 20 s, Schleife, ohne Ton', 'Video: Kollegen bei der Arbeit an der Maschine', { video: { datei: 'assets/konzept/kolonne-an-der-maschine-schleife.mp4', poster: 'kolonneAnDerMaschineSchleifeStandbild' } }),
  'F-KARR-01': f('KARR', '1:1', 'gross', 'Foto: Kollegen neben der Maschine', { foto: 'dreiNeben' }),
  'F-KARR-02': f('KARR', '4:5', 'gross', 'Foto: Blick auf den Hauptsitz in Nürnberg oder den Bauhof in Fürth', { foto: 'firmengebaeudeJhubertLogo' }),
  'F-KARR-03': f('KARR', '3:2', 'gross', 'Foto: Mannschaftsbild auf der Baustelle', { foto: 'folgeTrennschleifenFunkenStandbild', folge: 'trennschleifen-funken' }),
  'F-KARR-04': f('KARR', '16:9', 'buehne', 'Foto: Arbeitsplatz am Gleis', { foto: 'funken' }),
  'F-KARR-05': f('KARR', '16:9', 'buehne', 'Foto: Arbeitsplatz auf der Maschine', { foto: 'fahrstand' }),
  'F-KARR-06': f('KARR', '16:9', 'buehne', 'Foto: Arbeitsplatz in Werkstatt und Leitung', { foto: 'drehgestell' }),
  'F-KARR-07': f('KARR', '4:5', 'gross', 'Foto: Arbeitsschutz, Kollege mit Schutzausrüstung, Hochformat', { foto: 'arbeitsschutzHelmGehoerschutz' }),
  'F-KARR-08': f('KARR', '4:5', 'gross', 'Foto: Schulung oder Unterweisung, Hochformat'),
  'F-KARR-09': f('KARR', '4:5', 'gross', 'Foto: Kollege an moderner Maschinentechnik, Hochformat', { foto: 'hydraulikZweiwegebaggerHochformat' }),
  'F-KARR-10': f('KARR', '4:5', 'gross', 'Foto: Mannschaft arbeitet zusammen, Hochformat', { foto: 'kolonneGemeinsamSchnee' }),
  'V-KARR-02': v('KARR', '16:9', 'buehne', '30 bis 60 s, mit Ton und Untertiteln', 'Video: Mitarbeiter erzählen von ihrer Arbeit im Gleisbau', { video: { ton: true, untertitel: 'assets/konzept/interview-dieter.vtt', datei: 'assets/konzept/interview-dieter.mp4', poster: 'interviewDieterStandbild' } }),
  'F-KARR-11': f('KARR', '21:9', 'buehne', 'Foto: Gleisbauer mit Vorschlaghammer', { foto: 'mannschaftAmGleisSchnee' }),
  'F-KARR-12': f('KARR', '3:2', 'kachel', 'Foto: Auszubildende in der Werkstatt', { foto: 'werkstattJungerMitarbeiter' }),
  'F-KARR-13': f('KARR', '4:5', 'kachel', 'Foto: Ausbilder erklärt an der Maschine, Hochformat', { foto: 'einweisungLaptopZweiwegebagger' }),
  'F-KARR-14': f('KARR', '3:2', 'kachel', 'Foto: Weiterbildung, Kollege im Fahrstand'),
  'F-KARR-15': f('KARR', '3:2', 'kachel', 'Foto: Werkstatt in Fürth', { foto: 'werkstatthalleZweiwegebagger' }),

  // ---------- Stelle Gleisbaumaschinist ----------
  'V-MASCH-01': v('MASCH', '16:9', 'buehne', '10 bis 20 s, Schleife, ohne Ton', 'Video: Maschinist an der Gleisbaumaschine', { foto: 'drehgestellQuer' }),
  'F-MASCH-01': f('MASCH', '4:5', 'gross', 'Foto: Maschinist im Fahrstand', { foto: 'fahrstand' }),
  'F-MASCH-02': f('MASCH', '4:5', 'gross', 'Foto: Wartung an der Maschine, Hochformat', { foto: 'wartungMotorHochformat' }),
  'F-MASCH-03': f('MASCH', '4:5', 'gross', 'Foto: Messarbeiten am Gleis, Hochformat'),
  'F-MASCH-04': f('MASCH', '21:9', 'buehne', 'Foto: Stopfmaschine von vorn', { foto: 'unimat08' }),
  'F-MASCH-05': f('MASCH', '1:1', 'gross', 'Foto: Maschine wird in Betrieb genommen, Kontrollgang', { foto: 'folgeKontrollgangStandbild', folge: 'kontrollgang' }),
  'F-MASCH-06': f('MASCH', '1:1', 'gross', 'Foto: Maschinist führt die Maschine, Blick über die Schulter'),
  'F-MASCH-07': f('MASCH', '1:1', 'gross', 'Foto: Messanzeige oder Messschrieb im Fahrstand'),
  'F-MASCH-08': f('MASCH', '1:1', 'gross', 'Foto: Maschinist prüft ein Bauteil', { foto: 'kolbenPruefenWerkstatt' }),
  'F-MASCH-09': f('MASCH', '1:1', 'gross', 'Foto: Reparatur an der Maschine, Werkzeug in der Hand', { foto: 'maulschluesselHydraulik' }),
  'F-MASCH-10': f('MASCH', '1:1', 'gross', 'Foto: abgestellte Maschine nach der Schicht', { foto: 'abgestellterWagenSchnee' }),
  'V-MASCH-02': v('MASCH', '16:9', 'buehne', '15 bis 30 s, Schleife, ohne Ton', 'Video: Blick aus dem Fahrstand, die Stopfaggregate arbeiten', { foto: 'unimatNacht' }),
  'F-MASCH-11': f('MASCH', '3:2', 'gross', 'Foto: Ausbildung oder Einweisung an der Maschine', { foto: 'einweisungAmBagger' }),
};

/** Ist der Platz belegt? Foto: ein Foto ist eingetragen. Video: eine Videodatei ist eingetragen. */
export const belegt = (platz) => (platz.art === 'video' ? Boolean(platz.video) : Boolean(platz.foto));

/** Mindestauflösung eines Platzes als Text, z. B. „2560 × 1440“. */
export function mindestgroesse(platz) {
  const [b, h] = platz.format.split(':').map(Number);
  if (platz.art === 'video') return b / h >= 1 ? `${Math.round((1080 * b) / h / 2) * 2} × 1080` : `1080 × ${Math.round((1080 * h) / b / 2) * 2}`;
  const lang = platz.format === '32:9' ? 5120 : MINDESTBREITE[platz.rolle];
  return b >= h ? `${lang} × ${Math.round((lang * h) / b)}` : `${Math.round((lang * b) / h)} × ${lang}`;
}

const csvFeld = (wert) => (/[";\n]/.test(wert) ? `"${wert.replace(/"/g, '""')}"` : wert);

/** Wunschliste aus den Plätzen, die auf den Seiten wirklich gebaut wurden (Kennungen in Baureihenfolge). */
export function wunschliste(gebaut, klein = []) {
  const wirklichOffen = gebaut.filter((k) => !belegt(MEDIEN[k]));
  // In der Liste stehen die offenen Plätze und die, die nur mit einem kleinen Foto belegt sind
  const offen = gebaut.filter((k) => wirklichOffen.includes(k) || klein.includes(k));
  const kopf = ['Kennung', 'Seite', 'Art', 'Format', 'Ausrichtung', 'Mindestauflösung', 'Länge', 'Was zu sehen sein soll', 'Stand'];
  const ausrichtung = (p) => { const [b, h] = p.format.split(':').map(Number); return b > h ? 'Querformat' : b < h ? 'Hochformat' : 'Quadrat'; };
  const zeile = (k) => {
    const p = MEDIEN[k];
    const stand = klein.includes(k) ? 'kleines Foto vorhanden, größeres erwünscht' : p.art === 'video' && p.foto ? 'offen, Standbild vorhanden' : 'offen';
    return [k, SEITENNAMEN[p.seite], p.art === 'video' ? 'Video' : 'Foto', p.format, ausrichtung(p), mindestgroesse(p), p.laenge || '', p.motiv.replace(/^(Foto|Video)( von der Baustelle)?: /, (m, a, b) => (b ? 'Von der Baustelle: ' : '')), stand];
  };
  // Kennzeichen am Dateianfang (BOM), damit Excel die Umlaute richtig liest
  const csv = `\ufeff${[kopf, ...offen.map(zeile)].map((z) => z.map(csvFeld).join(';')).join('\r\n')}\r\n`;
  const jeSeite = Object.keys(SEITENNAMEN).map((s) => {
    const liste = offen.filter((k) => MEDIEN[k].seite === s);
    const belegte = gebaut.filter((k) => MEDIEN[k].seite === s && belegt(MEDIEN[k]) && !klein.includes(k));
    return `## ${SEITENNAMEN[s]}\n\n${liste.filter((k) => MEDIEN[k].art === 'video').length} Videos und ${liste.filter((k) => MEDIEN[k].art === 'foto').length} Fotos gewünscht, ${belegte.length} Plätze schon mit vorhandenen Fotos belegt.\n\n| Kennung | Art | Format | Mindestgröße in Pixeln | Länge | Was zu sehen sein soll | Stand |\n|---|---|---|---|---|---|---|\n${liste.map((k) => { const z = zeile(k); return `| ${z[0]} | ${z[2]} | ${z[4]} ${z[3]} | ${z[5]} | ${z[6] || '–'} | ${z[7]} | ${z[8]} |`; }).join('\n')}\n`;
  }).join('\n');
  const videos = offen.filter((k) => MEDIEN[k].art === 'video').length;
  const md = `# Hubert: Material-Wunschliste (Fotos und Videos)

Diese Liste wird erzeugt, nicht von Hand gepflegt: \`node demo-scrollfilm/konzept/baue.mjs\` schreibt sie aus allen Platzhaltern der fünf Musterseiten (Quelle: \`demo-scrollfilm/konzept/medien.mjs\`). Dieselbe Liste als Tabelle für Excel: \`docs/Hubert-Material-Wunschliste.csv\`.

**Stand:** ${offen.length} Wünsche (${videos} Videos, ${offen.length - videos} Fotos; darunter ${klein.length} Plätze, an denen schon ein kleines Foto steht), ${gebaut.length - offen.length} Plätze sind mit vorhandenen Fotos gut belegt.

## So liest du die Liste

- **Kennung:** der Name des Platzes. Er steht auf der Musterseite groß im Platzhalter. „F“ heißt Foto, „V“ heißt Video.
- **Format:** die Form des Bildes. „Querformat 16:9“ ist breit wie ein Fernsehbild, „Querformat 21:9“ und „32:9“ sind sehr breite Streifen, „Hochformat 4:5“ ist etwas höher als breit (wie ein Porträtfoto), „Quadrat 1:1“ ist gleich breit und hoch. Es reicht, das Motiv so aufzunehmen, dass es in diese Form passt; zugeschnitten wird beim Einbau.
- **Mindestgröße in Pixeln:** so groß muss das Bild mindestens sein (Breite × Höhe), damit es auf großen Bildschirmen scharf bleibt. Ein aktuelles Handy oder eine Kamera schafft das in der höchsten Einstellung. Größer ist immer gut.
- **Länge:** nur bei Videos.
- **Stand:** „offen“ heißt, es gibt noch nichts. „Standbild vorhanden“ heißt, bis zum Video steht dort ein vorhandenes Foto. „größeres erwünscht“ heißt, das vorhandene Foto ist zu klein für eine große Fläche.

## So liefern

- Am besten jede Datei nach ihrer Kennung benennen, zum Beispiel \`F-GLEIS-06.jpg\` oder \`V-SFS-01.mp4\`. Die Kennung steht auf der Musterseite groß im Platzhalter.
- Fotos: JPG oder HEIC in voller Auflösung der Kamera, mindestens die angegebene Größe, nicht nachgeschärft und ohne Schrift im Bild. Querformat oder Hochformat wie angegeben; der Ausschnitt wird beim Einbau gesetzt.
- Videos: MP4 in Full HD oder größer (mindestens 1080 Pixel hoch, Größe je Platz in der Tabelle), ruhige Kamera (Stativ, Schwebestativ oder Drohne), Länge wie angegeben. „Schleife“ heißt: Anfang und Ende passen ungefähr zusammen, der Ton wird nicht gebraucht.
- Paare „gleicher Standpunkt“ (Vorher und Nachher) vom selben Punkt in dieselbe Richtung aufnehmen.
- Nur eigenes Material von Joseph Hubert. Personen auf den Bildern müssen mit der Veröffentlichung einverstanden sein.
- Wo „Standbild vorhanden“ steht, zeigt die Seite bis zur Lieferung ein vorhandenes Foto; das Video ersetzt es später.

${jeSeite}
## So wird ein Platz gefüllt

Ein späteres Ticket trägt je Kennung nur die Datei in \`demo-scrollfilm/konzept/medien.mjs\` ein (\`foto\` oder \`video\`) und baut neu. Am HTML wird nichts von Hand geändert; der Platzhalter verschwindet aus dieser Liste.
`;
  return { md, csv, offen };
}
