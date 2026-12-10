# FlightGear A350XWB-900 (GPL v2, FGMEMBERS/A350XWB, Autor «vezza») -> js/a350fg.js
import sys,json,base64,struct,math,collections
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from fg_ac import parse
O,_=parse(sys.argv[1] if len(sys.argv)>1 else '/tmp/fga/A350XWB/Models/A350XWB-900.ac')
D={o['name']:o for o in O}  # Aufruf: python3 tools/fg_a350.py <A350XWB-900.ac>
ZOFF=0.0913+33.51;YC=1.5355;L=67.02
def gx(v):x,y,z=v;return(-z,y-YC,x-ZOFF)
K={'skin':['Fuselage','Fuselage.003','Cube.005','Cube.006','Cube.011','doors','left.main.door.3','right.main.door.3'],'win':['cabin.windows'],'inner':['Cube.007'],'mask':['Fuselage.000'],'glass':['Windshield'],
   'grey':['Cube.009','Cube.013','sensors','sensors.001','sensors.002','Cube.008','Cube.010','Cube.012'],
   'wing':['wing.left.1','wing.left.2','wing.left.3','wing.right.1','wing.right.2','wing.right.3','winglet.left','winglet.right','slat1','slat1.part2','slat2','slat3','slat4','slat4.part2'],
   'stab':['hstab','hstab.003','left.main.door.2','right.main.door.2','right.main.door.001','right.main.door.004'],'fin':['rudderfront'],'rud':['rudder'],'elev':['elevator.1','elevator.2'],'ail':['aileron1','aileron2'],
   'flap':['flap%d'%i for i in range(1,11)],'spoil':['sb%d'%i for i in range(1,15)],
   'nac':['Nacelle','Engine.000','Engine.001'],'fan':['fan_eng1','fan_eng2','fan2_eng1','fan2_eng2','cone_eng1','cone_eng2'],
   'core':['Cube.030','engine_chrome','eng.reverser','Cube.004']}
# Rumpfmitte je Station (für die Lackierungs-Abwicklung)
# Rumpfmitte (Abstand ab Spitze in m -> Höhe der Mitte): Nase aus vollen Ringen des Modells gemessen, Mitte 0, Heck aus den Heckzeilen
YCP=[(0,-1.48),(1.0,-1.26),(1.8,-0.99),(2.5,-0.69),(3.1,-0.44),(3.8,-0.35),(4.6,-0.28),(5.2,-0.23),(5.8,-0.17),(6.7,-0.09),(7.6,-0.04),(9.0,0),
     (46.5,0),(47.5,0.045),(48.5,0.125),(51.5,0.275),(54.5,0.49),(57.5,0.78),(59.5,0.96),(60.5,1.03),(62.5,1.12),(63.5,1.17),(64.5,1.21),(67.1,1.245)]
def yc(z):
    d=z+L/2
    if d<=YCP[0][0]:return YCP[0][1]
    for (a,ya),(b,yb) in zip(YCP,YCP[1:]):
        if d<=b:t=(d-a)/(b-a);return ya*(1-t)+yb*t
    return YCP[-1][1]
out={'yc':[round(yc(i-L/2),3) for i in range(70)],'L':L,'src':'FlightGear A350XWB (FGMEMBERS, vezza), GPL v2','parts':[]}
for kind,names in K.items():
    for nm in names:
        o=D[nm];vmap={};P=[];U=[];I=[]
        for tri in o['tri']:
            pts=[gx(o['v'][r[0]]) for r in tri[:3]]
            if kind=='skin':
                uv=[]
                for (x,y,z) in pts:
                    ph=math.atan2(x,y-yc(z));v=(ph/(2*math.pi))%1.0;uv.append([(z+L/2)/L,v])
                vs=[q[1] for q in uv]
                if max(vs)-min(vs)>0.5:
                    for q in uv:
                        if q[1]<0.5:q[1]+=1.0
            elif o['tex']=='wings.png':uv=[[min(1,max(0,r[1])),min(1,max(0,r[2]))] for r in tri[:3]]
            else:uv=[[0,0]]*3
            for p,q in zip(pts,uv):
                key=(round(p[0],3),round(p[1],3),round(p[2],3)) if kind=='skin' else (round(p[0],4),round(p[1],4),round(p[2],4),round(q[0],5),round(q[1],5))  # Haut: gleiche Lage = ein Punkt (glatte Normalen über Segmentnähte, sonst senkrechte Schattierungslinien)
                if key not in vmap:vmap[key]=len(P);P.append(p);U.append(q)
                I.append(vmap[key])
        mn=[min(p[k] for p in P) for k in range(3)];mx=[max(p[k] for p in P) for k in range(3)]
        q=[(c-a)/((b-a) or 1)*65535 for p in P for c,a,b in zip(p,mn,mx)]
        rec={'n':nm,'k':kind,'b':[round(c,4) for c in mn+mx],'p':base64.b64encode(struct.pack('<%dH'%len(q),*[int(round(c)) for c in q])).decode(),
             'i':base64.b64encode(struct.pack('<%dH'%len(I),*I)).decode(),'cr':o['crease']}
        if o['tex']=='wings.png' and kind!='skin':rec['tu']=base64.b64encode(struct.pack('<%dH'%(2*len(U)),*[int(round(c*65535)) for uv in U for c in uv])).decode()
        if kind=='skin':rec['u']=base64.b64encode(struct.pack('<%dH'%(2*len(U)),*[int(round(min(1.5,max(0,c))/1.5*65535)) for uv in U for c in uv])).decode()
        out['parts'].append(rec)
from PIL import Image;import io
src=os.path.join(os.path.dirname(sys.argv[1] if len(sys.argv)>1 else '/tmp/fga/A350XWB/Models/x'),'wings.png')
im=Image.open(src).convert('RGBA');bg=Image.new('RGBA',im.size,(205,210,216,255));bg.alpha_composite(im);bio=io.BytesIO();bg.convert('RGB').save(bio,'JPEG',quality=80,optimize=True)
out['wingTex']='data:image/jpeg;base64,'+base64.b64encode(bio.getvalue()).decode()  # Flügel-Blechfelder (ohne Marken)
s=json.dumps(out,separators=(',',':'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','a350fg.js'),'w').write('// L-350: Aussenhaut des A350-900 aus dem FlightGear-Modell A350XWB (github.com/FGMEMBERS/A350XWB, Autor «vezza»),\n// Lizenz GNU GPL v2 – siehe LICENSE-A350FG.txt. Umgerechnet mit tools/fg_a350.py (Spielkoordinaten, Positionen 16 Bit je Teil).\nexport const A350FG='+s+';\n')
print('Teile',len(out['parts']),'kB',len(s)//1000)
