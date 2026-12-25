# Felsrelief für js/felsbild.js (kachelbar, 1024², 48 m): Bruchflächen, Bänke, Klüfte. Ausgabe /tmp/fels.webp, dann als base64 in js/felsbild.js
import numpy as np, cv2
N=1024
rng=np.random.default_rng(5)
yy,xx=np.meshgrid(np.arange(N)/N,np.arange(N)/N,indexing='ij')   # 0..1 kachelbar
def vn(nx,ny,seed,x=xx,y=yy):
    r=np.random.default_rng(seed).random((ny,nx));X=x*nx;Y=y*ny;ix=np.floor(X).astype(int);iy=np.floor(Y).astype(int);f=X-ix;g=Y-iy;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);a=lambda i,j:r[(iy+j)%ny,(ix+i)%nx]
    return (a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g
def fbm(nx,ny,o,seed,x=xx,y=yy):
    s=0;a=1;t=0
    for k in range(o): s=s+a*vn(nx*2**k,ny*2**k,seed+k,x,y);t+=a;a*=.5
    return s/t
def facetten(nx,ny,seed,x,y,steil=1.0,hoch=.5,schief=(0,0)):
    """Maximum schräger Ebenen mit zufälliger Neigung: ebene Bruchflächen mit geraden Kanten. Einheit: Zellen."""
    r=np.random.default_rng(seed);jx=r.random((ny,nx))*.9+.05;jy=r.random((ny,nx))*.9+.05;o=r.random((ny,nx))*hoch;sx=(r.random((ny,nx))-.5)*2*steil+schief[0];sy=(r.random((ny,nx))-.5)*2*steil+schief[1]
    X=x*nx;Y=y*ny;ix=np.floor(X).astype(int);iy=np.floor(Y).astype(int);fx=X-ix;fy=Y-iy;H=np.full(X.shape,-9.);H2=np.full(X.shape,-9.);I=np.zeros(X.shape)
    for j in range(-2,3):
        for i in range(-2,3):
            a=(iy+j)%ny;b=(ix+i)%nx;dx=fx-i-jx[a,b];dy=fy-j-jy[a,b];h=o[a,b]+sx[a,b]*dx+sy[a,b]*dy-(dx*dx+dy*dy)*1.15
            m=h>H;H2=np.where(m,H,np.maximum(H2,h));I=np.where(m,o[a,b]/hoch,I);H=np.maximum(H,h)
    d2=0
    return H,H-H2,I
# Verbiegung, damit Kanten nicht schnurgerade laufen
w1=fbm(5,5,5,11)-.5;w2=fbm(5,5,5,31)-.5
x1=xx+w1*.05;y1=yy+w2*.05
f1=fbm(28,28,4,51)-.5;f2=fbm(28,28,4,61)-.5;x2=x1+f1*.010;y2=y1+f2*.010
M=48.0
H=np.zeros((N,N))
a,e,_=facetten(4,3,1,x2,y2,.9,.7);H+=a*M/4*.30
a,e1,_=facetten(9,6,2,x2,y2,1.0,.7);H+=a*M/9*.34
a,e2,_=facetten(21,14,3,x2,y2,1.0,.7);w=.45+.9*vn(6,6,70);H+=a*M/21*.36*w
a,e3,_=facetten(52,37,4,x2+f1*.004,y2+f2*.004,1.0,.8);w=.35+1.1*vn(9,9,71)**1.3;H+=a*M/52*.38*w
a,e4,_=facetten(128,96,5,x2+f1*.004,y2+f2*.004,1.0,.8);w=.25+1.2*vn(13,13,72)**1.3;H+=a*M/128*.40*w
H+=(fbm(180,180,2,81)-.5)*.05
# Bänke: 1D-Profil über gewellter Höhe, wechselnde Dicke, stellenweise ausgeblendet
Y=(y1+ .035*np.sin(xx*2*np.pi)+.4*(w2))%1.0
r=np.random.default_rng(9);k=np.sort(r.random(17));t=r.random(17)
prof=np.zeros(4096);u=np.arange(4096)/4096
for i in range(17):
    a=k[i];b=k[(i+1)%17]+(1 if i==16 else 0);q=((u-a)%1.0)/(b-a);q=np.where(q<=1,q,-1);prof=np.where(q>=0,t[i]*(1-.55*q)+.25*(1-np.clip(q/.10,0,1))*-1,prof)
prof=cv2.GaussianBlur(np.tile(prof,3)[None].astype(np.float32),(0,0),6)[0][4096:8192]
bn=np.interp(Y*4096,np.arange(4096),prof);bm=np.clip((vn(3,3,90)-.28)/.45,0,1);H+=bn*1.9*bm*(.6+.8*vn(24,8,91))
# Klüfte: wenige tiefe, schräge Risse entlang der Facettenkanten
H-=.45*np.exp(-(e1/.035)**2)*np.clip((vn(5,5,95)-.62)*4,0,1)+.18*np.exp(-(e2/.05)**2)*np.clip((vn(9,9,96)-.55)*4,0,1)
H=H.astype(np.float32);H-=H.mean()
pad=lambda a:np.tile(a,(3,3))
def blur(a,s): return cv2.GaussianBlur(np.tile(a,(3,3)),(0,0),s)[N:2*N,N:2*N]
AO=np.clip(1-np.clip((blur(H,5)-H)*1.1,0,1)*.6-np.clip((blur(H,22)-H)*.35,0,1)*.55+np.clip((H-blur(H,5))*.5,0,.22),0,1.25)
px=M/N;gx=(np.roll(H,-1,1)-np.roll(H,1,1))/(2*px);gy=-(np.roll(H,-1,0)-np.roll(H,1,0))/(2*px)
np.save('/tmp/H.npy',H);print(H.min(),H.max(),np.abs(gx).mean(),np.abs(gy).mean(),np.percentile(np.abs(gx),[50,90,98]))
S=1.6
g=lambda v:np.clip(127.5+127.5*np.tanh(v/S*1.0),0,255)
ton=fbm(6,6,5,101)
out=np.dstack([np.clip(AO/1.25*255,0,255),g(gy),g(gx)]).astype(np.uint8)   # BGR: b=AO, g=dH/dHöhe, r=dH/dBreite
cv2.imwrite('/tmp/fels.png',out);cv2.imwrite('/tmp/fels.webp',out,[cv2.IMWRITE_WEBP_QUALITY,88])
import os;print(os.path.getsize('/tmp/fels.webp'))
def zeig(gx,gy,ao,name,ton=1):
    k=.8;n=np.dstack([-gx*k,-gy*k+.35,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True);L=np.array([.55,.62,.55]);L/=np.linalg.norm(L);d=np.clip(n@L,0,1);amb=(.35+.25*n[...,1])*np.clip(ao,0,1.2)
    c=.25*(.45+.55*ao)*ton;col=np.dstack([c*.92,c*.98,c])*(d[...,None]*2.6*np.array([.85,.95,1])+amb[...,None]*np.array([1.15,1,.9]));cv2.imwrite(name,(np.clip(col,0,1)**(1/2.2)*255).astype(np.uint8))
zeig(gx,gy,AO,'/tmp/t.png')
# gemischt: gross (x5.3) + nah
def lese(T,u,v): return cv2.remap(np.tile(T,(1,1)).astype(np.float32),((u%1)*N).astype(np.float32),((v%1)*N).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def wand(mpp,name,W=960,Hh=640,ox=1000,oy=1500):
    X,Y=np.meshgrid(np.arange(W)*mpp+ox,-np.arange(Hh)*mpp-oy);s=[(48,1,0,0),(48*5.3,.95,.37,.11)]
    G=[0,0];A=1
    for M_,am,o1,o2 in s:
        u=X/M_+o1;v=Y/M_+o2;L=max(0,np.log2(mpp/(M_/N)));f=np.clip(1-(L-3)/3,0,1)
        q=[blur(t,max(.01,2**L*.5)) if L>0 else t for t in (gx.astype(np.float32),gy.astype(np.float32),AO.astype(np.float32))]
        G[0]=G[0]+lese(q[0],u,v)*am*f;G[1]=G[1]+lese(q[1],u,v)*am*f;A=A*(1+(lese(q[2],u,v)-1)*f)
    zeig(G[0],G[1],A,name)
wand(.5,'/tmp/a.png');wand(.10,'/tmp/b.png')
a=cv2.imread('/tmp/a.png');b=cv2.imread('/tmp/b.png');cv2.imwrite('/tmp/ab.jpg',np.hstack([a,b]))
