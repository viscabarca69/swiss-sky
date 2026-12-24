// Echte 3D-Cockpits im Spiel (16.0): laden, einbauen, beleuchten, bedienen. Je Baumuster liegt eine Datei unter data/ck/ (Netz, Texturen, Töne) und
// ein Modul js/ck/<name>.js mit den Bordsystemen. Fehlt etwas oder reicht der Speicher nicht, bleibt das bisherige Cockpit.
import * as THREE from 'three';
import {gunzip,loadCockpit,runCockpit,LIGHT_VS} from './fgcockpit.js';
import {dfetch} from './dataload.js';
const D=Math.PI/180,V3=THREE.Vector3,clamp=(v,a,b)=>v<a?a:v>b?b:v;
// Flugzeug → Cockpit
const DEF={a320:{ids:['l32n','l320'],js:()=>import('./ck/a320.js')}};
const VON={};for(const k in DEF)for(const i of DEF[k].ids)VON[i]=k;
export function createCockpit3D(ctx){const $=ctx.$;
  let cur=null,lad=null,KC={},hov=-1,down=null,mv=null,tip=null,bar=null,fehler={};
  const V={cx:0,cy:0,cz:0,yaw:0,pit:0,fov:62,n:'flug',tz:0};
  const hat=P=>!!VON[P.id],aktiv=G=>!!(cur&&cur.G===G&&cur.ok&&!ctx.noCk3);
  // ---------- Laden ----------
  async function holen(k){if(KC[k])return KC[k];KC={};/* nur ein Cockpit im Speicher */const M=await DEF[k].js();const B=typeof window!=='undefined'&&window.__OFF&&window.__OFF.ck&&window.__OFF.ck(k);let buf;
    if(B){const s=atob(B),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);buf=u.buffer;}else{const r=await dfetch('data/ck/'+k+'.bin');if(!r.ok)throw new Error(k+'.bin '+r.status);buf=await r.arrayBuffer();}
    const K=await loadCockpit(await gunzip(buf),{low:ctx.low});return KC[k]={K,M};}
  function start(G){if(!hat(G.P)||fehler[VON[G.P.id]]||lad)return;const k=VON[G.P.id];if(cur){weg();}const c={G,k,ok:false,t:0,acc:0,fr:0,cv:{},dN:0};cur=c;lad=(async()=>{const Q=await holen(k);if(cur!==c)return;c.K=Q.K;if(!c.K.sh)schatten(c.K);
      c.A=await Q.M.start({K:Q.K,T:ctx.T,G,low:ctx.low});if(cur!==c)return;c.C=runCockpit(Q.K,c.A.P,c.A.fns,{setarg:c.A.setarg,nach:c.A.nach});c.C.update();
      // Einbau: das bisherige Cockpit ausblenden, Augenpunkt auf Augenpunkt
      const g=G.cockpit;for(const o of g.children){if(o.visible!==false){o.visible=false;(c.alt||(c.alt=[])).push(o);}}const e=c.A.auge;Q.K.root.position.set(-e[0],-e[1],-e[2]);g.add(Q.K.root);Q.K.root.traverse(o=>o.layers.set(1));Object.assign(V,{cx:e[0],cy:e[1],cz:e[2],yaw:0,pit:-0.2,n:'flug',tz:0});blick(c.A.blicke[0].k,true);
      c.ok=true;if(c.A.bereit)c.A.bereit();leiste();})().catch(e=>{console.warn('Cockpit',k,e);fehler[k]=1;if(cur===c){zurueck(c);cur=null;}}).finally(()=>{lad=null;});}
  const zurueck=c=>{still(c);if(c.snd&&c.snd.g)c.snd.g.disconnect();if(c.alt)for(const o of c.alt)o.visible=true;if(c.K&&c.K.root.parent)c.K.root.parent.remove(c.K.root);if(c.A&&c.A.ende)c.A.ende();for(const k in c.cv)c.cv[k].t.dispose();if(c.K)for(const k in c.K.scrM)c.K.scrM[k].uniforms.tM.value=null;};
  function weg(){if(cur){zurueck(cur);cur=null;}$('hud').classList.remove('ck3','kalt');hov=-1;down=null;if(tip)tip.classList.add('hidden');if(bar)bar.classList.add('hidden');}
  // ---------- eigener Sonnenschatten im Cockpit ----------
  function schatten(K){const n=ctx.low?1024:2048,rt=new THREE.WebGLRenderTarget(n,n,{depthTexture:new THREE.DepthTexture(n,n,THREE.UnsignedIntType)});const dt=rt.depthTexture;dt.compareFunction=THREE.LessEqualCompare;dt.minFilter=dt.magFilter=THREE.LinearFilter;
    const sc=new THREE.Scene(),mat=new THREE.ShaderMaterial({uniforms:{...K.U,uUV:{value:new THREE.Vector4(0,0,1,1)}},vertexShader:LIGHT_VS,fragmentShader:'void main(){gl_FragColor=vec4(1.0);}',side:THREE.DoubleSide,colorWrite:false});
    for(const m of K.shadowGeo){const q=new THREE.Mesh(m.geometry,mat);q.frustumCulled=false;sc.add(q);}const r=K.ex*0.5,c=new THREE.OrthographicCamera(-1.55,1.55,1.55,-1.55,0.1,6.5);K.sh={rt,sc,c,d:new V3(0,0,0),r};K.U.tD.value=dt;}
  function schattenTick(renderer,env){const c=cur,K=c.K,U=K.U,s=K.sh,q=c.q||(c.q=new THREE.Quaternion());q.copy(c.G.F.q).invert();U.uSun.value.copy(env.sunDir).applyQuaternion(q);const on=env.sun.intensity>0.02&&U.uSun.value.y>-0.35;U.uSh.value=on?1:0;if(!on&&s.da)return;/* einmal immer zeichnen: ohne gültige Tiefentextur zeichnet WebGL gar nichts */
    const d=s.d.dot(U.uSun.value);if(s.da&&(d>0.99998||(c.fr%3&&d>0.9995)))return;s.da=1;s.d.copy(U.uSun.value);const m=c.A.mitte||[0,0.55,0];s.c.position.set(...m).addScaledVector(s.d,3.2);s.c.up.set(0,Math.abs(s.d.y)>0.95?0:1,Math.abs(s.d.y)>0.95?1:0);s.c.lookAt(m[0],m[1],m[2]);s.c.updateMatrixWorld();s.c.updateProjectionMatrix();
    const a=renderer.shadowMap.autoUpdate,rt=renderer.getRenderTarget();renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(s.rt);renderer.clear();renderer.render(s.sc,s.c);renderer.setRenderTarget(rt);renderer.shadowMap.autoUpdate=a;U.uSM.value.multiplyMatrices(s.c.projectionMatrix,s.c.matrixWorldInverse);}
  // ---------- Licht ----------
  const _c=new THREE.Color();
  function licht(env,T){const c=cur,U=c.K.U,n=env.night,si=env.sun.intensity/Math.PI,h=env.hemi||null;U.uT.value=T;U.uSunC.value.copy(env.sun.color).multiplyScalar(si*1.7);
    const day=1-n,hz=h?h.color:_c.setRGB(0.75,0.85,1),hi=h?h.intensity:0.6;U.uSky.value.copy(hz).multiplyScalar((3.5*hi)*(0.12+0.88*day)+0.006);U.uGnd.value.setRGB(1.05,1.05,0.88).multiplyScalar(hi*(0.05+0.95*day)*(0.55+si*0.6));U.uAmb.value.copy(hz).lerp(_c.setRGB(1,1,1),0.35).multiplyScalar(0.016+1.3*hi*day);U.uRef.value.copy(hz).multiplyScalar(0.9*hi*day);
    // Lampen im Cockpit: die hellsten sechs aus der Vorlage
    const L=c.K.J.lights||[],act=[];for(const l of L){const v=+c.C.NODE[l.k].v||0;if(v>0.01)act.push([v,l]);}act.sort((a,b)=>b[0]-a[0]);for(let i=0;i<6;i++){const q=act[i];if(!q){U.uLc.value[i].set(0,0,0);continue;}const l=q[1],k=q[0]*(l.g??0.30)*(0.16+1.5*n);U.uLc.value[i].set(l.col[0]*k,l.col[1]*k*0.93,l.col[2]*k*0.82);U.uLp.value[i].set(l.p[0],l.p[1],l.p[2],l.att?l.att[2]*2.2:1.6);const m=Math.hypot(...l.d)||1;U.uLd.value[i].set(l.d[0]/m,l.d[1]/m,l.d[2]/m,l.cut?Math.cos(Math.min(80,l.cut*1.6)*D):0);}
    U.uHov.value=hov;U.uGuide.value=c.A.zeig??-1;const b=1.75*day+0.62*n;for(const k in c.cv)if(c.K.scrM[k])c.K.scrM[k].uniforms.uB.value=b*(c.cv[k].hell??1);}
  // ---------- Bildschirme: je Bild höchstens einer ----------
  const font=(n,z)=>`${z}px ${/MCDUSmall/.test(n||'')?'ckMCDUS':/MCDU/.test(n||'')?'ckMCDU':/Liberation/.test(n||'')?'Arial':'ckECAM'}`;
  function schirm(){const c=cur,A=c.A,L=A.schirme;if(!L.length)return;const pr=L[0];let s;if(c.dN++%2===0&&pr)s=pr;else{const r=L.slice(1);s=r[(c.dN>>1)%r.length];}if(!s)return;const m=c.K.scrM[s.k];if(!m)return;const q=s.quelle&&s.quelle();if(s.quelle&&!q)return;const w=s.w||(ctx.low?512:896),v=q?q.view:s.view;let e=c.cv[s.k];
    if(!e){const cv=document.createElement('canvas');cv.width=w;cv.height=Math.round(w*v[1]/v[0]);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ctx.low?2:8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;e=c.cv[s.k]={cv,x:cv.getContext('2d',{alpha:false}),t};m.uniforms.tM.value=t;}
    const x=e.x;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,e.cv.width,e.cv.height);if(q){x.setTransform(e.cv.width/v[0],0,0,e.cv.height/v[1],0,0);q.r.draw(x,font);}else s.malen(x,e.cv,c.G);if(s.hell)e.hell=s.hell();e.t.needsUpdate=true;}
  // ---------- Töne aus dem Cockpit (Schalter, Warnungen, Pumpen) ----------
  function toene(c,on){const au=ctx.audio,ac=au&&au.ctx&&au.ctx();if(!ac||!c.A.toene)return;const s=c.snd||(c.snd={b:{},l:{},z:{},g:null});if(!s.g){s.g=ac.createGain();s.g.connect(au.bus());for(const q of c.A.toene){const e=c.K.J.extra['snd:'+q[0]];if(!e||s.b[q[0]]!==undefined)continue;s.b[q[0]]=null;ac.decodeAudioData(c.K.blob(e).slice().buffer).then(b=>{s.b[q[0]]=b;}).catch(()=>{});}}
    s.g.gain.value=on?0.9:0.12;for(const[n,lo,v,f]of c.A.toene){let a;try{a=f();}catch(e){a=false;}const b=s.b[n];if(lo){if(a&&b&&!s.l[n]){const q=ac.createBufferSource(),g=ac.createGain();q.buffer=b;q.loop=true;q.loopStart=Math.min(0.05,b.duration*0.1);q.loopEnd=b.duration-Math.min(0.06,b.duration*0.1);g.gain.value=v;q.connect(g);g.connect(s.g);q.start();s.l[n]=q;}else if(!a&&s.l[n]){try{s.l[n].stop();}catch(e){/* schon aus */}s.l[n]=null;}}
      else{const z=s.z[n];s.z[n]=a;if(b&&z!==undefined&&a&&a!==z){const q=ac.createBufferSource(),g=ac.createGain();q.buffer=b;g.gain.value=v;q.connect(g);g.connect(s.g);q.start();}}}}
  const still=c=>{if(c&&c.snd)for(const k in c.snd.l)if(c.snd.l[k]){try{c.snd.l[k].stop();}catch(e){/* schon aus */}c.snd.l[k]=null;}};
  // ---------- Checkliste: Punkt zeigen (Blick dorthin, Teil blinkt) ----------
  function zeig(q){if(!cur||!q)return;const I=cur.A.ids(q.re);cur.A.zeig=I.length?I[0]:-1;cur.zeigI=I;cur.zeigT=cur.t+14;if(q.b&&ctx.G.cam===1)blick(q.b);}
  function leit(){const c=cur;if(c.zeigT&&c.t<c.zeigT&&c.zeigI&&c.zeigI.length){c.A.zeig=c.zeigI[Math.floor(c.t*0.9)%c.zeigI.length];}else c.A.zeig=-1;}
  // ---------- je Bild ----------
  function tick(dt,T){const G=ctx.G;if(!G||!G.F)return;if(cur&&cur.G!==G)weg();if(!cur&&!lad&&hat(G.P)&&!ctx.noCk3&&!fehler[VON[G.P.id]]&&(G.cam===1||G.t>2.5||G.F.cold&&G.t>0.3))start(G);if(!aktiv(G))return;const c=cur,A=c.A;c.t+=dt;
    if(dt>0){c.acc=Math.min(c.acc+dt,0.34);let n=0;const S=A.schritt||1/15;while(c.acc>=S&&n<3){c.acc-=S;n++;A.step(G.F,G,S);}}
    leit();if(dt>0||c.pz!==dt){c.pz=dt;if(dt>0)toene(c,G.cam===1);else still(c);}
    const on=G.cam===1&&!G.F.crashed;if(G.ck3H!==on){G.ck3H=on;$('hud').classList.toggle('ck3',on);}{const k=!!(G.F.cold&&!G.F.cold.ok);if(G.ckK!==k){G.ckK=k;$('hud').classList.toggle('kalt',k);}}if(bar)bar.classList.toggle('hidden',!on||ctx.state!=='fly');if(!on){if(tip)tip.classList.add('hidden');return;}c.fr++;if(A.bild)A.bild(G.F,G,dt);c.C.update();schirm();if(c.fr<16)for(let i=0;i<3;i++)schirm();licht(ctx.env,T);if(down&&down.w&&T>down.w){down.w=T+0.09;c.C.act.down(down.id);}
    if(mv&&!down&&c.fr%3===0){zeigen(mv);mv=null;}}
  function vorBild(renderer){const G=ctx.G;if(!G||!aktiv(G)||G.cam!==1)return;schattenTick(renderer,ctx.env);}
  // ---------- Kamera ----------
  const Z={x:0,y:0,z:0,yaw:0,pit:0,fov:62};
  function blick(k,sofort){const b=cur.A.blicke.find(q=>q.k===k)||cur.A.blicke[0],e=b.e||cur.A.auge,dx=b.t[0]-e[0],dy=b.t[1]-e[1],dz=b.t[2]-e[2];Object.assign(Z,{x:e[0],y:e[1],z:e[2],yaw:Math.atan2(-dx,-dz),pit:Math.atan2(dy,Math.hypot(dx,dz)),fov:b.f||62});V.n=b.k;ctx.G.look.set(0,0);V.zoom=1;if(sofort)Object.assign(V,{cx:Z.x,cy:Z.y,cz:Z.z,yaw:Z.yaw,pit:Z.pit,fov:Z.fov});if(bar)bar.querySelectorAll('button').forEach(q=>q.classList.toggle('on',q.dataset.k===b.k));}
  const _p=new V3(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
  function kamera(dt,cam,seat){const G=ctx.G,F=G.F,k=1-Math.exp(-dt*7),c=cur;for(const[a,b]of[['cx','x'],['cy','y'],['cz','z'],['yaw','yaw'],['pit','pit'],['fov','fov']])V[a]+=(Z[b]-V[a])*k;
    // Kopf: leicht mit den Kräften, etwas zur Seite beim Umschauen
    const yaw=V.yaw+G.look.x,pit=clamp(V.pit-G.look.y*0.85,-1.45,1.45),lean=clamp(G.look.x,-1.2,1.2)*0.05;const gz=clamp((F.gz??1)-1,-1,2),h=c.hd||(c.hd={y:0});h.y+=((-gz*0.012)-h.y)*Math.min(1,dt*5);
    const body=G.model.children[0],e=c.A.auge;_p.set(V.cx-e[0]-lean,V.cy-e[1]+(V.n==='flug'?seat:0)+h.y,V.cz-e[2]).add(G.cockpit.position).add(body.position).applyQuaternion(F.q).add(F.pos);cam.position.copy(_p);_e.set(pit,yaw,0,'YXZ');cam.quaternion.copy(F.q).multiply(_q.setFromEuler(_e));cam.near=0.12;cam.fov=clamp(V.fov*(V.zoom||1),12,85);cam.updateProjectionMatrix();}
  // ---------- Maus und Finger ----------
  const ray=new THREE.Raycaster(),nd=new THREE.Vector2(),inv=new THREE.Matrix4(),o3=new V3(),d3=new V3();
  function strahl(x,y){const r=ctx.renderer.domElement.getBoundingClientRect();nd.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height*2-1));cur.K.root.updateWorldMatrix(true,false);ray.setFromCamera(nd,ctx.cam);inv.copy(cur.K.root.matrixWorld).invert();o3.copy(ray.ray.origin).applyMatrix4(inv);d3.copy(ray.ray.direction).transformDirection(inv);return cur.C.pick(o3,d3);}
  const an=()=>{const G=ctx.G;return G&&ctx.state==='fly'&&G.cam===1&&aktiv(G);};
  function tipp(x,y,t){if(!tip){tip=document.createElement('div');tip.id='ckTip';document.body.appendChild(tip);}if(!t){tip.classList.add('hidden');return;}tip.classList.remove('hidden');if(tip._t!==t){tip._t=t;tip.innerHTML=t;}const w=tip.offsetWidth;tip.style.left=clamp(x+16,6,innerWidth-w-8)+'px';tip.style.top=clamp(y+18,6,innerHeight-tip.offsetHeight-8)+'px';}
  const esc=s=>String(s).replace(/[&<>]/g,q=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[q]));
  function zeigen(e){const p=strahl(e.x,e.y),id=p?p.id:-1;if(id!==hov){hov=id;ctx.renderer.domElement.style.cursor=id>=0?'pointer':'';}if(id<0){tipp();return;}const n=cur.C.act.name(id)||cur.K.J.obj[id].n,a=cur.C.act,h=a.dreh(id)?a.klick(id)?'Rad: drehen · Klick: drücken'+(a.rechts(id)?' · Rechtsklick: ziehen':''):'Rad oder ziehen: drehen':'';tipp(e.x,e.y,`<b>${esc(n)}</b>${h?`<small>${h}</small>`:''}`);}
  function pDown(e){if(!an())return false;const p=strahl(e.clientX,e.clientY);if(!p)return false;const a=cur.C.act,fin=e.pointerType==='touch';hov=p.id;
    // Finger: erst beim Loslassen drücken, damit Wischen über Schalter den Blick dreht (Drehknöpfe nur in den nahen Ansichten ziehen)
    if(fin&&!(a.dreh(p.id)&&V.n!=='flug'&&V.n!=='fo')){down={id:p.id,x:e.clientX,y:e.clientY,f:1,t:performance.now()};zeigen({x:e.clientX,y:e.clientY});return true;}down={id:p.id,y:e.clientY,x:e.clientX,n:0,r:e.button===2||e.shiftKey,t:performance.now()};if(a.dreh(p.id)&&!down.r){down.d=1;}if(down.r){if(!a.rechtsDown(p.id))a.down(p.id);}else if(!down.d||!a.klick(p.id)){if(!down.d){a.down(p.id);if(a.wdh(p.id))down.w=performance.now()/1000+0.45;}}zeigen({x:e.clientX,y:e.clientY});ctx.T.klick();return true;}
  function pMove(e){if(!an())return false;mv={x:e.clientX,y:e.clientY};if(!down)return false;if(!down.d&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>9){/* Ziehen auf einer Taste: Blick drehen */if(!down.f){if(down.r)cur.C.act.rechtsUp(down.id);else cur.C.act.up(down.id);}down=null;tipp();return'drag';}if(down.d){const dy=(down.y-e.clientY)+(e.clientX-down.x)*0.7,n=Math.trunc(dy/14);while(down.n!==n){const s=Math.sign(n-down.n);cur.C.act.rast(down.id,s);down.n+=s;down.z=1;}}return true;}
  function pUp(e){if(!down)return false;const a=cur&&cur.C.act;if(a){if(down.f){const lang=performance.now()-down.t>480&&a.rechts(down.id);ctx.T.klick();if(lang){a.rechtsDown(down.id);a.rechtsUp(down.id);}else if(a.klick(down.id)||!a.dreh(down.id)){a.down(down.id);const i=down.id,c=cur;setTimeout(()=>{if(cur===c)c.C.act.up(i);},140);}else a.wechsel(down.id);}else if(down.r)a.rechtsUp(down.id);else if(down.d){if(!down.z){/* kurzer Klick auf Drehknopf: drücken (langer Druck am Handy: ziehen) */const lang=performance.now()-down.t>480&&a.rechts(down.id);if(lang){a.rechtsDown(down.id);a.rechtsUp(down.id);}else if(a.klick(down.id)){a.down(down.id);a.up(down.id);}else a.wechsel(down.id);}}else a.up(down.id);}down=null;if(e&&e.pointerType==='touch'){hov=-1;tipp();}return true;}
  function rad(e){if(!an())return false;const p=strahl(e.clientX,e.clientY);if(p&&cur.C.act.dreh(p.id)){const G=cur;if(e.deltaMode||Math.abs(e.deltaY)>=50){cur.C.act.rast(p.id,-Math.sign(e.deltaY));mv={x:e.clientX,y:e.clientY};return true;}/* Mausrad: eine Raste je Schritt, Trackpad: aufsummieren */G.wA=(G.wA||0)-e.deltaY;while(Math.abs(G.wA)>=40){cur.C.act.rast(p.id,Math.sign(G.wA));G.wA-=Math.sign(G.wA)*40;}mv={x:e.clientX,y:e.clientY};return true;}V.zoom=clamp((V.zoom||1)*Math.exp(clamp(e.deltaY,-60,60)*(e.ctrlKey?0.012:0.0022)),0.25,1.35);return true;}
  // ---------- Blickleiste ----------
  function leiste(){if(!bar){bar=document.createElement('div');bar.id='ckBar';document.body.appendChild(bar);}bar.innerHTML=cur.A.blicke.map(b=>`<button data-k="${b.k}">${b.n}</button>`).join('');bar.querySelectorAll('button').forEach(b=>{b.onclick=e=>{e.stopPropagation();blick(b.dataset.k);b.blur();};b.onpointerdown=e=>e.stopPropagation();});bar.querySelector('button').classList.add('on');bar.classList.add('hidden');}
  function naechster(d){if(!an())return false;const L=cur.A.blicke,i=L.findIndex(b=>b.k===V.n);blick(L[(i+d+L.length)%L.length].k);return true;}
  return{hat,aktiv,zeig,tick,vorBild,kamera,blick,naechster,pDown,pMove,pUp,rad,weg,start,strahl,get cur(){return cur;},get lad(){return lad;},V,Z,DEF};
}
