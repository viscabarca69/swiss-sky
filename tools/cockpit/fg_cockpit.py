#!/usr/bin/env python3
# FlightGear-Cockpit → Swiss Sky (16.0). Liest das XML-Modell mit allen Unterteilen (.ac), Animationen, Tasten und Beschriftungen und schreibt
#   <aus>/<id>.raw.json + .raw.bin (Netz), dazu <aus>/<id>.ani.json (Animationen, Bedienung) und <aus>/<id>.fn.js (Nasal-Skripte als JS-Funktionen).
# Aufruf: python3 -I tools/fg_cockpit.py <Ordner des Flugzeugs> <Modell.xml> <id> <aus> [Optionen als JSON]
# Achsen: FG (x hinten, y rechts, z oben) → Spiel (x rechts, y oben, z hinten) = (y, z, x)
import sys,os,re,json,math,struct
import xml.etree.ElementTree as ET
import numpy as np
ROOT,XML,ID,OUT=sys.argv[1:5];OPT=json.loads(sys.argv[5]) if len(sys.argv)>5 else {}
BASE=os.path.basename(ROOT.rstrip('/'));ALIAS=OPT.get('alias',[BASE,'A320-family'])
I4=np.eye(4)
FGD=OPT.get('fgdata','/home/claude/fgq/fgdata');import subprocess
LT={}
SKIP=re.compile(OPT.get('skipre','').replace('(?i)','')+('|' if OPT.get('skipre') else '')+(r'Effects/|[Hh]uman|[Pp]ilot|passenger|Exterior/|marker|shadow|pdisk|smoke|fire|tracer|wake|Immat|light-cone|Fuel_?tender|[Ss]ervice|flare|bombable|trail|exhaust|procedural'),re.I if OPT.get('skipre') else 0)
def holen(repo,q):# fehlende Dateien aus dem (blob-losen) Klon nachladen – immer gleich den ganzen Ordner
    if os.path.exists(q):return True
    q=os.path.normpath(q);r=os.path.normpath(repo)
    if not q.startswith(r+'/'):return False
    rel=q[len(r)+1:];d=os.path.dirname(rel)
    if (r,d) not in LT:
        LT[r,d]=1;subprocess.run(['git','-C',r,'checkout','-q','HEAD','--',d or '.'],capture_output=True,timeout=280)
    return os.path.exists(q)
def res(p,cur):
    p=p.strip().lstrip('/') if p.strip().startswith('/Aircraft') else p.strip()
    for a in ALIAS:
        if p.lower().startswith('aircraft/'+a.lower()+'/'):
            q=os.path.join(ROOT,p[len('Aircraft/'+a)+1:]);return q if holen(ROOT,q) else None
    if p.startswith('Aircraft/'):
        q=os.path.join(FGD,p)
        if holen(FGD,q):return q
    q=os.path.join(cur,p)
    if os.path.exists(q):return q
    if holen(ROOT,q):return q
    q=os.path.join(ROOT,p)
    return q if holen(ROOT,q) else None
def num(e,k,d=0.0):
    t=e.findtext(k) if e is not None else None
    try:return float(t)
    except (TypeError,ValueError):return d
g3=lambda x,y,z:np.array([y,z,x],float)          # FG → Spiel
AX=np.array([[0,1,0,0],[0,0,1,0],[1,0,0,0],[0,0,0,1]],float) # gleiche Abbildung als Matrix
def rot(ax,a):
    x,y,z=ax;c,s=math.cos(a),math.sin(a);C=1-c;M=np.eye(4)
    M[:3,:3]=[[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]];return M
def offs(e):
    if e is None:return I4
    D=math.pi/180;M=np.eye(4);M[:3,3]=[num(e,'x-m'),num(e,'y-m'),num(e,'z-m')]
    F=M@rot((0,0,1),num(e,'heading-deg')*D)@rot((0,1,0),num(e,'pitch-deg')*D)@rot((1,0,0),num(e,'roll-deg')*D)
    return AX@F@AX.T
# ---------- AC3D ----------
def loadac(fn):
    L=open(fn,encoding='latin1').read().split('\n');mats=[];objs=[];i=0;st=[];cur=None
    q=lambda s:s.strip().strip('"')
    while i<len(L):
        s=L[i];t=s.split();i+=1
        if not t:continue
        k=t[0]
        if k=='MATERIAL':
            m=re.search(r'rgb\s+(\S+)\s+(\S+)\s+(\S+).*emis\s+(\S+)\s+(\S+)\s+(\S+)\s+spec\s+(\S+)\s+(\S+)\s+(\S+)\s+shi\s+(\S+)\s+trans\s+(\S+)',s);mats.append([float(x) for x in m.groups()])
        elif k=='OBJECT':
            P=st[-1] if st else None;cur=dict(name='',M=np.eye(4),PM=P['M'] if P else np.eye(4),v=None,s=[],tex='',crease=30.0,groups=list(P['groups']) if P else [],loc=[0,0,0],rep=[1,1],off=[0,0],kind=t[1])
        elif k=='name':cur['name']=q(s[5:])
        elif k=='data':i+=1
        elif k=='loc':cur['loc']=[float(x) for x in t[1:4]]
        elif k=='rot':r=[float(x) for x in t[1:10]];cur['M'][:3,:3]=np.array(r).reshape(3,3).T
        elif k=='texture':cur['tex']=q(s[8:]).replace('\\','/')
        elif k=='texrep':cur['rep']=[float(x) for x in t[1:3]]
        elif k=='texoff':cur['off']=[float(x) for x in t[1:3]]
        elif k=='crease':cur['crease']=float(t[1])
        elif k=='numvert':
            n=int(t[1]);V=[]
            while len(V)<n:
                a=L[i].split();i+=1
                if a:V.append([float(x) for x in a[:3]])
            cur['v']=np.array(V)
        elif k=='SURF':fl=int(t[1],16);mt=0
        elif k=='mat':mt=int(t[1])
        elif k=='refs':
            r=[]
            while len(r)<int(t[1]):
                a=L[i].split();i+=1
                if a:r.append((int(a[0]),float(a[1]) if len(a)>1 else 0,float(a[2]) if len(a)>2 else 0))
            cur['s'].append((fl,mt,r))
        elif k=='kids':
            M=np.eye(4);M[:3,:3]=cur['M'][:3,:3];M[:3,3]=cur['loc'];cur['M']=cur['PM']@M
            if cur['v'] is not None and len(cur['v']):
                h=np.c_[cur['v'],np.ones(len(cur['v']))]@cur['M'].T;cur['v']=h[:,:3];objs.append(cur)
            n=int(t[1])
            if n:st.append(dict(n=n,M=cur['M'],groups=cur['groups']+([cur['name']] if cur['name'] else [])))
            else:
                while st:
                    st[-1]['n']-=1
                    if st[-1]['n']>0:break
                    st.pop()
    return mats,objs
# ---------- Sammeln ----------
PARTS=[] # {name,groups,tri:[(p,n,uv)...], mat, tex, two, line}
ANI=[];TEXTS=[];LIGHTS=[];FN=[];EFX=[];texpath={}
def cond(e):
    if e is None:return None
    r=[c for c in map(cond1,list(e)) if c is not None];return r[0] if len(r)==1 else ['and']+r
def val(e):
    if e.tag=='property':return ['p',prop(e.text)]
    t=(e.text or '').strip()
    try:return float(t)
    except ValueError:return t
def cond1(e):
    t=e.tag
    if t=='property':return ['p',prop(e.text)]
    if t in('and','or'):return [t]+[cond1(c) for c in e]
    if t=='not':
        c=[cond1(c) for c in e];return ['not',c[0] if len(c)==1 else ['and']+c]
    if t in('equals','greater-than','less-than','greater-than-equals','less-than-equals','not-equals'):
        a=[val(c) for c in e if c.tag in('property','value','expression')];return [{'equals':'==','greater-than':'>','less-than':'<','greater-than-equals':'>=','less-than-equals':'<=','not-equals':'!='}[t]]+a[:2]
    if t in('true','false'):return t=='true'
    return None
PROPS=[];PI={}
def prop(p):
    p=re.sub(r'\[0\]','',(p or '').strip()).lstrip('/')
    if p not in PI:PI[p]=len(PROPS);PROPS.append(p)
    return PI[p]
def nasal(s):
    s=s.strip()
    if not s:return None
    j=re.sub(r'#.*','',s)
    j=re.sub(r'("(?:[^"\\]|\\.)*")|\bor\b|\band\b|\bnil\b|\belsif\b|~|\bvar\b',lambda m:m[1] or {'or':'||','and':'&&','nil':'null','elsif':'else if','~':'+','var':'let'}[m[0]],j)
    j=re.sub(r'\s+',' ',j).strip()
    if j not in FNI:FNI[j]=len(FN);FN.append(j)
    return FNI[j]
FNI={}
def binding(b):
    c=b.findtext('command') or '';o={'c':c}
    k=cond(b.find('condition'))
    if k is not None:o['if']=k
    if c=='nasal':
        f=nasal(b.findtext('script') or '')
        if f is None:return None
        o['f']=f
    elif c=='set-tooltip':return None
    else:
        if b.find('property') is not None:
            P=[prop(p.text) for p in b.findall('property')];o['p']=P[0]
            if len(P)>1:o['p2']=P[1]
        V=[val(v) for v in b.findall('value')]
        if V:o['v']=V
        for a in('step','factor','min','max','offset'):
            if b.find(a) is not None:o[a]=num(b,a)
        if (b.findtext('wrap') or '').strip() in('true','1'):o['w']=1
    return o
def binds(e):return [x for x in map(binding,e.findall('binding')) if x] if e is not None else []
def axis(a,M,objs):
    if a is None:return None,None
    R=M[:3,:3]
    if a.find('object-name') is not None:
        n=a.findtext('object-name').strip()
        for o in objs:
            if o['name']==n:
                p=[g3(v[0],-v[2],v[1]) for v in o['v'][:2]];p=[(M@np.append(q,1))[:3] for q in p];d=p[1]-p[0];return (p[0]+p[1])/2,d/(np.linalg.norm(d) or 1)
        return None,None
    if a.find('x1-m') is not None or a.find('x2-m') is not None:
        p=g3(num(a,'x1-m'),num(a,'y1-m'),num(a,'z1-m'));q=g3(num(a,'x2-m'),num(a,'y2-m'),num(a,'z2-m'));p=(M@np.append(p,1))[:3];q=(M@np.append(q,1))[:3];d=q-p;return p,d/(np.linalg.norm(d) or 1)
    d=R@g3(num(a,'x'),num(a,'y'),num(a,'z'));return None,d/(np.linalg.norm(d) or 1)
# PropertyList laden: include (Vorlage) unten, eigene Werte darüber; overlay und alias wie in SimGear
def lade(fn):
    try:r=ET.fromstring(re.sub(r'<\?xml[^>]*\?>','',open(fn,encoding='utf-8-sig',errors='replace').read()).strip())
    except ET.ParseError as e:print('XML',fn,e);return None
    inc=r.get('include')
    if inc:
        q=res(inc,os.path.dirname(fn));b=lade(q) if q else None
        if b is not None:misch(b,r,True);r=b
    return r
def stellen(e):
    n={};o=[]
    for c in list(e):
        i=int(c.get('n')) if (c.get('n') or '').isdigit() else n.get(c.tag,0);n[c.tag]=max(n.get(c.tag,0),i+1);o.append((c.tag,i,c))
    return o
def misch(b,o,an=False):# an: Listenelemente (animation, model …) anhängen statt überschreiben
    B={(t,i):c for t,i,c in stellen(b)}
    for t,i,c in stellen(o):
        k=B.get((t,i))
        if k is None or an and t in('animation','model','effect','text','nasal','object-name'):b.append(c);continue
        if len(c):misch(k,c)
        else:
            k.text=c.text
            for q in list(k):k.remove(q)
            for a,v in c.attrib.items():k.set(a,v)
def aliase(r):
    PA={c:p for p in r.iter() for c in p}
    def geh(e,pf):
        if pf.startswith('/'):e=r
        for s in [x for x in pf.split('/') if x]:
            if e is None:return None
            if s=='..':e=PA.get(e)
            elif s=='.':pass
            else:
                m=re.match(r'([^\[]+)(?:\[(\d+)\])?$',s);e=next((c for t,i,c in stellen(e) if t==m.group(1) and i==int(m.group(2) or 0)),None) if m else None
        return e
    for e in list(r.iter()):
        z,q=e,0
        while z is not None and z.get('alias') and q<5:z=geh(z,z.get('alias'));q+=1
        if z is not None and z is not e:
            e.text=z.text
            for c in z:e.append(c)
def model(fn,M,sub,depth=0,ov=None):
    if depth>6:return
    cur=os.path.dirname(fn)
    if fn.lower().endswith('.ac'):addac(fn,M,sub);return
    r=lade(fn)
    if r is None:return
    if ov is not None:misch(r,ov)
    aliase(r)
    M=M@offs(r.find('offsets'));p=r.findtext('path');objs=[];s0=len(PARTS)
    if p:
        q=res(p,cur)
        if q:objs=addac(q,M,sub)
        else:print('fehlt',p,'in',fn)
    for m in r.findall('model'):
        if SKIP.search((m.findtext('path') or '')+' '+(m.findtext('name') or '')):continue
        q=res(m.findtext('path') or '',cur);n=(m.findtext('name') or '').strip()
        if n in OPT.get('skip',[]):continue
        if q:
            s1=len(PARTS);t1=len(TEXTS);cm=cond(m.find('condition'))
            model(q,M@offs(m.find('offsets')),sub+([n] if n else []),depth+1,m.find('overlay'))
            if cm is not None and (len(PARTS)>s1 or len(TEXTS)>t1):ANI.append({'t':'select','o':list(range(s1,len(PARTS)))+[-1-i for i in range(t1,len(TEXTS))],'if':cm})
        else:print('fehlt',m.findtext('path'))
    ids=range(s0,len(PARTS))
    def find(names):
        S=set(names);return [i for i in ids if PARTS[i]['name'] in S or S&set(PARTS[i]['groups'])]
    for a in r.findall('animation'):
        t=(a.findtext('type') or '').strip();nm=[(x.text or '').strip() for x in a.findall('object-name')]
        o=list(ids) if not nm else find(nm)
        o+=[-1-i for i,T in enumerate(TEXTS) if T['name'] in nm]
        if not o or t in('noshadow','alpha-test','shader','billboard','flash','dist-scale','range','blend','interaction'):continue
        if not nm and t in('translate','rotate') and 'shak' in (a.findtext('property') or ''):continue
        A={'t':t,'o':o};c=cond(a.find('condition'))
        if t in('pick','knob','slider') and (a.findtext('visible') or '').strip() in('false','0'):
            for i in o:
                if i>=0:PARTS[i]['unsicht']=1
        if c is not None:A['if']=c
        if a.find('property') is not None:A['p']=prop(a.findtext('property'))
        if t in('rotate','knob','spin','translate','slider','scale'):
            for k,x in(('f','factor'),('od','offset-deg'),('om','offset-m'),('mn','min-deg' if t in('rotate','knob') else 'min-m'),('mx','max-deg' if t in('rotate','knob') else 'max-m')):
                if a.find(x) is not None:A[k]=num(a,x)
            it=a.find('interpolation')
            if it is not None:A['i']=[[num(e,'ind'),num(e,'dep')] for e in it.findall('entry')]
            ctr,d=axis(a.find('axis'),M,objs)
            if d is None:
                if t in('translate','slider'):
                    continue
                d=np.array([0,0,1.])
            c0=a.find('center')
            if c0 is not None:ctr=(M@np.append(g3(num(c0,'x-m'),num(c0,'y-m'),num(c0,'z-m')),1))[:3]
            if ctr is None:ctr=(M@np.array([0,0,0,1.]))[:3]
            if t in('translate','slider') and a.find('axis') is not None and a.find('axis').find('x') is not None and 'p' in A or t=='translate':pass
            A['a']=[round(float(x),6) for x in d];A['c']=[round(float(x),6) for x in ctr]
        if t in('textranslate','texrotate','texmultiple'):
            def tm(e):
                T={}
                if e.find('property') is not None:T['p']=prop(e.findtext('property'))
                for k,x in(('f','factor'),('bias','bias'),('st','step'),('sc','scroll'),('mn','min'),('mx','max'),('o0','offset')):
                    if e.find(x) is not None:T[k]=num(e,x)
                it=e.find('interpolation')
                if it is not None:T['i']=[[num(q,'ind'),num(q,'dep')] for q in it.findall('entry')]
                x=e.find('axis')
                if (e.findtext('type') or t).strip()=='texrotate' or (e.findtext('subtype') or '').strip()=='texrotate':T['r']=1
                else:T['ax']=[num(x,'x'),num(x,'y')]
                return T
            if t=='texmultiple':A['tm']=[tm(e) for e in a.findall('transform')]
            else:A.update(tm(a))
        if t=='material':
            e=a.find('emission')
            if e is None:continue
            A['e']=[num(e,'red'),num(e,'green'),num(e,'blue'),num(e,'factor',1)]
            for k in('red','green','blue'):
                if e.find(k+'-prop') is not None:A.setdefault('ep',{})[k[0]]=prop(e.findtext(k+'-prop'))
            if e.find('factor-prop') is not None:A['p']=prop(e.findtext('factor-prop'))
        if t in('pick','knob','slider'):
            acts=[]
            for x in a.findall('action'):
                b={'b':[int(float(q.text)) for q in x.findall('button')],'d':binds(x),'u':binds(x.find('mod-up')) if x.find('mod-up') is not None else []}
                if (x.findtext('repeatable') or '').strip()=='true':b['r']=1
                acts.append(b)
            if acts:A['act']=acts
            for k,x in(('inc','increase'),('dec','decrease'),('incs','shift-increase'),('decs','shift-decrease'),('sact','shift-action'),('cw','cw'),('ccw','ccw'),('rel','release')):
                e=a.find(x)
                if e is not None:
                    b=binds(e)
                    if b:A[k]=b
            for h in a.findall('hovered'):
                for b in h.findall('binding'):
                    l=(b.findtext('label') or '').strip()
                    if l:A['l']=l
            if a.findtext('drag-direction'):A['dd']=a.findtext('drag-direction').strip()
        ANI.append(A)
    for x in r.findall('text'):
        O=M@offs(x.find('offsets'));T=dict(name=(x.findtext('name') or '').strip(),t=(x.findtext('type') or '').strip(),m=[round(float(v),6) for v in O[:3,:].flatten()],al=(x.findtext('alignment') or 'center-center').strip(),s=num(x,'character-size',0.01),font=os.path.basename((x.findtext('font') or '').strip()))
        if x.find('property') is not None:T['p']=prop(x.findtext('property'))
        if x.find('format') is not None:T['f']=x.findtext('format').strip()
        if x.find('text') is not None:T['x']=x.findtext('text')
        for k in('scale','offset'):
            if x.find(k) is not None:T[k]=num(x,k)
        c=cond(x.find('condition'))
        if c is not None:T['if']=c
        TEXTS.append(T)
        for a in r.findall('animation'):
            nm=[(q.text or '').strip() for q in a.findall('object-name')];t=(a.findtext('type') or '').strip()
            if T['name'] in nm and t=='select':T.setdefault('ifs',[]).append(cond(a.find('condition')))
            if T['name'] in nm and t=='material' and a.find('emission') is not None:
                e=a.find('emission');T['e']=[num(e,'red'),num(e,'green'),num(e,'blue')]
                if e.find('factor-prop') is not None:T['ep']=prop(e.findtext('factor-prop'))
    for x in r.findall('light'):
        P=x.find('position');D=x.find('direction');q=(M@np.append(g3(num(P,'x-m'),num(P,'y-m'),num(P,'z-m')),1))[:3];d=M[:3,:3]@g3(num(D,'x'),num(D,'y'),num(D,'z')) if D is not None else np.zeros(3)
        A=x.find('attenuation');df=x.find('dim-factor')
        LIGHTS.append(dict(n=(x.findtext('name') or '').strip(),p=[round(float(v),4) for v in q],d=[round(float(v),4) for v in d],att=[num(A,'c',1),num(A,'l'),num(A,'q')],cut=num(x,'spot-cutoff',30),exp=num(x,'spot-exponent',10),k=prop(df.findtext('property')) if df is not None and df.find('property') is not None else -1,r=num(x,'range-m',2),
            col=[num(x.find('diffuse'),k,1) for k in 'rgb'] if x.find('diffuse') is not None else [1,1,1]))
    for x in r.findall('effect'):
        nm=[(q.text or '').strip() for q in x.findall('object-name')];EFX.append((x.findtext('inherits-from') or '',nm))
        for i in find(nm):PARTS[i]['fx']=os.path.basename((x.findtext('inherits-from') or '').strip())
FEHLT=set()
def ohren(p,n):# Vieleck mit einspringenden Ecken zerlegen (Ohren abschneiden) – der Fächer deckt sonst Löcher und Nischen zu (17.26, L-787)
    h=np.array([1.,0,0]) if abs(n[0])<.9 else np.array([0,1.,0]);u=np.cross(h,n);u/=np.linalg.norm(u);w=np.cross(n,u);q=[(float(a@u),float(a@w)) for a in p];I=list(range(len(q)));R=[]
    kr=lambda a,b,c:(q[b][0]-q[a][0])*(q[c][1]-q[a][1])-(q[b][1]-q[a][1])*(q[c][0]-q[a][0])
    while len(I)>3:
        best=None
        for i in range(len(I)):
            a,b,c=I[i-1],I[i],I[(i+1)%len(I)];f=kr(a,b,c)
            if f<=1e-12:
                if f>-1e-12:best=(9e9,i);break
                continue
            if any(kr(a,b,e)>=-1e-12 and kr(b,c,e)>=-1e-12 and kr(c,a,e)>=-1e-12 and q[e] not in(q[a],q[b],q[c]) for e in I if e not in(a,b,c)):continue
            L=max(math.dist(q[a],q[b]),math.dist(q[b],q[c]),math.dist(q[c],q[a]));g=f/(L*L)
            if best is None or g>best[0]:best=(g,i)
        if best is None:best=(0,1)
        i=best[1];R.append((I[i-1],I[i],I[(i+1)%len(I)]));I.pop(i)
    return R+[tuple(I)]
def addac(fn,M,sub):
    mats,objs=loadac(fn);d=os.path.dirname(fn);N3=np.linalg.inv(M[:3,:3]).T
    for o in objs:
        V=np.c_[-o['v'][:,2],o['v'][:,1],o['v'][:,0]];V=(np.c_[V,np.ones(len(V))]@M.T)[:,:3]
        S=[s for s in o['s'] if (s[0]&15)==0 and len(s[2])>2]
        P=dict(name=o['name'],groups=o['groups']+sub,tex='',fx='')
        if o['tex']:
            q=res(o['tex'],d) or res(os.path.basename(o['tex']),d);u=d
            while not q and len(u)>len(ROOT.rstrip('/')):u=os.path.dirname(u);q=res(os.path.basename(o['tex']),u)
            if not q:FEHLT.add(os.path.basename(fn)+':'+o['tex'])
            if q:
                b=os.path.basename(q);k=1
                while texpath.get(b,q)!=q and not (b in texpath and os.path.getsize(texpath[b])==os.path.getsize(q)):k+=1;b=f'{k}_{os.path.basename(q)}'
                P['tex']=b;texpath.setdefault(b,q)
        # Flächennormalen und geglättete Eckennormalen nach Knickwinkel
        tris=[];fn_=[]
        for fl,mt,r in S:
            ix=[a[0] for a in r];p=V[ix];n=np.zeros(3)
            for k in range(len(ix)):n+=np.cross(p[k],p[(k+1)%len(ix)])
            l=np.linalg.norm(n)
            if l<1e-14:continue
            fn_.append((n/l,l,ix,fl,mt,r))
        by={}
        for j,f in enumerate(fn_):
            for a in set(f[2]):by.setdefault(a,[]).append(j)
        cc=math.cos(math.radians(o['crease']))
        VO=[];cache={};TR={}
        FNn=np.array([f[0] for f in fn_]) if fn_ else np.zeros((0,3));FA=np.array([f[1] for f in fn_])
        for j,(n,l,ix,fl,mt,r) in enumerate(fn_):
            cs=[]
            for (a,u,v) in r:
                if fl&16 and o['crease']>0.5:
                    L=by[a];dn=FNn[L]@n;k=dn>=cc-1e-6;nn=(FNn[L][k]*FA[L][k][:,None]).sum(0);nl=np.linalg.norm(nn);nn=nn/nl if nl>1e-12 else n
                else:nn=n
                key=(a,round(u,5),round(v,5),round(nn[0],2),round(nn[1],2),round(nn[2],2),mt)
                if key not in cache:cache[key]=len(VO);VO.append((V[a],nn,(u*o['rep'][0]+o['off'][0],v*o['rep'][1]+o['off'][1]),mt))
                cs.append(cache[key])
            T=TR.setdefault((mt,bool(fl&32)),[])
            for k in ohren(V[ix],n) if len(cs)>4 and OPT.get('ohren') else [(0,k,k+1) for k in range(1,len(cs)-1)]:T.append((cs[k[0]],cs[k[1]],cs[k[2]]))
        P['V']=VO;P['T']=TR;P['mats']=mats;P['lines']=[[V[a[0]] for a in s[2]] for s in o['s'] if (s[0]&15) in(1,2)] ;PARTS.append(P)
    return objs
model(res(XML,ROOT),I4,[]);print('Texturen fehlen',sorted(FEHLT)[:12])
for A in OPT.get('namen',[]):
    for P in PARTS:
        if P['V'] and P['name']==A['o'] and np.linalg.norm(np.array([x[0] for x in P['V']]).mean(0)-np.array(A['nah'][:3]))<A['nah'][3]:P['name']=A['n']
if OPT.get('schnitt'):
    for P in PARTS:
        if P['V'] and np.array([x[0] for x in P['V']])[:,2].min()>OPT['schnitt']:P['V']=[];P['T']={}
    for i,T in enumerate(TEXTS):
        if T['m'][11]>OPT['schnitt']:TEXTS[i]['x']='';TEXTS[i].pop('p',None);TEXTS[i]['weg']=1
# Bildschirme: neue Fläche genau auf ein vorhandenes Teil legen und die alten Anzeigen davor entfernen
for Fl in OPT.get('flaechen',[]):
    if Fl.get('pos'):# freie Fläche: Mitte, Neigung, Grösse
        th,ps=[math.radians(q) for q in Fl.get('rot',[0,0])];n=np.array([math.sin(ps)*math.cos(th),-math.sin(th),math.cos(ps)*math.cos(th)]);up=np.array([0,1.,0]) if abs(n[1])<0.97 else np.array([0,0,-1.]);r=np.cross(up,n);r/=np.linalg.norm(r);w=np.cross(n,r);c=np.array(Fl['pos'],float);L=[dict(V=[(c+r*a*Fl['w']/2+w*b*Fl['h']/2,n) for a in(-1,1) for b in(-1,1)],T={},name='')];Fl['n']='';Fl=dict(Fl);Fl.pop('w');Fl.pop('h')
    else:L=[P for P in PARTS if P['V'] and P['name']==Fl['n'] and np.linalg.norm(np.array([x[0] for x in P['V']]).mean(0)-np.array(Fl['nah'][:3]))<Fl['nah'][3]]
    if not L:print('Fläche nicht gefunden',Fl);continue
    n=np.zeros(3);Q=np.array([x[0] for P in L for x in P['V']])
    for P in L:
        for T in P['T'].values():
            for t in T:a,b,c=[P['V'][j][0] for j in t];n+=np.cross(b-a,c-a)
    if np.linalg.norm(n)<1e-9:n=sum(np.array(x[1]) for P in L for x in P['V'])
    n=n/np.linalg.norm(n);
    if n@np.array([0,0.4,1.])<0:n=-n
    up=np.array([0,1.,0]) if abs(n[1])<0.97 else np.array([0,0,-1.]);r=np.cross(up,n);r/=np.linalg.norm(r);w=np.cross(n,r);U,W,H=Q@r,Q@w,Q@n;rd=Fl.get('rand',0.0);u0,u1,w0,w1=U.min()+rd,U.max()-rd,W.min()+rd,W.max()-rd
    if Fl.get('w'):u0,u1=(u0+u1-Fl['w'])/2,(u0+u1+Fl['w'])/2
    if Fl.get('h'):w0,w1=(w0+w1-Fl['h'])/2,(w0+w1+Fl['h'])/2
    RA=Fl.get('weg',0.006)
    h=H.max() if not Fl.get('mitte') else H.mean();tf=Fl.get('tief',0.02);z=0;tx=0
    for i,P in enumerate(PARTS):
        if not P['V'] or P['name'].startswith('zsch:'):continue
        V=np.array([x[0] for x in P['V']]);a,b,c=V@r,V@w,V@n
        if a.min()>u0-RA and a.max()<u1+RA and b.min()>w0-RA and b.max()<w1+RA and abs(c.mean()-h)<tf and not (Fl.get('ohne') and re.search(Fl['ohne'],P['name'])):P['V']=[];P['T']={};z+=1
    for i,T in enumerate(TEXTS):
        q=np.array(T['m']).reshape(3,4)[:,3];a,b,c=q@r,q@w,q@n
        if u0-0.006<a<u1+0.006 and w0-0.006<b<w1+0.006 and abs(c-h)<tf:TEXTS[i]['x']='';TEXTS[i].pop('p',None);TEXTS[i]['weg']=1;tx+=1
    e=h+Fl.get('vor',0.0012);O=lambda a,b:r*a+w*b+n*e
    PARTS.append(dict(name='zsch:'+Fl['k'],groups=[],tex='',fx='',T={(0,False):[(0,1,2),(0,2,3)]},mats=[[1,1,1,0,0,0,.4,.4,.4,60,0]],lines=[],V=[(O(u0,w0),n,(0,0),0),(O(u1,w0),n,(1,0),0),(O(u1,w1),n,(1,1),0),(O(u0,w1),n,(0,1),0)]))
    OPT.setdefault('screens',{})['zsch:'+Fl['k']]=Fl['k'];print('Fläche',Fl['k'],'Breite',round(u1-u0,3),'Höhe',round(w1-w0,3),'v',round((w1-w0)/(u1-u0),3),'weg',z,tx,'n',np.round(n,2))
TW={-1-i for i,T in enumerate(TEXTS) if T.get('weg')}
for A in ANI:A['o']=[i for i in A['o'] if (i>=0 and (PARTS[i]['V'] or not OPT.get('flaechen'))) or (i<0 and i not in TW)]
ANI[:]=[A for A in ANI if A['o']]
if TW:# leere Texte entfernen, Nummern nachziehen
    k=[i for i in range(len(TEXTS)) if -1-i not in TW];m={-1-a:-1-b for b,a in enumerate(k)};TEXTS[:]=[TEXTS[i] for i in k]
    for A in ANI:A['o']=[m.get(i,i) if i<0 else i for i in A['o']]
if OPT.get('dicht'):
    for P in PARTS:
        if re.search(OPT['dicht'],P['name']):P['fx']='';P['mats']=[[*m[:10],0.0] for m in P['mats']]
# Ziffern und Anzeigen liegen in den Vorlagen nur Zehntelmillimeter vor dem Gehäuse: etwas anheben, sonst verschluckt sie die Rundung
HE=re.compile(OPT.get('heben',r'digit|Digit|^Comm(Use|Stby)|^Nav(Use|Stby)|^indicator|-ann$|^ann-|^freq|^stby|^Kts|^Left\.|^Right\.|^KR87\.disp|^HR\.|^MN\.|crs1|hdg1|^altdig|\.ann|annun|^ILS|^Alt\.D|^IAS|^HDG\.D|^VS\.D'))
if ID!='a320':
    for P in PARTS:
        if P['V'] and HE.search(P['name']):
            Q=np.array([x[0] for x in P['V']])
            if (Q.max(0)-Q.min(0)).max()<0.035:
                n=sum(np.array(x[1]) for x in P['V']);l=np.linalg.norm(n)
                if l<1e-6 or n@np.array([0,0.3,1.])<0:n=np.array([0,0,1.]);l=1
                P['V']=[(x[0]+n/l*OPT.get('hub',0.0005),*x[1:]) for x in P['V']]
# Teile trennen (z. B. Hebelstangen links/rechts) und fehlende Bewegungen ergänzen
for n,(ax,w) in OPT.get('teilen',{}).items():
    for P in [q for q in PARTS if q['name']==n]:
        N=dict(P);N['name']=n+'b';N['T']={};a={}
        for k,T in P['T'].items():
            u=[t for t in T if sum(P['V'][j][0][ax] for j in t)/3>w];a[k]=[t for t in T if sum(P['V'][j][0][ax] for j in t)/3<=w]
            if u:N['T'][k]=u
        i=PARTS.index(P);P['T']={k:t for k,t in a.items() if t};PARTS.append(N)
        for A in ANI:
            if i in A['o']:A['o'].append(len(PARTS)-1)
        for q in(P,N):
            z=sorted({j for T in q['T'].values() for t in T for j in t});m={j:i for i,j in enumerate(z)};V=q['V'];q['V']=[V[j] for j in z];q['T']={k:[tuple(m[j] for j in t) for t in T] for k,T in q['T'].items()}
for A in OPT.get('ani',[]):
    A=dict(A);nah=A.pop('nah',None);o=[i for i,P in enumerate(PARTS) if P['V'] and (P['name'] in A['o'] or set(P['groups'])&set(A['o']))]
    if nah:o=[i for i in o if np.linalg.norm(np.array([x[0] for x in PARTS[i]['V']]).mean(0)-np.array(nah[:3]))<nah[3]]
    if not o:print('ani: nichts gefunden',A['o']);continue
    A['o']=o
    if 'p' in A:A['p']=prop(A['p'])
    if 'ifp' in A:A['if']=['p',prop(A.pop('ifp'))]
    for q in A.get('act',[]):
        for d in q['d']+q.get('u',[]):
            if 'p' in d:d['p']=prop(d['p'])
    if A.get('name'):
        for i in o:PARTS[i]['name']=A['name']
        A.pop('name')
    ANI.append(A)
for K0 in OPT.get('kippe',[]):# Kippschalter: Drehung um die Querachse am Fuss
    for i,P in enumerate(PARTS):
        if P['name']==K0['o'] and P['V']:
            V=np.array([x[0] for x in P['V']]);lo,hi=V.min(0),V.max(0);c=(lo+hi)/2;c[1]=hi[1] if K0.get('oben',1) else lo[1]
            ANI.append({'t':'rotate','o':[i],'p':prop(K0['p']),'f':float(K0.get('f',40)),'od':float(K0.get('od',0)),'a':K0.get('a',[1,0,0]),'c':[round(float(q),5) for q in c]});ANI.append({'t':'pick','o':[i],'l':K0.get('l',''),'act':[{'d':[{'c':'property-toggle','p':prop(K0['p'])}],'b':[0]}]})
# Druckknöpfe mit Leuchtschrift: beide Hälften schalten ov/<Name>, unten erscheint OFF (weiss), solange ausgeschaltet
for K0 in OPT.get('knoepfe',[]):
    G0={}
    for i,P in enumerate(PARTS):
        m=re.match(K0['re'],P['name'])
        if m and P['V']:G0.setdefault(m.group(1),[]).append(i)
    for b,L in G0.items():
        p=K0.get('ein',{}).get(b) or ('ov/pumpen' if re.search('FuelTank|FuelXfr',b) else 'ov/'+b);V=np.array([x[0] for i in L for x in PARTS[i]['V']]);n=sum(np.array(x[1]) for i in L for x in PARTS[i]['V']);n=n/np.linalg.norm(n);n=np.array(K0.get('n',n),float);n/=np.linalg.norm(n)
        ANI.append({'t':'pick','o':list(L),'act':[{'d':[{'c':'property-toggle','p':prop(p)}],'b':[0]}]});ANI.append({'t':'translate','o':list(L),'p':prop(p),'f':-0.0016,'a':[round(float(q),5) for q in n],'c':[0,0,0]})
        up=np.array(K0.get('hoch',[0,1.,0]),float);r=np.cross(up,n);r/=np.linalg.norm(r);w=np.cross(n,r);W=V@w;U=V@r;H=V@n;sz=(U.max()-U.min());c=r*((U.max()+U.min())/2)+w*(W.min()+(W.max()-W.min())*0.2)+n*(H.max()+0.0006)
        TEXTS.append({'name':'aus_'+b,'t':'literal','x':'OFF','m':[round(float(q),6) for q in np.c_[r,w,n,c].flatten()],'al':'center-bottom','s':round(float(sz*0.36),5),'font':'LiberationFonts/LiberationSans-Bold.ttf','e':[1.0,1.0,1.0],'if':['and',['<',['p',prop(p)],0.5],['p',prop('zusatz/strom')]]})
if OPT.get('zusatz'):exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'zusatz.py')).read());zusatz(OPT['zusatz'])
if OPT.get('neu'):# Cockpit ganz neu gebaut: Vorlage verwerfen
    PARTS.clear();ANI.clear();PROPS.clear();PI.clear();FN.clear();FNI.clear();TEXTS.clear();LIGHTS.clear();exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'zusatz.py')).read());exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),OPT['neu']+'.py')).read())
if OPT.get('huelle'):# Vorlage behalten, aber Fenster, Decke und Seiten neu bauen (Skript mit dem Baukasten)
    if not OPT.get('zusatz') and not OPT.get('neu'):exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'zusatz.py')).read())
    exec(open(OPT['huelle'] if OPT['huelle'].startswith('/') else os.path.join(os.path.dirname(os.path.abspath(__file__)),OPT['huelle']+'.py')).read())
if OPT.get('schale'):
    if not OPT.get('zusatz'):exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'zusatz.py')).read())
    schale(OPT['schale'])
json.dump([[P['name'],[g for g in P['groups'] if g][-3:],P['tex'],*(lambda v:[[round(float(q),3) for q in v.min(0)],[round(float(q),3) for q in v.max(0)]])(np.array([x[0] for x in P['V']]))] for P in PARTS if P['V']],open(f'{OUT}/{ID}.teile.json','w'))
# Glas klarer, Klickflächen unsichtbar
KL=re.compile(OPT['klar']) if OPT.get('klar') else None;GL=OPT.get('glas',0.35)
for P in PARTS:
    if P.get('unsicht') or KL and (KL.search(P['name'])):
        P['mats']=[[*m[:10],0.999] for m in P['mats']];P['tex']=''
    elif not P['tex'] and GL<1:P['mats']=[[*m[:10],1-(1-m[10])*GL] if m[10]>0.45 else m for m in P['mats']]
# ---------- feste Eigenschaften (Varianten): Auswahl jetzt schon entscheiden ----------
FEST=OPT.get('fest',{})
def fe(c):
    if isinstance(c,(int,float,bool)):return c
    if isinstance(c,str):return c
    if c and c[0]=='p':return FEST.get(PROPS[c[1]])
    t=c[0];a=[fe(x) for x in c[1:]]
    if t=='and':return False if any(x is not None and not x for x in a) else (None if any(x is None for x in a) else True)
    if t=='or':return True if any(x for x in a if x is not None) else (None if any(x is None for x in a) else False)
    if t=='not':return None if a[0] is None else not a[0]
    if len(a)<2 or a[0] is None or a[1] is None:return None
    x,y=a
    try:
        if not isinstance(x,str) or not isinstance(y,str):x,y=float(x),float(y)
    except ValueError:return None
    return {'==':x==y,'!=':x!=y,'<':x<y,'>':x>y,'<=':x<=y,'>=':x>=y}[t]
if FEST or OPT.get('drop') or OPT.get('dropre'):
    DR=re.compile(OPT.get('dropre','^$'));weg=set(i for i,P in enumerate(PARTS) if P['name'] in set(OPT.get('drop',[])) or set(P['groups'])&set(OPT.get('drop',[])) or DR.search(P['name']) or any(DR.search(g) for g in P['groups'] if g));tw=set();N2=[]
    for A in ANI:
        w=fe(A['if']) if A['t']=='select' and 'if' in A else None
        if w is False:weg|={i for i in A['o'] if i>=0};tw|={-1-i for i in A['o'] if i<0}
        elif w is None or A['t']!='select':N2.append(A)
    for A in N2:A['o']=[i for i in A['o'] if (i>=0 and i not in weg) or (i<0 and -1-i not in tw)]
    ANI[:]=[A for A in N2 if A['o']]
    for i in weg:PARTS[i]['V']=[]
    for i in tw:TEXTS[i]['x']='';TEXTS[i].pop('p',None)
    print('fest: weg',len(weg),'Teile',len(tw),'Texte')
# ---------- Objekte: unbewegte → 0, sonst eigene Nummer ----------
used=sorted({i for A in ANI for i in A['o'] if i>=0})
oid={i:k+1 for k,i in enumerate(used)}
DROP=set(OPT.get('drop',[]));SCR=OPT.get('screens',{})
groups={};OB=[{'n':'(fest)'}]
for i in used:
    P=PARTS[i];v=np.array([x[0] for x in P['V']]) if P['V'] else np.zeros((1,3));OB.append({'n':P['name'],**({'g':[g for g in P['groups'] if g and g!=P['name']]} if any(g and g!=P['name'] for g in P['groups']) else {}),'b':[round(float(x),5) for x in np.r_[v.min(0),v.max(0)]]})
scr={}
# Bildschirmflächen: Texturkoordinaten neu über die ganze Fläche legen (u nach rechts, v nach oben), Seitenverhältnis melden
if ID!='a320':
    for sk in sorted(set(SCR.values())):
        L=[P for P in PARTS if P['V'] and SCR.get(P['name'])==sk]
        if not L:print('Bildschirm fehlt',sk);continue
        n=sum(np.array(x[1]) for P in L for x in P['V']);n=n/np.linalg.norm(n);up=np.array([0,1.,0]) if abs(n[1])<0.93 else np.array([0,0,-1.]);r=np.cross(up,n);r/=np.linalg.norm(r);w=np.cross(n,r);Q=np.array([x[0] for P in L for x in P['V']]);U,W=Q@r,Q@w;u0,u1,w0,w1=U.min(),U.max(),W.min(),W.max()
        if not OPT.get('uvfest'):
         for P in L:P['V']=P['V'] if P.get('uvfest') else [(x[0],x[1],(float((np.dot(x[0],r)-u0)/(u1-u0)),float((np.dot(x[0],w)-w0)/(w1-w0))),x[3]) for x in P['V']]
        print('Bildschirm',sk,'Breite',round(u1-u0,4),'Höhe',round(w1-w0,4),'v',round((w1-w0)/(u1-u0),4),'Mitte',np.round(Q.mean(0),2),'n',np.round(n,2))
for i,P in enumerate(PARTS):
    if P['name'] in DROP or set(P['groups'])&DROP or not P['V']:continue
    for (mt,two),T in P['T'].items():
        m=P['mats'][mt];tr=m[10]>0.02 or 'transparent' in P['fx'] or bool(OPT.get('folien') and P['tex'] and re.search(OPT['folien'],P['tex']))
        if P['name'] in SCR:key=('scr:'+SCR[P['name']],0,0)
        else:key=(P['tex'],int(tr),int(two))
        G=groups.setdefault(key,dict(v=[],i=[],r=[]));b=len(G['v']);mp={}
        st=len(G['i'])
        for t in T:
            for a in t:
                if a not in mp:mp[a]=len(G['v']);x=P['V'][a];G['v'].append((*x[0],*x[1],*x[2],m[0],m[1],m[2],1-m[10],m[9],m[3],m[4],m[5],oid.get(i,0)))
                G['i'].append(mp[a])
        if oid.get(i,0):G['r'].append([oid[i],st//3,(len(G['i'])-st)//3])
bin_=b'';H=[]
for k,G in groups.items():
    v=np.array(G['v'],np.float32);x=np.array(G['i'],np.uint32);H.append(dict(tex=k[0],tr=k[1],two=k[2],nv=len(v),ni=len(x),o=len(bin_),r=G['r']));bin_+=v.tobytes()+x.tobytes()
from PIL import Image
for t in {h['tex'] for h in H}:
    f=texpath.get(t)
    if f and not f.lower().endswith(('.png','.jpg','.jpeg')):
        try:
            os.makedirs(f'{OUT}/tex',exist_ok=True);g=f'{OUT}/tex/{ID}_{t}.png';Image.open(f).save(g);texpath[t]=g
        except Exception as e:print('Textur',f,e)
os.makedirs(OUT,exist_ok=True);open(f'{OUT}/{ID}.raw.bin','wb').write(bin_)
json.dump(dict(groups=H,stride=17,tex={t:texpath[t] for t in {h['tex'] for h in H} if t in texpath}),open(f'{OUT}/{ID}.raw.json','w'))
for A in ANI:A['o']=[oid[i] if i>=0 else i for i in A['o']]
if OPT.get('motoren'):# Triebwerksnummern umrechnen (A330 aus dem A340-Cockpit)
    MO={int(k):v for k,v in OPT['motoren'].items()};PROPS[:]=[re.sub(r'engine(?:\[(\d)\])?/',lambda m:(lambda n:'engine/' if n==0 else f'engine[{n}]/')(MO[int(m[1] or 0)]),p) if 'engine' in p else p for p in PROPS]
if OPT.get('emis'):# Beschriftung nachts in einer eigenen Farbe statt Grün
    for A in ANI:
        if A['t']=='material' and A.get('e') and A['e'][1]>2*A['e'][0]:A['e']=[*OPT['emis'],1]
json.dump(dict(props=PROPS,obj=OB,ani=ANI,texts=TEXTS,lights=LIGHTS),open(f'{OUT}/{ID}.ani.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(FN,open(f'{OUT}/{ID}.fn.json','w'),ensure_ascii=False)
print(ID,'Teile',len(PARTS),'beweglich',len(used),'Anim',len(ANI),'Props',len(PROPS),'Skripte',len(FN),'Texte',len(TEXTS),'Lichter',len(LIGHTS));print([(h['tex'],h['tr'],h['two'],h['nv'],h['ni']//3) for h in H])
