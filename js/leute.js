// 16.41 (Punkt 77): Leute auf dem Vorfeld – gehen mit Armen, Knien und Rollkoffer statt starr zu gleiten. Ein Netz für alle; Bewegung, Haut, Haare und Kleider je Person im Eckpunkt-Shader.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Teil: k = Farbart (0 Pulli, 1 Haut, 2 Haare, 3 Hose, 4 Schuhe, 5 Rucksack, 6 Rollkoffer, 7 Warnweste), g = Glied (0 fest, ±1 Bein, ±2 Unterschenkel, ±3 Arm, ±4 Unterarm)
let G0=null;function netz(){if(G0)return G0;const L=[],t=(g,k,gl)=>{const n=g.attributes.position.count,a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=k;a[i*2+1]=gl;}g.setAttribute('aT',new THREE.BufferAttribute(a,2));g.deleteAttribute('uv');L.push(g.index?g.toNonIndexed():g);},rohr=(x0,y0,z0,x1,y1,z1,r0,r1,k,gl,n=7)=>{const a=new THREE.Vector3(x0,y0,z0),d=new THREE.Vector3(x1,y1,z1).sub(a),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n,1).translate(0,l/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())).translate(x0,y0,z0);t(g,k,gl);},ell=(a,b,c,x,y,z,k,gl=0,n=10,m=7,t0=0,t1=Math.PI)=>{const g=new THREE.SphereGeometry(1,n,m,0,Math.PI*2,t0,t1).scale(a,b,c).translate(x,y,z);t(g,k,gl);},kasten=(w,h,d,x,y,z,k,gl=0)=>t(new THREE.BoxGeometry(w,h,d).translate(x,y,z),k,gl);
  for(const s of[-1,1]){rohr(s*.095,.90,0,s*.092,.49,0,.088,.062,3,s);ell(.062,.05,.062,s*.092,.49,0,3,s*2,7,5);rohr(s*.092,.49,0,s*.088,.09,.012,.060,.047,3,s*2);t(new THREE.BoxGeometry(.095,.075,.255).translate(s*.088,.038,-.045),4,s*2);
    ell(.066,.066,.066,s*.205,1.375,0,0,s*3,7,5);rohr(s*.21,1.375,0,s*.245,1.09,.012,.056,.045,0,s*3);rohr(s*.245,1.10,.012,s*.25,.86,-.03,.043,.034,0,s*4);ell(.036,.055,.04,s*.25,.81,-.035,1,s*4,7,5);}
  ell(.150,.13,.108,0,.90,.0,3);{const g=new THREE.CylinderGeometry(.200,.166,.50,14,3).scale(1,1,.60).translate(0,1.14,0);t(g,0,0);}ell(.212,.075,.121,0,1.388,0,0,0,14,7);rohr(0,1.42,.0,0,1.53,-.008,.052,.048,1,0);ell(.079,.112,.095,0,1.615,-.012,1,0,12,9);ell(.086,.098,.103,0,1.645,.006,2,0,12,7,0,1.75);
  kasten(.27,.38,.13,0,1.2,.165,5);kasten(.2,.16,.05,0,1.1,.25,5);
  // Rollkoffer rechts hinten, Griff zur Hand
  kasten(.34,.52,.22,.34,.34,.36,6);for(const s of[-1,1]){rohr(.34+s*.08,.58,.3,.34+s*.08,.86,.12,.009,.009,8,0,5);rohr(.34+s*.13,.045,.33,.34+s*.13,.045,.39,.04,.04,8,0,7);}rohr(.25,.86,.12,.43,.86,.12,.011,.011,8,0,5);
  const g=mergeGeometries(L,false);for(const q of L)q.dispose();g.computeBoundingSphere();return G0=g;}
let M0=null;function stoff(){if(M0)return M0;M0=new THREE.MeshLambertMaterial();M0.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec2 aT;attribute vec4 aG;varying vec3 vF;float h1(float n){return fract(sin(n*12.9898)*43758.5453);}vec2 dr(vec2 p,vec2 o,float a){float c=cos(a),s=sin(a);p-=o;return o+vec2(c*p.x-s*p.y,s*p.x+c*p.y);}`)
   .replace('#include <beginnormal_vertex>',`vec3 objectNormal=vec3(normal);float gl=abs(aT.y),se=sign(aT.y),ph=aG.x+(se>0.0?0.0:3.14159),am=aG.y,sd=aG.z;vec3 q0=position;vec2 n0=objectNormal.yz;
   if(gl>0.5&&gl<2.5){float a=sin(ph)*0.52*am;if(gl>1.5){float k=(0.12+0.62*max(0.0,cos(ph)))*am;q0.yz=dr(q0.yz,vec2(0.49,0.0),k);n0=dr(n0,vec2(0.0),k);}q0.yz=dr(q0.yz,vec2(0.90,0.0),-a);n0=dr(n0,vec2(0.0),-a);}
   else if(gl>2.5){bool ko=aG.w>0.5&&aG.w<1.5&&se>0.0;float a=ko?0.22:-sin(ph)*0.42*am;if(gl>3.5){float k=ko?-0.05:-(0.22+0.25*am);q0.yz=dr(q0.yz,vec2(1.10,0.012),k);n0=dr(n0,vec2(0.0),k);}q0.yz=dr(q0.yz,vec2(1.375,0.0),-a);n0=dr(n0,vec2(0.0),-a);}
   objectNormal.yz=n0;`)
   .replace('#include <begin_vertex>',`vec3 transformed=q0;float ar=aT.x;if(ar>5.5&&(aG.w<0.5||aG.w>1.5)||ar>4.5&&ar<5.5&&(aG.w>0.5||h1(sd+9.0)<0.35))transformed=vec3(0.0,1.1,0.0);
   vec3 F=vec3(0.03);if(ar<0.5)F=vec3(1.0);else if(ar<1.5)F=mix(vec3(0.72,0.47,0.33),vec3(0.19,0.09,0.05),pow(h1(sd+1.0),2.2));else if(ar<2.5){float h=h1(sd+2.0);F=h<0.35?vec3(0.035,0.022,0.015):h<0.65?vec3(0.12,0.062,0.03):h<0.85?vec3(0.36,0.23,0.09):vec3(0.42,0.41,0.39);}
   else if(ar<3.5){float h=h1(sd+3.0);F=h<0.4?vec3(0.022,0.035,0.075):h<0.7?vec3(0.03,0.03,0.034):h<0.88?vec3(0.24,0.18,0.11):vec3(0.12,0.13,0.14);}else if(ar<4.5)F=h1(sd+4.0)<0.5?vec3(0.5):vec3(0.03,0.026,0.024);else if(ar<5.5)F=vec3(0.03,0.035,0.05);else if(ar<7.0){float h=h1(sd+5.0);F=h<0.45?vec3(0.05,0.06,0.08):h<0.65?vec3(0.32,0.05,0.05):h<0.82?vec3(0.05,0.13,0.26):vec3(0.35,0.36,0.37);}else F=vec3(0.02);
   #ifdef USE_INSTANCING_COLOR
   if(ar<0.5)F=instanceColor;
   #endif
   vF=F;`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vF;').replace('#include <color_fragment>','diffuseColor.rgb=vF;');};M0.customProgramCacheKey=()=>'leute2';return M0;}
// n Personen; setze(i, x, y, z, Blickrichtung, Schrittphase, Ausschlag) oder weg(i)
export function createLeute(n){const g=netz().clone(),A=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),im=new THREE.InstancedMesh(g,stoff(),n),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),S=new THREE.Vector3(),c=new THREE.Color();A.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aG',A);im.frustumCulled=false;im.castShadow=true;
  for(let i=0;i<n;i++){im.setMatrixAt(i,M.makeScale(0,0,0));const h=(i*.618+.07)%1,s=(i*.37)%1;im.setColorAt(i,s<.3?c.setHSL(h,.08,.12+.6*((i*.71)%1)):c.setHSL(h,.28+.35*s,.2+.3*((i*.71)%1)));A.setXYZW(i,0,0,i*1.37+.3,(i*.53)%1<.42?1:0);}
  return{im,weg(i){im.setMatrixAt(i,M.makeScale(0,0,0));},setze(i,x,y,z,ry,ph,am,gr=1){const k=gr*(.93+.13*((i*.29)%1));im.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromAxisAngle(U,ry),S.set(k,k,k)));A.setX(i,ph);A.setY(i,am);},farbe(i,h,koffer){im.setColorAt(i,c.set(h));if(koffer!=null)A.setW(i,koffer);if(im.instanceColor)im.instanceColor.needsUpdate=true;},fertig(){im.instanceMatrix.needsUpdate=true;A.needsUpdate=true;},dispose(){g.dispose();im.dispose();}};}
