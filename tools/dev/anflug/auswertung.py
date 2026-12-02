import json,statistics as st,collections,sys
R=[r for r in json.load(open(sys.argv[1])) if 'ms' in r];ms=sorted(r['ms'] for r in R)
def bad(r):
  jet=r['pid']=='l32n';o=[]
  if r['maxD']>(0.085 if jet else 0.10)+0.005:o.append('steilSinken')
  if r['maxC']>r['gc']*1.3:o.append('steilSteigen')
  if r['unsafe']:o.append('unsicher')
  return o
c=collections.Counter(k for r in R for k in (bad(r) or ['ok']))
print(len(R),dict(c),'ms median',st.median(ms),'p90',ms[int(len(ms)*0.9)],'p99',ms[int(len(ms)*0.99)],'max',ms[-1])
big=[r for r in R if 'steilSinken' in bad(r)]
print(collections.Counter(r['icao'] for r in big).most_common(12))
print(collections.Counter((r['pid'],r['alt'],r['dk']) for r in big).most_common(12))
big2=[r for r in R if 'steilSinken' in bad(r) and r['icao'] in ('LSZH','LSGG','LSZB','LSZA','LSZR','LSZG','LSFB')]
print('grosse Plätze steil:',len(big2),'von',sum(1 for r in R if r['icao'] in ('LSZH','LSGG','LSZB','LSZA','LSZR','LSZG','LSFB')))
