// Umgebungsverdeckung (AO) für die L-350-Aussenhaut vorberechnen und als Graustufe je Eckpunkt in js/a350fg.js schreiben.
// Aufruf (nach tools/fg_a350.py): node tools/fg_ao.mjs   – braucht three und three-mesh-bvh (npm), z. B. NODE_PATH auf deren node_modules
// Pro Eckpunkt 64 Strahlen in die Halbkugel um die Normale (kosinusgewichtet), Treffer bis 7 m dunkeln ab (nah = stärker).
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import * as THREE from 'three';import {MeshBVH,acceleratedRaycast} from 'three-mesh-bvh';
THREE.Mesh.prototype.raycast=acceleratedRaycast;
const FILE=process.argv[2]?path.resolve(process.argv[2]):path.join(path.dirname(fileURLToPath(import.meta.url)),'..','js','a350fg.js');/* Aufruf: node tools/fg_ao.mjs [js/a343fg.js] */
const src=fs.readFileSync(FILE,'utf8'),i0=src.indexOf('{'),i1=src.lastIndexOf('}');const J=JSON.parse(src.slice(i0,i1+1));
const b64=s=>{const b=Buffer.from(s,'base64');return new Uint16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const geos=[];
for(const r of J.parts){const q=b64(r.p),pos=new Float32Array(q.length);for(let i=0;i<q.length;i++){const k=i%3;pos[i]=r.b[k]+q[i]/65535*(r.b[k+3]-r.b[k]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(b64(r.i)),1));g.computeVertexNormals();geos.push(g);}
// Gesamtgeometrie für die Strahlen (Fenster/Glas zählen nicht als Verdecker); bei mehreren Rümpfen in einer Datei (Präfix «f0:», «f1:» …)
// je Rumpf eine eigene Szene – gemeinsame Teile (ohne Präfix) werden mit dem ersten Rumpf gerechnet
const pre=n=>(/^(f\d+):/.exec(n)||[])[1]||'',PRE=[...new Set(J.parts.map(r=>pre(r.n)).filter(Boolean))];if(!PRE.length)PRE.push('');
const SC={};
for(const P of PRE){let n=0;const use=k=>{const r=J.parts[k];if(r.k==='glass'||r.k==='win')return false;const q=pre(r.n);return !q||q===P;};
  for(const [k,g] of geos.entries())if(use(k))n+=g.index.count;
  const all=new Float32Array(n*3);let o=0;
  for(const [k,g] of geos.entries()){if(!use(k))continue;const p=g.attributes.position,ix=g.index.array;for(let t=0;t<ix.length;t++){all[o++]=p.getX(ix[t]);all[o++]=p.getY(ix[t]);all[o++]=p.getZ(ix[t]);}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(all,3));G.boundsTree=new MeshBVH(G);
  SC[P]=new THREE.Mesh(G,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));}
const rc=new THREE.Raycaster();rc.firstHitOnly=true;rc.far=7;
const N=64,dirs=[];for(let i=0;i<N;i++){const u=(i+0.5)/N,ph=i*2.399963;const r=Math.sqrt(u);dirs.push([r*Math.cos(ph),r*Math.sin(ph),Math.sqrt(1-u)]);}
const nrm=new THREE.Vector3(),t1=new THREE.Vector3(),t2=new THREE.Vector3(),org=new THREE.Vector3(),d=new THREE.Vector3();const T0=Date.now();let tot=0;
for(const [k,g] of geos.entries()){const r=J.parts[k],p=g.attributes.position,nn=g.attributes.normal,ao=new Uint8Array(p.count);
  for(let v=0;v<p.count;v++){nrm.set(nn.getX(v),nn.getY(v),nn.getZ(v)).normalize();t1.set(Math.abs(nrm.x)<0.9?1:0,Math.abs(nrm.x)<0.9?0:1,0).cross(nrm).normalize();t2.crossVectors(nrm,t1);
    org.set(p.getX(v),p.getY(v),p.getZ(v)).addScaledVector(nrm,0.03);let occ=0;
    for(const [a,b,c] of dirs){d.set(0,0,0).addScaledVector(t1,a).addScaledVector(t2,b).addScaledVector(nrm,c).normalize();rc.set(org,d);const h=rc.intersectObject(SC[pre(r.n)||PRE[0]],false);if(h.length)occ+=1-0.6*h[0].distance/7;}
    const a=1-occ/N;ao[v]=Math.round(255*Math.min(1,0.28+0.72*a));}
  r.ao=Buffer.from(ao).toString('base64');tot+=p.count;}
fs.writeFileSync(FILE,src.slice(0,i0)+JSON.stringify(J)+src.slice(i1+1));
console.log('AO',tot,'Eckpunkte',((Date.now()-T0)/1000).toFixed(0),'s');
