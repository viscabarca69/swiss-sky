"""Seeufer genau (16.33): Feinknoten (30 m) und Seemaske (120 m) rund um alle Seen nach swissALTIRegio (10 m) nachziehen.
Vorher: in Zellen der Seemaske gab es keine Feinhöhen, das Ufer lag bis 100 m daneben – im Luftbild lief dann Wasser den Hang hinauf.
Aufruf: python3 tools/pipeline/shore_fine.py data/terrain_ch.webp data/shore.bin   (braucht rasterio, numpy, pillow, scipy)
Format (gzip): u32 Länge JSON-Kopf | JSON {n, nm} | Maskenänderungen: varint Knotenabstand, u8 See-Nr. | Feinknoten: varint Abstand, u8 Höhe, u8 See-Nr.
Höhe: 0 = Wasser am Ufer (-1,2 m), 1 = Wasser (-3 m), sonst Land (v-1)*0,5 m über dem Seespiegel (bis 127 m)"""
import sys,os,json,gzip,struct,re,time
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scipy import ndimage as ni
os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN','EMPTY_DIR');os.environ.setdefault('GDAL_HTTP_MAX_RETRY','6')
if os.path.exists(os.path.expanduser('~/.ccr/ca-bundle.crt')):os.environ['CURL_CA_BUNDLE']=os.path.expanduser('~/.ccr/ca-bundle.crt')
import rasterio
from rasterio.windows import Window
Image.MAX_IMAGE_PIXELS=None
LAT0,LON0,KX,KZ,HALF,G=46.88,8.19,76090.40450499326,111132.0,185000.0,3072
F=4;N1=G+1;CELL=2*HALF/G;CF=CELL/F;NF=G*F;W1=NF+1
URL='/vsicurl/https://data.geo.admin.ch/ch.swisstopo.swissaltiregio/swissaltiregio/swissaltiregio_2056_5728.tif'
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.int32);LK=a[...,2].astype(np.uint8);H=((a[...,0]<<8)|a[...,1])/10-100
def lv95(x,z):# Spielmeter → LV95 (Näherungsformel swisstopo)
    lon=LON0+x/KX;lat=LAT0-z/KZ;p=(lat*3600-169028.66)/10000;l=(lon*3600-26782.5)/10000
    return 2600072.37+211455.93*l-10938.51*l*p-0.36*l*p*p-44.54*l**3,1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p**3
D=rasterio.open(URL);X0,Y1=D.bounds.left,D.bounds.top
import threading
_lo=threading.local()
def quelle():
    if not hasattr(_lo,'d'):_lo.d=rasterio.open(URL)
    return _lo.d
def hoehen(E,N):# DEM an Punkten (bilinear über 10-m-Pixel); E,N als Felder eines zusammenhängenden Gebiets
    c=(E-X0)/10-.5;r=(Y1-N)/10-.5;c0,c1=int(np.floor(c.min()))-1,int(np.ceil(c.max()))+2;r0,r1=int(np.floor(r.min()))-1,int(np.ceil(r.max()))+2
    if c0<0 or r0<0 or c1>D.width or r1>D.height:return np.full(E.shape,np.nan,np.float32)
    A=quelle().read(1,window=Window(c0,r0,c1-c0,r1-r0));A=np.where(A>1e5,np.nan,A).astype(np.float32);return ni.map_coordinates(A,[r-r0,c-c0],order=1,mode='nearest')
T0=time.time();maske=[];fein={}
ids=[i for i in np.unique(LK) if i]
def kacheln(j0,j1,i0,i1,s):
    return [(j,min(j+s,j1),i,min(i+s,i1)) for j in range(j0,j1,s) for i in range(i0,i1,s)]
LK2=LK.copy()
for sid in ids:
    jj,ii=np.nonzero(LK==sid);j0,j1,i0,i1=max(1,jj.min()-14),min(G,jj.max()+15),max(1,ii.min()-14),min(G,ii.max()+15)
    fj0,fj1,fi0,fi1=j0*F,j1*F+1,i0*F,i1*F+1;dem=np.full((fj1-fj0,fi1-fi0),np.nan,np.float32)
    nah=ni.binary_dilation(LK[j0:j1+1,i0:i1+1]==sid,iterations=13)
    def hol(q):
        a0,a1,b0,b1=q
        jc0,jc1,ic0,ic1=a0//F-j0,-(-a1//F)-j0+1,b0//F-i0,-(-b1//F)-i0+1
        if not nah[jc0:jc1,ic0:ic1].any():return
        zz,xx=np.mgrid[a0:a1,b0:b1];E,N=lv95(-HALF+xx*CF,-HALF+zz*CF);dem[a0-fj0:a1-fj0,b0-fi0:b1-fi0]=hoehen(E,N)
    with ThreadPoolExecutor(8) as ex:list(ex.map(hol,kacheln(fj0,fj1,fi0,fi1,64)))
    kern=ni.binary_erosion(LK[j0:j1+1,i0:i1+1]==sid,iterations=1);k4=np.zeros(dem.shape,bool);kj,ki=np.nonzero(kern if kern.any() else LK[j0:j1+1,i0:i1+1]==sid);k4[kj*F,ki*F]=True
    v=dem[k4&np.isfinite(dem)]
    if len(v)<3:print(sid,'keine Höhen');continue
    h,e=np.histogram(v,bins=np.arange(np.floor(v.min())-.05,np.ceil(v.max())+.15,.1));lv=(e[h.argmax()]+e[h.argmax()+1])/2;lv=float(np.median(v[np.abs(v-lv)<.4]))
    flach=np.isfinite(dem)&(np.abs(dem-lv)<.35);flach=ni.binary_opening(flach,iterations=1)|(flach&k4);lab,n=ni.label(flach);gut=np.unique(lab[k4]);wasser=np.isin(lab,gut[gut>0])
    anteil=(np.abs(v-lv)<.35).mean()
    # Seemaske auf dem 120-m-Raster: Wasser laut Höhenmodell dazu, Land weg (nur nahe am See)
    wm=wasser[::F,::F];alt=LK[j0:j1+1,i0:i1+1];land=np.isfinite(dem[::F,::F])&~wm&(dem[::F,::F]>lv+.6)
    neu=alt.copy();neu[wm&(alt==0)&nah]=sid;neu[land&(alt==sid)]=0
    if anteil<.5:print(sid,'Spiegel unsicher',lv,round(anteil,2));continue
    for q in zip(*np.nonzero(neu!=alt)):maske.append(((j0+q[0])*N1+i0+q[1],int(neu[q])));LK2[j0+q[0],i0+q[1]]=neu[q]
    # Feinknoten in allen Zellen, die eine See-Ecke haben (nach der Korrektur) oder vorher hatten
    m=(neu==sid)|(alt==sid);z=m[:-1,:-1]|m[1:,:-1]|m[:-1,1:]|m[1:,1:];zf=np.zeros(dem.shape,bool)
    for a0 in range(F+1):
        for b0 in range(F+1):zf[a0:a0+z.shape[0]*F:F,b0:b0+z.shape[1]*F:F]|=z
    zf&=np.isfinite(dem)
    ufer=wasser&ni.binary_dilation(~wasser,structure=np.ones((3,3)));innen=wasser&~ni.binary_dilation(~wasser,iterations=6)
    c=np.where(wasser,np.where(ufer,0,1),np.clip(np.round((dem-lv)*2),1,253)+1).astype(np.uint8);zf&=~innen
    aj,ai=np.nonzero(zf)
    for p,q,w in zip(((aj+fj0)*W1+ai+fi0).tolist(),c[aj,ai].tolist(),[0]*len(aj)):fein[p]=(q,int(sid))
    print(sid,'Spiegel %.2f'%lv,'Anteil',round(float(anteil),2),'Maske +%d -%d'%(((neu==sid)&(alt!=sid)).sum(),((neu!=sid)&(alt==sid)).sum()),'Knoten',len(aj),'%.0f s'%(time.time()-T0),flush=True)
def varint(L):
    o=bytearray();p=0
    for k in L:
        v=k-p;p=k
        while True:
            e=v&127;v>>=7;o.append(e|128 if v else e)
            if not v:break
    return bytes(o)
maske=sorted(dict(maske).items());K=sorted(fein);kopf=json.dumps({'nm':len(maske),'n':len(K)}).encode()
roh=struct.pack('<I',len(kopf))+kopf+varint([k for k,_ in maske])+bytes(w for _,w in maske)+varint(K)+bytes(fein[k][0] for k in K)+bytes(fein[k][1] for k in K);z=gzip.compress(roh,9);open(sys.argv[2],'wb').write(z);print(len(maske),'Maskenknoten',len(K),'Feinknoten',len(z)//1024,'KB')
