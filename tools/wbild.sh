# wbild.sh <kurz> – laufende Wiederholung in allen sieben Einstellungen fotografieren → /tmp/wb_<kurz>.jpg
cd /home/claude/tw; for m in 0 1 2 3 4 5 6; do ZT=100 ./re.sh "window.__noPerf=1;const RP=A.__RP;if(A.state!=='replay')A.__startReplay();RP.t=Math.min(20,(A.G.rec.length-1)*.05);RP.mode=$m;RP.lock=true;RP.reanchor=true;RP.pause=false;RP.speed=1;RP.camT=9;for(let i=0;i<8;i++)await new Promise(r=>setTimeout(r,120));const w=RP.mode;RP.camT=99;return $m+' → '+w+' '+A.cam.position.distanceTo(A.G.model.position).toFixed(0)+' m'"; echo; bash bildt.sh /tmp/wb$m.png >/dev/null; done
python3 - $1 <<'P'
import sys
from PIL import Image,ImageDraw
S=Image.new('RGB',(550*3,310*3))
for m in range(7):
    a=Image.open(f'/tmp/wb{m}.png').convert('RGB').resize((550,310));ImageDraw.Draw(a).text((6,290),str(m),fill='red');S.paste(a,((m%3)*550,(m//3)*310))
S.save(f'/tmp/wb_{sys.argv[1]}.jpg',quality=85)
P
