#!/bin/bash
# 17.34 (223): grosse Prüfung vor jeder Version – bash tools/pruefung.sh [kurz|voll]  → /tmp/pruefung.txt, letzte Zeile «PRUEFUNG OK» oder «PRUEFUNG FEHLER n»
# Läuft nacheinander (immer nur ein Browser, sonst reicht der Speicher nicht): ganze Flüge, Missionen, Lektionen, Löchersuche, Lecksuche, Handy-Speicher in WebKit.
# kurz = rund 20 Minuten mit wechselnder Auswahl je Tag, voll = alles (rund 3 Stunden)
R=/home/claude/dev; TW=/home/claude/tw; A=${1:-kurz}; O=/tmp/pruefung.txt; : > $O; . ~/env.sh
cp $R/tools/dev/vollflug/* $R/tools/dev/missionen/* $R/tools/dev/lektionen/* /tmp/; cp $R/tools/loecher.mjs $R/tools/dev/handy/leck.mjs $TW/
python3 $R/tools/pruefung.py wahl $A > /tmp/pr_wahl.sh; . /tmp/pr_wahl.sh
bash /tmp/reihe.sh "$FLUEGE" /tmp/pr_flug.txt
LIM=3500 NS=6 bash /tmp/mission.sh "$MISSIONEN" /tmp/pr_mis.txt
bash /tmp/lektion.sh "$LEKTIONEN" /tmp/pr_lek.txt
mkdir -p /tmp/pr_lo; rm -f /tmp/pr_lo/*; for t in $LOECHER; do (cd $TW; timeout 500 node loecher.mjs $R /tmp/pr_lo ${t%%:*} ${t#*:} > /dev/null 2>&1); done
if [ ! -d /tmp/three_l ]; then python3 $R/tools/pruefung.py three $TW/node_modules/three; fi
(cd $TW; THREE_DIR=/tmp/three_l timeout 1500 node leck.mjs $R handy $LECK > /tmp/pr_leck.txt 2>&1)
if which WebKitWebDriver > /dev/null; then LISTE="$HANDY" TIPP="#hsPlay" bash $R/tools/dev/handy/wkl.sh pr > /tmp/pr_handy.txt 2>&1; fi
python3 $R/tools/pruefung.py auswerten | tee -a $O
