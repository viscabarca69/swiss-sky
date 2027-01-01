# bild.py – Hautbild der F/L-35 (Atlas 2048×2560): Vorlage ohne Hoheitszeichen (Liveries/Grey/Grey.png), Schweizer Zeichen über die Rumpflage aufgemalt
#   python3 tools/f35/bild.py <Ordner F-35A/Models> <ziel.webp> [güte]
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
Q,Z=sys.argv[1:3];g=int(sys.argv[3]) if len(sys.argv)>3 else 80;S=4096
B=np.asarray(Image.open(Q+'/Liveries/Grey/Grey.png').convert('RGB')).astype(np.float32)
B=np.clip((B-96)*1.0+118,0,255)*np.array([.97,.985,1.0],np.float32)
# Lage je Bildpunkt: alle Hautdreiecke in den Bildraum zeichnen
L=open(Q+'/F-35A.ac',errors='replace').read().split('\n');i=0;V=None;tex='';n='';F=[]
while i<len(L):
    l=L[i]
    if l.startswith('OBJECT'):tex=n='';V=None
    elif l.startswith('name '):n=l[5:].strip().strip('"')
    elif l.startswith('texture '):tex=os.path.basename(l[8:].strip().strip('"'))
    elif l.startswith('numvert '):k=int(l.split()[1]);V=np.array([[float(q) for q in x.split()[:3]] for x in L[i+1:i+1+k]]);i+=k
    elif l.startswith('refs '):
        k=int(l.split()[1]);R=[x.split() for x in L[i+1:i+1+k]];i+=k
        if tex=='35A-1.png':
            for a in range(1,k-1):F.append((n,[V[int(R[q][0])] for q in(0,a,a+1)],[(float(R[q][1]),float(R[q][2])) for q in(0,a,a+1)]))
    i+=1
def malen(P,N,wo,ziel):
    """P(u,v)->rgba-Bild (H×W×4), wo(p,n)->(u,v,gültig) für jeden Bildpunkt"""
def karte(filt):
    X=np.full((S,S,3),np.nan,np.float32);M=np.zeros((S,S,3),np.float32)
    for nm,p,uv in F:
        q=np.array([[-v[2],v[1],v[0]] for v in p]);c=q.mean(0);nn=np.cross(q[1]-q[0],q[2]-q[0]);ln=np.linalg.norm(nn)
        if ln<1e-9:continue
        nn/=ln
        if not filt(nm,c,nn):continue
        t=np.array([[u%1*S,(1-v%1)*S] for u,v in uv]) if False else np.array([[u*S,(1-v)*S] for u,v in uv])
        x0,y0=np.floor(t.min(0)).astype(int)-1;x1,y1=np.ceil(t.max(0)).astype(int)+1
        x0,y0=max(0,x0),max(0,y0);x1,y1=min(S,x1),min(S,y1)
        if x1<=x0 or y1<=y0:continue
        d=(t[1,1]-t[2,1])*(t[0,0]-t[2,0])+(t[2,0]-t[1,0])*(t[0,1]-t[2,1])
        if abs(d)<1e-9:continue
        gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5)
        a=((t[1,1]-t[2,1])*(gx-t[2,0])+(t[2,0]-t[1,0])*(gy-t[2,1]))/d;b=((t[2,1]-t[0,1])*(gx-t[2,0])+(t[0,0]-t[2,0])*(gy-t[2,1]))/d;w=1-a-b
        m=(a>=-.02)&(b>=-.02)&(w>=-.02)
        s=a[...,None]*q[0]+b[...,None]*q[1]+w[...,None]*q[2]
        X[y0:y1,x0:x1][m]=s[m];M[y0:y1,x0:x1][m]=nn
    return X
def auf(X,u,v,bild,mitte,gr):
    """bild (PIL RGBA) auf die Fläche; u,v = Achsen im Rumpfrahmen (rechts, unten im Bild), mitte (m), gr = (Breite, Höhe) in m"""
    d=X-np.array(mitte,np.float32);a=(d@np.array(u,np.float32))/gr[0]+.5;b=(d@np.array(v,np.float32))/gr[1]+.5
    m=(a>0)&(a<1)&(b>0)&(b<1);m&=~np.isnan(a);im=np.asarray(bild).astype(np.float32);h,w=im.shape[:2]
    y,x=np.where(m);p=im[(b[m]*h).astype(int),(a[m]*w).astype(int)];al=p[:,3:4]/255;B[y,x]=B[y,x]*(1-al)+p[:,:3]*al;return len(y)
def scheibe(n=512):
    r=Image.new('RGBA',(n,n),(0,0,0,0));d=ImageDraw.Draw(r);d.ellipse((2,2,n-3,n-3),fill=(176,34,30,255));k=n/2;b,l=n*.125,n*.395
    d.rectangle((k-b,k-l,k+b,k+l),fill=(226,226,224,255));d.rectangle((k-l,k-b,k+l,k+b),fill=(226,226,224,255));return r
def schrift(t,f=(38,40,43,255),h=200):
    F_=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',h);w=int(F_.getlength(t));r=Image.new('RGBA',(w+16,int(h*.86)),(0,0,0,0));ImageDraw.Draw(r).text((8,-h*.13),t,font=F_,fill=f);return r
if __name__=='__main__':
    W=lambda n,c,nn:nn[1]>.5 and c[1]>-.1;U=lambda n,c,nn:nn[1]<-.5
    ob=karte(lambda n,c,nn:nn[1]>.6 and c[0]<-2.4 and c[2]<3.4);un=karte(lambda n,c,nn:nn[1]<-.6 and c[0]>2.4 and c[2]<3.4)
    print(auf(ob,(1,0,0),(0,0,1),scheibe(),(-3.55,0,2.28),(.80,.80)),auf(un,(-1,0,0),(0,0,1),scheibe(),(3.55,0,2.28),(.80,.80)))
    for sd in(-1,1):
        se=karte(lambda n,c,nn:nn[0]*sd>.3 and c[0]*sd>1.15 and -2.35<c[2]<-.6 and c[1]>-.75)
        print('seite',auf(se,(0,0,-sd),(0,-1,0),scheibe(),(0,-.16,-1.75),(.46,.46)))
        # Seitenleitwerk aussen: Kennung, darüber die Schweizer Fahne
        fi=karte(lambda n,c,nn:nn[0]*sd>.5 and c[0]*sd>1.3 and c[1]>.55 and c[2]>4.4)
        ob_=fi[~np.isnan(fi[...,0])];print('Leitwerk',ob_.min(0),ob_.max(0))
        t=schrift('J-6001');print(auf(fi,(0,0,-sd),(0,-1,0),t,(0,.98,5.52),(.26*t.width/t.height,.26)))
        fl=Image.new('RGBA',(320,320),(176,34,30,255));d=ImageDraw.Draw(fl);d.rectangle((130,60,190,260),fill=(226,226,224,255));d.rectangle((60,130,260,190),fill=(226,226,224,255));print(auf(fi,(0,0,-sd),(0,-1,0),fl,(0,1.62,6.06),(.46,.46)))
    A=Image.new('RGB',(2048,2560),(60,60,62));A.paste(Image.fromarray(np.clip(B,0,255).astype(np.uint8)).resize((2048,2048),Image.LANCZOS),(0,0))
    for k,f in enumerate(['35A-2.png','35A-3.png','35A-4.png','F35_miscellaneous_details.png']):A.paste(Image.open(f'{Q}/{f}').convert('RGB').resize((512,512),Image.LANCZOS),(k*512,2048))
    d=ImageDraw.Draw(A)
    for y,c in((.985,(196,199,198)),(.965,(150,158,140)),(.945,(26,27,29))):d.rectangle((int(.985*2048)-22,int(y*2560)-20,int(.985*2048)+22,int(y*2560)+20),fill=c)
    A.save(Z,quality=g,method=6);print(os.path.getsize(Z))
