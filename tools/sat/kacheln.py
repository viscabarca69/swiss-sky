# Lokaler Kachelserver: SWISSIMAGE (swisstopo, data.geo.admin.ch, frei erhältlich) als Web-Mercator-Kacheln für Bilder mit echten Satellitenbildern
# Aufruf: python3.12 kacheln.py 8990   ·   /vor?lat=..&lon=..  lädt ein Gebiet vor   ·   /z/x/y.jpeg
import sys,os,json,math,time,io,threading,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
import numpy as np
from osgeo import gdal
from PIL import Image
gdal.UseExceptions();gdal.SetConfigOption('GDAL_DISABLE_READDIR_ON_OPEN','EMPTY_DIR');gdal.SetConfigOption('GDAL_HTTP_MULTIRANGE','YES');gdal.SetConfigOption('GDAL_HTTP_MAX_RETRY','3');gdal.SetConfigOption('GDAL_HTTP_TIMEOUT','25');gdal.SetConfigOption('GDAL_HTTP_CONNECTTIMEOUT','8')
R='/home/claude/kacheln/';os.makedirs(R+'2m',exist_ok=True);os.makedirs(R+'04',exist_ok=True)
IDF=R+'ids.json';IDS=json.load(open(IDF)) if os.path.exists(IDF) else {};DONE=set(IDS.get('_done',[]));LK=threading.Lock()
B='https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissimage-dop10/items?'
def lv95(lat,lon):# WGS84 → LV95 (Näherung swisstopo, 1 m)
    p=(lat*3600-169028.66)/1e4;l=(lon*3600-26782.5)/1e4
    return 2600072.37+211455.93*l-10938.51*l*p-0.36*l*p*p-44.54*l**3,1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p**3
def wgs(E,N):
    y=(E-2600000)/1e6;x=(N-1200000)/1e6
    return (16.9023892+3.238272*x-0.270978*y*y-0.002528*x*x-0.0447*y*y*x-0.0140*x**3)*100/36,(2.6779094+4.728982*y+0.791484*y*x+0.1306*y*x*x-0.0436*y**3)*100/36
def hole(u,n=4):
    for k in range(n):
        try:return urllib.request.urlopen(u,timeout=20).read()
        except Exception as e:
            if '404' in str(e):return None
            time.sleep(1+k)
    return None
def block(b):# 8-km-Block: alle Jahrgänge auflisten, neuesten merken
    k=f'{b[0]}_{b[1]}'
    if k in DONE:return
    a=wgs(b[0]*1000+30,b[1]*1000+30);c=wgs(b[0]*1000+7970,b[1]*1000+7970);u=B+f'bbox={a[1]:.5f},{a[0]:.5f},{c[1]:.5f},{c[0]:.5f}&limit=100';ok=True
    while u:
        d=hole(u)
        if d is None:ok=False;break
        j=json.loads(d)
        for f in j['features']:
            _,y,en=f['id'].rsplit('_',2) if f['id'].count('_')>=2 else (0,0,'')
            if en and int(y)>int(IDS.get(en,0)):IDS[en]=int(y)
        u=next((l['href'] for l in j['links'] if l['rel']=='next'),None)
    if ok:DONE.add(k)
def ids(E0,N0,E1,N1):
    L=[(e,n) for e in range(E0//8*8,E1+1,8) for n in range(N0//8*8,N1+1,8) if f'{e}_{n}' not in DONE]
    if L:
        with ThreadPoolExecutor(12) as P:list(P.map(block,L))
        with LK:IDS['_done']=sorted(DONE);json.dump(IDS,open(IDF,'w'))
def url(e,n,r):y=IDS.get(f'{e}-{n}');return y and f'https://data.geo.admin.ch/ch.swisstopo.swissimage-dop10/swissimage-dop10_{y}_{e}-{n}/swissimage-dop10_{y}_{e}-{n}_{r}_2056.tif'
M={};KL=[threading.Lock() for _ in range(256)]
def km(e,n,st):# st 0: 0,4 m (2500²), 1: 2 m (500²), 2: 8 m (125²), 3: 20 m (50²)
    k=(e,n,st)
    if k in M:return M[k]
    with KL[(e*31+n*7+st)%256]:
        if k in M:return M[k]
        a=None
        try:
            if st==0:
                f=f'{R}04/{e}_{n}.jpg'
                if os.path.exists(f):a=np.asarray(Image.open(f).convert('RGB'))
                else:
                    u=url(e,n,'0.1')
                    if u:d=gdal.Open('/vsicurl/'+u);a=np.moveaxis(d.ReadAsArray(buf_xsize=2500,buf_ysize=2500,resample_alg=gdal.GRIORA_Average)[:3],0,2);Image.fromarray(a).save(f,quality=92)
            elif st==1:
                f=f'{R}2m/{e}_{n}.tif'
                if not os.path.exists(f):
                    u=url(e,n,'2');b=u and hole(u)
                    if b:open(f+'.t%d'%threading.get_ident(),'wb').write(b);os.replace(f+'.t%d'%threading.get_ident(),f)
                if os.path.exists(f):a=np.moveaxis(gdal.Open(f).ReadAsArray()[:3],0,2)
            else:
                fz=f'{R}2m/{e}_{n}_{st}.npy'
                if os.path.exists(fz):a=np.load(fz);M[k]=a;return a
                b=km(e,n,1)
                M.pop((e,n,1),None)
                if b is not None:q=4 if st==2 else 10;h=500//q;a=b[:h*q,:h*q].reshape(h,q,h,q,3).mean((1,3)).astype(np.uint8);np.save(fz,a)
        except Exception as x:print('Fehler',k,str(x)[:120],flush=True)
        if st==1:
            for z in [z for z in list(M) if z[2]==1][:-60]:M.pop(z,None)
        if st==0:
            for z in [z for z in list(M) if z[2]==0][:-4]:M.pop(z,None)
        M[k]=a;return a
SEM=threading.Semaphore(2)
def kachel(z,x,y):
    with SEM:return kachel0(z,x,y)
def kachel0(z,x,y):
    n=2**z;s=256;fx=(np.arange(s)+.5)/s;lon=(x+fx)/n*360-180;lat=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(y+fx)/n))));LO,LA=np.meshgrid(lon,lat);E,N=lv95(LA,LO)
    st=0 if z>=17 else 1 if z>=15 else 2 if z>=13 else 3;res=[2500,500,125,50][st]
    e=np.floor(E/1000).astype(int);nn=np.floor(N/1000).astype(int);ids(int(e.min()),int(nn.min()),int(e.max()),int(nn.max()));out=np.zeros((s,s,3),np.uint8);hat=0
    K=np.unique(np.stack([e.ravel(),nn.ravel()],1),axis=0)
    for a,b in K:
        t=km(int(a),int(b),st)
        if t is None:continue
        m=(e==a)&(nn==b);hat+=m.sum();u=(E[m]/1000-a)*res-.5;v=(1-(N[m]/1000-b))*res-.5
        if st==0 or st==1:# bilinear
            u0=np.clip(np.floor(u).astype(int),0,res-2);v0=np.clip(np.floor(v).astype(int),0,res-2);fu=np.clip(u-u0,0,1)[:,None];fv=np.clip(v-v0,0,1)[:,None]
            out[m]=(t[v0,u0]*(1-fu)*(1-fv)+t[v0,u0+1]*fu*(1-fv)+t[v0+1,u0]*(1-fu)*fv+t[v0+1,u0+1]*fu*fv).astype(np.uint8)
        else:out[m]=t[np.clip(np.rint(v).astype(int),0,res-1),np.clip(np.rint(u).astype(int),0,res-1)]
    if hat<s*s*.02:return None
    if hat<s*s:# Landesgrenze: fehlende Punkte mit zufälligen Farben aus demselben Bild füllen (weich), sonst standen dort einfarbige Flächen
        w=out.sum(2)==0;g=out[~w];r=np.random.default_rng(x*7+y);q=g[r.integers(0,len(g),(24,24))];o=np.asarray(Image.fromarray(q.astype(np.uint8)).resize((s,s),Image.BICUBIC)).astype(np.float32);o=o*.55+g.mean(0)*.45+r.normal(0,5,(s,s,1));out[w]=np.clip(o,0,255).astype(np.uint8)[w]
    b=io.BytesIO();Image.fromarray(out).save(b,'JPEG',quality=90);return b.getvalue()
def vor(lat,lon,r=33,fein=0):
    E,N=lv95(lat,lon);e,n=int(E//1000),int(N//1000);t=time.time();ids(e-r,n-r,e+r,n+r);t1=time.time();L=[(a,b,3) for a in range(e-r,e+r+1) for b in range(n-r,n+r+1) if f'{a}-{b}' in IDS]
    with ThreadPoolExecutor(20) as P:list(P.map(lambda q:km(*q),L))
    if fein:
        with ThreadPoolExecutor(3) as P:list(P.map(lambda q:km(*q),[(a,b,0) for a in range(e-fein,e+fein+1) for b in range(n-fein,n+fein+1)]))
    return f'{len(L)} km2, Liste {t1-t:.0f} s, Bilder {time.time()-t1:.0f} s\n'
class H(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(self):
        q=urllib.parse.urlparse(self.path);d=None;ty='image/jpeg'
        try:
            if q.path=='/vor':p={k:float(v[0]) for k,v in urllib.parse.parse_qs(q.query).items()};d=vor(p['lat'],p['lon'],int(p.get('r',33)),int(p.get('fein',0))).encode();ty='text/plain'
            else:z,x,y=[int(v) for v in q.path.strip('/').split('.')[0].split('/')];d=kachel(z,x,y)
        except Exception as x:print('Fehler',self.path,repr(x)[:200],flush=True)
        self.send_response(200 if d else 404);self.send_header('access-control-allow-origin','*');self.send_header('content-type',ty);self.send_header('content-length',str(len(d or b'')));self.end_headers()
        if d:self.wfile.write(d)
if __name__=='__main__':ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
