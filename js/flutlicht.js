// 16.31 (Punkt 55): Vorfeld-Flutlicht. Weiche Lichtkegel auf dem Boden, die den Untergrund heller machen (Ziel × (1 + Licht)).
// Kein zusätzliches Szenenlicht (das würde alle Shader neu übersetzen); Flugzeuge und Fahrzeuge hellt env über E.vorfeld auf.
import * as THREE from 'three';
import {standsFor} from './taxinet.js';
export function createFlutlicht({scene,S,AIRPORTS,mehr}){const X={orte:[]};const U={uN:{value:0}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-130,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:'attribute vec3 aL;varying vec3 vL;varying float vD;void main(){vL=aL;vec4 m=modelViewMatrix*vec4(position,1.0);vD=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform float uN;varying vec3 vL;varying float vD;void main(){float r=length(vL.xy);if(r>=1.0)discard;float a=pow(1.0-r*r,2.0)*vL.z*uN*(1.0-smoothstep(5000.0,9000.0,vD));gl_FragColor=vec4(vec3(1.0,0.90,0.70)*a,0.0);}'});
  const pos=[],al=[],ix=[]; const ic0=new Set();
  for(const A of AIRPORTS){if(!A.icao||ic0.has(A.icao)||A.small)continue;ic0.add(A.icao);let L;try{L=standsFor(A.icao,true);}catch(e){continue;}
    const P=L.map(s=>[s.x-s.fx*16,s.z-s.fz*16]);for(const m of mehr)if(m.ic===A.icao&&!m.k)P.push([m.x,m.z]);/* 17.35: Plätze ohne grosse Jets (Payerne, Meiringen, Samedan …): zwei bis sechs Masten bei den kleinen Flugzeugen, vorher war das Vorfeld stockdunkel */const kl=P.length<3;if(kl)for(const m of mehr)if(m.ic===A.icao&&m.k)P.push([m.x,m.z]);const Z=[];// Kegel zusammenfassen, damit sich nicht zehn überlagern
    for(const p of P)if(!Z.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<(kl?58:44))&&!(kl&&Z.length>5))Z.push(p);
    for(const [x,z] of Z){X.orte.push([x,z]);const R=62,n=6,o=pos.length/3;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,v=j/n*2-1,px=x+u*R,pz=z+v*R;pos.push(px,S.heightAt(px,pz)+.19,pz);al.push(u,v,kl?.6:1);}
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,c,b,b,c,d);}}}
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aL',new THREE.Float32BufferAttribute(al,3));g.setIndex(ix);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.renderOrder=-1;m.frustumCulled=false;m.userData.noAO=1;m.userData.keinSpiegel=1;m.visible=false;scene.add(m);X.m=m;}
  // n: Nacht 0–1, p: Kameraort; gibt zurück, wie stark das Vorfeld hier die Umgebung aufhellt
  X.tick=(n,p)=>{U.uN.value=n*2.3;if(X.m)X.m.visible=n>.03;if(n<.03)return 0;let d=1e9;for(const [x,z] of X.orte){const q=Math.abs(x-p.x)+Math.abs(z-p.z);if(q<d)d=q;}return n*Math.max(0,1-Math.max(0,d-60)/260);};
  return X;}
