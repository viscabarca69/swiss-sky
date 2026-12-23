// Fahrwerk, das durch Flügel oder Rumpf sticht: Fahrwerksteile magenta, alles andere dunkel, Blick von oben in 14 Stellungen; gibt je Quadratmeter-Feld x|z die sichtbare Fläche aus.
// Aufruf über das Modellwerkzeug av.mjs mit {eval} nach window.__cur=model({id})
(()=>{const m=window.__cur,parts=m.userData.parts,r=rend,W=1600,H=1600;const legs=[...(parts.gear||[]),...(parts.fj?parts.fj.legs:[]),...(parts.fg?parts.fg.legs:[])].filter(l=>l.g).map(l=>l.g);
 const mats=new Map(),mk=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,toneMapped:false}),MG=mk(0xff00ff),GR=mk(0x202020);
 const MM=new Map(),isLeg=o=>{for(let q=o;q;q=q.parent){if(legs.includes(q))return true;for(const l of parts.fg?parts.fg.legs:[])for(const a of l.arms)if(a.h===q)return true;}return false;};
 const hid=[];m.traverse(o=>{if(o.isSprite||o.isPoints||o.isLine){if(o.visible){o.visible=false;hid.push(o);}return;}if(!o.isMesh)return;const mt=Array.isArray(o.material)?o.material[0]:o.material;if(mt.transparent&&mt.opacity<0.9||mt.blending===THREE.AdditiveBlending){if(o.visible){o.visible=false;hid.push(o);}return;}mats.set(o,o.material);{if(!isLeg(o))o.material=GR;else if(mt.clipSrc){let c=MM.get(mt);if(!c){c=mt.clone();c.onBeforeCompile=mt.onBeforeCompile;c.customProgramCacheKey=mt.customProgramCacheKey;c.color=new THREE.Color(0);c.emissive=new THREE.Color(0xff00ff);c.emissiveIntensity=1;c.map=c.normalMap=c.roughnessMap=c.metalnessMap=c.aoMap=null;c.toneMapped=false;c.envMapIntensity=0;c.metalness=0;c.roughness=1;MM.set(mt,c);}o.material=c;}else o.material=MG;}});
 const rt=new THREE.WebGLRenderTarget(W,H),buf=new Uint8Array(W*H*4),b=new THREE.Box3().setFromObject(m),S=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)*0.52,cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;
 const cam=new THREE.OrthographicCamera(-S,S,S,-S,0.1,500);cam.up.set(0,0,-1);cam.position.set(cx,200,cz);cam.lookAt(cx,0,cz);cam.updateMatrixWorld();
 const bg=sc.background;sc.background=null;const P=m.userData.spec,out=[];const sh=r.shadowMap.enabled;
 const run=(n,st,k)=>{for(let i=0;i<(k||1);i++)AC.animateModel(m,Object.assign({flapPos:0,rpm:0,groundSpeed:0},st),1,k?0.1:0.016);for(const o of hid)o.visible=false;m.updateMatrixWorld(true);r.setRenderTarget(rt);r.setClearColor(0,1);r.clear();r.render(sc,cam);r.readRenderTargetPixels(rt,0,0,W,H,buf);r.setRenderTarget(null);
  const C=new Map();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(buf[i]>150&&buf[i+1]<90&&buf[i+2]>150){const wx=cx-S+(x+.5)/W*2*S,wz=cz+S-(y+.5)/H*2*S,key=Math.round(wx)+'|'+Math.round(wz);C.set(key,(C.get(key)||0)+1);}}
  const px=(2*S/W)**2;const L=[...C].filter(e=>e[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,n])=>k+':'+Math.round(n*px*1e4)+'cm2');if(L.length)out.push(n+' '+L.join(' '));};
 const q=new THREE.Quaternion();
 run('aus',{gearPos:1,onGround:true},3);run('aus,Klappen',{gearPos:1,onGround:true,flapPos:1},3);
 for(const c of[0.15,0.3])run('gedrückt'+c,{gearPos:1,onGround:true,h:P.gearH-c,q,pitch:0},3);
 run('luft',{gearPos:1,onGround:false},40);
 for(const g of[0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2,0.1,0])run('g'+g,{gearPos:g,onGround:false},2);
 for(const [o,a] of mats)o.material=a;for(const o of hid)o.visible=true;sc.background=bg;AC.animateModel(m,{gearPos:1,onGround:true,flapPos:0},1,1);return out.join('\n   ');})()
