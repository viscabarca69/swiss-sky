#!/usr/bin/env python3
# Nasal → JavaScript (16.0): überträgt die Anzeige-Programme der FlightGear-Cockpits (PFD, ECAM …). Laufzeit dazu: js/nasalrt.js
# Aufruf: python3 -I tools/nasal2js.py aus.js datei.nas … ; jede Datei wird ein Abschnitt, gemeinsame Namen kommen aus RT
import sys,re
TOK=re.compile(r'''(?P<ws>[ \t\r]+)|(?P<nl>\n)|(?P<com>\#[^\n]*)|(?P<str>"(?:[^"\\]|\\.|\\\n)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(?P<num>0x[0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)|(?P<id>[A-Za-z_]\w*)|(?P<op>\.\.\.|[-+*/~|&^]=|==|!=|<=|>=|\+\+|--|\?\?|\?\.|.)''',re.S)
JSRES={'delete':'_delete','typeof':'_typeof','default':'_default','in':'_in','this':'_this','class':'_class','case':'_case','switch':'_switch','new':'_new','with':'_with','let':'_let','const':'_const','function':'_function','void':'_void','export':'_export','import':'_import','enum':'_enum','super':'_super','try':'_try','static':'_static','package':'_package','interface':'_interface','eval':'_eval','arguments':'_arguments','yield':'_yield','await':'_await'}
HOIST=set();NAMED=set()
def toks(s):
    out=[]
    for m in TOK.finditer(s):
        k=m.lastgroup;v=m[0]
        if k in('ws','com'):continue
        out.append((k,v))
    return out
def conv(src,B=0):
    T=[t for t in toks(src)];out=[];n=len(T);i=0
    # Klammerpaare
    def nx(i):
        i+=1
        while i<n and T[i][0]=='nl':i+=1
        return i
    def pv(i):
        i-=1
        while i>=0 and T[i][0]=='nl':i-=1
        return i
    P={};st=[]
    for a,(k,v) in enumerate(T):
        if k=='op' and v in '([{':st.append(a)
        elif k=='op' and v in ')]}':
            b=st.pop();P[a]=b;P[b]=a
    # Funktionsrümpfe
    fb={};depth=0;fstart=set()
    for a,(k,v) in enumerate(T):
        if k=='id' and v=='func':
            b=nx(a)
            if T[b][1]=='(':
                c=nx(P[b])
            else:c=b
            if T[c][1]=='{':fb[c]=a
    ends={P[c]:c for c in fb}
    lvl=[0];i=0;hashparent={}
    # Hash-Literale mit parents
    for a,(k,v) in enumerate(T):
        if k=='id' and v=='parents' and T[nx(a)][1]==':':
            d=0;b=a
            while True:
                b-=1
                if b in P and P[b]<b:b=P[b];continue
                if T[b][1]=='{':break
            hashparent[b]=1;hashparent[P[b]]=2
    # implizite Rückgabe: letzter Ausdruck eines Rumpfs
    ret=set()
    for c in fb:
        e=P[c];a=nx(c);last=None
        while a<e:
            s0=a;kw=T[a][1]
            if kw in('if','for','foreach','forindex','while'):
                b=nx(a);b=nx(P[b]) if T[b][1]=='(' else b
                if T[b][1]=='{':b=nx(P[b])
                else:
                    while b<e and T[b][1]!=';':b=nx(P[b]) if b in P and P[b]>b else nx(b)
                    b=nx(b)
                while b<e and T[b][1] in('elsif','else'):
                    if T[b][1]=='elsif':b=nx(b);b=nx(P[b])
                    else:
                        b=nx(b)
                        if T[b][1]=='if':b=nx(b);b=nx(P[b])
                    if T[b][1]=='{':b=nx(P[b])
                    else:
                        while b<e and T[b][1]!=';':b=nx(P[b]) if b in P and P[b]>b else nx(b)
                        b=nx(b)
                last=None;a=b;continue
            b=a;asg=False
            while b<e and T[b][1]!=';':
                if T[b][1] in('=','+=','-=','~=','*=','/='):asg=True
                if b in P and P[b]>b:
                    q=P[b]
                    if b in fb and T[nx(q)][1] not in(';',',',')',']','}','.','(','?',':','or','and'):b=nx(q);break
                    b=nx(q)
                else:b=nx(b)
            last=None if kw in('return','var','break','continue',';') or asg else s0
            a=b+1 if b<e and T[b][1]==';' else b
            while a<e and T[a][0]=='nl':a+=1
            if a<=s0:break
        if last is not None:ret.add(last)
    me=0;stack=[];named=set()
    while i<n:
        k,v=T[i]
        if i in ret:out.append('return ')
        if k=='nl':out.append('\n');i+=1;continue
        if k=='str':
            if v[0]=='`':v=str(ord(v[1:-1][-1]))
            v=v.replace('\n','\\n') if '\n' in v else v
            out.append(v);i+=1;continue
        if k=='id':
            pr=T[pv(i)][1] if pv(i)>=0 else '';ne=T[nx(i)][1] if nx(i)<n else ''
            if pr=='.':out.append(v);i+=1;continue
            if v=='func':
                b=nx(i)
                if T[b][1]=='(':
                    e=P[b];args=[];a=b+1;cur=[]
                    seg=conv_args(T,b,e,P,lambda s:conv(s,B+len(stack)))
                    out.append(' function('+seg+')');c=nx(e)
                else:out.append(' function(...arg)');c=b
                if T[c][1]=='{':i=c;continue
                # func Ausdruck
                c=nx(c) if T[c][1]=='return' else c;e2=c
                while e2<n and T[e2][1] not in(',',')',';',']','}'):e2=P[e2]+1 if e2 in P and P[e2]>e2 else e2+1
                d=B+len(stack)+1;stack.append(c);out.append('{const me%d=this??me%d;return '%(d,d-1)+conv(join(T[c:e2]),d)+';}');stack.pop();i=e2;continue
            if ne==':' and pr in('{',',','(') :out.append(v);i+=1;continue
            if v=='var':
                b=nx(i)
                if not(pr=='(' and T[pv(pv(i))][1]=='for') and pr in('(','[',',','=','!','or','and','?',':','==','!=','<','>','+','-','*') and T[b][0]=='id':HOIST.add(JSRES.get(T[b][1],T[b][1]));i+=1;continue
                if T[b][1]=='(' :
                    e=P[b];out.append('var ['+','.join(t[1] for t in T[b+1:e] if t[0]=='id')+']');i=e+1
                    a=i
                    while T[a][1]!='=':a+=1
                    r=nx(a)
                    if T[r][1]=='(' and T[nx(P[r])][1]==';':
                        out.append('=['+conv(join(T[r+1:P[r]]),B+len(stack))+']');i=P[r]+1
                    continue
                out.append('var ');i+=1;continue
            if v in('foreach','forindex'):
                b=nx(i);e=P[b];a=b+1;c=a
                d=0
                while not(T[c][1]==';'):c+=1
                nam=[t[1] for t in T[a:c] if t[0]=='id' and t[1]!='var'][0];isv=any(t[1]=='var' for t in T[a:c]);ex=conv(join(T[c+1:e]),B+len(stack))
                nam=JSRES.get(nam,nam)
                out.append(('for(var ' if isv else 'for(')+nam+(' of RT.it(' if v=='foreach' else ' of RT.ix(')+ex.strip()+'))');i=e+1;continue
            m={'or':'||','and':'&&','nil':'null','elsif':'else if'}.get(v)
            if m:out.append(' '+m+' ');i+=1;continue
            if v=='me':out.append('me%d'%(B+len(stack)));i+=1;continue
            if v in JSRES:v=JSRES[v]
            out.append(v+(' ' if v in('else','return','if','for','while') else ''));i+=1
            if i<n and T[i][0] in('id','num','str') and not out[-1].endswith(' '):out.append(' ')
            continue
        if k=='op':
            if v=='{' and i in fb:
                stack.append(i);d=B+len(stack);out.append('{const me%d=this??%s;'%(d,'me%d'%(d-1)));i+=1;continue
            if v=='}' and i in ends:
                stack.pop();out.append('}');ne=nx(i)
                if ne<n and T[ne][1] not in(';',',',')',']','}','.','(','?',':','or','and','=='):out.append(';')
                i+=1;continue
            if v=='(' and i>0 and T[i-1][0]=='id' and i+2<n and T[nx(i)][0]=='id' and T[nx(nx(i))][1]==':' and T[i-1][1] not in('if','func','for','foreach','while'):
                a=i-1;cal=T[a][1]
                while a>=2 and T[a-1][1]=='.' and T[a-2][0]=='id':cal=T[a-2][1]+'.'+cal;a-=2
                NAMED.add(cal);named.add(P[i]);out.append('(...RT.nm("'+cal+'",{');i+=1;continue
            if i in named:out.append('}))');i+=1;continue
            if i in hashparent:out.append('RT.obj({' if hashparent[i]==1 else '})');i+=1;continue
            if v=='~':out.append('+""+');i+=1;continue
            if v=='~=':out.append('+=""+');i+=1;continue
            if v=='-' and out and out[-1].endswith('-'):out.append(' ')
            out.append(v);i+=1;continue
        if k=='num' and re.fullmatch(r'0\d+(\.\d*)?',v):v=v.lstrip('0') or '0';v='0'+v if v[0]=='.' else v
        out.append(v);i+=1
        if k=='num' and i<n and T[i][0]=='id':out.append(' ')
    return ''.join(out)
def join(T):return ' '.join(v for k,v in T)
def conv_args(T,b,e,P,cv):
    seg=[];cur=[];a=b+1
    while a<e:
        if a in P and P[a]>a:cur+=T[a:P[a]+1];a=P[a]+1;continue
        if T[a][1]==',':seg.append(cur);cur=[]
        elif T[a][0]!='nl':cur.append(T[a])
        a+=1
    if cur:seg.append(cur)
    o=[]
    for s in seg:
        if s[-1][1]=='...':o.append('...'+s[0][1])
        elif len(s)>1 and s[1][1]=='=':o.append(JSRES.get(s[0][1],s[0][1])+'='+cv(join(s[2:])))
        else:o.append(JSRES.get(s[0][1],s[0][1]))
    return ','.join(o)
if __name__=='__main__':
    out=sys.argv[1];body=[]
    for f in sys.argv[2:]:
        s=open(f,encoding='utf-8-sig',errors='replace').read();j=re.sub(r'\n\s*\n+','\n',conv(s));j=re.sub(r'[ \t]+\n','\n',j);body.append((f,j))
    top='\n'.join(j for f,j in body)
    open(out,'w').write(top)
