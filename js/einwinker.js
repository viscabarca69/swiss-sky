// 16.33 (Punkt 36): Einwinker – steht nach der Landung vor dem Standplatz und führt mit zwei Leuchtstäben ein (geradeaus, links, rechts, langsamer, Halt),
// geht beim Pushback mit Kopfhörer neben der Nase mit und gibt danach oder beim Abrollen aus eigener Kraft mit erhobenem Stab frei. Handzeichen nach ICAO Anhang 2.
import * as THREE from 'three';
import {Bau,fzMat} from './fahrzeuge.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,H=Math.PI/180,V=new THREE.Vector3();
let GEO=null;function geos(){if(GEO)return GEO;const g={};
  {const b=new Bau(true);b.box(0,.80,0,.40,.14,.24,'hose',{b:.05});b.box(0,.90,0,.42,.54,.24,'weste',{b:.07});b.box(0,1.02,0,.436,.05,.256,'hgrau',{b:.01});b.box(0,1.20,0,.436,.05,.256,'hgrau',{b:.01});for(const s of[-1,1])b.box(s*.13,.92,0,.05,.50,.256,'hgrau',{b:.01});b.box(0,1.42,0,.12,.1,.12,'haut',{b:.03});b.box(0,1.49,-.005,.165,.23,.195,'haut',{b:.06});b.box(0,1.63,.01,.20,.11,.24,'weste',{b:.05});b.box(0,1.66,-.13,.17,.02,.1,'weste',{b:0});
    for(const s of[-1,1])b.zyl([s*.082,1.60,.0],[s*.125,1.60,.0],.055,'schwarz',{n:12});b.zyl([-.11,1.62,0],[-.08,1.76,0],.012,'schwarz',{n:6});b.zyl([.11,1.62,0],[.08,1.76,0],.012,'schwarz',{n:6});b.zyl([-.08,1.76,0],[.08,1.76,0],.012,'schwarz',{n:6});b.zyl([.11,1.57,-.02],[.04,1.535,-.125],.008,'schwarz',{n:6});g.leib=b.fertig();}
  {const b=new Bau(true);b.box(0,-.42,0,.155,.44,.18,'hose',{b:.04});g.ober=b.fertig();}
  {const b=new Bau(true);b.box(0,-.40,0,.135,.42,.155,'hose',{b:.035});b.box(0,-.44,-.05,.125,.09,.28,'schwarz',{b:.03});b.box(0,-.16,0,.142,.04,.162,'hgrau',{b:.01});g.unter=b.fertig();}
  {const b=new Bau(true);b.zyl([0,.02,0],[0,-.30,0],.062,'weste',{n:10,r2:.052});g.arm=b.fertig();}
  {const b=new Bau(true);b.zyl([0,.01,0],[0,-.25,0],.052,'weste',{n:10,r2:.042});b.box(0,-.35,0,.075,.11,.085,'haut',{b:.025});b.zyl([0,-.27,0],[0,-.42,0],.022,'schwarz',{n:8});b.zyl([0,-.42,0],[0,-.86,0],.027,'stab',{n:10,r2:.022});g.hand=b.fertig();}
  return GEO=g;}
// eine Figur mit Gelenken: Schultern, Ellbogen, Hüften, Knie; blickt nach −z, rechter Arm bei +x
function figur(){const g=geos(),m=fzMat(),o=new THREE.Group(),L=[],teil=(q,p,x,y,z)=>{const e=new THREE.Group();e.position.set(x,y,z);const n=new THREE.Mesh(q,m);n.castShadow=n.receiveShadow=true;e.add(n);p.add(e);return e;};teil(g.leib,o,0,0,0);
  const A=[-1,1].map(s=>{const a=teil(g.arm,o,s*.245,1.375,0);a.rotation.order='ZXY';const h=teil(g.hand,a,0,-.30,0);h.rotation.order='ZXY';return{s,a,h};}),B=[-1,1].map(s=>{const a=teil(g.ober,o,s*.10,.86,0),u=teil(g.unter,a,0,-.42,0);return{s,a,u};});
  o.userData={A,B,L};return o;}
// Stellung je Arm: [Schulter seitlich, Schulter nach vorn, Ellbogen seitlich, Ellbogen nach vorn] in Grad; links, rechts
const Z={warten:()=>[[6,4,0,12],[6,4,0,12]],
  weiter:t=>{const k=(.5+.5*Math.sin(t*4.4))*62;return[[84,10,30+k,0],[84,10,30+k,0]];},
  rechts:t=>{const k=(.5+.5*Math.sin(t*4.4))*62;return[[90,0,0,0],[84,10,30+k,0]];},/* der linke Arm des Einwinkers zeigt für den Piloten nach rechts */
  links:t=>{const k=(.5+.5*Math.sin(t*4.4))*62;return[[84,10,30+k,0],[90,0,0,0]];},
  langsam:t=>{const k=(.5+.5*Math.sin(t*3.2))*34;return[[34+k,18,0,0],[34+k,18,0,0]];},
  halt:()=>[[156,10,66,0],[156,10,66,0]],
  frei:()=>[[8,4,0,14],[118,14,58,0]],
  gruss:()=>[[6,4,0,8],[78,38,112,0]]};
export function createEinwinker({scene,terrain,VF,haus}){let f=null,G0=null,pose='warten',ph=0,xz=[0,0],ry=0,alt=null,t=0,frei=0,rolle=null,cur=[[6,4,0,12],[6,4,0,12]];
  const holen=()=>{if(!f){f=figur();f.visible=false;scene.add(f);}return f;},weg=()=>{if(f)f.visible=false;rolle=null;};
  function setz(x,z,r,dt,geh){const o=holen(),S=terrain();if(!o.visible||!geh){xz=[x,z];ry=r;}else{const dx=x-xz[0],dz=z-xz[1],d=Math.hypot(dx,dz),v=Math.min(d,dt*(d>4?3.2:1.9));if(d>.03){xz[0]+=dx/d*v;xz[1]+=dz/d*v;}let a=(d>.6?Math.atan2(-dx,-dz):r)-ry;a=Math.atan2(Math.sin(a),Math.cos(a));ry+=a*Math.min(1,dt*7);ph+=v*3.9;}
    o.visible=true;o.position.set(xz[0],S.heightAt(xz[0],xz[1]),xz[1]);o.rotation.y=ry;}
  function haltung(n,dt,geht){pose=n;const Q=Z[n](t),k=Math.min(1,dt*(n==='halt'?7:9)),u=f.userData;u.A.forEach(({s,a,h},i)=>{for(let j=0;j<4;j++)cur[i][j]+=(Q[i][j]-cur[i][j])*k;const c=cur[i];a.rotation.set(c[1]*H,0,s*c[0]*H);h.rotation.set(c[3]*H,0,s*c[2]*H);});
    const w=geht?1:0;f.userData.w=(f.userData.w||0)+(w-(f.userData.w||0))*Math.min(1,dt*6);const g=f.userData.w;u.B.forEach(({s,a,u:kn})=>{const q=Math.sin(ph+(s>0?0:Math.PI));a.rotation.x=q*.48*g;kn.rotation.x=-Math.max(0,Math.sin(ph+(s>0?0:Math.PI)-1.1))*.75*g;});f.position.y+=Math.abs(Math.cos(ph))*.025*g;}
  const X={weg(){weg();G0=null;alt=null;frei=0;},get pose(){return rolle?pose:null;},get ort(){return rolle?[...xz]:null;},
    // dk = Andockhilfe {d, l} (Abstand zum Halt, seitlich) oder null; nase = Abstand Nase ab Flugzeugmitte
    tick(G,F,dt,dk,nase){if(!G||!F||F.P.heli){weg();return;}if(G0!==G){X.weg();G0=G;}t+=dt;V.set(0,0,-1).applyQuaternion(F.q);const vl=Math.hypot(V.x,V.z)||1,fx=V.x/vl,fz=V.z/vl;const T=G.taxiHold,r0=xz.slice();let ziel=null;
      if(G.push){// mit Kopfhörer neben dem Bugrad mitgehen, auf der linken Seite
        rolle='push';const n=nase+1.2,s=4.4;ziel=[F.pos.x+fx*n+fz*s,F.pos.z+fz*n-fx*s,Math.atan2(-fx,-fz)+.35];setz(...ziel,dt,true);alt='push';frei=0;}
      else if(alt==='push'||rolle==='frei'){// Pushback fertig: zur Seite treten, Stab hoch, wenn das Flugzeug anrollt grüssen
        if(alt==='push'){alt='frei';rolle='frei';frei=t;const n=nase+9,s=nase*.5+9;X.f=[F.pos.x+fx*n+fz*s,F.pos.z+fz*n-fx*s];}const dx=F.pos.x-X.f[0],dz=F.pos.z-X.f[1];setz(X.f[0],X.f[1],Math.atan2(-dx,-dz),dt,true);if(Math.hypot(dx,dz)>130||t-frei>150)weg();}
      else if(T&&T.stand&&T.fx!=null&&F.onGround&&!(G.parked&&t-frei>28)){// Ankunft: vor der Nase in der Verlängerung der Leitlinie; steht dort eine Wand, links daneben
        const D=Math.hypot(F.pos.x-T.x,F.pos.z-T.z);if(D<170){rolle='ein';const k=T.x+','+T.z;if(X.k!==k){X.k=k;const back=nase*.64,ok=(v,l)=>{const x=T.x-T.fx*back+T.fx*(nase+v)+T.fz*l,z=T.z-T.fz*back+T.fz*(nase+v)-T.fx*l;return haus&&haus(x,z)?null:[x,z];};X.p=ok(13,0)||ok(9,0)||ok(6,7)||ok(2,11)||ok(-4,nase*.5+9)||ok(13,0);if(VF&&VF.FP)for(const q of VF.FP.liste)if(!q.weg&&Math.hypot(q.x-X.p[0],q.z-X.p[1])<2.5){X.p=ok(11,3.5)||X.p;break;}}
          const dx=F.pos.x-X.p[0],dz=F.pos.z-X.p[1];setz(X.p[0],X.p[1],Math.atan2(-dx,-dz),dt,f&&f.visible);if(!G.parked)frei=t;}else weg();}
      else if(rolle){weg();}
      if(!f||!f.visible||!rolle)return;const geht=Math.hypot(xz[0]-r0[0],xz[1]-r0[1])>.35*dt;
      let n='warten';if(rolle==='frei')n=geht?'warten':F.vel.length()>1.2?'gruss':'frei';else if(rolle==='ein'){const v=F.vel.length();n=G.parked?(t-frei<5?'halt':'warten'):dk?(dk.d<1.0?'halt':Math.abs(dk.l)>1.4&&dk.d>5?(dk.l>0?'links':'rechts'):v>4.5&&dk.d<30||v>2.2&&dk.d<8?'langsam':'weiter'):'weiter';}
      haltung(n,dt,geht);}};
  return X;}
