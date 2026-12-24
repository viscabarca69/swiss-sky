# L-330neo und L-340: Fenster, Pfosten, Decke, Seitenwände und Konsolen neu (die Vorlage hat dort nur grobe Kästen). Vorbild: Fotos aus Airbus-Cockpits (blaugrau lackierte Verkleidung).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.30,.10]
for P in PARTS:# Kopfschalter waren fast schwarz: grau wie in echt; Schutzklappen dunkler rot
    if P['tex']=='A330-overhead-background.png':P['mats']=[[1.0,1.06,1.16,*q[3:]] for q in P['mats']]
    P['mats']=[[.46,.035,.03,*q[3:]] if tuple(q[:3])==(.8,0.,0.) else q for q in P['mats']]
weg(lambda P,a,b:(P['tex']=='frame_1.png' and max(b-a)>.3) or (P['tex']=='cpit_2.png' and P['name']=='unnamed' and max(b-a)>.5) or (P['tex']=='cpit_3.png' and P['name']=='object' and max(b-a)>1))
weg(lambda P,a,b:P['tex'] in('seat_1.png','seat_2.png','fabric.png') or P['tex']=='extra.png' and P['name'] in('sphere','cylinder') and max(b-a)>.4 and a[2]>.2)
STO=kachel('ab_sitz.png',(66,74,88),'stoff')
BLA=kachel('ab_blau.png',(90,97,106),'plast');DUN=kachel('ab_dunkel.png',(52,56,63),'stoff');TEP=kachel('ab_teppich.png',(44,47,54),'stoff');DEC=kachel('ab_decke.png',(132,138,145),'plast')
SC=Schale([(.0,.045,-.905),(.42,.055,-.800),(.815,.070,-.510),(1.110,.030,-.020),(1.250,.015,.280),(1.430,.015,.700),(1.500,.015,1.050)],[(.0,.648,-.345),(.34,.668,-.250),(.660,.698,-.050),(.862,.706,.150),(.935,.706,.290),(1.100,.700,.700),(1.180,.695,1.050)],unten=.09,oben=.085,bauch=.010)
h=SC.H;I=SC.idx
FEN=[fenster(SC,0,.048,2,.055,.020,h-.022,.050,((0,0),(.010,0),(-.020,-.008),(0,0))),fenster(SC,2,.060,4,.050,.030,h-.030,.060,((-.012,0),(0,0),(0,0),(.022,-.006))),fenster(SC,4,.050,5,.030,.035,h-.040,.085,((0,0),(-.02,.02),(-.10,-.02),(0,0)))]
verkleide(SC,FEN,BLA,dick=.060,schrauben=.30,fugen=[[(.002,h+.010),(.40,h+.012),(I[2],h+.012),(SC.L,h+.012)],[(I[4]+.002,-.085),(I[4]+.002,h+.010)],[(I[2]+.012,-.085),(I[2]+.008,.0)]])
DE=himmel(SC,DEC,dach=.270,hinten=.04,anlauf=.80,flach=3.6,fugen=[((-.60,.02),(-.60,1.02)),((.60,.02),(.60,1.02)),((-.60,.34),(-.35,.34)),((.35,.34),(.60,.34)),((-1.0,.42),(-.60,.42)),((.60,.42),(1.0,.42))])
wischer(SC,.080,.035,.110,.46,.060)
dichtband(SC,FEN[1],.060,((.50,.42,.05),))# gelbe Dichtschnur des Schiebefensters
# Kabel und Blende am Dachrand, Sonnenblenden, Griffe, Lampen, Luftdüsen
blende(SC,.44,I[2]-.14,h+.030,.120,None,(.055,.058,.062),-.10)
for s in(-1,1):
    a=I[2];griff(SC.p(s*(a+.10),h+.040),SC.p(s*(a+.32),h+.040),SC.n(s*(a+.2),h+.03)+np.array([0,-.5,0]),.011,.042,(.08,.082,.088))
    leselampe(DE(s*.50,-.02),.026);duese(DE(s*.50,.16),0,0,.030);leselampe(DE(s*.74,.30),.020);duese(DE(s*.47,.46),0,0,.030)
    lautsprecher(DE(s*.74,.58))
    # Laufschiene des Schiebefensters mit Bürstendichtung und Schrauben
    P,m=fm((.30,.32,.35),45,.5);ss=np.linspace(a+.05,I[4]-.03,14);rohr(P,[SC.p(s*q,-.030,.012) for q in ss],0,m,8,flach=(.052,.018));Q_,mq=fm((.022,.023,.025),6,.03);rohr(Q_,[SC.p(s*q,-.022,.0215) for q in ss[1:-1]],0,mq,6,flach=(.013,.003))
    fenstergriff(SC,s,a+.066,.060)
gehaeuse(DE,DUN,[(-.165,.609,-.300),(.165,.609,-.300),(.326,.633,-.211),(.326,.902,.290),(-.326,.902,.290),(-.326,.633,-.211)],.030)
# Seiten: Wand, Konsole mit Ablage, Becherhalter, Sauerstoffmaske, Kopfhörer
seitenwand(SC,BLA,-.715,s0=I[2]-.03,ein=.02)
for s in(-1,1):
    n='L' if s<0 else 'R';KO=konsole(s,.800,1.235,-.500,.960,-.237,-.715,BLA,r=.026,neig=.0)
    K=lambda v,KO=KO,s=s:KO(np.array([-s*(-.02)+v[0],v[1],v[2]]));K.R=KO.R
    becher(liegend(s*1.10,-.236,.120))
    B=lambda v,s=s:np.array([s*1.03+v[0],-.236+v[2],.42-v[1]]);B.R=np.array([[1,0,0],[0,0,1],[0,-1,0]]);sauerstoff(B,0,0,.20,.17);B=lambda v,s=s:np.array([s*1.03+v[0],-.236+v[2],.70-v[1]]);kopfhoerer(B,0,0)
    P,m=fm((.095,.10,.11),20,.15);B=lambda v,s=s:np.array([s*1.005+v[0],-.237+v[2],-.345-v[1]]);fase(P,B,-.150,-.085,.150,.085,0,.006,.003,m)# Ablage vorn mit Klemme
    P,m=fm((.45,.47,.50),70,.8);fase(P,B,-.030,.060,.030,.078,.006,.016,.004,m);P,m=fm((.88,.88,.84),8,.05);fase(P,B,-.100,-.070,.100,.066,.006,.0068,.0002,m)
    wandtafel(SC,s,I[3]+.10,'ab_seite%s.png'%n,('PNL & FLOOD','CHART','WIPER','AIR FLOW'))
boden_rueck(TEP,BLA,1.52,-.716,-1.0,1.045,1.05,(.86,.87,.88));eckleiste(SC,DE,1.045,-.715,1.0,(.33,.36,.39));rueckwand_tuer(1.040,-.70,.88)
feuerloescher((1.18,-.62,.99));B=rahmen((-.95,.30,1.035),0,180);sicherungen('ab_sich.png',B,.60,.42,[('AC BUS %d,DC BUS %d,TR %d,GALLEY %d,FAN %d,PUMP %d,ADIRU %d,FCDC %d'%((i,)*8)).split(',')[j] for i in range(1,6) for j in range(8)],8,(52,56,62),.0048)
B=rahmen((.88,.42,1.035),0,180);sicherungen('ab_sich2.png',B,.46,.30,[('SEC %d,PRIM %d,VHF %d,ILS %d,DME %d,ATC %d'%((i,)*6)).split(',')[j] for i in range(1,5) for j in range(6)],6,(52,56,62),.0048)
for s in(-1,1):sitz(s*.52,-.20,.38,.48,STO,gurt=(.42,.40,.34))
