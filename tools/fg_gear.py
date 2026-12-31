# Fahrwerke aus den FlightGear-Modellen -> js/fahrwerk.js (15.28, Arbeitsliste 28z)
# Aufruf: python3 tools/fg_gear.py <Ordner mit den FGMEMBERS-Klonen>
# Beine, Streben und Drehpunkte (Animationen aus den XML-Dateien) der linken Seite; rechts wird im Spiel gespiegelt. Klappen stecken schon in js/*fg.js.
# FG-Rahmen: x nach hinten, y rechts, z oben; AC3D-Datei: (x, z, -y); Spiel: X = y - XOFF, Y = z - YC, Z = x - ZOFF
import sys,os,json,base64,struct,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from fg_hac import parse
R=sys.argv[1]
def ac(f):
    O,_=parse(os.path.join(R,f));D={}
    for o in O:
        if not o['tri']:continue
        p='/'.join(str(x) for x in o['path'][1:]) or str(o['name']);k=p;n=2
        while k in D:k='%s#%d'%(p,n);n+=1
        D[k]=o
    return D
class Src:
    def __init__(s,f,off=(0,0,0),pitch=0):s.D=ac(f);s.off=off
OUT={}
def build(key,frame,S,legs):
    XO,ZO,YC=frame
    G=lambda p:[round(p[1]-XO,4),round(p[2]-YC,4),round(p[0]-ZO,4)]      # FG-Punkt -> Spiel
    V=lambda p:[round(p[1],5),round(p[2],5),round(p[0],5)]                # FG-Richtung -> Spiel
    meshes=[];idx={}
    def mesh(sel,off,mat):
        P=[];vm={};I=[];cr=40
        for D,names in sel:
            for n in names:
                o=D[n];cr=max(cr,o['crease'])
                for t in o['tri']:
                    for r in t[:3]:
                        v=o['v'][r[0]];q=(v[0]+off[0],-v[2]+off[1],v[1]+off[2]);g=G(q);k=tuple(round(c,3) for c in g)
                        if k not in vm:vm[k]=len(P);P.append(g)
                        I.append(vm[k])
        J=[]
        for k in range(0,len(I),3):
            if len({I[k],I[k+1],I[k+2]})==3:J+=I[k:k+3]
        mn=[min(p[k] for p in P) for k in range(3)];mx=[max(p[k] for p in P) for k in range(3)]
        q=[int(round((c-a)/((b-a) or 1)*65535)) for p in P for c,a,b in zip(p,mn,mx)]
        meshes.append({'m':mat,'b':[round(c,4) for c in mn+mx],'p':base64.b64encode(struct.pack('<%dH'%len(q),*q)).decode(),'i':base64.b64encode(struct.pack('<%dH'%len(J),*J)).decode(),'cr':cr});return len(meshes)-1
    def find(pats,D):
        r=[n for p in pats for n in D if re.search(p,n)]
        assert r,(key,pats);return list(dict.fromkeys(r))
    LG=[]
    for L in legs:
        s=S[L['s']];off=s.off;A=lambda p,o=off:G([p[0]+o[0],p[1]+o[1],p[2]+o[2]])
        g={'id':L['id'],'c':A(L['c'],(0,0,0) if L.get('abs') else off),'a':V(L['a']),'d':L['d'],'up':[],'lo':[],'bg':[],'arms':[]}
        for part in ('up','st','lo','bg'):
            for mat,pats in L.get(part,{}).items():g.setdefault(part,[]).append(mesh([(s.D,find(pats,s.D))],off,mat))
        g['ax']=[A(p) for p in L['ax']]
        if 'bc' in L:g['bc']=A(L['bc']);g['bt']=L.get('bt',0)
        if 'sl' in L:g['sl']=V(L['sl'])
        if 'oa' in L:g['oa']=V(L['oa'])
        for pats,mat,chain,*par in L.get('arms',[]):  # par: 'w' = am Rumpf statt am Bein, 'b' = am Radträger
            g['arms'].append({'m':mesh([(s.D,find(pats,s.D))],off,mat),'ch':[[A(c),V(a),d] for c,a,d in chain],**({'p':par[0]} if par else {})})
        for k in ('bz','stow','oz'):
            if k in L:g[k]=L[k]
        LG.append(g)
    OUT[key]={'mesh':meshes,'legs':LG};print(key,'Netze',len(meshes),'Dreiecke',sum(len(base64.b64decode(m['i']))//6 for m in meshes))
def axis(a,b):
    d=[b[i]-a[i] for i in range(3)];l=sum(x*x for x in d)**.5;return (a,[x/l for x in d])
def bb(D,n):V=D[n]['v'];return [((min(v[k] for v in V)+max(v[k] for v in V))/2) for k in range(3)]
def ctr(s,pat):  # Mitte eines Netzes im FG-Rahmen der Quelle (ohne Versatz)
    n=[k for k in s.D if re.search(pat,k)][0];c=bb(s.D,n);return (c[0],-c[2],c[1])
# ---------- A320-Familie ----------
L=Src('A320-family/Models/LandingGears/a320.mlg.left.ac',(20.3180764,-3.795,-3.9469424));N=Src('A320-family/Models/LandingGears/a320.nlg.ac',(7.83,0,-1.8306008))
p0,a0=axis((-1.1054902,0.0075,2.7435568),(-0.2681111,-0.0129338,2.8588708));p1,a1=axis((-0.3569210,0.1076174,1.2222185),(-0.2671443,0.1992673,1.2244419));p2,a2=axis((-0.884,0.836,1.968),(-1.024,0.693,1.965))
build('a32n',(0,0,-0.1),{'L':L,'N':N},[
 {'id':'L','s':'L','c':p0,'a':a0,'d':80.5,'up':{'s':['^FITTING']},'lo':{'c':['^OLEO'],'d':['^ACTUTATOR']},'oa':(-0.165,0,1.196),'ax':[(0,0,0)],
  'arms':[(['^D_STRUCT.L'],'s',[(p1,a1,45)]),(['^D_STRUCT.U'],'s',[(p1,a1,45),(p2,a2,180)]),(['^LINKS.01'],'d',[]),(['^LINKS.02'],'dl',[])]},
 {'id':'N','s':'N','c':(0,0,0),'a':(0,1,0),'d':92,'up':{'s':['^FITTING','^LINK.FIT'],'d':['^ACUTATOR']},'lo':{'c':['^OLEO'],'s':['^AXLE']},'oa':(0.151,0,0.958),'ax':[(-0.3061469,0,-1.9329357)],
  'arms':[(['^D_STRUCT.L'],'s',[((-0.335,0,-0.75),(0,1,0),45)]),(['^D_STRUCT.U'],'s0',[((-0.67,0,-0.21),(0,1,0),-47)]),(['^LINK.01'],'d',[]),(['^LINK.02'],'dl',[])]}])
# ---------- A340-300 (auch A330neo, A340-600) ----------
S=Src('A340-313X/Models/A340-313X.ac')
w=lambda g,i:ctr(S,'^'+g+'/_LightGr_?\\.'+i) if 0 else None
build('a343',(0.12,-0.535,0),{'S':S},[
 {'id':'L','s':'S','c':(6.407,-5.616,-1.262),'a':(1,0,0),'d':80,'up':{'s':['^left_gear/Mesh34'],'d':['^left_gear/Mesh32','^left_gear/Mesh35']},'lo':{'d':['^left_gear/Mesh31','^left_gear/Mesh33']},'bg':{'s':['^left_gear/Mesh36']},
  'ax':[ctr(S,'^left_gear/_Black_.005')[:1]+(-5.535,)+ctr(S,'^left_gear/_Black_.005')[2:],ctr(S,'^left_gear/_Black_.008')[:1]+(-5.535,)+ctr(S,'^left_gear/_Black_.008')[2:]],'bc':(-1.01,-5.535,-4.29),'bt':0},
 {'id':'C','s':'S','c':(1.0,0,-2.8),'a':(0,1,0),'d':105,'up':{'s':['^mid_gear/Mesh54'],'d':['^mid_gear/Mesh55']},'lo':{'d':['^mid_gear/Mesh53']},'ax':[(0.585,0,-4.315)]},
 {'id':'N','s':'S','c':(-26.19,0,-2.24),'a':(0,1,0),'d':105,'up':{'s':['^nose_gear/Mesh15','^nose_gear/Mesh14'],'d':['^nose_gear/Mesh11']},'lo':{'c':['^nose_gear/Mesh0'],'d':['^nose_gear/Mesh10']},'ax':[(-26.2,0,-4.115)],'arms':[(['^nose_gear/Mesh13'],'s',[])]}])
# ---------- A350-900 ----------
S=Src('A350XWB/Models/A350XWB-900.ac')
ch=lambda *a:[(p,d,g) for (p,d),g in a];a1=axis((33.1828,-5.1235,-2.0408),(33.0356,-5.1741,-2.0535));a2=axis((32.8268,-4.2673,-1.3538),(32.6819,-4.3177,-1.3618));a3=axis((33.4534,-5.1741,-2.0535),(33.3061,-5.1235,-2.0408));a4=axis((33.8074,-4.3187,-1.3585),(33.6620,-4.2695,-1.3510));a5=axis((32.7679,-4.1863,-1.3409),(32.6622,-4.2181,-1.3267));a6=axis((33.8310,-4.2534,-1.3188),(33.7307,-4.2103,-1.3403))
A350F=(0,float(os.environ.get('A350ZOFF','27.6')),float(os.environ.get('A350YC','1.5355')))
import ast
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fg_a350.py')).read();m=re.search(r'YC\s*=\s*([-\d.]+)',src);A350F=(0,0.0913+33.51,float(m.group(1)));print('A350',A350F)
lz=ctr(S,'^tyres.left.front')[2]
build('a350',A350F,{'S':S},[
 {'id':'L','s':'S','c':(33.0524,-5.3736,-0.1759),'a':(1,0,0),'d':81.8,'up':{'s':['^left.strut.up'],'d':['^left.scissor.up'],'w':['^left.main.door$']},'lo':{'c':['^left.strut.low.2'],'d':['^left.scissor.down']},'bg':{'s':['^left.strut.low$']},
  'ax':[ctr(S,'^tyres.left.front'),ctr(S,'^tyres.left.back')],'bc':(33.46,ctr(S,'^tyres.left.front')[1],lz),'bt':0,
  'arms':[(['^left.arm1'],'s',ch((a1,-60))),(['^left.arm2'],'s',ch((a1,-60),(a2,180))),(['^left.arm5'],'d',ch((a1,-60),(a5,-60))),(['^left.arm3'],'s',ch((a3,-60))),(['^left.arm4'],'s',ch((a3,-60),(a4,180))),(['^left.arm6'],'d',ch((a3,-60),(a6,-60)))]},
 {'id':'N','s':'S','c':(4.6730,0,-0.7445),'a':(0,1,0),'d':100,'up':{'s':['^front.strut.high'],'c':['^lamp_chrome'],'l':['^lamps'],'d':['^nose.scissor.up']},'lo':{'s':['^front.strut.low'],'d':['^nose.scissor.down']},'ax':[ctr(S,'^tyres$')],
  'arms':[(['^nose.arm1'],'s',[((4.3789,0,-2.0813),(0,-1,0),150)])]}])
# ---------- 747-8 ----------
S=Src('747-8i/Models/747-8i_gear.ac');g4=((2.099,-5.532,-3.937),(1,0,0),40)
build('b748',(0,4.35,0.79),{'S':S},[
 {'id':'L','s':'S','c':(2.095,-5.51,-0.974),'a':(1,0,0),'d':86,'up':{'s':['wlg_left_main_1'],'d':['^wlg_left_poly2']},'lo':{'d':['^wlg_left_poly1']},'bg':{'s':['wlg_left_main_0']},'ax':[ctr(S,'^wlg.lf'),ctr(S,'^wlg.lr')],'bc':(2.085,-5.515,-5.02),'bt':0,
  'arms':[(['^wlg_left_lower'],'s',[g4]),(['^wlg_left_support'],'d',[g4,((2.099,-4.373,-2.767),(1,0,0),-135)]),(['^wlg_left_upper'],'s',[g4,((2.099,-4.360,-2.760),(1,0,0),-150)])]},
 {'id':'B','s':'S','c':(5.473,-1.892,-1.004),'a':(0,1,0),'d':90,'up':{'s':['^blg_left_main','^blg_left_strut'],'d':['^blg_left_poly2']},'lo':{'d':['^blg_left_poly1']},'ax':[ctr(S,'^blg.lf'),ctr(S,'^blg.lr')],'bc':(5.46,-1.905,-5.02),'bt':0},
 {'id':'N','s':'S','c':(-26.1012,0,-2),'a':(0,1,0),'d':115,'up':{'s':['GearNoseMainStrutColl','GearNoseMainStrutCyli','/Mesh20','/Mesh22','/Mesh25','^Plane'],'d':['GearNoseTorqueLin.002']},'lo':{'c':['GearNoseMainStrutPist'],'d':['GearNoseTorqueLin.003']},'ax':[ctr(S,'GearNoseWheels_0')]}])
# ---------- A380 ----------
S=Src('A380-omega/Models/a380.ac')
build('a380',(0,43.65,6.45),{'S':S},[
 {'id':'L','s':'S','c':(39.9,-5.67,3.54),'a':(1,0,0),'d':85,'up':{'s':['^RGear$'],'d':['^LeftGearCompressor2']},'lo':{'c':['^LeftGearCompressor$'],'d':['^LeftGearCompressor1']},'bg':{'s':['^LeftGearBaseRod']},'ax':[ctr(S,'^LeftWheelFront'),ctr(S,'^LeftWheelBack')],'bc':(40.3448,-5.53,-0.0855),'bt':-20,
  'arms':[(['^leftgear.hyd1'],'s',[((40.2,-5.44,1.776),(-1,0,0),130)])]},
 {'id':'B','s':'S','c':(43.0,-2.65,2.6),'a':(0,1,0),'d':0,'sl':(0.81,0,2.7),'up':{'s':['^L2Gear$'],'d':['^L2GearCompressor2']},'lo':{'c':['^L2GearCompressor$'],'d':['^L2GearCompressor1']},'bg':{'s':['^L2GearBaseRod']},'ax':[ctr(S,'^LeftWheel2Front'),ctr(S,'^LeftWheel2Mid'),ctr(S,'^LeftWheel2Back')],'bc':(43.4995,-2.655,0.4713),'bt':15},
 {'id':'N','s':'S','c':(12.64,0,2.96),'a':(0,1,0),'d':105,'up':{'s':['^NGear$']},'lo':{'s':['^NGearStrut']},'ax':[ctr(S,'^NoseWheel')]}])
# ---------- PC-12 (Titlis) ----------
X=(1,0,0);Y=(0,1,0);S=Src('PC-12/Models/pc12.ac')
build('pc12',(0,0,-0.413),{'S':S},[
 {'id':'L','s':'S','c':(-1.22521,-2.24719,-0.93207),'a':X,'d':85,'lo':{'s':['^axeG$']},'ax':[ctr(S,'^roueG$')],'stow':1},
 {'id':'N','s':'S','c':(-4.56854,0,-1.00775),'a':Y,'d':-105,'lo':{'s':['^axeA$']},'ax':[ctr(S,'^roueA$')]}])
# ---------- CL-415 (Feuervogel): Parallelogramm, das Rad bleibt beim Hochfahren aufrecht und liegt aussen in der Rumpfseite ----------
S=Src('Bombardier-415/Models/cl415.ac');P1=(-1.078,-1.118,-3.190);P2=(-1.078,-1.079,-2.688);H=(-1.113,-1.945,-3.092)
build('cl415',(0,-2.21,-2.31),{'S':S},[
 {'id':'L','s':'S','c':P2,'a':X,'d':-113,'up':{'s':['^parapG2$']},'bg':{'s':['^axeG1$','^axeG2$']},'ax':[ctr(S,'^roueG$')],'bc':H,'bz':113,'stow':1,
  'arms':[(['^parapG1$'],'s',[(P1,X,-113)],'w'),(['^axeG3$'],'c',[(H,X,-148)],'b'),(['^axeG4$'],'s',[((-1.113,-1.110,-1.734),X,31)],'w')]},
 {'id':'N','s':'S','c':(-8.260,0,-3.081),'a':Y,'d':-75,'lo':{'s':['^axeA$']},'ax':[ctr(S,'^roueA$')]}])
# ---------- 777-300ER (L-777): Dreiachs-Drehgestell ----------
S=Src('777/Models/777-300ER.ac');M=(-1,0,0);k1=((6.398,-5.400,-3.248),M,-60);k2=((6.413,-5.472,-2.377),M,-95)
build('b777',(0,5.835,0),{'S':S},[
 {'id':'L','s':'S','c':(6.407,-5.616,-1.262),'a':X,'d':80,'up':{'s':['^Lgear$'],'d':['^Lgear.tubing','^LUsupport','^LUdamper']},'lo':{'c':['^Lstrut$'],'d':['^LBsupport','^LBdamper']},'bg':{'s':['^Laxle$']},
  'ax':[ctr(S,'^LHwheel.1'),ctr(S,'^LHwheel.2'),ctr(S,'^LHwheel.3')],'bc':(6.407,-5.616,-5.101),'bt':13,
  'arms':[(['^Llockbrace$'],'s',[k1]),(['^Llockbrace.1'],'s',[k1,((6.433,-4.239,-2.571),M,175)]),(['^Llbrace$'],'s',[k2]),(['^Llbrace1'],'s',[k2,((6.423,-4.894,-2.456),M,170)])]},
 {'id':'N','s':'S','c':(-24.5221,0,-2.347),'a':Y,'d':105,'up':{'s':['^FrtGear$'],'d':['^FrtGear.lines']},'lo':{'c':['^FrtStrut'],'d':['^FUdamper','^FLdamper']},'ax':[ctr(S,'^FrtWheel')]}])
# ---------- 787-9 (L-787): Vorlage 787-8, Bug 3,05 m nach vorn ----------
S=Src('787-8/Models/787-8.ac');NS=Src('787-8/Models/787-8.ac',(-3.05,0,0));h1=((1.98,-4.6150,-1.5313),X,50)
build('b789',(0,2.045,1.38),{'S':S,'N':NS},[
 {'id':'L','s':'S','c':(1.7,-4.8453,0.2870),'a':X,'d':76,'up':{'s':['^LeftGear/RGear$'],'d':['^LeftGear/LeftGearCompressor2'],'w':['^LeftGear/Mesh.328','^LeftGear/Mesh.395']},'lo':{'c':['^LeftGear/LeftGearCompressor$'],'d':['^LeftGear/LeftGearCompressor1']},'bg':{'s':['^LeftGear/LeftGearBaseRod']},
  'ax':[ctr(S,'LeftWheelFront'),ctr(S,'LeftWheelBack')],'bc':(2.1374,ctr(S,'LeftWheelFront')[1],-3.4862),'bt':12,
  'arms':[(['^LeftGear/leftgear.hyd1'],'s',[h1]),(['^LeftGear/leftgear.hyd2'],'s',[h1,((1.95,-3.7611,-0.7493),X,-170)])]},
 {'id':'N','s':'N','c':(-20.48,0,-1.063),'a':Y,'d':100,'up':{'s':['^NoseGear/NGear$']},'lo':{'s':['^NoseGear/NGearStrut']},'ax':[ctr(NS,'NoseWheel')]}])
s=json.dumps(OUT,separators=(',',':'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','fahrwerk.js'),'w').write('''// Fahrwerke (Beine, Streben, Drehpunkte) aus den FlightGear-Modellen A320-family, A340-313X, A350XWB, 747-8i, A380-omega, PC-12, Bombardier-415, 777, 787-8 (FGMEMBERS, GPL v2 – Autoren und Lizenzen
// wie bei den Aussenhäuten: LICENSE-FLIGHTGEAR.txt). Umgerechnet mit tools/fg_gear.py (Spielkoordinaten, 16 Bit je Netz, nur linke Seite).
export const GEARFG=%s;
'''%s);print('kB',len(s)//1000)
