# Titlis (PC-12 NGX): ganzes Cockpit neu gebaut. Vier grosse Bildschirme in T-Form, Touch-Regler, ein Triebwerkhebel. Auge (-0.42,0.42,-3.08).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.30,-3.05];OPT['uvfest']=1
LED=kachel('pt_leder.png',(27,28,30),'leder');HEL=kachel('pt_hell.png',(160,158,151),'plast');TAU=kachel('pt_taupe.png',(98,92,86),'plast');STO=kachel('pt_sitz.png',(74,70,66),'leder');TEP=kachel('pt_teppich.png',(50,51,55),'stoff');DUN=kachel('pt_dunkel.png',(52,53,57),'stoff')
IB=rahmen((0,.02,-3.86),-10);FA=(62,64,69);FE=(46,48,53)
T=Tafel('pt_brett.png',-.70,-.27,.70,.235,2900,FA)
UM=[(-.695,-.05),(-.690,.06),(-.665,.130),(-.60,.180),(-.48,.206),(-.30,.216),(-.10,.222),(.10,.222),(.30,.216),(.48,.206),(.60,.180),(.665,.130),(.690,.06),(.695,-.05),(.69,-.255),(-.69,-.255)]
K4=gdu_tex('pt_gdu.png',.272,.206,.236,.180,.004,'',links=('','','',''),rechts=('','','',''))
def apex(k,x,y):# schlanker Bildschirm ohne Tasten, wie im Vorbild
    B=lambda v:IB(np.array([x,y,0])+v);w,h,sw,sh=.268,.206,.240,.183;Q,mq=fm((0.055,0.058,0.063),35,.35);R=(-sw/2,-sh/2+.004,sw/2,sh/2+.004);ring(Q,B,*R,(w-sw)/2,0,.016,.0045,mq,.009);bild(k,B,*R,.0100);
    for a in(-1,1):
        for b in(-1,1):P,m=fm((0.30,0.31,0.33),60,.6);_dreh(P,lambda v:B(np.array([a*(w/2-.007),b*(h/2-.007)+.004,.016])+v),[(0,.0030),(.0008,.0026),(.0009,1e-4)],m,10)
    P,m=fm((0.75,0.95,0.80),20,.2);_dreh(P,lambda v:B(np.array([w/2-.022,-h/2+.010,.016])+v),[(0,.0018),(.0006,.0016),(.0007,1e-4)],m,10)
apex('pfd',-.420,.100);apex('mfd',0,.112);apex('sys',0,-.098);apex('pfd',.420,.100)
# zwischen Pilot und Mitte: Reserveinstrument, Fahrwerk; rechts: Kabinendruck, Uhr
T.feld(-.272,-.215,-.146,.200,FE);P,m=fm((0.05,0.052,0.056),45,.45);ring(P,IB,-.255,.092,-.163,.176,.006,0,.012,.002,m,.003);bild('reserve',IB,-.255,.092,-.163,.176,.0045);T.txt(-.209,.186,'STANDBY',.0036)
T.txt(-.209,.066,'LANDING GEAR',.0044)
for i,(x,y) in enumerate(((-.209,.046),(-.234,.028),(-.184,.028))):leuchte(IB,x,y,0,.018,.011,(.1,.9,.3))
GRU=[];
for i,(x,y,t) in enumerate(((-.209,.046,'NOSE'),(-.234,.028,'L'),(-.184,.028,'R'))):Q=teil('gruen');mg=_mat(Q,(0.10,0.95,0.35),em=(0.10,0.95,0.35));fase(Q,lambda v:IB(np.array([x,y,.0024])+v),-.0085,-.005,.0085,.005,0,.0012,.0004,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop('zusatz/gruen')]});T.txt(x,y-.0105,t,.0030)
T.txt(-.246,-.012,'UP',.0052);T.txt(-.246,-.082,'DN',.0052);T.d.rounded_rectangle([T.X(-.217),T.Y(.004),T.X(-.201),T.Y(-.094)],10,fill=(8,8,9))
def radgriff(P,KB):m=_mat(P,(0.88,0.88,0.86),sh=40,sp=.35);_dreh(P,lambda v:KB((v[2]-.011,v[0],.062+v[1])),[(0,.012),(.002,.0165),(.020,.0165),(.022,.012),(.0221,1e-4)],m,22);mk=_mat(P,(0.12,0.12,0.13),sh=30,sp=.3);_dreh(P,lambda v:KB((v[2]-.0005,v[0],.062+v[1])),[(-.0120,.0070),(.0130,.0070)],mk,14)
hebel3d(T,IB,'zusatz/gear','Fahrwerkhebel',(-.209,-.045,-.012),64.0,radgriff,.062,32.0)
T.txt(-.209,-.118,'EMER GEAR',.0036);T.txt(-.209,-.170,'TEST',.0036);P,m=fm((0.72,0.07,0.05),50,.5);fase(P,IB,-.228,-.146,-.190,-.128,0,.008,.003,m);knopf(IB,-.209,-.190,0,.010,.013,geriffelt=18)
T.feld(.146,-.215,.272,.200,FE);T.txt(.209,.186,'CLOCK',.0036);uhr3d(IB,.209,.128,.040);bild('uhr',IB,.169,.088,.249,.168,.0015);T.txt(.209,.066,'CABIN PRESS',.0044);ring(P:=fm((0.05,0.052,0.056),45,.45)[0],IB,.166,.010,.252,.054,.004,0,.008,.0015,fm((0.05,0.052,0.056),45,.45)[1],.002);bild('druck',IB,.166,.010,.252,.054,.003)
for i,t in enumerate(('ELT','DUMP')):x=.185+i*.048;T.txt(x,-.018,t,.0036);kipp(IB,x,-.040,0,-1,schutz=(.75,.08,.06) if i else None)
for i,t in enumerate(('AIR COND','TEMP')):x=.180+i*.058;T.txt(x,-.078,t,.0036);knopf(IB,x,-.105,0,.0125,.015,geriffelt=20);T.bogen(x,-.105,.019,140,400)
T.txt(.209,-.150,'FAN',.0036);knopf(IB,.209,-.176,0,.0125,.015,geriffelt=20);T.bogen(.209,-.176,.019,140,400)
# aussen: Sprechstellen, Düsen, Beschriftung
for s in(-1,1):
    T.feld(s*.624-.050,-.085,s*.624+.050,.125,FE);T.txt(s*.624,.114,'AUDIO',.0040)
    for i,t in enumerate(('COM 1','COM 2','NAV 1','NAV 2','PA','CABIN','MKR','DME')):
        x=s*.624-.022+(i%2)*.044;y=.088-(i//2)*.030;T.txt(x,y+.0105,t,.0030);fase(*(lambda q:(q[0],lambda v:IB(np.array([x,y,0])+v),-.013,-.0050,.013,.0050,0,.0045,.0010,q[1]))(fm((0.15,0.155,0.165),45,.4)));P,m=fm((.35,.95,.55) if i in(0,2) else (.12,.14,.13),20,.2);fase(P,lambda v:IB(np.array([x,y,.0045])+v),-.0060,-.0008,.0060,.0008,0,.0004,.0001,m)
    knopf(IB,s*.624-.020,-.045,0,.0105,.014,geriffelt=18);knopf(IB,s*.624+.020,-.045,0,.0105,.014,geriffelt=18);T.txt(s*.624-.020,-.068,'VOL',.0034);T.txt(s*.624+.020,-.068,'ICS',.0034)
    duese(IB,s*.624,-.150,.030)
    T.feld(s*.420-.115,-.090,s*.420+.115,-.030,FE)
    for i,t in enumerate(('BARO','CRS','RANGE','DIM')):x=s*.420-.084+i*.056;T.txt(x,-.0400,t,.0038);drehknopf(IB,'zusatz/dim','Helligkeit',x,-.064,.0100,f=-270.0,h=.019,schritt=.05) if s<0 and t=='DIM' else (knopf(IB,x,-.064,0,.0105,.013,(0.075,0.078,0.085),geriffelt=18),knopf(IB,x,-.064,.013,.0070,.009,(0.10,0.102,0.108)))
    for i,t in enumerate(('PED ADJ','FOOT WARM','PANEL LT','MAP LT')):x=s*.420-.084+i*.056;T.txt(x,-.186,t,.0032);kipp(IB,x,-.208,0,1 if i%2 else -1)
T.txt(-.56,.186,'P-12 NGX',.0052,(150,160,170));T.txt(.56,.186,'HB-LTT',.0066)
for x,y in((-.68,.02),(.68,.02),(-.675,-.24),(.675,-.24),(-.30,-.24),(.30,-.24),(-.62,.155),(.62,.155),(-.14,.212),(.14,.212)):T.schraube(x,y,.0032)
P=teil('brett','pt_brett.png');m=_mat(P,(1,1,1),sh=20,sp=.16);platte(P,IB,UM,m,T,0,.0028);T.fertig(.8)
# ================= Blendschutz mit Bedienteil des Autopiloten =================
blendschutz([IB((x,y,0)) for x,y in [(-.695,-.10)]+UM[0:14]+[(.695,-.10)]],LED,.40,hoehe=.030,vor=.055,ab=.10,xw=.70);ziernaht([IB((x,y+.0165 if abs(x)<.6 else y+.010,.0555)) if abs(x)<.66 else IB((x*1.018,y,.0555)) for x,y in UM[0:14]])
FB=rahmen((0,.285,-3.795),-6);TF=Tafel('pt_ap.png',-.20,-.030,.20,.030,5200,FE);P=teil('ap','pt_ap.png');m=_mat(P,(1,1,1),sh=25,sp=.2);fase(P,FB,-.20,-.030,.20,.030,-.09,0,.004,m,TF.uv)
for i,(p,l) in enumerate((('zusatz/ap','AP'),('zusatz/aphdg','HDG'),('zusatz/apnav','NAV'),('zusatz/apapr','APR'),('zusatz/apalt','ALT'))):
    x=-.168+i*.034;TF.txt(x,.0175,l,.0046);druck(FB,p,l,x,.0010,.0260,.0150)
for x,p,l,t in((.020,'zusatz/apkurs','Kursmarke','HDG SEL'),(.075,'zusatz/apsel','Zielhöhe','ALT SEL'),(.130,'zusatz/apv','Tempo','SPD')):TF.txt(x,.0200,t,.0042);drehknopf(FB,p,l,x,-.0040,.0115)
TF.txt(.178,.0200,'YD',.0042);P,m=fm((0.15,0.155,0.165),45,.4);fase(P,lambda v:FB(np.array([.178,.001,0])+v),-.012,-.0075,.012,.0075,0,.0045,.0010,m);TF.fertig(.8)
for s in(-1,1):# Warnlampen
    K=rahmen((s*.42,.268,-3.800),-8);P,m=fm((0.05,0.052,0.056),35,.35);fase(P,K,-.046,-.016,.046,.016,-.06,0,.003,m)
    for q,c,t,p in((-1,(.95,.12,.06),'WARN','zusatz/mw'),(1,(1.0,.62,.05),'CAUT','zusatz/mc')):
        leuchte(K,q*.021,0,0,.036,.022,c);Q=teil('mw');mg=_mat(Q,c,em=c);fase(Q,lambda v:K(np.array([q*.021,0,.0026])+v),-.017,-.010,.017,.010,0,.0008,.0003,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
# ================= Mittelkonsole =================
CK=rahmen((0,-.300,-3.500),-76);TK=Tafel('pt_konsole.png',-.140,-.300,.140,.260,3600,FA);P=teil('konsole','pt_konsole.png');m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,CK,-.140,-.300,.140,.260,-.10,0,.005,m,TK.uv)
TK.feld(-.128,.120,.128,.250,FE);P,m=fm((0.05,0.052,0.056),45,.45);ring(P,CK,-.092,.132,.052,.238,.006,0,.010,.002,m,.003);bild('touch',CK,-.092,.132,.052,.238,.004);drehknopf(CK,'zusatz/touch','Karte und Systeme tauschen',.092,.217,.0115,h=.020);TK.txt(.092,.2385,'PAGE',.0040);drehknopf(CK,'zusatz/gpsz','Flugplatz wählen',.092,.176,.0115,h=.020);TK.txt(.092,.1975,'SELECT',.0040);druck(CK,'zusatz/gpsdir','Direkt dorthin',.092,.140,.030,.015,c=(.12,.125,.135));TK.txt(.092,.1555,'DIRECT',.0040)
TK.feld(-.128,-.090,.128,.112,FE)
for x,hw in((-.058,.0065),(.060,.0055)):Q,mq=fm((0.012,0.012,0.013),5,.02);fase(Q,CK,x-hw,-.072,x+hw,.092,-.0005,.0007,.0003,mq)
TK.txt(-.092,.085,'MAX',.0046);TK.txt(-.092,-.030,'FLT IDLE',.0040);TK.txt(-.092,-.066,'GND IDLE',.0040);TK.txt(-.010,.103,'POWER',.0050);
TK.txt(.060,.103,'FLAPS',.0050);[TK.txt(.082,y,t,.0048,an='lm') for y,t in((.080,'0°'),(.032,'15°'),(-.012,'30°'),(-.058,'40°'))]
hebel3d(TK,CK,'controls/engines/engine/throttle','Leistung',(-.058,.012,-.120),42.0,griff_quer((0.045,0.047,0.052),.0170,.062,.185),.178,20.0)
hebel3d(TK,CK,'controls/flight/flaps','Klappen',(.060,.012,-.120),-46.0,lambda P,KB:fase(P,KB,-.0175,-.0060,.0175,.0060,.150,.186,.005,_mat(P,(0.86,0.86,0.83),sh=50,sp=.4)),.155,-24.0)
TK.feld(-.128,-.185,.128,-.098,FE);wahl(TK,CK,'zusatz/trieb','Triebwerk',-.070,-.150,.0170,('CUT-OFF','GROUND','FLIGHT'),.0040,-60,60,c=(.70,.10,.07));TK.txt(-.070,-.108,'ENGINE CONDITION',.0036)
P,m=fm((0.72,0.07,0.05),50,.5);fase(P,CK,.010,-.166,.036,-.120,0,.014,.004,m);TK.txt(.023,-.176,'M.O.R.',.0040);TK.txt(.086,-.108,'TRIM',.0040);kipp(CK,.072,-.140,0,1);kipp(CK,.100,-.140,0,1);TK.txt(.072,-.166,'RUD',.0034);TK.txt(.100,-.166,'AIL',.0034)
TK.feld(-.128,-.290,.128,-.193,FE);TK.txt(.0,-.203,'PARKING BRAKE',.0040);TK.txt(-.070,-.225,'STICK PUSHER',.0036);TK.txt(.070,-.225,'FLAP RESET',.0036);kipp(CK,-.070,-.250,0,1);kipp(CK,.070,-.250,0,-1,schutz=(.72,.55,.08));ZUS.append(dict(ohne=1,pos=[float(q) for q in CK((0,0,0))],rot=[-76,0],w=1,h=1,schalter=[dict(p='controls/gear/brake-parking',l='',x=0,y=-.245,zu=['',''],f=[.85,.12,.08],tipp='Parkbremse')]));TK.fertig(.9)
P=teil('sockel',DUN);m=_mat(P,(1,1,1),sh=8,sp=.05)
for s in(-1,1):flaeche(P,(s*.139,-.20,-3.86),(s*.139,-.39,-3.215),(s*.139,-.86,-3.215),(s*.139,-.86,-3.95),m,16,12,(6,5),zu=[s*2,-.4,-3.5])
flaeche(P,(-.139,-.385,-3.213),(.139,-.385,-3.213),(.139,-.86,-3.213),(-.139,-.86,-3.213),m,8,12,(3,5),zu=[0,-.4,0]);flaeche(P,(-.70,-.23,-3.82),(.70,-.23,-3.82),(.70,-.86,-3.98),(-.70,-.86,-3.98),m,26,12,(12,6),zu=[0,.2,-3.0])
# ================= Schale: Fenster, Decke =================
SC=Schale([(.0,.292,-4.34),(.42,.276,-4.24),(.715,.228,-3.92),(.757,.200,-3.27),(.760,.200,-2.72),(.760,.200,-2.05)],[(.0,.690,-3.735),(.30,.692,-3.680),(.525,.668,-3.440),(.605,.648,-3.060),(.622,.642,-2.72),(.622,.642,-2.05)],unten=.085,oben=.085,bauch=.012)
h=SC.H;FEN=[fenster(SC,0,.050,2,.060,.010,h-.026,.060,((0,0),(.010,0),(-.034,-.020),(0,0))),fenster(SC,2,.052,3,.040,.020,h-.036,.075,((-.010,.02),(0,0),(0,0),(.032,-.014))),fenster(SC,3,.045,4,.030,.020,h-.045,.095)]
verkleide(SC,FEN,HEL,dick=.046,schrauben=.36,fugen=[[(SC.idx[2]-.050,h*.52),(SC.idx[2]+.045,h*.52)],[(.002,h+.012),(.30,h+.022),(SC.idx[2]-.02,h+.020),(SC.L,h+.016)]])
DE=himmel(SC,HEL,dach=.105,hinten=.05,anlauf=.36,fugen=[((-.33,-3.40),(-.33,-2.1)),((.33,-3.40),(.33,-2.1))])
wischer(SC,.075,.05,.085,.42,.046)
for s in(-1,1):leselampe(DE(s*.44,-3.18),.020);duese(DE(s*.43,-3.02),0,0,.024);leselampe(DE(s*.20,-2.80),.028);duese(DE(s*.10,-2.84),0,0,.028);griff(SC.p(s*(SC.idx[3]-.13),h+.030),SC.p(s*(SC.idx[3]+.07),h+.030),SC.n(s*SC.idx[3],h+.02)+np.array([0,-.5,0]),.009,.038,(.30,.30,.29))
P,m=fm((.42,.43,.45),80,.9);rohr(P,[SC.p(0,h*.98,.010),SC.p(0,h*.62,.030)],.013,m,14);kompass_am_pfosten(SC,h*.24,.050,b=.022,hh=.014)
# ================= Kopfschalter =================
OB,OW=deckenrahmen(DE,-3.375,-3.070,.030);TO=Tafel('pt_oben.png',-.27,-.155,.27,.155,4200,FA);P=teil('oben','pt_oben.png');m=_mat(P,(1,1,1),NO,20,0.0,.16);fase(P,OB,-.27,-.155,.27,.155,-.03,0,.006,m,TO.uv)
EL='controls/electric/';LI='controls/lighting/';FU='controls/fuel/tank';RO=dict(f=[.82,.14,.1])
def reihe(x0,y,dx,L):
    for i,q in enumerate(L):schalter(TO,OB,OW,0,0.0,x0+i*dx,y,q[0],q[1],.0040,('EIN','AUS'),**(q[2] if len(q)>2 else {}))
TO.feld(-.262,.012,-.012,.148,FE,titel='ELECTRICAL');reihe(-.235,.092,.046,((EL+'battery-switch','BAT 1+2',RO),(EL+'engine/generator','GEN 1',RO),(EL+'engine[1]/generator','GEN 2',RO),('zusatz/avionik','AVIONICS')))
for i,t in enumerate(('EXT PWR','STBY BUS','CABIN BUS','INTERIOR')):TO.txt(-.235+i*.046,.0585,t,.0036);kipp(OB,-.235+i*.046,.036,0,-1 if i==0 else 1)
TO.txt(-.040,.120,'MASTER\nPOWER',.0036);P,m=fm((0.72,0.07,0.05),50,.5);fase(P,OB,-.052,.074,-.028,.106,0,.010,.003,m)
TO.feld(.012,.012,.262,.148,FE,titel='FUEL  ·  ENGINE START');reihe(.040,.092,.050,((FU+'/boost-pump','PUMP L'),(FU+'[1]/boost-pump','PUMP R')))
for x,p,t,c in((.150,'zusatz/starter','STARTER',(.80,.80,.76)),(.210,'zusatz/abbruch','INTERRUPT',(.55,.08,.06))):TO.txt(x,.114,t,.0040);druck(OB,p,t,x,.088,.030,.020,c=c)
for i,t in enumerate(('IGNITION','ICE PROT','OXYGEN','INERT SEP')):TO.txt(.040+i*.050,.0585,t,.0036);kipp(OB,.040+i*.050,.036,0,1 if i==2 else -1)
TO.feld(-.262,-.148,-.012,.004,FE,titel='EXTERNAL LIGHTS');reihe(-.240,-.054,.046,((LI+'landing-lights','LAND'),(LI+'nav-lights','NAV'),(LI+'beacon','BEACON'),(LI+'strobe','STROBE'),(LI+'instrument-lights','PANEL')))
for i,t in enumerate(('TAXI','WING','LOGO','PULSE','DOME')):TO.txt(-.240+i*.046,-.0935,t,.0036);kipp(OB,-.240+i*.046,-.116,0,-1)
TO.feld(.012,-.148,.262,.004,FE,titel='DE-ICING');reihe(.040,-.054,.050,(('controls/anti-ice/pitot-heat','PROBES'),('controls/anti-ice/prop','PROPELLER'),('controls/anti-ice/boots','BOOTS')));TO.txt(.218,-.0325,'WINDSHIELD',.0036);kipp(OB,.190,-.054,0,1);kipp(OB,.232,-.054,0,1);TO.txt(.190,-.078,'LH',.0034);TO.txt(.232,-.078,'RH',.0034)
for i,t in enumerate(('FIRE TEST','LAMP TEST','STALL TEST')):TO.txt(.048+i*.058,-.0980,t,.0036);P,m=fm((0.80,0.80,0.76),40,.4);fase(P,lambda v:OB(np.array([.048+i*.058,-.120,0])+v),-.011,-.008,.011,.008,0,.006,.0015,m)
for x in(-.262,.262):
    for y in(-.148,.148):TO.schraube(x*.985,y*.97,.0030)
TO.fertig(.9)
P,m=fm((0.62,0.62,0.60),10,.1);[_dreh(P,lambda v,s=s:np.array([s*.355+v[0],.690-v[2],-3.16+v[1]]),[(0,.030),(.010,.027),(.020,.020),(.021,1e-4)],m,22) for s in(-1,1)]
# ================= Seiten, Boden, Rückwand =================
seitenwand(SC,TAU,-.86,s0=SC.idx[1]+.10,ein=.015);boden_rueck(TEP,HEL,.78,-.86,-4.6,-2.06,.84);eckleiste(SC,DE,-2.058,-.86,.84,(.26,.25,.235),r=.013);rueckwand_tuer(-2.064,-.85,.60,(.40,.385,.36),w=.26)
SG,sg=fm((.020,.021,.023),80,.8)
for s in(-1,1):
    n='L' if s<0 else 'R';st=[];zz=np.linspace(SC.idx[2]-.02,SC.idx[4]+.3,40)
    for q in zz:o=SC.roh(s*q,-.085);st.append([o+np.array([-s*(.006+a),b,0]) for a,b in((0,.004),(.022,-.002),(.030,-.018),(.030,-.052),(.020,-.066),(0,-.070))])
    loft(SG,st,sg,zu=[0,-.1,-3.0])
    for q in(.10,.34):o=SC.roh(s*(SC.idx[2]+q),-.119);t=SC.roh(s*(SC.idx[2]+q+.01),-.119)-SC.roh(s*(SC.idx[2]+q-.01),-.119);g=math.degrees(math.atan2(-t[2]*s,t[0]*s)) if 0 else 0;ww=rahmen(tuple(o+np.array([-s*.036,0,0])),0,-s*86);duese(ww,0,0,.021)
    K=rahmen((s*.728,-.160,-3.30),0,-s*86);sicherungen('pt_sich%s.png'%n,K,.50,.22,('FUEL PUMP,IGNITION,STARTER,GEN 1,GEN 2,BAT 1,BAT 2,AV 1,AV 2,ESIS,PFD 1,MFD 1,MFD 2,PFD 2,MAU 1,MAU 2,ADAHRS,AFCS,TRIM P,TRIM R,FLAPS,GEAR,BRAKE,STALL,NAV LT,BEACON,STROBE,LAND LT,TAXI,CABIN LT,PITOT 1,PITOT 2,AOA,PROP ICE,BOOTS,WSHLD L,WSHLD R,CPCS,ECS,OXY').split(','),10,FE,.0032)
    KO=konsole(s,.655,.765,-3.62,-2.20,-.300,-.86,TAU,neig=.0);P,m=fm((.03,.031,.034),20,.2)
    for q in(-.30,-.20):_dreh(P,lambda v,KO=KO,q=q,s=s:KO(np.array([s*q+v[0],v[1],v[2]])),[(0,.040),(.005,.040),(.006,.035),(-.06,.032),(-.0601,1e-4)],m,26)
    kopfhoerer(KO,s*.02,0,.004);LH=teil('lehne',LED);lm=_mat(LH,(1,1,1),sh=12,sp=.1);polster(LH,lambda v,s=s:np.array([s*.705+v[0],-.300+v[2],-2.86-v[1]]),-.050,-.20,.050,.20,-.02,.062,lm,.35)
    P,m=fm((.05,.052,.056),35,.4);K=rahmen((s*.735,-.055,-3.62),0,-s*70);_dreh(P,K,[(0,.024),(.008,.024),(.010,.019),(.012,.012),(.024,.010),(.0245,1e-4)],m,20)
horn(-.42,(-.42,-.035,-3.480),(-.42,-.125,-3.830),boden=None);horn(.42,(.42,-.035,-3.480),(.42,-.125,-3.830))
pedale(-.42,-.62,-3.86);pedale(.42,-.62,-3.86);sitz(-.42,-.27,-2.93,.46,STO,boden=-.86);sitz(.42,-.27,-2.93,.46,STO,boden=-.86)
zusatz(ZUS)
