# Querschnitte FG vs unser Modell an Stationen X (m ab Nase) -> /tmp/xsec.png
import sys,re,json,numpy as np,cv2
sys.path.insert(0,'/tmp');import acsil
def slice_mesh(P,T,ax,X):
    # P: (n,3) with longitudinal axis index ax; returns list of segments in (lat,up)
    a=P[:,ax]-X;segs=[]
    for f in T:
        da=a[f];
        if (da>0).all() or (da<0).all():continue
        pts=[]
        for i in range(3):
            j=(i+1)%3;p,q=f[i],f[j]
            if (da[i]>0)!=(da[j]>0):
                u=da[i]/(da[i]-da[j]);pts.append(P[p]+(P[q]-P[p])*u)
        if len(pts)==2:segs.append(pts)
    return segs
# FG
objs=acsil.parse('/tmp/fg/747-8i/Models/747-8i.ac',skip=re.compile('a^'))
FP=[];FT=[];off=0
for n,V,F in objs:
    if n in ('fuselage_1','nosecone','cockpitshell_0_1_1','cockpitshell_0_0'):
        FP.append(V);
        for f in F:
            f=list(f)
            for k in range(1,len(f)-1):FT.append([f[0]+off,f[k]+off,f[k+1]+off])
        off+=len(V)
FP=np.vstack(FP);FT=np.array(FT);tip=FP[:,0].min();FP[:,0]-=tip
# FG: x long, y up, z lat
FGc=0.8
D=json.load(open('/tmp/fus747.json'));OP=np.array(D['pos']).reshape(-1,3);OT=np.array(D['idx']).reshape(-1,3)
zN=OP[:,2].min();OP[:,2]-=zN
# unser Achsenmittelpunkt: bei X=45
st=[float(s) for s in sys.argv[1].split(',')] if len(sys.argv)>1 else [0.5,1,2,3,4,5,6,7,8,9,10,12,14,17,20]
def ctr(P,T,ax,lat,up,X):
    s=slice_mesh(P,T,ax,X);pts=np.array([p for sg in s for p in sg]);return (pts[:,up].max()+pts[:,up].min())/2
cF=ctr(FP,FT,0,2,1,45);cO=ctr(OP,OT,2,0,1,45);print('centers',cF,cO)
S=60;cols=5;rows=(len(st)+cols-1)//cols;W=9*S;H=10*S
img=np.zeros((rows*H,cols*W,3),np.uint8)
for k,X in enumerate(st):
    ox=(k%cols)*W+W//2;oy=(k//cols)*H+int(5.3*S)
    for P,T,ax,lat,up,c,col in [(FP,FT,0,2,1,cF,(0,0,255)),(OP,OT,2,0,1,cO,(255,255,0))]:
        for sg in slice_mesh(P,T,ax,X):
            a,b=sg;cv2.line(img,(int(ox+a[lat]*S),int(oy-(a[up]-c)*S)),(int(ox+b[lat]*S),int(oy-(b[up]-c)*S)),col,1,cv2.LINE_AA)
    cv2.putText(img,f'{X} m',(ox-W//2+8,oy-int(5*S)+20),cv2.FONT_HERSHEY_SIMPLEX,0.6,(255,255,255),1)
    cv2.line(img,(ox,oy-4*S),(ox,oy+4*S),(60,60,60),1)
cv2.imwrite('/tmp/xsec.png',img);print(img.shape)
