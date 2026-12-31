// 16.27 (Punkt 24): Die Flügel des eigenen Flugzeugs biegen sich mit dem Auftrieb und wippen in Böen und beim Aufsetzen.
// Alles, was am Flügel hängt (Klappen, Triebwerke, Winglets), biegt mit: Verschiebung nach oben mit dem Quadrat des Abstands vom Rumpf, im Eckpunkt-Shader.
import * as THREE from 'three';
const U={bi:{value:new THREE.Vector4(1,1,0,0)},inv:{value:new THREE.Matrix4()},auf:{value:new THREE.Vector3(0,1,0)}};
// Weg der Flügelspitze je Lastvielfaches (m) und Eigenschwingung (Hz)
// 17.7 (Punkte 149, 185, Luis: «L350 wobbled zu fest», «zum Teil biegen sich die Flügel auch zu fest»), 17.10 (Luis: «und die Flügel bewegen sich gar nicht mehr»): Mitte zwischen beiden – der Flügel hebt sich
// beim Start deutlich, gibt in Kurven und beim Ziehen sichtbar nach, federt einmal weich nach und lebt in unruhiger Luft und beim Rollen ein wenig; aufschaukeln kann er nicht
const D={l320:[0.68,1.5],l32n:[0.65,1.5],l330:[1.55,0.95],l340:[1.55,0.95],l346:[1.65,0.9],l350:[2.0,0.8],l747:[1.5,0.85],l777:[1.9,0.82],l787:[2.7,0.72],l380:[1.7,0.75],foehn:[0.18,2.2],segler:[0.9,1.1],feuer:[0.15,2.2],titlis:[0.08,2.8],m24:[0.12,2.6],saentis:[0.05,3.4]};
let A=null;
function huelle(m){if(m.userData.bieg||m.isShaderMaterial||m.isRawShaderMaterial||m.isPointsMaterial||m.isSpriteMaterial)return;m.userData.bieg=1;const eigen=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')?m.onBeforeCompile:null,k=m.customProgramCacheKey();
  m.onBeforeCompile=function(sh,r){if(eigen)eigen.call(this,sh,r);if(sh.vertexShader.includes('uBiI'))return;sh.uniforms.uBi=U.bi;sh.uniforms.uBiI=U.inv;sh.uniforms.uBiU=U.auf;
    sh.vertexShader='uniform vec4 uBi;uniform mat4 uBiI;uniform vec3 uBiU;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nif(uBi.z!=0.0){float bs=min(1.15,max(0.0,abs((uBiI*modelMatrix*vec4(transformed,1.0)).x)-uBi.x)*uBi.y);mvPosition.xyz+=(viewMatrix*vec4(uBiU*(uBi.z*bs*bs),0.0)).xyz;gl_Position=projectionMatrix*mvPosition;}');};
  m.customProgramCacheKey=()=>k+'|bieg';m.needsUpdate=true;}
export function biegeAn(model,P){A=null;U.bi.value.z=0;const d=D[P.id];if(!d)return;const L=new Set();model.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m)L.add(m);});for(const m of L)huelle(m);
  const w=P.wingTip||15,r0=Math.min(w*0.25,P.cls==='jet'?w*0.13:w*0.08);U.bi.value.set(r0,1/(w-r0),0,0);A={model,c:d[0],om:d[1]*6.283,y:-0.35*d[0],v:0};
  // Positionslichter und Randwirbel sitzen an der Flügelspitze und gehen mit
  const pl=model.userData.parts&&model.userData.parts.lights;A.l=pl&&pl.P&&pl.P.geometry?{a:pl.P.geometry.attributes.position,q:pl.pts.map((t,i)=>({i,t,y:t.p[1],k:Math.pow(Math.max(0,Math.abs(t.p[0])-r0)/(w-r0),2)})).filter(t=>t.k>0.02)}:null;}
export function biege(F,dt,G){if(!A||!G||A.model!==G.model){U.bi.value.z=0;return;}
  schritt(F,dt,F.crashed?0:Math.max(-1,Math.min(3,(F.qbar||0)*F.P.S*(F.CL||0)*(F.spoiler&&F.onGround?0.6:1)/(F.m*9.81))),G.windV||0);}
function schritt(F,dt,n0,wi){const n1=n0>1?1+(n0-1)*0.75:n0;A.n=A.n==null?n1:A.n+(n1-A.n)*Math.min(1,dt*5);
  // kleine Unruhe: Luft (mit dem Tempo und dem Wind) oder Stösse der Piste beim Rollen
  A.t=(A.t||0)+dt;const V=F.vel?F.vel.length():0,un=(F.onGround?Math.min(1,V/45)*0.05:Math.min(1,V/90)*(0.016+Math.min(0.05,wi*0.004)))*(Math.sin(A.t*A.om*0.83)+0.6*Math.sin(A.t*A.om*0.41+1.3)+0.4*Math.sin(A.t*A.om*1.31+4));
  const z=A.c*((A.n-0.5)*0.72+(F.crashed?0:un));let t=Math.min(0.1,dt);
  while(t>0){const h=Math.min(t,0.012);A.v+=((z-A.y)*A.om*A.om-2*0.3*A.om*A.v)*h;A.y+=A.v*h;t-=h;}
  A.y=Math.max(-A.c*0.8,Math.min(A.c*1.3,A.y));U.bi.value.z=A.y;A.model.updateWorldMatrix(false,false);U.inv.value.copy(A.model.matrixWorld).invert();U.auf.value.set(0,1,0).transformDirection(A.model.matrixWorld);
  if(A.l&&A.l.q.length){for(const t of A.l.q){t.t.p[1]=t.y+A.y*t.k;A.l.a.setY(t.i,t.t.p[1]);}A.l.a.needsUpdate=true;}}
// 17.11 (Luis: «in der Wiederholung verschwinden die Flugzeuge manchmal einfach»): Der Shader rechnet den Abstand vom Rumpf mit der umgekehrten Lage des Modells. In der Wiederholung blieb sie beim Ende des Fluges stehen –
// der «Abstand» war dann kilometerweit und das ganze Flugzeug flog aus dem Bild. Jetzt läuft die Durchbiegung mit, das Lastvielfache kommt aus der aufgezeichneten Bahn
export function biegeWdh(model,dt,{n=1,V=0,boden=false}){if(!A||A.model!==model){U.bi.value.z=0;return;}model.updateMatrixWorld();if(!(n===n))n=1;schritt({crashed:false,onGround:boden,vel:{length:()=>V}},dt,Math.max(-1,Math.min(3,n)),0);}
export const stoss=v=>{if(A)A.v-=Math.min(3,v)*A.om*A.c*0.26;};// Aufsetzen: Spitzen federn nach unten
export const biegeWeg=()=>A?A.y:0;
