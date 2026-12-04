# colcmp.py fg ours view pxm x0m x1m stepm : top/bottom (px rows) per column, aligned at nose tip
import sys,numpy as np
from PIL import Image
fg,ours,view,pxm=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]);x0,x1,st=map(float,sys.argv[5:8])
o={'side':'S','top':'T','front':'F'}[view]
A=np.array(Image.open(f'/tmp/fgs_{fg}_{view}.png').convert('L'))>128
B=np.array(Image.open(f'/tmp/o_{ours}_{o}.png').convert('L'))>128
na,nb=[np.nonzero(M.any(0))[0].min() for M in (A,B)]
for x in np.arange(x0,x1,st):
    r=[]
    for M,n in [(A,na),(B,nb)]:
        c=int(n+x*pxm)
        ys=np.nonzero(M[:,c])[0] if c<M.shape[1] else []
        r.append((round(ys.min()/pxm,2),round(ys.max()/pxm,2)) if len(ys) else None)
    print(round(x,1),'FG',r[0],'ours',r[1])
