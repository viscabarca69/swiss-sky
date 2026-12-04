# FG-.ac -> Silhouetten Seite/Oben/Vorne (gleiches Raster wie ortho.py: Nasenspitze bei (ox,oy), pxm px/m)
import sys,json,re,numpy as np
sys.path.insert(0,'/tmp');import acsil
from PIL import Image
cfg=json.loads(open(sys.argv[1]).read())
objs=acsil.parse(cfg['path'],skip=re.compile('a^'))
ax=cfg.get('axes','xyz');sg=np.array(cfg.get('sign',[1,1,1]),float);sc=cfg.get('scale',1.0)
objs=[(n,np.c_[V[:,'xyz'.index(ax[0])],V[:,'xyz'.index(ax[1])],V[:,'xyz'.index(ax[2])]]*sg*sc,F) for n,V,F in objs]
inc=re.compile(cfg['inc'],re.I);exc=re.compile(cfg.get('exc','a^'),re.I)
objs=[o for o in objs if inc.search(o[0]) and not exc.search(o[0]) and len(o[1])]
A=np.vstack([V for _,V,_ in objs]);tipx=A[:,0].min()
tv=A[A[:,0]<tipx+0.12];tv=tv[np.abs(tv[:,2])<0.6];tipy=float(tv[:,1].mean())
zc=(A[:,2].max()+A[:,2].min())/2
objs=[(n,V-np.array([tipx,tipy,zc]),F) for n,V,F in objs]
pxm=cfg['pxm']
for view,(W,H,ox,oy) in cfg['views'].items():
    im=acsil.sil(objs,view,pxm,W,H,ox,oy);im.save(f"/tmp/fgs_{cfg['name']}_{view}.png")
print(json.dumps({'tip':[float(tipx),tipy],'len':float(A[:,0].max()-tipx)}))
