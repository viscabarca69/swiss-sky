// Swiss Sky – echte Umgebung im Lack (17.2, Punkt 92): Rund um das eigene Flugzeug wird die Landschaft klein in einen Würfel gezeichnet (je Bild höchstens eine Seite) und als Spiegelbild
// auf Lack, Metall und Glas gelegt: unten Piste, Wiese oder Schnee, an der Seite der Horizont mit den Bergen, oben der Himmel. Bisher spiegelte sich nur der Himmel über einer dunklen Fläche.
import * as THREE from 'three';
export function createUmspiegel({renderer,scene,env,schritt=3,pause=0}){
  const rt=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearFilter}),cc=new THREE.CubeCamera(1.2,60000,rt);cc.coordinateSystem=renderer.coordinateSystem;cc.updateCoordinateSystem();
  const pm=new THREE.PMREMGenerator(renderer);let ziel=null,seite=0,n=0,voll=0,an=null;const U={an:false,t:0},_v=new THREE.Vector3();
  const lack=(m,t)=>m.traverse(o=>{if(!o.isMesh)return;for(const q of [].concat(o.material))if(q&&q.isMeshStandardMaterial&&!q.userData.eigenSpiegel)q.envMap=t;});
  U.aus=()=>{if(an){lack(an,null);an=null;}U.an=false;seite=0;voll=0;};
  // boden = am Boden: auch Vorfeld, Hallen und Pisten; in der Luft genügen Gelände, Wasser und Himmel
  U.tick=(model,W,boden,dt=.016)=>{if(!model||!W||!W.terrain){U.aus();return;}if(an&&an!==model)U.aus();U.an=true;if(U.t>0){U.t-=dt;return;}/* Laptop-Grafik: nach jedem vollen Rundblick eine Pause */if(++n%schritt)return;
    if(seite<6){if(seite===0){cc.position.copy(model.position);cc.position.y+=boden?1.6:0;cc.updateMatrixWorld(true);}
      const ma=scene.matrixWorldAutoUpdate,A=scene.children,H=new Set(W.heavy||[]),wm=W.water&&W.water.material,au=renderer.shadowMap.autoUpdate,cb=renderer.getRenderTarget(),d=env.scheibe?env.scheibe(0):0,sp=env.spiegelAus?env.spiegelAus():null;
      scene.children=A.filter(o=>o.visible&&o!==model&&(o.isLight||o===W.terrain||o===env.sky||wm&&o.material===wm||boden&&!H.has(o)&&!o.isInstancedMesh&&!o.isLineSegments&&!o.isPoints&&!o.isSprite&&!o.userData.keinSpiegel&&!(o.material&&o.material.transparent)));
      renderer.shadowMap.autoUpdate=false;scene.matrixWorldAutoUpdate=false;try{renderer.setRenderTarget(rt,seite);renderer.clear();renderer.render(scene,cc.children[seite]);}finally{scene.children=A;scene.matrixWorldAutoUpdate=ma;renderer.shadowMap.autoUpdate=au;renderer.setRenderTarget(cb);if(env.scheibe)env.scheibe(d);if(sp)sp();}
      seite++;return;}
    seite=0;U.t=pause;const cb=renderer.getRenderTarget(),neu=!ziel;ziel=pm.fromCubemap(rt.texture,ziel);renderer.setRenderTarget(cb);voll++;if(neu||!an){an=model;lack(model,ziel.texture);}};
  U.weg=()=>{U.aus();rt.dispose();pm.dispose();if(ziel)ziel.dispose();};
  return U;}
