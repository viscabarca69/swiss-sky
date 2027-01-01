# luft_packen.py <ordner mit 13/ und 14/ (x_y.jpg)> [q13 q14] – Luftbilder ausserhalb der Flughäfen (222): Blöcke von 8 × 8 Web-Mercator-Kacheln (2048²) als AVIF
# → data/luft/<z>_<bx>_<by>.avif und js/luft_daten.js (je Block eine Maske, welche Kacheln drin sind). Quelle: SWISSIMAGE, © swisstopo (tools/luft_holen.py)
import sys,os,glob,json,io
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');D=os.path.join(W,'data/luft');Q={13:int(sys.argv[2]) if len(sys.argv)>2 else 40,14:int(sys.argv[3]) if len(sys.argv)>3 else 38}
def block(a):
    z,bx,by,T,q=a;p=f'{q}/{z}';S=[(x,y,Image.open(f'{p}/{x}_{y}.jpg').convert('RGB')) for x,y in T];m=[0,0,0]
    for _,_,im in S:
        c=im.resize((1,1),Image.BOX).getpixel((0,0));m=[m[i]+c[i]/len(S) for i in range(3)]
    A=Image.new('RGB',(2048,2048),tuple(map(int,m)));k=0
    for x,y,im in S:A.paste(im,((x-bx*8)*256,(y-by*8)*256));k|=1<<((y-by*8)*8+x-bx*8)
    f=f'{D}/{z}_{bx}_{by}.avif';A.save(f,quality=Q[z],speed=4);return z,f'{bx}_{by}',format(k,'x'),os.path.getsize(f)
if __name__=='__main__':
    os.makedirs(D,exist_ok=True)
    for f in glob.glob(D+'/*.avif'):os.remove(f)
    J=[];q=sys.argv[1]
    for z in (13,14):
        B={}
        for f in glob.glob(f'{q}/{z}/*.jpg'):
            x,y=map(int,os.path.basename(f)[:-4].split('_'));B.setdefault((x>>3,y>>3),[]).append((x,y))
        J+=[(z,*k,v,q) for k,v in B.items()]
    R={13:{},14:{}};s={13:0,14:0}
    with ProcessPoolExecutor(2) as P:
        for z,k,m,n in P.map(block,J):R[z][k]=m;s[z]+=n
    open(W+'/js/luft_daten.js','w').write('// erzeugt mit tools/luft_packen.py: Blöcke von 8 × 8 Kacheln (Web-Mercator, Zoom 13 = 13 m und 14 = 6,5 m je Bildpunkt), Maske (hex) = vorhandene Kacheln. Bilder: © swisstopo\nexport const LUFT='+json.dumps(R,separators=(',',':'))+';\n')
    print({z:(len(R[z]),round(s[z]/1e6,1)) for z in R})
