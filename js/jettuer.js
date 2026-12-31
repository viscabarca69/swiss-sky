// 17.20 (Punkte 139, 195): Türen der Verkehrsjets als echte Teile auf der Haut – Türblatt mit gerundeter Kante, dunkle Fuge, Rahmen, Fenster mit Metallring, versenkter Griff, Schwelle.
// Dazu Notausstiege, Frachttüren (rechts), Servicedeckel, statische Öffnungen, Auslassventil und scharfe Beschriftung. Ersetzt die gemalten Linien der Lackierung.
// Alles in den Achsen des Modells (x rechts, y oben, −z vorn, Ursprung Rumpfmitte). H(y0,z,dx,dy) = äusserste Haut (tueren.js/haut), yc(z) = Mittellinie, Lackierung = (Anteil der Länge, Winkel um yc).
import * as THREE from 'three';
import {einmal} from './device.js';
const TAU=2*Math.PI,V3=THREE.Vector3;
// Fläche einer Türe: Punkt (u nach hinten, v nach oben, h über der Haut) auf der rechten Seite. art 'w': waagrechte Strahlen (Türen), 'p': Winkel um die Mittellinie (Bauch, Deckel)
function flaeche(H,yc,o){const st=.08,nu=Math.ceil((o.b/2+(o.t?.52:.24))/st)+1,nv=Math.ceil((o.h/2+.24)/st)+1,W=2*nu+1,X=new Float32Array(W*(2*nv+1)),R0=o.a!=null?H(yc(o.z),o.z,Math.sin(o.a*TAU),Math.cos(o.a*TAU)):0;if(o.a!=null&&!R0)return null;
  const phi=v=>o.a*TAU-v/R0;let leer=0;for(let j=-nv;j<=nv;j++)for(let i=-nu;i<=nu;i++){const z=o.z+i*st,v=j*st,k=(j+nv)*W+i+nu,p=o.a!=null?H(yc(z),z,Math.sin(phi(v)),Math.cos(phi(v))):H(o.y+v,z,1,0);X[k]=p===null?NaN:p;if(p===null)leer++;}if(leer>X.length*.5)return null;
  /* Fensterlöcher und Ritzen: aus den Nachbarn füllen, danach glätten */const F=[];X.forEach((e,k)=>{if(e!==e)F.push(k);});for(let q=0;q<60&&F.some(k=>isNaN(X[k]));q++){const N=[];for(const k of F)if(isNaN(X[k])){const i=k%W,n=[i?X[k-1]:NaN,i<W-1?X[k+1]:NaN,X[k-W],X[k+W]].filter(e=>e>-1e9);if(n.length)N.push([k,n.reduce((a,b)=>a+b)/n.length]);}for(const[k,e]of N)X[k]=e;}
  for(let q=0;q<20;q++)for(const k of F){const i=k%W,n=[i?X[k-1]:NaN,i<W-1?X[k+1]:NaN,X[k-W],X[k+W]].filter(e=>e>-1e9);X[k]=n.reduce((a,b)=>a+b)/n.length;}
  const w4=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));/* Catmull-Rom: zwischen den Strahlen gewölbt wie die Haut */
  const r=(u,v)=>{const a=Math.min(Math.max(u/st+nu,1),2*nu-1.001),b=Math.min(Math.max(v/st+nv,1),2*nv-1.001),i=a|0,j=b|0,f=a-i,g=b-j,z=q=>{const k=q*W+i;return w4(X[k-1],X[k],X[k+1],X[k+2],f);};return w4(z(j-1),z(j),z(j+1),z(j+2),g);};
  const roh=(u,v,q)=>{const z=o.z+u,d=r(u,v);return o.a!=null?q.set(d*Math.sin(phi(v)),yc(z)+d*Math.cos(phi(v)),z):q.set(d,o.y+v,z);};
  const A=new V3(),B=new V3(),C=new V3(),D=new V3(),N=new V3();
  return{P(u,v,h,q){const e=.14;roh(u+e,v,A);roh(u-e,v,B);roh(u,v+e,C);roh(u,v-e,D);N.subVectors(C,D).cross(A.sub(B)).normalize();if(N.x<0)N.negate();roh(u,v,q).addScaledVector(N,h);return N;}};}
// Umriss mit runden Ecken (r), n Punkte je Ecke; e = Abstand nach aussen
export function rand(b,h,r,e=0,n=6){const o=[],B=b/2,Hh=h/2;r=Math.min(r,B,Hh);for(const[x,y,q]of[[B-r,Hh-r,0],[-B+r,Hh-r,1],[-B+r,-Hh+r,2],[B-r,-Hh+r,3]])for(let k=0;k<=n;k++){const w=(q+k/n)*Math.PI/2;o.push([x+Math.cos(w)*(r+e),y+Math.sin(w)*(r+e)]);}
  /* lange Seiten unterteilen, damit sie der Wölbung folgen */const f=[];o.forEach((p,i)=>{const q=o[(i+1)%o.length],m=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.07);for(let k=0;k<Math.max(1,m);k++)f.push([p[0]+(q[0]-p[0])*k/Math.max(1,m),p[1]+(q[1]-p[1])*k/Math.max(1,m)]);});return f;}
const oval=(b,h,n=20)=>Array.from({length:n},(_,k)=>{const w=k/n*TAU,c=Math.cos(w),d=Math.sin(w),l=Math.pow(Math.pow(Math.abs(c),3)+Math.pow(Math.abs(d),3),-1/3);return[c*l*b/2,d*l*h/2];});
class Netz{constructor(uv){this.p=[];this.n=[];this.c=[];this.t=[];this.i=[];this.uv=uv;}
  // Ringe aus Umrissen: L = [{U: Umriss, h: Höhe, f: Farbfaktor, k: Neigung der Normalen nach aussen}]
  punkt(F,u,v,h,s,f,ku=0,kv=0,uv){const q=new V3(),N=F.P(u,v,h,q);const n=N.clone();if(ku||kv){const e=new V3(),a=new V3(),b=new V3();F.P(u+.05,v,h,a);e.subVectors(a,q).normalize();n.addScaledVector(e,ku);F.P(u,v+.05,h,b);e.subVectors(b,q).normalize();n.addScaledVector(e,kv);n.normalize();}
    this.p.push(s*q.x,q.y,q.z);this.n.push(s*n.x,n.y,n.z);const c=Array.isArray(f)?f:[f,f,f];this.c.push(...c);this.t.push(...(uv||(this.uv?this.uv(s*q.x,q.y,q.z):[0,0])));return this.p.length/3-1;}
  band(F,A,B,s){const n=A.U.length,a=A.U.map((q,i)=>this.eck(F,A,i,s)),b=B.U.map((q,i)=>this.eck(F,B,i,s));for(let i=0;i<n;i++){const j=(i+1)%n;this.dreh(a[i],b[i],a[j],s);this.dreh(b[i],b[j],a[j],s);}}
  eck(F,R,i,s){const U=R.U,n=U.length,p=U[(i+n-1)%n],q=U[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,k=R.k||0;return this.punkt(F,U[i][0]+(R.x||0),U[i][1]+(R.y||0),R.h,s,typeof R.f==='function'?R.f(U[i][0],U[i][1]):R.f??1,dy/l*k,-dx/l*k);}
  dreh(a,b,c,s){s>0?this.i.push(a,b,c):this.i.push(a,c,b);}
  // gefüllte Fläche: Zeilen von unten nach oben zwischen den Rändern des Umrisses
  voll(F,R,s,nu=7,nv){const U=R.U,ys=U.map(q=>q[1]),y0=Math.min(...ys),y1=Math.max(...ys),Y=[...new Set(ys.map(y=>+y.toFixed(4)))].sort((a,b)=>a-b),Z=[];for(const y of Y)if(!Z.length||y-Z[Z.length-1]>.006)Z.push(y);void nv;Z[Z.length-1]=y1;Z[0]=y0;const sp=y=>{let a=9,b=-9;const yy=Math.min(y1-1e-5,Math.max(y0+1e-5,y));U.forEach((q,i)=>{const r=U[(i+1)%U.length];if(q[1]>yy!==r[1]>yy){const u=q[0]+(r[0]-q[0])*(yy-q[1])/(r[1]-q[1]);a=Math.min(a,u);b=Math.max(b,u);}});return[a,b];};
    let v0=null;for(const y of Z){const[a,b]=sp(y),v=[];for(let k=0;k<=nu;k++){const u=a+(b-a)*k/nu;v.push(this.punkt(F,u+(R.x||0),y+(R.y||0),R.h,s,typeof R.f==='function'?R.f(u,y):R.f??1));}if(v0)for(let k=0;k<nu;k++){this.dreh(v0[k],v[k],v0[k+1],s);this.dreh(v0[k+1],v[k],v[k+1],s);}v0=v;}}
  kasten(F,u,v,b,h,h0,h1,s,f=1){const r=Math.min(b,h)*.22;this.band(F,{U:rand(b,h,r,0,2),x:u,y:v,h:h0,k:3,f:.8*f},{U:rand(b,h,r,-.004,2),x:u,y:v,h:h1,k:.8,f},s);this.voll(F,{U:rand(b,h,r,-.004,2),x:u,y:v,h:h1,f},s,2);}
  tafel(F,u,v,b,h,ho,s,t){const n=Math.max(2,Math.ceil(b/.2));const I=[];for(let j=0;j<=1;j++)for(let k=0;k<=n;k++){const a=k/n;I.push(this.punkt(F,u+(a-.5)*b,v+(.5-j)*h,ho,s,1,0,0,[t[0]+(s>0?1-a:a)*(t[2]-t[0]),1-(t[1]+j*(t[3]-t[1]))]));}for(let k=0;k<n;k++){this.dreh(I[k],I[k+1],I[k+n+1],s);this.dreh(I[k+1],I[k+n+2],I[k+n+1],s);}}
  fertig(){if(!this.i.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.t,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeBoundingSphere();g.computeBoundingBox();return g;}}
// Beschriftung: Zeilen im Bild, je 1/8 hoch
export const ZEILEN=['EXIT','STATIC PORT · KEEP CLEAR','POTABLE WATER','GROUND CONNECTION','WASTE SERVICE','HYDRAULIC','PUSH TO OPEN','CARGO DOOR'];
const BR=[.16,.86,.5,.66,.5,.36,.46,.42];/* Anteil der Bildbreite */
let ST=null;
export function schriftBild(){if(ST)return ST;const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.clearRect(0,0,1024,512);x.textBaseline='middle';x.textAlign='left';ZEILEN.forEach((t,i)=>{x.fillStyle=i===1||i===6?'#a8322c':'#3a404a';let g=46;x.font=`700 ${g}px Arial`;const w=x.measureText(t).width,z=BR[i]*1024-8;x.save();x.translate(4,i*64+33);x.scale(z/w,1);x.fillText(t,0,0);x.restore();});ST=new THREE.CanvasTexture(c);ST.colorSpace=THREE.SRGBColorSpace;ST.anisotropy=8;return einmal(ST);}
// o: {H, yc, n0, L, tueren:[{z,y,b,h,t,fenster:{y,b,h}}], fracht:[{z,b,h,a}], deckel:[{z,a,b,h,s,zeile}], statik:[{z,a}], ventil:{z,a}}
export function jetTueren(o){const{H,HL=H,yc,n0,L}=o,fl=(q,s)=>flaeche(s>0?H:HL,yc,q),uv=o.uv||((x,y,z)=>{let v=Math.atan2(x,y-yc(z))/TAU;if(v<0)v+=1;return[(z-n0)/L,v];}),haut=new Netz(uv),dk=new Netz(),me=new Netz(),gl=new Netz(),te=new Netz(),sw=[.05,.053,.06],spalt=.013;
  const schrift=(F,i,u,v,h,s,ho=.004)=>{const b=h*16*BR[i]*(1.0);te.tafel(F,u,v,b,h,ho,s,[0,i/8,BR[i],(i+1)/8]);};
  const blatt=(F,b,h,r,s,hoch,loch)=>{const A=rand(b,h,r,-.012),rg=(e,q)=>({U:rand(b,h,r,e),...q});
    dk.band(F,rg(spalt+.004,{h:.004,f:sw}),rg(-.004,{h:.004,f:sw}),s);/* Fuge */
    haut.band(F,rg(.1,{h:.002,k:.8,f:.985}),rg(.085,{h:.0075,k:.2,f:1}),s);haut.band(F,rg(.085,{h:.0075,f:1}),rg(spalt+.012,{h:.0105,f:1}),s);haut.band(F,rg(spalt+.012,{h:.0105,k:-.5,f:.95}),rg(spalt,{h:.001,k:-2.5,f:.5}),s);/* Rahmen */
    haut.band(F,rg(0,{h:.001,k:2.5,f:.55}),rg(-.012,{h:hoch,k:.6,f:.97}),s);/* Kante des Blatts */
    if(!loch){haut.voll(F,{U:A,h:hoch},s,8);return;}
    /* Blatt mit Loch um das Kabinenfenster */const I=oval(loch.b+.05,loch.h+.05,A.length).map(q=>[q[0]+loch.u,q[1]+loch.v]),S=(p,q)=>{const a=Math.atan2(p[1]-loch.v,p[0]-loch.u),e=Math.atan2(q[1]-loch.v,q[0]-loch.u);return a-e;},P0=A.slice().sort(S),Q0=I.slice().sort(S);let v0=null;const nk=b>1?9:3;for(let k=0;k<=nk;k++){const v=P0.map((p,i)=>haut.punkt(F,p[0]+(Q0[i][0]-p[0])*k/nk,p[1]+(Q0[i][1]-p[1])*k/nk,k===nk?.006:hoch,s,1));if(v0)for(let i=0;i<v.length;i++){const j=(i+1)%v.length;haut.dreh(v0[i],v[i],v0[j],s);haut.dreh(v[i],v[j],v0[j],s);}v0=v;}};
  const griff=(F,u,v,b,h,s,ho)=>{dk.band(F,{U:rand(b,h,h*.3,.008,3),x:u,y:v,h:ho+.0005,f:[.2,.21,.22]},{U:rand(b,h,h*.3,0,3),x:u,y:v,h:ho+.0015,f:[.12,.13,.14]},s);dk.voll(F,{U:rand(b,h,h*.3,0,3),x:u,y:v,h:ho+.0015,f:(p,q)=>{const k=.03+.07*(.5-q/h);return[k,k,k*1.05];}},s,3);me.kasten(F,u-b*.02,v+h*.05,b*.78,h*.3,ho+.002,ho+.016,s,.9);};
  for(const t of o.tueren||[]){const{b,h}=t,ho=.0135;for(const s of t.s||[1,-1]){const F=fl(t,s);if(!F)continue;
      if(t.t==='III'){blatt(F,b,h,b*.3,s,ho,t.fenster);me.kasten(F,0,h/2-.075,.13,.05,ho,ho+.006,s,.85);dk.band(F,{U:rand(.13,.05,.012,.02,2),y:h/2-.075,h:ho+.001,f:[.55,.05,.06]},{U:rand(.13,.05,.012,.006,2),y:h/2-.075,h:ho+.001,f:[.55,.05,.06]},s);continue;}
      blatt(F,b,h,t.r||.16,s,ho,t.t==='L'?t.fenster:null);
      if(t.t==='K'||t.t==='L'){/* 17.20: kleine Flugzeuge – Türe mit Treppe, Gepäck- und Frachttüre: Griff, Scharniere, Verschlüsse */const[gu,gv]=t.griff;griff(F,gu,gv,.2,.075,s,ho);const n=Math.max(2,Math.round(b/.45));for(let i=0;i<n;i++){const u=(i+.5)/n*b-b/2;me.kasten(F,u,t.sch*(h/2+.004),b/n*.45,.032,.011,.019,s,.75);}for(const v of[-.3,.3]){me.band(F,{U:oval(.05,.05,12),x:b/2-.06,y:v*h,h:ho,k:1,f:.7},{U:oval(.005,.005,12),x:b/2-.06,y:v*h,h:ho+.002,f:.85},s);me.band(F,{U:oval(.05,.05,12),x:-b/2+.06,y:v*h,h:ho,k:1,f:.7},{U:oval(.005,.005,12),x:-b/2+.06,y:v*h,h:ho+.002,f:.85},s);}continue;}
      /* Fenster der Türe */{const W=[.2,.27],y=.42,R=(e,q)=>({U:oval(W[0]+2*e,W[1]+2*e,24),y,...q});me.band(F,R(.026,{h:ho,k:2,f:.8}),R(.018,{h:ho+.007,k:.2,f:1}),s);me.band(F,R(.018,{h:ho+.007,f:1}),R(.006,{h:ho+.007,k:-.2,f:.95}),s);me.band(F,R(.006,{h:ho+.007,k:-2,f:.5}),R(0,{h:ho+.001,k:-2,f:.35}),s);gl.voll(F,{...R(.002,{h:ho+.0016})},s,6);}
      griff(F,b/2-.26,-.17,.28,.11,s,ho);
      dk.kasten(F,b/2-.26,-.34,.05,.05,ho,ho+.004,s,.12);/* Anzeige «Rutsche scharf» */
      if(t.t!=='I'){me.kasten(F,0,-h/2-.072,b*.86,.07,.008,.0145,s,.82);/* Schwelle: blankes Trittblech */}
      schrift(F,0,b/2+.3,-.02,.075,s);}}
  for(const c of o.fracht||[]){const s=1,F=fl(c,s);if(!F)continue;const ho=.0135,{b,h}=c;blatt(F,b,h,.13,s,ho);
    const n=Math.max(3,Math.round(b/.42));for(let i=0;i<n;i++){const u=(i+.5)/n*b-b/2;me.kasten(F,u,h/2+.012,b/n*.7,.05,.011,.022,s,.75);/* Scharniere oben */dk.kasten(F,u,-h/2+.085,.075,.045,ho,ho+.003,s,.16);me.kasten(F,u,-h/2+.085,.05,.014,ho+.003,ho+.008,s,.8);/* Verschlüsse unten */}
    griff(F,b>1.4?-.2:0,-h/2+.26,.26,.1,s,ho);for(const u of b>1.4?[-b*.36,b*.36]:[0]){me.band(F,{U:oval(.07,.07,12),x:u,y:-h/2+.3,h:ho,k:1,f:.8},{U:oval(.05,.05,12),x:u,y:-h/2+.3,h:ho+.005,f:.9},s);gl.voll(F,{U:oval(.052,.052,12),x:u,y:-h/2+.3,h:ho+.003},s,3);}/* Gucklöcher der Riegel */
    schrift(F,7,0,h/2-.2,.07,s,ho+.002);}
  for(const d of o.deckel||[]){const s=d.s,F=fl(d,s);if(!F)continue;const{b,h}=d;dk.band(F,{U:rand(b,h,.045,.005,3),h:.003,f:sw},{U:rand(b,h,.045,-.004,3),h:.003,f:sw},s);haut.band(F,{U:rand(b,h,.045,-.003,3),h:.001,k:2,f:.6},{U:rand(b,h,.045,-.009,3),h:.0065,k:.4,f:.98},s);haut.voll(F,{U:rand(b,h,.045,-.009,3),h:.0065,f:.985},s,4);
    for(const u of[-.32,.32])me.band(F,{U:oval(.036,.036,10),x:u*b,y:-h*.36,h:.0066,f:.6},{U:oval(.004,.004,10),x:u*b,y:-h*.36,h:.0075,f:.75},s);if(d.zeile!=null)schrift(F,d.zeile,0,-h/2-.07,.055,s);}
  for(const q of o.statik||[])for(const s of[1,-1]){const F=fl({...q,b:.36,h:.36},s);if(!F)continue;dk.band(F,{U:rand(.34,.34,.05,.012,3),h:.003,f:[.42,.06,.06]},{U:rand(.34,.34,.05,0,3),h:.003,f:[.42,.06,.06]},s);me.voll(F,{U:rand(.34,.34,.05,0,3),h:.0035,f:.8},s,3);for(const u of[-.09,0,.09])dk.voll(F,{U:oval(.022,.022,10),x:u,h:.006,f:[.01,.01,.01]},s,2);schrift(F,1,0,-.24,.055,s);}
  if(o.ventil){const s=-1,F=fl({...o.ventil,b:.62,h:.42},s);if(F){me.band(F,{U:rand(.62,.42,.05,.03,3),h:0,k:1,f:.7},{U:rand(.62,.42,.05,0,3),h:.008,f:.8},s);dk.voll(F,{U:rand(.62,.42,.05,0,3),h:.006,f:[.012,.013,.015]},s,3);for(const v of[.09,-.09])me.kasten(F,0,v,.54,.12,.008,.022,s,.85);}}
  return{haut:haut.fertig(),dunkel:dk.fertig(),metall:me.fertig(),glas:gl.fertig(),schrift:te.fertig()};}
let MT=null;
export function jetTuerStoffe(){return MT||(MT={dunkel:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.05,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),metall:new THREE.MeshStandardMaterial({color:0xc6cacf,vertexColors:true,roughness:.36,metalness:.7,envMapIntensity:1.1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),glas:new THREE.MeshStandardMaterial({color:0x141a21,roughness:.07,metalness:.15,envMapIntensity:1.1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  schrift:new THREE.MeshStandardMaterial({map:schriftBild(),transparent:true,opacity:.82,roughness:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})});}
