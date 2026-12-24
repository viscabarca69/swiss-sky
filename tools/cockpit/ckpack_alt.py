#!/usr/bin/env python3
# Cockpit packen (16.0): Umgebungslicht backen (Embree), Netz quantisieren, Texturen als WebP, alles in eine gzip-Datei. python3 ckpack.py id aus.bin [Optionen JSON]
import sys,json,io,gzip,struct,os,numpy as np
from PIL import Image
ID,OUT=sys.argv[1:3];O=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
D='/home/claude/ck/';H=json.load(open(D+ID+'.sim.json'));B=open(D+ID+'.sim.bin','rb').read();st=H['stride'];A=json.load(open(D+ID+'.ani.json'))
G=[]
for g in H['groups']:
    v=np.frombuffer(B,np.float32,g['nv']*st,g['o']).reshape(-1,st).copy();x=np.frombuffer(B,np.uint32,g['ni'],g['o']+g['nv']*st*4).reshape(-1,3);G.append((g,v,x))
# ---- Umgebungslicht: kurze Reichweite (Verdeckung) und freier Himmel durch die Scheiben ----
import embreex.rtcore_scene as rtcs;from embreex.mesh_construction import TriangleMesh;from embreex import rtcore as rtc
sc=rtcs.EmbreeScene();occ=[(g,v,x) for g,v,x in G if not g['tr'] and not g['tex'].startswith('hud')]
hide=set(O.get('noocc',[]));names=[o['n'] for o in A['obj']];TR=[]
for g,v,x in occ:
    t=v[x][:,:,:3];oi=v[x[:,0],16].astype(int);k=np.array([names[i] not in hide for i in range(len(names))]);TR.append(t[k[oi]])
TR=np.concatenate(TR).astype(np.float32);TriangleMesh(sc,TR)
nr=O.get('rays',96);rng=np.random.default_rng(3);u=(np.arange(nr)+.5)/nr;ph=np.arange(nr)*2.399963;ld=np.c_[np.sqrt(u)*np.cos(ph),np.sqrt(u)*np.sin(ph),np.sqrt(1-u)] # Kosinus-Verteilung
def bake(v,x):
    P=v[:,:3].astype(np.float64);C=P[x].mean(1);s_=np.zeros_like(P);k_=np.zeros(len(P))
    for j in range(3):np.add.at(s_,x[:,j],C);np.add.at(k_,x[:,j],1)
    d_=(s_/np.maximum(k_,1)[:,None]-P)*0.45;l_=np.linalg.norm(d_,axis=1);P=P+d_*np.minimum(1,0.03/np.maximum(l_,1e-9))[:,None]# Messpunkt etwas in die Fläche hinein: Zifferblätter bestehen nur aus Randpunkten im Schatten des Rings
    N=v[:,3:6].astype(np.float64);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;n=len(P);ao=np.zeros(n);sky=np.zeros(n);gr=np.zeros(n)
    T=np.cross(N,np.where(np.abs(N[:,1:2])<.9,[[0,1,0]],[[1,0,0]]));T/=np.linalg.norm(T,axis=1,keepdims=True);Bt=np.cross(N,T);R=O.get('radius',0.35)
    for l in ld:
        d=(T*l[0]+Bt*l[1]+N*l[2]).astype(np.float32);o=(P+N*0.0012).astype(np.float32);h=sc.run(o,d,query='DISTANCE');far=h>1e20;q=np.clip(h/R,0,1);ao+=np.where(far,1,q);sky+=far*np.clip(.5+d[:,1]*1.2,0,1);gr+=far*np.clip(.5-d[:,1]*1.2,0,1)
    return ao/nr,sky/nr,gr/nr
R=[];data=[]
def put(b):
    o=sum(len(x) for x in data);data.append(b);return [o,len(b)]
def planes(a):# Differenzen je Spalte, danach Bytes getrennt – packt viel besser
    a=a.astype(np.int64);d=np.diff(a,axis=0,prepend=np.zeros((1,)+a.shape[1:],np.int64));w={1:np.uint8,2:np.uint16,4:np.uint32}[planes.w];d=(d&((1<<(8*planes.w))-1)).astype(w);b=d.T.reshape(-1).view(np.uint8).reshape(-1,planes.w).T;return b.tobytes()
pmin=np.min([v[:,:3].min(0) for g,v,x in G],0);pmax=np.max([v[:,:3].max(0) for g,v,x in G],0);ext=float((pmax-pmin).max())
import time;t0=time.time()
for g,v,x in G:
    scr=g['tex'].startswith('scr:')
    ao,sky,gr=bake(v,x) if len(v)>8 and not g['tr'] else (np.ones(len(v)),np.full(len(v),.3),np.full(len(v),.2))
    uv=v[:,6:8];u0=uv.min(0);us=np.maximum(uv.max(0)-u0,1e-6)
    pos=np.round((v[:,:3]-pmin)/ext*65535);nn=v[:,3:6]/(np.linalg.norm(v[:,3:6],axis=1,keepdims=True)+1e-9)
    planes.w=2;p1=put(planes(np.c_[pos,v[:,16]]));p2=put(planes(np.round((uv-u0)/us*65535)))
    planes.w=1;c=np.c_[np.round(nn*127)%256,np.clip(v[:,12],0,128),np.clip(np.round(v[:,8:12]*255),0,255),np.clip(np.round(np.c_[ao,np.sqrt(sky),np.sqrt(gr)]*255),0,255),np.clip(np.round(v[:,13:16].max(1)*255),0,255)];p3=put(planes(c))
    planes.w=4;p4=put(planes(x.reshape(-1,1)))
    R.append(dict(t=g['tex'],a=g['tr'],d=g['two'],n=len(v),i=x.size,u=[float(q) for q in (*u0,*us)],p=[p1,p2,p3,p4],r=g['r']))
print('gebacken',round(time.time()-t0),'s')
tex={};mx=O.get('tex',{})
for t,f in H['tex'].items():
    im=Image.open(O.get('src',{}).get(t,f));im=im.convert('RGBA' if im.mode in('RGBA','LA','P') else 'RGB');m=mx.get(t,mx.get('*',2048));s=im.size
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
