# Swiss Sky

**Die ganze Schweiz. Aus dem Cockpit.** Ein Flugsimulator, der direkt im Browser läuft – ohne Installation, ohne Konto.

### [▶ Jetzt spielen](https://viscabarca69.github.io/swiss-sky/)

![L-380 am Abend über dem Berner Oberland](bilder/l380-abend.jpg)

| | |
|---|---|
| ![Goldene Lärchen am Silsersee](bilder/mehr/silsersee-herbst.jpg) | ![Rega vor der Staumauer Grande Dixence](bilder/mehr/rega-grande-dixence.jpg) |
| ![Regenbogen über dem Zürichsee](bilder/mehr/regenbogen-zuerichsee.jpg) | ![L-340 Stretch über dem Aletschgletscher](bilder/mehr/l346-aletsch.jpg) |
| ![Tante Ju über dem Urnersee](bilder/tante-ju-urnersee.jpg) | ![F/L-18 am Matterhorn](bilder/fl18-matterhorn.jpg) |
| ![L-350 über dem Nebelmeer](bilder/l350-nebelmeer.jpg) | ![L-747-8 über Zürich bei Nacht](bilder/l747-zuerich-nacht.jpg) |
| ![Feuerwehr über dem Thunersee](bilder/feuerwehr-thunersee.jpg) | ![Anflug auf Zürich im Cockpit der L-320neo](bilder/mehr/cockpit-l320.jpg) |
| ![Flugshow über Luzern](bilder/mehr/flugshow-luzern.jpg) | ![Matterhorn M-24 im Engadin](bilder/m24-engadin.jpg) |

## Was drinsteckt

- **Eine Karte, 370 × 370 km:** von Genf bis ins Engadin, von Basel bis ins Tessin, mit echten Höhendaten, 255 Seen, 95 Staumauern, Gletschern, rund 300 Orten und 21 Flugplätzen
- **20 Luftfahrzeuge mit bedienbarem 3D-Cockpit:** vom Segelflugzeug bis zur L-380, mit Autopilot am echten Bedienfeld; ein Copilot führt dich vom dunklen Cockpit bis zum Aussteigen am Ziel
- **Echter Klang** aus 130 Aufnahmen: Triebwerke, Fahrwerk, Wind und Echo in den Bergen
- **Räumliche Wolken und echtes Licht:** Gewitter, Nebelmeer, Föhn, durchziehende Fronten mit Regenbogen, zwölf Monate von der Blumenwiese bis zur goldenen Lärche – oder das Wetter von jetzt
- **Zusammen fliegen:** bis zu 8 Leute, direkt von Browser zu Browser
- **Über 3 Millionen Gebäude** an ihrem echten Platz, acht Städte in 3D
- **Flugschule, Karriere, freier Flug:** 9 Lektionen, 54 Missionen, Aufträge, eigene Airline und eine Geschichte in neun Kapiteln, vom Segelflieger zum Captain
- **Lebendige Flughäfen:** Passagiere steigen ein, Koffer werden geladen, im Winter wird enteist
- **Rega, Feuerwehr, Flugshow:** Lawinensuche mit Seilwinde, Waldbrände löschen, mit sechs F/L-18 und Rauch über Luzern
- **Film und Album:** Das Spiel schneidet aus deinem Flug einen Clip und klebt Fotos von 48 Orten ins Album
- **Funk und Verkehr** auf Deutsch oder Englisch, Anflugplaner, Autoland, Fotomodus und Wiederholung

## Flotte

Alpina · Säntis SR22 · Segler · Porter P-6 · Tante Ju · Titlis T-12 NGX · Föhn RJ-100 · L-320neo · L-321neo · L-330neo · L-340 · L-340 Stretch · L-350 · L-747-8 · L-380 · F/L-18 · Matterhorn M-24 · Rega H145 · Edelweiss E-160 · Feuerwehr FV-515

## Was du brauchst

Einen aktuellen Browser (Chrome, Edge, Firefox oder Safari). Am besten am Computer mit Tastatur oder Controller; Handy und Tablet gehen auch, mit einfacherer Grafik. Läuft es ruckelig, hilft unter *Optionen* die Voreinstellung «Laptop (flüssig)».

| Taste | |
|---|---|
| W / S | Schub |
| ↓ / ↑ | Nase hoch / runter |
| A / D | Kurve |
| F / V · G · B | Klappen · Fahrwerk · Bremse |
| C · M · P | Kamera · Karte · Pause |
| X | Checkliste |
| Y | Zusammen fliegen |

## Zusammen fliegen

Im Menü auf **Zusammen fliegen** → **Freund einladen**, Link schicken, den Antwort-Link deines Freundes öffnen – verbunden. Hinter manchen Mobil- und Firmennetzen klappt es nicht, weil es keinen Vermittlungsserver gibt.

## Aufbau

Reines JavaScript mit [three.js](https://threejs.org) (MIT), kein Build nötig: `index.html` über einen Webserver öffnen. `NOTES.md` erklärt die Technik, `PLAN.md` ist die Arbeitsliste, `tools/` enthält Umwandler und Tests.

Gebaut von Luis mit Claude.

## Datenquellen und Lizenzen

- Höhenmodell swissALTIRegio, Gebäude swissBUILDINGS3D 3.0, Luftbilder SWISSIMAGE – Quelle: Bundesamt für Landestopografie swisstopo
- Rollwege, Standplätze, Gebäude-Grundrisse, Strassen, Bahnen, Seilbahnen und Flüsse: © OpenStreetMap-Mitwirkende (ODbL)
- Geschosse: Gebäude- und Wohnungsregister, Bundesamt für Statistik BFS · Wald: Waldmischungsgrad LFI, BAFU / WSL
- Luftbild Frankreich: IGN – BD ORTHO (Licence Ouverte Etalab 2.0) · Live-Wetter: [Open-Meteo](https://open-meteo.com) (CC BY 4.0)
- Flugzeugmodelle und Cockpits: umgewandelt aus [FlightGear](https://www.flightgear.org) und verwandten Projekten (GNU GPL v2) – Autorinnen und Autoren in [LICENSE-FLIGHTGEAR.txt](LICENSE-FLIGHTGEAR.txt)
- Klänge: aus FlightGear-Flugzeugprojekten (GNU GPL), Einzelheiten in LICENSE-FLIGHTGEAR.txt
- Funkstimmen: erzeugt mit Piper (Stimmen LibriTTS CC BY 4.0, Thorsten CC0)

LUIS AIRLINES ist erfunden. Swiss Sky gehört zu keinem Flugzeughersteller und keiner Fluggesellschaft und ist nicht für die echte Navigation geeignet.
