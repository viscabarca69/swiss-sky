# hol.py <zoom> <x0> <x1> <y0> <y1> [liste] – Kacheln SWISSIMAGE (WMTS) nach lb/<z>/<x>_<y>.jpg, höchstens 8 je Sekunde
import sys,os,time,urllib.request,concurrent.futures as cf
z=int(sys.argv[1]);os.makedirs(f'{z}',exist_ok=True)
if sys.argv[2]=='liste':T=[tuple(map(int,l.split())) for l in open(sys.argv[3])]
else:
    a,b,c,d=map(int,sys.argv[2:6]);T=[(x,y) for x in range(a,b+1) for y in range(c,d+1)]
T=[t for t in T if not os.path.exists(f'{z}/{t[0]}_{t[1]}.jpg')]
def g(t):
    u=f'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{t[0]}/{t[1]}.jpeg'
    for k in range(4):
        try:
            r=urllib.request.Request(u,headers={'User-Agent':'SwissSky (Schulprojekt)','Referer':'https://viscabarca69.github.io/'});b=urllib.request.urlopen(r,timeout=30).read();open(f'{z}/{t[0]}_{t[1]}.jpg','wb').write(b);return len(b)
        except Exception as e:
            err=e;time.sleep(1+k*2)
    print('FEHLT',t,err);return 0
t0=time.time();n=s=0
with cf.ThreadPoolExecutor(4) as P:
    F=[]
    for t in T:
        F.append(P.submit(g,t));time.sleep(.11)
    for f in F:s+=f.result();n+=1
print(n,'Kacheln',round(s/1e6,1),'MB',round(time.time()-t0),'s')
