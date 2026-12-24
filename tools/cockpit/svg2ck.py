#!/usr/bin/env python3
# SVG der Cockpit-Anzeigen → knappe Zeichenliste für js/nasalrt.js (16.0). Aufruf: python3 -I svg2ck.py aus.json name=datei.svg …
import sys,re,json,math,xml.etree.ElementTree as ET
SV='{http://www.w3.org/2000/svg}';XL='{http://www.w3.org/1999/xlink}';INK='{http://www.inkscape.org/namespaces/inkscape}'
R=lambda v:(lambda x:int(x) if x==int(x) else x)(round(float(v),3))
def mul(a,b):return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]
def tf(s):
    m=[1,0,0,1,0,0]
    for n,a in re.findall(r'(\w+)\s*\(([^)]*)\)',s or ''):
        v=[float(x) for x in re.split(r'[\s,]+',a.strip()) if x]
        if n=='matrix':t=v
        elif n=='translate':t=[1,0,0,1,v[0],v[1] if len(v)>1 else 0]
        elif n=='scale':t=[v[0],0,0,v[1] if len(v)>1 else v[0],0,0]
        elif n=='rotate':
            c,s_=math.cos(math.radians(v[0])),math.sin(math.radians(v[0]));t=[c,s_,-s_,c,0,0]
            if len(v)>2:t=mul(mul([1,0,0,1,v[1],v[2]],t),[1,0,0,1,-v[1],-v[2]])
        elif n=='skewX':t=[1,0,math.tan(math.radians(v[0])),1,0,0]
        elif n=='skewY':t=[1,math.tan(math.radians(v[0])),0,1,0,0]
        else:continue
        m=mul(m,t)
    return m
def path(d):
    T=re.findall(r'[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?',d);i=0;x=y=sx=sy=0;c='';o=[];P=[]
    def f():
        nonlocal i;i+=1;return float(T[i-1])
    px=py=0
    while i<len(T):
        if re.match(r'[A-Za-z]',T[i]):c=T[i];i+=1
        r=c.islower();u=c.upper();bx,by=(x,y) if r else (0,0)
        if u=='Z':o.append('Z');x,y=sx,sy;continue
        if u=='M':x,y=bx+f(),by+f();sx,sy=x,y;o.append(f'M{R(x)} {R(y)}');P.append((x,y));c='l' if r else 'L'
        elif u=='L':x,y=bx+f(),by+f();o.append(f'L{R(x)} {R(y)}');P.append((x,y))
        elif u=='H':x=bx+f();o.append(f'H{R(x)}');P.append((x,y))
        elif u=='V':y=by+f();o.append(f'V{R(y)}');P.append((x,y))
        elif u in 'CSQT':
            n={'C':3,'S':2,'Q':2,'T':1}[u];q=[(bx+f(),by+f()) for _ in range(n)];o.append(u+' '.join(f'{R(a)} {R(b)}' for a,b in q))
            if u=='C':
                p0=(x,y)
                for k in range(1,9):
                    t=k/8;P.append(tuple((1-t)**3*p0[j]+3*(1-t)**2*t*q[0][j]+3*(1-t)*t*t*q[1][j]+t**3*q[2][j] for j in(0,1)))
            else:P+=q
            x,y=q[-1]
        elif u=='A':
            rx,ry,an,la,sw=f(),f(),f(),f(),f();x0,y0=x,y;x,y=bx+f(),by+f();o.append(f'A{R(rx)} {R(ry)} {R(an)} {int(la)} {int(sw)} {R(x)} {R(y)}');P+=arc(x0,y0,rx,ry,an,la,sw,x,y)
        else:i+=1
    return ''.join(o),P
def arc(x0,y0,rx,ry,an,la,sw,x,y):
    if rx==0 or ry==0:return [(x,y)]
    a=math.radians(an);c,s=math.cos(a),math.sin(a);dx,dy=(x0-x)/2,(y0-y)/2;xp,yp=c*dx+s*dy,-s*dx+c*dy;l=xp*xp/rx/rx+yp*yp/ry/ry
    if l>1:rx*=math.sqrt(l);ry*=math.sqrt(l)
    q=max(0,(rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp)/((rx*rx*yp*yp+ry*ry*xp*xp) or 1));k=math.sqrt(q)*(1 if la!=sw else -1);cx,cy=k*rx*yp/ry,-k*ry*xp/rx;ox,oy=c*cx-s*cy+(x0+x)/2,s*cx+c*cy+(y0+y)/2
    t1=math.atan2((yp-cy)/ry,(xp-cx)/rx);t2=math.atan2((-yp-cy)/ry,(-xp-cx)/rx);d=t2-t1
    if sw and d<0:d+=2*math.pi
    if not sw and d>0:d-=2*math.pi
    return [(ox+c*rx*math.cos(t1+d*i/12)-s*ry*math.sin(t1+d*i/12),oy+s*rx*math.cos(t1+d*i/12)+c*ry*math.sin(t1+d*i/12)) for i in range(1,13)]
NAMES={'black':'#000','white':'#fff','red':'#f00','green':'#008000','blue':'#00f','yellow':'#ff0','lime':'#0f0','cyan':'#0ff'}
def style(e,inh):
    s=dict(inh)
    for k in('fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','fill-opacity','stroke-opacity','opacity','font-size','text-anchor','display','visibility','font-family','font-weight'):
        if e.get(k) is not None:s[k]=e.get(k)
    for p in (e.get('style') or '').split(';'):
        if ':' in p:k,v=p.split(':',1);s[k.strip()]=v.strip()
    return s
px=lambda s:float(re.match(r'[-\d.eE]+',str(s))[0]) if re.match(r'[-\d.]',str(s)) else 0
def col(v,op):
    if v in(None,'none','') or v.startswith('url'):return None
    v=NAMES.get(v,v)
    m=re.match(r'rgb\(([^)]*)\)',v)
    if m:v='#%02x%02x%02x'%tuple(int(float(x.strip('% '))) for x in m[1].split(','))
    a=float(op) if op else 1
    if a<1:h=v[1:];h=''.join(c*2 for c in h) if len(h)==3 else h;return '#'+h+'%02x'%round(a*255)
    return v
def bb(P):
    return [R(min(p[0] for p in P)),R(min(p[1] for p in P)),R(max(p[0] for p in P)),R(max(p[1] for p in P))] if P else None
def walk(e,inh,DEF):
    t=e.tag.replace(SV,'')
    if t in('defs','metadata','title','desc','clipPath','namedview','style') or not isinstance(e.tag,str) or '}' in t:return None
    s=style(e,inh);o={}
    if e.get('id'):o['i']=e.get('id')
    m=tf(e.get('transform'))
    if s.get('display')=='none' and (e.get('style') or '').find('display')>=0 or e.get('display')=='none':o['h']=1
    s2={k:v for k,v in s.items() if k not in('display','opacity')}
    for k,n in(('transform-center-x','cx'),('transform-center-y','cy')):
        v=e.get(INK+k)
        if v and abs(float(v))>1e-4:o[n]=R(float(v)*(1 if n=='cx' else -1))
    if t in('g','svg','a','switch'):
        o['k']=[q for q in (walk(c,s2,DEF) for c in e) if q]
        if m!=[1,0,0,1,0,0]:o['t']=[R(x) if abs(x)>1e-9 else 0 for x in m[:4]]+[R(m[4]),R(m[5])]
        return o
    if t=='use':
        h=(e.get(XL+'href') or e.get('href') or '')[1:]
        if h in DEF:
            q=walk(DEF[h],s2,{k:v for k,v in DEF.items() if k!=h})
            if q:q.pop('i',None);o['k']=[q];m=mul(m,[1,0,0,1,px(e.get('x') or 0),px(e.get('y') or 0)])
        if m!=[1,0,0,1,0,0]:o['t']=[round(x,5) for x in m]
        return o
    if m!=[1,0,0,1,0,0]:o['t']=[round(x,5) for x in m]
    g=lambda k:px(e.get(k) or 0)
    if t=='text':
        def lines(e,s,x,y):
            r=[];sx=e.get('x');x=px(sx) if sx else x;sy=e.get('y');y=px(sy) if sy else y;st=style(e,s)
            if e.text and e.text.strip():r.append((x,y,e.text,st))
            for c in e:
                if c.tag==SV+'tspan':r+=lines(c,st,x,y)
            return r
        L=lines(e,s2,0,0)
        if not L:x,y,tx,st=g('x'),g('y'),'',s
        else:x,y,tx,st=L[0][0],L[0][1],'\n'.join(q[2] for q in L) if len(L)>1 and len({q[1] for q in L})>1 else ''.join(q[2] for q in L),L[0][3]
        o['x']=[R(x),R(y)];o['s']=tx
        if len(L)>1 and L[1][1]!=L[0][1]:o['lh']=R(L[1][1]-L[0][1])
        o['z']=R(px(st.get('font-size','12')));a=st.get('text-anchor','start')
        if a!='start':o['a']=a[0]
        f=col(st.get('fill','#000'),st.get('fill-opacity'));o['f']=f or '#0000'
        return o
    if t=='path':d,P=path(e.get('d') or '')
    elif t=='rect':
        x,y,w,h=g('x'),g('y'),g('width'),g('height');rx=g('rx') or g('ry')
        if rx:rx=min(rx,w/2,h/2);d,P=path(f'M{x+rx} {y}H{x+w-rx}A{rx} {rx} 0 0 1 {x+w} {y+rx}V{y+h-rx}A{rx} {rx} 0 0 1 {x+w-rx} {y+h}H{x+rx}A{rx} {rx} 0 0 1 {x} {y+h-rx}V{y+rx}A{rx} {rx} 0 0 1 {x+rx} {y}Z')
        else:d,P=path(f'M{x} {y}H{x+w}V{y+h}H{x}Z')
    elif t in('circle','ellipse'):
        x,y=g('cx'),g('cy');a=g('r') or g('rx');b=g('r') or g('ry')
        if a<=0:return None
        d,P=path(f'M{x-a} {y}A{a} {b} 0 1 1 {x+a} {y}A{a} {b} 0 1 1 {x-a} {y}Z')
    elif t=='line':d,P=path(f'M{g("x1")} {g("y1")}L{g("x2")} {g("y2")}')
    elif t in('polyline','polygon'):d,P=path('M'+(e.get('points') or '')+('Z' if t=='polygon' else ''))
    else:return None
    if not P:return None
    o['d']=d;o['b']=bb(P);op=float(s.get('opacity') or 1)
    f=col(s.get('fill','#000'),float(s.get('fill-opacity') or 1)*op);k=col(s.get('stroke'),float(s.get('stroke-opacity') or 1)*op)
    if f:o['f']=f
    if k:
        o['c']=k;o['w']=R(px(s.get('stroke-width','1')))
        if s.get('stroke-dasharray','none') not in('none',''):o['da']=[R(px(x)) for x in re.split(r'[\s,]+',s['stroke-dasharray']) if x]
        for q,n in(('stroke-linecap','lc'),('stroke-linejoin','lj')):
            if s.get(q,'butt') not in('butt','miter'):o[n]=s[q]
    return o
O={}
for a in sys.argv[2:]:
    n,f=a.split('=',1);r=ET.parse(f).getroot();DEF={e.get('id'):e for e in r.iter() if e.get('id')};q=walk(r,{},DEF);vb=r.get('viewBox');O[n]={'v':[float(x) for x in vb.split()] if vb else [0,0,px(r.get('width') or 1024),px(r.get('height') or 1024)],'k':q['k']}
json.dump(O,open(sys.argv[1],'w'),separators=(',',':'),ensure_ascii=False);print({k:(len(json.dumps(v)),v['v']) for k,v in O.items()})
