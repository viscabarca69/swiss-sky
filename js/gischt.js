// 16.26 (Punkt 26): Gischt, Schneestaub und aufgewirbelter Dunst als eine Teilchenwolke auf der Grafikkarte.
// Die Teilchen entstehen nach zurückgelegtem Weg statt nach Bildern – die Fahne ist bei 20 und bei 120 Bildern je Sekunde gleich dicht. Jedes Teilchen ist ein verrauschter Fetzen statt einer runden Scheibe.
import * as THREE from 'three';
const N=1500,VS=`attribute vec3 aP;attribute vec3 aV;attribute vec4 aD;attribute vec4 aC;uniform float uT;varying vec2 vU;varying vec4 vC;varying float vS;varying float vF;
void main(){float t=(uT-aD.x)/aD.y;if(t<0.0||t>=1.0||aD.y<=0.0){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}float s=uT-aD.x,k=(1.0-exp(-1.9*s))/1.9;vec3 p=aP+vec3(aV.x*k,aV.y*k-0.9*s*s,aV.z*k);p.y=max(p.y,aP.y-0.15);
 float r=aD.z*(0.45+2.4*pow(t,0.6)),a=aD.w+s*(fract(aD.w*7.3)-0.5)*1.2;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;vec4 mv=viewMatrix*vec4(p,1.0);
 vec3 vv=(viewMatrix*vec4(aV,0.0)).xyz;float L=length(vv.xy);vec2 d=L>0.1?vv.xy/L:vec2(1.0,0.0);float st=1.0+min(1.4,L*0.035)*(1.0-t);mv.xy+=(d*dot(q,d)*st+(q-d*dot(q,d)))*r;gl_Position=projectionMatrix*mv;
 vU=position.xy;vC=vec4(aC.rgb,aC.a*smoothstep(0.0,0.10,t)*pow(1.0-t,1.4));vS=fract(aD.w*3.7)*40.0;vF=-mv.z;}`,
FS=`uniform vec3 uL;uniform vec3 uFc;uniform float uFd;varying vec2 vU;varying vec4 vC;varying float vS;varying float vF;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(vU);if(r>=1.0)discard;vec2 p=vU*2.1+vS;float w=n(p)*0.55+n(p*2.3+5.1)*0.30+n(p*5.1+9.7)*0.15;float a=vC.a*smoothstep(1.0,0.15,r)*smoothstep(0.22,0.78,w+0.30*(1.0-r));if(a<0.003)discard;
 vec3 c=vC.rgb*uL*(0.86+0.28*w);float g=1.0-exp(-uFd*uFd*vF*vF);gl_FragColor=vec4(mix(c,uFc,g),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function createGischt(scene){
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=N;
  const at=k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*k),k);a.setUsage(THREE.DynamicDrawUsage);return a;},P=at(3),V=at(3),D=at(4),C=at(4);g.setAttribute('aP',P);g.setAttribute('aV',V);g.setAttribute('aD',D);g.setAttribute('aC',C);
  const U={uT:{value:0},uL:{value:new THREE.Color(1,1,1)},uFc:{value:new THREE.Color(0.7,0.75,0.8)},uFd:{value:0}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false}));
  m.frustumCulled=false;m.visible=false;m.renderOrder=6;m.userData.noAO=1;scene.add(m);let i=0,ende=0,lo=N,hi=-1;const WEG=new Map();
  const neu=(x,y,z,vx,vy,vz,gr,leb,c,al)=>{P.setXYZ(i,x,y,z);V.setXYZ(i,vx,vy,vz);D.setXYZW(i,U.uT.value,leb,gr,Math.random()*6.283);C.setXYZW(i,c[0],c[1],c[2],al);lo=Math.min(lo,i);hi=Math.max(hi,i);i=(i+1)%N;ende=Math.max(ende,U.uT.value+leb);};
  return{mesh:m,neu,
    // Quelle zieht eine Fahne: alle «ab» Meter ein Teilchen, gleichmässig zwischen letztem und jetzigem Ort verteilt. f(neu, x, y, z) erzeugt es
    zug(k,q,ab,f){const w=WEG.get(k);if(!w||U.uT.value-w.t>0.6||Math.hypot(q.x-w.x,q.z-w.z)>60){WEG.set(k,{x:q.x,y:q.y,z:q.z,r:0,t:U.uT.value});return;}const L=Math.hypot(q.x-w.x,q.z-w.z);let s=w.r;for(let n=0;s<L&&n<40;s+=ab,n++){const e=L?s/L:0;f(w.x+(q.x-w.x)*e,w.y+(q.y-w.y)*e,w.z+(q.z-w.z)*e);}w.r=Math.max(0,s-L);w.x=q.x;w.y=q.y;w.z=q.z;w.t=U.uT.value;},
    tick(dt,env){U.uT.value+=dt;m.visible=U.uT.value<ende;if(U.uT.value>600&&!m.visible){U.uT.value=0;ende=0;D.array.fill(0);D.needsUpdate=true;D.clearUpdateRanges();WEG.clear();}
      if(m.visible&&env){const s=env.sun?env.sun.intensity:2,h=env.hemi?env.hemi.intensity:1;U.uL.value.setRGB(0.24,0.25,0.27).multiplyScalar(Math.max(0.10,Math.min(2.6,0.42*s+0.72*h)));if(scene.fog){U.uFc.value.copy(scene.fog.color);U.uFd.value=scene.fog.density||0;}}
      if(hi>=lo){for(const a of [P,V,D,C]){a.clearUpdateRanges();a.addUpdateRange(lo*a.itemSize,(hi-lo+1)*a.itemSize);a.needsUpdate=true;}lo=N;hi=-1;}},
    weg(){D.array.fill(0);D.clearUpdateRanges();D.needsUpdate=true;ende=0;m.visible=false;WEG.clear();lo=N;hi=-1;}};}
