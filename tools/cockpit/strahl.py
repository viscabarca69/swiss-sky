# strahl.py id "ox,oy,oz" "dx,dy,dz" …: nächste Fläche (Abstand, Punkt)
import json,sys,numpy as np
i=sys.argv[1];H=json.load(open(f'/home/claude/ck/{i}.raw.json'));b=open(f'/home/claude/ck/{i}.raw.bin','rb').read();O=np.array([float(q) for q in sys.argv[2].split(',')])
R=[]
for g in H['groups']:
    if g["tr"] and "-t" not in sys.argv:continue
    v=np.frombuffer(b,np.float32,g['nv']*17,g['o']).reshape(-1,17)[:,:3].astype(float);x=np.frombuffer(b,np.uint32,g['ni'],g['o']+g['nv']*68).reshape(-1,3);R.append((g['tex'],v[x]))
for d in [q for q in sys.argv[3:] if q!="-t"]:
    D=np.array([float(q) for q in d.split(',')]);D/=np.linalg.norm(D);be=(9e9,'')
    for t,T in R:
        e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0];p=np.cross(D,e2);de=(e1*p).sum(1);ok=abs(de)>1e-14;f=np.where(ok,1/np.where(ok,de,1),0);s=O-T[:,0];u=f*(s*p).sum(1);q=np.cross(s,e1);w=f*(q@D);t_=f*(e2*q).sum(1);k=ok&(u>=0)&(w>=0)&(u+w<=1)&(t_>1e-4)
        if k.any() and t_[k].min()<be[0]:be=(t_[k].min(),t)
    print(d,round(be[0],3),np.round(O+D*be[0],3),be[1])
