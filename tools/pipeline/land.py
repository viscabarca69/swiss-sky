"""Bodenbedeckung im Gebirge (17.2): Fels, Geröll, Gletscher, Reben, Obst, Sumpf aus swissTLMRegio (© swisstopo) als Raster 4096² (90 m) für das gemalte Bodenbild.
Aufruf: python3 tools/pipeline/land.py <Ordner Landcover> data/land.bin
Format: gzip( Zeilen mit XOR zur Zeile darüber, 1 Byte je Punkt ): 0 nichts, 1 Fels, 2 Geröll, 3 Gletscher (ab 16: Gletscher, +2 × Abstand zum Rand in Punkten), 4 Reben, 5 Obst, 6 Sumpf"""
import sys,os,time
import numpy as np,shapefile,deflate
from rasterio import features
from rasterio.transform import Affine
from shapely.geometry import shape
from shapely import transform
LAT0,LON0,KX,KZ,HALF=46.88,8.19,76090.40450499326,111132.0,185000.0;T=4096
def xz(E,N):# LV95 → Spielmeter, Felder (Umkehrung der Näherungsformel)
    y=(E-2600000)/1e6;x=(N-1200000)/1e6
    lon=2.6779094+4.728982*y+0.791484*y*x+0.1306*y*x*x-0.0436*y**3;lat=16.9023892+3.238272*x-0.270978*y*y-0.002528*x*x-0.0447*y*y*x-0.0140*x**3
    return (lon*100/36-LON0)*KX,-(lat*100/36-LAT0)*KZ
K={'Sumpf':6,'Obstanlage':5,'Reben':4,'Geroell':2,'Fels':1,'Gletscher':3}
r=shapefile.Reader(os.path.join(sys.argv[1],'swissTLMRegio_LandCover.shp'),encoding='latin1');G={k:[] for k in K};t0=time.time()
for s in r.iterShapeRecords():
    k=s.record['OBJVAL']
    if k in K:G[k].append(transform(shape(s.shape.__geo_interface__),lambda a:np.column_stack(xz(a[:,0],a[:,1]))))
px=2*HALF/T;A=Affine(px,0,-HALF,0,px,-HALF);R=np.zeros((T,T),np.uint8)
for k,c in K.items():
    m=features.rasterize(((g,1) for g in G[k]),out_shape=(T,T),transform=A,fill=0,dtype='uint8');R[m>0]=c;print(k,len(G[k]),int(m.sum()*px*px/1e6),'km²','%.0f s'%(time.time()-t0),flush=True)
from scipy import ndimage as ni
g=R==3;d=ni.gaussian_filter(np.minimum(ni.distance_transform_edt(np.pad(g,1))[1:-1,1:-1],15).astype(np.float32),0.8);R[g]=np.where(d[g]>=1.5,16+np.clip(np.round(d[g]*2),0,31),3).astype(np.uint8)# Gletscher: Abstand zum Rand in halben Punkten – daraus macht der Shader die Mittelmoränen
D=R.copy();D[1:]^=R[:-1];z=bytes(deflate.gzip_compress(D.tobytes(),12));open(sys.argv[2],'wb').write(z);print(len(z)//1024,'KB')
