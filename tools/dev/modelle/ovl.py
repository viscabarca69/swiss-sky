# Overlay: Foto (Originaldatei) und orthographische Modell-Seitenansicht, ausgerichtet an Nasenspitze und Massstab
import sys,json,subprocess
from PIL import Image,ImageChops
photo,mid,tipx,tipy,pxm,out=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),sys.argv[6]
P=Image.open(photo).convert('RGB');W,H=P.size
spec=[{"name":"ovl","id":mid,"view":"sideN","cam":[(W/2-tipx)/pxm,-(H/2-tipy)/pxm,W/pxm],"w":W,"h":H}]
json.dump(spec,open('/tmp/ovl.json','w'))
subprocess.run(['python3','/tmp/mv.py','/tmp/ovl.json'],check=True)
M=Image.open('/tmp/m_ovl.png').convert('RGB')
Image.blend(P,M,0.5).save(out)
both=Image.new('RGB',(W,H*2));both.paste(P,(0,0));both.paste(M,(0,H));both.save(out.replace('.png','_sb.png'))
