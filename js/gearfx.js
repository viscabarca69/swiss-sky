// Fahrwerk- und Landeeffekte: Linsenreflex, Kondensfahnen, Reifenspuren, Aufsetzwolken, Kamerawackeln, Kontaktschatten
// Ausgelagert aus main.js (15.0). Gemeinsamer Zustand kommt über ctx (Getter).
import {createGischt} from './gischt.js';
import * as THREE from 'three';
import {AIRLINER} from './aircraft.js';
import {Lensflare,LensflareElement} from 'three/addons/objects/Lensflare.js';
export function createGearFx(ctx){
let G,state,env,S,scene,renderer,cam,audio,clamp;
const sy=()=>{({G,state,env,S,scene,renderer,cam,audio,clamp}=ctx);};
const toast=(...a)=>ctx.toast(...a),setTxt=(...a)=>ctx.setTxt(...a),$=id=>ctx.$(id);
// ---------- Sonnen-Linsenreflex (nur bei sichtbarer Sonne) ----------
let FLARE=null;
function flareTex(kind){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  if(kind===0){g.addColorStop(0,'rgba(255,255,245,1)');g.addColorStop(0.12,'rgba(255,240,200,0.9)');g.addColorStop(0.4,'rgba(255,200,140,0.18)');g.addColorStop(1,'rgba(255,180,120,0)');}
  else if(kind===1){g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.72,'rgba(180,220,255,0.0)');g.addColorStop(0.86,'rgba(180,220,255,0.35)');g.addColorStop(1,'rgba(180,220,255,0)');}
  else{g.addColorStop(0,'rgba(255,230,190,0.5)');g.addColorStop(1,'rgba(255,230,190,0)');}
  x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function flareTick(an=true){if(!an){if(FLARE)FLARE.visible=false;return;}if(!FLARE){const f=new Lensflare(),t0=flareTex(0),t1=flareTex(1),t2=flareTex(2);f.addElement(new LensflareElement(t0,300,0,new THREE.Color(0.62,0.58,0.5)));
    for(const [sz,d,col] of [[46,0.35,[0.14,0.19,0.25]],[80,0.55,[0.13,0.11,0.08]],[30,0.7,[0.12,0.17,0.14]],[130,0.95,[0.07,0.1,0.15]]])f.addElement(new LensflareElement(t2,sz,d,new THREE.Color(...col)));
    FLARE=f;scene.add(f);}
  const vis=env.elev>-1&&(env.weather==='clear'||env.weather==='fair'||env.weather==='foehn')&&state!=='menu';FLARE.visible=vis;if(vis)FLARE.position.copy(cam.position).addScaledVector(env.sunDir,8000);}
// ---------- Kondensfahnen an den Flügelspitzen bei hoher Last oder feuchter Luft ----------
const VAP_N=48;
function vaporSetup(){const P=G.P;if(P.heli)return;const pl=G.model.userData.parts.lights;if(!pl)return;
  const tips=pl.pts.filter(q=>!q.beacon&&!q.strobe&&Math.abs(q.p[0])>P.wingTip*0.7).slice(0,2);if(tips.length<2)return;
  const mk=()=>{const g=new THREE.BufferGeometry(),pos=new Float32Array(VAP_N*2*3),al=new Float32Array(VAP_N*2),idx=[];for(let i=0;i<VAP_N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('al',new THREE.BufferAttribute(al,1));g.setIndex(idx);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute float al;varying float vA;void main(){vA=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(0.96,0.97,1.0,vA);}'}));
    m.frustumCulled=false;scene.add(m);G.dyn.push(m);return m;};
  G.vap={tips,m:[mk(),mk()],hist:[[],[]],acc:0,n:1,pv:G.F.vel.clone(),w:P.prop?0.12:0.3};}
const _vv=new THREE.Vector3(),_vu=new THREE.Vector3(),_vc=new THREE.Vector3();
function vaporTick(dt){const V=G.vap;if(!V||dt<=0)return;const F=G.F,body=G.model.children[0];
  // Lastvielfaches aus der Beschleunigung (spezifische Kraft entlang der Hochachse)
  _vv.copy(F.vel).sub(V.pv).divideScalar(Math.max(dt,1e-3));V.pv.copy(F.vel);_vv.y+=9.81;_vu.set(0,1,0).applyQuaternion(F.q);const n=F.onGround?1:_vv.dot(_vu)/9.81;V.n+=(n-V.n)*Math.min(1,dt*6);
  const wet=['rain','fog','cloudy','storm','snow'].includes(env.weather),thr=wet?1.25:1.75,k=F.onGround||F.crashed?0:clamp((V.n-thr)/0.9,0,1)*(F.vel.length()>45?1:0);
  V.acc+=dt;if(V.acc>=1/40){V.acc=0;G.model.updateMatrixWorld(true);for(let w=0;w<2;w++){const h=V.hist[w];h.unshift({p:body.localToWorld(new THREE.Vector3(...V.tips[w].p)),k,t:0});if(h.length>VAP_N)h.pop();}}
  for(let w=0;w<2;w++){const h=V.hist[w],m=V.m[w],pos=m.geometry.attributes.position.array,al=m.geometry.attributes.al.array;let any=false;
    for(let i=0;i<VAP_N;i++){const q=h[Math.min(i,h.length-1)];if(!q){al[i*2]=al[i*2+1]=0;continue;}q.t+=i<h.length?dt:0;const nx=h[Math.min(i+1,h.length-1)],pr=h[Math.min(Math.max(i-1,0),h.length-1)];
      _vv.copy(pr.p).sub(nx.p);_vc.copy(q.p).sub(cam.position);_vu.crossVectors(_vv,_vc).normalize().multiplyScalar(V.w*(1+i*0.035));
      pos[i*6]=q.p.x+_vu.x;pos[i*6+1]=q.p.y+_vu.y;pos[i*6+2]=q.p.z+_vu.z;pos[i*6+3]=q.p.x-_vu.x;pos[i*6+4]=q.p.y-_vu.y;pos[i*6+5]=q.p.z-_vu.z;
      const a=i<h.length?q.k*0.32*Math.pow(1-i/VAP_N,1.5)*Math.min(1,i/2):0;al[i*2]=al[i*2+1]=a;if(a>0.01)any=true;}
    m.visible=any;if(any){m.geometry.attributes.position.needsUpdate=true;m.geometry.attributes.al.needsUpdate=true;}}}

// ---------- Fahrwerk: Raddrehung, Bremstemperatur, Hydraulik/Einrasten, Gischt und Schnee ----------
// Räder drehen am Boden mit der Rollgeschwindigkeit, laufen in der Luft langsam aus und werden beim Einfahren abgebremst (wie bei Airbus).
// Bremstemperatur steigt mit der Bremsarbeit (Geschwindigkeitsabbau × Geschwindigkeit), kühlt langsam (am Boden) bzw. schneller (Fahrwerk draussen im Flug).
function gearTick(F,dt,Vg){const P=F.P,ret=!P.fixedGear&&!P.heli;
  if(F.onGround)G.wspin=Vg;else G.wspin=(G.wspin||0)*Math.exp(-dt*(F.gearPos<0.97?2.5:0.12));
  const amb=G.season==='winter'?0:15;if(G.brakeT==null)G.brakeT=amb;
  if(F.onGround&&dt>0&&G.vgPrev!=null){const dv=G.vgPrev-Vg;if(dv>0&&(F.brake||F.abAct))G.brakeT+=dv*Vg*(F.reversing?0.05:0.1)*(P.cls==='small'?0.6:1);}
  G.vgPrev=F.onGround?Vg:null;
  G.brakeT-=(G.brakeT-amb)*dt*(F.onGround?0.004:F.gearPos>0.5?0.02:0.008);
  if(G.brakeT>300&&!G.bkWarn){G.bkWarn=1;toast(`Bremsen heiss (${Math.round(G.brakeT)} °C) – vor dem nächsten Start abkühlen lassen`,3500);}
  if(G.brakeT>500&&G.bkWarn<2){G.bkWarn=2;toast(`BREMSEN SEHR HEISS (${Math.round(G.brakeT)} °C)`,3500);audio.alarm&&audio.alarm();}
  if(G.brakeT<250)G.bkWarn=0;
  // Ein-/Ausfahren hörbar, Einrasten mit «Klonk»
  const gp=F.gearPos,move=ret&&G.gpPrev!=null&&Math.abs(gp-G.gpPrev)>1e-4?1:0;
  if(ret&&G.gpPrev!=null&&((gp>=0.999&&G.gpPrev<0.999)||(gp<=0.001&&G.gpPrev>0.001)))audio.clunk&&audio.clunk(gp>0.5?1:0.7);
  G.gpPrev=gp;
  // Gischt auf nasser Piste, Pulverschnee im Winter hinter den Hauptfahrwerken
  // Pisten und Rollwege sind im Winter geräumt: Schnee wirbelt nur bei Schneefall auf, Gischt nur auf nasser Piste – und erst bei Startlauf-/Landetempo
  const wet=['rain','storm'].includes(env.weather)||((G.live||G.front)&&G.liveWet),snow=G.season==='winter'&&env.weather==='snow';
  if(!GI)GI=createGischt(scene);
  if(F.onGround&&Vg>22&&(wet||snow)&&dt>0&&!F.water){const ws=G.model.userData.parts.wheels||[];if(ws.length){const c=snow&&!wet?[1.15,1.17,1.2]:[0.95,0.99,1.03],fw=new THREE.Vector3(0,0,-1).applyQuaternion(F.q),ri=new THREE.Vector3(1,0,0).applyQuaternion(F.q);
      const pos=ws.map((w,i)=>({i,q:w.getWorldPosition(new THREE.Vector3())}));let lo=1e9;for(const p of pos)lo=Math.min(lo,p.q.y);const gy=S.groundAt(F.pos.x,F.pos.z),k=clamp((Vg-22)/45,0,1),R=clamp(P.wingTip*0.045,0.35,1.5);
      // je Fahrwerkbein eine Fahne (Räder, die näher als 1,3 m beisammen liegen, zählen als eines)
      const B=[];for(const p of pos){if(p.q.y>lo+0.7)continue;if(!B.some(b=>Math.abs(ri.dot(p.q)-b.r)<1.3&&Math.abs(fw.dot(p.q)-b.f)<4))B.push({i:p.i,q:p.q,r:ri.dot(p.q),f:fw.dot(p.q)});}
      for(const b of B.slice(0,6)){b.q.y=gy+0.15;for(const s of [-1,1])GI.zug('r'+b.i+s,b.q,0.9+0.5*(1-k),(x,y,z)=>{const u=Math.random(),q=Math.random();GI.neu(x+ri.x*s*0.3,y+u*0.15,z+ri.z*s*0.3,fw.x*Vg*(0.10+0.35*q)+ri.x*s*(1.2+3.2*u)*k,(1.2+3.4*q)*(0.4+0.6*k),fw.z*Vg*(0.10+0.35*q)+ri.z*s*(1.2+3.2*u)*k,R*(0.55+0.7*u),0.55+0.75*q,c,(0.17+0.25*k)*(0.7+0.6*u));});}}}
  // 16.27 (Punkt 26): Umkehrschub wirbelt auf nasser Piste eine Gischtwolke nach vorn und zur Seite, auf trockener etwas Staub
  if(F.reversing&&F.onGround&&dt>0&&Vg>8&&(F.eng||0)>0.25&&!F.water&&!P.prop){const E=(AIRLINER[P.id]||{}).eng,X=E&&E.length?E.flatMap(e=>[[e.x],[-e.x]]):[[P.wingTip*0.32],[-P.wingTip*0.32]],nass=wet||snow,c=nass?[1,1.03,1.06]:[0.80,0.74,0.64],kr=clamp((F.eng-0.2)/0.5,0,1),gy=S.groundAt(F.pos.x,F.pos.z)+0.3,fw=new THREE.Vector3(0,0,-1).applyQuaternion(F.q),ri=new THREE.Vector3(1,0,0).applyQuaternion(F.q),Z=clamp(P.wingTip*0.075,0.9,2.6);
    X.slice(0,4).forEach(([x],i)=>{const q=new THREE.Vector3(x,0,-2).applyQuaternion(F.q).add(F.pos);q.y=gy;GI.zug('u'+i,q,nass?0.55:1.6,(px,py,pz)=>{const u=Math.random(),w=Math.random(),sd=Math.sign(x||(u-0.5))*(0.2+w);GI.neu(px+ri.x*(u-0.5)*3,py+w*0.8,pz+ri.z*(u-0.5)*3,fw.x*Vg*(0.75+0.55*u)*kr+ri.x*sd*7,1.5+4.5*w,fw.z*Vg*(0.75+0.55*u)*kr+ri.z*sd*7,Z*(0.6+0.8*u),0.9+1.0*w,c,(nass?0.30:0.06)*kr*(0.6+0.7*w));});});}
  // 15.17: blockierte Räder rutschen auf der Bremse (zu viel Schub) – Reifenqualm an den Hauptfahrwerken
  if(F.skid&&dt>0){G.skT=(G.skT||0)+dt;G.sqT=(G.sqT||0)+dt;if(G.sqT>0.2){G.sqT=0;audio.squeal&&audio.squeal();}while(G.skT>0.14){G.skT-=0.14;const ws=G.model.userData.parts.wheels||[];if(ws.length&&(G.puffs||[]).length<140){
    const pos=ws.map(w=>w.getWorldPosition(new THREE.Vector3())).sort((a,b)=>a.y-b.y),sz=clamp(P.wingTip*0.08,0.8,3);
    for(const q of pos.slice(0,Math.min(4,pos.length))){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex(),transparent:true,depthWrite:false,opacity:0.6,color:0xe8e8e6,fog:true}));
      m.position.copy(q).add(new THREE.Vector3((Math.random()-0.5)*0.6,0.15,(Math.random()-0.5)*0.6));m.scale.setScalar(sz);scene.add(m);
      (G.puffs=G.puffs||[]).push({m,t:0,life:1.6,op:0.45,v:new THREE.Vector3((Math.random()-0.5)*1.5,0.8+Math.random(),(Math.random()-0.5)*1.5),s0:sz});}}}}
  return {spin:G.wspin,glow:clamp((G.brakeT-350)/400,0,1),move};}
// Gummispuren beim Aufsetzen: dunkle Streifen hinter den Hauptfahrwerken (bleiben für den Flug, höchstens 60)
function tireMark(q,dir,len){const g=new THREE.PlaneGeometry(0.38,len).rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x0b0b0c,transparent:true,opacity:0.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-130}));
  m.position.set(q.x+dir.x*len*0.5,S.groundAt(q.x,q.z)+0.04,q.z+dir.z*len*0.5);m.rotation.y=Math.atan2(dir.x,dir.z);m.renderOrder=1;scene.add(m);G.dyn.push(m);
  (G.marks=G.marks||[]).push(m);if(G.marks.length>60){const o=G.marks.shift();scene.remove(o);o.geometry.dispose();o.material.dispose();}}
// ---------- Aufsetzen: Bewertung, Reifenqualm, Kamerastoss ----------
let PUFF_T=null;const puffTex=()=>PUFF_T||(PUFF_T=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,0.9)');g.addColorStop(0.5,'rgba(235,235,235,0.45)');g.addColorStop(1,'rgba(220,220,220,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})());
function touchFx(F,ev){const P=F.P,sink=ev.sink,lim=P.ldgSink||2.5;
  // Federbeine schlucken sanfte Landungen: kaum Wackeln unter 1 m/s, erst harte Landungen rütteln richtig
  G.shake=Math.max(G.shake||0,sink<1?0.03+sink*0.05:clamp(0.08+(sink-1)/lim*0.7,0.08,1.4));
  // Bewertung als grosser Schriftzug
  const [t,c]=sink<0.7?['BUTTERWEICH','g1']:sink<1.4?['SANFT','g1']:sink<lim*0.9?['SAUBER','g2']:sink<lim*1.3?['HART','g3']:['SEHR HART','g4'];
  const el=$('tdb');if(el){el.className='';void el.offsetWidth;el.classList.add('on',c);setTxt('tdbT',ev.heli?t.replace('BUTTERWEICH','SAMTWEICH'):t);
    setTxt('tdbS',`Sinkrate ${sink.toFixed(1)} m/s${G.tdLetter&&!ev.heli?' · Note '+G.tdLetter:''}${G.tdAppr&&!ev.heli?' · Anflug '+G.tdAppr:''}${ev.grass?' · Gras':''}`);G.tdbUntil=G.t+3;}
  G.tdLetter=null;G.tdAppr=null;
  // Reifenqualm an den Hauptfahrwerksrädern (nicht auf Gras/Wasser, nicht beim Heli)
  if(ev.grass||ev.heli)return;const ws=G.model.userData.parts.wheels||[];if(!ws.length)return;
  const v=new THREE.Vector3(),pos=ws.map(w=>w.getWorldPosition(new THREE.Vector3())).sort((a,b)=>a.y-b.y);const lowY=pos[0].y,main=pos.filter(q=>q.y<lowY+0.6);
  const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(F.q),mains=main.filter(q=>q.clone().sub(F.pos).dot(fwd)>-60&&q.clone().sub(F.pos).dot(fwd)<P.wingTip*0.5+3);
  const use=(mains.length?mains:main).slice(0,6),n=clamp(Math.round(2+F.vel.length()/25),2,6),sz=clamp(P.wingTip*0.14,1.2,6);
  {const d=F.vel.clone().setY(0);if(d.lengthSq()>1){d.normalize();const ln=clamp(6+sink*5+F.vel.length()*0.12,6,28);for(const q of use)tireMark(q,d,ln);}}
  for(const q of use)for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex(),transparent:true,depthWrite:false,opacity:0.75,color:0xf0f0ee,fog:true}));
    m.position.copy(q).add(new THREE.Vector3((Math.random()-0.5)*0.8,0.2+Math.random()*0.4,(Math.random()-0.5)*0.8));m.scale.setScalar(sz*(0.6+Math.random()*0.5));scene.add(m);
    (G.puffs=G.puffs||[]).push({m,t:-i*0.05,v:F.vel.clone().multiplyScalar(0.18+Math.random()*0.12).add(new THREE.Vector3(0,0.6+Math.random(),0)),s0:m.scale.x});}}
function puffTick(dt){if(GI)GI.tick(dt,env);if(!G.puffs||!G.puffs.length)return;for(let i=G.puffs.length-1;i>=0;i--){const p=G.puffs[i];p.t+=dt;if(p.t<0){p.m.visible=false;continue;}p.m.visible=true;
  {const L=1-0.88*env.night;if(p.L!==L){p.L=L;if(p.c0==null)p.c0=p.m.material.color.getHex();p.m.material.color.setHex(p.c0).multiplyScalar(L);}}
  p.m.position.addScaledVector(p.v,dt);p.v.multiplyScalar(Math.exp(-dt*1.6));const k=p.t/(p.life||2.2);p.m.scale.setScalar(p.s0*(1+p.t*2.6));p.m.material.opacity=Math.max(0,(p.op||0.75)*(1-k));
  if(k>=1){scene.remove(p.m);p.m.material.dispose();G.puffs.splice(i,1);}}}
// 16.27 (Punkt 23): Rollgefühl – Fugen und Mittellinienlichter geben kurze Stösse (zuerst Bugrad, dann Hauptfahrwerk), dazu ein Zittern, das mit dem Tempo wächst. Gefedert gerechnet, nicht gezappelt.
let GI=null;
const RO={d:0,q:[],y:0,v:0,p:0,pv:0,r:0,rv:0,n:0,nv:0,t:0};
function rollen(F,dt){const V=F.vel.length(),L=clamp((F.P.wingTip||8)*0.8,4,24),P=F.P;let k=0;if(F.onGround&&!F.crashed&&!F.water&&dt>0&&V>2){RO.t+=dt;const d0=RO.d;RO.d+=V*dt;const st=P.cls==='small'?6:7.5;
    if(Math.floor(RO.d/st)!==Math.floor(d0/st)){const n=Math.floor(RO.d/st),z=((Math.sin(n*127.1)*43758.5)%1+1)%1,s=(n%2?0.5:1)*(0.45+0.75*z)*clamp(V/45,0.15,1.15);RO.q.push([RO.t,s,1],[RO.t+L/V,s*0.8,-1]);if(V>6&&audio.fuge)audio.fuge(s*clamp(V/40,0.2,1)*(G.cam===1||G.cam===5?1:0.35),V);}
    while(RO.q.length&&RO.q[0][0]<=RO.t){const [,s,w]=RO.q.shift();RO.v+=s*0.10;RO.pv+=s*w*0.052;RO.rv+=s*(Math.random()-0.5)*(w<0?0.075:0.03);}k=clamp(V/75,0,1);}else{RO.q.length=0;if(!F.onGround&&!F.crashed&&dt>0&&!P.heli)k=0.42*Math.sqrt(clamp((F.qbar||0)/4200,0,1)*clamp((P.fixedGear?0.12:0.55*(F.gearPos||0))+0.35*(F.flapPos||0)+(F.spoiler?0.5:0),0,1));/* in der Luft: Fahrwerk und Klappen rütteln leise, mit dem Einfahren wird es ruhig */}
  let t=Math.min(dt,0.1);while(t>0){const h=Math.min(t,0.008);RO.nv+=((Math.random()-0.5)*k*k*26-RO.n*1900-RO.nv*16)*h;RO.n+=RO.nv*h;RO.v+=(-RO.y*760-RO.v*13)*h;RO.y+=RO.v*h;RO.pv+=(-RO.p*340-RO.pv*9)*h;RO.p+=RO.pv*h;RO.rv+=(-RO.r*420-RO.rv*8)*h;RO.r+=RO.rv*h;t-=h;}}
// 17.2 (Punkt 95): Der Kopf hat Masse – beim Schubgeben drückt es ihn nach hinten, beim Bremsen nach vorn, in der Kurve in den Sitz, beim Aufsetzen federt er nach. Gefedert (2,2 Hz) aus den wirklichen Beschleunigungen.
const KO={v:new THREE.Vector3(),a:new THREE.Vector3(),x:new THREE.Vector3(),w:new THREE.Vector3(),q:new THREE.Quaternion(),g:null,t:new THREE.Vector3()};
function kopf(dt){const F=G.F,inn=(G.cam===1||G.cam===5)&&!F.crashed;if(KO.g!==G||!inn||dt<=0||dt>.2){KO.g=G;KO.v.copy(F.vel);if(dt>0){KO.x.set(0,0,0);KO.w.set(0,0,0);KO.a.set(0,0,0);}return inn&&KO.g===G&&dt<=0;}
  KO.t.copy(F.vel).sub(KO.v);/* 17.4: Aufsetzen – die Physik hält das Sinken in einem einzigen Bild an; das fiel bisher als Ausreisser weg. Das Federbein fängt den Stoss ab, der Kopf nickt nach unten und vorn und federt nach */if(F.onGround&&!KO.og&&KO.t.y>.15&&KO.t.y<9){KO.w.y-=Math.min(1.1,KO.t.y*.30);KO.w.z-=Math.min(.4,KO.t.y*.12);KO.t.y=0;}KO.og=F.onGround;KO.t.divideScalar(dt);KO.v.copy(F.vel);if(KO.t.length()>90)KO.t.set(0,0,0);KO.t.applyQuaternion(KO.q.copy(F.q).invert());KO.a.lerp(KO.t,1-Math.exp(-dt*9));
  let t=dt;while(t>0){const h=Math.min(t,.008),k=190,c=12;for(const e of ['x','y','z']){const f=-Math.max(-12,Math.min(12,KO.a[e]))*(e==='y'?1.25:.95);KO.w[e]+=(f-k*KO.x[e]-c*KO.w[e])*h;KO.x[e]+=KO.w[e]*h;}t-=h;}KO.x.clampLength(0,.07);return true;}
// 17.28 (201, Luis: «der ganze bildschirm wackelt wenn ich gas gebe»): von aussen steht das Bild beim Rollen ruhig, im Cockpit bewegt es sich nur fein. Optionen → «Bild wackelt» (aus, fein, stark = wie bis 17.27).
// Bei wenig Bildern pro Sekunde wird aus einem feinen Zittern ein Springen (ein Bild trifft zufällige Stellen der Schwingung) – darum nimmt es unter 40 FPS weiter ab.
let RB=1/60;
function applyShake(dt){const F=G.F,W=ctx.save.settings.wackeln||'fein',inn=G.cam===1||G.cam===5;RB+=(Math.min(.2,dt)-RB)*Math.min(1,dt*2);const ruhig=clamp((1/40-RB)/(1/60)+1,.15,1),w0=W==='stark'?1:W==='aus'?0:.4,w=W==='stark'?1:w0*ruhig;rollen(F,dt);if(kopf(dt)&&w0){KO.t.copy(KO.x).multiplyScalar(w0).applyQuaternion(F.q);cam.position.add(KO.t);cam.rotateX((-KO.x.z*.22-KO.x.y*.12)*w0);cam.rotateZ(KO.x.x*.35*w0);}if(w>0&&(inn||W==='stark')){const c=(G.cam===1?1:G.cam===5?0.8:0.18)*w;if(Math.abs(RO.y)+Math.abs(RO.n)+Math.abs(RO.p)+Math.abs(RO.r)>1e-5){cam.position.y+=(RO.y+RO.n)*c;cam.rotateX((RO.p+RO.n*0.10)*c);cam.rotateZ((RO.r+RO.n*0.35)*c);}}let a=G.shake||0;if(a>0.005){G.shake=a*Math.exp(-dt*5);}else G.shake=0;
  const roll=W==='stark'&&F.onGround&&!F.crashed?clamp(F.vel.length()/90,0,1)*0.008:0;a=(a+roll)*(W==='stark'?1:w0*(inn?1:.7)*Math.max(.5,ruhig));if(a<0.003)return;const t=performance.now()*0.001,k=G.cam===1?0.35:1;
  cam.position.y+=Math.sin(t*61)*a*0.35*k;cam.position.x+=Math.sin(t*47+1)*a*0.18*k;cam.rotateZ(Math.sin(t*53)*a*0.012);cam.rotateX(Math.sin(t*67)*a*0.01);}

// ---------- Kontaktschatten: Silhouette des Flugzeugs senkrecht auf den Boden, scharf und dunkel kurz vor dem Aufsetzen ----------
function makeContactShadow(model){
  const rt=new THREE.WebGLRenderTarget(256,256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});
  const sp=model.position.clone(),sq=model.quaternion.clone(),par=model.parent;model.position.set(0,0,0);model.quaternion.identity();model.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(model),hw=Math.max(Math.abs(box.min.x),Math.abs(box.max.x),1)*1.1,hl=Math.max(Math.abs(box.min.z),Math.abs(box.max.z),1)*1.1;
  const sc=new THREE.Scene();sc.add(model);sc.overrideMaterial=new THREE.MeshBasicMaterial({color:0x000000});
  const oc=new THREE.OrthographicCamera(-hw,hw,hl,-hl,0.1,2000);oc.position.set(0,box.max.y+50,0);oc.up.set(0,0,-1);oc.lookAt(0,0,0);
  const prev=renderer.getRenderTarget(),cc=new THREE.Color();renderer.getClearColor(cc);const ca=renderer.getClearAlpha();
  renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sc,oc);renderer.setRenderTarget(prev);renderer.setClearColor(cc,ca);
  sc.remove(model);if(par)par.add(model);model.position.copy(sp);model.quaternion.copy(sq);
  const mat=new THREE.ShaderMaterial({uniforms:{map:{value:rt.texture},uA:{value:0},uB:{value:0}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-130,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform sampler2D map;uniform float uA,uB;varying vec2 vUv;void main(){float s=texture2D(map,vUv,uB).a;vec2 d=(vUv-0.5)*2.0;float blob=(1.0-smoothstep(0.2,1.0,length(d)))*0.6;gl_FragColor=vec4(0.0,0.0,0.0,mix(s,blob,clamp(uB/6.0,0.0,0.8))*uA);}'});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(hw*2,hl*2).rotateX(-Math.PI/2),mat);m.renderOrder=1;m.frustumCulled=false;m.userData={rt,span:hw*2,box};return m;}
const _ce=new THREE.Euler(),S0=e=>renderer.shadowMap.enabled&&e.scharf&&e.sun.intensity>1;
function contactShadowTick(F,P){const m=G.cshadow;if(!m)return;const gy=S.groundAt(F.pos.x,F.pos.z),agl=F.pos.y-gy-P.gearH*(F.onGround?1:0);
  const span=m.userData.span,k=clamp(1-agl/(span*1.4+20),0,1),day=1-env.night;
  m.visible=k>0.01&&!F.crashed&&G.model.visible;if(!m.visible)return;
  _ce.setFromQuaternion(F.q,'YXZ');m.position.set(F.pos.x,gy+0.062/* 17.4: genau auf dem Belag; 16.42: vorher 22 cm – der Schatten lag über den Rädern */,F.pos.z);m.rotation.set(0,_ce.y,0);
  // 16.24: Wirft die Sonne einen echten Schatten, bleibt hier nur die weiche Abdunklung unter dem Flugzeug (sonst sah man zwei Umrisse)
  const so=S0(env)?1:0;m.material.uniforms.uA.value=Math.pow(k,1.3)*(0.42+0.18*env.night-0.12*so)*(P.heli?0.9:1);m.material.uniforms.uB.value=clamp(Math.max(agl/span*7,2.6*so),0,6);}
return {
  flareTick:(...a)=>{sy();return flareTick(...a);},
  vaporSetup:(...a)=>{sy();return vaporSetup(...a);},
  vaporTick:(...a)=>{sy();return vaporTick(...a);},
  gearTick:(...a)=>{sy();return gearTick(...a);},
  touchFx:(...a)=>{sy();return touchFx(...a);},
  puffTick:(...a)=>{sy();return puffTick(...a);},
  applyShake:(...a)=>{sy();return applyShake(...a);},
  makeContactShadow:(...a)=>{sy();return makeContactShadow(...a);},
  contactShadowTick:(...a)=>{sy();return contactShadowTick(...a);},
  hideFlare:()=>{if(FLARE)FLARE.visible=false;}
};
}
