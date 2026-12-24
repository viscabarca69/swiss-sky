# 16.25 (Punkt 44): Cockpitscheiben, schwarze Maske und helle Rahmenlinien der L-320neo/L-321neo nach Fotos.
# Masse aus fünf Referenzfotos (ref/l320, ref/l321) gemeinsam ausgemessen: d = Abstand von der Nase, y = Höhe über der Rumpfmitte (m).
# python3 tools/pipeline/neo_front.py  – ersetzt CockpitWindows/CockpitFrame und ergänzt CockpitRand in js/a32nfg.js
import re,json,base64,struct,os
import numpy as np,triangle as tr
from shapely.geometry import Polygon,LineString
R0=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));F=R0+'/js/a32nfg.js'
s=open(F).read();a0=s.index('{',s.index('A32NFG='));a1=s.rindex('}')+1;J=json.loads(s[a0:a1]);PT={q['n']:q for q in J['parts']}
def geo(n):
    r=PT[n];b=r['b'];d=base64.b64decode(r['p']);q=np.frombuffer(d,'<u2').reshape(-1,3)/65535;P=np.array(b[:3])+q*(np.array(b[3:])-np.array(b[:3]));return P,np.frombuffer(base64.b64decode(r['i']),'<u2').reshape(-1,3)
N=2.5
ORI=json.load(open(R0+'/tools/pipeline/neo_ori.json'))# Scheiben und Rahmen des FG-Modells (für die Oberfläche unter den Fenstern)
def tri(ns,orig=False):
    T=[]
    for n in ns:
        if orig:PT_=dict(PT);sv=PT[n];PT[n]=ORI[n]
        P,I=geo(n)
        if orig:PT[n]=sv
        P=P.copy();P[:,2]-=N;t=P[I];T.append(t[t[:,:,2].min(1)<4.6])
    return np.concatenate(T)
PH=np.radians(np.arange(-130,5,1.));DD=np.arange(0.9,4.01,0.02)
def feld(T):
    R=np.full((len(PH),len(DD)),np.nan);e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0]
    for i,ph in enumerate(PH):
        dr=np.array([np.sin(ph),np.cos(ph),0.]);h=np.cross(np.broadcast_to(dr,e2.shape),e2);a=(e1*h).sum(1);ok=np.abs(a)>1e-9;f=1/np.where(ok,a,1)
        for k,d in enumerate(DD):
            q0=np.array([0,0,d])-T[:,0];u=(q0*h).sum(1)*f;q=np.cross(q0,e1);v=(q@dr)*f;t=(e2*q).sum(1)*f;m=ok&(u>-1e-3)&(v>-1e-3)&(u+v<1.001)&(t>0.05)
            if m.any():R[i,k]=t[m].max()
    return R
HAUT=feld(tri(['f0:Nose','f0:Fuselage']));GANZ=np.fmax(HAUT,feld(tri(['f0:CockpitFrame','f0:CockpitWindows'],True)))
for k in range(GANZ.shape[1]):
    c=GANZ[:,k];g=np.isfinite(c);c[~g]=np.interp(PH[~g],PH[g],c[g])
def surf(ph,d,R=GANZ):
    i=np.clip((np.asarray(ph)-PH[0])/(PH[1]-PH[0]),0,len(PH)-1.001);k=np.clip((np.asarray(d)-DD[0])/0.02,0,len(DD)-1.001);i0=i.astype(int);k0=k.astype(int);a=i-i0;b=k-k0
    r=(R[i0,k0]*(1-a)+R[i0+1,k0]*a)*(1-b)+(R[i0,k0+1]*(1-a)+R[i0+1,k0+1]*a)*b;return np.stack([r*np.sin(ph),r*np.cos(ph),np.asarray(d,float)],-1)
from scipy.optimize import least_squares
def auf(d,y,x=None):# Punkt der linken Rumpfseite: (d,y) oder, nahe der Mitte, (x,y)
    if x is None:f=lambda q:[surf(q[0],d)[1]-y];r=min((least_squares(f,[g],bounds=([-2.2],[0.0])) for g in(-.3,-.8,-1.2)),key=lambda r:(round(r.cost,8),-r.x[0]));return np.array([r.x[0],d])
    f=lambda q:[surf(q[0],q[1])[0]+x,surf(q[0],q[1])[1]-y];r=least_squares(f,[-0.5*x-1e-4,d],bounds=([-2.2,1.],[0.02,3.9]));return r.x
# --- Masse ---
SCH={'1':[(1.813,.899,.052),(2.193,.954,.764),(1.795,.541,.872),(1.41,.515,.071)],
     '2':[(2.279,.946),(2.61,.946),(2.563,.42),(2.29,.445),(1.917,.537)],
     '3':[(2.744,.943),(3.054,.931),(3.184,.789),(3.205,.60),(3.148,.392),(2.719,.407)]}
AUS=[(1.885,.965,0.),(1.95,.972,.15),(2.02,.985,.28),(2.10,1.0,.42),(2.20,1.025,.58),(2.32,1.043,.71),(2.45,1.055),(2.60,1.062),(2.72,1.062),(2.86,1.053),(2.97,1.035),(3.07,.99),(3.15,.925),(3.21,.85),(3.26,.75),(3.285,.65),(3.30,.55),(3.30,.47),(3.275,.385),(3.21,.32),(3.10,.295),(2.98,.283),(2.85,.285),(2.70,.30),(2.50,.335),(2.30,.38),(2.12,.42),(1.98,.452),(1.83,.478),(1.72,.485,.85),(1.60,.475,.65),(1.48,.462,.43),(1.38,.452,.22),(1.325,.448,0.)]
P3=lambda q:surf(q[:,0],q[:,1])
def rund(E,r,n=6):# Ecken abrunden (3D-Vieleck in einer Ebene)
    o=[];m=len(E)
    for i in range(m):
        p,a,b=E[i],E[i-1],E[(i+1)%m];u=(a-p);w=(b-p);lu,lw=np.linalg.norm(u),np.linalg.norm(w);u/=lu;w/=lw;c=np.arccos(np.clip(u@w,-1,1));t=min(r/np.tan(c/2),lu*.45,lw*.45);A,B=p+u*t,p+w*t
        for k in range(n+1):
            z=k/n;o.append((1-z)**2*A+2*z*(1-z)*p+z*z*B)
    return np.array(o)
def dicht(L,h):
    o=[]
    for i in range(len(L)):
        a,b=L[i],L[(i+1)%len(L)];n=max(1,int(np.ceil(np.linalg.norm(b-a)/h)))
        for k in range(n):o.append(a+(b-a)*k/n)
    return np.array(o)
GL=[];RA=[];LO=[]
for nm,E in SCH.items():
    q=np.array([auf(*e) for e in E]);V=P3(q);m=V.mean(0);n=np.linalg.svd(V-m)[2][2];n*=np.sign(n@(m-[0,0,m[2]+1.0]))
    # Ebene so weit hinaus, dass keine Aussenhaut mehr hindurchschaut
    ph=np.linspace(q[:,0].min()-.03,q[:,0].max()+.03,60);d=np.linspace(q[:,1].min()-.03,q[:,1].max()+.03,60);A,B=np.meshgrid(ph,d);S=surf(A,B,HAUT).reshape(-1,3);S=S[np.isfinite(S[:,0])]
    e1=(V[1]-V[0])/np.linalg.norm(V[1]-V[0]);e1-=n*(e1@n);e1/=np.linalg.norm(e1);e2=np.cross(n,e1);fl=lambda X:np.stack([(X-m)@e1,(X-m)@e2],-1)
    pol=Polygon(fl(V)).buffer(.02);from_=[p for p in S if pol.contains(__import__('shapely').geometry.Point(*fl(p)))];h=max([0.]+[(p-m)@n for p in from_])
    m2=m+n*(min(h,.03)+.004);E3=np.array([v-n*((v-m2)@n) for v in V]);O=rund(E3,.05 if nm!='1' else .035);O=dicht(O,.06)
    print('Scheibe',nm,'Masse %.2f x %.2f'%(np.ptp(fl(V)[:,0]),np.ptp(fl(V)[:,1])),'hinaus %.1f cm'%(h*100),'uneben %.1f cm'%(np.abs((V-m)@n).max()*100))
    c2=fl(O);w={'1':.009,'2':.016,'3':.016}[nm];IN=np.array(Polygon(c2).buffer(-w,join_style=1).exterior.coords)[:-1];up=lambda c,o:m2+c[:,:1]*e1+c[:,1:]*e2+n*o
    seg=lambda k,o=0:[(i+o,(i+1)%k+o) for i in range(k)]
    # Glas
    t=tr.triangulate({'vertices':IN,'segments':seg(len(IN))},'pq20a0.01');GL.append((up(t['vertices'],.001),t['triangles'],n))
    # helle Rahmenlinie
    t=tr.triangulate({'vertices':np.r_[c2,IN],'segments':seg(len(c2))+seg(len(IN),len(c2)),'holes':[Polygon(IN).representative_point().coords[0]]},'p');RA.append((up(t['vertices'],.0015),t['triangles'],n,nm))
    LO.append((O,n))
# Maske: Rand auf der Aussenhaut, Löcher an den Scheiben
U=np.array([auf(*e) for e in AUS])
from scipy.interpolate import splprep,splev
W=np.array([1.25,1.]);tck,u=splprep((U*W).T,s=2e-5,k=3);U=np.array(splev(np.linspace(0,1,110),tck)).T/W;U[0,0]=U[-1,0]=0
mit=np.linspace(U[-1,1],U[0,1],9)[1:-1];M2=np.c_[np.zeros(7),mit]
ein=lambda X:np.stack([np.arctan2(X[...,0],X[...,1]),X[...,2]],-1)
rand=np.r_[U,M2];vs=[rand];sg=[(i,(i+1)%len(rand)) for i in range(len(rand))];ho=[];pos=[P3(rand)];k=len(rand)
# Rand 3 mm über der Haut (Normale aus dem Feld)
def nor(q):
    e=.01;a=surf(q[:,0]+e,q[:,1])-surf(q[:,0]-e,q[:,1]);b=surf(q[:,0],q[:,1]+e)-surf(q[:,0],q[:,1]-e);n=np.cross(a,b);n/=np.linalg.norm(n,axis=1)[:,None];c=surf(q[:,0],q[:,1])-np.c_[np.zeros((len(q),2)),q[:,1]+1];n*=np.sign((n*c).sum(1))[:,None];return n
nr=nor(rand);nr[len(U):,0]=0;nr[0,0]=nr[len(U)-1,0]=0;pos[0]=pos[0]+nr*.004;pos[0][0,0]=pos[0][len(U)-1,0]=0;pos[0][len(U):,0]=0
for O,n in LO:
    e=ein(O);vs.append(e);sg+= [(i+k,(i+1)%len(e)+k) for i in range(len(e))];ho.append(Polygon(e*W).representative_point().coords[0]/W);pos.append(O);k+=len(e)
vs=np.concatenate(vs);pos=np.concatenate(pos);t=tr.triangulate({'vertices':vs*W,'segments':sg,'holes':np.array(ho)*W},'pq15a0.004');v=t['vertices']/W;T=t['triangles'];nn=len(vs)
assert np.allclose(v[:nn],vs)
X=surf(v[:,0],v[:,1]);nx=nor(v);dl=pos-X[:nn];Y=X.copy();Y[:nn]=pos
for i in range(nn,len(v)):# dazwischen: Abstand zur Haut aus den nächsten Randpunkten
    D=np.linalg.norm((vs-v[i])*W,axis=1);w=1/(D+1e-4)**2;w/=w.sum();o=(dl*w[:,None]).sum(0);Y[i]=X[i]+nx[i]*max(.006,o@nx[i])
MA=[(Y,T,None)]
print('Maske',len(Y),len(T))
# Füllstück in Rumpffarbe: das Loch im FG-Rumpf ist oben grösser als die echte Maske
g1=np.linspace(-1.75,0,220);g2=np.linspace(1.2,3.45,240);A,B=np.meshgrid(g1,g2,indexing='ij');loch=np.isnan(surf(A,B,HAUT)[...,0])
from scipy.ndimage import binary_dilation
from shapely.geometry import box
from shapely.ops import unary_union
dx,dy=g1[1]-g1[0],g2[1]-g2[0];Z=[box(g1[i]-dx/2,g2[k]-dy/2,g1[i]+dx/2,g2[k]+dy/2) for i,k in zip(*np.nonzero(loch))];Hl=unary_union(Z).buffer(.03).simplify(.008).intersection(box(-3,0,0,5))
mp=Polygon(np.r_[U,[[0.2,U[-1,1]],[0.2,U[0,1]]]]).buffer(-.03);RS=Hl.difference(mp).simplify(.002);RS=[RS] if RS.geom_type=='Polygon' else list(RS.geoms);HP=[]
for r in RS:
    if r.area<2e-5:continue
    r=Polygon(r.exterior,[h for h in r.interiors if Polygon(h).area>1e-3])
    vv=[];sg=[];hl=[];k=0
    for ri,ring in enumerate([r.exterior,*r.interiors]):
        c=dicht(np.array(ring.coords)[:-1],.05);c=c[np.r_[True,np.linalg.norm(np.diff(c,axis=0),axis=1)>1e-4]];vv.append(c);sg+=[(i+k,(i+1)%len(c)+k) for i in range(len(c))];k+=len(c)
        if ri:hl.append(Polygon(ring).representative_point().coords[0])
    t=tr.triangulate({'vertices':np.concatenate(vv),'segments':sg,**({'holes':hl} if hl else {})},'pq20a0.004');v=t['vertices'];o=surf(v[:,0],v[:,1])-nor(v)*.0015;o[np.abs(v[:,0])<1e-6,0]=0;HP.append((o,t['triangles'],None))
print('Füllstück',[len(h[1]) for h in HP],[round(r.area,3) for r in RS])
def paar(L,zb,ao,uL=None,kn=30):
    P=[];I=[];A=[];k=0
    for g in L:
        V,T_=np.array(g[0]),np.array(g[1]);c=ao(V,g)
        for sx in(1,-1):
            Q=V*[sx,1,1];TT=T_.copy();cr=np.cross(Q[TT[:,1]]-Q[TT[:,0]],Q[TT[:,2]]-Q[TT[:,0]]);ce=Q[TT].mean(1);aus=ce-np.c_[np.zeros(len(ce)),np.zeros(len(ce)),ce[:,2]+1.2];f=(cr*aus).sum(1)<0;TT[f]=TT[f][:,::-1]
            P.append(Q+[0,0,zb]);I.append(TT+k);A.append(c);k+=len(Q)
    P=np.concatenate(P);I=np.concatenate(I);A=np.concatenate(A).clip(0,255).astype(np.uint8);lo,hi=P.min(0),P.max(0);hi=np.maximum(hi,lo+1e-4);q=np.round((P-lo)/(hi-lo)*65535).astype('<u2')
    return dict(b=[round(float(x),4) for x in (*lo,*hi)],p=base64.b64encode(q.tobytes()).decode(),i=base64.b64encode(I.astype('<u2').tobytes()).decode(),cr=kn,ao=base64.b64encode(A.tobytes()).decode(),**({'u':base64.b64encode(np.round(np.c_[(P[:,2]-uL[0])/uL[1],(np.arctan2(P[:,0],P[:,1])/6.2831853)%1]/1.5*65535).astype('<u2').tobytes()).decode()} if uL else {}))
hell=lambda V,g:np.full(len(V),255.)
glas=lambda V,g:255-70*np.clip((V[:,1]-.45)/.5,0,1)
dz=ORI['f1:CockpitWindows']['b'][2]-ORI['f0:CockpitWindows']['b'][2];print('Versatz L-321',dz)
neu=[]
# Ausschnitt der Rumpfhaut unter der Maske (Seitenriss, 2,5 cm kleiner): sonst sieht man sie durch das Glas
mq=P3(U);J['ck']=[[round(float(a),3),round(float(b),3)] for a,b in np.array(Polygon(mq[:,[2,1]]).buffer(-.025).simplify(.006).exterior.coords)[:-1]];print('Ausschnitt',len(J['ck']))
for pf,z in(('f0:',N),('f1:',N+dz)):
    neu+=[dict(n=pf+'CockpitHaut',k='skin',**paar(HP,z,hell,(z,37.6 if pf=='f0:' else 44.5)))]
    neu+=[dict(n=pf+'CockpitFrame',k='mask',**paar(MA,z,hell,kn=80)),dict(n=pf+'CockpitWindows',k='glass',**paar(GL,z,glas)),
          dict(n=pf+'CockpitRand',k='rand',**paar([g for g in RA if g[3]!='1'],z,hell)),dict(n=pf+'CockpitRand1',k='rand1',**paar([g for g in RA if g[3]=='1'],z,hell))]
weg={q['n'] for q in neu};J['parts']=[q for q in J['parts'] if q['n'] not in weg]+neu
aus_=s[:a0]+json.dumps(J,ensure_ascii=False,separators=(',',':'))+s[a1:];open(F,'w').write(aus_);print(os.path.getsize(F))
