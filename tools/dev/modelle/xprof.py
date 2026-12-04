import sys,json,numpy as np
sys.path.insert(0,'/tmp')
exec(open('/tmp/xsec.py').read().split('# unser Achsenmittelpunkt')[0])
rows=[]
for X in np.arange(0.1,20.01,0.25):
    r=[round(X,2)]
    for P,T,ax,lat,up,c in [(FP,FT,0,2,1,0.79),(OP,OT,2,0,1,-0.12)]:
        s=slice_mesh(P,T,ax,X);pts=np.array([p for sg in s for p in sg])
        r+= [round(pts[:,up].max()-c,3),round(pts[:,up].min()-c,3),round(np.abs(pts[:,lat]).max(),3)]
    rows.append(r)
print('X | FG top bot hw | ours top bot hw')
for r in rows: print(r)
