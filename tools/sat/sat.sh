# sat.sh <szenen.json> <nummern|alle> [b h] – REPL mit Satellit starten und fotografieren (Hintergrund, Protokoll /tmp/sat.txt)
: > /tmp/sat.txt; cd /home/claude/tw; bash kach.sh >> /tmp/sat.txt; KACH=1 W=640 H=360 bash start.sh >> /tmp/sat.txt; python3 sat.py "$1" "$2" ${3:-1920} ${4:-1080} >> /tmp/sat.txt 2>&1
