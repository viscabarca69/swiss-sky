# AC3D-Parser: Objekte mit Welt-Positionen (loc kumuliert), Flächen trianguliert, UV je Ecke
import sys
def parse(path):
    L=open(path,errors='replace').read().split('\n');i=0;out=[];mats=[]
    def obj(parent_loc):
        nonlocal i
        hdr=L[i];i+=1;o={'name':None,'loc':[0,0,0],'v':[],'tri':[],'tex':None,'crease':30.0}
        while i<len(L):
            l=L[i];t=l.split()
            if not t:i+=1;continue
            k=t[0]
            if k=='name':o['name']=l[5:].strip().strip('"');i+=1
            elif k=='loc':o['loc']=list(map(float,t[1:4]));i+=1
            elif k=='texture':o['tex']=t[1].strip('"');i+=1
            elif k=='crease':o['crease']=float(t[1]);i+=1
            elif k=='numvert':
                n=int(t[1]);i+=1;wl=[parent_loc[j]+o['loc'][j] for j in range(3)]
                o['v']=[[float(a)+wl[j] for j,a in enumerate(L[i+q].split()[:3])] for q in range(n)];i+=n
            elif k=='numsurf':
                n=int(t[1]);i+=1
                for _ in range(n):
                    flags=int(L[i].split()[1],16);i+=1;mat=0
                    if L[i].startswith('mat'):mat=int(L[i].split()[1]);i+=1
                    r=int(L[i].split()[1]);i+=1;refs=[]
                    for q in range(r):
                        a=L[i+q].split();refs.append((int(a[0]),float(a[1]),float(a[2])))
                    i+=r
                    if (flags&0xF)!=0:continue  # nur Polygone (keine Linien)
                    for q in range(1,r-1):o['tri'].append((refs[0],refs[q],refs[q+1],mat,flags))
            elif k=='kids':
                n=int(t[1]);i+=1;wl=[parent_loc[j]+o['loc'][j] for j in range(3)]
                for _ in range(n):obj(wl)
                break
            else:i+=1
        out.append(o)
    while i<len(L):
        if L[i].startswith('MATERIAL'):mats.append(L[i]);i+=1
        elif L[i].startswith('OBJECT'):obj([0,0,0])
        else:i+=1
    return out,mats
if __name__=='__main__':
    O,M=parse(sys.argv[1])
    for o in O:
        if o['tri']:print(o['name'],len(o['v']),len(o['tri']),o['tex'])
    print('tris',sum(len(o['tri']) for o in O))
