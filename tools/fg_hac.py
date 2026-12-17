# AC3D mit Hierarchie: jedes Netz mit Pfad der Gruppennamen
def parse(path):
    L=open(path,errors='replace').read().split('\n');i=0;out=[];mats=[]
    def obj(pl,pn):
        nonlocal i
        i+=1;o={'name':None,'v':[],'tri':[],'tex':None,'crease':30.0};loc=[0,0,0]
        while i<len(L):
            l=L[i];t=l.split()
            if not t:i+=1;continue
            k=t[0]
            if k=='name':o['name']=l[5:].strip().strip('"');i+=1
            elif k=='data':n=int(t[1]);i+=1; i+=max(1,L[i].count('\n')+1)
            elif k=='loc':loc=list(map(float,t[1:4]));i+=1
            elif k=='texture':o['tex']=t[1].strip('"');i+=1
            elif k=='crease':o['crease']=float(t[1]);i+=1
            elif k=='numvert':
                n=int(t[1]);i+=1;w=[pl[j]+loc[j] for j in range(3)]
                o['v']=[[float(a)+w[j] for j,a in enumerate(L[i+q].split()[:3])] for q in range(n)];i+=n
            elif k=='numsurf':
                n=int(t[1]);i+=1
                for _ in range(n):
                    fl=int(L[i].split()[1],16);i+=1;mat=0
                    if L[i].startswith('mat'):mat=int(L[i].split()[1]);i+=1
                    r=int(L[i].split()[1]);i+=1;refs=[(int(a[0]),float(a[1]),float(a[2])) for a in (L[i+q].split() for q in range(r))];i+=r
                    if fl&0xF:continue
                    for q in range(1,r-1):o['tri'].append((refs[0],refs[q],refs[q+1],mat,fl))
            elif k=='kids':
                n=int(t[1]);i+=1;w=[pl[j]+loc[j] for j in range(3)];o['path']=pn+[o['name']]
                for _ in range(n):obj(w,o['path'])
                break
            else:i+=1
        out.append(o)
    while i<len(L):
        if L[i].startswith('MATERIAL'):mats.append(L[i]);i+=1
        elif L[i].startswith('OBJECT'):obj([0,0,0],[])
        else:i+=1
    return out,mats
if __name__=='__main__':
    import sys,re
    for f in sys.argv[2:]:
        O,M=parse(f);print('##',f);tot=0
        for o in O:
            p='/'.join(str(x) for x in o['path'][0:])
            if not o['tri'] or not re.search(sys.argv[1],p,re.I):continue
            V=o['v'];b=[[round(min(v[k] for v in V),2),round(max(v[k] for v in V),2)] for k in range(3)];tot+=len(o['tri'])
            print('  ',p,len(o['tri']),o['tex'],b,sorted(set(t[3] for t in o['tri'])))
        print('  summe',tot)
