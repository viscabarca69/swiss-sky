// 11 (9 FPS): Renderzeit eines Bildes und Anteil der einzelnen Teile (Weglassen). Im Software-Renderer nur als Verhältnis brauchbar. args: {plane,lat,lon,h,hdg}
async (cfg)=>{const A=window.__af,T=A.THREE,wait=ms=>new Promise(r=>setTimeout(r,ms));const c=Object.assign({plane:'l747',lat:47.3,lon:8.42,h:2900,hdg:40},cfg);
  window.__noPerf=true;window.__noComp=true;A.startFlight({plane:c.plane,ap:'ZRH16',rev:false,air:true,hour:13,weather:'fair',wind:'calm'});A.sim(0.1,[]);const G=A.G,F=G.F,p=A.toXZ(c.lat,c.lon),h=c.hdg*Math.PI/180;
  const raf=window.requestAnimationFrame;let hold=true;const put=()=>{F.pos.set(p.x,c.h,p.z);F.vel.set(Math.sin(h)*150,0,-Math.cos(h)*150);F.q.setFromEuler(new T.Euler(0,-h,0,'YXZ'));F.onGround=false;F.gearPos=0;};
  window.requestAnimationFrame=f=>raf.call(window,t=>{if(hold)put();f(t);});await wait(20000);
  window.requestAnimationFrame=()=>0;await wait(1500);const R=A.renderer,gl=R.getContext(),sc=A.scene,cam=A.cam,px=new Uint8Array(4);
  R.setPixelRatio(1);R.setSize(c.w||720,c.hh||450,false);cam.aspect=(c.w||720)/(c.hh||450);cam.updateProjectionMatrix();
  const one=()=>{const t=performance.now();R.info.autoReset=true;R.render(sc,cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t;};
  const med=()=>{one();return Math.round(Math.min(one(),one()));};
  const T0=performance.now();const o={gpu:c,alles:med(),calls:R.info.render.calls,mio:+(R.info.render.triangles/1e6).toFixed(2)};
  const L=[];const walk=(n,d,pre)=>{for(const k of n.children){if(!k.visible||k.isLight)continue;L.push([pre+(k.name||k.type)+'#'+n.children.indexOf(k),k]);}};walk(sc,0,'');
  o.teile=[];const seen=new Set();for(const [n,k] of L){if(performance.now()-T0>150000)break;let any=false;k.traverse(q=>{if((q.isMesh||q.isPoints||q.isLine||q.isSprite)&&q.visible)any=true;});if(!any)continue;k.visible=false;const t=one(),t2=t;const tr=R.info.render;const d=o.alles-Math.min(t,t2);if(d>o.alles*0.015){let mt='';k.traverse(q=>{if(!mt&&q.material)mt=(q.material.type||'')+(q.material.transparent?' transp':'');});o.teile.push([n,Math.round(d),mt,o.calls-tr.calls,+(o.mio-tr.triangles/1e6).toFixed(2)]);}k.visible=true;}
  o.teile.sort((a,b)=>b[1]-a[1]);
  R.shadowMap.autoUpdate=false;o.ohneSchattenkarte=med();R.shadowMap.autoUpdate=true;
  const s=new T.Vector2();R.getSize(s);const pr=R.getPixelRatio();o.gr=[s.x,s.y,pr];for(const q of [1.5,1,0.75]){R.setPixelRatio(q);R.setSize(s.x,s.y,false);o['pr'+q]=med();}R.setPixelRatio(pr);window.requestAnimationFrame=raf;return o;}
