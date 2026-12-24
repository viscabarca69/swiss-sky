# pix.py id "eye" "target" fov px,py … : Treffer hinter einem Bildpunkt aus v1.sh (700×416)
import sys,subprocess,numpy as np
i,e,t,f=sys.argv[1:5];E=np.array([float(q) for q in e.split(',')]);T=np.array([float(q) for q in t.split(',')]);d=T-E;d/=np.linalg.norm(d);r=np.cross(d,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,d);h=np.tan(np.radians(float(f))/2);D=[]
for p in sys.argv[5:]:
    x,y=[float(q) for q in p.split(',')];v=d+r*((x-350)/208*h)+u*((208-y)/208*h);D.append(','.join(f'{q:.5f}' for q in v))
import json,re
Te=json.load(open(f'{i}.teile.json'))
for l in subprocess.run(['python3','strahl.py',i,e,*D],capture_output=True,text=True).stdout.splitlines():
    m=re.search(r'\[(.*?)\]',l)
    if not m:continue
    h=np.array([float(q) for q in m.group(1).split()]);L=[]
    for n,g,t,a,b in Te:
        a=np.array(a);b=np.array(b)
        if (h>=a-0.004).all() and (h<=b+0.004).all():L.append((float(np.prod(np.maximum(b-a,0.004))),n,'/'.join(g)[-30:],t,[round(float(q),3) for q in b-a]))
    L.sort(key=lambda q:q[0]);print(np.round(h,2),*[f'{n}<{g} {t} {s}' for _,n,g,t,s in L[:5]],sep='\n    ')
