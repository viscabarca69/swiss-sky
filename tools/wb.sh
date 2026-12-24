# wb.sh <szenen.json> [nummern] → /tmp/w_*.png und Übersicht /tmp/wa.png
. ~/env.sh; cd /home/claude/tw; rm -f /tmp/w_*.png; timeout ${TO:-580} node wb.mjs "$1" "$2" | cut -c1-500
python3 - <<'P'
import glob
from PIL import Image
L=sorted(glob.glob('/tmp/w_*.png'));W=Image.new('RGB',(1600,450*max(1,(len(L)+1)//2)))
for i,f in enumerate(L):W.paste(Image.open(f).convert('RGB').resize((800,450),Image.LANCZOS),((i%2)*800,(i//2)*450))
W.save('/tmp/wa.png')
P
