// 16.27 (Punkt 24): Die Flügel des eigenen Flugzeugs biegen sich mit dem Auftrieb und wippen in Böen und beim Aufsetzen.
// Alles, was am Flügel hängt (Klappen, Triebwerke, Winglets), biegt mit: Verschiebung nach oben mit dem Quadrat des Abstands vom Rumpf, im Eckpunkt-Shader.
import * as THREE from 'three';
const U={bi:{value:new THREE.Vector4(1,1,0,0)},inv:{value:new THREE.Matrix4()},auf:{value:new THREE.Vector3(0,1,0)}};
// Weg der Flügelspitze je Lastvielfaches (m) und Eigenschwingung (Hz)
// 17.7 (Punkte 149, 185, Luis: «L350 wobbled zu fest», «zum Teil biegen sich die Flügel auch zu fest»): rund halb so viel Weg, über 1 g nur noch gebremst mehr, stark gedämpft und mit träger Luftkraft – kein Nachwippen
const D={l320:[0.42,1.5],l32n:[0.40,1.5],l330:[0.95,1.0],l340:[0.95,1.0],l346:[1.0,0.95],l350:[1.3,0.9],l747:[0.9,0.95],l380:[1.05,0.8],foehn:[0.10,2.4],segler:[0.55,1.2],feuer:[0.09,2.4],titlis:[0.05,3],m24:[0.07,2.8],saentis:[0.03,3.5]};
let A=null;
function huelle(m){if(m.userData.bieg||m.isShaderMaterial||m.isRawShaderMaterial||m.isPointsMaterial||m.isSpriteMaterial)return;m.userData.bieg=1;const eigen=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')?m.onBeforeCompile:null,k=m.customProgramCacheKey();
  m.onBeforeCompile=function(sh,r){if(eigen)eigen.call(this,sh,r);if(sh.vertexShader.includes('uBiI'))return;sh.uniforms.uBi=U.bi;sh.uniforms.uBiI=U.inv;sh.uniforms.uBiU=U.auf;
    sh.vertexShader='uniform vec4 uBi;uniform mat4 uBiI;uniform vec3 uBiU;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nif(uBi.z!=0.0){float bs=max(0.0,abs((uBiI*modelMatrix*vec4(transformed,1.0)).x)-uBi.x)*uBi.y;mvPosition.xyz+=(viewMatrix*vec4(uBiU*(uBi.z*bs*bs),0.0)).xyz;gl_Position=projectionMatrix*mvPosition;}');};
  m.customProgramCacheKey=()=>k+'|bieg';m.needsUpdate=true;}
export function biegeAn(model,P){A=null;U.bi.value.z=0;const d=D[P.id];if(!d)return;const L=new Set();model.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m)L.add(m);});for(const m of L)huelle(m);
  const w=P.wingTip||15,r0=Math.min(w*0.25,P.cls==='jet'?w*0.13:w*0.08);U.bi.value.set(r0,1/(w-r0),0,0);A={model,c:d[0],om:d[1]*6.283,y:-0.35*d[0],v:0};
  // Positionslichter und Randwirbel sitzen an der Flügelspitze und gehen mit
  const pl=model.userData.parts&&model.userData.parts.lights;A.l=pl&&pl.P&&pl.P.geometry?{a:pl.P.geometry.attributes.position,q:pl.pts.map((t,i)=>({i,t,y:t.p[1],k:Math.pow(Math.max(0,Math.abs(t.p[0])-r0)/(w-r0),2)})).filter(t=>t.k>0.02)}:null;}
export function biege(F,dt,G){if(!A||!G||A.model!==G.model){U.bi.value.z=0;return;}
  const n0=F.crashed?0:Math.max(-1,Math.min(3,(F.qbar||0)*F.P.S*(F.CL||0)*(F.spoiler&&F.onGround?0.6:1)/(F.m*9.81))),n1=n0>1?1+(n0-1)*0.45:n0;A.n=A.n==null?n1:A.n+(n1-A.n)*Math.min(1,dt*2.5);const z=A.c*(A.n-0.5)*0.72;let t=Math.min(0.1,dt);
  while(t>0){const h=Math.min(t,0.012);A.v+=((z-A.y)*A.om*A.om-2*0.55*A.om*A.v)*h;A.y+=A.v*h;t-=h;}
  A.y=Math.max(-A.c*0.8,Math.min(A.c*1.1,A.y));U.bi.value.z=A.y;U.inv.value.copy(A.model.matrixWorld).invert();U.auf.value.set(0,1,0).transformDirection(A.model.matrixWorld);
  if(A.l&&A.l.q.length){for(const t of A.l.q){t.t.p[1]=t.y+A.y*t.k;A.l.a.setY(t.i,t.t.p[1]);}A.l.a.needsUpdate=true;}}
export const stoss=v=>{if(A)A.v-=Math.min(3,v)*A.om*A.c*0.22;};// Aufsetzen: Spitzen federn nach unten
export const biegeWeg=()=>A?A.y:0;
