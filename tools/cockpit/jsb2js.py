#!/usr/bin/env python3
# JSBSim-Systeme und FlightGear-Regeln (XML) → JavaScript (16.0). Aufruf: python3 -I tools/jsb2js.py aus.js Anfangswerte.xml,… datei.xml …
# Jede Komponente wird eine Anweisung auf Knoten n[i].v; Filter mit Gedächtnis nutzen kleine Helfer (js/nasalrt.js: SYS)
import sys,re,json,xml.etree.ElementTree as ET
OUT=sys.argv[1];INIT=[x for x in sys.argv[2].split(',') if x];FILES=sys.argv[3:]
PN=[];PI={};ST=[0];WR=set();RD=set()
def parse(f):return ET.fromstring(re.sub(r'<\?xml[^>]*\?>','',open(f,encoding='utf-8-sig',errors='replace').read()).strip())
JS=[True]
def norm(p):
    p=p.strip();ab=p.startswith('/')
    p=re.sub(r'\[0\]','',p).strip('/')
    return p if ab or not JS[0] else 'fdm/jsbsim/'+p
def pid(p):
    p=norm(p)
    if p not in PI:PI[p]=len(PN);PN.append(p)
    return PI[p]
num=lambda s:re.fullmatch(r'[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?',s.strip())
def N(s):
    f=float(s);return repr(int(f)) if f==int(f) and abs(f)<1e15 else repr(f)
def rd(p):
    i=pid(p);RD.add(i);return f'n[{i}].v'
def V(s):
    s=(s or '0').strip()
    if num(s):return N(s) if not s.startswith('-') else '('+N(s)+')'
    if s.startswith('-'):return '(-'+rd(s[1:])+')'
    return rd(s)
OPS={'eq':'==','ne':'!=','lt':'<','le':'<=','gt':'>','ge':'>=','==':'==','!=':'!=','<':'<','<=':'<=','>':'>','>=':'>=','EQ':'==','NE':'!=','GE':'>=','GT':'>','LT':'<','LE':'<='}
def test(t):
    j=' && ' if (t.get('logic') or 'AND').upper()=='AND' else ' || ';o=[]
    txt=[t.text or '']+[c.tail or '' for c in t]
    for l in '\n'.join(txt).split('\n'):
        w=l.split()
        if len(w)>=3 and w[1] in OPS:o.append(f'{V(w[0])}{OPS[w[1]]}{V(w[2])}')
        elif len(w):print('TEST?',w)
    for c in t:
        if c.tag=='test':o.append('('+test(c)+')')
    return j.join(o) or 'false'
def tbl(t):
    iv=t.findall('independentVar');d=t.find('tableData')
    tds=t.findall('tableData')
    rows=[[float(x) for x in l.split('<')[0].split()] for l in (tds[0].text or '').strip().split('\n') if l.split()]
    if len(tds)>1 and tds[0].get('breakPoint') is not None:
        look={v.get('lookup'):v.text for v in iv};B=[]
        for q in tds:
            r=[[float(x) for x in l.split()] for l in (q.text or '').strip().split('\n') if l.split()];B.append([float(q.get('breakPoint')),r[0] if len(r[0])<len(r[1]) else r[0][1:],[a[0] for a in r[1:]],[a[1:] for a in r[1:]]])
        return f'T3({json.dumps(B,separators=(",",":"))},{V(look["row"])},{V(look["column"])},{V(look["table"])})'
    if len(iv)>1:
        look={v.get('lookup'):v.text for v in iv};h=rows[0];h=h if len(h)<len(rows[1]) else h[1:]
        return f'T2({json.dumps([h,[a[0] for a in rows[1:]],[a[1:] for a in rows[1:]]],separators=(",",":"))},{V(look["row"])},{V(look["column"])})'
    if iv:x=V(iv[0].text)
    else:x='0'
    return f'T1({json.dumps([[a[0] for a in rows],[a[1] for a in rows]],separators=(",",":"))},{x})'
def F(e):
    k=e.tag;c=[x for x in e if x.tag not in('description','documentation')]
    if k in('property','p'):return V(e.text)
    if k in('value','v'):return V(e.text)
    if k=='table':return tbl(e)
    a=[F(x) for x in c]
    if k in('function',):return a[0] if a else '0'
    if k=='sum':return '('+'+'.join(a)+')'
    if k in('difference','dif'):return '('+'-'.join(a)+')'
    if k in('product','prod'):return '('+'*'.join(a)+')'
    if k in('quotient','div'):return f'Q({a[0]},{a[1]})'
    if k=='ifthen':return f'({a[0]}?{a[1]}:{a[2]})'
    if k in OPS or k=='nq':return f'({a[0]}{OPS.get(k,"!=")}{a[1]}?1:0)'
    if k in('and','or'):return '(('+(' && ' if k=='and' else ' || ').join(a)+')?1:0)'
    if k=='not':return f'({a[0]}?0:1)'
    if k in('max','min','abs','floor','ceil','sqrt','cos','sin','tan','acos','asin','atan','exp','log10','log2'):return f'Math.{k}({",".join(a)})'
    if k=='ln':return f'Math.log({a[0]})'
    if k=='atan2':return f'Math.atan2({a[0]},{a[1]})'
    if k=='pow':return f'Math.pow({a[0]},{a[1]})'
    if k=='toradians':return f'({a[0]}*0.017453292519943295)'
    if k=='todegrees':return f'({a[0]}*57.29577951308232)'
    if k=='mod':return f'({a[0]}%{a[1]})'
    if k=='fraction':return f'FR({a[0]})'
    if k=='integer':return f'Math.trunc({a[0]})'
    if k=='switch':return f'([{",".join(a[1:])}][{a[0]}|0]??0)'
    if k=='interpolate1d':return f'I1([{",".join(a)}])'
    print('F?',k);return '0'
CL={}
def comp(c,ch):
    k=c.tag;nm=c.get('name')
    if k in('description','documentation','property'):return ''
    if not nm:print('ohne Name',k);return ''
    pn=nm.strip()
    if '/' not in pn:pn='fcs/'+pn.lower().replace(' ','-')
    i=pid(pn);WR.add(i);O=[i]
    for o in c.findall('output'):
        if o.text:q=pid(o.text.strip());WR.add(q);O.append(q)
    s=ST[0];tail=''
    cl=c.find('clipto')
    wrap=(lambda x:f'C({x},{V(cl.findtext("min"))},{V(cl.findtext("max"))})') if cl is not None and cl.find('min') is not None and cl.find('max') is not None else (lambda x:x)
    inp=[V(x.text) for x in c.findall('input')]
    asg=lambda x:'='.join(f'n[{o}].v' for o in O)+'='+x+';'
    if k=='switch':
        d=c.find('default');d=d if d is not None else c.find('defualt');x=V(d.get('value')) if d is not None else '0'
        e=''
        for t in c.findall('test'):e+=f'{test(t)}?{V(t.get("value"))}:'
        return asg(wrap('('+e+x+')'))
    if k=='fcs_function':
        x=F(c.find('function'))
        if inp:x=f'({x}*{inp[0]})'
        return asg(wrap(x))
    if k=='pure_gain':return asg(wrap(f'{inp[0]}*{V(c.findtext("gain") or "1")}'))
    if k=='scheduled_gain':g=c.findtext('gain');return asg(wrap(f'{inp[0]}*{tbl(c.find("table"))}'+(f'*{V(g)}' if g else '')))
    if k=='summer':b=c.findtext('bias');return asg(wrap('+'.join(inp)+(f'+{V(b)}' if b else '')))
    if k=='aerosurface_scale':
        D=c.find('domain');R=c.find('range');g=c.findtext('gain');d=[V(D.findtext('min')),V(D.findtext('max'))] if D is not None else ['-1','1']
        return asg(f'AS({inp[0]},{d[0]},{d[1]},{V(R.findtext("min"))},{V(R.findtext("max"))})'+(f'*{V(g)}' if g else ''))
    ST[0]+=1;S=f's[{s}]'
    if k=='lag_filter':return asg(wrap(f'LF({S},{inp[0]},{V(c.findtext("c1"))},dt)'))
    if k=='washout_filter':return asg(wrap(f'WF({S},{inp[0]},{V(c.findtext("c1"))},dt)'))
    if k=='lead_lag_filter':return asg(wrap(f'LL({S},{inp[0]},{",".join(V(c.findtext("c%d"%q)) for q in (1,2,3,4))},dt)'))
    if k=='integrator':return asg(wrap(f'IG({S},{inp[0]},{V(c.findtext("c1") or "1")},{V(c.findtext("trigger"))},dt)'))
    if k=='actuator':
        up=dn='0'
        for r in c.findall('rate_limit'):
            if r.get('sense','')[:3]!='dec':up=V(r.text)
            if r.get('sense','')[:3]!='inc':dn=V(r.text)
        lag=c.findtext('lag');return asg(wrap(f'AC({S},{inp[0]},{up},{dn},{V(lag) if lag else 0},dt)'))
    if k=='kinematic':
        P=[(float(x.findtext('position')),float(x.findtext('time'))) for x in c.iter('setting')];return asg(f'KI({S},{inp[0]},{json.dumps(P)},dt)')
    if k=='sensor':return asg(inp[0]) if not (q:=c.find('quantization')) is not None else asg(inp[0])+(lambda z:(WR.add(z),f'n[{z}].v=QZ({inp[0]},{q.findtext("bits")},{q.findtext("min")},{q.findtext("max")});')[1])(pid(q.get('name')))
    if k=='pid':
        ki=c.find('ki');tr=c.findtext('trigger');return asg(wrap(f'PI({S},{inp[0]},{V(c.findtext("kp"))},{V(ki.text) if ki is not None else 0},{V(c.findtext("kd"))},{V(tr) if tr else 0},dt)'))
    print('Komponente?',k);return ''
# --- FG-Regeln ---
def cnd(e):
    k=e.tag
    if k=='property':return f'({V(e.text)}?1:0)'
    if k=='value':return V(e.text)
    if k=='expression':return X(e[0])
    a=[cnd(x) for x in e]
    if k in('and','or','condition'):return '('+(' || ' if k=='or' else ' && ').join(a)+')'
    if k=='not':return '(!'+a[0]+')'
    m={'equals':'==','greater-than':'>','less-than':'<','greater-than-equals':'>=','less-than-equals':'<=','not-equals':'!='}.get(k)
    if m:
        b=[(V(x.text) if x.tag=='property' and not (x.text or '').strip().startswith('"') else (V(x.text) if num((x.text or '').strip()) else ('true' if (x.text or '').strip()=='true' else 'false' if (x.text or '').strip()=='false' else json.dumps((x.text or '').strip()))) if x.tag=='value' else cnd(x)) for x in e];return f'({b[0]}{m}{b[1]})'
    print('Bedingung?',k);return 'false'
def X(e):
    k=e.tag
    if k in('property','value'):return V(e.text)
    if k=='expression':return X(e[0])
    if k=='table':
        q=[x for x in e if x.tag!='entry'];r=[[float(x.findtext('ind')),float(x.findtext('dep'))] for x in e.findall('entry')];return f'T1({json.dumps([[a[0] for a in r],[a[1] for a in r]],separators=(",",":"))},{X(q[0])})'
    if k in('deg2rad',):return f'({X(e[0])}*0.017453292519943295)'
    if k in('rad2deg',):return f'({X(e[0])}*57.29577951308232)'
    if k=='sqr':return f'Math.pow({X(e[0])},2)'
    a=[X(x) for x in e]
    if k in('sum',):return '('+'+'.join(a)+')'
    if k in('difference','dif'):return '('+'-'.join(a)+')'
    if k in('product','prod'):return '('+'*'.join(a)+')'
    if k=='div':return f'Q({a[0]},{a[1]})'
    if k in('abs','floor','ceil','min','max','cos','sin','sqrt','pow','atan2','acos','asin','tan'):return f'Math.{k}({",".join(a)})'
    if k in('mod',):return f'({a[0]}%{a[1]})'
    print('Ausdruck?',k);return '0'
def inpv(L):
    o=''
    for e in L:
        if e.find('condition') is not None:cq=cnd(e.find('condition'))
        else:cq=None
        r=[x for x in e if x.tag not in('condition','scale','offset','min','max','abs')]
        x=X(r[0]) if r else V(e.text)
        if e.find('scale') is not None:x=f'{x}*{V(e.findtext("scale")) if len(e.find("scale"))==0 else inpv([e.find("scale")])}'
        if e.find('offset') is not None:x=f'({x}+{V(e.findtext("offset")) if len(e.find("offset"))==0 else inpv([e.find("offset")])})'
        if cq:o+=f'{cq}?{x}:'
        else:return '('+o+x+')'
    return '('+o+'0)'
def rule(c):
    k=c.tag;out=[]
    for o in c.findall('output'):
        P=o.findall('property') or [o]
        for q in P:
            if (q.text or '').strip():
                z=pid(q.text.strip());WR.add(z);out.append(z)
    if not out:return ''
    asg=lambda x:'='.join(f'n[{o}].v' for o in out)+'='+x+';'
    t=(c.findtext('type') or '').strip()
    if k=='logic':
        i=c.find('input');i=i[0] if len(i) else i;return asg(f'{cnd(i)}?1:0')
    ST[0]+=1;S=f's[{ST[0]-1}]'
    if k=='flipflop':
        g=lambda q:(lambda e:'false' if e is None else (cnd(e[0]) if len(e) else f'({V(e.text)}?1:0)'))(c.find(q))
        s,r=g('S'),g('R')
        if t=='monostable':
            tm=c.find('time');return asg(f'MO({S},{s},{r},{inpv([tm])},dt)')
        return asg(f'FF({S},{s},{r},{1 if t=="SR" else 0},{json.dumps(t)})')
    x=inpv(c.findall('input'));ref=c.findall('reference');g=c.find('gain')
    if ref:x=f'({x}-{inpv(ref)})'
    if g is not None:gg=inpv([g]) if len(g) else V(g.text);
    else:gg='1'
    mn,mx=c.find('min'),c.find('max')
    if mn is None and mx is None:
        W=lambda x:x
    else:W=lambda x:f'C({x},{inpv([mn]) if mn is not None else "-1e30"},{inpv([mx]) if mx is not None else "1e30"})'
    en=c.find('enable');pre=''
    if en is not None and en.find('condition') is not None:pre=f'if({cnd(en.find("condition"))})'
    tf=c.find('filter-time');tf=(inpv([tf]) if len(tf) else V(tf.text)) if tf is not None else '0'
    if k=='predict-simple':return pre+asg(f'PR({S},{x},{V(c.findtext("seconds") or "0")},{V(c.findtext("filter-gain") or "0")},dt)')
    if k=='pi-simple-controller':
        cf=c.find('config');return pre+asg(f'PS({S},{x},{V(cf.findtext("Kp") or "0")},{V(cf.findtext("Ki") or "0")},{V(cf.findtext("min") or cf.findtext("u_min") or "-1")},{V(cf.findtext("max") or cf.findtext("u_max") or "1")},dt)')
    if t in('gain','reciprocal'):return pre+asg(W(f'{x}*{gg}' if t=='gain' else f'Q({gg},{x})'))
    if t in('exponential','double-exponential','moving-average'):return pre+asg(W(f'EX({S},{x}*{gg},{tf},dt)'))
    if t=='noise-spike':return pre+asg(W(f'NS({S},{x}*{gg},{V(c.findtext("max-rate-of-change") or "0")},dt)'))
    if t=='derivative':return pre+asg(W(f'DV({S},{x}*{gg},{tf},dt)'))
    if t=='integrator':return pre+asg(W(f'IG({S},{x}*{gg},1,0,dt)'))
    print('Regel?',k,t);return ''
ini={}
CH=[]
for f in FILES:
    r=parse(f)
    if r.tag=='system':
        JS[0]=True
        for p in r.iter('property'):
            if p.get('value') is not None and p.text:ini.setdefault(norm(p.text),float(p.get('value')))
        for ch in r.iter('channel'):
            b=[comp(c,ch) for c in ch];b=[x for x in b if x];ex=ch.get('execute');e=int(ch.get('execrate') or 1);CH.append((ch.get('name') or '',2 if e>8 else 1,rd(ex) if ex else '',b))
    else:
        JS[0]=False;b=[rule(c) for c in r];CH.append((f.split('/')[-1],1,'',[x for x in b if x]))
# Anfangswerte aus dem Flugzeug-XML
def walk(e,p,I):
    cnt={}
    for c in e:
        t=c.tag
        if t in('sim','nasal','PropertyList') and p=='' and t!='sim':continue
        k=int(c.get('n')) if c.get('n') else cnt.get(t,0);cnt[t]=k+1
        q=p+'/'+t+(f'[{k}]' if k else '')
        if len(c):walk(c,q,I)
        elif c.text and c.text.strip():
            v=c.text.strip()
            if num(v):v=float(v);v=int(v) if v==int(v) else v
            elif v in('true','false'):v=v=='true'
            I[q.strip('/')]=v
        elif c.get('type')=='bool':I.setdefault(q.strip('/'),False)
JS[0]=False
for f in INIT:
    I={};walk(parse(f),'',I)
    for k,v in I.items():
        if k.startswith('sim/') and not k.startswith('sim/model/door'):continue
        if k.startswith(('nasal','input/','instrumentation/efis','payload','rotors')) and not k.startswith('instrumentation/efis'):continue
        ini[re.sub(r'\[0\]','',k)]=v
js='// erzeugt mit tools/jsb2js.py aus den JSBSim-Systemen des A320-family-Projekts (GPL v2, siehe LICENSE-FLIGHTGEAR.txt)\n'
js+='export const PN='+json.dumps(PN,separators=(',',':'))+';\nexport const INI='+json.dumps(ini,separators=(',',':'),ensure_ascii=False)+';\nexport const NS='+str(ST[0])+';\n'
js+='export function make(n,s,{T1,T2,T3,Q,C,AS,LF,WF,LL,IG,AC,KI,QZ,PI,PR,PS,EX,NS,DV,MO,FF,I1,FR}){return[\n'
for nm,e,ex,b in CH:js+=f'[{e},dt=>{{{"if(!"+ex+")return;" if ex else ""}\n'+'\n'.join(b)+f'\n}},{json.dumps(nm)}],\n'
js+='];}\n'
open(OUT,'w').write(js)
fr=[PN[i] for i in sorted(RD-WR)]
open(OUT+'.offen.txt','w').write('\n'.join(p+('' if p not in ini else '   = '+str(ini[p])) for p in fr))
print(len(PN),'Eigenschaften',sum(len(c[3]) for c in CH),'Komponenten',len(ini),'Anfangswerte, nicht gespeist',len([p for p in fr if p not in ini]),'von',len(fr),'Grösse',len(js))
