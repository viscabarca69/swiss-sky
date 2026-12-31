# 16.34 (Punkt 60): glatte Aussenhaut für die groben FlightGear-Rümpfe. Aus den Eckpunkten der Haut wird eine weiche Fläche R(Winkel, Abstand von der Nase) gerechnet (Thin-Plate-Splines, Ausreisser weg);
# das Spiel unterteilt damit die Dreiecke der Nase und setzt weiche Normalen auf den ganzen Rumpf (js/haut.js, fgGeo in aircraft.js).   python3 tools/pipeline/haut.py [--bild]
import json,base64,sys,os
import numpy as np
from scipy.interpolate import RBFInterpolator
R0=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def lade(f):
    s=open(f'{R0}/js/{f}.js').read();a=s.index('{',s.index('='));return json.JSONDecoder().raw_decode(s[a:])[0]
def geo(r):
    b=r['b'];q=np.frombuffer(base64.b64decode(r['p']),'<u2').reshape(-1,3)/65535;return np.array(b[:3])+q*(np.array(b[3:])-np.array(b[:3])),np.frombuffer(base64.b64decode(r['i']),'<u2').reshape(-1,3)
# Datei, Teile mit Aussenhaut (Regex), Netzspitze, Rumpfende für die Normalen
TYP={'a343':('a343fg',r'^(Fuselage\.001|DoorL\d|CockpitWindows)$',4e-5),'a350':('a350fg',r'^(Fuselage(\.00\d)?|doors|Windshield|Cube\.0\d+)$'),'a380':('a380fg',r'^(fuselage_|windscreen)$'),'b748':('b748fg',r'^(fuselage_1|fuselage_1#2|nosecone|cargodoor1)$'),'b777':('b777fg',r'^(Fuselage|Glass)$'),'b789':('b789fg',r'^fuselage#2$')}
NP=61;LAM=2e-5
wd=lambda d:np.where(d<9,3*np.sqrt(np.maximum(d,0)),9+(d-9)*.5)
import re
AUS={}
for t,(f,rx,*la) in TYP.items():
    J=lade(f);z0=min(q['b'][2] for q in J['parts'] if re.match(rx,q['n']));L=J['L'];P=[]
    for q in J['parts']:
        if re.match(rx,q['n']):p,i=geo(q);P.append(p)
    XM=(-.131,.00456) if t=='a343' else (0.,0.)# das A340-Modell steht 0,26° schräg: Rumpfmitte x = XM0 + XM1·d
    P=np.concatenate(P);P[:,2]-=z0;P[:,0]-=XM[0]+XM[1]*P[:,2];P=np.unique(np.round(P,4),axis=0)
    # Achse: vorne in der Nasenspitze, dann auf die Rumpfmitte
    y0=P[P[:,2]<.06][:,1].mean();ym=(np.percentile(P[(P[:,2]>8)&(P[:,2]<14)][:,1],99.5)+np.percentile(P[(P[:,2]>8)&(P[:,2]<14)][:,1],.5))/2
    ach=lambda d:y0+(ym-y0)*(1-np.exp(-np.asarray(d)/2.2))
    d=P[:,2];x=np.abs(P[:,0]);y=P[:,1]-ach(d);r=np.hypot(x,y);ph=np.arctan2(x,y);m=(d<L*.80)
    X=np.c_[ph[m]*1.6,wd(d[m])];V=r[m];D=d[m]
    # nur die äusserste Haut: Strahl von der Achse nach aussen, tiefer liegende Ecken (Innenteile, Schächte) weg
    TR=[];
    for q in J['parts']:
        if re.match(rx,q['n']):p,i=geo(q);p=p-[0,0,z0];p[:,0]-=XM[0]+XM[1]*p[:,2];TR.append(p[i])
    TR=np.concatenate(TR);lo=TR[:,:,2].min(1);hi=TR[:,:,2].max(1);ok=np.zeros(len(V),bool);nx,nz=np.sin(ph[m]),np.cos(ph[m])
    for i in range(len(V)):
        n=(lo<=D[i]+1e-3)&(hi>=D[i]-1e-3);T=TR[n];o=np.array([0,ach(D[i]),D[i]]);dr=np.array([np.sin(X[i,0]/1.6),np.cos(X[i,0]/1.6),0.]);e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0];h=np.cross(np.broadcast_to(dr,e2.shape),e2);aa=(e1*h).sum(1);gd=np.abs(aa)>1e-10;f_=1/np.where(gd,aa,1);s0=o-T[:,0];u=(s0*h).sum(1)*f_;qq=np.cross(s0,e1);v=(qq@dr)*f_;tt=(e2*qq).sum(1)*f_;k=gd&(u>-1e-3)&(v>-1e-3)&(u+v<1.001);ok[i]=not k.any() or V[i]>tt[k].max()-.012
    X,V,D=X[ok],V[ok],D[ok];print(t,'aussen',ok.sum(),'von',len(ok))
    # weiche Fläche auf einem Gitter: trifft die Eckpunkte und biegt sich dazwischen so wenig wie möglich (dünne Platte, dünn besetztes Gleichungssystem), Ausreisser verlieren ihr Gewicht
    import scipy.sparse as sp;from scipy.sparse.linalg import spsolve
    PH=np.linspace(0,np.pi,NP);w=np.r_[np.arange(0,9,.15),np.arange(9,9+(L*.80-9)*.5,.35)];m_=len(w);pv=X[:,0]/1.6;wv=np.minimum(wd(D),w[-1]-1e-6)
    i=np.clip((pv/np.pi*(NP-1)).astype(int),0,NP-2);f=pv/np.pi*(NP-1)-i;j=np.clip(np.searchsorted(w,wv,side='right')-1,0,m_-2);g=(wv-w[j])/(w[j+1]-w[j]);n=len(V);ze=np.arange(n);ix=lambda a,b:a*m_+b
    A=sp.csr_matrix((np.r_[(1-f)*(1-g),f*(1-g),(1-f)*g,f*g],(np.r_[ze,ze,ze,ze],np.r_[ix(i,j),ix(i+1,j),ix(i,j+1),ix(i+1,j+1)])),(n,NP*m_))
    def d2(x):# zweite Ableitung auf ungleichem Gitter
        k=len(x);h0=x[1:-1]-x[:-2];h1=x[2:]-x[1:-1];r=np.arange(k-2);return sp.csr_matrix((np.r_[2/(h0*(h0+h1)),-2/(h0*h1),2/(h1*(h0+h1))],(np.r_[r,r,r],np.r_[r,r+1,r+2])),(k-2,k))
    x=PH*1.6;Dp=d2(np.r_[-x[1],x,x[-1]*2-x[-2]]).tolil();Sp=sp.lil_matrix((NP+2,NP));Sp[1:NP+1]=sp.eye(NP);Sp[0,1]=1;Sp[NP+1,NP-2]=1;Dp=sp.csr_matrix(Dp)@sp.csr_matrix(Sp)# gespiegelt an Ober- und Unterkante
    Dw=d2(w);Lp=sp.kron(Dp,sp.eye(m_));Lw=sp.kron(sp.eye(NP),Dw);Lm=sp.kron(sp.diags([-1,1],[0,1],(NP-1,NP))/(x[1]),sp.diags([-1,1],[0,1],(m_-1,m_)))
    gw=np.ones(n);fest=sp.csr_matrix((np.ones(NP),(np.arange(NP),np.arange(NP)*m_)),(NP,NP*m_))
    for run in range(14):
        lam=(la[0] if la else LAM)*n/3000;M=A.T@sp.diags(gw)@A+lam*(Lp.T@Lp*.5+Lw.T@Lw+Lm.T@Lm)+1e3*fest.T@fest;G=spsolve(M.tocsc(),A.T@(gw*V));e=V-A@G;sk=max(.012,.2*.6**run);gw=np.where(e<0,1/(1+(e/(sk*.45))**2)**2,1/(1+(e/sk)**2))
    print('  Eckpunkte: Median %.1f mm, 90 %% %.1f mm'%(np.median(np.abs(e))*1000,np.percentile(np.abs(e),90)*1000));G=np.maximum(G.reshape(NP,m_),0);G[:,0]=0
    j1=6;w1=w[j1];g1=(G[:,j1+1]-G[:,j1-1])/(w[j1+1]-w[j1-1]);c_=(g1-G[:,j1]/w1)/(2*w1*w1);s_=G[:,j1]/w1-c_*w1*w1;G[:,:j1]=w[:j1]*(s_[:,None]+c_[:,None]*w[:j1]**2)# runde Nasenspitze
    o=np.abs(e)>.03;print('  daneben',o.sum(),'d',np.round(np.percentile(D[o],[5,50,95]),1) if o.any() else '','innen',(e[o]<0).sum())
    q=np.round(G*8000).clip(0,65535).astype('<u2');dd=np.where(w<9,(w/3)**2,9+(w-9)*2)
    AUS[t]=dict(x0=XM[0],x1=XM[1],z0=round(float(z0),4),y0=round(float(y0),4),ym=round(float(ym),4),n=NP,m=len(w),r=base64.b64encode(q.tobytes()).decode())
    if '--bild' in sys.argv:
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
        fig,ax=plt.subplots(1,2,figsize=(16,6));yo=ach(dd)+G[0];yu=ach(dd)-G[-1];ax[0].plot(dd,yo);ax[0].plot(dd,yu);s=(np.abs(P[:,0])<.12);ax[0].plot(P[s,2],P[s,1],'k.',ms=3);ax[0].set_xlim(-.2,14);ax[0].set_aspect('equal')
        for j in range(0,70,2):ax[1].plot(G[:,j]*np.sin(PH),ach(dd[j])+G[:,j]*np.cos(PH),lw=.6)
        ax[1].set_aspect('equal');plt.tight_layout();plt.savefig(f'/tmp/ht/{t}.png',dpi=60);plt.close()
open(R0+'/js/hautdat.js','w').write('// Glatte Aussenhaut R(Winkel, Weg) der FlightGear-Rümpfe, erzeugt von tools/pipeline/haut.py (Netze: GPL v2, siehe LICENSE-FLIGHTGEAR.txt)\nexport const HAUT='+json.dumps(AUS,separators=(',',':'))+';\n');print(os.path.getsize(R0+'/js/hautdat.js')//1024,'KB')
