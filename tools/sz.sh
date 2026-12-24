# sz.sh '<Szenen-JSON>'  → /tmp/wa.png (Übersicht, 2 Spalten)
. ~/env.sh; cd /home/claude/tw; rm -f /tmp/s_*.png; timeout ${TO:-560} node sz.mjs "$1" | cut -c1-1500
python3 - "$1" <<'P'
import json,sys,os
from PIL import Image
L=[Image.open(f'/tmp/s_{s["n"]}.png').convert('RGB') for s in json.loads(sys.argv[1]) if os.path.exists(f'/tmp/s_{s["n"]}.png')]
n=len(L)
if n==1:L[0].save('/tmp/wa.png')
elif n:
    W=Image.new('RGB',(1600,450*((n+1)//2)))
    for i,q in enumerate(L):W.paste(q.resize((800,450),Image.LANCZOS),((i%2)*800,(i//2)*450))
    W.save('/tmp/wa.png')
P
