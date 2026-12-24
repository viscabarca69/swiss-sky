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
        p=_rn.uniform(0,q,(900,2));yy,xx=np.mgrid[0:q,0:q];from scipy.spatial import cKDTree;P9=np.concatenate([p+[i*q,j*q] for i in(-1,0,1) for j in(-1,0,1)]);d,_=cKDTree(P9).query(np.c_[xx.ravel(),yy.ravel()],k=2);e=np.clip((d[:,1]-d[:,0])/5.5,0,1).reshape(q,q);h=np.mean(fc)>110;a*=((0.93+0.07*e+rk(40,.012)+rk(200,.012)) if h else (0.62+0.42*e+rk(24,.03)+rk(200,.03)))[...,None]
    elif art=='plast':a*=(1+rk(256,.022)+rk(128,.016)+rk(12,.012))[...,None]
    elif art=='metall':a*=(1+rk(256,.018)+rk(64,.02)+rk(9,.04))[...,None]
    elif art=='stoff':yy,xx=np.mgrid[0:q,0:q];a*=(0.86+0.12*np.sin(xx*math.pi/4)*np.sin(yy*math.pi/4)+0.07*np.sin((xx+yy)*math.pi/8)+rk(80,.05)+rk(8,.05))[...,None]
    return _reg(n,_I.fromarray(np.clip(a,0,255).astype(np.uint8)))
G0=['neu']
def ix(P):return next(i for i,q in enumerate(PARTS) if q is P)
def teil(n='neu',tex=''):P=_teil(n,G0,tex);PARTS.append(P);return P
FEST={}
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
def knopf(B,x,y,z,r,h,c=(0.05,0.05,0.055),strich=1,n=22,geriffelt=0):# Drehknopf (fest)
    P,m=fm(c,45,0.45);K=lambda v:B(np.array([x,y,z])+v);R=[(0,r*1.12),(h*.22,r*1.12),(h*.30,r*.96),(h*.86,r*.9),(h,r*.74),(h*1.01,1e-4)];_dreh(P,K,R,m,n)
    if geriffelt:
        for i in range(geriffelt):a=2*math.pi*i/geriffelt;ca,sa=math.cos(a),math.sin(a);_poly(P,K,[(ca*r*.93-sa*r*.05,sa*r*.93+ca*r*.05,h*.3),(ca*r*.93+sa*r*.05,sa*r*.93-ca*r*.05,h*.3),(ca*r*1.0,sa*r*1.0,h*.84),(ca*r*.9-sa*r*.05,sa*r*.9+ca*r*.05,h*.88)],m)
    if strich:P,m=fm((0.93,0.93,0.9),20,0.2);a=_rn.uniform(-0.9,0.9);d=np.array([math.sin(a),math.cos(a)]);q=np.array([d[1],-d[0]])*r*.09;_poly(P,K,[(*(d*r*.12-q),h*1.02),(*(d*r*.12+q),h*1.02),(*(d*r*.72+q),h*1.02),(*(d*r*.72-q),h*1.02)],m)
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
    P=teil('zsch:'+k);m=_mat(P,(1,1,1),sh=90,sp=.6);_poly(P,B,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],m,[(uv[0],uv[1]),(uv[2],uv[1]),(uv[2],uv[3]),(uv[0],uv[3])]);OPT.setdefault('screens',{})['zsch:'+k]=k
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
def sitz(x,y,z,w=.46,tex=None,c=(1,1,1),rueck=.62):# Sitz: Kissen, Lehne, Kopfstütze (y = Kissenoberkante, z = Mitte)
    P=teil('sitz',tex or STO);m=_mat(P,c,sh=8,sp=.05);uv=lambda a,b:(a*6,b*6);fase(P,lambda v:np.array([x+v[0],y-.10+v[2],z-v[1]]),-w/2,-.23,w/2,.23,-.02,.10,.035,m,uv)
    for s in(-1,1):fase(P,lambda v:np.array([x+s*(w/2-.03)+v[0],y-.06+v[2],z-v[1]]),-.035,-.22,.035,.21,0,.10,.022,m,uv)
    B=rahmen((x,y,z+.23),-8);fase(P,B,-w/2+.02,-.05,w/2-.02,rueck-.10,-.05,.05,.03,m,uv)
    for s in(-1,1):fase(P,B,s*(w/2-.05)-.035,0,s*(w/2-.05)+.035,rueck-.16,.03,.075,.018,m,uv)
    fase(P,B,-.12,rueck-.085,.12,rueck+.09,-.035,.04,.022,m,uv);Q,mq=fm((0.10,0.10,0.105),20,.2);fase(Q,lambda v:np.array([x+v[0],y-.22+v[2],z-v[1]]),-w/2+.03,-.20,w/2-.03,.20,0,.12,.01,mq)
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
    P=teil('zk:'+p);m=_mat(P,c,sh=50,sp=.5);w=_mat(P,(0.9,0.9,0.9));K=lambda v:B(np.array([x,y,z])+np.asarray(v,float));k=h/.021;_dreh(P,K,[(0,r*1.15),(.005*k,r*1.15),(.006*k,r*.95),(.019*k,r*.9),(.021*k,r*.7),(.0212*k,1e-4)],m,24)
    for i in range(18):a=2*math.pi*i/18;ca,sa=math.cos(a),math.sin(a);_poly(P,K,[(ca*r*.94-sa*r*.05,sa*r*.94+ca*r*.05,.007*k),(ca*r*.94+sa*r*.05,sa*r*.94-ca*r*.05,.007*k),(ca*r,sa*r,.018*k),(ca*r*.91-sa*r*.05,sa*r*.91+ca*r*.05,.0188*k)],m)
    fase(P,K,-.0006,r*.2,.0006,r*.8,.0208*k,.0216*k,.0002,w);i_=ix(P);ANI.append({'o':[i_],'a':_achse(B),'c':[round(float(q),6) for q in K((0,0,0))],'t':'rotate','p':prop(p),'f':f});ANI.append({'t':'pick','o':[i_],'l':l,'act':[{'d':[{'c':'property-adjust','p':prop(p),'step':schritt}],'b':[0]}]})
def druck(B,p,l,x,y,w,h,z=0.0,c=(0.10,0.105,0.115),hz=.0065,uv=None,tex=''):# Taste mit Wirkung (nur solange gedrückt)
    P=teil('zs:'+p,tex);m=_mat(P,(1,1,1) if tex else c,sh=50,sp=.4);fase(P,lambda v:B(np.array([x,y,z])+v),-w/2,-h/2,w/2,h/2,0,hz,.0012,m,uv);i_=ix(P);ANI.append({'t':'translate','o':[i_],'p':prop(p),'f':-.0035,'a':_achse(B),'c':[0,0,0]});ANI.append({'t':'pick','o':[i_],'l':l,'act':[{'d':[{'c':'property-assign','p':prop(p),'v':[1.0]}],'b':[0],'u':[{'c':'property-assign','p':prop(p),'v':[0.0]}]}]})
def wahl(K,B,p,l,x,y,r,st,g=.0036,w0=-60.0,dw=30.0,z=0.0,c=(0.10,0.105,0.115)):# Stufenschalter: st = Beschriftungen der Stellungen
    n=len(st)
    for i,t in enumerate(st):a=math.radians(w0+i*dw);K.linie([(x+math.sin(a)*r*1.25,y+math.cos(a)*r*1.25),(x+math.sin(a)*r*1.5,y+math.cos(a)*r*1.5)]);K.txt(x+math.sin(a)*(r*1.75+len(t)*g*.30*abs(math.sin(a))),y+math.cos(a)*(r*1.75+g*.35),t,g)
    P=teil('zk:'+p);m=_mat(P,c,sh=50,sp=.5);wm=_mat(P,(0.92,0.92,0.92));a0=math.radians(-w0);R=np.array([[math.cos(a0),-math.sin(a0),0],[math.sin(a0),math.cos(a0),0],[0,0,1]]);Q=lambda v:B(np.array([x,y,z])+R@np.asarray(v,float));_dreh(P,Q,[(0,r),(.005,r),(.006,r*.9),(.0061,1e-4)],m,26);fase(P,Q,-r*.24,-r*.95,r*.24,r*.98,.005,.017,.0014,m);fase(P,Q,-.0006,r*.15,.0006,r*.9,.0168,.0174,.0002,wm)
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
def horn(x,nabe,welle,groesse=.150,c=(0.075,0.078,0.085),leder=None,neig=-14,boden=None,name='SWISS SKY',hoch=.125,rueck=.05,roll=-55.0):
    # Steuerhorn: Nabe mit zwei Hörnern, Welle aus dem Brett (welle = Punkt am Brett) oder Säule vom Boden (boden = Drehpunkt)
    Q=teil('yoke'+('L' if x<0 else 'R'));m1=_mat(Q,c,sh=40,sp=.35);m2=_mat(Q,(0.045,0.047,0.052),sh=25,sp=.25);m3=_mat(Q,(0.72,0.07,0.05),sh=50,sp=.5);m4=_mat(Q,(0.45,0.46,0.48),sh=70,sp=.8);n=np.array(nabe,float);B=rahmen(tuple(n),neig);g=groesse
    fase(Q,B,-.052,-.036,.052,.034,-.030,.020,.012,m1);fase(Q,B,-.030,-.016,.030,.016,.0195,.0225,.002,m4)
    for s in(-1,1):
        rohr(Q,[B((s*a,b_,z)) for a,b_,z in _fein([(.03,-.006,-.004),(g*.55,-.010,-.004),(g*.86,.004,-.002),(g*1.0,.034,.002)],14)],.0145,m1,14);W=[(g*1.0,.028,.002),(g*1.03,.055,.006),(g*1.025,hoch*.72,.012),(g*.985,hoch,.020)];p=_fein(W,16);S=[]
        for i,q in enumerate(p):
            k=i/15;r=np.interp(k,[0,.1,.55,.85,1],[.0150,.0185,.0170,.0190,.0165]);dd=p[min(i+1,15)]-p[max(i-1,0)];dd/=np.linalg.norm(dd);a=np.cross(dd,[0,0,1.]);a/=np.linalg.norm(a);e=np.cross(a,dd);S.append([B((s*(q+a*r*math.cos(t)+e*r*1.18*math.sin(t))[0],*(q+a*r*math.cos(t)+e*r*1.18*math.sin(t))[1:])) for t in np.linspace(0,2*math.pi,21)])
        S.append([B((s*p[-1][0],p[-1][1]+.004,p[-1][2]))]*21);n0=len(Q['V']);loft(Q,S,m2);C=[B((s*q[0],q[1],q[2])) for q in p];aussen(Q,n0,lambda v,C=C:C[int(np.argmin([np.linalg.norm(v-q) for q in C]))],m2)
        KB=rahmen(tuple(B((s*g*.985,hoch*.93,.036))),neig)
        for dx,dy,r,mt in((-.006*s,.004,.0055,m3 if s*x<0 else m4),(.007*s,-.006,.0048,m4)):_dreh(Q,lambda v,dx=dx,dy=dy:KB(np.array([dx,dy,-.004])+v),[(0,r),(.007,r),(.0085,r*.6),(.0086,1e-4)],mt,12)
    i_=ix(Q);f=B.R@np.array([0,0,1.]);
    if boden is None:
        w=np.array(welle,float);rohr(Q,[w+(w-n)*.35,w,n+(w-n)*.08],.0135,m4,16);ANI.append({'t':'translate','o':[i_],'p':prop('controls/flight/elevator'),'f':rueck,'a':[0,0,1.0],'c':[0,0,0]});ax=(n-w)/np.linalg.norm(n-w);ANI.append({'o':[i_],'a':[round(float(q),6) for q in ax],'c':[round(float(q),6) for q in n],'t':'rotate','p':prop('controls/flight/aileron'),'f':roll})
        P,m=fm((0.05,0.052,0.056),30,.3);K=rahmen(tuple(w),0);_dreh(P,K,[(0,.034),(.010,.032),(.022,.020),(.023,.0136)],m,26)
    else:
        b=np.array(boden,float);S=teil('saeule'+('L' if x<0 else 'R'));sm=_mat(S,c,sh=40,sp=.35);v=n+B.R@np.array([0,-.008,-.030]);k=[b,b+(v-b)*.5+np.array([0,0,-.03]),v+np.array([0,-.10,-.02]),v+np.array([0,-.030,-.012]),v];rohr(S,_fein(k,20),0,sm,16,flach=(.070,.046));j=ix(S);_dreh(S,lambda q:b+np.array([q[0],q[2],-q[1]]),[(0,.075),(.02,.070),(.06,.050),(.09,.040)],_mat(S,(0.04,0.042,0.045),sh=10,sp=.1),24)
        for i in(i_,j):ANI.append({'o':[i],'a':[1.0,0,0],'c':[float(q) for q in b],'t':'rotate','p':prop('controls/flight/elevator'),'f':9.0})
        ANI.append({'o':[i_],'a':[round(float(q),6) for q in f],'c':[round(float(q),6) for q in n],'t':'rotate','p':prop('controls/flight/aileron'),'f':roll})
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
def fluegel(name,pts,HELL,c=(.74,.75,.77),dicke=.12,q=None):# Tragfläche ausserhalb der Kabine: pts = [(x,y,z Vorderkante,Tiefe)], beide Seiten
    for s in(-1,1):
        P=teil(name);m=_mat(P,c,sh=61,sp=.35);S=[]
        for x,y,z,t in pts:
            r=[]
            for u in np.r_[np.linspace(1,0,12),np.linspace(0,1,12)[1:]]:
                h=dicke*t*(1.4845*math.sqrt(u)-.63*u-1.758*u*u+1.4215*u**3-.5075*u**4);r.append((u,h))
            S.append([(s*x,y+(h*1.15 if i<12 else -h*.75),z+u*t) for i,(u,h) in enumerate(r)])
        n0=len(P['V']);loft(P,S,m);aussen(P,n0,lambda v:np.array([v[0],np.interp(abs(v[0]),[p[0] for p in pts],[p[1] for p in pts]),np.interp(abs(v[0]),[p[0] for p in pts],[p[2]+p[3]*.4 for p in pts])]),m)
def haube(name,rs,c=(.74,.75,.77),n=24):# Motorhaube: rs = [(z, halbe Breite, Oberkante y, Mitte y)]
    P=teil(name);m=_mat(P,c,sh=61,sp=.4);S=[[(b*math.copysign(abs(math.cos(a))**.8,math.cos(a)),y0+(yo-y0)*math.sin(a)**.85,z) for a in np.linspace(0,math.pi,n)] for z,b,yo,y0 in rs];loft(P,S,m,zu=[0,3,rs[0][0]])
def propeller(x,y,z,r,nabe=.12,c=(.90,.91,.92)):# Spinner (dreht nicht sichtbar) – die Scheibe zeichnet das Spiel
    P=teil('spinner');m=_mat(P,c,sh=61,sp=.7);_dreh(P,lambda v:np.array([x+v[0],y+v[1],z-v[2]]),[(0,nabe),(nabe*.6,nabe*.92),(nabe*1.2,nabe*.68),(nabe*1.6,nabe*.36),(nabe*1.8,1e-4)],m,24)
def knueppel(x,b,h=.42,vor=.10,c=(0.05,0.052,0.057)):# Steuerknüppel vom Boden
    Q=teil('stick'+('L' if x<0 else 'R'));m1=_mat(Q,(0.30,0.31,0.33),sh=60,sp=.7);m2=_mat(Q,c,sh=30,sp=.3);m3=_mat(Q,(0.72,0.07,0.05),sh=50,sp=.5);b=np.array((x,*b),float);rohr(Q,_fein([b,b+[0,h*.35,-.01],b+[0,h*.75,.02],b+[0,h,.045]],16),.012,m1,14);g=b+np.array([0,h,.045]);S=[]
    for k in np.linspace(0,1,18):w=np.interp(k,[0,.12,.5,.8,.94,1],[.013,.0185,.0165,.0195,.0165,.004]);d=np.interp(k,[0,.12,.5,.8,.94,1],[.015,.022,.019,.023,.019,.004]);S.append([g+np.array([w*math.cos(t),-.01+k*.125,.012*k+d*math.sin(t)]) for t in np.linspace(0,2*math.pi,23)])
    n0=len(Q['V']);loft(Q,S,m2);aussen(Q,n0,lambda v:np.array([x,v[1],g[2]+.006]),m2);_dreh(Q,lambda v:g+np.array([v[0],.112+v[2],.006+v[1]]),[(0,.0058),(.006,.0058),(.0075,.004),(.0076,1e-4)],m3,12)
    P,m=fm((0.04,0.042,0.045),10,.1);_dreh(P,lambda v:b+np.array([v[0],v[2],-v[1]]),[(0,.075),(.015,.066),(.03,.056),(.05,.040),(.075,.026),(.095,.016)],m,24);i_=ix(Q)
    for p,a,f in(('controls/flight/elevator',[1.0,0,0],11.0),('controls/flight/aileron',[0,0,1.0],-13.0)):ANI.append({'o':[i_],'a':a,'c':[float(q) for q in b],'t':'rotate','p':prop(p),'f':f})
