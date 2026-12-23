#!/usr/bin/env python3
"""PC-6 Porter und Ju 52 aus FlightGear (GPL v2) → js/pc12fg.js (PC6FG, JU52FG).
   python3 -I tools/fg_oldtimer.py <ordner mit PC-6 und ju52> <acl.py-ordner>
   Spielkoordinaten: X rechts, Y oben, Z hinten; Positionen 16 Bit, UV 16 Bit, je Teil ein Netz."""
import sys,os,json,base64,struct,io,re
src=sys.argv[1];sys.path.insert(0,sys.argv[2])
import acl
from PIL import Image
def uvload(fn):
    # wie acl.load, aber mit UV je Ecke
    L=open(fn,encoding='latin1').read().split('\n');out={};name=None;i=0
    while i<len(L):
        t=L[i].split();i+=1
        if not t: continue
        if t[0]=='OBJECT': name=None;cur=[]
        elif t[0]=='data': i+=1
        elif t[0]=='name': name=L[i-1][5:].strip().strip('"');out[name]=cur
        elif t[0]=='numvert':
            n=int(t[1])
            while n:
                if L[i].split(): n-=1
                i+=1
        elif t[0]=='refs':
            r=[];
            while len(r)<int(t[1]):
                q=L[i].split();i+=1
                if q: r.append((float(q[1]),float(q[2])))
            cur.append(r)
    return out
CFG={
 'PC6FG':{'f':['PC-6/Models/porter.ac'],'skin':r'^(fuselage|vstab|wing\.[LR]|saumon\.[LR]|hstab\.[LR]|rearhatch|pdoor\.[LR]_0|slidedoor_0|swingdoor\.[FR]_0|trapdoor\.[LR]|tail\.gardeboue|hauban\.[LR])$',
   'metal':r'^(vstrut\..*|damper.*|tailassy.*|tail_amorto|marche_pieds.*)$','ex':r'^echappement$','rubber':r'^(fairing\.[LR])$','glass':r'^(rearwindows|frontglass|pdoorglass\.[LR]|slidedoorglass|[fr]swingdoorglass)$',
   'move':{'aileron.L':'ailL','aileron.R':'ailR','flap.L':'flapL','flap.R':'flapR','elevator.L':'elevL','elevator.R':'elevR','rudder':'rud'}},
 'JU52FG':{'f':['ju52/Models/ju52.ac','ju52/Models/interiour.ac'],'skin':r'^(fuselage|vstab|hstab\.[LR]|wing[01]\.[LR]|cabinroof(\.001)?|enginecover|leftdoor|rightdoor|rear\.door[12]|rear\.windows|roofhatch|guncover|(left|right)gear[12]|wheelcover\.[LR]|cowling\.[LR]|cowlmid|tailgear[12]|mast)$',
   'metal':r'^(bmw132\..*)$','eng':r'^(B132.*|midfliter)$','ex':r'^exhaust.*$','glass':r'^(cabin\.glass|cabinroof\.glass|windows|frontwindows|rear\.wglass|rightdoorglass|leftdoorglass)$',
   'move':{'aileron.L':'ailL','aileron.R':'ailR','flap.L':'flapL','flap.R':'flapR','elevator.L':'elevL','elevator.R':'elevR','rudder':'rud'}}}
b64=lambda b:base64.b64encode(b).decode()
OUT=[]
for var,C in CFG.items():
    G={};seen=set()
    for f in C['f']:
        fn=os.path.join(src,f);m,o=acl.load(fn);U=uvload(fn)
        for x in o:
            n=x['name'];k=C['move'].get(n)
            if n in seen and f!=C['f'][0]: continue
            if k is None:
                for q in('skin','metal','ex','rubber','glass','eng','tyre'):
                    if q in C and re.match(C[q],n): k=q;break
            if k is None or not x['v']: continue
            seen.add(n);uv=U[n];g=G.setdefault(k,{'v':[],'u':[],'i':[],'d':{}})
            for s,(fl,mt,r) in enumerate(x['s']):
                if fl&15 or len(r)<3: continue
                ids=[]
                for a,q in enumerate(r):
                    p=x['v'][q];t=uv[s][a];P=(-p[2],p[1],p[0]);key=(tuple(round(c,4) for c in P),round(t[0],4),round(t[1],4))
                    if key not in g['d']: g['d'][key]=len(g['v']);g['v'].append(P);g['u'].append(t)
                    ids.append(g['d'][key])
                for a in range(1,len(ids)-1): g['i']+= [ids[0],ids[a],ids[a+1]]
    D={'p':{}}
    for k,g in G.items():
        lo=[min(p[j] for p in g['v']) for j in range(3)];hi=[max(p[j] for p in g['v']) for j in range(3)];sc=max(hi[j]-lo[j] for j in range(3))/65535 or 1e-6
        D['p'][k]={'o':[round(c,5) for c in lo],'s':sc,'v':b64(b''.join(struct.pack('<3H',*[min(65535,max(0,round((p[j]-lo[j])/sc))) for j in range(3)]) for p in g['v'])),
          'u':b64(b''.join(struct.pack('<2H',*[min(65535,max(0,round((c+0.5)/2*65535))) for c in t]) for t in g['u'])),'i':b64(struct.pack('<%dH'%len(g['i']),*g['i']))}
        print(var,k,len(g['v']),len(g['i'])//3,[round(c,2) for c in lo],[round(c,2) for c in hi])
    if var=='JU52FG':
        import numpy as np
        a=np.asarray(Image.open(os.path.join(src,'ju52/Models/ju52-1.png')).convert('RGB').resize((1536,1536),Image.LANCZOS)).astype(np.float32)
        r,gc,b=a[...,0],a[...,1],a[...,2];l=a@np.array([.3,.59,.11],np.float32);rot=(r>1.6*gc)&(r>90);blau=(b>1.9*r)&(b>90)
        o=np.stack([l*1.03+3,l*1.04+5,l*1.05+9],-1);o[rot]=a[rot];nb=np.stack([b*.10,b*.20,b*.38],-1);o[blau]=nb[blau]
        im=Image.fromarray(np.clip(o,0,255).astype(np.uint8));bb=io.BytesIO();im.save(bb,'WEBP',quality=80,method=6);D['tex']='data:image/webp;base64,'+b64(bb.getvalue());im.resize((800,800)).save('/tmp/jut.png');print('Textur',len(bb.getvalue()))
    OUT.append('// '+('FlightGear Pilatus PC-6 B2-H4 (FGMEMBERS, Detlef Faber, JeeP Cheney)' if var=='PC6FG' else 'FlightGear Junkers Ju 52/3m (FGMEMBERS, Detlef Faber)')+', GPL v2 – siehe LICENSE-FLIGHTGEAR.txt. Umgerechnet mit tools/fg_oldtimer.py\nexport const '+var+'='+json.dumps(D,separators=(',',':'))+';')
p='js/pc12fg.js';s=open(p).read();s=s.split('\n// FlightGear Pilatus PC-6')[0].rstrip();open(p,'w').write(s+'\n'+'\n'.join(OUT)+'\n');print(os.path.getsize(p))
