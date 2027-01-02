# Feuervogel (CL-415): ganzes Cockpit neu gebaut. EFIS je Pilot, runde Reserveuhren, Triebwerks- und Wasseranzeige in der Mitte, Löschtafel auf der Konsole, Kopfschalter. Auge (-0.53,0.50,0).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.35,0];OPT['uvfest']=1
LED=kachel('fv_leder.png',(27,28,30),'leder');HEL=kachel('fv_hell.png',(82,86,88),'plast');GRU_=kachel('fv_grau.png',(98,102,102),'plast');STO=kachel('fv_sitz.png',(66,60,50),'leder');TEP=kachel('fv_boden.png',(70,72,74),'metall');DUN=kachel('fv_dunkel.png',(54,56,59),'plast')
IB=rahmen((0,.0,-.80),-12);FA=(54,56,60);FE=(42,44,48);SW=(30,31,34);GE=(236,190,40)
T=Tafel('fv_brett.png',-.90,-.31,.90,.262,2270,FA)
UM=[(-.895,-.10),(-.885,.06),(-.85,.155),(-.77,.205),(-.62,.222),(-.35,.228),(-.12,.232),(.12,.232),(.35,.228),(.62,.222),(.77,.205),(.85,.155),(.885,.06),(.895,-.10),(.88,-.30),(-.88,-.30)]
UHR=dict(asi=(0,1),rmi=(1,1),uhr=(2,1),hyd=(3,1),alt=(0,0),vsi=(1,0),ra=(2,0),flap=(3,0))
def rohr_schirm(k,x,y,s=.150,h=None):
    h=h or s;B=lambda v:IB(np.array([x,y,0])+v);Q,mq=fm((0.055,0.058,0.063),40,.4);ring(Q,B,-s/2,-h/2,s/2,h/2,.0115,0,.017,.004,mq,.006);bild(k,B,-s/2,-h/2,s/2,h/2,.0070);P,m=fm((0.32,0.33,0.35),60,.6)
    for a in(-1,1):
        for b in(-1,1):_dreh(P,lambda v:B(np.array([a*(s/2+.0062),b*(h/2+.0062),.017])+v),[(0,.0030),(.0008,.0026),(.0009,1e-4)],m,10)
def rundinstr(k,x,y,r):
    a,b=UHR[k];uhr3d(IB,x,y,r);bild('uhren',IB,x-r,y-r,x+r,y+r,.0012,(a/4,b/2,(a+1)/4,(b+1)/2));P,m=fm((0.30,0.31,0.33),60,.6)
    for w in(45,135,225,315):q=math.radians(w);_dreh(P,lambda v:IB(np.array([x+math.cos(q)*r*1.26,y+math.sin(q)*r*1.26,0])+v),[(0,.0030),(.0012,.0026),(.0013,1e-4)],m,10)
for s in(-1,1):
    c=s*.53;T.feld(c-.255,-.150,c+.255,.205,(138,141,139));rohr_schirm('pfd',c,.112,.148);rohr_schirm('nd',c,-.062,.148)
    for k,y in(('asi',.142),('rmi',.040),('uhr',-.062)):rundinstr(k,c-.162,y,.0410)
    for k,y in(('alt',.142),('vsi',.040),('ra',-.062)):rundinstr(k,c+.162,y,.0410)
    T.feld(c-.235,-.245,c+.235,-.165,FE)
    for i,t in enumerate(('RANGE','MODE','CRS','BRT','AUDIO')):x=c-.180+i*.090;T.txt(x,-.1790,t,.0046);drehknopf(IB,'zusatz/dim','Helligkeit',x,-.208,.0125,f=-270.0,h=.019,schritt=.05) if s<0 and t=='BRT' else knopf(IB,x,-.208,0,.0130,.017,geriffelt=20);T.bogen(x,-.208,.0200,140,400)
    duese(IB,s*.845,-.200,.032);T.feld(s*.838-.036,-.135,s*.838+.036,.060,FE);T.txt(s*.838,.048,'HEAT',.0044)
    for i,t in enumerate(('PITOT','WINDOW','FOOT')):T.txt(s*.838,.024-i*.052,t,.0040);kipp(IB,s*.838,.004-i*.052,0,1 if i==0 else -1)
# Mitte: Triebwerke, Wasser, Treibstoff, Fahrwerk
T.feld(-.250,-.290,.250,.170,FE);T.txt(-.118,.1560,'ENGINES',.0050);T.txt(.118,.1560,'WATER  SYSTEM',.0050,GE)
rohr_schirm('motor',-.118,.050,.196);rohr_schirm('wasser',.118,.050,.196);rohr_schirm('sek',-.090,-.170,.250,.150);T.txt(-.090,-.0790,'FUEL   ·   ELECTRIC   ·   HYDRAULIC',.0042)
T.txt(.160,-.0720,'LANDING GEAR',.0044)
for i,(x,y,t) in enumerate(((.120,-.092,'L'),(.160,-.092,'N'),(.200,-.092,'R'))):
    leuchte(IB,x,y,0,.020,.012,(.1,.9,.3));T.txt(x,y-.0120,t,.0040)
    for p,c in(('zusatz/lFw',(0.10,0.95,0.35)),('zusatz/fwu',(1.0,0.20,0.08))):Q=teil('gruen');mg=_mat(Q,c,em=c);fase(Q,lambda v:IB(np.array([x,y,.0026])+v),-.0095,-.0055,.0095,.0055,0,.0010,.0004,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
T.txt(.118,-.140,'UP',.0060);T.txt(.118,-.238,'DOWN',.0054);T.d.rounded_rectangle([T.X(.150),T.Y(-.130),T.X(.170),T.Y(-.248)],10,fill=(8,8,9))
def radgriff(P,KB):m=_mat(P,(0.90,0.90,0.88),sh=40,sp=.35);_dreh(P,lambda v:KB((v[2]-.013,v[0],.074+v[1])),[(0,.014),(.002,.0190),(.024,.0190),(.026,.014),(.0261,1e-4)],m,22);mk=_mat(P,(0.12,0.12,0.13),sh=30,sp=.3);_dreh(P,lambda v:KB((v[2],v[0],.074+v[1])),[(-.0140,.0080),(.0142,.0080)],mk,14)
hebel3d(T,IB,'zusatz/gear','Fahrwerkhebel',(.160,-.190,-.014),64.0,radgriff,.074,32.0);T.txt(.212,-.150,'WATER\nLANDING\nGEAR UP',.0040,GE);T.txt(.212,-.235,'LAND\nGEAR DOWN',.0040)
T.txt(-.53,.2125,'CL-415   ·   FEUERVOGEL',.0050);T.txt(.53,.2125,'HB-LFV',.0060)
for x,y in((-.87,.10),(.87,.10),(-.86,-.28),(.86,-.28),(-.262,-.28),(.262,-.28),(-.262,.20),(.262,.20)):T.schraube(x,y,.0036)
T.feld(-.250,.178,.250,.228,SW);Q,mq=fm((0.055,0.058,0.063),35,.35);ring(Q,IB,-.240,.1820,.240,.2240,.004,0,.010,.002,mq,.002);bild('mwp',IB,-.240,.1820,.240,.2240,.0032)
P=teil('brett','fv_brett.png');m=_mat(P,(1,1,1),sh=20,sp=.14);platte(P,IB,UM,m,T,0,.0035);T.fertig(.8)
blendschutz([IB((x,y,0)) for x,y in [(-.895,-.13)]+UM[0:14]+[(.895,-.13)]],LED,.36,hoehe=.034,vor=.070,ab=.10,xw=.9)
FB=rahmen((0,.290,-.740),-8);TF=Tafel('fv_ap.png',-.210,-.030,.210,.030,4800,SW);P=teil('ap','fv_ap.png');m=_mat(P,(1,1,1),sh=25,sp=.2);fase(P,FB,-.210,-.030,.210,.030,-.10,0,.004,m,TF.uv)
for i,(p,l) in enumerate((('zusatz/ap','AP'),('zusatz/aphdg','HDG'),('zusatz/apnav','NAV'),('zusatz/apapr','APR'),('zusatz/apalt','ALT'))):x=-.178+i*.036;TF.txt(x,.0175,l,.0048);druck(FB,p,l,x,.0005,.0280,.0155)
for x,p,l,t in((.030,'zusatz/apkurs','Kursmarke','HDG SEL'),(.095,'zusatz/apsel','Zielhöhe','ALT SEL'),(.160,'zusatz/apv','Tempo','SPD')):TF.txt(x,.0205,t,.0044);drehknopf(FB,p,l,x,-.0045,.0120)
TF.fertig(.8)
for s in(-1,1):
    K=rahmen((s*.53,.284,-.745),-8);P,m=fm((0.05,0.052,0.056),35,.35);fase(P,K,-.052,-.018,.052,.018,-.09,0,.003,m)
    for q,c,p in((-1,(.95,.12,.06),'zusatz/mw'),(1,(1.0,.62,.05),'zusatz/mc')):leuchte(K,q*.024,0,0,.042,.026,c);Q=teil('mw');mg=_mat(Q,c,em=c);fase(Q,lambda v:K(np.array([q*.024,0,.0026])+v),-.0200,-.0120,.0200,.0120,0,.0008,.0003,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
# ================= Mittelkonsole =================
CK=rahmen((0,-.250,-.420),-80);TK=Tafel('fv_konsole.png',-.190,-.330,.190,.290,3200,FA);P=teil('konsole','fv_konsole.png');m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,CK,-.190,-.330,.190,.290,-.12,0,.006,m,TK.uv)
TK.feld(-.180,.040,.180,.280,FE);SL,sm=fm((0.012,0.012,0.013),5,.02)
for x in(-.125,-.080,-.015,.030,.125):fase(SL,CK,x-.0045,.075,x+.0045,.255,-.0005,.0007,.0003,sm)
TK.txt(-.102,.268,'POWER',.0056);TK.txt(.008,.268,'CONDITION',.0050);TK.txt(.125,.268,'FLAPS',.0052)
for y,t in((.245,'MAX'),(.160,'FTHR'),(.082,'FUEL OFF')):TK.txt(.046,y,t,.0042,an='lm')
for y,t in((.245,'0'),(.190,'10'),(.138,'15'),(.084,'25')):TK.txt(.146,y,t,.0052,an='lm')
for y,t in((.245,'MAX'),(.150,'CRZ'),(.084,'IDLE')):TK.txt(-.150,y,t,.0042)
for i,x in enumerate((-.125,-.080)):hebel3d(TK,CK,'controls/engines/engine%s/throttle'%('[1]' if i else ''),'Leistung '+('rechts' if i else 'links'),(x,.165,-.130),44.0,griff_block((0.05,0.052,0.057),.036,.030,.038,.195,.5),.200,22.0)
for i,x in enumerate((-.015,.030)):hebel3d(TK,CK,'controls/engines/engine%s/condition'%('[1]' if i else ''),'Condition '+('rechts' if i else 'links'),(x,.165,-.130),22.0,griff_kugel((0.75,0.06,0.05),.0170,.180),.190,22.0)
hebel3d(TK,CK,'controls/flight/flaps','Klappen',(.125,.165,-.130),-42.0,lambda P,KB:fase(P,KB,-.021,-.0075,.021,.0075,.168,.200,.005,_mat(P,(0.86,0.86,0.83),sh=50,sp=.4)),.172,-21.0)
# Löschtafel: gelb umrandet
TK.d.rectangle([TK.X(-.180),TK.Y(.028),TK.X(.180),TK.Y(-.142)],fill=SW);warnrand(TK,-.180,-.142,.180,.028,.0065,.012);TK.txt(0,.0125,'WATER  DROP',.0068,GE)
schalter(TK,CK,-80,0,0.0,-.140,-.035,'zusatz/sonde','PROBES',.0050,('DOWN','UP'),f=[.92,.72,.1])
for i,t in enumerate(('DOOR 1','DOOR 2','DOOR 3','DOOR 4')):TK.txt(-.085+i*.036,-.0130,t,.0036);kipp(CK,-.085+i*.036,-.035,0,1)
P,m=fm((0.80,0.62,0.06),50,.4);ring(P,CK,.092,-.062,.156,-.006,.005,0,.020,.002,m);druck(CK,'zusatz/abwurf','Wasser abwerfen',.124,-.034,.058,.050,c=(.72,.05,.04),hz=.014);TK.txt(.124,-.0760,'DROP',.0060,GE)
for i,(p,t,c) in enumerate((('zusatz/lTank','TANK FULL',(.1,.9,.25)),('zusatz/lSchoepf','SCOOPING',(1.0,.62,.05)))):
    x=-.120+i*.080;leuchte(CK,x,-.090,0,.046,.018,c);TK.txt(x,-.1100,t,.0046);Q=teil('gruen');mg=_mat(Q,c,em=c);fase(Q,lambda v:CK(np.array([x,-.090,.0026])+v),-.0215,-.0080,.0215,.0080,0,.0010,.0004,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
TK.txt(.065,-.0900,'FOAM',.0044);knopf(CK,.065,-.115,0,.0130,.017,geriffelt=20);TK.txt(.124,-.0960,'QUANTITY',.0040);knopf(CK,.124,-.120,0,.0130,.017,geriffelt=20)
TK.feld(-.180,-.322,.180,-.150,FE)
for s in(-1,1):Q,mq=fm((0.055,0.058,0.063),35,.35);ring(Q,CK,s*.092-.065,-.194,s*.092+.065,-.164,.003,0,.004,.001,mq,.001);bild('funk',CK,s*.092-.065,-.194,s*.092+.065,-.164,.0016,(0,.5,1,1) if s<0 else (0,0,1,.5));knopf(CK,s*.092-.045,-.225,0,.0140,.016,geriffelt=20);knopf(CK,s*.092+.045,-.225,0,.0140,.016,geriffelt=20);TK.txt(s*.092,-.2130,'COM · NAV %d'%(1 if s<0 else 2),.0040)
schalter(TK,CK,-80,0,0.0,-.130,-.280,'controls/gear/brake-parking','PARK BRAKE',.0046,('SET','OFF'),f=[.85,.55,.08])
for x,t in((-.030,'RUDDER TRIM'),(.050,'AIL TRIM'),(.125,'NOSE STEER')):TK.txt(x,-.2520,t,.0042);knopf(CK,x,-.285,0,.0175,.018,geriffelt=24)
TK.fertig(.9)
P=teil('sockel',DUN);m=_mat(P,(1,1,1),sh=8,sp=.05)
for s in(-1,1):flaeche(P,(s*.189,-.20,-.80),(s*.189,-.315,-.095),(s*.189,-.92,-.095),(s*.189,-.92,-.90),m,18,12,(6,5),zu=[s*2,-.4,-.4])
flaeche(P,(-.189,-.310,-.098),(.189,-.310,-.098),(.189,-.92,-.098),(-.189,-.92,-.098),m,8,12,(3,5),zu=[0,-.4,1]);flaeche(P,(-.92,-.29,-.72),(.92,-.29,-.72),(.92,-.92,-.98),(-.92,-.92,-.98),m,26,12,(12,6),zu=[0,.2,.4])
# ================= Kopfschalter =================
SC=Schale([(.0,.268,-1.14),(.50,.256,-1.07),(.905,.228,-.79),(.992,.190,-.20),(1.0,.180,.28),(1.0,.180,.975)],[(.0,.832,-.655),(.42,.836,-.612),(.745,.814,-.41),(.840,.798,-.04),(.862,.792,.28),(.862,.792,.975)],unten=.080,oben=.070,bauch=.010)
h=SC.H;FEN=[fenster(SC,0,.026,2,.036,.012,h-.024,.040,((0,0),(0,0),(-.020,-.010),(0,0))),fenster(SC,2,.034,3,.030,.018,h-.026,.045),fenster(SC,3,.030,4,.040,.022,h-.036,.060)]
verkleide(SC,FEN,HEL,dick=.034,schrauben=.055,rs=.0026,cs=(.20,.21,.215),dichtung=.011,sh=30,sp=.25,fugen=[[(SC.idx[2]-.002,-.07),(SC.idx[2]-.002,h+.05)],[(SC.idx[3],-.07),(SC.idx[3],h+.05)]])
DE=himmel(SC,HEL,dach=.150,hinten=.02,anlauf=.40);wischer(SC,.050,.03,.070,.46,.034)
rohr(*(lambda q:(q[0],[SC.p(0,h*k,.012) for k in np.linspace(0,1,10)],0,q[1],10))(fm((.11,.115,.12),30,.3)),flach=(.022,.024))
_ni,_nm=fm((.20,.21,.215),30,.3,NO)
for z in(-.12,.16,.44,.72):# Spanten quer an der Decke
    sp_=teil('spant',HEL);sm_=_mat(sp_,(.92,.92,.92),NO,sh=30,sp=.25);w_=.80;rohr(sp_,[np.array([x,DE.H(x,z)-.010,z]) for x in np.linspace(-w_,w_,40)],0,sm_,8,flach=(.040,.020))
    for x in np.linspace(-w_+.05,w_-.05,34):B_=DE(x,z,.020);_dreh(_ni,B_,[(0,.0026),(.001,.0020),(.0011,1e-4)],_nm,6)
for s in(-1,1):leselampe(DE(s*.50,.02,.004),.026);duese(DE(s*.62,.02,.004),0,0,.028);griff(SC.p(s*(SC.idx[2]+.06),h+.030),SC.p(s*(SC.idx[2]+.28),h+.030),SC.n(s*(SC.idx[2]+.1),h+.03)+np.array([0,-.4,0]),.012,.045,(.62,.50,.06))
kompass_am_pfosten(SC,h*.90,.045,b=.024,hh=.015)
OB,OW=deckenrahmen(DE,-.470,-.050,.050);TO=Tafel('fv_oben.png',-.34,-.22,.34,.22,3000,FA);P=teil('oben','fv_oben.png');m=_mat(P,(1,1,1),NO,20,0.0,.16);fase(P,OB,-.34,-.22,.34,.22,-.05,0,.008,m,TO.uv);LI='controls/lighting/';WE=(.86,.86,.82);RO=dict(f=[.82,.14,.1])
def reihe(x0,y,dx,L):
    for i,q in enumerate(L):schalter(TO,OB,OW,0,0.0,x0+i*dx,y,q[0],q[1],.0048,('EIN','AUS'),**(q[2] if len(q)>2 else {}))
def fest(x0,y,dx,L,auf=()):
    for i,t in enumerate(L):t and (TO.txt(x0+i*dx,y+.0230,t,.0044),kipp(OB,x0+i*dx,y,0,1 if i in auf else -1))
TO.feld(-.332,.130,.332,.212,(34,35,38),titel=None);warnrand(TO,-.332,.130,.332,.212,.0075,.013);TO.txt(0,.1975,'FIRE  ·  EXTINGUISHER',.0062,GE)
for i in range(2):
    x=-.110+i*.220;TO.txt(x-.045,.160,'ENG %d'%(i+1),.0070);P=teil('zs:zusatz/feuer%d'%(i+1));m1=_mat(P,(0.78,0.07,0.05),sh=50,sp=.5);fase(P,lambda v:OB(np.array([x,.160,0])+v),-.024,-.012,.024,.012,.014,.030,.005,m1);fase(P,lambda v:OB(np.array([x,.160,0])+v),-.006,-.006,.006,.006,0,.016,.001,m1);i_=ix(P);ANI.append({'t':'translate','o':[i_],'p':prop('zusatz/feuer%d'%(i+1)),'f':.018,'a':_achse(OB),'c':[0,0,0]});ANI.append({'t':'pick','o':[i_],'l':'Feuerhebel Triebwerk %d'%(i+1),'act':[{'d':[{'c':'property-assign','p':prop('zusatz/feuer%d'%(i+1)),'v':[1.0]}],'b':[0],'u':[{'c':'property-assign','p':prop('zusatz/feuer%d'%(i+1)),'v':[0.0]}]}]})
    leuchte(OB,x+.044,.160,0,.018,.018,(1.0,.1,.05));Q=teil('mw');mg=_mat(Q,(1.0,.12,.06),em=(1.0,.12,.06));fase(Q,lambda v:OB(np.array([x+.044,.160,.0026])+v),-.008,-.008,.008,.008,0,.0010,.0004,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop('zusatz/feuerL%d'%(i+1))]})
TO.feld(-.332,.020,-.005,.122,FE,titel='ELECTRIC');reihe(-.305,.064,.055,(('zusatz/bat1','BATT 1',RO),('zusatz/bat2','BATT 2',RO),('zusatz/gen1','GEN 1'),('zusatz/gen2','GEN 2'),('zusatz/avionik','AVIONICS')))
TO.feld(.005,.020,.332,.122,FE,titel='FUEL  ·  ENGINE START');reihe(.035,.064,.055,(('zusatz/pumpe1','PUMP 1'),('zusatz/pumpe2','PUMP 2')))
for i in range(2):x=.180+i*.080;TO.txt(x,.0930,'START %d'%(i+1),.0050);druck(OB,'zusatz/start%d'%(i+1),'Triebwerk %d anlassen'%(i+1),x,.060,.040,.026,c=WE)
TO.feld(-.332,-.090,-.005,.012,FE,titel='EXTERIOR  LIGHTS');reihe(-.305,-.040,.050,((LI+'landing-lights','LAND'),(LI+'taxi-light','TAXI'),(LI+'nav-lights','NAV'),(LI+'beacon','BEACON'),(LI+'strobe-lights','STROBE'),('zusatz/licht','PANEL')))
TO.feld(.005,-.090,.332,.012,FE,titel='ICE  ·  RAIN');reihe(.035,-.040,.055,(('controls/anti-ice/pitot-heat','PROBES'),('controls/anti-ice/wiper','WIPER'),('controls/anti-ice/boots','BOOTS')));fest(.200,-.040,.050,('PROP','INTAKE','WINDOW'))
TO.feld(-.332,-.212,-.005,-.098,FE,titel='HYDRAULIC  ·  AIR');fest(-.305,-.155,.055,('PUMP 1','PUMP 2','AUX','BLEED 1','BLEED 2'),(0,1,3,4));TO.feld(.005,-.212,.332,-.098,FE,titel='CABIN');[(TO.txt(x,-.1260,t,.0046),knopf(OB,x,-.160,0,.0130,.016,geriffelt=20),TO.bogen(x,-.160,.0205,140,400)) for x,t in((.050,'TEMP'),(.120,'FAN'),(.190,'DOME'),(.260,'FLOOD'))]
for x in(-.332,.332):
    for y in(-.212,.212):TO.schraube(x,y,.0038)
TO.fertig(.9)
# ================= Seiten, Boden, Rückwand =================
seitenwand(SC,GRU_,-.92,s0=SC.idx[1]+.25,ein=.03,sh=25,sp=.2);boden_rueck(TEP,HEL,1.0,-.92,-1.3,.97,1.05);eckleiste(SC,DE,.966,-.92,1.05,(.27,.29,.30),r=.015);rueckwand_tuer(.964,-.91,.82,(.27,.29,.30),w=.31)
for s in(-1,1):
    n='L' if s<0 else 'R';KO=konsole(s,.790,1.005,-.690,.560,-.030,-.92,GRU_,neig=.028);TS=Tafel('fv_seite%s.png'%n,-.150,-.076,.150,.076,3600,FE);SB=lambda v,KO=KO,s=s:KO(np.array([s*.34+v[0],-.004+v[1],.012+v[2]]));SB.R=KO.R;P=teil('seite','fv_seite%s.png'%n);m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,SB,-.150,-.076,.150,.076,-.02,0,.003,m,TS.uv);TS.feld(-.144,.004,.144,.070,SW,titel='INTERCOM  ·  OXYGEN');TS.feld(-.144,-.070,.144,-.002,SW,titel='HEAT  ·  WIPER')
    for i,t in enumerate(('N','100%','EMERG','MIC','MASK','TEST')):x=-.118+i*.047;TS.txt(x,.0460,t,.0044);(kipp(SB,x,.024,0,1 if i%2 else -1) if i in(3,4) else knopf(SB,x,.024,0,.0105,.014,geriffelt=18))
    for i,t in enumerate(('WIPER','DEMIST','CHART','FLOOR','PANEL')):x=-.112+i*.056;TS.txt(x,-.0265,t,.0044);knopf(SB,x,-.048,0,.0120,.015,geriffelt=20);TS.bogen(x,-.048,.0185,140,400)
    TS.fertig(.8);sauerstoff(KO,s*.115,.004,.170,.140);kopfhoerer(KO,-s*.055,.0,.004);KB=lambda v,KO=KO,s=s:KO(np.array([-s*.33+v[0],-.004+v[1],.010+v[2]]));KB.R=KO.R;sicherungen('fv_sich%s.png'%n,KB,.36,.140,('GEN 1,GEN 2,TRU,BATT 1,BATT 2,INV,DC ESS,EFIS 1,EFIS 2,ADC,AP,TRIM P,TRIM R,FLAPS,GEAR,PROBES,DOOR 1-2,DOOR 3-4,FOAM,HYD,COM,NAV,ADF,XPDR,RADALT,LAND LT,STROBE,WIPER').split(','),7,FE,.0040)
    for q in(.10,.55,.95):# senkrechte Spanten mit Nieten
        p0=SC.roh(s*(SC.idx[2]+q),-.080);sp_=teil('spant',GRU_);sm_=_mat(sp_,(.95,.95,.95),NO,sh=30,sp=.25);rohr(sp_,[p0+np.array([-s*.012,-k*.14,0]) for k in np.linspace(0,1,6)],0,sm_,8,flach=(.036,.018))
    P,m=fm((.66,.05,.03),40,.4);rohr(P,_fein([(s*.235,-.92,-.62),(s*.235,-.60,-.60),(s*.235,-.34,-.56),(s*.225,-.24,-.62)],14),.014,m,10)
haube('haube',[(-1.12,.95,.235,-.30),(-1.45,.90,.150,-.34),(-1.85,.74,-.02,-.40),(-2.20,.50,-.22,-.46),(-2.42,.25,-.38,-.50)],(.55,.38,.02))
horn(-.53,(-.53,-.045,-.415),None,.165,(0.085,0.088,0.095),boden=(-.53,-.86,-.52),hoch=.135);horn(.53,(.53,-.045,-.415),None,.165,(0.085,0.088,0.095),boden=(.53,-.86,-.52),hoch=.135)
pedale(-.53,-.66,-.90,ab=.12);pedale(.53,-.66,-.90,ab=.12);sitz(-.53,-.22,.16,.46,STO,boden=-.92);sitz(.53,-.22,.16,.46,STO,boden=-.92)
zusatz(ZUS)
