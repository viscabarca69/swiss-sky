// 17 (Punkt 31): Spiegelbild auf nassem Belag. Eine gespiegelte Kamera zeichnet Flugzeuge, Gebäude und Lampen am Flugplatz klein in ein Bild (Ebene 3), belag.js liest es.
// Nur bei Nässe, nur in Bodennähe an einem Flugplatz – sonst kostet es nichts.
import * as THREE from 'three';
import {BU} from './belag.js';
export function createSpiegel(renderer,scene,ctx){
  let rt=null;const mc=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),q=new THREE.Vector4(),v=new THREE.Vector3(),t=new THREE.Vector3(),rot=new THREE.Matrix4(),cp=new THREE.Vector4(),T2=new THREE.Matrix4(),E3=3;mc.layers.set(E3);let tM=-9,nass=0,zeit=0;const drin=new Set();
  // wer gespiegelt wird: Flugzeuge, Gebäude, Fahrzeuge, Lampen im Umkreis; kein Gelände, keine Beläge, kein Himmel
  function markieren(cam){const neu=new Set(),B=new THREE.Sphere();const geh=o=>{if(!o.visible||o.userData.keinSpiegel)return;if(o.isLight)neu.add(o);else if((o.isMesh||o.isPoints)&&o.material){const m=Array.isArray(o.material)?o.material[0]:o.material;if(!(m.userData&&m.userData.pave)&&o.geometry&&!o.isSkinnedMesh){
        let ok=false;if(o.isInstancedMesh){if(o.boundingSphere)B.copy(o.boundingSphere);else B.radius=1e9;}else{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();B.copy(o.geometry.boundingSphere);}if(B.radius<1e8){B.applyMatrix4(o.matrixWorld);ok=B.radius<(o.isPoints?3500:700)&&B.center.distanceTo(cam.position)-B.radius<1600;}if(ok)neu.add(o);}}
      for(const c of o.children)geh(c);};for(const c of scene.children)geh(c);
    for(const o of drin)if(!neu.has(o))o.layers.disable(E3);for(const o of neu)if(!drin.has(o))o.layers.enable(E3);drin.clear();for(const o of neu)drin.add(o);}
  const X={get nass(){return nass;},get rt(){return rt;},n:()=>drin.size,
    // dt, Kamera, Pistenhöhe h (null = kein Flugplatz in der Nähe), Regen 0–1, an = Grafikstufe erlaubt Spiegelbild
    tick(dt,cam,h,regen,an,env,schnee,wind,frisch){zeit+=dt;BU.uBt.value=zeit%4000;const z=regen>0.05?1:0;if(frisch)nass=z;else nass+=(z-nass)*Math.min(1,dt*(z?0.05:0.006));if(nass<0.004)nass=0;BU.uNa.value=nass;BU.uSn.value+=((schnee?1:0)-BU.uSn.value)*(frisch?1:Math.min(1,dt*0.1));if(wind)BU.uWd.value.set(wind.x,wind.z);
      BU.uBo.value.set(Math.round(cam.position.x/1024)*1024,0,Math.round(cam.position.z/1024)*1024);
      if(env){BU.uSkH.value.copy(scene.fog?scene.fog.color:env.fogColor);if(env.zenit)BU.uSkZ.value.copy(env.zenit());}
      const los=nass>0&&an&&h!=null&&cam.position.y>h+0.3&&cam.position.y<h+260;if(!los){BU.uSpK.value=0;if(drin.size){for(const o of drin)o.layers.disable(E3);drin.clear();}if(rt&&nass===0){rt.dispose();rt=null;BU.uSpT.value=null;}return;}
      const W=Math.max(256,Math.min(960,Math.round(ctx.breite()*0.42))),H=Math.round(W/cam.aspect);if(!rt||rt.width!==W||rt.height!==H){if(rt)rt.dispose();rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});BU.uSpT.value=rt.texture;}
      if(zeit-tM>2.5||frisch){tM=zeit;markieren(cam);}
      // Kamera an der Ebene y = h spiegeln (wie Reflector aus three.js)
      cam.updateMatrixWorld();v.set(cam.position.x,2*h-cam.position.y,cam.position.z);rot.extractRotation(cam.matrixWorld);t.set(0,0,-1).applyMatrix4(rot);t.set(cam.position.x+t.x,2*h-(cam.position.y+t.y),cam.position.z+t.z);mc.position.copy(v);mc.up.set(0,1,0).applyMatrix4(rot);mc.up.y*=-1;mc.lookAt(t);mc.near=cam.near;mc.far=6000;mc.fov=cam.fov;mc.aspect=cam.aspect;mc.updateMatrixWorld();mc.updateProjectionMatrix();
      T2.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,0.5,0.5,0,0,0,1);T2.multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);{const e=T2.elements,o=BU.uBo.value;for(let i=0;i<4;i++)e[12+i]+=e[i]*o.x+e[8+i]*o.z;}BU.uSpM.value.copy(T2);
      // alles unter der Ebene abschneiden
      pl.set(t.set(0,1,0),-(h+0.02));pl.applyMatrix4(mc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=mc.projectionMatrix;q.x=(Math.sign(cp.x)+P.elements[8])/P.elements[0];q.y=(Math.sign(cp.y)+P.elements[9])/P.elements[5];q.z=-1;q.w=(1+P.elements[10])/P.elements[14];cp.multiplyScalar(2/cp.dot(q));P.elements[2]=cp.x;P.elements[6]=cp.y;P.elements[10]=cp.z+1;P.elements[14]=cp.w;mc.projectionMatrixInverse.copy(P).invert();
      const a=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate,cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),ac=renderer.autoClear;BU.uSpK.value=0;const sp=BU.uSpT.value;BU.uSpT.value=null;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();
      try{renderer.render(scene,mc);}finally{renderer.setRenderTarget(a);renderer.shadowMap.autoUpdate=au;renderer.autoClear=ac;renderer.setClearColor(cc,ca);BU.uSpT.value=sp;BU.uSpK.value=1;}}};
  return X;}
