// Fahrwerksbeine aus der Nähe (17.1, Punkt 99): Hydraulik- und Bremsleitungen mit Schellen, Schilder und Kolbenring – sie fehlen den Beinen der Vorlagen.
// g: Bein (Ursprung = Drehpunkt), ziel: Mitte der Achse im Bein, R: Radhalbmesser, spur: halbe Spur der Zwillingsräder
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
let ST=null;const stoffe=()=>ST||(ST={schlauch:new THREE.MeshStandardMaterial({color:0x17181a,roughness:.62}),rohr:new THREE.MeshStandardMaterial({color:0xa9afb5,roughness:.32,metalness:.8}),schelle:new THREE.MeshStandardMaterial({color:0x8b9197,roughness:.45,metalness:.6}),rot:new THREE.MeshStandardMaterial({color:0xa81c1c,roughness:.6}),gelb:new THREE.MeshStandardMaterial({color:0xc9a227,roughness:.6})});
export function leitungen(g,ziel,R,spur,nose,achse,wagen){g.updateMatrixWorld(true);const S=stoffe(),V=THREE.Vector3,SA=new Map(),dazu=o=>{o.updateMatrix();const k=o.geometry.applyMatrix4(o.matrix);if(!SA.has(o.material))SA.set(o.material,[]);SA.get(o.material).push(k);},inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),mm=new THREE.Matrix4(),d=achse.clone().negate().normalize();
  let ob=-1e9;{const p=new V();g.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;mm.multiplyMatrices(inv,o.matrixWorld);const a=o.geometry.attributes.position;for(let v=0;v<a.count;v+=2){p.fromBufferAttribute(a,v).applyMatrix4(mm).sub(ziel);const h=-p.dot(d);if(p.addScaledVector(d,h).length()<R*.4)ob=Math.max(ob,h);}});}
  const len=Math.min(6,ob);if(!(len>.7))return;const O=ziel.clone().addScaledVector(d,-len);/* oberes Ende des Beins auf der Achse des Federbeins */
  // Umfang des Beins in mehreren Höhen: Abstand der Punkte zur Achse (nur nahe Punkte zählen)
  const q=new V(),B=Array.from({length:12},()=>[]);for(const w of[g])w.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;mm.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position;for(let v=0;v<p.count;v++){q.fromBufferAttribute(p,v).applyMatrix4(mm).sub(O);const t=q.dot(d)/len;if(t<0||t>=1)continue;const r=q.addScaledVector(d,-t*len).length();if(r<R*.55)B[t*12|0].push(r);}});
  const rad=t=>{for(let k=Math.min(11,t*12|0),s=0;s<4;s++){const L=B[Math.max(0,k-s)];if(L.length>5){L.sort((a,b)=>a-b);return L[L.length*.6|0];}}return R*.2;};
  const quer=new V(1,0,0).addScaledVector(d,-d.x).normalize(),hint=new V().crossVectors(d,quer).normalize();if(hint.z<0)hint.negate();
  const an=(t,w,r)=>O.clone().addScaledVector(d,t*len).addScaledVector(quer,Math.cos(w)*r).addScaledVector(hint,Math.sin(w)*r);
  const rohr=(L,r,m)=>dazu(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),Math.max(8,L.length*5),r,6),m));
  const t0=.10,t1=nose?.72:.80,k=Math.max(.6,Math.min(1.25,R/.6));
  for(const[w,r,m]of[[1.15,.012*k,S.rohr],[1.42,.014*k,S.schlauch],[1.70,.010*k,S.rohr]]){const L=[];for(let i=0;i<=7;i++){const t=t0+(t1-t0)*i/7;L.push(an(t,w,rad(t)+r+.004));}
    if(m===S.schlauch&&!nose&&!wagen){/* Bremsschlauch: hängt am Ende in einem Bogen durch und geht zur Bremse */for(const s of[-1,1]){const e=L[L.length-1],z=ziel.clone().addScaledVector(quer,s*Math.max(.08,spur*.42)).addScaledVector(hint,R*.24);rohr([L[L.length-2].clone(),e.clone(),e.clone().addScaledVector(hint,.09*k).addScaledVector(d,len*.05).addScaledVector(quer,s*.05),z.clone().addScaledVector(hint,.05*k).addScaledVector(d,-R*.16),z],r,m);}}
    rohr(L,r,m);}
  for(let i=1;i<6;i++){const t=t0+(t1-t0)*i/6,r=rad(t),o=new THREE.Mesh(new THREE.BoxGeometry(.13*k,.022,.045*k),S.schelle);o.position.copy(an(t,1.42,r+.012));o.quaternion.setFromUnitVectors(new V(0,-1,0),d);dazu(o);}
  // Schild und roter Sicherungsstift vorne
  {const t=.34,r=rad(t)+.004,o=new THREE.Mesh(new THREE.PlaneGeometry(.085*k,.12*k),S.gelb),n=hint.clone().negate();o.position.copy(an(t,-Math.PI/2,r+.004));o.up.set(0,1,0);o.lookAt(o.position.clone().add(n));dazu(o);}
  for(const[m,L]of SA){const o=new THREE.Mesh(mergeGeometries(L,false),m);o.castShadow=true;o.name='leitung';g.add(o);}}
