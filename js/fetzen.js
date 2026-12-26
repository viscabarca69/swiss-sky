// Durch die Wolke fliegen (17.2, Punkt 88): Dampffetzen ziehen am Flugzeug vorbei. Die räumlichen Wolken beginnen erst 260 m vor der Kamera (damit das Flugzeug sichtbar bleibt),
// darum merkte man das Tempo in der Wolke nicht. d = Dichte der Wolke am Ort (0–1), kommt aus himmel3d.js.
import * as THREE from 'three';
const N=54,B=78;
export function createFetzen(scene){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const s=new Float32Array(N*4);for(let i=0;i<N*4;i++)s[i]=Math.random();g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,4));g.instanceCount=N;
  const U={uO:{value:new THREE.Vector3()},uC:{value:new THREE.Vector3()},uV:{value:new THREE.Vector3(0,0,-1)},uD:{value:0},uF:{value:new THREE.Color(1,1,1)},uL:{value:1}};
  const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 aS;uniform vec3 uO,uC,uV;uniform float uL;varying vec2 vU;varying float vA;varying float vS;
void main(){vec3 p=mod(aS.xyz*${(2*B).toFixed(1)}-uO,vec3(${(2*B).toFixed(1)}))-${B.toFixed(1)};float d=length(p);vec3 w=uC+p,z=normalize(p),y=normalize(uV-z*dot(uV,z)+vec3(0.0,1e-4,0.0)),x=cross(y,z);float g=10.0+aS.w*17.0;
 w+=(x*position.x*g+y*position.y*g*uL);vU=uv;vS=aS.w;vA=smoothstep(7.0,24.0,d)*(1.0-smoothstep(${(B*.62).toFixed(1)},${B.toFixed(1)},d));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}`,
    fragmentShader:`uniform float uD;uniform vec3 uF;varying vec2 vU;varying float vA;varying float vS;float n(vec2 p){return sin(p.x*3.1+vS*40.0+sin(p.y*2.3+vS*17.0)*1.6)*sin(p.y*2.7+vS*23.0+sin(p.x*3.7)*1.2);}
void main(){vec2 q=vU*2.0-1.0;float r=1.0-smoothstep(0.15,1.0,length(q)),k=0.62+0.38*n(q*1.6)+0.22*n(q*4.1+3.0);float a=r*r*max(k,0.0)*vA*uD*0.34;if(a<0.004)discard;gl_FragColor=vec4(uF*(0.92+0.16*vS),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.renderOrder=3;M.visible=false;M.name='fetzen';M.userData.immer=1;scene.add(M);let lp=null;const d=new THREE.Vector3();
  return{mesh:M,tick(dt,cam,dichte,farbe){U.uD.value+=(dichte-U.uD.value)*Math.min(1,dt*2.2);const an=U.uD.value>.015;M.visible=an;const p=cam.position;if(!lp){lp=p.clone();return;}d.copy(p).sub(lp);lp.copy(p);if(d.length()>120)return;
    U.uO.value.add(d);for(const k of['x','y','z'])U.uO.value[k]%=2*B;if(!an)return;U.uC.value.copy(p);const v=d.length()/Math.max(dt,1e-3);if(v>1)U.uV.value.lerp(d.normalize(),.2).normalize();U.uL.value=1+Math.min(2.2,v/90);if(farbe)U.uF.value.copy(farbe);}};}
