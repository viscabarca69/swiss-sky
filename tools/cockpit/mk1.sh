# mk1.sh id …: FlightGear-Cockpit einlesen
cd /home/claude/ck; for i in "$@"; do python3 - "$i" <<'P' > /tmp/mk.arg
import json,sys
c=json.load(open('/home/claude/ck/cks.json'))[sys.argv[1]];print('/home/claude/fgq/'+c['r']);print(c['x']);print(json.dumps(c.get('o',{})))
P
mapfile -t A < /tmp/mk.arg; timeout 500 python3 -W ignore /home/claude/wip/fg_cockpit.py "${A[0]}" "${A[1]}" $i /home/claude/ck "${A[2]}" 2>&1 | sort | uniq -c | sort -rn | cut -c1-${B:-400} | head -${N:-10}; done
