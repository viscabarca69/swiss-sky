# klbild.sh <flugzeug> <ziel.png> 'gp|kx,ky,kz|tx,ty,tz|fov' … – Fahrwerksphasen im Flug fotografieren (Kamera im Flugzeugrahmen)
P=$1;Z=$2;shift 2
./re.sh "window.__gpFix=null;window.__dbgCam=null;document.getElementById('desk').style.display='none';if(A.state==='pause')A.keyAction('KeyP');A.startFlight({rev:false,weather:'fair',wind:'light',hour:13,plane:'$P',ap:'ZRH16',air:true});await new Promise(r=>setTimeout(r,1500));A.keyAction('KeyP');return A.state" >/dev/null
i=0;L=""
for v in "$@";do IFS='|' read g k t f <<<"$v"
./re.sh "const G=A.G,F=G.F;F.gearPos=$g;F.gear=$g>0.5;for(const L of (G.model.userData.parts.fg||{legs:[]}).legs)L.ext=1;A.animateModel(G.model,{gearPos:$g,flapPos:0,rpm:0.6,groundSpeed:0,ail:0,elev:0,rud:0,night:0,onGround:false},0,0.0001);G.model.updateMatrixWorld(true);const v=(x,y,z)=>new A.THREE.Vector3(x,y,z).applyQuaternion(G.model.quaternion).add(G.model.position);const c=v($k),t=v($t);window.__dbgCam=[c.x,c.y,c.z,t.x,t.y,t.z,$f];let st=document.getElementById('nh');if(!st){st=document.createElement('style');st.id='nh';st.textContent='body>*:not(#c):not(script){visibility:hidden!important}';document.head.appendChild(st);}return 1" >/dev/null
K=3 bash bildt.sh /tmp/kb_$i.png >/dev/null; L="$L /tmp/kb_$i.png"; i=$((i+1)); done
python3 - $Z $L <<'P'
import sys
from PIL import Image
L=[Image.open(p).convert('RGB') for p in sys.argv[2:]];w,h=L[0].size;c=2 if len(L)>1 else 1
W=Image.new('RGB',(w*c,h*((len(L)+c-1)//c)))
for i,q in enumerate(L):W.paste(q,((i%c)*w,(i//c)*h))
W.save(sys.argv[1])
P
