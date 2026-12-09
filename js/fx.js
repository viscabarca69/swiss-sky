// Effekte: Rauch, Feuer und Wrackteile nach einem Absturz, Kaminrauch im Winter
// Partikel laufen ganz im Shader (Alter aus Zeit + Zufallswert), die CPU setzt nur die Quellen.
import * as THREE from 'three';

const U={uT:{value:0},uH:{value:800},uWind:{value:new THREE.Vector2(2,0)}};
// Art: 0 dunkler Rauch (Absturz), 1 Feuer, 2 heller Kaminrauch
const KIND=[{life:16,rise:5.5,s0:8,s1:60,a:0.55,spread:7},{life:1.4,rise:7,s0:6,s1:2,a:0.9,spread:3},{life:10,rise:1.3,s0:1.6,s1:9,a:0.32,spread:1.2}];
const VS=`attribute vec3 aE;attribute float aS;attribute float aK;uniform float uT,uH;uniform vec2 uWind;varying float vA;varying float vK;varying float vAge;
void main(){
  float life=aK<0.5?${KIND[0].life.toFixed(1)}:aK<1.5?${KIND[1].life.toFixed(1)}:${KIND[2].life.toFixed(1)};
  float rise=aK<0.5?${KIND[0].rise.toFixed(1)}:aK<1.5?${KIND[1].rise.toFixed(1)}:${KIND[2].rise.toFixed(1)};
  float sp=aK<0.5?${KIND[0].spread.toFixed(1)}:aK<1.5?${KIND[1].spread.toFixed(1)}:${KIND[2].spread.toFixed(1)};
  float age=fract(uT/life+aS*7.31);float tt=age*life;
  vec3 p=aE+vec3(uWind.x*tt*(aK<1.5&&aK>0.5?0.1:0.7),rise*tt*(1.0-0.35*age),uWind.y*tt*(aK<1.5&&aK>0.5?0.1:0.7));
  p.x+=sin(aS*91.7)*sp*(0.3+age);p.z+=cos(aS*53.3)*sp*(0.3+age);
  float s0=aK<0.5?${KIND[0].s0.toFixed(1)}:aK<1.5?${KIND[1].s0.toFixed(1)}:${KIND[2].s0.toFixed(1)};
  float s1=aK<0.5?${KIND[0].s1.toFixed(1)}:aK<1.5?${KIND[1].s1.toFixed(1)}:${KIND[2].s1.toFixed(1)};
  float a0=aK<0.5?${KIND[0].a.toFixed(2)}:aK<1.5?${KIND[1].a.toFixed(2)}:${KIND[2].a.toFixed(2)};
  vA=a0*smoothstep(0.0,0.08,age)*(1.0-age);vK=aK;vAge=age;
  vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(mix(s0,s1,sqrt(age))*projectionMatrix[1][1]*uH*0.5/max(1.0,-mv.z),1.0,aK>1.5?260.0:900.0);}`;
const FS=`varying float vA;varying float vK;varying float vAge;
void main(){vec2 c=gl_PointCoord-0.5;float d=length(c);if(d>0.5)discard;float a=vA*smoothstep(0.5,0.12,d);
  vec3 col=vK<0.5?mix(vec3(0.16,0.15,0.14),vec3(0.42,0.41,0.40),vAge):vK<1.5?mix(vec3(1.0,0.85,0.4),vec3(0.95,0.3,0.05),vAge):vec3(0.86,0.87,0.9);
  gl_FragColor=vec4(col,a);}`;

function points(n,additive){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));
  g.setAttribute('aE',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aS',new THREE.Float32BufferAttribute(new Float32Array(n),1));
  g.setAttribute('aK',new THREE.Float32BufferAttribute(new Float32Array(n),1));
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
  const p=new THREE.Points(g,m);p.frustumCulled=false;g.setDrawRange(0,0);return p;}
function fill(P,emit,kind,per){// emit: [x,y,z,…]
  const g=P.geometry,E=g.attributes.aE.array,S=g.attributes.aS.array,K=g.attributes.aK.array,max=S.length;let n=0;
  for(let i=0;i<emit.length&&n<max;i+=3)for(let k=0;k<per&&n<max;k++){E[n*3]=emit[i];E[n*3+1]=emit[i+1];E[n*3+2]=emit[i+2];S[n]=((n*0.618034+i*0.0137)%1+Math.random()*0.02)%1;K[n]=kind;n++;}
  g.attributes.aE.needsUpdate=g.attributes.aS.needsUpdate=g.attributes.aK.needsUpdate=true;g.setDrawRange(0,n);return n;}

export function createFx(scene){
  const smoke=points(700,false),fire=points(260,true),chim=points(3200,false);smoke.renderOrder=6;fire.renderOrder=7;chim.renderOrder=6;
  scene.add(smoke,fire,chim);
  let wreck=null,fires=[];
  const tmpM=new THREE.Matrix4(),tq=new THREE.Quaternion(),te=new THREE.Euler(),tv=new THREE.Vector3(),ts=new THREE.Vector3();
  return {
    // Absturz: Wrackteile fliegen weg und bleiben liegen, darüber Feuer und eine Rauchsäule
    crash(S,pos,vel,size,cols){this.clearCrash();
      const n=Math.round(18+size*1.2),geo=new THREE.BoxGeometry(1,1,1),mat=new THREE.MeshStandardMaterial({roughness:0.8,metalness:0.2});
      const M=new THREE.InstancedMesh(geo,mat,n);M.castShadow=true;M.frustumCulled=false;const pc=[],col=new THREE.Color();
      for(let i=0;i<n;i++){const big=i<3,sz=big?size*(0.2+Math.random()*0.15):size*(0.02+Math.random()*0.07);
        const v=new THREE.Vector3(vel.x*0.25+(Math.random()-0.5)*18,6+Math.random()*16,vel.z*0.25+(Math.random()-0.5)*18);if(big)v.multiplyScalar(0.3);
        pc.push({p:pos.clone().add(new THREE.Vector3((Math.random()-0.5)*4,1,(Math.random()-0.5)*4)),v,r:new THREE.Vector3(Math.random()*6,Math.random()*6,Math.random()*6),
          e:new THREE.Euler(Math.random()*3,Math.random()*3,Math.random()*3),s:new THREE.Vector3(sz*(big?1.8:1+Math.random()),sz*(big?0.9:0.15+Math.random()*0.5),sz*(big?0.9:0.6+Math.random())),rest:false});
        col.set(i%5===0?0x1c1c1c:i%3===0?0x3a3836:(cols&&cols[i%cols.length])||0xe8e8e8);if(i%4===1)col.multiplyScalar(0.45);M.setColorAt(i,col);}
      scene.add(M);wreck={M,pc,S,t:0};
      fires=[pos.x,S.groundAt(pos.x,pos.z)+0.5,pos.z];for(let k=0;k<4;k++)fires.push(pos.x+(Math.random()-0.5)*size*0.5,fires[1],pos.z+(Math.random()-0.5)*size*0.5);
      fill(fire,fires,1,50);fill(smoke,fires,0,140);return M;},
    clearCrash(){if(wreck){scene.remove(wreck.M);wreck.M.geometry.dispose();wreck.M.material.dispose();wreck=null;}fire.geometry.setDrawRange(0,0);smoke.geometry.setDrawRange(0,0);fires=[];},
    // Kaminrauch: Quellen [x,y,z,…] (nur im Winter gesetzt)
    chimneys(list){fill(chim,list||[],2,4);},
    update(t,dt,wind,h){U.uT.value=t;U.uH.value=h;if(wind)U.uWind.value.set(wind.x,wind.z);
      if(wreck){const W=wreck;W.t+=dt;let moving=false;
        for(let i=0;i<W.pc.length;i++){const q=W.pc[i];
          if(!q.rest){q.v.y-=9.81*dt;q.p.addScaledVector(q.v,dt);q.e.x+=q.r.x*dt;q.e.y+=q.r.y*dt;q.e.z+=q.r.z*dt;const g=W.S.groundAt(q.p.x,q.p.z)+q.s.y*0.4;
            if(q.p.y<g){q.p.y=g;q.v.y*=-0.25;q.v.x*=0.55;q.v.z*=0.55;q.r.multiplyScalar(0.5);if(Math.abs(q.v.y)<1.2&&Math.hypot(q.v.x,q.v.z)<1){q.rest=true;q.e.x=0;q.e.z=(Math.random()-0.5)*0.3;}}moving=true;}
          te.copy(q.e);tq.setFromEuler(te);tmpM.compose(q.p,tq,q.s);W.M.setMatrixAt(i,tmpM);}
        if(moving||W.t<0.2)W.M.instanceMatrix.needsUpdate=true;
        // Feuer wird nach ~70 s kleiner, Rauch bleibt länger
        if(W.t>70&&fire.geometry.drawRange.count>0)fire.geometry.setDrawRange(0,Math.max(0,Math.floor(fire.geometry.drawRange.count*0.995)));}
    },
    get active(){return !!wreck;}
  };
}
