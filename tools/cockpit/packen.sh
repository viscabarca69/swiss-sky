# packen.sh <key …> – nur neu packen (Netz unverändert) und nach dev kopieren
cd /home/claude/ck; for k in "$@"; do python3 /home/claude/wip/ckpack.py $k $k.ck "$(python3 -c "import json;print(json.dumps(json.load(open('/home/claude/ck/cks.json'))['$k'].get('p',{})))")" 2>&1 | tail -1; cp $k.ck /home/claude/neu/data/ck/$k.bin; cp $k.ck /home/claude/dev/data/ck/$k.bin; done; echo FERTIG
