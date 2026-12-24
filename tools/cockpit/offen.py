# welche Eigenschaften braucht das Cockpit, die ck_basis nicht liefert?  offen.py id
import json,sys,re
i=sys.argv[1];A=json.load(open(f'/home/claude/ck/{i}.ani.json'));P=A['props'];src=open('/home/claude/swiss-sky/js/ck_basis.js').read()
kn=set(re.findall(r"'([a-z\-]+(?:/[\w\-\[\]]+)+)'",src));rx=re.compile(r"^(engines/engine(\[\d\])?/(n1|n2|rpm|running|cranking|egt-degc|egt-degf|egt_degf|itt|itt_degf|cht-degf|oil-temperature-degf|oil-temperature-degc|oiltempc|oil-pressure-psi|fuel-flow_pph|fuel-flow-gph|fuel-flow-pph|torque-ftlb|mp-osi|mp-inhg|epr|fuel-px-norm)|gear/gear|instrumentation/(altimeter|airspeed-indicator|attitude-indicator|nav|heading-indicator)(\[1\])?/(indicated|setting|pressure|true|heading|gs|has|in-range|nav|to-flag|from|data|internal)|consumables/fuel/tank|systems/electrical/outputs/)")
R={};W={}
def co(x,o):
    if isinstance(x,list):
        if len(x)==2 and x[0]=='p' and isinstance(x[1],int):o.append(x[1])
        else:
            for y in x:co(y,o)
for a in A['ani']:
    n='/'.join(A['obj'][o]['n'] for o in [q for q in a.get('o',[]) if q>0][:2]);r=[]
    if 'p' in a:r.append(a['p'])
    co(a.get('if',[]),r)
    if a['t']=='texmultiple':
        for q in a['tm']:
            if 'p' in q:r.append(q['p'])
    for p in r:R.setdefault(P[p],[]).append(n+':'+a['t'][:4]+(':'+json.dumps([a[k] for k in('i','f') if k in a][:1])[:46] if any(k in a for k in('i','f')) else ''))
    for b in a.get('act',[]):
        for q in b['d']:
            if 'p' in q:W.setdefault(P[q['p']],n)
for t in A['texts']:
    if 'p' in t:R.setdefault(P[t['p']],[]).append('TEXT '+t['name']+' '+str(t.get('fmt',t.get('x','')))[:12])
for p in sorted(R):
    if p in kn or rx.match(p) or p in src:continue
    print(p,'*' if p in W else '',' | '.join(R[p][:2])[:150])
