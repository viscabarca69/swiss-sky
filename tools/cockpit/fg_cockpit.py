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
def res(p,cur):
    p=p.strip()
    for a in ALIAS:
        if p.startswith('Aircraft/'+a+'/'):return os.path.join(ROOT,p[len('Aircraft/'+a)+1:])
    q=os.path.join(cur,p)
    if os.path.exists(q):return q
    q=os.path.join(ROOT,p)
    return q if os.path.exists(q) else None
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
        elif k=='texture':cur['tex']=q(s[8:])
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
def model(fn,M,sub,depth=0):
    if depth>6:return
    cur=os.path.dirname(fn)
    if fn.lower().endswith('.ac'):addac(fn,M,sub);return
    try:r=ET.fromstring(re.sub(r'<\?xml[^>]*\?>','',open(fn,encoding='utf-8-sig',errors='replace').read()).strip())
    except ET.ParseError as e:print('XML',fn,e);return
    inc=r.get('include')
    if inc:
        q=res(inc,cur)
        if q:
            b=ET.fromstring(re.sub(r'<\?xml[^>]*\?>','',open(q,encoding='utf-8-sig',errors='replace').read()).strip())
            for c in b:r.append(c)
    M=M@offs(r.find('offsets'));p=r.findtext('path');objs=[];s0=len(PARTS)
    if p:
        q=res(p,cur)
        if q:objs=addac(q,M,sub)
        else:print('fehlt',p,'in',fn)
    for m in r.findall('model'):
        q=res(m.findtext('path') or '',cur);n=(m.findtext('name') or '').strip()
        if n in OPT.get('skip',[]):continue
        if q:model(q,M@offs(m.find('offsets')),sub+([n] if n else []),depth+1)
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
def addac(fn,M,sub):
    mats,objs=loadac(fn);d=os.path.dirname(fn);N3=np.linalg.inv(M[:3,:3]).T
    for o in objs:
        V=np.c_[-o['v'][:,2],o['v'][:,1],o['v'][:,0]];V=(np.c_[V,np.ones(len(V))]@M.T)[:,:3]
        S=[s for s in o['s'] if (s[0]&15)==0 and len(s[2])>2]
        P=dict(name=o['name'],groups=o['groups']+sub,tex='',fx='')
        if o['tex']:
            q=res(o['tex'],d) or res(os.path.basename(o['tex']),d)
            if q:P['tex']=os.path.basename(q);texpath[P['tex']]=q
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
            for k in range(1,len(cs)-1):T.append((cs[0],cs[k],cs[k+1]))
        P['V']=VO;P['T']=TR;P['mats']=mats;P['lines']=[[V[a[0]] for a in s[2]] for s in o['s'] if (s[0]&15) in(1,2)] ;PARTS.append(P)
    return objs
model(res(XML,ROOT),I4,[])
# ---------- Objekte: unbewegte → 0, sonst eigene Nummer ----------
used=sorted({i for A in ANI for i in A['o'] if i>=0})
oid={i:k+1 for k,i in enumerate(used)}
DROP=set(OPT.get('drop',[]));SCR=OPT.get('screens',{})
groups={};OB=[{'n':'(fest)'}]
for i in used:
    P=PARTS[i];v=np.array([x[0] for x in P['V']]) if P['V'] else np.zeros((1,3));OB.append({'n':P['name'],'b':[round(float(x),5) for x in np.r_[v.min(0),v.max(0)]]})
scr={}
for i,P in enumerate(PARTS):
    if P['name'] in DROP or set(P['groups'])&DROP or not P['V']:continue
    for (mt,two),T in P['T'].items():
        m=P['mats'][mt];tr=m[10]>0.02 or 'transparent' in P['fx']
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
os.makedirs(OUT,exist_ok=True);open(f'{OUT}/{ID}.raw.bin','wb').write(bin_)
json.dump(dict(groups=H,stride=17,tex={t:texpath[t] for t in {h['tex'] for h in H} if t in texpath}),open(f'{OUT}/{ID}.raw.json','w'))
for A in ANI:A['o']=[oid[i] if i>=0 else i for i in A['o']]
json.dump(dict(props=PROPS,obj=OB,ani=ANI,texts=TEXTS,lights=LIGHTS),open(f'{OUT}/{ID}.ani.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(FN,open(f'{OUT}/{ID}.fn.json','w'),ensure_ascii=False)
print(ID,'Teile',len(PARTS),'beweglich',len(used),'Anim',len(ANI),'Props',len(PROPS),'Skripte',len(FN),'Texte',len(TEXTS),'Lichter',len(LIGHTS));print([(h['tex'],h['tr'],h['two'],h['nv'],h['ni']//3) for h in H])
