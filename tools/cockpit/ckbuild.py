#!/usr/bin/env python3
# Nasal-Gruppen eines Cockpits → ein JS-Modul. Aufruf: python3 -I ckbuild.py aus.js gruppen.json [fn.json]   gruppen.json: [[Name,[Dateien]],…]
import sys,re,json,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import nasal2js
from nasal2js import conv
OUT=sys.argv[1];G=json.load(open(sys.argv[2]));FNJ=json.load(open(sys.argv[3])) if len(sys.argv)>3 else []
ns=[];code={};HO={};IT={}
INC=[]
def lies(f):
    s=open(f,encoding='utf-8-sig',errors='replace').read()
    def inc(m):
        q=m[1]
        for c in (os.path.join(os.path.dirname(f),q),os.path.join(ROOT,re.sub(r'^Aircraft/[^/]+/','',q))):
            if os.path.exists(c):
                INC.append(c);return lies(c)+'\n'
        print('include fehlt',q,'in',f);return ''
    return re.sub(r'(?m)^\s*io\.include\(["\']([^"\']+)["\']\)\s*;?',inc,s)
ROOT=os.environ.get('CKROOT','/home/claude/fgq/a320lego')
for n,fs in G:
    if n not in ns:ns.append(n);code[n]=[]
    for f in fs:
        nasal2js.HOIST.clear()
        INC.clear();s=lies(f);j=re.sub(r'\n\s*\n+','\n',conv(s));j=re.sub(r'[ \t]+\n','\n',j);j=re.sub(r'\n[ \t]+','\n',j);j=re.sub(r'(?<=[;{}\n])([^;{}\n]+?) *\|\| *return *([^;\n]*);',r'if(!(\1))return \2;',j);j=re.sub(r'(?<=[;{}\n])([^;{}\n]+?) *&& *return *([^;\n]*);',r'if(\1)return \2;',j);HO.setdefault(n,set()).update(nasal2js.HOIST);IT.setdefault(n,set()).update(*[re.findall(r'(?m)^var (\w+)',open(q,encoding='utf-8-sig').read()) for q in INC]);code[n].append('// '+os.path.basename(f)+'\n'+j)
def tops(j):
    d=0;o=set();i=0
    for m in re.finditer(r'"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|//[^\n]*|[{(\[]|[)}\]]|\bvar (?:\[([\w,]+)\]|(\w+))',j):
        t=m[0]
        if t[0] in '"\'/':continue
        if t in '{([':d+=1
        elif t in ')}]':d-=1
        elif d==0 or (d==1 and False):
            for q in (m[1] or m[2]).split(','):o.add(q)
    return o
def fored(j):# for(var x of …) auf oberster Ebene
    return set(re.findall(r'(?m)^for\(var (\w+) of',j))
allsrc='\n'.join(re.sub(r'#.*','',lies(f)) for n,fs in G for f in fs);PAR={}
for cal in sorted(nasal2js.NAMED):
    q=cal.split('.');m=None
    if len(q)>1:
        m=re.search(r'var\s+'+q[-2]+r'\s*=\s*\{.*?\b'+q[-1]+r'\s*:\s*func\s*\((.*?)\)\s*\{',allsrc,re.S)
    else:m=re.search(r'var\s+'+q[0]+r'\s*=\s*func\s*\((.*?)\)\s*\{',allsrc,re.S)
    if not m:print('benannte Argumente unbekannt:',cal);continue
    PAR[cal]=[a.split('=')[0].strip() for a in re.split(r',(?![^(\[]*[)\]])',m[1])]
KW='break case catch const continue delete do else false finally for function if in instanceof let new null return switch this throw true try typeof undefined var void while'.split()
js='// erzeugt mit tools/ckbuild.py aus den Nasal-Programmen des Flugzeugprojekts (GPL v2, siehe LICENSE-FLIGHTGEAR.txt)\n/* eslint-disable */\nexport function boot(FN,RT,$X){\nlet {'+'@@FN@@'+'}=FN;const me0=null;\n'
js+='RT.par='+json.dumps(PAR)+';\n';js+='const '+','.join(f'{n}=$X.{n}=$X.{n}||{{}}' for n in ns)+';\n'
body=''
for n in ns:
    j='\n;'.join(code[n]);T=tops(j)|fored(j)|IT.get(n,set())
    asg=set(re.findall(r'(?:^|[;{}(,]|\n)\s*(?:else |if\([^\n]*?\) )?([A-Za-z_]\w*)\s*(?:=|\+=|-=)(?![=>])',j))-set(KW)
    decl=set(re.findall(r'\bvar (\w+)',j))|{q for m in re.findall(r'\bvar \[([\w,]+)\]',j) for q in m.split(',')}|{q.split('=')[0].strip('. ') for m in re.findall(r'function\(([^)]*)\)',j) for q in m.split(',')}
    ext=sorted(a for a in asg if a not in T and a not in ns)
    # nur Namen, die nirgends als var stehen, gehören der Gruppe
    ext=[a for a in ext if a not in decl or re.search(r'(?m)^'+a+r'\s*=[^=]',j)]
    ext=sorted(set(ext)|{a for a in re.findall(r'for\((\w+) of',j) if a not in T}|(HO.get(n,set())-T));names=sorted(T|set(ext));body+=f'(function(){{{"var "+",".join(ext)+";" if ext else ""}\nRT.expose($X.{n},{{'+','.join(f'{a}:[()=>{a},v=>{{{a}=v;}}]' for a in names)+f'}});\n{j}\n}})();\n'
body+='return['+',\n'.join('()=>{'+conv(f)+'}' for f in FNJ)+'];\n'
js+=body+'}\n';open(OUT,'w').write(js);print(len(js),{n:len(code[n]) for n in ns})
