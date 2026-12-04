# AC3D-Modell -> orthographische Silhouetten (Seite/Oben/Vorne), verankert an der Nasenspitze
import sys,json,re,numpy as np
from PIL import Image,ImageDraw
SKIP=re.compile(r'shadow|light|cone|glow|beam|halo|flare|pilot|people|null|blur|disc|smoke|vapor|vapour|contrail|lamp|strobe|beacon|nav|land(ing)?_?l|logo_l|effect|ground|pushback|tug|cabinlight|interior|seat|cockpit_?in|panel|instrument|fx|reflect|glass_in',re.I)
def parse(path,skip=SKIP):
    L=open(path,errors='ignore').read().split('\n');n=len(L);i=0;out=[]
    def obj(i,M,T,names):
        name='';rot=np.eye(3);loc=np.zeros(3);V=None;F=[];i+=1
        while i<n:
            s=L[i];t=s.split()
            if not t:i+=1;continue
            k=t[0]
            if k=='name':name=s[5:].strip().strip('"')
            elif k=='rot':rot=np.array([float(v) for v in t[1:10]]).reshape(3,3)
            elif k=='loc':loc=np.array([float(v) for v in t[1:4]])
            elif k=='numvert':
                c=int(t[1]);V=np.array([[float(v) for v in L[i+1+q].split()[:3]] for q in range(c)]) if c else np.zeros((0,3));i+=c
            elif k=='numsurf':
                c=int(t[1]);i+=1;got=0
                while got<c and i<n:
                    if L[i].startswith('refs'):
                        r=int(L[i].split()[1]);F.append([int(L[i+1+q].split()[0]) for q in range(r)]);i+=r;got+=1
                    i+=1
                continue
            elif k=='kids':
                kids=int(t[1]);i+=1
                # AC3D: Kind-Koordinaten = rot*v + loc relativ zum Eltern-System
                M2=M@rot.T if False else M@rot;T2=M@loc+T
                nm=names+[name]
                if V is not None and len(V) and F and not any(skip.search(x or '') for x in nm):
                    W=(V@M2.T)+T2;out.append((name,W,F))
                for q in range(kids):
                    while i<n and not L[i].startswith('OBJECT'):i+=1
                    i=obj(i,M2,T2,nm)
                return i
            i+=1
        return i
    while i<n:
        if L[i].startswith('OBJECT'):i=obj(i,np.eye(3),np.zeros(3),[])
        else:i+=1
    return out
def sil(objs,view,pxm,W,H,ox,oy,flipx=False):
    im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
    for name,V,F in objs:
        if view=='side':P=np.c_[V[:,0],V[:,1]]
        elif view=='top':P=np.c_[V[:,0],V[:,2]]
        else:P=np.c_[V[:,2],V[:,1]]
        X=ox+P[:,0]*pxm;Y=oy-P[:,1]*pxm
        for f in F:
            if len(f)<3:continue
            pts=[(X[q],Y[q]) for q in f if q<len(X)]
            if len(pts)>=3:d.polygon(pts,fill=255)
    return im
if __name__=='__main__':
    cfg=json.loads(sys.argv[1]);objs=[]
    for f in cfg['files']:
        o=parse(f['path']);off=np.array(f.get('off',[0,0,0]));sc=f.get('scale',1)
        objs+= [(n,V*sc+off,F) for n,V,F in o]
    if cfg.get('drop'):objs=[o for o in objs if not re.search(cfg['drop'],o[0],re.I)]
    A=np.vstack([V for _,V,_ in objs])
    # Ausrichtung: Länge entlang x; Nase bei kleinstem x (sonst spiegeln)
    if cfg.get('noseMax'):
        objs=[(n,V*np.array([-1,1,1]),F) for n,V,F in objs];A=A*np.array([-1,1,1])
    if cfg.get('swapYZ'):
        objs=[(n,V[:,[0,2,1]]*np.array([1,1,-1]),F) for n,V,F in objs];A=A[:,[0,2,1]]*np.array([1,1,-1])
    tipx=A[:,0].min();near=A[A[:,0]<tipx+0.03*(A[:,0].max()-tipx)];
    tv=A[A[:,0]<tipx+0.02];tipy=float(np.median(tv[:,1]));
    objs=[(n,V-np.array([tipx,tipy,0]),F) for n,V,F in objs]
    A=np.vstack([V for _,V,_ in objs])
    info={'len':float(A[:,0].max()),'ymin':float(A[:,1].min()),'ymax':float(A[:,1].max()),'span':float(A[:,2].max()-A[:,2].min()),'zc':float((A[:,2].max()+A[:,2].min())/2)}
    pxm=cfg['pxm'];name=cfg['name']
    for view,(W,H,ox,oy,cx) in cfg['views'].items():
        zc=info['zc']
        if view=='side':im=sil(objs,'side',pxm,W,H,ox,oy)
        elif view=='top':im=sil([(n,V-np.array([0,0,zc]),F) for n,V,F in objs],'top',pxm,W,H,ox,oy)
        else:im=sil([(n,V-np.array([0,0,zc]),F) for n,V,F in objs],'front',pxm,W,H,ox,oy)
        im.save(f'/tmp/fgs_{name}_{view}.png')
    print(json.dumps(info))
    import collections
    if cfg.get('list'):
        for n,V,F in objs: print('%-28s n%6d x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f'%(n,len(V),V[:,0].min(),V[:,0].max(),V[:,1].min(),V[:,1].max(),V[:,2].min(),V[:,2].max()))
