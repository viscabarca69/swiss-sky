# FlightGear-Modell (AC3D) -> js/<name>fg.js für das Spiel (allgemeine Fassung von fg_a350.py)
# Aufruf: python3 tools/fg_model.py a343 <A340-313X.ac>
# Teile je Art: skin (Lackierung per Abwicklung), win, glass, mask, grey, inner, wing, stab, fin, rud, elev, ail, flap, spoil
import sys,json,base64,struct,math,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from fg_ac import parse
CFG={
 # A380-800 aus FGMEMBERS/A380-omega (GPL v2 seit 2015, Aussenmodell «Ampere.K, I.Cunningham, F.Dalvi, S.Hamilton»); x längs (Nase 7,3), +z = links, Mitte y 6,45
 # Fenster und Türen gibt es im Modell nur als Textur → Fenster kommen vom Spiel (auf die Haut projiziert, C.fgWin)
 'a380':{'var':'A380FG','file':'a380fg.js','src':'FlightGear A380-omega (FGMEMBERS, Ampere.K, I.Cunningham, F.Dalvi, S.Hamilton, N.Muraleedharan), GPL v2','lic':'LICENSE-A380FG.txt',
  'XOFF':0.0,'ZOFF':43.65,'YC':6.45,'L':72.7,'skinCrease':60,
  'YCP':[(0,-1.73),(1,-1.58),(2,-1.28),(3,-0.95),(4,-0.78),(5,-0.54),(7,-0.1),(9,0),(46,0),(50,0.2),(56,0.64),(60,0.85),(64,1.08),(68,1.47),(70.5,1.7),(72.7,1.8)],
  'K':{'skin':['fuselage_','bodyfairing','bathtub','gear_cover_m_l','gear_cover_m_r']+['gear_cover_r_%s%d'%(s,i) for s in 'lr' for i in (1,2,3)]+['nosegrdoor_%s'%k for k in ('fl','fr','rl','rr')],
       'glass':['windscreen'],'inner':['gearbayL','gearbayR'],'grey':['extras'],
       'wgdoor':['door1B','door2B','door3B','door4B','door1B#2','door2B#2','door3B#2','door4B#2'],
       'wing':['Box01','tipL','tipR','winglet.l','winglet.r']+['%s%s.00%d'%(a,s,i) for a in ('wingseg','leading','trailing') for s in 'LR' for i in range(1,5)]+['slat0%d'%i for i in range(1,7)]+['FTF/M0%d'%i for i in range(1,10)]+['FTF/M010']+['FTF/S0%d'%i for i in range(1,7)],
       'stab':['stabilizer','leading','tips'],'fin':['vstab'],'rud':[('rudder',['lowerrudder','upperrudder'])],
       'elev':[('elevL',['elev1','elev2']),('elevR',['elev3','elev4'])],'ail':[('ailL',['aileron01','aileron02','aileron03']),('ailR',['aileron04','aileron05','aileron06'])],
       'flap':['flap0%d'%i for i in range(1,7)],'spoil':['spoiler%02d'%i for i in range(1,17)]},
  'rig':{'fin':'vstab','rud':'rudder','elev':['elevR','elevL'],'ail':['ailR','ailL'],'flaps':[['flap04','flap03'],['flap05','flap02'],['flap06','flap01']],
         'spoil':['spoiler%02d'%i for i in list(range(9,17))+list(range(1,9))],'ndoor':['nosegrdoor_rl','nosegrdoor_rr']}},
 # 747-8i aus FGMEMBERS/747-8i (GPL v2, «John Williams, Grupo FGBr»); x längs (Nase −33,9), +z = links, Hauptdeck-Mitte y 0,79
 'b748':{'var':'B748FG','file':'b748fg.js','src':'FlightGear 747-8i (FGMEMBERS, John Williams, Grupo FGBr), GPL v2','lic':'LICENSE-B748FG.txt',
  'XOFF':0.0,'ZOFF':4.35,'YC':0.79,'L':76.5,'innerShrink':0.94,'skinCrease':60,
  'YCP':[(0,-0.4),(3,-0.36),(5,-0.2),(8,0),(46,0),(50,0.02),(53,0.2),(56,0.51),(59,0.78),(62,1.08),(66,1.5),(70,1.95),(74,2.44),(76.5,2.7)],
  'K':{'skin':['fuselage_1','fuselage_1#2','nosecone','cargodoor1']+['FLG_%s%s_%s'%(a,b,c) for a in 'FMR' for b in 'LR' for c in ('in','out')]+['NLG_%s_%s'%(a,b) for a in 'LR' for b in ('lg','sm')],
       'win':['cabinwindows'],'inner':['fuselage_in','fuselage_in#2','fuselage_in#3','fuselage_in#4'],
       'grey':['antenna2','antenna3','antenna_bot','VHFantenna','satcom','exhaust_apu'],
       'wing':['wing','wing#2','wing#3','wing_L','wing_R','slat','aileron_int_L','aileron_int_R']+['slat_0%d_%s'%(i,s) for i in (1,2,3) for s in 'LR']+['flap_compart_%s%s_%d'%(a,b,i) for a in 'LR' for b in 'BF' for i in range(1,5)],
       'stab':['hstab_L','hstab_R'],'fin':['vstab'],'rud':['rudder_1'],'elev':['elevator_left','elevator_right'],'ail':['aileron_L','aileron_R'],
       'flap':['doubleflaps_1_L','doubleflaps_1_R','doubleflaps_2_L','doubleflaps_2_R','external_flap_L','external_flap_R'],
       'spoil':['speedbrake_%d_%s'%(i,s) for i in range(1,7) for s in 'LR']},
  'rig':{'fin':'vstab','rud':'rudder_1','elev':['elevator_right','elevator_left'],'ail':['aileron_R','aileron_L'],
         'flaps':[['doubleflaps_1_R','doubleflaps_1_L'],['doubleflaps_2_R','doubleflaps_2_L'],['external_flap_R','external_flap_L']],
         'spoil':['speedbrake_%d_%s'%(i,s) for s in 'RL' for i in range(1,7)],'ndoor':['NLG_L_sm','NLG_R_sm']}},
 # A340-300 aus FGMEMBERS/A340-313X (GPL v2, Autoren «Liam Gathercole, Andino»); x längs (Nase -32,42), +z = links
 'a343':{'var':'A343FG','file':'a343fg.js','src':'FlightGear A340-313X (FGMEMBERS, Liam Gathercole, Andino), GPL v2',
  'XOFF':0.12,'ZOFF':-0.535,'YC':0.0,'L':63.77,
  'YCP':[(0,-0.36),(1,-0.3),(1.6,-0.12),(2.6,0),(44,0),(46,0.08),(48,0.26),(50,0.44),(52,0.68),(54,0.89),(56,1.17),(58,1.47),(60,1.75),(62,1.96),(63.8,2.1)],
  'K':{'skin':['Fuselage.001','Belly','Cargo1','Cargo2','Cargo3']+['Door%s%d'%(s,i) for s in 'LR' for i in range(1,5)]+
           ['GearCAftDoorL','GearCAftDoorR','GearCDoorC','GearCFwdDoorL','GearCFwdDoorR','GearLDoor','GearRDoor','GearMainWellFrame',
            'GearNAftDoorL','GearNAftDoorR','GearNDoorC','GearNFwdDoorL','GearNFwdDoorR'],
       'win':['Windows'],'glass':['CockpitWindows'],'inner':['GearMainWell','GearNWell'],
       'wing':['Wings.001','Wingbox','wingletl','wingletr','FairingPylons']+['Slat%s%d'%(s,i) for s in 'LR' for i in range(1,8)]+['Fairing%s%d'%(s,i) for s in 'LR' for i in range(1,5)],
       'stab':['Hstabs','HstabEdges'],'fin':['Vstab.001'],'rud':['Rudder'],'elev':['ElevatorL','ElevatorR'],
       'ail':[('AileronL',['AileronL1','AileronL2']),('AileronR',['AileronR1','AileronR2'])],
       'flap':['FlapL1','FlapL2','FlapR1','FlapR2'],'spoil':['Spoiler%s%d'%(s,i) for s in 'LR' for i in range(1,7)]},
  # Bewegliche Teile: R = +x (rechte Seite im Spiel)
  'rig':{'fin':'Vstab.001','rud':'Rudder','elev':['ElevatorR','ElevatorL'],'ail':['AileronR','AileronL'],'flaps':[['FlapR1','FlapL1'],['FlapR2','FlapL2']],
         'spoil':['Spoiler%s%d'%(s,i) for s in 'RL' for i in range(1,7)],'ndoor':['GearNAftDoorL','GearNAftDoorR','GearCAftDoorL','GearCAftDoorR']}},
}
name=sys.argv[1];C=CFG[name];O,_=parse(sys.argv[2]);D={}
for o in O:  # doppelte Namen (z. B. mehrere «wing») als name#2, name#3 …
    if not o['tri']:continue
    n=o['name'];k=2
    while n in D:n='%s#%d'%(o['name'],k);k+=1
    D[n]=o
L=C['L']
def gx(v):x,y,z=v;return(-z-C['XOFF'],y-C['YC'],x-C['ZOFF'])
YCP=C['YCP']
def yc(z):
    d=z+L/2
    if d<=YCP[0][0]:return YCP[0][1]
    for (a,ya),(b,yb) in zip(YCP,YCP[1:]):
        if d<=b:t=(d-a)/(b-a);return ya*(1-t)+yb*t
    return YCP[-1][1]
NY=int(L)+6
out={'yc':[round(yc(i-L/2),3) for i in range(NY)],'L':L,'src':C['src'],'rig':C['rig'],'parts':[]}
for kind,names in C['K'].items():
    if kind=='wgdoor':kind='wing'  # Flügelfahrwerks-Klappen (im Modell «doorNB»): wie Flügel
    for ent in names:
        nm,srcs=(ent if isinstance(ent,tuple) else (ent,[ent]))
        vmap={};P=[];U=[];I=[];cr=30
        for sn in srcs:
            o=D[sn];cr=o['crease']
            for tri in o['tri']:
                pts=[gx(o['v'][r[0]]) for r in tri[:3]]
                if kind=='inner' and C.get('innerShrink'):f=C['innerShrink'];pts=[(x*f,yc(z)+(y-yc(z))*f,z) for (x,y,z) in pts]  # Innenhülle liegt sonst auf der Haut (Flimmern)
                if kind=='skin':
                    uv=[[(z+L/2)/L,(math.atan2(x,y-yc(z))/(2*math.pi))%1.0] for (x,y,z) in pts]
                else:uv=[[0,0]]*3
                for p,q in zip(pts,uv):
                    key=(round(p[0],3),round(p[1],3),round(p[2],3)) if kind=='skin' else (round(p[0],4),round(p[1],4),round(p[2],4))
                    if key not in vmap:vmap[key]=len(P);P.append(p);U.append(q)
                    I.append(vmap[key])
        mn=[min(p[k] for p in P) for k in range(3)];mx=[max(p[k] for p in P) for k in range(3)]
        q=[(c-a)/((b-a) or 1)*65535 for p in P for c,a,b in zip(p,mn,mx)]
        rec={'n':nm,'k':kind,'b':[round(c,4) for c in mn+mx],'p':base64.b64encode(struct.pack('<%dH'%len(q),*[int(round(c)) for c in q])).decode(),
             'i':base64.b64encode(struct.pack('<%dH'%len(I),*I)).decode(),'cr':(C.get('skinCrease',cr) if kind=='skin' else cr)}
        if kind=='skin':rec['u']=base64.b64encode(struct.pack('<%dH'%(2*len(U)),*[int(round(min(1.5,max(0,c))/1.5*65535)) for uv in U for c in uv])).decode()
        out['parts'].append(rec)
s=json.dumps(out,separators=(',',':'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js',C['file']),'w').write(
  '// Aussenhaut aus dem FlightGear-Modell: %s – siehe %s.\n// Umgerechnet mit tools/fg_model.py %s (Spielkoordinaten, Positionen 16 Bit je Teil).\nexport const %s=%s;\n'%(C['src'],C.get('lic','LICENSE-A340FG.txt'),name,C['var'],s))
print('Teile',len(out['parts']),'kB',len(s)//1000)
