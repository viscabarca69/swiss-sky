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
10. [~] (16.33: Das Spiel zeichnet Ruckler jetzt selbst auf (Optionen → «Bericht vom letzten Flug»); fehlt nur noch ein normaler Flug auf Luis' Laptop) Messflug auf dem Laptop (Luis), danach Nachbessern (früher 11)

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
33. [x] (16.33: js/waechten.js) (Nachtrag 25.12.: Wächten fehlen) (16.28: js/felsbild.js, Gletscherspalten, Schnee auf Bändern; Wächten nicht gebaut) Berge aus der Nähe: Felsstruktur, Gletscherspalten, Wächten (neu)
34. [x] (16.28: js/dorf.js) Dörfer: verschiedene Dächer, Balkone, Gärten, Autos auf den Strassen (neu)

## F. Neuer Inhalt (Ideen Claude)
35. [x] (16.33: alle neun Prüfungsflüge mit einem Testpiloten zu Ende geflogen; Prüfung 4 begann unter dem Boden, behoben) (Nachtrag 25.12.: die neun Prüfungsflüge nur gestartet, nicht zu Ende geflogen) (16.30: js/geschichte.js, neun Kapitel) Karriere mit Geschichte: vom Segelflieger zum L-380-Captain, in Kapiteln mit Prüfungsflügen (neu)
36. [x] (16.33: Einwinker js/einwinker.js, Fluggastbrücke fährt zurück) (Nachtrag 25.12.: Einwinker fehlt noch) (16.30: js/abfertigung.js) Lebendiger Flughafen: Einsteigen, Betanken, Beladen, Einwinker, Enteisen im Winter (neu)
37. [x] (16.30: js/passagiere.js) Passagiere: Zufriedenheit aus Pünktlichkeit, Turbulenzen und Landung, Kommentare nach dem Flug (neu)
38. [x] (16.33: beide Lagen im Spiel ausgelöst und gemeistert, Fahrzeuge stehen wirklich auf der Piste) (Nachtrag 25.12.: «Fahrzeug auf der Piste» und Triebwerksausfall im Helikopter noch nie im Spiel ausgelöst) (16.30: js/lagen.js, sieben Lagen) Unerwartete Lagen: Vogelschlag, kranker Passagier, Durchstarten, Ausweichflughafen – mit echter Checkliste (neu)
39. [x] (16.33: alle Rega-Einsätze mit Autopilot zu Ende geflogen, auch die Rettung aus der Wand) (Nachtrag 25.12.: Rettung aus der Wand noch nicht zu Ende gespielt) (16.30: Lawine am Titlis, Kletterer in der Wand) Rega-Einsätze mit Seilwinde, Lawinensuche bei Nacht (neu)
40. [x] (16.33: alle sieben Figuren geflogen, Noten der Jury gesehen) (Nachtrag 25.12.: nur die erste von sieben Figuren getestet, Jurynoten nie gesehen) (16.30: js/show.js) Flugshow mit Formation: Patrouille Suisse mit Rauch, Noten von der Jury (neu)
41. [x] (16.30: js/film.js) Filmmodus: das Spiel schneidet aus dem Flug automatisch einen kurzen Clip zum Teilen (neu)
42. [x] (16.30: js/album.js, 48 Orte) Entdecker-Album: Gipfel, Schlösser, Stauseen und Pässe sammeln, mit kurzem Text dazu (neu)
46. [x] (16.28 Aussenmodell, 16.29 Klang und Flugverhalten) (16.28: Aussenmodell js/helis.js; Cockpit, Klang und Flugverhalten folgen) (Luis 25.12.: «generelle Überarbeitung des Helikopters, der ist scheisse») Rega-Helikopter H145 von Grund auf: Aussenmodell nach Fotos (ref/h145), Rotor, Kufen, Türen, Lackierung, Kabine, Klang und Flugverhalten (Schweben, Autorotation)
49. [x] (16.29) (Luis 25.12.: «dieselben Details wie bei allen anderen Flugzeugen, auch beim Helikopter») gilt für 46, 47 und 48: Cockpit, Fahrwerk, Lichter, Vorschaubild, Lackierungen, Checkliste, Klang
50. [x] (16.31: alle Bilder neu, tools/sat rechnet die Kacheln selbst aus SWISSIMAGE-Originaldaten) (Luis 25.12.) Neue Screenshots über den Browser: echte Satellitenbilder und Grafik «Ultra»
47. [x] (16.33: eigenes Cockpit js/ck/e160.js) (Nachtrag 25.12.: fliegt mit dem Cockpit des H145) (16.29: E-160 (js/helis.js)) (Luis 25.12.: «noch einen richtig edlen Helikopter») Neuer VIP-Helikopter; Vorschlag Claude: nach Vorbild Airbus ACH160 (Biplan-Leitwerk, geschwungene Blue-Edge-Rotorblätter, Fenestron), dunkle Lackierung, Lederkabine
48. [x] (16.33: eigenes Cockpit js/ck/m24.js) (Nachtrag 25.12.: fliegt mit dem Cockpit des Titlis) (16.29: M-24 (js/m24.js)) (Luis 25.12.: «einen geilen Privatjet») Neuer Privatjet; Vorschlag Claude: nach Vorbild Pilatus PC-24 (Schweizer Jet, landet auch auf kurzen Pisten und Gras), eigenes Cockpit, Lederkabine. Luis 25.12.: «48 ja, aber die geilste und edelste Version, die du davon findest» → PC-24 in der edelsten Lackierung und Ausstattung
51. [x] (16.29: js/ton.js, tools/ton.py, 130 Aufnahmen) (Luis 25.12.: «der Sound des Spiels soll auch noch einmal deutlich besser werden») Klang nochmals deutlich besser: alle Flugzeuge, Cockpit innen/aussen, Rollen, Aufsetzen, Wetter, Umgebung
52. [x] (16.29: eigener Regler, Autoland geprüft in Emmen, Sion, Payerne) (Luis 25.12.: «der Autopilot beim FL18 ist scheisse») Autopilot der F/L-18 überarbeiten: Steigen, Kurven, Tempo, Anflug und Landung
53. [x] (16.33, Luis 25.12. nochmals: «kannst du ausstecken, dass sie immer schlecht wird»: Anpassung ab Werk aus, Sparmodus schaltet sich am Computer nie mehr selbst ein, Auflösung auf Iris Xe 1 → 1,25 bei «Hoch», 1,5 bei «Ultra») (16.28: js/leistung.js) (Luis 25.12.: «die Grafik stellt sich automatisch immer auf schlecht») Automatische Anpassung sanfter und abschaltbar
54. [x] (16.29: Lage halten beim Loslassen, neue Klappenwerte) (Luis 25.12.: «Handling auch nicht super») Flugverhalten der F/L-18: Rollen, Ziehen, Trimmen, Tempo, Langsamflug und Landung
55. [x] (16.33: alle 19 Plätze angeschaut; Fluss in Reichenbach und Interlaken umgeleitet, Seeufer genau (data/shore.bin)) (Nachtrag 25.12.: war falsch als erledigt abgehakt. 16 von 19 Plätzen angeschaut, davon nur Buochs mit Satellitenbild. Reichenbach: Fluss läuft über Vorfeld und Pistenende. Raron, Hausen, Altenrhein fehlen. Thunersee: dunkler Hügel im Wasser) (16.31: alle 19 Plätze angeschaut, auch mit Satellitenbild; Flutlicht) (16.30: Brücken, Fassaden, Türme, Rollleitlinien, Standnummern überall; alle 19 Plätze angeschaut (Bilder), Luftbild fehlt noch in Buochs, Alpnach, Interlaken, Meiringen, Samedan, Payerne, Birrfeld) (Luis 25.12.) Alle Flughäfen einzeln anschauen und perfektionieren: Pisten, Rollwege, Gebäude, Gates, Lichter, abgestellte Flugzeuge, Umgebung, Ufer
56. [x] (16.28) (Luis 25.12., Screenshot) F/L-18: Klappenanzeige «undefined»
57. [x] (16.29: js/heli.js neu, js/heliap.js) (Luis 25.12.: «und auch Helikopter Handling») Flugverhalten der Helikopter: Schweben, Übergang, Kurven, Landen, Autorotation, Steuerung per Tastatur und Maus
43. [x] (16.33: js/vollbild.js, Handy-Anordnung in css/style.css; auf einem echten Handy noch nicht ausprobiert) Vollbild fürs Handy (erst auf «jetzt machen») (früher 63)

## G. Neu von Luis
45. [x] (16.28: js/triebwerk.js) (Luis 24.12., Bild ref/luis-bugs/2026-12-24-triebwerke-l320neo.jpg: «meine ich es nur oder sehen die Triebwerke ein bisschen komisch aus?») Triebwerke wie echt: Einlaufring breit und silbern poliert, einzelne gebogene Schaufeln sichtbar, Kegel stumpf und weiter hinten, Verkleidung bauchig und hinten schmaler, Pylon sichtbar. Zuerst L-320neo/L-321neo (Fotos ref/l320, ref/l321), dann alle Jets prüfen

58. [x] (16.34: Scheiben als echte Netze (js/glas.js), Vorderkanten Metall) (Luis 25.12., Bild ref/luis-bugs/2026-12-25-m24-fenster-haeuser.jpg: «Mann, was ist das») Privatjet M-24: Cockpitscheibe zeigt weisse Klötze statt Glas, Kabinenfenster gelbbraun gefleckt, Flügelvorderkanten knallblau
59. [x] (16.34: M-24 mit Schächten und Klappen; alle anderen angeschaut, Kolben und Schere am Bugrad von L-330neo, L-340 und L-340 Stretch ergänzt) (Luis 25.12.: «beim Privatjet gehen die Räder ohne Klappen rein») M-24: Fahrwerksschächte und Klappen aussen, die auf- und zugehen; bei allen Flugzeugen mit Einziehfahrwerk nachprüfen
60. [x] (16.34: js/glas.js, haut.js, kabine.js; getöntes Glas an allen 20 Flugzeugen) (Luis 25.12.: «die Fenster sollen nicht blau sein, sondern realistisch», «nicht nur durchsichtig, schon ein bisschen dunkler wie mit einer Tönung»; «bei allen Flugzeugen den Realismus nochmals erheblich verbessern, z. B. Fenster») Alle 20 Flugzeuge: Cockpitscheiben und Kabinenfenster mit echtem Glas, Tiefe und Rahmen, Vorderkanten aus Metall, Blechstösse, Antennen, Lichter, Türen; jedes Flugzeug von nah aus allen Seiten durchsehen. Luis 25.12.: «bei den 320/321 sehen sie jetzt richtig realistisch aus, bei den anderen nicht so» → L-320neo/L-321neo sind der Massstab: Cockpitscheiben und Maske wie dort aus mehreren Fotos vermessen, Glas mit Innenraum
61. [x] (16.34: rwObstacle in js/worldgen.js) (aus demselben Bild, Claude) Schneise vor der Piste: im Dorf stehen in der Mitte keine Häuser, nur die Dächer aus dem Luftbild; Häuser müssen auch dort stehen (nur wirkliche Hindernisse in der Anflugfläche weglassen)
62. [~] (Messung von Luis 26.12. mit 17.5, Bild ref/luis-bugs/2026-12-26-m24-genf-25fps.jpg: M-24 in Genf am Boden 25 statt 9 FPS, Grafikkarte 23 statt 94 ms, Prozessor 27 statt 35 ms, 397 Zeichenaufrufe; jetzt bremst der Prozessor, Bericht vom letzten Flug fehlt noch; 16.34: Ursache war der Umgebungsschatten der Voreinstellung «Ultra» (zeichnete die Welt doppelt), neu aus dem Tiefenbild (js/ao.js); Leuchten ohne eigenen Durchgang; Bildrate auf Luis' Laptop noch messen) (Luis 25.12., Bild ref/luis-bugs/2026-12-25-m24-genf-9fps.jpg) 9 FPS am Boden in Genf mit dem M-24 auf der Laptop-Grafik (16.33 ohne automatische Stufen): Grafikkarte 94 ms, Prozessor 35 ms, 805 Zeichenaufrufe, 4,37 Mio. Dreiecke, Welt 1,50. Flüssig machen, ohne dass die Grafik schlechter aussieht
63. [x] (16.34: js/vorfeld.js, Abstand nach Spannweite) (aus demselben Bild) Der Servicewagen steckt im Flügel des M-24; bei allen Flugzeugen nachsehen
64. [x] (16.34: Beläge aus dem Luftbild im Geländeshader (orWeich)) (aus demselben Bild) Vorfeld in Genf verschmiert: dunkle Schlieren und Felsmuster statt Beton
65. [x] (16.34: Verkleidung zweiteilig, Himmelsspiegelung im Abendlicht gedämpft; ausgefahrene Klappen aller Flugzeuge angeschaut) (Luis 25.12., Bild ref/luis-bugs/2026-12-25-m24-klappen.jpg: «auch die Klappen») M-24: Landeklappen leuchten blauviolett, schwarze Dreiecke an den Schienen, Kante ausgefranst; ausgefahrene Klappen aller Flugzeuge nachsehen
66. [x] (Luis flog am 25.12. rund zehn Minuten auf dem iPhone, zwei Bilder) (16.34: Safari/Ecosia beendeten die Seite bei 100 % wegen Speichermangel; Arbeitsspeicher im Flug von rund 770 auf 400 MB, eigener Startbildschirm, Querformat mit Dreh-Hinweis. Geprüft mit nachgestelltem iPhone in Chrome und in WebKit – Luis testet auf dem echten iPhone) (Luis 25.12.: «Das Spiel startet auf dem Handy nicht richtig») Start auf dem Handy nachstellen (Android, iPhone) und beheben
67. [x] (16.34: Ecosia erkannt, passende Anleitung mit Knöpfen; Vollbild selbst erlaubt iOS Webseiten nicht) (Luis 25.12.: «Ich spiele in Ecosia und da geht der Fullscreen nicht») Vollbild in Ecosia: Browser erkennen, passende Anleitung, Android-Weg prüfen, auch ohne Vollbild mehr Platz fürs Spiel
69. [x] (16.34: Pistenshader und js/spuren.js) (Luis 25.12.: «Um die Pisten realistischer wirken zu lassen, könnte man doch auch noch Reifenspuren machen etc.») Gummiabrieb in den Aufsetzzonen (nach Verkehr), Bremsspuren, Flicken, Ölflecken; eigene Spuren beim Aufsetzen bleiben liegen
70. [x] (16.34: #dreh in js/main.js, Anzeigen im Querformat neu angeordnet) (Luis 25.12.: «man soll doch auf Querformat spielen auf dem Handy») Am Handy wird quer gespielt: im Hochformat wartet der Flug mit «Handy quer halten»
71. [x] (17.6: von Luis am iPhone bestätigt 26.12.: «71 erledigt»; Luis 26.12. zu 17.4 am iPhone: «das Spiel ist abgebrochen, als ich die Karte öffnen wollte, als ich gestartet bin» – Ursache suchen; 17.4, Luis: «auf dem Handy lädt es nur im Sparmodus»: eigene Handy-Stufen Sparsam, Mittel, Hoch; nach einem Abbruch eine Stufe tiefer und nach vier guten Flugminuten wieder hinauf; am echten iPhone muss Luis prüfen) (16.38: Luis meldet Abbruch beim Kamerawechsel – das 3D-Cockpit lädt am Handy nur noch auf Wunsch (Optionen), sonst Pilotensicht. Offen: Rückmeldung von Luis) (16.35: Speicher am Handy stark gesenkt, Absturzstelle und Sparstufen in js/device.js; 16.36: eigene Handy-Oberfläche js/handy.js; 16.37: Luis meldet Absturz beim Losfliegen, darum lädt js/anlauf.js die Grafik jetzt schrittweise und merkt jeden Schritt. Offen: Rückmeldung von Luis) (16.35: Speicher am Handy stark gesenkt, Absturzstelle und Sparstufen in js/device.js; 16.36: eigene Handy-Oberfläche js/handy.js. Offen: Rückmeldung von Luis, ob es auf seinem iPhone jetzt durchhält) (16.35: Speicher am Handy nochmals stark gesenkt (3D-Cockpit erst beim Hineinschauen, kleine Bilder für abgestellte Flugzeuge, Menü ohne 3D-Welt), Absturzstelle und Sparstufen in js/device.js; eigene Handy-Oberfläche folgt) (Luis 25.12., Bild ref/luis-bugs/2026-12-25-iphone-menu.jpg: «es ist benutzerunfreundlich auf dem Handy und kackt immer noch ab», «beides») Handy: stürzt auf dem iPhone immer noch ab (kommt jetzt bis ins Menü) – Speicher nochmals stark senken, Absturzstelle merken und anzeigen, sparsamere Stufe von selbst; eigene Handy-Oberfläche statt verkleinertem Computer-Menü
72. [x] (16.37: tools/pipeline/ju_tex.py (Farbe und Relief), Kabine in js/aircraft.js juFenster) (Luis 25.12.: «und die Ju auch überarbeiten», «beides») Tante Ju überarbeiten: Rumpf, Fenster, Motoren, Fahrwerk, Lackierung wie das Vorbild
73. [x] (16.39: Rumpfmitte statt Schwerpunkt als Bezug (cg), Schwellenhöhe AIRLINER.tuerY aus der gemalten Türe) (Luis 25.12., Bild vom Einsteigen in Genf) Beim Einsteigen dockt die Treppe vor den Cockpitfenstern an, die richtige Türe liegt weiter hinten: Türlage bei allen Flugzeugen nachmessen (doors in js/aircraft.js, offene Türe in js/abfertigung.js, Brücken, Catering)
74. [x] (16.39: js/fussweg.js, Fahrzeuge weichen einander aus (vorfeld.js SCHIEB/passt); geprüft mit 11 Flugzeugtypen in Genf: 0 Treffer) (Luis 25.12.) Leute auf dem Vorfeld laufen durch Fahrzeuge: Wege um Bus, Treppe, Wagen und Mannschaft herum
75. [x] (16.38: js/startlauf.js) (Luis 25.12.: «und wie sehe ich im mobile oder cockpit wann ich abheben kann») Anzeige beim Startlauf: Abhebetempo, Balken, «Jetzt abheben»
76. [x] (16.40: js/rundbild.js, tools/rundbild; 18 Rundbilder, zusammen 2,4 MB) (Folge aus 71) Handy: Blick ins Cockpit ohne das grosse 3D-Cockpit – vorgerechnetes Rundbild je Flugzeug mit lebenden Bildschirmen
77. [x] (16.41: js/tuer.js, js/leute.js, js/fahrten.js; Ablauf in js/abfertigung.js (B.ph 0–6)) (Luis 25.12.: «ich hätte gerne echte Türen, die auf und zu gehen, und Treppen, die wegrollen etc., nicht nur Attrappen») Lebendige Abfertigung: Türe aus dem Rumpf geschnitten, öffnet und schliesst, Blick in die Kabine; Treppe, Bus, Tankwagen, Catering, Band fahren heran und weg; eingebaute Treppen klappen; Pushback wartet darauf; Leute mit Gang, Armen, Haaren, Rollkoffern
68. [x] (17.3: 29 Motive mit echten Satellitenbildern und Ultra in 1920 × 1080, alle einzeln angesehen (tw/sat2.py, neu69.json)) (Luis 25.12.: «Wenn ALLES gemacht ist, mache neue Screenshots mit den BESTEN Bildern») ganz am Schluss: neue Werbebilder in bilder/ mit echten Satellitenbildern und Ultra-Grafik

78. [x] (16.42: Masse der Fugen in js/tuer.js FUGE, alle elf angeschaut) (Luis 25.12.: «bei den Türen stimmen sie zum Teil nicht mit den Linien auf den Flugzeugen, ersetze die Linien einfach durch Türen») Echte Türen genau auf der gemalten Türfuge, alle 11 Flugzeuge

102. [x] (16.42: W.seeNetz in js/world3d.js, uferGlatt in js/worldgen.js) (Luis 25.12., Bilder ref/luis-bugs/2026-12-25-seeufer-*.jpg: «die Seen auch, schau dir das mal an») Seeufer gezackt: dunkle Dreiecke ragen ins Wasser (Bielersee, Lugano)
103. [x] (16.42: Scheiben, Bug, Türen und Fenster nach vier Fotos) (Luis 25.12.: «und auch die Windschutzscheibe des RJ100») Föhn: Frontscheiben wie beim Vorbild

104. [x] (16.42: css/style.css, Block «Handy quer») (Luis 25.12., Bilder ref/luis-bugs/2026-12-25-handy-*.jpg: «man sieht so wenig beim Handy») Handy: mehr Sicht, Anzeigen kleiner
105. [x] (16.42: js/camera.js, Faktor 0,66) (Luis 25.12.: «und das Flugzeug ist zu weit weg») Handy: Kamera näher am Flugzeug
106. [x] (16.42: Belag und Markierung liegen 3–6 cm über dem Boden, der Bodenschatten lag 22 cm hoch über den Rädern; 17.4: seit 17.0 war der Fehler zurück, Bild von Luis am 26.12. – der Belag wurde nach dem Flugzeug gezeichnet und nach vorne geschoben, am Handy rund 15 cm über die Räder. Am nachgestellten iPhone gleich gesehen und behoben) (Luis 25.12.: «Räder in der Piste») Räder stehen in der Piste
107. [x] (16.42: touchSteuer in js/main.js) (Luis 25.12.: «und Controller mit Joystick schwierig») Handy: Knüppel einfacher und genauer

108. [x] (17.0: js/handy.js apBau, HAP in js/main.js; am nachgestellten iPhone mit M-24, L-321neo, Alpina und Rega von Start bis Landung geflogen) (Luis 26.12.: «Autopilot auf Handy geht auch nicht») Autopilot am Handy: Knopf, Ziel anfliegen, landen lassen

## H. Version 17 – echter, schöner, flüssiger (Luis 25.12.: «3, 5 und Qualität der Grafik und des Erlebnisses einfach realer und schöner und flüssiger ohne Qualitätsverlust auf eine Liste»; bauen erst auf sein Signal)
**Flüssiger ohne Qualitätsverlust**
79. [~] (17.0: auf meinem Rechner gemessen; die Bildrate auf Luis' Laptop kann nur er messen (10/62)) Zuerst messen: Bildrate und Ruckler auf Luis' Laptop (mit 10/62), danach Ziel 60 Bilder pro Sekunde bei «Hoch»
80. [x] (17.0: js/zeit.js; gleiche Ansicht gleich scharf, im Test ohne Grafikkarte 2,7-mal schneller) Bild aus mehreren Einzelbildern zusammensetzen (zeitliches Hochrechnen): Grafikkarte rechnet weniger Punkte, das Bild bleibt gleich scharf, Kanten flimmern nicht mehr; ersetzt die teure 4-fache Kantenglättung
81. [x] (17.0: nachgemessen – Häuser, Gelände und Bäume entstehen schon in kleinen Schritten; Tiefflug mit 790 km/h: nach dem Laden ein einziges Bild über 90 ms in 80 s, an die Grafikkarte gehen höchstens 2,4 MB je Bild. Eigene Rechenfäden brächten nichts mehr) Welt im Hintergrund aufbauen (eigene Rechenfäden für Häuser, Gelände, Bäume; heute nur der Wald) und in kleinen Portionen an die Grafikkarte geben: keine Ruckler im Tiefflug
82. [x] (17.0: js/warte.js; Regen 33 → 3 neue Programme, alles Spätere wird 45 Bilder nach dem Start vorbereitet) Alle Shader beim Laden vorbereiten: kein Hänger beim ersten Blick auf Wolken, Wasser, Cockpit oder Nacht
83. [x] (17.0: js/sicht.js; im Bergtal rund 900 von 2000 Netzen weg, Bild auf den Punkt gleich. Gewinn klein (4–5 % weniger Zeichenaufrufe), weil das meiste schon ausserhalb des Blickfelds lag) Nur zeichnen, was man sieht: Häuser und Bäume hinter Bergen weglassen, Zeichenaufrufe bündeln
**Kaltstart (Nr. 3; Checklisten je Flugzeug gibt es schon)**
84. [x] (17.2: js/copilot.js, js/abfertigung.js; 17.4: Kaltstart bei allen 19 mit Motor und Ankunft bis «Flug beendet» bei allen 20 Flugzeugen durchgespielt) Ganzer Flug von dunkel zu dunkel: Bodenstrom, Einsteigen, Türen zu, Zurückstossen, Triebwerke nacheinander, am Ziel wieder abstellen und aussteigen lassen
85. [x] (17.2: js/erwachen.js, ck_basis.js; Selbsttest, Relais, Lüfter, Drehzahl läuft langsam hoch) Cockpit erwacht wie echt: Bildschirme mit Selbsttest, Warnlichter leuchten auf, Lüfter, Pumpen und Relais zu hören, Anzeigen laufen beim Anlassen langsam hoch
86. [x] (17.2: js/copilot.js; zu allen 109 Schritten eine Erklärung, am Handy als flache Leiste) Geführter Kaltstart für Einsteiger: der Copilot zeigt auf den nächsten Schalter und sagt, wozu er da ist; auch am Handy
**Jahreszeiten und Wetter (Nr. 5; vier Jahreszeiten und räumliche Wolken gibt es schon)**
87. [x] (17.1: Monat wählbar oder «heute»; Lärchen, Schneegrenze, Eis, Blumen, Stoppeln, Sonnenhöhe nach Datum) Richtiges Datum statt vier fester Bilder: goldene Lärchen im Engadin im Oktober, Schneegrenze nach Monat, gefrorene Seen, Blumenwiesen, Stoppelfelder
88. [x] (17.1: js/himmel3d.js, js/fetzen.js, js/bild.js; Gewitter, Schauer und Abendlicht im Spiel angesehen) Wolken schöner und näher: klare Kanten, Durchfliegen mit Fetzen und Tropfen, Gewittertürme mit Blitz im Innern, Nebelmeer mit Bergspitzen, Lichtstrahlen
89. [x] (17.1: js/front.js, neun Phasen durchgespielt, Regenbogen gegenüber der Sonne) Wetter ändert sich im Flug: Front zieht durch, Regenvorhänge, Regenbogen, Böenwalze, danach nasse Welt
**Grafik**
90. [x] (17.2: data/land.bin (tools/pipeline/land.py), Steine und Relief im Geländeshader) Boden aus der Nähe: Luftbild geht ohne Flecken in Gras, Acker, Fels und Asphalt über
91. [x] (17.2: js/auge.js, js/bodenlicht.js; 17.4: js/ao.js – Wände, Rümpfe und Wiesen werfen ihr farbiges Licht auf die Nachbarschaft, aus dem fertigen Bild gerechnet, bis 20 m weit; bei Grafik «hoch» mit eigener Grafikkarte und «ultra») Licht wie im Foto: Licht prallt von Boden und Wänden ab, weiche Schatten am Boden, Belichtung passt sich an wie das Auge
92. [x] (17.2: js/umspiegel.js, js/nahhaut.js; Spiegelung nur mit Ultra/Hoch am Computer) Lack, Metall und Glas: Umgebung spiegelt sich echt, feine Verschmutzung und Regenspuren, Hitzeflimmern hinter den Triebwerken
93. [x] (17.2: js/osmlines.js, js/realcity.js, js/gfx.js) Häuser und Städte: Dachformen und Farben aus dem Luftbild, bekannte Gebäude, nachts beleuchtete Strassen mit fahrenden Autos
94. [x] (17.1: 228 Seen und 95 Staumauern; 17.2: Schilf, Kies, Wellen nach Wind) (17.1: 228 Seen und 95 Staumauern nach swisstopo (tools/pipeline/seen.py); Ufer mit Schilf und Kies fehlen noch) Seen und Flüsse: Uferlinie überall glatt (heute abseits der Flugplätze gezackt, z. B. Bielersee), Wellen nach Wind, Ufer mit Schilf und Kies, Schiffe mit Kielwelle
**Flugzeuge (Luis 25.12.: «Grafik auch bei den Flugzeugen»; gilt für alle 20, Bild für Bild mit Fotos verglichen)**
98. [x] (17.1: js/kabfenster.js, js/nahhaut.js, js/rund.js; alle Flugzeuge in Nahaufnahme angesehen) Aussenhaut aus der Nähe: Blechstösse, Nieten, kleine Beschriftungen, Antennen und Sonden, feine Abnutzung, Rundungen ohne sichtbare Ecken, Lack mit Tiefe
99. [x] (17.1: js/fwdetail.js, neue Reifen und Felgen, Leitungen an den Beinen) Fahrwerk, Triebwerke und Klappen wie auf dem Foto: Leitungen, Bremsen, Reifenprofil, Schaufeln, Klappenschienen, Mechanik beim Ausfahren
100. [x] (17.1: Fenster mit Innenraum, Bleche, Nieten) Fenster mit Tiefe: Kabine mit Sitzen, Licht und Leuten sichtbar, Fensterblenden, nachts warmes Licht nach draussen
101. [x] (17.1: gleiche Behandlung wie die Linienflugzeuge) (Luis 25.12.: «und F/L-18 detaillierter und Helikopter und Privat genau so detailliert wie alle andern») F/L-18, H145, E-160 und M-24 aussen auf denselben Stand wie die Linienjets: Bleche und Fugen, Klappen und Schächte, Fahrwerk, Sonden, Lichter, Beschriftungen, Glas mit Innenraum
**Erlebnis**
95. [x] (17.2: Kopfbewegung in js/gearfx.js (kopf), gefedert aus den wirklichen Beschleunigungen; 17.4: der Stoss beim Aufsetzen ging verloren – gemessen und behoben: 1 m/s Sinken = 1,4 cm Nicken, 3 m/s = 7 cm, nach 0,3 s ausgefedert) Man spürt das Flugzeug: Kopf bewegt sich mit Kräften, Rütteln bei Klappen, Fahrwerk und Turbulenz, Aufsetzen mit Nachwippen
96. [x] (17.2: js/camera.js; Zuschauer am Zaun, Kamera legt sich mit in die Kurve) Kamera wie im Film: weiche Aussenkameras, Vorbeiflug vom Zaun aus, Fensterplatz über dem Flügel
97. [x] (17.2: js/ton.js (tal); 17.4: im Spiel aufgenommen und ausgewertet – Echo bei 170 m links nach 1,000 s, bei 300 m rechts nach 1,765 s; Vorbeiflug fällt um eine knappe Oktave; Pegel aller 20 Flugzeuge angeglichen (PGL)) Klang im Raum: Kabine, Cockpit und draussen klar verschieden, Vorbeiflug mit Doppler, Echo in den Bergen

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

## Version 17.4 und danach
109. [x] (17.5: js/e160.js neu, nach Fotos der ACH160) (Luis 26.12.: «der Luxushelikopter sieht nicht echt aus») E-160 von aussen und innen überarbeiten. Mir fällt auf (Bild w_n16): Rumpf aus glatten, einfachen Formen ohne Blechstösse und Türfugen, Rotorkopf grob, Sitze als helle Klötze, Leute als schwarze Umrisse, Lack fast ohne Zeichnung, Kufe hängt ohne Streben unter dem Rumpf (die echte H160 hat ein Räderfahrwerk, das einfährt)
110. [x] (17.4: js/lotrecht.js) Häuser in Zürich, Genf, Basel, Bern, Lugano und St. Gallen stehen gerade; vorher waren rund 70 % der Wände verzogen oder hatten Löcher (selbst bemerkt)
111. [x] (17.4: js/blitz.js) Blitze mit Ästen, aus der Wolke heraus, mit Nachflackern und Schein im Regen
112. [x] (17.4: js/realcity.js, js/osmhouses.js, js/gfx.js) Fenster in der Nacht: jedes Haus eigene Belegung, Zimmer verschieden hell, Rollläden
113. [x] (17.4: js/world3d.js) Ferne Bäume schweben nicht mehr über Graten
114. [x] (17.4: js/ortho.js) Goldene Lärchenflächen im Luftbild ohne graue Säume
115. [x] (17.5: js/insassen.js, Schalter in Optionen und Pausenmenü) (Luis 26.12.: «ich finde generell die leute in den kabinen manchmal unnötig, kannst du einen button machen, in dem man entscheiden kann, ob man menschen in den fahrzeugen sieht oder nicht») Schalter in den Optionen «Leute in den Flugzeugen»: ein/aus, gilt für Piloten und Gäste in allen Flugzeugen und in den Vorschaubildern des Hangars, wirkt sofort, bleibt gespeichert, auch am Handy
116. [x] (17.5: js/flugbild.js, bilder/flug.bin, tools/mkflugbilder.mjs) (Luis 26.12.: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder») Handy, Flugzeugauswahl: normale Flugzeugbilder (wie im Hangar) statt der Werbebilder
117. [ ] (Luis 26.12. zum Bild L-340 Stretch Aletsch: «L340 mit gletscher ein bisschen surreal») Gletscher und Felswände aus der Nähe echter: Fels unscharf und verschmiert, Eis wie graue Streifen, Licht flach, kaum Spalten und Schatten; Vergleich mit Fotos vom Aletschgletscher
118. [x] (17.6: js/warte.js) (selbst bemerkt 26.12. bei den neuen Screenshots) Keine 3D-Wolken im ganzen Flug, wenn man losfliegt, bevor die Wolken geladen sind
119. [~] (17.7 gebaut, Luis prüft: js/copilot.js) (Luis 26.12., Bild ref/luis-bugs/2026-12-26-vor-dem-start-bleibt.jpg: «vor dem start liste geht nicht weg») Copilot «Vor dem Start» 8/8 «Bremse lösen» steht nach fast 10 Minuten Flug noch im Bild; muss spätestens beim Abheben verschwinden, die letzten Schritte gelten dann als erledigt
120. [~] (17.7/17.9 gebaut: Propellerscheibe aussen und im Cockpit geprüft) (17.7 gebaut: Propellerscheibe) (selbst bemerkt im gleichen Bild) Flügelansicht in der Nacht: heller, durchsichtiger Bogen mitten im Bild
121. [~] (17.7 gebaut, Luis prüft: Augenhöhen-Kugeln versetzt (ck/a343.js schieb)) (Luis 26.12., Bild ref/luis-bugs/2026-12-26-l346-cockpit-11fps-punkt-scheibe.jpg: «rot weisser punkt auf scheibe») L-340 Stretch, Cockpit nachts: dunkler Balken mit roten und weissen Lichtern in der rechten Scheibe
122. [ ] (Luis 26.12.: «beim materhorn jet gibt es lücken im flügel wie vorhin bei anderen wenn die räder draussen sind») M-24: Lücken im Flügel bei ausgefahrenem Fahrwerk schliessen
123. [ ] (Luis 26.12.: «alle windschutzscheiben nochmals kontrollieren») Windschutzscheiben aller 20 Flugzeuge prüfen, von aussen und aus dem Cockpit
124. [ ] (Luis 26.12.: «klappen und räder aller fahrzeuge») Klappen, Fahrwerk, Räder und Fahrwerksklappen aller 20 Flugzeuge prüfen: ein- und ausgefahren und während der Bewegung
125. [ ] (Luis 26.12.: «überarbeitung des FL18 also die düsen und wie die flammen aussehen») F/L-18: Düsen und Nachbrennerflammen neu
126. [ ] (Luis 26.12.: «geräusche auch nochmals erheblich überarbeiten») Klang aller Flugzeuge erheblich überarbeiten, F/L-18 zuerst
127. [ ] (Luis 26.12.: «fahrzeuge fahren durch flugzeuge oder kommen und gehen aus dem nichts») Fahrzeuge auf dem Flughafen: um Flugzeuge herumfahren, aus Garagen oder Strassen kommen und dorthin zurückfahren
128. [~] (17.7 gebaut, Luis prüft: Kabinenaufnahme weg, Ansagen standardmässig aus) (Luis 26.12.: «die menschen sollen keine geräusche machen das stört nur») Geräusche von Leuten (Stimmen, Schritte, Einsteigen) entfernen
129. [ ] (selbst bemerkt, Bild ref/luis-bugs/2026-12-26-l346-cockpit-11fps-punkt-scheibe.jpg) Cockpit L-340 Stretch nachts: 11 FPS, Grafikkarte 62 ms, Prozessor 61 ms (Flügelansicht im gleichen Flug 31 FPS)
130. [~] (17.7 gebaut) (selbst bemerkt, Bild ref/luis-bugs/2026-12-26-l346-cockpit-11fps-punkt-scheibe.jpg) Kompakte Anzeige auf dem Laptop verdeckt den Text der Aufgabe im Cockpit
131. [ ] (Luis 26.12.: «feuerwehrflugzeug sieht gar nicht real aus also wirklich null») Feuerwehr FV-515 von aussen neu nach Fotos des Vorbilds, gleich gründlich wie der E-160 in 17.5: Rumpf, Lack, Blechstösse, Propeller, Fahrwerk, Scheiben, Cockpit von aussen
132. [~] (17.7 gebaut, Luis prüft: js/zeit.js) (Luis 26.12., Bild ref/luis-bugs/2026-12-26-schatten-ziehen-nach.jpg: «die schatten ziehen extremst hinterher») T-12 beim Abheben in der Nacht: dunkle Schlieren von den Rädern bis zu den Pistenstreifen. Von Luis bestätigt: mit Kantenglättung «Vierfach» sind die Schlieren weg. Ursache: zeitliche Kantenglättung (zeit in bild.js, Auto = an auf Laptop-Grafik) nimmt bewegte Schatten aus dem alten Bild mit; auch Scheinwerferschatten prüfen
133. [~] (17.7 gebaut: js/env.js glowVS) (selbst bemerkt, gleiches Bild) Lichter an der Piste sind unten gerade abgeschnitten (halbe Kugeln)

## Version 18: Perfektion (neue Liste 30.12.2026; ersetzt die Fassung vom 26.12.)
Luis: «zuerst das, was wir haben, so gut wie nur möglich», keine neuen Ideen, bis das hier fertig ist. **Bauen erst auf «jetzt machen».**
Grundlage: alle Flugzeuge aus 6 Richtungen angesehen (tw/audit.sh, E-160 nicht, der wurde für 17.5 geprüft), Fensterreihen genau von der Seite (tw/fenster.py), Abfertigung und 7 Orte der Welt (tw/welt18.sh), Helikopter nachgerechnet (tw/helisim.mjs). Cockpits und Klang sind noch nicht einzeln geprüft.
Regeln: Vorbild ist der E-160. Ein Flugzeug nach dem anderen, zuerst Fotos, dann bauen. Prüfen in Bewegung, nicht nur im Standbild. Abgehakt wird erst, wenn Luis es im Spiel gesehen hat.

### 1. Kleine Fehler, die beim Spielen stören
Punkte 119 (Liste «Vor dem Start» geht nicht weg; Ursache bekannt), 132 (Schatten ziehen nach; Ursache bekannt, mit «Vierfach» weg), 128 (Menschen ohne Geräusche), 130 (Leiste verdeckt Text), 120 (heller Bogen nachts), 121 (rot-weisser Punkt auf der Scheibe), 133 (Pistenlichter abgeschnitten)
149. [~] (17.7/17.10 gebaut, Luis prüft: js/biegung.js) (17.7 gebaut, Luis prüft: js/biegung.js) (Luis 27.12.: «L350 wobbled zu fest») Vermutlich die Flügel: js/biegung.js, L-350 hat mit 2,6 m den grössten Ausschlag aller Flugzeuge und nur 11 % Dämpfung; auch prüfen, ob das ganze Flugzeug schaukelt
185. [~] (17.7/17.10 gebaut, Luis prüft) (17.7 gebaut, Luis prüft) (Luis 30.12.: «zum Teil biegen sich die Flügel auch zu fest») Durchbiegung aller Flugzeuge kleiner und ruhiger, zusammen mit 149. Gefunden in js/biegung.js: im Geradeausflug wenig (L-350 rund 0,9 m), in Kurven und Böen aber bis zum Anschlag (L-350 4,9 m, L-380 4,0 m, L-340 Stretch 3,8 m, L-330/L-340 3,6 m, L-747 3,4 m, Segler 1,4 m), weil der Weg gerade mit der Last wächst und kaum gedämpft ist (11 %). Mit Fotos im Flug abgleichen, Anschlag tiefer, mehr Dämpfung
172. [~] (17.7 gebaut) Positionslichter sind am Tag riesige weisse Kugeln (alle Flugzeuge ausser Ju und F/L-18; der Segler hat in echt gar keine) – kleiner, am Tag kaum sichtbar
186. [~] (17.11 gebaut, Luis prüft: js/biegung.js biegeWdh, js/main.js replayTick) (Luis 30.12.: «anderer flaw, in der wiederholung verschwinden die flugzeuge manchmal einfach») Ursache gefunden: Durchbiegung der Flügel rechnete in der Wiederholung mit der Lage vom Flugende, das ganze Flugzeug flog aus dem Bild
187. [~] (17.11 gebaut, Luis prüft: js/audio.js) (Luis 30.12.: «der sound ist im spiel generell ausgeschalten») Im Test immer Ton. Taste N schaltet stumm, ohne dass man es nachher sieht: Anzeige «TON AUS · N». Wächter startet den Ton neu, wenn der Browser ihn abwürgt
188. [~] (17.11 gebaut, Luis prüft: tools/flugbake.js, tools/mkflug.mjs, js/parkiert.js, js/vorfeld.js) (Luis 30.12., Bild ref/luis-bugs/2026-12-30-l380-am-boden.png: «der a380 am boden sieht glitchi aus») Abgestellte Flugzeuge: Löcher im Rumpf und in den Triebwerken, kein Schatten, Lader im Flügel
189. [~] (17.11 gebaut) (Luis 30.12.: «die tante ju soll nicht das erste bild im spiel sein») Startbild am Tag und am Handy: L-350 über dem Nebelmeer
192. [~] (17.12 gebaut, Luis prüft: js/ck_airbus.js, js/main.js) (Luis 30.12., Bild ref/luis-bugs/2026-12-30-klappen-klemmen.png: «die klappen klemmen») L-320neo nach dem Start in Meiringen: Meldung «Klappen 0», Anzeige und Klappen bleiben auf 1
   Vermutung (nur Code gelesen): F.flaps wird nach Taste V wieder auf 1 gesetzt, wahrscheinlich vom Abgleich mit dem Cockpit (js/ck_basis.js Zeile 67, js/ck_airbus.js Zeile 24). Zuerst nachstellen
   Sicher falsch: Die Warnung «zu schnell für Klappen» nennt zum Einfahren Taste F, richtig ist V (js/main.js Zeile 1109)

### 2. Helikopter fliegen
140. [x] (17.7, Luis 30.12.: «helikopter gut») (17.7 gebaut, Luis prüft: js/heli.js) Helikopter-Steuerung neu (Luis: «lässt sich schlecht steuern, zieht immer auf eine Seite, sobald man einmal die Seite steuert»): Ursache suchen; loslassen heisst gerade und ruhig, Schweben und Landen einfach, Tastatur, Maus, Gamepad und Handy
   Gefunden: Ohne Flughilfe bleibt er nach 1 s Seitwärts für immer in voller Schräglage und dreht weg. Mit Flughilfe kippt er nach dem Loslassen auf die Gegenseite (14° links, dann 10° rechts), pendelt rund 10 s und zieht an den alten Ort zurück. Im Vorwärtsflug ändert 1 s Schräglage die Richtung nur um 7°.
141. [x] (17.7, Luis 30.12.: «helikopter gut») (17.7 gebaut, Luis prüft: Lektion lh und heliHilfe in js/tutorial.js) Helikopter verständlich machen (Luis: «man kommt nicht raus, wie man fliegen kann»): Anzeige der Tasten beim Start, kurzer Übungsflug Schritt für Schritt
   Im Tutorial gibt es bis jetzt keinen Helikopter.

### 3. Bei allen Linienjets gleich falsch (einmal lösen, dann überall)
173. [~] (17.12 gebaut, Luis prüft: js/linien.js feld, auflegen, weich; L-747 hat noch keine eigene Flügelverkleidung, kommt mit 159) Übergang Flügel–Rumpf: gezackter Rand, Beule, spitzer Kegel vorne, harte dunkle Kante am Bauch
174. [~] (17.12 gebaut, Luis prüft: js/aircraft.js livery) Rumpf: grosse leere weisse Flächen, graue Streifen unter den Türen, harte Farbstufe vor dem Flügel; es fehlen Blechfugen, Klappen, Sonden, feine Beschriftung
175. [~] (17.12 gebaut, Luis prüft: js/linien.js aussen, innen, zipfel, lippe) Fahrwerk (124): Klappen hängen als lose Platten, Bugschacht ohne Tiefe, Ein- und Ausfahren ohne Reihenfolge
   (Luis 30.12., Bild ref/luis-bugs/2026-12-30-l350-fahrwerkklappen.png: «was zur hölle ist mit den fahrwerkklappen los») L-350 in 17.9, Fahrwerk fährt ein: Klappen sehen im Spiel zerfetzt und gesprenkelt aus. Im Modell allein (tools/acview.mjs) sind sie ganz und der Ablauf stimmt; Verdacht: zeitliche Kantenglättung bei bewegten Teilen am eigenen Flugzeug, nachstellen mit tw/tor.sh
176. [~] (17.12 gebaut, Luis prüft: js/linien.js vorfluegel, kanu, klappenLauf) Landeklappen (124): von vorne kaum ausgefahren, kein Spalt, keine sichtbare Mechanik; Vorflügel fehlen im Bild
177. [~] (17.12 gebaut, Luis prüft: js/triebwerk.js hinten, kegelM) Triebwerke hinten: gezackter schwarzer Rand (L-350, L-380), violette Kegel, kein Blick ins Innere

191. [~] (17.12 gebaut, Luis prüft: js/flight.js STARTZEIT, tools/startsim.mjs) (Luis 30.12.: «ich habe das gefühl, dass die flugzeuge zu schnell abheben zum teil? es soll real sein wie im echten leben auch die beschleunigung etc») Startlauf und Beschleunigung wie in echt, alle Flugzeuge
   Gemessen (tools/start.sh, volle Leistung, Klappen 1): alle Linienjets heben fast gleich nach 32–36 s und 1120–1360 m ab, egal ob L-320neo (66 t) oder L-380 (420 t). Ursache: Grossraum viel zu leicht beladen (L-380 420 statt bis 560 t, L-340 Stretch 250 statt bis 380 t), darum zu viel Schub je Tonne.
   Bauen: Startgewicht nach Strecke und Beladung, reduzierter Startschub, Vr und Klappen je Gewicht, Rollwiderstand; danach Steigen, Reiseflug und Landung nachmessen. Zielwerte aus den Herstellerunterlagen
### 4. Jedes Flugzeug einzeln (Prüfkarte 134)
134. [ ] Prüfkarte je Flugzeug, gilt für alle 20: Form, Lack und Fugen, Scheiben aussen und innen (123), Türen, Klappen und Spoiler (124), Fahrwerk mit Schächten und Klappen in Bewegung (124), Räder am Boden, Triebwerke oder Propeller, Lichter, Cockpit, Schatten, Klang, Flugverhalten
152. [ ] L-320neo: Verkleidung über der Flügelwurzel gewellt, 173–176
153. [ ] L-321neo: Fensterreihe mit unregelmässigen Lücken beim Logo, gewellte Verkleidung, 173–176
154. [ ] L-330: Bauchverkleidung gezackt, Fahrwerksklappe als weisses Rechteck, 173–177
155. [ ] L-340: Cockpitscheiben zu klein und ohne Rahmen, Bauchverkleidung gezackt, 173–177
156. [ ] L-340 Stretch: wie L-340, Farbstufe am Rumpf, Logo vorne statt mittig prüfen, Punkt auf der Scheibe (121), Cockpit 11 FPS (129)
157. [ ] L-350: Flügel wackeln (149), schwarze Punkte an der Nase, dunkles Loch an der inneren Flügelkante, Türe vorne schief, Triebwerksrand gezackt
158. [ ] L-380: vordere Türe schief, beide Fensterreihen sinken gegen die Nase ab, violette Kegel, Flügelwurzel gezackt
159. [ ] L-747: hintere Türe schief, Flügel ohne Verkleidung einfach in den Rumpf gesteckt, Fensterreihe mit Lücken, Cockpitscheiben klein
160. [ ] Föhn: Logo halb vom Flügel verdeckt, Nase zu spitz, Fahrwerksklappen als weisse Platten, Flügel ohne Details, Scheiben
161. [ ] M-24: weisse Dreiecke unter Bauch und Flügel, Lücken im Flügel mit Fahrwerk draussen (122), Bauch blau statt schwarz, Farbkanten passen nicht zusammen
162. [ ] T-12: Verkleidungen unter dem Flügel zu dick und doppelt, Bugklappe als Platte, Fensterabstand ungleich, Nase ohne Details
163. [ ] Porter: Rumpf und Flügel glatt ohne Blech und Nieten, Lufteinlass nur schwarze Fläche, keine Türe zum Öffnen
164. [ ] Tante Ju: Wellblech fehlt am Bauch, verschmierte dunkle Stelle am Rumpf neben den Fenstern, keine Türe zum Öffnen
165. [ ] Feuerwehrflugzeug komplett neu (131): Bug mit Delle wie ein Kinn, Rumpf kantig und leer, Fahrwerk in einem offenen Loch, Fahrwerk verdeckt die Schrift, Wassereinlässe und Bootsstufe fehlen, Flügel wie Bretter
166. [ ] F/L-18 (125): Düsen nur schwarze Rohre ohne Lamellen, Flammen neu, lose Platten zwischen den Rädern, Piloten wie Puppen, leere Flügel ohne Träger, Haube zum Öffnen
167. [ ] Segler: Pilot mit Uniformmütze und schwarzem Balken statt Brille, keine Bremsklappen und Ruder sichtbar, Haube zum Öffnen
168. [ ] Alpina: Radverkleidungen hinten abgeschnitten, Lufteinlässe als schwarze Löcher, dicke schwarze Fensterrahmen, Haube und Blech ohne Details, Türe zum Öffnen
169. [ ] Säntis: wie Alpina, dazu Flügelübergang und Türe zum Öffnen
170. [ ] Rega (138): Grundform gut; Scheiben unten an der Nase gezackt, Kabine und Rotorkopf einfacher als beim E-160, Türen zum Öffnen
171. [ ] E-160: Türen zum Öffnen, sonst Schlusskontrolle
139. [ ] Türen (Luis: «Türen, die nicht richtig aufgehen»): die 11 Flugzeuge mit beweglicher Türe prüfen (Scharnier, Weg, Spalt, Innenraum); bei den anderen 9 (Alpina, Säntis, Segler, Porter, Tante Ju, Feuerwehr, F/L-18, Rega, E-160) Türe oder Haube neu bauen
150. [ ] (Luis 26.12.: «bei manchen Flugzeugen sind die Fenster auch schräg») Fensterreihen aller Flugzeuge gerade und in richtiger Form
123. (oben) Alle Scheiben aussen und innen: Form, Rahmen, Tönung
146. [ ] Cockpits aller Flugzeuge nach Fotos prüfen: Schalter, Anzeigen, Schrift, Licht bei Nacht, Blick durch die Scheiben
193. [ ] (Luis 30.12.: «noch eine aufgabe für die liste füge die b777 und b787 hinzu genau so detailliert wie alle andren flugzeuge») Zwei neue Flugzeuge: L-777 (Vorbild 777-300ER) und L-787 (Vorbild 787-9). Gleich gründlich wie die anderen: Aussenmodell nach Fotos und Massen, LUIS-Lackierung, Fahrwerk mit Klappen (777: Dreiachs-Hauptfahrwerk), Landeklappen, Triebwerke (GE90 gross, 787 mit gezackter Düse), stark gebogene Flügel beim 787, Cockpit, Kabine, Klang, Flugwerte, abgestellt und im Verkehr, Bilder. Zuerst prüfen: freie Vorlage mit GPL-kompatibler Lizenz; Speicherplatz im Artifact (nur rund 1,3 MB frei, vorher Platz schaffen)

### 5. Am Flughafen
143. [ ] Abfertigung am Boden neu umsetzen (Luis: «gute Idee, aber noch nicht super umgesetzt»): richtiger Ablauf und Takt; Tankschlauch am Flügel, Förderband und Lader an der Frachttüre, Catering an der hinteren Türe, Treppe oder Brücke genau an der Türe, Keile, Stromkabel, Zurückstossen; mit 127
   Gesehen: Tanklaster ohne Schlauch, Bodenstrom ohne Kabel, Treppe und Bus aus weissen Kisten, nach dem Einsteigen steht alles leer da.
144. [ ] Menschen am Flughafen: Aussehen, Gang, Wege (nicht durch Dinge hindurch), Treppensteigen
   Gesehen: Arme kleben am Körper, Köpfe und Kleider sind Klötze, vor der Treppe steht niemand an.
127. (oben) Fahrzeuge fahren durch Flugzeuge oder kommen aus dem Nichts
145. [ ] Alle anderen Fahrzeuge nach dem gleichen Massstab: Flughafenfahrzeuge, Autos, Züge, Schiffe, Seilbahnen
178. [ ] Vorfeld und Hallen: Riesenhalle in Genf als leere graue Wand, Fenster der Gebäude ausgefranst, Belag mit dunklen Flecken, gelbe Linien brechen in der Ferne ab
190. [ ] (Luis 30.12.: «militär flughäfen auch machen auf die liste») Militärflugplätze nach Fotos und Karten: Payerne, Emmen, Meiringen (Kaverne im Fels), Alpnach, Dübendorf, dazu Sitten und Locarno mit ihrem Militärteil. Flugzeugunterstände, Rollwege, Kampfjets und Helikopter der Armee, Tarnanstrich
   Im Spiel schon als Piste vorhanden: Payerne, Emmen, Meiringen, Alpnach. Es fehlen Dübendorf und Locarno.

### 6. Klang
142. [ ] Geräuschkulisse (mit 126, 128): jedes Triebwerk einzeln nach Aufnahmen, Fahrwerk, Klappen, Wind, Rollen, Aufsetzen, Cockpit, Helikopter, Flughafen; Lautstärken und Übergänge
   Berichtigt 30.12.: Es gibt schon echte Aufnahmen (js/ton.js, data/ton.bin, 130 Klänge, frei nach GPL/CC0). Aber: 10 Jets teilen sich zwei Grundaufnahmen und unterscheiden sich fast nur in der Tonhöhe, T-12, Porter und Feuerwehr teilen sich eine, beide Helikopter auch. Ziel: hörbar eigene Stimmen, bessere Mischung.

### 7. Welt
151. [ ] (Luis 26.12.: «auch die Welt sonst soll mehr Details erhalten») Mehr Details in der ganzen Welt, mit 147
179. [ ] Boden zwischen Häusern ist verwaschenes Luftbild (Zofingen, Langnau): Strassen, Trottoirs, Plätze, Zäune, Hecken, parkierte Autos
180. [ ] Häuser: Fenster nur aufgemalt, viele weisse Blöcke, nachts alle Fenster gleich beige; Rahmen, Läden, Vordächer, Kamine, Innenlicht verschieden
181. [ ] Bäume aus der Nähe: runde Kugeln mit grossem Blattmuster, zu dunkle Schatten; mehr Arten und Formen
182. [ ] Fels (117) sieht aus der Nähe aus wie eine Ziegelmauer, Grat mit eckigen Zacken, zu dunkel, kaum Schnee
183. [ ] Seeufer: harte Kante und flacher braun-grüner Streifen; Schilf, Steine, Stege, Mauern
194. [ ] (Luis 30.12., Bild ref/luis-bugs/2026-12-30-alpnach-see.png: «was ist das bei meiringen») Staudamm am Wichelsee, südlich vom Flugplatz Alpnach: glatte grüne und graue Platte ohne Mauerwerk, Gras und Strasse; ein Ende erreicht das Ufer nicht, das Wasser läuft daran vorbei. Ufer des Sees ist treppenförmig (Kartenraster, mit 183). Alle Dämme aus js/damm.js gleich prüfen
184. [~] (17.8/17.9 gebaut, Luis prüft: js/luzern.js, js/luzern_geo.js; offen: gleichförmige Häuser (180), Boden (179)) (17.8 gebaut, Luis prüft: js/luzern.js, js/luzern_geo.js) (Luis 30.12.: «Luzern sieht scheisse aus», «Kapellbrücke komplett falsch») Luzern neu, nach Fotos und Karte. Gefunden (js/attractions.js, tw/welt18.sh Bild b2):
   - Kapellbrücke: im Spiel 359 m lang, schnurgerade und entlang des Ufers; in echt rund 200 m, mit Knick, schräg über die Reuss. Steht auf Land. Ganzer Boden rot, weil die Blumen als Platte über die volle Breite gebaut sind. Keine Brüstung, keine Pfähle im Wasser, keine Giebelbilder
   - Das lange Dach, das sie kreuzt, ist vermutlich die richtige Brücke aus den Kartendaten, als Haus gebaut: prüfen, weg damit, Lage davon übernehmen
   - Wasserturm: glattes Rohr ohne Fenster, Kanten und Mauerwerk, steht auf der Wiese statt im Wasser
   - Reuss fehlt in der Altstadt (graue Fläche)
   - KKL nur ein grauer Quader, ohne das grosse Vordach
   - Altstadt: gleiche Häuser mit aufgemalten Fenstern, Museggmauer, Hofkirche, Jesuitenkirche, Seebrücke und Quai prüfen
147. [ ] Welt aus der Nähe (mit 117, 133): Fels, Eis, Pisten, Gebäude, Bäume, Wasser

### 8. Tempo und Anzeige
Punkte 62, 79, 10, 129: Laptop am Flughafen 25 FPS, L-340 Stretch im Cockpit 11 FPS; Ziel 60, am Flughafen mindestens 40. Braucht «Bericht vom letzten Flug».
148. [ ] Anzeige und Menüs auf Laptop und Handy: nichts überlappt, nichts bleibt hängen (mit 119, 130)

Reihenfolge: 1 → 2 → 3 → 4 (zuerst Feuerwehr, F/L-18, M-24, L-350) → 5 und 6 → 7. Teil 8 läuft bei jedem Schritt mit.

## Später / offen
- Ideen-Doc aus Analysebericht 4 (noch nicht entschieden)
