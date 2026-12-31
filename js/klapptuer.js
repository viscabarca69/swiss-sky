// 17.18 (170, 171, 139): Türen der Kleinen und Helikopter – die Haut wird entlang der Fuge aufgeschnitten, das Türblatt (mit Lack, Scheibe und Griff) bewegt sich, dahinter sieht man die echte Kabine.
// Der Bauplan steht in parts.tueren: [{s: −1 links | 1 rechts, U: Umriss [[z,y],…] (gewölbt nach aussen), art: 'schiebe' | 'schwenk', netze: [Haut, Innenhaut, Scheibe], x: (z,y) → halbe Breite, weg, winkel, flug: darf im Schweben offen sein}]
// Zu = Originalnetze; geschnitten wird erst beim ersten Öffnen.
import * as THREE from 'three';
import {teilen} from './tuer.js';
const V3=THREE.Vector3,cl=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>{t=cl(t,0,1);return t*t*(3-2*t);};
// Umriss gegen den Uhrzeiger in (z, y), nur die gewölbte Hülle (so schneidet teilen())
function huelle(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const k=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=L=>{const o=[];for(const p of L){while(o.length>1&&k(o[o.length-2],o[o.length-1],p)<=1e-9)o.pop();o.push(p);}o.pop();return o;};return[...h(P),...h(P.slice().reverse())];}
const drin=(U,z,y)=>U.every((q,i)=>{const r=U[(i+1)%U.length];return(r[0]-q[0])*(y-q[1])-(r[1]-q[1])*(z-q[0])>=0;});
let ST=null;const stoffe=()=>ST||(ST={gummi:new THREE.MeshStandardMaterial({color:0x121316,roughness:.8,side:THREE.DoubleSide}),rahmen:new THREE.MeshStandardMaterial({color:0x5b6067,roughness:.5,metalness:.4,side:THREE.DoubleSide})});
function bauen(model,D){const inv=new THREE.Matrix4(),sp=new THREE.Matrix4().makeScale(-1,1,1),T=new THREE.Group(),S=stoffe(),N=new Map(),L=[];T.name='klapptueren';model.updateMatrixWorld(true);inv.copy(model.matrixWorld).invert();
  for(const d of D){const U=huelle(d.U),bb=[Math.min(...U.map(e=>e[0])),Math.max(...U.map(e=>e[0])),Math.min(...U.map(e=>e[1])),Math.max(...U.map(e=>e[1]))],fl=new THREE.Group(),zM=(bb[0]+bb[1])/2,yM=(bb[2]+bb[3])/2,A=new V3(d.s*(d.x(d.art==='schwenk'?bb[0]+.02:zM,yM)-.01),yM,d.art==='schwenk'?bb[0]+.015:zM),mit=[],dz=d.dz||0;
    const wand=d.netze.map(q=>{const M=new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld);return{q,M,Ms:d.s<0?M:sp.clone().multiply(M)};});
    // Umriss im Bezug der Netze: bei Helikoptern steht der Rumpf ohne Versatz im Modell
    for(const w of wand){const g=N.get(w.q)?.h||w.q.geometry,r=teilen(g,w.Ms,U,bb,-.12);if(!r)continue;const alt=N.get(w.q);if(alt)alt.h.dispose();N.set(w.q,{g:alt?alt.g:w.q.geometry,h:r.ho});const m=new THREE.Mesh(r.hi,w.q.material);m.matrixAutoUpdate=false;m.matrix.makeTranslation(-A.x,-A.y,-A.z).multiply(w.M);m.castShadow=w.q.castShadow;m.receiveShadow=true;m.renderOrder=w.q.renderOrder;fl.add(m);}
    // Griffe und andere Kleinteile auf dem Blatt gehen mit
    const b3=new THREE.Box3(),c=new V3(),gr=new V3();for(const q of model.children[0].children){if(!q.isMesh||d.netze.includes(q)||!q.geometry||!q.visible)continue;if(!q.geometry.boundingBox)q.geometry.computeBoundingBox();b3.copy(q.geometry.boundingBox).applyMatrix4(c&&new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld));b3.getCenter(c);b3.getSize(gr);if(gr.length()>.45||c.x*d.s<0||!drin(U,c.z,c.y)||Math.abs(Math.abs(c.x)-d.x(c.z,c.y))>.07)continue;
      const k=new THREE.Mesh(q.geometry,q.material);k.matrixAutoUpdate=false;k.matrix.makeTranslation(-A.x,-A.y,-A.z).multiply(new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld));fl.add(k);mit.push(q);}
    // Rand des Blatts und Dichtung in der Öffnung
    const fein=[];U.forEach((p,i)=>{const r=U[(i+1)%U.length],n=Math.max(1,Math.ceil(Math.hypot(r[0]-p[0],r[1]-p[1])/.06));for(let k=0;k<n;k++)fein.push([p[0]+(r[0]-p[0])*k/n,p[1]+(r[1]-p[1])*k/n]);});
    const band=(a,b,k,o)=>{const p=[],ix=[],n=fein.length;fein.forEach(([z,y],i)=>{const x=d.x(z,y),zz=zM+(z-zM)*k,yy=yM+(y-yM)*k;p.push(d.s*(x-a)-o.x,yy-o.y,zz-o.z,d.s*(x-b)-o.x,yy-o.y,zz-o.z);const j=(i+1)%n;ix.push(i*2,i*2+1,j*2+1,i*2,j*2+1,j*2);});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;};
    const nul=new V3();const r1=new THREE.Mesh(band(.001,.030,.999,A),S.rahmen),r2=new THREE.Mesh(band(.0,.055,1,nul),S.gummi);r1.castShadow=true;fl.add(r1);T.add(r2);
    if(d.art==='schiebe'){/* Laufschiene oben und unten in der Öffnung */const zz=[bb[0]+.05,bb[1]-.05];for(const y of [bb[2]+.02,bb[3]-.02]){const s=new THREE.Mesh(new THREE.BoxGeometry(.03,.018,zz[1]-zz[0]),S.rahmen);s.position.set(d.s*(d.x(zM,y)-.07),y,zM);T.add(s);}}
    void dz;T.add(fl);L.push({d,fl,A,mit,r2,t:-1});}
  model.add(T);
  const setz=(i,t)=>{const k=L[i],d=k.d;if(k.t===t)return;k.t=t;if(d.art==='schiebe'){const a=weich(t/.22),b=weich((t-.16)/.84);k.fl.position.set(k.A.x+d.s*(.075*a+(d.aus||0)*b),k.A.y-.02*b,k.A.z+d.weg*b);}else{k.fl.position.copy(k.A);k.fl.rotation.y=d.s*(d.winkel||1.15)*weich(t);}};
  // offen = eine der Türen ist nicht zu → geschnittene Netze zeigen
  let an=null;const zeig=offen=>{if(an===offen)return;an=offen;T.visible=offen;for(const[q,v]of N)q.geometry=offen?v.h:v.g;for(const k of L)for(const m of k.mit)m.visible=!offen;};zeig(false);
  return{L,setz,zeig,T};}
export function klappen(model){const P=model&&model.userData.parts;if(!P||!P.tueren)return null;return P._kl||(P._kl={ziel:0,ton:0,t:P.tueren.map(()=>0),B:null});}
export function klappenStell(model,t){const K=klappen(model);if(!K)return;K.B=K.B||bauen(model,model.userData.parts.tueren);K.t.fill(t);K.t.forEach((_,i)=>K.B.setz(i,t));K.B.zeig(t>0);}
// je Bild: k.ziel 0 zu · 1 alle offen · 2 nur was im Flug offen sein darf (Seitentüre links)
export function klappenTick(model,dt){const K=klappen(model);if(!K||!K.ziel&&!K.B)return;const D=model.userData.parts.tueren;let off=false,vor=0;if(!K.B)K.B=bauen(model,D);
  D.forEach((d,i)=>{const z=K.ziel===1||K.ziel===2&&d.flug?1:0,v=dt/(d.art==='schiebe'?1.9:1.3);const a=K.t[i];K.t[i]=a<z?Math.min(z,a+v):Math.max(z,a-v);if(K.t[i]!==a)vor=1;if(K.t[i]>0)off=true;K.B.setz(i,K.t[i]);});K.B.zeig(off);K.laeuft=vor;}
