# flicken.py – kleine Korrekturen direkt in data/ck/<name>.bin (17.27); nach jedem Neubau eines dieser Cockpits wieder laufen lassen, danach dicht.sh <name>
import gzip,struct,json,sys,os,numpy as np,deflate
D=os.path.dirname(os.path.abspath(__file__))+'/../../data/ck/'
def lesen(n):
    d=gzip.decompress(open(D+n+'.bin','rb').read());L=struct.unpack('<I',d[:4])[0];return json.loads(d[4:4+L]),d[4+L:]
def auf(b,o,l,w,c):
    a=np.frombuffer(b[o:o+l],np.uint8).reshape(w,-1);v=sum(a[i].astype(np.uint64)<<np.uint64(8*i) for i in range(w)).reshape(c,-1);return (np.cumsum(v,axis=1)&np.uint64((1<<(8*w))-1)).T.astype(np.int64)
def zu(a,w):
    d=np.diff(a,axis=0,prepend=np.zeros((1,)+a.shape[1:],np.int64));d=(d&((1<<(8*w))-1)).astype({1:np.uint8,2:np.uint16,4:np.uint32}[w]);return d.T.reshape(-1).view(np.uint8).reshape(-1,w).T.tobytes()
def flick(n,f):
    J,b=lesen(n);T=[];o=0;z=0
    def put(x):
        nonlocal o;r=[o,len(x)];T.append(x);o+=len(x);return r
    N=[]
    for g in J['g']:
        P=auf(b,*g['p'][0],2,4);C=auf(b,*g['p'][2],1,g['p'][2][1]//g['n']);I=auf(b,*g['p'][3],4,1).reshape(-1,3);O=[J['obj'][k]['n'] if k<len(J['obj']) else '' for k in P[:,3]] if f.__code__.co_argcount>4 else None;X=P[:,:3]/65535*J['ext']+np.array(J['min'])
        r=f(g,X,C,I,O) if O is not None else f(g,X,C,I)
        if r is not None and not r.all():
            z+=int((~r).sum());k=np.cumsum(np.r_[0,r]);g['r']=[[a,int(k[s]),int(k[s+c]-k[s])] for a,s,c in g['r'] if k[s+c]>k[s]];I=I[r];g['i']=int(I.size)
        if not len(I):continue
        g['p']=[put(b[g['p'][0][0]:sum(g['p'][0])]),put(b[g['p'][1][0]:sum(g['p'][1])]),put(zu(C,1)),put(zu(I.reshape(-1,1),4))];N.append(g)
    J['g']=N
    for q in('tex','fonts','extra'):
        for k,t in J.get(q,{}).items():t[0],t[1]=put(b[t[0]:t[0]+t[1]])
    h=json.dumps(J,separators=(',',':'),ensure_ascii=False).encode();open(D+n+'.bin','wb').write(deflate.gzip_compress(struct.pack('<I',len(h))+h+b''.join(T),12));print(n,'Dreiecke weg',z)
kasten=lambda X,I,a,b:((X[I].mean(1)>np.array(a))&(X[I].mean(1)<np.array(b))).all(1)
def c172(g,X,C,I):# Scheibe: der graue Schleier in den Ecken war viermal zu stark
    if g['t']=='glass-alpha.png':C[:,7]=26
    elif g['a'] and g['t']=='':C[:,7]=np.where(C[:,7]==18,8,C[:,7])
def a380(g,X,C,I):# orange Platte unter dem Overhead
    if g['t']=='cockpit_4.png' and g['a']:return np.zeros(len(I),bool)
def a350(g,X,C,I):# braune Platte unter dem Overhead
    if g['t']=='cockpit.png' and g['a']:return ~kasten(X,I,(-.2,2.44,2.5),(.2,2.52,2.68))
def pc12(g,X,C,I):# kurzer schwarzer Strich auf dem vorderen Fensterpfosten
    if g['t']=='' and not g['a']:return ~(kasten(X,I,(-.64,.445,-3.76),(-.60,.475,-3.60))|kasten(X,I,(.60,.445,-3.76),(.64,.475,-3.60)))
def b748(g,X,C,I,O):# leeres weisses Blatt auf den Steuerhörnern
    O=np.array(O);return ~np.isin(O[I[:,0]],['left_chart','right_chart'])
if __name__=='__main__':
    for n in sys.argv[1:] or ['c172','a380','a350','pc12','b748']:flick(n,globals()[n])
