// 17.18 (170, 171, 139): Türen der Kleinen und Helikopter – die Haut wird entlang der Fuge aufgeschnitten, das Türblatt (mit Lack, Scheibe und Griff) bewegt sich, dahinter sieht man die echte Kabine.
// Der Bauplan steht in parts.tueren: [{s: −1 links | 1 rechts, U: Umriss [[z,y],…] (gewölbt nach aussen), art: 'schiebe' | 'schwenk', netze: [Haut, Innenhaut, Scheibe] (fehlt = selbst suchen, dann haut: Rumpf → Hautnetz), x: (z,y) → halbe Breite, weg, winkel, achse, flug: darf im Schweben offen sein} oder {art: 'haube', P: [z,y] Drehpunkt, winkel, teile: Rumpf → Netze}]
// Zu = Originalnetze; geschnitten wird erst beim ersten Öffnen.
import * as THREE from 'three';
import {teilen} from './tuer.js';
const V3=THREE.Vector3,cl=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>{t=cl(t,0,1);return t*t*(3-2*t);};
// Umriss gegen den Uhrzeiger in (z, y), nur die gewölbte Hülle (so schneidet teilen())
function huelle(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const k=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=L=>{const o=[];for(const p of L){while(o.length>1&&k(o[o.length-2],o[o.length-1],p)<=1e-9)o.pop();o.push(p);}o.pop();return o;};return[...h(P),...h(P.slice().reverse())];}
const drin=(U,z,y)=>U.every((q,i)=>{const r=U[(i+1)%U.length];return(r[0]-q[0])*(y-q[1])-(r[1]-q[1])*(z-q[0])>=0;});
let ST=null;const stoffe=()=>ST||(ST={gummi:new THREE.MeshStandardMaterial({color:0x121316,roughness:.8,side:THREE.DoubleSide}),rahmen:new THREE.MeshStandardMaterial({color:0x5b6067,roughness:.5,metalness:.4,side:THREE.DoubleSide}),blatt:new THREE.MeshStandardMaterial({color:0xa7abb0,roughness:.85,side:THREE.BackSide,emissive:0x2a2b2d}),wand:new THREE.MeshStandardMaterial({color:0x8f979c,roughness:.9,side:THREE.BackSide,emissive:0x1c1e20})});
function bauen(model,D){const inv=new THREE.Matrix4(),sp=new THREE.Matrix4().makeScale(-1,1,1),T=new THREE.Group(),S=stoffe(),N=new Map(),L=[],FU=new Set(),K=model.children[0],vis=model.visible;T.name='klapptueren';model.visible=true;model.updateMatrixWorld(true);inv.copy(model.matrixWorld).invert();
  const o0=K.position,lage=q=>new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld),b3=new THREE.Box3(),c=new V3(),gr=new V3(),box=q=>{if(!q.geometry.boundingBox)q.geometry.computeBoundingBox();return b3.copy(q.geometry.boundingBox).applyMatrix4(lage(q));},RC=new THREE.Raycaster(),O=new V3(),R=new V3();
  const zu=(q,A,M,fl)=>{const k=new THREE.Mesh(q.geometry,q.material);k.matrixAutoUpdate=false;k.matrix.makeTranslation(-A.x,-A.y,-A.z).multiply(M);k.castShadow=q.castShadow;k.receiveShadow=q.receiveShadow&&!q.material.transparent;k.renderOrder=q.renderOrder;fl.add(k);return k;};
  for(const d of D){const fl=new THREE.Group();
    if(d.art==='haube'){// ganze Haube aus Rahmen und Glas dreht um eine Querachse (y, z im Rumpf)
      const A=new V3(o0.x,d.P[1]+o0.y,d.P[0]+o0.z),mit=d.teile(K);for(const q of mit)zu(q,A,lage(q),fl);T.add(fl);L.push({d,fl,A,mit,t:-1});continue;}
    const U=huelle(d.U.map(([z,y])=>[z+o0.z,y+o0.y])),bb=[Math.min(...U.map(e=>e[0])),Math.max(...U.map(e=>e[0])),Math.min(...U.map(e=>e[1])),Math.max(...U.map(e=>e[1]))],zM=(bb[0]+bb[1])/2,yM=(bb[2]+bb[3])/2,mit=[];
    // halbe Rumpfbreite: gegeben oder mit einem Strahl von aussen auf die Haut
    const X=d.x?(z,y)=>d.x(z-o0.z,y-o0.y):(z,y)=>{O.set(d.s*3,y,z).applyMatrix4(model.matrixWorld);R.set(-d.s,0,0).transformDirection(model.matrixWorld);RC.set(O,R);RC.far=3;const h=RC.intersectObjects([].concat(d.haut(K)),false).find(h=>{const x=3-h.distance;return x>(d.xa||.12)&&x<(d.xb||2);});return h?3-h.distance:null;};
    // Rand fein unterteilen; Breite dort, Löcher aus den Nachbarn
    const fein=[];U.forEach((p,i)=>{const r=U[(i+1)%U.length],n=Math.max(1,Math.ceil(Math.hypot(r[0]-p[0],r[1]-p[1])/.06));for(let k=0;k<n;k++)fein.push([p[0]+(r[0]-p[0])*k/n,p[1]+(r[1]-p[1])*k/n]);});
    const FX=fein.map(([z,y])=>X(zM+(z-zM)*.998,yM+(y-yM)*.998)),nn=FX.length;for(let k=0;k<nn;k++)if(FX[k]==null)for(let q=1;q<nn;q++){const v=FX[(k+q)%nn]??FX[(k-q+nn)%nn];if(v!=null){FX[k]=v;break;}}
    const xMax=Math.max(...FX);let vz=bb[0]+.015,vx=FX[0],bd=9;if(d.achse){let zv=9e9;fein.forEach(([z,y])=>{if(Math.abs(y-yM)<.05&&z<zv)zv=z;});vz=zv+.01;}fein.forEach(([z,y],k)=>{const e=Math.hypot(z-vz,(y-yM)*.5);if(e<bd){bd=e;vx=FX[k];}});
    const A=d.art==='schwenk'?new V3(d.s*(vx-.01),yM,vz):new V3(d.s*(xMax-.01),yM,zM);
    let hatInnen=0;const haupt=[],hl=d.haut?[].concat(d.haut(K)):[];const wahl=d.netze||[];if(!d.netze)K.traverseVisible(q=>{if(!q.isMesh||q.isInstancedMesh||!q.geometry.attributes.position||Array.isArray(q.material))return;box(q);if(b3.min.z>bb[1]||b3.max.z<bb[0]||b3.min.y>bb[3]||b3.max.y<bb[2]||(d.s<0?b3.min.x>-.2:b3.max.x<.2))return;wahl.push(q);});
    for(const q of wahl){const M=lage(q),Ms=d.s<0?M:sp.clone().multiply(M),alt=N.get(q);/* kleine Teile, die ganz auf dem Blatt sitzen (Griff), gehen als Ganzes mit */
      if(!d.netze){box(q).getCenter(c);b3.getSize(gr);if(gr.length()<.45){const x=X(c.z,c.y);if(c.x*d.s>0&&drin(U,c.z,c.y)&&x!=null&&Math.abs(Math.abs(c.x)-x)<.07){zu(q,A,M,fl);mit.push(q);}continue;}}
      const r=teilen(alt?alt.h:q.geometry,Ms,U,bb,-.12,-(xMax+.10));if(!r)continue;const inn=q.material.name==='fgInner',m=new THREE.Mesh(r.hi,inn?S.blatt:q.material);
      if(!d.netze){/* liegt das Stück auf der Haut oder ist es Kabine dahinter? */const p=r.hi.attributes.position,st=Math.max(3,Math.floor(p.count/72)*3);let su=0,n=0;for(let i=0;i<p.count;i+=st){c.fromBufferAttribute(p,i).applyMatrix4(M);const x=X(c.z,c.y);if(x!=null){su+=Math.min(.5,Math.abs(Math.abs(c.x)-x));n++;}}if(!n?q.material.name==='fgInner':su/n>.055){r.hi.dispose();r.ho.dispose();continue;}}
      if(alt)alt.h.dispose();N.set(q,{g:alt?alt.g:q.geometry,h:r.ho});m.matrixAutoUpdate=false;m.matrix.makeTranslation(-A.x,-A.y,-A.z).multiply(M);m.castShadow=q.castShadow;m.receiveShadow=true;m.renderOrder=q.renderOrder;fl.add(m);if(inn)hatInnen=1;else if(!d.netze&&hl.includes(q))haupt.push([r.hi,M]);}
    if(haupt.length&&(!hatInnen||d.futter))for(const[g,M]of haupt){/* keine Innenhaut im Modell: Blatt innen verkleiden, Rumpf innen auskleiden */const m=new THREE.Mesh(g,S.blatt);m.matrixAutoUpdate=false;m.matrix.makeTranslation(-A.x-d.s*.026,-A.y,-A.z).multiply(M);fl.add(m);}
    if(d.futter)for(const q of hl)FU.add(q);
    if(d.netze)for(const q of K.children){if(!q.isMesh||d.netze.includes(q)||!q.geometry||!q.visible)continue;box(q).getCenter(c);b3.getSize(gr);if(gr.length()>.45||c.x*d.s<0||!drin(U,c.z,c.y)||Math.abs(Math.abs(c.x)-X(c.z,c.y))>.07)continue;zu(q,A,lage(q),fl);mit.push(q);}
    // Rand des Blatts und Dichtung in der Öffnung
    const band=(a,b,k,o)=>{const p=[],ix=[],n=nn;fein.forEach(([z,y],i)=>{const x=FX[i],zz=zM+(z-zM)*k,yy=yM+(y-yM)*k;p.push(d.s*(x-a)-o.x,yy-o.y,zz-o.z,d.s*(x-b)-o.x,yy-o.y,zz-o.z);const j=(i+1)%n;ix.push(i*2,i*2+1,j*2+1,i*2,j*2+1,j*2);});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;};
    const nul=new V3(),r1=new THREE.Mesh(band(.001,.030,.999,A),S.rahmen),r2=new THREE.Mesh(band(.0,.055,1,nul),S.gummi);r1.castShadow=true;fl.add(r1);T.add(r2);
    if(d.art==='schiebe'){/* Laufschiene oben und unten in der Öffnung */const zz=[bb[0]+.05,bb[1]-.05];for(const y of [bb[2]+.02,bb[3]-.02]){const s=new THREE.Mesh(new THREE.BoxGeometry(.03,.018,zz[1]-zz[0]),S.rahmen);s.position.set(d.s*((X(zM,y)??xMax)-.07),y,zM);T.add(s);}}
    T.add(fl);L.push({d,fl,A,mit,t:-1,ax:new V3(...(d.achse||[0,1,0])).multiply(new V3(d.s,1,1)).normalize()});}
  for(const q of FU){const m=new THREE.Mesh(N.get(q)?.h||q.geometry,S.wand);m.matrixAutoUpdate=false;m.matrix.copy(lage(q));T.add(m);}
  if(model.userData.parts.tuerRaum){const g=model.userData.parts.tuerRaum();g.position.copy(o0);T.add(g);}
  model.visible=vis;
  model.add(T);
  const setz=(i,t)=>{const k=L[i],d=k.d;if(k.t===t)return;k.t=t;if(d.art==='schiebe'){const a=weich(t/.22),b=weich((t-.16)/.84);k.fl.position.set(k.A.x+d.s*(.075*a+(d.aus||0)*b),k.A.y-.02*b,k.A.z+d.weg*b);}else if(d.art==='haube'){k.fl.position.copy(k.A);k.fl.rotation.x=d.winkel*weich(t);}else{k.fl.position.copy(k.A);k.fl.quaternion.setFromAxisAngle(k.ax,d.s*(d.winkel||1.15)*weich(t));}};
  // offen = eine der Türen ist nicht zu → geschnittene Netze zeigen
  let an=null;const zeig=offen=>{if(an===offen)return;an=offen;T.visible=offen;for(const[q,v]of N)q.geometry=offen?v.h:v.g;for(const k of L)for(const m of k.mit)m.visible=!offen;};zeig(false);
  return{L,setz,zeig,T};}
// vor dem Zusammenfassen gleicher Teile (aircraft.js optimizeModel): Haube, Haut und Griffe der Türen einzeln lassen
export function vorbereiten(root){const D=root.userData.parts.tueren,K=root.children[0];if(!D)return;const c=new V3(),g=new V3(),b=new THREE.Box3();for(const d of D){for(const k of ['teile','haut'])if(typeof d[k]==='function'){const L=[].concat(d[k](K));d['_'+k]=L;d[k]=()=>L;}
    if(d.netze){const U=huelle(d.U);d._klein=K.children.filter(q=>{if(!q.isMesh||d.netze.includes(q))return false;if(!q.geometry.boundingBox)q.geometry.computeBoundingBox();q.updateMatrix();b.copy(q.geometry.boundingBox).applyMatrix4(q.matrix);b.getSize(g);b.getCenter(c);return g.length()<.45&&c.x*d.s>0&&drin(U,c.z,c.y)&&Math.abs(Math.abs(c.x)-d.x(c.z,c.y))<.07;});}}}
export function klappen(model){const P=model&&model.userData.parts;if(!P||!P.tueren)return null;return P._kl||(P._kl={ziel:0,ton:0,t:P.tueren.map(()=>0),B:null});}
export function klappenStell(model,t){const K=klappen(model);if(!K)return;K.B=K.B||bauen(model,model.userData.parts.tueren);K.t.fill(t);K.t.forEach((_,i)=>K.B.setz(i,t));K.B.zeig(t>0);}
// je Bild: k.ziel 0 zu · 1 alle offen · 2 nur was im Flug offen sein darf (Seitentüre links)
export function klappenTick(model,dt){const K=klappen(model);if(!K||!K.ziel&&!K.B)return;const D=model.userData.parts.tueren;let off=false,vor=0;if(!K.B)K.B=bauen(model,D);
  D.forEach((d,i)=>{const z=K.ziel===1||K.ziel===2&&d.flug?1:0,v=dt/(d.art==='schiebe'?1.9:d.art==='haube'?2.2:1.3);const a=K.t[i];K.t[i]=a<z?Math.min(z,a+v):Math.max(z,a-v);if(K.t[i]!==a)vor=1;if(K.t[i]>0)off=true;K.B.setz(i,K.t[i]);});K.B.zeig(off);K.laeuft=vor;}
