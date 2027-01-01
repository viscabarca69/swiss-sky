# wkl.sh <name> [JSC_logGC] – WebKit-Messung von dev, Ergebnis /tmp/wk_<name>.txt
cd /home/claude/dev; . ~/env.sh; bash tools/dev/handy/marken.sh 2>&1 | tail -3; export THREE_DIR=/home/claude/tw/node_modules/three; rm -f /tmp/wkd.txt
LISTE="$LISTE" TIPP="$TIPP" MALLOC_MMAP_MAX_=0 MALLOC_ARENA_MAX=1 MALLOC_TOP_PAD_=1000000 JSC_logGC=1 NETTO=1 OHNEB=1 timeout 2600 python3 tools/dev/handy/wkm.py /tmp/mk > /tmp/wk_$1.txt 2>&1
grep "Start\|netto\|!!\|Zustand" /tmp/wk_$1.txt | cut -c1-220; grep "Anfang" /tmp/wk_$1.txt
python3 - <<'P'
import re
t=open('/tmp/wkd.txt').read()
ev=re.findall(r'START M (\d+)kb => (\w+)Collection|(\d+)kb, cycle|=> (\d+)kb',t)
out=[];cur=None
for a,k,c,d in ev:
    if a:cur=[k,int(a)//1024,None];out.append(cur)
    elif cur:cur[2]=int(c or d)//1024
print(' '.join(f"{k[0]}{a}>{b}" for k,a,b in out))
P
