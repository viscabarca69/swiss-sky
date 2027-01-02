# Rega (EC145): Kabine neu – grosse Scheiben mit schmalem Mittelpfosten, Fussfenster, Türen, Dach. Der Rumpf der Vorlage (Aussenhaut) wird im Cockpit nicht mehr gezeigt.
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.15,.40]
weg(lambda P,a,b:P['tex'].startswith('EC-145 Gendarmerie') and P['name']!='rotor' or P['name'] in('interior','glass','tailrotor') or P['tex']=='bk117seat.png' or P['name'] in('Plane.008','Plane.014','Cylinder.001','Cylinder.006') or 'schale' in P['groups'])
GRA=kachel('he_grau.png',(96,99,102),'plast');DUN=kachel('he_dunkel.png',(44,46,50),'plast');LED=kachel('he_leder.png',(30,31,33),'leder');TEP=kachel('he_boden.png',(58,60,63),'stoff');STO=kachel('he_sitz.png',(46,50,58),'stoff');DEC=kachel('he_decke.png',(120,122,123),'plast')
SC=Schale([(.0,-.030,-.930),(.40,-.055,-.895),(.715,-.150,-.620),(.860,-.225,-.200),(.900,-.225,.450),(.900,-.225,1.300)],[(.0,.665,.110),(.36,.672,.150),(.610,.655,.270),(.775,.605,.380),(.820,.600,.800),(.820,.600,1.300)],unten=.06,oben=.07,bauch=.045)
h=SC.H;I=SC.idx
FEN=[fenster(SC,0,.030,2,.040,.030,h-.030,.075,((0,0),(.0,0),(-.010,-.010),(0,0))),fenster(SC,2,.046,4,.040,.040,h-.040,.090,((-.02,.01),(0,0),(0,0),(.020,-.02))),fenster(SC,4,.060,5,.060,.055,h-.060,.110)]
verkleide(SC,FEN,GRA,dick=.034,schrauben=.20,rs=.0034,cs=(.60,.61,.63),fugen=[[(I[4]+.010,-.055),(I[4]+.010,h+.06)],[(I[2]+.006,-.055),(I[2]+.006,h+.06)]])
DE=himmel(SC,DEC,dach=.105,hinten=.05,anlauf=.34,fugen=[((-.42,.40),(-.42,1.28)),((.42,.40),(.42,1.28)),((-.76,.72),(.76,.72))])
wischer(SC,.070,.045,.120,.50,.034)
# Fussfenster unter dem Brett
S2=Schale([(.090,-.610,-.600),(.36,-.610,-.590),(.640,-.590,-.420),(.850,-.560,-.170)],[(.060,-.100,-.925),(.40,-.118,-.890),(.712,-.212,-.615),(.858,-.288,-.200)],unten=.03,oben=.0,bauch=.030)
F2=[fenster(S2,0,.050,1,-.110,.050,S2.H-.060,.070,((0,0),(-.02,.0),(.02,0),(0,0)))]
verkleide(S2,F2,DUN,dick=.030,schrauben=.16,rs=.0032,cs=(.55,.56,.58),name='nase')
P=teil('nasenmitte',DUN);m=_mat(P,(1,1,1),sh=8,sp=.05);flaeche(P,(-.10,-.62,-.61),(.10,-.62,-.61),(.10,-.06,-.915),(-.10,-.06,-.915),m,6,12,(2,5),zu=[0,0,0]);flaeche(P,(-.90,-.225-.055,-.20),(-.90,-.62,-.20),(-.80,-.62,-.18),(-.80,-.30,-.19),m,6,8,(1,3),zu=[0,0,0]) if 0 else None
seitenwand(SC,GRA,-.635,s0=I[3]-.03,ein=.05)
# Türen: Tasche, Griff, Fenstergriff
for s in(-1,1):
    q=SC.p(s*(I[2]+.10),-.02);griff((s*.872,-.330,-.06),(s*.880,-.330,.20),(-s,0,0),.012,.045,(.70,.10,.06));griff(SC.p(s*(I[2]+.012),h*.42,.0),SC.p(s*(I[2]+.012),h*.70,.0),SC.n(s*(I[2]+.01),h*.5),.011,.042,(.06,.062,.066))
    P,m=fm((.10,.103,.11),16,.1);B=lambda v,s=s:np.array([s*(.885-v[2]),-.47+v[1],.12+v[0]*s]);fase(P,B,-.17,-.085,.17,.070,0,.034,.010,m);Q_,mq=fm((.86,.86,.82),8,.05);fase(Q_,B,-.12,-.02,.10,.110,.010,.022,.002,mq)
    leselampe(DE(s*.55,.62),.022);duese(DE(s*.62,.86),0,0,.028);griff(DE(s*.70,.58)((0,0,0)),DE(s*.72,.82)((0,0,0)),(0,-1,0),.010,.040,(.08,.082,.088));kopfhoerer(liegend(s*.10,-.352,.56),0,0) if s<0 else None
    sitz(s*.39,-.225,.60,.46,STO,rueck=.60,gurt=(.45,.05,.045),boden=-.622)

# Brett: Gehäuse und Blendschutz hinter den Bildschirmen
IBH=rahmen((-.0125,.045,-.262),-14)
P=teil('brettkasten',DUN);m=_mat(P,(.9,.9,.92),sh=14,sp=.10);U=[(-.405,-.12),(-.405,.10),(-.385,.148),(-.33,.168),(.33,.168),(.385,.148),(.405,.10),(.405,-.12)];loft(P,[[IBH((x,y,.0)) for x,y in U],[IBH((x*.985,y*.97,-.12)) for x,y in U],[IBH((x*.80,y*.60-.03,-.27)) for x,y in U]],m,lambda a,b:(a*3,b*6),zu=None)
flaeche(P,IBH((-.405,-.12,-.001)),IBH((.405,-.12,-.001)),IBH((.405,.168,-.001)),IBH((-.405,.168,-.001)),m,10,5,(5,2),zu=IBH((0,0,1)))
blendschutz([IBH((x,y,0)) for x,y in((-.412,.02),(-.408,.10),(-.388,.150),(-.33,.172),(0,.176),(.33,.172),(.388,.150),(.408,.10),(.412,.02))],LED,.20,hoehe=.022,vor=.040,xw=.38)
# Säule vom Brett zum Boden und Mittelkonsole
for s in(-1,1):flaeche(P,(s*.176,-.10,-.30),(s*.176,-.62,-.30),(s*.176,-.62,.46),(s*.176,-.365,.46),m,12,12,(3,4),zu=[s*2,-.3,0])
flaeche(P,(-.176,-.352,.18),(.176,-.352,.18),(.176,-.370,.46),(-.176,-.370,.46),m,8,8,(2,2),zu=[0,1,.3]);flaeche(P,(-.176,-.370,.46),(.176,-.370,.46),(.176,-.62,.46),(-.176,-.62,.46),m,8,6,(2,2),zu=[0,0,2])
for s in(-1,1):# Abschluss der Seitenverkleidung vorn
    a=I[3]-.03;q=SC.roh(s*a,-SC.ku*SC.H);P,m=fm((.10,.105,.115),20,.2);rohr(P,[(q[0]-s*.05*k**1.6-s*.006,q[1]+(-.625-q[1])*k,q[2]) for k in np.linspace(0,1,14)],.0085,m,10)
boden_rueck(TEP,GRA,.93,-.622,-.95,1.29,.88,(.8,.8,.82));eckleiste(SC,DE,1.288,-.622,.88,(.20,.21,.23),r=.014)
kompass=(0,0)
