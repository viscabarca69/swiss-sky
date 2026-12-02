# Entwicklungswerkzeuge (Testumgebung von Claude)
Erwartete Pfade: Repo unter /home/claude/swiss-sky, three.js 0.160 unter /home/claude/tools/node_modules/three
(`mkdir -p /home/claude/tools && cd /home/claude/tools && npm i three@0.160.0`), Chrome unter /usr/bin/google-chrome, Python-Playwright.
- `shots_probe.py spec.json` – Screenshots im Spiel. Spec-Liste: name, plane, ap, js (läuft nach dem Start, A=window.__af, G, F, S),
  cam [x,y,z,tx,ty,tz,fov] mit rel:true = relativ zum Flugzeug (rechts, oben, vorne), tp [lat,lon,hAGL] = Flugzeug versetzen, probe = JS-Ausdruck für die Ausgabe, wait ms.
  Bilder: /tmp/s_<name>.png. `A.setStream(false)` schaltet den Luftbild-Stream aus (Gelände-Shader sichtbar). Beispiel: beispiel_gate.json (Gate-Ansicht Zürich).
- `shot.py id:view …` + `view.html` – Flugzeugmodell allein (Ansichten side, wing, front, belly, q; FLAP=1 Klappen aus). Bilder /tmp/v_<id>_<view>.png.
- `offline_test.py` – lädt die Offline-Datei /home/claude/out/Swiss Sky.html ohne Internet. `freeze_test.py` – Einfrier-Test.
- CI-Rauchtest: tools/test/smoke.mjs (lokal: CHROME=/usr/bin/google-chrome THREE_DIR=/home/claude/tools/node_modules/three node smoke.mjs <repo>).
- `anflug/` – Anflugplaner prüfen. `python3 probe.py analyse.js alle.json r.json` rechnet für alle Flugplätze, sichere Pisten, Flugzeuge, 8 Richtungen,
  3 Distanzen und 3 Höhen die Bahn (approach.js direkt) und misst steilstes Steigen/Sinken, Überhöhe am FAF (vex), Kreise, Rechenzeit; `python3 auswertung.py r.json`
  fasst zusammen (~20 min). `python3 probe.py flytest.js flug.json f.json` fliegt Szenarien mit Autopilot (alle 5 s Höhe Flugzeug/Bahn, Phase, Tempo).
