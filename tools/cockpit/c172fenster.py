# c172fenster.py – 16.40: Beim Vereinfachen (cksimp.mjs) haben sich die Fensterrahmen der Alpina über die Scheiben gespannt: Seitenfenster waren graue Platten. Diese Dreiecke werden in data/ck/c172.bin entartet.
import gzip,struct,json,numpy as np,cv2
F='/home/claude/dev/data/ck/c172.bin';b=bytearray(gzip.open(F).read());n=struct.unpack('<I',b[:4])[0];J=json.loads(bytes(b[4:4+n]))
base=4+n
def dec(off,cnt,c,w):
    T=cnt*c;a=np.zeros((cnt,c),np.uint32)
    for k in range(c):
        v=np.zeros(cnt,np.uint32)
        for q in range(w):v|=np.frombuffer(bytes(b[off+q*T+k*cnt:off+q*T+(k+1)*cnt]),np.uint8).astype(np.uint32)<<(8*q)
        a[:,k]=np.cumsum(v,dtype=np.uint64).astype(np.uint32)&(0xffffffff if w==4 else (1<<8*w)-1)
    return a
def enc(off,a,w):
    cnt=len(a);v=np.diff(a.astype(np.int64),prepend=0).astype(np.uint32)
    for q in range(w):b[off+q*cnt:off+(q+1)*cnt]=((v>>(8*q))&255).astype(np.uint8).tobytes()
ex,mn=J['ext'],np.array(J['min']);nm=[o['n'] if o else '' for o in J['obj']];S={}
P=[]
for g in J['g']:
    p=dec(base+g['p'][0][0],g['n'],4,2);ix=dec(base+g['p'][3][0],g['i'],1,4)[:,0];P.append((p,ix));assert ix.max()<g['n'],g['t']
    for s in('left','right'):
        i=nm.index(s+'window');q=p[p[:,3]==i]
        if len(q):S.setdefault(s,[]).append(q[:,:3]/65535*ex+mn)
ges=0
for g,(p,ix) in zip(J['g'],P):
    x=p[:,:3]/65535*ex+mn;T=ix.reshape(-1,3);ch=False
    for s in('left','right'):
        h=np.vstack(S[s])[:,[2,1]];H=cv2.convexHull((h*1000).astype(np.float32));ids=[i for i,k in enumerate(nm) if k.startswith('windowframe'+s)]
        for t in np.nonzero(np.isin(p[T[:,0],3],ids))[0]:
            a,c,d=x[T[t]][:,[2,1]];ar=abs((c-a)[0]*(d-a)[1]-(c-a)[1]*(d-a)[0])/2
            if ar<1e-6:continue
            tf=lambda z:cv2.pointPolygonTest(H,(float(z[0]*1000),float(z[1]*1000)),True)
            if tf((a+c+d)/3)>20 or max(map(tf,(a,c,d,(a+c)/2,(c+d)/2,(a+d)/2)))>30:T[t]=T[t][0];ges+=1;ch=True
    if ch:enc(base+g['p'][3][0],T.reshape(-1),4)
print('entartet',ges);open(F,'wb').write(gzip.compress(bytes(b),9,mtime=0))
