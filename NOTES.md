# Alpenflug – Nachtlauf (autonom, Luis ist offline)

Luis (20.11.2026, nachts): "kannst du alle Schritte selbst planen, sodass am Morgen alles erledigt ist?"
DEADLINE: spätestens 08:50 Schweizer Zeit (07:50 UTC) alles fertig. Ab 07:35 UTC nichts Neues mehr anfangen: letzten stabilen Stand veröffentlichen + Zusammenfassung senden.
Weckrufe (send_later) um 02:33Z, 05:03Z, 07:33Z.
→ Etappen 2–7 nacheinander umsetzen, jede testen + veröffentlichen (alle Dateien, publish_files mit base_version),
  kurz per SendUserMessage berichten. Am Morgen Gesamtzusammenfassung per SendUserMessage.

Artifact slug e3615a1f-7860-4277-b4c4-84ea1ba2abea · letzte veröffentlichte Version: 1795130839-f871 (Etappe 1)
Backup Etappe 1: /tmp/af_e1 (kann nach Neustart weg sein)
Testen: /tmp/run.sh test/<x>.py (Playwright, SwiftShader) · node test/jobs.mjs (Routen) · node test/mis.mjs

## Version 14.4 (03.12.2026) – Seitenzeichnungen A330-900 / A340-300 / A380 (Luis), neuer Schriftzug
- Luis schickte Seitenrisse (A380 Emirates, A330-900, A340-300): «schau wirklich genau die Cockpitscheiben an – beim neo anders als beim A380 und A340»,
  «die Maske geht zu weit runter», «gib dir Mühe». Zeichnungen sind orthographisch → Kontur Pixel für Pixel ausgemessen (tools: /tmp/drprof2.py,
  /tmp/panes.py für Scheiben-Umrisse, Overlay /tmp/ovl.py auf 3× hochskalierte Zeichnung). Massstab über Länge Spitze→Heckkonus (A330: 15,0 px/m, A380: 10,04 px/m).
- A330/A340-Nase komplett neu: Spitze nur −0,12 H (vorher −0,4 H → «hängende Entennase»), voller Querschnitt nach 8,3 m (nose 0,1304; L-346 0,11),
  Frontscheiben liegen als steilerer Abschnitt auf der Oberkontur (1,33–2,0 m). Rumpf R 2,82, sy 0,98 (5,64 × 5,53 m wie Zeichnung; vorher 6,15 m hoch).
- Scheiben aus der Zeichnung (Option sp: Polygone in u [m] / y [H]; uP = A-Pfosten): A340/A330 0,235–0,43 H, Scheibe 1 1,39–2,19 m schräg, Scheibe 2
  vorne schräg/hinten senkrecht bis 2,62 m, Scheibe 3 2,75–3,34 m mit abgeschrägter oberer Hinterkante. L-330neo zusätzlich Maske als Polygon (mk):
  vorne spitz auf der Kontur (1,36 m), oben gerade 0,45–0,48 H, hinten rund 3,43 m, unten unter Scheibe 2/3 bis 0,17 H; Rand um Frontscheiben nur 0,05
  (vorher 0,12 → schwarzer Keil die Nase runter). Frontansicht gegen SAS-Foto: Breitenspalte so, dass Frontscheibe ~0,35 R, Gruppe ~0,63 R.
- A380 nach Zeichnung: Spitze −0,38 H, voll nach 11,6 m (nose 0,16); Scheiben tief zwischen den Decks 0,08–0,22 H (1,9–3,82 m); Flügel 7,2 m nach vorn
  (z0 −17: Einlauf innen 23,3 m), Fahrwerk Flügel 33,9 m / Rumpf 38,5 m, Bugrad 5,1 m, cg 8,65 (Abstand Schwerpunkt–Hauptfahrwerk wie vorher),
  Türen M3 35,1 m (über dem Flügel), U1 22,6 m; Hauptdeck-Fenster 0,48 m tiefer (winA 0,253). Trent 900 r 1,8, 5,7 m.
- Türen 1 (A330/A340) bei 6,0 m, Typ 'AW' 1,2 × 2,12 m (Zeichnung zeigt grösseren Rahmen), erste Fensterreihe ab 7,6 m, Bugrad 6,7 m.
- Triebwerke nach Zeichnung: Trent 7000 r 1,65, 5,6 m, rote Linie 0,28, Fugen 0,1/0,24/0,62; CFM56-5C 5,6 m lang, r 1,1 (vorher 4,6 m).
- Augpunkte: L-330/L-340 (−29,1; 0,95 m), L-346 (−34,95), L-380 (−33,05; 0,78 m).
- L-330neo Maske Mitte (Luis: «schau mal die Mitte an»): Mittelpfosten und Streifen über den Frontscheiben waren weiss → zusätzliches Masken-Feld FM
  in der Frontansicht über beide Frontscheiben inkl. Pfosten (oben +0,045 H, unten −0,03 H).
- 747 (Luis: «bro u kiddin me» beim Vergleich mit Boeing-Foto): Referenz FlightGear-747-8i-Modell von GitHub (FGMEMBERS/747-8i, .ac-Datei; GitHub ist
  aus dem Container erreichbar!) + Foto 03edf809 (gespiegelt, 2,7° gedreht, 111 px/m über Fensterteilung 0,508 m). Parser /tmp/acparse.py.
  Spitze 0,27 m unter der Achse (vorher 0,37 m darüber), Nase schlanker (b747-Tabelle neu, voll nach 14 m), sy 1,14 → 1,11, Buckel nur 0,83 m über
  dem Scheitel (top 0,48 → 0,25), Buckelverlauf aus FG-Oberkontur. Hauptdeck-Fenster ab 2,0 m (vorher erst hinter Tür 1) und 0,4 m über der Achse,
  Tür 1 bei 9,6 m (Foto, vorher 7,4), Oberdeck-Fenster R·0,85, Cockpitscheiben R·0,81–0,95 (vorher 1,05–1,19) mit hellem breitem Rahmen, Pfosten steiler
  (pilLean 0,45). Fenster als abgerundete Rechtecke (pw 4). Auge (−0,55; 2,8; −32,15).
- Kabinenfenster-Patch feiner (0,3 m statt 0,8 m, Abstand 0,015): an der stark gekrümmten Nase verschwanden Fenster halb im Rumpf.
- FlightGear-Repos (github.com/FGMEMBERS/…) als Mass-Quelle für weitere Typen nutzbar (A330, A340-600, A350, A380, C172P, SR22 …).
- Schriftzug neu (Luis: «langweilig», «über die Fenster wie bei vielen Airlines»): Hauptwort Inter 900 kursiv (Skew 0,2 in Metern) mit Farbverlauf,
  rechts roter Tempo-Balken (läuft nach hinten aus) und Nebenwort gesperrt (letterSpacing 0,38 em) auf der Grundlinie. Wird VOR den Fenstern gemalt →
  Fenster (mit hellem Rahmenring) bleiben sichtbar. Höhe a ≈ Fensterreihe (0,198; A380 0,2 zwischen den Decks; 747 hinter dem Buckel 0,37 L).
  Lage automatisch: Hauptwort darf keine Tür schneiden (Suche ±0,22 L um die Wunschstelle, Kosten = Überlappung), Nebenwort/Balken dürfen über eine Tür.
  Inter wird beim Laden von aircraft.js vorgeladen (document.fonts.load), sonst bleibt Arial im Textur-Cache.

## Version 14.3 (03.12.2026) – Grossraum-Flugzeuge 2. Runde (Luis: «747 sieht gut aus, der Rest nicht wirklich 1:1 … auch Triebwerke und Form»)
- A350: Nasentabelle aus Singapore-Seitenfoto (45 px/m, Spitze −0,41 H, Nase 11 m), Draufsicht deutlich spitzer (Breitenspalte 0,26 R bei s 0,03 …
  0,7 R bei s 0,36) – dadurch reicht die Scheibengruppe von vorn nur noch bis ~0,59 R wie beim Lufthansa-Frontfoto (vorher 0,75 R).
  Scheiben uP 2,64/2,83 m, Tür 1 bei 7,15 m. 747 unverändert.
- Neues Profilfeld sxC + cabF: obere Rumpfhälfte im Cockpitbereich schmaler (Einzug/«tumblehome»). WICHTIG: glatt über c ∈ [−0,35; 0,6]
  (smoothstep) und auch unter dem Äquator angewandt – mit pow(c,0,5) nur oben gab es eine Kante bzw. eine Delle («Entenschnabel»).
  Stark einziehen sieht schlecht aus → Breite lieber über die Draufsicht (Breitenspalte der NOSE-Tabelle) steuern; sxC nur 0,2 (A350) / 0,3 (A330, Spitze s 0,36).
- A330/A340: Breitenspalte schmaler/spitzer (Radom vorn rund), Seitenscheiben kürzer (w2m 1,05·0,198 H, w3m 1,0·0,198 H) → Gruppe von vorn ~0,66 R (SAS-Foto 0,65 R).
- A380: Cockpitscheiben höher (0,13–0,29 H statt 0,155–0,285 H, Emirates-Foto).
- Triebwerke nach Fotos neu proportioniert (Gondel L/D ≈ 1,65 statt 2,1–2,3): PW.g je Typ mit Gondelprofil np, Kernverkleidung cc, Kerndüse nz,
  Kegel pl=[Basisradius, Start, Länge] (Einheiten E.r / E.len), Fugen + rote Linie (nacMat parametrisiert), Metall-Lippe vorne als Textur.
  Trent XWB: Länge 7,6 → 6,0 m, bauchig vorn, hinten 0,7 D, schmaler beiger Ring + breite Bronze-Kerndüse + blauer Kegel; Trent 900: 7,3 → 6,0 m,
  schwarze Düse, Silberring, kurzer violetter Kegel (heller); Trent 500: 6,2 → 4,8 m, lange metallische Kernverkleidung, langer Stahlkegel;
  Trent 7000: 7,1 → 6,4 m, rote Linie 0,43; CFM56-5C: 5,0 → 4,6 m, r 1,06. fwd angepasst, damit der Einlauf am selben Ort bleibt.
  RR-Typen: Spinner als stumpfe Ogive (Lathe), dunklere Schaufeln (bladeRR). view.html engInfo erkennt jetzt auch LatheGeometry.

## Version 14.2 (03.12.2026) – Grossraum-Flugzeuge nach Fotos (Luis: «1:1 wie in den Bildern», v. a. Cockpitscheiben)
- Vergleich immer Foto | Bild nebeneinander: view.html kann jetzt `reln` (Kamera relativ zur Nasenspitze, Bruchteile der Länge), Canvas-Grösse per ?w=&h=,
  RoomEnvironment (Metalle). Skripte /tmp/mv.py (Spec-JSON) und /tmp/eng_view.py (Triebwerk). aircraft.js exportiert `__acTest` (prof, halfW, paneLayout) für
  Messungen (acT in view.html: Halbbreite der Nase in Höhe y über u).
- A330/A340 (ws 'a330', noseK 'a330'): SAS-Frontfoto ausgemessen (R ≈ 360 px): Frontscheiben 0,18–0,37 H über Rumpfachse, aussen 0,37 R; Gruppe nur bis
  ~0,63 R (unsere ~0,76 R – Nase müsste an der Kabine «eckiger» sein, Rest). Nase 0,135 L (L-346: 0,114), Tabelle schmaler, sxT («Kabine» oben
  schmaler, Wände steiler). R 2,82 → 2,9, sy 1,04 → 1,06 («dicker»). Seitenscheiben eigene Formen: 2 mit senkrechter Hinterkante, 3 mit Bogen (Azul-Foto).
- A350 (ws 'a350'): Singapore-Seitenfoto: Scheiben 0,6–1,38 m über Achse (0,2–0,45 H), Scheibe 2 0,84 m, 3 0,71 m (D-Form), A-Pfosten steiler
  (pilLean 0,35), Frontscheiben unten aussen tiefer (vIn), Maske 0,12. Nase 0,1 → 0,13 L, Tabelle schmaler, sxT.
- 747 (hump): Seitenscheiben ~0,45 m rechteckig (box), R·1,05–1,19.
- Front- und Seitenscheiben werden am A-Pfosten getrennt (lay.pil: davor nur Front-, dahinter nur Seitenscheiben) – vorher liefen sie bei spitzer Nase ineinander.
- Augpunkt: L-330/L-340 −28,0 (L-346 −33,8), L-350 −33,0 (Fenster wanderten mit der längeren Nase nach hinten).
- Triebwerke nach Fotos: Tabelle PW je Typ (a20n PW1100G, t7k Trent 7000, c5c CFM56-5C mixed, t5 Trent 500, txwb Trent XWB, t9 Trent 900, gx GEnx-2B +
  Chevrons an Fan-/Kerndüse), Kegel-Materialien plug/plugBlue/plugPurple/plugGold, Spinner dunkel (metalness 0,12), Schaufelspitzen 0,868 R.

## Version 14.1 (03.12.2026) – PW1100G-Triebwerk, Grenzkacheln im Luftbild-Stream
- Anlass Luis: Bildschirmfoto Genf→Sion «?!» (grellgrünes und braunes Rechteck im Luftbild bei Chancy) + Triebwerk nach PW1100G-Fotos, aber ohne grüne Einlauf-Auskleidung.
- Ursache Rechtecke (tools/pipeline/stream_probe.py, Job «probe»): SWISSIMAGE-WMTS liefert ausserhalb der Schweiz ein grelles, grünes Fremdbild,
  im Kanton Genf ist SWISSIMAGE herbstlich braun; IGN liefert innerhalb der Schweiz Weiss (Status 200). stream.js nahm für Grenzkacheln SWISSIMAGE →
  grüne Rechtecke in Frankreich. Jetzt: Grenzraster 1 km (BGRID), Kachel mit Grenze und Teil in Frankreich → beide laden, compose(): IGN, darüber
  SWISSIMAGE mit Clip auf die Landesgrenze (evenodd). IGN-Fehler je Kachel → st.frBad → SWISSIMAGE. Simulation mit echten Kacheln:
  tools: /home/claude/tools/streamtest.html + /tmp/streamtest.py (__streamTest-Export in stream.js). Genf bleibt bräunlicher (Aufnahmezeit swisstopo).
- Triebwerk a20n: neues Gondelprofil (bauchiger, Heck 0,83 R), nacMat(band,pw) weiss mit dünner roter Linie, Einlauf: polierter Ring (M.metalIn) +
  dunkle Auskleidung, 20 Schaufeln (fanBlades mit Pfeilung swp), M.spinDk, hinten Lathe: Kernverkleidung (M.coreCowl), Düsenring, dunkler Ring,
  Abgaskegel (M.plug, bronze). Alter Kern war verkehrt herum (hinten breiter) → flache graue Scheibe. view.html hat jetzt RoomEnvironment (Metalle).
- Leitungen: Ausblenden 250–1300 m (Seilbahnen 500–2400 m).

## Version 14.0 (03.12.2026) – «alles davon»: Strassen/Bahn/Leitungen/Seilbahnen, ferne Häuser, BW, Basel-Farben, Flugzeug-Details, Notlandung
- **Linien** (`tools/pipeline/osm_lines.py` → `data/lines.txt`, Format SSL1 im Kopf der Datei; `js/osmlines.js`): CH-Auszug openstreetmap.fr, 547 k Stücke
  (≤ 400 m je 2-km-Block), 2,2 Mio. Punkte, 273 Bahn-Ketten > 3 km, 9,6 MB b64. Tunnel nicht gezeichnet (Ketten behalten sie mit Merker).
  Zeichnen blockweise um die Kamera (Radius ≈ Häuser-Radius×1,1, 4–9 km): Strassen-/Gleisbänder auf dem Gelände (Brücken: Höhe zwischen den Enden),
  Fragment-discard unter Luftbild (ORU/orthoAt wie gfx hideUnderPhoto), Autos je Stück (Einbahn/Autobahn in Zeichenrichtung), Laternen (Points, nachts),
  Gittermasten (InstancedMesh, Höhe nach Spannungsklasse), Seile mit Durchhang (LineSegments, Ausblenden 0,6–2,6 km), Seilbahnen: Stationen an
  Enden, Masten, Seile, fahrende Kabinen (Pendelbahn hin und her, Gondeln/Sessel umlaufend).
- Kollision Seile: Segment-Raster 64 m je Block, Test Strecke(Bewegung dieses Bilds)–Strecke(Seil) für Rumpf + 8 Punkte auf den Flügeln → «In eine Leitung geflogen!».
  Getestet: erzwungener Flug ins Seil bei Olten → Absturz. debugSeg(x,z) für Tests.
- Ferne: Hauptstrassen + Bahn aus OSM in die Geländetextur gemalt (in CH statt der groben ROADS; ausserhalb CH bleiben ROADS). Altes ROADS-Band in CH weg.
- Züge (ground.js): in CH auf den 64 längsten OSM-Ketten (LOWMEM 28), Höhe geglättet, Tunnel unter Gelände, Brücken über Gelände; alte grobe Linien nur
  ausserhalb CH (Stücke > 2,5 km). Autos alter Art nur noch ausserhalb CH (140 statt 420).
- **Ferne Häuser** (osmhouses.js): Ring R−2 km … min(1,9R, R+8 km) als Klötze (Fläche ≥ 45 m², Farbe Dach/Wand gemischt), nicht bei LOWMEM.
  Grosse «Türme» (> 18 m, Kühltürme) ohne Spitzhelm.
- **Baden-Württemberg**: Geofabrik freiburg-regbez von GitHub aus geladen (160 MB) → Rechtecke basel 39 k + hochrhein 127 k; gesamt 3,99 Mio. Häuser.
- **Basel-Farben**: ign_ortho.py affiner Farbangleich IGN→SWISSIMAGE (lstsq, 789 k Punkte, MAE 26,4 → 23,8); fehlende IGN-Kacheln (graue Quadrate)
  lokal aus den alten Kacheln mit derselben Matrix gefüllt (Erkennung: flache Rechtecke, lstd < 0,9, Fläche > 4000 px); danach ortho_clean bsl.
- Flugzeuge (aircraft.js): Cockpitfenster a320-Stil für l330/l340/l346; Fan-Schaufeln (fanBlades), Hitzeflimmern (heatMat, HEAT_U), Schubumkehr-Kaskaden,
  Spoiler (5 je Flügel, Boden 0,78 rad / Luftbremse 0,42), Bugfahrwerksklappen; Fenster-Glanz, Schmutz/Abnutzung in der Lackierung.
- Spiel: Lektion l10 «Notlandung im Feld» (engFail), gradeOutlanding (Sinkrate/Tempo/Querlage/Gelände), fx.js (Wrack, Feuer, Rauch, Kaminrauch Winter),
  litU/litFrac (Anteil beleuchteter Fenster nach Uhrzeit).
- Achtung GLSL: Fehler im windowShader zeigen sich weder in ESLint noch im Smoke-Test (Wände unsichtbar) → immer Bild prüfen.

## Version 13.9.1 (03.12.2026)
- Triebwerke von hinten durchsichtig (Gondel = Rotationsfläche nur aussen, Fan-Scheibe nur vorne sichtbar, Kern offen): neu M.duct (BackSide, Innenwand
  hintere 55 % der Gondel) + M.fanBack (Scheibe nach hinten), Kern geschlossen – gilt für alle Airliner-Triebwerke.

## Version 13.9 (02.12.2026) – Echte Gebäude ganze Schweiz, Basel-Luftbild, Kollision, A320neo-Form
- Anlass Luis: Häuser stehen «irgendwo» (erfundene Häuser um TOWNS), Strengelbach/Zofingen unvollständig (Häuser fehlen/unfertig, Rand, Lage), A320neo-Form nach Fotos
  (v. a. Cockpitfenster), rötliche Böden bei Basel weg + Frankreich-Luftbild, Haus-Kollision, Landen überall.
- Strengelbach: Ursache = rwObstacle (1:40-Schneise 4 km) des Platzes ZOF löschte echte sb3d-Häuser. rwObstacle(…, real=true): bei kleinen Plätzen nur Piste
  + 12 m Streifen + 30 m Überlauf, Schneise 1:15 bis 1,2 km (realcity, OSM-Häuser). Erfundene Objekte weiter mit alter Regel.
- **OSM-Häuser** (`tools/pipeline/osm_houses.py` → `data/houses.txt`(+_2…), Format SSH1 im Kopf der Datei beschrieben; `js/osmhouses.js`):
  Quelle Schweiz-Auszug (Geofabrik von GitHub aus nicht erreichbar → Spiegel download.openstreetmap.fr), Grenzräume (Basel, Genf, Hochrhein, Vorarlberg,
  Liechtenstein, Como) über Overpass in 0,15°-Kacheln, Doppelte über OSM-ID. osmium-tool 1.16 (kein -q!) + pyosmium. GWR (public.madd.bfs.admin.ch/ch.zip,
  data.sqlite, Tabelle building: GKODE/GKODN/GASTW/GKLAS/GBAUJ/GSTAT, 3,2 Mio.) → Punkt im Grundriss → Geschosse, Klasse, Baujahr.
  Je Gebäude kleinstes umschliessendes Rechteck; Füllung < 0,78 → Raster + Schnitte an Stufen (bis 4 Rechtecke, nur wenn Füllung +0,12).
  Traufhöhe: height-Tag, sonst Geschosse·2,95+0,4, sonst Typ/Fläche; Dach: roof:shape, sonst Typ/Klasse/Baujahr (neue MFH oft flach), Neigung 28–50°.
  Kirchtürme: building:part=tower/steeple/bell_tower und man_made=tower+bell_tower → Turmhelm. Abdeckung (1-km-Zellen): Landesgrenze (area_ch BORDER) + Grenzraum-Rechtecke.
  Ergebnis: Schweiz-Auszug openstreetmap.fr (mit ~5–10 km Grenzstreifen: Saint-Louis, Weil, Lörrach, Konstanz, Annemasse, Liechtenstein) + Nachbar-Auszüge
  Haut-Rhin, Haute-Savoie, Ain, Vorarlberg, Lombardia (zugeschnitten auf die Rechtecke; Baden-Württemberg-Name nicht gefunden), Overpass zu langsam (> 1,5 h, abgebrochen).
  Schweiz allein: 3 013 910 Grundrisse → 3 282 882 Rechtecke (231 205 geteilt, 162 897 < 15 m² weg), GWR-Treffer 2 382 104 (79 %), height 6 958, building:levels 167 852.
  Gesamt 4 008 202 Rechtecke, davon 185 792 doppelt (gleicher Bau in zwei Auszügen; lokal entfernt, Pipeline prüft jetzt SEEN auch im Auszug) → 3 822 410.
  Packen (houses_pack.py, SSH2: 0,5 m, Richtung 7 Bit, Art statt Farben, Dachhöhe aus Neigungsklasse, zopfli): 20,0 MB gzip → 26,6 MB Base64 (houses.txt + houses_2.txt).
  Spiel: Zellen mit echten Gebäuden zählen auch ausserhalb der Grenze als abgedeckt (Saint-Louis usw.).
- Spiel: Blöcke 2 km, gebaut im Zeitbudget (5–12 ms/Bild, beim Teleport 400 ms) bis Radius Q.houseR (11/8,5/6/4 km, Sparmodus 3,5 km), weg ab R+2,5 km.
  Wände: InstancedMesh mit windowShader (+ iFac: Scheune/Garage ohne Fenster, Büro Fensterbänder), Decke = Flachdach (Dachfarbe/Luftbild); Dächer: Satteldach-Prisma,
  iRid schiebt die Firstpunkte zusammen (Walm 1−w/d, Turmhelm 0), flatShading, Luftbild-Farbe (orthoAt), Schnee. Alpen (> 1050 m): Stein-/Blechdächer, Holzwände.
  Nicht in sb3d-Gebieten (inReal), Flugplatz-Flächen (airportNear+12 m), OSM-Hallen, Schneisen. Nachtlichter: jedes 20. Gebäude (Sparmodus 40.).
  W.inHouses(x,z): dort keine erfundenen Häuser/Bauernhöfe/Hochhäuser/Kirchen (world3d okSpot, gfx Kirchtürme), Satellitenbild ohne rote Dachpixel, keine Fake-Strassen (cls.a=0).
- **Kollision**: hitIndex (gedrehte Quader in 48-m-Zellen) je OSM-Block und für alle sb3d-Gebäude (PCA-Achse, ohne Flughafengebäude) → W.hitBuilding(x,z,y,r);
  main.js prüft Rumpf + beide Flügelspitzen (wingTip·0,92), ab 5 m/s am Boden bzw. 12 m/s in der Luft → «In ein Gebäude geflogen!».
- **Aussenlandung** (flight.js): ausserhalb Piste/Platz erlaubt bis Hang 0,16 und Sinkrate 1,8·ldgSink; Absturz im Wald (WF.isForest = world.isForest), am Steilhang,
  zu hart; Rollen: Hang > 0,18 oder > 9 m/s in den Wald → Absturz.
- **Basel/Genf-Luftbild** (`tools/pipeline/ign_ortho.py`): IGN BD ORTHO (WMTS data.geopf.fr, Zoom 18) ins LV95-Raster umgerechnet, mit SWISSIMAGE (wo vorhanden) weich gemischt;
  Region bsl E 2603–2611 / N 1268–1275 (56 Kacheln, Flughafen bis Saint-Louis/Huningue), gva 2495/2496_1123 (vorher skip). ortho_clean (bsl→LFSB) lokal: Flugzeuge weg.
  stream.js: Kacheln ganz in Frankreich (alle Ecken ausserhalb CH, grobe Grenzlinie inFR) von IGN statt swisstopo; eigene Fehlerzählung (frDead), stört den swisstopo-Stream nicht.
- **A320neo/A321neo** (aircraft.js): ws:'a320' – Frontscheiben grösser (yb 0,305H, yt 0,585H), Aussenkante fast senkrecht (xt 0,95), Unterkante zur Mitte abfallend (ob 0,07),
  grosse erste Seitenscheibe; schmaler schwarzer Rahmen (0,075 m, Pfosten schwarz) mit feiner grauer Linie an der Scheibe. Gondel a20n (LEAP-1A wie SWISS): len 4,9, Profil voller,
  Düse r·0,76, Kern grau, kurzer Abgaskegel, Strake innen oben, Hitzeschild am Pylon. Sharklet: rb 0,62, cant 11, Blatt gerade gepfeilt (le: Pfeilung erst nach dem Bogen).
- Testwerkzeuge: tools/dev/shot.py CAM='[px,py,pz,tx,ty,tz,fov]' + Ansicht custom (view.html).

## Version 13.8 (02.12.2026) – Anflugplaner: Höhenprofil
- Anlass: Luis «Routen schlecht abgestimmt bei Steigung/Sinkflug». Messung (tools/dev/anflug, 9504 Bahnen, 20 Plätze, 4 Flugzeuge, 8 Richtungen × 8/25/60 km × tief/mittel/hoch):
  vorher 54 % mit Sprung am Start (zu hoch → Bahn beginnt bis 8 km tiefer, cr ≥ y0 aber TOD vor dem Start), 23 % unmöglich steil steigen (Gelände nur als laufendes Maximum, keine Vorausschau),
  71 % Klippen beim Sinken (nach dem Grat, vor dem IF: Reserve 300 m vor dem IF gegen IF-Höhe mit 260 m).
- approach.js fly(): Profil neu. Untergrenze lo = Gelände + Reserve (letzte 3 km vor IF auf 60 % auslaufend); Sinkpfad Dn zum IF mit gE = 3° oder, wenn y0 darüber, (y0−yIF)/sIF bis GDX
  (Jet 0,085, Prop > 8 t 0,1, leicht 0,12); ys = max(min(y0+gc·s, cr, Dn), y0−GDX·s); Vorausschau rückwärts r = max(r−gc·ds, lo) (rechtzeitig steigen);
  Steigphase nie runter, Sinkphase nie rauf; vorwärts höchstens GDX sinken; nie schneller als gc steigen (dann judge «zu nah am Gelände»). gc Jet 0,065 (> 150 t 0,05).
  vex = Überhöhe am FAF (über IF ankommen ist gut, wenn man auf dem Endanflugkurs mit GDX herunterkommt), cdef = fehlende Steigleistung.
- judge: score = 1e7 − L − 250·max(0, vex−40); Suche läuft weiter, bis sicher UND vex ≤ 40 (höchstens 150 ms nach der ersten sicheren, gesamt 350 ms).
  Rückfälle (Zeitbudget 450 ms): (1) IF weiter hinaus auf die Pistenachse (mkIF, bis 3 Schritte à 1,2·vex/GDX), (2) Abbaukreise: Wegpunkt mit orb=n, dir, r
  (Radius für Einflugtempo max(1,5·Vref, min(v, 2,1·Vref)) bei 25°), Orte neben IF, über dem Platz, auf der Route wo unter dem Kreis wenig Gelände; (3) bei !ok und cdef > 40 Steigkreise am Start.
- fly(): Kreise am Wegpunkt (pts.orb=1), Schleife läuft auch, wenn der Kreis am letzten Wegpunkt vor J liegt. approachGuide: nächster Punkt erst knapp voraus suchen,
  Index-Abstand kostet 2 m/Punkt (sonst sprang die Führung in die nächste Kreisrunde); Hinweise Sinkrate aus der Bahn, «steiler als 3°, Luftbremse (B)», Abbau-/Steigkreise, Überhöhe.
  main.js: AP vor und in Kreisen höchstens 1,5·Vref; setAppr-Toast nennt Kreise/steilen Sinkflug, Warnung bei fehlender Steigleistung eigens.
- Ergebnis (7128 Bahnen): Sprünge 0 (vorher 3807), zu steil steigen 0 (vorher 1697), grosse Plätze zu steil sinken 6,5 % (vorher 49 %), Überhöhe > 150 m dort 1 %.
  Bergplätze: Überhöhe > 150 m noch in 22 % (v. a. 4000 m hoch 8 km vor Samedan/Meiringen/Ambri – Tal zu eng für Kreise) → Hinweis in der Führung. 219 «unsicher» statt 0:
  vorher schien die Bahn nur dank unmöglichem Steigen sicher (tief gestartet vor Bergen). Rechenzeit grosse Plätze p90 28 ms, Berg p90 ~400 ms, max ~0,8 s (vorher 0,25 s).
- Autopilot-Flüge (flytest.js): ZRH 14 aus 3500 m/15 km (4,3°) und 6500 m/12 km, GVA 22 aus 9000 m/40 km, Samedan – Abweichung meist < 15 m, ohne Neuberechnung.

## Version 13.7 (02.12.2026) – Fluggastbrücken Genf und Basel
- airports3d: jetBridges(g,id,p,h,F,piv,fix,ll) → oneBridge() je Tür. Ohne piv wie Zürich (Rotunde 9 m vor der Fassade, F). Mit piv: Rotunde am gemessenen Drehpunkt, fix = Ansatz der Festbrücke an der Fassade (0 = Rotunde direkt am Gebäude), ll = WGS84 statt LV95. Zürich unverändert (Screenshot g340).
- GVA_STANDS (22): A1–A5, A8–A10, F61 (Achse = OSM-Standlinie, Nase 13 m vor deren Ende, Drehpunkt = OSM aeroway=jet_bridge-Anfang + 2 m nach aussen), B31–B34/B41–B44 (Satelliten 30/40: Flugzeuge tangential im Gegenuhrzeigersinn, linke Seite zum Satelliten, Tür L1 4 m vor der Drehpunkt-Projektion; B41 10 m nach Westen wegen Rollweg «Inner»), C15–C19 (Aile Est, Fassade g = 1 910 499 in Richtung 136,4°, Nase 16 m davor, Brücken wie Zürich mit F). Kurs im Spiel aus zwei LV95-Punkten (Genf: LV95-Nord = 359,0°).
- BSL_STANDS (6, WGS84): Basel-Mulhouse hat laut Wikipedia 6 Brücken = die 6 Ausbuchtungen (Festbrücke + Querstück) im OSM-Terminal 481916833. West-Jetée 25/24/22/34 Kurs 65° (wie OSM-Stand 22), Tunnel 160–200°, 21–22 m; Verbindungsbau Nord 21 (Kurs 156°), Süd 44 (Kurs 6,5° wie das Flugzeug im IGN-Bild). Prüfung mit shapely: kein Überlapp mit Terminal, ≥ 33 m zu Rollweg-Achsen, ≥ 7 m zum Nachbarn.
- OSM_HALLS + osmHall(): Glasbau aus OSM-Grundriss (Wände mit UV in Metern, facadeMat 8 × 4,2 m, Dach triangulateShape) – Genf Aile Est (19 m, fehlt in swissBUILDINGS3D), Basel Terminal (13 m) + 2 Nebenbauten + 2 Gepäckhallen (7 m). Basel ohne erfundenes Terminal; clearOf meidet die Grundrisse (inHall), Bäume/erfundene Häuser auch (export inOsmHall, world3d).
- gateStands(): Flugzeuge (addParked abs), Brücken, Bodenfahrzeuge; parkOnStands(…,excl) lässt 60 m um diese Stände frei; main.js: Stand gilt als belegt bis 45 m um abs-geparkte Flugzeuge (vorher 30 m) – Gate-Start in GVA/BSL landet nicht in einem Flugzeug.
- Mess-Werkzeuge (Pipeline, nur zum Ausmessen): osm_gates.py (Overpass: Terminals, jet_bridge, Gates, Stände), ortho_raw.py (SWISSIMAGE-Kacheln roh 4096² aus raw_ids.txt, Genf mit Flugzeugen an den Gates), ign_raw.py (IGN BD ORTHO für Basel, Licence Ouverte). Jobs-Wörter gates/raw/ign.
- Kontrolle: Screenshots (Übersicht, Draufsicht, Tür-Nahaufnahme je Bauart) – jede Kabine sitzt an Tür L1 (Grossraum L1+L2); Gate-Start GVA/BSL ohne Fehler; Rauchtest OK.

## Version 13.6 (02.12.2026) – Gelände, Zeitraffer, Tests
- Terrain-Shader: Schneegrenze sl0 = 2750 − 900·Frühling − 150·Herbst (Winter 330), Nordhang −300; Alpine Zone 1850–2500 m (oliv/grau, ×0,75, nicht in Siedlung); Gletscher 2500–2900 m.
- Felder: Drehwinkel je Gebiet + Rauschen, Koordinaten-Warp ±18 m, Zellgrösse je Gebiet (130–220 × 70–125 m), 45 % der Felder an zufälliger Stelle geteilt (Hecke an der Teilung).
- Seeufer: lkTex (N1², R/G = Seespiegel·16, B = 255 bis 3 Gitterpunkte um den See, Nearest) → Streifen 0–2,6 m über dem Spiegel (Kies/Sand, Schilf nach Rauschen), nicht an steilen Ufern.
- Zeitraffer: G.warp 1/2/4 (Z), step(dt·warp), aus bei Boden/AGL < 300/Strömungsabriss/Absturz/Lektion, nur Freiflug + Aufträge; Anzeige #warp.
- Genf 2497_1121: 7 Flugzeuge (Gates + Fracht) per Hand ausgewählt, Maske = Abweichung vom Median-Belag (61 px) im Kreis, Inpainting TELEA, leichtes Rauschen; _l neu.
- CI: .github/workflows/test.yml – ESLint (tools/test/eslintrc.json) + tools/test/smoke.mjs (Playwright, SwiftShader, ?lite, 5 Flüge: l320 ZRH, alpina GRE Luft, rega BRN, segler Luft, titlis EMM Kaltstart; Fehler = pageerror/console.error ohne Netzfehler). Lokal: CHROME=/usr/bin/google-chrome THREE_DIR=…/node_modules/three node smoke.mjs <repo>.
- Offen (erledigt in 13.7): Fluggastbrücken Genf/Basel.

## Version 13.5 (02.12.2026) – Flugplan und VOR
- js/nav.js: VORS (11 VOR/DME aus OurAirports navaids.csv, toXZ), brg(). Karte: blaue Sechsecke mit Kennung/Frequenz (Kennung ab Wkm < 260, Frequenz < 90), poiNear findet VORs ('VOR KLO Kloten', p.vor).
- Flugplan: Kartenknopf #mapPlan (MV.plan) → setWp hängt an G.plan an (G.planFrom = Startpunkt des Abschnitts), G.wp = plan[0]; erreicht → shift, Autopilot nav weiter, sichere Höhe routeSafeAlt; apprMenu im Plan-Modus aus. wpInfo zeigt VOR-Frequenz, Kurs, Radial (QDR = Kurs+180), Ablage (Kreuzprodukt, > 150 m) und Restpunkte. Test-Hook __af.__setWp(x,z,plan).

## Version 13.4 (02.12.2026) – Checklisten, Kaltstart
- js/checklist.js: createChecklist(ctx) → reset(cfg,F), toggle (X), key(F,n), update(F,dt). Phasen: Anlassen (nur F.cold && !ok), Vor dem Start/Start (am Boden), Nach dem Start (vy > −1,5, AGL < 1800), Anflug und Landung. Punkte mit id sind Aktionen (bat, pump, bcn, start, av), Klick oder Ziffer.
- Kaltstart: cfg.cold (Freiflug-Chip fCold, nicht Heli/Segler, nur Bodenstart) → F.cold {bat,pump,bcn,av,eng[],k,tk,spin,ok}; flight.js: solange !ok folgt F.eng nur spin (Anlasser, max 0,06·Anteil); Propeller-rpm = F.eng·3, Ton 'none' bei F.eng < 0,004; Bildschirme (scrM-Materialien) dunkel bis av. Anlassdauer: Kolben 4 s, Turboprop 8 s, Jet 14 s je Triebwerk.
- main.js: CTX-Getter für audio (TDZ!), ACTS 'check' KeyX.

## Version 13.3 (02.12.2026) – Cockpit Kleinflugzeuge/Segler/Heli
- cockpit.js else-Zweig neu: Brett pz −0,8, Neigung −0,16, onP(h,d) für Teile auf der geneigten Fläche; Canvas-Paneltextur (Schalterreihe, Sicherungen, Typname), Blendschutz mit Polsterkante; Bildschirme mit G1000-Rahmen (Softkeys/Knöpfe); Rundinstrumente drawGauge (asi/alt/vario/att, 192², 20 Hz) zwischen PFD und MFD (GA), Segler asi/vario/alt + Kompass ohne Pfosten, Heli 4 Bildschirme + Horizont + Collective; Steuerhorn (yoke) mit z0, Knüppel mit userData.tilt; Motorhaube nur Einmotorige, hinteres Ende hinter dem Brett.
- camera.js: Klasse ck (HUD-PFD/System ausgeblendet) jetzt für alle Flugzeuge in der Cockpitansicht. Airliner-Bildschirme 0,21×0,205.

## Version 13.2 (02.12.2026) – Luftbilder Grenchen, Emmen, Altenrhein
- ORTHO_REGIONS + ortho_fetch.REGIONS: gre 2596–2600/1224–1227, emm 2664–2668/1214–1219, ach 2758–2762/1260–1263 (44 Kacheln, alle mit SWISSIMAGE, auch Altenrhein-Ost). Pipeline: tools/pipeline/ortho_ids.txt wählt Gebiete (Workflow übergibt sie an ortho_fetch).
- ortho_clean: gre/ach angewendet (Business-Jets/Kleinflugzeuge weg), emm bewusst nicht (keine Flugzeuge im Bild, die Reinigung hätte Hallenschatten und Autos verschmiert → graue Flecken).
- Kontrolle: Foto unter den Pisten-Mittellinien (7 Punkte) überall Belag, 40 m daneben Gras → Pisten deckungsgleich; echte Gebäude (sb3d) vorhanden.

## Version 13.1.2 (28.11.2026)
- Pausenmenü Grafik: immer 5 Chips (lite/low/medium/high/ultra), setQualPause: aus LOWMEM heraus settings.lite='off' + setLite (sticky weg), applyQuality sofort, Hinweis + «Jetzt neu laden» (löscht swissSky-alive, damit kein Absturz-Merker). 'lite' → settings.lite='on'. qualPend hält die Auswahl bis zum Neuladen.

## Version 13.1.1 (27.11.2026)
- Jahreszeit: startFlight nimmt mission.season, sonst cfg.season, sonst save.free.season (Aufträge/Missionen vorher immer Sommer). Menü: Chip setzt world.setSeason sofort (CTX.world), showMenu mit save.free.season statt Sommer.

## Version 13.1 (26.11.2026) – Jahreszeiten, Airliner-Formen
- Jahreszeiten: world.setSeason('spring'|'summer'|'autumn'|'winter') (setWinter = Kurzform). ORU.orSea (vec4 Winter, Herbst, Frühling), orLaub (R8-Textur 1537², Laubholzanteil aus forest_fine, orLB = x0,z0,Breite). GLSL seasonPhoto(c,wp,sea) in ORTHO_GLSL_HEAD: Vegetation = Grünüberschuss, dunkel = Wald; Herbst Laubwald orange/gelb/braun nach Laubanteil, Felder Stoppelgelb; Frühling frischgrün + Blütenpunkte (step 0,993); Winter Schnee über Fotos. Wirkt auch auf Gelände ohne Foto (orSea.y/z). Bäume: fillGen-Farben je Jahreszeit, Neuverteilung bei Wechsel (center zurückgesetzt). Dächer Winter: realcity mix(…, 0,80/0,83/0,87, orSea.x · (flach 0,55 / steil 0,8)).
- Menü: Frühling/Sommer/Herbst/Winter-Chips; Live-Wetter: März–Mai Frühling, Sept–Nov Herbst, Dez–Feb oder Schnee/kalt Winter.
- Airliner: Klappen max. 0,42 rad (24°, vorher 0,6); Kanus kleiner (0,05/0,07·R), hinten stumpf (ftR Ende 0,22), hinterer Teil c·0,3. surface(): Enden in Flugrichtung geschert (|ax.x| > 0,7) – vorher senkrecht zur gepfeilten Scharnierlinie, innere Klappenecke steckte bis 1,9 m im Rumpf und kam ausgefahren unter dem Bauch neben dem Mittelfahrwerk hervor («Räder durch die Flügel»). Test /tmp/clr.py: keine Klappe über Rädern (A320–A350); 747/A380 seitlich neben dem Körperfahrwerk.
- Airbus-Flügel + Hauptfahrwerk nach vorn (wing.z0, main.z − d, cg + d; Physik unverändert): l320 2,2, l32n 2,0, l330/l340 3,1, l346 2,3 m → Radstand l320 16,7, l330/l340 25,5 (A340-300: 25,6), l346 32,5.
- Lackierung: kein Buchstabe mehr auf dem Seitenleitwerk (alle Typen; finMats letter ''), L-380 Standard wieder LUIS «clean» (alter Farbbauch-Standard im Spielstand → einmalig clean, C.livV13). tailDecal (unbenutzt) entfernt.

## Version 13.0 (26.11.2026) – feine Berge, echte Wälder, Pisten frei
- Pipeline (jobs.txt «fine forest»): terrain_fine.py → swissALTIRegio im Feinraster CELL/4 (12289², 30 m), Abweichung zum 120-m-Grundraster (Dreiecke wie heightAt), Seen 0, Ufer ≥ Spiegel+0,8. fine_pack.py: nur Schweiz + 3 km (weich), 1-m-Stufen bis ±60 m, darüber 5 m, WebP-Atlanten (16×16 Kacheln à 256²) → data/terrain_fine.txt (Base64, 21,9 MB binär, 895 Kacheln). GDAL: Datensatz-Referenz halten (gdal.Open(...).GetRasterBand → Absturz), grosse .tif nicht nach daten-out.
- forest_fine.py: Waldmischungsgrad LFI (10 m, Wert = LAUBholzanteil %: Engadin 17, Tessin 71) → Klassen 1 Nadel (<30) / 2 Misch / 3 Laub (>70), 2 Bit je Knoten, gzip → data/forest_fine.txt (5,3 MB).
- worldgen: FINE.T/W, fineD/fineForest, heightAt = baseAt + Dreiecks-Interpolation der Abweichung (Feindreiecke liegen in den Grunddreiecken → Netz = heightAt exakt, Test md 0). Flugplatz-Ebenen: Abweichung beim Laden ausgeblendet (prepFine, enc/lut je Format). ?coarse oder Sparmodus → ohne.
- world3d: Gelände als Viertelbaum je grosser Kachel (512 Feinzellen): Stufen s=1/2/4/8/16/32 Feinzellen, maxNode s1 64, s2 128, s4 256; LOD [1,1800],[2,3600],[4,6500],[8,14000],[16,32000]; Blätter einer Kachel auf einmal tauschen; Update nur nach > 30 m Bewegung oder offen (pending). Harness: LOD folgt dem Flugzeug, nicht __dbgCam → «tp» benutzen.
- Wald: CHM (Landesgrenze 240 m, Canvas) → in der Schweiz isForest aus LFI (11 Nadel 93 % Nadelbäume, 12 Misch 50 %, 13 Laub 8 %), Geländefarbe FO aus Feinwald; ausserhalb erfunden. IGPU: Q.trees ≤ 22000, Radius ≤ 3300.
- rwObstacle(x0,z0,x1,z1,top): Piste+Streifen (w/2+60, klein +35; ±90 m Länge) frei; Schneisen 4 km, Halbbreite w/2+60+0,15·d, Fläche Pistenhöhe + d/40 − 2. Angewendet: echte Gebäude (Ecken zusammenfallen, Indizes trotzdem lesen!), erfundene Häuser (okSpot +45 m), Kirchtürme gfx (+60), Bäume (±6 m, +34).
- flight.js: Bugrad zuerst nur Absturz bei Nase < −11° oder (< −5° und Sinken > 1,4·ldgSink); sonst Hinweis.
- Realcity-Dächer: roofPhoto() = statische Luftbilder + Stream-Ebenen 0/1 (≤ 2 m); grobe Ebenen nur 30 % Farbstich.

## Version 12.4.2 (26.11.2026) – Einfrieren durch Shader-Neuübersetzung
- Gemessen auf Luis' Laptop (12.4.1, Sparmodus): EIN renderer.render dauerte 20,3 s und übersetzte 30 Programme. Ursache: buildModel(...,{landingLight:true}) hängte eine THREE.SpotLight an jedes Modell (auch KI-Verkehr) → numSpotLights ändert sich bei jedem Auftauchen/Verschwinden → alle beleuchteten Materialien neu (ANGLE/D3D11 ~0,7 s je Programm).
- Jetzt: parts.spot = {intensity, at, to} (nur Markierungen); main.js LAND = eine SpotLight in der Szene (immer da, Intensität 0), folgt G.model (landLight()). Test progs.json: Programme bleiben beim Spawnen konstant.
- Regel: Lichterzahl, castShadow und Nebeltyp zur Laufzeit NIE ändern.

## Version 12.4.1 (26.11.2026) – Einfrieren
- traffic.js lod(): parts.lights ist {P,u,pts} (kein Object3D) → TypeError in jedem Bild, sobald KI-Verkehr da war → Rest der Schleife (Render!) übersprungen = eingefrorenes Bild. Jetzt L.P.traverse.
- main.js safe(tag,fn): Verkehr, Attraktionen, Funk, Gelände/Bäume, Luftbild, Stream, Flugplätze einzeln abgesichert; Fehler einmal als Toast + console.error.
- Lehre: Tests müssen > 60 s Spielzeit mit KI-Verkehr laufen (traf.json: traffic.update 240× mit dt 0,5).

## Version 12.4 (26.11.2026) – Ruckeln
- Messung auf Luis' Laptop (eingebauter Browser, Intel Iris Xe, ANGLE D3D11, DPR 2, Qualität «Hoch» → 2160×1350): Bild ~66 ms, davon composer.render ~50 ms (GTAO: zweiter Szenendurchgang + overrideVisibility über 5000 Objekte), direkt ~22–30 ms, fast alles CPU in renderer.render (~1000 Draw-Calls). Übrige Spiel-Logik < 5 ms. Messung im versteckten Fenster: rAF über MessageChannel ersetzt, gl.finish je Bild.
- AO «Auto» nur noch Ultra ohne IGPU. IGPU-Erkennung über WEBGL_debug_renderer_info (Intel/Iris/UHD/Radeon Graphics/Mali/Adreno/SwiftShader …): pr ≤ 1 (Ultra 1,25), PCFShadowMap, Schattenkarte 2048.
- perfTick Stufe 6 schaltet Schatten nicht mehr ab (Shader-Neuübersetzung = 1,1 s Hänger), sondern halbiert die Schattenkarte.
- stream.js: Leeren per Framebuffer+Scissor (danach renderer.resetState()), Kacheln createImageBitmap(resizeWidth/Height) → texSubImage2D aus ImageBitmap mit UNPACK_SKIP_PIXELS/ROWS (nur Teil im Fenster), Budget 3 ms / 12 Kacheln je Bild. Getestet: Toroid-Umbruch und Ausrichtung stimmen (Dump der Ebenen).
- ortho.js: scharfe Kacheln fetch → createImageBitmap(imageOrientation:'flipY'), Texture.flipY=false, needsUpdate=true (sonst schwarz!), renderer.initTexture höchstens eine je Bild.
- Abgestellte Flugzeuge: Instanz-Gruppen 3 km statt 250 m (ZRH 247 → 159 Draws), FARC-Liste: Layers-Maske 0 ab 12 km (visible bleibt der Gate-Logik). traffic.js: lod() ab 14 km nur Lichter + Kondensstreifen. Attraktionen ab 20 km aus.
- HUD ohne backdrop-filter (Weichzeichner jedes Bild unter jedem Feld).
- Pause: Einheiten + Grafik (applyQuality: Auflösung, Bloom, AO sofort; Rest ab Neuladen). Fotomodus aus Pause → Weiter zeigt HUD wieder.

## Version 12.3 (26.11.2026)
- **Anflug** (`approach.js`): neue `dubins()` (LSL/RSR/LSR/RSL/RLR/LRL, Radius R). `fly()` simuliert nur noch bis zum letzten Wegpunkt vor der Pistenachse (J = erster Punkt auf der Achse: IF, bei schrägem Zwischenanflug der FAF), dann Dubins-Kurve auf J mit Pistenkurs, danach exakt `at(d)` auf der Mittellinie bis zur Schwelle. Messung vorher: Endanflug bis 4 km neben der Achse, Kursfehler bis 16°; nachher 0 m / 0,0° an allen Plätzen. AP-Test GVA (Start über Lausanne): Querablage im Endanflug ≤ 3 m, Landung.
- **Flugzeuge aus Luftbildern** (`tools/pipeline/ortho_clean.py`, OpenCV): Maske = OSM-Vorfelder + Rollwege (Breite+4 m, ohne Kanten auf Pisten) + Standplatz-Kreise 40 m − Pisten − Gebäude (swissBUILDINGS3D-Dreiecke aus buildings.txt + OSM-Grundrisse aus `osm_buildings.py`, nötig z. B. für Genf «Aile Est» 2021). Belag-Mittel (LAB, Gauss σ 12 m, nur heller grauer Beton, 2× Ausreisser weg); hell/farbig > Schwelle = Kandidat, dunkel nur ≤ 15 m neben Hellem; Öffnen 3×3, Schliessen 7×7; Komponenten 60–30000 px, Seitenverhältnis ≤ 4,5, Rechteckfüllung 0,12–0,78; Füllung Belagfarbe + Rauschen, weicher Rand. Quelle: Pipeline-Ausgabe ortho/ (unverändert), Ziel data/ortho. GVA ~64 000 m² entfernt.
- `sb3d_build` Dubletten: gleiche Mitte (< 4 m) und ähnliche Ausdehnung statt «Mitte im Rechteck» (schräge Gebäude schluckten Nachbarn).
- **Karte** (`hud.drawMap`): Schrift × (Canvas-Breite / Anzeige-Breite); Orte nach sichtbarer Breite (> 200 km nur Städte r ≥ 2000, > 100 km r ≥ 900, > 60 km r ≥ 500, > 35 km r ≥ 300, sonst alle), Gipfel ab 4000/3500/3000 m, Flugplatz-Namen zuerst reserviert (weit draussen nur ZRH/GVA/BSL/BRN/LUG/SIO), Kollisionsprüfung, Zoom bis 14.
- **Gelände-Geomorphing** (`world3d.buildChunk`): Attribut `aM` = (Höhe der nächstgröberen Stufe an der Ecke, Diagonale b–c wie deren Dreiecke; Schwelle LODT[s]); Vertex-Shader `y=mix(y,aM.x,smoothstep(0.55t,t,|cam−p|))`. LOD-Schwellen 6/14/32 km (vorher 5/12/28). Wechsel bei ≥ t·1,12 bzw. < t → nahtlos. Anlass: Luis «der Boden glitcht manchmal» (neues Höhenmodell macht Stufenwechsel sichtbar) – Rückfrage zur Art offen.
- **Stream «wechselnde Bilder»** (Luis): `mips()` jetzt jedes Bild (vorher alle 250 ms → kleine Mip-Stufen zeigten kurz Inhalt einer anderen Weltstelle der Ringtextur), Ebenen mit Gewicht `L.w` weich ein/aus (Shader `c.a*=L.w`), Höhe über Grund geglättet (Zeitkonstante ~4 s) und Hysterese 1,0/1,6 × maxAgl, beim Ausschalten nichts löschen (erst wenn > E entfernt). `hideUnderPhoto` mit Rauschschwelle 0,4–0,75 statt hart 0,55. Achtung Test-Harness: Probe nie `JSON.stringify(__af.stream)` (riesige Typed Arrays → Tab-Absturz); PIL-Kacheln im Harness sind langsam (in 12 s nur wenige Kacheln).
- **Ruckeln** (Luis: «hängt enorm fest mit der HTML-Datei»): Stream-Mipmaps nur sofort nach dem Leeren von Streifen (`L.urgent`), sonst höchstens eine Ebene je 120 ms im Wechsel (vorher jedes Bild bis zu 4× 2048²). Sparmodus: Gelände-LOD 4,5/11/26 km. Offline-Datei: Daten nicht mehr als 120-MB-JS-Objekt (lange Parse-Zeit, doppelter Speicher), sondern als `<script type="text/plain" id="off-…">`-Blöcke, `window.__OFF` mit Gettern/Proxy liest bei Bedarf.
- **Einheiten** (`js/units.js`): `uTxt()` rechnet Zahlen mit km/h, m/s, km, m in Texten um (kt, ft/min, NM, ft), wenn `save.settings.units!=='metric'`; angewendet auf Ziel-Banner (objtitle/objtext/objdist/glide), Toasts, Karten-Beschriftungen.

## Version 12.2 (26.11.2026) – Zürich-Behandlung für GVA, BRN, LUG, SIO
- `tools/pipeline/ortho_fetch.py` (GitHub Actions): SWISSIMAGE-dop10, je Kachel neuester Jahrgang (Item-ID `swissimage-dop10_<Jahr>_<E>-<N>`), gdal_translate -projwin auf die km-Kachel, -outsize 2048/512 aus den COG-Übersichten → webp q74/q80. 66 Kacheln, 41 MB. GVA 2495/2496-1123 fehlen (Frankreich) → `skip`.
- `ortho.js`: ORTHO_REGIONS mit T (Übersicht 512 bzw. 256 px/km), `skip`, `ic`. Shader hat weiter zwei Plätze A/B: `update` legt die zwei nächsten geladenen Gebiete hinein (`setSlot`, `regionDist`), scharfe Kacheln nur aus diesen. Atlas-Alpha → fehlende Kacheln durchsichtig.
- `inAirportArea`: Zürich-Polygone ODER ≤ 90 m an einem OSM-Vorfeld (alle Plätze mit Höhe 210–700 m). Kodierung im Gebäude-Shader neu: tint = (Boden−200)/2, hA = y − (200 + 2·tint).
- `taxirender`: Luftbild-Plätze (inOrtho) ohne gezeichneten Belag (Bild zeigt ihn), `drawn` trotzdem gesetzt; grüne Mittellinienlichter LSZH + LSGG.
- `gfx.hideUnderPhoto`: verwirft Strassen-/Fluss-Pixel, wo `orthoAt` (statisch + Stream) > 0,55 deckt; Bänder werden nicht mehr an der Gebietsgrenze abgeschnitten.
- Gebäude: sb3d für GVA (2400) und LUG (1300) – vorher Flughafenzonen ausgespart. `sb3d_build` prüft jetzt gegen vorhandene Grundrisse (Mitte im Rechteck ±1 m) statt gegen Cover → nur Fehlendes: GVA +591, LUG +778. `coverTest(RC,true)` (nur Flugplatz-Quadrate) entscheidet über erfundene Flughafengebäude (vorher in 12.1: GVA/LUG/ZOF fälschlich ohne Gebäude).
- Offen: Flugzeuge im Luftbild nicht entfernt (in Zürich schon).
- **Offline-Datei** neu: `tools/build_offline.mjs` (aus /home/claude/buildtools mit node_modules/esbuild 0.24 + Link three → /home/claude/tools/node_modules/three 0.160): bündelt desk.js+main.js, Daten in `window.__OFF` (terrain, buildings, ortho) – swissdata.js/ortho.js lesen es, sonst data/…; Schriften als Data-URL im CSS. 122,7 MB, getestet über file:// ohne Internet (Luftbilder, 128k Gebäude, localStorage ok; Stream schaltet sich ab).

## Version 12.1 (26.11.2026) – Daten-Pipeline auf GitHub
- **Pipeline** `tools/pipeline/` + `.github/workflows/daten.yml`: läuft auf GitHub Actions (Push auf Zweig `pipeline` oder von Hand), weil der Arbeitsbereich swisstopo nicht erreicht. Ergebnis auf Zweig `daten-out` (force-push), danach lokal `terrain_build.py` / `sb3d_build.py`.
  - `terrain_fetch.py`: swissALTIRegio-COG (55000×43000, 10 m, Übersichten bis 860×672) per /vsicurl/ → gdalwarp EPSG:2056→4326, Pixelmitten = Spielgitterknoten (Spielgitter ist linear in lat/lon), -r average, 3073² → `alti_game.f32.gz`. Dauer ~1 min.
  - `terrain_build.py <in>`: übernimmt Höhen (Abdeckung 100 %), Seemaske (B) und Seegrund bleiben, Ufer im Umkreis 4 Zellen ≥ Seespiegel + 0,8 m (sonst Flimmern/Mulden, z. B. Greyerzersee −65 m). Abweichung alt→neu: Mittel |Δ| 35 m, p99 419 m (altes Modell grob).
  - `sb3d_fetch.py`: STAC-Suche je Flugplatz-Quadrat (Halbseite 1200–2200 m), je Kachel neuester Jahrgang, GDB → Building_solid → Spielkoordinaten (npz). Felder: UUID, OBJEKTART, … DACH_MAX, GESAMTHOEHE.
  - `sb3d_build.py <in>`: ohne Unterirdisch/unsichtbar/Mauern, Boden weg, meshoptimizer (pip `meshoptimizer`, Fehler 1,0 m absolut), Art nach OBJEKTART (Hochhaus 1, sakral 2, Flugdach/offen/Halle 3, Treibhaus 4, Tank/Kamin/Turm 5), an SSB2 angehängt (Kacheln mit `ap`, Cover-Quadrat mit 9. Wert 1 → ein neuer Lauf ersetzt sie). 22 715 Gebäude, 1,45 M → 0,55 M Dreiecke, buildings.txt 11,7 → 14,8 MB.
- `airports3d.buildAirports(…, inReal)`: wo echte Gebäude liegen (Cover), keine erfundenen Terminals/Tower/Hallen/Tanks/Parkplätze; Flugzeuge, Windsack bleiben.
- Flugplatzhöhen angepasst: REI 751 → 723, ZOF 437 → 424 (neues Gelände).
- Test: alle Missionen starten ohne Absturz (mis_check), Ansichten Jungfrau/Sion/Emmen/Belp/Zürichsee.

## Version 12.0 (26.11.2026)
- **Vom Stand zum Stand** (`taxinet.standsFor`, `main.startFlight`, Ankunft im Loop): Menü-Chip «Am Standplatz» an allen OSM-Plätzen ausser Zürich (dort weiter Gate). Stände mit eigener Einfahrtslinie (Sackgasse) oder frei (Nase weg vom nächsten Rollweg, keine Sackgassen/Pisten, 8–100 m). Jets: Abstand ≥ 34 m zum Nachbarstand, nur Stände mit gültigem Pushback-Plan (`planPushback`, bis 12 Versuche). Bevorzugt: auf gezeichnetem Vorfeld (`ap`), frei (kein PARKED < 30 m). Nach der Landung (`G.arrAP`, Aufsetzen nach > 20 s Flug): sobald < 13 m/s und neben der Piste → Weg zum nächsten freien Stand (5 Kandidaten, kürzester Weg), grüne Punkte, «Parkposition erreicht» < 14 m und < 1,5 m/s.
- **Gate-Fix**: «Am Standplatz» an einem anderen Platz setzte Jets nach Zürich (gateP filterte nur LSZH, nicht cfg.ap).
- **Funk**: neben der Piste vor der Rollfreigabe «Rollfreigabe anfordern» statt «Startfreigabe». Rollweg-Namen gefiltert (`/^([A-Z]{1,2}\d{0,2}|Link X|Wort)$/`), OSM-Notizen wie «D1TOD5», «PRKG E-F» fallen weg. Pushback-Ende nennt die richtige Piste (vorher fest «34»).
- **Kontextknopf** (`ctxNext`/`ctxUpdate`, `#ctxBtn`, Enter): Pushback → Rollfreigabe → was der Funk vorschlägt. Touch: Tastenleiste aus; `@media (max-height:500px)` kompaktes HUD.
- **Abgestellte Flugzeuge als InstancedMesh** (`parkTemplate`, `finalizeParked`, `parkVis`): Vorbild je Typ, Instanzen je Gruppe/Typ/250-m-Zelle (grössere Zellen: schlechteres Culling → mehr Dreiecke). Alter 9-km-Culling-Loop entfernt.
- **Luftbild-Stream** (`js/stream.js`, seit 6cb08ec): wmts.geo.admin.ch 3857, 4 Ringpuffer-Stufen (1/4/16/65 km, Zoom 18/16/14/12), Teil-Uploads mit copyTextureToTexture, eigene Mipmaps, `textureGrad`. Im Artefakt blockiert die CSP fremde Abrufe → Rückfall + Hinweis. Echter Kacheltest steht aus (Luis testet auf GitHub Pages).
- Veröffentlicht: Artefakt 1795694635-5dd5 (12:04 UTC), Commit 92ff8d6.
- **Schrift lokal** (`css/fonts/`, Inter via @fontsource, OFL) statt Google Fonts; Datenschutz-Hinweis im Desktop; `data/osm/LIZENZ.md`.

## Version 11.9 (26.11.2026)
- **`js/taxirender.js`**: zeichnet das OSM-Netz an allen Plätzen ausser den kleinen (oft Gras): Rollweg-Bänder (Breite OSM, an Regionalplätzen höchstens 18 m) mit runden Knoten, Vorfelder (triangulierte Polygone, auf 30 m unterteilt, Betonplatten 5 m), gelbe Mittellinien, Haltemarkierung (2 durchgezogen, 2 gestrichelt auf der Pistenseite), Lichter (Zürich grüne Mittellinie alle 30 m, sonst blaue Randlichter alle 45 m, Stoppbalken rot an LSZH/LSGG/LFSB), Schilder (Atlas: rot «14-32» + schwarz/gelb Haltepunktname). In Zürich nur Lichter und Schilder (Luftbild zeigt den Belag). Belag mit `polygonOffset` −2/−22…−34 und auf der Piste ausgespart.
- **`airports3d.js`**: keine erfundenen Parallel-Rollwege/Vorfelder, wo OSM gezeichnet wird; Terminal-Komplex hinter das grösste OSM-Vorfeld (`apronAnchor`), danach `clearOf` (jedes Objekt: frei von Belag, See, Fluss; Suche nach aussen, längs und schräg bis 420 m; Höhe ans Gelände); `parkOnStands` (Standplätze mit genau einer Zufahrt, Abstand ≥ 45 m, Typ nach Platz zum Nachbarn).
- **`gfx.js` `keepOffAirports`**: nach dem Einrasten der Flüsse betroffene Abschnitte auf eine Seite schieben (Seite mit kleinerem Höchstversatz, weich auslaufend).
- **Funk/Rollen** (`groundops.routeToRunway`): T am Boden abseits der Piste plant den Weg zum Haltepunkt der Startpiste, grüne Punkte, Funk nennt die Rollwege; am Haltepunkt Hinweis.
- **«Am Rollhalt»** (`holdStart`): Start auf dem OSM-Haltepunkt, 12 m (Propeller) bzw. 30 m (Jet) davor, Nase zur Piste.

## Version 11.8 (26.11.2026)
- **Sparmodus** (`js/device.js`): `LOWMEM` auf Handys/Tablets (UA, iPad mit Desktop-UA), bei `navigator.deviceMemory<=4`, nach einem Absturz (Merker `swissSky-alive` beim Start gesetzt, bei `pagehide` gelöscht; steht er beim nächsten Start noch → `swissSky-lite`), per `?lite` / `?full` oder Einstellung (auto/an/aus). Wirkung: `TEXS=0.5` für alle Flugzeug-Texturen (`canvasTex`, `maskTex`, `softTex`) und Pistentexturen, Qualität «Niedrig», nur jeder zweite ZRH-Standplatz belegt, höchstens 2 Parkflugzeuge je Regionalflughafen, 2 statt 4 scharfe Luftbild-Kacheln (Cache 3 statt 8). Gemessen (Headless, Menü): Texturen 742 → 200 MB, Geometrie 244 → 199 MB.
- **WebGL-Kontextverlust**: `webglcontextlost` → Hinweis mit «Neu laden», setzt `swissSky-lite`.
- **OSM-Rollwegnetz** (`tools/osm_rollwege.py` → `js/taxiways.js`, Daten `data/osm/rollwege_kompakt.txt`, © OpenStreetMap-Mitwirkende, ODbL): 18 Flugplätze, Knoten/Kanten mit Namen und Breite, Haltepunkte, Standplätze, Vorfelder, Pistenachsen. Querversatz je Platz auf die Spielpiste abgeglichen (Payerne 9,8 m, sonst < 3,2 m; Zürich unverändert, dort gilt das Luftbild).
- **`js/taxinet.js`**: Graph, A* über gerichtete Kanten (keine Spitzkehren > 115°, Pistenquerung +900 m, Rollgassen ×1,35), `holdFor()` (benannter Haltepunkt nahe Pistenende, 30–145 m neben der Achse), `planPushback()` (Zufahrt aus OSM oder gerade zurück bis zur ersten querenden Rollgasse, dann entlang der Rollgasse in Gegenrichtung zum Rollweg, Kurven gerundet), `smoothPath()`.
- **Pushback Zürich** (`groundops.js`): folgt dem geplanten Weg (Bogenlänge, Tempo 0,3–2,6 m/s), danach grüne Punkte entlang der Route; Missionsziel «Rollhalt» liegt jetzt auf dem OSM-Haltepunkt E11 (Radius 30 m). Funk nennt die Rollwege (`ctx.taxiVia`, ICAO-Buchstabieralphabet vollständig).
- Test: 26 von 27 ZRH-Standplätzen bekommen einen Pushback-Weg (l320 bei 2684559/1256262 fällt auf das alte Verfahren zurück).

## Version 11.7 (25.11.2026)
- menus.js: Karriere, Lackier-Editor, Flugzeugbilder, Ausstellungsplatz, Flughafenplan, Freier Flug, Optionen (main.js 1326 Zeilen). Split-Werkzeug: /tmp/jsscan.py-Logik (Strings, Templates, Regex) + eslint no-undef für ctx-Namen
- cockpit.js: panTex (Canvas mit Schaltern/Knöpfen/Beschriftung), Emissive nachts (env.night), Boden + Kniebrett (verdecken nachts angestrahlten Rumpf), Tiller, Bremsklappenhebel; aircraft.js cockpitShell: alphaTest 0.5 statt weicher Kante
- approach.js finalSlope(A,rev,S,jet) → steilster nötiger Gleitwinkel; Flughafenplan markiert Pistenenden > 3,6° für Jets
- realcity.js: Kirchen Art 8 (Kupfer) / 9 (Schiefer), info.x = Bodenhöhe (250 + 2·x m) → Fenster nach Höhe über Grund, Turmhelme (nW.y > 0.12) in Dachfarbe; Basler Münster Turmhelme bunt
- world3d.js: Alpweiden (alpF ab 1150–1450 m, Steilheit), Feldfarben in Bergtälern nur Wiese (mtnF)
- AO: aoWanted() → 0 / 0.5 / 1 (Auflösung); AOPass.setSize skaliert
- Turmuhren: LANDMARKS clock {d,dy,h}; towerTop() sucht den Turmschaft (grösste Fläche unter dem Helm), 4 Scheiben; setClockTime(G.hour, night) im Loop; St. Peter/Zofingen-Koordinaten auf den Turm korrigiert
- Dachaufbauten: InstancedMesh (max 2500) auf Flughafen-Flachdächern, nur in Dach-Dreiecken; Bürofassaden: Fensterbänder in der Ferne (fadeY)
- Bahnlinien unter Flughäfen im Tunnel (ground.js: inAirportArea oder nahe grosser Pisten → Höhe −30 m); vorher lag die Flughafenlinie als dunkles Band quer über dem Vorfeld in Zürich
- Kirchen: senkrechte Flächen über 52 m und Flächen mit nW.y > 0.04 = Turmhelm

## Version 11.6 (25.11.2026)
- main.js aufgeteilt: groundops.js (Gate, Pushback, Rollweg-A*), cockpit.js (3D-Cockpit), camera.js (Kameras, Menü-Fahrten), logbook.js (Logbuch, besuchte Plätze, SPECIAL_LIV). Gemeinsamer Zustand über CTX-Getter in main.js, je Funktion `const {G,...}=ctx`
- Prüfung auf fehlende Namen: eslint (no-undef) mit .eslintrc wie in /home/claude/lint
- AO: GTAOPass-Unterklasse AOPass (ohne transparente Objekte, Normalen flach + beidseitig), Clip-Box 700 m um die Kamera; Einstellung ao auto/on/off (auto = Ultra, Desktop)
- Logbuch: localStorage alpenflug-log1 (max. 120), career.C.visited, Abzeichen plaetze/spital/gletscher/formation/heimat/autobahn/logbuch
- approach.js: fly() hakt Wegpunkte nur in der Nähe ab (sonst IF/FAF übersprungen, Bahn von der falschen Seite durch den Berg); judge() prüft Endanflug auch per Abstand zur Schwelle und verlangt ≥80 % der FAF-Länge. Test: test/approach.py
- Hangar-Ausstellungsplatz: SPOT [1660,-310] (frei im Umkreis 130 m, befestigt; vorher steckten Grossraumjets im Terminal-Dock), Höhe aus S.heightAt
- Menü-Hintergrund (Vorfeld-Einstellung): Kamera auf freiem Vorfeld mit Blick auf Dock und Tower statt auf eine Terminalwand
- Wahrzeichen neu: Grossmünster, Fraumünster, St. Peter, Stadtkirche Zofingen
- Missionen n1–n5 (ZL = Aussenlandezone, FM = Formation), Helipads (helipads.js), Pilotenfunktionen (Autobrake, ILS, Callouts, ATIS), Bergwind (weather.js Wx.terrain)

## Version 11.4/11.5 (25.11.2026)
- Flotte: l320 = A321neo (L-321neo), l330 = A330-900neo, l747 = 747-8 (Chevrons, raked tips), l380 geteiltes Winglet, Rega = H145 D3, Titlis NGX
- traffic.js neu: HUBS (7 Plätze, Geländeprüfung arrDist/depDist), GA-Platzrunden (circuitFor), Segler, Rega-Transit, Reiseflug + Kondensstreifen, Autos auf ROADS w>=3
- realcity.js: LANDMARKS (Typ 2 Sandstein/Kupfer, Typ 6 roter Sandstein), flood = Anstrahlung nachts
- Flugplatz ZOF (LSXZ, keepSmall, side 1) in area_ch.js; Mission c8
- Tests im Repo: test/ (missions.py, traffic.py, fsim/ld/hsim.mjs); three via npm im Repo-Ordner

## Version 11.3 (25.11.2026)
- Flugzeuge: paintMat Klarlack, Wurzel-AO, Bauchverkleidung, Cockpitglas-Maske, Pylon-Finnen, Klappen-Kanus, Räder exakt auf -gearH, Triebwerk-Bodenabstand ≥0.5 m
- Anflugplaner (approach.js): Kandidatensuche IF nah/fern, Basisteil, Volte, schräger Intercept, judge mit Gleitpfad-Marge, unsafe-Warnung
- gfx.js snapRivers + Wasserband bergab; main.js airportPlan (SVG, .apEnd klickbar)
- Offen: #16 neueste Modelle, #17 Gebäude/Wahrzeichen, #18 KI-Verkehr ausserhalb ZRH, Daten-Downloads von Luis (OSM Rollwege, swissALTIRegio, swissBUILDINGS3D, SWISSIMAGE)

## Erledigt
- L-3xx-Nasen neu (NOSE-Tabellen mit Breite, monotone Interpolation, neue Cockpitscheiben, A350-Maske, Radom-Naht)
- Lackier-System: paint(), Vorlagen klassisch/retro/bauch/voll/swoosh/schweiz, finMats(style), LIV_* Exporte
- career.js: Preise, Aufträge (Talwegpunkt-Routing wayPath), Tagesaufgabe, Abzeichen, Teilen-Code
- main.js: Karriere-Untertabs, Hangar + Ausstellungsplatz, Rekorde, Geist, Abzeichen-Popup, finish() mit Lohn

## Veröffentlicht: Etappe 2+3 als Version 1795134067-6652 (00:21 UTC)
## (alt) Offen Etappe 2
- Bot-Test test/bot.py (G wird null am Ende? untersuchen) → Aufträge in der Sim fliegen
- Regression test/reg2.py, Menü-Screenshots, veröffentlichen

## Etappe 3 FERTIG: m15–m21 (Motorausfall, Triebwerk aus, Fahrwerk klemmt, Waldbrand, Wasserlandung, Ziellandung, Thermik), Flugzeuge feuer + segler, 4 neue Abzeichen
## (Plan) Etappe 3: Notfälle, Löschflugzeug, Wasserflugzeug, Landewettbewerb, Segelflieger
## Etappe 4: Winter, Gewitter, Züge/Autos, Gate + Pushback, Callouts/Kabinenansagen, Fotomodus, echtes Wetter falls möglich
## Etappe 5: Touch-Steuerung, Tastenbelegung, Vibrationsstärke
## Etappe 6: Rega-Helikopter
## Etappe 7: Berner Oberland als ganzes Gebiet (Gebietsauswahl)

## Veröffentlicht: Etappe 4+5 (Version 1795135207-f03b), downloads-Capability deklariert, Foto-Speichern Version 1795135295-95ee
- Etappe 4 FERTIG: Winter (uWin), Schnee/Gewitter+Blitze, Live-Wetter Open-Meteo, Callouts+Kabinenansagen, Fotomodus (K), Züge+Autos (ground.js), Gate+Pushback (J) + m22–m24
- Etappe 5 FERTIG: Tastenbelegung (REMAP), Vibration, Touch-Overlay
- NÄCHSTES: Etappe 6 Rega-Heli (heli.js), dann Etappe 7 Berner Oberland (prep_data in /home/claude/prep_data, prep.py als Vorlage)

## Zusatzwünsche Luis (00:45 UTC)
1. Interaktive Karte: auf grosser Karte (M) eigenes Ziel per Klick/Controller setzen; Minikarte + Karte zeigen Routenlinie durch Ringe bis Ziel; HUD-Hinweis zum eigenen Ziel
2. Flugzeugbild (gerenderte Vorschau) in Flugzeugauswahl (Freier Flug) + Hangar
3. Am Schluss: selbst alles prüfen, Grafik + Bedienung auf «S+» polieren
Reihenfolge: Etappe 6 (Rega) → 7 (Berner Oberland) → Wünsche 1+2 → Schlusspolitur → Zusammenfassung bis 07:35 UTC

## Veröffentlicht: Etappe 6 (Rega) als Version 1795136039-4657
## Etappe 7 (Berner Oberland) gebaut: area_zs.js/area_bo.js/terrain_bo.png, b1–b7 validiert, Gebietswahl fArea → noch veröffentlichen
## Veröffentlicht: Etappe 7 als Version 1795137117-cfaf (01:12 UTC). ZS-Regression m1–m27 ok.
## NÄCHSTES: Wunsch 1 (interaktive Karte + Routenlinie), Wunsch 2 (Flugzeugbilder), Schlusspolitur
## Veröffentlicht 01:29 UTC: Wunsch 1+2 als Version 1795138136-329d
- Karte (M): Klick = Ziel (rastet auf Flughafen/Gipfel/Ort/See ein), Rechtsklick/Entf = löschen, Mausrad/+− Zoom, Ziehen, ⌖ Flugzeug; Controller: Stick Cursor, ✕ setzen, □ löschen, R1/L1 Zoom, △ zentrieren
- Routenlinie gelb (Ringe) + türkis (eigenes Ziel) auf Mini- und Grosskarte, Randpfeile, 3D-Pin, Kursmarke im PFD, Autopilot fliegt zum Ziel (sichere Höhe)
- Flugzeugbilder: Studio-Renderings (thumbTick) in Freier Flug + Hangar
## NÄCHSTES: Schlusspolitur «S+» (Menüs, HUD, Grafik in beiden Gebieten), danach Zusammenfassung
## Veröffentlicht 02:11 UTC: Politur 1 (Version 1795140654-3c37)
- Kino-Menü: Kamerafahrten (ZS: Flughafen, See→Pilatus, Urnersee, Zürich; BO: Eiger, Thunersee, Lauterbrunnen, Brienzersee) mit Überblendung (#mfade)
- Briefing mit Routenkarte (briefMap), Pause-Panel neu (Status, Karte, Flughilfe, Lautstärke, Steuerungsübersicht)
- Bahnlinien über Seen ans Ufer verschoben (shoreFix)
## NÄCHSTES (Politur 2): Ergebnis mit Flugspur-Karte? Ladebildschirm, HUD-Feinschliff, Cockpit, schmale Bildschirme prüfen
## Veröffentlicht 02:20 UTC: Politur 2 (Version 1795141202-f369): Cumulus-Wolken, HUD skaliert (--pfdw), Funk-Box responsiv, Flugspur-Karte im Ergebnis, Info-Fenster aktualisiert
## Veröffentlicht 02:34 UTC: Politur 3 (Version 1795142046-bca7): Wasser-Normalmap ohne Kachelmuster, Abendwolken-Farben, Minikarte klickbar, Brief-Zielbeschriftung
## Veröffentlicht 02:44 UTC: Politur 4 (Version 1795142662-0162): Abflug-Leiste klebt unten (Freier Flug), Fotomodus-Start synchronisiert, Positionslichter tagsüber dezenter
## Veröffentlicht 02:58 UTC: Politur 5 (Version 1795143457-059d): Ringe gestreift + Leuchtsaum (blau für Endanflug), Auftragsrouten mit Kurvenradius-Prüfung (turnOK), Anflug-Eintritt mit Platz (roomy), Emmen/Buochs beide Startrichtungen; L-320 nicht mehr ab/nach Buochs (Bot-Crash am Rigi behoben)
## Veröffentlicht 03:08 UTC: Politur 6 (Version 1795144068-77d4): b1 mit Wende über dem Aletschgletscher + sanftere Abstiege, m3/m10/m23 unmögliche Steigungen entschärft; test/turns.mjs prüft Kurven + Steigungen
## Veröffentlicht 03:28 UTC: Politur 7 (Version 1795145297-cf99): Relief-Schattierung nach Sonnenrichtung (uSun), mehr Fels in steilen Schneehängen
## Bot-Test für Missionen ist zu grob (crasht auch bei fliegbaren Routen) – nicht als Massstab nehmen
## Veröffentlicht 03:36 UTC: Politur 8 (Version 1795145750-4a20): Flugzeugbild im Briefing + in Auftragsliste, Esc schliesst Briefing/Ergebnis, Enter startet Briefing
## Veröffentlicht 03:43 UTC: Politur 9 (Version 1795146189-94f7): Reliefschattierung auf Karte/Minikarte (soft-light Hillshade)
## Veröffentlicht 04:04 UTC: BO-Aufträge (Version 1795147421-c5ea): APT_BO (Bern, Interlaken, Meiringen, Reichenbach, Raron), SIGHTS_BO, Gitter in XZ für BO, getrennte Auftragslisten (C.jobs / C.jobsBO, career.jobs()), Tagesaufgabe pro Gebiet, keine Segler/Rega-Tagesaufgaben mehr; Kehrtkurven beidseitig geprüft, Startrichtung Richtung Ziel bevorzugt; test/jobs2.mjs (AREA=bo)
## Veröffentlicht 04:11 UTC (Version 1795147874-942a): Karte öffnet beim ersten Mal mit passendem Ausschnitt (mapFit), Zwei-Finger-Zoom auf Touch
## Veröffentlicht 04:19 UTC (Version 1795148339-8867): Wiederholungs-Bodenkamera prüft Sichtlinie (Gelände + Häuser, rpClear)
## Veröffentlicht 04:26 UTC (Version 1795148745-e8fd): Touch-Kartenhinweis, Tastenzeile auf Touch aus, Vorbeiflug-Kamera mit Sichtprüfung, Neuigkeiten-Liste aktualisiert
## Veröffentlicht 04:32 UTC (Version 1795149099-910e): Kartenbedienung im Steuerung-Reiter, Bild im Lektions-Briefing
## Veröffentlicht 04:39 UTC (Version 1795149519-9d7b): Leucht-Impuls beim Ringdurchflug (ringPop/ringFx), HUD nachts leicht gedimmt

## ABSCHLUSS 04:50 UTC
Alles veröffentlicht (letzte Version 1795149519-9d7b, Dateien = lokal geprüft). QA in beiden Gebieten ohne Konsolenfehler, Regression m1–m27/l7/l8 + b1–b7 ok.
Morgen-Zusammenfassung an Luis gesendet. Offene Grenzen: Flugschule nur ZS; L-320 nicht ab/nach Buochs; Cockpit-Instrumente bleiben Overlay; echtes Wetter braucht Netz.
## Veröffentlicht 07:05 UTC (Version 1795158274-2777): Flugschule auch im Berner Oberland (Lektionen in Bern-Belp, Texte angepasst). Luis hat um 05:03 UTC «arbeite weiter» geschrieben.
## Veröffentlicht 07:18 UTC (Version 1795159099-4166): Desktop im Windows-11-Stil (Luis' Wunsch): Symbole oben links (Doppelklick), zentrierte Taskleiste mit Start/Suche/App, Uhr+Datum, Startmenü, Fluent-Fenster (— ▢ ✕), eigenes Hintergrundbild (gläserne Bergketten). Kein Windows-Logo/-Hintergrund kopiert. Mac-Version gesichert in /tmp/*_mac.*

## 2026-11-20 08:45 UTC – Titlis neu + Zurück zum Desktop (Version 1795164346-b4a3)
- Titlis T-12 (PC-12-artig) neu modelliert: neues Rumpfprofil (schlanke Motorhaube, ansteigende Front, rundes Heck ohne Knick), Cockpitscheibe mit Mittelpfosten + seitlichem Fenster (windshield() kann jetzt o.fn(z,y,s,pd)), 6 kleinere runde Kabinenfenster (cabinGlass row.dph), Titel «LUIS AIRLINES» über den Fenstern statt darüber gemalt, Auspuffstutzen statt schwarzer Scheiben, Motorhaube im Cockpit (verdeckt den Spinner).
- Desktop-Rückkehr: Knopf «Desktop» im Hauptmenü, «Zum Desktop» im Pausenmenü; Taskleiste «Alpenflug» setzt fort (Pause bleibt).
- Regression reg2 ok.

## 2026-11-20 10:28 UTC – Grosse Karte (Version 1795170503-0cdb)
- Eine Karte statt zwei: area_ch.js + data/terrain_ch.png (2049², 82 m Zellen, Mitte 46.88/8.19, ±84 km). Prep: /home/claude/prep/prep_ch_terrain.py + prep_ch_data.py (liest alte area_zs/bo.js, rechnet über Breite/Länge um).
- Neue Flughäfen SIO (Sion, LSGS) und GRE (Grenchen, LSZG); 16 Seen; Orte/Strassen/Flüsse/Bahn im Mittelland ergänzt; Strassen per Catmull-Rom geglättet, Bahn per Spline+Entspannen.
- world3d: Gelände in 16×16 Kacheln mit LOD (1/2/4/8, Schürzen), Häuser in Zellen (Ausblenden >30 km), Flugplatz-Gebäude je Platz ausgeblendet >24 km, Attraktionen >32 km. Dreiecke ~2.5 Mio (alt 4.7 Mio), Draw Calls gleich.
- Himmel/Nebeldecke folgen der Kamera (sonst schwarzer Himmel am Kartenrand).
- Karriere: APT = alle Plätze; Wegpunktgitter regelmässig (2.7 km) mit Heap-Dijkstra; Ecken mit vollem Radius werden zu Bögen (Jets nur beim Eindrehen in den Endanflug); Langstrecken (L-320 nur LSZH/LSZB/LSGS), Lohnfaktor bis 5; alte Aufträge werden einmalig verworfen (C.jobsW='ch1'); Geister-Key alpenflug-ghost2.
- Missionen: alle (m* und b*) sichtbar; roundRings() rundet Ecken nur, wenn der Bogen wirklich weiter wird; m6, m11, m20 entschärft.
- Edelweiss: 48 (Speicher bleibt in save.edelweiss / edelweissBO, BO-IDs +24).
- Testbot: Titlis Grenchen→Interlaken und Föhn Bern→Sion fliegen durch; Bot-Fahrwerk-Toggle ist ein Bot-Fehler.

## 2026-11-20 10:48 UTC – Anflugplaner (Version 1795171681-d7ad)
- js/approach.js: runwayAt, approachOptions (sichere Richtungen aus career APT), planApproach (FMS-artige Bahnsimulation: Radius aus Tempo/25° Querlage, Vorhalt, Einflugpunkt J bei Anflug von vorne, wayPath durch Täler, Höhenprofil 3° mit Geländereserve, TOD/IF/FAF), approachGuide (Hinweise: Sinkflug, Kurven, Gleitpfad, Fahrwerk/Klappen).
- main.js: Karte → Piste anklicken → Menü (#mapPop); Gamepad X wählt automatisch; violettes 3D-Band (nahe Kamera ausgeblendet, gestrichelt); Autopilot (U) folgt der Bahn bis ~110 m über Grund; Neuberechnung bei >1.8 km Abweichung; career.wayPath exportiert.

## 2026-11-20 11:06 UTC – Modelle nach Fotos (Version 1795172784-7f7b)
- Rega neu als «Rega Da Vinci» (AW109-Bauart): spitze Nase, Frontscheibe + Türfenster (windshield fn), 2 Kabinenfenster, eigene rote Textur (LV.c1/LV.base) mit weissem Feld, Kreuz, «rega», «Rega 1414», HB-ZRR; Sponsons, Triebwerkshaube, hohes Leitwerk mit Kreuz, Heckrotor links (parts.fans), Räder mit Schneekufen.
- Airliner: ovale, kleinere Kabinenfenster (cabinGlass pw/fr), L-320 grössere Neo-Triebwerke, L-380 stumpfere Nase (NOSE.a380), Titel auf Oberdeckhöhe mit ausgesparten Fenstern.

## 2026-11-20 12:01 UTC – Funk & Tempowarnungen (Version 1795176098-485a)
- ATC: T nach dem Start = «in der Luft»-Meldung bzw. Abflugkontrolle rufen (depCall), keine Landefreigabe für den Startplatz, bis man >16 km weg ist oder 4 min vergangen sind; Funkzeilen merken sich den Sendernamen.
- Nahbereich kontrollierter Plätze (10 km, <1000 m über Grund, ab 2 min nach dem Start): erst Warnung mit Erklärung (Toast + Funk), Regelverstoss erst nach 20 s über 460 km/h; PFD zeigt «LIMIT 460» in Orange.
- Tempo rot: neue Grenzen VMO je Flugzeug (knapp über Höchsttempo im Geradeausflug) und Klappen-Grenzen (Vref·(1.75−0.45·k/(n−1))); beim ersten Überschreiten Erklärung als Toast, Beschriftung unter dem Tempo-Kasten.

## 2026-11-20 13:40 UTC – Swiss Sky Stufe 1 (Version 1795178832-a2ae)
- Umbenannt in «Swiss Sky» (Titel, Desktop, Taskleiste, Logo, Ladebild, Wasserzeichen); neue Info «Version 8» mit Karten, Steuerung, «Neu in Version 8».
- Strengelbach (47.2786/7.9286) in TOWNS.
- Pisten der Regionalplätze verlängert (EXT8 in worldgen, alongV8 für Missionsringe); wasSmall/lenOld; REGF-Flachzonen.
- Regionalplätze detaillierter (airports3d regApron, Terminal, Turm, Radar, Hangars, Tanks, Feuerwehr, Parkplatz, Fahrzeuge, Anflugbefeuerung).

## 2026-11-20 13:30 UTC – Swiss Sky Stufe 2: Grafik (Version 1795181393-6ed6)
- aircraft.js: paintMat (Klarlack), wingMat (Blechfelder/Nasenkante, loft hat jetzt UVs), surfMat für Ruder/Pylone; Rumpf: Längsstösse, Wartungsklappen, Türfenster, Frachttüren (cfg.cargo), Schmutzverlauf; Triebwerke mit Einlauf (M.inlet), Spirale (M.spin), nacMat, Düse/Kern/Kegel (M.hot), schlanke Pylone; Fahrwerksklappen, Bugfahrwerk-Scheinwerfer, wicks(); Propeller bladeGeo (verwunden, gelbe Spitze); Rega: Profilblätter, Rotorkopf/Grips/Steuerstangen, Taumelscheibe, Winde mit Haken, Suchscheinwerfer, Antennen, Pitot, Trittstufen.
- bakeModel(): abgestellte Flugzeuge je Material zusammengefasst (addParked).
- env.js: Wolken als EIN instanziertes Billboard-Mesh (Atlas 3×2, Sortierung hinten→vorne bei >250 m Kamerabewegung). ZRH am Boden: 1855 → 935 Draw Calls.
- world3d: Feldspuren (Mähstreifen/Saatreihen/Furchen), Feldwege, Siedlungsboden neu (gedrehtes Strassennetz, Gärten, Plätze; Dichte aus TW im Blaukanal), Felsbänderung/Klüfte, Geröllhalden, Gletscher, Gratrelief (Normalen), Seefarbe nach Tiefe (aD) mit weichem Ufer; Kirchen (Turm + Spitzhelm) je Ort, Chalets über 820 m; Obstgärten, Einzelbäume, Gartenbäume; erzwungenes updateTrees bricht laufende Generierung ab.
- bake.js: bakeStatic() fasst auch die Flugplatzgruppen zusammen (Windsäcke, Radarschirme, abgestellte Flugzeuge ausgenommen). ZRH am Boden jetzt 865 Draw Calls. Regression reg3: alle Missionen ok, l7/l8 ok.

## 2026-11-20 14:35 UTC – Version 8.1 (Artefakt 1795185264-9656, GitHub viscabarca69/swiss-sky d8c2b75)
- missions.js objPath(): Dubins-Bahn (Kurve–Gerade–Kurve) zwischen Ringen, Radius turnRadius(P) (Props 1.45·Vref/38°, Jets 1.5·Vref/28°), Richtung an Ringen = Winkelhalbierende (Haarnadel: quer), Endanflug fix; o.pi/o.hd; Läufe brechen an Nicht-Ring-Zielen (brk).
- main.js: buildPathRibbon (orange, Endanflug blau, Pfeile alle 90 m, durchflogene Abschnitte via uOi), Ringe zur Bahn ausgerichtet; hud.route zeichnet Bahn (Minikarte, Karte, Briefing).
- m6 neu: Abflug 28, Gegenanflug 6.4 km SW parallel zur 14, Halbkreis R 3.2 km, Endanflug ab 10 km; Ring 1 nur 330 m über Platz.
- Landehilfe: #gnd (Bodenbalken 0–30/50 m, Trend 3 s, «Boden in x s», Farben nach Sinkrate), #flare «ABFANGEN», Kontaktschatten (Silhouette per Ortho-Render in RT, Mipmap-Unschärfe nach Höhe), Höhenansagen dt. für Kleinflugzeuge (30/20/10/5 m).
- Gewisses Etwas: #tdb Aufsetz-Bewertung (Butterweich … Sehr hart, Note), Reifenqualm (Sprites an Hauptfahrwerk), Kamerastoss + Rollruckeln (applyShake), Kondensfahnen (Lastvielfaches aus Beschleunigung, feucht ab 1.25 g), Sonnen-Lensflare.
- GitHub Pages: https://viscabarca69.github.io/swiss-sky/ (Repo-Klon /home/claude/swiss-sky, Push über Claude-GitHub-App).
- Offline-Datei: /home/claude/buildtools/build_offline.mjs (esbuild, three.js gebündelt, terrain als Data-URL, Inter eingebettet) → /home/claude/out/Swiss Sky.html (9.2 MB), läuft per Doppelklick (file://).

## 2026-11-23 – Version 9: ganze Schweiz
- Karte: Zentrum unverändert (46.88/8.19), HALF 185 km, G 3072 (120 m Zellen). /home/claude/prep/prep_all_terrain.py (DEM-Kacheln z7 66–67/44–45, Glättung an 120 m angepasst, Seen: 22 aus swiss-maps + Grenzseen Como/Annecy/Bourget/Iseo/Garda aus Natural Earth) → data/terrain_ch.png (12.9 MB), /tmp/H_all_raw.f32, /tmp/LK_all.u8, /tmp/lakes_all.json.
- /home/claude/prep/prep_all_data.py: TOWNS (~300, NEWT2), PEAKS (73), Strassen/Flüsse/Bahn ausserhalb des alten 168-km-Quadrats aus Natural Earth (ne_ch.json, ins Tal gezogen per snap()), BORDER (swiss-maps country.shp, DP 90 m), Flughäfen GVA(04/22) BSL LUG ACH SMV PAY → js/area_ch.js, js/rails_ext.js.
- Engine: Wolkenfeld 150-km-Kachel, im Shader um die Kamera gewickelt (uCam/uP); mapCanvas 4096; Grenze + Ausland abgedunkelt im mapCanvas; EXT8 LUG/ACH; TWR-Namen; airports3d big-Liste; career APT + SIGHTS; Missionen c1–c7; attractions buildCH (Jet d'Eau, Chillon, Landwasserviadukt, Basler Münster, Castelgrande, Rheinfall) + EDELWEISS_CH (Ids ab 48, save.edelweissCH).
- Speicher: JS-Heap ~500 MB (5 Float32-Gitter à 38 MB + Canvas). Ladezeit SwiftShader ~12 s.

### Veröffentlichung Version 9 (23.11.2026)
- Artifact-Version 1795435739-6b13 (Label "Swiss Sky 9: ganze Schweiz")
- GitHub swiss-sky: Commit 8d27d91 (Pages baut automatisch)
- Desktop-Datei "Swiss Sky.html" 19.1 MB, offline getestet (file://, Laden ~14 s, Mission c1 startet ohne Fehler)

## 2026-11-23 – Version 10: echte Gebäude + Flotte
- swissBUILDINGS3D 3.0 (swisstopo, OGD, Quelle angeben): 22 Kacheln (GDB) für Zürich(+Flughafen), Genf(+Flughafen), Basel, Bern, Lugano(+Agno), St. Gallen, Zofingen/Strengelbach.
  Rohdaten bei Luis unter Downloads\SwissSky-Daten (~760 MB). Pipeline: prep/sb3d_extract.py (python3.12 + GDAL, Building_solid TIN → npz in Spielkoordinaten),
  prep/sb3d_build.py (ERR=2.0 DIV=32 MINA=25 SC=4 FMT=delta): Böden weg, meshopt-Vereinfachung pro Gebäude, Flughafenzonen ZRH/GVA/Agno ausgespart, 1-km-Kacheln,
  Positions-Deltas als Byte-Ebenen + Index-Codes (High-Water-Mark), gzip → data/buildings.txt (Base64 der gzip-Datei, 11.2 MB; Artifact-Server liefert kein .gz; 8.4 MB gzip, 103k Gebäude, 2.25 M Dreiecke). Kein WASM nötig (DecompressionStream).
- js/realcity.js: laden (fetch oder Data-URL), Gebäude pro Kachel auf Spielgelände (Minimum unter Grundriss −0.4 m), Shader: Wand/Flachdach/Ziegeldach nach Flächennormale,
  Fenster + Nachtlicht, Abdeckungs-Vierecke → keine generierten Häuser/Kirchtürme/Wahrzeichen-Duplikate, Strassenraster im Gelände dort aus (cls.a).
- Flugzeuge: Rumpf-Profil mit syT/sxT (obere Hälfte) → L-747-Buckel; Fensterreihen mit konstanter Höhe (row.y); keelBulge statt Kugel-Bauchverkleidung;
  Klappen: Fowler (Verschiebung 0.32·Sehne) + Kanus hängen an den Klappen; L-350 Nase 'a350' + Maske; L-380 Nase/Cockpit tief; L-320 klassisch (Fence, kleine Triebwerke); L-320neo neu.
- Veröffentlicht: Artifact 1795440612-dfe6, GitHub fd0f797, Desktop-Datei 30.3 MB (offline + Sandbox getestet, 103k Gebäude geladen)
- Offen: Flughäfen im MSFS-Stil (Terminals, Fluggastbrücken, Vorfeld) – noch nicht umgesetzt

## 2026-11-23 – Version 10.3: Autopilot, Reiseflughöhe, Klappen
- Autopilot neu (main.js `apStep`): folgt G.appr (Anflugplan), G.path (Ringbahn aus objPath) oder G.wp. Querführung: Bahnkurs + Krümmungs-Vorsteuerung (3 s voraus) + Ablage-Korrektur; Höhe = Bahnhöhe + Neigung; Tempo-Planung über 40 km (Kurvenradius bei 24° Querlage, Endanflug 1.4·Vref, Nahbereich 0.93·128 m/s, Verzögerung 0.32 m/s²); PI-Schubregler, Luftbremse >250 m über Grund; Klappen/Fahrwerk automatisch; Abschalten bei 90 m über Grund; Geländeschutz (17–32 s voraus, steigt und weicht zur tiefsten Seite aus); verpasster Ring wird übersprungen.
- flight.js: Kurvenkoordination mit Flughilfe (Gier-Sollrate g·sin(φ)/V) – vorher nur ~66 % der idealen Drehrate.
- career.js `cruiseRoute`: Linienflüge (Jets, Föhn, Titlis) direkt oder durch die Täler, aber mit Profil steigen (6.5 % / 5 %) – Reiseflughöhe (Jet 1800+0.026·L, begrenzt) – 3° sinken; Ringe alle 10 km im Steig-/Sinkflug, max. 25 km im Reiseflug. Doppelter Eintrittsring entfernt (missions.js filtert Ring-Duplikate).
- aircraft.js: Klappen mit tiefer Abdeckung (ov 0.12), Fowler-Weg nur bis unter die Abdeckungskante; Lücken zwischen Rudern mit fester Hinterkante gefüllt; Jets mit Innen-/Aussenklappe (parts.flaps).
- atc.js: Bussen erst nach 2 Warnungen (~50 s), 7 % Toleranz; Komfort mit geglätteter Vertikalbeschleunigung, lockerere Grenzen, langsame Erholung.
- Strengelbach in TOWNS (area_ch.js).
- Tests: /tmp/ap_test.py (PID, JN, SEED, DUR, STEP) – ganze Auftragsflüge mit AP; /tmp/appr_ap.py, /tmp/hdg.py.

## 2026-11-23 – Version 10.4: Luftbilder Zürich-Flughafen + Strengelbach
- SWISSIMAGE 10 cm (44 Kacheln, von Luis heruntergeladen, Downloads\swissimage) → prep: /home/claude/prep/ortho.py (python3.12 + GDAL + Pillow) → data/ortho/{E}_{N}_h.webp (2048², 0,49 m) und _l.webp (512², 2 m). Gebiete (LV95 km): ZRH E 2682–2686, N 1254–1261; SBG E 2636–2640, N 1235–1239.
- js/ortho.js: affine Abbildung Spiel(x,z)→LV95 je Gebiet (Fit über LV95→WGS84-Formeln), im Shader relativ zur Gebietsecke. Übersichtsatlas je Gebiet (Canvas), 4 scharfe Kacheln nahe der Kamera (unter 3500 m über Grund). GLSL `orthoAt(xz)` für Gelände (world3d) und Dächer (realcity). `inOrtho` sperrt prozedurale Häuser/Strassen/Flüsse/Kirchtürme; Bäume nur wo das Luftbild Wald zeigt (`orthoTree`, dunkles Grün im 2-m-Bild).
- Gebäude: sb3d_build.py ohne Flughafen-Ausschluss für LSZH; FINE-Kacheln (Strengelbach/Zofingen) mit ERR×0,35, DIV×0,3, MINA×0,5 → 104 330 Gebäude.
- airports3d: in Zürich (mit Luftbild) keine prozeduralen Terminals/Vorfelder/Rollwege mehr; ZRH_STANDS (aus dem Luftbild abgelesen, LV95 + Kurs) für geparkte Flugzeuge (addParked mit abs), Flutlichtmasten. Geparkte Flugzeuge > 9 km ausgeblendet.
- build_offline.mjs bettet data/ortho als Data-URLs ein (ORTHO_DATA). Aufruf aus /home/claude/buildtools (Schriften).

## 2026-11-23 – Version 11: Steuerung, Echtwetter Schweiz, Flughafen Zürich, Flotte
- Steuerung (main.js/flight.js): Tastatur-Ausschlag wächst mit Haltedauer (Querruder 0.3→1 in 1 s, Höhenruder 0.35→1 in 0.8 s); Querruder als Rollraten-Befehl mit Kurve ^1.4 (nicht beim AP, F.apIn);
  ohne Eingabe Querlage halten (F.bHold, bis 33°, darüber zurück auf 33°, unter 1.2° (schwach) / 3° (mittel) waagrecht); 'stark' = altes Ausrichten; Loslassen 2× schneller (kein Nachrollen).
- Echtwetter Schweiz: Open-Meteo, 40 Orte (WXP) in einem Aufruf, alle 15 min neu; liveAt = Wetterlage vom nächsten Ort + Wind/Temperatur aus den 3 nächsten; alle 8 s prüfen, Wechsel erst beim 2. Mal.
  Im Artifact blockiert die CSP fetch zu fremden Hosts → Hinweis; Desktop-Datei und GitHub Pages funktionieren.
- ZRH: deplane.py (Flugzeuge aus dem Luftbild entfernt), Bäume: orthoTree strenger + 750 m um Pisten frei; realcity: Flughafengebäude (ortho.js inAirportArea, LV95-Polygone) → k=16+Art*48+Höhe,
  tint=Boden−380 m; Shader: Glas-Vorhangfassade (Metall 0.92, Rauheit 0.05, Env-Spiegelung), Hangar-Paneele, Büro-Fensterbänder, Nebengebäude; Fassaden-Koordinate entlang der Hauptachse (vorher dot mit Rauschen → Glitzern).
- airports3d: ZRH_STANDS mit Fassadenabstand F (prep: Grundriss-Raster aus npz, Strahl in Kursrichtung) → jetBridges (Festbrücke, Rotunde, 2 Teleskopteile mit Glasband, Fahrwerk, Kabine + Balg; Grossraum 2 Brücken) + groundCrew.
- Flotte: SPAN_REAL/WEXT (Spannweite inkl. Winglet wie Original), L-747 Oberdeck sxT 0.55, L-380 Nase mit hoher Stirn, L-350 Seitenleitwerk 9.0 m, Titlis Rumpf ×0.9 (14.4 m) + tieferes T-Leitwerk.
  Hinweis: Box3.setFromObject(m) ohne precise=true überschätzt Längen (gedrehte Ruder) – /tmp/dims.py nutzt jetzt precise.
- Ringe ×1.35 (missions.js) und Treffer bei d < r·1.2+12; Komfort: Sinken erst ab 20 m/s, Steigen ab 25 m/s, Nase >25° / <−15°, Lastwechsel >4 m/s², Erholung 0.05/s.
- Nachtrag 11 (nach Fotos von Luis): NOSE.a380 und NOSE.b747 aus Seitenfotos vermessen (Spitze A380 −0.35H, 747 +0.11H); 747-Buckel top 0.48 mit gemessener Stirnkurve (Hm.pts, monotone Spline), Front schmal+kastig (sxF);
  paneLayout: A380 Scheiben 0.16–0.285H, 747 1.04–1.25R, A350 0.29–0.55H; A350-Maske schmaler.
- Nachtrag 11b: Nasen spitzer (a380/b747/a350-Tabellen schmaler, A380 nose 0.2), A320/330/340-Scheiben höher (0.36–0.64H); paneLayout neu (A-Pfosten ≤ 1.3·Höhe, Seitenscheiben nur leicht geneigt), A350-Maske als Rand im Scheibenbild (MASKF aus).
- 11c: L-380 Standardlackierung 'bauch' (Navy-Bauch mit scharfer, geschwungener Vorderkante, B.sw), LUIS-Weiss kühler (#f3f5f8).
- 11d Cockpit: aircraft.js cockpitShell (Innenverkleidung BackSide, Ausschnitte exakt wie die Scheiben, weiches Alpha softTex), Augenpunkt auf Scheibenhöhe; main.js buildCockpit neu: Airbus-Layout (6 Anzeigen PFD/ND/E-WD/SD, FCU mit SPD/HDG/ALT/VS im Blendschutz, Mittelkonsole mit 2 MCDU, Schubhebel, Sidesticks, Overhead), 747 Boeing-Grau + Steuerhörner; GA: 2 grosse Bildschirme; HUD-PFD/System im Jet-Cockpit ausgeblendet (#hud.ck).
- 11e: Triebwerke L-340 (Trent 500, r 1.4) und L-380 (Trent 900, r 1.72/1.7) auf Originalgrösse.
- 11f (Fotos von Luis): schwarzer Scheibenrand bei allen Jets (0.055k, A350 0.11k), Scheiben A320/330/340 0.33–0.575H, 747 0.99–1.25R.

## 2026-11-24 – Version 11.1: L-340 = A340-300, L-340 Stretch, Türen/Fenster nach Plänen
- l340 jetzt A340-300 (63,7 m, Rumpf/Flügel/Leitwerk wie l330, CFM56-5C mit langem Mantel `cfm:1`, Mittelfahrwerk), l346 «L-340 Stretch» = alte A340-600-Daten. Referenzen in career/main/atc/traffic/airports3d ergänzt.
- aircraft.js LAYOUT: Türen [Meter ab Nase, Typ A/I/III], Frachttore [z,b,h], Fensterreihe (z0,z1,Spantabstand, Glasgrösse) je Typ; daraus C.doors (Bruchteile, für Fluggastbrücken), winX, skip (winSkip).
  Quellen: Airbus AC A340-200/300 (Türen 5,85/17,741/35,793/50,956), A340-500/600 (5,85/23,91/34,087/47,46/61,576), A350-900 (6,85/18,85/37,93/52,55; -1000 mit +6/+5 Spanten). A320/747/A380 geschätzt.
  Fenster: Airbus 22,9×31,2 cm / 533 mm, A350 24,2×34,3 cm / 635 mm, 747 25,4×35,6 cm / 508 mm. Typ-III-Notausstieg mit eigenem Fenster (row.extra).
- Fenstermaske 60 px/m (schärfer). A380-Schriftzug über die Oberdeckfenster, 747-Schriftzug weiter vorn.
- Test ohne Server: /home/claude/tools/shot.py (Seitenansichten, page.route), tools/game.py (Spiel laden + startFlight).

## 2026-11-25 – Version 11.2: Fehlerbehebungen
- Abwurf-Missionen m4/m10: Kistenzahl wurde über `obj.toString().includes('D(')` bestimmt – DL( fiel durch → 0 Kisten → sofort «Keine Kisten mehr an Bord». Jetzt Regex /\bDL?\(/.
- ATC: Platzrunde unter 450 m: nach 40 s in der Luft kann die Landung angefragt werden (Phase bleibt 'departure', `circuit`).
- flight.js: Federbein F.susp (Feder-Dämpfer, ω 6–9, ζ 0,62, Restquerlage klingt ab), Bodeneffekt (induzierter Widerstand ↓, CL +4 % unter halber Spannweite), Seitenruder = flache Kurve (5–6° Querlage), Schiebewinkel wird gegenüber der Luft abgebaut (kein Rutschen, Vorhaltewinkel bei Seitenwind bleibt). Gierraten Seitenruder kleiner.
- touchFx: Wackeln unter 1 m/s kaum, Bewertungsgrenzen BUTTERWEICH <0,7 / SANFT <1,4.
- Landescheinwerfer aller Flugzeuge auf der Mittelachse (Airliner: im Bug über dem Bugfahrwerk), Kegel 5,5° nach unten.
- heli.js: Tempo halten beim Loslassen (vHold), Zyklisch bis 30°, Widerstand 2,1 m², Vmax 79 m/s, Aufsetzen bis 9 m/s seitlich.
- Tests: tools/fsim.mjs (Kurve/Seitenruder/Landung), tools/ld.mjs, tools/hsim.mjs, tools/reg.py (alle Missionen), tools/drop.py, tools/night.py (Bilder im Spiel; __deskPlay() nötig, sonst rendert nichts).

## Version 14.5 (04.12.2026) – Modelle nach vermessenen Vorbildern
- Kleinflugzeuge aus FG-Modellen vermessen (Silhouetten-Vergleich /tmp/cmpsil.py): Alpina=C172, Säntis=SR22, Titlis=PC-12 NGX, Segler=LS8-18, Feuervogel=CL-415, Rega-Rotor.
- Föhn = Avro RJ100 statt ATR (4 Triebwerke, Schulterdecker, T-Leitwerk); neuer Titel mit Signet.
- L-747-8 nach FG-747-8i (Fahrwerk = YASim/Boeing: Bug 7,85 m, Flügel-FW 36,0 m, Rumpf-FW 39,1 m ab Nase): Flügel ~6 m nach vorn (z0 −14,08),
  Triebwerke fwd 0,75/0,68, r 1,65; Seitenleitwerk Pfeilung 14,1 m, Höhenleitwerk neu; eigenes Heck tailP (Stationen in m), Heckkonus endet 74,2 m.
- Offen: 747-Nase glätten (Rampe 0,3 m zu hoch bei 4–5 m, Cockpit dadurch ~0,7 m zu weit vorn, Spitze spitz); A340-300/A330: Flügel ~0,75 m nach hinten,
  Fahrwerk Airbus 32,05 m, Triebwerks-Einlauf 22,39/28,96 m; A340-600: Fahrwerk 39,46/40,21 m, Einläufe 27,32/33,95 m (Airbus AC).

## Version 14.6 (04.12.2026) – Grossraum-Jets nach Airbus-AC, neues Fahrwerk, Leitwerksfarbe im Rumpf, Nebel
- Quellen: Airbus «Aircraft Characteristics» per WebFetch (A340-300: MLG 32,05 / CLG 33,04 / NLG ~6,67, Spur 10,68, Einläufe 22,39/28,96, Triebwerke seitlich 9,37/19,27 (18,74/38,54 Abstand), VT 16,88, N1 1,25 / N2 2,35;
  A340-600: MLG 39,46 / CLG 40,21 / NLG 6,58, Einläufe 27,32/33,95, VT 17,73; A380: WLG 33,58 / BLG 36,85 / NLG 4,97, Spur 12,46/5,26, Höhe 24,09). airbus.com ist per curl gesperrt, WebFetch geht (A330/A350-Dokumente nicht).
- FG-Vergleich: /home/claude/mt/mk.py (FG + eigene Silhouetten im gleichen Raster), wplan.py (Flügel-Vorder-/Hinterkante je Spannweite, gleitendes Minimum gegen Kanus), side.py, tplan.py; cmpimg.py + tools/cmp.html (OBJ aus ac2obj.py) für Vergleichsbilder Vorbild | Swiss Sky.
  FG-Repos: FGMEMBERS/A340-313X (A340-300), A340-600, A330-300-Prestes, A321 (2,5 % zu lang!), 747-8i, A350XWB (-900), A380 (Flügel separat).
- wing() mit plan: A33W (A330/A340-300), A346W (-600 = -300-Flügel + Wurzeleinsatz 1,575 m, 4,96 m nach hinten), A35KW (A350-1000 = FG -900 + 3,81 m, Hinterkante innen +0,45). Gemessene Hinterkante im Bild liegt 0,4–0,85 m vor der Plan-Sehne (Klappengeometrie) → Sehnen im Plan entsprechend grösser.
- Heck-Profile tailP: A33T, A346T, A380T. Triebwerke: E.zi = Einlauf ab Nase (m). Stab: free:1 schaltet die alte Verschiebung nach vorn ab (L-321: war 1,7 m zu weit vorn).
- gearH L-330/340/346 4,7 → 5,2 (Höhe passt zu Airbus). L-380 sy 1,178 (Rumpfhöhe 8,41), Seitenleitwerk h 14,3. L-350: Flügel z0 −10,84, Fahrwerk 37,18 m ab Nase (FG + Plug), cg 5,12.
- Fahrwerk: gearLeg() (Zylinder, Chromkolben, Drehmomentschere, Strebe mit Knie, Drehgestell, Lenkung), tireGeo/hubGeo (Lathe, Profil-/Bolzen-Textur), wheel() für alle Typen. Airbus-Hauptfahrwerk klappt nach innen (dir −sg), Zentrum/Rumpf nach vorn; Schachtklappen parts.mdoors nur beim Ein-/Ausfahren (gp 0–0,1 / 0,9–1), Bein schwenkt in 0,1–0,9. st.onGround/st.nws aus main.js (Drehgestell kippt 0,19 rad in der Luft, Bugrad lenkt).
- Lackierung: cfg.finFlow (Leitwerksfarbe bis zum Bauch, Vorderkante = verlängerte Leitwerksvorderkante, roter Zierstreifen 0,32 m), Kennung dort weiss, Höhenleitwerk SMAT in Leitwerksfarbe, Schriftzug endet ≥ 2 m davor. Schalter FINFLOW/setFinFlow.
- Titlis: Frontscheiben in der Frontansicht (K.glass op.F + fX, cockpitGlass prüft F bei Kit-Flugzeugen). Kleinflugzeuge: Spantfugen ~1 m, Längsnähte, Nietreihen in livery() (L<30).
- Nebel: setTime(hour,weather,smooth) – Nebelfarbe/-dichte und Nebeldecke weich (Zeitkonstante 2,5 s), Wolken aus- und wieder einblenden; Nebeldecke im Vertex-Shader 5e-7·w zur Kamera (kein Z-Fighting an Hügeln); Wolken alle 35 m statt 250 m sortiert; Echtwetter: Klasse nach gewichteter Mehrheit der 3 nächsten Orte, Wechsel erst nach 7 Prüfungen (~1 min). Cockpit near 0,05 → 0,12.
- Missionen m2 (Start 600 m statt 520 m, lag über Luzern nur 25 m über Grund) und n5 (Start 46,665/7,868, Kurs 150) – missions.py ohne Auffälligkeiten. test/common.py sammelt jetzt auch console.error.
- Offen: L-380 Flügel gegen FG-wings.ac prüfen; A330neo-Triebwerk (Trent 7000) Einlauf-Lage ohne Airbus-Wert; Leitwerksfarbe bei Kleinflugzeugen.

## Version 14.7 (09.12.2026) – Lackierungen wählbar, A320-Nase, Anflugschlaufe, Tiefenpuffer, Winter
- Lackierung: Vorlagen 'band' (Fensterband, Titel sia-Stil, Anpassung je Typ über C.livB / K.fus bandAdj {over,below,x,cap,dy,th}) und 'flow' (Leitwerksfarbe im Rumpf, cfg.flowOn) getrennt; career.js migriert alte Standard-Lackierung auf 'band' (livV147).
  Kennung: im Band → darunter; Kleinflugzeuge mit Heckfarbe → vor die Farbkante (sonst weiss).
- NOSE.a320 + C.panes (F Frontansicht, S Seitenansicht, fX) aus FG-A320 CockpitWindows; L-380 Flügel A380W/Triebwerke (FG wings.ac, ±0,3 m); L-330neo E.zi 21,05 (abgeleitet, Bodenfreiheit unsicher); RJ100 Flap-Track-Kanus, stumpferes Heck.
- Fahrwerk: parts.gear {lift, liftX, amax} (CL-415 Hauptbein fährt hoch in die Seitenverkleidung). Bildfolgen aller Typen: /home/claude/mt/gear.json + pv.py.
- Tiefenpuffer: Cockpitsicht in zwei Durchgängen (Welt cam.near 1 m, Ebene 1 = eigenes Flugzeug + Cockpit mit cam2 near 5 cm, Tiefe gelöscht, Schattenkarte nicht neu); Aussenkameras nearFit() bis 12 m. Ursache für Seen-/Pisten-Flimmern war near 0,12 m bei far 160 km.
- Anflugplaner: fo-Schlaufe (atJ = am Eindrehpunkt, sonst bei Abstand d auf der Achse), Radien Vref·1,35/25°, 1,2/30°, 1,12/35°, Kreis mit wenig Gelände zuerst; Abbaukreise ab vex 60; Neuberechnen im Flug mit halber Zeit (TB). Test /home/claude/mt/appr2.py: vex>40 73→48 Fälle.
- Winter: Regen/Gewitter → Schnee bei Winter; simTemp() für ATIS ohne Live-Wetter; Live: Dez–Feb ohne Kälte = Herbst-Boden; Schnee auf Dächern (osmhouses: Schnee nach color_fragment, winterRoofs() für ferne Klötze und erfundene Häuser); Schneegrenze Winter 120 m, Siedlungen kaum weniger Schnee, Luftbild im Winter 86–100 % Schnee.
- Flughäfen: Stromleitungen (osmlines drawPower, noPower 350 m um Flugplätze/Pisten) aufgetrennt; parkierte Flugzeuge am eigenen Startpunkt ausgeblendet; Park-Vorlagen ohne Klarlack, Drehkörper gröber (lowLathe, nur unveränderte Lathe) → −12 % Dreiecke in Zürich.
- G.ltT stand in einem Kommentar (Blitz sofort) – behoben. window.__prof/__PF für Zeitmessung je Bereich.
- Offen: A330neo-Triebwerkshöhe; Anflug Alpnach/Samedan/Meiringen bleibt bei Jets zu hoch (Täler zu schmal für Kreise); Kleinflugzeuge Antennen/Lichter nur geprüft.

## Version 14.7.1 (09.12.2026) – Lackierungs-Schnellwahl, Fahrwerk sichtbarer
- menus.js: #fLivQ Schnellwahl Fensterband/Heckfarbe im Freiflug (Rest im Aufklappfeld).
- Fahrwerk: M.gearPaint 0x9aa1a9 (vorher fast weiss), ra Haupt wr·0.3/0.27, Bug wr·0.3; parts.mwells (dunkle Schächte, A320 immer offen bei ausgefahrenem Fahrwerk, Grossraum nur beim Ein-/Ausfahren, Bug immer).
- Richtung geprüft (Werte /home/claude/mt/ggx.py im Spiel): alle Hauptfahrwerke schwenken nach innen (A320 Rad 4,2 → 2,0 m von der Mitte, A350 6,1 → 3,5 m, RJ100 2,7 → 1,0 m, PC-12 2,2 → 1,3 m). Achtung: dir:-(sg) ist richtig – +sg wäre nach aussen.

## Version 14.7.2 (09.12.2026) – Sitzhöhe, Bugschacht
- camera.js: Cockpit-Auge +0,14 m (Airliner) / +0,07 m (klein) über parts.eye, plus Sitz-Offset seat (Bild↑/Bild↓ ±3 cm, −15…+35 cm, localStorage ss_seat). Cockpit-Gruppe bleibt am alten Augenpunkt.
- Bugfahrwerksschacht: open:false, Länge = eingefahrenes Bein.

## Version 14.9.1 (09.12.2026) – Räder halb im Boden, schludrige Radschächte, Taste R
- Luis (Nacht-Screenshots A320 am Boden/in der Luft): «weshalb sind die räder halb im boden?», «die fahrwerk-löcher sehen sehr schludrig aus», «entferne, dass R einen direkt zurücksetzt».
- Ursache Räder: Beläge (Piste +0,06 m, Rollweg +0,12, Vorfeld +0,10) mit polygonOffset (Faktor −1…−3, Units bis −34). Der Faktor-Anteil zieht flach
  angeschaute Flächen um ~Faktor × Tiefenänderung pro Pixel nach vorn (bei 2 m Augenhöhe und 30–60 m Abstand 1–5 m!) → der Belag gewann den Tiefentest
  gegen die unteren 10–30 cm der Reifen. Messung (/home/claude/tools/gear.mjs): Radunterkante genau auf heightAt, sichtbarer Belag 6–22 cm höher.
- Lösung: Gelände renderOrder −10 (world3d getMesh), Beläge danach ohne Tiefe schreiben (taxirender.js pave(mat,order): depthWrite=false, renderOrder
  Bankett −6, asph2 −5, Vorfeld −4,5, OSM-Rollweg −4, Piste −3 (ZRH14 −2,9, ZRH10 −2,8), gelbe Linien −2). Belag wird so nur gegen das Gelände
  versetzt; alles danach testet gegen die Geländetiefe (6–12 cm tiefer). bake.js übernimmt renderOrder beim Zusammenfassen (Schlüssel + mm.renderOrder).
- A320-Radschacht: statt Rechteck-Patch (lief bis in die Flügelwurzel, ausgefranst) runde Scheibe wellDisc() um die Endlage des unteren Rads (x=xs, z=Mg.z,
  r=wr+0,08) mit grauem Dichtungsring; ausgefahren dunkler Schacht (wellTex), eingefahren Textur «flach liegendes Rad» (wheelFaceTex: Flanke + Felge
  mit Bolzen, rr aus TIRES). stowVis entfernt: eingefahrenes Bein/Beinklappe sind ganz ausgeblendet (vorher hing die schräg liegende Radhälfte/Klappe
  sichtbar aus dem Bauch). Grossraumjets unverändert (Rechteck nur beim Ein-/Ausfahren).
- Taste R (sofortiger Neustart) entfernt, Tastenhilfe angepasst; Neustart weiter über Pausenmenü / Ergebnisfenster.
- Analysebericht 4: Massnahme 12 «Cockpit überholen» ergänzt (schwarzes Instrumentenbrett nachts, Instrumente nur als Streifen, runde Kamera mit
  schwebendem Balken, Tempo-Warnung 480 kt statt 350 kt) – nicht umgesetzt, wartet auf Startsignal.

## Version 14.9 (09.12.2026) – Räder nach Herstellerangaben, Nacht-Wolke, Masten, Schriftzug
Luis: «zuerst dieses Problem beheben» (Screenshot nachts: helle Wolke ums Fahrwerk, Schriftzug über Fenstern), «sieht scheisse und unkomplett aus» (Einfahren), «etwa 2 fps», «Pushback führt durch Strassenlaternen», «Räder bei allen Flugzeugen 1:1, Originalbaupläne», Lackierungsüberholung nur auf die Liste (Analysebericht 4, Massnahme 11).
- Räder: TIRES-Tabelle in aircraft.js (Airbus AC / Boeing ACAPS / Bridgestone-Reifentabelle): Durchmesser, Breite, Felgenverhältnis, Radabstand, Drehgestell; tireGeo/hubGeo mit Felgenverhältnis rr. Kleinflugzeuge: C172 6.00-6/5.00-5, SR22 15x6.00-6/5.00-5, PC-12 8.50-10/17.5x6.25-6, RJ100 39x13/24x7.7, LS8 5.00-5 + 200x50. CL-415 unverändert (Reifenmass 15.00-16 noch nicht sicher umgerechnet).
- Bugrad-Abstand/Spur leicht korrigiert: L-321neo 16,90 m, L-320neo 12,64 m, L-340 25,60 m, L-350 (A350-1000) Spur 10,73 m, Radstand 32,48 m.
- Fehler: Nachkorrektur «Räder auf Bodenhöhe» verschob ALLE Fahrwerke gemeinsam nach dem tiefsten Rad (Bugrad 40 cm zu lang) → Hauptfahrwerk A320-Familie schwebte. Jetzt je Fahrwerk einzeln.
- Rumpfunterseite per Strahl (botY) statt Profilformel (lag bis 0,3 m zu hoch); Endlage A320-Hauptfahrwerk per Newton (Schwenkwinkel + Kolben), unteres Rad 4 cm unter der Haut; Schacht als gewölbtes Flächenstück mit Textur (wellTex), bei A320 immer offen.
- Klappen: bellyDoor (gewölbt, innen grau), Beinklappe 7 cm mit grauer Innenseite + 2 Streben.
- Nacht-Wolke = unbeleuchtete Gischt-Sprites (Winter + Rollen > 15 m/s). Jetzt: nur Nässe oder Schneefall, > 28 m/s, kleiner; Sprites nachts abgedunkelt (puffTick). Puffs nicht mehr in G.dyn (wuchs unbegrenzt), Aufräumen in cleanup().
- Flutlichtmasten ZRH: mastBlocked() – kein Mast < 42 m von Rollweg/Rollgasse oder < 50 m von Standplatz.
- Schriftzug «Heckfarbe» (nm.a): ganz über die Fensterreihe, etwas kleiner.
- Leistung: Messung 14.6 vs 14.8 in SwiftShader gleich (ZRH ~780 Draw Calls/3,4 Mio. Dreiecke aussen, ~1460/6,9 Mio. Cockpit), keine Shader-Neuübersetzung pro Bild. Kaminrauch max. 220 Quellen in 1,6 km, Punktgrösse max. 260 px; Grafikanpassung +3 Stufen (Schatten 512, Pixelverhältnis 0,6, Sparmodus vormerken).

## Version 14.8 (09.12.2026) – Fahrwerk wie in echt
- Hauptfahrwerk seitlich: Drehpunkt yP = min(ideal, yW(Mg.x)) im Flügel, Endlage xs = R·0.5 (gross 0.42) unter dem Bauch, amax = atan2(x−xs, yP−ySt), Längenausgleich tele (Kolben); Schacht/Klappen um xs. Messung: /home/claude/mt/meas2.py.
- gearTick (main.js): G.wspin (Raddrehung, in der Luft auslaufend, beim Einfahren gebremst), G.brakeT (Bremsarbeit dv·v·0.1, Toast ab 300/500 °C, Glühen über st.brakeGlow → eigene Hub-Materialkopie), Klonk beim Einrasten (audio.clunk), Gischt/Pulverschnee (Puff mit life/op), tireMark() beim Aufsetzen (max. 60).
- animateModel: Federbein ausgefedert in der Luft (g.ext·g.oleo), Rollscheinwerfer parts.taxi (st.taxiLight). Audio: A.hyd (Hydraulik, gearMove), A.rum (Rumpeln, gearDrag·v²).
- Cockpit: gLights neben dem Fahrwerkshebel. Kamera 4 = Fahrwerkskamera (parts.gcam, nur Airliner).

## Version 15.0 (10.12.2026) – Massnahmenplan aus Analysebericht 4 (21 Punkte)
- 1 Messung: FPS-Overlay (fpsTick, ?fps), Messflug ZRH 45 s (messflug(), window.__messflug, Ergebnis-Dialog mit Kopieren), Optionen «Leistung messen».
- 2 Draw Calls: optimizeModel() (aircraft.js) fasst statische Rumpfteile je Material zusammen, kleine Teile ohne Schatten. ZRH 1538 → 1382 (SwiftShader); Ziel < 600 NICHT erreicht – Rest: Geländekacheln (~136), Fahrzeuggruppen, abgestellte Jets.
- 3 main.js geteilt: js/gearfx.js (createGearFx(CTX): Linsenreflex, Kondensfahnen, Reifenspuren, Aufsetzwolken, Wackeln, Kontaktschatten). js/loadout.js neu. main.js 1560 → 1507 Zeilen.
- 4 Gewicht/Treibstoff: loadout.js FUEL[id]=[Treibstoff max, Zuladung max, Verbrauch Vollgas kg/h]; P.mass = Beladung «Normal» (35 %/70 %). loadP() kopiert P mit Masse, Vr/Vref·√(m/m0); flight.js nutzt F.m statt P.mass, burnFuel() (18 % Leerlauf + 82 %·eng), leerer Tank → Schub 0. Menü fLoad, Anzeige fuelRow. Test L-321neo bis Vr: 61 t/514 m, 76 t/821 m, 98 t/1415 m.
- 5 Schnellstart: #mQuick → ZRH10 rev (Piste 28) mit Flugzeug/Zeit/Wetter aus save.free.
- 6 Kompakte Anzeige: #chud (Tempo, Höhe, Steigen, Kurs, Schub), body.chud blendet PFD/sys/keys aus, Tipp → chudfull. settings.hudc auto/on/off (auto: MOBILE oder < 760 × 500).
- 7 Fahrwerk: Bugfahrwerk-Schacht/Endlage (amax = π/2 + asin(lift/len)), Klappenkanten 3 cm, Drehgestell kippt beim Einfahren.
- 8 Anflugplaner: Steigkreise auch bei Verletzung der Reserve vor dem FAF und ohne Zeitbudget. Messung (Variante von test/approach.py mit Einzelwerten je Bahn): Jet 42/90 (vorher 44) unsicher oder > 120 m zu hoch, Alpina 6/90. Ziel < 20/144 NICHT erreicht. Verworfen: Zeitbudget ×4 (43), Reserve IF→FAF auf 75 m auslaufend (48). Rest: Alpnach/Interlaken je eine Richtung für Jets nicht anfliegbar (korrekt gemeldet), Meiringen/Lugano/Samedan/Alpnach 130–230 m zu hoch am FAF → eigener Umbau (15.1).
- 9 Anflug-Wertung: apprSample() alle 0,25 s unter 700 m AGL, gradeApproach() 300–3000 m vor der Schwelle: Gleitpfad (finalSlope, mind. 3°) 40 %, Tempo ggü. Vref·1,08 35 %, Mittellinie 25 %. In tdb-Banner, Toast (Freiflug), Teil «Anflug» in der Auswertung. Test-Hook __af.__gradeAppr.
- 10 Daten: Flüsse aus OSM (tools/pipeline/osm_rivers.py, Job «rivers»; rivers_build.py → RIVERS in area_ch.js als Delta-Liste, swissdata.js unpackRiver). 394 Flüsse, 19 227 Punkte, +92 kB. snapRivers überspringt OSM-Flüsse (nur glätten 60 m + keepOffAirports), Bandbreite ohne 18-m-Minimum. Quellenliste ergänzt. Git-Historie mit Luis' Ja umgeschrieben (git filter-repo, 164 alte data/-Blobs ≥ 200 kB, die in keinem Zweig-Stand vorkommen): 367 → 194 MiB, Zweig-Stände per Baum-Hash identisch, Sicherung swiss-sky-backup-2026-12-10.bundle an Luis geschickt.
- 11/15/16/17/18 Lackierungen: Vorlagen raster/hoehen/schwarz (finMats-Stile raster/contour/black), Fensterband mit weisser Zierlinie, Heckfarbe mit feiner Oberlinie, Nieten (L ≥ 30), Wartungsklappen, Türbeschriftung (rechts rotate(π)), Klingen-Antennen, schwache Bauchschlieren statt Flecken; Textur 4096 bei L > 30.
- 12 Cockpit: cockpitShell vorn ab ta=0,0015 geschlossen, Rückwand mit Tür (ckDoor), Panel nachts beleuchtet (plainM emissive), Blick −0,2 rad/FOV 72; VMO_JET (IAS/Mach) statt fester Höchstgeschwindigkeit.
- 13 L-350: NOSE.a350 nach Airbus-Draufsicht, Maske 0,075, Pinch 0,12. 14 Bugrad passt in Schacht. 19 Flügelwurzel-Stummel rootIn. 21 L-321neo Bauchflecken entfernt.
- 20 Himmel: eigener ShaderMaterial-Himmel (env.js: uZen/uHor/uGlow/uAnti/Sonnenhalo/Scheibe), auch für die Umgebungskarte (PMREM). FEHLER gefunden und behoben: pow() mit minimal negativer Basis (toS) → NaN in der Umgebungskarte → im Menü bei Dämmerung alle Objekte schwarz; toS jetzt geclampt.

## Version 15.0.1 (10.12.2026)
- L-350: NOSE.a350 neu aus der Seitenzeichnung ref/l350/vorbild_seite.png (Spitze x=60, Rumpf 326–410 px, 13,6 px/m, Nasenlänge 0,149·73,8 m) – Ober-/Unterkante je s gemessen, stumpfe Radomspitze (Mitte −0,47); Breite aus der Draufsicht (0,39 R bei 1,36 m, 0,62 R bei 2,7 m, 0,8 R bei 4,4 m). Kabinen-Einzug sxC 0,12 → 0,05 (war die «Kante»).
- Schalter Treibstoffverbrauch: settings.fuel on/off, FUELCFG.on (loadout.js); aus → kein Verbrauch, keine Anzeige. Missionen/Flugschule immer an.
- «Höhenlinien»: Bauchlinie entfernt (Screenshot Luis: schwarzer Balken von unten).

## Version 15.0.2 (10.12.2026)
- L-350-Nase: Rückmeldung Luis «zu lang und zu spitzig». Quelle jetzt das FlightGear-Modell FGMEMBERS/A350XWB (Models/A350XWB-900.ac, Objekte Fuselage + Fuselage.003 = Radom + Windshield): Stationen mit vollen Ringen ausgemessen (Mitte 1,5355, H 3,0425). Radom 0,8 m, Spitze −0,487 H, volle Höhe bei 9,0 m (vorher 11 m), Breite schmaler als nach der Draufsicht-Messung. Tabelle in Metern/10,996 (Nasenlänge bleibt, damit Fenster/Türen fest bleiben); Frontscheibe FG 1,8–3,6 m ab Spitze = wie im Spiel.

## Version 15.0.3 (10.12.2026)
- Rückmeldung Luis: «die Löcher, aus denen das Fahrwerk rauskommt, müssen verschwinden, wenn es zu ist». A320-Familie zeigte eingefahren absichtlich die Radscheiben (wellDisc.face, wie beim echten A320 ohne Radklappen) + grauen Ring. Jetzt: face nie, Schacht und Ring nur bei gp > 0,02.
- Höhenlinien: Konturen auf eigenem Canvas, Fensterband (wh/2 + 0,14 m) und Türen (1,5 × 2,3 m) per clearRect frei, dann aufs Livery-Canvas. Türbeschriftung: Türen < 2,6 m Abstand nur einmal (Überflügel-Notausgänge überlappten).

## Version 15.1 (10.12.2026) – L-350 aus dem FlightGear-Modell
- Luis: «der 350er sieht immer noch scheisse aus» → Entscheid Luis: FlightGear-Modell übernehmen (Lizenz GPL v2: LICENSE-A350FG.txt, Quelle im Info-Fenster).
- tools/fg_ac.py (AC3D-Parser, loc kumuliert, Flächen trianguliert) + tools/fg_a350.py (Auswahl der Aussenteile, Spielkoordinaten x=−z_fg, y=y_fg−1,5355, z=x_fg−0,0913−33,51; Positionen 16 Bit je Teil, Index 16 Bit) → js/a350fg.js (~570 kB). Massstab 1:1 (Spannweite 64,75 m, Länge 67,02 m).
- aircraft.js: fgA350() ersetzt nach dem Aufbau alle eigenen Rumpf/Flügel/Leitwerk/Triebwerk-Meshes (Cockpitwände bleiben, parts.fgKeep); Lackierung per Pixel-Abwicklung (fgSkinMat: Länge aus UV, Winkel atan(x, y−yc(z)), textureGrad gegen die Naht oben; yc-Tabelle aus Nase/Heck gemessen – Fenster-/Türausschnitte hatten die Rumpfmitte verfälscht → Zickzack). Ruder/Klappen/Querruder/Höhenruder über fgPivot (Scharnier = Vorderkante beider Enden), Spoiler mit Achse, Fans+Spinner drehen. Fahrwerksschachttüren (main.door.3 usw.) fest geschlossen.
- Spec l350 = A350-900: L 67,02, R 3,04, sy 1, nose 0,1641 (NOSE.a350 in m), tailP aus dem Modell, Türen 6,71/18,76/37,91/52,51 m, Fenster 8,61–50,91 m, winA 0,218, Haupt-FW x 5,395 z −0,14 (4-Rad, Achsabstand 2,07), Bugrad −28,95, Auge [−0,55,0,85,−30,3], cg 5,54, eigene Kabinenfenster aus (FG-Fenster mit Kabinenlicht).
- Alle Flugzeuge: senkrechte Blechstösse, Nietreihen und Naht in der Lackierung entfernt (Luis).
- Offen: einzelne helle Kanten unter der Flügelwurzel (nur direkt von unten sichtbar).

## Version 15.2 (10.12.2026) – «realistischer Look» (Wunsch Luis, Vorbild GeoFS – nur als Anregung, nichts übernommen)
- tools/fg_ao.mjs: AO je Eckpunkt mit three-mesh-bvh (64 Strahlen, 7 m, Glas/Fenster verdecken nicht), Graustufe «ao» in js/a350fg.js → color-Attribut, alle FG-Materialien vertexColors (Lackierungs-/Leitwerkmaterial als Klon: fgVC). ~6 s.
- tools/fg_a350.py: wings.png (ohne Marken) als JPEG q80 eingebettet (wingTex, ~110 kB), «tu» = FG-UV der Flügelteile; Teile ohne UV bekommen Null-UV (gleiche Attribute fürs Zusammenfassen). a350xwb.png (Airbus/RR-Logos) bleibt draussen.
- receiveShadow auf allen FG-Teilen (Schattenkarte ±80 m, normalBias 0,4). engine_chrome poliert, Spinner eigenes Material, Glas envMapIntensity 2,6.

## Version 15.2.1 (10.12.2026)
- Luis-Screenshot: senkrechte gestrichelte Linien auf der L-350 = Schattierungskanten an den Segmentnähten des FG-Rumpfs (doppelte Punkte je UV). tools/fg_a350.py schweisst die Haut jetzt nur nach Lage (1 mm) → glatte Normalen.
- «Nachtschwarz»: Flügelmaterial dunkel, wenn die Grundfarbe dunkel ist (Eigenbau: wingMat 0x1c1e22; FG: FGM.wingDk).
- Türbeschriftung (EMERGENCY EXIT/PULL TO OPEN) ausgeschaltet. FG «Cube.007» (Kabinenhülle) als dunkle Innenfläche → Türbullaugen nicht mehr durchsichtig.

## Version 15.2.2 (10.12.2026)
- Luis: Triebwerke vorher besser → FG-Gondeln/Pylone/Fans nicht mehr exportiert (fg_a350.py), eigene Triebwerksschleife bleibt (parts.fgEng in keep), AO neu gebacken (18 937 Punkte).
- Luis: «sie sind am Boden» → L-350 gearH 5,1 → 5,95 (Bauch 2,9 m = bellyH, Triebwerk ~1,45 m über Boden).
- Luis: «Auflösung horror» → settings.sharp (Standard 'on'): Auto-Qualität senkt die Pixeldichte nicht unter min(1,5, devicePixelRatio) und lässt Stufen 7/9 (0,75/0,6) weg. Optionen → Bildschärfe.

## Version 15.2.3 (10.12.2026)
- Luis-Screenshot (unter der Nase, 23 FPS/Stufe 10): offener FG-Bugfahrwerksschacht. lgdoor.*.front (vorne, bleiben zu) und lgdoor.*.front.2 (hinten, parts.fgNdoor: sichtbar nur bei gp ≤ 0,02) als Haut exportiert; hinter den hinteren Klappen eine dunkle Kopie 0,35 m innen als Schacht.

## Version 15.2.4 (10.12.2026)
- Luis: Triebwerke wie echt (Fotos ref/l350, Masse aus dem Netz). Trent XWB: Fan 3,00 m / 22 Schaufeln, Länge 5,812 m (Wikipedia/TCDS); Airbus AC-Figur «Engine and Nacelle» nennt u. a. 6,40 m / 1,40 m (vermutlich Gondellänge / Einlauf). Frontfoto vorbild_vorn.png (36,9 px/m): Gondel 3,65 m Ø, Mitte 2,75 m unter Rumpfmitte, Bodenabstand ~1,06 m, Rumpfmitte 5,6 m über Boden.
- l350 eng: r 1,48 → 1,75 (Fan-Spitze r·0,868 = 1,52 → 3,04 m), len 6,4, neues E.cy = −2,75 (Formel sonst aus Flügelhöhe), gearH 5,95 → 5,6, bellyH 2,6.
- M.bladeRR 0x8a9098 (vorher fast schwarz), M.inlet 0x6c7178 metal 0,3 (alle Jets), FG-Glas 0x0b0d11 metal 0,6.

## Version 15.2.5 (14.12.2026) – Menü 0–1 FPS (Luis, Windows/Iris Xe)
- Gemessen auf Luis' Laptop (eingebauter Browser der Claude-App, Iris Xe, D3D11): Bild an sich ~12 ms, aber im Menü Long Tasks von 1,7–3 s je Bild. CPU-Profil (headless): thumbTick (menus.js) → getProgramInfoLog (Shader-Übersetzung synchron), texSubImage2D, drawImage.
- renderer.debug.checkShaderErrors nur mit ?debug (sonst wartet three auf jede Übersetzung).
- Flugzeugbilder: renderer.compileAsync (KHR_parallel_shader_compile) vor dem Rendern, nur ein Bild gleichzeitig, 250 ms Pause; Bilder in localStorage pro Version («swissSky-thumbs-<ver>», alte Versionen gelöscht).
- Messung danach auf Luis' Laptop: weiterhin 1,5–3 s pro Flugzeugbild (auch mit compileAsync) während der ersten ~35 s, danach Bild ~60 ms (verdeckter Bereich, 1 Hz). Gespeichert wurde nie, weil das letzte Element der Warteschlange ein schon vorhandenes Bild war → TH.dirty.

## Version 15.2.6 (14.12.2026)
- js/thumbs.js: 15 Flugzeugbilder (Standard-Lackierung, Schlüssel «id|{}») vorgerendert mit tools/mkthumbs.mjs (Seite ?nothumbs). **Bei jeder Modelländerung neu erzeugen** (gehört in die Runden-Routine). Eigene Lackierungen weiter live.
- Auf Luis' Laptop gesehen: localStorage «swissSky-lite»=1 (WebGL-Kontext ging einmal verloren → Sparmodus).


## Version 15.3 (16.12.2026) – L-340 / L-340 Stretch aus FlightGear A340-313X (Arbeitsliste A1)
- Quelle: github.com/FGMEMBERS/A340-313X (GPL v2, Liam Gathercole, Andino) → LICENSE-A340FG.txt, Hinweis im Impressum.
  FG-A340-600 (FGMEMBERS/A340-600) verworfen: ein Rumpfnetz ohne Teile, falsche Länge (72,75 statt 75,36 m).
- tools/fg_model.py = allgemeine Fassung von fg_a350.py (Konfiguration je Modell: Teile je Art, Rig der beweglichen Teile, Mittellinie YCP).
  Aufruf: python3 tools/fg_model.py a343 <A340-313X.ac>, dann node tools/fg_ao.mjs js/a343fg.js (braucht three + three-mesh-bvh, z. B. node_modules-Link).
  Rahmen: Spiel (x,y,z) = (−z_FG − 0,12, y_FG, x_FG + 0,535); +z_FG = links. Slat-Namen im Modell seitenverkehrt (egal, statisch).
- aircraft.js: fgA350 → fgModel(D,…) mit D.rig (fin, rud, elev[R,L], ail[R,L], flaps[[R,L]], spoil, ndoor/ndoorRe); fgData('a350'|'a343'|'a346').
  Haut-Shader mit Mittellinien-Tabelle je Modell (Grösse aus D.yc). Flügel ohne Textur → glattes Material (FGM.wingP). C.fgL = Lampen je Modell.
- L-340 Stretch: S6-Umformung beim Laden (keine zweite Datei): Rumpfeinsätze bei z −16,9 (+6,36 m = 12 Fensterteilungen) und z 9,107 (+5,30 m = 10),
  Schnitte zwischen zwei Fenstern; Fenster im Einsatz = Kopien des Nachbarstücks (Haut dort ohne Fensterlöcher, Fenster liegen darauf).
  Flügel: Wurzel-Einsatz über |x| 3,2–4,8 (+1,575 m seitlich, +0,15 m hoch, +1,0 m nach hinten); Seitenleitwerk ×1,096 hoch / ×1,06 lang, Höhenleitwerk ×1,093 / ×1,086.
  Erst Einsatz 3,71/7,95 m probiert → Hauptfahrwerk stach oben durch den Flügel; mit 6,36/5,30 m passt Radstand 32,9 m (Airbus) zum Flügel.
  Türen danach 6,0 / 24,1 / 42,15 (Typ I) / 62,6 m (Vorbild 6,0 / 23,9 / 34,1 / 47,5 I / 61,6) – Türen sind Löcher im Rumpf, nicht verschiebbar.
- Triebwerke: L-340 aussen x 19,55 (Pylon im Modell), L-340 Stretch x 10,9 / 21,13 und Einläufe 27,1 / 33,67 m ab Nase.
- js/a343fg.js 485 kB; menu-Bilder (js/thumbs.js) neu erzeugt.

## Version 15.4 (16.12.2026) – L-747-8 aus FlightGear 747-8i (Arbeitsliste A2)
- Quelle: github.com/FGMEMBERS/747-8i (GPL v2, «John Williams, Grupo FGBr») → LICENSE-B748FG.txt, Impressum. Modell eher grob (Rumpf 1775 Dreiecke,
  Seitenleitwerk 43), aber Form stimmt (76,5 m); keine Tür-Teile (Türen kommen aus der Lackierung, LAYOUT.l747).
- tools/fg_model.py b748: doppelte Teilnamen als name#2 …; Rahmen Spiel = (−z, y−0,79, x−4,35) (Hauptdeck-Mitte y 0,79);
  'innerShrink' 0,94: Innenhülle fuselage_in lag exakt auf der Haut (wildes Flimmern) → um die Mittellinie verkleinert;
  'skinCrease' 60. Querruder innen (aileron_int) und Klappenkanus statisch, Querruder aussen beweglich, Klappen: Doppelklappe innen (2 Teile) + aussen.
- Strich am Oberdeck hinter dem Cockpit = eigene Cockpit-Innenwand (cockpitShell) stach durch die FG-Haut → C.ckSx 0,9 / C.ckSy 0,97 (Wand schmaler/tiefer).
- Triebwerks- und Fahrwerkspositionen passten schon (waren früher nach diesem Modell vermessen). L 76,3 → 76,5.

## Version 15.5 (16.12.2026) – L-380 aus FlightGear A380-omega (Arbeitsliste A3)
- Altes FGMEMBERS/A380 untauglich (kein Höhenleitwerk im AC, Flügel in eigener Datei, sehr grob). Neueres github.com/FGMEMBERS/A380-omega:
  Aussenmodell GPL v2 (Ampere.K, Cunningham, Dalvi, Hamilton), seit 31.05.2015 alles GPL (Muraleedharan, License/README) → LICENSE-A380FG.txt.
  Rumpf 4014 Dreiecke (gut), Flügel weiterhin grob (16–34 Dreiecke je Segment), Leitwerk grob.
- tools/fg_model.py a380: Rahmen Spiel = (−z, y−6,45, x−43,65), L 72,7 (Nase 7,3 bis Seitenruder 80,0); Bugrad/Hauptfahrwerk passten schon genau.
  Mehrteilige Ruder zusammengefasst (Querruder 3, Höhenruder 2, Seitenruder 2 je Seite). Flügelfahrwerks-Klappen «doorNB» als Flügelteile (sonst schwarzes Loch am Bauch).
- Modell hat keine Fenster-Geometrie (nur Textur) → neu fgWindows(): eigene cabinGlass-Streifen radial von der Mittellinie auf die FG-Haut projiziert
  (Dreiecke in 1-m-Fächern nach z, Strahl-Dreieck-Test), 2,5 cm darüber, Ergebnis im Cache. C.fgWin:1. Achtung: beim Umhängen der Kinder über eine Kopie laufen.
- Cockpit-Innenwand stach am Bug durch → ckSx 0,86 / ckSy 0,9.
- Beobachtet (alle FG-Jets, schon vorher): Cockpitsicht zeigt vorne unten ein rundes Loch (Innenwand-Spitze) → PLAN «Später».

## Version 15.6 (16.12.2026) – L-330neo aus dem A340-300-Modell (Arbeitsliste A4)
- Kein brauchbares FG-A330-900neo-Modell; A330-300 und A340-300 haben denselben Rumpf und Flügel → fgData('a339') = A343FG + Umformung N9 beim Laden:
  Aussenflügel ab |x| 20 m × 1,196 gestreckt (+Diederhub 0,096, Pfeilung 0,55 je m), Winglet → Sharklet (3,7 m hoch, 12° Neigung, +0,65 m Pfeilung oben).
  Türen/Frachttore passen zu LAYOUT.l330 (= FG-A340-Türen). Bugfahrwerksklappen wie L-340, Zentralfahrwerksklappen bleiben zu.
- Cockpitmaske per Pixel im Haut-Shader: D.mask = Seitenriss-Vieleck (m ab Nase, Höhe), fgMaskGLSL(), weiche Kante 4 cm.
- L 63,66 → 63,77 (Modell).

## Version 15.7 (16.12.2026) – L-320neo / L-321neo aus FlightGear A320-family (Arbeitsliste A5)
- github.com/FGMEMBERS/A320-family (GPL v2) → LICENSE-A32NFG.txt. Gute Qualität (Fenster 6–8 k Dreiecke, Flügel 1088 + Teile), aber ceo: nur Wingtip-Fences.
- tools/fg_model.py kann jetzt mehrere Dateien mit Versatz/Präfix ('files') und Varianten ('variants': L, Nase, Mittellinie):
  eine Datei js/a32nfg.js mit beiden Rümpfen (f0: A320, f1: A321), Flügel (+15,28 / −1,06 laut A320.xml) und Leitwerk in A320-Lage.
  Aufruf: python3 tools/fg_model.py a32n <A320-family/Models>. fg_ao.mjs rechnet je Rumpf-Präfix eine eigene Szene (sonst verdeckt der andere Rumpf).
- fgData('a20n'|'a21n'): Rumpfteile nach Präfix gefiltert, z = x − (Nase + L/2), Leitwerk der A321 +2,67 m. YC −0,1.
- Sharklets: eigene wingletGeo (2,43 m, 11°) an der FG-Flügelspitze (C.fgWl), Farbe wie bisher.
- Türen im FG-Modell weichen vom Airbus-Plan ab (A321: 13,9/25,1/36,5 statt 17,35/27,35/38,4), sind aber Löcher mit Fensterlücken
  → LAYOUT.l32n/l320 auf die Modell-Lage gesetzt, damit Lackierungs-Türumrisse und Fensterlücken zusammenpassen.

## Version 15.8 (16.12.2026) – RJ-100 (foehn) nach Fotos (Arbeitsliste A6)
- FG-Jumbolino (JWocky/Jumbolino) verworfen: CadNav-Freeware (keine offene Lizenz, Weitergabe des Modells allein verboten) und nur BAe 146-200 (28,3 m).
  Luis wählte «eigenes Modell verbessern».
- Vergleich mit ref/rj100 (2_front*, 3_oben_unten, 4_triebwerk): Gondeln hingen zu nah am Flügel, Einlauf sah aus wie ein moderner Fan.
  → Gondeln 0,3 Modell-Einheiten (×1,1224) tiefer, Pylone verlängert; Lippe Torus 0,06, Einlaufkanal 0,85 tief, Fan bei 0,86 (dunkle Schaufeln), kleiner grauer Halbkugel-Spinner.
- Fahrwerk, Flügel, Leitwerk passten im Vergleich bereits gut (Spur ~4,6 m, Anhedral 3,9°).

## Version 15.9 (16.12.2026) – Schleppstart Segler (Arbeitsliste A7, Teil 1)
- Luis: «das segelflugzeug ist auch noch nicht gut man kann nicht starten dann muss man halt gezogen werden».
- Neu js/tow.js: Schleppmaschine Alpina S-72 fest geflogen (warten 3,5 s, rollen 2 m/s² bis 27 m/s, steigen 33 m/s mit 4 m/s, ab 180 m über Platz
  Kreis mit 3,2°/s zur Seite mit tieferem Gelände, bei Gelände voraus doppelt), Seil 40 m als Feder (K 1800 N/m, Dämpfung 700, max 4200 N),
  Sollbruchstelle > 3900 N für 0,35 s oder Abstand > 120 m. Kraft über F.extF in flight.js; im Schlepp rotiert der Segler mit Flughilfe selbst (Vr×1,05).
  Mit Flughilfe folgt der Segler: gammaT Richtung Schleppmaschine, bHold aus Kurswinkel-Fehler. Ausklinken R, automatisch bei 650 m; danach gammaT −2,5°.
- main.js: Segler startet nicht mehr zwangsweise in der Luft (cfg.air), nicht am Rollhalt; Menü zeigt «Schleppstart» / «In der Luft».
- Test: __af.__simStep(n,dt) (neu) + tools-Skript towtest.mjs: ohne Eingabe Abheben nach ~18 s, 650 m nach ~165 s, keine Seilrisse, ruhiger Übergang in den Gleitflug.
- Offen: Windenstart.

## Version 15.10 (16.12.2026) – Kleinflugzeuge mit Fotos verglichen (Arbeitsliste A7, Teil 2)
- Alle sechs (titlis, saentis, alpina, feuer, segler, rega) gegen ref/t12, s22, s72, fv515, ls18, h145 gerendert. Achtung beim Vergleichen:
  Kamera nah + Weitwinkel verzerrt stark (FV-515-Stützschwimmer wirkten riesig) → weit weg mit kleinem Bildwinkel rendern (fov 9–14).
- Ergebnis: Modelle sind 1:1 nach den FG-Modellen vermessen und stimmen; einziger deutlicher Unterschied T-12-Fenster:
  rechte Seite fünf gleichmässig verteilte hohe Fenster (ww 0,29, wh 0,45, pw 3,6) statt fast runder.

## Version 15.11 (16.12.2026) – FV-515 / T-12 aus FlightGear, Jets nachgebessert (Luis: «jetzt gleich»)
- Luis zu den Clean-Fotos: FV-515 «goofy, Silhouette komplett falsch», T-12 «in echt viel schöner und eleganter», Fenster A330/T-12 komisch, Triebwerke «fliegen», A330neo vorne komisch; später: das PC-12-PRO-Bild im PDF ist das Ziel («schnittig und modern»).
- FV-515 = FGMEMBERS/Bombardier-415 (Emmanuel Baranger, GPL v2) → js/cl415fg.js, LICENSE-CL415FG.txt. T-12 = FGMEMBERS/PC-12 (dito) → js/pc12fg.js, LICENSE-PC12FG.txt.
- fg_model.py: NOSEZ (Nase nicht in der Mitte; Ausgabe 'nz', Laufzeit D.nz), 'split' (Teile per Dreiecks-Schwerpunkt aufteilen: Seitenflosse aus dem Rumpf, Höhenruder links/rechts, Kabinenfenster weg). Rahmen = Bausatz-Rahmen (feuer ZOFF −2,21 / YC −2,31, titlis ZOFF 0 / YC −0,413), Lackierung des Bausatzes passt direkt.
- aircraft.js fgSmall(): Bausatz baut wie bisher, danach bleiben nur Propeller, Fahrwerk, Lichter; FG-Haut mit der Bausatz-Lackierung. Neue Arten 'nac' (Grundfarbe) und 'fincol' (Leitwerksfarbe).
- fgProject(): beliebige Meshes radial auf die FG-Haut legen (fgWindows nutzt es). T-12: Kabinenfenster auf die FG-Öffnungen gesetzt (sonst sieht man durch die Löcher), 0,34 × 0,40 m, pw 4,5 wie PC-12 PRO; Cockpitscheiben aus dem Bausatz (nach Fotos) projiziert, FG-Scheiben weg.
- l346: Triebwerke zi 30,2 / 35,8, Flügel z0 −9,77 (vorher vor dem Flügel). FG-Fenster 0x2a3a50, rau 0,14, metal 0,55. a339-Maske enger, Farbe anthrazit (0,085/0,09/0,1). cabinGlass: 220 px/m für kleine Flugzeuge.
- Offen: 7c «vercrackt» (Screenshot von Luis nötig), Hauptfahrwerk T-12 (Schwinge unter dem Flügel), Basislackierung (9d).

## Version 15.12 (16.12.2026) – L-330neo-Nase, FV-515 lavarot
- Luis zum Nasen-Screenshot der L-330neo: «immernoch kacke». Maske war ein eckiges Polygon mit dickem Band über den Scheiben. Neu: Umriss aus den Scheiben-Eckpunkten (CockpitWindows, d 1,38–3,32 m, y 0,68–1,27) mit ~8 cm Rand, Chaikin-geglättet (52 Punkte), schwarz 0,018/0,02/0,024 – wie Foto ref/l330/5_nase.jpg.
- a343: skinCrease 75 (vorher FG-Wert), Laufzeit-Obergrenze 60 → 80 Grad: keine harten Facettenkanten mehr auf Nase/Radom. AO neu gebacken.
- FG-Cockpitglas 0x1f2a36 (vorher 0x0b0d11), damit Scheiben in schwarzer Maske erkennbar.
- Luis: «mache das feuerwehrflugzeug so ein lavarot» → Grundlackierung feuer: base #d8401c, Bauch #2b2c30, Zierlinie #ffa21f.

## Version 15.13 (16.12.2026) – Arbeitsliste 7c («vercrackt»)
- Ursache: Normalen mit kleinen Knickwinkeln aus den FG-Dateien (Flügel/Leitwerk 30°, Haut 45–60°) → sichtbare Facettenkanten. Jetzt zur Laufzeit in fgGeo: Haut mind. 75°, Flügel/Höhen-/Seitenleitwerk mind. 50°, Obergrenze 80°. Kein Neu-Umrechnen nötig (AO unverändert).
- 7g T-12-Hauptfahrwerk mit der PC-12-PRO-Broschüre verglichen (Front + Seite): Spur und Lage passen, bleibt.

## Version 15.14 (16.12.2026) – F/L-18D (Arbeitsliste 7b, Teil 1)
- Modell: github.com/FGMEMBERS/F-18D (FGUK, Mathias Froehlich, StuartC), GPL v2 → js/f18dfg.js (1,2 MB, viel davon Fahrwerk), LICENSE-F18DFG.txt. fg_model.py 'f18d': neu 're:'-Muster in K und 'rest'/'drop' (übrige Teile = Haut). Weggelassen: Lichter, Waffenträger, Tankstutzen, Fanghaken.
- buildFighter() in aircraft.js: Lackierung im Shader aus Rumpflage (fighterMat; Ruder mit Zusatzattribut bpos/bnrm, weil die Geometrie aufs Gelenk umgelegt wird; bakeModel ergänzt bpos). 'lw' Luftwaffengrau + Hoheitszeichen (Flügel oben/unten, Seitenleitwerke), 'ps' rot/weiss mit Pfeilbändern und Kreuzen. Fahrwerk: Bug nach vorn, Haupt nach hinten (Schwenk + Ausblenden), Klappen (Art 'door') nur eingefahren sichtbar. Nachbrenner-Kegel + Kern, Dampfkegel um Mach 1.
- PLANES.fl18 (cls 'fighter'): 16,5 t, S 37,2, Tmax 80 kN (×1,22 im Modell = 2×49 kN), ab 1,62 (2×79 kN) ab eng > 0,955; Schub ∝ (ρ/ρ0)^0,7·(1+0,25 M); Wellenwiderstand 0,045 (Rampe M 0,85–1,05, danach −30 % bis M 1,8). Test tools/ftest.mjs: 10,4 km → M 1,74 nach 300 s (steigend), Boden M 1,1, Start Payerne abgehoben bei ~180 m/s ohne Ziehen.
- maxBank 400 (keine Grenze), rollRate 3,4, kein VMO (main.js VMO fl18 1e4), HUD zeigt Mach, Audio: Nachbrenner lauter, A.boom bei Mach 1 (main.js).
- Karriere: Preis 1,5 Mio., keine Aufträge (NOJOB), Rufzeichen J-5232, Treibstoff 4,9 t / 9 t/h.
- Offen (Teil 2): Tiefflugstrecken durch Alpentäler, Kunstflug-Mission (Solo Display), Basen als Startvorschlag, Cockpit-Innenraum.

## Version 15.15 (16.12.2026) – Teil A abgeschlossen (Luis: «ganzer Teil A fertigmachen ohne Unterbruch»)
- Missionen j1 (Tiefflug Haslital–Grimsel–Goms, Rennen [260,330] s, 59 km, Ringe r 75) und j2 (Solo Display Payerne: Überflug, Looping mit RL-Ringen im Pistenplan R 850 m, Steigflug, Landung, Ringe r 90). turnRadius für Kampfjet mit 70° Querlage.
- Jet-Cockpit (cockpit.js, Zweig fi): drei Bildschirme, HUD-Glas, Knüppel, zwei Schubhebel, Seitenkonsolen, Cockpitwanne (Halbrohr R 0,52 m, doppelseitig). Auge 0/1,27/−2,95. Hinweis Tests: Cockpit liegt auf einer eigenen Ebene – Kamera mit layers.enableAll() (tools: shots2.mjs).
- Windenstart (tow.js createWinch, Menü «Windenstart» = f.hold beim Segler): Winde 1100 m voraus, Zug 1700+650·(29−v) N bis 5,2 kN, Sollbruch bei > 41 m/s länger als 1 s, Ausklinken bei Seilwinkel > 65°. Flughilfe: bis 15 m flach, dann bis 34° Steigwinkel (flight.js: gammaT-Grenze beim Windenstart 36° statt 22°). Test tools/winchtest.mjs: Zürich → 318 m über Grund nach 45 s.

## Version 15.16 (16.12.2026) – Teil B Lackierungen (8, 9, 9b, 9c, 9d)
- 8 «Facetten»: Entwurf X aus der Design-Canvas «LUIS Airlines – Lackierungs-Überholung» (Etihad-Vorbild). paint() tpl 'facetten' → cfg.facets; livery(): Dreiecksraster T = max(0,55 m; 0,42·R) in (z, Bogenlänge) hinter der verlängerten Leitwerks-Vorderkante zB(a)=zLE−slope·rv·(1−cos(a/R)) (finGeo um zLE/slope/rv ergänzt), an der Kante ausgefranst, Fenster/Türen frei; Farbe nach Höhe (oben dunkel), 7 % Splitter c2. facetPal: gleicher Farbton wie c1 per HSL (Mischen mit Weiss ergab Grau). Leitwerk finMats-Stil 'facets'. Schriftzug: xMax wie bei finFlow, 3 Dreiecke vor der Linie.
- 9b nacMat(band,pw,col): bei dunkler Grundfarbe (Lum < 0,2) schwarze Gondeln, helle Fugen. 9c: bellyDoor-Klappen, Beinklappen der Hauptfahrwerke und Bugfahrwerks-Seitenklappen mit doorMat() = Bauchfarbe (schwarz/c1 bei Farbbauch/Grundfarbe).
- 9 Ausführung: Vergleichsbilder aller Vorlagen auf allen Typen geprüft (8 Vorlagen × 11 Typen) – keine weiteren Kantenfehler gefunden; L-350 von unten: weisse Klappen waren die Ursache.
- 9d LIV_DEF: l350/l330/l346/l747/l320 'flow', l32n/l340/foehn/titlis/saentis 'clean', l380 'band'.


## Version 15.17 (16.12.2026) – Höchstgeschwindigkeit und Start aus dem Stand (28, 28b)
- 28 (Variante B): F.vmo (main, jedes Bild aus vmoAt) → flight.js Widerstandsanstieg ab 96 % der Grenze (CD0·4·s²); Grenze ist jetzt erreichbar (L-350 9,6 km: 269 von 268 m/s). AP regelt bis 98 % von Vmo/Zonenlimit, Anzeige mit Grund (A.why/apMaxWhy). Folgen: >110 % länger als 3 s → Punktabzug/Stern weniger (G.ovsPen), >118 % → Strukturschaden (F.dmg 0.75 → Rollrate), bei Aufträgen Abzug «Inspektion nach Strukturschaden» 35 %.
- 28b: Bremsen halten Airliner bis 55 % Schub, Regionaljets bis 70 %, Kleine/Kampfjet bei Vollgas. Darüber F.skid: Gleitreibung 0.3·brakeMu, Reifenqualm (gearfx), audio.squeal, Hinweis-Toasts. Test tools/standtest.mjs (T=0.5 hält, T=0.8 rutscht).

## Version 15.18 (16.12.2026) – Aufträge ohne Neustart (28d) und Autoland (26)
- 28d: jobsTake → jobLive(m,j), wenn im freien Flug am Boden mit gleichem Flugzeug: G.mission/G.obj neu, G.tm0 = Auftragsbeginn (Timer und Resultat zählen ab Annahme), objMeshes() und objSpecial() aus startFlight/setupStage3 herausgelöst, ATC neu mit Ziel. Position, Triebwerke, Treibstoff bleiben. Test tools/jobtest.mjs.
- 26 Autoland: AUTOLAND(P) = jet/regional. apStep → autoland(F,ctl,dt,R,agl) unter 110 m (Anflugplaner) bzw. 90 m (Auftragsbahn); A.al hält den Zustand, danach läuft apStep nur noch autoland. Radhöhe = agl − gearH. Gleitpfad zum Aufsetzpunkt 350 m hinter der Schwelle, Abfanghöhe −vs·2,9 (6–20 m), Sinkrate exponentiell auf 0,7 m/s mit Vorhalt (vsT−vs)·0,9, Retard ab 70 % der Abfanghöhe, Vref·1,15. Ausrollen: Spoiler, ctl.pitch −0.25 (Bugrad), Bugradsteuerung auf die Achse, A.abrk → F.brake (Umkehrschub automatisch > 12 m/s), AUS unter 6 m/s. Test (tools/dev/anflug, flytest): GVA 1,0 m/s 561 m, ZRH 0,9 m/s 546 m, SMV (A320) 0,9 m/s 554 m – alle Note S. Vorher: AP aus bei 110 m, im Test harter Aufprall.
- Hinweis Testskript: flytest meldete «crashed» auch vorher – Ursache war die fehlende Landung von Hand (AP aus) bzw. Verkehr auf der Piste nach > 900 s.
- 27 Analyse (16.12.): grosse Plätze (ZH, GE, BE, SG-Altenrhein, Grenchen, Buochs, Sion; A320 + PC-12, 416 Fälle): 5 % kommen > 120 m zu hoch an, nur Buochs 24 und Sion 07 – der Grat vor dem Endanflug (Buochs 24: 1351 m auf 11 km, See ab 6,5 km) lässt keine tiefere Bahn zu. Zwei Versuche mit Abbaukreisen über tiefem Gelände (24-km-Raster, freie Linie zum Eindrehpunkt) brachten nichts → verworfen. Gebirgsplätze LSMA/LSMM/LSZS: für Jets strukturell zu hoch (Eindrehpunkt hoch über dem Tal). AP + Autoland fliegt solche Fälle mit Luftbremse; ZRH aus 9500 m auf 8 km: 155 km Bahn, Note S.

## Version 15.19 (17.12.2026) – Start und Landung (28c)
- Bugrad senken (flight.js Boden): neutral 0,6°/s über 0,75·Vr, darunter bis 4,6°/s; Drücken 2,9–6,9°/s. Vorher hielt die Nase bis 0,65·Vr und fiel dann mit 5,7°/s. Ereignis 'nosedown' → audio.nose, Kamerastoss, Gamepad-Rumble, Federung-Kick.
- F.np/F.npv: Feder-Dämpfer fürs Nicken am Boden (om 4,5, ζ 0,5), Ziel 0,0045 rad je m/s² Längsbeschleunigung, −1,3° bis +0,5°; nur Optik (pitch = Euler.x − F.np), beim Abheben/Aufsetzen auf 0.
- audio.touch: zusätzlich Reifenquietschen (1250→650 Hz) und Federbein-Schlag (85→48 Hz); audio.nose.
- Autoland: Vref·1,08 statt 1,15 (Aufsetzen mit ~3,5° statt 1,5° Nase), Ausrollen mit F.autobrake MED + F.revOn (Umkehrschub ohne Radbremse, neu in flight.js) bis 30 m/s, ctl.pitch −0.12. Test ZRH: 0,8 m/s, 546 m, Verzögerung ~2,5 m/s², Note S.
- Start: tools/rottest.mjs (↓ ab 72 m/s, Klappen 1): A320 hebt bei ~85 m/s mit ~9° ab. ftest «ground» rotiert nicht (F.elev wird von main überschrieben) – dafür rottest.

## Version 15.20 (17.12.2026) – Teil E: 25b, 25c, 22/20 (teilweise)
- 25b: osmlines – Strassenpunkte merken, ob gezeichnet (oks); Autos nur auf Strassen mit sichtbarem Teil, auf ausgesparten Stücken (Flugplatz) unsichtbar (Skala 0, Scheinwerfer weg).
- 25c: Ursache: OSM-Häuser wurden auf der ganzen Flugplatzfläche (airportNear flatW/flatL) weggelassen → Hangars/Tanklager nur flach im Luftbild («Piste liegt auf Gebäuden»). Neu: airports3d sammelt vor dem Backen die Grundrisse der eigenen Bauten (out.foot → world.apFoot); Häuser fallen nur noch auf dem Pistenstreifen (w/2+75, len/2+150) und auf diesen Grundrissen weg. Vor dem Bau der Flughäfen wie früher.
- 22/20: osmhouses HFADE + distFade() (exportiert, auch für generierte Dörfer in world3d) und realcity: ab 1,2 km bis 7 km Farbe zu 60 % zum Luftbild (bzw. 25 % dunkler ohne Luftbild); ferne Klötze (R…RF) zu 85 %. Befund Sion: die meisten weissen Punkte am Hang sind das Luftbild selbst (Häuser im Foto, flach auf dem Hang) – 3D-Häuser decken nur einen Teil. Testskript tools/sionshot.mjs (TOP=dx,dy,dz,tx,tz für eigene Kamera, JS=… für Raycast).

## Version 15.21 (17.12.2026) – Teil E: 19, 25, 18 (Schatten)
- 19 Bäume (world3d): Nadelbaum 3 offene Kegel (8/8/7 Seiten) + offener Stamm, Laubbaum 3 gedrehte Ikosaeder-Lappen + Stamm; Eckfarben (Krone unten 0,62, oben 1,1; Stamm braun 0,42/0,30/0,24), tmatT vertexColors. Dreiecke etwa gleich viele wie vorher (offene Kegel ohne Böden).
- 25 Flugzeug flach: envScene hatte nur den Himmel → Umgebungslicht von unten so hell wie von oben. Neu envGround (Scheibe r 880 bei y −30) in Landschaftsfarbe × Tageslicht/Wetter, 25 % Dunst. Bauch/Triebwerke sichtbar dunkler (Vergleich tools/shots2 «side»/«rear»).
- 18 Schatten: env.update verkleinert den Schatten-Ausschnitt mit der Schattenkarte (Faktor mapSize/2048, min 0,35) – bei Stufe 6/8 (1024/512 px) bleibt das eigene Flugzeug scharf. Luis' Screenshot 14.12. zeigte «Stufe 10» (24 FPS) und treppigen Flugzeugschatten.

## Version 15.22 (17.12.2026) – Flugzeug-Fehler 28e–28l
- 28e: Ursache nicht der Shader allein: bakeModel/optimizeModel löschten das Attribut «color» (vorberechnete Verdeckung), das Material hatte aber vertexColors → WebGL liefert 0,0,0 → schwarz. Jetzt bleibt color erhalten; parkTemplate.std() übernimmt zusätzlich onBeforeCompile (Cache-Schlüssel + «|park»).
- 28f: fgWingProf(D,x) schneidet die FG-Flügeldreiecke bei x = const (Unter-/Oberseite je z; Dreiecke in D.wtri in 1-m-Streifen). fgPylon() baut den Pylon daraus: Rücken von der Gondel in die Flügelnase, unten Hitzeschild, läuft bei 62 % Flügeltiefe aus. Gilt für alle FG-Jets. Gondeln: l330 cy −2,56, l340 innen −2,5, l346 −2,62/−1,75.
- 28g: D.mask 'auto' → fgMaskAuto(): konvexe Hülle aller CockpitWindows im Seitenriss + 8,5 cm. Maske matt (roughness/clearcoat im Shader), gilt auch für L-330neo.
- 28h: Ring = cockpitShell (eigene Innenwand) stach durch die FG-Haut. Liegt jetzt auf Ebene 1 (nur Cockpitkamera); ckSx/ckSy entfernt. bakeModel lässt Ebene-1-Teile weg. Dazu fgFix(): Normalen + Verdeckung an Hautgrenzen angeglichen (3 cm, nur Hauptteile, nicht Türen). Schwarze FG-Innenhülle (name 'fgInner') wird in der Cockpitsicht ausgeblendet.
- 28i: fanBlades() gewölbt, Eckfarben (Vorderkante hell), Materialien dunkles Titan mit wenig Umgebungslicht, Einlauf dunkler, Spinner schwarz mit kurzer Spirale.
- 28j: legDoor() (Umriss nach Fotos, bündig am Flügel), hintere Bugklappen gleich; Schächte: Ausschnitt im Haut-Shader (material.userData.well, 6 Rechtecke) + wellBox() mit Spanten; A320-Radscheiben (wellDisc) weg – beim Vorbild sind die Klappen zu.
- 28k: fgFix() füllt kleine Randschleifen, fgBridge() schliesst Lücken im Flügel (L-747 Klappenbereich), Klappenschlitze und Kerben; Flügelmaterial beidseitig; Schachtöffnung in der Flügelunterseite bei eingefahrenem Fahrwerk zu (D.wellPatch, A330/A340/A350). 747-8: Cockpitscheiben aus den Öffnungen (fgGlassFromLoops).
- 28l: EndPipe/NozzleRing durch eigene Düsen ersetzt (64 Segmente, Lamellen, Flammenhalter), Hoheitszeichen 9-fach abgetastet, Haut beidseitig.
- Werkzeuge: tools/acview.mjs (Modellbilder ohne Welt, ~25 s für 24 Bilder), tools/gameshot.mjs (Bilder im Spiel, auch Gate/Cockpit/HUD).
- Aufbau eines Jet-Modells beim ersten Mal ~0,2 s länger (fgFix/fgBridge).

## Version 15.23 (17.12.2026) – Teilweise erledigte Punkte: 26, 27/15, 18, 22
- 26: flight.js setzt F.spoiler jeden Schritt neu → die Luftbremse des Autopiloten (F.spoiler=true) war wirkungslos. Neu F.apSb (→ F.airbrake). Gemessen (Leerlauf, Vref·1,3, Klappen voll, Fahrwerk, Luftbremse): 6,2–8,3°.
  Klappenstufe richtet sich jetzt auch nach cap (Kreise), voll ab < 1,24·Vref oder im steilen Zwischenanflug (ff < −0,062), Fahrwerk dort ebenfalls früh. Vorher kreiste er mit Klappen 0 bei 98 m/s statt 77 und trieb bis 2 km aus dem Kreis.
  Durchstarten: goAround() wenn im Endanflug < 190 m über Grund dy > 42 m, v > 1,5·Vref oder Ablage > 70 m (höchstens 2×), ab 600 m neuer Anflug. Test: 130 m Versatz bei 2,5 km → Durchstarten, zweite Landung S.
- 27/15 approach.js: GDS 0,112 (6,4°) nach dem Eindrehpunkt für Jets; Geländereserve läuft zum FAF auf 60 m aus (sonst war jeder kurze Bergendanflug zwingend zu hoch); zu hohe Anflüge mit kürzerem Endanflug (3500/2200 m) nochmals geplant (opt.fafMin); Abbaukreise für Jets höchstens 28° Querlage; approachGuide: Bahnpunkt rückwärts nur mit Aufschlag. Kampfjet GDX 0,14.
  Analyse tools/dev/anflug (L-320neo + T-12, 1584 Fälle): zu hoch > 120 m 172 → ~55. Flugtests Buochs 24, Sion 07, Lugano 01, Interlaken 23, Genf 04 (747), Zürich 14 (L-380), Bern 14: alle S.
- gradeLanding kannte die Klasse «fighter» nicht → Spielabsturz beim Aufsetzen mit der F/L-18D.
- 18/23: runwayMat() – Piste im Shader: Markierungen mit Flächendeckung je Pixel (rcv/rst = analytisch gefiltert), Asphalt aus Rauschtextur, Nähte, Abrieb in der Aufsetzzone; nur Nummern als 256×512-Textur. runwayTexture (bis 256×8192 je Piste) weg.
- 22: iSl (Geländeneigung je Haus) + HSUN: Häuser am Schattenhang dunkler; Abtönung ab 0,7 km statt 1,2 km, ohne Luftbild Richtung dunkles Grün.

## Version 15.24 (17.12.2026) – Gebäude (20), Fahrwerksbewegung (28j)
- 20 osmhouses: FACADE (GLSL nach color_fragment) ersetzt das Fensterraster von windowShader. Alle Muster mit fcv/fst flächengetreu gefiltert → in der Ferne bleibt der Fensteranteil als dunklere Wand (vorher verschwanden die Fenster, übrig blieb Weiss). Raster auf Wandlänge/Geschosse eingepasst; vSz/vSeed als «flat varying» (sonst rauscht floor()).
  Arten nach vFac: 0 Wohnhaus (Rahmen, Sprosse, Läden, Tür, Balkone bei Flachdach > 8,5 m), 1 Scheune, 2 Gewerbe/Büro, 3 Kirche. Dach: Giebel in Wandfarbe (Attribut iWal), Ziegelreihen. Flachdächer waren fast schwarz: Farbe doppelt linearisiert (pow 2.2 auf schon lineare THREE.Color).
  realcity (swissBUILDINGS3D): gleiche Filter (FILT), Fensterrahmen, Läden.
- 28j: gearPos-Ablauf: 0–18 % Klappen auf, 19–76 % Beine (g.off je Bein), 82–100 % Klappen zu; Dauer 10 s. bellyDoor mit runden Ecken und Spanten innen, Öffnung 69° statt 83°. Beinklappe wandert beim Einfahren an die Flügelunterseite (parts.legDoors). Räder eingefahren 14–20 cm über der Haut.
- tools/gameshot.mjs: geo:[lat,lon,Höhe,Richtung,Neigung] fotografiert einen beliebigen Ort.

## Version 15.25 (17.12.2026) – Fehler 28m–28r
- 28r fgSpHinge (aircraft.js): Scharnier = Vorderkante der x/z-Hülle; fgHinge nahm bei gepfeilten Platten die Diagonale (Sägezahn), links lief die Drehung in den Flügel. Bewegung je Platte mit begrenzter Geschwindigkeit, spRank: in der Luft nur mittlere Platten (0,45 rad), am Boden alle (0,85). Dunkler Boden unter der Platte (t).
- 28p Sharklet: Ansatz aus fgWingProf (Flügel endet bei x 16,33), Radius 1,22 m, Halbspannweite bleibt ~17,9 m. Entladungsstäbe und Lampen aus der echten Hinterkante.
- 28q approach.js: climbGrad() statt fester 6,5 %/5 %; wayPath aus tiefen Tälern mit mehr Anfangshöhe; Reihenfolge steiler (sS: letzte km mit GDS) → Umweg (Ellipse, pl.detour) → Kreise (Wertung dreifach) ; Steigkreise dort, wo der ganze Kreis frei ist; pl.refused/needY, wenn der echte Abstand < 45 m ist → main.js apprRefuse (andere Richtung oder Hinweis).
  Analyse tools/dev/anflug/gelaende.js + gelaende_aus.py (L-320neo, 1188 Fälle): Bahnen unter dem Boden 42 → 0, abgelehnt 23, Kreislänge aus der Höhe −50 bis −60 %. Autoland-Tests Samedan 03/21, Sion 25, Buochs 24, Interlaken 23, Zürich 14 (L-380): S.
- 28n: 15.15 und 15.24 hoben gleich ab (Test startlauf.js) – kein Rückschritt, aber zu hoch: Klappen standen auf 0. Jetzt Startklappen 1 auf der Piste, Vr nach Vorbild, Auftrieb Klappen 1 grösser (Vorflügel). L-320neo 172 → 154 kt. F.npS: Nicken der Federung zog beim Beschleunigen Rotation ab.
- 28o: Autopilot kostet 0,03–0,1 ms je Schritt (tools/dev/fps_profil.js), Ursache war die Landschaft: Bäume 2,4 Mio Dreiecke auf jeder Höhe → treeLod (einfache Formen ab 520 m, weg ab 2600 m); Strassen/Flüsse/Seen landesweit → tileBig/tileVis (24-km-Kacheln). 4,30 → 1,73 Mio. Geländeshader: Luftbild zuerst, gemalter Boden nur wo es nicht deckt.
- 28m (tools/dev/ladezeit.mjs): 55 → 30 s. buildModel({ai:true}) für Parker/Verkehr ohne Cockpit-Innenwand und mit halber Scheibenmaske; roundPane mit Rechteck-Vorprüfung; botY aus Dreiecksraster statt Raycaster; airportNear mit Radius-Vorprüfung. js/dataload.js: alle Daten gleichzeitig, Cache API nach Prüfsumme. NACH JEDER ÄNDERUNG an data/*: `node tools/mkdata.mjs .`

## Version 15.26 (17.12.2026) – 28s–28w
- 28v world3d.js: Bäume in festen 900-m-Zellen (TKA, Gruppe «baeume»); volle Form nur bis 450 m um die Kamera (NEAR), fern einfache Form, mit der Entfernung ausgedünnt. osmhouses: ferne Häuser ohne Boden, nach Grösse ausgedünnt. gfx.js tinyCull/lampCull blenden Teile unter rund 1 Pixel aus. optimizeModel fasst auch in beweglichen Gruppen zusammen und die Haut der F/L-18D. Messung: fps_profil.js bei Zofingen, 411 m: 4,31 → 1,29 Mio Dreiecke, 673 → rund 420 Aufrufe.
- 28w flight.js: Kampfjet ohne 33°-Grenze, bHold wird erst bei fast gestoppter Rollrate gemerkt; Lastvielfaches nach Querlage. Test tools/dev/querlage.js (nach dem Loslassen dreht sie noch 8–24° aus). Autopilot unverändert (Anflug Payerne und Autoland Zürich gleich wie 15.25). Die F/L-18D bremst nach der Landung nicht selbst.
- 28s/28u aircraft.js: buildFighter → parts.fj (legs: Quaternion aus/ein, Rad eigene Drehung; br = Teleskopstrebe), fjSplit trennt Beine nach zusammenhängenden Stücken, fjDoors = Klappen mit Scharnier (bleiben bei ausgefahrenem Fahrwerk offen), fjAnimate bewegt alles inkl. Luftbremse (nach oben, 60°) und Vorflügel (Gelenk hinten). parts.gear ist beim Kampfjet leer.
- 28t fighterMat «ps»: Bänder als Kurven in der Seitenansicht, Flügelober-/-unterseite über die Flächennormale aus dFdx/dFdy; Nummer J-5232 aus Canvas-Textur (fjNumber). Vorlagen ref/fl18.

## Version 15.27 (17.12.2026) – Bäume an den richtigen Orten, Räder auf dem Boden
- 28y js/wald.js (neu): crownAt erkennt Baumkronen im Luftbild (Code 1 Laub, 2 Nadel, 4 sicher offen; Feldränder fallen über den 8-m-Ring weg); crownTile/crownStep merken je Kachel des Live-Luftbilds (Ebene 1 = 2 m, Ebene 2 = 8 m) eine Karte, onCrowns erneuert die betroffenen Baumkacheln nach 1,5 s; forestFrac = LFI weich; freeMap = 4-m-Bitkarte mit Strassen, Gleisen, Häusern. world3d crownKind/judge/treeAt. Waldboden ohne Luftbild malt der Geländeshader (waldAt: 120 m ganzes Land, 30-m-Fenster 768²), FO ist in der Schweiz −5, Karte über waldCanvas. Testen mit Schein-Luftbild: tools/dev siehe Runde (Route wmts.geo.admin.ch → lokale Kacheln).
- Echte Bäume in Schneisen wie echte Gebäude (rwObstacle real=true).
- 28x: buildModel → parts.contacts (Aufstandspunkt je Bein), F.ct; flight.js gearDepth/gearExt/npArm statt gearH am Boden; animateModel st.h/st.q/st.pitch federt jedes Bein einzeln (ct, gap), Drehgestell flach. Test: tools/dev/raeder.js (Radunterkante gegen Boden).

## Version 15.28 (17.12.2026) – Fahrwerke wie in echt
- 28z js/fahrwerk.js (GEARFG, neu) = Beine, Streben, Drehpunkte aus den FG-Modellen, erzeugt mit `python3 tools/fg_gear.py <Ordner mit FGMEMBERS-Klonen>` (Parser tools/fg_hac.py); nur linke Seite, rechts gespiegelt. Schlüssel a32n a343 a350 b748 a380 pc12 cl415.
- aircraft.js: FGKL = Klappentabelle je Modell (h i/o = Scharnierkante, k D/A/L = nur beim Fahren / offen bei ausgefahren / mit dem Bein, leg = am Bein fest, hg = Scharnier als zwei Punkte, cut = Platte aus der Flügelhaut, well/bay = Schächte, blm = wie weit das Federbein eintauchen darf). fgGearBuild, fgGearAnimate, cutSkin, klBack (Innenblech und dunkle Fuge, 3 cm nach innen), fgLikeWing (Verdeckung von der Flügelunterseite), wellBox(…,lo): Decke bleibt in der Rumpfröhre.
- Föhn: kein FG-Modell → foehnGear (eigene Beine, Klappen aus K.fus und Bauchbeule geschnitten, Vorbild ref/rj100/2_front.jpg).
- F/L-18D: Verdeckung am Bauch auf mindestens 0,93 (war mit offenen Klappen gerechnet).
- Grundstellung (ausgefahren) wird am Ende von buildModel gesetzt, sonst sind abgestellte Flugzeuge (bakeModel) falsch.
- Das Artifact hat jetzt genau 512 Dateien (Höchstzahl): für jede neue Datei muss eine andere weg.

## Version 15.30 (17.12.2026) – Luftwaffe und Facetten
- 28ad (15.29): Geländeshader hatte seit 15.27 18 Sampler, WebGL garantiert 16 (Mac, viele Handys) → Shader linkt nicht, Boden fehlt. SwiftShader erlaubt 32 und merkt es nicht. Jetzt 16: Waldanteil 120 m in clsMap.g, lkMap.b = Laubholzanteil, lkMap.a = Schweiz-Maske; orLaub und foA weg. tools/smoke.mjs bricht ab, sobald ein Shader mehr als 16 Texturen hat.
- 28aa fighterMat 'lw': Masse aus den Fotos ref/fl18/5–9 (Scheibe 0,52 m am Leitwerk, 0,66 m am Flügel, Kennung 1,29 × 0,23 m), fjCodes = Schablonenschrift. Innen/aussen über die Flächennormale F (cross(dFdx,dFdy)). Leuchtstreifen waren Löcher im Modell; mirHalf ergänzt den rechts fehlenden Streifen von ANTIGLAR01.
- 28ab LUISL.tpl = 'facetten' (Standard für alles ausser LIV_FIX = rega, feuer, fl18); career.js livV1530 setzt gespeicherte Lackierungen einmalig zurück, eigener Schriftzug bleibt. K.rudder: bei Facetten gemeinsame Abwicklung mit der Flosse.

## Version 15.31 (17.12.2026) – Ruhiger und flüssiger
- 28ac js/device.js FB = gemeinsames Budget je Bild (5 ms, bei langen Bildern 25 % der Bildzeit, höchstens 150 ms); FB.reset(raw) in main.js vor updateTrees. Häuser (build, buildFar), Linien (build), freeMap und cellGen sind Generatoren, crownStep/waldWindow arbeiten in Streifen. Gelände: Teilkacheln werden einzeln gebaut, getauscht erst, wenn alle da sind; gcMax darf nie unter die gezeigten Kacheln fallen (sonst wirft der Zwischenspeicher die eben gebauten weg). Verkehr: buildModel kostet rund 100 ms, darum im Flug nur aus dem Vorrat (have/pick), Nachschub im Stand (spare). Stream: Quelle je Kachel gemerkt (SRC), höchstens eine dringende Mipmap-Ebene je Bild. Messen: tools/dev/schnellflug.js.
- 28ae flight.js: seit 28x (gearDepth mit Nickwinkel) lag das Hauptrad nach dem Abheben durch das Weiterdrehen unter dem Boden → sofort wieder onGround. Jetzt F.lifted: in den ersten 2 s bleiben die Räder auf dem Boden, bis das Flugzeug steigt; Drehrate wird beim Abheben mitgenommen (F.w.x). l320 hebt bei 83 statt 92 m/s ab, l350 80 statt 91. F/L-18D: Vr 68, rotRate 0,18, flapCL 0/0,45/0,65. Messen: tools/dev/start.js.
- 28af camera.js: G.camOff (Versatz) geglättet + Rückstand −0,095·G.camVel; Boden vorausschauend (0/0,35/0,8 s) weich angehoben. Messen: tools/dev/kamera.js.

## Version 15.32 (17.12.2026) – Freie Piste und mehr Bilder pro Sekunde
- 11 main.js: PSTEP = Liste der Sparstufen, resDown richtet die Auflösung nach der Bildrate (Boden prFloor: 1,25 / 1 / 0,75 je nach FPS, bei «Möglichst flüssig» 0,6). perf.probe prüft nach 2 s, ob es mindestens 8 % gebracht hat, sonst zurück und noRes. Über 54 FPS langsam wieder hoch (höchstens viermal). W.uEco (Uniform, keine Neuübersetzung) lässt im Geländeshader Feinrelief weg. GT2 misst die Grafikkarte mit EXT_disjoint_timer_query_webgl2, nur wenn die Anzeige läuft. Test: __af.__perfTest. Zählen: tools/dev/dreiecke.js, tools/dev/bildlast.js (Zeiten im Software-Renderer rauschen stark).
- 55 traffic.js: owns(A,F) (T.claim aus dem Funk, T.quiet = Zielplätze der Mission, sonst tiefer Anflug unter 7 km), leave/leaveTick (abdrehen, steigen, Gelände voraus), near (Treffen in 22 s). Messen: tools/dev/verkehr.js.

## Version 15.33 (17.12.2026) – Klappen und Nachtschwarz
- 5 aircraft.js: fgFlapNose = runde Nase an jeder FG-Klappe (Länge = Ausfahrweg + 12 cm, steckt eingefahren im Flügel), fgFlapCh = echte Klappentiefe aus Schnitten (vorher Umrisskasten mit Pfeilung und Schienenverkleidung → viel zu grosser Weg), userData.drop senkt die Klappe, damit die Nase unter der Hinterkante bleibt. cl415/pc12: Klappenkasten (Teil 'trous' ausserhalb des Rumpfs) grau statt schwarz.
- 1 NACHT = Farben (name, sub, line, acc); facetPal('nacht'); Achtung: PT.fin[1] ist dann 'nacht', keine Farbe → solidMat fängt das ab. nachtAll färbt helle Materialien ohne Textur beim eigenen Bausatz um.
- 4 FGKL.a350.well: vierter Wert dz kürzt den Schacht vorne.

## Version 15.34 (17.12.2026) – Titlis, Föhn und Winglets
- 2 aircraft.js fgOpenGlass/FGWIN: pc12 und cl415 haben Fensteröffnungen in der FG-Haut (Randschleifen); sie werden mit Dichtung + Glas gefüllt, die gezeichneten Scheiben (fgCk, fgWinSpec) entfallen dort. Kabinenfenster pc12 als Superellipse um die ovale Öffnung. Teil vitrebaie weg. Dichtung nur Vorderseite, sonst Rahmen in der Cockpitsicht.
- 3 polySD: Innen-Test war nur für konvexe Vielecke richtig → beim Föhn blieb die Scheibenmitte weiss. Jetzt gerade/ungerade-Regel. post > 0,05 = heller Mittelpfosten. foehnGear: Klappen receiveShadow aus, weil der Rumpf auch keine Schatten empfängt.
- 54 A343-Teile winglet* für a339 herausgefiltert, fgWl.o überschreibt die Sharklet-Masse.

## Version 15.35 (17.12.2026) – Waldbrände löschen
- 44 main.js: mkFire (aus objSpecial herausgelöst), newFire (Wald laut isForest, See in 1,5–5 km), freeFireTick (G.ff), scoopHint = Text in der Zielanzeige. Schöpfen in stage3Tick für jeden See. «FAHRWERK AUSFAHREN» und Gleitpfadhinweis sind beim Feuervogel über Wasser unterdrückt, dafür Warnung bei ausgefahrenem Fahrwerk. Lektion darf pos {lat,lon,alt,hdg} haben. Test: tools/dev/schoepfen.js (fliegt die Lektion ganz durch).
- 6 flight.js: Federung bei fixedGear nur 10 %, Restquerlage hebt den Rumpf an.
- 2 pc12Tip verformt die Flügelspitze (D.X.part), bladeMatW über spn.tip.

## Version 15.36 (17.12.2026) – Landschaft: Waldfarben, Wald am Hang, Seilbahnen
15.36 – 18: ortho.js ORTHO_GLSL_BODY, waldAt(wRaw) + lk.a (Schweiz) → gemeinsamer Sommerton für dunkle, bräunliche Waldpixel; wRaw = clsMap.g vor der Übermalung. Test: Kopie von data/ortho mit braun gefärbten 1-km-Spalten. 19: Hangneigung (Normale x/z) steckt in instanceMatrix[0][3] und [1][3] der Bäume, der Shader setzt sie vor Gebrauch auf 0 – Bäume deshalb nie mit fremdem Material (Schatten, AO: userData.noAO) zeichnen. 20: mkLift in attractions.js nur noch ohne world.osmLines; Kabinen in osmlines.js mit Farbattribut (merge übernimmt color).

## Version 15.37 (17.12.2026) – Seen und Ufer
15.37 – 21 gfx.js/world3d.js: Reflector clipBias 0,5 → 0 (sonst greift der Schnitt am Spiegel nicht, Schürzen der Geländekacheln erscheinen als Balken); Seenetze haben jetzt aD (Tiefe), vorher war das Standardwasser auf Ultra überall «flach» = milchig. uK blendet die Spiegelung über dem immer sichtbaren Standardwasser ein und aus (Seewechsel mit 600 m Trägheit, ab 3500 m Höhe weg). W.LAKEZ = Tiefenversatz nach Entfernung; grösserer fester Wert überschwemmt flaches Ufer. 22 worldgen.js: shoreFix (≈ 0,4 s beim Laden, vor dem Geländebau), makeWet/W.wetAt; lakeId wie die gezeichnete Wasserfläche. Ohne Feindaten (Sparmodus) wird nur weggelassen. Bildtests der Spiegelung nur mit window.__noPerf vor dem Laden, sonst schaltet die Leistungsstufe sie ab.

## Version 15.38 (17.12.2026) – Karte und Flughafen-Luftbilder
15.38 – 23 tools/pipeline/ortho_planes.py + .json (Marken in Bildpixeln des Vorfeld-Ausschnitts mit Ursprung o=[E0,N1,px/m]); Kacheln direkt aus data/ortho überschrieben, nicht zweimal anwenden. 24: Kartenbild enthält keine Linien mehr; map.vec = {C,cells,border} mit Path2D je 16-km-Kachel und Klasse (r1–r3, rail, sec, main, mot) in Weltmetern.

## Version 15.39 (17.12.2026) – Löscheinsätze, Pistenumgebung, Leistung
15.39 – 45 main.js: G.ff = {fs:[Brandherde], o: nächster, ep: Punkte Einsatz, pts, lvl}; q.out sofort beim Treffer, q.outT erst beim Aufprall. Test tools/dev/waldbrand.js. 26: gn/gh = Rauschen ohne Streifen (h21 bricht bei feinem Raster in x/z zusammen, deshalb nur dafür gn und p mod 400 m); setForestClear in wald.js. Bildtests nur mit __noPerf, sonst schaltet uEco Teile ab. 11 realcity.js: Index je Kachel nach Gebäudegrösse sortiert, setDrawRange (7 km/13 km). In probe.py zuerst __deskPlay() aufrufen, sonst steht die Hauptschleife und Messungen (dreiecke.js!) zeigen den Startort. messTeile() blendet Teile über layers aus.

## Version 15.40 (17.12.2026) – Berge, Himmel und Dunst
15.40 – 25 world3d.js: h21 neu (alte Formel verlor bei grossen Koordinaten Genauigkeit → Streifen), Wandkoordinate wz statt x+z, RG mit vier gedrehten Lagen. 27 env.js: THREE.ShaderChunk.fog_* überschrieben, gilt für ALLE Materialien mit fog; wer '#include <fog_fragment>' ersetzt, bekommt keinen Höhendunst (gfx.js Bodenflächen). Farbstreuung nur bei blauem fogColor. Cirrus im Himmelsshader (uCir), im Sparmodus aus (env.eco).

## Version 15.41 (17.12.2026) – Schärfere Städte und Region Zofingen
15.41 – stream.js: Ebene 0 wird über FOCUS-Gebieten (main.js, inFocus) unter 1200 m über Grund auf E=2048/S=4096 getauscht (focusTick: ausblenden, Textur tauschen, Generation L.gen verwirft unterwegs befindliche Kacheln). Nicht bei LOWMEM, maxTextureSize<8192 oder uEco. Texturen als FramebufferTexture (kein Upload von Nullen). Test: tw/gsz.mjs mit tw/tilesz (Kacheln aus dem mitgelieferten Bild gerechnet, NOORTHO=1), beim Laden renderer.render stilllegen. Im Artifact ist der Stream gesperrt – wirkt nur auf GitHub Pages und in der Offline-Datei mit Internet.

## Version 15.42 (23.12.2026) – Echte Gebäude rund um Zofingen
15.42 – Gebäude: sb3d_fetch.py kennt ZONES (Rechtecke ohne Flugplatz), ZOFR = x −25200…−15000, z −50600…−40400; läuft lokal mit /usr/bin/python3.12 (apt python3-gdal), data.geo.admin.ch ist freigegeben. sb3d_build.py ersetzt nur noch die Gebiete, die neu gerechnet werden (vorher fielen alle Flugplatz-Quadrate weg), und überspringt in Gegenden alles in schon gedeckten Vierecken; Cover einer Gegend hat 8 Werte (kein Flugplatz). Danach tools/mkdata.mjs. Boden: streamAt fein → grob mit Abbruch, BRDF_GGX und getIBLRadiance ersetzt, renderOrder der Kacheln nach Entfernung (−10…−9,1), eigenes Flugzeug −30, Himmel 90 mit Tiefe genau 1 (0,99999 übermalte Berge ab ~60 km). Zerlegung Bodenshader (tw/abl*.json): einzelne Teile weglassen bringt im SwiftShader fast nichts, dort nicht weiter optimieren – echte Zahlen nur vom Messflug.

## Version 15.43 (23.12.2026) – Fahrwerk bleibt im Flügel
15.43 – fgTop/fgClip (aircraft.js): Höhenfeld der Aussenhaut je Modell (56×128, Rumpfrahmen, |x|), eigene Materialkopien je Flugzeug (material.clipSrc = Original, nicht in userData – clone() macht daraus JSON), Matrix in onBeforeRender aus Kamera und Rumpf, Schatten über customDepthMaterial/onBeforeShadow. bakeModel lässt Dreiecke über dem Feld weg und nimmt wieder das Original. Drehpunkt L.c liegt bei L-330/340 bis 8 m hinter den Rädern → Bereich nach zW. Lochfüller: gefaltete Schleifen (Flächensumme < 50 %) nicht füllen. a346: fgPatch bei |x| 4,5 geteilt.

## Version 15.44 (23.12.2026) – Viel schneller im Menü
15.44 – Laden: (1) worldgen.js gridOf/rwCells/flatCells: Pisten in 4-km-Feldern statt aller Pisten je Abfrage (initWald 24 → 3 s). (2) FO-Rauschen nur ausserhalb der Schweiz. (3) Startdaten START in js/dataver.js (31 KB: Abdeckung OSM/swisstopo, 103 408 Uferknoten), erzeugt von tools/mkstart.mjs – nach jeder Änderung an houses/buildings/terrain: mkdata.mjs, dann mkstart.mjs (mkdata --check prüft beides; passt START nicht, lädt das Spiel wie früher alles vor dem Start). (4) W.late() (world3d.js) baut Häuser und Stadtgebäude nach dem Start, realCityJob ist ein Generator; Entpacken im Blob-Worker mit Rückfall. (5) finalizeParked/prewarm nach dem Menü, NOSE = Nasenabstand je Typ (Warnung in der Konsole, wenn veraltet). (6) terrain_ch als verlustfreies WebP. window.__lateDone / __af.late für Tests. Messen: tools/dev/startzeit.mjs <repo> <port> <Mbit/s>.

## Version 15.45 (23.12.2026) – Echter Winter
15.45 – Winter: treeSh mischt Schnee nach Normale (vSn.x) und Meereshöhe (vSn.y); seasonPhoto erkennt graue, unbunte Bildpunkte als Belag (pav) und lässt dort nur 2–16 % Schnee; Schnee im gemalten Wald ·(1−0,72 Wald). treeAt prüft W.wetAt (Flüsse). Fehler aus 15.44: freeMap kannte die nachgeladenen Häuser nicht – W.late setzt jetzt HD und ruft treesDirty().

## Version 15.46 (23.12.2026) – Kursschiffe und Fensterplatz
15.46 – gfx.js buildShips: LINES (Anlegestellen ungefähr, auf nächsten Wasserpunkt gelegt), shipPath (A* auf 120-m-Raster, ein Abschnitt je Bild), Position nur aus der Zeit T (kein Zustand), Kollision über W.hitBuilding. Wasser: W.uWd (Wind 0…1), W.uWt; Wellen, die nach unten spiegeln würden, werden aufgerichtet (vorher dunkle Flecken). Neue Dateien im Artifact gehen nicht (Grenze 512), darum alles in gfx.js. camera.js G.cam===5 mit Ebene #pax (css). Tests mit Bedienung: renderer.render stilllegen, sonst laufen Playwright-Aktionen in die Zeitgrenze.

## Version 15.47 (23.12.2026) – Triebwerksklang, Rundflug-Führer, Grande Dixence
- audio.js voice(id,kind): JET (n = U/s des Bläsers, b = Schaufeln, buzz, roar, c = Kernton), PROP (f = Blattfrequenz); Bus → Tiefpass (Kabine/Entfernung) → Ausgang → Kompressor. Neues Flugzeug = eine Zeile in JET oder PROP
- tools/dev/klang.mjs: Klangprobe offline (Pegel, Spitze, stärkste Töne, WAV)
- Säntis (SR22) war fälschlich «turboprop», jetzt «piston»
- camSound() liefert Entfernung und Doppler nur für cam 2
- attractions.js createGuide(): INFO = Kurztexte, 7 s Anzeige, frühestens alle 13 s, jeder Name höchstens alle 15 min; im Anflug, in Rennen und unter 150 m still
- Grande Dixence: Mauer in buildBO (nur area ch), See per Flutfüllung aus heightAt; Kollision in A.hit (A.dam)

## Version 15.48 (23.12.2026) – Wiederholung, dichter Nebel, Wochen-Challenge, Joystick
15.48 – Wiederholung: G.rec max. 12000 Bilder (dann die ältesten 3000 weg, G.recTd/G.recTo mitverschieben), Spalte 14 = Bits Spoiler 1, Umkehrschub 2, Luftbremse 4, Boden 8. env.cat3: Wetter bleibt intern «fog», Dichte aus catDens (Höhe über env.gy, wird vor env.update gesetzt), nebelfarbene Kugel (5 km) verdeckt Himmel und Horizont. Wochen-Challenge: career.js WEEKS/weekKey/weekJob, gespeichert in career.C.week[Jahr-Wxx] (5 beste, 10 Wochen). Joystick: gamepad.js P.maps (save.settings.joy je Geräte-ID), P.ax, learnStart/learnTick.

## Version 15.49 (23.12.2026) – Als App installierbar, Funk auf Englisch, Andockhilfe
15.49 – App: sw.js (nur GitHub Pages, zum Testen ?pwa=1), app/ mit Manifest und Symbolen, device.js APP/appReady/appSettings. Mit Netz immer Netz, ohne Netz der letzte vollständig gesicherte Stand (Cache «swiss-sky-app» wird am Stück ersetzt, nie gemischt). Kartendaten weiter über dataload.js. Im Artifact gibt es app/ und sw.js nicht (Dateigrenze) – dort nicht nötig. Funk: atc.js EN = Liste deutscher Satzteile → ICAO-Englisch; neue Sätze dort ergänzen. Andockhilfe: main.js dockTick, Haltepunkt = Standplatz minus 0,32 Rumpflängen.

## Version 15.50 (23.12.2026) – Lichter der Städte, drei neue Flugschul-Lektionen, Looping
15.50 – Stadtlichter: cityCol (main.js) Farbe je 900-m-Quartier, env.js uCity (Helligkeit fällt mit der Entfernung), realcity.js Lampen neben dem Haus, osmhouses.js jedes 10. bzw. in dichten Blöcken jedes 6. Haus; CITYG nur nachts sichtbar. flight.js Kampfjet: aG = höchstens 7,5 g bzw. Anstellwinkel unter dem Abriss, loop = keine Querlagen-Regelung über 50° Bahnneigung oder beim Ziehen. Looping aus 800 km/h: 1300 m hoch, 20 s, oben 520 km/h. Lektionen l12–l14 in tutorial.js, att() = Lage aus dem Quaternion.

## Version 15.51 (23.12.2026) – Eigene Airline und Flugplan
15.51 – career.js: FLEET, ROUTES, dayResult (echte Grössen × SCALE 0,035), airlineOf → career.air (settle, assign, price, repair, buy, sell, rep, flights); Stand in career.C.air. Kaufpreis nach rund 30 bis 150 Betriebstagen eingeflogen. traffic.js: timetable(icao,types,own) (gleich für den ganzen Tag), WAVE = Bewegungen je Stunde in Zürich, SIZE = Anteil anderer Plätze, zrhConf = Pistenkonzept; T.clock aus main.js simClock(); ohne Uhr (Menü) wie früher zufällig. Fehlt ein Modell im Vorrat, fliegt ersatzweise ein anderer Typ. Test: je 40 min um 6, 12, 21 und 24 Uhr: 34 von 36 Anflügen und 26 von 29 Starts flogen, im Schnitt höchstens 86 s neben der Planzeit.

## Version 15.52 (23.12.2026) – Porter, Tante Ju und Funkstimmen
15.52 – Modelle: tools/fg_oldtimer.py (FGMEMBERS PC-6 und ju52, GPL v2) → js/pc12fg.js (PC6FG, JU52FG); aircraft.js buildOld, porterTex; Rückseiten der Haut sind ein eigenes Mesh «fgInner», im Cockpit ausgeblendet. main.js: Ausblenden auch bei neuem Modell (ckMod). flight.js P.tail = Spornrad. Missionen p1, p2 (missions.js; ski:true zeigt parts.ski). Geprüft: Porter 122 m Startstrecke in der Ebene, 287 m auf dem Petersgrat; Ju 267 m. Alle acht LICENSE-…FG.txt sind jetzt in LICENSE-FLIGHTGEAR.txt zusammengefasst (ältere Einträge nennen noch die alten Namen). Funk: tools/funk/ (Piper) → data/funk_de.mp3, funk_en.mp3; atc.js FUNK/funkUnits, audio.js funkLoad/funk; fehlt ein Wort, spricht der Browser. Spracherkennung verstand 162 von 166 englischen Bausteinen, Deutsch ungeprüft. Zeichenaufrufe: optimizeModel fasst auch Meshes ohne Index zusammen, parkTemplate mit Vertexfarben, Lampen am Tag nicht gezeichnet.

## Version 15.53 (24.12.2026) – Flüssiger und deutlicher
15.53 (Punkt 12) – Zeichenaufrufe vorher → nachher (Test-Harness, L-320neo, 13 Uhr): Gate 739→599, Piste 16 817→537, Piste 28 767→561, Anflug 14 577→422, Rollhalt 569→453, Stadt 391→364, Genf 778→493, Bern 583→426. Achtung beim Messen: vorher zweimal zeichnen und 2 s warten, sonst fehlen die boundingSphere-Werte und tinyCull blendet nichts aus. main.js: parkFern = Fernmodell ab 700 m (mal Zoom), FARC-Einträge mit lod 1 (nah) und 2 (fern); Seitenflosse und Ruder zusammengefasst; Innenflächen ohne Schatten. osmlines.js: userData.weg = [Abstand, Kugel]. gfx.js tinyCull: Kleinteile bis 40 m Radius und flache Pisten am Horizont. realcity.js: SUP = grosse Gebäude je 4-km-Feld ab 7 km als ein Netz. Echte Bildrate hier nicht messbar (keine Grafikkarte). Deutscher Funk: tools/funk/de2.py bis de4.py (thorsten-high, Pilot 20 % höher), je Baustein mehrere Aufnahmen, Parakeet v3 wählt die deutlichste; zusammengesetzte Sätze 59 → 82 % der Wörter erkannt (ganze Sätze derselben Stimme 96 %). Missionen p1 und p2 sowie Lektionen l12 und l13 mit Testpilot ganz durchgeflogen; p2 startet jetzt auf 2900 m.

## Version 16.0 (24.12.2026) – Das echte Cockpit
16.0 (Punkt 57, erster Teil) – Echte Cockpits. Herkunft: legoboyvdlp/A320-family (GPL v2). Umwandlung in tools/cockpit/: fg_cockpit.py (FlightGear-XML + .ac → Netz, Animationen, Klicks), cksimp.mjs (vereinfachen), ckpack.py (Umgebungslicht backen, packen → data/ck/<name>.bin, gzip), svg2ck.py (Anzeigen), nasal2js.py + ckbuild.py (Nasal → JS), jsb2js.py (JSBSim-Systeme → JS), sys.sh/code.sh (Aufrufe), a320_de.txt (deutsche Hinweise). Laufzeit: js/cockpit3d.js (Laden, Einbau, Licht, Schatten, Maus/Finger, Töne, Blickleiste), js/fgcockpit.js (Zeichnen, Animationen, Klicks), js/nasalrt.js (Nasal-Laufzeit, Canvas), js/ckfpl.js (Flugplan für den FMGC), js/ck_a320.js (Luftdaten, Triebwerke, APU, Tanks; 15 Hz), js/ck_airbus.js (Abgleich Spiel ↔ Cockpit, FCU, FMA, ND, Checkliste, Pannen), js/ck_nd.js (Navigationsanzeige), js/ck/a320.js (Zusammenbau), js/ck/a320code.js (erzeugt). Regeln: Das Spiel fliegt, das Cockpit rechnet Systeme; sy() in ck_airbus.js gleicht Hebel in beide Richtungen ab. ITAF-Schleifen der Vorlage sind stillgelegt. thrMul/asym kommen aus S.run (nicht bei Missions-Pannen, G.emOn). WebGL: Der Schatten-Sampler (sampler2DShadow) braucht einmal eine gültige Tiefentextur, sonst zeichnet das Cockpit nachts gar nicht (s.da). Kein Flugzeug von aussen im Cockpit (Ebenen, ck3On). Tests ohne Browser: node tools/cockpit/ka.mjs kalt (Kaltstart über die Checkliste), pan.mjs warm <id> (Pannen). Kosten je Bild: Animation 0,5 ms, Systeme 0,8 ms je Schritt, Schirm 0,2–1 ms; 34 Zeichenaufrufe, 310 000 Dreiecke. Artefakt: js wird gebündelt (tools/build_artifact.mjs), weil höchstens 512 Dateien erlaubt sind.

## Version 16.01 (24.12.2026) – Echte Cockpits für alle
16.01 (Punkt 57 fertig) – Cockpits aller Flugzeuge. Zuordnung in cockpit3d.js (DEF/VON): a320→l32n/l320/l330, a343→l340/l346, a350, a380, b748→l747, rj→foehn, f18→fl18, cl415→feuer, pc12→titlis, pc6→porter, ju52, c172→alpina, sr22→saentis, ask21→segler, ec145→rega. js/ck_basis.js ist das gemeinsame Bordsystem (Luftdaten, Bordnetz, Triebwerke jet/tp/kolben/glider, Hebelabgleich, Autopilot, Checkliste, Pannen ALLG über cfg.mot), js/ck_schirme.js die Bildschirme, ck_jet.js FCU/Knöpfe der Jets, ck_ga.js KAP140/Funkgeräte, js/ck/<name>.js je Flugzeug (Schalter, Blicke, Kaltstart), js/ck/<name>fn.js erzeugt. Umwandlung: tools/cockpit/mk1.sh/mk2.sh <name> mit Optionen aus cks.json (zusatz = eigene Schalttafeln, flaechen = neue Bildschirme, p.src = ersetzte Texturen). Tests: tw/ckn.sh (Bilder), kalt.sh (Kaltstart über Checkliste), pann.sh (alle Pannen lösen). Fallen: Vorzeichen textranslate, Quantisierung verdeckt Ziffern (heben), Umgebungslicht-Punkte 45 % ins Dreieck, 28-V-Ausgänge nicht als Leuchtstärke verwenden, PRNG getprop('true')=1. Rega: F.rotZiel (IDLE 70 %, FLIGHT 100 %).

## Version 16.1 (24.12.2026) – Neue Grafik
16.1 (Punkt 58) – Neue Grafik. js/himmel3d.js: createHimmel() rechnet je Bild cM (Wolken, Strahlen durch 3D-Rauschen, kleine Auflösung X.skala, X.schritte) → tM (mit letztem Bild verrechnen) → dMesh (Fläche in der Szene, schreibt gl_FragDepth = mittlere Wolkentiefe, darum scharfe Kanten an Gelände und Flugzeug). X.takt=2: jedes zweite Bild nur umrechnen. Bergschatten bM (Höhe, ab der die Sonne sichtbar ist, einmal je Sonnenstand) und Wolkenschatten wM landen in tWelt (Karte um die Kamera, r/(1+r)-Abbildung). einbauen() setzt sonneFrei() in lights_fragment_begin ein und gibt über einen Setter auf Material.prototype.onBeforeCompile jedem Material die gemeinsamen Werte GU – muss vor dem ersten Material laufen (NEU_LICHT in main.js; auf Handys/Sparmodus nur mit Einstellung «Neu»). spiegelung() baut die Seespiegelung ins Wassermaterial (Strahl durch das Höhenraster tHoch). WKU: Wolkenbild für Lichtpunkte. Fallen: three liefert fogColor beim Zeichnen direkt auf den Schirm schon als sRGB (nicht in ein RenderTarget) – env.js rechnet zurück und nimmt die Tonwertkurve; Geländeshader hat genau 16 Texturen (Klassen- und Seekarte teilen sich dafür eine Feldtextur); in Schleifen nur textureLod (D3D). Test: tw/sz.sh '<Szenen>'.

## Version 16.2 (24.12.2026) – Zusammen fliegen
16.2 (Punkt 59) – Zusammen fliegen: js/mitfliegen.js. WebRTC, zwei Datenkanäle (r = zuverlässig, JSON; s = Positionen, 52 Byte, 15-mal je Sekunde), Stern über den Gastgeber (leitet weiter, setzt die Absender-Nummer selbst). packe()/oeffne(): SDP auf rund 110 Byte gekürzt (Fingerabdruck, ICE-Kennung, Adressen) und wieder aufgebaut. Der Gast stösst die Adressen des Gastgebers alle 4 s neu an, weil bis zum Einfügen der Antwort Minuten vergehen können. Antwort-Link (#ant=) wird per BroadcastChannel an den offenen Tab gegeben (Skript im Kopf von index.html), Einladung (#mit=) öffnet das Fenster sofort. Kein TURN-Server: hinter manchen Mobilnetzen und Firmennetzen kommt keine Verbindung zustande. Alles Eingehende wird geprüft (Namen, Lackierung, Flugzeug, Zahlen). Tests: tools/mp.mjs (drei Fenster ohne Spiel), tools/mpg.mjs (Spiel plus Bot).

## Version 16.21 (24.12.2026) – Neuer Desktop
16.21 (Punkte 60, 61, 62) – Desktop neu (js/desk.js, HTML in #desk, CSS-Block «Desktop (16.21)»): Hintergrundbilder aus bilder/*.jpg (offline als Textblöcke off-b-<name>, window.__OFF.bild), Widgets, Suche (PL/AP/TH in desk.js; neue Flugzeuge und Flugplätze dort nachtragen), Galerie, Fenster mit Reitern (.wtab data-w). Ziele im Spiel: window.__deskZiel('quick'|'tFree'|…|{plane,ap}), vor dem Laden window.__deskGo. version.py fügt die News weiterhin vor dem ersten «<h3>Neu in Version » ein. Werbebilder: tools/wb.mjs mit tools/werbung.json (Flugzeug an Koordinaten, Kamera im Flugzeugsystem; Ultra, 1920×1080, höchstens 7 Szenen je Lauf, sonst Speicher voll). Bloom: ungültige Bildpunkte (NaN) werden im Hochpass verworfen. Ohne WebGL 2 oder bei Ladefehlern steht der Grund neben dem Ladebalken. **Falle:** `<meta charset>` muss ganz oben im Kopf stehen (erste 1024 Bytes) und `</body>` darf in keinem Skript vorkommen – sonst sind in der Offline-Datei die Umlaute kaputt (war so in 16.2); offtest.py prüft beides.

## Version 16.22 (24.12.2026) – Flüssiger und alle Schalter geprüft
16.22 (Punkte 64, 65) – Messung auf Luis' Laptop (Intel Iris Xe, 1440×900 bei DPR 2, Akku): 48 ms je Bild schon bei 0,25 Mio Bildpunkten, halbe Auflösung brachte nichts – es bremsten Ecken (abgestellte Flugzeuge 1,2 Mio Dreiecke, Häuser 0,4 Mio) und der Prozessor (30–50 ms JS je Bild), nicht die Bildpunkte. Neu: js/parkiert.js (drei Feinheiten je Flugzeug, vorgerechnet in data/ck/lod.bin: nach jeder Änderung an einem Flugzeugmodell `node tools/mklod.mjs <repo>` aus tw/, dann mkdata; braucht npm meshoptimizer 1.x), js/tempo.js (Matrizen einmal je Bild, unsichtbare Äste und unveränderte Objekte übersprungen; Object3D.add setzt __mz), js/bild.js (Welt in eigene Fläche mit BILD.pr, dann geschärfte Ausgabe, Cockpit direkt auf den Bildschirm; statt OutputPass/ckPass), js/leistung.js (Median statt Mittel, Sprünge über mehrere Stufen, Prozessor-Stufen zuerst wenn er bremst, Stufe wird 14 Tage gemerkt: localStorage swissSky-stufe). FERN.k in device.js = Sichtweite der Kleinteile (Laptop-Grafik 0,75). Spiegelung auf eingebauter Grafik aus, sonst jedes zweite Bild ohne Instanzen. Verkehr: optimizeModel, ab 700 m Fernmodell, Teile nur nah bewegt. Sparmodus-Merker heisst jetzt swissSky-spar, Lebenszeichen swissSky-leben (Absturz am Computer erst nach zwei Malen). Menü/Pause gedrosselt (RUHIG). renderer.info zählt jetzt das ganze Bild (Schatten, Cockpit). Werkzeuge: tw/repl.mjs + re.sh (dauerhafte Testsitzung, Profil, Bilder), tw/zerl.js (Dreiecke und Aufrufe je Gruppe), tools/cockpit/hand.mjs (Maustest aller Cockpits), tools/cockpit/audit.js. Cockpits: Bedienlogik js/ck_basis.js (zh() Hebel), Bordcomputer js/ck_fms.js, deutsche Namen js/ck_namen.js.

## Version 16.23 (24.12.2026) – Grafik geht wieder hoch
16.23 (Punkt 65, Rückmeldung Luis «sieht schlecht aus», Bild mit Stufe 12 bei 13 ms Grafikkarte) – js/leistung.js neu: Stufen sind umkehrbar (an() liefert die Rücknahme), getrennt nach Grafikkarte/Prozessor, Nachladen (laedt) zählt nicht, Versuch nach oben mit Rücknahme und Sperre; Test: tw/leitest.mjs (Rechenmodell verschiedener Geräte). Muster im Winter kam aus seaH() in js/ortho.js (sin-Hash mit 5-m-Kästchen, auf Intel/D3D ungenau), jetzt weiches Rauschen mit Ausblenden nach fwidth. Ausgabe (js/bild.js): Catmull-Rom beim Hochrechnen, Schärfen nur noch 0,3 bei voller Auflösung. wald.js: Kronen im Worker (crownAt darf nur seine Parameter benutzen, wird als Text übergeben). Bilder im echten Browser von Luis: Werkzeug Claude_Browser (Bereich in der Claude-App), requestAnimationFrame ist dort bei verdecktem Bereich auf 1 Hz gedrosselt.

## Version 16.24 (24.12.2026) – Räder, Schatten, Ringe und Anzeigen
- js/anordnen.js: misst alle 0,25 s die sichtbaren Felder und rückt Checkliste, Funk, FPS-Zeile, Vorschlagsknopf, Warnungen und Zielmarken auseinander. #jobBtn liegt jetzt in #tr.
- Ringe: objMeshes – d.lengthSq()<1 traf gerundete Einheitsvektoren (0,9999), dann zeigte der Ring immer nach Norden. Schwelle 1e-4.
- Schatten: env.js hatte bias −0,0003 auf 4000 m Tiefe = 1,2 m Versatz und normalBias 0,4 m. Jetzt Tiefe 2000 m, bias −2e-5, normalBias 1,4 Bildpunkte. Kontaktschatten (gearfx.js) nur noch weiche Abdunklung, wenn die Sonne einen Schatten wirft. ShaderChunk.lights_fragment_maps weltweit entsättigt (0,55), Boden in der Umgebung heller.
- Fahrwerk: neue Eigenschaften in FGKL: toe (Klappe dreht vorne nach aussen), sl (Schwanenhals-Versatz), fold (Falttür, faltklappe()), ab (ab welcher Stellung das Bein sichtbar ist), hub (Bugrad eingefahren höher). Prüfung: tools/dev/klappen.js (Eindringtiefe Rad × Klappe in 50 Schritten).
- pc12Tip schneidet die Flügelspitze der Vorlage ab x 7,50 ab, fgSmall setzt wingletGeo an.
- PK.entwirren (parkiert.js) nach dem Nachladen: Grundrisse über world.grund(); realcity.js teilt verwinkelte Grossbauten für die Kollision in Felder.
- Test: tools/dev/ueberlappung.js (Fenster), tools/dev/parkiert.js (Flugzeuge in Gebäuden).

## Version 16.25 (24.12.2026) – Cockpitscheiben nach Foto, flüssiger, weniger Speicher
- tools/pipeline/neo_front.py: Cockpitscheiben, Maske, Rahmenlinien und Füllstück der Haut für a20n/a21n (js/a32nfg.js). Masse aus fünf Fotos gemeinsam ausgeglichen (Kameras und Punkte zusammen gerechnet, Rückprojektion der Maske aus drei Fotos stimmt auf 1–4 cm). FG-Scheiben waren zu hoch und unten 8 cm zu kurz, die Maske war eine konvexe Hülle (Balken). D.ck = Seitenriss, in dem die Haut im Shader ausgeschnitten wird (fgAusGLSL).
- js/kanzel.js: Innenraum hinter den Scheiben (ein Netz, Name fgInner: im Cockpit unsichtbar) und durchsichtiges Glas (CustomBlending ONE / ONE_MINUS_SRC_ALPHA: Spiegelung kommt dazu).
- js/flug.js + data/ck/flug.bin: 13 Flugzeugtypen gebacken (ein Netz und ein Bild je Typ, drei Stufen, Nachtfenster, weicher Bodenschatten). NACH JEDER ÄNDERUNG an Modell oder Standardlackierung: tools/mklod.mjs, tools/mkflug.mjs, tools/mkthumbs.mjs.
- Speicher: cockpit3d.js entsorgen(), realcity.js gibt Rohdaten frei, world3d.js kompakt() (Int16 statt Float32) und clsTex ohne Kopie im Hauptspeicher, Lackierungs-Speicher 8 statt 30.
- HUD: PFD höchstens 30 Hz und nur wenn sichtbar; Minikarte nicht im gleichen Bild; Autos weiter weg jedes vierte Bild.

## Version 16.26 (24.12.2026) – Cockpits wie echt, Starts wie echt
- Cockpits neu: tools/cockpit/{sr22,pc12,rj,pc6,cl415,f18}neu.py bauen das ganze Cockpit mit dem Baukasten (baukasten.py). {a33,b74,ec145,ju52}huelle.py behalten die Vorlage und ersetzen nur Fenster, Decke, Seiten und Sitze (cks.json: o.huelle). Farben der Vorlagen: farben.py. Bauen: bau.sh <key>, nur packen: packen.sh <key>, L-320: ckpack.py a320 mit a320pack.json.
- ckpack.py: verdeckt() – Ecken, die unter einem Knopf stecken, übernehmen das Licht der sichtbaren Nachbarn (sonst schwarze Schlieren); noocc = Leuchtschrift-Platten, die keinen Schatten werfen dürfen (MarkingLts, trans …).
- Start: flight.js STARTZEIT und startschub(); nach dem Abheben F.steigA/F.thT = Fluglage halten, bis Bahn und Tempo ruhig sind (Autopilot schaltet es ab). Messen: /tmp-Skript aus dem Protokoll, Kurven für Neigung, Drehrate, Höhe, g.
- camera.js G.cAir: Verfolgerkamera wechselt beim Abheben weich.
- js/biegung.js: Flügelbiegung im Eckpunkt-Shader; Positionslichter und Randwirbel gehen mit (parts.lights.pts werden verschoben).
- js/gischt.js: Teilchenwolke auf der Grafikkarte, Fahnen nach Weg statt nach Bildern (GI.zug).
- js/baeume.js: Kartenbäume bis Q.treeCards (260/200/120 m), Übergang zu den Netzen über uCn.
- bild.js: Glockenkurve des Leuchtens korrigiert (three.js schneidet sie bei einer Standardabweichung ab → eckiger Hof). env.js: kein Schattenwurf bei Regen, Schnee, Gewitter.
- osmhouses.js/realcity.js: Wandrichtung aus Haus- bzw. Blickkoordinaten statt Weltkoordinaten (Rundung bei 60 km → flimmernde Giebel).
- Kartendaten sind jetzt Binärdateien (data/terrain_fine.bin, houses.bin, buildings.bin, forest_fine.bin, lines.bin, Teile _2) statt Base64-Text: 22,6 MB weniger. Die Pipeline schreibt weiterhin .txt, umwandeln mit tools/txt2bin.py, danach mkdata.mjs. Grund: Das Artefakt darf höchstens 256 MiB gross sein (heute rund 255 MB von 268 MB). Alte Dateien im Browser-Zwischenspeicher räumt dataload.js putzen() weg.
- Kaltstart-Test: tw/kalt.js klickt jeden Punkt der Checkliste wirklich an (18 Flugzeuge, alle Triebwerke laufen).

## Version 16.27 (24.12.2026) – L-340 und L-330neo: Cockpit nochmals neu
- Luis 24.12.: «L340 cockpit ass». tools/cockpit/a33huelle.py überarbeitet (Pfosten schmal und weiter vom Kopf weg, Farben BLA/UNT/DEC neutral, Verkleidung unter der Fensterreihe, Lampe, Rollo, Schild, EFB). `P['uvfest']` in fg_cockpit.py: Bildschirme behalten ihre UV, Karte nicht mehr schief.
- Schwarze Tafeln neben dem Autopiloten: nicht Normalen oder Lichtkarte, sondern die Beschriftungsfolie (glare_labels.png, fast ganz durchsichtig) 1,7 mm vor der Tafel warf vollen Schatten. ckpack.py `deckt()`: Dreiecke, deren Textur zu mehr als 55 % durchsichtig ist, zählen nicht als Verdeckung. Dazu `treffer()`: einseitige Flächen, die ein Strahl von hinten trifft, zählen auch nicht; Normalen gegen den Umlaufsinn werden gedreht.
- packen.sh packt nach /tmp und kopiert nur, wenn das Packen geklappt hat (vorher kam bei einem Abbruch eine alte Datei ins Spiel). a320 ist nicht neu gepackt (mit den Lichtkarten dauert es über 10 Minuten, dort gab es keine schwarzen Tafeln).
- Kartendaten binär, siehe Eintrag zu 16.26: 23 MB weniger zu laden.
- Neu auf der Liste: 45 Triebwerke wie echt.

## Version 16.28 (25.12.2026) – Lebendige Flughäfen, echter Fels, Rega H145 neu
- Helikopter: js/rumpf.js (Rumpf aus Spanten: Oben-, Unten-, Breiten-, Exponentkurven; Maler malt Fenster, Fugen, Schrift in Metern auf die Abwicklung; Fenster = Löcher im Bild mit alphaTest, dahinter Glasnetz und dunkle Innenhaut) und js/helis.js (H145 aus ref/h145/1_seite.jpg, 131 px = 1 m). E-160 und M-24 (js/m24.js) liegen bei, sind aber noch nicht in PLANES.
- Fels: tools/fels.py rechnet ein kachelbares Relief (1024², 48 m); liegt als js/felsbild.js im rgb-Teil der Waldfenster-Textur foB (Geländeshader hat 16 Texturen, mehr geht nicht). Falle: `mix(vWP.z,vWP.x,wz)` als Rauschkoordinate gibt Pixelrauschen, weil sich wz über 40 km Unterschied mischt – immer erst rauschen, dann mischen.
- Geländeschürzen gehen in den Hang hinein.
- Leistung: GPU_DISJOINT-Abfrage entfernt (wartete jedes Mal auf die Grafikkarte), eigene Hüllen für instanzierte Netze (tempo.js huellen), Nachtfilter nur noch auf den Anzeigen. Bild auf Luis' Laptop: Prozessor 29 ms, Grafikkarte 23 ms (vorher).
- Blatt- und Grasbilder als DataTexture: putImageData verliert Farben unter durchsichtigen Punkten.
- leistung.js: Stufen mit `not` (sichtbar) erst unter 20 bzw. 13 Bildern/s, Schwelle 26 statt 31, settings.autog='aus' schaltet ab.

## Version 16.29 (25.12.2026) – Echter Klang, zwei neue Flugzeuge, F/L-18 und Helikopter neu zu fliegen
- Klang: data/ton.bin (tools/ton.py <ordner mit Repos>) + js/ton.js (tonwerk). Schichten AUS/INN/FEN mit Kurven über N1/N2 aus dem A320-Projekt; Pegel der Originalaufnahmen stehen im Kopf der Datei (PEG). Klang läuft nur, wenn man ihn hört (Quellen starten und enden selbst). Prüfen ohne Lautsprecher: tools/tontest.mjs rendert Szenen als WAV (OfflineAudioContext) und druckt die Pegel. Neue Aufnahme: in T eintragen, ton.py laufen lassen, `?v=` in audio.js ladeTon() hochzählen.
- Flugverhalten ohne Browser messen: tw/hf.mjs (Tastatur nachgebildet), apj.mjs (Autopilot-Quelltext aus main.js), abfang.mjs (Landungen), ht.mjs/h2.mjs (Helikopter). Im Spiel: aptest.sh, helitest.sh.
- F/L-18: F.nH = Lage halten nach dem Loslassen (Drehrate null, Bahn zieht nach). Autopilot: Zweig J in apStep.
- Klappen: P.asF verschiebt den Überziehwinkel mit den Klappen; so steht die Nase im Anflug hoch, ohne dass sich die Geschwindigkeiten ändern.
- Himmel: Wolkenpunkte ohne Entfernung (z.g < 0,0025) verwerfen – sonst lag der Wolkenrand vor dem Hang.

## Version 16.30 (25.12.2026) – Karriere mit Geschichte, lebendige Flughäfen und Flugshow
- Neue Module: geschichte.js (Kapitel KAP, Vorbereitung zählt aus dem Logbuch, Prüfung in finish()), passagiere.js, lagen.js (ART je Lage: wann/start/schritte/bruch), album.js (ORTE, Foto über SCHNAPP), show.js (Formation fliegt die Bahn mit Verzögerung nach, 9000 Rauchpunkte), film.js (MediaRecorder auf eigener 1280 × 720-Fläche, Musik aus Oszillatoren), abfertigung.js (startet mit dem Flug am Gate; Fahrzeuge erst, wenn VF.fertig; F.eis senkt den Abrisswinkel um bis zu 3,4°).
- bruecken.js: Fluggastbrücken; alle Kisten mit UV in Metern, werden von bakeStatic je Material zusammengefasst. airports.bruecken = Türpunkte (abfertigung lässt dort Treppe und Fussgänger weg).
- realcity.js: Flughafengebäude mit Innenraum hinter Glas (Strahl in eine 6 × 4,2 × 7 m Kiste), Glas ist metallisch, darum helle Grundfarbe; Art 4 = Kontrollturm (schlank, über 16 m), Kanzel je Platz auf dem höchsten: turmKanzeln().
- taxirender.js: Mittellinien auch über dem Luftbild, schwarzer Rand, Haltebalken, Standnummern (Atlas), Einrolllinien.
- Prüfen: /home/claude/tw/inhalt.sh, inhalt2.sh, show.sh, film.sh, gatem.sh, plaetze.sh (nicht im Repo) spielen alles im Browser durch.

## Version 16.31 (25.12.2026) – Neue Bilder mit echten Satellitenbildern, Flutlicht und Vorbeiflüge
- Satellitenbilder ohne Luis' Laptop: tools/sat/kacheln.py ist ein lokaler Kachelserver (Python 3.12 mit GDAL + Pillow), der die Web-Mercator-Kacheln aus den frei erhältlichen SWISSIMAGE-Dateien von data.geo.admin.ch rechnet (wmts.geo.admin.ch ist in der Umgebung gesperrt). /vor?lat=&lon=&r=33&fein=1 lädt ein Gebiet vor. Die Testsitzung leitet wmts-Anfragen dorthin um (KACH=1). tools/sat/sat.py fotografiert die Szenen (tools/werbung.json) in 1920 × 1080. Speicher: 8 GB reichen knapp, Zwischenspeicher im Server klein halten.
- flutlicht.js: Lichtkegel als Netz mit Mischung Ziel × (1 + Licht), kein Szenenlicht; env.vorfeld hebt das Umgebungslicht am Vorfeld.
- ton.js W.fremd(): zwei Plätze für fremde Flugzeuge; main.js fremdTon() rechnet Abstand, Radialtempo und Richtung.
- cockpit3d.js warm(): BILD.vor für cam2 und die Bildschirmfläche, Texturen einzeln alle 60 ms.
- ortho.js seasonPhoto(): über 1450–2050 m entscheidet orSl (Steilheit) über den Schnee, «geräumte Strassen» (grau) gibt es dort nicht mehr. Ufer: Bildpunkt sieht nach Wasser aus, Gelände liegt aber über dem Seespiegel (lk.r/g) → Uferböschung.
- tools/preload.mjs schreibt die Modulliste für modulepreload in index.html; bei jeder neuen Datei in js/ laufen lassen (nur auf github.io und localhost aktiv, Artifact und Offline-Datei sind gebündelt).
- Shader: Attribute, die je Haus konstant sind, als «flat varying» oder gerundet, sonst rauschen Zufallswerte je Bildpunkt.

## Version 16.32 (25.12.2026) – Flutlicht abgestimmt
- flutlicht.js: Kegel auch an abgestellten Verkehrsflugzeugen (mehr), Stärke 2,3; env.vorfeld 0,95. FLU.orte sperrt auch das Gras.

## Version 16.33 (25.12.2026) – Neue Cockpits M-24 und E-160, Grafik bleibt wie gewählt, Handy im Vollbild
- js/leistung.js: autog ab Werk 'aus' (settings.agv=2 stellt gespeicherte Einstellungen einmalig um). js/device.js: am Computer kein Sparmodus nach Absturz oder Grafikabbruch mehr (webglcontextlost setzte swissSky-spar dauerhaft – wahrscheinliche Ursache der «immer schlechten» Grafik auf Luis' Laptop). prFor: Intel-Grafik 1,25 (Hoch) und 1,5 (Ultra) statt 1 und 1,25.
- data/shore.bin (tools/pipeline/shore_fine.py aus swissALTIRegio): genaue Seemaske im 120-m-Raster und Feinhöhen am Ufer; worldgen.js loadShore/shoreBase/shoreFine. Nach jeder Änderung an data/: node tools/mkdata.mjs . und node tools/mkstart.mjs .
- js/einwinker.js, js/waechten.js, js/vollbild.js, js/ruckler.js neu. js/bruecken.js: bewegliche Fluggastbrücke (abfertigung.js brueckeWeg).
- Cockpits: tools/cockpit/m24neu.py, e160neu.py → data/ck/m24.bin, e160.bin; js/ck/m24*.js, e160*.js.
- Autopilot: gierAus (Seitenruder bei Triebwerksausfall), Klappenschwellen für Propellerflugzeuge, Flug direkt zu Missionszielen; heliap.js schaut die ganze Strecke voraus; approach.js zählt die Höhe bei der Suche nach dem nächsten Wegpunkt mit.
- himmel3d.js: Entfernung der Wolken auf 60 000 m begrenzt (halbe Genauigkeit lief über). Achtung bei Testbildern mit __dbgCam: der Himmel steht beim Flugzeug (Radius 140 km), weiter weg wird er schwarz.
- css/style.css: Anordnung für Handys quer (max-height 500 px).

## Version 16.34 (25.12.2026) – Getönte Fenster, Reifenspuren, flüssiger auf Laptops, neu gebaut fürs Handy
- js/ao.js: Umgebungsschatten aus der Tiefentextur in halber Auflösung (12 Proben, zwei Glättungen); Hochrechnen, Leuchten und Schatten verrechnet erst die Ausgabe in js/bild.js. GTAOPass entfällt. Das Ziel braucht dafür depthTexture (UnsignedInt). Zum Prüfen: __af.BILD.ao.staerke=2.5 zeigt ihn übertrieben, 0 schaltet ihn aus.
- js/leistung.js: autog 'fein' (Vorgabe am Computer, settings.agv=3), 'an' (Vorgabe am Handy), 'aus'. «Fein» ändert nur BILD.pr zwischen 72 und 100 Prozent, nie unter 1,0.
- Glas: js/glas.js glas(op,ref,farbe) ist Rauchglas über einem Innenraum, glasZu() dunkel und geschlossen. Spiegelung absichtlich schwach und warm getönt, sonst wird sie blau. Flugzeuge mit {ai:true} bekommen geschlossenes Glas ohne Innenraum.
- js/haut.js/hautdat.js (tools/pipeline/haut.py): weiche Aussenhaut; beim L-747 nur die ersten 15,5 m, dahinter war die Fläche wellig und verschluckte Fenster.
- env.umgebung(): Spiegelbild des Himmels wird entsättigt (uGrau), am Abend stärker.
- Handy: --vh (sichtbare Höhe) statt vh in css/style.css; Regeln für hochkant und für Höhen unter 360 px am Ende der Datei; hochkant() in main.js verschiebt das Bild nach oben.
- WebKit-Prüfung in der Arbeitsumgebung: apt install webkit2gtk-driver xvfb, dann WebKitWebDriver mit MiniBrowser (tw/wk.py). Gleiche Technik wie Safari und Ecosia auf dem iPhone.
- js/spuren.js: eigene Reifenspuren (72 Stück, ein Zeichenaufruf).
- Speicher am Handy (LOWMEM, Punkt 66): keine genauen Stadtgebäude (inReal=false, buildings.bin wird nicht geladen), SL/FO/TW/VA von Anfang an Int16 mit Umrechnung qS/qF/qT/qV, cls/lk-Karten in halber Auflösung (QK), keine Strassenstriche in die Bodentextur, ortho.js lädt nur Gebiete in der Nähe mit 256 Punkten je km, tileBig(...,frei) gibt grosse Netze nach dem Hochladen frei (attribute.array ist dann null!), Verkehr wärmt nur zwei Modelle vor, houses.bin wird fliessend entpackt (dataload.strom).
- Gemessen (Chrome-Heap mit aufgeräumtem Speicher, Handy-Modus): Menü 750 → 423 MB, Flug 770 → 398 MB; WebKit nach Vollaufräumen im Flug 1200 → 640 MB. JSC_logGC=1 zeigt es in WebKit.
- #dreh/drehTick() in main.js: Hochformat hält den Flug mit state='pause' an; DREH.ok = trotzdem hochkant. #touch und #hud halten die Ränder (safe-area) selbst ein, Kinder nicht nochmals einrücken.

## Version 16.35 (25.12.2026) – Handy: Absturz behoben
- Absturz auf Luis' iPhone (kam bis ins Menü): cockpit3d.js lud das 3D-Cockpit 2,5 s nach dem Start auch in der Aussensicht (c172.bin: 41 Texturen, 133 MB ausgepackt, alle gleichzeitig), flug.js holte im Menü und im Flug für jeden Flugzeugtyp im Umkreis von 1,1 km ein Bild mit 2048 × 2500 Punkten (Bitmap 20 MB + Grafikkarte 27 MB je Typ). Am Handy jetzt: Cockpit nur bei Kamera 1, eine Textur nach der anderen, 512 Punkte, nach 20 s Aussensicht wieder weg; Flugzeugbilder 768 Punkte erst ab 420 m; ImageBitmaps werden nach dem Hochladen geschlossen.
- Hilfsgitter SL/FO/TW/VA am Handy nur jeder zweite Punkt (QG, NG, CQ in world3d.js; q = Index im Hilfsgitter, k = Index im Höhengitter). schlank() in gfx.js: Normalen als Int8. Scharfe Luftbildkacheln am Handy 1024 statt 2048.
- HANDY && state==='menu': loop() zeichnet nichts, #menu hat ein Bild (--hbild).
- device.js: stelle(text) merkt die Stelle in swissSky-leben, LETZT = Stelle des letzten Abbruchs, STUFE 0–3 (?stufe=2 zum Testen), gilt je Version. In den Hintergrund gelegt zählt nicht als Absturz.
- Gemessen (Chrome, Handy-Modus, aufgeräumter Speicher): Flug mit allem geladen 415 → 341 MB Heap, Grafikkarte 270 → 186 MB, dazu kommen die geschlossenen Bitmaps (Alpina-Cockpit rund 70 MB, je Flugzeugtyp 20 MB).

## Version 16.36 (25.12.2026) – Neue Oberfläche fürs Handy
- js/handy.js (nur mit html.handy = Touch und kürzere Seite unter 500 Punkten): Leiste aus den bestehenden .tabs, #hf (Freier Flug) mit Bild aus bilder/ oder Vorschaubild, Blatt #hbl, in das die Auswahlfelder von renderFree() gehängt werden (IDs bleiben), Hilfe #hhi, Knöpfe im Flug mit Symbolen (flug() nach dem Binden der Ereignisse, tick() setzt Zustände). Ein MutationObserver auf #fWind merkt jedes renderFree().
- CSS dazu am Ende von css/style.css; --l/--r/--o/--u = Ränder (Notch, Home-Strich). #touch und #hud sind bereits eingerückt, dort die Ränder nicht nochmals rechnen.
- Cockpit am Handy: KeyC setzt G.ckWart, cockpit3d.js schaltet auf Kamera 1, sobald es geladen ist.
- Bilder prüfen: tw/hs2.sh quer|hoch '<Tippziele>' <Bildnamen> (HH=300 für Ecosia mit Leisten).

## Version 16.37 (25.12.2026) – Sanfter Start am Handy, Tante Ju überarbeitet
- js/anlauf.js (nur HANDY): startFlight() setzt state='pause' und ANL.start(); loop() ruft statt BILD.zeichne ANL.bild(), das je Bild einen Schritt macht: Programme je Szenenteil (BILD.vor + BILD.bereit), Texturen mit renderer.initTexture, dann die Szenenteile nach und nach sichtbar. Jeder Schritt geht an stelle() → Startbildschirm nach einem Abbruch. boot() übersetzt am Handy keine Programme mehr im Voraus.
- Speicher beim Losfliegen (Chrome, Seite + Grafikprozess): Spitze 1600 → 1280 MB (Softwaregrafik, die Programme selbst brauchen dort rund 380 MB).
- Grenze auf dem iPhone: je nach iOS-Version rund 1 bis 1,5 GB, neuere 2048 MB für die Seite samt Grafikspeicher (Apple-Forum, «ActiveHard 2048 MB»).
- Tante Ju: JU52FG.tex ist jetzt 2048 Punkte ohne aufgemalte Streifen, JU52FG.bump das Relief (bumpScale 5, nicht im Sparmodus). kabine.js: Leute mit art 'gast' ohne Kopfhörer, Farben nach Platz.

## Version 16.38 (25.12.2026) – Kamerawechsel am Handy, Anzeige zum Abheben
- Handy: noCk3 ist bei ck3='auto' jetzt auch für HANDY wahr. ckSync() blendet dort in der Kamera 1 das ganze eigene Flugzeug samt altem Cockpit aus (layers.mask 0) – freie Sicht. Gemessen (Chrome, 844 × 390): Speicher über alle sechs Kameras gleich (338–344 MB, 129 Texturen), vorher mit 3D-Cockpit deutlich mehr.
- js/startlauf.js: #lauf statt #objbox, solange F.thr > 0,55 am Boden; Schwelle P.Vr (m/s). Nicht bei Helikopter, Segler, Pushback und in den Flugstunden.
- Prüfen: tw/ck3.mjs (alle Kameras je Flugzeug), tw/lauf.mjs (Startlauf).

## Version 16.39 (25.12.2026) – Einsteigen durch die richtige Türe
- Ursache der falschen Türe: body.position.z = C.cg – der Bezugspunkt von Modell und F.pos ist der Schwerpunkt, die Rumpfmitte liegt cg Meter dahinter. abfertigung.js, vorfeld.js mannschaft() und jetBridges() rechneten ab dem Bezugspunkt.
- AIRLINER[id].tuerY = Unterkante der vorderen Türe über der Rumpfmitte (aus lay.doors und dem Winkel der Bemalung).
- js/fussweg.js: kürzester Weg auf einem 0,5-m-Raster um Rechtecke herum, danach Ecken abkürzen. abfertigung.js wege() baut ihn, sobald die Mannschaft steht (B.crew), je Bustür einen.
- Prüfen: tw/abfpr.py <flugzeuge> <platz> (Leute gegen Fahrzeuge, Fahrzeuge gegeneinander), tw/abfb.sh (Bild).

## Version 16.40 (25.12.2026) – Echte Cockpits auf dem Handy
- Rundbild (Punkt 76): tools/rundbild/backen.py lässt das volle 3D-Cockpit in der Prüfumgebung (tw/repl.mjs, Ordner mit fertigem Stand) in sechs Würfelseiten zeichnen und setzt sie zu einer Zylinderkarte zusammen (300° × 125°, linear/S als sRGB). PFD und ND sind Löcher, ihre Ecken stehen in js/rb_daten.js. fertig.py verkleinert auf 2560 × 1067, zieht die Farbe an den Scheibenrändern hinaus und schreibt data/ck/rb_<id>.bin (WebP). Danach node tools/mkdata.mjs .
- 16.40b: die 18 Bilder liegen gebündelt in data/ck/rb_1–4.bin (Artifact: höchstens 512 Dateien), Lage in js/rb_daten.js (d).
- js/rundbild.js: hängt an G.cockpit (Ebene 1), Flächen für die Bildschirme zuerst (renderOrder 900), dann die Kugel darüber. Zeichnet mit hud.pfdCanvas und #mini. Gilt überall, wo ck3Aus() wahr ist.
- Neues Cockpit gebaut oder geändert: Rundbild neu backen.
- Alpina: tools/cockpit/c172fenster.py entartet die Dreiecke, die cksimp.mjs über die Seitenfenster gespannt hatte (data/ck/c172.bin).

## Version 16.41 (25.12.2026) – Echte Türen, fahrende Treppen, gehende Leute
- js/tuer.js createTuer(model, {zM,y0,y1,b,art,…}): schneidet alle Netze, die im Türbereich links liegen, entlang eines Umrisses mit runden Ecken (teilen(): Dreiecke an 20 Ebenen, Eckwerte baryzentrisch gemischt). Aussen bleibt als neues Netz, innen wird der Türflügel mit demselben Material; Teile mehr als 6 cm hinter der Haut (Innenschale) fallen weg. stell(0) setzt die Originalnetze zurück, im Flug kostet es nichts. Vorraum = ein Netz mit MeshBasicMaterial, Breite aus Strahlen auf den Rumpf.
- js/leute.js: InstancedMesh, aT = Farbart und Glied je Ecke, aG = Schrittphase, Ausschlag, Zufall, Gepäck (0 Rucksack, 1 Rollkoffer, 2 nichts) je Person. Beine und Arme dreht der Eckpunkt-Shader.
- js/fahrten.js: eigene Netze aus fahrzeug(); bahn() rundet die Ecken, Richtung aus Vorder- und Hinterachse, Anhänger über Abstand auf derselben Bahn. Freier Platz über B.frei() (Gebäude VF.gebaeude, abgestellte Flugzeuge, fremde Fahrzeuge, belegte Abstellplätze B.parkt).
- Prüfen: tw/abflauf.py <flugzeuge> <plätze> (Zeiten, Kreuzungen, eiliger Pushback), tw/abft.sh (Bilder zu Zeiten), tw/abfh.mjs (Handy).
- Achtung Artifact: höchstens 512 Dateien, .bin darf nicht mit einer Bildkennung beginnen (rb_*.bin haben darum «SSRB» davor).
- tools/mkstart.mjs: START hängt nicht mehr an data/ck/ – sonst fielen die Startdaten bei jeder Cockpit-Änderung weg (144 MB mehr am Handy).

## Version 16.42 (25.12.2026) – Türen auf den Linien, glatte Seeufer, besser am Handy
- js/tuer.js FUGE: je Flugzeug [z vorn, z hinten, y oben vorn/hinten, y unten vorn/hinten, Eckradius], gemessen mit tw/tuerlinie.py (Seitenansicht aus 400 m, ohne Licht). umriss() nimmt vier Ecken. AIRLINER.tuerY kommt jetzt daraus. Der Türflügel behält die Punkte im Rumpfrahmen und wird über die Matrix verschoben – die Hautshader (vFgP) malen Fuge, Fenster und Griff nach der Lage des Punkts.
- Seeufer: W.seeNetz(zellen) baut das Wasser neu. Ursache der Zacken: aD (Tiefe) nur alle 120 m, dazwischen wurde die Fläche durchsichtig. Uferzellen jetzt 30 m mit derselben Diagonale wie das Gelände, tiefe Blöcke 480 m. worldgen.js uferGlatt(): Knoten am Ufer bekommen Höhen nach dem Anteil Land im Umkreis (±7 m), darum läuft die Schnittlinie glatt; ohne Feindaten uferGrob() im 120-m-Raster.
- Föhn: kit-Zeilen haben neu Feld 7 = sxC (Breite über der Mitte). Bug bei den Scheiben auf 71–80 % verengt, Fenster 29 je Seite, Türen bei 18,3 % und 80 % der Rumpflänge.
- Handy: touchSteuer() (main.js) – Querlage nach Knüppelstellung (38/42/50°), Bahn halten, Bugrad mit dem Knüppel, Mittellinie auf der Piste. #tZone = Fläche für den schwimmenden Knüppel. leistung.js handy(): Bildschärfe 1,3 → 1,7 oder zurück auf 1,0 nach Bildrate.
- Bilder: tools/bilder_packen.py bündelt bilder/mehr/*.jpg zu bilder/mehr.bin und schreibt Lage und Dateiliste in js/bilder.js. bilder/mehr/ gehört ins Repo, nicht ins Artifact.
- Prüfen am Handy: tw/hand.mjs (Steuerung mit Zahlen), tw/hand2.mjs (Räder und Boden), tw/hand3.mjs (Anflug, Cockpit, Heli, Standplatz).

## Version 17.0 (25.12.2026) – Flüssiger, und der Autopilot fliegt auch am Handy
- js/zeit.js (Zeitbild): zeitliches Hochrechnen. Kamera wird je Bild um Bruchteile verschoben (Halton), das alte Bild mit den Bewegungen von Welt und eigenem Flugzeug (Kasten, B.eigen) zurückgerechnet, mit Farbstreuung begrenzt und mit Lanczos-2 zusammengesetzt. zeitAn()/ZANT in js/main.js: Anteil der Bildpunkte je Qualität (ultra .87 … low .62). Option «Kantenglättung» = settings.kante auto|zeit|msaa. Für Bilder (Werbung) kante='msaa' oder mindestens 12 Bilder warten.
- js/warte.js (Warteschlange): umhüllt renderer.renderBufferDirect. Stoffe ohne currentProgram werden nicht gezeichnet, sondern nach dem Bild übersetzt (KHR_parallel_shader_compile); eigenes Flugzeug und Tiefenstoffe laufen sofort. warteTick() in js/main.js bereitet 45 Bilder nach dem Start alles Unsichtbare vor.
- env.js: sun.castShadow bleibt immer an; bei Regen, Schnee und Nacht wird die Schattenkarte einmal weiss geleert (schattenLeer), E.scharf sagt, ob es scharfe Schatten gibt.
- js/sicht.js: Horizont in 192 Richtungen × 46 Abständen aus dem 120-m-Raster, Netze darunter bekommen layers.mask = 0. Bei neuen Netz-Vorräten layers.mask wieder auf 1 setzen (getMesh in world3d.js).
- Autopilot am Handy: HAP (main.js) + apBau/apTick (handy.js). AUTOLAND gilt am Handy auch für Kleinflugzeuge (Test am Computer: window.__apAlle=1). ECHTL = echte Pistenlängen für den Vorschlag. Wer im Feld einen Knopf baut: innerHTML wird bei jeder Änderung neu gesetzt, darum pointerdown/pointerup am Rahmen statt click am Knopf.
- Prüfen: tw/hand5.mjs (Autopilot am Handy), tw/aplan.sh (Autoland mit Zahlen), tw/sicht3.sh (Bildvergleich mit/ohne Verdecktes), tw/upl2.sh (Rechenteile im Tiefflug).

## Version 17.1 (25.12.2026) – Flugzeuge bis ins Detail, 228 neue Seen, Wetter zum Zuschauen
- Seen (tools/pipeline/seen.py): swissTLMRegio (Umriss, Name, Pegel) + swissALTIRegio (Höhe) → LAKES 28–255 mit k:1, data/shore.bin erweitert. V = 255 in shore.bin = «trocken»: Land hinter Mauern unter dem Pegel, Höhe steht im Anhang (TROCKEN in worldgen.js); dort zeichnet seeNetz kein Wasser und waterLevel gibt keinen Pegel. Nach Änderungen: node tools/mkdata.mjs . und node tools/mkstart.mjs .
- Kleine Seen werden gebietsweise zusammen gezeichnet (gfx.js geb), ihre Spiegelfläche entsteht erst, wenn sie der nächste See sind (geoVon).
- js/damm.js + js/dammdaten.js: Mauern. Das Höhenmodell enthält viele Mauern schon als Geländeform, darum wird das Profil talwärts abgetastet (PR) und die Betonfläche 4 m davor gelegt. A.daemme.hit = Zusammenstoss.
- Datum: ORU.orMo = (Schneegrenze m, Winterruhe, Blumen, Stoppeln), W.setSeason(s,tag), W.eis (Seen über 1450 m zugefroren), laerchen(); cfg.monat 'heute'|1–12.
- GLSL: orSea/orMo immer über ORSEA (ortho.js) einbinden, nie von Hand deklarieren (sonst doppelt oder zu spät).
- Wolken: Untergrenze hat jetzt höchstens 240 m Übergang, unabhängig von der Dicke der Schicht. uAm Amboss, uRe Regenvorhang, uFlP Blitzort.
- Lichtstrahlen und Regenbogen: BILD.himmelslicht(Sonnenrichtung, Strahlen, Bogen) in js/bild.js (Ausgabe).
- js/front.js: PHASEN = Drehbuch der Kaltfront, Wetter «front».
- Flugzeuge: js/kabfenster.js (Fenster mit Innenraum, an die Haut angepasst), js/nahhaut.js (Blechstösse, Nieten), js/fwdetail.js (Leitungen), js/rund.js.
- Bäume: bLaub im Baum-Shader (world3d.js), runde Normalen; W.treeLod nimmt den Abstand zum nächsten Hang statt der Höhe über dem Talboden.
- Prüfen: tw/jahr.sh (Monat), tw/wj.sh (Wetter), tw/progs.sh (Shaderfehler).

## Version 17.2 (25.12.2026) – Von dunkel bis dunkel, Licht wie im Foto, Städte bei Nacht
- data/land.bin (tools/pipeline/land.py, swissTLMRegio 2022): Fels, Geröll, Gletscher mit Randabstand, Reben, Obst, Sumpf. Wird in den gemalten Boden geschrieben, die Klasse steht im Alphakanal (255 nichts, 213 Fels, 170 Geröll, ≤128 Gletscher), weil der Geländeshader an der Grenze von 16 Texturen ist. W.gletscher(x,z): keine Bäume. Nach Änderungen: node tools/mkdata.mjs . und node tools/mkstart.mjs .
- js/auge.js = Belichtung (BILD.auge), js/bodenlicht.js = Bodenfarbe für das Umgebungslicht (E.boden, E.umgebung), js/umspiegel.js = Würfelbild der Umgebung nur auf dem eigenen Flugzeug (nicht am Handy; ohne eigene Grafikkarte jedes 7. Bild und mit Pause).
- js/copilot.js: Feld #cop, WOZU = Erklärungen (Prüfung: jeder Schritt der Checklisten muss einen Treffer haben). Am Ziel: G.parked → abstellen → A.ankunft (Aussteigen) → dunkel → Flug beendet. Am Handy quer flache Leiste; Klasse steht am #hud blendet die Tempo-Leiste im Stand aus.
- js/erwachen.js: Selbsttest der Bildschirme, Relais, Lüfter; ck_basis.js X.abstellen und X.dunkel.
- Lampen (osmlines.js lampe()): Punkte in Metern gerechnet (Kopf 0,22 m, Hof 5,5 m), fern mindestens 3 px, wärmer und schwächer. Lichterfeld der Städte (env.js uCity) tritt unter 1400 m zurück. realcity.js farLit erst ab 0,6 m je Bildpunkt, sonst leuchten ganze Wandfelder.
- Kamera: kopf() in gearfx.js federt den Kopf mit 2,2 Hz aus der Beschleunigung (höchstens 7 cm); G.zaun = Vorbeiflug vom Zaun unter 260 m über Grund; G.cRo = Querlage der Aussenkamera.
- Bergecho: main.js tastet alle 0,6 s 16 Richtungen bis 1,9 km ab, W.tal(Seite, Entfernung, Stärke) in ton.js.

## Version 17.3 (25.12.2026) – Seeufer wie auf der Karte, goldene Lärchen, neue Bilder
- Ufer: shoreNodes (worldgen.js) hob früher rund um jedes Gebäude im Wasser die Feinknoten an und erzeugte bis 180 m lange Landzungen. Seit shore.bin genau ist, nur noch bei grossen Gebäuden und nur unter dem Gebäude (392 statt vieler tausend Knoten). Prüfung: tools-Skript seecheck (Knoten gegen swissTLMRegio): Land im See < 1 %.
- W.LAKEZ zieht die Wasserfläche ab 1,3 km um 1 % nach vorne: das grobe ferne Gelände ragt nicht mehr durch. seeNetz tief(): Tiefe höchstens 1,2 m + 6,6 % des Abstands zum nächsten Landknoten.
- Lärchen im Luftbild: seasonPhoto (ortho.js), orSea.w = Lärchenphase (1 golden, 2 kahl), orLa = drei Gebiete (Engadin, Wallis, Tessin).
- Nacht: NASS.uLg/uLgM/uLgB (nahhaut.js) = Logolicht, nur eigenes Linienflugzeug; Leitwerk bekommt dafür nahhaut-Art «fin». env.stadt (bodenlicht.js stadtRings) färbt das Licht von unten.
- auge.js: Belichtung höchstens 10 % dunkler (vorher 20 %), Ziel −1,4.
- ?voll=1 schaltet auch ohne eigene Grafikkarte Spiegelungen und volle Bäume ein (für Werbebilder).
- Baumgrenze: baumGrenze(x,z) in world3d.js (1840 m Voralpen, bis 2270 m Wallis/Tessin/Engadin, dazu bis 110 m Zufall). Gletscherspalten (fSp) nur in der Klasse Gletscher aus land.bin. Felsbild fK nicht über Wald im Luftbild.
- Eigene Flugzeughaut: Schatten wird bei streifendem Licht ausgeblendet (nahhaut.js nhS), sonst Schattenstreifen je Facette.
- Spiegelfläche der Seen passt ihre Auflösung der Fenstergrösse an (gfx.js mass); Sterne spiegeln sich nicht.

## Version 17.4 (25.12.2026) – Räder auf der Piste, gerade Häuser, echte Blitze
- Farbiger Abglanz (Punkt 91): ao.js rechnet im gleichen halben Bild wie der Umgebungsschatten 8 Proben im Umkreis bis 20 m; Massstab ist BILD.licht (weisse Fläche in Sonne und Schatten, main.js). ao.licht = null schaltet ihn ab. Ausgabe in bild.js: schatt() liefert jetzt eine Farbe.
- lotrecht.js: vereinfachte swissBUILDINGS3D-Netze hatten verzogene Wände. Dachfläche bleibt, jede Aussenkante fällt senkrecht zum Boden. Nur Häuser mit schiefen Wänden (rund 70 %), Flughäfen und Wahrzeichen bleiben. realcity.js behält danach nur gebrauchte Punkte: rund 2 % weniger Dreiecke als vorher.
- blitz.js: Kanal aus Mittelpunkt-Verschiebung, Bänder statt Schläuche, Schein als eigenes Bild. Vorbild für Testbilder: tw/blitz.sh.
- Fenster nachts: Belegung oc je Haus aus litU (Uhrzeit), je Zimmer Helligkeit, Rollläden nur nah (realcity.js, osmhouses.js, gfx.js).
- Bäume in der Ferne: m4.elements[11] und [15] tragen, wie viel tiefer das gröbere Gelände (Schritt 2 und 4) liegt; loadIM im Shader senkt den Baum ab 960 m bzw. 1900 m.
- Klang messen: tw/klang2.sh nimmt je Flugzeug Cockpit, draussen und Kabine auf und rechnet LUFS; Pegel PGL in ton.js. Echo: tw/echo.py (Autokorrelation).
- Aufsetzen: die Physik setzt vel.y in einem Bild auf 0, kopf() macht daraus einen Stoss (0,30 × Sinken). Messen mit tw/td.sh <typ> <sinken>.
- Räder in der Piste (Punkt 106): eigenes Flugzeug wird seit 17.0 zuerst gezeichnet (renderOrder −30). Alles, was flach auf dem Boden liegt und danach kommt, darf keinen polygonOffsetFactor haben (wächst mit grober Auflösung: Factor × 2·tan(fov/2)/Bildhöhe × Abstand), nur Units. Prüfen mit tw/rad.sh <typ> (iPhone nachgestellt, 22 m Abstand).
- Handy-Grafik (Punkt 71): settings.hq = low/medium/high (device.js HQW gewünscht, HQ gilt), LOWMEM bleibt am Handy immer an. Leiter nach Abbrüchen: zuerst HQ hinunter, dann STUFE 1–3; swissSky-leiter = {v,w,s,f} (vorher swissSky-stufe: leistung.js löschte diesen Namen bei jedem Start, die Sparstufen griffen darum seit 16.35 nie); gutLauf() hebt nach vier Flugminuten für den nächsten Start um eine Stufe, ausser dort ist es schon zweimal abgebrochen; verloren() zählt eine verlorene Grafik als Abbruch. leistung.js handy(): k30 erkennt die 30-Bilder-Grenze des iOS-Stromsparmodus.

## Version 17.5 (26.12.2026) – Neuer Luxushelikopter und eine Karte, die am Handy nicht mehr abbricht
- E-160 (Punkt 109): eigene Datei js/e160.js, Hilfen kommen aus helis.js. Deck, Mastverkleidung und Einlaufwülste sind eine Haut: Aufbau extends Rumpf, sp(z) sucht den Rand der weichen Summe mehrerer Superellipsen (Teile je Station [cx, cy, halbe Breite, Höhe oben, Höhe unten, Form, Gewicht]; das Gewicht blendet Anfang und Ende aus). Kleinteile sammelt die Klasse Teile und macht je Material ein Netz (155 statt 289 Netze). Fugen auf dunklem Lack brauchen eine helle Kante (naht()). Bilder von allen Seiten: tw/ek.sh.
- Leute (Punkt 115): js/insassen.js. Jeder Stoff für Leute geht durch leut(); zeigLeute(an) schaltet material.visible, in den Kabinenfenstern der Linienflugzeuge die Uniform kfLeute. kabine.js und kanzel.js bauen Raum und Leute als zwei Netze. nachtAll (Lackierung Nachtschwarz) lässt Leute aus.
- Karte (Punkt 71, Luis 26.12.: Abbruch beim Öffnen am iPhone, Grafik Hoch): gemessen mit tw/karte.sh (iPhone nachgestellt). Vorher 107'000 bis 136'000 Linienpunkte und 360 bis 650 Striche je Bild, dazu elfmal je Sekunde 48'000 Punkte für die Minikarte. Jetzt liegt der feste Teil in einem Zwischenbild (hud.js grund/vorne, merken = kleinster Abstand in ms), die Minikarte ebenso (H._mini, neu nach 0,42 × Reichweite). V.grob = Linien mit Punkten im Abstand von 160 m für weite Ausschnitte. Am Handy wird die 3D-Welt bei offener Karte nicht gezeichnet. Ob der Abbruch am echten iPhone weg ist, muss Luis bestätigen.
- Karte am Handy ist nicht mehr quadratisch: mapXf braucht die Höhe, mapGross() setzt die Auflösung.
- Flugzeugauswahl (Punkt 116): node tools/mkflugbilder.mjs <repo> <ordner>, dann python3 tools/flugbilder_packen.py <ordner>. alpha_quality unter 75 gibt Ringe im Schatten. Nach Änderungen an Modell oder Standard-Lackierung neu machen.
- Am Handy lief thumbTick im Menü nie: Bilder eigener Lackierungen blieben beim Ladekreis. Jetzt läuft es auch dort (640 statt 320 breit).

## Version 17.6 (26.12.2026) – Wolken fehlen nicht mehr
- Wolken fehlten (Punkt 118, seit 17.0): Die Fläche für die Durchgänge in himmel3d.js wechselt mehrmals je Bild den Stoff. warte.js merkte sich zwar den richtigen Stoff, übersetzte aber den, der gerade auf der Fläche lag – der Wolken-Shader kam so nie an die Reihe, wenn er erst im Flug zum ersten Mal gebraucht wurde. Jetzt wird der gewünschte Stoff zum Übersetzen eingesetzt. Prüfen: Deckkraft im Wolkenbild auslesen (tw: /tmp/wt.js, Anteil > 0).
- Screenshots neu: tw/alle75.sh und alle76.sh mit neu75s.json (sat2.py).
- Anzeige im Flug (Luis 26.12.: auf dem Laptop nur die kompakte Leiste): chudApply() läuft jetzt auch bei jedem Abflug.

## Version 17.7 (30.12.2026) – Helikopter neu gesteuert, Schlieren weg
- Helikopter (140): js/heli.js. Luis flog mit «MANUELL»: dort regelte der Hebel die Drehrate, losgelassen blieb die Schräglage (bis 68°) stehen. Jetzt regelt er in beiden Betriebsarten die Lage; losgelassen = waagrecht. Mit Flughilfe schaukelte ein Integralanteil und die Ortshaltung zog an den alten Ort zurück: Wind wird jetzt direkt ausgeglichen (wq), der Halteort erst beim Stillstand gesetzt. Im Vorwärtsflug drückt der Rumpf gegen das Schieben. Ohne Flughilfe ist Hebelmitte = Schweben auf jeder Höhe. Prüfen: tools/helisim.mjs (rechnet ohne Browser), tw/helitest.sh (Autopilot, Landung; die Notlage «Triebwerke aus» kann dazwischenkommen).
- Übung (141): Lektion «lh» (tools/lektion.sh fliegt sie ganz durch), heliHilfe im Freiflug (settings.heliOk), Tastenzeile TASTEN_HELI.
- Schlieren (132): js/zeit.js. Boden, der eben noch vom eigenen Flugzeug verdeckt war, übernahm dessen dunklen Verlauf. Der Alphakanal merkt sich jetzt mit +32, dass dort das Flugzeug war; solche Bildpunkte fangen neu an. In Bewegung engere Farbgrenze und höchstens rund 4 statt 6,5 Bilder. Nachstellen: tools/schl.sh (T-12 in Bern, 25 Bilder/s).
- Leuchtpunkte (133, 172): makeGlow zieht den Schein nach vorne (uNah), Lampen aus der Nähe kleiner; lichtPos() für alle Flugzeuglichter. Propellerscheibe nachts dunkel (120).
- Flügel (149, 185): halber Weg, Last über 1 g nur 45 %, Dämpfung 0,55, Luftkraft träge. L-350 in Kurven und beim Ziehen 0,2–0,8 m (vorher bis 4,9 m möglich).
- Leute (128): Aufnahme «kabine» weg; Ansagen über settings.kabArt (aus/hd/ch).

## Version 17.8 (30.12.2026) – Luzern neu
- Luzern (184): js/luzern_geo.js enthält Ufer und Lage der Bauwerke, abgelesen aus dem swisstopo-Luftbild (WMS ch.swisstopo.swissimage im Cloud-Browser, 0,7 m je Bildpunkt; Umrechnung tools/luz_geo.py). reussFein setzt die Feinknoten (30 m) rund um die Reuss auf Seespiegel + 0,2 × Abstand zum Ufer: Die Wasserlinie ist dadurch auf wenige Meter genau, obwohl das Raster grob ist. Wird zweimal gerufen: nach shoreFine und nach shoreFrom (world3d.js), weil die Ufernachbesserung unter dem Haus-Grundriss der Kapellbrücke Land aufschüttete – daher kam das Land unter der Brücke. luzernFrei hält Häuser aus den Kartendaten fern (die echte Kapellbrücke stand als Haus da). Im groben Gelände (sehr schwache Handys) bleibt die Reuss weg.
- js/luzern.js: band() zieht Profile längs eines Wegs mit Gehrung an den Knicken, gedeckt() baut gedeckte Holzbrücken, platte() Strassenbrücken; je Stoff ein Netz (22 Netze, 27 000 Dreiecke), sichtbar bis 14 km. Prüfen: tools/luz.sh.

## Version 17.9 (30.12.2026) – Flüsse ohne Lücken
- Nachprüfung von 17.7/17.8 (tools/pruef178.sh, pruef179.sh): «Vor dem Start» schliesst in der Luft und mit × direkt nach «Mach du». Propellerscheibe nachts im Cockpit noch schwach sichtbar → Farbe bis 0,004, Deckkraft 45 %.
- Flussband (js/gfx.js ribbon): Der Pegel fällt nur bergab und nahm im See den Seegrund. Nach jedem Seeauslauf lag der Fluss darum metertief im Boden, bis das Gelände tief genug war. Jetzt zählt im See der Spiegel, und das Band reicht ein Stück in den See hinein. Geprüft in Luzern, Zürich, Genf. In Luzern zeichnet der See die Reuss (reussImSee).

## Version 17.10 (30.12.2026) – Flügel bewegen sich wieder
- Flügel (149, 185): 17.7 war zu steif (Luis: «bewegen sich gar nicht mehr»). Weg rund drei Viertel von früher, Dämpfung 0,3, dazu kleine Unruhe durch Luft und Piste. L-350: Start −0,7 → +0,7 m, Kurve bis 0,9 m, hartes Ziehen bis 2,1 m (vor 17.7 bis 4,9 m). Messen: tools/flw.sh.

## Version 17.11 (30.12.2026) – Wiederholung, Ton, Flugzeuge am Boden
- Wiederholung (186): biegung.js rechnet den Abstand vom Rumpf mit U.inv = umgekehrte Modell-Lage. In replayTick lief biege() nicht, U.inv blieb beim Flugende: Abstand in km, quadriert, Flugzeug weg. Jetzt biegeWdh() je Bild (Lastvielfaches aus der Bahn), Abstand im Shader auf 1,15 Spannweiten begrenzt. Dazu rpClear mit world.hitHaus (echte Häuser fehlten), Vorbeiflug und Tower suchen freie Standorte, sonst Kino. Prüfen: tw/wdh.sh, tw/wbild.sh.
- Abgestellte Flugzeuge (188): mkflug warf Dreiecke weg, die aus sechs Richtungen verdeckt sind – der Rumpf hinter dem Flügel gehörte dazu. Jetzt 40 Prüfrichtungen (SI) und je ein Zusatzbild der Rumpfseiten mit abgeschnittenen Flügeln (V R2/L2, Leuchtfenster e2). Grossraum auf 2,5 cm vereinfacht: 38 % weniger Dreiecke, flug.bin 1,1 MB kleiner. Schattenkarte 72 m, wenn ein grosses Flugzeug näher als 35 m steht (PK.grossNah). Frachttore: FRACHT in vorfeld.js. Prüfen: tw/pbild.sh.
- Ton (187): Wächter in audio.js (Uhr steht, ungültiger Wert, 8 s kein Signal, anderes Ausgabegerät) baut den AudioContext neu auf (A.neu). decodeAudioData wird bis dreimal wiederholt.

## Version 17.12 (30.12.2026) – Linienjets aussen, Landeklappen, Startlauf
- Klappen (192): Das A320-Cockpit rechnet flaps-input jeden Schritt aus controls/flight/flaps – der Hebel wurde sofort zurückgesetzt. ck_airbus.js schreibt jetzt controls/flight/flaps. Prüfen: tools/klappen.sh (alle 18 Typen OK).
- Startlauf (191): Ursache war NICHT die Beladung, sondern eine gemeinsame Zielzeit von 25,5 s für alle Linienjets plus 22 % zu viel Schub (Jets) und zu starke Propeller. Jetzt STARTZEIT je Typ (skaliert mit der Masse), Steigschub begrenzt (clb), Rotation ab 0,92 Vr. TOGA erst nach Loslassen und neuem Drücken. Prüfen: tools/startsim.mjs (Sekunden, Meter, Knoten), tools/start.sh.
- js/linien.js (neu, 173/175/176): feld/auflegen glätten die Bauchverkleidung als Höhenfeld, weich nur die Normalen (L-350), aussen lässt von FG-Klappen nur die Aussenhaut, innen baut Rückseite mit Spanten und Rand, zipfel trennt schmale Lappen ab (nur geschlossen sichtbar), lippe und scharnierBlech schliessen Spalte, vorfluegel (feste Nase o ist eingefahren unsichtbar; L-350 hat im Vorflügel auch Innenflächen, darum heb statt Schrumpfen), kanu und klappenLauf für Schienen und Spalt. Bilder: tw/fwk.sh, nah.sh, wurz.sh, kls.sh, tws.sh, im Spiel tor2.sh.
- Triebwerke hinten (177): triebwerk.js hinten() mit Leitschaufeln im Nebenstrom und Turbinenstufe, kegelM(stahl|dunkel|braun|gold).
- Rumpf (174): Deckel, statische Öffnungen, Auslassventil, Beschriftung in livery() ab L>30. Keine senkrechten Linien (Wunsch Luis).
- mkflug: bei 14 Typen in einem Lauf stürzt der Browser ab (Speicher). In zwei Gruppen backen, /tmp/flug behält die ersten.
- Bekannt, schon vorher so: Alpina im Autopilot-Anflug auf Meiringen schwankt im Tempo und schaltet den Autopiloten ab.

## Version 17.13 (30.12.2026) – Feuervogel, F/L-18, M-24, L-350
- Feuervogel (165): Die Form des FG-Modells war richtig, falsch wirkte die Rohr-Abwicklung der Lackierung (dunkler Bauch endete schräg am Bug, Schrift hinter dem Fahrwerkbein). js/fv515.js malt Rumpf, Flügel, Gondeln in Metern (Seiten, Ober- und Unterseite getrennt; Felder F, lage()), die Kimmkante kommt aus dem Netz (kimm()). Teile werden über ihren Umriss erkannt. Anbauten: Spritzleiste, Staurohre, Wischer, Antennen, Schöpfrohre (parts.schoepf, st.schoepf aus main.js: über See, Fahrwerk ein, tiefer als 25 m, Tank leer).
- F/L-18 (166, 125): js/jaeger.js – Lamellenringe mit Morph offen/zu (Leerlauf offen, voller Schub zu, Nachbrenner offen), Flamme als Shader mit Dichte aus dem Blickwinkel, Glühen in der Düse; lasten() misst die Flügelunterseite. Pilot in kabine.js (art helm).
- M-24 (161, 122): Decke der Schächte stach durch den Flügel. fein() teilt das Netz, dann unter die Oberseite drücken; Strahlen nur gegen Flügel und Verkleidung, sonst dauert der Bau Sekunden. wing(): scharfe Kanten statt gemittelter Normalen (gilt für alle eigenen Flügel).
- Türe vorne (157): lay.doors[0] wird mit C.tuerS geschert (L-350 .115, L-380 .14).
- Rufzeichen in atc.js = Aufschrift; Feuervogel hatte gar keines (HB-XYZ).
- Bilder im Spiel: /tmp/sp.sh (Flugzeug an Ort setzen, Kamera daneben).

## Version 17.14 (30.12.2026) – L-747, L-380, L-340 und Testrunde
- Testrunde über alles aus 17.12 und 17.13: 20 Flugzeuge auf Übersichtsbildern, klappen.sh, Startstrecken, Autopilot-Anflüge (tw/ap.sh), Wiederholung (wdh.sh). Fehler: Alpina stürzte im Autopilot-Anflug LSMM ab, Säntis 800 m daneben. Ursache: Höhenabbau-Kreis mit bis 35° Querlage und zu träges Gas. approach.js plant Propeller jetzt mit 25/27/29°, main.js gibt bei Untertempo und im Kurvenflug mehr Gas.
- Wiederholung «Flügel»: Kamera hängt an den Flugzeugachsen statt am Flugweg.
- js/tueren.js (neu): haut() = Strahl auf die Rumpfhaut (nur rechte Seite, Liste [Netz, dz]); tuerGitter() misst je Türe ein Gitter von Winkeln, sodass die Türe in der Seitenansicht ein echtes Rechteck ist; livery() zeichnet über tuerPunkt/rundPfad. Gilt für alle Linienjets ausser L-350 (eigenes Türblatt). FUGE in tuer.js neu gemessen (tw/tuerlinie.py).
- Fensterreihen L-747 und L-380 kommen aus LAYOUT (seg = Abschnitte) und liegen genau waagrecht auf der Haut (fensterNetz). Türen und Fenster der L-747 nach ref/b748/0_dreiseiten.jpg.
- wurzel747(): Flügelverkleidung als Aufsatz auf der Haut, in Winkeln um (0,-1,5). beule(): 10-cm-Falte im Rumpf der L-380-Vorlage. randSteil(): Rand der Bauchverkleidung taucht steiler ein, Schnittlinie nicht mehr gezackt.
- fgFinUV: Seite je Dreieck statt je Ecke, sonst Muster am Seitenruder der L-330/L-340 links verzerrt.
- Vorsicht: js/rumpf.js gibt es schon (Rumpf der eigenen Flugzeuge).

## Version 17.15 (30.12.2026) – L-320neo, L-321neo, L-330, L-340 Stretch
- L-320neo/L-321neo (152, 153): Die Verkleidung der Vorlage liegt oben nur 2–3 cm über dem Rumpf, darum war ihre Schnittlinie gewellt. linien.js streifen() legt einen eigenen Streifen auf regelmässigem Netz darüber (RAND320 oben/unten in z,y der Vorlage), F.pt drückt die Vorlage darunter weg. Kragen in auflegen() geht dort zur Achse statt entlang der Normalen.
- L-321neo: Fensterlöcher der Vorlage werden in fgFix geschlossen (near ohne win), Reihe neu aus LAYOUT.l320.win.seg. ergaenzen() ruft dafür fgFix zuerst auf.
- L-330/L-340 (154, 156): platte() macht aus dem ausgeschnittenen Hautstück eine glatte Klappe (kleinste Quadrate, unten schmaler, runde Ecken), geschlossen liegt weiter das Hautstück (doors {m}), offen die Platte (auf:1). sl schiebt sie 38 cm nach aussen, sonst steckt der Zylinder des Beins darin.
- hautNormalen() gilt nicht mehr für L-330/L-340 (die Haut aus haut.js ist schon glatt) und bei der L-320-Familie nur noch im geraden Rumpf: am Übergang zum Bug sprangen die Normalen stückweise um.
- ueberdecken(): umgeklappte Dreiecke und Stirnflächen des Türblatts weglassen (schwarzer Strich).
- Vorfeld: legen() rechnet den Höhenunterschied zwischen Flugzeug und Fahrzeug in hub ein.
- Werkzeuge: tw/tri.py (Dreiecke mit falscher Normale an einer Stelle suchen), tw/hx.py (Rumpfschnitt).

## Version 17.16 (30.12.2026) – Föhn, T-12, Porter
- Föhn (160): wing() liefert jetzt über spoilerPlatten() Störklappen (vorher nur bei den Linienjets). Neue Kunst 'fluegel' in nahhaut.js: Material mit userData.nahart/nahopt {T Pfeilung, z0 Vorderkante, mt Breite der blanken Kante}. Bugklappen geteilt: vorne Art D (nur unterwegs offen), hinten Art A. innen()/innenStoff() aus linien.js für Spanten, dafür Klappen als nicht indizierte Geometrie.
- T-12/Porter (162, 163): js/bugteile.js. Beim T-12 löscht fgSmall alles vorher Gebaute ausser Propeller, Fahrwerk und Lichter – Zusatzteile deshalb erst dort anhängen. prop(...,{og:1}) = Spitzbogen-Spinner, bp = Dicke der Grundplatte.
- blech in nahhaut.js: feine Stösse bis px 0,045 (vorher ab 0,014 weg).
- Kamera von nah.sh/acview rechnet im Rumpfrahmen (body), nicht im Wurzelrahmen.

## Version 17.17 (30.12.2026) – Tante Ju, Segler, Alpina, Säntis
- Lufteinlässe (168, 169): bugteile.js einlass() tastet die Haube mit Strahlen ab, legt Lippe, Kanal und Rippen hinein; das Loch in der Haut schneidet nahhaut.js aus (material.userData.loch, abs(x), Superellipse). Verkehr und Abgestellte (AI) behalten dunkle Scheiben (einlassAlt), weil hautNah dort nicht läuft.
- pant(): Schnitte jetzt mit begrenzter Hermite-Kurve verbunden, Enden geschlossen.
- Scheibendichtung: op.di in K.glass (Breite in m), Rahmen deckt 11 mm nach innen – vorher blitzte die helle Haut durch.
- uebergang(body,rumpf,WG,afU,…): Hohlkehle zwischen Rumpf und Flügeloberseite. Klappen müssen ausserhalb des Radius beginnen (Säntis ab 0,80 m).
- Segler: parts.sh/bremsenBewegen, gesteuert durch airbrake oder spoiler.
- Ju 52: Textur und Relief im Atlas geändert (Bauchstreifen aus dem Dach gekachelt, eingebackene Schatten der Seiten ausgeglichen).
- nahhaut fluegel: Raster einstellbar (rs, l1, l2, tk).

## Version 17.18 (31.12.2026) – Rega, E-160 und Türen
- js/klapptuer.js (170, 171, 139): Türen ohne Abfertigung. Bauplan in parts.tueren (Seite, Umriss, Art schiebe/schwenk, Netze, halbe Breite als Funktion); geschnitten wird mit teilen() aus tuer.js erst beim ersten Öffnen, zu = Originalnetze. Umriss muss gewölbt sein (Hülle wird gebildet). Kleinteile auf dem Blatt (Griffe) gehen mit. Taste R (Schleppseil hat Vorrang), main.js tuerTaste/tuerTick.
- Rega: Innenraum in js/regakabine.js mit Teile/mensch aus e160.js; mensch() kennt jetzt helm und fuss (Füsse einziehen, sonst schauen die Schuhe durch die Nase). rotorKopf() aus e160.js für beide Helikopter.
- Seilwinde: Seil hängt an parts.winde, vorher fest rechts.
- Test: tw/acview_kl.mjs wie acview_tmp, zusätzlich kl:0…1 im Auftrag = Türen.

## Version 17.19 (31.12.2026) – Türen und Hauben
- Türen der Kleinen (139): Bauplan parts.tueren je Typ in aircraft.js, Mechanik js/klapptuer.js. Ohne netze sucht klapptuer selbst: alles, was im Umriss höchstens 5,5 cm neben der Haut (haut-Strahl) liegt, wird geschnitten; Kabine dahinter bleibt. art 'haube' dreht ganze Netze (teile) um eine Querachse. futter:1 kleidet den Rumpf innen aus, parts.tuerRaum baut einen Innenraum (Feuervogel: js/feuerraum.js).
- optimizeModel ruft vorbereiten() auf: Hauben, Haut und Griffe dürfen nicht mit gleichen Materialien verschmolzen werden – sonst bleibt im Spiel der Haubenrahmen stehen (in acview nicht sichtbar, weil dort nicht zusammengefasst wird).
- teilen() kennt jetzt xn (nichts weiter aussen als …), damit Flügel im gleichen Netz nicht mitgeschnitten werden.
- Alpina: Türe unten vorne schräg, weil die Flügelstrebe dort sitzt.

## Version 17.20 (31.12.2026) – Echte Türen der Linienjets
- Türen der Linienjets (139, 195): js/jettuer.js baut aus Strahlen auf die Haut (tueren.js/haut) Blatt, Fuge, Rahmen, Fenster, Griff, Schwelle, Deckel, statische Öffnungen und Beschriftung; je Stoff ein Netz (FGG «|tuer_haut» usw., k:'tuer' in fgModel). Die Lackierung läuft über die gleiche Abwicklung weiter. livery() malt für Türen mit g nichts mehr.
- Die Rümpfe von A330/A340 der FlightGear-Vorlage sind links bis 12 cm breiter als rechts: rumpfHaut(D,1) ist die linke Seite.
- Föhn, T-12, M-24: KTUER und kleinTueren in aircraft.js; Türen bis nahe an den Scheitel laufen in Winkeln (a) statt waagrecht. T-12: Türe liegt neu genau auf dem Türteil des FG-Modells (FUGE angepasst).
- Frachttüren: js/frachtraum.js, klapptuer art 'klappe' mit Innenseite (innen:1). Sie teilen sich das Hautnetz mit der Fluggasttüre (tuer.js): deshalb klappenHalt() VOR createTuer, und erst nach T.weg() wieder lösen.

## Version 17.21 (31.12.2026) – Vorfeld wie in echt
- Fahrzeuge (145): js/fzbild.js zeichnet eine Bildtafel (1024²) für alle Bodenfahrzeuge: oberste Zeile Farbtafel, darunter Beschriftung, Gitter, Pult, Rollen, Gurt. js/fzdetail.js MEHR.ganz ersetzt, MEHR.dazu ergänzt die einfachen Formen aus fahrzeuge.js – nur in der feinen Stufe. Neue Tafel: b.tafel(name,x,y,z,b,h,{ry,rx,n,m}).
- Lader und Band bekommen hub = Schwelle der Frachttüre (vorfeld.js SCHW, gemessen mit parts.tueren).
- Heimwege (127): js/depot.js rastert Gebäude und Flugzeuge (4 m), sucht die nächste erreichbare Hauswand und führt alle Fahrzeuge dorthin; heim=1 zählt nicht mehr als «fährt noch».
- Vorfeld (178): Platten 7,5 m in Pistenrichtung (Uniform uVf = Richtung und Ort des nächsten Platzes, gesetzt in world3d update). Gemalte Linien: Attribut aB, im Eckpunkt-Shader auf mindestens 0,8 Bildpunkte verbreitert.

## Version 17.22 (31.12.2026) – Kontrolle und Staumauern
- Staumauern (194): js/damm.js. plan() legt Grundriss, Art und Tiefe je Mauer fest (ART: 1 Erddamm, 2 Steindamm; GERADE: Gewichtsmauer trotz Knick); die Kartenlinie wird auf die Krone im Höhenmodell geschoben. dammGrund() senkt danach das Feinraster (30 m) vor und hinter der Mauer ab und trägt trockene Knoten in TROCKEN ein (Aufruf in world3d.js gleich nach reussEin). shadowSide=BackSide, sonst Schattenflecken auf der Mauer.
- Fugen (195): js/fugen.js legt Rillen (dunkler Spalt, gerundete Kanten) auf die Haut; kit().fus nimmt dafür G.lines, nur noch der grobe Verkehr malt sie. Griff: K.ln(TU,{griff:[X,Y]}).
- Lampen (env.js glowFS): Mischung mit Deckung statt reiner Addition – viele Lichter im gleichen Bildpunkt laufen auf einen Höchstwert zu.
- Cockpit (129): Versuch «Welt hinter dem Panel nicht zeichnen» (Tiefendeckel aus dem Cockpitnetz) brachte nur 4 % und ist wieder draussen. Der Aufwand steckt im Licht des Cockpits selbst.
- Start am Stand: main.js gras() zieht Standplätze auf Belag vor.

## Version 17.23 (31.12.2026) – Militärflugplätze und Hallen
- Militärplätze (190): js/militaer.js. ORT = Lage je Platz in Pistenkoordinaten (längs, quer, Torrichtung). militaerEben() ebnet vor dem Geländebau Vorfelder und Zufahrten im Feinraster (Aufruf in world3d.js nach dammGrund), militaerFrei() hält Bäume weg, militaer() baut die Netze (airports3d.js). Parkierte im Unterstand tragen m.userData.bunker und werden nie Startplatz.
- Neue Plätze DUB und LOC stehen in worldgen.js NEU (nicht in area_ch.js); ohne taxiNet zeichnet airports3d.js den einfachen Rollweg.
- Hallen (178): realcity.js – Art 0 (Glas) nur noch in Zürich und an den Brücken in Genf (amGate), sonst Halle; flugNah() erfasst grosse Bauten neben der Piste auch ohne Vorfeld. Wandachse: Grenze bei 40 statt 45 Grad, weil in Genf alles auf 45 Grad steht (Rauschen in den Fenstern). OSM-Häuser: opt.flug.
- Werkzeug: /tmp/mil.sh (Bilder in Pistenkoordinaten).

## Version 17.24 (31.12.2026) – Autos, Züge, Häuser, Berge
- Fahrzeuge (145): js/verkehrsmittel.js. Netz je Typ, aTint = wo die Farbe des Exemplars gilt. autosNah(scene) sammelt je Bild die Autos bis 420 m (5 Netze + weicher Schatten), weiter weg bleiben Quader in Typgrösse (AUTOMASS). osmlines.js füllt es; parkierte Autos je Block in L.park (Netz 'parkiert'). Züge: ground.js ZI[0] Steuerwagen, ZI[1] Reisewagen, je Kasten und Fenster. Test: window.__HALT = 1 hält den Verkehr an.
- Häuser (180): FACADE in osmhouses.js – vVl = Blickstrahl im Hausrahmen, p2/p3 = Fensterebene 16 cm und Vorhang 42 cm tief. roofNah() = Dach mit Dicke für Blöcke bis 440 m (userData.dach tauscht die Netze); iRid + 2 = schmaler Dachvorsprung. realcity.js gleich. winTon = Lichtfarbe je Fenster.
- Bäume (181): BAUMFORM(k) muss im Bild- und im Schattenstoff gleich sein. Fels (182): fT2 wechselt zwei gedrehte Lagen, bw = Schichtkoordinate. Kennung an Rändern läuft durch den Wert für Eis – Spalten nur bei glF > 0,45.
- Strassen: vRd.w Nachkommastellen × 10 = Trottoirbreite; opt.see + quai = Uferstrassen.
- Werkzeuge (nicht im Repo): tw/vm.sh (Fahrzeuge ansehen), tw/ort2.sh (beliebige Orte, WX=clear), tw/zeitort.sh (Bildzeit).

## Version 17.25 (31.12.2026) – Klang, Cockpits, Menüs
- Klang (126/142): ton.js JET hat jetzt p (Pfeifen), bp (Kreissäge = Verhältnis der Wellendrehzahl zum CFM56), rp (Strahl). Bodenreflexion = boD/boG (Verzögerung aus Höhe Flugzeug ho und Höhe Kamera agl). Gerechnete Klänge B.krach (Nachbrenner) und B.heul (Getriebefan, nur l32n). audio.update bekommt spo, kl, starr, kalt, ho. data/ton.bin neu gebaut (fStart, fStop), Adresse ?v=2.
- Prüfen: tools/tontest.mjs <repo> <ordner> [filter] in beiden Ständen, Pegel vergleichen.
- Menüs (148): tw/ueber.js.txt meldet Text über dem Rand, abgeschnittenen und übereinanderliegenden Text; tw/menuschau.sh geht alle Seiten durch; repl.mjs mit IPH=1 = iPhone.

## Version 17.26 (31.12.2026) – L-777 und L-787
- L-777/L-787 (193): Aussenmodell aus FGMEMBERS/777 (GPL v2+) und FGMEMBERS/787-8 (GPL v2, auf 787-9 gestreckt) mit tools/fg_model.py (CFG b777, b789; neue Optionen 'map' = Länge umrechnen, 'splitP' = Teile nach Eckpunkten abtrennen), Fahrwerk tools/fg_gear.py, Haut tools/pipeline/haut.py. Der Heckkegel der 787 steckt im Chrom-Netz (splitP Heckkegel).
- Triebwerk L-777: E.ge9 in aircraft.js (Profil np/cc/nz/pl) und TW.ge9 in triebwerk.js nach Fotos des GE90-115B (Gondel 4,0 m dick, 5,4 m lang). Flügel L-787 aussen: CFG b789 'form' (flform in fg_model.py misst Vorder- und Hinterkante und legt sie auf Soll-Kanten um; Halbspannweite 30,06 m).
- mklod.mjs startet alle fünf Flugzeuge einen neuen Browser (Speicher).
- Cockpits: tools/cockpit/bau777.sh b777 und bau787.sh b787 (Einträge in cks.json). Neu: ckfrei.mjs vereinfacht je Teil über Nähte hinweg, rechnet Normalen neu, dreht verkehrt liegende Platten zum Kopf (1,13 Mio → 113 000 Dreiecke); fg_cockpit.py: 'ohren' (Vielecke mit einspringenden Ecken richtig zerlegen), 'folien' (Textur als durchsichtige Folie), 'emis' (Farbe der Nachtbeschriftung). Farben 787: b787farben.py. js/ck/b777.js, b787.js.
- Rundbild: backen.js wartet jetzt, bis die Programme übersetzt sind, und rechnet die Matrizen selbst (sonst leeres Bild).
- data/ck/*.bin sind mit libdeflate Stufe 12 gepackt (pip deflate, 4 % kleiner, normales gzip). data/terrain.png und terrain_bo.png waren unbenutzt und sind weg. Nach jedem Neubau eines Cockpits tools/cockpit/dicht.sh <name> laufen lassen: ordnet Dreiecke und Ecken neu (ckdicht.mjs), 6 bis 20 % kleiner bei gleichem Bild. Das Artifact fasst 268,4 MB und 512 Dateien – Stand jetzt 265,7 MB und 512.
- Ein neues Flugzeug braucht Einträge in: aircraft, atc, audio, ton, biegung, career, cockpit3d, desk, flight (STARTZEIT), loadout, main (VMO_JET, Grossraumliste), parkiert, traffic, vorfeld (FRACHT, SCHW), airports3d (Stände), fahrwerk, hautdat, haut, tuer, tools/mklod, mkflug, startsim, Rundbild, LICENSE-FLIGHTGEAR.txt.

## Version 17.27 (31.12.2026) – Schlusskontrolle
- Schlusskontrolle (31.12.): 22 Aussenmodelle je 6 Ansichten, 22 Cockpits, 69 Missionen/Lektionen gestartet (je 3 s Flug, keine Fehler), Menüs am Computer und Handy (Hochformat), L-777/L-787 am Handy.
- Wasser (147): der nächste See wird vom Reflector in gfx.js gezeichnet (nicht vom Material in world3d.js!). Dort Wellen mit 11,3/7,1/2,9/1,7 m Kachel, senkrecht verwischte Spiegelung (drei Abtastungen); in der Spiegeltextur liegt der Horizont bei +y, darum vz.y nach oben begrenzt. Dieselben Wellen auch in world3d.js für die übrigen Seen.
- Gras (147): GRR (gras.js) = Reichweite und Stärke der Halme; world3d.js dunkelt den Boden darunter ab und hat eine feinste Rauschstufe (2–6 cm). airports.osm.paved(…, -2.2, 8) lässt Halme bis an den Belag.
- Rollwege: taxinet.js WIESE (Mitten der Kanten, die im Luftbild auf Gras liegen: keine Linie, keine Lichter) und NEU (ZRH E6, C1–C3: im Luftbild noch nicht gebaut → Betonband). Nachgemessen mit Farbprobe entlang jeder Kante (grün: Sättigung ≥ 17, Blau deutlich kleiner). schmal() misst die Linienbreite quer zur Linie; der schwarze Rand blendet unter einem Bildpunkt aus.
- Entladestäbe L-320neo/L-321neo: das Höhenleitwerk wird mit FD.X verschoben – Lage jetzt aus der Hülle der fertigen Geometrie. Nach mkflug.mjs immer tools/flugdicht.py laufen lassen (−0,5 MB).
- tools/cockpit/flicken.py: kleine Korrekturen direkt in data/ck/*.bin (c172, a380, a350, pc12, b748). Nach einem Neubau dieser Cockpits nochmals laufen lassen.

## Version 17.28 (31.12.2026) – Gate wie in echt, ruhiges Bild, flüssiger
- Gate (197–200): Zeitachse in abfertigung.js startet erst mit Mannschaft und Fahrzeugen. js/enteiser.js = ein Enteiser je Seite (Phasen 0–6, 9 = abgebrochen). fahrten.js: spur() rechts fahren, voraus() Blick auf der Bahn, ign ist eine Menge, nach 15 s Stillstand 5 s ohne Rücksicht (geist) – sonst standen im Kreis alle still. heimwege erst rechnen, wenn VF.fertig (vorher blieb «kein Heimweg» gespeichert).
- Schlepper: groundops.js bugRad() misst das vorderste Radpaar am Modell. AIRLINER.ng liegt bei allen Grossen 2–9 m zu weit vorn, nicht dafür verwenden. pushTick wartet, bis im Umkreis von 12 m kein Fahrzeug mehr ist (ctx.nahe, höchstens 14 s).
- Bild (201): applyShake mit settings.wackeln aus/fein/stark; unter 40 FPS weniger. Messung: tmp-Skript mit Kante «msaa» (sonst misst man das Zittern der zeitlichen Glättung).
- Tempo (10): gfx.js – Seespiegelung nur, wenn die Verdeckungsabfrage (seeSicht) Bildpunkte zählt und eine Sichtlinie frei ist (seeLinie); über 2,5 km nur jedes vierte Bild; andere Seen nicht mehr in der Spiegelung. In der Testsitzung sind Zeichenbefehle aus (__DRAW=0): dann liefert die Abfrage immer «nicht sichtbar».
- bild.js probe(): Cockpit in Portionen in einen Bildpunkt zeichnen (cockpit3d.js warm), Bildschirme vorher malen. stream.js compose() mit gekürzter Landesgrenze und Leinwand im Hauptspeicher, wald.js wertet Grenzkacheln im Hintergrund-Thread aus.
- js/angebot.js (nicht tempo.js, das gibt es schon!): fragt einmal, wenn 25 s lang unter 24 FPS und Kante «msaa» oder Automatik «aus»; settings.tempoNein merkt «So lassen».
- ruckler.js: Bericht nennt Kanten, Automatik, Prozessor ms, ms je Teil und FPS je Kamera.

## Version 17.29 (31.12.2026) – Handy startet wieder
- Handy-Speicher (203): Messen mit tw/wk.py (WebKit, JSC_forceRAMSize, VERL=1 zeigt den Verlauf beim Start), tw/hspeicher.mjs (Chrome, echter Ablauf über die Knöpfe), tw/hmem.mjs (lebende Puffer je Codestelle), tw/hgpu.mjs (Texturen und Puffer), tw/hstart.mjs (Abfall in startFlight). Vor startFlight immer #hsPlay drücken: Solange der Startbildschirm da ist, steht die Schleife.
- Die Spitze war Abfall in einem einzigen Zug: startFlight legte 1234 MB an, jetzt 487. Regeln: keine Texte als Schlüssel in Map (Zahlen nehmen), keine kleinen Listen je Dreieck, rund() und teilen() schreiben direkt in Zahlenfelder. cockpitShell entfällt am Handy.
- anlauf.js: ANL.start(name, fertig, vor) – Abfertigung und Wald laufen am Handy als eigene Schritte mit Pausen.
- Häuser am Handy: osmhouses.js houseRegion() – nur 30 km rund um die Kamera im Speicher, Nachladen ab 15 km Abstand mit durchlauf() (dataload.js). Immer D.P und D.blocks frisch holen, nie zwischenspeichern.
- device.js einmal(): gibt die Leinwand eines Bildes nach dem Hochladen frei. Nur für Bilder, die nie neu gemalt oder geklont werden.
- Abgestellte Flugzeuge ohne fertiges Bild (F/L-18, CL-415, Ju 52 …) gibt es am Handy nicht.

## Version 17.30 (31.12.2026) – Flügel unten dicht
- Schlitze an der Flügelunterseite (204): SCHLITZ in aircraft.js, je Vorlage Stellen [z, x links, y, x rechts, y] in Rumpfkoordinaten; der Streifen liegt 1 cm dahinter, beide Seiten sichtbar, Farbe höchstens .72 (sonst leuchtet er am Rumpf hell). zu:1 = nur bei eingezogenem Fahrwerk. Gemessen mit tools/tief.js: Tiefenbild von unten, listet schmale Stellen, die mehr als 10 cm tiefer liegen als links und rechts. Stellen beim Triebwerkträger und an der Hinterkante sind normal.

## Version 17.31 (31.12.2026) – Saubere Motorhauben
- Handy-Speicher genauer: tools/dev/handy/wkm.py (WebKit). NETTO=1 zieht den glibc-Heap ab – dort liegen im Test Grafiktreiber und Texturen, die auf dem iPhone in einem eigenen Prozess stecken. Spitze Menü/Start netto: 17.5 1724/1756, 17.28 1764/2052, 17.30 1542/1742 MB. JSC_logGC=1 schreibt jede Speicherbereinigung nach /tmp/wkd.txt (lebend im Menü rund 430 MB, im Flug 475). marken.sh baut eine Prüfwurzel mit Marken je Ladeschritt.
- Ausprobiert, bringt nichts: die Speicherbereinigung mit grossen leeren ArrayBuffern anzustossen (Spitze 1698 bis 1882 statt 1756, also Messrauschen). Nicht nochmals versuchen.
- Ganze Flüge: tools/dev/vollflug/voll.sh (QQ="l777:ZRH16:BSL:LFSB …"): Start, Autopilot, Anflug, Autoland, Stillstand; schreibt Landenote, kleinste Höhe und grösste Querlage nach /tmp/voll.txt. 8 von 8 mit Note S (L-777, L-787, L-380, L-747, L-350, Föhn RJ-100, M-24, F/L-18). Auffällig: F/L-18 Payerne–Meiringen kommt bis 70 m an den Boden, Querlage 62°.
- Zählung Genf (L-321neo am Gate): die grossen Netze (Seen, Flüsse, Gleise) in der Liste sind nur die unsichtbaren Träger der Kacheln, kein Fehler.
- Fugen (K.ln): Eckpunkte über den Umriss hinaus verlängern, sonst bleibt oben eine Lücke.

## Version 17.32 (1.1.2027) – Der neue Kampfjet F/L-35A
- Luftbilder gepackt (221): tools/ortho_packen.py <ein|aus>. data/ortho/p_<E>_<N0>.bin = uint32 Länge des ersten Bilds, dann zwei WebP (Kacheln N0 und N0+1, unverändert); Übersichten u_<id>.webp. js/ortho.js liest über kachel(R,e,n), bei Fehler neuer Versuch nach 20 s. Offline liegen die Pakete als eigene Blöcke (o-<name>).
- F/L-35A (224): Vorlage FlightGear-Projekt F-35A (GPL v2, siehe LICENSE-FLIGHTGEAR.txt). tools/f35/bau.mjs (AC3D → js/f35dat.js, 41 000 Dreiecke, Schatten eingebacken), tools/f35/bild.py (Lackierung bilder/f35.webp), js/f35.js (Aufbau, Bewegung). Cockpit: tools/f35/ckteil.py, aussen.mjs, f35huelle.py, Eintrag «f35» in tools/cockpit/cks.json, Anzeigen in js/ck/f35.js; packen mit mk2n.sh f35 90000 0.0004, danach tools/cockpit/dicht.sh f35.
- Die Vorlage hat eine Bugfahrwerk-Kammer, die durch den Cockpitboden stösst – f35huelle.py lässt diese Dreiecke weg.
- Die Haut ist ein Bild: wer das Modell sofort fotografiert (Auswahlbilder), muss auf f35Bild() warten.
- Rundbild: backen.py kennt jetzt ART (Bildschirmname → pfd/nd) für Flugzeuge mit eigenen Namen.
- Nach mklod immer lod.bin mit deflate 12 packen (baun.sh macht es).

## Version 17.33 (1.1.2027) – Autopilot in den Bergen, echte Flugleistungen
- Flugleistung (211): js/flight.js schubFaktor (Schub sinkt mit √Mach), steigAnteil (Steigschub 70–78 %, mit einem Triebwerk voller Dauerschub). approach.js climbGrad rechnet mit denselben Formeln – wer am Schub etwas ändert, ändert damit auch alle Bahnen. Messen: tools/leistung.py.
- Autopilot (209, 210): A.gL begrenzt den Steigwinkel auf das, was Schub und Tempo hergeben; A.kr/A.kd = Steig-/Sinkkreis; A.pD = Ausweichrichtung (9 s gehalten); A.weg = Ziel liegt im eigenen Wendekreis, zuerst weg; A.leF/A.le = Punkt vor dem Endanflugring. Klappen gehen erst ein, wenn sie 20 % über dem Abriss liegen.
- Missionen (212): tools/dev/missionen/mission.sh "<ids>" <datei>, Auswertung mw.py. Bahnen prüft objPath gegen das Gelände; neue Ringe immer damit laufen lassen.
- Lektionen (213): tools/dev/lektionen. Ganze Flüge: tools/dev/vollflug (reihe.sh). Diese Prüfungen schalten die zufälligen Lagen aus (settings.lagen='aus'), sonst kommt in jedem fünften Flug ein Vogelschlag dazwischen.
- Löchersuche (217): tools/loecher.mjs, immer nur ein Browser gleichzeitig (Speicher).

## Version 17.34 (1.1.2027) – Weniger Speicher, weniger Ruckler
- Speicher (205): js/speicher.js – frei(a,…) gibt Puffer sofort zurück (ArrayBuffer.transfer(0)); Reihe = wachsendes Zahlenfeld. frei() nie auf etwas anwenden, das sich den Puffer mit Lebendem teilt (subarray!) oder das ein laufender Generator noch liest. ladeHoch() (gfx.js) lädt am Handy Karten und Kachelnetze gleich nach dem Bauen auf die Grafikkarte.
- js/shaderkurz.js: Material.onBuild gibt onBeforeCompile leere Texte, wenn das Programm schon da ist. Folge: In onBeforeCompile darf nichts davon abhängen, dass im Text etwas steht – Uniforms immer setzen.
- Messen: tools/dev/handy/wkl.sh <name> (WebKit; MALLOC_MMAP_MAX_=0 schiebt alles vom Grafiktreiber in [heap], NETTO zieht es ab; LISTE="typ:platz …" TIPP="#hsPlay" = viele Starts). Die Spitze folgt rund 2 × lebendem JSC-Speicher, darum zählt jedes lebende MB doppelt.
- Lecksuche: leck.mjs (three.js-Kopie mit Herkunft, pruefung.py three). Abfall: hmuell.mjs, hbild.mjs. Ruckler: ruck.mjs (Zeichenbefehle abgeschaltet, misst nur den Prozessor).
- Cockpitbilder (cockpit.js) und Helikopterbilder werden in cleanup() freigegeben.
- nasalrt.js El.find(): Verzeichnis je Gruppe (_ix); wer kids ändert, muss neuK() rufen.
- cockpitGlass: Blöcke von 16 × 16 Punkten, die weit neben oder tief in einer Scheibe liegen, werden nicht genau gerechnet (HD, RA). Bei neuen breiteren Rahmen RA anpassen.
- Anflugplanung: Talanflug (langer schräger Zwischenanflug, th ±80°, 3,5–14 km) für Jets; vMin = 1,25 × Abriss + Wind als Mindesttempo für alle Kreise; best.wind = abgelehnt, weil zu eng (1 Wind, 2 Tal). F.wv = mittlerer Wind. Klappentempo zählt angezeigt (vD). Direktflug (ZIEL): zu hoch → Sinkkreis.
- Abriss und Anflugtempo aller Flugzeuge: node tools/dev/vr.mjs – Vref/Vs muss über 1,15 liegen, sonst stürzt Autoland in der Höhe ab.
- Optionen (220): details.mehr; die Kennungen der Felder sind gleich geblieben, menus.js und handy.js finden sie weiterhin über die id.

## Version 17.35 (1.1.2027) – Flugplätze, Abfertigung und Cockpits durchgeprüft
- Standplätze: js/standwahl.js = Tabelle aus tools/dev/staende.js (je Flugzeug und Platz eine Ziffer: 0 frei, 1–6 Wiese, 7 Pushback stösst an, 9 Gebäude). Neu rechnen, wenn sich Rollwege, Gebäude oder Flugzeugmasse ändern oder ein Jet dazukommt. main.js: standListe() + pushStoesst() (rechnet die Fahrt von pushTick nach). Das Bugrad steht auf dem Haltepunkt (back = −ng − cg).
- Pushback: Gierrate höchstens 0,085 rad/s, in engen Ecken langsamer (groundops.js). planPushback verwirft Wege, auf denen das Heck zurück müsste, woher es kam. bugFrei(): der Schlepper kommt erst, wenn 34 m um den Bug und die Garage frei sind (höchstens 70/75 s).
- Fahrzeuge: stell() dreht höchstens 0,55 rad je Meter Fahrt, Anhänger laufen auf der Schleppkurve (zieh).
- Belag: anGelaende() (taxirender.js) zerschneidet Vorfeld und Rollwege an den Dreiecken des Geländenetzes. Prüfen: tools/dev/belag.js (0 m² überall). Blaue Randlichter nur, wo out.paved(…,−3.6,0) falsch ist.
- world.standFrei (Bäume), world.aufBelag (Fahrzeuge): in main.js nach buildAirports gesetzt.
- Winter: Laubbäume erkennt der Shader an vColor.r > vColor.g; Geäst = Löcher im 34-cm-Raster, das mit der Entfernung gröber wird. Waldboden und Wiese in world3d.js bei uWin > 0,5. Unterstände: MSCHNEE (militaer.js).
- Prüfbilder aller Plätze: 4 Ansichten je Platz, höchstens 2–3 grosse Plätze je Browser (sonst 8 GB voll).
- Abfertigung prüfen: tools/dev/abfertigung.js mit @PL @AP @WE @HO @SA in der REPL (ohne Bild, 30 s je Fall).
- Cockpits prüfen: python3 tools/cockpit/pruef218.py <typ,…>. Buchstabentasten «ohne Wirkung» heisst meist: Eingabezeile voll.
- A320-Reserveanzeige: A320IESI.MainScreen._IESITime = −999 überspringt die 90 s Ausrichten.

## Version 17.36 (1.1.2027) – Echte Luftbilder für die ganze Schweiz
- Luftbilder ausserhalb der Flughäfen: data/luft/<z>_<bx>_<by>.avif (Blöcke 8 × 8 Kacheln, 2048²), Maske in js/luft_daten.js, Zugriff js/luft.js. Erzeugen: tools/luft_liste.mjs → luft_holen.py → luft_wahl.mjs → luft_packen.py <ordner> 40 33 (rund 30 Minuten; z14 mit Güte 33).
- stream.js: nach sechs Fehlschlägen bei swisstopo schaltet paket() um (STU.stP = 1): Ebene 0 aus, Ebene 1 = 8 × 8 km mit Zoom 14, sonst wie bisher. Von Hand: A.streamUp.paket(). Auf GitHub Pages mit Internet bleibt swisstopo live.
- Kacheln aus demselben Block laufen hintereinander (st.blk), am Handy ist höchstens ein Block (16 MB) offen, nach 8 s Ruhe keiner mehr.
- Nahbereich in world3d.js: oN (Nähe) → orW (Ränder ausfransen), stWeich (nachschärfen), Körnung. Steiler Fels über 1000 m: gezeichneter Fels statt Bild.
- compose(): Vereinfachung der Landesgrenze war falsch (Eckpunkte fielen weg, Fläche kippte) – betraf seit 17.28 auch die Live-Kacheln bei Genf und Basel.
- Flughafenbilder (data/ortho) sind jetzt AVIF, auch die Übersichten u_*.avif. kachel() erkennt WebP weiterhin am ersten Byte. bildAus() weicht auf <img> aus, wenn createImageBitmap ein Bild nicht kann.
- Das WebKit der Prüfumgebung kann kein AVIF; wkm.py wandelt unterwegs in WebP um (/tmp/wkcache). Safari kann AVIF ab iOS 16.
- Prüfumgebung: mit __DRAW = 0 ist auch gl.clear aus – beim Versetzen der Kamera kurz zeichnen lassen, sonst bleiben alte Kacheln stehen (tw/lb.sh).

## Version 17.37 (1.1.2027) – Echtes 3D-Cockpit am Handy
- Handy-Cockpit: ck3Aus() (main.js) gibt am Handy das 3D-Cockpit frei, ausser STUFE > 0, CK3NEIN (Abbruch im Cockpit, device.js, je Version) oder ckLahm (mit Rundbild unter 46 ms je Bild, im 3D-Cockpit über 65 ms). RBD läuft, solange CK3 nicht aktiv ist. sanft(): erst nach 3 s im Cockpit laden.
- stelle() beginnt im Cockpit mit «Cockpit …»: daran erkennt device.js, dass der Abbruch vom Cockpit kam – dann keine Sparstufe, nur Rundbild.
- Rundbild, Ecken der Bildschirme: tools/rundbild/ecken.js teilt Netze, die Kapitän und Copilot gemeinsam nutzen, nach Ort auf (vorher lag die Anzeige von feuer, foehn und titlis in der Mitte hinter dem Panel). Nachrechnen ohne Backen: tw/ecken.sh.
- wartStart(): startFlight wartet am Handy aus dem Menü auf __lateDone (höchstens 45 s).
- Prüfen: tools/dev/handy/cockpit.mjs <wurzel> <ordner> <typen> (Chromium als iPhone, Bilder _1 Rundbild, _2 3D, _3 nahe Ansicht), Speicher: CK=auto LISTE="typ:platz" bash tools/dev/handy/wkl.sh <name>.
- Die Spitze in wkm.py schwankt bei gleichem Stand um ±150 MB (je nachdem, wann WebKit aufräumt) – immer mehrmals messen.

## Version 17.38 (1.1.2027) – Flugzeuge 1:1 wie in echt
- js/typen.js (neu): Betriebsdaten der Vorbilder – ks (Klappenstellung je Stufe), vfe (kt), kS (Startstufe), st (Steigschub), gh (Gipfelhöhe), ab (Autobrake a/b), al (Autoland), idl (Propellerwiderstand im Leerlauf). Klappen immer über klapPos/klapMax/klapCL/vfeVon ansprechen, nie mehr 1/3 oder >= 3.
- Gewichte: FUEL in loadout.js hat jetzt Füllung bei «Normal» und Höchstgewicht. Die Masse in PLANES ist leer + Füllung + 70 % Zuladung. Beim Umstellen wurden S (und bei Propellern Tmax) im gleichen Verhältnis geändert, darum sind alle Geschwindigkeiten gleich geblieben. Prüfen: node tools/gewichte.mjs, python3 tools/leistung.py.
- Nahhaut: keine Blechlinien mehr (nur noch Wellen, Regen, Logolicht). Nicht wieder einbauen – Luis mag das «graue Gitter» nicht.
- Schubumkehr: schubumkehr() in aircraft.js teilt die Gondel bei 54 % der Länge; mit() nimmt Teile an der Hinterkante mit. CFM56-5C der L-340: vier Klappen. canvasTex ist ClampToEdge: für Wiederholung wrapS setzen, sonst wird die Fläche schwarz.
- Muster «Facetten»: kz = ruhiges Feld unter dem Kennzeichen (dunkel mit weisser Schrift im Muster, sonst freier Lack).
- Cockpit ls8: tw/../ck: bash bau.sh ls8 (Quelle FGMEMBERS LS8), ask21 entfernt (Dateien unter /home/claude/alt_ck), Klänge bleiben aus ask21. Rundbild neu gebacken.
- HUD L-787: glas() in ck/b787.js, gezeichnet von hudJet() (ck_schirme.js); k = Einheiten je Grad aus Scheibenbreite und Abstand, nur ohne Sparfassung.
- Hebelrasten: klappen:[…] in js/ck/*.js muss gleich viele Werte haben wie das Flugzeug Stufen, sonst gilt gleichmässig.
- Prüfflüge (tools/dev/vollflug): M-24, Feuervogel, Ju 52, Porter, Säntis und Kampfjets übergeben auf 110 m an den Piloten («übergibt … an den Piloten»), das ist jetzt richtig so.

## Version 17.39 (2.1.2027) – Alles sauber: Himmel, Flügel, Cockpits, Klang
- Himmel (himmel3d.js): Strahlrichtung nur aus der Drehung der Kamera (uIV), Versatz der Halbbildpunkte über uVs; weich() = bikubische Abtastung. Nie mehr mit Weltkoordinaten rechnen, sonst ruckelt es weit weg vom Ursprung.
- standlage.js: aus() im Rechenschritt, an() nach animateModel – die Neigung ist nur im Bild, nicht in der Physik.
- linien.js: Vorflügel aus viereck/schnitte/schale/hub; schräge Enden nie mit festem x schneiden. L-350 mit roh:true (Originalhaut).
- Cockpit-Baukasten: sitz(x,y,z,w,tex,…,boden=,faden=,raute=,paspel=,kopf=) – vorher war die Lehne verkehrt herum. polster() gibt die Höhe H(x,y) zurück, darauf setzen naht(), stepp() (Rauten), keder(). KRAGEN=Farbe macht Metallringe an alle Knöpfe. NO als em = Teil wirft keinen Streuschatten (für alles, was dicht vor einer Wand liegt, sonst zackige Schatten).
- Nach dem Ändern an tools/cockpit: nach /home/claude/wip kopieren, cks.json auch nach /home/claude/ck. bau.sh bricht bei Fehlern im Skript nicht ab, sondern nimmt den alten Stand: mit bash mk1.sh <key> prüfen.
- fgcockpit.js tafel(): vier Proben für beschriftete Texturen, 512×512 (Stoffe, Lacke) ausgenommen.
- ton.js KW: Klangwaage je Gruppe (Tiefen, Ausgleich, Glocke); «zuend» = gerechneter Zündschlag.
- fahrten.js: stoss()/trifft() als letzte Sicherung; wer 8 s festsitzt und schon heimfährt, verschwindet.
- leistung.py las bei fehlendem asF den Wert des nächsten Flugzeugs – behoben.

## Ablauf jeder Runde (für einen neuen Chat, 17.12.2026)
Werkzeuge einrichten (nicht im Repo): Ordner tools-Arbeitsplatz mit `npm i three eslint@8 playwright`, Chrome unter /usr/bin/google-chrome; Umgebung `CHROME=/usr/bin/google-chrome THREE_DIR=<…>/node_modules/three`.
1. ESLint: `npx eslint --no-eslintrc -c .eslintrc.json js/*.js`
2. Smoke-Test: `node tools/smoke.mjs <repo>` → «OK – keine Fehler»
3. Nach Modell-/Lackierungsänderungen: `node tools/mkthumbs.mjs <repo>`
4. NOTES.md-Eintrag, News (`<h3>` + `<ul class="news">` vor der letzten Version) und «Version X · Dezember 2026» in index.html, PLAN.md abhaken
5. Commit mit Co-Authored-By-Trailer, `git push origin HEAD:main`
6. Spiel-Artifact e3615a1f-7860-4277-b4c4-84ea1ba2abea mit den geänderten Dateien aktualisieren
7. Offline-Datei: Worktree von HEAD, `node tools/build_offline.mjs <worktree> "Swiss Sky.html"`, Test `python3 tools/offtest.py` (Pfade im Skript anpassen) muss `"state":"fly"` zeigen; Datei + Vorher/Nachher-Bilder an Luis
Testhilfen: tools/ftest.mjs (Flugphysik), rottest.mjs (Start), standtest.mjs (Bremse), jobtest.mjs, winchtest.mjs, towtest.mjs, sionshot.mjs (Screenshot/Kamera/Raycast), acview.mjs (Modell ohne Welt, schnell), gameshot.mjs (Bilder im Spiel), shots2.mjs (Flugzeug aus fester Kamera), livgal3.mjs (Lackierungs-Galerie), tools/dev/anflug/ (Anflug-Analyse, flytest_autoland.js).
