# Zusatztafeln: eigene Schalter, Knöpfe, Hebel und Leuchten für Cockpits, deren Vorlage sie nicht hat (wird in fg_cockpit.py eingefügt)
# OPT['zusatz']=[{pos,rot:[neig,gier],w,h,farbe,titel,schalter:[{p,l,x,y,t}],hebel:[{p,l,x,f,len}],lampen:[{p,l,x,y,f}]}]  – lokale Achsen: x rechts, y oben, z zum Piloten
from PIL import Image as _I,ImageDraw as _D,ImageFont as _F
def _teil(name,g,tex=''):return dict(name=name,groups=g,tex=tex,fx='',V=[],T={},mats=[],lines=[])
def _mat(P,rgb,em=(0,0,0),sh=20,tr=0.0,sp=0.3):P['mats'].append([*rgb,*em,sp,sp,sp,sh,tr]);return len(P['mats'])-1
def _poly(P,B,pts,mt,uv=None,n=None):
    p=[B(np.array(q,float)) for q in pts]
    if n is None:
        k=np.cross(p[1]-p[0],p[2]-p[0]);n=k/(np.linalg.norm(k) or 1);N=[n]*len(p)
    else:N=[B(np.array(q,float))-B(np.zeros(3)) for q in n];N=[q/(np.linalg.norm(q) or 1) for q in N]
    b=len(P['V']);P['V']+=[(p[i],N[i],uv[i] if uv else (0.5,0.5),mt) for i in range(len(p))];T=P['T'].setdefault((mt,False),[])
    for k in range(1,len(p)-1):T.append((b,b+k,b+k+1))
def _kasten(P,B,x0,y0,z0,x1,y1,z1,mt,uv=None):
    a=lambda x,y,z:(x,y,z)
    _poly(P,B,[a(x0,y0,z1),a(x1,y0,z1),a(x1,y1,z1),a(x0,y1,z1)],mt,uv)
    for q in([a(x1,y0,z0),a(x0,y0,z0),a(x0,y1,z0),a(x1,y1,z0)],[a(x0,y0,z0),a(x0,y0,z1),a(x0,y1,z1),a(x0,y1,z0)],[a(x1,y0,z1),a(x1,y0,z0),a(x1,y1,z0),a(x1,y1,z1)],[a(x0,y1,z1),a(x1,y1,z1),a(x1,y1,z0),a(x0,y1,z0)],[a(x0,y0,z0),a(x1,y0,z0),a(x1,y0,z1),a(x0,y0,z1)]):_poly(P,B,q,mt,[(0.002,0.002)]*4 if uv else None)
def _dreh(P,B,R,mt,n=14):# Drehkörper um z: R=[(z,r)…]
    for (za,ra),(zb,rb) in zip(R,R[1:]):
        k=np.hypot(zb-za,rb-ra) or 1;nz=(ra-rb)/k;nr=(zb-za)/k
        for i in range(n):
            a,b=2*math.pi*i/n,2*math.pi*(i+1)/n;ca,sa,cb,sb=math.cos(a),math.sin(a),math.cos(b),math.sin(b)
            _poly(P,B,[(ra*ca,ra*sa,za),(ra*cb,ra*sb,za),(rb*cb,rb*sb,zb),(rb*ca,rb*sa,zb)],mt,None,[(nr*ca,nr*sa,nz),(nr*cb,nr*sb,nz),(nr*cb,nr*sb,nz),(nr*ca,nr*sa,nz)])
def zusatz(L):
    for zi,Z in enumerate(L):
        th,ps=[math.radians(q) for q in (Z.get('rot') or [0,0])];c,s=math.cos(th),math.sin(th);C,S=math.cos(ps),math.sin(ps)
        R=np.array([[C,0,S],[0,1,0],[-S,0,C]])@np.array([[1,0,0],[0,c,-s],[0,s,c]]);O=np.array(Z['pos'],float);B=lambda q,o=np.zeros(3):O+R@(q+o)
        w,h=Z['w'],Z['h'];G=['zusatz'];ohne=Z.get('ohne');px=int(min(2048,max(256,w*4200)));py=max(64,int(px*h/w));fc=tuple(Z.get('farbe',[52,55,59]));im=_I.new('RGB',(px,py),fc);d=_D.Draw(im);k=px/w
        fo=lambda m:_F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',max(8,int(m*k)));tc=tuple(Z.get('schrift',[235,235,228]))
        X=lambda x:(x+w/2)*k;Y=lambda y:(h/2-y)*k
        def txt(x,y,t,m,f=tc,an='mm'):
            F=fo(m)
            for i,z in enumerate(t.split('\n')):d.text((X(x),Y(y)+i*m*k*1.08),z,font=F,fill=f,anchor=an)
        d.rounded_rectangle([2,2,px-3,py-3],int(0.004*k),outline=tuple(int(q*1.5) for q in fc),width=max(1,int(0.0006*k)))
        for a in(-1,1):
            for b in(-1,1):
                x,y,r=X(a*(w/2-0.006)),Y(b*(h/2-0.006)),0.0024*k;d.ellipse([x-r,y-r,x+r,y+r],fill=(120,122,126),outline=(20,20,22));d.line([x-r*.7,y-r*.4,x+r*.7,y+r*.4],fill=(25,25,27),width=max(1,int(r*.35)))
        if Z.get('titel'):txt(0,h/2-0.0075,Z['titel'],Z.get('tm',0.0065))
        pl=_teil(f'zusatz{zi}',G,f'zusatz_{ID}_{zi}.png');m=_mat(pl,(1,1,1),sh=18,sp=0.12);_kasten(pl,B,-w/2,-h/2,-Z.get('tief',0.012),w/2,h/2,0,m,[(0,0),(1,0),(1,1),(0,1)]);
        if not ohne:PARTS.append(pl)
        def dreh(P,ax,ctr,**A):
            i=len(PARTS);PARTS.append(P);ANI.append({'o':[i],'a':[round(float(q),6) for q in R@np.array(ax,float)],'c':[round(float(q),6) for q in B(np.array(ctr,float))],**A})
            return i
        for q in Z.get('schalter',[]):
            x,y=q['x'],q['y'];t=q.get('t','kipp');p=prop(q['p']);g=q.get('g',0.0062);zu=q.get('zu',['EIN','AUS'])
            if t in('kipp','kipp3'):
                txt(x,y+0.0165,q['l'],g) if '\n' not in q['l'] else txt(x,y+0.0165+g*1.08,q['l'],g);txt(x,y-0.0165,zu[1],0.0048)
                N=_teil('zusatz_fuss',G);mm=_mat(N,(0.55,0.56,0.58),sh=60,sp=0.8);o=np.array([x,y,0.]);_dreh(N,lambda v,o=o:B(v,o),[(0,0.0062),(0.0022,0.0062),(0.0022,0.0042),(0.0055,0.0038),(0.0055,0.001)],mm,6);PARTS.append(N)
                P=_teil('zs:'+q['p'],G);mm=_mat(P,tuple(q.get('f',(0.86,0.86,0.88))),sh=90,sp=0.9);lo=o+[0,0,0.004];a0=math.radians(25);Q=np.array([[1,0,0],[0,math.cos(a0),-math.sin(a0)],[0,math.sin(a0),math.cos(a0)]]);K=lambda v,lo=lo,Q=Q:B(Q@v,lo)
                _dreh(P,K,[(0,0.0018),(0.013,0.0024),(0.0165,0.0034),(0.019,0.0030),(0.0202,0.0008)],mm,10)
                i=dreh(P,[1,0,0],lo,t='rotate',p=p,f=-50.0 if t=='kipp' else -25.0)
                ANI.append({'t':'pick','o':[i],'l':q.get('tipp',q['l'].replace('\n',' ')),'act':[{'d':[{'c':'property-toggle','p':p}] if t=='kipp' else [{'c':'property-adjust','p':p,'step':1.0,'min':0.0,'max':3.0,'w':1}],'b':[0]}]})
            elif t=='dreh':
                txt(x,y+0.016,q['l'],g);P=_teil('zk:'+q['p'],G);mm=_mat(P,tuple(q.get('f',(0.12,0.12,0.13))),sh=50,sp=0.5);mw=_mat(P,(0.9,0.9,0.9));o=np.array([x,y,0.]);_dreh(P,lambda v,o=o:B(v,o),[(0,0.0088),(0.004,0.0088),(0.0045,0.0072),(0.0125,0.0068),(0.0135,0.0055),(0.0137,0.0002)],mm,18);_kasten(P,lambda v,o=o:B(v,o),-0.0006,0.002,0.0134,0.0006,0.0065,0.0141,mw)
                i=dreh(P,[0,0,1],o,t='rotate',p=p,f=float(q.get('faktor',-6)));ANI.append({'t':'pick','o':[i],'l':q['l'],'act':[{'d':[{'c':'property-adjust','p':p,'step':1.0}],'b':[0]}]})
            elif t=='druck':
                txt(x,y+0.013,q['l'],g);P=_teil('zs:'+q['p'],G);mm=_mat(P,tuple(q.get('f',(0.75,0.1,0.08))),sh=50,sp=0.5);o=np.array([x,y,0.]);_dreh(P,lambda v,o=o:B(v,o),[(0,0.0062),(0.006,0.0062),(0.0074,0.0052),(0.0076,0.0002)],mm,16);i=len(PARTS);PARTS.append(P)
                ANI.append({'t':'translate','o':[i],'p':p,'f':-0.004,'a':[round(float(v),6) for v in R@np.array([0,0,1.])],'c':[0,0,0]});ANI.append({'t':'pick','o':[i],'l':q.get('tipp',q['l'].replace('\n',' ')),'act':[{'d':[{'c':'property-assign','p':p,'v':[1.0]}],'b':[0],'u':[{'c':'property-assign','p':p,'v':[0.0]}]}]})
        for q in Z.get('hebel',[]):
            x,y=q['x'],q.get('y',0);p=prop(q['p']);l=q.get('len',0.075);t0,t1=q.get('w',[-32,34]);sl=q.get('sl',0.030);um=any(s in q['p'] for s in('flaps','zusatz/gear','speedbrake'))
            if um:t0,t1=t1,t0# wie in echt: nach vorn = EIN
            d.rounded_rectangle([X(x-0.003),Y(y+sl),X(x+0.003),Y(y-sl)],int(0.003*k),fill=(8,8,9));txt(x,y+sl+0.007 if q.get('oben') else y-sl-0.008,q['l'],q.get('g',0.0068))
            for j,(tt,yy) in enumerate(q.get('marken',[])):txt(x+0.0055,y+yy*sl*(-1 if um else 1),tt,0.0052,tc,'lm')
            P=_teil('zh:'+q['p'],G);mm=_mat(P,(0.62,0.63,0.65),sh=70,sp=0.8);mk=_mat(P,tuple(q.get('f',(0.08,0.08,0.09))),sh=40,sp=0.4);piv=np.array([x,y,-0.028]);a0=math.radians(-t0);Q=np.array([[1,0,0],[0,math.cos(a0),-math.sin(a0)],[0,math.sin(a0),math.cos(a0)]]);K=lambda v,piv=piv,Q=Q:B(Q@v,piv)
            _kasten(P,K,-0.0016,-0.004,0.0,0.0016,0.004,l,mm)
            if q.get('griff')=='quer':_dreh(P,lambda v,K=K,l=l:K(np.array([v[2]-0.014,v[1],v[0]+l+0.004])),[(0,0.001),(0.0005,0.0082),(0.0275,0.0082),(0.028,0.001)],mk,14)
            else:_dreh(P,lambda v,K=K,l=l:K(v+np.array([0,0,l-0.004])),[(0,0.003),(0.004,0.0085),(0.012,0.0105),(0.019,0.0085),(0.0235,0.001)],mk,16)
            dreh(P,[1,0,0],piv,t='rotate',p=p,f=float(-(t1-t0))/q.get('m',1))
        for q in Z.get('lampen',[]):
            x,y=q['x'],q['y'];txt(x,y+0.0085,q['l'],q.get('g',0.0048));P=_teil('zl:'+q['p'],G);f=tuple(q.get('f',(0.1,0.9,0.2)));mm=_mat(P,tuple(v*0.25 for v in f),sh=60,sp=0.6);o=np.array([x,y,0.]);_dreh(P,lambda v,o=o:B(v,o),[(0,0.0036),(0.0016,0.0034),(0.0024,0.002),(0.0026,0.0001)],mm,12);i=len(PARTS);PARTS.append(P);ANI.append({'t':'material','o':[i],'p':prop(q['p']),'e':[*f,1]})
        for q in Z.get('schirme',[]):# Bildfläche mit dunklem Rahmen; Anzeige über screens['zsch:<k>']
            x,y,a,b=q['x'],q['y'],q['w']/2,q['h']/2;P=_teil('zrahmen',G);mm=_mat(P,(0.05,0.05,0.055),sh=40,sp=0.3);r=q.get('rand',0.006)
            for (x0,y0,x1,y1) in((x-a-r,y-b-r,x+a+r,y-b),(x-a-r,y+b,x+a+r,y+b+r),(x-a-r,y-b,x-a,y+b),(x+a,y-b,x+a+r,y+b)):_kasten(P,B,x0,y0,-0.001,x1,y1,q.get('tief',0.004),mm)
            PARTS.append(P);P=_teil('zsch:'+q['k'],G);mm=_mat(P,(1,1,1),sh=80,sp=0.5);_poly(P,B,[(x-a,y-b,0.0012),(x+a,y-b,0.0012),(x+a,y+b,0.0012),(x-a,y+b,0.0012)],mm,[(0,0),(1,0),(1,1),(0,1)]);PARTS.append(P);OPT.setdefault('screens',{})['zsch:'+q['k']]=q['k']
        for q in Z.get('text',[]):txt(q[0],q[1],q[2],q[3] if len(q)>3 else 0.004)
        if ohne:continue
        os.makedirs(f'{OUT}/tex',exist_ok=True);fn=f'{OUT}/tex/zusatz_{ID}_{zi}.png';im.save(fn);texpath[f'zusatz_{ID}_{zi}.png']=fn
def schale(L):# einfache Kabinenhülle: Flächen und Balken, Normalen zeigen zur Mitte
    for si,S in enumerate(L):
        M=np.array(S['mitte'],float);P=_teil(f'schale{si}',['schale'],'');mt={}
        def m(c):
            c=tuple(c)
            if c not in mt:mt[c]=_mat(P,c,sh=12,sp=0.08)
            return mt[c]
        def flaeche(p,c,n=6):
            p=[np.array(q,float) for q in p]
            if len(p)==3:p.append(p[2])
            k=np.cross(p[1]-p[0],p[2]-p[0]);k=k/(np.linalg.norm(k) or 1);ce=sum(p)/4
            if k@(M-ce)<0:k=-k;p=[p[1],p[0],p[3],p[2]]
            b=len(P['V']);mm=m(c)
            for i in range(n+1):
                for j in range(n+1):
                    u,v=i/n,j/n;q=(p[0]*(1-u)+p[1]*u)*(1-v)+(p[3]*(1-u)+p[2]*u)*v;P['V'].append((q,k,(0.5,0.5),mm))
            T=P['T'].setdefault((mm,True),[]);w=n+1
            for i in range(n):
                for j in range(n):a=b+i*w+j;T+=[(a,a+w,a+w+1),(a,a+w+1,a+1)]
        for f in S.get('flaechen',[]):
            for s in((1,-1) if f.get('spiegel',1) else (1,)):flaeche([[q[0]*s,q[1],q[2]] for q in f['p']],f.get('c',S['c']))
        for b in S.get('balken',[]):
            for s in((1,-1) if b.get('spiegel',1) else (1,)):
                a,e=[np.array([q[0]*s,q[1],q[2]],float) for q in(b['a'],b['b'])];d=e-a;l=np.linalg.norm(d);d/=l;x=np.cross(d,M-a);x/=np.linalg.norm(x);y=np.cross(d,x);w,t=b.get('w',0.06)/2,b.get('t',0.06)/2;n=10;mm=m(b.get('c',S['c']));o=len(P['V'])
                for k,q in((0,a),(1,e)):
                    for i in range(n+1):
                        A=2*math.pi*i/n;ca,sa=math.cos(A),math.sin(A);sx=np.sign(ca)*abs(ca)**0.6;sy=np.sign(sa)*abs(sa)**0.6;nn=x*ca/w+y*sa/t;P['V'].append((q+x*w*sx+y*t*sy,nn/np.linalg.norm(nn),(0.5,0.5),mm))
                T=P['T'].setdefault((mm,True),[]);w2=n+1
                for i in range(n):T+=[(o+i,o+i+1,o+w2+i+1),(o+i,o+w2+i+1,o+w2+i)]
        PARTS.append(P)
