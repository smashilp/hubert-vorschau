// T-026/T-029: Bestandsangaben für die Konzept-Prototypen.
// Die Fließtexte kommen beim Bauen aus content/seiten/**. Hier steht nur, was dort nicht liegt
// und der Generator aus dem Bestand von jhubert.de holt (Leistungsumfang, Datenblatt, Stellentafel,
// Personalpolitik). Alles wörtlich aus der erzeugten Vorschau demo-scrollfilm/seiten/** übernommen,
// Stand main e3c528f. Nichts davon ist neu formuliert oder ergänzt.

// Fotos: Stamm der Dateien in demo-scrollfilm/seiten/bilder (scripts/seiten/bildnamen.json), Maße des Originals, Bildtext.
export const BILDER = {
  messlatte: { id: 'gleisbauer-messlatte-tunnel-feste-fahrbahn', b: 1280, h: 855, alt: 'Gleisbauer prüft mit einer Messlatte das Gleis auf fester Fahrbahn in einem Tunnel' },
  rm800: { id: 'rm-800-super-3s-arbeiter-prueft-maschine', b: 1280, h: 855, alt: 'RM 800 Super-3S Bettungsreinigungsmaschine im Gleis, ein Arbeiter in Warnkleidung prüft die Maschine' },
  unterMaschine: { id: 'gleisbauer-gehoerschutz-unter-gleisbaumaschine', b: 1280, h: 855, alt: 'Gleisbauer mit Gehörschutz arbeiten unter einer gelben Gleisbaumaschine an den Schienen' },
  gleisblick: { id: 'neues-gleis-bagger-baustelle', b: 1280, h: 855, alt: 'Blick entlang eines neuen Gleises, am Ende ein Bagger an der Baustelle' },
  mfsReihe: { id: 'mfs-materialfoerderwagen-gleiskurve', b: 1054, h: 700, alt: 'Lange Reihe gelber MFS-Materialförderwagen in einer Gleiskurve vor Bergen' },
  stopfexpress: { id: 'dynamic-stopfexpress-09-3x-unter-bruecke', b: 1280, h: 960, alt: 'Stopfmaschine Dynamic Stopfexpress 09-3X im Gleis unter einer Brücke' },
  ssp: { id: 'ssp-110-schotterplaniermaschine-bediener', b: 1280, h: 960, alt: 'Schotterverteil- und Planiermaschine SSP 110 mit Bediener im Gleis' },
  funken: { id: 'oberbauschweisser-trennt-schiene-kollegen', b: 1280, h: 1280, alt: 'Oberbauschweißer trennt eine Schiene, Funkenflug, zwei Kollegen schauen zu' },
  schiene: { id: 'zwei-gleisbauer-werkzeug-schiene-radsatz', b: 1280, h: 855, alt: 'Zwei Gleisbauer mit Gehörschutz arbeiten mit einem Werkzeug an der Schiene neben einem Rad' },
  dreiKollegen: { id: 'drei-mitarbeiter-gehoerschutz-gleisbaumaschine', b: 1280, h: 855, alt: 'Drei Mitarbeiter mit Gehörschutz stehen neben einer arbeitenden Gleisbaumaschine' },
  fahrstand: { id: 'maschinenfuehrer-fahrstand-gleisbaumaschine', b: 1280, h: 855, alt: 'Lächelnder Maschinenführer mit Gehörschutz im Fahrstand einer gelben Gleisbaumaschine' },
  drehgestell: { id: 'gleisbauer-warnkleidung-drehgestell', b: 1280, h: 1280, alt: 'Mitarbeiter in Warnkleidung arbeitet unter dem Drehgestell einer Gleisbaumaschine' },
  drehgestellQuer: { id: 'gleisbauer-unter-drehgestell-gleisbaumaschine', b: 1280, h: 855, alt: 'Gleisbauer in Warnkleidung arbeitet unter dem Drehgestell einer gelben Gleisbaumaschine' },
  dreiNeben: { id: 'mitarbeiter-gehoerschutz-neben-gleisbaumaschine', b: 1280, h: 1280, alt: 'Drei Mitarbeiter mit Gehörschutz neben einer gelben Gleisbaumaschine' },
  unimatNacht: { id: 'unimat-09-4x4-4s-stopfmaschine-nacht', b: 1264, h: 948, alt: 'Stopfmaschine Unimat 09-4x4/4S bei Nacht im beleuchteten Einsatz' },
  aushub: { id: 'rm-800-super-3s-aushubeinheit-arbeiter', b: 480, h: 321, alt: 'Arbeiter an der Aushubeinheit der RM 800 Super-3S im Gleisschotter' },
  seite: { id: 'rm-800-super-3s-seitenansicht-schriftzug', b: 480, h: 321, alt: 'Seitenansicht der RM 800 Super-3S mit Schriftzug „Qualität macht den Unterschied“' },
  kran: { id: 'eisenbahnkran-hebt-gleisjoch', b: 1280, h: 960, alt: 'Gelber Eisenbahnkran hebt ein Gleisjoch, Arbeiter in Warnkleidung führen es' },
  unimat08: { id: 'unimat-08-475-4s-stopfmaschine-bahnsteig', b: 1280, h: 960, alt: 'Stopfmaschine Unimat 08-475 4S von vorn an einem Bahnsteig' },
  bls: { id: 'bls-2000-r-beladestation-mfs-wagen', b: 1280, h: 852, alt: 'Beladestation BLS 2000 R auf Raupen verlädt Material in MFS-Wagen, daneben ein Bagger' },
  mfs120: { id: 'mfs-120-materialfoerder-siloeinheit-seitenansicht', b: 1280, h: 960, alt: 'Materialförder- und Siloeinheit MFS 120 in Seitenansicht' },
  hammer: { id: 'gleisbauer-vorschlaghammer-schienenlasche', b: 1280, h: 855, alt: 'Gleisbauer schlägt mit dem Vorschlaghammer an einer Schienenlasche' },
  // Material von J. Hubert, Lieferung 09.12.2026 (aufbereitet in demo/assets/lieferung, Herkunft in herkunft.json)
  abgestellterWagenSchnee: { id: 'abgestellter-wagen-schnee', b: 1280, h: 1280, alt: 'Gelber Bahnwagen mit Schriftzug „J. HUBERT“ auf verschneitem Gleis' },
  arbeitsschutzHelmGehoerschutz: { id: 'arbeitsschutz-helm-gehoerschutz', b: 1280, h: 1600, alt: 'Gleisbauer im Profil mit orangem Helm, Gehörschutz und Sprechgarnitur vor verschneitem Gleis' },
  // E26 (Wim, 14.12.2026): Foto von jhubert.de statt des Bahnsteigs mit der Lok einer anderen Firma
  bauzugKilometertafel: { id: 'bauzug-seitenansicht-kilometertafel', b: 1280, h: 855, alt: 'Gelber Bauzug in Seitenansicht auf freier Strecke neben einer Kilometertafel' },
  bauzugDaemmerungWierenWrestedt: { id: 'bauzug-daemmerung', b: 1280, h: 854, alt: 'Beleuchteter gelber Bauzug mit jh-Logo in der Dämmerung, daneben ein Arbeiter in Warnkleidung am Gleis' },
  einweisungAmBagger: { id: 'einweisung-am-bagger', b: 1280, h: 854, alt: 'Drei Mitarbeiter besprechen sich mit einem Laptop vor einem Liebherr-Bagger in der Halle' },
  einweisungLaptopZweiwegebagger: { id: 'einweisung-laptop-zweiwegebagger', b: 1280, h: 1600, alt: 'Mitarbeiter mit Laptop erklärt einem jüngeren Kollegen etwas am Bagger' },
  firmengebaeudeJhubertLogo: { id: 'firmengebaeude-jhubert-logo', b: 1280, h: 1600, alt: 'Firmengebäude mit großem jh-Logo „J. HUBERT“ und Fahne' },
  gleisbauerAmGleisSchleifeStandbild: { id: 'gleisbauer-am-gleis-schleife-standbild', b: 1280, h: 720, alt: 'Gleisbauer in Warnweste neben der Umbaumaschine über frischen Schwellen' },
  hydraulikZweiwegebaggerHochformat: { id: 'hydraulik-zweiwegebagger-hochformat', b: 1280, h: 1600, alt: 'Junger Mitarbeiter arbeitet an den Hydraulikanschlüssen eines gelben Baggers in der Halle' },
  interviewDieterStandbild: { id: 'interview-dieter-standbild', b: 1280, h: 720, alt: 'Mitarbeiter im grauen Poloshirt mit jh-Logo sitzt im Büro am Schreibtisch' },
  kolbenPruefenWerkstatt: { id: 'kolben-pruefen-werkstatt', b: 1280, h: 1280, alt: 'Mitarbeiter hält einen Kolben in der Hand und prüft ihn in der Werkstatt' },
  kolonneAnDerMaschineSchleifeStandbild: { id: 'kolonne-an-der-maschine-schleife-standbild', b: 1280, h: 720, alt: 'Blick von oben auf Gleisbauer in oranger Warnkleidung neben der Maschine im Schnee' },
  kolonneGemeinsamSchnee: { id: 'kolonne-gemeinsam-schnee', b: 1280, h: 1600, alt: 'Kolonne in oranger Warnkleidung am verschneiten Gleis, vorn ein Rücken mit jh-Logo' },
  kontrollgangAnDerMaschine: { id: 'kontrollgang-an-der-maschine', b: 1280, h: 1280, alt: 'Mitarbeiter in Warnkleidung geht im verschneiten Gleis an der Gleisbaumaschine entlang' },
  mannschaftAmGleisSchnee: { id: 'mannschaft-am-gleis-schnee', b: 1280, h: 854, alt: 'Vier Gleisbauer in oranger Warnkleidung beugen sich an der Maschine gemeinsam über ein Bauteil' },
  maulschluesselHydraulik: { id: 'maulschluessel-hydraulik', b: 1280, h: 1280, alt: 'Hände setzen einen großen Maulschlüssel an einer Hydraulikverschraubung an' },
  raeumketteSchotterNah: { id: 'raeumkette-schotter-nah', b: 1280, h: 720, alt: 'Nahaufnahme der arbeitenden Gleisbaumaschine über frischem Schotter und Schwellen in der Dämmerung' },
  raeumketteSchotterSchleifeStandbild: { id: 'raeumkette-schotter-schleife-standbild', b: 1280, h: 720, alt: 'Räumkette der Gleisbaumaschine im Schotter bei Dämmerung' },
  // E26: statt der Drohnenbilder mit den Schotterwagen von Schweerbau (Schleife „rm800-drohne“ und ihr Standbild)
  rm800FeldTotale: { id: 'rm800-bauzug-drohne-feld-totale', b: 1280, h: 720, alt: 'Langer gelber Bauzug mit der RM 800 Super 3S auf der Strecke zwischen grünen Feldern, von der Drohne aus gesehen' },
  rm800Seitenansicht: { id: 'rm800-super-3s-seitenansicht-mitarbeiter-bahndamm', b: 1280, h: 855, alt: 'RM 800 Super 3S in Seitenansicht, ein Mitarbeiter geht am Bahndamm neben der Maschine' },
  bauzugDrehgestell: { id: 'bauzug-drehgestell-waldstrecke', b: 1280, h: 855, alt: 'Bauzug auf einer Waldstrecke, im Vordergrund Drehgestell und Unterseite einer Maschine' },
  rm800FuehrerstandHochformat: { id: 'rm800-fuehrerstand-hochformat', b: 1280, h: 1600, alt: 'Maschinist mit Gehörschutz im Führerstand, eine Hand am Steuerhebel' },
  rm800Super3sSchriftzug: { id: 'rm800-super-3s-schriftzug', b: 1280, h: 854, alt: 'Gelbe Gleisbaumaschine mit jh-Logo und Schriftzug „RM800 Super-3S Tradition, Kompetenz, Qualität“' },
  schotterEinbauHinterMaschine: { id: 'schotter-einbau-hinter-maschine', b: 1280, h: 720, alt: 'Schotterkegel unter der beleuchteten Gleisbaumaschine in der Dämmerung' },
  schweisserFunkenSchiene: { id: 'schweisser-funken-schiene', b: 1280, h: 720, alt: 'Schweißer mit Schutzschild arbeitet funkensprühend an der gelben Gleisbaumaschine' },
  wartungMotorHochformat: { id: 'wartung-motor-hochformat', b: 1280, h: 1600, alt: 'Mitarbeiter kniet auf dem Hof und schraubt am Motor eines Kleingeräts' },
  werkstattJungerMitarbeiter: { id: 'werkstatt-junger-mitarbeiter', b: 1280, h: 854, alt: 'Junger Mitarbeiter im jh-Shirt sortiert Kolben und Motorteile an der Werkbank' },
  werkstatthalleZweiwegebagger: { id: 'werkstatthalle-zweiwegebagger', b: 1280, h: 854, alt: 'Werkstatthalle mit gelbem Zweiwegebagger, ein Mitarbeiter steht auf der Maschine' },
  folgeSchweisserFunkenStandbild: { id: 'folge-schweisser-funken-standbild', b: 1280, h: 720, alt: 'Schweißer mit Schutzschild arbeitet funkensprühend an der gelben Gleisbaumaschine' },
  folgeTrennschleifenFunkenStandbild: { id: 'folge-trennschleifen-funken-standbild', b: 1280, h: 720, alt: 'Erfahrener Mitarbeiter arbeitet mit einem Trennschleifer an der gelben Gleisbaumaschine' },
  folgeKontrollgangStandbild: { id: 'folge-kontrollgang-standbild', b: 1200, h: 1200, alt: 'Mitarbeiter in Warnkleidung geht im verschneiten Gleis neben der Gleisbaumaschine' },
  folgeFuehrerstandStandbild: { id: 'folge-fuehrerstand-standbild', b: 1200, h: 1500, alt: 'Maschinist mit gelbem Gehörschutz im Führerstand der Gleisbaumaschine' },
};

// Namen der Seiten, auf die die Prototypen verweisen (wie in der Seitenübersicht).
export const NAMEN = {
  '/leistungen/gleisbau/': 'Gleisbau',
  '/leistungen/gleistiefbau/': 'Gleistiefbau',
  '/leistungen/schweisstechnik/': 'Schweißtechnik',
  '/maschinen/rm-800-super-3s/': 'RM 800 Super-3S',
  '/maschinen/rm-800/': 'RM 800',
  '/maschinen/dynamic-stopfexpress-09-3x/': 'Dynamic Stopfexpress 09-3X',
  '/maschinen/unimat-09-4x4-4s/': 'Unimat 09-4X4/4S',
  '/maschinen/unimat-08-475-4s/': 'Unimat 08-475 4S',
  '/maschinen/ssp-110-bzw-ssp-110-h/': 'SSP 110 bzw. SSP 110 H',
  '/maschinen/krupp-32t/': 'Krupp 32T',
  '/maschinen/mfs-120/': 'MFS 120',
  '/maschinen/mfs-100-bzw-mfs-38/': 'MFS 100 bzw. MFS 38',
  '/maschinen/bls-2000-r/': 'BLS 2000 R',
  '/br-u-plv-technik/': 'BR- u. PLV-Technik',
  '/stopf-und-messtechnik/': 'Stopf- und Messtechnik',
  '/projekte/sfs-1733-fulda-wuerzburg/': 'SFS 1733 Fulda-Würzburg',
  '/projekte/sfs-1733-hannover-goettingen/': 'SFS 1733 Hannover-Göttingen',
  '/projekte/ge-we-hannover/': 'GE/WE Hannover',
  '/projekte/schwarzwaldbahn-los/': 'Schwarzwaldbahn Los',
  '/projekte/u-bahn-nuernberg/': 'U-Bahn Nürnberg',
  '/projekte/grafrath-geltendorf/': 'Grafrath-Geltendorf',
  '/projekte/ludwigsstadt-pressig/': 'Ludwigsstadt-Pressig',
  '/projekte/immigrath-opladen/': 'Immigrath-Opladen',
  '/projekte/steinach-oberdachstetten/': 'Steinach-Oberdachstetten',
  '/projekte/neusorg-kirchenlaibach/': 'Neusorg-Kirchenlaibach',
  '/projekte/neukirchen-vilseck/': 'Neukirchen-Vilseck',
};

// Foto je Maschine (für Schritte und Streifen); ohne Eintrag gibt es kein Foto.
export const MASCHINENBILD = {
  '/maschinen/rm-800-super-3s/': 'rm800',
  '/maschinen/dynamic-stopfexpress-09-3x/': 'stopfexpress',
  '/maschinen/unimat-09-4x4-4s/': 'unimatNacht',
  '/maschinen/unimat-08-475-4s/': 'unimat08',
  '/maschinen/ssp-110-bzw-ssp-110-h/': 'ssp',
  '/maschinen/krupp-32t/': 'kran',
  '/maschinen/mfs-100-bzw-mfs-38/': 'mfsReihe',
  '/maschinen/mfs-120/': 'mfs120',
  '/maschinen/bls-2000-r/': 'bls',
};

export const GLEISBAU = {
  titel: 'Gleiserneuerung und Weichenerneuerung | J. Hubert',
  beschreibung: 'Gleis- und Weichenerneuerung, Bettungsreinigung und Planumsverbesserung im Fließbandverfahren, Bahnübergänge und Gleisanschlüsse von Joseph Hubert.',
  h1: ['Gleisbau', 'Gleise und Weichen erneuern und instand setzen'],
  leistungsumfang: [
    'Maschinelle Bettungsreinigung u. -erneuerung im Fließbandverfahren',
    'Maschinelle Planumsverbesserung mit Bettungsreinigung und -erneuerung im Fließbandverfahren',
    'Gleisneubau bzw. Gleisauswechslung im Fließbandverfahren',
    'Konventionelle Gleiserneuerung und -instandsetzung',
    'Weichenerneuerung u. -instandsetzung',
    'Durcharbeitungen in Gleisen und Weichen',
    'Erneuerung u. Durcharbeitung in Gleisen und Weichen kommunaler Verkehrsbetriebe im Bereich U-Bahn, S-Bahn, Straßenbahn',
    'Sanierungen von Bahnübergängen sowie Ein- und Ausbauten sämtlicher Überwegskonstruktionen',
    'Montage von rangiertechnischen Anlagen wie z. B. Gleisbremsen, Prellböcke und Retarder',
    'Planung von Gleisanlagen und Gleisanschlüssen',
  ],
  // Angaben der Projektliste (Auftraggeber, Bauzeit, Mengen) je Projekt
  projekte: {
    '/projekte/sfs-1733-fulda-wuerzburg/': 'DB Netz AG, Juni – September 2022. Gleiserneuerung 95,0 km, Weichenerneuerung 72 St',
    '/projekte/ge-we-hannover/': 'DB Netz AG, Februar – Mai 2022. Weichenerneuerung 34 St',
    '/projekte/schwarzwaldbahn-los/': 'DB Netz AG, März – November 2021. Gleiserneuerung 39,6 km, Weichenerneuerung 18 St',
    '/projekte/sfs-1733-hannover-goettingen/': 'DB Netz AG, Juni – November 2019. Gleiserneuerung 147,7 km, Weichenerneuerung 47 St',
    '/projekte/u-bahn-nuernberg/': 'Stadt Nürnberg U-Bahnbauamt, September 2018 – März 2019. U3 SW, BA 2.1',
    '/projekte/grafrath-geltendorf/': 'DB Netz AG, März – April 2017. Gleiserneuerung 16,8 km',
  },
  // Bild- oder Videoplatz je Schritt des Ablaufs (Kennungen aus medien.mjs)
  schrittplatz: ['F-GLEIS-06', 'F-GLEIS-07', 'V-GLEIS-02', 'F-GLEIS-08', 'F-GLEIS-09', 'F-GLEIS-10', 'F-GLEIS-11', 'F-GLEIS-12'],
  // Platz je Eintrag der Maschinenliste: nur, wo es kein Maschinenfoto gibt (die beiden Maschinengruppen)
  maschinenplatz: [null, null, null, null, null, null, 'F-GLEIS-15', 'F-GLEIS-16'],
  // Platz je Einsatzgebiet
  einsatzplatz: ['F-GLEIS-17', 'F-GLEIS-18', 'F-GLEIS-19', 'F-GLEIS-20', 'F-GLEIS-21'],
};

export const RM800 = {
  titel: 'RM 800 Super 3S: Bettungsreinigungsmaschine | J. Hubert',
  beschreibung: 'Bettungsreinigungsmaschine RM 800 Super 3S von Plasser & Theurer (2006): drei Siebanlagen, Räumbreite bis 5,3 m, 2.238 kW. Eingesetzt auf Strecken der DB.',
  h1: ['RM 800 Super 3S', 'Hochleistungsbettungsreinigung'],
  bauart: 'Hochleistungsbettungsreinigungsmaschine für Gleise',
  gruppe: '/br-u-plv-technik/',
  datenblatt: { adresse: 'demo/assets/source/e6fde696f4482c63be8e.pdf', name: 'Datenblatt RM 800 SUPER-3S (PDF, 140 KB)' },
  // Vier Kennwerte fürs Maßband, alle aus dem Datenblatt
  kennwerte: [
    { name: 'Länge über Puffer (ohne weitere Wagen)', wert: '110', einheit: 'm' },
    { name: 'Gesamtgewicht', wert: '394,98', einheit: 't' },
    { name: 'Leistung', wert: '2238', einheit: 'KW' },
    { name: 'Räumkapazität max', wert: '800', einheit: 'm³/h' },
  ],
  // Längen der Gruppe BR- u. PLV-Technik aus den Datenblättern (Tabelle „Im Vergleich“ der Bestandsseite)
  laengen: [
    { name: 'RM 800 SUPER-3S', meter: 110, text: '110 m', selbst: true },
    { name: 'RM 800', route: '/maschinen/rm-800/', meter: 76.41, text: '76,41 m' },
    { name: 'SVV 100', route: '/maschinen/svv-100/', meter: 50.2, text: '50,2 m' },
    { name: 'MFS 100', route: '/maschinen/mfs-100-bzw-mfs-38/', meter: 22.9, text: '22,9 m' },
    { name: 'MFS 38', route: '/maschinen/mfs-100-bzw-mfs-38/', meter: 19.9, text: '19,9 m' },
    { name: 'MFS 120', route: '/maschinen/mfs-120/', meter: 22.9, text: '22,9 m' },
    { name: 'ULW', route: '/maschinen/ulw/', meter: 22.22, text: '22,22 m' },
    { name: 'Querverladeband', route: '/maschinen/querverladeband/', meter: 14, text: '14,0 m' },
    { name: 'BLS 2000 R', route: '/maschinen/bls-2000-r/', meter: 16, text: '16 m', zusatz: 'Einsatz: Länge' },
    { name: 'BLS Gleis', route: '/maschinen/bls-gleis/', meter: 6.835, text: '6,835 m' },
  ],
  // Bauteile in der Reihenfolge der Beschreibung von Joseph Hubert
  wagen: [
    { id: 'antrieb', name: 'Antriebswagen' },
    { id: 'sieb', name: 'Siebwagen' },
    { id: 'aushub', name: 'Aushubteil' },
    { id: 'motor', name: 'Motorwagen' },
    { id: 'mess', name: 'Tank- und Messwagen' },
  ],
  // Welches Bauteil zu einem Schritt gehört: laut Schritttext (Räumkette, Siebwagen, Tank- und Messwagen)
  // oder laut Besonderheiten (Abraumförderband am Antriebswagen); „alle“, wo keines genannt ist.
  schritt_teil: ['alle', 'aushub', 'sieb', 'antrieb', 'alle', 'mess'],
  // Bildplatz je Arbeitsschritt
  schrittplatz: ['F-RM800-04', 'F-RM800-05', 'F-RM800-06', 'F-RM800-07', 'F-RM800-08', 'F-RM800-09'],
  besonderheiten: [
    'Hochleistungsbettungsreinigungsmaschine für Gleise, bestehend aus Antriebswagen, Siebwagen, Aushubteil, Motorwagen, Tank- und Messwagen',
    'Antriebswagen mit schwenkbarem Abraumförderband vorne, Kabine mit Führerstand',
    'Siebwagen mit drei getrennten Exzenterschwingsieben mit hydraulischem Überhöhungsausgleich im Bogen',
    'Aushubwagen mit großdimensionierter Räumkette, vollhydraulisch in der Räumbreite verstellbar, bis max 5.300 mm, ohne Vorschubminimierung.',
    'Förderbänder zum Schottertransport ungereinigter/gereinigter Schotter',
    'Schotterspeicher und Schotterverteileinrichtung',
    'Verdichteinrichtung für das Erdplanum',
    'Antriebswagen mit Caterpillarmotoren',
    'Tank- und Messwagen mit Führerstand mit folgenden Leistungsmerkmalen: Meß- und Steuereinrichtungen für Räumtiefe, Planumsneigung, Gleisabsenkung, Ablagehöhe des gereinigten Gleises-Treibstoffbevorratung 19.500 ltr.',
  ],
  datenblattGruppen: [
    { titel: 'Technische Daten', zeilen: [['Motor', 'Caterpillar 3 Motoren'], ['Leistung', '2238 KW'], ['Gesamtgewicht', '394,98 t'], ['Länge über Puffer (ohne weitere Wagen)', '110 m'], ['Streckenklasse', 'D4 Transportstellung, C2/CM2 Arbeitsstellung'], ['Eigengeschwindigkeit max', '20 km/h'], ['Geschwindigkeit max in Schleppfahrt', '100 km/h'], ['Anzahl Achsen/Drehgestell', '22 Stk /11 Stk'], ['Mindestradius (Transport)', '150 m']] },
    { titel: 'Daten für den Einsatz', zeilen: [['Räumbreite', 'stufenlos bis max 5,3 m'], ['Höhe der Räumkette', '350 mm'], ['Räumkapazität max', '800 m³/h'], ['Mindestradius', '300-330 m'], ['zulässige Überhöhung', '160 - 180 mm'], ['Länge mit 1 Werkstatt- und 4 Wohnwagen', '175 m']] },
    { titel: 'Allgemeine Daten und Aufstelllänge', zeilen: [['Hersteller / Baujahr', 'Plasser & Theurer / 2006'], ['VDM Nr.', '97.11.37 505 18-8'], ['Baubeginn: Kette - Maschinenende', '56,5 m ohne Werkstattwagen'], ['Bauende: Kette - Maschinenanfang', '52,2 m ohne MFS - Wagen']] },
  ],
  projekte: ['/projekte/sfs-1733-fulda-wuerzburg/', '/projekte/ludwigsstadt-pressig/', '/projekte/schwarzwaldbahn-los/', '/projekte/immigrath-opladen/', '/projekte/steinach-oberdachstetten/', '/projekte/neusorg-kirchenlaibach/', '/projekte/neukirchen-vilseck/', '/projekte/grafrath-geltendorf/'],
};

export const SFS = {
  titel: 'Gleiserneuerung SFS 1733 Fulda-Würzburg 2022 | J. Hubert',
  beschreibung: 'SFS 1733 Fulda-Würzburg, Juni bis September 2022: 95 km Gleiserneuerung, 98 km Bettungsreinigung und 72 Weichen für die DB Netz AG.',
  h1: ['SFS 1733', 'Fulda-Würzburg', '95 km Gleiserneuerung'],
  auftraggeber: 'DB Netz AG',
  bauzeit: 'Juni – September 2022',
  mengen: [
    { name: 'Gleiserneuerung', wert: '95,0', zahl: 95, stellen: 1, einheit: 'km' },
    { name: 'Bettungsreinigung', wert: '98,0', zahl: 98, stellen: 1, einheit: 'km' },
    { name: 'Weichenerneuerung', wert: '72', zahl: 72, stellen: 0, einheit: 'St' },
  ],
  dazu: 'Tunnelbewetterung, Entstaubung, Oberleitungsarbeiten, LST-Arbeiten, Kabeltiefbau, etc.',
  grossmaschinen: {
    einleitung: 'Die Referenzliste nennt für dieses Projekt 6 Großmaschinen: RM 800 Super 3S, MFS, BLS, 09-4×4/4S, 09-3X, SSP. Der Maschinenpark von Joseph Hubert führt dazu diese Maschinen. Die Zuordnung der Kurznamen zu den Maschinen im Maschinenpark bestätigt Joseph Hubert noch.',
    kurznamen: ['RM 800 Super 3S', 'MFS', 'BLS', '09-4×4/4S', '09-3X', 'SSP'],
    hinweis: 'MFS und BLS nennt die Referenzliste ohne Typ. Der Streifen zeigt deshalb passende Typen aus dem Maschinenpark; welcher im Projekt lief, bestätigt Joseph Hubert noch. Die Fotos stammen aus dem Maschinenpark, nicht von dieser Baustelle.',
    kette: ['/maschinen/rm-800-super-3s/', '/maschinen/mfs-100-bzw-mfs-38/', '/maschinen/mfs-120/', '/maschinen/bls-2000-r/', '/maschinen/unimat-09-4x4-4s/', '/maschinen/dynamic-stopfexpress-09-3x/', '/maschinen/ssp-110-bzw-ssp-110-h/'],
  },
  // Bildplatz je Arbeitsschritt (belegt mit Fotos aus dem Maschinenpark, wo der Schritt eine Maschinenart nennt)
  schrittplatz: ['F-SFS-07', 'F-SFS-08', 'F-SFS-09', 'F-SFS-10'],
  // Bildplatz je Absatz der Kilometerfahrt
  streckenplatz: ['F-SFS-02', 'F-SFS-03', 'F-SFS-04'],
};

export const KARRIERE = {
  titel: 'Jobs Gleisbau Nürnberg und Bochum | J. Hubert',
  beschreibung: 'Jobs im Gleisbau bei Joseph Hubert in Nürnberg, Fürth und Bochum: Gleisbauer, Lokführer, Maschinisten, Schweißer, Bauleiter und Ausbildung.',
  h1: ['Karriere', 'im Gleisbau bei Joseph Hubert'],
  einstieg: {
    satz: 'Die Mobilität der Zukunft mitgestalten.',
    absaetze: [
      'Seit über 100 Jahren ist das familiengeführte Unternehmen Joseph Hubert GmbH & Co. KG untrennbar mit dem Gleisbau verbunden. Die Instandsetzung und Erneuerung von Gleisen und Weichen sowie die Erhaltung der Schieneninfrastruktur in der gesamten Bundesrepublik sind unsere Leidenschaft und Motivation.',
      'Am 7. Dezember 1835 fuhr die erste deutsche Eisenbahn unweit unseres Firmenhauptsitzes von Nürnberg nach Fürth. Die Mobilität und der technische Fortschritt, den uns die Eisenbahn schon vor mehr als 180 Jahren ermöglicht hat, sind für uns täglicher Ansporn. Wir sind dafür verantwortlich, dass Millionen Menschen tagtäglich sicher unterwegs sein können. Die Aufgaben innerhalb unseres Kerngeschäfts sind spannend und vielfältig. Dabei zählen für uns eine zuverlässige Arbeitsweise, das Arbeitsklima, der Teamgeist und die Begeisterung für Technik.',
      'Unsere Standorte befinden sich in Nürnberg (Hauptsitz) und Bochum (Niederlassung). Wir legen einen starken Fokus auf die Aus- und Weiterbildung unserer ca. 200 Mitarbeiter sowie in die Entwicklung von innovativen Maschinentechniken und Arbeitsverfahren im Bahnbau.',
    ],
  },
  personalpolitik: {
    titel: 'Im Zentrum unserer Personalpolitik',
    einleitung: 'Traditionell bilden die Leistungsfähigkeit, Einsatzbereitschaft sowie die Kompetenz unserer Mitarbeiter, das Rückgrat unseres Unternehmens. Im Zentrum unserer Personalpolitik stehen daher:',
    werte: [
      { titel: 'Sicherheit', text: ['Angefangen beim Arbeitsschutz bis hin zu langfristigen Arbeitsverhältnissen in einem zukunftsorientierten Markt, ein in vielfacher Hinsicht sicherer Arbeitsplatz hat für uns höchste Priorität.'] },
      { titel: 'Weiterentwicklung', text: ['Um die herausragenden Fähigkeiten unserer Belegschaft in fachlicher wie persönlicher Hinsicht zu fördern, legen wir viel Wert auf die Aus- und Weiterbildung unserer Mitarbeiter.'] },
      { titel: 'Motivation', text: ['Neben einer leistungsgerechten Vergütung bieten wir verantwortungsvolle, spannende und abwechslungsreiche Aufgaben.', 'Sie haben die Chance, eine moderne Bahninfrastruktur unter Einsatz neuester Technik aktiv mitzugestalten.'] },
      { titel: 'Teamgeist', text: ['Wir unterstützen uns gegenseitig, gehen respektvoll miteinander um und geben uns gegenseitig Rückhalt.', 'Wir sind deshalb erfolgreich, weil wir die an uns gestellten Aufgaben und Herausforderungen stets als Team angehen.'] },
    ],
  },
  // Bildplätze: drei Arbeitsplätze, vier Grundsätze der Personalpolitik
  platzplatz: ['F-KARR-04', 'F-KARR-05', 'F-KARR-06'],
  werteplatz: ['F-KARR-07', 'F-KARR-08', 'F-KARR-09', 'F-KARR-10'],
  stellen: [
    { route: '/oberbauschweisser-2/', name: 'Oberbauschweißer (m/w/d)', kurz: 'Oberbauschweißer', ort: 'Nürnberg oder Bochum', art: 'Festanstellung', start: 'Ab Sofort' },
    { route: '/schweissaufsichtsperson/', name: 'Schweißaufsichtsperson (SAP) (m/w/d)', kurz: 'Schweißaufsichtsperson (SAP)', ort: 'Nürnberg', art: 'Vollzeit', start: 'Ab Sofort' },
    { route: '/azubi-mechatroniker/', name: 'Azubis Mechatroniker (m/w/d)', kurz: 'Azubis Mechatroniker', ort: 'Fürth oder Bochum', art: 'Ausbildungsstelle', start: 'Ab Sofort' },
    { route: '/gleisbaumaschinist/', name: 'Gleisbaumaschinist (m/w/d)', kurz: 'Gleisbaumaschinist', ort: 'Nürnberg oder Bochum', art: 'Festanstellung', start: 'Ab Sofort' },
    { route: '/bauleiter-2/', name: 'Bauleiter (m/w/d)', kurz: 'Bauleiter', ort: 'Nürnberg oder Bochum', art: 'Nach Probezeit, Unbefristet', start: 'Ab Sofort' },
    { route: '/gleisbauer-helfer/', name: 'Gleisbauer / Gleisbauhelfer (m/w/d)', kurz: 'Gleisbauer / Gleisbauhelfer', ort: 'Nürnberg oder Bochum', art: 'Unbefristet nach der Probezeit', start: 'Ab Sofort' },
    { route: '/instandhaltungs-servicetechniker/', name: 'Instandhaltungs-/ Servicetechniker (m/w/d)', kurz: 'Instandhaltungs-/ Servicetechniker', ort: 'Nürnberg oder Bochum', art: 'Festanstellung', start: 'Ab Sofort' },
    { route: '/triebfahrzeugfuehrer/', name: 'Triebfahrzeugführer (m/w/d)', kurz: 'Triebfahrzeugführer', ort: 'Bochum', art: 'Festanstellung', start: 'Ab Sofort' },
    { route: '/berufskraftfahrer/', name: 'LKW-Fahrer (m/w/d)', kurz: 'LKW-Fahrer', ort: 'Bochum', art: 'Nach Probezeit, Unbefristet', start: 'Ab Sofort' },
  ],
  // Schichtband: nur die Stunden aus dem Absatz zur Arbeitszeit (Arbeitszeitgesetz §§ 3, 5)
  band: [
    { stunden: '8 h', text: 'werktäglich acht Stunden' },
    { stunden: '+2 h', text: 'bis zu zehn Stunden nur mit Ausgleich' },
    { stunden: '11 h', text: 'danach mindestens elf Stunden ununterbrochene Ruhezeit' },
  ],
};

export const STELLE = {
  titel: 'Maschinist Gleisbau / Stopfmaschinenführer Jobs | J. Hubert',
  beschreibung: 'Gleisbaumaschinist (m/w/d) in Nürnberg oder Bochum: Gleisbaumaschinen eigenverantwortlich bedienen, warten und messen. Festanstellung ab sofort.',
  h1: ['Maschinist Gleisbau (m/w/d)', 'in Nürnberg oder Bochum'],
  name: 'Gleisbaumaschinist (m/w/d)',
  fakten: [['Beschäftigung', 'Festanstellung'], ['Ort', 'Nürnberg oder Bochum'], ['Start-Datum', 'Ab Sofort'], ['Region', 'Deutschland']],
  aufgaben: ['Eigenverantwortliche Bedienung von Gleisbaumaschinen', 'Durchführung von Wartungs- und Reparaturarbeiten', 'Durchführung von Meßarbeiten'],
  anforderungen: [
    'Fundierte Fachkenntnisse im Gleisbau; Industriemeister Bau bzw. Werkmeister / Polier Gleisbau;',
    'Erfolgreich abgeschlossene Ausbildung als Baugeräteführer/in, Industriemechaniker/in, Elektriker/in oder Mechatroniker/in',
    'Ausbildung als Triebfahrzeugführer ist von Vorteil',
    'Vorkenntnisse auf dem Gebiet des Gleisbaus, Hydraulik, Pneumatik, Elektrotechnik, Elektrik sowie Mechanik sind wünschenswert',
    'Führerscheinklassen: PKW-B; LKW-C von Vorteil',
  ],
  bietet: 'Im Zentrum der Personalpolitik von Joseph Hubert stehen Sicherheit, Weiterentwicklung, Motivation und Teamgeist. Was das Unternehmen dazu schreibt, steht unter [[/karriere/#personalpolitik|Karriere]].',
  bewerbung: 'Die Bewerbung läuft über unser Bewerbungsportal.',
  // Bildplätze: drei Aufgaben, sechs Schritte des Maschineneinsatzes
  aufgabenplatz: ['F-MASCH-01', 'F-MASCH-02', 'F-MASCH-03'],
  schrittplatz: ['F-MASCH-05', 'F-MASCH-06', 'F-MASCH-07', 'F-MASCH-08', 'F-MASCH-09', 'F-MASCH-10'],
};

export const KONTAKT = {
  nummern: [['Hauptsitz Nürnberg', '+49 (0) 911 926 84-0', '+49911926840'], ['Niederlassung Bochum', '+49 (0) 234 901 82-0', '+49234901820']],
  orte: [
    { titel: 'Hauptsitz Nürnberg', adresse: 'Bleichstraße 15, 90429 Nürnberg', tel: ['+49 (0) 911 926 84-0', '+49911926840'], mail: 'info@jhubert.de' },
    { titel: 'Niederlassung Bochum', adresse: 'Harpener Straße 2a, 44791 Bochum', tel: ['+49 (0) 234 901 82-0', '+49234901820'], mail: 'info-bochum@jhubert.de' },
    { titel: 'Bauhof und Werkstätten Fürth', adresse: 'Karolinenstraße 100-102, 90763 Fürth', tel: ['+49 (0) 911 926 84-0', '+49911926840'], mail: 'info@jhubert.de' },
  ],
};

export const BEWERBUNGSPORTAL = 'https://joseph-hubert.onepage.me/jh-jonchancen';
