# Vermessung eines FG-.ac-Modells: Rumpfprofil, Glas-Umrisse (Seitenansicht), Flügel/Leitwerk-Grundriss, Teile-Boxen
import sys,re,json,numpy as np,cv2
sys.path.insert(0,'/tmp');import acsil
cfg=json.load(open(sys.argv[1]));PX=200.0
objs=acsil.parse(cfg['path'],skip=re.compile('a^'))
ax=cfg.get('axes','xyz');sg=np.array(cfg.get('sign',[1,1,1]),float);sc=cfg.get('scale',1.0)
objs=[(n,np.c_[V[:,'xyz'.index(ax[0])],V[:,'xyz'.index(ax[1])],V[:,'xyz'.index(ax[2])]]*sg*sc,F) for n,V,F in objs if len(V)]
def grp(p):rx=re.compile(p,re.I);return [o for o in objs if rx.search(o[0])]
ALL=grp(cfg['all']);A=np.vstack([V for _,V,_ in ALL]);tip=A[:,0].min()
objs=[(n,V-np.array([tip,0,0]),F) for n,V,F in objs];ALL=grp(cfg['all']);A=np.vstack([V for _,V,_ in ALL])
bb=[[A[:,i].min()-0.05,A[:,i].max()+0.05] for i in range(3)]
def mask(G,view):
    (x0,x1),(y0,y1),(z0,z1)=bb
    a,b,A0,A1,B0,B1={'side':(0,1,x0,x1,y0,y1),'top':(0,2,x0,x1,z0,z1),'front':(2,1,z0,z1,y0,y1)}[view]
    W=int((A1-A0)*PX)+4;H=int((B1-B0)*PX)+4;im=np.zeros((H,W),np.uint8)
    for n,V,F in G:
        X=(V[:,a]-A0)*PX+2;Y=(B1-V[:,b])*PX+2
        for f in F:
            if len(f)>=3:cv2.fillPoly(im,[np.array([[X[q],Y[q]] for q in f],np.int32)],255)
    return im,(A0,B1)
out={'tip':float(tip),'bbox':bb}
def cols(im,org,step):
    A0,B1=org;res=[]
    for X in np.arange(bb[0][0]+0.05,bb[0][1]-0.05,step):
        i=int((X-A0)*PX)+2;ys=np.nonzero(im[:,i])[0]
        if len(ys):res.append([round(float(X),3),round(float(B1-(ys.min()-2)/PX),3),round(float(B1-(ys.max()-2)/PX),3)])
    return res
if 'fus' in cfg:
    G=grp(cfg['fus']);ms,o=mask(G,'side');mt,ot=mask(G,'top')
    s=cols(ms,o,cfg.get('step',0.1));t={r[0]:r for r in cols(mt,ot,cfg.get('step',0.1))}
    out['fus']=[[x,a,b,round(max(abs(t[x][1]),abs(t[x][2])),3) if x in t else 0] for x,a,b in s]
if 'glass' in cfg:
    G=grp(cfg['glass']);ms,(A0,B1)=mask(G,'side')
    cs,_=cv2.findContours(ms,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=[]
    for c in cs:
        if cv2.contourArea(c)<(0.02*PX)**2:continue
        ap=cv2.approxPolyDP(c,cfg.get('eps',0.012)*PX,True)[:,0,:]
        P.append([[round(float((x-2)/PX+A0),3),round(float(B1-(y-2)/PX),3)] for x,y in ap])
    out['glass']=sorted(P,key=lambda p:min(q[0] for q in p))
for key in ['wing','stab']:
    if key in cfg:
        G=grp(cfg[key]);mt,(A0,B1)=mask(G,'top');rows=[]
        for z in np.arange(0,bb[2][1],cfg.get('zstep',0.25)):
            j=int((B1-z)*PX)+2
            if j<0 or j>=mt.shape[0]:continue
            xs=np.nonzero(mt[j,:])[0]
            if len(xs):rows.append([round(float(z),2),round(float((xs.min()-2)/PX+A0),3),round(float((xs.max()-2)/PX+A0),3)])
        mf,(F0,FB)=mask(G,'front');fr=[]
        for z in np.arange(0,bb[2][1],cfg.get('zstep',0.25)):
            i=int((z-F0)*PX)+2
            if i<0 or i>=mf.shape[1]:continue
            ys=np.nonzero(mf[:,i])[0]
            if len(ys):fr.append([round(float(z),2),round(float(FB-(ys.min()-2)/PX),3),round(float(FB-(ys.max()-2)/PX),3)])
        out[key]={'plan':rows,'front':fr}
if 'fin' in cfg:
    G=grp(cfg['fin']);ms,(A0,B1)=mask(G,'side');rows=[]
    for y in np.arange(bb[1][0],bb[1][1],cfg.get('ystep',0.1)):
        j=int((B1-y)*PX)+2
        if j<0 or j>=ms.shape[0]:continue
        xs=np.nonzero(ms[j,:])[0]
        if len(xs):rows.append([round(float(y),2),round(float((xs.min()-2)/PX+A0),3),round(float((xs.max()-2)/PX+A0),3)])
    out['fin']=rows
out['parts']={}
for n,V,F in objs:
    if re.search(cfg.get('parts','a^'),n,re.I):out['parts'][n]=[[round(float(V[:,i].min()),3),round(float(V[:,i].max()),3)] for i in range(3)]
json.dump(out,open(f"/tmp/fgm_{cfg['name']}.json",'w'))
for k,v in out.items():
    print(k,json.dumps(v)[:3000])
