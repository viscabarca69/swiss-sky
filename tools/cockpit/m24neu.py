# Matterhorn M-24 (nach Vorbild PC-24): eigenes Cockpit. Vier breite Bildschirme in T-Form auf Karbon, zwei Schubhebel, Anlassen mit RUN/STOP und START, Lederausstattung, Nussbaum, champagnerfarbene Kanten. Auge (-0.46,0.44,-3.08).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,.30,-3.05];OPT['uvfest']=1
LED=kachel('mm_leder.png',(24,25,29),'leder');CRE=kachel('mm_creme.png',(176,164,146),'leder');HEL=kachel('mm_hell.png',(170,166,158),'plast');COG=kachel('mm_cognac.png',(92,55,34),'leder');TEP=kachel('mm_teppich.png',(44,39,36),'stoff');ALC=kachel('mm_alcantara.png',(150,139,122),'stoff')
CHA=(.80,.66,.42);KRAGEN=CHA;GARN=(.86,.78,.62);FA=(40,42,47);FE=(33,35,40)
def holz(n,c=(74,45,27)):# Nussbaum: Maserung längs
    q=512;yy,xx=np.mgrid[0:q,0:q]/q*2*math.pi;w=np.sin(yy*9+1.6*np.sin(xx)+.9*np.sin(2*xx+yy))+.6*np.sin(yy*23+2.2*np.sin(xx+1))+.4*np.sin(yy*47+1.5*np.sin(2*xx));r=_rn.normal(0,1,(q,64)).astype(np.float32);r=np.asarray(_I.fromarray(r).resize((q,q),_I.BICUBIC));a=np.array(c,np.float32)*(1+.13*w+.07*r)[...,None];return _reg(n,_I.fromarray(np.clip(a,0,255).astype(np.uint8)))
HOL=holz('mm_holz.png');RAU=kachel('mm_raute.png',(96,58,36),'leder');ESP=kachel('mm_espresso.png',(60,47,40),'leder')
def holzig(T,x0=None,y0=None,x1=None,y1=None,c=.92):# Nussbaum in eine Tafel legen (Maserung waagrecht)
    x0,y0,x1,y1=[a if a is not None else b for a,b in zip((x0,y0,x1,y1),(T.x0,T.y0,T.x1,T.y1))];w,h=int((x1-x0)*T.k),int((y1-y0)*T.k);q=int(.30*T.k);H=_I.open(texpath['mm_holz.png']).convert('RGB').resize((q,q),_I.LANCZOS);O_=_I.new('RGB',(w,h));[O_.paste(H,(i*q,j*q)) for i in range(w//q+1) for j in range(h//q+1)];a=np.asarray(O_).astype(np.float32)*c;T.im.paste(_I.fromarray(np.clip(a,0,255).astype(np.uint8)),(int(T.X(x0)),int(T.Y(y1))));T.d=_D.Draw(T.im)
def rahmenlinie(B,x0,y0,x1,y1,z,r=.0013,rund=.008):# Metallkante rund um ein Feld
    q=_rund([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],rund,0.0,6);L=[]
    for i in range(len(q)):
        a,b=q[i],q[(i+1)%len(q)];k=max(1,int(np.linalg.norm(b-a)/.04));L+=[a*(1-j/k)+b*j/k for j in range(k)]
    gold(None,[B(np.array([p[0],p[1],z])) for p in L+[L[0]]],r,6)
def holztafel(n,B,x0,y0,x1,y1,z,texte,hoch=.004):# polierte Holzleiste mit eingelegter Metallschrift
    T=Tafel(n,x0,y0,x1,y1,3200,(60,38,24));holzig(T)
    for x,y,t,g in texte:T.txt(x+.0003,y-.0004,t,g,(24,14,8));T.txt(x,y,t,g,(226,198,142))
    _reg(n,T.im);P=teil('leiste',n);m=_mat(P,(1,1,1),sh=95,sp=.75);fase(P,B,x0,y0,x1,y1,z-.002,z+hoch,.0016,m,T.uv);rahmenlinie(B,x0-.001,y0-.001,x1+.001,y1+.001,z+.0008,.0016,.003)
def karbon(T):# Köpergewebe unter die Beschriftung
    w,h=T.w,T.h;b=max(6,int(.0021*T.k));yy,xx=np.mgrid[0:h,0:w];i,j=xx//b,yy//b;k=((i+j)%4<2);u=(xx%b)/b;v=(yy%b)/b;g=np.where(k,.74+.42*np.sin(math.pi*v),.60+.30*np.sin(math.pi*u));a=np.asarray(T.im).astype(np.float32)*g[...,None];T.im=_I.fromarray(np.clip(a,0,255).astype(np.uint8));T.d=_D.Draw(T.im)
def gold(P,pts,r=.0016,n=8):
    Q,mq=fm(CHA,95,.95);rohr(Q,pts,r,mq,n)
IB=rahmen((0,.02,-3.90),-10)
T=Tafel('mm_brett.png',-.79,-.29,.79,.262,2600,(47,49,55));karbon(T)
UM=[(-.780,-.05),(-.776,.07),(-.752,.150),(-.69,.202),(-.56,.232),(-.35,.243),(-.12,.248),(.12,.248),(.35,.243),(.56,.232),(.69,.202),(.752,.150),(.776,.07),(.780,-.05),(.77,-.275),(-.77,-.275)]
def schirm(k,x,y):# rahmenloser, breiter Bildschirm mit feiner Metallkante
    B=lambda v:IB(np.array([x,y,0])+v);w,h,sw,sh=.316,.232,.290,.2088;Q,mq=fm((0.018,0.019,0.022),90,.8);R=(-sw/2,-sh/2,sw/2,sh/2);ring(Q,B,*R,(w-sw)/2,0,.0135,.0040,mq,.0085);bild(k,B,*R,.0095)
    e=.0008;K_=[(-w/2-e,-h/2-e+.002,.011),(w/2+e,-h/2-e+.002,.011),(w/2+e,h/2+e-.002,.011),(-w/2-e,h/2+e-.002,.011),(-w/2-e,-h/2-e+.002,.011)];gold(None,[B(np.array(q)) for q in K_],.0011,6)
schirm('pfd',-.462,.112);schirm('mfd',0,.128);schirm('sys',0,-.112);schirm('pfd2',.462,.112)
# links der Mitte: Reserveinstrument, Kabine; rechts: Fahrwerk
P0,m0=fm((0.018,0.019,0.022),90,.8);T.txt(-.231,.232,'STANDBY',.0036);ring(P0,IB,-.285,.108,-.177,.216,.006,0,.012,.002,m0,.003);bild('reserve',IB,-.285,.108,-.177,.216,.0045)
T.feld(-.292,.000,-.170,.090,FE);T.txt(-.231,.078,'CABIN',.0040);ring(P0,IB,-.281,.018,-.181,.066,.004,0,.008,.0015,m0,.002);bild('druck',IB,-.281,.018,-.181,.066,.003)
T.feld(-.292,-.150,-.170,-.010,FE);uhr3d(IB,-.231,-.074,.043);bild('uhr',IB,-.2742,-.1172,-.1878,-.0308,.0015);T.txt(-.231,-.022,'CHRONO',.0034)
T.feld(-.292,-.262,-.170,-.160,FE)
for i,t in enumerate(('TEMP','FAN')):x=-.258+i*.054;T.txt(x,-.174,t,.0036);knopf(IB,x,-.205,0,.0130,.016,(.10,.102,.108),geriffelt=20);T.bogen(x,-.205,.020,140,400)
T.txt(-.231,-.246,'CLIMATE',.0036)
T.feld(.170,-.262,.292,.224,FE);T.txt(.231,.212,'LANDING GEAR',.0044)
for i,(x,y,t) in enumerate(((.231,.188,'NOSE'),(.204,.162,'L'),(.258,.162,'R'))):leuchte(IB,x,y,0,.020,.013,(.1,.9,.3));Q=teil('gruen');mg=_mat(Q,(0.10,0.95,0.35),em=(0.10,0.95,0.35));fase(Q,lambda v,x=x,y=y:IB(np.array([x,y,.0024])+v),-.0095,-.006,.0095,.006,0,.0012,.0004,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop('zusatz/gruen')]});T.txt(x,y-.0125,t,.0030)
T.txt(.196,.090,'UP',.0056);T.txt(.196,.004,'DN',.0056);T.d.rounded_rectangle([T.X(.222),T.Y(.106),T.X(.240),T.Y(-.010)],10,fill=(8,8,9))
def radgriff(P,KB):m=_mat(P,(0.90,0.90,0.88),sh=50,sp=.45);_dreh(P,lambda v:KB((v[2]-.011,v[0],.064+v[1])),[(0,.012),(.002,.0175),(.020,.0175),(.022,.012),(.0221,1e-4)],m,26);mk=_mat(P,CHA,sh=90,sp=.9);_dreh(P,lambda v:KB((v[2]-.0005,v[0],.064+v[1])),[(-.0120,.0070),(.0130,.0070)],mk,16)
hebel3d(T,IB,'zusatz/gear','Fahrwerkhebel',(.231,.048,-.012),64.0,radgriff,.064,32.0)
T.txt(.231,-.038,'EMER GEAR',.0036);P,m=fm((0.72,0.07,0.05),50,.5);fase(P,IB,.211,-.074,.251,-.054,0,.008,.003,m)
for i,t in enumerate(('ELT','DUMP')):x=.206+i*.050;T.txt(x,-.096,t,.0036);kipp(IB,x,-.120,0,-1,schutz=(.75,.08,.06))
T.txt(.231,-.158,'BRIGHT',.0036);drehknopf(IB,'zusatz/dim','Helligkeit',.231,-.190,.0125,f=-270.0,h=.020,schritt=.05,c=(.10,.102,.108));T.bogen(.231,-.190,.020,140,400);T.txt(.231,-.230,'ANTI-SKID',.0036);kipp(IB,.231,-.247,0,1)
# aussen: Sprechstellen, Düsen
for s in(-1,1):
    T.feld(s*.700-.054,-.095,s*.700+.054,.130,FE);T.txt(s*.700,.118,'AUDIO',.0040)
    for i,t in enumerate(('COM 1','COM 2','NAV 1','NAV 2','CABIN','PA')):
        x=s*.700-.024+(i%2)*.048;y=.086-(i//2)*.034;T.txt(x,y+.0118,t,.0032);P,m=fm((0.15,0.155,0.165),45,.4);fase(P,lambda v,x=x,y=y:IB(np.array([x,y,0])+v),-.0150,-.0058,.0150,.0058,0,.0045,.0010,m);P,m=fm((.35,.95,.55) if i in(0,2) else (.12,.14,.13),20,.2);fase(P,lambda v,x=x,y=y:IB(np.array([x,y,.0045])+v),-.0070,-.0009,.0070,.0009,0,.0004,.0001,m)
    for q,t in((-.022,'VOL'),(.022,'ICS')):knopf(IB,s*.700+q,-.050,0,.0115,.015,(.10,.102,.108),geriffelt=18);T.txt(s*.700+q,-.076,t,.0034)
    duese(IB,s*.700,-.165,.033)
    T.feld(s*.462-.158,-.094,s*.462+.158,-.026,FE)
    for i,t in enumerate(('BARO','COURSE','RANGE','INSET','BRT')):x=s*.462-.120+i*.060;T.txt(x,-.0385,t,.0038);knopf(IB,x,-.066,0,.0120,.014,(.10,.102,.108),geriffelt=20);knopf(IB,x,-.066,.014,.0078,.010,(0.13,0.132,0.138))
    T.feld(s*.462-.158,-.262,s*.462+.158,-.180,FE)
    for i,t in enumerate(('PED ADJ','FOOT WARM','PANEL LT','FLOOD','MAP LT')):x=s*.462-.120+i*.060;T.txt(x,-.196,t,.0034);kipp(IB,x,-.224,0,1 if i%2 else -1)
holztafel('mm_leisteL.png',IB,-.620,-.168,-.304,-.108,0,((-.505,-.138,'MATTERHORN',.0090),(-.360,-.138,'M-24',.0108)));holztafel('mm_leisteR.png',IB,.304,-.168,.620,-.108,0,((.360,-.138,'HB-VLU',.0100),(.515,-.131,'VMO 290   MMO 0.74',.0042),(.515,-.146,'VLE 200   MAX 45 000 FT',.0042)))
for s in(-1,1):rahmenlinie(IB,s*.462-.160,-.096,s*.462+.160,-.024,.0006,.0010);rahmenlinie(IB,s*.462-.160,-.264,s*.462+.160,-.178,.0006,.0010);rahmenlinie(IB,s*.700-.056,-.097,s*.700+.056,.132,.0006,.0010)
rahmenlinie(IB,-.294,-.264,-.168,.092,.0006,.0010);rahmenlinie(IB,.168,-.264,.294,.226,.0006,.0010)
for x,y in((-.765,.02),(.765,.02),(-.76,-.262),(.76,-.262),(-.71,.178),(.71,.178)):T.schraube(x,y,.0032)
P=teil('brett','mm_brett.png');m=_mat(P,(1,1,1),sh=55,sp=.42);platte(P,IB,UM,m,T,0,.0028);T.fertig(.25)
# ================= Blendschutz mit Bedienteil des Autopiloten =================
BL=[(-.778,-.10)]+UM[0:14]+[(.778,-.10)];blendschutz([IB((x,y,0)) for x,y in BL],LED,.42,hoehe=.032,vor=.060,ab=.10,xw=.78)
N_=[IB((x,y+.0175 if abs(x)<.68 else y+.010,.0605)) if abs(x)<.74 else IB((x*1.016,y,.0605)) for x,y in UM[0:14]];ziernaht(N_,c=(.78,.62,.38))
Q,mq=fm((1.0,.80,.48),10,.1,em=(.42,.31,.16));rohr(Q,_fein([IB((x*.985,y-.0060,.030)) for x,y in UM[1:13]],90),.0016,mq,6)# feine Lichtlinie unter dem Blendschutz
FB=rahmen((0,.318,-3.830),-6);TF=Tafel('mm_ap.png',-.262,-.032,.262,.032,4600,FE);P=teil('ap','mm_ap.png');m=_mat(P,(1,1,1),sh=45,sp=.35);fase(P,FB,-.262,-.032,.262,.032,-.10,0,.004,m,TF.uv)
for i,(p,l) in enumerate((('zusatz/ap','AP'),('zusatz/ath','A/T'),('zusatz/aphdg','HDG'),('zusatz/apnav','NAV'),('zusatz/apapr','APR'),('zusatz/apalt','ALT'))):
    x=-.228+i*.036;TF.txt(x,.0195,l,.0050);druck(FB,p,l,x,.0010,.0280,.0165)
for x,p,l,t in((.020,'zusatz/apkurs','Kursmarke','HDG SEL'),(.086,'zusatz/apsel','Zielhöhe','ALT SEL'),(.152,'zusatz/apv','Tempo','SPEED')):TF.txt(x,.0215,t,.0046);drehknopf(FB,p,l,x,-.0040,.0130,c=(.10,.102,.108))
for x,t in((.200,'YD'),(.236,'CPL')):TF.txt(x,.0195,t,.0046);P,m=fm((0.15,0.155,0.165),45,.4);fase(P,lambda v,x=x:FB(np.array([x,.001,0])+v),-.0140,-.00825,.0140,.00825,0,.0045,.0010,m)
TF.fertig(.25);gold(None,[FB(np.array(q)) for q in((-.262,-.0335,-.002),(.262,-.0335,-.002))],.0013,6)
for s in(-1,1):# Warnlampen
    K=rahmen((s*.462,.300,-3.838),-8);P,m=fm((0.05,0.052,0.056),35,.35);fase(P,K,-.050,-.017,.050,.017,-.07,0,.003,m)
    for q,c,t,p in((-1,(.95,.12,.06),'WARN','zusatz/mw'),(1,(1.0,.62,.05),'CAUT','zusatz/mc')):
        leuchte(K,q*.023,0,0,.040,.024,c);Q=teil('mw');mg=_mat(Q,c,em=c);fase(Q,lambda v,q=q:K(np.array([q*.023,0,.0026])+v),-.019,-.011,.019,.011,0,.0008,.0003,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop(p)]})
# ================= Mittelkonsole =================
CK=rahmen((0,-.300,-3.500),-76);TK=Tafel('mm_konsole.png',-.165,-.360,.165,.270,3100,(47,49,55));holzig(TK);P=teil('konsole','mm_konsole.png');m=_mat(P,(1,1,1),sh=30,sp=.22);fase(P,CK,-.165,-.360,.165,.270,-.10,0,.005,m,TK.uv)
for s in(-1,1):gold(None,[CK(np.array(q)) for q in((s*.1655,-.355,-.001),(s*.1655,.265,-.001))],.0014,6)
TK.feld(-.154,.150,.154,.262,FE)# zwei Touch-Regler nebeneinander
for s,k in((-1,'touch'),(1,'touch2')):ring(P0,CK,s*.078-.062,.160,s*.078+.062,.252,.006,0,.010,.002,m0,.003);bild(k,CK,s*.078-.062,.160,s*.078+.062,.252,.004)
TK.feld(-.154,-.072,.154,.142,FE)
for x,hw in((-.062,.0060),(-.022,.0060),(.060,.0052),(.112,.0055)):Q,mq=fm((0.012,0.012,0.013),5,.02);fase(Q,CK,x-hw,-.052,x+hw,.118,-.0005,.0007,.0003,mq)
TK.txt(-.042,.130,'THRUST',.0052);TK.txt(-.100,.108,'TO/GA',.0046);TK.txt(-.100,.070,'CLIMB',.0042);TK.txt(-.100,.028,'CRUISE',.0042);TK.txt(-.100,-.040,'IDLE',.0046)
TK.txt(.056,.130,'SPOILER',.0042);[TK.txt(.040,y,t,.0040,an='rm') for y,t in((.100,'IN'),(.020,'1/2'),(-.044,'FULL'))]
TK.txt(.116,.130,'FLAPS',.0042);[TK.txt(.132,y,t,.0046,an='lm') for y,t in((.100,'0°'),(.054,'8°'),(.004,'15°'),(-.044,'33°'))]
def schubgriff(P,KB):griff_block((0.055,0.057,0.063),.036,.030,.040,.180,.45)(P,KB);mk=_mat(P,CHA,sh=95,sp=.95);fase(P,KB,-.0182,-.0010,.0182,.0010,.1830,.1850,.0004,mk);fase(P,KB,-.0186,-.0156,.0186,.0156,.1775,.1800,.0008,mk)
for i,x in enumerate((-.062,-.022)):hebel3d(TK,CK,'controls/engines/engine%s/throttle'%('[1]' if i else ''),'Schub '+('rechts' if i else 'links'),(x,.030,-.125),42.0,schubgriff,.186,20.0)
hebel3d(TK,CK,'controls/flight/speedbrake','Luftbremsen',(.060,.030,-.125),-42.0,griff_quer((0.07,0.072,0.078),.0120,.040,.172),.166,-20.0)
hebel3d(TK,CK,'controls/flight/flaps','Klappen',(.112,.030,-.125),-42.0,lambda P,KB:fase(P,KB,-.0175,-.0065,.0175,.0065,.152,.186,.005,_mat(P,(0.88,0.88,0.85),sh=50,sp=.4)),.157,-20.0)
TK.feld(-.154,-.188,.154,-.080,FE);TK.txt(0,-.091,'ENGINES',.0046)
for i,x in enumerate((-.092,.092)):
    wahl(TK,CK,'zusatz/trieb%d'%(i+1),'Triebwerk %d: STOP / RUN'%(i+1),x,-.146,.0175,('STOP','RUN'),.0044,-38,76,c=(.70,.10,.07));TK.txt(x,-.180,'L' if i==0 else 'R',.0052)
for i,x in enumerate((-.028,.028)):TK.txt(x,-.112,'START '+('L' if i==0 else 'R'),.0040);druck(CK,'zusatz/start%d'%(i+1),'Triebwerk %d anlassen'%(i+1),x,-.138,.036,.024,c=(.80,.80,.76))
TK.feld(-.154,-.350,.154,-.196,FE);P,m=fm((.09,.092,.098),60,.5);_dreh(P,lambda v:CK(np.array([0,-.262,0])+v),[(0,.0310),(.006,.0310),(.008,.0275),(.004,.0235)],m,34);Q,mq=fm((.16,.165,.18),95,.95);_dreh(Q,lambda v:CK(np.array([0,-.262,-.008])+v),[(.022-.022*math.cos(t),max(1e-4,.022*math.sin(t))) for t in np.linspace(.6,math.pi,14)],mq,28)# Rollkugel
drehknopf(CK,'zusatz/gpsz','Flugplatz wählen',-.098,-.246,.0145,h=.022,c=(.10,.102,.108));TK.txt(-.098,-.218,'SELECT',.0042);druck(CK,'zusatz/gpsdir','Direkt dorthin',-.098,-.292,.038,.018,c=(.12,.125,.135));TK.txt(-.098,-.274,'DIRECT',.0042);drehknopf(CK,'zusatz/touch','Karte und Systeme tauschen',.098,-.246,.0145,h=.022,c=(.10,.102,.108));TK.txt(.098,-.218,'PAGE',.0042)
TK.txt(.098,-.276,'TRIM',.0040);kipp(CK,.080,-.298,0,1);kipp(CK,.116,-.298,0,1);TK.txt(0,-.218,'CURSOR',.0040)
ZUS.append(dict(ohne=1,pos=[float(q) for q in CK((0,0,0))],rot=[-76,0],w=1,h=1,schalter=[dict(p='controls/gear/brake-parking',l='',x=0,y=-.324,zu=['',''],f=[.85,.12,.08],tipp='Parkbremse')]));TK.txt(-.052,-.324,'PARKING',.0044);TK.txt(.050,-.324,'BRAKE',.0044);TK.fertig(.3)
for y0,y1 in((.150,.262),(-.072,.142),(-.188,-.080),(-.350,-.196)):rahmenlinie(CK,-.155,y0-.001,.155,y1+.001,.0006,.0010)
P=teil('auflage',COG);m=_mat(P,(1,1,1),sh=16,sp=.12);H=polster(P,CK,-.160,-.440,.160,-.364,-.080,.016,m,.36,nu=34,nv=12);[naht(CK,H,[(-.135,y),(.135,y)],GARN) for y in(-.380,-.424)]
P=teil('sockel',LED);m=_mat(P,(1,1,1),sh=12,sp=.10)
for s in(-1,1):flaeche(P,(s*.164,-.20,-3.90),(s*.164,-.415,-3.085),(s*.164,-.88,-3.085),(s*.164,-.88,-3.98),m,16,12,(6,5),zu=[s*2,-.4,-3.5])
flaeche(P,(-.164,-.410,-3.083),(.164,-.410,-3.083),(.164,-.88,-3.083),(-.164,-.88,-3.083),m,8,12,(3,5),zu=[0,-.4,0]);flaeche(P,(-.78,-.25,-3.86),(.78,-.25,-3.86),(.78,-.88,-4.02),(-.78,-.88,-4.02),m,26,12,(12,6),zu=[0,.2,-3.0])
# ================= Schale: Fenster, Decke =================
SC=Schale([(.0,.322,-4.42),(.46,.304,-4.31),(.790,.250,-3.94),(.835,.215,-3.26),(.840,.212,-2.70),(.840,.212,-2.00)],[(.0,.750,-3.745),(.33,.752,-3.685),(.585,.725,-3.430),(.672,.700,-3.040),(.690,.692,-2.70),(.690,.692,-2.00)],unten=.085,oben=.085,bauch=.014)
h=SC.H;FEN=[fenster(SC,0,.036,2,.052,.010,h-.022,.075,((0,0),(.012,0),(-.030,-.018),(0,0))),fenster(SC,2,.046,3,.034,.018,h-.032,.085,((-.010,.02),(0,0),(0,0),(.032,-.014))),fenster(SC,3,.040,4,.028,.018,h-.042,.105)]
verkleide(SC,FEN,ALC,dick=.042,schrauben=0,fugen=[[(.002,h+.012),(.33,h+.022),(SC.idx[2]-.02,h+.020),(SC.L,h+.016)]])
DE=himmel(SC,ALC,dach=.110,hinten=.05,anlauf=.36)
for s in(-1,1):# warme Lichtleiste zwischen zwei Metallkanten
    Q,mq=fm((1.0,.84,.60),10,.1,em=(.62,.48,.28));L_=lambda x,ab:[np.array([x,DE.H(x,z)-ab,z]) for z in np.linspace(-3.42,-2.04,30)];rohr(Q,L_(s*.37,.003),0,mq,6,flach=(.008,.004));[gold(None,L_(s*(.37+k),.003),.0016,6) for k in(-.0062,.0062)]
wischer(SC,.070,.05,.080,.46,.044)
for s in(-1,1):leselampe(DE(s*.48,-3.18),.021);duese(DE(s*.47,-3.00),0,0,.026);leselampe(DE(s*.22,-2.78),.030);griff(SC.p(s*(SC.idx[3]-.13),h+.030),SC.p(s*(SC.idx[3]+.07),h+.030),SC.n(s*SC.idx[3],h+.02)+np.array([0,-.5,0]),.0095,.040,(.62,.52,.34))
P,m=fm((.42,.43,.45),80,.9);rohr(P,[SC.p(0,h*.98,.010),SC.p(0,h*.62,.030)],.011,m,14);kompass_am_pfosten(SC,h*.22,.048,b=.021,hh=.014)
# ================= Kopfschalter =================
OB,OW=deckenrahmen(DE,-3.375,-3.060,.030);TO=Tafel('mm_oben.png',-.29,-.158,.29,.158,3900,(47,49,55));karbon(TO);P=teil('oben','mm_oben.png');m=_mat(P,(1,1,1),NO,40,0.0,.28);rahmenlinie(OB,-.2915,-.1595,.2915,.1595,-.0005,.0016,.008);fase(P,OB,-.29,-.158,.29,.158,-.03,0,.006,m,TO.uv)
EL='controls/electric/';LI='controls/lighting/';FU='controls/fuel/tank';RO=dict(f=[.82,.14,.1])
def reihe(x0,y,dx,L):
    for i,q in enumerate(L):schalter(TO,OB,OW,0,0.0,x0+i*dx,y,q[0],q[1],.0042,('EIN','AUS'),**(q[2] if len(q)>2 else {}))
TO.feld(-.282,.012,-.012,.151,FE,titel='ELECTRICAL');reihe(-.252,.094,.050,((EL+'battery-switch','BAT 1+2',RO),(EL+'engine/generator','GEN L',RO),(EL+'engine[1]/generator','GEN R',RO),('zusatz/avionik','AVIONICS')))
for i,t in enumerate(('EXT PWR','QUIET PWR','CABIN BUS','INTERIOR','GALLEY')):TO.txt(-.252+i*.050,.0585,t,.0036);kipp(OB,-.252+i*.050,.036,0,-1 if i<2 else 1)
TO.txt(-.044,.124,'EMER\nPOWER',.0036);P,m=fm((0.72,0.07,0.05),50,.5);fase(P,OB,-.057,.076,-.031,.108,0,.010,.003,m)
TO.feld(.012,.012,.282,.151,FE,titel='FUEL  ·  FIRE');reihe(.042,.094,.050,((FU+'/boost-pump','PUMP L'),(FU+'[1]/boost-pump','PUMP R')))
for i,x in enumerate((.158,.226)):TO.txt(x,.122,'ENG '+('L' if i==0 else 'R')+' FIRE',.0040);druck(OB,'zusatz/feuer%d'%(i+1),'Triebwerk %d: Feuerlöscher'%(i+1),x,.092,.046,.028,c=(.55,.06,.05));Q=teil('feuerL');mg=_mat(Q,(1,.12,.06),em=(1,.12,.06));fase(Q,lambda v,x=x:OB(np.array([x,.092,.0066])+v),-.020,-.011,.020,.011,0,.0006,.0002,mg);ANI.append({'t':'select','o':[ix(Q)],'if':['p',prop('zusatz/feuerL%d'%(i+1))]})
for i,t in enumerate(('X-FEED','OXYGEN','PRESS','BLEED L','BLEED R')):TO.txt(.042+i*.050,.0585,t,.0036);kipp(OB,.042+i*.050,.036,0,1 if i else -1)
TO.feld(-.282,-.151,-.012,.004,FE,titel='EXTERNAL LIGHTS');reihe(-.256,-.054,.050,((LI+'landing-lights','LAND'),(LI+'nav-lights','NAV'),(LI+'beacon','BEACON'),(LI+'strobe','STROBE'),(LI+'instrument-lights','PANEL')))
for i,t in enumerate(('TAXI','WING','LOGO','RECOG','DOME')):TO.txt(-.256+i*.050,-.0945,t,.0036);kipp(OB,-.256+i*.050,-.118,0,-1)
TO.feld(.012,-.151,.282,.004,FE,titel='ICE PROTECTION');reihe(.042,-.054,.050,(('controls/anti-ice/pitot-heat','PROBES'),('controls/anti-ice/engine','ENGINES'),('controls/anti-ice/boots','WING')));TO.txt(.224,-.0325,'WINDSHIELD',.0036);kipp(OB,.196,-.054,0,1);kipp(OB,.248,-.054,0,1);TO.txt(.196,-.078,'LH',.0034);TO.txt(.248,-.078,'RH',.0034)
for i,t in enumerate(('FIRE TEST','LAMP TEST','STALL TEST','TAWS TEST')):TO.txt(.048+i*.060,-.1000,t,.0036);P,m=fm((0.80,0.80,0.76),40,.4);fase(P,lambda v,i=i:OB(np.array([.048+i*.060,-.123,0])+v),-.012,-.008,.012,.008,0,.006,.0015,m)
TO.fertig(.25);P,m=fm((0.62,0.62,0.60),10,.1);[_dreh(P,lambda v,s=s:np.array([s*.385+v[0],.748-v[2],-3.16+v[1]]),[(0,.030),(.010,.027),(.020,.020),(.021,1e-4)],m,22) for s in(-1,1)]
# ================= Seiten, Boden, Rückwand =================
seitenwand(SC,ESP,-.88,s0=SC.idx[1]+.10,ein=.015,sh=14,sp=.10);boden_rueck(TEP,CRE,.86,-.88,-4.7,-2.01,.86,(.86,.84,.80));eckleiste(SC,DE,-2.010,-.88,.86,(.10,.085,.075),r=.016)
# Rückwand: Nussbaumtüre im Metallrahmen, daneben gestepptes Leder
RB=rahmen((0,0,-2.011),0,180);TP=Tafel('mm_tuer.png',-.27,-.86,.27,.62,900,(60,38,24));holzig(TP);_reg('mm_tuer.png',TP.im);P=teil('tuer','mm_tuer.png');m=_mat(P,(1,1,1),sh=70,sp=.5);fase(P,RB,-.27,-.86,.27,.62,0,.014,.006,m,TP.uv);rahmenlinie(RB,-.275,-.862,.275,.625,.006,.0050,.03);rahmenlinie(RB,-.215,-.10,.215,.56,.0145,.0018,.02);rahmenlinie(RB,-.215,-.80,.215,-.15,.0145,.0018,.02)
P,m=fm(CHA,95,.95);rohr(P,_fein([RB((-.235,-.16,.014)),RB((-.235,-.155,.045)),RB((-.235,-.02,.045)),RB((-.235,-.015,.014))],14),.0065,m,10)
P=teil('rueckleder',RAU);m=_mat(P,(1,1,1),sh=16,sp=.12)
for s in(-1,1):a,b=sorted((s*.315,s*.66));stepp(P,RB,lambda x,y:.006,a,-.62,b,.34,m,r=.062,tief=.009,faden=GARN,du=.010);rahmenlinie(RB,a,-.62,b,.34,.008,.0024,.02)
SG,sg=fm((.020,.021,.023),80,.8);HP=teil('leiste',HOL);hm=_mat(HP,(1,1,1),sh=90,sp=.6)
for s in(-1,1):
    n='L' if s<0 else 'R';st=[];hl=[];zz=np.linspace(SC.idx[2]-.02,SC.idx[4]+.3,40)
    for q in zz:o=SC.roh(s*q,-.085);st.append([o+np.array([-s*(.006+a),b,0]) for a,b in((0,.004),(.024,-.002),(.034,-.018),(.034,-.056),(.022,-.072),(0,-.078))]);hl.append([o+np.array([-s*(.0072+a),b,0]) for a,b in((.0335,-.022),(.0345,-.030),(.0345,-.044),(.0335,-.052))])
    loft(HP,hl,hm,lambda a,b:(b*.35,a*6),zu=[0,-.1,-3.0]);loft(SG,st,sg,zu=[0,-.1,-3.0]);gold(None,[o[0]+np.array([0,.003,0]) for o in hl],.0010,5);gold(None,[o[-1]-np.array([0,.003,0]) for o in hl],.0010,5)
    LW=teil('raute',RAU);lw=_mat(LW,(1,1,1),sh=16,sp=.12);a0,a1=SC.idx[3]+.215,SC.idx[4]+.50;WB=lambda v,s=s:(lambda q,n:q+np.array([-s*(.006+.015*min(1,max(0,-v[1])*2)+v[2]),v[1]-.170,0]))(SC.roh(s*v[0],-.085),0);stepp(LW,WB,lambda x,y:.004,a0,-.250,a1,.0,lw,r=.050,tief=.0075,faden=GARN,zu=[0,-.1,-2.6]);rahmenlinie(WB,a0,-.250,a1,.0,.0060,.0016,.016)
    K=rahmen((s*.800,-.175,-3.30),0,-s*86);sicherungen('mm_sich%s.png'%n,K,.46,.20,('FUEL PMP L,FUEL PMP R,IGN L,IGN R,START L,START R,GEN L,GEN R,BAT 1,BAT 2,AV 1,AV 2,ESIS,PFD 1,MFD 1,MFD 2,PFD 2,MAU 1,MAU 2,ADAHRS,AFCS,A/T,TRIM P,TRIM R,FLAPS,GEAR,BRAKE,STALL,NAV LT,BEACON,STROBE,LAND LT,TAXI,CABIN LT,PITOT 1,PITOT 2,WING ICE,ENG ICE,WSHLD,CPCS').split(','),10,FE,.0032);rahmenlinie(K,-.231,-.101,.231,.101,.0006,.0015,.005)
    KO=konsole(s,.720,.845,-3.66,-2.15,-.315,-.88,COG,neig=.0);P,m=fm((.03,.031,.034),20,.2);W_=teil('auflage',HOL);wm=_mat(W_,(1,1,1),sh=90,sp=.6);fase(W_,lambda v,s=s:np.array([s*.782+v[0],-.314+v[2],-3.28-v[1]]),-.052,-.22,.052,.22,0,.005,.002,wm,lambda x,y:(x*3,y*3))
    [becher(liegend(s*.782,-.3088,z),.036) for z in(-3.40,-3.28)];kopfhoerer(KO,s*.02,0,.004);LH=teil('lehne',COG);HL=lambda v,s=s:np.array([s*.775+v[0],-.315+v[2],-2.83-v[1]]);lm=_mat(LH,(1,1,1),sh=14,sp=.12);H=polster(LH,HL,-.052,-.20,.052,.20,-.02,.064,lm,.35);[naht(HL,H,[(x,-.17),(x,.17)],GARN) for x in(-.036,.036)]
    P,m=fm((.05,.052,.056),35,.4);K=rahmen((s*.808,-.065,-3.66),0,-s*70);_dreh(P,K,[(0,.025),(.008,.025),(.010,.020),(.012,.013),(.024,.011),(.0245,1e-4)],m,20)
horn(-.46,(-.46,-.030,-3.500),(-.46,-.125,-3.870),boden=None,leder=COG,faden=GARN,name='M-24',wc=(.10,.103,.11));horn(.46,(.46,-.030,-3.500),(.46,-.125,-3.870),leder=COG,faden=GARN,name='M-24',wc=(.10,.103,.11))
pedale(-.46,-.64,-3.90);pedale(.46,-.64,-3.90);[sitz(x,-.28,-2.93,.48,COG,boden=-.88,faden=GARN,raute=1,paspel=(.20,.115,.07),schale=(.055,.052,.052),gurt=(.105,.085,.07)) for x in(-.46,.46)]
zusatz(ZUS)
