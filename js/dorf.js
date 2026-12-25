// 16.28 (Punkt 34): Einzelheiten an den Häusern rund um die Kamera – Chalets mit Holzbalkonen und Geranien, breite Dachvorsprünge, Holzbeigen, Fahnen; im Mittelland Hecken,
// Solaranlagen, Lukarnen, parkierte Autos, Sonnenschirme, Trampoline. Die Häuser selbst zeichnet osmhouses.js; hier kommt nur dazu, was man aus der Nähe sieht (bis ~330 m).
// Alles steht fest (aus der Lage des Hauses gewürfelt), je Teil ein InstancedMesh, neu gefüllt, wenn sich die Kamera 40 m bewegt.
import * as THREE from 'three';
import {Bau,fzMat} from './fahrzeuge.js';
const T={
  vorsprung(b){b.box(0,-.2,0,1,.15,1,'weiss',{b:0});b.box(0,-.26,0,.985,.07,.985,'holz',{b:0});},
  // Balkon-Modul 1 m breit, Tiefe 1,25 m (steht in +z vor), Oberkante Boden y = 0
  balkon(b){b.box(0,-.16,.62,1,.16,1.25,'holzd',{b:0});for(let i=0;i<4;i++)b.box(-.375+i*.25,-.02,1.22,.225,.9,.035,i%2?'holz':'holz2',{b:0});b.box(0,.86,1.21,1,.07,.12,'holzd',{b:0});b.box(0,.68,1.34,.96,.15,.17,'holzd',{b:0});
    for(let i=0;i<4;i++)b.box(-.375+i*.25,.80+.03*(i%3),1.35,.24,.17,.22,i%2?'blume':'laub',{b:0});b.box(-.2,.70,1.45,.34,.13,.06,'blume2',{b:0});b.box(.28,.68,1.45,.3,.15,.06,'blume',{b:0});},
  balkonF(b){b.box(0,-.16,.62,1,.16,1.25,'holzd',{b:0});b.box(0,-.02,1.22,1,.92,.05,'holz2',{b:0});b.box(0,.80,1.35,.96,.18,.22,'blume',{b:0});},
  beton(b){b.box(0,-.2,.7,1,.2,1.4,'hgrau',{b:0});b.box(0,.02,1.36,.98,.86,.04,'glas',{b:0});b.box(0,.9,1.36,1,.05,.06,'metall',{b:0});},
  wand(b){b.box(0,-.16,0,.05,1.05,1.25,'holz',{b:0});},
  solar(b){b.box(0,0,0,1,.05,1.65,'solar',{b:0});b.box(0,.051,0,.02,.004,1.65,'metall',{b:0});b.box(-.49,.05,0,.02,.006,1.65,'metall',{b:0});b.box(.49,.05,0,.02,.006,1.65,'metall',{b:0});b.box(0,.05,.81,1,.006,.02,'metall',{b:0});b.box(0,.05,-.81,1,.006,.02,'metall',{b:0});},
  lukarne(b){b.box(0,0,0,1.5,1.35,2.4,'weiss',{b:0});b.prof([[1.35,1.3],[1.35,1.42],[-1.35,1.42],[-1.35,1.3]],2.1,'ziegel',{b:0});b.add(new THREE.CylinderGeometry(0,1.25,.62,4,1).rotateY(Math.PI/4).scale(1.1,1,1.55).translate(0,1.7,0),'ziegel');b.box(0,.35,1.2,.8,.85,.04,'glas',{b:0});b.box(0,.33,1.19,.95,1.0,.03,'weiss',{b:0});},
  hecke(b){b.box(0,0,0,3,1.25,.75,'laub',{b:.12});for(let i=0;i<5;i++)b.box(-1.2+i*.6,.9+.1*(i%2),(i%2-.5)*.12,.7,.45,.72,i%2?'laub':'laub2',{b:.12});},
  zaun(b){for(const x of[-1.5,1.5])b.box(x,0,0,.09,1.05,.09,'holzd',{b:0});for(const y of[.3,.68])b.box(0,y,0,3,.1,.03,'holz2',{b:0});},
  auto(b){b.prof([[2.1,.3],[2.12,.78],[1.75,.86],[1.25,1.42],[-.35,1.45],[-1.05,.9],[-2.05,.76],[-2.15,.5],[-2.1,.3]],1.74,'weiss',{b:.09});for(const s of[-1,1])b.feld(s>0?[[.885,.9,1.5],[.885,.9,-.85],[.82,1.36,-.3],[.82,1.36,1.15]]:[[-.82,1.36,1.15],[-.82,1.36,-.3],[-.885,.9,-.85],[-.885,.9,1.5]],'glas');
    b.feld([[.76,.93,-1.06],[-.76,.93,-1.06],[-.68,1.4,-.42],[.68,1.4,-.42]],'glas');b.feld([[-.76,.93,1.74],[.76,.93,1.74],[.68,1.38,1.3],[-.68,1.38,1.3]],'glas');b.raeder([-1.3,1.28],.32,.2,.87);for(const s of[-1,1]){b.box(s*.6,.6,-2.1,.36,.13,.06,'licht',{b:0});b.box(s*.66,.68,2.1,.3,.14,.05,'rlicht',{b:0});}},
  schirm(b){b.zyl([0,0,0],[0,2.35,0],.03,'hgrau',{n:6});b.zyl([0,2.05,0],[0,2.5,0],1.45,'schirm',{r2:.04,n:8,offen:true});b.box(0,.68,0,1.5,.05,.85,'holz2',{b:0});for(const s of[-1,1]){b.box(s*.62,0,0,.06,.68,.6,'holzd',{b:0});b.box(0,.42,s*.72,1.5,.04,.28,'holz2',{b:0});b.box(0,0,s*.72,1.2,.42,.05,'holzd',{b:0});}},
  trampolin(b){b.zyl([0,.75,0],[0,.79,0],1.75,'schwarz',{n:16});b.zyl([0,.73,0],[0,.81,0],1.95,'blau',{n:16,offen:true});for(let i=0;i<6;i++){const a=i/6*Math.PI*2,c=Math.cos(a)*1.9,s=Math.sin(a)*1.9;b.zyl([c,0,s],[c,2.4,s],.025,'hgrau',{n:5});}},
  beige(b){b.box(0,0,0,2.6,1.35,.5,'holzd',{b:0});for(let i=0;i<9;i++)for(let j=0;j<5;j++)b.zyl([-1.16+i*.29,.14+j*.26,.24],[-1.16+i*.29,.14+j*.26,.3],.125,(i*3+j)%4?'holz2':'holz',{n:6});b.box(0,1.36,.05,2.8,.05,.75,'dgrau',{b:0,rx:.12});},
  fahne(b){b.zyl([0,0,0],[0,8,0],.045,'weiss',{n:6});b.box(.86,6.2,0,1.6,1.6,.02,'rot',{b:0});b.box(.86,6.52,0,.32,.96,.03,'weiss',{b:0});b.box(.86,6.84,0,.96,.32,.03,'weiss',{b:0});}
};
const GEO={},geo=k=>{if(GEO[k])return GEO[k];const b=new Bau(true);T[k](b);return GEO[k]=b.fertig();};
const LACK=[0xd8dadc,0xb9bdc2,0x4a4e54,0x1b1d20,0x8f1c1c,0x234a78,0x6d7f8c,0x2e4034,0xc9c2b2].map(c=>new THREE.Color(c)),WEISS=new THREE.Color(1,1,1);
export function createDorf(scene,S,{dach,frei}){const K=new Map(),lp=new THREE.Vector3(1e9,0,0),M=new THREE.Matrix4(),N=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),P=new THREE.Vector3(),SC=new THREE.Vector3(),C=new THREE.Color();let hoch=true,z0=-1,t0=0;
  const L=new Map(),put=(k,m,c)=>{let l=L.get(k);if(!l)L.set(k,l=[]);l.push(m.clone(),c||WEISS);};
  // H: [x,z,base,top,w,d,winkel,fac,form,hr,stil,saat] – lokale x = Breite (Traufseite), z = First
  function haus(H){const [x,z,base,top,w,d,a,fac,sh,hr,stil,s0]=H,ca=Math.cos(a),sa=Math.sin(a);let s=s0|0;const r=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};if(fac!==0)return;
    const lok=(u,y,v,ry=0,rx=0,rz=0,sx=1,sy=1,sz=1)=>M.compose(P.set(x+u*ca+v*sa,y,z-u*sa+v*ca),Q.setFromEuler(E.set(rx,a+ry,rz)),SC.set(sx,sy,sz));
    const gross=w*d,hw=w/2,hd=d/2,Hh=top-base-.6,fl=Math.max(1,Math.floor(Hh/2.8+.3)),fh=Hh/fl,vorn=S.heightAt(x+sa*(hd+9),z+ca*(hd+9))<S.heightAt(x-sa*(hd+9),z-ca*(hd+9))?1:-1;
    const nb=Math.hypot(1,hr/hw),w1=Math.atan2(hr,hw);
    if(stil===1&&gross>38&&gross<520){
      if(sh===1){const ue=1.35,ug=1.55,len=hw*nb+ue;for(const q of[-1,1]){const m=(hw+ue/nb)/2;/* Mitte der Dachfläche */put('vorsprung',lok(q*m,top+hr*(1-m/hw)-.02,0,0,0,-q*w1,len,1,d+2*ug),dach(H));}}
      const bk=Math.hypot(x-lp.x,z-lp.z)<110?'balkon':'balkonF',n=Math.max(2,Math.floor(w-.5)),b0=-(n-1)/2;for(const q of r()<.55?[vorn,-vorn]:[vorn])for(let f=1;f<fl+(sh===1&&hr>2.6&&w>7?1:0);f++){const attic=f===fl,m=attic?Math.max(2,Math.floor(w*.42)):n,c0=attic?-(m-1)/2:b0,y=base+.6+fh*f;for(let i=0;i<m;i++)put(bk,lok((c0+i)*q,y,q*hd,q>0?0:Math.PI));if(bk==='balkon')for(const e of[-1,1])put('wand',lok(e*m/2,y,q*(hd+.62)));}
      if(r()<.34){const q=r()<.5?-1:1;put('beige',lok(q*(hw+.32),S.heightAt(x+q*hw*ca,z-q*hw*sa),(r()-.5)*d*.4,q*Math.PI/2));}
      if(r()<.16){const u=(hw+2.5)*(r()<.5?-1:1),v=vorn*(hd+3.5),X=x+u*ca+v*sa,Z=z-u*sa+v*ca;if(frei(X,Z,.5))put('fahne',N.compose(P.set(X,S.heightAt(X,Z),Z),Q.setFromEuler(E.set(0,.9,0)),SC.set(1,1,1)));}
    }else if(stil!==1&&gross>50&&gross<340){
      if(sh===1&&hr>2){if(r()<.24){// Solaranlage auf der sonnigeren Seite
          const sx=ca,sz=-sa,q=sz>0?1:-1;if(Math.abs(sz)>.25||Math.abs(sx)>.8){const nx=Math.max(2,Math.floor(d*.62)),nr=Math.max(1,Math.min(3,Math.floor(hw*nb*.62/1.68)));for(let i=0;i<nx;i++)for(let j=0;j<nr;j++){const t=.22+(j+.5)*1.68/(hw*nb),m=hw*t;put('solar',lok(q*m,top+hr*(1-t)+.09,(i-(nx-1)/2)*1.02,Math.PI/2,0,0).multiply(N.makeRotationX(q*w1)));}}}
        else if(hr>2.7&&r()<.42){const n=d>12?2:1;for(const q of[-1,1])for(let i=0;i<n;i++)put('lukarne',lok(q*hw*.52,top+hr*.30,(n>1?(i-.5)*d*.42:0),q*Math.PI/2),dach(H));}}
      if(gross<230&&r()<.42){const q=r()<.5?-1:1,ab=hd+3.2+r()*2.5,m=Math.floor((w+5)/3);for(let i=0;i<m;i++){const u=(i-(m-1)/2)*3,v=q*ab,X=x+u*ca+v*sa,Z=z-u*sa+v*ca;if(frei(X,Z,1.2))put('hecke',N.compose(P.set(X,S.heightAt(X,Z)-.1,Z),Q.setFromEuler(E.set(0,a,0)),SC.set(1,.85+r()*.45,1)));}}
      if(gross<230&&r()<.13){const u=(hw+3.6)*(r()<.5?-1:1),X=x+u*ca,Z=z-u*sa;if(frei(X,Z,2.2))put('trampolin',N.compose(P.set(X,S.heightAt(X,Z),Z),Q.identity(),SC.set(1,1,1)));}}
    if(gross>38&&gross<340){
      if(r()<(stil===1?.38:.5)){const q=r()<.5?-1:1,u=q*(hw+2.4),v=(r()-.5)*d*.5,X=x+u*ca+v*sa,Z=z-u*sa+v*ca,y=S.heightAt(X,Z);if(frei(X,Z,2.3)&&Math.abs(S.heightAt(X+2*sa,Z+2*ca)-S.heightAt(X-2*sa,Z-2*ca))<.9)put('auto',N.compose(P.set(X,y+.02,Z),Q.setFromEuler(E.set(-Math.atan2(S.heightAt(X+2*sa,Z+2*ca)-S.heightAt(X-2*sa,Z-2*ca),4),a+(r()<.5?0:Math.PI),0)),SC.set(1,1,1)),LACK[Math.floor(r()*LACK.length)]);}
      if(r()<.24){const v=vorn*(hd+(stil===1?4.2:3.4)),u=(r()-.5)*w*.6,X=x+u*ca+v*sa,Z=z-u*sa+v*ca;if(frei(X,Z,1.4))put('schirm',N.compose(P.set(X,S.heightAt(X,Z),Z),Q.setFromEuler(E.set(0,r()*3,0)),SC.set(1,1,1)));}
      if(stil===1&&r()<.22){const v=vorn*(hd+7),m=Math.floor((w+6)/3);for(let i=0;i<m;i++){const u=(i-(m-1)/2)*3,X=x+u*ca+v*sa,Z=z-u*sa+v*ca;if(frei(X,Z,.6))put('zaun',N.compose(P.set(X,S.heightAt(X,Z)-.05,Z),Q.setFromEuler(E.set(0,a,Math.atan2(S.heightAt(X+ca*1.5,Z-sa*1.5)-S.heightAt(X-ca*1.5,Z+sa*1.5),3))),SC.set(1,1,1)));}}}}
  return {
    tick(cp,agl,nah,R=330,zahl=0){if(agl>260||!nah){if(hoch)return;hoch=true;lp.x=1e9;for(const I of K.values())I.visible=false;return;}const jt=performance.now();if(!hoch&&Math.hypot(cp.x-lp.x,cp.z-lp.z)<40&&!(zahl!==z0&&jt-t0>1200))return;hoch=false;lp.copy(cp);z0=zahl;t0=jt;/* neu füllen auch, wenn inzwischen Häuser dazugekommen sind */L.clear();nah(cp.x,cp.z,R,haus);
      for(const [k,I] of K)if(!L.has(k))I.visible=false;
      for(const [k,l] of L){const n=l.length/2;let I=K.get(k);if(!I||I.instanceMatrix.count<n){if(I){scene.remove(I);I.dispose();}I=new THREE.InstancedMesh(geo(k),fzMat(),Math.ceil(n*1.4)+16);I.receiveShadow=true;I.castShadow=/vorsprung|balkon$|hecke|auto|schirm|lukarne/.test(k);I.frustumCulled=false;I.name='dorf-'+k;I.setColorAt(0,WEISS);K.set(k,I);scene.add(I);}
        I.visible=true;I.count=n;for(let i=0;i<n;i++){I.setMatrixAt(i,l[i*2]);I.setColorAt(i,C.copy(l[i*2+1]));}I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true;}L.clear();},
    neu(){lp.x=1e9;},stat:()=>Object.fromEntries([...K].map(([k,I])=>[k,I.visible?I.count:0]))};}
