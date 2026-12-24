import json,sys,re
T=json.load(open(f'/home/claude/ck/{sys.argv[1]}.teile.json'));rx=re.compile(sys.argv[2]) if sys.argv[2]!='-' else None;B=[float(q) for q in sys.argv[3].split(',')] if len(sys.argv)>3 else None
for n,g,t,a,b in T:
    if rx and not (rx.search(n) or any(rx.search(q) for q in g)):continue
    c=[(x+y)/2 for x,y in zip(a,b)]
    if B and not all(abs(c[i]-B[i])<B[3+i] for i in range(3)):continue
    print(n,'<'+'/'.join(g)[-40:],t,[round(q,2) for q in c],[round(y-x,3) for x,y in zip(a,b)])
