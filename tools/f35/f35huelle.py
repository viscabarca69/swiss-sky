# F/L-35: Cockpitnetz der Vorlage behalten; Wanne, Blendschutz, Aussenhaut und Bedienteile dazu (wird in fg_cockpit.py eingefügt: OPT['huelle'])
exec(open('/home/claude/wip/baukasten.py').read())
X0=0.0;MITTE=[0,.8,-4.6]
LED=kachel('f35_leder.png',(24,25,27),'plast');MET=kachel('f35_metall.png',(70,73,76),'metall')
# Farben der Vorlage: Haubenrahmen innen dunkelgrau, Konsolen und Brett weniger grell
for P in PARTS:
    k=(.30,.31,.33) if P['name'] in('CanopyFrame','CanopyFrame2') else (.20,.24,.20) if P['name']=='CanopyFrameWire' else (.62,.64,.66) if re.search('Console|Controls|Panels|Ejection',P['name']) else (.8,.8,.8)
    P['mats']=[[m[0]*k[0],m[1]*k[1],m[2]*k[2],*m[3:]] for m in P['mats']]
W=teil('wanne',MET);wm=_mat(W,(.62,.64,.66),sh=12,sp=.1);dm=_mat(W,(.32,.33,.35),sh=10,sp=.08)
flaeche(W,(-.56,.03,-6.0),(.56,.03,-6.0),(.56,.03,-3.9),(-.56,.03,-3.9),dm,uv=(5,8),zu=[0,1,-4.6])
for s in(-1,1):
    flaeche(W,(s*.40,.03,-6.0),(s*.545,.03,-4.9),(s*.56,.70,-4.9),(s*.42,.66,-6.0),wm,uv=(5,3),zu=[0,.5,-4.6]);flaeche(W,(s*.545,.03,-4.9),(s*.56,.03,-3.9),(s*.56,.72,-3.9),(s*.56,.70,-4.9),wm,uv=(5,3),zu=[0,.5,-4.6])
flaeche(W,(-.44,.03,-5.72),(.44,.03,-5.72),(.40,.76,-5.60),(-.40,.76,-5.60),dm,uv=(4,4),zu=[0,.5,-4.6])
flaeche(W,(-.56,.03,-3.92),(.56,.03,-3.92),(.52,1.24,-3.72),(-.52,1.24,-3.72),dm,uv=(5,5),zu=[0,.6,-4.6])
# Blendschutz über dem Bildschirm bis zur Scheibe
blendschutz([(-.305,.845,-5.108),(-.285,.868,-5.113),(-.22,.880,-5.118),(0,.886,-5.122),(.22,.880,-5.118),(.285,.868,-5.113),(.305,.845,-5.108)],LED,.80,ab=.5,vor=.035,hoehe=.022,xw=.42)
R_=teil('bildrahmen',LED);rm=_mat(R_,(.9,.9,.9),sh=20,sp=.15)
for s in(-1,1):flaeche(R_,(s*.277,.655,-5.075),(s*.296,.655,-5.068),(s*.296,.86,-5.118),(s*.277,.868,-5.125),rm,uv=(1,3),zu=[0,1,-4.5])
flaeche(R_,(-.296,.640,-5.060),(.296,.640,-5.060),(.296,.660,-5.066),(-.296,.660,-5.066),rm,uv=(6,1),zu=[0,1,-4.5])
# Aussenhaut (Nase, Schultern, Flügel)
J_=json.load(open('/home/claude/ck/f35_aussen.json'));from PIL import Image as _Im
_h=_Im.open('/home/claude/dev/bilder/f35.webp').convert('RGB').resize((512,640),_Im.LANCZOS);A_=teil('aussen',_reg('f35_haut.png',_h));am=_mat(A_,(1,1,1),sh=14,sp=.12)
A_['V']=[(np.array(v[:3],float),np.array(v[3:6],float),(v[6],v[7]),0) for v in J_['V']];_wanne=lambda t:(lambda c:abs(c[0])<.56 and c[1]<.38 and -5.75<c[2]<-3.4)([sum(J_['V'][i][k] for i in t)/3 for k in range(3)])# sonst stösst die Bugfahrwerk-Kammer durch den Boden
A_['T']={(am,False):[tuple(t) for t in J_['T'] if not _wanne(t)]}
# ================= Bedienteile =================
def kippe(pos,rot,p,l,**k):return dict(ohne=1,pos=list(pos),rot=rot,w=.1,h=.1,farbe=[30,32,34],titel='',schalter=[dict(p=p,l=l,x=0,y=0,zu=['',''],**k)])
ZU=[kippe((-.334,.453,-5.031),[-18,0],'controls/lighting/landing-lights','Landelicht'),kippe((-.416,.471,-5.027),[-16,0],'controls/gear/brake-parking','Parkbremse',f=[.85,.7,.1]),
 dict(pos=[-.3395,.722,-5.117],rot=[-18,0],w=.062,h=.060,farbe=[30,32,34],titel='FLAP',tm=.0062,tief=.004,schalter=[dict(p='controls/flight/flaps-schalter',l='',x=0,y=-.006,t='kipp3',zu=['',''])],text=[[.018,.006,'AUTO',.0042],[.018,-.006,'HALF',.0042],[.018,-.018,'FULL',.0042]]),
 dict(pos=[-.509,.4225,-4.625],rot=[-90,0],w=.058,h=.098,farbe=[38,40,43],titel='ENGINE',tm=.0062,tief=.003,schalter=[dict(p='zusatz/start',l='START',x=0,y=.018,t='druck',f=[.12,.125,.13],g=.0055),dict(p='zusatz/motor',l='ON',x=0,y=-.022,zu=['','OFF'],g=.0055)]),
 dict(pos=[-.418,.4225,-4.437],rot=[-90,0],w=.236,h=.128,farbe=[38,40,43],titel='ELEC  ·  IPP  ·  AVIONICS  ·  LIGHTS',tm=.0062,tief=.003,schalter=[dict(p='zusatz/batt',l='BATT',x=-.084,y=.020),dict(p='zusatz/apu',l='IPP',x=-.028,y=.020),dict(p='zusatz/gen1',l='GEN',x=.028,y=.020),dict(p='zusatz/avionik',l='AVIONICS',x=.084,y=.020),dict(p='zusatz/hud',l='VISOR',x=-.056,y=-.032),dict(p='controls/lighting/nav-lights',l='NAV LT',x=0,y=-.032),dict(p='controls/lighting/strobe',l='STROBE',x=.056,y=-.032)]),
 dict(pos=[.3395,.742,-5.124],rot=[-18,0],w=.058,h=.060,farbe=[30,32,34],titel='ENG FIRE',tm=.0062,tief=.004,schalter=[dict(p='zusatz/feuer1',l='',x=0,y=-.002,t='druck',f=[.62,.05,.04])],lampen=[dict(p='zusatz/brand1',l='',x=-.018,y=-.018,f=[1,.1,.06]),dict(p='zusatz/caution',l='',x=.018,y=-.018,f=[1,.72,.05])]),
 dict(ohne=1,pos=[-.3395,.600,-5.080],rot=[-18,0],w=.1,h=.1,titel='',lampen=[dict(p='zusatz/gruen',l='',x=-.026,y=.022),dict(p='zusatz/gruen',l='',x=-.026,y=.008),dict(p='zusatz/gruen',l='',x=-.026,y=-.006),dict(p='zusatz/rot',l='',x=-.026,y=-.022,f=[1,.12,.06])]),
 dict(ohne=1,pos=[0,1.0588,-5.16],rot=[0,0],w=.1,h=.1,schirme=[dict(k='hud',x=0,y=0,w=.2328,h=.2328,rand=.0001,tief=.0001)])]
zusatz(ZU)
z_=[P for P in PARTS if P['name']=='zrahmen'][-1];z_['V']=[];z_['T']={};h_=next(P for P in PARTS if P['name']=='zsch:hud');h_['mats']=[[*m[:6],0,0,0,1,m[10]] for m in h_['mats']]# das Helmvisier hat keinen Rahmen
# Fahrwerkhebel: Rad am Ende; unten = ausgefahren
B=rahmen((-.3395,.594,-5.078),-18,0);piv=np.array([0,0,-.045]);a0=math.radians(23);KB=lambda v:B(piv+np.array([v[0],v[1]*math.cos(a0)-v[2]*math.sin(a0),v[1]*math.sin(a0)+v[2]*math.cos(a0)]))
Q=teil('zh:zusatz/gear');m1=_mat(Q,(.50,.51,.53),sh=60,sp=.8);m2=_mat(Q,(.80,.81,.80),sh=50,sp=.5);m3=_mat(Q,(.05,.05,.055),sh=40,sp=.3);fase(Q,KB,-.004,-.006,.004,.006,0,.095,.0015,m1);_dreh(Q,lambda v:KB(np.array([.011-v[2],v[1],v[0]+.100])),[(0,.001),(.0005,.016),(.0215,.016),(.022,.001)],m3,26);_dreh(Q,lambda v:KB(np.array([.0115-v[2],v[1],v[0]+.100])),[(0,.0005),(.0002,.009),(.0228,.009),(.023,.0005)],m2,20)
ax=B.R@np.array([1.,0,0]);ANI.append({'o':[ix(Q)],'a':[round(float(q),6) for q in ax],'c':[round(float(q),6) for q in B(piv)],'t':'rotate','p':prop('zusatz/gear'),'f':-46.0,'v0':0});ANI.append({'t':'pick','o':[ix(Q)],'l':'Fahrwerkhebel','act':[]})
# Bildschirme antippen: nächste Seite
for k,l,mx in(('pl','Bildschirm links: nächste Seite',3.0),('pr','Bildschirm rechts: Navigation oder Karte',1.0)):
    i=next(i for i,P in enumerate(PARTS) if P['name']=='zsch:'+k);ANI.append({'t':'pick','o':[i],'l':l,'act':[{'d':[{'c':'property-adjust','p':prop('zusatz/seite_'+k),'step':1.0,'min':0.0,'max':mx,'w':1}],'b':[0]}]})
