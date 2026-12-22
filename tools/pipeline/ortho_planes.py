"""Restliche fotografierte Flugzeuge von Hand markiert entfernen (15.38). ortho_clean.py findet nur, was auf dem OSM-Vorfeld klar absticht;
Segler im Gras, Flugzeuge auf der Piste und dicht geparkte Maschinen blieben stehen.
Aufruf: python3 tools/pipeline/ortho_planes.py <data/ortho> <ziel>   Marken: ortho_planes.json {Platz: {o:[E0,N1,px/m], c:[[x,y,r]…], p:[[[x,y]…]…], i:[[[x,y]…]…]}}
c/p = Kreis/Vieleck auf einheitlichem Boden: alles Abweichende wird durch den örtlichen Boden ersetzt; i = Vieleck über zwei Bodenarten: ganz einpassen (Inpainting)."""
import sys,os,json,math
import numpy as np,cv2
from PIL import Image
src,dst=sys.argv[1:3];D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ortho_planes.json')))
def nbg(a,w,s):
    q=cv2.GaussianBlur(w,(0,0),s)+1e-5;return np.stack([cv2.GaussianBlur(a[...,c]*w,(0,0),s)/q for c in range(3)],-1)
def fix(img,m,tele,seed):
    ys,xs=np.nonzero(m);P=70;y0,y1,x0,x1=max(0,ys.min()-P),min(img.shape[0],ys.max()+P),max(0,xs.min()-P),min(img.shape[1],xs.max()+P)
    s=img[y0:y1,x0:x1];mm=m[y0:y1,x0:x1]
    rng=np.random.default_rng(seed)
    if tele:
        h=cv2.dilate(mm,np.ones((3,3),np.uint8));f=cv2.inpaint(s,h,7,cv2.INPAINT_TELEA).astype(np.float32)
    else:
        lab=cv2.cvtColor(s,cv2.COLOR_RGB2LAB).astype(np.float32);R=cv2.dilate(mm,np.ones((9,9),np.uint8))>0
        med=np.median(lab[R],0);d=np.abs(lab[...,0]-med[0])+1.5*np.hypot(lab[...,1]-med[1],lab[...,2]-med[2])
        w=(R&(d<24)).astype(np.float32);bg=nbg(lab,w,9)
        for _ in range(3):
            d=np.abs(lab[...,0]-bg[...,0])+1.5*np.hypot(lab[...,1]-bg[...,1],lab[...,2]-bg[...,2]);w=(R&(d<15)).astype(np.float32);bg=nbg(lab,w,9)
        h=((d>13)&(mm>0)).astype(np.uint8);h=cv2.morphologyEx(h,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));h=cv2.dilate(h,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))&cv2.dilate(mm,np.ones((5,5),np.uint8))
        # Boden: Mittel aus dem Umfeld, dazu die echte Körnung einer freien Stelle (hochpassgefiltert, verschoben)
        f=cv2.cvtColor(np.clip(bg,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32)
    sd=2.2;f=f+cv2.GaussianBlur(rng.normal(0,sd*2,h.shape).astype(np.float32),(0,0),0.9)[...,None]
    a=cv2.GaussianBlur(h.astype(np.float32),(0,0),1.5)[...,None]
    img[y0:y1,x0:x1]=np.clip(s*(1-a)+f*a,0,255).astype(np.uint8)
T={}
for ic,d in D.items():
    e0,n1,k=d['o']
    for kind,L in (('c',d.get('c',[])),('p',d.get('p',[])),('i',d.get('i',[]))):
        for s in L:
            pts=[[s[0]+s[2]*math.cos(a/12*math.pi),s[1]+s[2]*math.sin(a/12*math.pi)] for a in range(24)] if kind=='c' else s
            W=[[e0+x/k,n1-y/k] for x,y in pts];es=[p[0] for p in W];ns=[p[1] for p in W]
            for e in range(int(min(es)//1000),int(max(es)//1000)+1):
                for n in range(int(min(ns)//1000),int(max(ns)//1000)+1):T.setdefault((e,n),[]).append((kind,W))
for (e,n),L in sorted(T.items()):
    f=f'{src}/{e}_{n}_h.webp'
    if not os.path.exists(f):print('fehlt',e,n);continue
    img=np.asarray(Image.open(f).convert('RGB')).copy();S=img.shape[0]
    for q,(kind,W) in enumerate(L):
        m=np.zeros((S,S),np.uint8);cv2.fillPoly(m,[np.round([[(E-e*1000)*S/1000,((n+1)*1000-N)*S/1000] for E,N in W]).astype(np.int32)],1)
        if m.any():fix(img,m,kind=='i',e*31+n+q)
    Image.fromarray(img).save(f'{dst}/{e}_{n}_h.webp','WEBP',quality=80,method=6)
    Image.fromarray(cv2.resize(img,(512,512),interpolation=cv2.INTER_AREA)).save(f'{dst}/{e}_{n}_l.webp','WEBP',quality=82,method=6)
    print(e,n,len(L))
