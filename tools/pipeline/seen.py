"""Kleinere Seen und Stauseen (17.2): Umrisse, Namen und Pegel aus swissTLMRegio (© swisstopo), Höhen aus swissALTIRegio (10 m).
Bis 17.1 kannte das Spiel nur 27 grosse Seen – Silsersee, Silvaplanersee, Klöntalersee, Grimsel, Lac de Dix … waren Wiesen.
Aufruf: python3 tools/pipeline/seen.py <Ordner Hydrography> data/terrain_ch.webp data/shore.bin js/area_ch.js [Anzahl]
Ergänzt LAKES in area_ch.js (Nr. 28–255) und die Knoten in shore.bin (Format siehe shore_fine.py); schreibt js/dammdaten.js (Staumauern)."""
import sys,os,json,gzip,struct,re,time
import numpy as np,shapefile,shapely
from shapely.geometry import shape
from shapely.strtree import STRtree
from PIL import Image
from scipy import ndimage as ni
os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN','EMPTY_DIR');os.environ.setdefault('GDAL_HTTP_MAX_RETRY','6')
if os.path.exists(os.path.expanduser('~/.ccr/ca-bundle.crt')):os.environ['CURL_CA_BUNDLE']=os.path.expanduser('~/.ccr/ca-bundle.crt')
import rasterio
from rasterio.windows import Window
Image.MAX_IMAGE_PIXELS=None
LAT0,LON0,KX,KZ,HALF,G=46.88,8.19,76090.40450499326,111132.0,185000.0,3072
F=4;N1=G+1;CELL=2*HALF/G;CF=CELL/F;NF=G*F;W1=NF+1
D0,WEBP,SHORE,AREA=sys.argv[1:5];MAXN=int(sys.argv[5]) if len(sys.argv)>5 else 228
def lv95(x,z):
    lon=LON0+x/KX;lat=LAT0-z/KZ;p=(lat*3600-169028.66)/10000;l=(lon*3600-26782.5)/10000
    return 2600072.37+211455.93*l-10938.51*l*p-0.36*l*p*p-44.54*l**3,1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p**3
def xz(E,N):# Umkehrung durch Iteration
    x,z=(E-2660000)*1.0,-(N-1192000)*1.0
    for _ in range(12):
        e,n=lv95(x,z);x+=E-e;z-=N-n
    return x,z
a=np.asarray(Image.open(WEBP).convert('RGB')).astype(np.int32);LK=a[...,2].astype(np.uint8).copy();H=((a[...,0]<<8)|a[...,1])/10-100
b=gzip.decompress(open(SHORE,'rb').read());n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);o=4+n
def lies(k):
    global o
    L=[];p=0
    for _ in range(k):
        v=0;s=0
        while True:
            e=b[o];o+=1;v|=(e&127)<<s;s+=7
            if not e&128:break
        p+=v;L.append(p)
    return L
mk=lies(h['nm']);mv=b[o:o+h['nm']];o+=h['nm'];K=lies(h['n']);V=b[o:o+h['n']];o+=h['n'];I=b[o:o+h['n']];o+=h['n']
maske={k:v for k,v in zip(mk,mv) if v<=27};fein={k:(v,i) for k,v,i in zip(K,V,I) if i<=27}
for k,v in maske.items():LK[k//N1,k%N1]=v
D=rasterio.open('/vsicurl/https://data.geo.admin.ch/ch.swisstopo.swissaltiregio/swissaltiregio/swissaltiregio_2056_5728.tif');X0,Y1=D.bounds.left,D.bounds.top
def hoehen(E,N):
    c=(E-X0)/10-.5;r=(Y1-N)/10-.5;c0,c1=int(np.floor(c.min()))-1,int(np.ceil(c.max()))+2;r0,r1=int(np.floor(r.min()))-1,int(np.ceil(r.max()))+2
    if c0<0 or r0<0 or c1>D.width or r1>D.height:return np.full(E.shape,np.nan,np.float32)
    A=D.read(1,window=Window(c0,r0,c1-c0,r1-r0));A=np.where((A>1e5)|(A<-100),np.nan,A).astype(np.float32);return ni.map_coordinates(A,[r-r0,c-c0],order=1,mode='nearest')
def lade(n):
    r=shapefile.Reader(os.path.join(D0,f'swissTLMRegio_{n}.shp'),encoding='latin1');return [(shape(s.shape.__geo_interface__),s.record.as_dict()) for s in r.iterShapeRecords()]
seen=lade('Lake');ufer=lade('StagnantWater');dam=lade('Dam');uT=STRtree([g for g,_ in ufer])
NAMEN={'Lej da Segl':'Silsersee','Lej da Silvaplauna':'Silvaplanersee','Lej da San Murezzan':'St. Moritzersee','Lej da Champfèr':'Champfèrersee','Lai Nair':'Schwarzsee Tarasp','Lac de Schiffenen':'Schiffenensee','Lago di Livigno':'Lago di Livigno (Punt dal Gall)'}
def info(g):
    B=g.exterior if g.geom_type=='Polygon' else g.boundary;C={};best=(None,None)
    for i in uT.query(B.buffer(4)):
        u,d=ufer[i];l=u.intersection(B.buffer(4)).length
        if l>20:C.setdefault((d['NAMN'],d['SEESPH']),0);C[(d['NAMN'],d['SEESPH'])]+=l
    nm=None;sp=None
    for (a_,s_),_ in sorted(C.items(),key=lambda q:-q[1]):
        if nm is None and a_ not in('N_P','N_A','UNK',''):nm=a_
        if sp is None and s_ and s_>100:sp=s_
    return NAMEN.get(nm,nm),sp
def inCH(g):return any(ufer[i][1]['LINST']=='CH' for i in uT.query(g) if ufer[i][0].distance(g)<4)
T0=time.time();kand=[]
for g,d in sorted(seen,key=lambda q:-q[0].area):
    if g.area<45000:break
    c=g.representative_point();x,z=xz(c.x,c.y)
    if max(abs(x),abs(z))>HALF-3000:continue
    j,i=int((z+HALF)/CELL),int((x+HALF)/CELL)
    if LK[j:j+2,i:i+2].any():continue
    kand.append((g,d))
kand.sort(key=lambda q:-q[0].area*(12 if inCH(q[0]) else 1))
print(len(kand),'Kandidaten ab 4,5 ha')
M=[];trocken={};dT=STRtree([g for g,_ in dam]);neu=[];LK2=LK.copy();hatD=[]
for g,d in kand:
    if len(neu)>=MAXN:break
    E0,N0,E1,N1_=g.bounds;P=[xz(e,n) for e in(E0,E1) for n in(N0,N1_)];xs=[p[0] for p in P];zs=[p[1] for p in P]
    i0,i1=int((min(xs)+HALF)//CELL)-2,int((max(xs)+HALF)//CELL)+3;j0,j1=int((min(zs)+HALF)//CELL)-2,int((max(zs)+HALF)//CELL)+3
    zz,xx=np.mgrid[j0*F:j1*F+1,i0*F:i1*F+1];E,N=lv95(-HALF+xx*CF,-HALF+zz*CF)
    dem=hoehen(E,N);wasser=shapely.contains_xy(g,E,N)
    if wasser.sum()<12 or not np.isfinite(dem).all():continue
    nm,sp=info(g);v=dem[wasser];hh,e=np.histogram(v,bins=np.arange(np.floor(v.min())-.05,np.ceil(v.max())+.15,.1));lv=(e[hh.argmax()]+e[hh.argmax()+1])/2;lv=float(np.median(v[np.abs(v-lv)<.4]));anteil=float((np.abs(v-lv)<.4).mean())
    stau=d['OBJVAL']=='Stausee'
    if anteil<.12 and not stau:continue
    rand=float(np.median(dem[wasser&ni.binary_dilation(~wasser)]))
    if anteil<.5 or stau and sp and sp>lv+2 and abs(rand-lv)>1.5:
        alt=lv;lv=float(sp) if sp and abs(sp-rand)<60 else rand
        print('   Pegel',nm,'Modell %.1f (%.0f %%) → %.1f (Karte %s, Rand %.1f)'%(alt,anteil*100,lv,sp,rand))
    sid=28+len(neu)
    # Seemaske: Grundknoten im See; jede Zelle mit Seeknoten braucht mindestens eine markierte Ecke
    wm=wasser[::F,::F]&(LK2[j0:j1+1,i0:i1+1]==0);cj,ci=np.nonzero(wasser)
    for q,p in zip(cj,ci):
        zj,zi=min(q//F,wm.shape[0]-2),min(p//F,wm.shape[1]-2)
        if wm[zj:zj+2,zi:zi+2].any():continue
        ec=(zj+(q-zj*F>F/2),zi+(p-zi*F>F/2))
        if LK2[j0+ec[0],i0+ec[1]]==0:wm[ec]=True
    if not wm.any():continue
    z=wm[:-1,:-1]|wm[1:,:-1]|wm[:-1,1:]|wm[1:,1:];zf=np.zeros(dem.shape,bool)
    for a0 in range(F+1):
        for b0 in range(F+1):zf[a0:a0+z.shape[0]*F:F,b0:b0+z.shape[1]*F:F]|=z
    rand=wasser&ni.binary_dilation(~wasser,structure=np.ones((3,3)))
    c=np.where(wasser,np.where(rand,0,1),np.clip(np.round((dem-lv)*2),1,253)+1).astype(np.uint8)
    # Staumauer: dahinter liegt das Land tief unter dem Pegel – echte Höhen behalten («trocken»), unter der Mauer selbst absenken (die Mauer baut das Spiel)
    for i in dT.query(g.buffer(60)):
        q=dam[i][0]
        if q.length<40 or q.distance(g)>60:continue
        dd=shapely.distance(q,shapely.points(E,N));tr=~wasser&zf&((dem<lv-4)&(dd<420)|(dem<lv+7)&(dd<22));C=[xz(*p) for p in (q.coords if q.geom_type=='LineString' else [p for l in q.geoms for p in l.coords])]
        if not any(m['i']==int(i) for m in M):M.append({'i':int(i),'s':sid,'p':[[round(float(x),1),round(float(z),1)] for x,z in C]})
        c[tr]=255;hh=np.where(dd<22,np.minimum(dem,lv-5),dem)
        for q_,p_ in zip(*np.nonzero(tr)):trocken[int((j0*F+q_)*W1+i0*F+p_)]=int(round(float(hh[q_,p_])*2))
    grund=np.zeros(dem.shape,bool);grund[::F,::F]=~wm;zf&=~(grund&(dem-lv>126))
    for q,p in zip(*np.nonzero(wm)):maske[int((j0+q)*N1+i0+p)]=sid;LK2[j0+q,i0+p]=sid
    aj,ai=np.nonzero(zf)
    for q,p in zip(aj.tolist(),ai.tolist()):
        k=(j0*F+q)*W1+i0*F+p
        if k in fein and (fein[k][1]<=27 or fein[k][0]<2):continue
        fein[k]=(int(c[q,p]),sid)
    m=g.representative_point() if not g.contains(g.centroid) else g.centroid;x,zz_=xz(m.x,m.y)
    neu.append({'name':(nm or ('Stausee' if stau else 'Bergsee' if lv>1200 else 'See')),'level':round(lv,1),'cx':round(x),'cz':round(zz_),'cells':int(max(1,round(g.area/CELL/CELL))),'k':1});hatD.append((g,lv,stau))
    print(sid,neu[-1]['name'],neu[-1]['level'],'%.2f km²'%(g.area/1e6),'flach %.0f %%'%(anteil*100),'Knoten',len(aj),'%.0f s'%(time.time()-T0),flush=True)
for m in M:m.pop('i')
print(len(M),'Staumauern',len(trocken),'trockene Knoten')
open(os.path.join(os.path.dirname(AREA),'dammdaten.js'),'w').write('// Staumauern (swissTLMRegio, © swisstopo): Seenummer und Linie; erzeugt von tools/pipeline/seen.py\nexport const DAEMME='+json.dumps(M,separators=(',',':'))+';\n')
s=open(AREA,encoding='utf-8').read();i=s.index('export const LAKES=')+len('export const LAKES=');L,e=json.JSONDecoder().raw_decode(s[i:]);L=[l for l in L if not l.get('k')][:27]+neu
s=s[:i]+json.dumps(L,ensure_ascii=False)+s[i+e:];open(AREA,'w',encoding='utf-8').write(s)
def varint(L):
    o=bytearray();p=0
    for k in L:
        v=k-p;p=k
        while True:
            e=v&127;v>>=7;o.append(e|128 if v else e)
            if not v:break
    return bytes(o)
trocken={k:v for k,v in trocken.items() if k in fein and fein[k][0]==255}
ma=sorted(maske.items());K=sorted(fein);TK=sorted(trocken);kopf=json.dumps({'nm':len(ma),'n':len(K),'nt':len(TK)}).encode()
roh=struct.pack('<I',len(kopf))+kopf+varint([k for k,_ in ma])+bytes(w for _,w in ma)+varint(K)+bytes(fein[k][0] for k in K)+bytes(fein[k][1] for k in K)+varint(TK)+np.array([trocken[k] for k in TK],'<u2').tobytes();z=gzip.compress(roh,9);open(SHORE,'wb').write(z);print(len(neu),'neue Seen',len(ma),'Maskenknoten',len(K),'Feinknoten',len(z)//1024,'KB')
