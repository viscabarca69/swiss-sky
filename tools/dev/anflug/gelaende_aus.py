import json,sys,collections
for f in sys.argv[1:]:
    D=json.load(open(f));print('==',f,len(D))
    for e in [d for d in D if 'err' in d][:3]:print(e)
    for pid in sorted({d.get('pid') for d in D if 'L' in d}):
        for alt in ['tal','mid','high']:
            R=[d for d in D if d.get('pid')==pid and d.get('alt')==alt];V=[d for d in R if 'L' in d and not d.get('refused')]
            if not R:continue
            print(pid,alt,'n',len(R),'| abgelehnt',len(R)-len(V),'| unter Boden',sum(d['c']<0 for d in V),'<60m',sum(d['c']<60 for d in V),'unsafe',sum(d['un'] for d in V),'| Kreise',sum(d['orb']>0 for d in V),'n>=3',sum(d['orb']>2 for d in V),'| vex>120',sum(d['vex']>120 for d in V),'| L/dir med %.2f'%sorted(d['L']/d['dir'] for d in V)[len(V)//2],'ms med/max',sorted(d['ms'] for d in R)[len(R)//2],max(d['ms'] for d in R))
