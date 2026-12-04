# Werkzeuge für den Modell-Abgleich (Stand 14.5)

Alle Skripte erwarten feste Pfade: Kopien nach `/tmp/`, Repo in `/home/claude/swiss-sky`,
Werkzeugordner `/home/claude/tools` mit `node_modules` (three, playwright, esbuild, eslint)
und `view_modelle.html` als `/home/claude/tools/view.html`.

Referenzmodelle (FlightGear, GPL) per `git clone --filter=blob:none --no-checkout` von github.com/FGMEMBERS
nach `/tmp/fg/<name>` holen und nur die .ac/.xml-Dateien auschecken, z. B. 747-8i, A340-600, FGMEMBERS_A340-313X,
FGMEMBERS_A330-300-Prestes, A321, A380, A350XWB, 747-400 (JSBSim mit Boeing-Stationen), c172p, PC-12, ...

- `acsil.py` – .ac-Parser (Objekte, Vertices, Flächen)
- `fgsil.py cfg/fg_X.json` – Silhouetten des FG-Modells (Seite/Oben/Vorne) -> /tmp/fgs_<name>_<view>.png
- `ortho.py cfg/os_oXXX.json` – unsere Silhouetten -> /tmp/o_<name>_S/T/F.png
- `cmpsil.py <fg> <ours>` – Überlagerung (weiss = beide, rot = nur FG, cyan = nur wir)
- `rowcmp.py` / `colcmp.py` – Kanten zeilen-/spaltenweise in Metern vergleichen
- `fgm.py` – FG-Modell vermessen (Rumpfzeilen, Flügel-/Leitwerksgrundriss)
- `dumpfus.py <id> out.json` + `xsec.py` / `xprof.py` / `xfit.py` – Rumpfquerschnitte FG vs. unser Modell
- `mv.py spec.json` – schattierte Ansichten (cam relativ zur Länge, z ab Nase)
- `ovl.py` – Modell über Foto legen
- `smoke_run.mjs` – Smoke-Test (Zeile `flights` anpassen), `offtest.py` – Offline-Datei testen
