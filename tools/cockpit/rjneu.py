# Föhn (Avro RJ100): ganzes Cockpit neu gebaut. Zwei EFIS-Bildschirme je Pilot übereinander, runde Reserveuhren, Triebwerksanzeige in der Mitte, vier Schubhebel, Kopfschalter. Auge (-0.50,0.50,0).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.35,0];OPT['uvfest']=1
LED=kachel('rj_leder.png',(30,31,33),'leder');HEL=kachel('rj_hell.png',(158,159,154),'plast');BEI=kachel('rj_beige.png',(122,117,107),'plast');STO=kachel('rj_sitz.png',(58,64,74),'stoff');TEP=kachel('rj_teppich.png',(56,58,62),'stoff');DUN=kachel('rj_dunkel.png',(60,64,68),'plast')
IB=rahmen((0,.0,-.80),-12);FA=(92,99,104);FE=(78,85,90);SW=(34,36,39)
T=Tafel('rj_brett.png',-.90,-.31,.90,.262,2270,FA)
UM=[(-.895,-.10),(-.885,.06),(-.85,.155),(-.77,.205),(-.62,.222),(-.35,.228),(-.12,.232),(.12,.232),(.35,.228),(.62,.222),(.77,.205),(.85,.155),(.885,.06),(.895,-.10),(.88,-.30),(-.88,-.30)]
def rohr_schirm(k,x,y,s=.150,h=None):# Kathodenstrahl-Bildschirm mit dickem Rahmen
    h=h or s;B=lambda v:IB(np.array([x,y,0])+v);Q,mq=fm((0.060,0.063,0.068),40,.4);ring(Q,B,-s/2,-h/2,s/2,h/2,.0125,0,.018,.004,mq,.006);bild(k,B,-s/2,-h/2,s/2,h/2,.0070)
    P,m=fm((0.32,0.33,0.35),60,.6)
    for a in(-1,1):
        for b in(-1,1):_dreh(P,lambda v:B(np.array([a*(s/2+.0068),b*(h/2+.0068),.018])+v),[(0,.0032),(.0008,.0027),(.0009,1e-4)],m,10)
UHR=dict(asi=(0,1),rmi=(1,1),uhr=(2,1),brems=(3,1),alt=(0,0),vsi=(1,0),ra=(2,0),flapuhr=(3,0))
def rundinstr(k,x,y,r):# rundes Instrument mit Rahmen; Zifferblatt = Feld im gemeinsamen Bild «uhren»
    a,b=UHR[k];uhr3d(IB,x,y,r);bild('uhren',IB,x-r,y-r,x+r,y+r,.0012,(a/4,b/2,(a+1)/4,(b+1)/2));P,m=fm((0.30,0.31,0.33),60,.6)
    for a in(45,135,225,315):q=math.radians(a);_dreh(P,lambda v:IB(np.array([x+math.cos(q)*r*1.26,y+math.sin(q)*r*1.26,0])+v),[(0,.0030),(.0012,.0026),(.0013,1e-4)],m,10)
for s,n in((-1,''),(1,'2')):
    c=s*.50;T.feld(c-.265,-.150,c+.265,.208,FE)
    rohr_schirm('pfd',c,.112,.152);rohr_schirm('nd',c,-.066,.152)
    for i,(k,y) in enumerate((('asi',.142),('rmi',.040),('uhr',-.062))):rundinstr(k,c-.165,y,.0415)
    for i,(k,y) in enumerate((('alt',.142),('vsi',.040),('ra',-.062))):rundinstr(k,c+.165,y,.0415)
    T.feld(c-.250,-.245,c+.250,-.165,FE)
    for i,t in enumerate(('RANGE','MODE','CRS','BRT','PFD','ND')):x=c-.205+i*.082;T.txt(x,-.1790,t,.0046);drehknopf(IB,'zusatz/dim','Helligkeit',x,-.208,.0125,f=-270.0,h=.019,schritt=.05) if s<0 and t=='BRT' else knopf(IB,x,-.208,0,.0130,.017,geriffelt=20);T.bogen(x,-.208,.0200,140,400)
    T.txt(c-.215,.200,'MACH / IAS',.0036);T.txt(c+.165,.200,'ALT',.0036)
    duese(IB,s*.830,-.200,.034);T.feld(s*.822-.040,-.135,s*.822+.040,.060,FE);T.txt(s*.822,.048,'STICK',.0044)
    for i,t in enumerate(('SHAKER','PUSHER','PITOT')):T.txt(s*.822,.024-i*.052,t,.0040);kipp(IB,s*.822,.004-i*.052,0,1)
# Mitte: Triebwerke, Treibstoff, Reserveinstrumente, Fahrwerk
T.feld(-.225,-.290,.225,.165,FE)
rohr_schirm('motor',-.045,.040,.250,.206)
rohr_schirm('sek',-.045,-.165,.250,.120)
T.txt(-.045,.1580,'PRIMARY ENGINE',.0046);T.txt(-.045,-.0870,'FUEL   ·   HYDRAULIC   ·   FLAPS',.0042);
T.txt(.158,.1500,'LANDING GEAR',.0046)
for i,(x,y,t) in enumerate(((.158,.126,'N'),(.128,.100,'L'),(.188,.100,'R'))):
    leuchte(IB,x,y,0,.020,.013,(.1,.9,.3));T.txt(x,y-.0125,t,.0040)
    for p,c in(('zusatz/fw',(0.10,0.95,0.35)),('zusatz/fwu',(1.0,0.20,0.08))):Q=teil('gruen');mg=_mat(Q,c,em=c);fase(Q,lambda v:IB(np.array([x,y,.0026])+v),-.0095,-.0060,.0095,.0060,0,.0010,.0004,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
T.txt(.128,.064,'UP',.0060);T.txt(.128,-.034,'DOWN',.0054);T.d.rounded_rectangle([T.X(.148),T.Y(.072),T.X(.168),T.Y(-.042)],10,fill=(8,8,9))
def radgriff(P,KB):m=_mat(P,(0.90,0.90,0.88),sh=40,sp=.35);_dreh(P,lambda v:KB((v[2]-.013,v[0],.074+v[1])),[(0,.014),(.002,.0190),(.024,.0190),(.026,.014),(.0261,1e-4)],m,22);mk=_mat(P,(0.12,0.12,0.13),sh=30,sp=.3);_dreh(P,lambda v:KB((v[2],v[0],.074+v[1])),[(-.0140,.0080),(.0142,.0080)],mk,14)
hebel3d(T,IB,'zusatz/gear','Fahrwerkhebel',(.158,.015,-.014),64.0,radgriff,.074,32.0)
rundinstr('brems',.158,-.110,.030);T.txt(.158,-.158,'BRAKE PRESS',.0040);rundinstr('flapuhr',.158,-.210,.030);T.txt(.158,-.258,'FLAP',.0040)
for i,t in enumerate(('ANTI-SKID','LIFT SPLR','AUTO BRK')):x=-.150+i*.062;T.txt(x,-.2450,t,.0038);kipp(IB,x,-.268,0,1)
# Reserve: künstlicher Horizont und Höhe links der Mitte
T.txt(-.45,.2145,'AVRO  RJ 100   ·   FÖHN',.0050,(225,228,230));T.txt(.50,.2145,'HB-LFN',.0060,(225,228,230))
for x,y in((-.87,.10),(.87,.10),(-.86,-.28),(.86,-.28),(-.235,-.28),(.235,-.28),(-.235,.20),(.235,.20)):T.schraube(x,y,.0036)
# Meldetafel oben in der Mitte
T.feld(-.225,.172,.225,.228,SW);Q,mq=fm((0.055,0.058,0.063),35,.35);ring(Q,IB,-.215,.176,.215,.224,.004,0,.010,.002,mq,.002);bild('mwp',IB,-.215,.176,.215,.224,.0032)
P=teil('brett','rj_brett.png');m=_mat(P,(1,1,1),sh=20,sp=.14);platte(P,IB,UM,m,T,0,.0035);T.fertig(.8)
# ================= Blendschutz mit Autopilotleiste =================
blendschutz([IB((x,y,0)) for x,y in [(-.895,-.13)]+UM[0:14]+[(.895,-.13)]],LED,.40,hoehe=.034,vor=.075,ab=.10,xw=.9)
FB=rahmen((0,.292,-.735),-8);TF=Tafel('rj_ap.png',-.330,-.036,.330,.036,4600,SW);P=teil('ap','rj_ap.png');m=_mat(P,(1,1,1),sh=25,sp=.2);fase(P,FB,-.330,-.036,.330,.036,-.11,0,.005,m,TF.uv)
for i,(p,l,t) in enumerate((('zusatz/kSpd','Tempo','SPD'),('zusatz/kHdg','Steuerkurs','HDG'),('zusatz/kAlt','Zielhöhe','ALT'),('zusatz/kVs','Steigrate','V/S'))):
    x=-.255+i*.105;TF.txt(x,.0275,t,.0056);drehknopf(FB,p,l,x,-.0170,.0120,schritt=1.0)
Q,mq=fm((0.03,0.031,0.034),30,.3);ring(Q,FB,-.305,.0040,.110,.0215,.0025,0,.0040,.0010,mq,.001);bild('mcp',FB,-.305,.0040,.110,.0215,.0016)
for i,(p,l,t,c) in enumerate((('zusatz/ap','Autopilot','AP',(.10,.40,.16)),('zusatz/ath','Schubautomat','A/THR',(.12,.125,.135)),('zusatz/app','Anflug (ILS)','G/SLP',(.12,.125,.135)),('zusatz/nav','Route folgen','LNAV',(.12,.125,.135)))):x=.150+i*.047;TF.txt(x,.0160,t,.0050);druck(FB,p,l,x,-.0060,.034,.020,c=c)
TF.fertig(.8)
for s in(-1,1):# Warnlampen
    K=rahmen((s*.50,.286,-.745),-8);P,m=fm((0.05,0.052,0.056),35,.35);fase(P,K,-.052,-.018,.052,.018,-.09,0,.003,m)
    for q,c,p in((-1,(.95,.12,.06),'zusatz/mw'),(1,(1.0,.62,.05),'zusatz/mc')):
        leuchte(K,q*.024,0,0,.042,.026,c);Q=teil('mw');mg=_mat(Q,c,em=c);fase(Q,lambda v:K(np.array([q*.024,0,.0026])+v),-.0200,-.0120,.0200,.0120,0,.0008,.0003,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
# ================= Schubhebelkasten und Mittelkonsole =================
CK=rahmen((0,-.262,-.279),-82);TK=Tafel('rj_konsole.png',-.200,-.420,.200,.425,2700,FA);P=teil('konsole','rj_konsole.png');m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,CK,-.200,-.420,.200,.425,-.12,0,.006,m,TK.uv)
for s in(-1,1):bordrechner('rj_cdu%d.png'%(1 if s<0 else 2),CK,s*.105,.362,.150,.118,'cdu')
TK.feld(-.190,.030,.190,.290,FE)
SL,sm=fm((0.012,0.012,0.013),5,.02)
for x,y0,y1 in((-.140,.070,.260),(-.066,.070,.270),(-.026,.070,.270),(.014,.070,.270),(.054,.070,.270),(.128,.070,.260)):fase(SL,CK,x-.0045,y0,x+.0045,y1,-.0005,.0007,.0003,sm)
TK.txt(-.140,.274,'AIRBRAKE',.0046);[TK.txt(-.163,y,t,.0044) for y,t in((.250,'IN'),(.085,'OUT'))];TK.txt(.128,.274,'FLAP',.0050);[TK.txt(.150,y,t,.0052,an='lm') for y,t in((.250,'0'),(.196,'18'),(.140,'24'),(.084,'33'))]
SH=[hebel3d(TK,CK,'controls/engines/engine%s/throttle'%('[%d]'%i if i else ''),'Schub %d'%(i+1),(-.066+i*.040,.165,-.130),44.0,griff_block((0.86,0.86,0.84),.035,.030,.040,.195,.35),.200,22.0) for i in range(4)]
def _kopf(i):a=math.radians(22);R=CK.R@np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);o=CK((-.066+i*.040,.165,-.130));return lambda v:o+R@np.array([v[0],v[1]-.001,.2358+v[2]])
aufschrift('rj_zahl.png',['1','2','3','4'],.018,.016,[(_kopf(i),0.0) for i in range(4)],SH)
hebel3d(TK,CK,'controls/flight/speedbrake','Airbrake',(-.140,.165,-.130),-42.0,griff_quer((0.06,0.062,0.067),.0125,.046,.190),.182,-21.0);hebel3d(TK,CK,'controls/flight/flaps','Klappen',(.128,.165,-.130),-42.0,lambda P,KB:fase(P,KB,-.021,-.0075,.021,.0075,.168,.200,.005,_mat(P,(0.08,0.082,0.088),sh=50,sp=.4)),.172,-21.0)
for s in(-1,1):# Trimmräder
    P,m=fm((0.045,0.047,0.052),30,.3);K=lambda v:np.array([s*(.212+v[2]),-.320+v[1],-.40+v[0]]);_dreh(P,K,[(0,.105),(.002,.125),(.020,.125),(.022,.105),(.0225,.020),(.030,.018),(.031,1e-4)],m,44);Q,mq=fm((0.9,0.9,0.88),20,.2);[fase(Q,lambda v,a=a:K((math.cos(a)*.1255-math.sin(a)*v[0],math.sin(a)*.1255+math.cos(a)*v[0],.011+v[1])),-.004,-.009,.004,.009,-.001,.0005,.0002,mq) for a in np.linspace(0,2*math.pi,9)[:-1]]
TK.feld(-.190,-.075,.190,.022,FE,titel='ENGINE FUEL')
EL='controls/electric/';LI='controls/lighting/';RO=dict(f=[.82,.14,.1])
for i in range(4):schalter(TK,CK,-82,0,0.0,-.150+i*.056,-.030,'zusatz/cut%d'%(i+1),'ENG %d'%(i+1),.0050,('RUN','CUT'),**RO)
schalter(TK,CK,-82,0,0.0,.130,-.030,'controls/gear/brake-parking','PARK BRAKE',.0046,('SET','OFF'),f=[.85,.55,.08])
# Funk- und Tonbedienteile
for s in(-1,1):
    TK.feld(s*.098-.090,-.205,s*.098+.090,-.083,SW);Q,mq=fm((0.055,0.058,0.063),35,.35);ring(Q,CK,s*.098-.070,-.130,s*.098+.070,-.098,.003,0,.004,.001,mq,.001);bild('funk',CK,s*.098-.070,-.130,s*.098+.070,-.098,.0016,(0,.5,1,1) if s<0 else (0,0,1,.5));knopf(CK,s*.098-.055,-.175,0,.0145,.016,geriffelt=20);knopf(CK,s*.098+.055,-.175,0,.0145,.016,geriffelt=20);TK.txt(s*.098,-.150,'VHF %d · NAV %d'%((1,1) if s<0 else (2,2)),.0042);P,m=fm((0.75,0.75,0.72),40,.4);fase(P,CK,s*.098-.012,-.182,s*.098+.012,-.168,0,.005,.0012,m)
    TK.feld(s*.098-.090,-.318,s*.098+.090,-.212,SW,titel='AUDIO')
    for i in range(10):x=s*.098-.068+(i%5)*.034;y=-.252-(i//5)*.040;TK.txt(x,y+.0145,('V1','V2','HF','INT','PA','N1','N2','ADF','MKR','DME')[i],.0040);knopf(CK,x,y,0,.0068,.012)
TK.feld(-.190,-.412,.190,-.326,FE)
for i,(x,t) in enumerate(((-.140,'RUDDER TRIM'),(0,'AILERON TRIM'),(.140,'XPDR'))):TK.txt(x,-.340,t,.0046);knopf(CK,x,-.375,0,.0195 if i<2 else .0140,.020,geriffelt=24);TK.bogen(x,-.375,.0280,140,400)
TK.fertig(.9)
P=teil('sockel',DUN);m=_mat(P,(1,1,1),sh=8,sp=.05)
for s in(-1,1):flaeche(P,(s*.199,-.20,-.80),(s*.199,-.325,.138),(s*.199,-.92,.138),(s*.199,-.92,-.90),m,20,12,(6,5),zu=[s*2,-.4,-.4])
flaeche(P,(-.199,-.322,.136),(.199,-.322,.136),(.199,-.92,.136),(-.199,-.92,.136),m,8,12,(3,5),zu=[0,-.4,1]);flaeche(P,(-.92,-.29,-.72),(.92,-.29,-.72),(.92,-.92,-.98),(-.92,-.92,-.98),m,26,12,(12,6),zu=[0,.2,.4])
# ================= Schale: Fenster, Decke =================
SC=Schale([(.0,.275,-1.18),(.50,.262,-1.10),(.900,.228,-.80),(.985,.205,-.22),(1.0,.205,.28),(1.0,.205,.975)],[(.0,.800,-.700),(.40,.806,-.655),(.715,.788,-.46),(.825,.770,-.08),(.850,.765,.28),(.850,.765,.975)],unten=.09,oben=.09,bauch=.010)
h=SC.H;FEN=[fenster(SC,0,.045,2,.062,.012,h-.030,.055,((0,0),(.012,0),(-.030,-.012),(0,0))),fenster(SC,2,.050,3,.040,.030,h-.040,.075,((-.010,0),(0,0),(0,0),(.030,-.012))),fenster(SC,3,.045,4,.020,.030,h-.050,.095,((0,0),(-.03,.02),(-.05,-.02),(0,0)))]
verkleide(SC,FEN,HEL,dick=.050,schrauben=.34,fugen=[[(.002,h-.004),(.30,h+.030),(SC.idx[2]-.02,h+.010),(SC.L,h+.010)],[(SC.idx[2]-.004,-.085),(SC.idx[2]-.006,.0),(SC.idx[2]-.004,h+.010)]])
DE=himmel(SC,HEL,dach=.165,hinten=.05,fugen=[((-.44,-.40),(-.44,.90)),((.44,-.40),(.44,.90)),((-.80,.02),(-.44,.02)),((.44,.02),(.80,.02))])
wischer(SC,.075,.03,.105,.50,.050);[griff(SC.p(s*(SC.idx[2]+.02),h+.035,.0),SC.p(s*(SC.idx[2]+.24),h+.035,.0),SC.n(s*(SC.idx[2]+.1),h+.03)+np.array([0,-.4,0]),.010,.040,(.30,.305,.30)) for s in(-1,1)]
for s in(-1,1):leselampe(DE(s*.52,-.22));duese(DE(s*.52,-.08),0,0,.030);leselampe(DE(s*.62,.25),.020)
# ================= Kopfschalter =================
kompass_am_pfosten(SC,h*.90,.050,b=.024,hh=.015)
OB,OW=deckenrahmen(DE,-.520,.005,.048);TO=Tafel('rj_oben.png',-.36,-.27,.36,.27,2900,FA);P=teil('oben','rj_oben.png');m=_mat(P,(1,1,1),NO,20,0.0,.16);fase(P,OB,-.36,-.27,.36,.27,-.05,0,.008,m,TO.uv)
def reihe(x0,y,dx,L):
    for i,q in enumerate(L):schalter(TO,OB,OW,0,0.0,x0+i*dx,y,q[0],q[1],.0050,q[3] if len(q)>3 else ('EIN','AUS'),**(q[2] if len(q)>2 else {}))
def fest(x0,y,dx,L,auf=None):
    for i,t in enumerate(L):t and (TO.txt(x0+i*dx,y+.0230,t,.0046),kipp(OB,x0+i*dx,y,0,1 if auf is None or i in auf else -1))
WE=(.86,.86,.82)
TO.feld(-.350,.175,.350,.262,(70,30,28),titel='ENGINE  FIRE  ·  EXTINGUISHER')
for i in range(4):
    x=-.225+i*.150;TO.txt(x-.036,.207,str(i+1),.0110);P=teil('zs:zusatz/feuer%d'%(i+1));m1=_mat(P,(0.78,0.07,0.05),sh=50,sp=.5);fase(P,lambda v:OB(np.array([x,.207,0])+v),-.022,-.012,.022,.012,.014,.030,.005,m1);fase(P,lambda v:OB(np.array([x,.207,0])+v),-.006,-.006,.006,.006,0,.016,.001,m1);i_=ix(P);ANI.append({'t':'translate','o':[i_],'p':prop('zusatz/feuer%d'%(i+1)),'f':.018,'a':_achse(OB),'c':[0,0,0]});ANI.append({'t':'pick','o':[i_],'l':'Feuerhebel Triebwerk %d'%(i+1),'act':[{'d':[{'c':'property-assign','p':prop('zusatz/feuer%d'%(i+1)),'v':[1.0]}],'b':[0],'u':[{'c':'property-assign','p':prop('zusatz/feuer%d'%(i+1)),'v':[0.0]}]}]})
    leuchte(OB,x+.038,.207,0,.016,.016,(1.0,.1,.05));Q=teil('mw');mg=_mat(Q,(1.0,.12,.06),em=(1.0,.12,.06));fase(Q,lambda v:OB(np.array([x+.038,.207,.0026])+v),-.007,-.007,.007,.007,0,.0010,.0004,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop('zusatz/feuerL%d'%(i+1))]})
TO.feld(-.350,.072,-.005,.168,FE,titel='ELECTRIC');reihe(-.325,.110,.052,(('zusatz/batt','BATT',RO),('zusatz/gen1','GEN 1'),('zusatz/gen4','GEN 4'),('zusatz/avionik','AVIONICS')));fest(-.110,.110,.050,('EXT AC','STBY INV'),(1,))
TO.feld(.005,.072,.350,.168,FE,titel='APU');reihe(.035,.110,.060,(('zusatz/apu','MASTER'),));TO.txt(.110,.1360,'START',.0050);druck(OB,'zusatz/apuStart','APU Start',.110,.108,.032,.022,c=WE);reihe(.175,.110,.060,(('zusatz/apuLuft','APU AIR'),));fest(.240,.110,.050,('APU GEN','APU TR'),(0,1))
TO.feld(-.350,-.030,-.005,.065,FE,titel='ENGINE START');schalter(TO,OB,OW,0,0.0,-.318,.006,'zusatz/startMaster','MASTER',.0050,('EIN','AUS'),**RO)
for i in range(4):x=-.245+i*.060;TO.txt(x,.0310,'START %d'%(i+1),.0046);druck(OB,'zusatz/start%d'%(i+1),'Triebwerk %d anlassen'%(i+1),x,.003,.034,.022,c=WE)
TO.feld(.005,-.030,.350,.065,FE,titel='FUEL');reihe(.035,.006,.062,(('zusatz/pumpeL','PUMP L'),('zusatz/pumpeR','PUMP R')));fest(.165,.006,.055,('X-FEED','CTR L','CTR R'),(1,2))
TO.feld(-.350,-.132,-.005,-.037,FE,titel='AIR CONDITIONING');reihe(-.325,-.095,.055,(('zusatz/pack1','PACK 1'),('zusatz/pack2','PACK 2')));fest(-.210,-.095,.050,('ENG AIR 1','ENG AIR 2','ENG AIR 3','ENG AIR 4'))
TO.feld(.005,-.132,.350,-.037,FE,titel='HYDRAULIC');fest(.035,-.095,.055,('ENG 2 PUMP','ENG 3 PUMP','AC PUMP','DC PUMP','STBY GEN','PTU'),(0,1,2))
TO.feld(-.350,-.262,-.005,-.139,FE,titel='EXTERIOR  LIGHTS');reihe(-.325,-.185,.055,((LI+'beacon','BEACON'),(LI+'nav-lights','NAV'),(LI+'strobe','STROBE'),(LI+'landing-lights','LAND'),(LI+'taxi-light','TAXI'),('zusatz/licht','PANEL')))
fest(-.325,-.242,.055,('WING','LOGO','EMERG','SEAT BELT','NO SMOKE','DOME'),(1,3,4))
TO.feld(.005,-.262,.350,-.139,FE,titel='ICE PROTECTION');reihe(.035,-.185,.060,(('controls/anti-ice/pitot-heat','PROBES'),('zusatz/enteis','ANTI-ICE')));fest(.160,-.185,.050,('OUTER WG','INNER WG','TAIL','SCREEN'),());TO.txt(.060,-.222,'WIPER',.0046);TO.txt(.160,-.222,'CABIN TEMP',.0046);TO.txt(.260,-.222,'VENT',.0046);[knopf(OB,x,-.246,0,.0120,.015,geriffelt=20) for x in(.060,.160,.260)]
for x in(-.350,.350):
    for y in(-.262,.262):TO.schraube(x,y,.0038)
TO.fertig(.9)
# ================= Seiten, Boden, Rückwand =================
seitenwand(SC,BEI,-.92,s0=SC.idx[1]+.25,ein=.03)
F_=teil('boden',TEP);fm_=_mat(F_,(1,1,1),sh=4,sp=.02);flaeche(F_,(-1.0,-.92,-1.3),(1.0,-.92,-1.3),(1.0,-.92,1.0),(-1.0,-.92,1.0),fm_,20,24,(8,14),zu=[0,1,0]);R_=teil('rueck',HEL);rm=_mat(R_,(.8,.8,.78),sh=6,sp=.04);flaeche(R_,(-1.0,-.92,.97),(1.0,-.92,.97),(1.0,1.0,.97),(-1.0,1.0,.97),rm,40,40,(8,8),zu=[0,0,-1]);eckleiste(SC,DE,.970,-.92,1.0,(.36,.37,.37),r=.014);rueckwand_tuer(.966,-.91,.80,(.50,.51,.50),w=.31)
for s in(-1,1):
    n='L' if s<0 else 'R';KO=konsole(s,.770,1.005,-.700,.560,.015,-.92,BEI,neig=.030)
    # Bedientafel vorn auf der Seitenkonsole
    TS=Tafel('rj_seite%s.png'%n,-.150,-.080,.150,.080,3600,FE);SB=lambda v,KO=KO,s=s:KO(np.array([s*.34+v[0],-.004+v[1],.012+v[2]]));SB.R=KO.R;P=teil('seite','rj_seite%s.png'%n);m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,SB,-.150,-.080,.150,.080,-.02,0,.003,m,TS.uv)
    TS.feld(-.144,.006,.144,.074,SW,titel='OXYGEN  ·  MASK MIC');TS.feld(-.144,-.074,.144,.000,SW,titel='WINDSCREEN  ·  LIGHTS')
    for i,t in enumerate(('N','100%','EMERG','MIC','MASK','TEST')):x=-.118+i*.047;TS.txt(x,.0490,t,.0044);(kipp(SB,x,.026,0,1 if i%2 else -1) if i in(3,4) else knopf(SB,x,.026,0,.0105,.014,geriffelt=18))
    for i,t in enumerate(('WIPER','DEMIST','CHART','FLOOR','PANEL')):x=-.112+i*.056;TS.txt(x,-.0250,t,.0044);knopf(SB,x,-.048,0,.0120,.015,geriffelt=20);TS.bogen(x,-.048,.0185,140,400)
    TS.fertig(.7);sauerstoff(KO,s*.115,.004,.170,.150);kopfhoerer(KO,-s*.055,.0,.004)
    KB=lambda v,KO=KO,s=s:KO(np.array([-s*.33+v[0],-.004+v[1],.010+v[2]]));KB.R=KO.R;sicherungen('rj_sich%s.png'%n,KB,.36,.150,('GEN 1,GEN 4,TRU 1,TRU 2,INV,BATT,AC ESS,DC ESS,EFIS 1,EFIS 2,FMS,ADC,AP,YD,ELEV TR,RUD TR,FLAPS,SPOIL,GEAR,A-SKID,COM,NAV,ADF,XPDR,WXR,GPWS,LAND LT,STROBE').split(','),7,FE,.0040)
    # Kartenlampe am Fensterrahmen, Kartenhalter, Bugradsteuer links
    q=SC.p(s*(SC.idx[2]+.02),.05,.0);P,m=fm((.06,.062,.066),30,.3);rohr(P,_fein([q,q+[-s*.05,.02,.02],q+[-s*.10,.05,.10],q+[-s*.12,.04,.17]],14),.0045,m,8);_dreh(P,lambda v,q=q,s=s:q+np.array([-s*.12+v[0],.04+v[1],.165+v[2]]),[(0,.008),(.03,.014),(.045,.015),(.046,.011)],m,16)
    if s<0:P,m=fm((.05,.052,.056),35,.35);K=lambda v:KO(np.array([-.165+v[0],-.062+v[1],.0+v[2]]));_dreh(P,K,[(0,.034),(.022,.030),(.026,.024),(.050,.022),(.052,.040),(.064,.042),(.070,.036),(.0705,1e-4)],m,28)
    griff((s*.965,.120,-.10),(s*.965,.120,.26),(-s,0,0),.013,.055,(.12,.122,.126))
horn(-.50,(-.50,-.045,-.415),None,.165,(0.10,0.103,0.11),boden=(-.50,-.86,-.52),hoch=.135);horn(.50,(.50,-.045,-.415),None,.165,(0.10,0.103,0.11),boden=(.50,-.86,-.52),hoch=.135)
pedale(-.50,-.66,-.90,ab=.12);pedale(.50,-.66,-.90,ab=.12);sitz(-.50,-.22,.16,.46,STO,boden=-.92);sitz(.50,-.22,.16,.46,STO,boden=-.92)
zusatz(ZUS)
