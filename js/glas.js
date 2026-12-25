// 16.34 (Punkt 60): Scheiben als echte Flächen statt als Löcher im Lackbild – Glas mit Himmelsspiegelung, Dichtung, Metallrahmen und Laibung als eigene Netze.
// Kanten bleiben dadurch aus jeder Entfernung sauber (vorher ausgefranst wie Treppen, weil die Löcher aus Bildpunkten bestanden).
import * as THREE from 'three';
const V=()=>new THREE.Vector3();
// Glas über einem Innenraum: dunkelt ihn um op ab, die Spiegelung kommt dazu
// 16.34 (Luis: «nicht blau, … ein bisschen dunkler wie mit einer Tönung»): Rauchglas – der Innenraum scheint nur dunkel durch, der Himmel spiegelt sich schwach und fast farblos
export const glas=(op=.68,ref=1.25,farbe=0x4a453b)=>new THREE.MeshStandardMaterial({color:farbe,roughness:.05,metalness:1,envMapIntensity:ref,transparent:true,opacity:op,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false});
// Glas ohne Innenraum dahinter (Kabinenfenster): dunkel, spiegelnd
export const glasZu=()=>new THREE.MeshPhysicalMaterial({color:0x0c0d0e,roughness:.08,metalness:.0,envMapIntensity:.55,clearcoat:.6,clearcoatRoughness:.04});
const M={};export const stoffe=()=>M.gummi?M:Object.assign(M,{gummi:new THREE.MeshStandardMaterial({color:0x08090b,roughness:.75,metalness:0}),rahmen:new THREE.MeshStandardMaterial({color:0xb4bac0,roughness:.34,metalness:.85,envMapIntensity:.9}),laibung:new THREE.MeshStandardMaterial({color:0x14171a,roughness:.8,metalness:.1,side:THREE.DoubleSide})});
// Umriss → Richtung nach aussen in der Hautfläche. P, N: Punkte und Normalen (THREE.Vector3)
function aussen(P,N){const n=P.length,c=V();for(const p of P)c.add(p);c.divideScalar(n);const O=[];let s=0;for(let i=0;i<n;i++){const t=P[(i+1)%n].clone().sub(P[(i+n-1)%n]).normalize(),o=V().crossVectors(t,N[i]).normalize();O.push(o);s+=o.dot(V().subVectors(P[i],c));}if(s<0)for(const o of O)o.negate();return O;}
const netz=(pos,ix,N,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();
  // Wicklung: die Mehrheit der Flächen soll zur Hautnormalen zeigen
  if(N){const q=g.attributes.normal;let s=0;for(let i=0;i<q.count;i++){const v=N[Math.floor(i/m)%N.length];s+=q.getX(i)*v.x+q.getY(i)*v.y+q.getZ(i)*v.z;}if(s<0){for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t;}g.setIndex(ix);g.computeVertexNormals();}}return g;};
// Leiste entlang des Umrisses: Profil [[Abstand nach aussen, Höhe über der Haut],…]
export function leiste(P,N,prof,nur=null){const O=aussen(P,N),n=P.length,m=prof.length,pos=[],ix=[];for(let i=0;i<n;i++)for(const [a,h] of prof)pos.push(P[i].x+O[i].x*a+N[i].x*h,P[i].y+O[i].y*a+N[i].y*h,P[i].z+O[i].z*a+N[i].z*h);
  for(let i=0;i<n;i++){if(nur&&!(nur(P[i])&&nur(P[(i+1)%n])))continue;for(let k=0;k<m-1;k++){const a=i*m+k,b=a+1,c=(i+1)%n*m+k,d=c+1;ix.push(a,c,b,b,c,d);}}return netz(pos,ix,N,m);}
// Scheibe über den Umriss: Ringe zur Mitte, Höhe h über der Haut
export function scheibe(P,N,h=0,ringe=4){const n=P.length,c=V(),cn=V();for(let i=0;i<n;i++){c.add(P[i]);cn.add(N[i]);}c.divideScalar(n);cn.normalize();const pos=[],ix=[];for(let r=0;r<ringe;r++)for(let i=0;i<n;i++){const t=r/ringe,p=P[i].clone().lerp(c,t),w=N[i].clone().lerp(cn,t).normalize();pos.push(p.x+w.x*h,p.y+w.y*h,p.z+w.z*h);}pos.push(c.x+cn.x*h,c.y+cn.y*h,c.z+cn.z*h);
  for(let r=0;r<ringe-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}for(let i=0;i<n;i++)ix.push((ringe-1)*n+i,(ringe-1)*n+(i+1)%n,ringe*n);return netz(pos,ix,[cn],pos.length);}
// Offene Ränder eines Netzes (Fensteröffnungen) als Schleifen von Punkten; near: Rundung zum Verschweissen (1/m)
export function raender(g,near=250){const p=g.attributes.position,ix=g.index?g.index.array:null,n=ix?ix.length:p.count,id=new Map(),P=[],of=new Int32Array(p.count);for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*near)+','+Math.round(p.getY(i)*near)+','+Math.round(p.getZ(i)*near);let v=id.get(k);if(v===undefined){v=P.length;id.set(k,v);P.push(new THREE.Vector3().fromBufferAttribute(p,i));}of[i]=v;}
  const E=new Map();for(let t=0;t<n;t+=3)for(let e=0;e<3;e++){const a=of[ix?ix[t+e]:t+e],b=of[ix?ix[t+(e+1)%3]:t+(e+1)%3];if(a===b)continue;const k=a<b?a*1e6+b:b*1e6+a;E.set(k,(E.get(k)||0)+1);}
  const nb=new Map(),da=(a,b)=>{const l=nb.get(a);if(l)l.push(b);else nb.set(a,[b]);};for(const [k,c] of E)if(c===1){const a=Math.floor(k/1e6),b=k%1e6;da(a,b);da(b,a);}
  const seen=new Set(),O=[];for(const s of nb.keys()){if(seen.has(s))continue;const L=[s];seen.add(s);let c=s;for(;;){const m=nb.get(c).find(x=>!seen.has(x));if(m===undefined)break;seen.add(m);L.push(m);c=m;}if(L.length>2&&nb.get(c).includes(s))O.push(L.map(i=>P[i]));}return O;}
// Normale einer Schleife (nach aussen: weg von Punkt m)
export function schleifeN(L,m){const c=V(),N=V();for(const p of L)c.add(p);c.divideScalar(L.length);for(let i=0;i<L.length;i++)N.add(V().subVectors(L[i],c).cross(V().subVectors(L[(i+1)%L.length],c)));N.normalize();if(N.dot(V().subVectors(c,m))<0)N.negate();return{c,N};}
