# Edelweiss E-160 (nach Vorbild H160/ACH160): eigenes Cockpit. Vier hohe Bildschirme nebeneinander, Reserveinstrument in der Mitte, Touch-Geräte in der Konsole, schmale Karbonpfosten, Fussfenster, Leder und Champagner. Pilot rechts, Auge (0.40,0.44,0.42).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.15,.40];OPT['uvfest']=1
LED=kachel('ee_leder.png',(24,25,28),'leder');CRE=kachel('ee_creme.png',(178,166,148),'leder');COG=kachel('ee_cognac.png',(92,55,34),'leder');DUN=kachel('ee_dunkel.png',(38,40,44),'plast');TEP=kachel('ee_teppich.png',(50,46,44),'stoff');ALC=kachel('ee_alcantara.png',(172,161,144),'stoff')
CHA=(.80,.66,.42);KRAGEN=CHA;FE=(33,35,40);TF_=(46,48,54)
def karbonkachel(n,c=(44,46,51)):
    q=512;b=16;yy,xx=np.mgrid[0:q,0:q];i,j=xx//b,yy//b;k=((i+j)%4<2);u=(xx%b)/b;v=(yy%b)/b;g=np.where(k,.66+.50*np.sin(math.pi*v),.50+.34*np.sin(math.pi*u));a=np.array(c,np.float32)*g[...,None];return _reg(n,_I.fromarray(np.clip(a,0,255).astype(np.uint8)))
KAR=karbonkachel('ee_karbon.png')
def karbon(T):
    w,h=T.w,T.h;b=max(6,int(.0021*T.k));yy,xx=np.mgrid[0:h,0:w];i,j=xx//b,yy//b;k=((i+j)%4<2);u=(xx%b)/b;v=(yy%b)/b;g=np.where(k,.74+.42*np.sin(math.pi*v),.60+.30*np.sin(math.pi*u));a=np.asarray(T.im).astype(np.float32)*g[...,None];T.im=_I.fromarray(np.clip(a,0,255).astype(np.uint8));T.d=_D.Draw(T.im)
def gold(pts,r=.0014,n=6):Q,mq=fm(CHA,95,.95);rohr(Q,pts,r,mq,n)
# ================= Instrumentenbrett =================
IB=rahmen((0,.055,-.300),-14);T=Tafel('ee_brett.png',-.475,-.135,.475,.150,3400,TF_);karbon(T)
UM=[(-.470,-.06),(-.466,.05),(-.448,.108),(-.40,.136),(-.20,.146),(.20,.146),(.40,.136),(.448,.108),(.466,.05),(.470,-.06),(.462,-.128),(-.462,-.128)]
P0,m0=fm((0.020,0.021,0.024),70,.6)
def schirm(k,x,y):# hoher Bildschirm mit Tastenleisten oben und unten
    B=lambda v:IB(np.array([x,y,0])+v);sw,sh=.150,.190;R=(-sw/2,-sh/2,sw/2,sh/2);ring(P0,B,*R,.013,0,.0145,.0035,m0,.0090);bild(k,B,*R,.0100);Q,mq=fm((.13,.135,.145),35,.3);W_,mw=fm((.55,.56,.55),15,.15)
    for a in(-1,1):
        for i in range(6):px=-.060+i*.024;fase(Q,lambda v,px=px,a=a:B(np.array([px,a*(sh/2+.0070),.0135])+v),-.0085,-.0042,.0085,.0042,0,.0032,.0009,mq);fase(W_,lambda v,px=px,a=a:B(np.array([px,a*(sh/2+.0070),.0167])+v),-.0040,-.0005,.0040,.0005,0,.0002,.0001,mw)
    e=.0135;gold([B(np.array(q)) for q in((-sw/2-e,-sh/2-e,.008),(sw/2+e,-sh/2-e,.008),(sw/2+e,sh/2+e,.008),(-sw/2-e,sh/2+e,.008),(-sw/2-e,-sh/2-e,.008))],.0010)
schirm('fnd1',-.352,.010);schirm('nd1',-.172,.010);schirm('vms',.172,.010);schirm('fnd2',.352,.010)
# Mitte: Reserveinstrument, Fahrwerk, Uhr
T.txt(0,.127,'STANDBY',.0032);ring(P0,IB,-.044,.034,.044,.118,.006,0,.012,.002,m0,.004);bild('isis',IB,-.044,.034,.044,.118,.0055)
T.feld(-.060,-.046,.060,.022,FE);T.txt(-.030,.013,'GEAR',.0034)
for x,y,t in((-.030,-.004,'N'),(-.046,-.022,'L'),(-.014,-.022,'R')):leuchte(IB,x,y,0,.012,.009,(.1,.9,.3));Q=teil('gruen');mg=_mat(Q,(0.10,0.95,0.35),em=(0.10,0.95,0.35));fase(Q,lambda v,x=x,y=y:IB(np.array([x,y,.0024])+v),-.0055,-.0040,.0055,.0040,0,.0010,.0003,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop('zusatz/gruen')]});T.txt(x,y-.0090,t,.0026)
def radgriff(P,KB):m=_mat(P,(0.90,0.90,0.88),sh=50,sp=.45);_dreh(P,lambda v:KB((v[2]-.008,v[0],.044+v[1])),[(0,.009),(.0015,.0125),(.0145,.0125),(.016,.009),(.0161,1e-4)],m,22)
T.txt(.020,.013,'UP',.0032);T.txt(.020,-.038,'DN',.0032);T.d.rounded_rectangle([T.X(.030),T.Y(.017),T.X(.042),T.Y(-.041)],8,fill=(8,8,9));hebel3d(T,IB,'zusatz/gear','Fahrwerkhebel',(.036,-.012,-.010),56.0,radgriff,.044,28.0)
T.feld(-.060,-.126,.060,-.052,FE);uhr3d(IB,-.030,-.088,.024);bild('uhr',IB,-.0542,-.1122,-.0058,-.0638,.0015);T.txt(.030,-.066,'BRIGHT',.0032);drehknopf(IB,'zusatz/dim','Helligkeit',.030,-.092,.0110,f=-270.0,h=.018,schritt=.05,c=(.10,.102,.108));T.bogen(.030,-.092,.0165,140,400)
for s in(-1,1):
    for i,t in enumerate(('BARO','CRS')):T.txt(s*.172-.030+i*.060,-.103,t,.0030);knopf(IB,s*.172-.030+i*.060,-.119,0,.0078,.012,(.10,.102,.108),geriffelt=16)
    for i,t in enumerate(('BARO','HDG')):T.txt(s*.352-.030+i*.060,-.103,t,.0030);knopf(IB,s*.352-.030+i*.060,-.119,0,.0078,.012,(.10,.102,.108),geriffelt=16)
T.txt(-.262,-.118,'EDELWEISS  E-160',.0044,(196,168,116));T.txt(.262,-.118,'HB-ZLU',.0050,(196,168,116))
P=teil('brett','ee_brett.png');m=_mat(P,(1,1,1),sh=55,sp=.40);platte(P,IB,UM,m,T,0,.0028);T.fertig(.25)
P=teil('brettkasten',LED);m=_mat(P,(1,1,1),sh=14,sp=.12);U=UM[-1:]+UM[:-1];loft(P,[[IB((x,y,.0)) for x,y in U],[IB((x*.985,y*.97,-.12)) for x,y in U],[IB((x*.80,y*.60-.03,-.27)) for x,y in U]],m,lambda a,b:(a*3,b*6),zu=None)
flaeche(P,IB((-.462,-.128,-.001)),IB((.462,-.128,-.001)),IB((.40,-.10,-.24)),IB((-.40,-.10,-.24)),m,16,6,(8,3),zu=[0,-1,0])
BL=[(-.474,.0),(-.470,.055),(-.452,.112),(-.40,.140),(-.20,.150),(0,.151),(.20,.150),(.40,.140),(.452,.112),(.470,.055),(.474,.0)]
blendschutz([IB((x,y,0)) for x,y in BL],LED,.24,hoehe=.022,vor=.048,xw=.44);ziernaht([IB((x,y+.0098,.0480)) if abs(x)<.42 else IB((x*1.013,y+.003,.0480)) for x,y in BL[1:-1]],c=(.78,.62,.38))
Q,mq=fm((1.0,.80,.48),10,.1,em=(.42,.31,.16));rohr(Q,_fein([IB((x*.985,y-.0050,.026)) for x,y in BL[1:-1]],80),.0013,mq,6)
for s in(-1,1):# Warnlampen
    K=rahmen((s*.352,.222,-.300),-10);P,m=fm((0.05,0.052,0.056),35,.35);fase(P,K,-.042,-.012,.042,.012,-.05,0,.003,m)
    for q,c,p in((-1,(.95,.12,.06),'zusatz/mw'),(1,(1.0,.62,.05),'zusatz/mc')):leuchte(K,q*.019,0,0,.034,.017,c);Q=teil('mw');mg=_mat(Q,c,em=c);fase(Q,lambda v,q=q,K=K:K(np.array([q*.019,0,.0026])+v),-.016,-.0075,.016,.0075,0,.0008,.0003,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
# ================= Mittelkonsole: schräges Oberteil und Ablage =================
CK=rahmen((0,-.232,-.060),-58);TK=Tafel('ee_konsole.png',-.132,-.240,.132,.170,3300,TF_);karbon(TK);P=teil('konsole','ee_konsole.png');m=_mat(P,(1,1,1),sh=55,sp=.40);fase(P,CK,-.132,-.240,.132,.170,-.08,0,.005,m,TK.uv)
for s in(-1,1):gold([CK(np.array(q)) for q in((s*.1325,-.236,-.001),(s*.1325,.166,-.001))])
TK.feld(-.124,.108,.124,.164,FE);TK.txt(0,.158,'AFCS',.0034)
for i,(p,l) in enumerate((('zusatz/ap','AP'),('zusatz/aphdg','HDG'),('zusatz/apnav','NAV'),('zusatz/apapr','APP'),('zusatz/apalt','ALT'))):x=-.092+i*.030;TK.txt(x,.1455,l,.0036);druck(CK,p,l,x,.1300,.0240,.0150)
for x,p,l,t in((.066,'zusatz/apkurs','Kursmarke','HDG'),(.100,'zusatz/apsel','Zielhöhe','ALT')):TK.txt(x,.1485,t,.0034);drehknopf(CK,p,l,x,.1270,.0105,c=(.10,.102,.108))
for k,y in(('touch',.052),('touch2',-.040)):TK.feld(-.124,y-.044,.124,y+.046,FE);ring(P0,CK,-.094,y-.036,.056,y+.038,.006,0,.010,.002,m0,.003);bild(k,CK,-.094,y-.036,.056,y+.038,.004)
drehknopf(CK,'zusatz/gpsz','Flugplatz wählen',.092,.068,.0120,h=.020,c=(.10,.102,.108));TK.txt(.092,.0895,'SELECT',.0034);druck(CK,'zusatz/gpsdir','Direkt dorthin',.092,.028,.032,.016,c=(.12,.125,.135));TK.txt(.092,.0435,'DIRECT',.0034)
for i,t in enumerate(('VOL','SQ')):TK.txt(.092,-.0045-i*.046,t,.0034);knopf(CK,.092,-.0230-i*.046,0,.0105,.015,(.10,.102,.108),geriffelt=18)
TK.feld(-.124,-.160,.124,-.092,FE);TK.txt(0,-.099,'AUDIO  ·  CABIN',.0034)
for i,t in enumerate(('COM 1','COM 2','NAV','PA','CABIN','EMS')):
    x=-.100+i*.040;TK.txt(x,-.1120,t,.0030);P,m=fm((0.15,0.155,0.165),45,.4);fase(P,lambda v,x=x:CK(np.array([x,-.124,0])+v),-.0140,-.0058,.0140,.0058,0,.0045,.0010,m);P,m=fm((.35,.95,.55) if i in(0,2) else (.12,.14,.13),20,.2);fase(P,lambda v,x=x:CK(np.array([x,-.124,.0045])+v),-.0070,-.0009,.0070,.0009,0,.0004,.0001,m);knopf(CK,x,-.146,0,.0070,.010,(.10,.102,.108),geriffelt=14)
TK.feld(-.124,-.234,.124,-.166,FE)
for i,(t,g) in enumerate((('TRIM',None),('FLOATS',(.75,.08,.06)),('ELT',(.75,.08,.06)),('HEATER',None),('WIPER',None))):x=-.096+i*.036;TK.txt(x,-.180,t,.0030);kipp(CK,x,-.204,0,-1 if i else 1,schutz=g)
TK.txt(.092,-.180,'PARK BRAKE',.0030);ZUS.append(dict(ohne=1,pos=[float(q) for q in CK((0,0,0))],rot=[-58,0],w=1,h=1,schalter=[dict(p='controls/gear/brake-parking',l='',x=.092,y=-.206,zu=['',''],f=[.85,.12,.08],tipp='Radbremse')]));TK.fertig(.3)
P=teil('sockel',LED);m=_mat(P,(1,1,1),sh=12,sp=.10);a0,a1=CK((0,.17,0)),CK((0,-.24,0))
for s in(-1,1):flaeche(P,(s*.131,a0[1],a0[2]),(s*.131,a1[1],a1[2]),(s*.131,-.622,a1[2]),(s*.131,-.622,a0[2]-.02),m,14,12,(4,4),zu=[s*2,-.3,0]);flaeche(P,(s*.131,-.372,.09),(s*.131,-.372,.62),(s*.131,-.622,.62),(s*.131,-.622,.09),m,12,8,(5,3),zu=[s*2,-.4,.3])
W_=teil('ablage',COG);wm=_mat(W_,(1,1,1),sh=14,sp=.12);polster(W_,lambda v:np.array([v[0],-.372+v[2],.36-v[1]]),-.130,-.255,.130,.215,-.02,.040,wm,.25);flaeche(P,(-.131,-.366,.62),(.131,-.366,.62),(.131,-.622,.62),(-.131,-.622,.62),m,8,6,(2,2),zu=[0,-.4,2]);[becher(liegend(x,-.326,.200),.034) for x in(-.056,.056)]
# ================= Schale: Scheiben, Türen, Fussfenster =================
SC=Schale([(.0,-.060,-1.030),(.42,-.085,-.985),(.765,-.180,-.660),(.905,-.250,-.200),(.945,-.250,.450),(.945,-.250,1.300)],[(.0,.705,.060),(.38,.712,.100),(.655,.695,.240),(.825,.645,.370),(.868,.640,.800),(.868,.640,1.300)],unten=.075,oben=.07,bauch=.045)
h=SC.H;I=SC.idx
FEN=[fenster(SC,0,.022,2,.034,.026,h-.026,.080,((0,0),(.0,0),(-.010,-.010),(0,0))),fenster(SC,2,.040,4,.036,.034,h-.036,.100,((-.02,.01),(0,0),(0,0),(.020,-.02))),fenster(SC,4,.052,5,.055,.050,h-.055,.120)]
verkleide(SC,FEN,KAR,dick=.030,schrauben=.30,rs=.0030,cs=(.60,.61,.63),sh=70,sp=.45,uvs=7.0,fugen=[[(I[4]+.010,-.045),(I[4]+.010,h+.06)],[(I[2]+.006,-.045),(I[2]+.006,h+.06)]])
DE=himmel(SC,ALC,dach=.105,hinten=.05,anlauf=.34,fugen=[((-.44,.42),(-.44,1.28)),((.44,.42),(.44,1.28)),((-.78,.74),(.78,.74))])
wischer(SC,.070,.045,.130,.52,.030)
S2=Schale([(.090,-.610,-.650),(.38,-.610,-.640),(.680,-.590,-.450),(.895,-.560,-.170)],[(.060,-.125,-1.020),(.42,-.148,-.980),(.762,-.242,-.655),(.903,-.312,-.200)],unten=.03,oben=.0,bauch=.030)
F2=[fenster(S2,0,.040,1,-.140,.040,S2.H-.050,.075,((0,0),(-.02,.0),(.02,0),(0,0)))]
verkleide(S2,F2,DUN,dick=.028,schrauben=.20,rs=.0030,cs=(.55,.56,.58),name='nase')
P=teil('nasenmitte',DUN);m=_mat(P,(1,1,1),sh=8,sp=.05);flaeche(P,(-.10,-.62,-.66),(.10,-.62,-.66),(.10,-.085,-1.010),(-.10,-.085,-1.010),m,6,12,(2,5),zu=[0,0,0])
seitenwand(SC,CRE,-.635,s0=I[3]-.03,ein=.05)
for s in(-1,1):
    griff((s*.915,-.350,-.06),(s*.922,-.350,.20),(-s,0,0),.0125,.045,(.62,.52,.34));griff(SC.p(s*(I[2]+.012),h*.42,.0),SC.p(s*(I[2]+.012),h*.70,.0),SC.n(s*(I[2]+.01),h*.5),.011,.042,(.62,.52,.34))
    B=lambda v,s=s:np.array([s*(.925-v[2]),-.47+v[1],.16+v[0]*s]);Q=teil('tasche',COG);mc=_mat(Q,(1,1,1),sh=14,sp=.12);fase(Q,B,-.20,-.090,.20,.055,0,.036,.012,mc,lambda x,y:(x*4,y*4));gold([B(np.array(q)) for q in((-.196,.0565,.030),(.196,.0565,.030))])
    leselampe(DE(s*.57,.62),.022);duese(DE(s*.64,.86),0,0,.028);griff(DE(s*.72,.58)((0,0,0)),DE(s*.74,.82)((0,0,0)),(0,-1,0),.010,.040,(.62,.52,.34))
    sitz(s*.40,-.225,.60,.48,COG,rueck=.60,gurt=(.105,.085,.07),boden=-.622,faden=(.86,.78,.62),raute=1,paspel=(.20,.115,.07),schale=(.055,.052,.052))
    knueppel(s*.40,(-.60,.17),h=.40);pedale(s*.40,-.44,-.42,neig=-30)
    # Blattverstellhebel links vom Sitz: Drehpunkt am Boden, geht mit der Leistung hoch
    g=s*.40-.262;piv=np.array([g,-.535,.70]);Q=teil('kollektiv');mr=_mat(Q,(.30,.31,.33),sh=60,sp=.7);mk=_mat(Q,(.05,.052,.057),sh=30,sp=.3);mg=_mat(Q,CHA,sh=90,sp=.9);d=np.array([0,.34,-.94]);d/=np.linalg.norm(d);u=np.array([0,.94,.34]);rohr(Q,[piv,piv+d*.20,piv+d*.36],.0125,mr,14);rohr(Q,[piv+d*.35,piv+d*.42,piv+d*.475],.0195,mk,18);rohr(Q,[piv+d*.349,piv+d*.353],.0205,mg,18)
    R_=np.stack([np.array([1.,0,0]),d,np.cross(np.array([1.,0,0]),d)],1);KB=lambda v,R_=R_,piv=piv,d=d:piv+d*.500+R_@np.asarray(v,float);n0=len(Q['V']);fase(Q,KB,-.036,-.034,.036,.034,-.018,.020,.008,mk);rr=_mat(Q,(.72,.07,.05),sh=50,sp=.5);ww=_mat(Q,(.86,.86,.83),sh=50,sp=.4)
    for k,(a,b,mm) in enumerate(((-.018,.014,rr),(.018,.014,ww),(-.018,-.012,ww),(.018,-.012,mr))):_dreh(Q,lambda v,a=a,b=b:KB(np.array([a+v[0],b+v[1],.0195+v[2]])),[(0,.0070),(.006,.0066),(.0075,.0045),(.0076,1e-4)],mm,14)
    ANI.append({'o':[ix(Q)],'a':[1.0,0,0],'c':[float(q) for q in piv],'t':'rotate','p':prop('controls/engines/engine/throttle'),'f':17.0})
    P,m=fm((.05,.052,.057),15,.12);_dreh(P,lambda v,piv=piv:piv+np.array([v[0],v[2]-.085,-v[1]]),[(0,.052),(.03,.046),(.06,.034),(.095,.020)],m,20)
P,m=fm((.07,.072,.078),40,.4);rohr(P,[SC.p(0,h*.97,.012),SC.p(0,h*.80,.030)],.010,m,14);kompass_am_pfosten(SC,h*.80,.055,b=.022,hh=.015)
# ================= Kopfschalter =================
OB,OW=deckenrahmen(DE,.300,.560,.030);TO=Tafel('ee_oben.png',-.215,-.130,.215,.130,4400,TF_);karbon(TO);P=teil('oben','ee_oben.png');m=_mat(P,(1,1,1),NO,55,0.0,.40);fase(P,OB,-.215,-.130,.215,.130,-.03,0,.006,m,TO.uv);LI='controls/lighting/';RO=dict(f=[.82,.14,.1])
def reihe(x0,y,dx,L):
    for i,q in enumerate(L):schalter(TO,OB,OW,0,0.0,x0+i*dx,y,q[0],q[1],.0040,('EIN','AUS'),**(q[2] if len(q)>2 else {}))
TO.feld(-.207,.008,-.005,.123,FE,titel='ELECTRICAL');reihe(-.180,.072,.050,(('zusatz/batt','BAT MSTR',RO),('zusatz/gen1','GEN 1'),('zusatz/gen2','GEN 2'),('zusatz/avionik','AVIONICS')))
for i,t in enumerate(('EXT PWR','CABIN','AIR COND','SHED BUS')):TO.txt(-.180+i*.050,.0445,t,.0032);kipp(OB,-.180+i*.050,.025,0,-1 if i in(0,3) else 1)
TO.feld(.005,.008,.207,.123,FE,titel='ENGINES');[(TO.txt(x,.106,'ENG %d'%(i+1),.0044),wahl(TO,OB,'zusatz/main%d'%(i+1),'Triebwerk %d: OFF · IDLE · FLIGHT'%(i+1),x,.064,.0165,('OFF','IDLE','FLIGHT'),.0036,-52,52,c=(.70,.10,.07))) for i,x in enumerate((.056,.156))]
for i,x in enumerate((.040,.172)):TO.txt(x,.0335,'FIRE %d'%(i+1),.0034);druck(OB,'zusatz/feuer%d'%(i+1),'Triebwerk %d: Feuerlöscher'%(i+1),x,.0200,.040,.016,c=(.55,.06,.05))
TO.feld(-.207,-.123,-.005,.000,FE,titel='FUEL  ·  ICE');reihe(-.180,-.052,.050,(('zusatz/pumpe1','PUMP 1'),('zusatz/pumpe2','PUMP 2'),('zusatz/pitot','PITOT')));TO.txt(-.030,-.0330,'W/S HEAT',.0032);kipp(OB,-.030,-.052,0,1)
for i,t in enumerate(('X-FEED','VENT','FIRE TEST','LAMP TEST')):TO.txt(-.180+i*.050,-.0855,t,.0032);kipp(OB,-.180+i*.050,-.105,0,-1)
TO.feld(.005,-.123,.207,.000,FE,titel='LIGHTS');reihe(.032,-.052,.048,((LI+'nav-lights','POSITION'),(LI+'beacon','ACOL'),(LI+'landing-lights','LANDING'),('zusatz/licht','PANEL')))
for i,t in enumerate(('STROBE','SEARCH','CABIN','SIGNS')):TO.txt(.032+i*.048,-.0855,t,.0032);kipp(OB,.032+i*.048,-.105,0,-1 if i<2 else 1)
TO.fertig(.25)
for s in(-1,1):# Abschluss der Seitenverkleidung vorn
    a=I[3]-.03;q=SC.roh(s*a,-SC.ku*SC.H);P,m=fm(CHA,90,.9);rohr(P,[(q[0]-s*.05*k**1.6-s*.006,q[1]+(-.625-q[1])*k,q[2]) for k in np.linspace(0,1,14)],.0085,m,10)
boden_rueck(TEP,CRE,.975,-.622,-1.02,1.29,.92,(.9,.9,.9));eckleiste(SC,DE,1.288,-.622,.92,(.10,.085,.075),r=.014)
kopfhoerer(liegend(-.02,-.332,.40),0,0)
zusatz(ZUS)
