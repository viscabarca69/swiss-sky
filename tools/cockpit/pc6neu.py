# Porter P-6 (PC-6 B2-H4): ganzes Cockpit neu gebaut. Runde Uhren, Motoruhren rechts, Funk in der Mitte, Steuerknüppel, grosse Türfenster, Flügelstrebe und Motorhaube sichtbar. Auge (-0.27,0.50,0).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.40,0];OPT['uvfest']=1
LED=kachel('p6_leder.png',(28,29,31),'leder');HEL=kachel('p6_hell.png',(120,130,137),'plast');POL=kachel('p6_blau.png',(24,72,108),'leder');STO=kachel('p6_sitz.png',(70,40,32),'leder');TEP=kachel('p6_boden.png',(74,76,78),'metall');DUN=kachel('p6_dunkel.png',(58,60,63),'plast')
IB=rahmen((0,.0,-.72),-8);FA=(118,125,130);FE=(104,111,116);SW=(30,32,35);TC=(20,21,23)
T=Tafel('p6_brett.png',-.57,-.20,.57,.240,3500,FA);_tx=T.txt;T.txt=lambda x,y,t,m=.0032,c=TC,**k:_tx(x,y,t,m,c,**k)
UM=[(-.565,-.06),(-.560,.08),(-.535,.150),(-.47,.190),(-.32,.215),(-.12,.228),(.12,.228),(.32,.215),(.47,.190),(.535,.150),(.560,.08),(.565,-.06),(.56,-.19),(-.56,-.19)]
UHR=dict(asi=(0,1),ai=(1,1),alt=(2,1),tc=(0,0),hsi=(1,0),vsi=(2,0));MOT=dict(trq=(0,1),itt=(1,1),ng=(2,1),np=(3,1),uhr=(4,1),ff=(0,0),oel=(1,0),tank=(2,0),volt=(3,0),flap=(4,0))
def rundinstr(k,x,y,r,txt=None):
    at,(a,b),n=('uhren',UHR[k],3) if k in UHR else ('motor',MOT[k],5);uhr3d(IB,x,y,r);bild(at,IB,x-r,y-r,x+r,y+r,.0012,(a/n,b/2,(a+1)/n,(b+1)/2));P,m=fm((0.30,0.31,0.33),60,.6)
    for w in(45,135,225,315):q=math.radians(w);_dreh(P,lambda v:IB(np.array([x+math.cos(q)*r*1.27,y+math.sin(q)*r*1.27,0])+v),[(0,.0028),(.0012,.0024),(.0013,1e-4)],m,10)
    if txt:T.txt(x,y-r*1.16-.0070,txt,.0036)
T.feld(-.440,-.030,-.130,.195,FE)
for k,x,y in(('asi',-.385,.135),('ai',-.285,.135),('alt',-.185,.135),('tc',-.385,.030),('hsi',-.285,.030),('vsi',-.185,.030)):rundinstr(k,x,y,.0410)
rundinstr('uhr',-.497,.105,.0290,'CLOCK');rundinstr('flap',-.497,.020,.0290,'FLAP')
for i,(x,y) in enumerate(((-.236,.083),(-.334,.083))):knopf(IB,x,y,0,.0060,.010)
T.feld(.128,-.030,.545,.195,FE);TX=dict(trq='TORQUE',itt='ITT',ng='Ng',np='PROP',ff='FUEL FLOW',oel='OIL',tank='FUEL QTY',volt='VOLT · AMP')
for i,k in enumerate(('trq','itt','ng','np')):rundinstr(k,.185+i*.098,.142,.0365,TX[k])
for i,k in enumerate(('ff','oel','tank','volt')):rundinstr(k,.185+i*.098,.036,.0365,TX[k])
# Mitte: Karte, Funk
T.feld(-.118,-.030,.118,.195,SW)
Q,mq=fm((0.050,0.053,0.058),40,.4);ring(Q,IB,-.090,.098,.090,.186,.006,0,.016,.003,mq,.005);bild('gps',IB,-.090,.098,.090,.186,.0060)
for s in(-1,1):knopf(IB,s*.106,.170,0,.0065,.014,geriffelt=14);knopf(IB,s*.106,.115,0,.0065,.014,geriffelt=14)
K6=lambda v:IB(np.array([0,0,.006])+np.asarray(v,float));K6.R=IB.R;W,mw=fm((0.75,0.75,0.72),40,.4)
y=.074;fase(Q,IB,-.112,y-.0160,.112,y+.0160,0,.006,.002,mq);bild('funk',IB,-.075,y-.0095,.075,y+.0095,.0064);[(knopf(K6,s*.095,y,0,.0068,.012,geriffelt=14),fase(W,K6,s*.080-.0028,y-.007,s*.080+.0028,y-.002,0,.003,.0008,mw)) for s in(-1,1)]
y=.014;fase(Q,IB,-.112,y-.0380,.112,y+.0380,0,.006,.002,mq);bild('kln',IB,-.070,y-.0170,.070,y+.0320,.0064);[(drehknopf(K6,p,l,s*.0925,y+.012,.0085,h=.018)) for s,p,l in((-1,'zusatz/gpss','Navigationsgerät: Seite'),(1,'zusatz/gpsz','Navigationsgerät: Flugplatz wählen'))]
druck(K6,'zusatz/gpsdir','Direkt dorthin',0,y-.0275,.030,.0095,c=(.14,.145,.155),hz=.0035);[druck(K6,'zusatz/gps'+k,t,x,y-.0275,.022,.0095,c=(.14,.145,.155),hz=.0035) for k,t,x in(('nrst','Nächste Plätze',-.040),('clr','Zurück',.040))]
P=teil('ktext','p6_gps.png');m=_mat(P,(1,1,1),sh=20,sp=.2);TG=Tafel('p6_gps.png',-.112,-.005,.112,.005,5200,(38,40,44));TG.txt(-.040,0,'NRST',.0050);TG.txt(0,0,'DIRECT',.0050);TG.txt(.040,0,'CLR',.0050);TG.txt(-.0925,0,'PAGE',.0050);TG.txt(.0925,0,'WPT',.0050);TG.fertig(.3);_poly(P,K6,[(-.108,y-.0365,.0002),(.108,y-.0365,.0002),(.108,y-.0335,.0002),(-.108,y-.0335,.0002)],m,[TG.uv(-.108,-.003),TG.uv(.108,-.003),TG.uv(.108,.003),TG.uv(-.108,.003)])
ring(Q,IB,-.130,.2010,.130,.2210,.003,0,.008,.002,mq,.002);bild('melde',IB,-.130,.2010,.130,.2210,.0028)
# Schalterreihe
CS='controls/switches/';ZS=('EIN','AUS');RO=dict(f=[.82,.14,.1])
T.feld(-.545,-.108,.545,-.038,FE)
for i,(p,l,kw) in enumerate(((CS+'battery-click','BATTERY',RO),(CS+'generator-click','GENERATOR',RO),(CS+'aux_fuel_pump-click','FUEL PUMP',{}),(CS+'ignition-click','IGNITION',{}))):schalter(T,IB,-8,0,0.0,-.510+i*.050,-.076,p,l,.0036,ZS,**kw)
T.txt(-.300,-.0530,'STARTER',.0040);druck(IB,CS+'starter-click','Anlasser',-.300,-.078,.024,.018,c=(.80,.80,.76))
for i,(p,l) in enumerate(((CS+'light_position-click','NAV'),(CS+'light_beacon-click','BEACON'),(CS+'light_strobe-click','STROBE'),(CS+'light_landing_L-click','LAND L'),(CS+'light_landing_R-click','LAND R'),(CS+'light_instr-click','PANEL'),(CS+'light_cabin-click','CABIN'),('controls/anti-ice/pitot-heat','PITOT'))):schalter(T,IB,-8,0,0.0,-.230+i*.050,-.076,p,l,.0036,ZS)
for i,t in enumerate(('INERT SEP','WINDSHLD','HEAT','VENT')):x=.205+i*.052;T.txt(x,-.0530,t,.0036);knopf(IB,x,-.082,0,.0090,.022 if i else .014,(0.09,0.092,0.098))
T.txt(.455,-.0530,'DIM',.0036);drehknopf(IB,'zusatz/dim','Helligkeit',.455,-.082,.0100,f=-270.0,h=.019,schritt=.05);T.bogen(.455,-.082,.0150,140,400);T.txt(.510,-.0530,'PHONES',.0034);[_dreh(Q,lambda v,x=x:IB(np.array([x,-.082,0])+v),[(0,.0050),(.003,.0050),(.003,.0030),(-.01,.0028)],mq,14) for x in(.500,.520)]
# Sicherungen in der untersten Reihe
Q2,m2=fm((0.05,0.052,0.056),35,.35)
for i,t in enumerate('BAT,GEN,STARTER,IGN,FUEL P,COM 1,COM 2,NAV 1,XPDR,GPS,ADF,INSTR,ANN,NAV LT,STROBE,LAND,PITOT,FLAPS,TRIM,HEAT'.split(',')):x=-.500+i*.0526;T.txt(x,-.1610,t,.0032);_dreh(Q2,lambda v,x=x:IB(np.array([x,-.143,0])+v),[(0,.0064),(.003,.0064),(.0035,.0044),(.010,.0044),(.0102,1e-4)],m2,14)
T.txt(-.500,.178,'P-6  PORTER',.0044);T.txt(.500,.2010,'HB-FLP',.0052)
for x,y in((-.55,.0),(.55,.0),(-.55,-.18),(.55,-.18),(0,-.18),(-.15,.212),(.15,.212)):T.schraube(x,y,.0028)
P=teil('brett','p6_brett.png');m=_mat(P,(1,1,1),sh=18,sp=.13);platte(P,IB,UM,m,T,0,.0022);T.fertig(.8)
blendschutz([IB((x,y,0)) for x,y in [(-.565,-.09)]+UM[0:12]+[(.565,-.09)]],LED,.26,hoehe=.012,vor=.004,ab=.10,xw=.57)
R_=teil('rohr',HEL);rr=_mat(R_,(1,1,1),sh=45,sp=.4);rohr(R_,_fein([IB((x*1.01,y+.016,.012)) for x,y in [(-.562,-.15)]+UM[0:12]+[(.562,-.15)]],60),.0215,rr,18)
for x in(-.40,-.14,.14,.40):y=np.interp(x,[q[0] for q in UM[1:11]],[q[1] for q in UM[1:11]]);k=IB((x*1.01,y+.016,.012));_dreh(R_,lambda v,k=k:k+np.array([v[2]-.009,v[0],v[1]]),[(0,.0235),(.018,.0235)],rr,18)
PO=teil('polster',POL);po=_mat(PO,(1,1,1),sh=12,sp=.10);polster(PO,lambda v:IB(np.array([v[0],-.200+v[1],.012+v[2]])),-.560,-.030,-.150,.018,-.020,.034,po,.4,6);polster(PO,lambda v:IB(np.array([v[0],-.200+v[1],.012+v[2]])),.150,-.030,.560,.018,-.020,.034,po,.4,6)
# offene Technik unter dem Brett: Rohre, Kabelbäume, Schläuche
for q,rad,c in(([(-.55,-.24,-.80),(-.20,-.26,-.86),(.15,-.24,-.84),(.55,-.26,-.80)],.011,(.42,.45,.47)),([(-.50,-.30,-.84),(-.10,-.33,-.90),(.30,-.30,-.88),(.52,-.33,-.84)],.007,(.05,.052,.056)),([(-.40,-.22,-.78),(-.34,-.40,-.86),(-.30,-.62,-.90)],.008,(.05,.052,.056)),([(.36,-.22,-.78),(.32,-.42,-.88),(.38,-.70,-.92)],.010,(.42,.45,.47)),([(-.20,-.22,-.78),(-.22,-.44,-.88),(-.14,-.72,-.92)],.006,(.55,.10,.06)),([(.20,-.22,-.80),(.18,-.38,-.88),(.26,-.60,-.92)],.005,(.70,.62,.10))):P,m=fm(c,40,.35);rohr(P,_fein(q,22),rad,m,8)
P,m=fm((0.05,0.052,0.056),40,.4);KK=rahmen((0,.700,-.545),6);fase(P,KK,-.034,-.030,.034,.030,-.03,.022,.008,m);bild('kompass',KK,-.022,-.014,.022,.014,.0225)
# ================= Hebelkasten =================
CK=rahmen((0,-.275,-.600),-48);TK=Tafel('p6_hebel.png',-.135,-.130,.135,.120,4000,FE);_tk=TK.txt;TK.txt=lambda x,y,t,m=.0032,c=TC,**k:_tk(x,y,t,m,c,**k);P=teil('konsole','p6_hebel.png');m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,CK,-.135,-.130,.135,.120,-.16,0,.005,m,TK.uv)
SL,sm=fm((0.012,0.012,0.013),5,.02)
for x in(-.085,-.030,.025,.090):fase(SL,CK,x-.0045,-.070,x+.0045,.080,-.0005,.0007,.0003,sm)
for x,t in((-.085,'POWER'),(-.030,'PROP'),(.025,'COND'),(.090,'FLAPS')):TK.txt(x,.0920,t,.0050)
for y,t in((.070,'MAX'),(-.060,'IDLE')):TK.txt(-.110,y,t,.0040)
for y,t in((.070,'HIGH'),(.005,'IDLE'),(-.060,'CUT')):TK.txt(.045,y,t,.0040,an='lm')
for y,t in((.070,'UP'),(.022,'T/O'),(-.022,'APP'),(-.066,'LDG')):TK.txt(.103,y,t,.0042,an='lm')
hebel3d(TK,CK,'controls/engines/engine/throttle','Leistung',(-.085,.005,-.090),42.0,griff_kugel((0.045,0.047,0.052),.0195,.150),.160,20.0)
hebel3d(TK,CK,'zusatz/prop','Propeller (hinten = Segelstellung)',(-.030,.005,-.090),-42.0,griff_kugel((0.80,0.62,0.06),.0170,.145),.155,-22.0)
hebel3d(TK,CK,'engines/pt6a/condition','Condition',(.025,.005,-.090),21.0,griff_kugel((0.75,0.06,0.05),.0170,.145),.155,20.0)
hebel3d(TK,CK,'controls/flight/flaps','Klappen',(.090,.005,-.090),-42.0,griff_quer((0.86,0.86,0.83),.0095,.036,.138),.132,-22.0)
TK.txt(-.075,-.0950,'FUEL VALVE',.0042);ZUS.append(dict(ohne=1,pos=[float(q) for q in CK((0,0,0))],rot=[-48,0],w=1,h=1,schalter=[dict(p='consumables/fuel/switch-position',l='',x=-.075,y=-.113,zu=['OPEN','SHUT'],f=[.8,.12,.08],tipp='Treibstoff-Hauptventil'),dict(p='controls/gear/brake-parking',l='',x=.060,y=-.113,zu=['SET','OFF'],f=[.85,.55,.08],tipp='Parkbremse')]));TK.txt(.060,-.0950,'PARK BRAKE',.0042);TK.fertig(.9)
P=teil('sockel',HEL);m=_mat(P,(1,1,1),sh=8,sp=.05)
for s in(-1,1):flaeche(P,(s*.134,-.16,-.74),(s*.134,-.36,-.515),(s*.134,-.80,-.50),(s*.134,-.80,-.86),m,12,12,(4,5),zu=[s*2,-.4,-.4])
flaeche(P,(-.134,-.355,-.512),(.134,-.355,-.512),(.134,-.80,-.50),(-.134,-.80,-.50),m,8,12,(3,5),zu=[0,-.4,1]);flaeche(P,(-.60,-.18,-.69),(.60,-.18,-.69),(.60,-.80,-.90),(-.60,-.80,-.90),m,22,12,(10,6),zu=[0,.2,.4])
# Trimmrad links, Klappenkurbel und Lampe an der Decke
P,m=fm((0.05,0.052,0.057),30,.3);K=lambda v:np.array([-.168-v[2],-.42+v[1],-.33+v[0]]);_dreh(P,K,[(0,.075),(.002,.090),(.018,.090),(.020,.075),(.0205,.020),(.026,.018),(.027,1e-4)],m,36);Q,mq=fm((0.9,0.9,0.88),20,.2);[fase(Q,lambda v,a=a:K((math.cos(a)*.0903-math.sin(a)*v[0],math.sin(a)*.0903+math.cos(a)*v[0],.010+v[1])),-.004,-.008,.004,.008,-.001,.0005,.0002,mq) for a in np.linspace(0,2*math.pi,7)[:-1]]
SC=Schale([(.0,.268,-1.03),(.36,.256,-.995),(.590,.226,-.80),(.628,.070,-.42),(.640,.030,.12),(.640,.030,.60)],[(.0,.796,-.535),(.34,.800,-.512),(.500,.786,-.372),(.552,.768,-.08),(.565,.762,.30),(.565,.762,.60)],H0=.70,unten=.050,oben=.045,bauch=.012)
h=SC.H;FEN=[fenster(SC,0,.019,2,.024,.012,h-.020,.030),fenster(SC,2,.024,3,.022,.012,h-.022,.030),fenster(SC,3,.022,4,.040,.016,h-.024,.045)]
verkleide(SC,FEN,HEL,dick=.020,schrauben=.040,rs=.0021,cs=(.30,.34,.37),dichtung=.007,sh=40,sp=.35)
DE=himmel(SC,HEL,dach=.030,hinten=.02,anlauf=.20)
_ni,_nm=fm((.30,.34,.37),40,.3,NO)
for x in(-.42,-.21,.0,.21,.42):# Spanten und Nieten an der Decke
    sp_=teil('spant',HEL);sm_=_mat(sp_,(.96,.96,.96),NO,sh=40,sp=.35);rohr(sp_,[np.array([x,DE.H(x,z)-.006,z]) for z in np.linspace(-.34,.58,24)],0,sm_,8,flach=(.030,.012))
    for z in np.linspace(-.32,.56,24):
        for q in(-.009,.009):B_=DE(x+q,z,.012);_dreh(_ni,B_,[(0,.0021),(.0008,.0016),(.0009,1e-4)],_nm,6)
OB=rahmen((0,DE.H(0,-.12)-.024,-.12),88);TO=Tafel('p6_oben.png',-.11,-.085,.11,.085,4200,FE);_to=TO.txt;TO.txt=lambda x,y,t,m=.0032,c=TC,**k:_to(x,y,t,m,c,**k);P=teil('oben','p6_oben.png');m=_mat(P,(1,1,1),NO,20,0.0,.16);fase(P,OB,-.11,-.085,.11,.085,-.03,0,.005,m,TO.uv);TO.txt(-.055,.068,'EMER FLAP CRANK',.0040);TO.txt(.055,.068,'STAB TRIM',.0040);TO.txt(.055,-.070,'NOSE UP     NOSE DN',.0036)
P,m=fm((0.72,0.07,0.05),50,.5);_dreh(P,lambda v:OB(np.array([-.055,0,0])+v),[(0,.020),(.012,.020),(.016,.014),(.017,1e-4)],m,24);rohr(P,[OB((-.055,0,.012)),OB((-.055,.045,.020))],.006,m,10);_dreh(P,lambda v:OB(np.array([-.055,.045,.018])+v),[(0,.010),(.030,.012),(.034,.008),(.0345,1e-4)],m,16)
ring(*(lambda q:(q[0],OB,.020,-.040,.090,.040,.004,0,.006,.0015,q[1],.001))(fm((0.05,0.052,0.056),40,.4)));[TO.linie([(.034+i*.0105,-.012),(.034+i*.0105,.012)]) for i in range(5)];fase(*(lambda q:(q[0],OB,.0535,-.016,.0565,.016,.001,.003,.0006,q[1]))(fm((.95,.95,.9),20,.2)));TO.fertig(.8)
# ================= Seiten, Boden, Rückwand =================
seitenwand(SC,HEL,-.80,s0=SC.idx[1]+.05,ein=.015,sh=40,sp=.35);boden_rueck(TEP,HEL,.66,-.80,-1.2,.60,.90);eckleiste(SC,DE,.598,-.80,.90,(.40,.44,.47),r=.014)
for s in(-1,1):# Türstreben und Nietreihen
    for q in(.10,SC.idx[4]-SC.idx[3]-.10):p0=SC.roh(s*(SC.idx[3]+q),-.050);sp_=teil('spant',HEL);sm_=_mat(sp_,(.96,.96,.96),NO,sh=40,sp=.35);rohr(sp_,[p0+np.array([-s*.010,-k*.62,0]) for k in np.linspace(0,1,10)],0,sm_,8,flach=(.034,.014))
    for q in np.arange(SC.idx[2]+.05,SC.L-.05,.040):p0=SC.p(s*q,-.038,.0);nn=SC.n(s*q,-.038);_dreh(_ni,lambda v,p0=p0,s=s:p0+np.array([-s*v[2],v[1],v[0]]),[(0,.0021),(.0008,.0016),(.0009,1e-4)],_nm,6)
for s in(-1,1):# Türen: Griffe, Taschen
    P,m=fm((0.55,0.56,0.58),80,.9);K=lambda v:np.array([s*(.600-v[2]),-.10+v[1],-.10+s*v[0]]);fase(P,K,-.055,-.009,.055,.009,.008,.020,.004,m);W=teil('tasche',DUN);wm=_mat(W,(1,1,1),sh=8,sp=.05);fase(W,lambda v:np.array([s*(.605-v[2]),-.36+v[1],-.16+s*v[0]]),-.20,-.095,.20,.095,0,.045,.015,wm,lambda x,y:(x*5,y*5))
    # Flügelstrebe aussen
    A=teil('strebe');am=_mat(A,(.40,.41,.425),sh=61,sp=.35);rohr(A,[(s*(.72+k*2.6),-.62+k*1.46,.05+k*.12) for k in np.linspace(0,1,14)],0,am,18,flach=(.135,.050))
fluegel('fluegel',[(.56,.885,-.40,1.95),(1.4,.890,-.40,1.95),(3.0,.900,-.40,1.95),(4.6,.910,-.40,1.95)],None)
haube('haube',[(-1.00,.60,.215,-.20),(-1.30,.585,.180,-.22),(-1.80,.530,.120,-.24),(-2.40,.455,.055,-.26),(-2.90,.370,-.015,-.28),(-3.15,.300,-.070,-.28)]);propeller(0,-.26,-3.16,.8,.20)
for x in(-.27,.27):knueppel(x,(-.79,-.34),.46);pedale(x,-.56,-.84,ab=.085);sitz(x,-.24,.13,.44,POL,(1,1,1),.56,0,boden=-.80)
zusatz(ZUS)
