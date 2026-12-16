# FlightGear-Modell (AC3D) -> js/<name>fg.js für das Spiel (allgemeine Fassung von fg_a350.py)
# Aufruf: python3 tools/fg_model.py a343 <A340-313X.ac>
# Teile je Art: skin (Lackierung per Abwicklung), win, glass, mask, grey, inner, wing, stab, fin, rud, elev, ail, flap, spoil
import sys,json,base64,struct,math,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from fg_ac import parse
CFG={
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
name=sys.argv[1];C=CFG[name];O,_=parse(sys.argv[2]);D={o['name']:o for o in O}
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
    for ent in names:
        nm,srcs=(ent if isinstance(ent,tuple) else (ent,[ent]))
        vmap={};P=[];U=[];I=[];cr=30
        for sn in srcs:
            o=D[sn];cr=o['crease']
            for tri in o['tri']:
                pts=[gx(o['v'][r[0]]) for r in tri[:3]]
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
             'i':base64.b64encode(struct.pack('<%dH'%len(I),*I)).decode(),'cr':cr}
        if kind=='skin':rec['u']=base64.b64encode(struct.pack('<%dH'%(2*len(U)),*[int(round(min(1.5,max(0,c))/1.5*65535)) for uv in U for c in uv])).decode()
        out['parts'].append(rec)
s=json.dumps(out,separators=(',',':'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js',C['file']),'w').write(
  '// Aussenhaut aus dem FlightGear-Modell: %s – siehe LICENSE-A340FG.txt.\n// Umgerechnet mit tools/fg_model.py %s (Spielkoordinaten, Positionen 16 Bit je Teil).\nexport const %s=%s;\n'%(C['src'],name,C['var'],s))
print('Teile',len(out['parts']),'kB',len(s)//1000)
