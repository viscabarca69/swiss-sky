# Swiss Sky – Arbeitsliste Version 17 (24.12.2026)

Luis: «neue Liste, die das Spiel auf ein neues Level hebt, grafisch und inhaltlich», «Cockpits nicht sehr übersichtlich und schön, viel realer», «alles soll noch echter wirken», «Starts wirken immer noch unnatürlich». Ersetzt die offenen Punkte der früheren Liste (alte Nummer in Klammern). [ ] offen, [~] teilweise, [x] erledigt.

## A. Zuerst fertig machen (läuft schon)
1. [x] (16.24) Ringe im Anflug gerade zur Piste (gebaut, kommt mit 16.24) (früher 69)
2. [x] (16.24: js/anordnen.js, in 6 Fenstergrössen geprüft) Anzeigen ordnen sich selbst an, nichts überlappt mehr (gebaut, kommt mit 16.24) (früher 70)
3. [x] (16.24) Schatten: Räder und tiefe Flügel werfen richtige Schatten, nicht mehr körnig, nicht mehr blau (gebaut, kommt mit 16.24) (früher 71)
4. [x] (16.24) Titlis: Winglet weich gebogen (früher 71)
5. [x] (16.24: höchstens 7 cm für einen kurzen Moment bei der L-380, sonst höchstens 2 cm) Räder berühren keine Klappen mehr: L-330neo, L-340, L-340 Stretch, L-350, L-747, L-380; dazu F/L-18 nachrechnen (früher 72)
6. [x] (16.24: 3 verschoben, 1 weggelassen, 0 von 126 in Gebäuden; dazu keine unsichtbaren Häuser mehr auf dem Vorfeld in Genf) Keine abgestellten Flugzeuge in Gebäuden (Genf 2, Emmen 2) (früher 73)
44. [x] (16.25: aus 5 Fotos gemeinsam vermessen, Maske auf 1–4 cm genau; Glas mit Innenraum) (Luis 24.12., per Sprache) L-321neo: Cockpitscheiben und Maske stimmen noch nicht mit dem Foto überein («so genau wie bei den anderen Flugzeugen») – L-320neo gleich mit

## B. Flüssig und schnell
7. [x] (16.25: js/flug.js, data/ck/flug.bin; Nachladen im Test 37 → 24 s) Ruckeln beim Laden: Flugzeuge fertig berechnet mitliefern statt bei jedem Start bauen (rund 15 s Rechenzeit) (früher 65)
8. [x] (16.25: Rechenzeit pro Bild (ohne Grafikkarte) im schnellen Tiefflug 10,5 ms, Anzeigen höchstens 30-mal je Sekunde) Wald und Häuser entlasten den Prozessor (heute bis 33 ms pro Bild) (früher 65)
9. [x] (16.25: letztes Cockpit wird ganz freigegeben, Rohdaten der Häuser und Gelände-Hilfsfelder weg) Speicher aufräumen beim Flugzeugwechsel (Test: Absturz nach mehreren Wechseln) (neu)
10. [~] Messflug auf dem Laptop (Luis), danach Nachbessern (früher 11)

## C. Cockpits wie echt
11. [x] (16.26: js/ck/f18.js, tools/cockpit/f18neu.py) F/L-18: Cockpit ganz neu nach Fotos der Schweizer F/A-18 (früher 67)
12. [x] (16.26: Tab oder Doppelklick = nah ran; Seitenblicke in allen grossen Flugzeugen) Übersicht: bessere Sitzposition und engerer Blick, Bildschirme gross genug zum Lesen, mit einer Taste nah an ein Instrument und zurück (neu)
13. [x] (16.26: Verdeckung fein gerechnet, verdeckte Ecken übernehmen das Licht der Nachbarn (ckpack.py)) Schwarze Keile und Dreiecke weg (Säntis, Porter, Feuervogel, Föhn), Verdeckung fein gerechnet (früher 66)
14. [x] (16.26: Leder, Stoff, Kunststoff, Metall, Nähte, Nieten, Schrauben, Glas mit Spiegelung) Echte Materialien: Leder, Stoff, Kunststoff, Metall, Kratzer und Abnutzung, Glas mit Spiegelung (neu)
15. [x] (16.26: alle 18 bei Tag angesehen, Stichproben bei Nacht) Schrift überall scharf, alle 18 Cockpits einzeln geprüft (früher 66)
16. [x] (16.26: Titlis mit vier Bildschirmen, alle fünf Cockpits neu gebaut) Titlis mit grossen Bildschirmen wie der echte NGX; Säntis, Feuervogel, Porter und Föhn mit mehr Einzelheiten (früher 66)
17. [x] (16.26: L-330neo mit eigenem Cockpit; L-320neo und L-321neo teilen sich wie in echt eines) L-330neo und L-320/L-321neo mit eigenem, passendem Cockpit statt demselben (früher 66)
18. [x] (16.26: Sonne wandert mit, Schrift hinterleuchtet, Helligkeit stufenlos, Bildschirme spiegeln in der Scheibe) Licht im Cockpit: Sonne wandert über das Brett, Nachtbeleuchtung stufenlos, Bildschirme spiegeln sich nachts in der Scheibe (früher 66)
19. [x] (16.26: js/bild.js) Regentropfen und Scheibenwischer auf der Frontscheibe, im Winter Eis am Rand (neu)

## D. Starts und Landungen
20. [x] (16.26: zuerst rund 40 %, dann Startschub) Triebwerke laufen wie echt hoch: zuerst mittlere Leistung, dann Startschub (neu)
21. [x] (16.26: gemessen bis zum Abheben: L-320neo 31 s, L-350 32 s, L-380 33 s, Föhn 30 s) Normaler Start mit reduziertem Schub statt Vollgas, Gewicht spürbar (30–35 s statt 18 s bei der L-320neo) (neu)
22. [x] (16.26: höchstens 3,1°/s bei den Jets, danach hält das Flugzeug die Fluglage) Abheben mit rund 3° pro Sekunde, Nase wird weich gehalten, normale Steigrate (neu)
23. [x] (16.26: gearfx.js rollen()) Rollgefühl: Fugen und Rillen der Piste hör- und spürbar, Rumpeln wird mit dem Tempo stärker und hört beim Abheben auf (neu)
24. [x] (16.26: js/biegung.js, samt Positionslichtern) Flügel biegen sich beim Abheben nach oben und wippen in Böen (neu)
25. [x] (16.26: thrust set, 100 knots, V1, rotate, positive rate, gear up, climb thrust, flaps up) Ansagen und Ablauf: «V1», «Rotate», Fahrwerk ein, Schub zurück, Klappen ein (neu)
26. [x] (16.29: gemessen mit 7 Flugzeugen, Abfanghilfe, Sinkrate beim Aufsetzen 0,8–2,7 m/s) (16.26: Gischt, Bremsen, Aufsetzen gebaut; Abfangen noch nachmessen) Landung gleich gründlich: Abfangen, Aufsetzen, Bremsen, Schubumkehr mit Gischt auf nasser Piste (neu)

## E. Welt und Licht
27. [x] (16.28: Jahreszeiten angesehen, Blätter ohne schwarze Ränder, kahle Bäume mit Schnee) (16.26: nahe Bäume mit Zweigen und Blättern (js/baeume.js); Jahreszeiten noch ansehen) Bäume neu: echte Baumbilder statt eckiger Körper, Laub und Nadel, vier Jahreszeiten (früher 68)
28. [x] (16.30: Fassaden, Türme, Brücken, Markierungen, Hallen) (16.28: Fassaden, Vorfeld belebt; Fluggastbrücken und die einzelnen Plätze unter Punkt 55) Flughäfen echt: Terminals, Hallen, Tower, Fluggastbrücken, passende Fassaden (früher 68, 73)
29. [x] (16.28: js/fahrzeuge.js, js/vorfeld.js) Bodenfahrzeuge richtig modelliert: Tankwagen, Schlepper, Gepäckwagen, Bus (früher 68)
30. [x] (16.28: js/belag.js, js/gras.js) Piste und Boden aus der Nähe: Asphalt mit Rissen und Gummispuren, Gras mit Halmen, Lichter statt Flecken im Luftbild (neu)
31. [x] (16.28: js/spiegel.js, Pfützen, Schneetreiben, Schneewälle) Nasse Piste mit Spiegelung, Pfützen, Gischt; Schneetreiben und geräumte Ränder (neu)
32. [x] (16.28: Talnebel, Alpenglühen, Dämmerungslicht) Morgen- und Abendlicht: goldenes Licht, Talnebel, Alpenglühen (neu)
33. [~] (Nachtrag 25.12.: Wächten fehlen) (16.28: js/felsbild.js, Gletscherspalten, Schnee auf Bändern; Wächten nicht gebaut) Berge aus der Nähe: Felsstruktur, Gletscherspalten, Wächten (neu)
34. [x] (16.28: js/dorf.js) Dörfer: verschiedene Dächer, Balkone, Gärten, Autos auf den Strassen (neu)

## F. Neuer Inhalt (Ideen Claude)
35. [~] (Nachtrag 25.12.: die neun Prüfungsflüge nur gestartet, nicht zu Ende geflogen) (16.30: js/geschichte.js, neun Kapitel) Karriere mit Geschichte: vom Segelflieger zum L-380-Captain, in Kapiteln mit Prüfungsflügen (neu)
36. [~] (Nachtrag 25.12.: Einwinker fehlt noch) (16.30: js/abfertigung.js) Lebendiger Flughafen: Einsteigen, Betanken, Beladen, Einwinker, Enteisen im Winter (neu)
37. [x] (16.30: js/passagiere.js) Passagiere: Zufriedenheit aus Pünktlichkeit, Turbulenzen und Landung, Kommentare nach dem Flug (neu)
38. [~] (Nachtrag 25.12.: «Fahrzeug auf der Piste» und Triebwerksausfall im Helikopter noch nie im Spiel ausgelöst) (16.30: js/lagen.js, sieben Lagen) Unerwartete Lagen: Vogelschlag, kranker Passagier, Durchstarten, Ausweichflughafen – mit echter Checkliste (neu)
39. [~] (Nachtrag 25.12.: Rettung aus der Wand noch nicht zu Ende gespielt) (16.30: Lawine am Titlis, Kletterer in der Wand) Rega-Einsätze mit Seilwinde, Lawinensuche bei Nacht (neu)
40. [~] (Nachtrag 25.12.: nur die erste von sieben Figuren getestet, Jurynoten nie gesehen) (16.30: js/show.js) Flugshow mit Formation: Patrouille Suisse mit Rauch, Noten von der Jury (neu)
41. [x] (16.30: js/film.js) Filmmodus: das Spiel schneidet aus dem Flug automatisch einen kurzen Clip zum Teilen (neu)
42. [x] (16.30: js/album.js, 48 Orte) Entdecker-Album: Gipfel, Schlösser, Stauseen und Pässe sammeln, mit kurzem Text dazu (neu)
46. [x] (16.28 Aussenmodell, 16.29 Klang und Flugverhalten) (16.28: Aussenmodell js/helis.js; Cockpit, Klang und Flugverhalten folgen) (Luis 25.12.: «generelle Überarbeitung des Helikopters, der ist scheisse») Rega-Helikopter H145 von Grund auf: Aussenmodell nach Fotos (ref/h145), Rotor, Kufen, Türen, Lackierung, Kabine, Klang und Flugverhalten (Schweben, Autorotation)
49. [x] (16.29) (Luis 25.12.: «dieselben Details wie bei allen anderen Flugzeugen, auch beim Helikopter») gilt für 46, 47 und 48: Cockpit, Fahrwerk, Lichter, Vorschaubild, Lackierungen, Checkliste, Klang
50. [x] (16.31: alle Bilder neu, tools/sat rechnet die Kacheln selbst aus SWISSIMAGE-Originaldaten) (Luis 25.12.) Neue Screenshots über den Browser: echte Satellitenbilder und Grafik «Ultra»
47. [~] (Nachtrag 25.12.: fliegt mit dem Cockpit des H145) (16.29: E-160 (js/helis.js)) (Luis 25.12.: «noch einen richtig edlen Helikopter») Neuer VIP-Helikopter; Vorschlag Claude: nach Vorbild Airbus ACH160 (Biplan-Leitwerk, geschwungene Blue-Edge-Rotorblätter, Fenestron), dunkle Lackierung, Lederkabine
48. [~] (Nachtrag 25.12.: fliegt mit dem Cockpit des Titlis) (16.29: M-24 (js/m24.js)) (Luis 25.12.: «einen geilen Privatjet») Neuer Privatjet; Vorschlag Claude: nach Vorbild Pilatus PC-24 (Schweizer Jet, landet auch auf kurzen Pisten und Gras), eigenes Cockpit, Lederkabine. Luis 25.12.: «48 ja, aber die geilste und edelste Version, die du davon findest» → PC-24 in der edelsten Lackierung und Ausstattung
51. [x] (16.29: js/ton.js, tools/ton.py, 130 Aufnahmen) (Luis 25.12.: «der Sound des Spiels soll auch noch einmal deutlich besser werden») Klang nochmals deutlich besser: alle Flugzeuge, Cockpit innen/aussen, Rollen, Aufsetzen, Wetter, Umgebung
52. [x] (16.29: eigener Regler, Autoland geprüft in Emmen, Sion, Payerne) (Luis 25.12.: «der Autopilot beim FL18 ist scheisse») Autopilot der F/L-18 überarbeiten: Steigen, Kurven, Tempo, Anflug und Landung
53. [x] (16.28: js/leistung.js) (Luis 25.12.: «die Grafik stellt sich automatisch immer auf schlecht») Automatische Anpassung sanfter und abschaltbar
54. [x] (16.29: Lage halten beim Loslassen, neue Klappenwerte) (Luis 25.12.: «Handling auch nicht super») Flugverhalten der F/L-18: Rollen, Ziehen, Trimmen, Tempo, Langsamflug und Landung
55. [~] (Nachtrag 25.12.: war falsch als erledigt abgehakt. 16 von 19 Plätzen angeschaut, davon nur Buochs mit Satellitenbild. Reichenbach: Fluss läuft über Vorfeld und Pistenende. Raron, Hausen, Altenrhein fehlen. Thunersee: dunkler Hügel im Wasser) (16.31: alle 19 Plätze angeschaut, auch mit Satellitenbild; Flutlicht) (16.30: Brücken, Fassaden, Türme, Rollleitlinien, Standnummern überall; alle 19 Plätze angeschaut (Bilder), Luftbild fehlt noch in Buochs, Alpnach, Interlaken, Meiringen, Samedan, Payerne, Birrfeld) (Luis 25.12.) Alle Flughäfen einzeln anschauen und perfektionieren: Pisten, Rollwege, Gebäude, Gates, Lichter, abgestellte Flugzeuge, Umgebung, Ufer
56. [x] (16.28) (Luis 25.12., Screenshot) F/L-18: Klappenanzeige «undefined»
57. [x] (16.29: js/heli.js neu, js/heliap.js) (Luis 25.12.: «und auch Helikopter Handling») Flugverhalten der Helikopter: Schweben, Übergang, Kurven, Landen, Autorotation, Steuerung per Tastatur und Maus
43. [ ] Vollbild fürs Handy (erst auf «jetzt machen») (früher 63)

## G. Neu von Luis
45. [x] (16.28: js/triebwerk.js) (Luis 24.12., Bild ref/luis-bugs/2026-12-24-triebwerke-l320neo.jpg: «meine ich es nur oder sehen die Triebwerke ein bisschen komisch aus?») Triebwerke wie echt: Einlaufring breit und silbern poliert, einzelne gebogene Schaufeln sichtbar, Kegel stumpf und weiter hinten, Verkleidung bauchig und hinten schmaler, Pylon sichtbar. Zuerst L-320neo/L-321neo (Fotos ref/l320, ref/l321), dann alle Jets prüfen

---

# Frühere Liste (Punkte 1–73, 18.–24.12.2026)

Offene Punkte 1–55. In Klammern die frühere Nummer; Verweise auf andere Punkte im Text meinen noch die früheren Nummern. Erledigtes steht unten mit den früheren Nummern. Start erst auf Luis' Signal.

## A. Flugzeuge
1. [x] (15.33: Facetten, Chromschrift (A, von Luis gewählt), alles schwarz) (früher 28aq) (Luis 18.12., Bild ref/luis-bugs/2026-12-18-nachtschwarz-titlis.png) Lackierung «Nachtschwarz» soll viel edler aussehen: Facetten aus verschiedenen Schwarz- und Anthrazittönen auf Leitwerk und Heck (Muster wie «Facetten», teils matt, teils glänzend) statt des grossen Edelweiss, das über die Finnenkante gezerrt und zerrissen wirkt. Titlis: Flügel, Höhenleitwerk, Winglets, Spinner, Auspuff und Bauchflossen sind noch weiss → schwarz (beim L-320 sind Flügel schon schwarz, Zeile dkL in aircraft.js). Alle Flugzeuge in Nachtschwarz durchsehen. Schrift (Luis 18.12.: «die weisse Schrift stört auch, es soll cooler aussehen»): kein Weiss mehr – Schriftzug, Signet, Kennung und Zierlinie dunkel Ton in Ton (glänzendes Schwarz auf mattem Schwarz bzw. dunkles Chrom/Anthrazit), nur bei Licht sichtbar; zwei, drei Varianten als Bild zeigen und Luis wählen lassen
    Ziel: Klappen aus der echten Haut geschnitten, an der echten Scharnierkante, bündig geschlossen; Schacht mit Wänden, Spanten und Leitungen; Referenzfotos je Flugzeug in ref/; Prüfung je Flugzeug in 8 Stellungen von unten, vorne und der Seite
2. [x] (15.34 Fenster, Chromhaube, Auspuff; 15.35 Winglets, Propellerspitzen (Nase ist beim Modell schon 1:1)) (früher 28an) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-titlis-seite.png) Titlis (PC-12) so elegant machen wie der echte PC-12 NGX auf Luis' Vorlagefoto (liegt nicht im Repo, Herkunft/Lizenz unbekannt; Kennung darauf unleserlich, also Form mit echten Pilatus-Fotos abgleichen). Unterschiede: Nase schlanker und länger auslaufend mit Lufteinlauf unter dem Spinner; Spinner Metall; Cockpitfenster flach und fliessend mit schmalem Rahmen statt zwei schwarzer Blöcke; Kabinenfenster kleiner, dunkles Glas statt blauer Kissen; Winglets lang und geschwungen; Landeklappen-Verkleidungen unter dem Flügel; Leitwerk mit weichem Übergang; Propeller 5 Blätter mit hellen Spitzen; Lack glänzend mit Spiegelung. Bugfahrwerktor ist heute eine abstehende weisse Platte
3. [x] (15.34) (früher 28am) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-foehn-front.png) Föhn (Jumbolino) von vorne: Cockpitfenster und Triebwerke sehen komisch aus. Fenster: wirken wie eine dicke schwarze Brille, Seitenfenster mit hellem Kern statt Glas. Triebwerke: hängen an langen, dünnen Pylonen weit unter dem Flügel, Einlauf wie ein schwarzes Loch mit grosser weisser Kugel, keine Schaufeln. Mit Frontfotos des Avro RJ100 abgleichen (Fensterteilung, Gondelgrösse, Pylonhöhe, Fan). Zweiter Screenshot (ref/luis-bugs/2026-12-17-foehn-seite.png, im Flug, ohne Text von Luis): grauer, kantiger Fleck seitlich am Rumpf beim Hauptfahrwerk – vermutlich Fahrwerktor oder Schacht (28z, js/fahrwerk.js), Tor muss eingefahren bündig und in Rumpffarbe sein; Triebwerke hinten mit grossem schwarzem Kegel prüfen
4. [x] (15.33 Bugschacht, 15.34 Scheinwerfer) (früher 28ak) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-a350-bugschacht.png) L-350: olivgrüne Teile ragen links und rechts aus der Nase, vermutlich die Wände des Bugfahrwerkschachts (seit 15.28, js/fahrwerk.js) – Schacht schmaler bzw. an die Rumpfform anpassen; alle Flugzeuge von vorne und von der Seite prüfen. Dazu: Scheinwerfer am Bugfahrwerk sind flache weisse Scheiben, die frei zu schweben scheinen
5. [x] (15.33: Klappennase, Weg nach Klappentiefe; 15 Flugzeuge in Stufe 0, 1 und voll von oben, hinten und unten geprüft) (früher 28ag) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-a380-klappenspalt.png) L-380: bei ausgefahrenen Klappen klafft zwischen Flügel und Klappe ein breiter schwarzer Spalt. In echt nur ein schmaler Schlitz – Klappe näher an die Flügelhinterkante, Klappenkasten innen hell statt schwarz; andere Airliner mitprüfen. Auch L-747 (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-b747-klappen.png): Klappen wirken wie abgesetzte Platten – Spalt am äusseren Klappenfeld, Stufe zwischen innerer und äusserer Klappe, offene Enden; Vorbild 747-8: innen Doppelspalt-, aussen Einfachspaltklappen, dicht an der Hinterkante. Auch L-330neo (Luis 18.12., Screenshot ref/luis-bugs/2026-12-18-l339-klappen.png, vermutlich L-330neo): an der äusseren Klappe sieht man durch einen breiten Spalt bis auf die Landschaft, die Klappe hängt nur an den Schienen; Stufe zur inneren Klappe; dunkle Striche und Löcher an der Flügelvorderkante prüfen. ABNAHME (Luis 18.12.): nach dem Beheben die Klappen bei ALLEN Flugzeugen prüfen – jede Klappenstufe, von oben, hinten und unten, mit Bildern
6. [x] (15.35: höchstens 1,4 cm) (früher 28ah) (Befund Claude 17.12.) Räder sinken bei der Landung kurz ein: Alpina 10 cm, Segler 8 cm, Säntis 6 cm (tools/dev/raeder.js)
54. [x] (15.34: wingletGeo ab x 30,3) (Luis 18.12., Screenshot ref/luis-bugs/2026-12-18-l339-winglets.png) L-330neo: Winglets sehen komisch aus – gerade, kantige Platten mit hartem Knick, stehen wie angesteckt auf dem Flügelende. In echt läuft der Flügel beim A330neo in einer weichen, durchgehenden Kurve nach oben und hinten aus (Form ähnlich A350). Mit Fotos in ref/ abgleichen, Übergang rund, Spitze schmal nach hinten gezogen, auch von hinten prüfen
56. [x] (15.43: alle 15 Flugzeuge in 14 Stellungen von oben gemessen (tools/dev/durchstich.js); vorher bis 0,7 m² je Seite sichtbar, jetzt höchstens 51 cm²) (Luis 23.12., Screenshot ref/luis-bugs/2026-12-23-fahrwerk-durch-fluegel.png) L-320 von hinten: Fahrwerksteile stechen oben durch den Flügel. Alle Flugzeuge auf solche Durchdringungen prüfen (Räder, Beine, Klappen; ausgefahren, unterwegs, eingefahren) und beheben
7. [x] (15.47: eigene Stimme je Typ, künstlich erzeugt statt Aufnahmen; Töne gemessen mit tools/dev/klang.mjs, Höreindruck muss Luis beurteilen) (früher 54) Klang pro Flugzeug: Triebwerke/Propeller, Wind, Aufsetzen, Rollen – (Luis 17.12.: Flugzeuggeräusche sollen echter klingen; freie Aufnahmen mit GPL-verträglicher Lizenz prüfen)
8. [x] (15.52: Porter P-6, Mission p1 Petersgrat mit Kufen) (früher 48) Gletscherlandung auf Schnee im Hochgebirge (z. B. Petersgrat) + Pilatus PC-6 Porter als neues Flugzeug
9. [x] (15.52: Ju-52, Mission p2) (früher 49) Ju 52 als Oldtimer für Alpen-Rundflüge
10. [x] (15.46: Kamera 5, nur Jets mit Kabine) (früher 52) Passagier-Kamera (Blick aus dem Kabinenfenster)

## B. Leistung und Technik
11. [→ neu 10] (15.32: Auflösung nach Bildrate, Gelände-Sparmodus; 15.39: Stadthäuser nach Grösse und Entfernung, Messflug; 15.42: Luftbild feinste Ebene zuerst, matte Beleuchtung, Zeichnen von vorne nach hinten, tiefere Auflösungsstufe unter 11 FPS – im Software-Renderer kein messbarer Gewinn (1665 → 1719 ms, Streuung ±100). Wartet auf Luis' Messflug), Messflug prüft jeden Teil einzeln. Wartet auf Luis' Messflug) (früher 28aj) DRINGEND (gleicher Screenshot): nur 9 FPS bei Stufe 10 (alle automatischen Sparstufen schon aktiv), 657 Zeichenaufrufe, 2,22 Mio Dreiecke, L-747 auf 9500 ft bei Zürich. Grafikkarte ist vermutlich die Grenze (hier nicht messbar): Geländeshader, Wolken, Auflösung einzeln abschalten und bei Luis messen; siehe auch 16 und 47
12. [x] (15.53: Ziel erreicht, Blick nach vorne samt Schatten: Gate 599, Piste 16 537, Piste 28 561, Anflug 14 422, Rollhalt 453, Stadt 364, Genf 493, Bern 426) (früher 16) Leistung: Zeichenaufrufe Zürich ~1400 → < 600
13. [x] (15.44: 71 → 28 s im Test (25 Mbit/s: 88 → 41 s), 97 → 60 MB bis zum Menü; Häuser, Parkflugzeuge und Verkehrsmodelle nach dem Start) (Luis 23.12.: «GitHub lädt extrem langsam» – beim ersten Besuch werden rund 105 MB Kartendaten geladen, danach kommen sie aus dem Browser-Speicher; Ziel: zuerst nur das Nötige, Rest im Hintergrund, kleinere Dateien) (früher 46) Schnellerer Start (heute 1–2 min): Startansicht mit Ladebalken, Gebiete nachladen
14. [x] (15.46: sPre in den Optionen) (früher 47) Grafik-Voreinstellungen «Laptop / Normal / Ultra»
15. [x] (15.49: Service Worker und Manifest, offline geprüft (Server abgeschaltet, Start in 24 s); Installation auf echtem Gerät noch nicht geprüft. Offline-Datei bleibt vorerst) (früher 44) Als App installierbar über den GitHub-Link (Desktop-Symbol, offline) – ersetzt die Offline-Datei
16. [x] (15.46: sExp/sImp in den Optionen) (früher 45) Speicherstand Export/Import zwischen Offline-Datei und GitHub
17. [x] (15.48: Achsen und Knöpfe frei zuordnen, je Gerät gespeichert; mit nachgestelltem Joystick geprüft, nicht mit echtem) (früher 33) Gamepad/Joystick (Xbox-Controller), Tasten frei belegbar

## C. Landschaft
18. [x] (15.36: brauner Wald laut Walddaten sommergrün; geprüft mit künstlich braunen Aufnahmen in Emmen, echte swisstopo-Kacheln im Spiel noch von Luis anschauen lassen) (früher 28ai) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-farben-9fps.png) Krasse Farbunterschiede im Luftbild: braune Wälder neben sattgrünen. Vermutung: swisstopo-Aufnahmen aus verschiedenen Jahreszeiten (laubfrei/Sommer). Ziel: Farben angleichen – Kacheln grossräumig auf einen gemeinsamen Farbton ziehen, braune Wälder über die Walddaten im Sommer grün einfärben
19. [x] (15.36: Kronen +28 %, Hanglicht je Baum, Boden heller, Felswände frei; gleich viele Dreiecke) (früher 28ap) (Luis 17.12.: «jetzt zu viele Bäume?», Screenshot ref/luis-bugs/2026-12-17-baeume-hang.png, FV-515 am Seeufer bei Buochs) Wald am Hang wirkt unecht: einzelne helle Kugeln und Kegel mit grossen Lücken auf fast schwarzem Boden. Prüfen, ob dort wirklich Wald ist (Walddaten/Luftbild). Ziel: geschlossenes Kronendach statt Einzelbäume (dichter bzw. grössere Kronen, Baumgruppen), Baumfarbe und Waldboden aneinander angleichen, Hang im Schatten aufhellen, an Felswänden keine Bäume; Leistung beachten (28aj)
20. [x] (15.36: alte gerade Seile entfernt, OSM-Bahnen bleiben, Kabinen neu; magenta Linie nicht untersucht) (früher 28al) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-seilbahnen.png, Anflug Buochs) Seilbahnen sehen unecht aus: aus Kilometern Entfernung dicke, schwarze, schnurgerade Striche vom Gipfel ins Tal, ohne sichtbare Stützen. Ziel: dünne Seile, die mit der Distanz verblassen, Durchhang, Stützen, echter Verlauf und echte Stationen; gehört zu 36. Nebenbei prüfen: magenta Anfluglinie verschwindet rechts im Bild teilweise im Hang
21. [x] (15.37: Spiegelung clipBias, Überblendung, Reihenfolge vor den Wolken, Tiefenversatz, Wellen in der Ferne geglättet) (früher 12) Seen «spinnen» manchmal (Wasserfläche flackert/springt) – Ursache suchen
22. [x] (15.37: shoreFix hebt 30-m-Knoten unter Gebäuden an (30 640 → 97 Gebäude im See, Rest und Häuser im Flussband weggelassen)) (früher 13) Häuser stehen teils im Wasser – Gebäude an Seeufern/Flüssen aussortieren
23. [x] (15.38: 80 Stellen in LFSB, LSZB, LSZA, LSZG, LSZR, LSGS von Hand markiert; auf Flugplätzen ohne mitgeliefertes Bild (swisstopo live) nicht möglich) (früher 14) Fotografierte Flugzeuge im Luftbild ausserhalb Zürich entfernen
24. [x] (15.38: Linien als Vektoren (mc.vec, hud.js mapLines), Breite nach Zoom, Seenamen ohne Überlappung) (früher 14b) Karte/Minikarte (Luis 15.12., Screenshot ref/luis-bugs/2026-12-15-karte.png): Flüsse viel zu dick, weisse Linien (Strassen) ergeben keinen Sinn. Lösung schon ausprobiert (world3d.js Kartenbild): Breiten in Metern statt pauschal 1,8·ls px (~650 m) – Flüsse R.w·1,6, Hauptstrassen 90 m dezent, Autobahnen 120 m orange mit dunklem Saum wie Landeskarte, Grenze 300/150 m
25. [x] (15.40: Waldbestände, Alpweiden, Felsrelief, weniger Fels auf bewaldeten Hängen; Streifen im Rauschen behoben) (früher 21) Berghänge: einförmig grün – Luftbild/Fels/Wald-Struktur auch an Hängen und in der Ferne
26. [x] (15.39: Körnung nahe der Kamera, kein Waldboden in der baumfreien Zone) (früher 23) (15.23 Piste selbst fertig, Umgebung offen) Piste und Umgebung: Asphalt mit Struktur, scharfe Markierungen, Luftbild neben der Piste nicht verschmiert
27. [x] (15.40: Höhendunst mit Farbstreuung, Schleierwolken, helleres Himmelslicht) (früher 24) Himmel und Tiefe: Dunst nach Distanz, Wolken, weicheres Licht
28. [x] (15.41: scharfes Live-Luftbild; 15.42: swissBUILDINGS3D für die ganze Region, 13 070 Gebäude) für Oftringen, Rothrist, Aarburg, Brittnau fehlen – data.geo.admin.ch ist aus der Arbeitsumgebung nicht erreichbar, Häuser dort weiterhin nach OSM-Grundriss) (früher 10) Zürich-Behandlung Region Zofingen (Zofingen, Strengelbach, Oftringen, Rothrist, Aarburg, Brittnau; volle Auflösung + swissBUILDINGS3D)
29. [x] (15.41: Live-Luftbild 0,5 m/px über 2 × 2 km statt mitgelieferter Bilder (Dateigrenze 512)) (früher 11) 20 Stadtzentren halbe Auflösung: Basel, Bern, Genf, Lausanne, Luzern, St. Gallen, Winterthur, Lugano, Biel, Thun, Aarau, Olten, Baden, Zug, Schaffhausen, Chur, Freiburg, Neuenburg, Sitten, Solothurn
30. [x] (15.45: Schnee auf den Ästen statt Einheitsweiss, Waldboden dunkel, graue Flächen im Luftbild geräumt; Schnee auf Bergen, Dächern, Feldern und geräumte Pisten gab es schon) (früher 34) Winter: Schnee auf Bergen/Dächern/Feldern je Jahreszeit, geräumte Pisten
31. [x] (15.46: Fahrplan-Schiffe auf 12 Seen (Weg per A* über das Wasser), Wellen und Schaumkronen nach Wind; Spiegelung gab es schon bei «Ultra») (früher 35) Seen: Wellen, Spiegelung, Kursschiffe (Vierwaldstättersee, Genfersee)
32. [x] (schon vorhanden: Züge auf den echten Gleisen, Seilbahnen mit Kabeln als Hindernis (geprüft 15.47)) (früher 36) Bahnen: SBB-Züge, Seilbahnen/Gondeln (Titlis, Jungfrau) mit Kabeln als Hindernis
33. [x] (15.47: Grande Dixence mit See; Jet d’eau, Kapellbrücke und Sphinx waren schon da) (früher 37) Wahrzeichen 3D: Jet d'eau, Kapellbrücke, Sphinx Jungfraujoch, Grande Dixence
34. [x] (15.50: Strassenlampen, Farben je Quartier; Lichter werden am Tag nicht mehr gezeichnet) (früher 38) Städte bei Nacht: echte Lichtteppiche

## D. Fliegen und Flughafen
35. [x] (schon vorhanden: Echtwetter, Böen, Föhn mit Leewirbeln, Gewitter, Nebelmeer (geprüft 15.48)) (früher 29) Echtes Wetter: Wind, Böen, Föhn-Turbulenzen, Gewitter, Hochnebel im Mittelland – optional aktuelles Schweizer Wetter
36. [x] (15.48: Wetter CAT III; ILS-Anzeige und Autoland gab es schon) (früher 30) ILS-Anflug mit Gleitpfad, Landung bei Nebel (CAT III)
37. [x] (15.48: Bewertung gab es schon, neu «Landung ansehen») (früher 31) Landebewertung mit Wiederholung (Sinkrate, Mittellinie, Punkte, Replay mit Filmkameras)
38. [x] (15.48) (früher 31b) Wiederholungsmenü überarbeiten (Luis 15.12.) – zusammen mit 31 (Replay)
39. [x] (15.49: Andockhilfe; Pushback und Linie zum Standplatz gab es schon) (Pushback und Linie zum Standplatz gab es schon. Fehlt: Andockhilfe am Gate) (früher 32) Bodenbetrieb: Pushback, «Follow me»-Linien zum Gate, Andocken
40. [x] (15.51: Flugplan je Tag ausgewürfelt (keine echten Flugdaten), für alle 7 Linienflughäfen) (früher 57) KI-Verkehr nach Fahrplan in Zürich und Genf
55. [x] (15.32: nachgestellt (9 von 30 Anflügen unter 150 m) und behoben (0 von 30)) WICHTIG (Luis 18.12., Mission «Lugano: Anflug zwischen den Bergen», Titlis): trotz «Landung frei» flog ein anderes Flugzeug in Luis hinein, ein zweites wollte auch landen. Befund (Code gelesen, noch nicht nachgestellt), js/traffic.js: KI-Verkehr beachtet die Freigabe des Spielers nicht. playerOn() erkennt ihn nur auf der verlängerten Pistenachse (±120 m) – beim gebogenen Anflug auf Lugano nie; Anflüge starten weiter (spawnArr, bis 2 je Platz, dazu spawnGA), und 'goaround' wird nur ausgelöst, wenn der Spieler schon am Boden ist. Ziel: ab Freigabe bzw. im Anflug (unter ca. 10 km) gehört die Piste dem Spieler: keine neuen Anflüge/Starts, KI im Endanflug vor ihm landet oder startet früh durch, hinter ihm hält Abstand; KI weicht dem Spieler in der Luft immer aus; gilt auch für Missionen (dort Verkehr am Zielplatz ganz aus). Test: alle Anflug-Missionen
41. [x] (15.47: Ansagen waren schon da, neu wahlweise Schweizerdeutsch) (früher 53) Kabinen-Ansagen (Begrüssung, Sinkflug, Landung), auf Wunsch Schweizerdeutsch
42. [x] (15.52: Höreindruck muss Luis beurteilen) (früher 58) Funk-Stimmen als vorgefertigte Sprachaufnahmen mit Funkeffekt (rauschig, gefiltert, Klick am Anfang/Ende): feste Sätze im Voraus erzeugt, variable Teile (Pisten, Höhen, Rufzeichen) aus einzelnen Wörtern zusammengesetzt; offline, in jedem Browser gleich, Tower und Pilot verschiedene Stimmen
43. [x] (15.49: Standard Englisch) (früher 59) Funk auf Englisch wie in echt (Einstellung, Standard Englisch; Deutsch weiter wählbar)

## E. Missionen und Karriere
44. [x] (15.35: jeder See, freier Flug mit Waldbränden, Lektion l11) (früher 28ao) (Luis 17.12.: «ich weiss nicht, wie Wasser schöpfen») Feuervogel FV-515: Schöpfen geht heute nur in Missionen (Ziel type 'scoop', main.js ~1377), im freien Flug gar nicht, und ist nirgends erklärt. Ziel: im freien Flug auf jedem grossen See schöpfen und überall abwerfen; Schritt-für-Schritt-Hinweise beim Anflug auf einen See (Fahrwerk ein, Tempo, Sinkrate, Tankanzeige in %), Anzeige Tank voll/leer, Lektion in der Flugschule; gehört zu 40 und 56
45. [x] (15.39: 1–5 Brandherde, Übergreifen, Punkte, Rekord, Lohn) (früher 40) Löscheinsätze FV-515: Wasser aus dem See, Waldbrände
46. [x] (schon vorhanden: 6 Rega-Einsätze, die meisten im Gebirge (geprüft 15.48)) (früher 39) Rega-Rettungen im Gebirge
47. [x] (schon vorhanden: 3 Rennen mit Bestzeit und Geisterflugzeug (geprüft 15.48)) (früher 42) Rennen durch Tore in Alpentälern (Bestzeiten)
48. [x] (15.48) (früher 55) Wochen-Challenge: jede Woche eine schwierige Landung (z. B. Lugano Seitenwind) mit Bestenliste auf dem Gerät
49. [x] (15.50: drei Lektionen; Kunstflug-Lektion vom Testprogramm vollständig geflogen, Bergflug und Nebel nur Start geprüft) (früher 56) Flugschule erweitern: Bergflug, Instrumentenflug, Kunstflug mit der F/L-18D
50. [x] (15.51) (früher 41) Eigene Airline aufbauen (LUIS Airlines: Flotte, Routen, Gewinn)
51. [x] (15.47) (früher 50) Rundflug-Führer: Namen von Gipfeln, Seen, Dörfern beim Überfliegen, optional mit Infos
52. [x] (schon vorhanden: Karriere → Logbuch mit Stunden, Flugplätzen und Streckenkarte (geprüft 15.46)) (früher 51) Logbuch: Flugstunden, besuchte Flugplätze, Karte aller Strecken
53. [x] (schon vorhanden: Taste K (geprüft 15.46)) (früher 43) Fotomodus

---

# Erledigt und Notizen (frühere Nummern)

Vorlagen: `ref/<typ>/` (Fotos, Quellen in `ref/QUELLEN.md`), Masse aus den Hersteller-PDFs (nicht im Repo, zu gross).
Ablauf: Runde für Runde, Luis schreibt jeweils nur «weiter».
**Überholt – Reihenfolge (Luis 17.12.): zuerst alle teilweise erledigten Punkte [~] fertig machen – 26 Autopilot, 27 Anflugplanung (mit 15), 18 Kanten/Flimmern, 22 Punkte an den Hängen –, danach wieder der Reihe nach: Rest E (20, 21, 23, 24) → D (16) → C Welt → F Neue Ideen.** Start erst auf Luis' Signal.
(Früher, 15.12.: A Flugzeuge mit B → 0 Dringend → E + D → C → F; A, B und 0 sind bis auf 26/27 fertig.)

## 0. DRINGEND (Luis 14.12.) – direkt nach den Flugzeugen
28e. [x] (15.22: Ursache war bakeModel: das color-Attribut (Verdeckung) wurde entfernt, vertexColors blieb an → schwarz) (Luis 17.12., Screenshot Zürich Gates) Im freien Flug sind alle abgestellten Flugzeuge schwarz. Ursache (Claude): parkTemplate() in main.js wandelt Lack-Materialien von Physical in Standard um und kopiert dabei onBeforeCompile nicht mit – die FG-Haut (fgSkinMat) liest die Lackierung aber im Shader aus der Rumpflage; ohne Shader greift die normale UV → dunkel. Lösung: onBeforeCompile + customProgramCacheKey mitkopieren. Im selben Bild: 5 FPS, Stufe 10 (→ 16 Leistung).
28f. [x] (15.22: Pylone aus dem echten Flügelschnitt, Gondel 22 cm höher; für alle FG-Jets) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-l339-triebwerk.png) L-330neo: Triebwerke schweben – Gondel hängt sichtbar unter dem Flügel, Pylon verbindet nicht (7e war für die L-340 Stretch korrigiert, L-330neo nochmals prüfen, Vergleich ref/l330/4_triebwerk*.jpg und 1_seite.jpg)
28g. [x] (15.22: Maske automatisch aus den Scheiben) (Luis 17.12.) L-320neo/L-321neo: Cockpitfenster stimmen nicht – Form der Scheiben und schwarze Maske nach ref/l320/5_nase.jpg (bzw. ref/l321/5_nase.jpg) nachbauen, wie bei der L-330neo (7d)
28h. [x] (15.22: Cockpit-Innenwand von aussen unsichtbar, Normalen an Nähten angeglichen) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-ring-hinter-cockpit.png, Jet von vorne auf der Piste) Sichtbarer Ring/Naht rund um den Rumpf hinter dem Cockpit – bei ALLEN Flugzeugen kontrollieren (Übergang Nase/Rumpf, Lackierkante, Normalen) und entfernen
28i. [x] (15.22) (Luis 17.12.) Fan-Schaufeln im Triebwerk: Farbe wirkt unecht – mit Fotos ref/<typ>/4_triebwerk*.jpg vergleichen (echte Fans: dunkles Titan-/Graumetall mit leichtem Glanz, Spinner meist silbern/schwarz mit Spirale), bei allen Jets
28j. [x] (15.24: Ablauf, Klappenform, Räder liegen über den Klappen) (Luis 17.12., nach 15.23: «Fahrwerke sehen meist immer noch blöd aus, vor allem beim Ein-/Ausfahren» → Bewegung von Klappen, Bein und Drehgestell neu) (15.22: Beinklappen nach Fotos, Schächte mit echter Tiefe) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-unten-fahrwerk-loecher.png, Grossraum-Zweistrahler von unten) Fahrwerke sehen schlecht aus (Klappen als Kästen, Beine/Räder) – mit ref/<typ>/6_fahrwerk.jpg vergleichen, bei allen Jets
28k. [x] (15.22: Löcher, Klappenschlitze und L-747-Spalt geschlossen) (Luis 17.12., gleicher Screenshot) Löcher in den Flügeln (von unten sichtbar) – bei allen FG-Jets suchen und schliessen
28l. [x] (15.22: eigene runde Düsen) (Luis 17.12.) F/L-18D: Triebwerke/Düsen sehen «cracked» aus (Facetten/Schattierung wie früher bei den FG-Jets, 7c) – glätten; auch von der Seite müssen die Triebwerke/Düsen rund wirken (nicht eckig, genug Segmente)
28m. [x] (15.25: 55 → 30 s im Test, Kartendaten bleiben im Browser) (Luis 17.12.) Das Spiel lädt wieder enorm lange – Ursache messen und beheben (gehört zu 46 «Schnellerer Start»)
28n. [x] (15.25: Startklappen gesetzt, Vr nach Vorbild; kein Rückschritt durch 15.17–15.19) (Luis 17.12.) Startgeschwindigkeiten sind viel höher als vorher – Abhebegeschwindigkeit je Flugzeug mit den echten V-Werten vergleichen (Verdacht: Änderungen 15.17–15.19 an Bugrad/Rotation, Bremse)
28o. [x] (15.25: Ursache Landschaft, nicht Autopilot; 4,3 → 1,7 Mio Dreiecke) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-autopilot-13fps.png) Niedrige FPS mit Autopilot: 13 FPS, 915 Zeichenaufrufe, 4,4 Mio. Dreiecke, Stufe 10, L-320 auf 10 200 ft, ROUTE-Modus – messen, ob der Autopilot rechnet (pathNearest/follow) oder die Landschaft (→ 16)
28p. [x] (15.25) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-sharklet-abgetrennt.png) L-320neo/L-321neo: Sharklet ist vom Flügel abgetrennt (Lücke ~0,8 m, seit 15.7: fgWl.x 16,95, FG-Flügel endet weiter innen), Entladungsstäbe an der Hinterkante schweben ebenfalls – Ansatz aus dem Flügelschnitt (fgWingProf) bestimmen, Positionslichter mitverschieben
28q. [x] (15.25: ausholen → steiler → Kreise, nie durchs Gelände) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-anflug-durch-berg.png, L-320neo im Engadin, vermutlich Samedan) Landeanflug-Linie führt durch den Berg. Wunsch: statt Schleifen/Kreisen lieber steiler sinken oder weiter ausholen. Reihenfolge im Planer: 1. weiter ausholen, 2. steiler (Jets bis SMX 0,112 = 6,4°), 3. erst dann Kreise; eine Bahn durchs Gelände nie anzeigen (heute gibt planApproach auch die beste Bahn mit clear<0 zurück, approach.js Zeile 80–82) – Ursache für diesen Fall noch nachmessen (tools/dev/anflug)
28r. [x] (15.25: Drehachse und Bewegung neu, alle FG-Jets) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-spoiler-schief.png, L-320neo beim Ausrollen: jede Platte kippt schief, Innenseite und Aussenseite verschieden hoch → Sägezahn statt durchgehender Reihe; links hell, rechts fast schwarz → auch Normalen/Beleuchtung prüfen) Spoiler gehen beim Bremsen komisch nach oben – Bewegung prüfen und neu: Drehachse jeder Platte (fgHinge, aircraft.js ~1181) auf der Vorderkante?, Drehrichtung links/rechts, Lücken/Durchdringung mit Flügel und Klappen; heute fahren alle Platten gleichzeitig ruckartig an (exponentiell, dt*4) auf 24° in der Luft bzw. 45° am Boden, alle gleich weit – besser gleichmässige Geschwindigkeit, in der Luft nur die äusseren Platten, am Boden alle; bei allen Jets mit tools/acview.mjs kontrollieren
28s. [x] (15.26: Beine, Räder, Streben und Klappen neu) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-fl18-fahrwerk-lackierung.png) F/L-18D: Hauptfahrwerk («Heckräder») fährt falsch ein. Befund im Code (Claude, noch nicht im Bild geprüft): buildFighter/gear() dreht das Bein nur um die x-Achse nach hinten (dir −1, 1,5 rad), das Rad bleibt dabei aufrecht und aussen. Beim Vorbild schwenkt das Bein nach hinten und das Rad dreht sich um rund 90°, bis es flach im Schacht liegt. Klappen (fgNdoor) sind heute nur eingefahren sichtbar, ohne Bewegung → Ablauf wie 28j. Gleicher Screenshot: dünne helle Striche an der Flügelunterseite prüfen
28t. [x] (15.26: nach Fotos der F-5E, ref/fl18) (Luis 17.12., gleicher Screenshot) F/L-18D «Rot-Weiss»: an der originalen Lackierung der Patrouille Suisse (F-5E Tiger II) orientieren. Heute: Bauch weiss mit roten Kreuzen (= Rotes Kreuz statt Schweizer Kreuz), Pfeilbänder frei erfunden. Vor dem Bau Fotos der F-5E von unten, oben und der Seite nach ref/fl18/ holen und Farbflächen daraus auf die Hornet übertragen (fighterMat, Zweig 'ps')
28u. [x] (15.26: öffnet nach oben, mit Strebe) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-fl18-luftbremse.png) F/L-18D: Bremsoptik falsch – Luftbremse ragt unten aus dem Rumpf. Ursache (Claude): Vorzeichen in aircraft.js ~2228 (p.abrake.rotation.x=+0,85·abP) dreht die Platte um das vordere Scharnier nach unten durch den Rumpf. Beim Vorbild sitzt sie oben zwischen den Seitenleitwerken und klappt nach oben auf → negatives Vorzeichen; dazu Innenseite, offene Mulde im Rumpfrücken und Hydraulikstrebe, Öffnungswinkel nach Foto
28v. [x] (15.26: Zofingen 4,31 → 1,29 Mio Dreiecke) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-fl18-zofingen-9fps.png) 9 FPS im normalen Flug: F/L-18D, Anflug Zofingen 35, 3138 ft / 1347 ft (411 m) über Grund, 784 Zeichenaufrufe, 4,63 Mio. Dreiecke, Stufe 10. Vermutung (Claude, aus dem Code, noch nicht gemessen): Korrektur 28o greift tief nicht – treeLod (world3d.js ~479) schaltet alle Bäume erst über 520 m Grund um, darunter hat jeder Baum volle Details, auch kilometerweit weg. Lösung: Detail nach Entfernung statt Flughöhe (nah voll, mittel einfach, fern weglassen bzw. nur Waldfläche), dann mit tools/dev/fps_profil.js an genau dieser Stelle die übrigen Gruppen messen (Häuser, Gelände, Strassen, F/L-18D-Modell). Ziel < 1,5 Mio. Dreiecke und < 400 Aufrufe; gehört zu 16
28w. [x] (15.26: Querlage bleibt) (Luis 17.12.) F/L-18D: nach A/D nicht immer gleich zurückschwingen – die Querlage soll beim Loslassen stehen bleiben. Ursache (Claude, flight.js ~145): die Flughilfe rollt jede Querlage über lim=33° auf 33° zurück (Airbus Normal Law), gilt auch für cls 'fighter'. Zweitens wird bHold im Moment des Loslassens gemerkt, der Jet rollt mit 3,4 rad/s noch nach und schwingt auf den gemerkten Wert zurück. Lösung nur für fighter: keine 33°-Grenze, bHold erst merken, wenn die Rollrate fast 0 ist, kein Waagrecht-Ziehen unter 3° ausser bei fast gerade. Mitprüfen: Höhe halten bei > 63° Querlage (cosPhi ≥ 0,45) und Rückenflug, «over»/maxBank 400, Autopilot unverändert; Test mit tools/ftest.mjs bei 20/45/60/90/180°
28x. [x] (15.27: Aufstandspunkte je Bein, −1,1 m → −0,01 m) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-raeder-im-boden.png: Bugfahrwerk eines Jets auf der Piste, Reifen unten flach vom Boden abgeschnitten) Räder glitchen bei Start und Landung in den Boden – prüfen: Federweg (susp) und Nicken (np) gegen Radhöhe beim Rotieren und Aufsetzen, Radunterkante je Flugzeug gegen Pistenhöhe messen, Piste/Gelände-Flimmern (z-Fighting) ausschliessen
28y. [x] (15.27: Luftbild-Kronen + Walddaten, nichts erfunden) (Luis 17.12.: «stört mich sehr, dass Bäume irgendwo stehen, also die du reingetan hast») Bäume stehen an falschen Orten. Ursache (Code, world3d.js Baum-Kacheln): im offenen Land werden Obstgärten, Einzelbäume auf Feldern und Gartenbäume erfunden; der Wald folgt den Walddaten im Raster, nicht dem Luftbild. Idee: erfundene Bäume weglassen, Wald nur wo Walddaten und Luftbild (dunkelgrün) übereinstimmen, Abstand zu Strassen, Häusern, Bahnen, Pisten, Wasser prüfen; mit Bildern vorher/nachher vergleichen
28z. [x] (15.28: alle 12 Flugzeuge mit Einziehfahrwerk, in 8 Stellungen geprüft) (Luis 17.12.: Klappen «gehen schräg auf», «schwarze Flecken», «halb schweben», «Löcher in den Flügeln»; alles wie in echt übernehmen, auch unten) Fahrwerksklappen und Schächte aller Flugzeuge nach Fotos. Befund Claude (Bilder ref/luis-bugs/2026-12-17-fahrwerksklappen-1…3.jpg, Gear 100/50/10/0 %):
    - L-320, L-32N, L-330, L-340, L-346, L-350, L-747, L-380: Beinklappen schweben neben dem Bein am Flügel; grosse Rumpfklappen hängen als gerade Platten schräg unter dem Bauch statt an der Scharnierkante; Schächte nur schwarz ohne Innenleben
    - L-330, L-340, L-346, L-350: eingefahren flimmert an der Flügelwurzel ein schraffiertes Feld (Klappe und Flügelhaut auf gleicher Höhe); L-346/L-350 zudem offene Kante im Flügel
    - L-380: dunkles Dreieck und dunkles Feld unter dem Flügel an der Beinklappe
    - Föhn: weder Schacht noch Klappen, Räder verschwinden einfach; Titlis: zwei schwarze Löcher im Flügel, eingefahrenes Rad fehlt darin (in echt bleibt es sichtbar); Feuer: schwarzes Rechteck in der Rumpfseite, eingefahrenes Rad fehlt
    - F/L-18D: eingefahren dunkle Schatten-Flecken am Bauch; Klappen prüfen
28aa. [x] (15.30: nach Fotos der J-5232, J-5023, J-5004) (Luis 17.12.) F/L-18D «Luftwaffe grau» 1:1 wie die echte Lackierung der Schweizer Luftwaffe. Zuerst Fotos der F/A-18D (Seite, oben, unten, Nase, Leitwerk) nach ref/fl18/ holen, danach Grautöne, Farbgrenzen, Grösse und Lage der Schweizerkreuze, Kennung, Schriftzüge und Warnzeichen daraus übernehmen. Heute: einheitlich hellgrau, Kreuze auf Flügeln und Leitwerk frei gesetzt
28ab. [x] (15.30) (Luis 17.12.) Standardlackierungen: Rega-Helikopter immer Rega, Feuerwehrflugzeug immer Feuerwehr, F/L-18D Luftwaffe, alle übrigen Flugzeuge «Facetten» (LIV_DEF in aircraft.js). Befund Claude: Rega und Feuer haben ihre Lackierung schon als Standard, aber der Knopf «Auf alle Flugzeuge übertragen» (menus.js lvAll) überschreibt auch sie und das bleibt gespeichert → Rega, Feuer und F/L-18D davon ausnehmen und schon gespeicherte Überschreibungen dieser drei einmalig zurücksetzen. Bei den anderen: gespeicherte eigene Lackierungen behalten oder ebenfalls auf Facetten setzen – mit Luis klären. Danach Vorschaubilder neu
28ac. [x] (15.31: gemeinsames Zeitbudget je Bild (FB in device.js); Bilder über 16 ms Rechenzeit in 25 s Tiefflug 58 → 7, längstes 131 → 20 ms) (Luis 17.12.) Bei schnellem Fliegen ruckelt das Spiel sehr stark. Messen: Einzelbildzeiten bei 250–300 m/s tief, 15.26 gegen 15.28 (Verdacht: seit 15.27 crownStep und das Neubauen der Baumkacheln nach jedem Luftbild, waldWindow, dazu Häuser-/Geländekacheln im selben Bild) – Arbeit über Bilder verteilen
28ad. [x] (15.29: 18 → höchstens 16 Texturen im Geländeshader) (Luis 17.12., Screenshot ref/luis-bugs/2026-12-17-boden-durchsichtig.png) Boden durchsichtig: Geländeshader hatte seit 15.27 zu viele Texturen für Mac/Handy
28ae. [x] (15.31: Ursache war ein Fehler bei allen Flugzeugen (Abheben galt sofort wieder als Aufsetzen); F/L-18D 77 m/s nach 341 m bei 7,8°) (Luis 17.12.) F/L-18D kommt beim Start fast nicht vom Boden, wirkt unecht. Befund Claude (gemessen, Emmen, 16,5 t, Klappen HALF): Ziehen ab Vr 72 m/s → hebt erst bei 96 m/s (345 km/h) nach 550 m ab, und erst wenn die Nase am Anschlag von 13° steht (tailStrike); mit 90 % Schub 85 m/s nach 800 m. Vorbild: etwa 75–80 m/s. Ziel: zügig drehen, bei 8–10° und rund 78 m/s abheben – CLa/CL0 und flapCL am Boden, rotRate, Kriterium ay > 0,2 in flight.js; danach Steigen weich aufbauen (heute 0,5 m Höhe, dann 25 m in 2 s)
28af. [x] (15.31: Kameraversatz statt Weltpunkt geglättet, Abstand schwankte bei 280 m/s um bis zu 1,3 m je Bild, jetzt 0) (Luis 17.12.) «Das Bild bounced immer noch» – klären, wann (am Boden, beim Start, im Flug?) und mit welcher Kamera; Verdacht: Nicken aus der Federung (F.np) bzw. Kameranachführung
26. [x] (15.18 Autoland, 15.23 Luftbremse wirkt, frühere Konfiguration, Durchstarten) Autopilot überarbeiten
27. [x] (15.23: L-320neo zu hoch 166 → rund 50 von 792 Fällen; Rest = Alpnach, für Jets nicht sinnvoll) (15.18 geprüft: grosse Plätze 95 % sauber; Rest = Grat vor dem Endanflug, Buochs 24/Sion 07) Flugrouten und Landeplanung: kommt der Anflug zu hoch an, einen grösseren Bogen fliegen (Abstiegskreis/Warteschleife, längerer Gegenanflug) statt zu steil oder zu hoch anzukommen – ersetzt Punkt 15
28b. [x] (15.17) Start aus dem Stand: Bremse halten + Schub erhöhen, dann lösen (prüfen, ob es im Spiel geht; sonst realistisch einbauen – bei zu viel Schub rutschen die Räder, Airliner ~40–70 % auf der Bremse, Kleinflugzeuge/Jet Vollgas)
28c. [x] (15.19) Start und Landung überprüfen – fühlen sich künstlich/fake an (Luis 15.12.): Rotation und Abheben (Bodeneffekt, Nase heben, Steigrate), Aufsetzen (Federung, Reifenrauch, Bodeneffekt beim Abfangen, Bremsen/Umkehrschub, Ausrollen), Kamerawackeln und Geräusche, Vergleich mit echten Videos pro Typ
28d. [x] (15.18) Aufträge im freien Flug am Flughafen annehmen ohne Neustart (Luis 15.12.): Mission startet nahtlos dort, wo man steht – gleiches Flugzeug, gleiche Position, Triebwerke/Zustand bleiben
28. [x] (15.17) Höchstgeschwindigkeit: die angegebene Höchstgeschwindigkeit muss auch erreichbar sein. Heute begrenzt der Autopilot auf 92 % der Grenze (apMaxSpd, main.js) und zusätzlich auf Zonen-Limits, die Grenze sinkt mit der Höhe (vmoAt) – einheitlich machen und im HUD anzeigen, warum gerade begrenzt wird (z. B. 250 kt unter 10 000 ft)
    Entscheid Luis: **Variante B (realistisch)** – Überschreiten möglich, Overspeed-Warnung wie echt, Luftwiderstand steigt kurz vor der Grenze stark an (Mach-/Widerstandsanstieg), bei grosser Überschreitung Folgen (Punktabzug in Missionen, Schaden). Autopilot fliegt bis knapp unter die Grenze.

## A. Flugzeuge – fertig (15.15) (FlightGear-Modell übernehmen wie L-350, Lizenz GPL prüfen, mit PDF-Massen + Fotos abgleichen)
1. [x] L-340 (A340-300) + L-340 Stretch (A340-600) – 15.3
2. [x] L-747-8
3. [x] L-380 – 15.5
4. [x] L-330neo – 15.6
5. [x] L-320neo + L-321neo – 15.7
6. [x] Föhn RJ-100 – 15.8 (eigenes Modell verbessert: Triebwerke; FG-Jumbolino nicht frei lizenziert)
7. [x] Kleinflugzeuge: T-12 NGX, S-22, S-72, FV-515, Segler LS-18, Rega H145 – 15.9/15.10 (Vergleich mit Fotos: Modelle stimmten; T-12-Fenster angepasst)
   - [x] Segler: Schleppstart (15.9) · [x] Windenstart (15.15)
7c. [x] (15.12/15.13: glatte Normalen für alle FG-Jets) Nacharbeit FG-Jets (Luis 16.12., zu den Clean-Fotos): wirken zum Teil immer noch leicht «vercrackt» – Schattierung/Facetten und Kanten der Lackierung auf der FG-Haut prüfen
7f. [x] FV-515 und T-12 aus FlightGear-Modellen (CL-415, PC-12, GPL) – Silhouette wie echt; T-12 nach PC-12-PRO-Broschüre (15.11)
7g. [x] T-12: Hauptfahrwerk mit der Broschüre verglichen – Spur und Lage passen (15.13)
7d. [x] L-330neo sieht vorne komisch aus – 15.11 Maske enger; 15.12 Maske rund aus den Scheiben, Haut glatt
7h. [x] FV-515 lavarot (Luis 16.12., 15.12)
7e. [x] (15.11: L-340 Stretch korrigiert, übrige geprüft) Triebwerke «fliegen» zum Teil – Spalt zwischen eigenen Pylonen/Gondeln und FG-Flügel (v.a. von oben/hinten sichtbar), Pylone an den FG-Flügel anpassen
7b. [x] (15.14: Modell, 2 Lackierungen, Nachbrenner, Überschall, Knall; 15.15: Tiefflug- und Kunstflug-Mission, Cockpit) **F/L-18D** (neu, Luis 14.12.; Name genau so): Kampfjet nach F/A-18D Hornet (Doppelsitzer, Schweizer Luftwaffe)
    - Modell: FlightGear F/A-18 (Lizenz prüfen), Masse öffentlich; Fotos sucht Claude selbst (Wikimedia, Schweizer Maschinen J-52xx)
    - Lackierungen: Luftwaffengrau + im Stil der Patrouille Suisse (rot/weiss mit Schweizer Kreuz)
    - Flugphysik: Nachbrenner, Überschall bis ~Mach 1,8, enge Kurven, kurze Startstrecke – fliegen ohne Grenzen (kein Blackout)
    - Extras: Überschallknall, Tiefflugstrecken durch Alpentäler, Kunstflug-Mission (Solo Display); Basen Meiringen, Emmen, Payerne
    - keine Waffen

## B. Lackierungen – fertig (15.16)
8. [x] «Facetten»-Lackierung (15.16)
9. [x] (15.16: Klappen/Gondeln, Vergleich aller Vorlagen) Ausführung aller Lackierungen verbessern – nicht die Entwürfe, sondern die Umsetzung auf dem Rumpf (Kanten, Übergänge, Proportionen, Schärfe)
9b. [x] (15.16) Nachtschwarz-Lackierung: Triebwerksverkleidungen ebenfalls schwarz (jetzt weiss)
9c. [x] (15.16: Klappen in Bauchfarbe) L-350 von unten (Luis-Screenshot, Nachtschwarz): Fahrwerksklappen weiss statt Lackierfarbe, Bugfahrwerk/-klappen wirken kaputt, ausgefranste Kanten an Rumpf und Flügel – sieht «cracked» aus
9d. [x] (15.16) Basislackierung je Flugzeug (Luis 16.12.): wenn 8–9c fertig sind, für jedes Flugzeug einzeln die Lackierung, die darauf am besten und saubersten aussieht, als Standard-Lackierung (Basislackierung) setzen

## C. Welt

## D. Technik
15. [x] (15.23, in 27 enthalten) Anflugplaner: Alpnach, Interlaken, Meiringen, Lugano, Samedan – Jets zu hoch (Ziel < 20/144, jetzt 42)
17. [x] (seit 15.17 jede Runde) Offline-Datei bei jeder Runde neu bauen (15.2.4 fehlt noch)

## E. Gesamteindruck: sauberer und echter (Luis 14.12.: «sieht unclean und unecht aus», Screenshot ref/luis-bugs/2026-12-14-unecht-piste.png)
18. [x] (15.21 Schatten bei Sparstufen scharf, 15.23 Pistenmarkierungen im Shader) Kanten und Flimmern: Treppenstufen an Pistenmarkierungen, Flügeln, Hausdächern (Kantenglättung / schärfere Texturen)
19. [x] (15.21) Bäume: Kugelbäume wirken wie Spielzeug – echte Nadel-/Laubbaumformen, natürliche Grösse und Verteilung
20. [x] (15.24) Gebäude: weisse Klötze – Dachfarben, Fassaden/Fenster, Schatten
22. [x] (15.20 Häuser abgetönt, 15.23 Schattenhang + stärker abgetönt) Weisse und rote Punkte an den Hängen bei Tag (Lichter/Glitzern) entfernen
25b. [x] (15.20) Auto fährt über die Piste (Strassenverkehr über Pisten sperren) – Screenshot 2026-12-14
25c. [x] (15.20) Piste liegt teils auf Gebäuden (Gebäude unter Pisten/Rollwegen aussortieren) – Screenshot 2026-12-14
25. [x] (15.21) Flugzeug wirkt flach beleuchtet – Licht und Schatten wie beim L-350-Look

## F. Neue Ideen (Luis 15.12.: alle auf die Liste)
Alle oben eingeordnet (Punkte 7–53).

## G. Version 16 (Luis 24.12.: «all diese Sachen umsetzen», «Cockpits für alle Flugzeuge», «vor allem Grafik und Realismus»)
57. [x] (16.01: alle 18 Flugzeuge; Klang und Bedienung am echten Gerät muss Luis beurteilen) (16.0: L-320neo und L-321neo fertig; die anderen folgen) Echte Cockpits für alle 18 Flugzeuge: bedienbare Schalter, echte Startabläufe (Kaltstart), Pannen, die der Pilot löst. Reihenfolge: L-320neo/L-321neo, L-330, L-340 (beide), Titlis, Tante Ju, Porter, F/L-18, Feuervogel, L-747, L-350, L-380, Föhn, Alpina, Säntis, Segler, Rega
58. [x] (16.1: Wolken, Schatten, Wasser, Licht; Bildrate am echten Gerät muss Luis beurteilen) Neue Grafik: weicheres Licht, räumliche Wolken, bessere Schatten und Wasser – in den Einstellungen abschaltbar
59. [x] (16.2: mit drei Browserfenstern auf einem Rechner getestet; übers Internet muss es Luis mit einem Freund ausprobieren) Zusammen fliegen (Mehrspieler): direkte Verbindung zwischen den Spielern, ohne eigenen Server und ohne Konto
60. [x] (16.21: 14 Bilder in bilder/, Szenen in tools/werbung.json) Werbe-Screenshots (Luis 24.12., am Schluss): die schönsten Szenen mit den besten Flugzeugen
61. [x] (16.21: README und Swiss-Sky-Fenster; die Kurzbeschreibung («About») auf GitHub muss Luis selbst einfügen) Beschreibung auf GitHub und im Spiel aktualisieren (Luis 24.12., am Schluss)
62. [x] (16.21) «Desktop»-Design (Startbildschirm) verbessern (Luis 24.12., am Schluss)

63. [→ neu 43] Vollbildmodus fürs Handy (Luis 24.12., Screenshot iPhone quer in Safari: Adressleiste oben, schwarze Streifen links und rechts). iPhone-Safari erlaubt Vollbild nur für Videos, also: Android und iPad mit Vollbildknopf, iPhone über «Zum Home-Bildschirm» mit Hinweis im Spiel; dazu Bild bis an den Rand (viewport-fit=cover, Abstände bei der Kamera-Insel)

## H. Aufträge vom 24. Dezember (Luis: «alle Sachen, die noch nicht stimmen, korrigieren», «sehr laggy, Grafik schlecht», «Cockpit F/L-18 nicht schön», «Schrift unscharf»)

64. [x] (16.22) Cockpit-Bedienung mit der Maus in allen 18 Flugzeugen: jeder Schalter der Checklisten und Pannen wirkt, Namen auf Deutsch, Hebel richtig herum
65. [→ neu 7] (16.22: erster grosser Schritt; auf Luis' Laptop nachmessen) Ruckeln: weniger Rechenarbeit je Bild (Matrizen, Spiegelung, Bildschirme, Verkehr), vereinfachte Netze für abgestellte und ferne Flugzeuge, schnelle Anpassung statt minutenlang 1 FPS, kein falscher Sparmodus mehr
66. [→ neu 15] Cockpit-Schrift scharf: Cockpit immer in voller Bildschirmauflösung, Schilder und Bildschirme schärfer, alle Cockpits einzeln durchsehen
67. [→ neu 11] Cockpit der F/L-18 schöner (Vorbild: echte F/A-18C-Schweiz-Fotos)
68. [→ neu 27] Landschaft und Flughafen realistischer, ohne langsamer zu werden: Bäume (heute eckige Körper), Terminalfassaden (schwarzes Glas mit Strichen), Bodenfahrzeuge

69. [→ neu 1] Ringe im Anflug stehen teilweise schräg (Luis 24.12., Raron Piste 10, Ring 6/7 fast quer): Endanflugringe genau zur Piste ausrichten
70. [→ neu 2] Anzeigen überlappen (Luis 24.12.): Minikarte über der Checkliste, FPS-Anzeige über dem Auftragsfeld, im Cockpit Funk/ATIS über dem Auftragsfeld, Kursband unter dem künstlichen Horizont – alle Fenstergrössen durchgehen

71. [→ neu 4] Titlis: Winglet am rechten Flügel sieht aus wie ein Strich (Luis 24.12., Nachtschwarz, Blick von vorne rechts); Schatten unter dem Flügel körnig
72. [→ neu 5] L-350: Bugräder gehen beim Einfahren durch die vorderen Klappen (Luis 24.12.) – bei allen Flugzeugen über den ganzen Fahrweg nachrechnen
73. [→ neu 6] Abgestellte Flugzeuge stecken in einem Gebäude am Vorfeld, Gebäude hat eine Wohnhaus-Fassade (Luis 24.12., L-330) – alle Flugplätze prüfen

## Später / offen
- Cockpitsicht (alle Jets mit FG-Modell): vorne unten ein rundes Loch in der Cockpit-Innenwand, man sieht den Boden (beim Bau von 15.5 bemerkt, Claude)
- Ideen-Doc aus Analysebericht 4 (noch nicht entschieden)
