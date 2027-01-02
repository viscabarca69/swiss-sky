# Segler LS-18: gepolsterte Sitzschale, Gurte, dunkler Knüppel mit Griff, Kopfstütze mit Stoff, ruhige Farben der Hebel (Vorlage: alles weiss)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
MITTE=[0,.35,-1.75];STO=kachel('ls_sitz.png',(46,54,70),'stoff');LED=kachel('ls_leder.png',(38,39,42),'leder')
def farbe(nm,c,sh=20,sp=.15,tex=None):
    for P in PARTS:
        if P['name'] in nm:
            if tex:P['tex']=tex
            P['mats']=[[*c,0,0,0,sp,sp,sp,sh,q[10]] for q in P['mats']]
# Sitzschale: Mittelstreifen als Polster auf der Form der Schale
SE=next(P for P in PARTS if P['name']=='seat');from scipy.interpolate import LinearNDInterpolator as LI
TR=[t for L in SE['T'].values() for t in L];VV=np.array([v[0] for v in SE['V']],float)
def tiefe(x,o,d):# Strahl o + x-Achse, Richtung d → Treffer auf der Schale
    o=np.array([x,*o],float);d=np.array([0,*d],float);b=None
    A=VV[[t[0] for t in TR]];E=VV[[t[1] for t in TR]]-A;F=VV[[t[2] for t in TR]]-A;h=np.cross(d,F);a=(E*h).sum(1);ok=abs(a)>1e-12;f=np.where(ok,a,1);s=o-A;u=(s*h).sum(1)/f;q=np.cross(s,E);v=(q@d)/f;t=(F*q).sum(1)/f;m=ok&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>.01)
    return o+d*t[m].min() if m.any() else None
W_=[math.radians(a) for a in np.linspace(-14,-118,40)];o=(.22,-2.02);P=teil('polster',STO);m=_mat(P,(1,1,1),sh=10,sp=.06);S=[]
for w in W_:
    d=(math.sin(w),math.cos(w));r=[]
    for k in np.sign(np.linspace(-1,1,17))*abs(np.linspace(-1,1,17))**.75:
        p=tiefe(k*.150,o,d)
        if p is None:r=None;break
        n=np.array([0,-d[0],-d[1]]);e=min(1,(1-abs(k))/.16);q=min(1,min(len(S),39-len(S))/3);z=.5+.5*math.cos(len(S)*math.pi*2/8);r.append(p+n*(.003+.030*math.sqrt(max(0,min(1,e*1.1)))*math.sqrt(max(0,q))*(1-.30*z**6)))
    if r:S.append(r)
if len(S)>8:loft(P,S,m,lambda a,b:(a*6,b*1.6),zu=[0,.3,-1.95])
# Gurte: Schultern aus der Schale, Becken, Schloss
G,mg=fm((.16,.20,.34),8,.05);zu=np.array([0,.62,-2.15]);mitte=lambda i,k,ab:np.array(S[i][8])*(1-abs(k))+np.array(S[i][0 if k<0 else 16])*abs(k)+(zu-np.array(S[i][8]))/np.linalg.norm(zu-np.array(S[i][8]))*ab
if len(S)>24:
    for s in(-1,1):gurtband(G,_fein([mitte(i,s*(.46-.012*(i0)),.014) for i0,i in enumerate(range(2,18,2))]+[mitte(18,s*.10,.018)],34),mg,zu,w=.042);gurtband(G,_fein([mitte(21,s*1.15,.006),mitte(20,s*.7,.018),mitte(19,s*.14,.018)],16),mg,zu,w=.042)
    c=mitte(18,0,.022);n=(zu-c)/np.linalg.norm(zu-c);a=np.array([1.,0,0]);b=np.cross(n,a);M,mm=fm((.55,.56,.58),70,.8);_dreh(M,lambda v:c+a*v[0]+b*v[1]+n*v[2],[(0,.030),(.009,.030),(.013,.026),(.0132,1e-4)],mm,26);M,mm=fm((.60,.10,.06),40,.4);_dreh(M,lambda v:c+a*v[0]+b*v[1]+n*v[2],[(.013,.020),(.017,.019),(.018,1e-4)],mm,22)
farbe(('headrest',),(1,1,1),8,.05,STO);farbe(('yoke',),(.060,.062,.068),30,.3);farbe(('spoiler.handle',),(.05,.12,.42),45,.4);farbe(('trim.handle',),(.08,.34,.12),45,.4);farbe(('ausklinkhebel',),(.72,.56,.06),45,.4)
for P in PARTS:
    if P['name']=='headrest':
        for i,v in enumerate(P['V']):P['V'][i]=(v[0],v[1],(float(v[0][0]*5),float((v[0][1]+v[0][2])*5)),v[3])
