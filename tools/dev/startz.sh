cd /home/claude/tw; for q in $1; do IFS=: read p c z <<< "$q"; ZT=200 ./re.sh "$(sed "s/@P/$p/;s/@C/$c/;s/@Z/$z/" /tmp/start.js)" > /tmp/start_$p$c.json; python3 - $p $c <<'P'
import json,sys,numpy as np
try:d=json.load(open(f'/tmp/start_{sys.argv[1]}{sys.argv[2]}.json'))
except Exception as e:print(sys.argv[1],open(f'/tmp/start_{sys.argv[1]}{sys.argv[2]}.json').read()[:200]);sys.exit()
R=np.array(d['R']);t=R[:,0]-d['lo'];g=lambda s,c:np.interp(s,t,R[:,c]);r=np.gradient(R[:,2],R[:,0])
print(d['id'],'Vr',d['Vr'],'rot',d['rot'],'ab',d['lo'],'| Neigung 0/2/4/8/12 s',*['%.1f'%g(s,2) for s in(0,2,4,8,12)],'| kt',*['%.0f'%g(s,1) for s in(0,4,8,12)],'| ft/min 4/8/12',*['%.0f'%(g(s,4)*197) for s in(4,8,12)],'| °/s max %.1f min %.1f'%(r.max(),r[t>0].min()),'| Höhe 12 s %.0f m'%g(12,3))
P
done; echo FERTIG
