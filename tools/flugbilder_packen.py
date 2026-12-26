# 17.5 (Punkt 116): PNG aus mkflugbilder.mjs als WebP (800 breit) zu bilder/flug.bin bündeln («SSBP» davor), Lage in js/flugbild.js
import glob,os,sys,json,hashlib,re,io
from PIL import Image
R=os.path.dirname(os.path.abspath(__file__))+'/../';b=b'SSBP';L={}
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    i=Image.open(f).convert('RGBA').resize((800,500),Image.LANCZOS);o=io.BytesIO();i.save(o,'WEBP',quality=72,alpha_quality=75,method=6);d=o.getvalue();n=os.path.basename(f)[:-4];L[n]=[len(b),len(d)];b+=d;print(n,len(d))
open(R+'bilder/flug.bin','wb').write(b);J=R+'js/flugbild.js';t=open(J).read()
t=re.sub(r"const D=.*?;/\*DATEN\*/",lambda m:'const D='+json.dumps({'v':hashlib.sha256(b).hexdigest()[:8],'L':L},separators=(',',':'))+';/*DATEN*/',t);open(J,'w').write(t);print(len(L),'Bilder',len(b)//1000,'KB')
