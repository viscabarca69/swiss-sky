# Säntis (Cirrus SR22 mit grossen Bildschirmen): ganzes Cockpit neu gebaut (Punkte 13, 14, 16). Auge (-0.33,0.52,-1.2).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.45,-1.2]
LED=kachel('sr_leder.png',(27,28,30),'leder');LEH=kachel('sr_hell.png',(176,168,154),'leder');STO=LEH;TEP=kachel('sr_teppich.png',(62,60,58),'stoff')
IB=rahmen((0,.17,-1.93),-12)
T=Tafel('sr_brett.png',-.63,-.16,.63,.175,3200,(40,42,46))
UM=[(-.62,-.03),(-.605,.055),(-.55,.110),(-.44,.142),(-.28,.158),(-.10,.165),(.10,.165),(.28,.158),(.44,.142),(.55,.110),(.605,.055),(.62,-.03),(.62,-.15),(-.62,-.15)]
KP=gdu_tex('sr_gdu.png',.318,.226,.258,.1615,.006,'LUIS AVIONICS  12')
gdu(KP,lambda v:IB(np.array([-.330,.022,0])+v),'pfd',.318,.226,.258,.1615,.006);gdu(KP,lambda v:IB(np.array([.030,.022,0])+v),'mfd',.318,.226,.258,.1615,.006);KP.fertig(.5)
# Autopilot (GFC) und Reserveinstrument rechts vom MFD
T.feld(.205,-.052,.405,.040,(30,32,35),titel=None);T.txt(.305,.0335,'AUTOPILOT',.0040)
for i,(p,l) in enumerate((('zusatz/ap','AP'),('zusatz/aphdg','HDG'),('zusatz/apnav','NAV'),('zusatz/apapr','APR'),('zusatz/apalt','ALT'))):
    x=.226+i*.0265;P=teil('zs:'+p);m=_mat(P,(0.10,0.105,0.115),sh=50,sp=.4);fase(P,lambda v,x=x:IB(np.array([x,.004,0])+v),-.0110,-.0068,.0110,.0068,0,.0065,.0014,m);n=IB.R@np.array([0,0,1.]);i_=ix(P);ANI.append({'t':'translate','o':[i_],'p':prop(p),'f':-.0035,'a':[round(float(q),6) for q in n],'c':[0,0,0]});ANI.append({'t':'pick','o':[i_],'l':l,'act':[{'d':[{'c':'property-assign','p':prop(p),'v':[1.0]}],'b':[0],'u':[{'c':'property-assign','p':prop(p),'v':[0.0]}]}]});T.txt(x,.0180,l,.0042)
def dreher(p,l,x,y,r,f=-20.0):# Drehknopf mit Wirkung
    P=teil('zk:'+p);m=_mat(P,(0.075,0.078,0.085),sh=50,sp=.5);w=_mat(P,(0.9,0.9,0.9));K=lambda v:IB(np.array([x,y,0])+np.asarray(v,float));_dreh(P,K,[(0,r*1.15),(.005,r*1.15),(.006,r*.95),(.019,r*.9),(.021,r*.7),(.0212,1e-4)],m,24);fase(P,K,-.0006,r*.2,.0006,r*.8,.0208,.0216,.0002,w);n=IB.R@np.array([0,0,1.]);i_=ix(P);ANI.append({'o':[i_],'a':[round(float(q),6) for q in n],'c':[round(float(q),6) for q in K((0,0,0))],'t':'rotate','p':prop(p),'f':f});ANI.append({'t':'pick','o':[i_],'l':l,'act':[{'d':[{'c':'property-adjust','p':prop(p),'step':1.0}],'b':[0]}]})
dreher('zusatz/apkurs','HDG',.240,-.031,.0095);dreher('zusatz/apsel','ALT SEL',.3035,-.031,.0095);T.txt(.240,-.0145,'HDG',.0040);T.txt(.3035,-.0145,'ALT SEL',.0040);T.txt(.3650,-.0145,'IAS · VS',.0040);knopf(IB,.3650,-.031,0,.0095,.018,geriffelt=20)
T.feld(.205,.050,.405,.135,(30,32,35));P,m=fm((0.05,0.052,0.056),45,.45);ring(P,IB,.222,.060,.388,.126,.006,0,.012,.002,m,.003);bild('reserve',IB,.222,.060,.388,.126,.0045)
# rechts: Typenschild, Klima, Luftdüse, Ablage
T.feld(.430,.055,.590,.105,(30,32,35),titel='CLIMATE');
for i,t in enumerate(('TEMP','FAN','FLOW')):T.txt(.460+i*.050,.0880,t,.0036);knopf(IB,.460+i*.050,.0720,0,.0100,.013,geriffelt=18);T.bogen(.460+i*.050,.0720,.0150,140,400)
P,m=fm((0.030,0.031,0.034),30,.25);fase(P,IB,.430,-.115,.595,.035,0,.006,.004,m);P,m=fm((0.45,0.46,0.48),80,.9);fase(P,IB,.490,.018,.535,.026,.006,.011,.002,m)
for x in(-.575,.575):# Luftdüsen
    y=-.075 if x<0 else -.135;P,m=fm((0.05,0.052,0.056),45,.45);K=lambda v,x=x:IB(np.array([x,-.088 if x<0 else .125,0])+np.asarray(v,float))
    if x<0:_dreh(P,K,[(0,.030),(.010,.030),(.014,.026),(.012,.022),(.004,.020),(.003,1e-4)],m,30);[fase(P,K,-.019,-.0012+q*.0075,.019,.0012+q*.0075,.004,.010,.0006,m) for q in(-2,-1,0,1,2)]
T.txt(-.545,.092,'S-22  SÄNTIS',.0050,(150,160,170));T.txt(-.545,.076,'HB-LSA',.0072)
for x,y in((-.60,-.01),(.60,-.01),(-.60,-.135),(.60,-.135),(-.15,.150),(.21,.150),(-.52,.105),(.52,.112)):T.schraube(x,y,.0028)
P=teil('brett','sr_brett.png');m=_mat(P,(1,1,1),sh=20,sp=.18);platte(P,IB,UM,m,T,0,.0025);T.fertig(.8)
# Schalterleiste unter dem PFD
BO=rahmen((-.330,-.012,-1.872),-48);TB=Tafel('sr_schalter.png',-.275,-.040,.275,.040,4600,(36,38,42));PB=teil('leiste','sr_schalter.png');m=_mat(PB,(1,1,1),sh=20,sp=.18);fase(PB,BO,-.275,-.040,.275,.040,-.02,0,.003,m,TB.uv)
EL='controls/electric/';LI='controls/lighting/'
for i,(p,l,kw) in enumerate(((EL+'battery-switch','BAT 1+2',dict(f=[.82,.14,.1])),(EL+'engine/generator','ALT 1+2',dict(f=[.82,.14,.1])),('zusatz/avionik','AVIONICS',{}),('zusatz/pumpe','FUEL PUMP',{}),(LI+'nav-lights','NAV',{}),(LI+'strobe','STROBE',{}),(LI+'landing-lights','LAND',{}),(LI+'instrument-lights','PANEL LT',{}))):schalter(TB,BO,-48,0,0.0,-.140+i*.050,-.004,p,l,.0036,('EIN','AUS'),**kw)
TB.txt(.252,.0175,'DIM',.0036);drehknopf(BO,'zusatz/dim','Helligkeit',.252,-.004,.0085,f=-270.0,h=.017,schritt=.05);TB.txt(-.232,.0225,'IGNITION',.0036);TB.txt(-.232,-.0290,'KEY · START',.0030)
ZUS.append(dict(ohne=1,pos=[float(q) for q in BO((0,0,0))],rot=[-48,0],w=1,h=1,schalter=[dict(p='zusatz/key',l='',x=-.247,y=-.004,zu=['',''],tipp='Zündung'),dict(p='zusatz/starter',l='',x=-.212,y=-.004,t='druck',f=[.85,.85,.8],tipp='Anlasser')]));TB.fertig(.8)
# Polsterrolle am unteren Rand, Kniebrett
GRA=kachel('sr_grau.png',(78,79,82),'leder');P=teil('rolle',GRA);m=_mat(P,(1,1,1),sh=10,sp=.08);rohr(P,[(x,.012+.004*math.cos(x*4),-1.880) for x in np.linspace(.12,.622,20)],.020,m,14);rohr(P,[(x,.012+.004*math.cos(x*4),-1.880) for x in np.linspace(-.622,-.60,4)],.020,m,14)
DUN=kachel('sr_dunkel.png',(58,59,62),'stoff');KN=teil('knie',GRA);km=_mat(KN,(1,1,1),sh=8,sp=.05);flaeche(KN,(-.64,-.05,-1.855),(.64,-.05,-1.855),(.64,-.46,-2.02),(-.64,-.46,-2.02),km,24,8,(9,3),zu=[0,.2,-1.0])
# ================= Blendschutz =================
P=teil('blende',LED);m=_mat(P,(1,1,1),sh=8,sp=.06)
from scipy.interpolate import splprep,splev
tk,_=splprep(np.vstack([[-.630,-.075],UM[0:12],[.630,-.075]]).T,s=2e-5);U=np.array(splev(np.linspace(0,1,70),tk)).T;S=[]
for i,(x,y) in enumerate(U):
    w=IB((x,y,0));t=U[min(i+1,69)]-U[max(i-1,0)];n=np.array([-t[1],t[0]]);n/=np.linalg.norm(n);n=n if n[1]>0 or abs(n[0])>.5 else -n;n=n*np.sign(n@np.array([x,y+.6]));r=np.array([n[0],n[1],0.]);k=1-min(1,abs(x)/.63)**4
    S.append([w+r*a+np.array([-x*.12*max(0,-b-.05),(-.02 if b<-.3 else 0)+min(0,b+.08)*.10*k,b]) for a,b in((-.016,-.012),(-.006,.002),(.001,.030),(.003,.052),(.009,.060),(.018,.060),(.026,.052),(.030,.030),(.032,-.02),(.034,-.14),(.030,-.32),(.016,-.52),(-.05,-.70))])
loft(P,S,m,lambda a,b:(a*14,b*8),zu=[0,1.6,-1.4])
# Kompass oben am Scheibenrahmen, Dachgriff des Rettungsfallschirms
P,m=fm((0.05,0.052,0.056),40,.4);K=rahmen((0,.755,-1.50),8);fase(P,K,-.032,-.030,.032,.030,-.03,.022,.008,m);bild('kompass',K,-.022,-.014,.022,.014,.0225);rohr(P,[(0,.79,-1.505),(0,.84,-1.50)],.006,m,8)
# ================= Kabine =================
DUR=kachel('sr_himmel.png',(150,147,139),'stoff')
SC=Schale([(.0,.215,-2.66),(.42,.205,-2.52),(.645,.170,-2.12),(.657,.120,-1.52),(.655,.108,-.76),(.645,.115,-.02),(.62,.130,.46)],[(.0,.778,-1.545),(.33,.775,-1.525),(.505,.760,-1.400),(.548,.752,-1.10),(.552,.747,-.74),(.535,.735,-.02),(.50,.720,.46)],H0=.66,unten=.045,oben=.060,bauch=.030)
h=SC.H;FEN=[fenster(SC,0,0,2,.050,.030,h-.040,(.10,.10,.13,.13),((0,0),(0,0),(-.045,-.010),(0,0))),fenster(SC,2,.042,4,.055,.022,h-.045,(.05,.09,.09,.06),((0,.0),(0,0),(0,0),(.050,-.020))),fenster(SC,4,.055,6,.060,.045,h-.060,(.09,.12,.14,.10),((0,0),(0,0),(-.06,-.05),(0,0)))]
verkleide(SC,FEN,DUR,dick=.034,schrauben=0,dichtung=.016,fugen=[[(SC.idx[2]-.010,h+.02),(SC.idx[3]-.1,h+.012),(SC.idx[4]+.002,h+.012),(SC.idx[4]+.002,h*.5),(SC.idx[4]+.002,-.04)]])
DE=himmel(SC,DUR,dach=.070,hinten=.02,anlauf=.34,fugen=[((-.20,-1.30),(-.20,.4)),((.20,-1.30),(.20,.4))]);blende(SC,.06,.30,h-.012,.135,neig=.30)
for s in(-1,1):leselampe(DE(s*.12,-.92),.016);leselampe(DE(s*.12,-.30),.016);griff(SC.p(s*(SC.idx[2]+.40),h+.020),SC.p(s*(SC.idx[2]+.58),h+.020),SC.n(s*(SC.idx[2]+.5),h+.02)+np.array([0,-.5,0]),.008,.036,(.28,.28,.27))
for s in(-1,1):
    W=teil('tuer',GRA);tm=_mat(W,(.95,.95,.95),sh=8,sp=.07);dm=_mat(W,(.55,.55,.56),sh=10,sp=.08)
    prof=[(.646,.075),(.638,.02),(.622,-.05),(.612,-.14),(.606,-.26),(.600,-.46)];S=[[(s*a,b,z) for a,b in prof] for z in np.linspace(-2.05,.45,50)];loft(W,S,tm,lambda a,b:(a*14,b*4),zu=[0,.1,-1])
    fase(W,(lambda v:np.array([s*(.612-v[2]),-.095+v[1],-1.22+s*v[0]])),-.28,-.035,.28,.030,0,.075,.022,dm,lambda x,y:(x*9,y*9))
    Q,mq=fm((0.55,0.56,0.58),80,.9);fase(Q,(lambda v:np.array([s*(.620-v[2]),.030+v[1],-1.42+s*v[0]])),-.050,-.010,.050,.010,0,.014,.004,mq);Q,mq=fm((0.06,0.062,0.066),30,.25);_dreh(Q,(lambda v:np.array([s*(.607-v[2]),-.27+v[1],-1.55+s*v[0]])),[(0,.062),(.006,.062),(.008,.056),(.004,.054),(.003,1e-4)],mq,28)
    # Boden und Rückwand
FB=teil('boden',TEP);bm=_mat(FB,(1,1,1),sh=4,sp=.02);flaeche(FB,(-.62,-.46,-2.1),(.62,-.46,-2.1),(.62,-.46,.45),(-.62,-.46,.45),bm,24,24,(9,14),zu=[0,.5,-1]);flaeche(FB,(-.62,-.46,.45),(.62,-.46,.45),(.56,.80,.45),(-.56,.80,.45),bm,16,16,(6,6),zu=[0,.2,-1])
flaeche(KN,(-.64,.16,-2.12),(.64,.16,-2.12),(.64,-.46,-2.06),(-.64,-.46,-2.06),km,12,8,(6,3),zu=[0,.2,-1.0])
# Pedale als Gitter, Feuerlöscher, Netztaschen
for x in(-.43,-.25,.25,.43):
    P,m=fm((.055,.057,.062),35,.35);K=rahmen((x,-.33,-1.99),-28);ring(P,K,-.030,-.052,.030,.052,.008,0,.010,.003,m,0)
    for i in range(5):fase(P,K,-.030,-.046+i*.021,.030,-.038+i*.021,.001,.008,.002,m)
    fase(P,K,-.004,-.052,.004,.052,.001,.0075,.002,m);rohr(P,[(x,-.30,-2.0),(x,-.10,-2.05)],.008,m,8);rohr(P,[(x,-.38,-1.985),(x,-.455,-1.95)],.007,m,8)
feuerloescher((-.545,-.425,-1.74),(.28,.10,.95),.27,.040)
ziernaht([IB((x*1.012,y+.0175,.0608)) for x,y in UM[0:12]]);ziernaht([IB((x*1.020,y+.0235,.0570)) for x,y in UM[0:12]])
# ================= Mittelkonsole =================
CK=rahmen((0,-.075,-1.705),-60);TK=Tafel('sr_konsole.png',-.105,-.215,.105,.185,4600,(38,40,44));P=teil('konsole','sr_konsole.png');m=_mat(P,(1,1,1),sh=20,sp=.18);fase(P,CK,-.105,-.215,.105,.185,-.20,0,.004,m,TK.uv)
TK.feld(-.098,.078,.098,.180,(28,30,33));Q,mq=fm((0.13,0.135,0.145),40,.35)
for j in range(4):
    for i in range(8):
        x=-.070+i*.0200;y=.1655-j*.0215;t=['ABCDEFGH','IJKLMNOP','QRSTUVWX','YZ1234 0'][j][i];TK.d.rounded_rectangle([TK.X(x-.0082),TK.Y(y+.0085),TK.X(x+.0082),TK.Y(y-.0085)],6,fill=(52,55,60),outline=(16,17,18),width=3);TK.txt(x,y,t,.0060);fase(P,CK,x-.0082,y-.0085,x+.0082,y+.0085,0,.0035,.0012,m,TK.uv)
TK.feld(-.098,.020,.098,.072,(28,30,33));TK.txt(-.072,.0640,'FMS',.0040);TK.txt(-.018,.0640,'COM',.0040);TK.txt(.036,.0640,'RANGE',.0040);TK.txt(.080,.0640,'XPDR',.0040)
for x in(-.072,-.018,.036):knopf(CK,x,.0420,0,.0135,.008,(0.07,0.072,0.078));knopf(CK,x,.0420,.008,.0085,.012,(0.09,0.092,0.098),geriffelt=16)
for i in range(2):TK.d.rounded_rectangle([TK.X(.070),TK.Y(.053-i*.018),TK.X(.090),TK.Y(.041-i*.018)],5,fill=(52,55,60));TK.txt(.080,.047-i*.018,('IDENT','CLR')[i],.0032);fase(P,CK,.070,.041-i*.018,.090,.053-i*.018,0,.0035,.0012,m,TK.uv)
# Leistungs- und Gemischhebel
TK.feld(-.098,-.105,.098,.014,(30,32,35))
for x in(-.040,.034):Q,mq=fm((0.012,0.012,0.013),5,.02);fase(Q,CK,x-.0055,-.098,x+.0055,.006,-.0005,.0007,.0003,mq)
TK.txt(-.070,-.0040,'MAX',.0042);TK.txt(-.070,-.0930,'IDLE',.0042);TK.txt(.070,-.0040,'RICH',.0042);TK.txt(.070,-.0930,'CUT OFF',.0036);TK.txt(-.074,-.050,'POWER',.0050,dr=90);TK.txt(.074,-.050,'MIXTURE',.0050,(230,90,80),dr=90)
hebel3d(TK,CK,'controls/engines/engine/throttle','Leistung',(-.040,-.046,-.090),44.0,griff_quer((0.05,0.052,0.057),.0145,.034,.165),.160,22.0);hebel3d(TK,CK,'controls/engines/engine/mixture','Gemisch',(.034,-.046,-.090),44.0,griff_kugel((0.75,0.06,0.05),.0150,.150),.150,22.0)
# Klappen, Tankwahl, Parkbremse
TK.feld(-.098,-.208,.098,-.111,(30,32,35));TK.txt(-.062,-.1200,'FLAPS',.0046);[TK.txt(-.040,-.1360-i*.0230,t,.0040,an='lm') for i,t in enumerate(('UP','50 %','100 %'))];TK.d.rounded_rectangle([TK.X(-.0665),TK.Y(-.130),TK.X(-.0575),TK.Y(-.190)],6,fill=(8,8,9))
Q=hebel3d(TK,CK,'controls/flight/flaps','Klappen',(-.062,-.160,-.050),-52.0,lambda P,KB:fase(P,KB,-.0150,-.0055,.0150,.0055,.052,.082,.004,_mat(P,(0.86,0.86,0.83),sh=50,sp=.4)),.060,-26.0)
TK.txt(.045,-.1200,'FUEL SELECTOR',.0040);TK.bogen(.045,-.160,.0300,200,340);TK.txt(.045,-.1995,'OFF',.0040,(230,90,80));TK.txt(.010,-.1500,'L',.0056);TK.txt(.080,-.1500,'R',.0056)
Q=teil('zk:zusatz/tank');mq=_mat(Q,(0.72,0.07,0.05),sh=50,sp=.5);K=lambda v:CK(np.array([.045,-.160,0])+np.asarray(v,float));_dreh(Q,K,[(0,.0205),(.006,.0205),(.008,.018),(.0081,1e-4)],mq,28);fase(Q,K,-.0050,-.0200,.0050,.0200,.007,.019,.002,mq);i_=ix(Q);n=CK.R@np.array([0,0,1.]);ANI.append({'o':[i_],'a':[round(float(q),6) for q in n],'c':[round(float(q),6) for q in K((0,0,0))],'t':'rotate','p':prop('zusatz/tank'),'f':150.0});ANI.append({'t':'pick','o':[i_],'l':'Tankwahl','act':[{'d':[{'c':'property-toggle','p':prop('zusatz/tank')}],'b':[0]}]})
TK.fertig(.9)
P=teil('sockel',DUN);m=_mat(P,(1.0,1.0,1.0),sh=8,sp=.05)
for s in(-1,1):flaeche(P,(s*.1035,.030,-1.90),(s*.1035,-.180,-1.521),(s*.1035,-.46,-1.50),(s*.1035,-.46,-2.00),m,12,10,(4,4),zu=[s*2,0,-1.6]);flaeche(P,(s*.1035,-.205,-1.522),(s*.0950,-.205,-1.450),(s*.0950,-.46,-1.450),(s*.1035,-.46,-1.522),m,6,8,(1,3),zu=[s*2,0,-1.5])
P=teil('ablage',LED);m=_mat(P,(1,1,1),sh=10,sp=.10);fase(P,lambda v:np.array([v[0],-.200+v[2],-1.487-v[1]]),-.1035,-.038,.1035,.038,-.02,.012,.004,m,lambda x,y:(x*8,y*8));Q,mq=fm((0.02,0.021,0.023),15,.15)
for x in(-.045,.045):_dreh(Q,lambda v,x=x:np.array([x+v[0],-.188+v[2],-1.487-v[1]]),[(0,.034),(.004,.034),(.005,.030),(-.05,.028),(-.0501,1e-4)],mq,26)
P=teil('armlehne',LEH);m=_mat(P,(.95,.95,.95),sh=6,sp=.05);fase(P,lambda v:np.array([v[0],-.17+v[2],-1.12-v[1]]),-.095,-.34,.095,.34,-.28,.02,.03,m,lambda x,y:(x*6,y*6))
Q,mq=fm((0.70,0.08,0.06),40,.4);K=rahmen((-.075,-.185,-1.44),-60);rohr(Q,[K((0,0,0)),K((0,0,.03))],.004,mq,8);
ZUS.append(dict(ohne=1,pos=[float(q) for q in CK((0,0,0))],rot=[-60,0],w=1,h=1,schalter=[dict(p='controls/gear/brake-parking',l='',x=-.012,y=-.182,zu=['',''],f=[.85,.12,.08],tipp='Parkbremse')]))
# Sicherungen links an der Konsole
KS=rahmen((-.1095,-.20,-1.68),0,-90);TS=Tafel('sr_sicher.png',-.13,-.09,.13,.09,4000,(34,36,39));P=teil('sicher','sr_sicher.png');m=_mat(P,(1,1,1),sh=20,sp=.15);fase(P,KS,-.13,-.09,.13,.09,-.01,.002,.002,m,TS.uv);NM='PFD 1,PFD 2,MFD,ADC 1,AHRS 1,GEA,COM 1,COM 2,XPDR,GFC,FUEL P,STARTER,ALT 1,ALT 2,PITOT,ICE,STROBE,LAND,NAV LT,FLAPS,FAN,A/C,AUDIO,STBY'.split(',')
for i,t in enumerate(NM):x=-.105+(i%6)*.042;y=.062-(i//6)*.042;TS.txt(x,y-.0135,t,.0036);TS.txt(x,y+.0110,str([5,5,5,3,5,7][i%6]),.0032);Q,mq=fm((0.06,0.062,0.066),35,.35);_dreh(Q,lambda v,x=x,y=y:KS(np.array([x,y,.002])+v),[(0,.0062),(.003,.0062),(.0035,.0042),(.009,.0042),(.0092,1e-4)],mq,14)
TS.fertig(.6)
# ================= Seitensteuer links und rechts =================
for s in(-1,1):
    Q=teil('yoke'+('L' if s<0 else 'R'));m1=_mat(Q,(0.36,0.37,0.39),sh=70,sp=.8);m2=_mat(Q,(0.05,0.052,0.057),sh=35,sp=.35);m3=_mat(Q,(0.72,0.07,0.05),sh=50,sp=.5);m4=_mat(Q,(0.30,0.31,0.33),sh=45,sp=.4)
    xx=s*.545;rohr(Q,[(xx,-.045,-1.96),(xx,-.045,-1.80),(xx,-.042,-1.745),(xx-s*.006,-.030,-1.712)],.0105,m1,14)
    R=[]
    for h in np.linspace(0,1,20):w=np.interp(h,[0,.15,.5,.78,.92,1],[.014,.0185,.0165,.021,.019,.004]);d=np.interp(h,[0,.15,.5,.78,.92,1],[.017,.023,.020,.025,.021,.004]);c=np.array([xx-s*(.004+h*.030),-.060+h*.128,-1.712-.030*h]);R.append([c+np.array([w*math.copysign(abs(math.cos(t))**.8,math.cos(t)),0,d*math.sin(t)]) for t in np.linspace(0,2*math.pi,25)])
    n0=len(Q['V']);loft(Q,R,m2);aussen(Q,n0,lambda v:np.array([xx-s*.018,v[1],-1.727]),m2)
    for x,y,z,r,mt in((xx-s*.026-.007,.055,-1.722,.0058,m3),(xx-s*.026+.009,.050,-1.722,.0062,m4)):_dreh(Q,lambda v,x=x,y=y,z=z:np.array([x+v[0],y+v[1],z+v[2]]),[(-.004,r),(.004,r),(.0055,r*.7),(.0056,1e-4)],mt,14)
    i_=ix(Q);ANI.append({'t':'translate','o':[i_],'p':prop('controls/flight/elevator'),'f':.055,'a':[0,0,1.0],'c':[0,0,0]});ANI.append({'o':[i_],'a':[0,0,1.0],'c':[xx,-.045,-1.8],'t':'rotate','p':prop('controls/flight/aileron'),'f':-28.0})
    K=rahmen((s*.545,-.045,-1.905),0);P,m=fm((0.05,0.052,0.056),30,.3);_dreh(P,K,[(0,.028),(.012,.024),(.016,.016)],m,24)
for x in(-.33,.33):sitz(x,-.13,-1.00,.46,LEH,(1,1,1),.60,0,boden=-.46)
for x in(-.30,.30):sitz(x,-.13,-.02,.44,LEH,(1,1,1),.52,0,boden=-.46)
# Dachgriff CAPS, Leselampen
P,m=fm((0.62,0.05,0.04),40,.4);fase(P,lambda v:np.array([v[0],.876-v[2],-1.10+v[1]]),-.038,-.055,.038,.055,0,.014,.005,m);P,m=fm((0.9,0.9,0.88),20,.2)
# aussen: Tiefdecker-Flügel und Motorhaube
fluegel('fluegel',[(.60,-.47,-1.62,1.45),(2.0,-.36,-1.56,1.30),(3.6,-.23,-1.49,1.12),(5.6,-.07,-1.38,.88)],None)
haube('haube',[(-2.42,.60,.165,-.15),(-2.75,.57,.145,-.17),(-3.15,.50,.100,-.20),(-3.45,.40,.040,-.22),(-3.62,.30,-.020,-.24)]);propeller(0,-.13,-3.64,.95,.15)
zusatz(ZUS)
