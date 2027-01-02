# 17.33 (211): Flugleistungen aus den Modelldaten gegen die wirklichen Flugzeuge (Steigen, Reise, Abriss, Gleitzahl) – python3 tools/leistung.py
import re,math
import numpy as np
import os;s=open(os.path.dirname(os.path.abspath(__file__))+'/../js/aircraft.js').read();g=9.81
IDS=['alpina','saentis','porter','titlis','ju52','feuer','segler','foehn','m24','l32n','l320','l330','l340','l346','l350','l747','l380','l777','l787','fl18','fl35']
# echte Daten bei normaler Beladung (17.38: auf die neuen, echten Gewichte umgerechnet): Steigen m/s (Höhe 0, Steigschub), Steigtempo m/s (TAS, 0=best), Reisetempo m/s TAS bei Höhe m, Abriss glatt / volle Klappen m/s, Gleitzahl
R={'alpina':(3.9,38,64,2400,26.3,23.8,9.1),'saentis':(7.4,52,94,2400,34.5,29.5,10.5),'porter':(7.5,36,62,2400,27,24,8.5),'titlis':(11,62,147,7600,45,33,15.5),'ju52':(3.9,36,55,1500,28.5,25.5,9.5),'feuer':(7.5,55,97,3000,40,32.5,12),
'segler':(0,0,0,0,18,18,48),'foehn':(14.8,120,206,8800,68,49.5,15),'m24':(23,98,226,9100,49,39.5,14.5),'l32n':(16.4,129,231,10700,78,56.5,18),'l320':(13.7,129,231,10700,82,59,17.5),'l330':(12.4,140,241,11300,78,57.5,19.5),'l340':(10.1,145,240,10700,84,61,19.3),
'l346':(10.9,150,245,10700,83,61,19),'l350':(18.1,140,250,11900,79,59,21),'l747':(13.3,155,252,10700,91,63,17.5),'l380':(10.8,155,252,11300,78,58.5,19.5),'l777':(18.8,150,248,10700,91,62,19.3),'l787':(15.4,140,251,11900,80,58,21),'fl18':(0,0,0,0,62,52,10),'fl35':(0,0,0,0,68,57,9)}
TY=open(os.path.dirname(os.path.abspath(__file__))+'/../js/typen.js').read()
def ty(id,k,d):
    m=re.search(r'\b'+id+r':\{([^}]*)\}',TY);v=m and re.search(r'\b'+k+r':([\d.]+)',m[1]);return float(v[1]) if v else d
def P(id):
    i=re.search(r"\n\s*"+id+r":\{id:'"+id+"'",s).start();t=s[i:s.index('\n',s.index('camDist:',i))];d={'id':id}
    for k,v in re.findall(r"\b(mass|S|Tmax|CD0|K|flapCL|flapCD|gearCD|CLa|CL0|alphaStall|asF|Vref|Vr|Vjet|Vprop|prop):(\[[^\]]*\]|[-\d.e]+|true|false)",t):
        if k not in d:d[k]=eval(v.replace('true','True').replace('false','False')) if v!='' else 0
    d['cls']=re.search(r"cls:'(\w+)'",t).group(1);return d
def T(p,V,y,clb=True):
    rho=math.exp(-y/8500);f=p['cls']=='fighter'
    if p['prop']:t=1.22*p['Tmax']*max(.15,1-V/p['Vprop']*.75)
    elif f:t=1.22*p['Tmax']*(1-V/p.get('Vjet',650))
    else:t=p['Tmax']*(1-.49*math.sqrt(V/max(295,340.3-.0041*y)))*(1 if p['id']=='m24' or not clb else min(1,(c:=ty(p['id'],'st',.78))+(1-c)*y/7500))
    return t*rho**.75
def D(p,V,y,n=1,fl=0):
    q=.5*1.225*math.exp(-y/8500)*V*V;CL=n*p['mass']*g/(q*p['S']);return q*p['S']*(p['CD0']+p['K']*CL*CL+p['flapCD']*fl),CL
def stall(p,fl):
    c=p['CL0']+(p['flapCL'][-1] if fl else 0)+p['CLa']*(p['alphaStall']+(p.get('asF',-2) if fl else 0))*math.pi/180;return math.sqrt(2*p['mass']*g/(1.225*p['S']*c))
if __name__=='__main__':
    print('typ      Steigen  best@     | Reise max(Höhe)  | Abriss glatt  voll    | Gleitzahl')
    for id in IDS:
        p=P(id);r=R[id];V=np.arange(15,330,1.);cl=[(T(p,v,0)-D(p,v,0)[0])*v/(p['mass']*g) for v in V];v0=stall(p,0)*1.2
        k=max(range(len(V)),key=lambda i:cl[i] if V[i]>v0 else -99);rc=(T(p,r[1],0)-D(p,r[1],0)[0])*r[1]/(p['mass']*g) if r[1] else 0
        h=r[3];mx=max([v for v in V if T(p,v,h)>=D(p,v,h)[0]],default=0)
        gl=max(1/(D(p,v,0)[0]/(p['mass']*g)+(ty(id,'idl',.03)*.5*1.225*v*v*p['S']/(p['mass']*g) if p['prop'] and id not in('titlis','feuer','segler') else 0)) for v in V);f=lambda a,b:f'{a:6.1f}/{b:<5g}{(a/b-1)*100:+4.0f}%' if b else f'{a:6.1f}'
        gh=0
        for y in range(0,20000,200):
            vy=[(T(p,v,y)-D(p,v,y)[0])*v/(p['mass']*g) for v in V if v>stall(p,0)*1.2*math.exp(y/17000)]
            if vy and max(vy)>.5:gh=y
        print(f'{id:8}',f(rc,r[0]),f'{cl[k]:5.1f}@{V[k]:.0f}','|',f(min(mx,r[2]*1.03) if not p['prop'] else mx,r[2]),'|',f(stall(p,0),r[4]),f(stall(p,1),r[5]),'|',f(gl,r[6]),'| Gipfel ohne Grenze',gh,'echt',int(ty(id,'gh',0)))
