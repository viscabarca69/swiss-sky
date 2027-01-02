# L-747: Fenster, Decke, Blendschutz, Seiten neu (vorher einfache Balken). Farben wie in Boeing-Cockpits: warmes Graubraun, dunkler Blendschutz.
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
X0=0.0;MITTE=[0,3.75,-23.75]
BEI=kachel('bo_beige.png',(150,141,126),'plast');BRA=kachel('bo_braun.png',(112,100,85),'plast');LED=kachel('bo_leder.png',(33,31,30),'leder');DUN=kachel('bo_dunkel.png',(58,53,47),'stoff');TEP=kachel('bo_teppich.png',(48,45,43),'stoff');DEC=kachel('bo_decke.png',(168,161,148),'plast')
weg(lambda P,a,b:'seats' in P['groups'])
STO=kachel('bo_sitz.png',(92,80,68),'leder')
SC=Schale([(.0,3.600,-25.330),(.50,3.578,-25.255),(.970,3.530,-24.960),(1.235,3.490,-24.350),(1.310,3.475,-23.550),(1.330,3.475,-22.520)],[(.0,4.130,-24.800),(.45,4.138,-24.735),(.835,4.135,-24.500),(1.020,4.150,-24.050),(1.095,4.165,-23.480),(1.105,4.165,-22.520)],unten=.09,oben=.085,bauch=.016)
h=SC.H;I=SC.idx
FEN=[fenster(SC,0,.042,2,.050,.020,h-.022,.055,((0,0),(.010,0),(-.016,-.006),(0,0))),fenster(SC,2,.055,3,.045,.028,h-.028,.060,((-.010,0),(0,0),(0,0),(.018,-.004))),fenster(SC,3,.045,4,.060,.034,h-.045,.085,((0,0),(-.02,.02),(-.09,-.02),(0,0)))]
verkleide(SC,FEN,BEI,dick=.062,schrauben=.30,fugen=[[(.002,h+.012),(.40,h+.014),(I[2],h+.014),(SC.L,h+.014)],[(I[3]+.002,-.085),(I[3]+.002,h+.012)],[(I[4]+.10,-.085),(I[4]+.10,h+.012)]])
DE=himmel(SC,DEC,dach=.235,hinten=.03,anlauf=1.15,flach=3.4,fugen=[((-.62,-24.15),(-.62,-22.55)),((.62,-24.15),(.62,-22.55)),((-.62,-23.55),(-.46,-23.55)),((.46,-23.55),(.62,-23.55)),((-1.05,-23.20),(-.62,-23.20)),((.62,-23.20),(1.05,-23.20))])
wischer(SC,.080,.035,.105,.50,.062)
gehaeuse(DE,BRA,[(-.403,3.937,-24.441),(.403,3.937,-24.441),(.403,4.319,-23.288),(-.403,4.319,-23.288)],.030,c=(1,1,1))
blendschutz([(-.855,3.500,-24.585),(-.835,3.555,-24.600),(-.650,3.632,-24.640),(-.45,3.655,-24.662),(0,3.655,-24.672),(.45,3.655,-24.662),(.650,3.632,-24.640),(.835,3.555,-24.600),(.855,3.500,-24.585)],LED,.60,hoehe=.040,vor=.050,xw=.80)
blende(SC,.22,I[2]-.20,h+.030,.120,None,(.060,.056,.050),-.10)
for s in(-1,1):
    a=I[2];griff(SC.p(s*(a+.08),h+.042),SC.p(s*(a+.32),h+.042),SC.n(s*(a+.2),h+.03)+np.array([0,-.5,0]),.012,.045,(.09,.085,.080))
    leselampe(DE(s*.56,-24.30),.026);duese(DE(s*.56,-24.12),0,0,.030);leselampe(DE(s*.72,-23.78),.022);duese(DE(s*.54,-23.42),0,0,.030);lautsprecher(DE(s*.80,-23.52),.070)
    fenstergriff(SC,s,a+.062,.075,(.45,.42,.38))
    P,m=fm((.34,.32,.29),45,.5,NO);ss=np.linspace(a+.05,I[3]-.03,12);rohr(P,[SC.p(s*q,-.030,.012) for q in ss],0,m,8,flach=(.050,.018));Q_,mq=fm((.022,.022,.022),6,.03,NO);rohr(Q_,[SC.p(s*q,-.022,.0215) for q in ss[1:-1]],0,mq,6,flach=(.012,.003))
seitenwand(SC,BRA,2.65,s0=I[1]+.10,ein=.03)
for s in(-1,1):
    n='L' if s<0 else 'R';KO=konsole(s,1.000,1.300,-24.480,-22.700,3.300,2.65,BRA,r=.026)
    B=liegend(s*1.16,3.301,-24.28);TS=Tafel('bo_seite%s.png'%n,-.095,-.130,.095,.130,3400,(96,86,72));P=teil('seite','bo_seite%s.png'%n);m=_mat(P,(1,1,1),sh=20,sp=.16);fase(P,B,-.095,-.130,.095,.130,-.02,.006,.003,m,TS.uv);B2=lambda v,B=B:B(np.asarray(v,float)+[0,0,.006]);B2.R=B.R
    TS.feld(-.088,.050,.088,.124,(70,63,54),titel='OXYGEN');TS.feld(-.088,-.124,.088,.042,(70,63,54),titel='INTERPHONE  ·  LIGHTS')
    for i,t in enumerate(('N','EMER','TEST')):TS.txt(-.056+i*.056,.098,t,.0044);knopf(B2,-.056+i*.056,.076,0,.0110,.014,geriffelt=18)
    for i,t in enumerate(('MIC','SPKR','CHART','PANEL','FLOOD','MAP')):x=-.056+(i%3)*.056;y=-.012-(i//3)*.062;TS.txt(x,y+.022,t,.0044);knopf(B2,x,y-.002,0,.0110,.014,geriffelt=20);TS.bogen(x,y-.002,.0170,140,400)
    TS.fertig(.7);sauerstoff(liegend(s*1.15,3.302,-23.86),0,0,.20,.17);becher(liegend(s*1.20,3.302,-24.06));kopfhoerer(liegend(s*1.15,3.302,-23.58),0,0)
    if s<0:P,m=fm((.05,.052,.056),35,.35);K=lambda v:np.array([-1.055+v[0],3.300+v[2],-24.02-v[1]]);_dreh(P,K,[(0,.034),(.022,.030),(.026,.024),(.050,.022),(.052,.040),(.064,.042),(.070,.036),(.0705,1e-4)],m,28)
    wandtafel(SC,s,I[3]+.05,'bo_wand%s.png'%n,('WIPER','SHOULDER HTR','FOOT HTR'),.075,.21,(96,86,72))
boden_rueck(TEP,BEI,1.36,2.648,-25.35,-22.505,4.45,(.92,.92,.92));eckleiste(SC,DE,-22.505,2.65,4.4,(.45,.42,.37));rueckwand_tuer(-22.512,2.66,4.22,(.52,.49,.43))
P=teil('fuss',DUN);m=_mat(P,(1,1,1),sh=8,sp=.05)# Fussraum und Wand vor den Pedalen
flaeche(P,(-1.33,2.65,-25.33),(1.33,2.65,-25.33),(1.05,3.52,-25.20),(-1.05,3.52,-25.20),m,24,12,(12,5),zu=[0,3.2,-24])
P=teil('fusswand',BRA);m=_mat(P,(1,1,1),sh=8,sp=.06);[flaeche(P,(s*.840,2.65,-24.66),(s*1.28,2.65,-24.50),(s*1.24,3.46,-24.46),(s*.835,3.50,-24.62),m,10,14,(3,5),zu=[s*.9,3.3,-23.5]) for s in(-1,1)]
feuerloescher((1.10,2.74,-22.57));B=rahmen((-.90,3.55,-22.515),0,180);sicherungen('bo_sich.png',B,.58,.62,[('AC BUS %d,DC BUS %d,IDG %d,PACK %d,HYD %d,FUEL %d,ADC %d,FCC %d'%((i,)*8)).split(',')[j] for i in range(1,8) for j in range(8)],8,(84,76,64),.0048)
for s in(-1,1):sitz(s*.53,3.24,-23.76,.48,STO,gurt=(.09,.09,.10),boden=2.648);sitz(-.60 if s<0 else .34,3.12,-22.90,.44,STO,rueck=.56,gurt=(.09,.09,.10),boden=2.648)
P,m=fm((.10,.10,.105),40,.4);rohr(P,_fein([SC.p(0,SC.H*.52,.0),(0,3.905,-25.00),(0,3.892,-24.86),(0,3.888,-24.80)],12),.006,m,10);_dreh(P,lambda v:SC.p(0,SC.H*.52,.0)+np.array([v[0],v[1],v[2]]),[(0,.020),(.008,.018),(.010,1e-4)],m,18)# Halter des Kompasses

# Papier auf den Klemmbrettern der Steuerhörner (Vorlage: leere weisse Fläche)
for nm,v in(('left_chart',-1),('right_chart',1)):
    R_=next(q for q in PARTS if q['name']==nm);o=ix(R_);n_='bo_blatt%d.png'%(v>0);T=blattdruck(n_,.1396,.2120,0 if v<0 else 1);u=np.array([0,.214536,-.030152]);u/=np.linalg.norm(u);nn=np.array([0,-u[2],u[1]]);c=np.array([v*.53300,3.3076195,-24.5217995])+nn*.0016;B=lambda q,c=c,u=u,nn=nn:c+np.array([1.,0,0])*q[0]+u*q[1]+nn*q[2];P=teil('blatt',n_);m=_mat(P,(1,1,1),sh=6,sp=.04);_poly(P,B,[(-.0698,-.106,0),(.0698,-.106,0),(.0698,.106,0),(-.0698,.106,0)],m,[(0,0),(1,0),(1,1),(0,1)])
    for a in ANI:
        if o in a.get('o',()):a['o'].append(ix(P))
