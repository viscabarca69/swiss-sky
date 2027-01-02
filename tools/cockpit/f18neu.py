# F/L-18: ganzes vorderes Cockpit neu gebaut (Punkt 11). Wird in fg_cockpit.py eingefügt (OPT['neu']='f18neu'), benutzt die Helfer aus zusatz.py.
# Lage: x rechts, y oben, z zum Piloten. Auge (0.009,1.21,-3.81). HUD-Scheibe bleibt an ihrem Platz (deckungsgleich mit der Welt).
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.009;MITTE=[X0,1.0,-3.9];P0=np.array([X0,0.93,-4.55]);_c,_s=math.cos(math.radians(17)),math.sin(math.radians(17))
IB=lambda v:P0+np.array([v[0],v[1]*_c+v[2]*_s,-v[1]*_s+v[2]*_c])   # Instrumentenbrett: x, y (nach oben), z (zum Piloten)
IB.R=np.array([[1,0,0],[0,_c,_s],[0,-_s,_c]])
LED=kachel('f18_leder.png',(25,26,27),'leder');MET=kachel('f18_metall.png',(62,65,68),'metall');STO=kachel('f18_stoff.png',(66,70,58),'stoff')

# ================= Instrumentenbrett =================
T=Tafel('f18_brett.png',-.37,-.44,.37,.125,4600,(43,45,48))
UM=[(-.365,-.03),(-.352,.040),(-.30,.080),(-.20,.106),(-.10,.117),(0,.120),(.10,.117),(.20,.106),(.30,.080),(.352,.040),(.365,-.03),(.365,-.165),(.305,-.238),(.108,-.250),(.108,-.435),(-.108,-.435),(-.108,-.250),(-.305,-.238),(-.365,-.165)]
DD=.0625;DB=.0215   # halbe Bildschirmbreite, Rahmenbreite
DDI=[(-.172,-.034,'ddi1','LEFT DDI'),(.172,-.034,'ddi2','RIGHT DDI'),(0,-.152,'mpcd','')]
def ddi_bau(cx,cy,k,t):
    P,m=fm((0.052,0.054,0.058),35,0.35);ring(P,lambda v:IB(np.array([cx,cy,0])+v),-DD,-DD,DD,DD,DB,0,.013,.0016,m,.004);bild(k,lambda v:IB(np.array([cx,cy,0])+v),-DD,-DD,DD,DD,.0055)
    # 20 Tasten: eine Taste blättert die Seite
    P=teil('zt:zusatz/seite_'+k);mt=_mat(P,(0.13,0.135,0.145),sh=55,sp=.5);w=.0104;e=DD+DB*.50
    for i in range(5):
        a=(i-2)*.0212
        for x,y in((a,e),(a,-e),(-e,a),(e,a)):
            fase(P,lambda v,x=x,y=y:IB(np.array([cx+x,cy+y,.0128])+v),-w/2,-w/2,w/2,w/2,0,.0036,.0011,mt)
    i=len(PARTS)-1;ANI.append({'t':'pick','o':[i],'l':{'ddi1':'Linker Bildschirm: nächste Seite','ddi2':'Rechter Bildschirm: nächste Seite','mpcd':'Karte: Massstab'}[k],'act':[{'d':[{'c':'property-adjust','p':prop('zusatz/seite_'+k),'step':1.0,'min':0.0,'max':3.0,'w':1}],'b':[0]}]})
    P,m=fm((0.86,0.86,0.83),10,.1)
    for i in range(5):# feine Trennstege zwischen den Tasten
        pass
    B=lambda v:IB(np.array([cx,cy,0])+v)
    if k!='mpcd':
        knopf(B,-e,-e,.0125,.0062,.011);knopf(B,e,-e,.0125,.0062,.011);knopf(B,-e,e,.0125,.0062,.011)
        P,m=fm((0.9,0.9,0.88),10,.1)
    else:
        for x in(-e,e):
            for y in(-e,e):P,m=fm((0.24,0.25,0.27),50,.4);fase(P,lambda v,x=x,y=y:B(np.array([x,y,.0125])+v),-.0062,-.0062,.0062,.0062,0,.004,.0012,m)
for q in DDI:ddi_bau(*q)
# --- UFC ---
UC=(0,.0135);UB=lambda v:IB(np.array([UC[0],UC[1],0])+v)
TU=Tafel('f18_ufc.png',-.084,-.0665,.084,.0665,7000,(38,40,43))
P=teil('ufc','f18_ufc.png');m=_mat(P,(1,1,1),sh=30,sp=.3);fase(P,UB,-.084,-.0665,.084,.0665,0,.028,.0035,m,TU.uv);Z=.028
def fenster(x,y,w,h):
    P,m=fm((0.02,0.021,0.023),40,.4);ring(P,UB,x-w/2,y-h/2,x+w/2,y+h/2,.0016,Z-.001,Z+.0015,.0005,m,Z+.0002);bild('ufc',UB,x-w/2,y-h/2,x+w/2,y+h/2,Z+.0006)
fenster(-.024,.0520,.060,.0135)
for i in range(5):
    y=.0505-i*.0185;fenster(.0430,y,.0360,.0120);P,m=fm((0.16,0.165,0.17),45,.35);fase(P,lambda v,y=y:UB(np.array([.0185,y,Z])+v),-.0040,-.0040,.0040,.0040,0,.0035,.001,m)
for i,t in enumerate('1 2 3 4 5 6 7 8 9 CLR 0 ENT'.split()):
    x,y=-.0440+(i%3)*.0200,.0330-(i//3)*.0180;TU.txt(x,y,'',.004);P=FEST.setdefault('ufctasten',None) or teil('ufct','f18_ufct.png')
    FEST['ufctasten']=P
    if not P['mats']:_mat(P,(1,1,1),sh=40,sp=.3)
    u0,v0=(i%4)/4,(i//4)/4;uvk=lambda a,b,x=x,y=y,u0=u0,v0=v0:(u0+(a-x+.0072)/.0144*.25,1-(v0+.25)+(b-y+.0068)/.0136*.25);fase(P,lambda v:UB(v),x-.0072,y-.0068,x+.0072,y+.0068,Z,Z+.0052,.0014,0,uvk)
for i,t in enumerate(['A/P','IFF','TCN','ILS','D/L','BCN','ON\nOFF']):
    x,y=-.0480+i*.0160,-.0455;P=FEST['ufctasten'];j=12+i;
    u0,v0=(i%4)/4,.75 if i<4 else .75;TU.txt(x,y+.0092,t if '\n' not in t else 'ON/OFF',.0023);P,m=fm((0.16,0.165,0.17),45,.35);fase(P,lambda v,x=x,y=y:UB(np.array([x,y,Z])+v),-.0052,-.0040,.0052,.0040,0,.0042,.0011,m)
for s,t in((-1,'COMM 1'),(1,'COMM 2')):
    fenster(s*.0695,-.0290,.0150,.0110);TU.txt(s*.0695,-.0405,t,.0024);knopf(UB,s*.0695,-.0535,Z,.0072,.0130,geriffelt=14)
TU.txt(-.0695,.0590,'BRT',.0030);knopf(UB,-.0695,.0490,Z,.0052,.0095);TU.txt(-.0695,.0375,'VOL 1',.0028);knopf(UB,-.0695,.0290,Z,.0052,.0095);TU.txt(-.0695,.0175,'VOL 2',.0028);knopf(UB,-.0695,.0090,Z,.0052,.0095)
TU.txt(.0735,.0590,'ADF',.0024);kipp(UB,.0735,.0500,Z,0);TU.txt(.0735,.0320,'EMCON',.0026);P,m=fm((0.75,0.72,0.25),40,.3);fase(P,lambda v:UB(np.array([.0735,.0240,Z])+v),-.005,-.0045,.005,.0045,0,.0042,.001,m);TU.txt(.0735,.0085,'I/P',.0024);P,m=fm((0.16,0.165,0.17),45,.35);fase(P,lambda v:UB(np.array([.0735,0,Z])+v),-.005,-.0045,.005,.0045,0,.0042,.001,m)
TU.fertig(.6)
K=_I.new('RGB',(640,640),(40,42,44));D=_D.Draw(K);F_=_F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',84);f2=_F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',52);f3=_F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',26)
for i,t in enumerate('1 2 3 4 5 6 7 8 9 CLR 0 ENT'.split()):
    x,y=(i%4)*160+80,(i//4)*160+80;D.text((x,y+(8 if t in'2468' else 0)),t,font=F_ if len(t)<2 else f2,fill=(236,238,230),anchor='mm');D.text((x,y-52),{'2':'N','4':'W','6':'E','8':'S'}.get(t,''),font=f3,fill=(236,238,230),anchor='mm')
_reg('f18_ufct.png',K)
# --- IFEI (Triebwerke und Treibstoff) ---
T.feld(-.256,-.236,-.112,-.130,(33,35,38));P,m=fm((0.045,0.047,0.05),40,.4);IFB=lambda v:IB(np.array([-.184,-.182,0])+v);ring(P,IFB,-.058,-.034,.058,.034,.0065,0,.011,.0015,m,.003);bild('ifei',IFB,-.058,-.034,.058,.034,.0040)
for i,t in enumerate(['MODE','QTY','▲','▼','ZONE','ET']):T.txt(-.234+i*.020,-.2300,t,.0030);P,m=fm((0.45,0.46,0.47),40,.3);fase(P,lambda v,i=i:IB(np.array([-.234+i*.020,-.2245,0])+v),-.0048,-.0028,.0048,.0028,0,.0045,.0009,m)
# --- Reserveinstrumente rechts ---
T.feld(.112,-.236,.300,-.130,(33,35,38));P,m=fm((0.05,0.052,0.056),45,.45)
RI=[(.146,-.166,.0275),(.2065,-.166,.0275),(.267,-.166,.0275),(.146,-.2165,.0165),(.187,-.2165,.0165),(.228,-.2165,.0165)]
bild('reserve',IB,.112,-.236,.300,-.130,.0016)
for x,y,r in RI:_dreh(P,lambda v,x=x,y=y:IB(np.array([x,y,.0012])+v),[(0,r*1.16),(.0065,r*1.16),(.0085,r*1.08),(.0085,r*1.03),(.0018,r*.985)],m,40)
for x,y,r in RI[:3]:knopf(IB,x-r*.98,y-r*.98,.002,.0042,.009)
# --- Warnlampen, Feuer, Master Caution ---
def lampen(x0,y0,nx,ny,w,h,L,c0=(28,30,32)):
    for i,q in enumerate(L):
        if not q:continue
        t,c=q;x,y=x0+(i%nx)*w,y0-(i//nx)*h;T.d.rounded_rectangle([T.X(x-w*.46),T.Y(y+h*.44),T.X(x+w*.46),T.Y(y-h*.44)],3,fill=c0,outline=(70,72,75),width=2);T.txt(x,y,t,.0040,c)
gr,ge,ro=(70,150,84),(176,148,50),(190,60,50)
lampen(-.2330,.0665,4,2,.0262,.0115,[('MSTR ARM',ge),('L BLEED',ro),('R BLEED',ro),('SPD BRK',gr),('NO GO',ge),('GO',gr),('L BAR',ro),('REC',ge)])
lampen(.1545,.0665,4,2,.0262,.0115,[('RCDR ON',gr),('DISP',gr),('SAM',ro),('AI',ro),('L GEN',ge),('R GEN',ge),('AAA',ro),('CW',ro)])
def feuer(x,y,p,t,c=(0.62,0.05,0.04)):
    i=taste(p,IB,x,y,.002,.020,.015,.0055,c,'Feuerlöscher '+t);PARTS[i]['name']='zs:'+p;T.txt(x,y+.0118,t,.0026);P,m=fm((0.75,0.62,0.08),30,.3);ring(P,lambda v:IB(np.array([x,y,0])+v),-.011,-.0085,.011,.0085,.0018,0,.0065,.0006,m)
    P=teil('zl:'+p.replace('feuer','brand'));mt=_mat(P,(0.3,0.02,0.02),sh=60,sp=.6);fase(P,lambda v:IB(np.array([x,y+.0205,.001])+v),-.008,-.0035,.008,.0035,0,.003,.0006,mt);ANI.append({'t':'material','o':[len(PARTS)-1],'p':prop(p.replace('feuer','brand')),'e':[1,.08,.05,1]})
feuer(-.283,.046,'zusatz/feuer1','FIRE L');feuer(.283,.046,'zusatz/feuer2','FIRE R')
P=teil('zl:zusatz/caution');mt=_mat(P,(0.36,0.24,0.02),sh=60,sp=.5);fase(P,lambda v:IB(np.array([-.1090,.080,.002])+v),-.0105,-.0085,.0105,.0085,0,.0055,.001,mt);ANI.append({'t':'material','o':[len(PARTS)-1],'p':prop('zusatz/caution'),'e':[1,.72,.05,1]});T.txt(-.1090,.0940,'MASTER CAUTION',.0028)
P,m=fm((0.55,0.05,0.04),40,.4);fase(P,lambda v:IB(np.array([.1090,.080,.002])+v),-.0105,-.0095,.0105,.0095,0,.0055,.001,m);T.txt(.1090,.0940,'APU FIRE',.0030)
# --- Waffen (nur Dekor, gesichert) links aussen ---
T.feld(-.352,-.062,-.262,.022,(36,38,41),titel=None);T.txt(-.307,.0155,'MASTER',.0034);T.txt(-.325,.0060,'ARM',.0030);T.txt(-.325,-.0335,'SAFE',.0030);kipp(IB,-.325,-.0135,0,-1,(0.75,0.1,0.08),(0.62,0.08,0.06))
for i,t in enumerate(['A/A','A/G']):P,m=fm((0.09,0.12,0.10),50,.4);fase(P,lambda v,i=i:IB(np.array([-.290,-.0045-i*.0225,0])+v),-.0098,-.0088,.0098,.0088,0,.0065,.0012,m);T.txt(-.2710,-.0045-i*.0225,t,.0030)
T.txt(-.307,-.0540,'EMERG JETT ↓',.0026)
T.d.ellipse([T.X(-.3245),T.Y(-.0735),T.X(-.2895),T.Y(-.1085)],fill=(205,170,30))
for i in range(14):T.d.pieslice([T.X(-.3245),T.Y(-.0735),T.X(-.2895),T.Y(-.1085)],i*360/14,(i+.5)*360/14,fill=(18,18,18))
P,m=fm((0.78,0.62,0.06),40,.4);_dreh(P,lambda v:IB(np.array([-.307,-.091,0])+v),[(0,.0105),(.007,.0105),(.009,.009),(.0092,1e-4)],m,24)
T.feld(-.352,-.165,-.268,-.114,(36,38,41));T.txt(-.310,-.1215,'HUD',.0032);
for i,t in enumerate(['SYM\nREJ','BRT','BLK\nLVL','BAL']):T.txt(-.338+i*.0190,-.1310,t,.0027);knopf(IB,-.338+i*.0190,-.1455,0,.0054,.010)
# rechts aussen: Bedrohungsanzeige
T.feld(.262,-.128,.352,.022,(36,38,41));T.txt(.307,.0135,'AZIMUTH INDICATOR',.0032);bild('rwr',IB,.280,-.0465,.334,.0075,.0022);P,m=fm((0.05,0.052,0.056),45,.45);_dreh(P,lambda v:IB(np.array([.307,-.0195,.001])+v),[(0,.032),(.009,.032),(.011,.0295),(.011,.0278),(.002,.0262)],m,44)
ecke,mm_=fm((0.036,0.038,0.041),20,.2);
for x,y in((.281,.006),(.333,.006),(.281,-.045),(.333,-.045)):pass
for i,t in enumerate(['POWER','DISPLAY','SPECIAL','OFFSET','BIT']):T.txt(.2745+i*.0162,-.0680,t,.0026);P,m=fm((0.10,0.22,0.12) if i<2 else (0.16,0.17,0.18),50,.4);fase(P,lambda v,i=i:IB(np.array([.2745+i*.0162,-.0785,0])+v),-.0062,-.0062,.0062,.0062,0,.005,.001,m)
T.txt(.285,-.1000,'DIM',.0024);drehknopf(IB,'zusatz/dim','Helligkeit',.285,-.1120,.0060,f=-270.0,h=.011,schritt=.05);T.txt(.325,-.1000,'AUDIO',.0024);knopf(IB,.325,-.1120,0,.0060,.011)
# Mittelsäule: ECM, Magnetkompass-Schlüssel, Fusspedale
T.feld(-.100,-.330,.100,-.256,(36,38,41),titel='ECM');
for i in range(10):x=-.082+(i%5)*.0205;y=-.2830-(i//5)*.0235;P,m=fm((0.20,0.21,0.22) if i!=2 else (0.10,0.22,0.12),45,.3);fase(P,lambda v,x=x,y=y:IB(np.array([x,y,0])+v),-.0078,-.0078,.0078,.0078,0,.0055,.0012,m)
knopf(IB,.0785,-.3000,0,.0100,.0130);T.txt(.0785,-.2800,'XMIT REC\nOFF    BIT',.0019);T.txt(-.0,-.3270,'JETT SEL',.0022)
T.feld(-.100,-.432,.100,-.338,(36,38,41),titel='RUD PED ADJ')
for x,t in((-.065,'HDG'),(.065,'CRS')):knopf(IB,x,-.385,0,.0110,.0150,geriffelt=18);T.txt(x,-.3650,t,.0032)
P,m=fm((0.70,0.56,0.08),40,.3);_dreh(P,lambda v:IB(np.array([0,-.390,0])+v),[(0,.004),(.018,.004),(.020,.0135),(.027,.0135),(.029,.011),(.0292,1e-4)],m,20)
T.txt(0,-.4150,'PULL',.0026)
for x,y in((-.35,.02),(.35,.02),(-.356,-.155),(.356,-.155),(-.30,.066),(.30,.066),(-.15,.1055),(.15,.1055),(0,.1125),(-.095,-.243),(.095,-.243)):T.schraube(x,y,.0026)
P=teil('brett','f18_brett.png');m=_mat(P,(1,1,1),sh=18,sp=.15);platte(P,IB,UM,m,T);T.fertig(1.0)
P,m=fm(SCHW,20,.2)
for a,b in zip(UM,UM[1:]+UM[:1]):_poly(P,IB,[(*a,-.004),(*b,-.004),(*b,0),(*a,0)],m)

# ================= Blendschutz und Vorderdeck =================
P=teil('blende',LED);m=_mat(P,(1,1,1),sh=8,sp=.06);Q=np.array(UM[0:11])
from scipy.interpolate import splprep,splev
tk,_=splprep(np.vstack([[-.372,-.075],Q,[.372,-.075]]).T,s=1e-5);U=np.array(splev(np.linspace(0,1,64),tk)).T
S=[]
for i,(x,y) in enumerate(U):
    w=IB((x,y,0));t=U[min(i+1,63)]-U[max(i-1,0)];n=np.array([-t[1],t[0]]);n/=np.linalg.norm(n);n=n if n[1]>0 or abs(n[0])>.5 else -n;n=n*np.sign(n@np.array([x,y+.4]));r=np.array([n[0],n[1],0.]);pro=[(.002,.000),(.001,.040),(.002,.062),(.007,.072),(.015,.075),(.024,.071),(.029,.060),(.030,.035),(.031,-.02),(.033,-.12),(.030,-.30),(.018,-.50),(-.02,-.72)]
    f=1-abs(x)/.62;S.append([w+r*a*(1 if b>-.2 else .8)+np.array([x*(-.0 if b>-.1 else .10*(b+.1)*-1),(b+.02)*.05 if b<-.02 else 0,b]) for a,b in pro])
loft(P,S,m,lambda a,b:(a*11,b*7),zu=[X0,1.5,-4.0])
P,m=fm((0.13,0.135,0.14),30,.2)
# ================= HUD =================
P,m=fm((0.050,0.052,0.055),35,.35);HB=rahmen([X0,0,0]);fase(P,lambda v:np.array([X0+v[0],1.036+v[2],-4.565-v[1]]),-.088,-.085,.088,.10,0,.034,.006,m);_dreh(P,lambda v:np.array([X0+v[0],1.0705+v[2],-4.560-v[1]]),[(0,.062),(.004,.062),(.006,.058),(.003,.056)],m,40);P,m=fm((0.03,0.10,0.07),95,1.0);_dreh(P,lambda v:np.array([X0+v[0],1.072+v[2],-4.560-v[1]]),[(0,.056),(.004,.040),(.0055,1e-4)],m,32)
P,m=fm((0.060,0.062,0.066),40,.4)
for s in(-1,1):
    rohr(P,[(X0+s*.0885,1.045,-4.52),(X0+s*.104,1.085,-4.50),(X0+s*.1175,1.14,-4.482),(X0+s*.1200,1.20,-4.474),(X0+s*.1200,1.262,-4.471),(X0+s*.1165,1.300,-4.470)],.0,m,12,flach=(.0085,.020));rohr(P,[(X0+s*.090,1.05,-4.60),(X0+s*.108,1.10,-4.56),(X0+s*.1185,1.17,-4.49)],.0,m,8,flach=(.006,.012))
P=teil('hudglas');mt=_mat(P,(0.55,0.72,0.62),sh=100,sp=1.0,tr=.93);a=.1168;_poly(P,lambda v:np.array([X0,1.1938,-4.4715])+np.asarray(v),[(-a,-a,0),(a,-a,0),(a,a-.02,0),(a-.02,a,0),(-a+.02,a,0),(-a,a-.02,0)],mt)
P,m=fm((0.30,0.42,0.36),95,.9);rohr(P,[(X0-a,1.1938+a-.02,-4.471),(X0-a+.02,1.1938+a,-4.471),(X0,1.1938+a,-4.471),(X0+a-.02,1.1938+a,-4.471),(X0+a,1.1938+a-.02,-4.471)],.0011,m,6)
# HUD-Kamera
P,m=fm((0.06,0.062,0.066),40,.4);fase(P,lambda v:np.array([X0+v[0],1.070+v[2],-4.655-v[1]]),-.022,-.02,.022,.02,0,.022,.004,m)
# ================= Scheibenbogen, Spiegel, Haubenrahmen =================
P=teil('bogen',MET);m=_mat(P,(0.50,0.51,0.52),sh=20,sp=.2);L=[]
for u in np.linspace(-1,1,49):
    a=u*math.pi/2;x=.505*math.copysign(abs(math.sin(a))**.72,u);y=.985+.60*abs(math.cos(a))**.80;L.append((X0+x,y,-4.36+.20*(y-.985)/.6))
rohr(P,L,0,m,18,flach=(.050,.030));P,m=fm((0.03,0.03,0.032),10,.05);rohr(P,[np.array(q)+[0,0,.004] for q in L],0,_mat(P,(.03,.03,.032),NO,10,0.0,.05),14,flach=(.013,.048))
for s in(-1,1):
    P=teil('bord',MET);m=_mat(P,(0.52,0.53,0.54),sh=20,sp=.2);pr=[(-.030,-.055),(-.032,-.010),(-.026,.004),(-.012,.011),(.020,.012),(.052,.010),(.074,.002),(.080,-.055)];S=[[np.array([X0+s*(.500+a),.985+b+(.0 if z>-4.4 else (z+4.4)*.05),z]) for a,b in pr] for z in np.linspace(-5.0,-3.0,48)];loft(P,S,m,lambda a,b:(a*9,b*1.2),zu=[X0,1.3,-4.0])
    P,m=fm((0.016,0.016,0.018),8,.04);rohr(P,[(X0+s*.489,.997,z) for z in np.linspace(-4.34,-3.0,20)],.0055,m,8)
    for z in(-4.20,-4.0,-3.8,-3.6):P,m=fm((0.30,0.31,0.33),60,.6);_dreh(P,lambda v,z=z:np.array([X0+s*(.500+v[1]),.9965+v[2],z+s*v[0]]),[(0,.0045),(.0016,.0040),(.0018,1e-4)],m,10)
def spiegel(x,y,z,w,h,gi,ne,ro):
    B=rahmen([x,y,z],ne,gi,ro);P,m=fm((0.05,0.052,0.055),30,.3);fase(P,lambda v:B((v[0],v[1],v[2]-.012)),-w/2-.005,-h/2-.005,w/2+.005,h/2+.005,0,.012,.003,m);P,m=fm((0.42,0.50,0.58),100,1.0);_poly(P,B,[(-w/2,-h/2,.0004),(w/2,-h/2,.0004),(w/2,h/2,.0004),(-w/2,h/2,.0004)],m)
spiegel(X0,1.548,-4.165,.115,.034,0,24,0);spiegel(X0-.305,1.425,-4.20,.090,.036,20,14,28);spiegel(X0+.305,1.425,-4.20,.090,.036,-20,14,-28)
# Vorderer Scheibenrahmen
P,m=fm((0.05,0.052,0.055),20,.2);rohr(P,[(X0+.50*math.sin(a),.965+.02*math.cos(a),-4.42-.85*math.cos(a)) for a in np.linspace(-math.pi/2,math.pi/2,40)],0,m,10,flach=(.05,.03))
# ================= Wanne =================
WA=teil('wanne',MET);wm=_mat(WA,(0.62,0.63,0.64),sh=14,sp=.12);dk=_mat(WA,(0.20,0.205,0.21),sh=8,sp=.05);bo=_mat(WA,(0.10,0.10,0.105),sh=8,sp=.03)
def wand(a,b,c,d,mt=wm,n=10,k=8,uv=(4,2)):S=[[(np.array(a,float)*(1-u)+np.array(b,float)*u)*(1-v)+(np.array(d,float)*(1-u)+np.array(c,float)*u)*v for v in np.linspace(0,1,k)] for u in np.linspace(0,1,n)];loft(WA,S,mt,lambda p,q:(p*uv[0],q*uv[1]),zu=[X0,.95,-3.95])
for s in(-1,1):
    x=lambda q:X0+s*q
    wand((x(.462),.690,-4.62),(x(.462),.690,-3.10),(x(.474),.940,-3.10),(x(.474),.940,-4.62),n=26,uv=(8,1.4));wand((x(.298),.30,-4.80),(x(.298),.30,-3.10),(x(.298),.690,-3.10),(x(.298),.690,-4.80),dk,26,8,(8,2));wand((x(.298),.300,-4.80),(x(.298),.300,-3.1),(X0,.300,-3.1),(X0,.300,-4.80),bo,20,8,(14,5))
    # Spanten, Leitungen und kleine Kästen an der Bordwand
    P,m=fm((0.20,0.21,0.22),20,.2)
    for z in(-4.30,-4.02,-3.74,-3.46):fase(P,lambda v,z=z:np.array([x(.466-v[2]),.815+v[1],z+s*v[0]]),-.010,-.120,.010,.120,0,.010,.003,m)
    for k,(yy,r,c) in enumerate([(.905,.0052,(0.05,0.05,0.055)),(.892,.0040,(0.20,0.19,0.15)),(.881,.0040,(0.05,0.05,0.055))]):P,m=fm(c,25,.2);rohr(P,[(x(.458-.004*math.sin(z*9+k)),yy+.003*math.sin(z*7+k*2),z) for z in np.linspace(-4.45,-3.2,40)],r,m,7)
    P,m=fm((0.12,0.125,0.13),30,.25);fase(P,lambda v:np.array([x(.462-v[2]),.800+v[1],-3.88+s*v[0]]),-.055,-.035,.055,.035,0,.028,.004,m);P,m=fm((0.75,0.62,0.10),30,.3)
wand((X0-.49,.30,-4.80),(X0+.49,.30,-4.80),(X0+.49,.97,-4.80),(X0-.49,.97,-4.80),dk,16,10)
for s in(-1,1):wand((X0+s*.298,.6895,-4.80),(X0+s*.474,.6895,-4.80),(X0+s*.474,.6895,-4.395),(X0+s*.298,.6895,-4.395),dk,6,10)
wand((X0-.474,.30,-3.10),(X0+.474,.30,-3.10),(X0+.474,1.0,-3.10),(X0-.474,1.0,-3.10),dk,12,10)
for s in(-1,1):# Konsole bis zur Rückwand, mit Gerätekasten (vorher sah man dort ins Freie)
    wand((X0+s*.298,.6895,-3.43),(X0+s*.474,.6895,-3.43),(X0+s*.474,.6895,-3.10),(X0+s*.298,.6895,-3.10),wm,6,10);P,m=fm((0.12,0.125,0.13),30,.25);fase(P,lambda v,s=s:np.array([X0+s*.385+v[0],.690+v[2],-3.27-v[1]]),-.062,-.110,.062,.110,0,.055,.006,m);[rohr(P,[(X0+s*(.35+.03*i),.740,-3.16),(X0+s*(.35+.03*i),.800,-3.14),(X0+s*(.37+.03*i),.900,-3.115)],.007,m,8) for i in range(3)]
for s in(-1,1):# Pedale
    B=rahmen([X0+s*.20,.46,-4.66],-22);P,m=fm((0.28,0.29,0.30),50,.6);fase(P,B,-.045,-.06,.045,.06,0,.012,.003,m)
    for i in range(5):fase(P,B,-.040,-.045+i*.022,.040,-.038+i*.022,.012,.0155,.001,m)
    rohr(P,[(X0+s*.20,.50,-4.68),(X0+s*.20,.62,-4.74),(X0+s*.20,.80,-4.78)],.009,m,8)
# ================= Seitenkonsolen =================
def konsole(s,n,pan):
    x0,x1=(-.462,-.300) if s<0 else (.300,.462);K=Tafel(n,x0,-.98,x1,.0,4600,(50,53,56));B=lambda v:np.array([X0+v[0],.690+v[2],-4.40-v[1]]);P=teil('konsole',n);m=_mat(P,(1,1,1),sh=18,sp=.15);platte(P,B,[(x0,-.98),(x1,-.98),(x1,0),(x0,0)],m,K,0,.0008)
    n0=len(ZL);pan(K,B,P,m)
    for q in ZL[n0:]:# Beschriftung der Schalter mit Wirkung
        for p,l,x,kw in q['s']:zu=kw.get('zu',['EIN','AUS']);K.txt(x,q['y']+.0215,l,.0036);K.txt(x+.0125,q['y']+.0100,zu[0],.0024,an='lm');K.txt(x+.0125,q['y']-.0100,zu[1],.0024,an='lm')
    K.fertig(1.0);kx=x1 if s<0 else x0;Q,mq=fm((0.17,0.18,0.19),20,.2);rohr(Q,[(X0+kx,.690,z) for z in np.linspace(-4.42,-3.42,30)],.006,mq,8)
    return B
def unter(K,P,m,B,y0,y1,titel,x0,x1,z=.0045):# aufgesetztes Bedienfeld
    K.feld(x0,y0,x1,y1,(40,42,45),titel=titel);fase(P,B,x0,y0,x1,y1,0,z,.0012,m,K.uv);return z
ZL=[]
def links(K,B,P,m):
    a,b=-.458,-.304;M=(a+b)/2
    # Schubhebel-Quadrant (y = -(z+4.40))
    z=unter(K,P,m,B,-.300,-.030,'THROTTLE',a,b);
    for x in(-.408,-.356):Q,mq=fm((0.012,0.012,0.013),5,.02);fase(Q,B,x-.006,-.285,x+.006,-.055,z-.001,z+.0006,.0003,mq)
    for y,t in((-.062,'AB'),(-.095,'MIL'),(-.250,'IDLE'),(-.283,'OFF')):K.txt(-.382,y,t,.0034);K.linie([(-.397,y),(-.390,y)]);K.linie([(-.374,y),(-.367,y)])
    K.txt(-.326,-.170,'FRICTION',.0026,dr=90);knopf(B,-.320,-.115,z,.0090,.0120,geriffelt=16)
    for k,(x,p) in enumerate(((-.408,'controls/engines/engine/throttle'),(-.356,'controls/engines/engine[1]/throttle'))):
        piv=np.array([x,-.175,-.12]);Q=teil('zh:'+p);m1=_mat(Q,(0.40,0.41,0.43),sh=60,sp=.7);m2=_mat(Q,(0.055,0.056,0.060),sh=30,sp=.3);m3=_mat(Q,(0.45,0.46,0.47),sh=40,sp=.4);a0=math.radians(24);R=np.array([[1,0,0],[0,math.cos(a0),-math.sin(a0)],[0,math.sin(a0),math.cos(a0)]]);KB=lambda v:B(piv+R@np.asarray(v,float))
        fase(Q,KB,-.004,-.009,.004,.009,0,.172,.002,m1);sg=-1 if k==0 else 1
        S=[];
        for h in np.linspace(0,1,15):# Griff: gerundeter Block, vorne geneigt
            w=.0190*(.78+.22*math.sin(min(1,h*2.2)*math.pi/2))*(1 if h<.86 else math.sqrt(max(0,1-((h-.86)/.14)**2)));d=.0265*(.86+.14*math.sin(h*math.pi))*(1 if h<.86 else math.sqrt(max(0,1-((h-.86)/.14)**2)));S.append([KB((sg*.004+w*math.copysign(abs(math.cos(t))**.42,math.cos(t)),.004+h*.010+d*math.copysign(abs(math.sin(t))**.5,math.sin(t)),.165+h*.066)) for t in np.linspace(0,2*math.pi,25)])
        mid=np.array(S).mean((0,1));S=np.array(S);N0=len(Q['V']);loft(Q,S,m2,None,zu=mid+[0,.0,0]);
        # Normalen nach aussen
        for i in range(N0,len(Q['V'])):
            v=Q['V'][i];nn=v[1] if (v[0]-mid)@v[1]>0 else -v[1];Q['V'][i]=(v[0],nn,v[2],v[3])
        TT=Q['T'][(m2,False)];Q['T'][(m2,False)]=[(p_,q_,r_) if np.cross(Q['V'][q_][0]-Q['V'][p_][0],Q['V'][r_][0]-Q['V'][p_][0])@(Q['V'][p_][1]+Q['V'][q_][1]+Q['V'][r_][1])>0 else (p_,r_,q_) for p_,q_,r_ in TT]
        for (dx,dy,dz,r) in((sg*-.0150,-.006,.216,.0040),(sg*-.0150,.012,.212,.0048),(sg*-.0150,.004,.194,.0036)):
            KK=lambda v,dx=dx,dy=dy,dz=dz:KB((dx-sg*v[2],dy+v[0],dz+v[1]));_dreh(Q,KK,[(-.003,r),(.003,r),(.0045,r*.7),(.0046,1e-4)],m3,12)
        i=ix(Q);ANI.append({'o':[i],'a':[-1.0,0.0,0.0],'c':[round(float(q),6) for q in B(piv)],'t':'rotate','p':prop(p),'f':48.0})
    # Klappen / Notjettison
    z=unter(K,P,m,B,-.392,-.306,'APU  ·  ENG CRANK',a,b);ZL.append(dict(y=-.349,z=z,s=[('zusatz/apu','APU',-.430,{}),('zusatz/crank1','CRANK L',-.382,{}),('zusatz/crank2','CRANK R',-.334,{})]))
    z=unter(K,P,m,B,-.484,-.398,'FUEL',a,b);ZL.append(dict(y=-.441,z=z,s=[('zusatz/fuel1','FEED L',-.430,dict(zu=['EIN','ZU'],f=[.8,.15,.1])),('zusatz/fuel2','FEED R',-.382,dict(zu=['EIN','ZU'],f=[.8,.15,.1]))]));K.txt(-.334,-.4245,'PROBE',.0030);kipp(B,-.334,-.441,z,-1);K.txt(-.334,-.4575,'RETRACT',.0024)
    z=unter(K,P,m,B,-.590,-.490,'FCS',a,b);K.txt(-.420,-.512,'RUD TRIM',.0030);knopf(B,-.420,-.545,z,.0140,.0160,geriffelt=20);K.bogen(-.420,-.545,.0205,200,340);K.txt(-.365,-.520,'T/O\nTRIM',.0026);knopf(B,-.365,-.545,z,.0070,.008,strich=0,c=(0.5,0.5,0.5));K.txt(-.326,-.517,'GAIN',.0030);kipp(B,-.326,-.545,z,1,schutz=(0.62,0.08,0.06));K.txt(-.326,-.571,'NORM',.0024);K.txt(-.372,-.571,'RESET',.0026)
    z=unter(K,P,m,B,-.690,-.596,'EXT LT',a,b);K.txt(-.420,-.6165,'FORMATION',.0026);knopf(B,-.420,-.650,z,.0100,.0125);K.bogen(-.420,-.650,.0155,130,410);K.txt(-.365,-.6165,'POSITION',.0026);knopf(B,-.365,-.650,z,.0100,.0125);K.bogen(-.365,-.650,.0155,130,410);K.txt(-.322,-.622,'BRT\nID LT',.0024);kipp(B,-.322,-.650,z,0)
    z=unter(K,P,m,B,-.800,-.696,'COMM',a,b)
    for i,t in enumerate(['VOX','ICS','RWR','WPN','ML','TCN','AUX','AIM-9']):x,y=-.440+(i%4)*.0390,-.7270-(i//4)*.0400;K.txt(x,y+.0125,t,.0025);knopf(B,x,y,z,.0065,.010)
    z=unter(K,P,m,B,-.880,-.806,'OBOGS',a,b);K.txt(-.420,-.8270,'OXY FLOW',.0028);kipp(B,-.420,-.845,z,1);K.txt(-.420,-.8620,'OFF',.0024);knopf(B,-.350,-.845,z,.0120,.014,geriffelt=16)
def rechts(K,B,P,m):
    a,b=.304,.458
    z=unter(K,P,m,B,-.130,-.030,'ELEC',a,b);ZL.append(dict(r=1,y=-.092,z=z,s=[('zusatz/batt','BATT',.332,{}),('zusatz/gen1','L GEN',.381,{}),('zusatz/gen2','R GEN',.430,{})]))
    z=unter(K,P,m,B,-.232,-.136,'AVIONICS',a,b);ZL.append(dict(r=1,y=-.190,z=z,s=[('zusatz/avionik','AVI',.332,{}),('zusatz/radar','RADAR',.381,{}),('zusatz/hud','HUD',.430,{})]))
    z=unter(K,P,m,B,-.334,-.238,'LIGHTS',a,b);ZL.append(dict(r=1,y=-.292,z=z,s=[('controls/lighting/nav-lights','NAV',.332,{}),('controls/lighting/strobe','STROBE',.381,{}),('controls/lighting/landing-lights','LDG/TAXI',.430,dict(tipp='Landelicht'))]))
    z=unter(K,P,m,B,-.470,-.340,'ECS',a,b);K.txt(.345,-.362,'CABIN TEMP',.0028);knopf(B,.345,-.390,z,.0120,.0140);K.bogen(.345,-.390,.0180,130,410,(80,130,210),.0010);K.txt(.417,-.362,'SUIT TEMP',.0028);knopf(B,.417,-.390,z,.0120,.0140);K.bogen(.417,-.390,.0180,130,410,(210,90,70),.0010)
    for x,t,u in((.330,'AUTO','OFF/RAM'),(.381,'NORM','DUMP'),(.432,'BLEED AIR','OFF')):K.txt(x,-.4195,t,.0026);K.txt(x,-.4560,u,.0024);kipp(B,x,-.438,z,1)
    z=unter(K,P,m,B,-.590,-.476,'INTR LT',a,b)
    for i,t in enumerate(['CONSOLES','INST PNL','FLOOD','WARN/CAUT']):x,y=.334+(i%2)*.052*1.8,-.505-(i//2)*.045;K.txt(x,y+.0145,t,.0026);knopf(B,x,y,z,.0088,.0115);K.bogen(x,y,.0130,130,410)
    K.txt(.381,-.495,'NVG\nNITE\nDAY',.0024);kipp(B,.381,-.527,z,-1);K.txt(.381,-.555,'MODE',.0024)
    z=unter(K,P,m,B,-.690,-.596,'SNSR',a,b)
    for x,t in((.335,'FLIR'),(.375,'LTD/R'),(.425,'INS')):
        K.txt(x,-.6200,t,.0030)
        if t=='INS':knopf(B,x,-.652,z,.0125,.0145);K.bogen(x,-.652,.0190,130,410);[K.txt(x+.0245*math.cos(q),-.652+.0245*math.sin(q),u,.0021) for q,u in((2.6,'OFF'),(2.0,'CV'),(1.35,'GND'),(.7,'NAV'),(.1,'IFA'))]
        else:kipp(B,x,-.650,z,-1);K.txt(x,-.672,'OFF',.0024)
    z=unter(K,P,m,B,-.810,-.696,'KY-58',a,b);knopf(B,.340,-.750,z,.0120,.0140,geriffelt=18);K.txt(.340,-.726,'MODE',.0028);knopf(B,.420,-.750,z,.0120,.0140,geriffelt=18);K.txt(.420,-.726,'FILL',.0028)
    z=unter(K,P,m,B,-.890,-.816,'DEFOG',a,b);Q,mq=fm((0.10,0.105,0.11),40,.4);fase(Q,B,.350,-.866,.412,-.842,z,z+.012,.003,mq);K.txt(.330,-.854,'LOW',.0026);K.txt(.432,-.854,'HIGH',.0026)
BL=konsole(-1,'f18_links.png',links);BR=konsole(1,'f18_rechts.png',rechts)
# ================= schräge Tafeln vorne links (Fahrwerk) und rechts (Warnungen) =================
def schraeg(s,n,pan):
    B=rahmen([X0+s*.385,.795,-4.435],-32,-s*20);K=Tafel(n,-.082,-.098,.082,.098,5200,(43,45,48));P=teil('schraeg',n);m=_mat(P,(1,1,1),sh=18,sp=.15);fase(P,B,-.082,-.098,.082,.098,-.05,0,.002,m,K.uv);pan(K,B);K.fertig(1.0);return B
def fahrw(K,B):
    K.feld(-.078,-.094,.078,.094,(38,40,43));K.txt(-.045,.082,'LDG GEAR',.0040);K.txt(-.045,.071,'UP',.0032);K.txt(-.045,-.042,'DN',.0032)
    for (x,y,t) in((.012,.072,'NOSE'),(-.004,.052,'LEFT'),(.028,.052,'RIGHT')):
        K.txt(x,y+.0088,t,.0024);Q=teil('zl:zusatz/gruen');mt=_mat(Q,(0.03,0.20,0.06),sh=60,sp=.6);fase(Q,lambda v,x=x,y=y:B(np.array([x,y,0])+v),-.0062,-.0048,.0062,.0048,0,.003,.0007,mt);ANI.append({'t':'material','o':[len(PARTS)-1],'p':prop('zusatz/gruen'),'e':[.1,1,.25,1]})
    for (x,t,p,c) in((.054,'HALF','zusatz/klhalb',(.2,.15,.02)),(.070,'FULL','zusatz/klvoll',(.03,.2,.06))):
        K.txt(x-.002,.0808,t,.0024);Q=teil('zl:'+p);mt=_mat(Q,c,sh=60,sp=.6);fase(Q,lambda v,x=x:B(np.array([x-.002,.072,0])+v),-.0062,-.0048,.0062,.0048,0,.003,.0007,mt);ANI.append({'t':'material','o':[len(PARTS)-1],'p':prop(p),'e':[1,.75,.1,1] if 'halb' in p else [.1,1,.25,1]})
    K.txt(.052,-.042,'ANTI SKID',.0026);kipp(B,.052,-.060,0,1);K.txt(.052,-.0785,'OFF',.0024);K.txt(.012,-.042,'LAUNCH BAR',.0024);kipp(B,.012,-.060,0,-1);K.txt(.012,-.0785,'RETRACT',.0024);K.txt(-.045,-.060,'EMERG  PULL',.0024)
    piv=np.array([-.045,-.004,-.055]);Q=teil('zh:zusatz/gear');m1=_mat(Q,(0.55,0.56,0.58),sh=60,sp=.8);m2=_mat(Q,(0.86,0.87,0.86),sh=60,sp=.6);m3=_mat(Q,(0.75,0.10,0.07),sh=40,sp=.4);fase(Q,lambda v:B(piv+v),-.0035,-.005,.0035,.005,.0,.103,.0015,m1)
    _dreh(Q,lambda v:B(piv+np.array([v[2]-.0085,v[0],.115+v[1]])),[(0,.0135),(.0015,.0165),(.0155,.0165),(.017,.0135),(.0171,1e-4)],m2,28);_dreh(Q,lambda v:B(piv+np.array([-v[2]+.0085,v[0],.115+v[1]])),[(-.0002,.0135),(-.0003,1e-4)],m2,28);_dreh(Q,lambda v:B(piv+np.array([v[2]+.0084,v[0],.115+v[1]])),[(0,.0060),(.0016,.0055),(.0017,1e-4)],m3,16)
    ax=B.R@np.array([1.,0,0]);ANI.append({'o':[len(PARTS)-1],'a':[round(float(q),6) for q in ax],'c':[round(float(q),6) for q in B(piv)],'t':'rotate','p':prop('zusatz/gear'),'f':-42.0,'v0':0});Q_=Q;R=math.radians(21)
    K.d.rounded_rectangle([K.X(-.0495),K.Y(.048),K.X(-.0405),K.Y(-.032)],8,fill=(8,8,9))
    # Hebel in Ruhe nach unten (ausgefahren): Netz vordrehen
    a0=R;RR=np.array([[1,0,0],[0,math.cos(a0),-math.sin(a0)],[0,math.sin(a0),math.cos(a0)]]);O=B(piv);Bi=B.R;Q['V']=[(O+Bi@(RR@(Bi.T@(v[0]-O))),Bi@(RR@(Bi.T@v[1])),v[2],v[3]) for v in Q['V']]
B1=schraeg(-1,'f18_fahrwerk.png',fahrw)
def warn(K,B):
    K.feld(-.078,-.094,.078,.094,(38,40,43));L=['CK SEAT','APU ACC','BATT SW','FCS HOT','GEN TIE','SPARE','FUEL LO','FCES','L GEN','R GEN','HYD 5000','CABIN']
    for i,t in enumerate(L):
        x,y=-.052+(i%3)*.052*.98,.076-(i//3)*.0140;K.d.rounded_rectangle([K.X(x-.0225),K.Y(y+.0058),K.X(x+.0225),K.Y(y-.0058)],5,fill=(24,25,26),outline=(80,82,84),width=2);K.txt(x,y,t,.0034,(168,138,48))
    K.txt(-.042,.0135,'HYD PRESS',.0030);K.txt(.042,.0135,'CABIN ALT',.0030);bild('hyd',B,-.066,-.038,-.018,.010,.0014);bild('kab',B,.018,-.038,.066,.010,.0014)
    P,m=fm((0.05,0.052,0.056),45,.45)
    for x in(-.042,.042):_dreh(P,lambda v,x=x:B(np.array([x,-.014,.0006])+v),[(0,.0285),(.007,.0285),(.009,.0262),(.009,.0248),(.0014,.0236)],m,40)
    K.txt(-.045,-.050,'HOOK',.0036);Q,mq=fm((0.10,0.10,0.105),40,.4);_dreh(Q,lambda v:B(np.array([-.045,-.072,0])+v),[(0,.005),(.022,.005),(.026,.012),(.040,.012),(.042,.009),(.0421,1e-4)],mq,18);K.txt(.040,-.050,'WING FOLD',.0032);Q,mq=fm((0.10,0.10,0.105),40,.4);fase(Q,lambda v:B(np.array([.040,-.072,0])+v),-.018,-.006,.018,.006,0,.020,.003,mq);K.txt(.040,-.0885,'LOCK · SPREAD · FOLD',.0021)
B2=schraeg(1,'f18_warnung.png',warn)
# ================= Knüppel und Sitz =================
def kn(P,mts):
    m1,m2,m3,m4=mts;o=np.array([X0,.40,-4.13]);S=[]
    for h in np.linspace(0,1,9):# Balg
        r=.050*(1-h*.45)*(1+.07*math.cos(h*8*math.pi));S.append([o+[r*math.cos(t),h*.075,r*math.sin(t)] for t in np.linspace(0,2*math.pi,25)])
    return o
Q=teil('knueppel');m1=_mat(Q,(0.33,0.34,0.36),sh=60,sp=.7);m2=_mat(Q,(0.045,0.046,0.050),sh=35,sp=.35);m3=_mat(Q,(0.62,0.06,0.05),sh=50,sp=.5);m4=_mat(Q,(0.36,0.37,0.38),sh=45,sp=.45)
rohr(Q,[(X0,.36,-4.150),(X0,.44,-4.145),(X0,.505,-4.120),(X0,.555,-4.112)],.0125,m1,14)
S=[];ax=np.linspace(0,1,22)
for h in ax:
    y=.550+h*.150;zc=-4.112-.012*math.sin(h*2.4)-.020*max(0,h-.55)*2;w=np.interp(h,[0,.12,.45,.70,.84,.94,1],[.019,.0215,.0185,.0215,.029,.027,.012]);d=np.interp(h,[0,.12,.45,.70,.84,.94,1],[.021,.025,.0215,.024,.029,.026,.011]);S.append([np.array([X0+w*math.copysign(abs(math.cos(t))**.85,math.cos(t)),y,zc+d*math.sin(t)]) for t in np.linspace(0,2*math.pi,29)])
S=np.array(S);n0=len(Q['V']);loft(Q,S,m2,None);
for i in range(n0,len(Q['V'])):
    v=Q['V'][i];ce=np.array([X0,v[0][1],-4.118]);nn=v[1] if (v[0]-ce)@v[1]>0 else -v[1];Q['V'][i]=(v[0],nn,v[2],v[3])
Q['T'][(m2,False)]=[(p_,q_,r_) if np.cross(Q['V'][q_][0]-Q['V'][p_][0],Q['V'][r_][0]-Q['V'][p_][0])@(Q['V'][p_][1]+Q['V'][q_][1]+Q['V'][r_][1])>0 else (p_,r_,q_) for p_,q_,r_ in Q['T'][(m2,False)]]
_poly(Q,lambda v:v,[S[-1][k] for k in range(28)][::-1],m2,None,None)
for x,y,z,r,mt,h in((-.0135,.700,-4.128,.0062,m3,.007),(.0130,.698,-4.126,.0068,m4,.008),(0,.690,-4.108,.0070,m4,.008),(-.0150,.672,-4.104,.0050,m4,.006)):_dreh(Q,lambda v,x=x,y=y,z=z:np.array([X0+x+v[0],y+v[2]*.86+v[1]*.5,z+v[2]*.5-v[1]*.86]),[(-.004,r),(h*.6,r),(h,r*.82),(h*1.01,1e-4)],mt,14)
rohr(Q,[(X0-.004,.655,-4.146),(X0-.004,.640,-4.156),(X0-.004,.622,-4.152)],.0055,m4,8)
i=ix(Q)
for a,p,f in(([0,0,1.],'controls/flight/aileron',-11.0),([1.,0,0],'controls/flight/elevator',9.0)):ANI.append({'o':[i],'a':a,'c':[X0,.42,-4.14],'t':'rotate','p':prop(p),'f':f})
P,m=fm((0.030,0.030,0.032),10,.08);SB=[[np.array([X0+(.060*(1-h*.62)*(1+.10*math.cos(h*9*math.pi)))*math.cos(t),.345+h*.085,-4.150+(.060*(1-h*.62)*(1+.10*math.cos(h*9*math.pi)))*math.sin(t)]) for t in np.linspace(0,2*math.pi,29)] for h in np.linspace(0,1,40)];
n0=len(P['V']);loft(P,SB,m);
for i in range(n0,len(P['V'])):
    v=P['V'][i];ce=np.array([X0,v[0][1]-.02,-4.15]);nn=v[1] if (v[0]-ce)@v[1]>0 else -v[1];P['V'][i]=(v[0],nn,v[2],v[3])
P['T'][(m,False)]=[(p_,q_,r_) if np.cross(P['V'][q_][0]-P['V'][p_][0],P['V'][r_][0]-P['V'][p_][0])@(P['V'][p_][1]+P['V'][q_][1]+P['V'][r_][1])>0 else (p_,r_,q_) for p_,q_,r_ in P['T'][(m,False)]]
SI=teil('sitz',STO);sm=_mat(SI,(1,1,1),sh=6,sp=.03)
for s in(-1,1):fase(SI,lambda v:np.array([X0+s*.105+v[0],.545+v[2],-3.70-v[1]]),-.095,-.02,.095,.20,-.12,.0,.022,sm,lambda x,y:(x*9,y*9))
P,m=fm((0.16,0.165,0.17),30,.3);fase(P,lambda v:np.array([X0+v[0],.52+v[2],-3.66-v[1]]),-.225,-.20,.225,.255,-.14,-.02,.012,m)
# Schleudersitz: Lehne, Führungsschienen, Kopfkasten mit Polster, Gurte
S2=teil('lehne',STO);s2=_mat(S2,(1,1,1),sh=8,sp=.04);a_=math.radians(13);o_=np.array([X0,.545,-3.50]);LB=lambda v:o_+np.array([-v[0],v[1]*math.cos(a_)+v[2]*math.sin(a_),v[1]*math.sin(a_)-v[2]*math.cos(a_)]);l1=polster(S2,LB,-.165,.0,.165,.235,-.05,.035,s2,.26,uv=9);l2=polster(S2,LB,-.165,.240,.165,.500,-.05,.030,s2,.26,uv=9);l3=polster(S2,LB,-.115,.575,.115,.745,-.02,.045,s2,.34,uv=9)
P,m=fm((0.16,0.165,0.17),30,.3);fase(P,LB,-.205,-.06,.205,.520,-.105,-.045,.012,m);fase(P,LB,-.150,.520,.150,.800,-.150,-.012,.018,m);P,m=fm((0.34,0.35,0.36),60,.6);[rohr(P,[LB((s*.185,-.10,-.125)),LB((s*.185,.84,-.125))],.0125,m,12) for s in(-1,1)];P,m=fm((0.055,0.057,0.062),30,.3);[fase(P,lambda v,s=s:LB((s*.158+v[0],.66+v[1],-.07+v[2])),-.010,-.09,.010,.09,-.05,.05,.004,m) for s in(-1,1)]
G_,mg=fm((.20,.215,.15),8,.05);zu_=np.array([X0,1.15,-4.3])
for s in(-1,1):gurtband(G_,_fein([LB((s*.075,.535,-.005)),LB((s*.080,.47,.036)),LB((s*.088,.30,.038)),LB((s*.092,.12,.042)),LB((s*.110,.02,.055)),np.array([X0-s*.150,.560,-3.60])],26),mg,zu_,w=.044);M_,mm=fm((.50,.51,.53),70,.8);fase(M_,lambda v,s=s:LB((s*.090+v[0],.20+v[1],.043+v[2])),-.027,-.017,.027,.017,0,.006,.002,mm)
g1=fm((0.80,0.62,0.04),30,.3);g2=fm((0.03,0.03,0.03),30,.3);LP=[(X0+.055*math.copysign(abs(math.sin(t))**.6,math.sin(t)),.545+.075*(1-math.cos(t))/2,-3.905+.012*math.cos(t)) for t in np.linspace(-math.pi*.98,math.pi*.98,41)]
for i in range(0,40,2):Q,m=(g1,g2)[(i//2)%2];rohr(Q,LP[i:i+3],.0085,m,10)
# ================= Schalter mit Wirkung =================
ZU=[]
for q in ZL:
    r=q.get('r');cx=X0;ZU.append(dict(ohne=1,pos=[cx,.690+q['z'],-4.40-q['y']],rot=[-90,0],w=1.0,h=.1,farbe=[44,47,50],tief=.001,titel='',schalter=[dict(p=p,l=l,x=x,y=0,**kw) for p,l,x,kw in q['s']]))
ZU.append(dict(ohne=1,pos=list(B1((-.002,-.004,0))),rot=[-32,20],w=.2,h=.2,farbe=[44,47,50],titel='',schalter=[dict(p='controls/flight/flaps-schalter',l='',x=.056,y=.030,t='kipp3',zu=['',''])]))
ZU.append(dict(ohne=1,pos=[X0,1.1938,-4.47],rot=[0,0],w=.1,h=.1,schirme=[dict(k='hud',x=0,y=0,w=.2328,h=.2328,rand=.0001,tief=.0001)]))
ZU.append(dict(ohne=1,pos=[X0-.381,.6945,-3.50],rot=[-90,0],w=.1,h=.1,schalter=[dict(p='controls/gear/brake-parking',l='',x=.05,y=.0,zu=['',''],f=[.85,.7,.1])]))
zusatz(ZU)
