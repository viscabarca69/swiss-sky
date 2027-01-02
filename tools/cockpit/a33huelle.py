# L-330neo und L-340: Fenster, Pfosten, Decke, Seitenwände und Konsolen neu (die Vorlage hat dort nur grobe Kästen). Vorbild: Fotos aus Airbus-Cockpits (blaugrau lackierte Verkleidung).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.30,.10]
for P in PARTS:# Kopfschalter waren fast schwarz: grau wie in echt; Schutzklappen dunkler rot
    if P['tex']=='A330-overhead-background.png':P['mats']=[[1.0,1.06,1.16,*q[3:]] for q in P['mats']]
    P['mats']=[[.46,.035,.03,*q[3:]] if tuple(q[:3])==(.8,0.,0.) else q for q in P['mats']]
weg(lambda P,a,b:(P['tex']=='frame_1.png' and max(b-a)>.3) or (P['tex']=='cpit_2.png' and P['name']=='unnamed' and max(b-a)>.5) or (P['tex']=='cpit_3.png' and P['name']=='object' and max(b-a)>1))
weg(lambda P,a,b:P['tex'] in('seat_1.png','seat_2.png','fabric.png') or P['tex']=='extra.png' and P['name'] in('sphere','cylinder') and max(b-a)>.4 and a[2]>.2)
weg(lambda P,a,b:P['tex'] in('cpit_1.png','cpit_4.png') and P['name'] in('box0000039','poly000040'))# alte Seitenkonsolen ragten durch die neuen
weg(lambda P,a,b:P['tex']=='carpet.png')# heller Rand und doppelter Teppich
STO=kachel('ab_sitz.png',(50,57,69),'stoff')
BLA=kachel('ab_blau.png',(93,97,101),'plast');UNT=kachel('ab_unten.png',(66,69,73),'plast');DUN=kachel('ab_dunkel.png',(52,56,63),'stoff');TEP=kachel('ab_teppich.png',(44,47,54),'stoff');DEC=kachel('ab_decke.png',(124,127,129),'plast')
# Fensterreihe so weit wie im echten A330/A340: Pfosten rund 45 cm vom Kopf weg, Scheiben hoch über den Augen
SC=Schale([(.0,.040,-.945),(.46,.048,-.880),(.985,.060,-.590),(1.215,.030,-.080),(1.300,.015,.280),(1.440,.015,.700),(1.500,.015,1.050)],[(.0,.665,-.430),(.42,.682,-.375),(.905,.706,-.175),(1.085,.712,.110),(1.135,.712,.300),(1.225,.704,.700),(1.270,.698,1.050)],unten=.09,oben=.085,bauch=.012)
h=SC.H;I=SC.idx
FEN=[fenster(SC,0,.042,2,.046,.020,h-.022,.050,((0,0),(.004,0),(-.012,-.006),(0,0))),fenster(SC,2,.048,4,.040,.030,h-.028,.060,((-.006,0),(0,0),(0,0),(.012,-.004))),fenster(SC,4,.046,5,.040,.035,h-.040,.085,((0,0),(-.02,.02),(-.08,-.02),(0,0)))]
verkleide(SC,FEN,BLA,dick=.060,schrauben=.30,fugen=[[(.002,h+.010),(.40,h+.012),(I[2],h+.012),(SC.L,h+.012)],[(I[4]+.002,-.085),(I[4]+.002,h+.010)],[(I[2]+.012,-.085),(I[2]+.008,.0)]])
DE=himmel(SC,DEC,dach=.270,hinten=.04,anlauf=.80,flach=3.6,fugen=[((-.60,.02),(-.60,1.02)),((.60,.02),(.60,1.02)),((-.60,.34),(-.35,.34)),((.35,.34),(.60,.34)),((-1.0,.42),(-.60,.42)),((.60,.42),(1.0,.42))])
wischer(SC,.080,.035,.110,.46,.060)
dichtband(SC,FEN[1],.060,((.50,.42,.05),))# gelbe Dichtschnur des Schiebefensters
# Kabel und Blende am Dachrand, Sonnenblenden, Griffe, Lampen, Luftdüsen
blende(SC,.46,I[2]-.16,h+.030,.120,None,(.055,.058,.062),-.10)
for s in(-1,1):
    a=I[2];griff(SC.p(s*(a+.10),h+.040),SC.p(s*(a+.32),h+.040),SC.n(s*(a+.2),h+.03)+np.array([0,-.5,0]),.011,.042,(.08,.082,.088))
    leselampe(DE(s*.50,-.02),.026);duese(DE(s*.50,.16),0,0,.030);leselampe(DE(s*.74,.30),.020);duese(DE(s*.47,.46),0,0,.030)
    lautsprecher(DE(s*.74,.58))
    # Laufschiene des Schiebefensters mit Bürstendichtung und Schrauben
    P,m=fm((.30,.32,.35),45,.5,NO);ss=np.linspace(a+.05,I[4]-.03,14);rohr(P,[SC.p(s*q,-.030,.012) for q in ss],0,m,8,flach=(.052,.018));Q_,mq=fm((.022,.023,.025),6,.03,NO);rohr(Q_,[SC.p(s*q,-.022,.0215) for q in ss[1:-1]],0,mq,6,flach=(.013,.003))
    fenstergriff(SC,s,a+.066,.060)
gehaeuse(DE,UNT,[(-.165,.609,-.300),(.165,.609,-.300),(.326,.633,-.211),(.326,.902,.290),(-.326,.902,.290),(-.326,.633,-.211)],.030)
# Verkleidung vorn unter der Fensterreihe bis hinter den Blendschutz (sonst sieht man am Rand hinaus)
P=teil('schuerze',UNT);m=_mat(P,(1,1,1),sh=8,sp=.05)
for v in(-1,1):loft(P,[[(lambda q:(q[0],q[1]-k*.42,q[2]))(SC.p(v*x,-SC.ku*h+.014,-.005)) for k in np.linspace(0,1,8)] for x in np.linspace(.001,I[2]-.02,30)],m,lambda a,b_:(a*6,b_*3),zu=[0,-.1,.3])
# Seiten: Wand, Konsole mit Ablage, Becherhalter, Sauerstoffmaske, Kopfhörer
seitenwand(SC,UNT,-.715,s0=I[2]-.05,ein=.02)
for s in(-1,1):
    n='L' if s<0 else 'R';KO=konsole(s,.800,1.285,-.610,.960,-.237,-.715,UNT,r=.026,neig=.0)
    K=lambda v,KO=KO,s=s:KO(np.array([-s*(-.02)+v[0],v[1],v[2]]));K.R=KO.R
    becher(liegend(s*1.10,-.236,.120))
    B=lambda v,s=s:np.array([s*1.03+v[0],-.236+v[2],.42-v[1]]);B.R=np.array([[1,0,0],[0,0,1],[0,-1,0]]);sauerstoff(B,0,0,.20,.17);B=lambda v,s=s:np.array([s*1.03+v[0],-.236+v[2],.70-v[1]]);kopfhoerer(B,0,0)
    B=lambda v,s=s:np.array([s*1.005+v[1]*0+v[0],-.237+v[2],-.325-v[1]]);klemmbrett(B,'ab_blatt%d.png'%(s>0),art=s>0)
    wandtafel(SC,s,I[3]+.10,'ab_seite%s.png'%n,('PNL & FLOOD','CHART','WIPER','AIR FLOW'))
boden_rueck(TEP,BLA,1.52,-.716,-1.0,1.045,1.05,(.86,.87,.88));eckleiste(SC,DE,1.045,-.715,1.0,(.33,.36,.39));rueckwand_tuer(1.040,-.70,.88)
feuerloescher((1.18,-.62,.99));B=rahmen((-.95,.30,1.035),0,180);sicherungen('ab_sich.png',B,.60,.42,[('AC BUS %d,DC BUS %d,TR %d,GALLEY %d,FAN %d,PUMP %d,ADIRU %d,FCDC %d'%((i,)*8)).split(',')[j] for i in range(1,6) for j in range(8)],8,(52,56,62),.0048)
B=rahmen((.88,.42,1.035),0,180);sicherungen('ab_sich2.png',B,.46,.30,[('SEC %d,PRIM %d,VHF %d,ILS %d,DME %d,ATC %d'%((i,)*6)).split(',')[j] for i in range(1,5) for j in range(6)],6,(52,56,62),.0048)
for s in(-1,1):sitz(s*.52,-.20,.38,.48,STO,gurt=(.13,.135,.145),boden=-.716)
# Tablet mit Karte am Seitenfenster, wie es Airbus-Piloten benutzen
for s in(-1,1):
    o=np.array([s*1.055,.085,-.330]);zi=np.array([s*.53,.54,.12])-o;zi/=np.linalg.norm(zi);best=max(((ne,gi) for ne in(-32,32) for gi in(-50,50)),key=lambda q:float(rahmen(tuple(o),*q).R[:,2]@zi));B=rahmen(tuple(o),*best)
    P,m=fm((.045,.047,.052),40,.4);fase(P,B,-.086,-.114,.086,.114,-.011,.005,.004,m);bild('efb',B,-.076,-.1025,.076,.1025,.0062);Q,mq=fm((.36,.38,.40),55,.6)
    w=SC.p(s*(I[2]+.05),-.035,.0);k=B(np.array([0,0,-.012]));rohr(Q,_fein([w,(w+k)/2+np.array([0,-.035,0]),k-B.R[:,2]*.03,k],14),.0095,mq,10);_dreh(Q,B,[(-.034,.026),(-.014,.030),(-.013,1e-4)],mq,20)
    for y in(-.045,0,.045):fase(P,lambda v,y=y:B(np.array([.088+v[0],y+v[1],-.004+v[2]])),-.003,-.012,.003,.012,0,.005,.001,m)
    # Leselampe am Schwanenhals auf dem Pfosten, Schilder, Rollo über dem Seitenfenster, Schiene der Sonnenblende
    q=SC.p(s*(I[2]+.002),h*.80,.0);nn=SC.n(s*(I[2]+.002),h*.80);P,m=fm((.05,.052,.056),40,.4);e=q+nn*.13+np.array([0,-.10,.02]);rohr(P,_fein([q,q+nn*.07+np.array([0,.02,0]),q+nn*.12+np.array([0,-.03,.01]),e],16),.0055,m,8);_dreh(P,lambda v,q=q:q+SC.n(s*(I[2]+.002),h*.80)*v[2]+np.array([v[0],v[1],0]),[(0,.020),(.008,.018),(.010,1e-4)],m,18);_dreh(P,lambda v,e=e:e+np.array([v[0],-v[2],v[1]]),[(-.012,.010),(.0,.016),(.030,.021),(.034,.019),(.030,.016),(.029,1e-4)],m,18)
    ss=np.linspace(I[2]+.075,I[4]-.055,16);P,m=fm((.33,.345,.36),30,.3);rohr(P,[SC.p(s*x,h-.004,.016) for x in ss],0,m,12,flach=(.034,.026));Q,mq=fm((.10,.105,.11),20,.2);rohr(Q,[SC.p(s*x,h-.020,.026) for x in(ss[6],ss[7],ss[8])],0,mq,8,flach=(.010,.008))
    ss=np.linspace(.40,I[2]-.06,14);P,m=fm((.42,.44,.46),70,.7);rohr(P,[SC.p(s*x,h+.020,.034) for x in ss],.0055,m,8);[rohr(P,[SC.p(s*x,h+.020,.0),SC.p(s*x,h+.020,.034)],.007,m,8) for x in(ss[0],ss[6],ss[-1])]
    # Schild am Pfosten
    a=I[2]+.001;q=SC.p(s*a,h*.42,.003);nn=SC.n(s*a,h*.42);ey=SC.p(s*a,h*.52)-SC.p(s*a,h*.32);ey/=np.linalg.norm(ey);ex=np.cross(ey,nn);B=lambda v,q=q,ex=ex,ey=ey,nn=nn:q+ex*v[0]+ey*v[1]+nn*v[2];B.R=np.stack([ex,ey,nn],1);TP=Tafel('ab_schild%d.png'%(s>0),-.018,-.060,.018,.060,4200,(196,198,194));TP.txt(0,.050,'SPEED LIMITS',.0036,(25,25,28))
    for i,t in enumerate(('VMO 330','MMO .86','VLE 250','VLO 250','FLAP 1 240','FLAP 2 196','FLAP 3 186','FULL 180')):TP.txt(0,.038-i*.0118,t,.0044,(25,25,28))
    P=teil('schild','ab_schild%d.png'%(s>0));m=_mat(P,(1,1,1),sh=20,sp=.15);fase(P,B,-.018,-.060,.018,.060,0,.0012,.0004,m,TP.uv);TP.fertig(.3)
