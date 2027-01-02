# Baukasten für eigene Cockpits (16.26): beschriftete Tafeln, gefaste Kästen, Knöpfe, Schalter, Rohre, gewölbte Flächen. Benutzt die Helfer aus zusatz.py.
# Der Aufrufer setzt vorher X0 (Pilotenachse) und MITTE (Punkt, zu dem Rohre ihre flache Seite drehen).
import triangle as _tr
from PIL import Image as _I,ImageDraw as _D,ImageFont as _F,ImageFilter as _FI
_rn=np.random.default_rng(18)
def rahmen(pos,neig=0,gier=0,roll=0):
    a,b,c=[math.radians(q) for q in(neig,gier,roll)];Rx=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);Ry=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]);Rz=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]);R=Ry@Rx@Rz;O=np.array(pos,float);f=lambda v:O+R@np.asarray(v,float);f.R=R;f.O=O;return f
TEXO=f'{OUT}/tex/';os.makedirs(TEXO,exist_ok=True)
def _reg(n,im):im.save(TEXO+n);texpath[n]=TEXO+n;return n
class Tafel:
    """Beschriftete Tafel: Grundfarbe, Felder, weisse Gravur, Schrauben, Gebrauchsspuren"""
    def __init__(s,n,x0,y0,x1,y1,ppm,fc):
        s.n,s.x0,s.y0,s.x1,s.y1,s.k=n,x0,y0,x1,y1,ppm;s.w,s.h=int((x1-x0)*ppm),int((y1-y0)*ppm);s.fc=fc;s.im=_I.new('RGB',(s.w,s.h),fc);s.d=_D.Draw(s.im);s.pol=[]
    X=lambda s,x:(x-s.x0)*s.k
    Y=lambda s,y:(s.y1-y)*s.k
    def f(s,m,fett=True):return _F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf' if fett else '/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed.ttf',max(7,int(m*s.k*1.28)))
    def txt(s,x,y,t,m=0.0032,c=(232,232,226),an='mm',dr=0):
        z=t.split('\n');F=s.f(m)
        for i,q in enumerate(z):
            yy=y+((len(z)-1)/2-i)*m*1.32
            if dr:
                b=F.getbbox(q);T=_I.new('L',(b[2]+8,b[3]+8),0);_D.Draw(T).text((4,4),q,font=F,fill=255);T=T.rotate(dr,expand=True);s.im.paste(_I.new('RGB',T.size,c),(int(s.X(x)-T.width/2),int(s.Y(yy)-T.height/2)),T)
            else:s.d.text((s.X(x),s.Y(yy)),q,font=F,fill=c,anchor=an)
    def feld(s,x0,y0,x1,y1,c=None,r=0.0015,titel=None):
        c=c or tuple(int(q*1.16) for q in s.fc);s.d.rounded_rectangle([s.X(x0),s.Y(y1),s.X(x1),s.Y(y0)],r*s.k,fill=c,outline=tuple(int(q*0.45) for q in c),width=max(1,int(0.0005*s.k)));s.d.line([s.X(x0)+3,s.Y(y1)+2,s.X(x1)-3,s.Y(y1)+2],fill=tuple(min(255,int(q*1.5)) for q in c),width=1)
        for a in(x0+.0045,x1-.0045):
            for b in(y0+.0045,y1-.0045):s.schraube(a,b)
        if titel:s.txt((x0+x1)/2,y1-0.0052,titel,0.0034)
    def schraube(s,x,y,r=0.0019):
        X,Y,r=s.X(x),s.Y(y),r*s.k;s.d.ellipse([X-r-1,Y-r-1,X+r+1,Y+r+1],fill=(14,14,15));s.d.ellipse([X-r,Y-r,X+r,Y+r],fill=(96,98,101));a=_rn.uniform(0,3.14);co,si=math.cos(a)*r*.7,math.sin(a)*r*.7;s.d.line([X-co,Y-si,X+co,Y+si],fill=(22,22,24),width=max(1,int(r*.35)));s.d.line([X+si,Y-co,X-si,Y+co],fill=(22,22,24),width=max(1,int(r*.35)));s.pol.append((x,y))
    def linie(s,pts,c=(222,222,216),b=0.0005):s.d.line([(s.X(x),s.Y(y)) for x,y in pts],fill=c,width=max(1,int(b*s.k)))
    def bogen(s,x,y,r,a0,a1,c=(222,222,216),b=0.0005):s.d.arc([s.X(x-r),s.Y(y+r),s.X(x+r),s.Y(y-r)],a0,a1,fill=c,width=max(1,int(b*s.k)))
    def fertig(s,spur=1.0):
        a=np.asarray(s.im).astype(np.float32);h,w=a.shape[:2]
        def rausch(q):
            n=_rn.normal(0,1,(max(2,h//q+2),max(2,w//q+2))).astype(np.float32);return np.asarray(_I.fromarray(n).resize((w,h),_I.BICUBIC))
        g=1+0.020*rausch(2)+0.030*rausch(28)+0.045*rausch(160);a*=g[...,None]
        # Kratzer und blanke Stellen: feine helle Striche, mehr bei Schrauben und Kanten
        T=_I.new('L',(w,h),0);D=_D.Draw(T)
        for _ in range(int(spur*w*h/26000)):
            if s.pol and _rn.random()<.6:q=s.pol[_rn.integers(len(s.pol))];x,y=s.X(q[0])+_rn.normal(0,.007)*s.k,s.Y(q[1])+_rn.normal(0,.007)*s.k
            else:x,y=_rn.uniform(0,w),_rn.uniform(0,h)
            l=abs(_rn.normal(0,.0035))*s.k;b=_rn.uniform(0,6.28);D.line([x,y,x+l*math.cos(b),y+l*math.sin(b)],fill=int(_rn.uniform(18,95)),width=1)
        t=np.asarray(T.filter(_FI.GaussianBlur(0.6))).astype(np.float32)[...,None]/255;a=a*(1-t)+np.array([148,150,152])*t
        return _reg(s.n,_I.fromarray(np.clip(a,0,255).astype(np.uint8)))
    def uv(s,x,y):return((x-s.x0)/(s.x1-s.x0),(y-s.y0)/(s.y1-s.y0))
def kachel(n,fc,art):# kachelbare Oberfläche 512 px
    q=512;a=np.ones((q,q,3),np.float32)*np.array(fc,np.float32)
    def rk(k,sm):
        m=_rn.normal(0,1,(k,k)).astype(np.float32);m=np.tile(m,(3,3));z=np.asarray(_I.fromarray(m).resize((q*3,q*3),_I.BICUBIC))[q:2*q,q:2*q];return z*sm
    if art=='leder':# Narbung: Zellen
        p=_rn.uniform(0,q,(900,2));yy,xx=np.mgrid[0:q,0:q];from scipy.spatial import cKDTree;P9=np.concatenate([p+[i*q,j*q] for i in(-1,0,1) for j in(-1,0,1)]);d,_=cKDTree(P9).query(np.c_[xx.ravel(),yy.ravel()],k=2);e=np.clip((d[:,1]-d[:,0])/5.5,0,1).reshape(q,q);h=np.mean(fc)>45;a*=((0.93+0.07*e+rk(40,.012)+rk(200,.012)) if h else (0.62+0.42*e+rk(24,.03)+rk(200,.03)))[...,None]
    elif art=='plast':a*=(1+rk(256,.022)+rk(128,.016)+rk(12,.012))[...,None]
    elif art=='metall':a*=(1+rk(256,.018)+rk(64,.02)+rk(9,.04))[...,None]
    elif art=='stoff':yy,xx=np.mgrid[0:q,0:q];a*=(0.95+0.03*np.sin(xx*math.pi/4)*np.sin(yy*math.pi/4)+rk(200,.035)+rk(60,.02)+rk(9,.02))[...,None]
    return _reg(n,_I.fromarray(np.clip(a,0,255).astype(np.uint8)))
G0=['neu']
def ix(P):return next(i for i,q in enumerate(PARTS) if q is P)
def teil(n='neu',tex=''):P=_teil(n,G0,tex);PARTS.append(P);return P
FEST={};NO=(.0011,0,0)
def fm(rgb,sh=20,sp=0.3,em=(0,0,0),tex='',tr=0.0):# unbewegte Teile gleichen Materials sammeln
    k=(tuple(rgb),sh,sp,em,tex,tr)
    if k not in FEST:P=teil('fest',tex);FEST[k]=(P,_mat(P,rgb,em,sh,tr,sp))
    return FEST[k]
def fase(P,B,x0,y0,x1,y1,z0,z1,f,mt,uv=None,seite=None):# Kasten mit gebrochenen Kanten; uv(x,y) für die Oberseite
    o=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];i=[(x0+f,y0+f),(x1-f,y0+f),(x1-f,y1-f),(x0+f,y1-f)];_poly(P,B,[(x,y,z1) for x,y in i],mt,[uv(x,y) for x,y in i] if uv else None)
    for k in range(4):
        a,b=k,(k+1)%4;q=[(*o[a],z1-f),(*o[b],z1-f),(*i[b],z1),(*i[a],z1)];_poly(P,B,q,mt,[uv(v[0],v[1]) for v in q] if uv else None);q=[(*o[a],z0),(*o[b],z0),(*o[b],z1-f),(*o[a],z1-f)];_poly(P,B,q,mt,[uv(v[0],v[1]) for v in q] if uv else None)
def ring(P,B,x0,y0,x1,y1,b,z0,z1,f,mt,zi=None,uv=None):# Rahmen um eine Öffnung (x0..y1 = Öffnung), Breite b, innen bis zi hinunter
    zi=z0 if zi is None else zi;L=[(x0-b,y0-b,x1+b,y1+b,z0),(x0-b,y0-b,x1+b,y1+b,z1-f),(x0-b+f,y0-b+f,x1+b-f,y1+b-f,z1),(x0-f*1.6,y0-f*1.6,x1+f*1.6,y1+f*1.6,z1),(x0,y0,x1,y1,z1-f*2),(x0,y0,x1,y1,zi)];E=lambda q:[(q[0],q[1],q[4]),(q[2],q[1],q[4]),(q[2],q[3],q[4]),(q[0],q[3],q[4])]
    for a,c in zip(L,L[1:]):
        A,C=E(a),E(c)
        for k in range(4):q=[A[k],A[(k+1)%4],C[(k+1)%4],C[k]];_poly(P,B,q,mt,[uv(v[0],v[1]) for v in q] if uv else None)
KRAGEN=None# Farbe eines Metallkragens um Drehknöpfe (edle Cockpits)
def kragen(B,x,y,z,r):
    if KRAGEN:P,m=fm(KRAGEN,95,.95);_dreh(P,lambda v:B(np.array([x,y,z])+np.asarray(v,float)),[(0,r*1.34),(.0014,r*1.34),(.0026,r*1.24),(.0027,r*.98)],m,30)
def kappe(P,K,r,h):
    if KRAGEN:m=_mat(P,(.60,.585,.55),sh=95,sp=.9);_dreh(P,K,[(h*.995,r*.80),(h*1.012,r*.76),(h*1.035,r*.69),(h*1.036,1e-4)],m,24)
def knopf(B,x,y,z,r,h,c=(0.05,0.05,0.055),strich=1,n=22,geriffelt=0):# Drehknopf (fest)
    kragen(B,x,y,z,r);P,m=fm(c,45,0.45);K=lambda v:B(np.array([x,y,z])+v);KRAGEN and kappe(P,K,r,h);R=[(0,r*1.12),(h*.22,r*1.12),(h*.30,r*.96),(h*.86,r*.9),(h,r*.74),(h*1.01,1e-4)];_dreh(P,K,R,m,n)
    if geriffelt:
        for i in range(geriffelt):a=2*math.pi*i/geriffelt;ca,sa=math.cos(a),math.sin(a);_poly(P,K,[(ca*r*.93-sa*r*.05,sa*r*.93+ca*r*.05,h*.3),(ca*r*.93+sa*r*.05,sa*r*.93-ca*r*.05,h*.3),(ca*r*1.0,sa*r*1.0,h*.84),(ca*r*.9-sa*r*.05,sa*r*.9+ca*r*.05,h*.88)],m)
    if strich:P,m=fm((.05,.05,.055) if KRAGEN else (0.93,0.93,0.9),20,0.2);ho=h*(1.045 if KRAGEN else 1.02);a=_rn.uniform(-0.9,0.9);d=np.array([math.sin(a),math.cos(a)]);q=np.array([d[1],-d[0]])*r*.09;_poly(P,K,[(*(d*r*.12-q),ho),(*(d*r*.12+q),ho),(*(d*r*.72+q),ho),(*(d*r*.72-q),ho)],m)
def kipp(B,x,y,z,auf=1,c=(0.80,0.81,0.83),schutz=None):# Kippschalter (fest)
    P,m=fm((0.42,0.43,0.45),60,0.8);K=lambda v:B(np.array([x,y,z])+v);_dreh(P,K,[(0,0.0058),(0.0022,0.0058),(0.0022,0.0040),(0.005,0.0036),(0.005,0.001)],m,6);P,m=fm(c,90,0.9);a=math.radians(-22*auf);Q=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);_dreh(P,lambda v:B(np.array([x,y,z+0.004])+Q@np.asarray(v,float)),[(0,0.0016),(0.011,0.0021),(0.0145,0.0030),(0.0165,0.0026),(0.0176,0.0006)],m,10)
    if schutz:P,m=fm(schutz,50,0.4);ring(P,K,-.0055,-.011,.0055,.011,.0022,0,.016,.001,m)
def leuchte(B,x,y,z,w,h,c,t=None,T=None):P,m=fm(tuple(q*.24 for q in c),70,0.6);fase(P,lambda v:B(np.array([x,y,z])+v),-w/2,-h/2,w/2,h/2,0,.0028,.0006,m)
def loft(P,S,mt,uvs=None,zu=None,glatt=True):# Fläche aus Querschnitten S[i][j] (3D); Normalen glatt, zur Seite von zu
    S=np.array(S,float);n,m=S.shape[:2];du=np.gradient(S,axis=0);dv=np.gradient(S,axis=1);N=np.cross(du,dv);l=np.linalg.norm(N,axis=2,keepdims=True);N=N/np.maximum(l,1e-9);kippe=False
    if zu is not None:
        w=np.asarray(zu,float)-S;kippe=(N*w).sum()<0
        if kippe:N=-N
    b=len(P['V']);P['V']+=[(S[i,j],N[i,j],uvs(i/(n-1),j/(m-1)) if uvs else (.5,.5),mt) for i in range(n) for j in range(m)];T=P['T'].setdefault((mt,False),[])
    for i in range(n-1):
        for j in range(m-1):
            a=b+i*m+j;q=[(a,a+m,a+m+1),(a,a+m+1,a+1)];T+=[(x,z,y) for x,y,z in q] if kippe else q
def rohr(P,pts,r,mt,n=10,zu=None,flach=None):# Rohr entlang von Punkten; flach=(Breite,Dicke) statt Kreis
    p=np.array(pts,float);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];S=[]
    zu=np.array(MITTE,float) if zu is None else np.asarray(zu,float)
    for q,d in zip(p,t):
        a=zu-q;a=a-d*(a@d);a/=np.linalg.norm(a);b=np.cross(d,a);w,h=(flach[0]/2,flach[1]/2) if flach else (r,r)
        S.append([q+b*w*np.sign(math.cos(u))*abs(math.cos(u))**(.55 if flach else 1)+a*h*np.sign(math.sin(u))*abs(math.sin(u))**(.55 if flach else 1) for u in np.linspace(0,2*math.pi,n+1)])
    S=np.array(S);C=p[:,None];N=S-C;b=len(P['V']);k=n+1
    if flach:N=np.array([[ (b_/1) for b_ in row] for row in N])
    N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9;P['V']+=[(S[i,j],N[i,j],(j/n*2,i*.25),mt) for i in range(len(p)) for j in range(k)];T=P['T'].setdefault((mt,False),[])
    for i in range(len(p)-1):
        for j in range(n):
            a=b+i*k+j;tri=(a,a+k,a+k+1);A,B_,C_=[P['V'][q][0] for q in tri];nn=np.cross(B_-A,C_-A)@N[i,j];q=[(a,a+k,a+k+1),(a,a+k+1,a+1)];T+=q if nn>0 else [(x,z,y) for x,y,z in q]
def platte(P,B,pts,mt,T=None,z=0.0,fl=0.0012,loch=None):# ebene Platte aus Vieleck, fein genug geteilt
    n=len(pts);d={'vertices':np.array(pts,float),'segments':[(i,(i+1)%n) for i in range(n)]};t=_tr.triangulate(d,f'pqa{fl}');v=t['vertices'];nr=B((0,0,1))-B((0,0,0));b=len(P['V']);P['V']+=[(B((x,y,z)),nr,T.uv(x,y) if T else(.5,.5),mt) for x,y in v];L=P['T'].setdefault((mt,False),[])
    for a,b_,c in t['triangles']:
        A,B_,C=v[a],v[b_],v[c];L.append((b+a,b+b_,b+c) if (B_[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B_[1]-A[1])>0 else (b+a,b+c,b+b_))
def bild(k,B,x0,y0,x1,y1,z,uv=(0,0,1,1)):# Bildschirmfläche; uv = Ausschnitt (mehrere Flächen dürfen dasselbe Bild zeigen)
    P=teil('zsch:'+k);P['uvfest']=1;m=_mat(P,(1,1,1),sh=90,sp=.6);_poly(P,B,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],m,[(uv[0],uv[1]),(uv[2],uv[1]),(uv[2],uv[3]),(uv[0],uv[3])]);OPT.setdefault('screens',{})['zsch:'+k]=k
def taste(p,B,x,y,z,w,h,hz,c,l,wert=None,m=1):# bewegliche Drucktaste mit Eigenschaft
    P=teil('zt:'+p);mt=_mat(P,c,sh=50,sp=.4);fase(P,lambda v:B(np.array([x,y,z])+v),-w/2,-h/2,w/2,h/2,0,hz,.0008,mt);i=len(PARTS)-1;n=B((0,0,1))-B((0,0,0));ANI.append({'t':'pick','o':[i],'l':l,'act':[{'d':[{'c':'property-adjust','p':prop(p),'step':1.0,'min':0.0,'max':float(m),'w':1}],'b':[0]}]});return i
SCHW=(0.040,0.041,0.044);GRAU=(0.17,0.18,0.19)
def aussen(P,n0,ce,mt):# Normalen und Umlaufsinn ab Ecke n0 nach aussen drehen; ce(v) = innerer Punkt zu v
    for i in range(n0,len(P['V'])):
        v=P['V'][i];nn=v[1] if (v[0]-ce(v[0]))@v[1]>0 else -v[1];P['V'][i]=(v[0],nn,v[2],v[3])
    P['T'][(mt,False)]=[(p_,q_,r_) if min(p_,q_,r_)<n0 or np.cross(P['V'][q_][0]-P['V'][p_][0],P['V'][r_][0]-P['V'][p_][0])@(P['V'][p_][1]+P['V'][q_][1]+P['V'][r_][1])>0 else (p_,r_,q_) for p_,q_,r_ in P['T'][(mt,False)]]
def koerper(P,ringe,mt,ce=None,uvs=None):# geschlossener Körper aus Ringen
    S=np.array(ringe,float);n0=len(P['V']);loft(P,S,mt,uvs);c=S.mean((0,1));aussen(P,n0,ce or (lambda v:c),mt)
def bogen(fn,n=48):return [np.array(fn(u),float) for u in np.linspace(-1,1,n)]
def flaeche(P,a,b,c,d,mt,n=10,k=8,uv=(4,2),zu=None):# ebenes oder windschiefes Viereck, fein geteilt, Vorderseite zu MITTE
    a,b,c,d=[np.array(q,float) for q in(a,b,c,d)];S=[[(a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v for v in np.linspace(0,1,k)] for u in np.linspace(0,1,n)];loft(P,S,mt,lambda p,q:(p*uv[0],q*uv[1]),zu=MITTE if zu is None else zu)
def uhr3d(B,x,y,r,z=0.0,c=(0.05,0.052,0.056),h=.0085):P,m=fm(c,45,.45);_dreh(P,lambda v:B(np.array([x,y,z])+v),[(0,r*1.16),(h*.76,r*1.16),(h,r*1.08),(h,r*1.03),(z+.0018 if z<.001 else .0018,r*.985)],m,40)
ZUS=[]
def schalter(K,B,neig,gier,z,x,y,p,l,g=.0036,zu=('EIN','AUS'),**kw):# Kippschalter mit Wirkung samt Beschriftung auf Tafel K (Rahmen B: neig/gier in Grad)
    K.txt(x,y+.0215,l,g);zu[0] and K.txt(x+.0120,y+.0100,zu[0],.0024,an='lm');zu[1] and K.txt(x+.0120,y-.0100,zu[1],.0024,an='lm');ZUS.append(dict(ohne=1,pos=[float(q) for q in B((0,0,z))],rot=[neig,gier],w=1.0,h=1.0,farbe=[44,47,50],tief=.001,titel='',schalter=[dict(p=p,l=l.replace('\n',' '),x=x,y=y,**kw)]))
def hebel3d(K,B,p,l,piv,weg,griff,laenge=.17,ruhe=0.0,ax=(-1,0,0),c=(0.40,0.41,0.43)):# Hebel um piv (Tafelkoordinaten); griff(P,KB) baut den Griff; weg = Grad bei Wert 1, ruhe = Vordrehung
    Q=teil('zh:'+p);m1=_mat(Q,c,sh=60,sp=.7);a0=math.radians(ruhe);R=np.array([[1,0,0],[0,math.cos(a0),-math.sin(a0)],[0,math.sin(a0),math.cos(a0)]]);piv=np.array(piv,float);KB=lambda v:B(piv+R@np.asarray(v,float));fase(Q,KB,-.004,-.009,.004,.009,0,laenge,.002,m1);griff(Q,KB)
    a=B.R@np.array(ax,float);ANI.append({'o':[ix(Q)],'a':[round(float(q),6) for q in a],'c':[round(float(q),6) for q in B(piv)],'t':'rotate','p':prop(p),'f':float(weg)});return Q
def griff_block(c,w,d,h,l=.16,e=.45):# gerundeter Block als Hebelgriff
    def g(P,KB):
        m=_mat(P,c,sh=35,sp=.35);R=[]
        for q in np.linspace(0,1,13):
            f=1 if q<.8 else math.sqrt(max(0,1-((q-.8)/.2)**2));f=max(f,.001);u=min(1,.8+q*2);R.append([KB((w/2*f*u*math.copysign(abs(math.cos(t))**e,math.cos(t)),d/2*f*u*math.copysign(abs(math.sin(t))**e,math.sin(t)),l+q*h)) for t in np.linspace(0,2*math.pi,25)])
        koerper(P,R,m)
    return g
def griff_kugel(c,r,l):return lambda P,KB:_dreh(P,lambda v:KB(np.asarray(v,float)+[0,0,l]),[(r-r*math.cos(t),max(1e-4,r*math.sin(t))) for t in np.linspace(0.25,math.pi,12)],_mat(P,c,sh=60,sp=.6),20)
def griff_quer(c,r,b,l):return lambda P,KB:_dreh(P,lambda v:KB((v[2]-b/2,v[0],l+v[1])),[(0,r*.7),(.002,r),(b-.002,r),(b,r*.7),(b+.0001,1e-4)],_mat(P,c,sh=50,sp=.5),18)
def polster(P,K,x0,y0,x1,y1,z0,z1,mt,e=.30,uv=5.0,nu=30,nv=16):# weich gerundetes Kissen; gibt die Höhe der Vorderseite H(x,y) zurück
    c=np.array([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]);h=np.array([(x1-x0)/2,(y1-y0)/2,(z1-z0)/2]);f=lambda t:math.copysign(abs(t)**e,t);q=[math.acos(t**(1/e)) for t in(.30,.55)];vv=np.r_[-math.pi/2,-q[0],-q[1],[v for v in np.linspace(-math.pi/2,math.pi/2,nv) if abs(v)<q[1]-.04],q[1],q[0],math.pi/2];S=[[K(c+h*np.array([f(math.cos(v))*f(math.cos(u)),f(math.cos(v))*f(math.sin(u)),f(math.sin(v))])) for u in np.linspace(0,2*math.pi,nu+1)] for v in vv];n0=len(P['V']);m=np.array(K(c),float);loft(P,S,mt)
    aussen(P,n0,lambda v:m,mt);ez=np.array(K(c+[0,0,1.]))-m;ez/=np.linalg.norm(ez)
    for i in range(nu+1):
        for j,z in((n0+i,-ez),(len(P['V'])-1-i,ez)):v=P['V'][j];P['V'][j]=(v[0],z,v[2],v[3])
    for i in range(n0,len(P['V'])):v=P['V'][i];q=v[0]-m;w=int(np.argmax(np.abs(v[1])));a_,b_=[(2,1),(0,2),(0,1)][w];P['V'][i]=(v[0],v[1],(float(q[a_]*uv),float(q[b_]*uv)),v[3])
    return lambda x,y:c[2]+h[2]*max(0,1-abs((x-c[0])/h[0])**(2/e)-abs((y-c[1])/h[1])**(2/e))**(e/2)
def naht(K,H,pts,c,l=.0052,ab=.0086,b=.0012,auf=.0009):# Steppnaht: einzelne Stiche auf der Fläche H(x,y)
    P,m=fm(c,12,.12,NO);p=np.array(pts,float);w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];g=lambda t:np.array([np.interp(t,w,p[:,0]),np.interp(t,w,p[:,1])])
    for i in range(int(w[-1]/ab)):
        a,e=g(i*ab),g(i*ab+l);d=(e-a)/(np.linalg.norm(e-a)+1e-9);q=np.array([-d[1],d[0]])*b/2;_poly(P,K,[(*v,H(*v)+auf) for v in(a-q,e-q,e+q,a+q)],m)
def stepp(P,B,H,x0,y0,x1,y1,mt,r=.050,tief=.0060,faden=None,du=.0062,uv=5.0,steil=1.3,zu=None):# Rautensteppung als echte Wölbung auf der Fläche H(x,y) mit Stichen in den Rinnen
    nx,ny=int((x1-x0)/du)+2,int((y1-y0)/du)+2;xm,ym=(x0+x1)/2,(y0+y1)/2;S=[]
    for x in np.linspace(x0,x1,nx):
        z=[]
        for y in np.linspace(y0,y1,ny):a,b=(x-xm)/r,(y-ym)/(r*steil);d=min(abs(q-round(q)) for q in(a+b,a-b));k=min(1,max(0,min(x-x0,x1-x,y-y0,y1-y)/.011));k=k*k*(3-2*k);z.append(B((x,y,H(x,y)-.0015+(.0021+tief*(1-(1-min(1,d/.44))**2.4))*k)))
        S.append(z)
    loft(P,S,mt,lambda a,b:((x0+(x1-x0)*a)*uv,(y0+(y1-y0)*b)*uv),zu=B((xm,ym,.5)) if zu is None else zu)
    if faden:
        for v in(-1,1):
            g=int(((x1-x0)/r+(y1-y0)/(r*steil))/2)+1
            for n in range(-g,g+1):# Gerade (x-xm)/r + v (y-ym)/(r steil) = n, auf das Feld beschnitten
                t=[y for y in np.linspace(y0+.012,y1-.012,200) if x0+.012<xm+r*(n-v*(y-ym)/(r*steil))<x1-.012]
                if len(t)>6:f=lambda y:(xm+r*(n-v*(y-ym)/(r*steil)),y);naht(B,H,[f(t[0]),f(t[-1])],faden,auf=.0016)
def keder(B,H,x0,y0,x1,y1,c,r=.0021,rund=.016,auf=.001):# Paspel rund um ein Feld
    P,m=fm(c,30,.3,NO);q=_rund([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],rund,0.0,6);L=[]
    for i in range(len(q)):
        a,b=q[i],q[(i+1)%len(q)];k=max(1,int(np.linalg.norm(b-a)/.03));L+=[a*(1-j/k)+b*j/k for j in range(k)]
    L=[B((p[0],p[1],H(*p)+auf)) for p in L+[L[0]]];rohr(P,L,r,m,6)
def gurtband(P,pts,mt,zu,w=.044,h=.0030):# flaches Gewebeband entlang von Punkten, Oberseite zu zu
    p=np.array(pts,float);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;O,U_=[],[]
    for q,d in zip(p,t):
        a=np.asarray(zu,float)-q;a-=d*(a@d);a/=np.linalg.norm(a);b=np.cross(d,a);O.append([q+b*w/2*u+a*h*k for u,k in((-1,0),(-.97,.9),(-.9,1),(-.3,1),(.3,1),(.9,1),(.97,.9),(1,0))]);U_.append([q-b*w/2,q-b*w/6,q+b*w/6,q+b*w/2])
    g=lambda i,j:(j*.5,i*len(p)*.2);loft(P,O,mt,g,zu=zu);c=p.mean(0);loft(P,U_,mt,g,zu=c-(np.asarray(zu)-c)*3)
def sitz(x,y,z,w=.46,tex=None,c=(1,1,1),rueck=.62,lehne=1,gurt=(.10,.12,.16),boden=None,neig=11.0,faden=None,schale=(.15,.155,.165),raute=0,paspel=None,kopf=1):# Sitz: Kissen mit Wangen, Lehne in Schale, Kopfstütze, klappbare Armlehnen, Gurte mit Schloss, Fuss auf Schienen (y = Kissenoberkante, z = Mitte, boden = Bodenhöhe)
    P=teil('sitz',tex or STO);m=_mat(P,c,sh=14,sp=.10);K=lambda v:np.array([x+v[0],y+v[2],z-v[1]]);K.R=np.array([[1,0,0],[0,0,1],[0,-1,0]],float);a=math.radians(neig);R=np.array([[-1,0,0],[0,math.cos(a),math.sin(a)],[0,math.sin(a),-math.cos(a)]]);o=np.array([x,y,z+.235],float);B=lambda v:o+R@np.asarray(v,float);B.R=R;hw=w/2
    # Sitzfläche: Mitte zweiteilig, Wangen, Vorderkante; Lehne: Lenden, Rücken, Wangen; Kopfstütze
    k1=polster(P,K,-hw+.072,-.215,hw-.072,.060,-.10,.010,m,.24,nu=28,nv=12);k2=polster(P,K,-hw+.072,.056,hw-.072,.250,-.11,.014,m,.30,nu=28,nv=12);KW=[polster(P,K,s*(hw-.040)-.040,-.215,s*(hw-.040)+.040,.244,-.11,.036,m,.38,nu=22,nv=12) for s in(-1,1)]
    l1=polster(P,B,-hw+.078,-.015,hw-.078,.215,-.065,.038,m,.26,nu=28,nv=12);l2=polster(P,B,-hw+.078,.211,hw-.078,rueck-.085,-.065,.028,m,.24,nu=28,nv=12);LW=[polster(P,B,s*(hw-.045)-.045,.010,s*(hw-.045)+.045,rueck-.115,-.065,.060,m,.38,nu=22,nv=12) for s in(-1,1)];k5=polster(P,B,-.130,rueck-.045,.130,rueck+.130,-.060,.034,m,.36,nu=24,nv=12) if kopf else None
    if faden:
        f=lambda K,H,x0,y0,x1,y1:[naht(K,H,q,faden) for q in([(x0,y0),(x0,y1)],[(x1,y0),(x1,y1)],[(x0,y0),(x1,y0)],[(x0,y1),(x1,y1)])];i=.020
        for KK,HH,*q in((K,k1,-hw+.072+i,-.195,hw-.072-i,.040),(K,k2,-hw+.072+i,.076,hw-.072-i,.226),(B,l1,-hw+.078+i,.006,hw-.078-i,.196),(B,l2,-hw+.078+i,.231,hw-.078-i,rueck-.108)):
            if raute:stepp(P,KK,HH,*q,m,faden=faden,r=.046);keder(KK,HH,*q,paspel or faden)
            else:f(KK,HH,*q)
        kopf and f(B,k5,-.105,rueck-.018,.105,rueck+.103)
        for s,H in zip((-1,1),KW):naht(K,H,[(s*(hw-.040),-.19),(s*(hw-.040),.215)],faden)
        for s,H in zip((-1,1),LW):naht(B,H,[(s*(hw-.045),.035),(s*(hw-.045),rueck-.14)],faden)
    Q,mq=fm(schale,30,.28);D,md=fm((.055,.057,.062),25,.22);M,mm=fm((.50,.51,.53),70,.8)
    U=lambda b,t,y_,zc,e=.5:[B((b*math.copysign(abs(math.cos(u))**e,math.cos(u)),y_,zc+t*math.copysign(abs(math.sin(u))**e,math.sin(u)))) for u in np.linspace(0,2*math.pi,33)]
    # Rückenschale, oben gerundet, unten zum Gelenk hin schmaler
    bo_=np.linspace(0,math.pi/2,10);rr=.095;W=hw+.012;yy=np.r_[-.085,-.080,np.linspace(-.06,rueck-.125,9),rueck-.120+rr*np.sin(bo_[1:]),rueck-.120+rr+.001];bb=np.r_[.60,.80,np.interp(np.linspace(0,1,9),[0,.3,1],[.88,1.0,1.0]),(W-rr+rr*np.cos(bo_[1:]))/W,.02];tt=np.r_[.02,.7,np.ones(9),.35+.65*np.cos(bo_[1:])**.5,.02];koerper(Q,[U(W*q,.040*t,v,-.072,.42) for v,q,t in zip(yy,bb,tt)],mq)
    for s in(-1,1) if kopf else ():rohr(M,[B((s*.062,rueck-.10,-.030)),B((s*.062,rueck+.03,-.026))],.0065,mm,10)
    # Sitzwanne
    V=lambda b,d,h,zc=.0:[K((b*math.copysign(abs(math.cos(u))**.4,math.cos(u)),zc+d*math.copysign(abs(math.sin(u))**.4,math.sin(u)),h)) for u in np.linspace(0,2*math.pi,33)];koerper(Q,[V(hw*q,.232*q,h,.006) for q,h in((.02,-.150),(.90,-.150),(.985,-.135),(1.0,-.110),(1.0,-.066),(.99,-.060),(.02,-.060))],mq)
    if boden is not None:
        t=boden-y;koerper(Q,[V(b,d,h,-.01) for b,d,h in((.02,.02,-.14),(.125,.155,-.14),(.115,.140,-.20),(.115,.140,t+.085),(.150,.185,t+.055),(.150,.185,t+.030),(.02,.02,t+.030))],mq)
        for s in(-1,1):
            fase(D,lambda v,s=s:np.array([x+s*.135+v[0],boden+v[2],z-v[1]]),-.026,-.34,.026,.34,0,.010,.003,md);fase(M,lambda v,s=s:np.array([x+s*.135+v[0],boden+v[2],z-v[1]]),-.009,-.335,.009,.335,0,.020,.003,mm);fase(D,lambda v,s=s:np.array([x+s*.135+v[0],boden+v[2],z-v[1]]),-.022,-.18,.022,.16,.012,.040,.006,md)
    else:koerper(Q,[V(b,d,h,-.01) for b,d,h in((.02,.02,-.14),(.15,.16,-.14),(.13,.14,-.36),(.02,.02,-.36))],mq)
    # Verstellhebel vorn und an der Seite
    for s in(-1,1):rohr(M,_fein([K((s*.10,.22,-.118)),K((s*.10,.262,-.122)),K((s*.10,.288,-.112))],8),.005,mm,8);polster(D,lambda v,s=s:K((s*.10+v[0],.292+v[1],-.108+v[2])),-.024,-.008,.024,.010,-.007,.007,md,.5,nu=14,nv=7)
    if lehne:
        for s in(-1,1):# Armlehne am Gelenk der Rückenschale: Träger, Gelenkscheibe, Polster
            X=s*(hw+.036);g=B((-s*(hw+.012),.20,-.062));_dreh(Q,lambda v,g=g,s=s:g+np.array([s*v[2],v[0],v[1]]),[(-.012,.034),(.040,.034),(.046,.028),(.0465,1e-4)],mq,24);_dreh(M,lambda v,g=g,s=s:g+np.array([s*(v[2]+.0465),v[0],v[1]]),[(0,.014),(.0025,.012),(.0026,1e-4)],mm,16)
            A=lambda v,X=X,g=g:np.array([X+v[0],g[1]+v[2],g[2]-.03-v[1]]);fase(Q,A,-.014,-.03,.014,.33,-.030,-.004,.006,mq);H=polster(P,A,-.030,.020,.030,.350,-.012,.026,m,.42,nu=22,nv=10)
            if faden:naht(A,H,[(0,.05),(0,.32)],faden)
    # Gurte: Schultern aus der Rolle oben, Becken von der Seite, Schrittgurt, Drehschloss
    G,mg=fm(gurt,8,.05);zu=np.array([x,y+.9,z-.9]);ht=.0062 if raute else 0;LH=lambda a_,b_:ht+max(l1(a_,b_) if b_<.215 else -9,l2(a_,b_) if b_>=.211 else -9);SH=lambda a_,b_:ht+max(k1(a_,b_) if b_<.06 else -9,k2(a_,b_) if b_>=.056 else -9);bd=lambda pts:gurtband(G,pts,mg,zu)
    for s in(-1,1):
        u=np.linspace(0,1,12);ob=[B((-s*.075,rueck-.060,-.045)),B((-s*.078,rueck-.062,-.005))]+[B((-s*(.078+.006*q),(rueck-.10)*(1-q)+.045*q,max(LH(.08,(rueck-.10)*(1-q)+.045*q),.024)+.0045)) for q in u];kn=[K((s*(.080-.040*q),-.165+.085*q,SH(.05,-.165+.085*q)+.006+.010*q)) for q in(0,.5,1)];bd(_fein(ob+kn,34));bd(_fein([K((s*(hw-.004),-.13,-.05)),K((s*(hw-.016),-.125,.030)),K((s*(hw-.050),-.12,.041)),K((s*(hw-.090),-.105,.022)),K((s*.035,-.062,.021))],20))
        fase(M,lambda v,s=s:K((s*.088+v[0],-.098+v[1],.018+v[2])),-.016,-.025,.016,.025,0,.007,.002,mm)
    bd(_fein([K((0,-.055,.018)),K((0,.03,.016)),K((0,.10,SH(0,.10)+.004)),K((0,.20,SH(0,.20)+.004)),K((0,.252,-.03)),K((0,.252,-.09))],20))
    SL=lambda v:K((v[0],-.060+v[1],.016+v[2]));_dreh(M,SL,[(0,.033),(.010,.033),(.014,.029),(.0142,1e-4)],mm,28);_dreh(D,SL,[(.014,.024),(.020,.023),(.021,1e-4)],md,24);[fase(D,SL,*q,.020,.027,.002,md) for q in((-.022,-.0045,.022,.0045),)]
def gdu_tex(n,w,h,sw,sh,sy,ober='GARMIN',links=('VOL','COM','','CRS\nBARO'),rechts=('RANGE','D→','MENU','FMS'),unten=12):# Gehäuse eines Garmin-Bildschirms: Beschriftung als Bild
    K=Tafel(n,-w/2,-h/2,w/2,h/2,5200,(30,32,35));K.txt(0,h/2-.0085,ober,.0042,(150,155,160));xr=(w/2+sw/2)/2
    for i,t in enumerate(links):t and K.txt(-xr,sy+sh/2-.012-i*(sh-.024)/(len(links)-1)+.0155,t,.0032)
    for i,t in enumerate(rechts):t and K.txt(xr,sy+sh/2-.012-i*(sh-.024)/(len(rechts)-1)+.0155,t,.0032)
    return K
def gdu(K,B,k,w,h,sw,sh,sy,z0=0.0,tief=.026,kn=4,unten=12,g=.0075):# Gehäuse, Bild, Drehknöpfe und Tasten
    P=teil('gdu',K.n);m=_mat(P,(1,1,1),sh=40,sp=.35);R=(-sw/2,sy-sh/2,sw/2,sy+sh/2);L=[(-w/2,-h/2,w/2,h/2)]
    # Rahmen in vier Streifen (Vorderseite aus dem Bild), Kanten rundum
    zt=z0+tief
    for a in((-w/2,-h/2,w/2,R[1]),(-w/2,R[3],w/2,h/2),(-w/2,R[1],R[0],R[3]),(R[2],R[1],w/2,R[3])):_poly(P,B,[(a[0],a[1],zt),(a[2],a[1],zt),(a[2],a[3],zt),(a[0],a[3],zt)],m,[K.uv(a[0],a[1]),K.uv(a[2],a[1]),K.uv(a[2],a[3]),K.uv(a[0],a[3])])
    Q,mq=fm((0.055,0.058,0.063),35,.35);ring(Q,B,-w/2,-h/2,w/2,h/2,.0035,z0,zt-.0004,.0025,mq,z0);ring(Q,B,*R,.0012,zt-.001,zt+.0004,.0004,mq,zt-.0055);bild(k,B,*R,zt-.005)
    xr=(w/2+sw/2)/2
    for s in(-1,1):
        for i in range(kn):
            y=sy+sh/2-.012-i*(sh-.024)/(kn-1)
            if i in(0,kn-1):knopf(B,s*xr,y,zt,g*1.35,.007,(0.07,0.072,0.078));knopf(B,s*xr,y,zt+.007,g*.85,.010,(0.09,0.092,0.098),geriffelt=16)
            else:q,mq=fm((0.16,0.165,0.175),40,.35);fase(q,lambda v:B(np.array([s*xr,y,zt])+v),-.0085,-.0042,.0085,.0042,0,.0030,.0009,mq)
    q,mq=fm((0.16,0.165,0.175),40,.35)
    for i in range(unten):x=-sw/2+sw*(i+.5)/unten;fase(q,lambda v:B(np.array([x,sy-sh/2-(h/2+sy-sh/2)*.5,zt])+v),-.0078,-.0040,.0078,.0040,0,.0030,.0009,mq)
def nieten(P,pts,r,mt,ach):# kleine Schraubenköpfe an Punkten, ach(p,v) → Welt
    for p in pts:_dreh(P,lambda v,p=p:ach(p,v),[(0,r),(r*.35,r*.86),(r*.4,1e-4)],mt,8)
def _achse(B,a=(0,0,1.)):return [round(float(q),6) for q in B.R@np.array(a,float)]
def drehknopf(B,p,l,x,y,r,z=0.0,f=-20.0,c=(0.075,0.078,0.085),h=.021,schritt=1.0):# Drehknopf mit Wirkung (Rad oder Klick)
    kragen(B,x,y,z,r);P=teil('zk:'+p);m=_mat(P,c,sh=50,sp=.5);w=_mat(P,(0.9,0.9,0.9));K=lambda v:B(np.array([x,y,z])+np.asarray(v,float));k=h/.021;kappe(P,K,r,.0212*k);_dreh(P,K,[(0,r*1.15),(.005*k,r*1.15),(.006*k,r*.95),(.019*k,r*.9),(.021*k,r*.7),(.0212*k,1e-4)],m,24)
    for i in range(18):a=2*math.pi*i/18;ca,sa=math.cos(a),math.sin(a);_poly(P,K,[(ca*r*.94-sa*r*.05,sa*r*.94+ca*r*.05,.007*k),(ca*r*.94+sa*r*.05,sa*r*.94-ca*r*.05,.007*k),(ca*r,sa*r,.018*k),(ca*r*.91-sa*r*.05,sa*r*.91+ca*r*.05,.0188*k)],m)
    fase(P,K,-.0006,r*.2,.0006,r*(.66 if KRAGEN else .8),.0208*k,(.0223 if KRAGEN else .0216)*k,.0002,_mat(P,(.05,.05,.055)) if KRAGEN else w);i_=ix(P);ANI.append({'o':[i_],'a':_achse(B),'c':[round(float(q),6) for q in K((0,0,0))],'t':'rotate','p':prop(p),'f':f});ANI.append({'t':'pick','o':[i_],'l':l,'act':[{'d':[{'c':'property-adjust','p':prop(p),'step':schritt}],'b':[0]}]})
def druck(B,p,l,x,y,w,h,z=0.0,c=(0.10,0.105,0.115),hz=.0065,uv=None,tex=''):# Taste mit Wirkung (nur solange gedrückt)
    P=teil('zs:'+p,tex);m=_mat(P,(1,1,1) if tex else c,sh=50,sp=.4);fase(P,lambda v:B(np.array([x,y,z])+v),-w/2,-h/2,w/2,h/2,0,hz,.0012,m,uv);i_=ix(P);ANI.append({'t':'translate','o':[i_],'p':prop(p),'f':-.0035,'a':_achse(B),'c':[0,0,0]});ANI.append({'t':'pick','o':[i_],'l':l,'act':[{'d':[{'c':'property-assign','p':prop(p),'v':[1.0]}],'b':[0],'u':[{'c':'property-assign','p':prop(p),'v':[0.0]}]}]})
def wahl(K,B,p,l,x,y,r,st,g=.0036,w0=-60.0,dw=30.0,z=0.0,c=(0.10,0.105,0.115)):# Stufenschalter: st = Beschriftungen der Stellungen
    n=len(st)
    for i,t in enumerate(st):a=math.radians(w0+i*dw);K.linie([(x+math.sin(a)*r*1.25,y+math.cos(a)*r*1.25),(x+math.sin(a)*r*1.5,y+math.cos(a)*r*1.5)]);K.txt(x+math.sin(a)*(r*1.75+len(t)*g*.30*abs(math.sin(a))),y+math.cos(a)*(r*1.75+g*.35),t,g)
    kragen(B,x,y,z,r);P=teil('zk:'+p);m=_mat(P,c,sh=50,sp=.5);wm=_mat(P,(0.92,0.92,0.92));a0=math.radians(-w0);R=np.array([[math.cos(a0),-math.sin(a0),0],[math.sin(a0),math.cos(a0),0],[0,0,1]]);Q=lambda v:B(np.array([x,y,z])+R@np.asarray(v,float));_dreh(P,Q,[(0,r),(.005,r),(.006,r*.9),(.0061,1e-4)],m,26);fase(P,Q,-r*.24,-r*.95,r*.24,r*.98,.005,.017,.0014,m);fase(P,Q,-.0006,r*.15,.0006,r*.9,.0168,.0174,.0002,wm)
    i_=ix(P);ANI.append({'o':[i_],'a':_achse(B),'c':[round(float(q),6) for q in B((x,y,z))],'t':'rotate','p':prop(p),'f':-dw});ANI.append({'t':'pick','o':[i_],'l':l,'act':[{'d':[{'c':'property-adjust','p':prop(p),'step':1.0,'min':0.0,'max':float(n-1),'w':1}],'b':[0]}]})
def spiegel(pts,s):return [(s*p[0],p[1],p[2]) for p in pts]
def _fein(pts,n=26):# glatte Linie durch die Punkte
    from scipy.interpolate import PchipInterpolator as PI;p=np.array(pts,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];f=PI(t,p);return f(np.linspace(0,t[-1],n))
def kabine(u,o,pf,HEL,TEP,mitte=.05,boden=-1.1,seite=None,dach=.10,b=.075,d=.045,c=(1,1,1),cw=(1,1,1),hinten=None,sp=.04):
    # Fensterrahmen, Seitenwände, Himmel, Boden, Rückwand. u = untere Fensterkante rechts (Mitte → hinten), o = obere Kante, pf = [(i unten, i oben, Breite)]
    P=teil('rahmen',HEL);m=_mat(P,c,sh=8,sp=sp);W=teil('wand',HEL);wm=_mat(W,cw,sh=6,sp=sp);uf=_fein(u,44);of=_fein(o,44);zr=uf[-1][2]
    for s in(-1,1):
        rohr(P,spiegel(uf,s),0,m,14,flach=(b,d));rohr(P,spiegel(of,s),0,m,14,flach=(b,d))
        for i,j,br in pf:A=np.array(u[i],float);C=np.array(o[j],float);rohr(P,spiegel([A+(C-A)*k+np.array([.012*math.sin(k*math.pi),0,0]) for k in np.linspace(-.02,1.02,12)],s),0,m,14,flach=(br,d*1.05))
        # Wand unter dem Fenster, leicht nach innen gezogen
        S=[]
        for q in uf[8:]:x,y,z=q;S.append([(s*(x-.03*k*k-(.05*k if seite is None else seite*k)),y+(boden-y)*k,z) for k in np.linspace(0,1,14)])
        loft(W,S,wm,lambda a,b_:(a*10,b_*6),zu=[0,boden*.4,zr-.6])
    if mitte:rohr(P,[np.array(u[0])*(1-k)+np.array(o[0])*k for k in np.linspace(-.02,1.02,10)],0,m,14,flach=(mitte,d))
    H=teil('himmel',HEL);hm=_mat(H,c,sh=5,sp=.03);S=[[(x*q[0],q[1]+dach*(1-x*x)*min(1,abs(q[0])/.3),q[2]+(.0)) for x in np.linspace(-1,1,26)] for q in of];S=S+[[(p[0],p[1],p[2]+k) for p in S[-1]] for k in(.2,.5)];loft(H,S,hm,lambda a,b_:(a*10,b_*7),zu=[0,-.6,zr-.5])
    F=teil('boden',TEP);fm_=_mat(F,(1,1,1),sh=4,sp=.02);w=uf[:,0].max();z0=uf[0][2]-.3;flaeche(F,(-w,boden,z0),(w,boden,z0),(w,boden,zr+.5),(-w,boden,zr+.5),fm_,20,24,(8,14),zu=[0,boden+1,zr-.8])
    h=zr+.45 if hinten is None else hinten;R=teil('rueck',HEL);rm=_mat(R,cw,sh=6,sp=.04);yo=of[-1][1]+dach;flaeche(R,(-w,boden,h),(w,boden,h),(w,yo,h),(-w,yo,h),rm,18,18,(8,8),zu=[0,boden+.8,h-1.5])
    for s in(-1,1):flaeche(W,(s*uf[-1][0],uf[-1][1],zr),(s*uf[-1][0],uf[-1][1],h),(s*of[-1][0],of[-1][1],h),(s*of[-1][0],of[-1][1],zr),wm,8,8,(3,3),zu=[0,uf[-1][1],zr])
def horn(x,nabe,welle,groesse=.150,c=(0.075,0.078,0.085),leder=None,faden=(.80,.72,.58),zier=(.80,.66,.42),neig=-14,boden=None,name='SWISS SKY',hoch=.125,rueck=.05,roll=-55.0,wc=(0.45,0.46,0.48)):
    # Steuerhorn: Nabe mit zwei Hörnern, Welle aus dem Brett (welle = Punkt am Brett) oder Säule vom Boden (boden = Drehpunkt)
    Q=teil('yoke'+('L' if x<0 else 'R'));m1=_mat(Q,c,sh=40,sp=.35);m2=_mat(Q,(0.045,0.047,0.052),sh=25,sp=.25);m3=_mat(Q,(0.72,0.07,0.05),sh=50,sp=.5);m4=_mat(Q,(0.45,0.46,0.48),sh=70,sp=.8);n=np.array(nabe,float);
    if leder:G=teil('yokeG'+('L' if x<0 else 'R'),leder);mG=_mat(G,(1,1,1),sh=16,sp=.12);mF=_mat(G,faden,sh=10,sp=.1);mZ=_mat(G,zier,sh=95,sp=.95)
    B=rahmen(tuple(n),neig);g=groesse
    fase(Q,B,-.052,-.036,.052,.034,-.030,.020,.012,m1);fase(Q,B,-.036,-.0215,.036,.0215,.0195,.0215,.0014,m4);tn='horn_'+''.join(q for q in name.lower() if q.isalnum())+'.png';TN=Tafel(tn,-.034,-.0195,.034,.0195,5200,(24,25,28));TN.txt(0,.0005,name,.0088 if len(name)<7 else .0066,(222,204,164) if leder else (214,216,218));TN.linie([(-.026,-.0125),(.026,-.0125)],(160,140,96) if leder else (150,40,38),.0009);TN.fertig(.12);N_=teil('yokeN'+('L' if x<0 else 'R'),tn);_poly(N_,B,[(-.034,-.0195,.0219),(.034,-.0195,.0219),(.034,.0195,.0219),(-.034,.0195,.0219)],_mat(N_,(1,1,1),sh=50,sp=.35),[(0,0),(1,0),(1,1),(0,1)])
    for s in(-1,1):
        rohr(Q,[B((s*a,b_,z)) for a,b_,z in _fein([(.03,-.006,-.004),(g*.55,-.010,-.004),(g*.86,.004,-.002),(g*1.0,.034,.002)],14)],.0145,m1,14);W=[(g*1.0,.028,.002),(g*1.03,.055,.006),(g*1.025,hoch*.72,.012),(g*.985,hoch,.020)];p=_fein(W,16);S=[]
        for i,q in enumerate(p):
            k=i/15;r=np.interp(k,[0,.1,.55,.85,1],[.0150,.0185,.0170,.0190,.0165]);dd=p[min(i+1,15)]-p[max(i-1,0)];dd/=np.linalg.norm(dd);a=np.cross(dd,[0,0,1.]);a/=np.linalg.norm(a);e=np.cross(a,dd);S.append([B((s*(q+a*r*math.cos(t)+e*r*1.18*math.sin(t))[0],*(q+a*r*math.cos(t)+e*r*1.18*math.sin(t))[1:])) for t in np.linspace(0,2*math.pi,21)])
        S.append([B((s*p[-1][0],p[-1][1]+.004,p[-1][2]))]*21);W_=G if leder else Q;mw=mG if leder else m2;n0=len(W_['V']);loft(W_,S,mw,lambda u,v:(u*.9,v*.5));C=[B((s*q[0],q[1],q[2])) for q in p];aussen(W_,n0,lambda v,C=C:C[int(np.argmin([np.linalg.norm(v-q) for q in C]))],mw)
        if leder:# umnähtes Leder mit Stichen und zwei Metallringen
            r_=lambda k:float(np.interp(k,[0,.1,.55,.85,1],[.0150,.0185,.0170,.0190,.0165]));U=[]
            for k in np.linspace(0,1,61):
                i=min(14,int(k*15));q=p[i]+(p[i+1]-p[i])*(k*15-i);dd=p[min(i+1,15)]-p[max(i-1,0)];dd/=np.linalg.norm(dd);a=np.cross(dd,[0,0,1.]);a/=np.linalg.norm(a);e=np.cross(a,dd);e=e if e[2]>0 else -e;U.append((q,a,e,r_(k)))
            pt=lambda u,t,w=0:(lambda v:B((s*v[0],v[1],v[2])))(u[0]+u[1]*(u[3]+w)*math.cos(t)+u[2]*(u[3]*1.18+w)*math.sin(t))
            for i in range(6,56,1):
                for t in(1.32,1.82):rohr(G,[pt(U[i],t,.0004),pt(U[i],t,.0011),pt(U[i],t,.0011)*.45+pt(U[i+1],t,.0011)*.55,pt(U[i],t,.0004)*.42+pt(U[i+1],t,.0004)*.58],.00075,mF,4)
            for i in(4,57):rohr(G,[pt(U[i],t,.0008) for t in np.linspace(0,2*math.pi,25)],.0017,mZ,8,zu=B((s*g,.08,.5)))
        KB=rahmen(tuple(B((s*g*.985,hoch*.93,.036))),neig)
        for dx,dy,r,mt in((-.006*s,.004,.0055,m3 if s*x<0 else m4),(.007*s,-.006,.0048,m4)):_dreh(Q,lambda v,dx=dx,dy=dy:KB(np.array([dx,dy,-.004])+v),[(0,r),(.007,r),(.0085,r*.6),(.0086,1e-4)],mt,12)
    i_=ix(Q);oo=[i_,ix(N_)]+([ix(G)] if leder else []);f=B.R@np.array([0,0,1.]);
    if boden is None:
        w=np.array(welle,float);rohr(Q,[w+(w-n)*.35,w,n+(w-n)*.08],.0135,_mat(Q,wc,sh=70,sp=.8),16);ANI.append({'t':'translate','o':oo,'p':prop('controls/flight/elevator'),'f':rueck,'a':[0,0,1.0],'c':[0,0,0]});ax=(n-w)/np.linalg.norm(n-w);ANI.append({'o':oo,'a':[round(float(q),6) for q in ax],'c':[round(float(q),6) for q in n],'t':'rotate','p':prop('controls/flight/aileron'),'f':roll})
        P,m=fm((0.05,0.052,0.056),30,.3);K=rahmen(tuple(w),0);_dreh(P,K,[(0,.034),(.010,.032),(.022,.020),(.023,.0136)],m,26)
    else:
        b=np.array(boden,float);S=teil('saeule'+('L' if x<0 else 'R'));sm=_mat(S,c,sh=40,sp=.35);v=n+B.R@np.array([0,-.008,-.030]);k=[b,b+(v-b)*.5+np.array([0,0,-.03]),v+np.array([0,-.10,-.02]),v+np.array([0,-.030,-.012]),v];rohr(S,_fein(k,20),0,sm,16,flach=(.070,.046));j=ix(S);_dreh(S,lambda q:b+np.array([q[0],q[2],-q[1]]),[(0,.075),(.02,.070),(.06,.050),(.09,.040)],_mat(S,(0.04,0.042,0.045),sh=10,sp=.1),24)
        for i in(oo,[j]):ANI.append({'o':i,'a':[1.0,0,0],'c':[float(q) for q in b],'t':'rotate','p':prop('controls/flight/elevator'),'f':9.0})
        ANI.append({'o':oo,'a':[round(float(q),6) for q in f],'c':[round(float(q),6) for q in n],'t':'rotate','p':prop('controls/flight/aileron'),'f':roll})
def pedale(x,y,z,neig=-25,ab=.10):
    for s in(-1,1):P,m=fm((0.30,0.31,0.32),55,.6);K=rahmen((x+s*ab,y,z),neig);fase(P,K,-.044,-.06,.044,.06,0,.010,.003,m);[fase(P,K,-.036,-.044+i*.019,.036,-.039+i*.019,.010,.013,.001,m) for i in range(5)];rohr(P,[(x+s*ab,y+.02,z-.02),(x+s*ab,y+.22,z-.08)],.010,m,8)
def duese(B,x,y,r=.026,z=0.0):P,m=fm((0.05,0.052,0.056),45,.45);K=lambda v:B(np.array([x,y,z])+np.asarray(v,float));_dreh(P,K,[(0,r*1.15),(.008,r*1.15),(.012,r),(.010,r*.86),(.003,r*.80),(.002,1e-4)],m,28);[fase(P,K,-r*.74,-.0011+q*r*.3,r*.74,.0011+q*r*.3,.003,.009,.0005,m) for q in(-2,-1,0,1,2)]
def sicherungen(n,B,w,h,namen,kol,farbe=(34,36,39),gr=.0034,tief=.01):# Sicherungstafel
    K=Tafel(n,-w/2,-h/2,w/2,h/2,3600 if w<.35 else 2600,farbe);P=teil('sicher',n);m=_mat(P,(1,1,1),sh=20,sp=.15);fase(P,B,-w/2,-h/2,w/2,h/2,-tief,0,.002,m,K.uv);z=math.ceil(len(namen)/kol);dx=(w-.03)/kol;dy=(h-.03)/z;Q,mq=fm((0.05,0.052,0.056),35,.35);Q2,mq2=fm((0.6,0.6,0.58),30,.3)
    for i,t in enumerate(namen):
        if not t:continue
        x=-w/2+.015+dx*(i%kol+.5);y=h/2-.015-dy*(i//kol+.5);K.txt(x,y-.0125,t,gr);_dreh(Q,lambda v,x=x,y=y:B(np.array([x,y,0])+v),[(0,.0060),(.003,.0060),(.0035,.0042),(.009,.0042),(.0092,1e-4)],mq,12)
    for s in(-1,1):
        for q in(-1,1):K.schraube(s*(w/2-.008),q*(h/2-.008),.0026)
    K.fertig(.6);return K
def blendschutz(pts,LED,tief,z0=0.0,hoehe=.034,vor=.06,ab=.0,innen=-.016,xw=.6,uv=(14,8)):# Blendschutz über der Brettoberkante pts (x,y,z der Kante, links → rechts); tief = Länge nach vorn
    P=teil('blende',LED);m=_mat(P,(1,1,1),sh=8,sp=.06);U=_fein(pts,70);S=[]
    for i,w in enumerate(U):
        t=U[min(i+1,69)]-U[max(i-1,0)];n=np.array([-t[1],t[0]]);n/=np.linalg.norm(n)+1e-9;r=np.array([n[0],n[1],0.]);k=1-min(1,abs(w[0])/xw)**4;v=vor;h=hoehe
        S.append([w+r*a+np.array([-w[0]*.10*max(0,-b-.05),min(0,b+.08)*ab*k,b+z0]) for a,b in((innen,-.012),(innen*.35,.002),(.001,v*.5),(.003,v*.87),(.009,v),(h*.53,v),(h*.77,v*.87),(h*.88,v*.5),(h*.94,-.02),(h,-tief*.2),(h*.88,-tief*.45),(h*.47,-tief*.75),(-.04,-tief))])
    loft(P,S,m,lambda a,b:(a*uv[0],b*uv[1]),zu=[0,U[35][1]+1.4,U[35][2]+.5]);return P
def fluegel(name,pts,HELL,c=(.40,.41,.425),dicke=.12,q=None):# Tragfläche ausserhalb der Kabine: pts = [(x,y,z Vorderkante,Tiefe)], beide Seiten
    for s in(-1,1):
        P=teil(name);m=_mat(P,c,sh=61,sp=.35);S=[]
        for x,y,z,t in pts:
            r=[]
            for u in np.r_[np.linspace(1,0,12),np.linspace(0,1,12)[1:]]:
                h=dicke*t*(1.4845*math.sqrt(u)-.63*u-1.758*u*u+1.4215*u**3-.5075*u**4);r.append((u,h))
            S.append([(s*x,y+(h*1.15 if i<12 else -h*.75),z+u*t) for i,(u,h) in enumerate(r)])
        n0=len(P['V']);loft(P,S,m);aussen(P,n0,lambda v:np.array([v[0],np.interp(abs(v[0]),[p[0] for p in pts],[p[1] for p in pts]),np.interp(abs(v[0]),[p[0] for p in pts],[p[2]+p[3]*.4 for p in pts])]),m)
def haube(name,rs,c=(.40,.41,.425),n=24):# Motorhaube: rs = [(z, halbe Breite, Oberkante y, Mitte y)]
    P=teil(name);m=_mat(P,c,sh=61,sp=.4);S=[[(b*math.copysign(abs(math.cos(a))**.8,math.cos(a)),y0+(yo-y0)*math.sin(a)**.85,z) for a in np.linspace(0,math.pi,n)] for z,b,yo,y0 in rs];loft(P,S,m,zu=[0,3,rs[0][0]])
def propeller(x,y,z,r,nabe=.12,c=(.90,.91,.92)):# Spinner (dreht nicht sichtbar) – die Scheibe zeichnet das Spiel
    P=teil('spinner');m=_mat(P,c,sh=61,sp=.7);_dreh(P,lambda v:np.array([x+v[0],y+v[1],z-v[2]]),[(0,nabe),(nabe*.6,nabe*.92),(nabe*1.2,nabe*.68),(nabe*1.6,nabe*.36),(nabe*1.8,1e-4)],m,24)
def knueppel(x,b,h=.42,vor=.10,c=(0.05,0.052,0.057)):# Steuerknüppel vom Boden
    Q=teil('stick'+('L' if x<0 else 'R'));m1=_mat(Q,(0.30,0.31,0.33),sh=60,sp=.7);m2=_mat(Q,c,sh=30,sp=.3);m3=_mat(Q,(0.72,0.07,0.05),sh=50,sp=.5);b=np.array((x,*b),float);rohr(Q,_fein([b,b+[0,h*.35,-.01],b+[0,h*.75,.02],b+[0,h,.045]],16),.012,m1,14);g=b+np.array([0,h,.045]);S=[]
    for k in np.linspace(0,1,18):w=np.interp(k,[0,.12,.5,.8,.94,1],[.013,.0185,.0165,.0195,.0165,.004]);d=np.interp(k,[0,.12,.5,.8,.94,1],[.015,.022,.019,.023,.019,.004]);S.append([g+np.array([w*math.cos(t),-.01+k*.125,.012*k+d*math.sin(t)]) for t in np.linspace(0,2*math.pi,23)])
    n0=len(Q['V']);loft(Q,S,m2);aussen(Q,n0,lambda v:np.array([x,v[1],g[2]+.006]),m2);_dreh(Q,lambda v:g+np.array([v[0],.112+v[2],.006+v[1]]),[(0,.0058),(.006,.0058),(.0075,.004),(.0076,1e-4)],m3,12)
    P,m=fm((0.04,0.042,0.045),10,.1);_dreh(P,lambda v:b+np.array([v[0],v[2],-v[1]]),[(0,.075),(.015,.066),(.03,.056),(.05,.040),(.075,.026),(.095,.016)],m,24);i_=ix(Q)
    for p,a,f in(('controls/flight/elevator',[1.0,0,0],11.0),('controls/flight/aileron',[0,0,1.0],-13.0)):ANI.append({'o':[i_],'a':a,'c':[float(q) for q in b],'t':'rotate','p':prop(p),'f':f})
# ===================== Verkleidung rund um die Fenster (16.26, zweiter Anlauf nach Fotos) =====================
# Eine durchgehende Schale mit ausgeschnittenen, gerundeten Fenstern, tiefer Laibung, Gummidichtung, Schrauben und Fugen – statt runder Rohre.
class Schale:
    def __init__(S,U,O,H0=None,unten=.10,oben=.05,bauch=.012,innen=.55,n=160):
        S.u,S.o=np.array(U,float),np.array(O,float);M=(S.u+S.o)/2;d=np.linalg.norm(np.diff(M,axis=0),axis=1);x0=abs(M[0,0]);S.idx=np.r_[0,np.cumsum(d)]+x0;from scipy.interpolate import PchipInterpolator as PI
        S.L=S.idx[-1];S.fu,S.fo=PI(S.idx,S.u),PI(S.idx,S.o);S.H=H0 or float(np.mean(np.linalg.norm(S.o-S.u,axis=1)));S.ku,S.ko=unten/S.H,oben/S.H;S.bauch,S.innen=bauch,innen;S.x0=x0
    def roh(S,s,h):# Punkt der Schale: s = Weg entlang der Fensterreihe (m, links negativ), h = Höhe über der Unterkante (m)
        k=h/S.H;a=abs(s);v=-1. if s<0 else 1.;q=max(a,S.x0) if S.x0>0 else a;q=min(q,S.L);u,o=S.fu(q),S.fo(q);
        if a<S.x0:u=u.copy();o=o.copy();u[0]*=a/S.x0;o[0]*=a/S.x0
        r=o-u
        if k<0:p=u+np.array([0,1.,0])*k*S.H+np.array([-u[0]*.0,0,0])
        elif k>1:e=r/np.linalg.norm(r);w_=min(1,max(0,(a-S.x0)/max(.3,S.idx[2 if len(S.idx)>2 else -1]*1.05)));w_=w_*w_*(3-2*w_);ein=np.array([-w_,0,1-w_*.96]);d=e*(1-S.innen)+ein/np.linalg.norm(ein)*S.innen;p=o+d/np.linalg.norm(d)*(k-1)*S.H
        else:aus=np.array([o[0]+u[0],0,(o[2]+u[2])-2*MITTE[2]]);aus/=np.linalg.norm(aus)+1e-9;p=u+r*k+aus*S.bauch*4*k*(1-k)
        return np.array([v*p[0],p[1],p[2]])
    def n(S,s,h,e=.006):# Normale nach innen
        a=S.roh(s+e,h)-S.roh(s-e,h);b=S.roh(s,h+e)-S.roh(s,h-e);n=np.cross(a,b);n/=np.linalg.norm(n)+1e-12;return n if n@(np.array(MITTE,float)-S.roh(s,h))>0 else -n
    def p(S,s,h,t=0.0):q=S.roh(s,h);return q+S.n(s,h)*t if t else q# t > 0 = in die Kabine
def _rund(E,r,d=0.0,m=7):# gerundetes Vieleck: Ecken E (gegen den Uhrzeigersinn), Radius r (Zahl oder Liste), d = nach innen versetzt; gleiche Punktzahl für jedes d
    E=[np.array(e,float) for e in E];n=len(E);R=[r]*n if np.isscalar(r) else list(r);o=[]
    for i in range(n):
        a,b,c=E[i-1],E[i],E[(i+1)%n];u=(a-b)/np.linalg.norm(a-b);w=(c-b)/np.linalg.norm(c-b);q=math.acos(max(-1,min(1,u@w)))/2;bi=(u+w)/np.linalg.norm(u+w);z=b+bi*R[i]/math.sin(q);rr=max(.002,R[i]-d);z=z if R[i]-d>.002 else b+bi*(d+.002)/math.sin(q)
        n1=np.array([u[1],-u[0]]);n1=n1 if n1@(b-z)>0 else -n1;n2=np.array([w[1],-w[0]]);n2=n2 if n2@(b-z)>0 else -n2;a1=math.atan2(n1[1],n1[0]);a2=math.atan2(n2[1],n2[0]);da=(a2-a1+math.pi)%(2*math.pi)-math.pi;o+=[z+rr*np.array([math.cos(a1+da*j/(m-1)),math.sin(a1+da*j/(m-1))]) for j in range(m)]
    return o
def _teile(Q,l=.05):# lange Kanten unterteilen; gibt die Anteile zurück, damit alle Versatzringe gleich viele Punkte haben
    o=[];n=len(Q)
    for i in range(n):
        a,b=Q[i],Q[(i+1)%n];k=max(1,int(np.linalg.norm(b-a)/l));o+=[(i,j/k) for j in range(k)]
    return o
def _ring2(Q,T):n=len(Q);return np.array([Q[i]*(1-f)+Q[(i+1)%n]*f for i,f in T])
def fenster(SC,i0,g0,i1,g1,h0,h1,r=.05,e=((0,0),(0,0),(0,0),(0,0))):# Fenster zwischen Stützpunkt i0 (+Abstand g0) und i1 (−Abstand g1), Höhe h0..h1; e = Verschiebung der Ecken (unten vorn, unten hinten, oben hinten, oben vorn)
    a=SC.idx[i0]+g0 if i0 or g0 else 0;b=SC.idx[i1]-g1;return dict(m=1,E=[(-b-e[1][0],h0+e[1][1]),(b+e[1][0],h0+e[1][1]),(b+e[2][0],h1+e[2][1]),(-b-e[2][0],h1+e[2][1])],r=r) if i0==0 and g0==0 else dict(E=[(a+e[0][0],h0+e[0][1]),(b+e[1][0],h0+e[1][1]),(b+e[2][0],h1+e[2][1]),(a+e[3][0],h1+e[3][1])],r=r)
def verkleide(SC,FEN,tex,c=(1,1,1),dick=.040,fein=.0016,schrauben=.13,rs=.0030,cs=(.52,.53,.55),fugen=(),name='schale',dichtung=.013,cd=(.028,.029,.031),sh=14,sp=.10,uvs=5.0,cl=None):
    # FEN = Fenster rechts (werden gespiegelt); fugen = Linien [(s,h),…] rechts, werden gespiegelt
    P=teil(name,tex);m=_mat(P,c,sh=sh,sp=sp);L,h0,h1=SC.L,-SC.ku*SC.H,SC.H*(1+SC.ko);W=[]
    for f in FEN:
        W.append(f)
        if not f.get('m'):W.append(dict(E=[(-x,y) for x,y in f['E']][::-1],r=f['r'] if np.isscalar(f['r']) else list(f['r'])[::-1],v=1))
    R=[]
    for f in W:q0=_rund(f['E'],f['r']);T=_teile(q0);R.append((f,T,_ring2(q0,T)))
    # Netz der Schale
    A=[];seg=[]
    def zug(p):b=len(A);A.extend([tuple(q) for q in p]);seg.extend([(b+i,b+(i+1)%len(p)) for i in range(len(p))])
    nb=int(2*L/.05);nh=max(3,int((h1-h0)/.05));zug([(-L+2*L*i/nb,h0) for i in range(nb)]+[(L,h0+(h1-h0)*i/nh) for i in range(nh)]+[(L-2*L*i/nb,h1) for i in range(nb)]+[(-L,h1-(h1-h0)*i/nh) for i in range(nh)])
    for f,T,q in R:zug(q)
    # Stützlinien an Knicken (Unter- und Oberkante)
    t=_tr.triangulate(dict(vertices=np.array(A),segments=seg,holes=[tuple(q.mean(0)) for f,T,q in R]),'pq28a%.5f'%fein);b=len(P['V']);V=t['vertices'];P['V']+=[(SC.roh(*v),SC.n(*v),(v[0]*uvs,v[1]*uvs),m) for v in V];TL=P['T'].setdefault((m,False),[])
    for x,y,z in t['triangles']:
        a_,b_,c_=[P['V'][b+q][0] for q in(x,y,z)];TL.append((b+x,b+y,b+z) if np.cross(b_-a_,c_-a_)@P['V'][b+x][1]>0 else (b+x,b+z,b+y))
    def band(PP,mt,r1,t1,r2,t2,zu,glatt=None):# Streifen zwischen zwei Ringen; zu = Richtungspunkt für die Vorderseite (Funktion aus Punkt)
        n=len(r1);p1=[SC.p(*q,t1) for q in r1];p2=[SC.p(*q,t2) for q in r2]
        for i in range(n):
            j=(i+1)%n;q=[p1[i],p1[j],p2[j],p2[i]];nn=np.cross(q[1]-q[0],q[3]-q[0]);nn/=np.linalg.norm(nn)+1e-12;f=nn@(zu-(q[0]+q[2])/2)<0;nn=-nn if f else nn;k=len(PP['V']);PP['V']+=[(v,nn,(r1[i][0]*uvs+(.02 if w>1 else 0),r1[i][1]*uvs),mt) for w,v in enumerate(q)];TT=PP['T'].setdefault((mt,False),[]);TT+=[(k,k+1,k+2),(k,k+2,k+3)] if not f else [(k,k+2,k+1),(k,k+3,k+2)]
    def bandg(PP,mt,ringe,zu):# mehrere Ringe mit glatten Normalen
        X=np.array([[SC.p(*q,t_) for q in r_] for r_,t_ in ringe]);n=X.shape[1];X=np.concatenate([X,X[:,:1]],1);b=len(PP['V']);loft(PP,X,mt,lambda a,b_:(a*.3,b_*8),zu=zu)
    M0=np.array(MITTE,float);G=teil('dicht');mg=_mat(G,cd,sh=20,sp=.18);LQ,ml=(P,m) if cl is None else (lambda q:(q,_mat(q,cl,sh=sh,sp=sp)))(teil(name+'_l',tex));SR,ms=fm(cs,60,.6,NO)
    for f,T,q0 in R:
        ring=lambda d,f=f,T=T:_ring2(_rund(f['E'],f['r'],d),T);z=M0
        bandg(LQ,ml,[(q0,0),(ring(.0015),-.0010),(ring(.0045),-.0040),(ring(.0070),-.0100),(ring(.0110),-dick)],z)
        d=dichtung;bandg(G,mg,[(ring(.0075),-dick+.010),(ring(.0095),-dick+.0125),(ring(.011+d*.5),-dick+.0135),(ring(.011+d*.9),-dick+.0110),(ring(.011+d),-dick+.004),(ring(.012+d),-dick-.012)],z)
        if schrauben:# rund ums Fenster
            q=_ring2(_rund(f['E'],f['r'],-.017),T);l=np.linalg.norm(np.roll(q,-1,0)-q,axis=1);s=np.r_[0,np.cumsum(l)];n=max(4,int(s[-1]/schrauben))
            for w in np.linspace(0,s[-1],n,endpoint=False):
                i=int(np.searchsorted(s,w,side='right')-1);g=(w-s[i])/l[i];v=q[i]*(1-g)+q[(i+1)%len(q)]*g
                if not(h0+.01<v[1]<h1-.01) or abs(v[0])>L-.01:continue
                c0,nn=SC.roh(*v),SC.n(*v);a_=np.cross(nn,[.2,1.,.1]);a_/=np.linalg.norm(a_);b_=np.cross(nn,a_);_dreh(SR,lambda x,c0=c0,a_=a_,b_=b_,nn=nn:c0+a_*x[0]+b_*x[1]+nn*x[2],[(0,rs),(rs*.32,rs*.8),(rs*.36,1e-4)],ms,8)
    F_,mf=fm((.05,.052,.055),6,.03,NO)
    for l in fugen:
        for v in(1,-1):
            p=np.array(l,float);n=max(2,int(np.linalg.norm(np.diff(p,axis=0),axis=1).sum()/.03));w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];x=np.linspace(0,w[-1],n);q=np.c_[np.interp(x,w,p[:,0]),np.interp(x,w,p[:,1])];d=np.gradient(q,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];o=np.c_[-d[:,1],d[:,0]]*.0012
            loft(F_,[[SC.p(v*(a+b)[0],(a+b)[1],.0038),SC.p(v*(a-b)[0],(a-b)[1],.0038)] for a,b in zip(q,o)],mf,zu=M0)
def himmel(SC,tex,dach=.12,c=(1,1,1),hinten=.5,n=46,m=72,flach=3.2,anlauf=.42,fugen=(),sh=6,sp=.04):# Decke zwischen den Oberkanten der Schale; gibt H(x,z) → (Punkt, Normale nach unten) zurück
    P=teil('himmel',tex);mt=_mat(P,c,sh=sh,sp=sp);h1=SC.H*(1+SC.ko);E=[SC.roh(s,h1) for s in np.linspace(1e-4,SC.L,m)];Z=[]
    zf=E[0][2]
    for e in E:g=min(1,max(0,(e[2]-zf)/anlauf));g=math.sin(g*math.pi/2);Z.append([(x*e[0],e[1]+dach*(1-abs(x)**flach)*g,e[2]) for x in np.sin(np.linspace(-1,1,n)*math.pi/2)])
    Z=Z+[[(p[0],p[1],p[2]+k) for p in Z[-1]] for k in np.linspace(0,hinten,8)[1:]];loft(P,Z,mt,lambda a,b:(a*9,b*7),zu=[0,E[-1][1]-1.0,E[-1][2]-.4]);z=np.array([q[0][2] for q in Z]);o=np.argsort(z);w=np.array([q[-1][0] for q in Z]);ye=np.array([q[0][1] for q in Z]);yk=np.array([max(p[1] for p in q) for q in Z])
    def H(x,zz):W,a,b=[np.interp(zz,z[o],v[o]) for v in(w,ye,yk)];return a+(b-a)*(1-min(1,abs(x)/max(W,1e-3))**flach)
    def B(x,zz,t=.0045):# Rahmen an der Decke: Ursprung, Normale nach unten
        e=.01;p=np.array([x,H(x,zz),zz]);a=np.array([2*e,H(x+e,zz)-H(x-e,zz),0]);b=np.array([0,H(x,zz+e)-H(x,zz-e),2*e]);a/=np.linalg.norm(a);k=np.cross(a,b);k/=np.linalg.norm(k);k=k if k[1]<0 else -k;b=np.cross(k,a);R=np.stack([a,b,k],1);f=lambda v:p+R@(np.asarray(v,float)+[0,0,t]);f.R=R;return f
    F_,mf=fm((.05,.052,.055),6,.03,NO)
    for (x0,z0),(x1,z1) in fugen:
        q=[(x0+(x1-x0)*k,z0+(z1-z0)*k) for k in np.linspace(0,1,14)];d=np.array([x1-x0,z1-z0]);d=d/np.linalg.norm(d)*.0012;loft(F_,[[np.array([x-d[1],H(x-d[1],zz+d[0])-.0046,zz+d[0]]),np.array([x+d[1],H(x+d[1],zz-d[0])-.0046,zz-d[0]])] for x,zz in q],mf,zu=[0,0,0])
    B.H=H;return B
def seitenwand(SC,tex,boden,c=(1,1,1),s0=.0,ein=.05,z_fuge=(),name='wand',sh=8,sp=.06,cf=None):# Wand von der Schale bis zum Boden, ab Weg s0
    P=teil(name,tex);m=_mat(P,c,sh=sh,sp=sp);h=-SC.ku*SC.H
    for v in(-1,1):
        S=[]
        for s in np.linspace(s0,SC.L,34):q=SC.roh(v*s,h);S.append([(q[0]-v*ein*k**1.6-v*.004*min(1,k*8),q[1]+(boden-q[1])*k,q[2]) for k in np.linspace(0,1,20)])
        loft(P,S,m,lambda a,b_:(a*8,b_*5),zu=[0,boden*.4,SC.u[-1][2]-.6]);l,ml=fm((.05,.052,.055),6,.03,NO);loft(l,[[np.array(q[0])+[-v*.002,.0016,0],np.array(q[0])+[-v*.002,-.0016,0]] for q in S],ml,zu=[0,0,SC.u[-1][2]-.6])
def konsole(v,x0,x1,z0,z1,y,boden,tex,c=(1,1,1),r=.018,neig=.0,ct=None):# Seitenkonsole neben dem Sitz: Deckfläche y zwischen x0 (innen) und x1 (Wand), gerundete Kante; gibt Rahmen der Deckfläche zurück (x' = nach hinten entlang z)
    P=teil('konsole',tex);m=_mat(P,c,sh=10,sp=.08);Y=lambda q:y+neig*(q-x0)/(x1-x0);pr=[(q,Y(q)) for q in np.r_[np.linspace(x1,x0+r*3,12),x0+r*2,x0+r*1.4]]+[(x0+r,Y(x0+r)-r*.01),(x0+r*.5,Y(x0)-r*.12),(x0+r*.14,Y(x0)-r*.5),(x0,Y(x0)-r)]+[(x0,Y(x0)-r+(boden-Y(x0)+r)*k) for k in np.linspace(.06,1,12)]
    loft(P,[[(v*a,b,z) for a,b in pr] for z in np.linspace(z0,z1,34)],m,lambda a,b:(a*7,b*5),zu=[0,y+1,(z0+z1)/2])
    for z,s in((z0,-1),(z1,1)):flaeche(P,(v*x1,Y(x1),z),(v*x0,Y(x0)-r*.3,z),(v*x0,boden,z),(v*x1,boden,z),m,5,8,(2,4),zu=[v*x0,y,z+s])
    c0=np.array([v*(x0+x1)/2,(Y(x0)+Y(x1))/2,(z0+z1)/2]);a=np.array([0,0,1.]) *(-v);k=np.array([-v*neig/(x1-x0),1.,0]);k/=np.linalg.norm(k);b=np.cross(k,a);R=np.stack([a,b,k],1);f=lambda q:c0+R@np.asarray(q,float);f.R=R;return f
def blattdruck(n,w=.150,h=.216,art=0):# gedruckter Flugplan (0) oder Flugplatzblatt (1) als Tafel
    T=Tafel(n,-w/2,-h/2,w/2,h/2,3400,(226,226,218));K=(38,40,44);z=lambda x,y,t,g=.0036,an='lm',c=K:T.txt(x,y,t,g,c,an);x0=-w/2+.008;y=h/2-.016;li=lambda y,b=.0004:T.linie([(x0,y),(w/2-.008,y)],(90,92,96),b)
    if art==0:
        z(x0,y,'OPERATIONAL FLIGHT PLAN',.0052);z(w/2-.008,y,'1/4',.0034,'rm');li(y-.007,.0007);y-=.014
        for a_,b_ in(('FLT  SWI 321','REG  HB-LUI'),('DEP  LSZH 28','ARR  LSGG 22'),('ALTN LSZB','CI   35'),('TRIP FUEL  2100','BLOCK FUEL  7400')):z(x0,y,a_);z(.006,y,b_);y-=.0068
        li(y+.001);y-=.006
        z(x0,y,'WPT      FL     TRK    DIST   TIME   FUEL',.0032);y-=.0058
        for q in('LSZH     014    275    0      0000   7.4','DEGES    110    246    21     0006   6.9','WIL      180    238    34     0011   6.5','BERSU    200    231    26     0015   6.2','FRI      200    229    22     0019   5.9','ROTOS    160    228    24     0023   5.7','SPR      070    225    23     0029   5.5','LSGG     014    224    12     0034   5.3'):
            for i,t in enumerate(q.split()):z(x0+(0,.027,.047,.067,.087,.109)[i],y,t,.0033)
            y-=.0072;li(y+.0036,.0002)
        y-=.005;z(x0,y,'ATIS',.0034);li(y-.008);li(y-.018);z(x0,y-.026,'CLEARANCE',.0034);li(y-.034);li(y-.044)
    else:
        z(0,y,'GENÈVE  LSGG',.0056,'mm');li(y-.007,.0007);X=lambda a:-.055+a*.110;yy=lambda a:-h/2+.030+a*.130;T.linie([(X(.1),yy(.15)),(X(.9),yy(.75))],(60,62,66),.0038);T.linie([(X(.12),yy(.27)),(X(.84),yy(.81))],(140,142,146),.0016)
        for q in(.2,.36,.52,.68,.84):T.linie([(X(q),yy(.15+(q-.1)*.75)),(X(q-.05),yy(.15+(q-.1)*.75+.10))],(140,142,146),.0013)
        for q in(.35,.45,.55):T.feld(X(q)-.005,yy(q*.75+.28),X(q)+.008,yy(q*.75+.34),(168,172,178),.0006)
        z(X(.06),yy(.07),'04',.0052,'mm');z(X(.94),yy(.85),'22',.0052,'mm');z(x0,-h/2+.018,'TWR 118.700   GND 121.675',.0034);z(x0,-h/2+.010,'ELEV 1411 ft',.0034)
    T.fertig(.25);return T
def klemmbrett(B,n,w=.150,h=.216,art=0,c=(.095,.10,.11)):# Klemmbrett mit gedrucktem Flugplan oder Startstrecken-Blatt (B = Rahmen der Auflage, Mitte)
    P,m=fm(c,20,.15);fase(P,B,-w/2-.012,-h/2-.010,w/2+.012,h/2+.016,0,.005,.0025,m);T=blattdruck(n,w,h,art)
    Q=teil('blatt',n);mq=_mat(Q,(1,1,1),sh=6,sp=.04);b=len(Q['V']);S=[[B((-w/2+w*i/10,-h/2+h*j/12,.0062+.0016*max(0,(.18-j/12))/.18*(.4+i/10))) for j in range(13)] for i in range(11)];nn=B((0,0,1))-B((0,0,0));Q['V']+=[(S[i][j],nn,T.uv(-w/2+w*i/10,-h/2+h*j/12),mq) for i in range(11) for j in range(13)];TT=Q['T'].setdefault((mq,False),[])
    for i in range(10):
        for j in range(12):q=b+i*13+j;TT+=[(q,q+13,q+14),(q,q+14,q+1)]
    P,m=fm((.50,.52,.55),70,.8);fase(P,B,-.034,h/2-.004,.034,h/2+.014,.005,.012,.003,m);rohr(P,[B((-.030,h/2+.004,.013)),B((-.030,h/2-.008,.018)),B((.030,h/2-.008,.018)),B((.030,h/2+.004,.013))],.0022,m,8)
def griff(p0,p1,n,r=.010,ab=.035,c=(.08,.082,.088),tex=None):# Haltegriff zwischen zwei Punkten, n = Richtung in die Kabine
    P,m=fm(c,25,.25);p0,p1,n=[np.array(q,float) for q in(p0,p1,n)];n/=np.linalg.norm(n);d=(p1-p0)/np.linalg.norm(p1-p0);rohr(P,_fein([p0,p0+n*ab*.7+d*.006,p0+n*ab+d*.03,(p0+p1)/2+n*ab*1.04,p1+n*ab-d*.03,p1+n*ab*.7-d*.006,p1],22),r,m,12)
def leselampe(B,r=.024,c=(.09,.092,.098),an=(.95,.93,.86)):P,m=fm(c,40,.4);_dreh(P,B,[(0,r*1.35),(.004,r*1.32),(.006,r*1.12),(.003,r*1.02),(.012,r*.98),(.020,r*.72),(.0205,r*.55)],m,24);Q,mq=fm(an,30,.3);_dreh(Q,B,[(.0190,r*.56),(.0195,1e-4)],mq,18)
def blende(SC,s0,s1,h,tief=.13,tex=None,c=(.10,.105,.115),neig=.10,r=.006):# hochgeklappte Sonnenblende: getönte Platte an zwei Gelenken unter der Oberkante der Schale
    P,m=fm(c,70,.7)
    for v in(-1,1):
        S=[]
        for s in np.linspace(s0,s1,8):p=SC.p(v*s,h,.012)+np.array([0,-.014,0]);d=np.array([0,neig,1.]);d/=np.linalg.norm(d);S.append([p,p+d*tief])
        S=np.array(S);nn=np.cross(S[-1,0]-S[0,0],S[0,1]-S[0,0]);nn/=np.linalg.norm(nn)
        for t in(-.0016,.0016):loft(P,S+nn*t,m,zu=S.mean((0,1))+nn*t*100)
        for s in(s0+.03,s1-.03):q=SC.p(v*s,h,.0);rohr(P,[q,SC.p(v*s,h,.022)],.006,m,8)
        rohr(P,[p for p in S[:,0]],.0035,m,8)
def wischer(SC,s0,h0,s1,h1,dick=.040,c=(.025,.026,.028)):# Scheibenwischer in Ruhestellung aussen vor der Frontscheibe
    P,m=fm(c,20,.2)
    for v in(-1,1):a=[SC.p(v*(s0+(s1-s0)*k),h0+(h1-h0)*k,-dick-.022) for k in np.linspace(0,1,10)];rohr(P,a,0,m,8,flach=(.012,.010));b=[SC.p(v*(s0+(s1-s0)*k+.012),h0+(h1-h0)*k,-dick-.034) for k in np.linspace(-.12,.62,8)];rohr(P,b,.0045,m,8)
def kopfhoerer(B,x,y,z=0.0):# Kopfhörer liegt auf der Konsole
    P,m=fm((.045,.047,.052),30,.3);Q,mq=fm((.16,.165,.175),25,.2);K=lambda v:B(np.array([x,y,z])+np.asarray(v,float))
    for s in(-1,1):_dreh(P,lambda v,s=s:K((s*.062+v[2]*s*.0+v[0]*.72,v[1],.010+v[2])),[(0,.036),(.012,.040),(.026,.036),(.030,.024),(.0305,1e-4)],m,20)
    rohr(Q,[K((.062*math.cos(a)*1.02,.10*math.sin(a),.022)) for a in np.linspace(0,math.pi,18)],0,mq,8,flach=(.022,.007));rohr(P,[K(v) for v in _fein([(-.062,-.03,.02),(-.05,-.075,.018),(-.005,-.090,.016)],10)],.003,m,6);_dreh(P,lambda v:K((-.002+v[2],-.090+v[0],.016+v[1])),[(0,.006),(.012,.007),(.02,.004)],m,8)
def feuerloescher(p,ax=(0,1,0),l=.30,r=.045):# roter Handfeuerlöscher
    P,m=fm((.70,.04,.03),70,.6);p=np.array(p,float);k=np.array(ax,float);k/=np.linalg.norm(k);a=np.cross(k,[.3,.1,1.]);a/=np.linalg.norm(a);b=np.cross(k,a);K=lambda v:p+a*v[0]+b*v[1]+k*v[2];_dreh(P,K,[(0,1e-4),(.001,r*.8),(.012,r),(l*.78,r),(l*.88,r*.72),(l*.94,r*.34),(l,r*.30)],m,26);Q,mq=fm((.05,.052,.056),40,.4);_dreh(Q,K,[(l,r*.36),(l+.03,r*.36),(l+.032,1e-4)],mq,14);rohr(Q,[K((0,0,l+.02)),K((.03,0,l+.045)),K((.075,0,l+.05))],.006,mq,8);W,mw=fm((.85,.85,.82),20,.2);_dreh(W,K,[(l*.30,r*1.006),(l*.52,r*1.006)],mw,26);T_,mt=fm((.35,.36,.38),60,.6);_dreh(T_,K,[(l*.18,r*1.03),(l*.21,r*1.03)],mt,26);_dreh(T_,K,[(l*.62,r*1.03),(l*.65,r*1.03)],mt,26)
def sauerstoff(B,x,y,w=.13,h=.17,z=0.0):# Fach der Sauerstoffmaske
    P,m=fm((.15,.155,.165),25,.2);K=lambda v:B(np.array([x,y,z])+np.asarray(v,float));fase(P,K,-w/2,-h/2,w/2,h/2,0,.016,.006,m);Q,mq=fm((.055,.057,.062),30,.3);fase(Q,K,-w*.40,-h*.40,-w*.02,h*.40,.016,.021,.003,mq);fase(Q,K,w*.02,-h*.40,w*.40,h*.40,.016,.021,.003,mq);G,mg=fm((.70,.60,.06),30,.3);fase(G,K,-w*.12,-h*.10,w*.12,h*.10,.020,.030,.004,mg)
def deckenrahmen(H,z0,z1,ab=.03,x=0.0):# Rahmen für eine Tafel an der Decke zwischen z0 (vorn) und z1 (hinten); gibt (Rahmen, Neigung) zurück
    y0,y1=H.H(x,z0)-ab,H.H(x,z1)-ab;t=math.degrees(math.atan2(z1-z0,y1-y0));return rahmen((x,(y0+y1)/2,(z0+z1)/2),t),t
def aufschrift(n,texte,w,h,fl,neben,c=(20,20,22),bg=(228,228,222),g=.6):# Beschriftung auf beweglichen Griffen: texte[i] auf Fläche fl[i]=(Rahmenfunktion, z); neben[i] = Teil, mit dem es sich bewegt
    K=Tafel(n,0,0,w*len(texte),h,4200,bg)
    for i,t in enumerate(texte):K.txt(w*(i+.5),h/2,t,h*g,c)
    K.fertig(.15)
    for i,(B,z) in enumerate(fl):
        P=teil('schrift',n);m=_mat(P,(1,1,1),sh=30,sp=.3);_poly(P,B,[(-w/2,-h/2,z),(w/2,-h/2,z),(w/2,h/2,z),(-w/2,h/2,z)],m,[K.uv(w*i,0),K.uv(w*(i+1),0),K.uv(w*(i+1),h),K.uv(w*i,h)])
        for a in ANI:
            if ix(neben[i]) in a['o'] and a['t'] in('rotate','translate'):a['o'].append(ix(P))
def bordrechner(n,B,x,y,w=.128,h=.150,k='cdu',neig=0):# Eingabegerät mit Bildschirm und Tasten; B = Rahmen der Konsole
    K=Tafel(n,-w/2,-h/2,w/2,h/2,5200,(44,47,51));C=lambda v:B(np.array([x,y,0])+np.asarray(v,float));P=teil('cdu',n);m=_mat(P,(1,1,1),sh=25,sp=.25);T_=.014;sw,sh_=w*.70,h*.34;y0=h/2-.010-sh_
    for a in((-w/2,-h/2,w/2,y0),(-w/2,y0+sh_,w/2,h/2),(-w/2,y0,-sw/2,y0+sh_),(sw/2,y0,w/2,y0+sh_)):_poly(P,C,[(a[0],a[1],T_),(a[2],a[1],T_),(a[2],a[3],T_),(a[0],a[3],T_)],m,[K.uv(a[0],a[1]),K.uv(a[2],a[1]),K.uv(a[2],a[3]),K.uv(a[0],a[3])])
    Q,mq=fm((.10,.105,.115),30,.3);ring(Q,C,-w/2,-h/2,w/2,h/2,.002,0,T_-.0003,.0015,mq,0);bild(k,C,-sw/2,y0,sw/2,y0+sh_,T_-.003);R,mr=fm((.20,.21,.225),35,.35)
    for s in(-1,1):
        for i in range(5):yy=y0+sh_*(.9-.2*i);fase(R,lambda v:C(np.array([s*(sw/2+w*.075),yy,T_])+v),-.0045,-.0024,.0045,.0024,0,.0022,.0006,mr)
    F='INIT DATA NAV VNAV DIR LEGS PREV NEXT MSG EXEC'.split();by=y0-.007
    for i,t in enumerate(F):xx=-w*.40+(i%5)*w*.20;yy=by-(i//5)*.0098;fase(P,lambda v:C(np.array([xx,yy,T_])+v),-w*.088,-.0038,w*.088,.0038,0,.0020,.0006,m,lambda a,b:K.uv(xx+a,yy+b));K.d.rectangle([K.X(xx-w*.088),K.Y(yy+.0038),K.X(xx+w*.088),K.Y(yy-.0038)],fill=(64,68,73));K.txt(xx,yy,t,.0032)
    z='ABCDE12FGHIJ345KLMNO67PQRST89UVWXY0Z'.replace(' ','');by-=.0215;kx=8;Z='ABCDE123FGHIJ456KLMNO789PQRST.0-UVWXYZ/+'
    for i,t in enumerate(Z):
        xx=-w*.42+(i%kx)*w*.12;yy=by-(i//kx)*.0098
        if yy<-h/2+.004:break
        fase(P,lambda v:C(np.array([xx,yy,T_])+v),-.0052,-.0036,.0052,.0036,0,.0020,.0006,m,lambda a,b:K.uv(xx+a,yy+b));K.d.rectangle([K.X(xx-.0052),K.Y(yy+.0036),K.X(xx+.0052),K.Y(yy-.0036)],fill=(66,70,75));K.txt(xx,yy,t,.0046)
    K.fertig(.4)
def warnrand(K,x0,y0,x1,y1,b=.0055,l=.011,c1=(236,196,30),c2=(18,18,19)):# gelb-schwarz schraffierter Rahmen auf einer Tafel
    from PIL import ImageDraw as _D;w,h=K.X(x1)-K.X(x0),K.Y(y0)-K.Y(y1);w,h=int(w),int(h);im=_I.new('RGB',(w,h),c1);d=_D.Draw(im);s=l*K.k
    for i in range(-int(h/s)-2,int(w/s)+2,2):d.polygon([(i*s,h),((i+1)*s,h),((i+1)*s+h,0),(i*s+h,0)],fill=c2)
    m=_I.new('L',(w,h),255);q=int(b*K.k);_D.Draw(m).rectangle([q,q,w-q,h-q],fill=0);K.im.paste(im,(int(K.X(x0)),int(K.Y(y1))),m)
def ziernaht(pts,ab=.0,c=(.80,.80,.77),l=.006,luecke=.0035,r=.0011):# helle Naht entlang einer Linie im Raum
    P,m=fm(c,12,.1);p=_fein(pts,240);w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];s=0
    while s+l<w[-1]:a,b=[np.array([np.interp(q,w,p[:,j]) for j in range(3)]) for q in(s,s+l)];rohr(P,[a,(a+b)/2,b],0,m,4,flach=(r*2,r*1.3));s+=l+luecke
def boden_rueck(TEP,HEL,w,boden,z0,z1,yo,c=(.8,.8,.78)):
    F=teil('boden',TEP);f=_mat(F,(1,1,1),sh=4,sp=.02);flaeche(F,(-w,boden,z0),(w,boden,z0),(w,boden,z1),(-w,boden,z1),f,20,24,(8,14),zu=[0,boden+2,(z0+z1)/2]);R=teil('rueck',HEL);r=_mat(R,c,sh=6,sp=.04);flaeche(R,(-w,boden,z1),(w,boden,z1),(w,yo,z1),(-w,yo,z1),r,40,40,(8,8),zu=[0,0,z1-2])
def kompass_am_pfosten(SC,h,raus=.055,k='kompass',b=.024,hh=.015):# Magnetkompass am Mittelpfosten, zum Piloten gerichtet
    p=SC.p(0,h,.0)+np.array([0,0,raus]);P,m=fm((.05,.052,.056),40,.4);K=rahmen(tuple(p),-4);fase(P,K,-b-.012,-hh-.017,b+.012,hh+.017,-raus-.03,.0,.008,m);ring(P,K,-b,-hh,b,hh,.004,0,.004,.001,m,.0005);bild(k,K,-b,-hh,b,hh,.0010)

# ---------- Hüllen für Cockpits aus FlightGear: Teile der Vorlage leeren, Kopfschalter einfassen, Einzelheiten für Airbus und Boeing ----------
def weg(f):# Nummern der Teile bleiben, damit die Bewegungen stimmen
    n=0
    for P in PARTS:
        if P['V'] and f(P,*(lambda v:(v.min(0),v.max(0)))(np.array([x[0] for x in P['V']]))):P['V']=[];P['T']={};n+=1
    print('weg',n);return n
def gehaeuse(DE,tex,ecken,b=.034,ab=.0,c=(.8,.82,.86),dick=.014):# Kasten um eine hängende Tafel: ecken = Punkte vorn links, vorn rechts, hinten rechts, hinten links …; Seiten reichen bis in die Decke
    P=teil('oh_rahmen',tex);m=_mat(P,c,NO,16,0.0,.1);E=[np.array(e,float) for e in ecken];M=sum(E)/len(E);n_=np.cross(E[1]-E[0],E[-1]-E[0]);n_/=np.linalg.norm(n_);n_=n_ if n_[1]<0 else -n_;A=[]
    for i,e in enumerate(E):
        a,z=E[i-1],E[(i+1)%len(E)];d=lambda u:(lambda w:w/np.linalg.norm(w))(np.cross(u,n_));o1,o2=d(e-a),d(z-e);o1=o1 if o1@(e-M)>0 else -o1;o2=o2 if o2@(e-M)>0 else -o2;A.append(e+(o1+o2)/(1+o1@o2)*b)
    for i in range(len(E)):
        j=(i+1)%len(E);S=[]
        for k in np.linspace(0,1,22):
            e=E[i]*(1-k)+E[j]*k;a=A[i]*(1-k)+A[j]*k;v=np.array([0,1.,0]);y=max(a[1]+.01,DE.H(a[0],a[2])+.03);f=(a-e)/np.linalg.norm(a-e);S.append([e-n_*.02,e+n_*(dick-.004),e+f*.004+n_*dick,a-f*.006+n_*dick,a+n_*(dick-.006)]+[(a+n_*(dick-.006))*(1-q)+np.array([a[0],y,a[2]])*q for q in(.08,.25,.45,.65,.82,1)])
        zu=M+n_*.4+((A[i]+A[j])/2-M)*3;loft(P,S,m,lambda a,b_:(a*6,b_*2),zu=zu)
def lautsprecher(B,r=.074):
    P,m=fm((.20,.21,.23),25,.2);_dreh(P,B,[(0,r),(.005,r*.97),(.006,r*.865)],m,32);Q,mq=fm((.07,.073,.08),12,.1);_dreh(Q,B,[(.003,r*.885),(.0035,1e-4)],mq,32)
    for j in range(-4,5):
        for i in range(-4,5):
            x,y=(i+.5*(j%2))*r*.19,j*r*.165
            if math.hypot(x,y)<r*.76:_dreh(P,lambda v:B(np.array([x,y,0])+v),[(.0036,.0034),(.0046,.0030),(.0047,1e-4)],m,6)
def dichtband(SC,F,r,farben,d=.0055,rr=.0019):# farbige Dichtschnur rund um ein Fenster (beide Seiten)
    for s in(-1,1):
        Q=_rund([(s*x,y) for x,y in F['E']],r,d)
        if len(farben)==1:Q=_ring2(Q,_teile(Q,.02))
        for i,c in enumerate(farben):
            P,m=fm(c,12,.10,NO);q=[SC.p(a,b,.0025) for a,b in Q];[rohr(P,[q[k],q[(k+1)%len(q)]],rr,m,5) for k in range(i,len(q),len(farben))]
def fenstergriff(SC,s,a,h,c=(.36,.38,.41)):# Bügel am vorderen Rand des Schiebefensters
    q=SC.p(s*a,h,.0);nn=SC.n(s*a,h);P,m=fm(c,55,.6);t_=np.array([s*.18,.0,.98]);t_-=nn*(t_@nn);t_/=np.linalg.norm(t_);u_=np.cross(nn,t_);u_*=np.sign(u_[1]);K=lambda v:q+t_*v[0]+u_*v[1]+nn*v[2];K.R=np.stack([t_,u_,nn],1)
    fase(P,K,-.020,-.055,.020,.060,0,.014,.005,m);Q_,mq=fm((.05,.052,.057),40,.4);rohr(Q_,_fein([K((0,-.030,.014)),K((0,-.018,.050)),K((0,.030,.056)),K((0,.046,.016))],14),.0085,mq,10);Q_,mq=fm((.70,.10,.06),30,.3);fase(Q_,K,-.010,.044,.010,.054,.014,.017,.001,mq)
def becher(B,r=.040):P,m=fm((.055,.058,.064),35,.35);_dreh(P,B,[(0,r*1.25),(.006,r*1.2),(.007,r),(.002,r*.93),(-.0005,r*.90)],m,30);Q,mq=fm((.018,.019,.021),8,.05);_dreh(Q,B,[(.0012,r*.94),(.0010,1e-4)],mq,30)
def liegend(x,y,z,s=1):# Rahmen auf einer waagrechten Fläche: x' = rechts, y' = nach vorn, z' = nach oben
    B=lambda v:np.array([x+v[0],y+v[2],z-v[1]]);B.R=np.array([[1.,0,0],[0,0,1.],[0,-1.,0]]);return B
def wandtafel(SC,s,a,n,namen,ab=.085,w=.24,fc=(58,63,70)):# Bedientafel an der Wand unter dem Fenster
    h=SC.H;w0=SC.roh(s*a,-SC.ku*h);w1=SC.roh(s*(a+.01),-SC.ku*h);tt=(w1-w0)/np.linalg.norm(w1-w0);nn=np.cross(tt,[0,1,0]);nn*=np.sign(nn@(np.array(MITTE,float)-w0));ex=np.cross([0,1.,0],nn);p0=w0+nn*.014+np.array([0,-ab,0]);SB=lambda v:p0+ex*v[0]+np.array([0,1.,0])*v[1]+nn*v[2];SB.R=np.stack([ex,[0,1.,0],nn],1)
    TS=Tafel(n,-w/2,-.030,w/2,.030,3600,fc);P=teil('seite',n);m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,SB,-w/2,-.030,w/2,.030,-.02,0,.003,m,TS.uv);k=len(namen)
    for i,t in enumerate(namen):x=(i-(k-1)/2)*w/k;TS.txt(x,.0205,t,.0038);knopf(SB,x,-.006,0,.0110,.014,geriffelt=20);TS.bogen(x,-.006,.0170,140,400)
    TS.fertig(.7)
def rueckwand_tuer(z,boden,oben,c=(.42,.45,.49),w=.33):
    P,m=fm(c,14,.1);B=rahmen((0,(boden+oben)/2,z),0,180);H=(oben-boden)/2;fase(P,B,-w,-H,w,H,0,.012,.006,m);Q,mq=fm((.10,.105,.115),20,.2);ring(Q,B,-w,-H,w,H,.022,0,.018,.004,mq,.0);P,m=fm((.55,.57,.60),80,.8);fase(P,B,-w+.045,-.05,-w+.085,.03,.012,.030,.005,m);leuchte(B,0,H*.55,.012,.040,.040,(.02,.02,.025))

def eckleiste(SC,DE,z,boden,yo,c,tex='',r=.012):# Leiste, wo Seitenwand und Decke auf die Rückwand stossen
    P,m=fm(c,20,.12,tex=tex);h=SC.H;s=float(np.interp(z,[SC.fu(q)[2] for q in np.linspace(SC.idx[2],SC.L,40)],np.linspace(SC.idx[2],SC.L,40)))
    for v in(-1,1):
        L=[SC.p(v*min(s,SC.L-.004),q,.004) for q in np.linspace(-SC.ku*h,h*1.10,14)];L=[np.array([L[0][0]-v*.03,boden,z-.004])]+[np.array([q[0],q[1],z-.004]) for q in L];w=abs(L[-1][0]);L+=[np.array([v*x,DE.H(x,z-.02)-.004,z-.004]) for x in np.linspace(w,0,14)[1:]];rohr(P,L,r,m,8)
