// 16.25: einfacher Innenraum hinter den Cockpitscheiben, von aussen gesehen (Wände, Blendschutz, Sitze, zwei Piloten) – ein Netz, rund 500 Dreiecke.
// Masse in Metern: d = Abstand von der Nase, y = über der Rumpfmitte. Gebaut für die Nase von L-320neo/L-321neo.
import * as THREE from 'three';
import {leut} from './insassen.js';
let geo=null,geoL=null,mat=null,matL=null;
function bau(){const P=[],N=[],C=[],col=new THREE.Color(),a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3(),m=new THREE.Vector3();
  const tri=(p,q,r,c,zu)=>{a.subVectors(q,p);b.subVectors(r,p);n.crossVectors(a,b);if(n.lengthSq()<1e-12)return;n.normalize();m.copy(p).add(q).add(r).divideScalar(3).sub(zu);const innen=zu.innen;let L=[p,q,r];if((n.dot(m)>0)===!!innen){n.negate();L=[p,r,q];}
    for(const v of L){P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b);}};
  const V=(x,y,d)=>new THREE.Vector3(x,y,d),f=(h,k=1)=>{col.set(h);return{r:col.r*k,g:col.g*k,b:col.b*k};},quad=(p,q,r,s,c,z)=>{tri(p,q,r,c,z);tri(p,r,s,c,z);};
  // Hülle: Querschnitte von vorne nach hinten, nach innen gerichtet
  const M=V(0,0.35,2.7);M.innen=true;const S=[/* d, halbe Breite bei y −0,35 / 0,3 / 0,7 / 0,95, Decke */[1.55,1.12,0.84,0.1,0.02,0.6],[1.8,1.25,0.99,0.42,0.05,0.84],[2.05,1.38,1.14,0.88,0.38,1.05],[2.5,1.53,1.32,1.08,0.88,1.18],[3.0,1.66,1.5,1.26,1.09,1.24],[3.6,1.74,1.66,1.44,1.28,1.26]].map(([d,a,b,c,e,h])=>[[-a,-0.35],[-b,0.3],[-c,Math.min(0.7,h)],[-e,Math.min(0.95,h)],[-e*0.6,h],[e*0.6,h],[e,Math.min(0.95,h)],[c,Math.min(0.7,h)],[b,0.3],[a,-0.35]].map(q=>V(q[0],q[1],d)));
  for(let i=0;i<S.length-1;i++)for(let k=0;k<10;k++)quad(S[i][k],S[i][(k+1)%10],S[i+1][(k+1)%10],S[i+1][k],f(k===9?0x2b2f33:k===4?0x6b7a81:0x8498a0,k===9?0.6:0.95),M);
  {const R=S[S.length-1];for(let k=1;k<9;k++)tri(R[0],R[k],R[k+1],f(0x8798a0,0.9),M);const D=V(0,0.35,2.7);D.innen=true;quad(V(-0.3,-0.35,3.59),V(0.3,-0.35,3.59),V(0.3,0.98,3.59),V(-0.3,0.98,3.59),f(0xa9b5b9,0.9),D);}
  const kasten=(x0,x1,y0,y1,d0,d1,c,sx=1)=>{const z=V((x0+x1)/2,(y0+y1)/2,(d0+d1)/2),q=[];for(const d of [d0,d1])for(const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]])q.push(V(z.x+(x-z.x)*(y===y1?sx:1),y,d));
    for(const L of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])quad(...L.map(i=>q[i]),c,z);};
  const kugel=(x,y,d,rx,ry,rz,c,u=10,v=7)=>{const z=V(x,y,d),pt=(i,k)=>{const t=i/u*Math.PI*2,s=k/v*Math.PI;return V(x+rx*Math.sin(s)*Math.cos(t),y+ry*Math.cos(s),d+rz*Math.sin(s)*Math.sin(t));};
    for(let k=0;k<v;k++)for(let i=0;i<u;i++)quad(pt(i,k),pt(i+1,k),pt(i+1,k+1),pt(i,k+1),typeof c==='function'?c(k/v,i/u):c,z);};
  // Blendschutz über dem Instrumentenbrett, Überkopfpanel, Mittelkonsole
  {const z=V(0,-0.5,2);quad(V(-0.74,0.40,1.66),V(0.74,0.40,1.66),V(0.96,0.40,2.12),V(-0.96,0.40,2.12),f(0x23282b,0.8),z);z.set(0,0.3,1.5);quad(V(-0.96,0.40,2.12),V(0.96,0.40,2.12),V(0.98,-0.35,2.2),V(-0.98,-0.35,2.2),f(0x4c585d,0.5),z);}
  kasten(-0.3,0.3,1.0,1.06,2.25,3.0,f(0x8fa0a6,0.8));kasten(-0.2,0.2,-0.35,0.12,2.2,3.1,f(0x5b686e,0.45));
  const netz=()=>{const g=new THREE.BufferGeometry();for(const [k,A] of [['position',P],['normal',N],['color',C]]){g.setAttribute(k,new THREE.Float32BufferAttribute(A,3));A.length=0;}g.computeBoundingSphere();return g;};
  for(const s of [-1,1]){const x=s*0.53;kasten(x-0.25,x+0.25,-0.1,0.62,2.98,3.08,f(0x33424f,1.1),0.8);kasten(x-0.13,x+0.13,0.64,0.82,2.98,3.06,f(0x3a4a58,1.1),0.85);kasten(x-0.26,x+0.26,-0.16,-0.05,2.5,3.05,f(0x33424f,0.5));}
  const raum=netz();// ab hier die Piloten (17.5: abschaltbar)
  for(const s of [-1,1]){const x=s*0.53,hemd=f(0xe4e7e8,1),haut=f(s<0?0xc2916f:0xd9a987,1),haar=f(s<0?0x33261e:0x5d4530,1);
    kugel(x,0.36,2.83,0.23,0.27,0.14,hemd);kugel(x,0.72,2.8,0.082,0.115,0.1,(k,i)=>k<0.25||(k<0.68&&i>0.02&&i<0.48)?haar:haut);kasten(x-0.05,x+0.05,0.54,0.64,2.79,2.87,haut);kasten(x-0.062,x+0.062,0.725,0.752,2.7,2.74,f(0x15171a,1));/* Sonnenbrille */kasten(x-0.03,x+0.03,0.3,0.56,2.66,2.71,f(0x14181f,1));/* Krawatte */
    for(const t of [-1,1]){kasten(x+t*0.095-0.018,x+t*0.095+0.018,0.67,0.75,2.79,2.86,f(0x1a1c1f,0.8));/* Kopfhörer */const p=V(x+t*0.21,0.46,2.8),q=V(x+t*0.17,0.22,2.35),h=V(0,0.06,0),w=V(0.05,0,0),z=V(x,0.2,2.6);quad(p.clone().sub(h),p.clone().add(h),q.clone().add(h),q.clone().sub(h),hemd,z);quad(p.clone().sub(w),p.clone().add(w),q.clone().add(w),q.clone().sub(w),hemd,z);}
  }
  return[raum,netz()];}
// z = Lage der Nasenspitze im Modell
export function kanzel(z){if(!geo){[geo,geoL]=bau();mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.85,metalness:0});matL=leut(mat.clone());}
  const m=new THREE.Mesh(geo,mat);m.position.z=z;m.name='fgInner';m.userData.innenraum=1;m.receiveShadow=true;const l=new THREE.Mesh(geoL,matL);l.name='fgInner';l.userData.innenraum=1;l.receiveShadow=true;m.add(l);return m;}
// Glas: spiegelt den Himmel, lässt den Innenraum durchscheinen (Spiegelung kommt dazu, statt mit der Deckkraft schwächer zu werden)
export const kanzelGlas=()=>new THREE.MeshStandardMaterial({color:0x4a453b,roughness:0.05,metalness:1,envMapIntensity:1.25,transparent:true,opacity:0.66,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false});
