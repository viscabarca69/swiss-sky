# fertig.py – aus /home/claude/rb/*.png + .json: data/ck/rb_<id>.bin (WebP, 2560 × 1067) und js/rb_daten.js; am Rand der Scheiben wird die Farbe in den durchsichtigen Teil hinaus verlängert (sonst dunkle Säume)
import glob,json,os,sys
import numpy as np,cv2
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../../';R={};W,H=2560,1067;Q=int(os.environ.get('Q','76'));ges=0
EIG=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/eigen.json')) if os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/eigen.json') else {}
for f in sorted(glob.glob('/home/claude/rb/*.json')):
    k=os.path.basename(f)[:-5];q=json.load(open(f));z=f'/home/claude/rb/{k}.webp'
    if not os.path.exists(z) or os.path.getmtime(z)<os.path.getmtime(f) or 'neu' in sys.argv:
        a=np.array(Image.open(f[:-5]+'.png')).astype(np.float32)/255;al=a[...,3:];p=np.concatenate([a[...,:3]*al,al],2);p=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA);al=p[...,3:]
        # Farbe hinausziehen: gewichtete Unschärfe in Stufen
        c=p[...,:3].copy();w=al.copy();o=np.where(al>.004,c/np.maximum(al,.004),0);loch=al[...,0]<.5;s=p.copy();voll=~loch
        for r in (3,7,15,31,63):
            m=cv2.blur(np.concatenate([c*(w>.5),(w>.5).astype(np.float32)*w],2),(r,r));g=m[...,3]>1e-4;t=loch&~voll&g;o[t]=(m[...,:3]/np.maximum(m[...,3:],1e-4))[t];voll|=t
        o[~voll]=o[voll].mean(0);i=np.concatenate([np.clip(o,0,1),al],2);Image.fromarray((i*255+.5).astype(np.uint8),'RGBA').save('/tmp/rb.webp',quality=Q,method=6,alpha_quality=80,exact=True);open(z,'wb').write(open('/tmp/rb.webp','rb').read())
    ges+=os.path.getsize(z);print(k,os.path.getsize(z)//1000,'kB');fe=EIG.get(k,{});R[k]={'S':q['S'],'pit':q['pit'],'yaw':q['yaw'],'fov':q['fov'],**{x:y for x,y in fe.items() if x!='ohne'},'scr':[[a,e] for n,a,e in q['scr'] if n not in fe.get('ohne',[])]}
# 16.40: zu vier Dateien bündeln – das Artifact darf höchstens 512 Dateien haben
for f in glob.glob(D+'data/ck/rb_*.bin'):os.remove(f)
G=[b'SSRB']*4;K=sorted(R,key=lambda k:-os.path.getsize(f'/home/claude/rb/{k}.webp'))
for k in K:
    i=min(range(4),key=lambda j:len(G[j]));b=open(f'/home/claude/rb/{k}.webp','rb').read();R[k]['d']=[i+1,len(G[i]),len(b)];G[i]+=b
for i,b in enumerate(G):open(D+f'data/ck/rb_{i+1}.bin','wb').write(b)
open(D+'js/rb_daten.js','w').write('// aus tools/rundbild/fertig.py: Rundbilder der Cockpits – S Helligkeit, Blick (rad), Bildwinkel, Ecken der laufenden Bildschirme ab Augenpunkt (m), d = [Datei rb_n.bin, Anfang, Länge]\nexport const RB='+json.dumps(R,separators=(',',':'))+';\n');print(round(ges/1e6,2),'MB')
