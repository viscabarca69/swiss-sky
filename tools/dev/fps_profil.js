async (cfg)=>{// Zeit je Teilaufgabe (CPU) mit/ohne Autopilot und Dreiecke/Zeichenaufrufe je Gruppe in Reiseflughöhe
  const A=window.__af,T=A.THREE,wait=ms=>new Promise(r=>setTimeout(r,ms)),out={};
  {const d=document.getElementById('desk');if(d)d.style.display='none';window.__deskPlay&&window.__deskPlay();}
  const c=Object.assign({plane:'l32n',lat:46.9,lon:7.75,y:3100,hdg:45,v:150},cfg);A.startFlight({plane:c.plane,ap:c.ap||'ZRH16',rev:false,air:true,hour:c.hour||13,weather:'clear'});A.sim(0.1,[]);
  const F=A.G.F,p=A.toXZ(c.lat,c.lon),h=c.hdg*Math.PI/180;F.pos.set(p.x,c.agl?A.S.groundAt(p.x,p.z)+c.agl:c.y,p.z);F.vel.set(Math.sin(h)*c.v,0,-Math.cos(h)*c.v);F.q.setFromEuler(new T.Euler(0,-h,0,'YXZ'));if(!c.agl){F.gear=false;F.gearPos=0;F.flaps=0;}A.sim(1,[]);
  if(cfg.lvl0)window.__noPerf=true;{const t=performance.now();let n=0;await new Promise(r=>{const f=()=>{if(++n>=4||performance.now()-t>90000)r();else requestAnimationFrame(f);};requestAnimationFrame(f);setTimeout(r,90000);});out.warm=[n,Math.round(performance.now()-t)];}
  const prof=async(n)=>{for(const k in window.__PF)delete window.__PF[k];window.__prof=true;await wait(cfg.ms||9000);window.__prof=false;const o={};for(const k in window.__PF){const e=window.__PF[k];o[k]=[e.n,+(e.s/e.n).toFixed(2),+e.m.toFixed(1)];}out[n]=o;};
  const sim=(n)=>{const t=performance.now();A.__simStep(n,1/60);return +((performance.now()-t)/n).toFixed(3);};
  if(cfg.kurz){A.sim(0.05,[]);A.world.updateTrees(A.cam.position,true);await wait(4000);}else{
  out.stepOhne=sim(300);await prof('ohneAP');if(!A.G.ap)A.apEngage(false);out.stepHDG=sim(300);
  A.apprTest('LSZH',0);if(!A.G.ap)A.apEngage(false);A.G.ap.nav=true;out.mode0=A.G.ap&&A.G.ap.mode;out.stepNAV=sim(300);out.mode=A.G.ap&&A.G.ap.mode;await prof('mitAP');}
  A.sim(0.05,[]);A.world.updateTerrain(F.pos,true);await wait(500);A.cam.updateMatrixWorld(true);
  // Gruppen: oberstes Objekt, Entfernung
  const cam=A.cam,fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),cat={},bs=new T.Sphere();
  const top=o=>{let q=o;while(q.parent&&q.parent!==A.scene)q=q.parent;return q;};const ids=new Map();
  A.scene.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isLine)||!o.layers.test(cam.layers))return;if(o.frustumCulled&&!fr.intersectsObject(o))return;const g=o.geometry;let t=(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0);if(g.drawRange.count<t)t=g.drawRange.count;t=o.isMesh?t/3:0;if(o.isInstancedMesh)t*=o.count;else if(g.isInstancedBufferGeometry)t*=g.instanceCount===Infinity?1:g.instanceCount;
    const q=top(o);let d=-1,r=-1;if(o.frustumCulled){if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();bs.copy(o.boundingSphere);}else{if(!g.boundingSphere)g.computeBoundingSphere();bs.copy(g.boundingSphere);}bs.applyMatrix4(o.matrixWorld);d=Math.max(0,bs.center.distanceTo(cam.position)-bs.radius);r=bs.radius;}
    const far=d<0?'alles':d<4000?'<4':d<10000?'4-10':d<20000?'10-20':'>20';let m=Array.isArray(o.material)?o.material[0]:o.material;
    if(!ids.has(q))ids.set(q,A.scene.children.indexOf(q));const key=(q===A.world.terrain?'Gelände':q===A.G.model?'Flugzeug':q===o?'Mesh '+(m.name||'')+' '+(g.type||'').slice(0,14)+' #'+Math.round((g.index?g.index.count:g.attributes.position.count)/3)+(o.isInstancedMesh?' inst':'')+' '+m.customProgramCacheKey().slice(0,14).replace(/\s+/g,' '):'Gruppe '+(q.name||'')+' k'+(q.children.length>50?'50+':q.children.length))+' | '+far;
    if(cfg.leer&&(t<300)){const z=[];let k=o;while(k&&k!==A.scene){z.push((k.name||k.type)+(k.userData&&k.userData.n?'':'')+'#'+(k.parent?k.parent.children.indexOf(k):''));k=k.parent;}(out.klein||(out.klein={}));const q2=z.slice(-2).join('<')+' '+(g.type)+(t|0)+' '+(d<0?'alles':Math.round(d/1000)+'km')+' '+(o.material.color?o.material.color.getHexString():'')+(o.material.map?' map':'');out.klein[q2]=[(out.klein[q2]||[0])[0]+1,(out.klein[q2]||[0,0])[1]+1];}
    const e=cat[key]||(cat[key]=[0,0,0,0]);e[0]++;e[1]+=t;if(o.castShadow)e[2]+=t;e[3]=Math.max(e[3],Math.round(r));});
  out.cat=Object.entries(cat).sort((a,b)=>b[1][1]-a[1][1]).slice(0,34).map(([k,v])=>[k,v[0],Math.round(v[1]),Math.round(v[2]),v[3]]);out.calls=Object.entries(cat).sort((a,b)=>b[1][0]-a[1][0]).slice(0,22).map(([k,v])=>[k,v[0],Math.round(v[1]),v[3]]);out.tot=Object.values(cat).reduce((a,v)=>[a[0]+v[0],a[1]+v[1]],[0,0]);
  out.info=[A.renderer.info.render.calls,A.renderer.info.render.triangles];out.agl=Math.round(F.pos.y-A.S.groundAt(F.pos.x,F.pos.z));out.ter=A.world.terrainInfo();return out;}
