# rowcmp.py fgname ours view(side/top) pxm x0m x1m y0px y1px step -> per row: FG left/right vs ours (m from nose, aligned images)
import sys,numpy as np
from PIL import Image
fg,ours,view,pxm=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]);x0,x1=float(sys.argv[5]),float(sys.argv[6]);ya,yb,st=int(sys.argv[7]),int(sys.argv[8]),int(sys.argv[9])
o={'side':'S','top':'T','front':'F'}[view]
A=np.array(Image.open(f'/tmp/fgs_{fg}_{view}.png').convert('L'))>128
B=np.array(Image.open(f'/tmp/o_{ours}_{o}.png').convert('L'))>128
def nose(M):
    xs=np.nonzero(M.any(0))[0];return xs.min()
na,nb=nose(A),nose(B)
for y in range(ya,yb,st):
    out=[]
    for M,n in [(A,na),(B,nb)]:
        xs=np.nonzero(M[y,int(n+x0*pxm):int(n+x1*pxm)])[0]
        out.append((round((xs.min()+x0*pxm)/pxm,2),round((xs.max()+x0*pxm)/pxm,2)) if len(xs) else None)
    print(y,'FG',out[0],'ours',out[1])
