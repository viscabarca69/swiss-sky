#!/usr/bin/env python3
# Cockpit packen (16.0): Umgebungslicht backen (Embree), Netz quantisieren, Texturen als WebP, alles in eine gzip-Datei. python3 ckpack.py id aus.bin [Optionen JSON]
import sys,json,io,gzip,struct,os,numpy as np
from PIL import Image
ID,OUT=sys.argv[1:3];O=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
D='/home/claude/ck/';H=json.load(open(D+ID+'.sim.json'));B=open(D+ID+'.sim.bin','rb').read();st=H['stride'];A=json.load(open(D+ID+'.ani.json'))
G=[]
for g in H['groups']:
    v=np.frombuffer(B,np.float32,g['nv']*st,g['o']).reshape(-1,st).copy();x=np.frombuffer(B,np.uint32,g['ni'],g['o']+g['nv']*st*4).reshape(-1,3);G.append((g,v,x))
# 16.26: Normalen, die gegen den Umlaufsinn ihrer Dreiecke zeigen, umdrehen (Fehler in manchen Vorlagen: die Tafel blieb schwarz)
for g,v,x in G:
    if g['tr'] or not len(x):continue
    f=np.cross(v[x[:,1],:3]-v[x[:,0],:3],v[x[:,2],:3]-v[x[:,0],:3]).astype(np.float64);l=np.linalg.norm(f,axis=1);f/=l[:,None]+1e-15;q=np.zeros(len(v))
    for j in range(3):np.add.at(q,x[:,j],np.einsum('ij,ij->i',f,v[x[:,j],3:6])*(l>1e-12)*np.sqrt(l))
    k=q<-1e-9;v[k,3:6]*=-1
    if k.sum()>3:print('Normalen gedreht',g['tex'][-24:],int(k.sum()),'von',len(v))
# ---- Umgebungslicht: kurze Reichweite (Verdeckung) und freier Himmel durch die Scheiben ----
import embreex.rtcore_scene as rtcs;from embreex.mesh_construction import TriangleMesh;from embreex import rtcore as rtc
sc=rtcs.EmbreeScene();occ=[(g,v,x) for g,v,x in G if not g['tr'] and not g['tex'].startswith('hud')]
# 16.26: fast durchsichtige Schildfolien (Beschriftungen als eigene Ebene knapp vor der Tafel) werfen keinen Schatten
def deckt(g,v,x):
    if g['tex'] not in H['tex'] or not len(x):return np.ones(len(x),bool)
    try:im=Image.open(O.get('src',{}).get(g['tex'],H['tex'][g['tex']]))
    except Exception:return np.ones(len(x),bool)
    if im.mode not in('RGBA','LA','P'):return np.ones(len(x),bool)
    al=np.asarray(im.convert('RGBA'))[:,:,3];h,w=al.shape;m=np.zeros(len(x));n=0
    for i in range(8):
        for j in range(8-i):
            b=np.array([(i+.33)/8,(j+.33)/8]);u=v[x[:,0],6:8]*b[0]+v[x[:,1],6:8]*b[1]+v[x[:,2],6:8]*(1-b.sum());m+=al[((1-u[:,1])%1*h).astype(int)%h,(u[:,0]%1*w).astype(int)%w]>127;n+=1
    r=m/n>.45
    if (~r).sum()>1:print('Folie ohne Schatten',g['tex'][-24:],int((~r).sum()),'von',len(x))
    return r
hide=set(O.get('noocc',[]));names=[o['n'] for o in A['obj']];TR=[]
for g,v,x in occ:
    t=v[x][:,:,:3];oi=v[x[:,0],16].astype(int);k=np.array([names[i] not in hide for i in range(len(names))]);TR.append(t[k[oi]&(np.abs(v[x[:,0],13]-.0011)>.0003)&deckt(g,v,x)])
TW=np.concatenate([np.full(len(t),bool(g['two'])) for t,(g,v,x) in zip(TR,occ)]);TR=np.concatenate(TR).astype(np.float32);TriangleMesh(sc,TR);TNm=np.cross(TR[:,1]-TR[:,0],TR[:,2]-TR[:,0])
# 16.26: einseitige Flächen, die ein Strahl von hinten trifft, zeichnet das Spiel nicht – sie dürfen auch keinen Schatten werfen (sonst waren ganze Tafeln schwarz, etwa die Bedienteile neben dem Autopiloten in L-330neo und L-340)
def treffer(o,d,mal=3):
    h=np.zeros(len(o),np.float32);idx=np.arange(len(o));oo,dd=o,d
    for k in range(mal):
        r=sc.run(oo,dd,output=1);t=r['tfar'];pi=r['primID'];hit=pi>=0;t=np.where(hit,t,1e30);hinten=np.zeros(len(oo),bool);hinten[hit]=(np.einsum('ij,ij->i',TNm[pi[hit]],dd[hit])>0)&~TW[pi[hit]]
        fertig=~hinten if k<mal-1 else np.ones(len(oo),bool);h[idx[fertig]]+=t[fertig].astype(np.float32);w=np.nonzero(~fertig)[0]
        if not len(w):break
        h[idx[w]]+=t[w].astype(np.float32)+1e-4;oo=(oo[w]+dd[w]*(t[w][:,None]+1e-4)).astype(np.float32);dd=dd[w];idx=idx[w]
    return h
nr=O.get('rays',96);rng=np.random.default_rng(3);u=(np.arange(nr)+.5)/nr;ph=np.arange(nr)*2.399963;ld=np.c_[np.sqrt(u)*np.cos(ph),np.sqrt(u)*np.sin(ph),np.sqrt(1-u)] # Kosinus-Verteilung
def bake(v,x,auf=0.0012):
    P=v[:,:3].astype(np.float64);s_=np.zeros_like(P);k_=np.zeros(len(P));C=P[x].mean(1) if len(x) else np.zeros((0,3))
    for j in range(3):np.add.at(s_,x[:,j],C);np.add.at(k_,x[:,j],1)
    d_=(s_/np.maximum(k_,1)[:,None]-P)*0.45*(k_>0)[:,None];l_=np.linalg.norm(d_,axis=1);P=P+d_*np.minimum(1,0.03/np.maximum(l_,1e-9))[:,None]# Messpunkt etwas in die Fläche hinein: Zifferblätter bestehen nur aus Randpunkten im Schatten des Rings
    N=v[:,3:6].astype(np.float64);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;n=len(P);ao=np.zeros(n);sky=np.zeros(n);gr=np.zeros(n)
    T=np.cross(N,np.where(np.abs(N[:,1:2])<.9,[[0,1,0]],[[1,0,0]]));T/=np.linalg.norm(T,axis=1,keepdims=True);Bt=np.cross(N,T);R=O.get('radius',0.35)
    for l in ld:
        d=(T*l[0]+Bt*l[1]+N*l[2]).astype(np.float32);o=(P+N*auf).astype(np.float32);h=treffer(o,d);far=h>1e20;q=np.clip(h/R,0,1);ao+=np.where(far,1,q);sky+=far*np.clip(.5+d[:,1]*1.2,0,1);gr+=far*np.clip(.5-d[:,1]*1.2,0,1)
    ao,sky,gr=ao/nr,sky/nr,gr/nr;A_=np.abs(v[:,12]-61)<.5# aussen liegende Teile (Flügel, Haube): frei unter dem Himmel
    if A_.any():ao[A_]=1;sky[A_]=np.clip(.5+.5*N[A_,1],0,1);gr[A_]=np.clip(.5-.5*N[A_,1],0,1)
    return ao,sky,gr
# 16.26 (Punkt 13): Dreiecke dort teilen, wo sich die Verdeckung innerhalb der Kante ändert – sonst entstehen schwarze Keile über grosse Flächen
def fein(g,v,x):
    lim,mind,mx=O.get('fein',0.055),O.get('feinmin',0.014),O.get('feinmax',1.6);n0=len(v);par=np.arange(len(x));B0=np.stack(bake(v,x)[:2],1)
    for it in range(6):
        E=np.sort(np.concatenate([x[:,[0,1]],x[:,[1,2]],x[:,[2,0]]]),1);U,inv=np.unique(E,axis=0,return_inverse=True);inv=inv.reshape(3,-1).T
        P=v[:,:3];L=np.linalg.norm(P[U[:,0]]-P[U[:,1]],axis=1);k=np.nonzero(L>mind)[0]
        if not len(k):break
        m=(v[U[k,0]]+v[U[k,1]])*.5;nn=m[:,3:6];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;m[:,16]=v[U[k,0],16];m[:,12]=v[U[k,0],12]
        b=np.stack(bake(m,np.zeros((0,3),int))[:2],1);d=np.abs(b-(B0[U[k,0]]+B0[U[k,1]])*.5).max(1);w=k[(d>.045)&(d*L[k]>O.get('feinw',0.003))|(L[k]>0.12)&(d>.02)]
        if not len(w):break
        if len(v)+len(w)>n0*mx+6000:
            q=dict(zip(k,d*L[k]));w=np.array(sorted(w,key=lambda e:-q[e])[:max(0,int(n0*mx+6000-len(v)))],int)
            if not len(w):break
        neu=np.full(len(U),-1);neu[w]=len(v)+np.arange(len(w));pos={e:i for i,e in enumerate(k)};ix=np.array([pos[e] for e in w]);v=np.r_[v,m[ix]];B0=np.r_[B0,b[ix]]
        T=[];PA=[];h=neu[inv];c=(h>=0).sum(1);f=c==0;T.append(x[f]);PA.append(par[f])
        for t in np.nonzero(~f)[0]:
            a,b_,c_=x[t];ab,bc,ca=h[t];s_=(ab>=0,bc>=0,ca>=0)
            for r in range(3):# drehen, bis das Muster passt
                if s_ in((True,False,False),(True,True,False),(True,True,True)):break
                a,b_,c_,ab,bc,ca=b_,c_,a,bc,ca,ab;s_=(ab>=0,bc>=0,ca>=0)
            q=[(a,ab,c_),(ab,b_,c_)] if s_==(True,False,False) else [(a,ab,c_),(ab,bc,c_),(ab,b_,bc)] if s_==(True,True,False) else [(a,ab,ca),(ab,b_,bc),(ca,bc,c_),(ab,bc,ca)]
            T.append(np.array(q));PA.append(np.full(len(q),par[t]))
        x=np.concatenate(T);par=np.concatenate(PA);o=np.argsort(par,kind='stable');x=x[o];par=par[o]
    r=[];
    for i,a,n in g['r']:r.append([i,int(np.searchsorted(par,a)),int(np.searchsorted(par,a+n)-np.searchsorted(par,a))])
    # Ecken je Objekt zusammenhalten ist nicht nötig, die Objektnummer steht in der Ecke
    return dict(g,r=r),v,x
# 16.26: Ecken, die ganz unter einem Knopf oder Gehäuse stecken, übernehmen das Licht ihrer sichtbaren Nachbarn – sonst laufen schwarze Schlieren über die Tafel
def verdeckt(v,x,ao,sky,gr):
    b=(ao<O.get('vergraben',0.050))&(sky<=1e-6)&(gr<=1e-6)
    if not b.any() or b.all():return ao,sky,gr
    from scipy.sparse import coo_matrix
    nn=v[:,3:6]/(np.linalg.norm(v[:,3:6],axis=1,keepdims=True)+1e-9);K=np.c_[np.round(v[:,:3]*5000),np.round(nn*4)].astype(np.int64);_,w=np.unique(K,axis=0,return_inverse=True);w=w.reshape(-1);m=w.max()+1;cnt=np.bincount(w,minlength=m)
    F=[np.bincount(w,q,m)/cnt for q in(ao,sky,gr)];B=np.bincount(w,b.astype(float),m)>0;e=w[np.concatenate([x[:,[0,1]],x[:,[1,2]],x[:,[2,0]]])];e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)).tocsr();ok=~B
    for _ in range(12):
        z=A@ok.astype(float);neu=(~ok)&(z>0)
        if not neu.any():break
        for f in F:t=A@(f*ok);f[neu]=t[neu]/z[neu]
        ok=ok|neu
    r=[]
    for q,f in zip((ao,sky,gr),F):q=q.copy();q[b]=f[w[b]];r.append(q)
    return r
R=[];data=[]
def put(b):
    o=sum(len(x) for x in data);data.append(b);return [o,len(b)]
def planes(a):# Differenzen je Spalte, danach Bytes getrennt – packt viel besser
    a=a.astype(np.int64);d=np.diff(a,axis=0,prepend=np.zeros((1,)+a.shape[1:],np.int64));w={1:np.uint8,2:np.uint16,4:np.uint32}[planes.w];d=(d&((1<<(8*planes.w))-1)).astype(w);b=d.T.reshape(-1).view(np.uint8).reshape(-1,planes.w).T;return b.tobytes()
pmin=np.min([v[:,:3].min(0) for g,v,x in G],0);pmax=np.max([v[:,:3].max(0) for g,v,x in G],0);ext=float((pmax-pmin).max())
import time;t0=time.time()
# 16.26: Lichtkarte für eigene Tafeln (O['lm']): Verdeckung im 1,5-mm-Raster rechnen und in das Bild malen – weiche Schatten um jeden Knopf statt Zacken zwischen den Ecken
LM={}
def lichtkarte(g,v,x):
    im=Image.open(H['tex'][g['tex']]).convert('RGB');mm=O.get('lmm',0.0016);P=v[:,:3].astype(float);uv=v[:,6:8].astype(float);T=x;e1=P[T[:,1]]-P[T[:,0]];e2=P[T[:,2]]-P[T[:,0]];d1=uv[T[:,1]]-uv[T[:,0]];d2=uv[T[:,2]]-uv[T[:,0]];A3=np.linalg.norm(np.cross(e1,e2),axis=1).sum();A2=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]).sum();sc_=np.sqrt(A3/max(A2,1e-9));W=int(min(im.width,max(16,sc_/mm)));Hh=max(8,int(W*im.height/im.width))
    pos=np.full((Hh,W,3),np.nan);nor=np.zeros((Hh,W,3))
    for t in T:
        a,b,c=uv[t]*[W,Hh];x0,x1=int(max(0,np.floor(min(a[0],b[0],c[0])-.5))),int(min(W-1,np.ceil(max(a[0],b[0],c[0])+.5)));y0,y1=int(max(0,np.floor(min(a[1],b[1],c[1])-.5))),int(min(Hh-1,np.ceil(max(a[1],b[1],c[1])+.5)))
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(D)<1e-9:continue
        l0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/D;l1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/D;l2=1-l0-l1;m=(l0>-.02)&(l1>-.02)&(l2>-.02);yy,xx=np.nonzero(m);L=np.stack([l0[m],l1[m],l2[m]],1);n=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]);n/=np.linalg.norm(n)+1e-12;vn=v[t,3:6].sum(0);n=n*np.sign(n@vn or 1)
        Pn=L@P[t];Pa=pos[y0+yy,x0+xx];neu=np.isnan(Pa[:,0])|((np.nan_to_num(Pn-Pa)@n)>1e-4)&(nor[y0+yy,x0+xx]@n>.9);pos[y0+yy[neu],x0+xx[neu]]=L[neu]@P[t];nor[y0+yy[neu],x0+xx[neu]]=n
    ok=~np.isnan(pos[...,0]);Q=pos[ok].astype(np.float32);N=nor[ok];Tn=np.cross(N,np.where(np.abs(N[:,1:2])<.9,[[0,1,0]],[[1,0,0]]));Tn/=np.linalg.norm(Tn,axis=1,keepdims=True);Bt=np.cross(N,Tn);ao=np.zeros(len(Q));R_=O.get('lmr',0.06)
    for l in ld:d=(Tn*l[0]+Bt*l[1]+N*l[2]).astype(np.float32);h=treffer((Q+N*0.0009).astype(np.float32),d);ao+=np.where(h>1e19,1,np.clip(h/R_,0,1))
    a=np.ones((Hh,W),np.float32);a[ok]=ao/nr;a=a[::-1];from PIL import ImageFilter;q=Image.fromarray(np.clip((a**1.15)*255,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9)).resize(im.size,Image.BICUBIC);b=np.asarray(im).astype(np.float32)*(0.16+0.84*np.asarray(q).astype(np.float32)[...,None]/255);LM[g['tex']]=Image.fromarray(np.clip(b,0,255).astype(np.uint8));print('Lichtkarte',g['tex'],W,Hh)
for g,v,x in G:
    scr=g['tex'].startswith('scr:')
    lm=g['tex'] in O.get('lm',[])
    if lm:lichtkarte(g,v,x)
    if not lm and not g['tr'] and not scr and len(v)>8 and O.get('fein',1):n1=len(v);g,v,x=fein(g,v,x);print('fein',g['tex'][-28:],n1,'→',len(v)) if len(v)-n1>300 else 0
    ao,sky,gr=bake(v,x,0.045 if lm else 0.0012) if len(v)>8 and not g['tr'] else (np.ones(len(v)),np.full(len(v),.3),np.full(len(v),.2))
    if len(v)>8 and not g['tr'] and not lm:ao,sky,gr=verdeckt(v,x,ao,sky,gr)
    uv=v[:,6:8];u0=uv.min(0);us=np.maximum(uv.max(0)-u0,1e-6)
    pos=np.round((v[:,:3]-pmin)/ext*65535);nn=v[:,3:6]/(np.linalg.norm(v[:,3:6],axis=1,keepdims=True)+1e-9)
    planes.w=2;p1=put(planes(np.c_[pos,v[:,16]]));p2=put(planes(np.round((uv-u0)/us*65535)))
    planes.w=1;c=np.c_[np.round(nn*127)%256,np.clip(v[:,12],0,128),np.clip(np.round(v[:,8:12]*255),0,255),np.clip(np.round(np.c_[ao,np.sqrt(sky),np.sqrt(gr)]*255),0,255),np.clip(np.round(v[:,13:16].max(1)*255),0,255)];p3=put(planes(c))
    planes.w=4;p4=put(planes(x.reshape(-1,1)))
    R.append(dict(t=g['tex'],a=g['tr'],d=g['two'],n=len(v),i=x.size,u=[float(q) for q in (*u0,*us)],p=[p1,p2,p3,p4],r=g['r'],**({'b':1} if lm else {})))
print('gebacken',round(time.time()-t0),'s')
tex={};mx=O.get('tex',{})
for t,f in H['tex'].items():
    im=LM.get(t) or Image.open(O.get('src',{}).get(t,f));im=im.convert('RGBA' if im.mode in('RGBA','LA','P') else 'RGB');m=mx.get(t,mx.get('*',2048));s=im.size
    if max(s)>m:im=im.resize((max(1,s[0]*m//max(s)),max(1,s[1]*m//max(s))),Image.LANCZOS)
    b=io.BytesIO();al=im.mode=='RGBA' and im.getextrema()[3][0]<255
    if not al:im=im.convert('RGB')
    im.save(b,'WEBP',quality=O.get('qs',{}).get(t,O.get('q',86)),method=6,alpha_quality=95,exact=True);tex[t]=[*put(b.getvalue()),im.size[0],im.size[1],int(al)];print(t,s,im.size,len(b.getvalue()))
fonts={}
for n,f in O.get('fonts',{}).items():fonts[n]=put(open(f,'rb').read())
if O.get('de'):# deutsche Hinweise
    DE=dict(l.rstrip('\n').split('=',1) for l in open(O['de'],encoding='utf-8') if '=' in l);miss=set()
    for a in A['ani']:
        l=a.get('l')
        if not l:
            for o in a['o']:
                k='@'+A['obj'][o]['n'] if o>0 else ''
                if k in DE:a['l']=DE[k];break
            continue
        if l in DE:a['l']=DE[l]
        elif l.endswith(' volume control'):a['l']='Lautstärke '+l[:-15]
        elif l.endswith(' system select for transmission') or l.endswith(' select for transmission'):a['l']='Senden über '+l.split(' ')[0]
        else:miss.add(l)
    if miss:print('ohne Übersetzung:',miss)
if O.get('snd'):
    for f in sorted(os.listdir(O['snd'])):O.setdefault('extra',{})['snd:'+f[:-4]]=O['snd']+'/'+f
extra={k:put(open(f,'rb').read()) for k,f in O.get('extra',{}).items()}
J=json.dumps(dict(v=1,min=[float(q) for q in pmin],ext=ext,g=R,tex=tex,fonts=fonts,extra=extra,props=A['props'],obj=A['obj'],ani=A['ani'],texts=A['texts'],lights=A['lights']),separators=(',',':'),ensure_ascii=False).encode()
raw=struct.pack('<I',len(J))+J+b''.join(data);z=gzip.compress(raw,9);open(OUT,'wb').write(z);print(ID,'roh',len(raw),'gepackt',len(z),'davon JSON',len(J),{k:sum(r['p'][k][1] for r in R) for k in range(4)})
