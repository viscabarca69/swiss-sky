import json,sys,re
i=sys.argv[1];rx=re.compile(sys.argv[2]) if len(sys.argv)>2 else None
A=json.load(open(f'/home/claude/ck/{i}.ani.json'));P=A['props'];O=A['obj'];FN=json.load(open(f'/home/claude/ck/{i}.fn.json'))
def c(x):
    if isinstance(x,list):return ('P:'+P[x[1]]) if len(x)==2 and x[0]=='p' else [c(y) for y in x]
    return x
def b(q):return {k:(P[v] if k in('p','p2') else FN[v][:60] if k=='f' else c(v)) for k,v in q.items() if k!='c'}
seen={}
for a in A['ani']:
    s=json.dumps({k:(P[v] if k=='p' else [O[o]['n'] for o in [q for q in v if q>0][:3]] if k=='o' else c(v) if k in('if',) else [{'d':[b(y) for y in x['d']],'b':x['b']} for x in v] if k=='act' else [b(y) for y in v] if k in('inc','dec','cw','ccw','rel') else v) for k,v in a.items() if k not in('c',)},ensure_ascii=False)
    if rx and not rx.search(s):continue
    s=re.sub(r'"(t|o|p|a|f)":',r'\1:',s).replace('"','');
    if s in seen:continue
    seen[s]=1;print(s[:int(sys.argv[3]) if len(sys.argv)>3 else 330])
for k,t in enumerate(A['texts']):
    s=json.dumps({**{q:v for q,v in t.items() if q not in('m','ifs')},'p':P[t['p']] if 'p' in t else None})
    if not rx or rx.search(s):print('TEXT',k,s[:200])
