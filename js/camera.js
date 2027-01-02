// Kamera: Verfolger-, Cockpit-, Aussen- und Wiederholungskamera, Menü-Kamerafahrten mit Überblendung
// Ausgelagert aus main.js. Gemeinsamer Zustand kommt über ctx (Getter).
import * as THREE from 'three';
import {AIRLINER} from './aircraft.js';
import {LAKES,MAIN_AP,PEAKS,fromLocal,oldXZ} from './worldgen.js';
export function createCamera(ctx){
let seat=0;try{seat=+(localStorage.getItem('ss_seat')||0)||0;}catch(e){seat=0;}
addEventListener('keydown',e=>{if(e.code!=='PageUp'&&e.code!=='PageDown')return;const G=ctx.G;if(!G||G.cam!==1)return;e.preventDefault();
  seat=Math.max(-0.15,Math.min(0.35,Math.round((seat+(e.code==='PageUp'?0.03:-0.03))*100)/100));try{localStorage.setItem('ss_seat',String(seat));}catch(e2){/* ohne Speicher */}
  ctx.toast(`Sitzhöhe ${seat>=0?'+':''}${Math.round(seat*100)} cm (Bild↑/Bild↓)`);});
function updateCam(dt){const {G,S,cam,drag,lastDrag,applyShake,rpClear,$,DEG,clamp}=ctx;
  const F=G.F,P=G.P,e=new THREE.Euler().setFromQuaternion(F.q,'YXZ');
  // 16.41: Während eingestiegen wird, schaut die Verfolgerkamera von vorne links auf Türe und Treppe; wer Gas gibt oder den Pushback ruft, sieht wieder von hinten
  const abf=G.cam===0&&ctx.abfBlick?ctx.abfBlick():0;if(abf&&!G.abfB){G.abfB=1;G.look.x=abf;G.camSnap=true;}
  if(performance.now()-lastDrag>(ctx.HANDY?1400:2500)&&!drag&&G.cam!==1){G.look.x=abf+(G.look.x-abf)*Math.exp(-dt*1.2);G.look.y*=Math.exp(-dt*1.2);}
  G.cockpit.visible=G.cam===1&&!F.crashed;{const ck=G.cam===1&&!F.crashed;if(ck!==G.ckHud){G.ckHud=ck;$('hud').classList.toggle('ck',ck);}}
  if(G.cam===1&&!F.crashed&&ctx.CK3&&ctx.CK3.aktiv(G)){ctx.CK3.kamera(dt,cam,seat);applyShake(dt);return;}// 16.0: echtes Cockpit
  if(G.cam===1&&!F.crashed&&ctx.RBD&&ctx.RBD.aktiv(G)){ctx.RBD.kamera(dt,cam,seat);applyShake(dt);return;}// 16.40: Rundbild am Handy
  if(G.cam===1&&!F.crashed){
    // Sitzhöhe: Grundwert höher als der gemessene Augenpunkt (bessere Sicht über den Blendschutz), mit Bild↑/Bild↓ verstellbar
    const body=G.model.children[0];const p=G.model.userData.parts.eye.clone().add(body.position);p.y+=(AIRLINER[P.id]?0.14:0.07)+seat;p.applyQuaternion(F.q).add(F.pos);
    cam.position.copy(p);cam.quaternion.copy(F.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(clamp(G.look.y*-1,-1.2,1.2)*0.8-(AIRLINER[P.id]?0.2:0.06),G.look.x,0,'YXZ')));
    cam.near=0.12;cam.fov=AIRLINER[P.id]?72:68;/* Blick leicht nach unten: Bildschirme im unteren Drittel statt als Streifen am Rand */cam.updateProjectionMatrix();applyShake(dt);return;}
  cam.near=1;
  // Fahrwerkskamera (wie Airbus TACS): fest am Rumpfbauch, Blick nach vorn unten aufs Bugrad
  if(G.cam===4&&G.model.userData.parts.gcam&&!F.crashed){if(G.paxOn){G.paxOn=false;const e=$('pax');if(e)e.classList.add('hidden');$('hud').classList.remove('ck');}const gc=G.model.userData.parts.gcam,body=G.model.children[0];
    const p=gc.p.clone().add(body.position).applyQuaternion(F.q).add(F.pos),t=gc.t.clone().add(body.position).applyQuaternion(F.q).add(F.pos);
    cam.position.copy(p);cam.up.set(0,1,0).applyQuaternion(F.q);cam.lookAt(t);cam.fov=72;cam.near=0.12;cam.updateProjectionMatrix();applyShake(dt);return;}
  // Passagier-Kamera (15.46, Punkt 10): Fensterplatz hinter dem Flügel; der Fensterrahmen ist eine Ebene über dem Bild (css #pax). Umschauen über die Mitte hinaus wechselt die Seite
  {const A=AIRLINER[P.id],on=G.cam===5&&!!A&&!F.crashed,el=$('pax');if(el&&on!==G.paxOn){G.paxOn=on;el.classList.toggle('hidden',!on);$('hud').classList.toggle('ck',on);}
    if(on){const sd=G.paxS||(G.paxS=1),body=G.model.children[0],lx=clamp(G.look.x,-0.75,0.75),ly=clamp(G.look.y,-0.5,0.5);G.look.x=lx;const n=ctx.env?ctx.env.night:0,q=String(Math.round(n*20)/20);if(el.dataset.n!==q){el.dataset.n=q;el.style.setProperty('--n',q);}
      const p=new THREE.Vector3(sd*(A.R+0.12),A.R*(A.sy||1)*0.24,A.L*0.115+(G.paxZ||0)).add(body.position).applyQuaternion(F.q).add(F.pos);cam.position.copy(p);cam.up.set(0,1,0).applyQuaternion(F.q);
      cam.quaternion.copy(F.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.16-ly*0.6,-sd*(Math.PI/2-0.42)+lx,0,'YXZ')));cam.near=0.15;cam.fov=62;cam.updateProjectionMatrix();el.style.setProperty('--px',(-lx*26).toFixed(1)+'px');el.style.setProperty('--py',(ly*18).toFixed(1)+'px');applyShake(dt);return;}}
  if(G.cam===2){
    const v=F.vel.length();
    if(!G.flyby||G.flyby.distanceTo(F.pos)>Math.max(700,v*9)||G.camSnap){
      const dir=v>3?F.vel.clone().normalize():new THREE.Vector3(0,0,-1).applyQuaternion(F.q);const side=new THREE.Vector3(-dir.z,0,dir.x).normalize();
      G.flyby=F.pos.clone().addScaledVector(dir,Math.max(150,v*5)).addScaledVector(side,P.wingTip*3+15).add(new THREE.Vector3(0,P.wingTip*0.6+4,0));
      const gh=S.groundAt(G.flyby.x,G.flyby.z)+3;if(G.flyby.y<gh)G.flyby.y=gh;
      // 17.2 (Punkt 96): tief über dem Boden steht der Zuschauer am Zaun – auf Augenhöhe, etwas weiter weg, das Flugzeug kommt auf ihn zu
      const am=F.pos.y-S.groundAt(F.pos.x,F.pos.z);if(am<260&&v>25){const w=P.wingTip*2.2+34,q=F.pos.clone().addScaledVector(dir.clone().setY(0).normalize(),Math.max(170,v*5.5)).addScaledVector(side,w);q.y=S.groundAt(q.x,q.z)+1.75;if(rpClear(q,F.pos)&&!S.isLake(q.x,q.z))G.flyby.copy(q);G.zaun=1;}else G.zaun=0;G.fbz=null;
      if(!rpClear(G.flyby,F.pos)){G.flyby.addScaledVector(side,-2*(P.wingTip*3+15));G.flyby.y=Math.max(G.flyby.y,S.groundAt(G.flyby.x,G.flyby.z)+3);if(!rpClear(G.flyby,F.pos))G.flyby.y+=25;}G.camSnap=false;}
    cam.position.copy(G.flyby);cam.up.set(0,1,0);/* der Kameramann zieht mit: etwas träge, mit leicht unruhiger Hand */{const z=G.fbz||(G.fbz=F.pos.clone());z.addScaledVector(F.vel,dt);z.lerp(F.pos,1-Math.exp(-dt*7));cam.lookAt(z);const t=(G.cAt=(G.cAt||0)+dt),h=.0016;cam.rotateX(Math.sin(t*1.7)*h+Math.sin(t*3.9+1)*h*.5);cam.rotateY(Math.sin(t*1.3+2)*h+Math.sin(t*4.4)*h*.4);}const d=cam.position.distanceTo(F.pos);cam.fov=clamp(2*Math.atan(P.wingTip*(G.zaun?2.1:3.2)/d)/DEG,8,60);nearFit(d);cam.updateProjectionMatrix();return;}
  const far=G.cam===3,nahK=ctx.HANDY&&innerWidth>innerHeight?(far?.8:.66):1/* 16.42 (Punkt 105): am kleinen Bildschirm näher heran */;const dist=P.camDist*(far?2.6:1)*nahK*G.zoom*(G.formK||1);/* formK: Flugshow, damit die ganze Staffel im Bild ist */
  // weich nachgeführte Kamera: Gier- und Nickwinkel mit leichter Verzögerung
  const k=1-Math.exp(-dt*(F.onGround?6:3.2));if(G.camSnap||G.cYaw===undefined){G.cYaw=e.y;G.cPit=e.x;}
  let dy=e.y-G.cYaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));G.cYaw+=dy*k;G.cPit+=(e.x-G.cPit)*k;
  const yaw=G.cYaw+G.look.x,pc=0.16+G.look.y*0.9+G.cPit*0.35*(G.cAir=G.camSnap||G.cAir==null?(F.onGround?0:1):G.cAir+((F.onGround?0:1)-G.cAir)*(1-Math.exp(-dt*0.9)));/* 16.27: beim Abheben weich übergehen, vorher sprang das Bild um 2° */
  // 15.31 (28af «das Bild bounced»): Die Kamera jagte bisher einem Punkt in der Welt nach – ihr Rückstand (bei 280 m/s rund 31 m) hing von der Dauer jedes einzelnen
  // Bildes ab und das Flugzeug sprang vor und zurück. Jetzt wird nur der Versatz zum Flugzeug geglättet; der Rückstand kommt ruhig aus der geglätteten Geschwindigkeit.
  const hgt=P.camH*0.25,target=F.pos.clone();target.y+=hgt;
  const d=new THREE.Vector3(Math.sin(yaw)*Math.cos(pc),Math.sin(pc),Math.cos(yaw)*Math.cos(pc)).multiplyScalar(dist);
  if(G.camSnap||!G.camOff){G.camOff=d.clone();G.camVel=F.vel.clone();G.camLift=0;G.camSnap=false;G.camNew=true;}
  else{G.camOff.lerp(d,1-Math.exp(-dt*9));G.camVel.lerp(F.vel,1-Math.exp(-dt*3));}
  G.camPos.copy(target).add(G.camOff).addScaledVector(G.camVel,-0.095);
  // Boden: vorausschauend und weich anheben (vorher hart auf Geländehöhe + 2 m, das hüpfte über jede Kuppe)
  {let up=0;for(const t of [0,0.35,0.8])up=Math.max(up,S.groundAt(G.camPos.x+F.vel.x*t,G.camPos.z+F.vel.z*t)+2-G.camPos.y-Math.max(0,F.vel.y)*t);
    const L=G.camLift||0;G.camLift=G.camNew?up:L+(up-L)*(1-Math.exp(-dt*(up>L?5:1.6)));G.camNew=false;G.camPos.y=Math.max(G.camPos.y+G.camLift,S.groundAt(G.camPos.x,G.camPos.z)+0.8);}
  cam.position.copy(G.camPos);cam.up.set(0,1,0);cam.lookAt(target);
  // 17.2 (Punkt 96): wie aus dem Begleitflugzeug gefilmt – die Kamera legt sich ein wenig mit in die Kurve und atmet ganz leicht
  if(!F.onGround||G.cRo){const z=F.onGround?0:clamp(e.z,-1.1,1.1)*.16;G.cRo=(G.cRo||0)+(z-(G.cRo||0))*(1-Math.exp(-dt*1.7));if(Math.abs(G.cRo)<1e-4)G.cRo=0;cam.rotateZ(G.cRo);const t=(G.cAt=(G.cAt||0)+dt),w=F.onGround?0:.0011;cam.rotateX(Math.sin(t*.9)*w+Math.sin(t*2.3+1)*w*.4);cam.rotateY(Math.sin(t*.7+2)*w);}
  const fv=(far?50:60)+(innerWidth<innerHeight*0.8?14:0)/* Handy hochkant */+clamp((F.vel.length()-40)/120,0,1)*6;cam.fov+=(fv-cam.fov)*Math.min(1,dt*2);nearFit(cam.position.distanceTo(F.pos));cam.updateProjectionMatrix();applyShake(dt);
}
// Nahebene so weit hinaus wie möglich (Tiefenauflösung in der Ferne ~ 1/near): halber Abstand zum Flugzeugrand bzw. zum Boden, 1–12 m
function nearFit(d){const {G,S,cam,clamp}=ctx,P=G.P,r=Math.max(P.wingTip||8,AIRLINER[P.id]?AIRLINER[P.id].L/2:8)*1.15,agl=cam.position.y-Math.max(S.groundAt(cam.position.x,cam.position.z),0);
  cam.near=clamp(Math.min(d-r,agl)*0.5,1,12);}
// Kino-Hintergrund im Menü: langsame Kamerafahrten über Postkarten-Ansichten mit Überblendung
const MSH={i:-1,t0:0,list:null};
function menuShots(){const {S,wx}=ctx;const pk=n=>PEAKS.find(p=>p.name===n),lk=n=>LAKES.find(l=>l.name===n),L=[];
  const sh=(a,b,la,lb,hour,dur,wx)=>{const fix=v=>{const g=Math.max(S.groundAt(v[0],v[2]),0);return[v[0],Math.max(v[1],g+90),v[2]];};
    const m=[(a[0]+b[0])/2,Math.max(a[1],b[1]),(a[2]+b[2])/2];const gm=S.groundAt(m[0],m[2])+90;if(gm>a[1]){a[1]=Math.max(a[1],gm);b[1]=Math.max(b[1],gm);}
    L.push({a:fix(a),b:fix(b),la,lb:lb||la,hour,dur:dur||15,wx:wx||'fair'});};
  const O=(ar,v)=>{const p=oldXZ(ar,v[0],v[2]);return[p.x,v[1],p.z];},Z=v=>O('zs',v),B=v=>O('bo',v);
  {const pil=pk('Pilatus'),vw=lk('Vierwaldstättersee'),zs=lk('Zürichsee'),ur=pk('Uri-Rotstock');
    L.push({apron:true,hour:20.0,dur:14});
    if(pil&&vw){const y=vw.level+150;sh(Z([-3400,y,19200]),Z([-5400,y+50,20100]),[pil.x,pil.h-450,pil.z],null,10.2,16);}
    if(vw)sh(Z([7300,vw.level+520,20600]),Z([7900,vw.level+600,22300]),Z([9600,1350,36000]),null,17.6,16);
    if(zs)sh(Z([6900,zs.level+420,-11800]),Z([5900,zs.level+400,-13600]),Z([3154,430,-19659]),null,18.9,15);}
  {const mo=pk('Mönch'),ei=pk('Eiger'),ju=pk('Jungfrau'),th=lk('Thunersee'),br=lk('Brienzersee');
    if(mo&&ei)sh(B([2600,2500,-5200]),B([4000,2560,-4700]),[ei.x-400,ei.h-700,ei.z+600],[mo.x,mo.h-600,mo.z],18.3,16);
    if(th&&ei)sh([th.cx-6500,th.level+260,th.cz-3200],[th.cx-4600,th.level+280,th.cz-2300],[ei.x,ei.h-900,ei.z],null,19.7,16);
    if(ju)sh(B([1500,1750,-2600]),B([1900,1800,-1300]),[ju.x,ju.h-800,ju.z],null,16.4,15);
    if(br)sh(B([13600,br.level+800,-18200]),B([12100,br.level+820,-17200]),B([-1300,700,-9557]),null,11.0,15);}
  const out=L.filter(Boolean);if(!out.length)out.push({apron:true,hour:19.9,dur:14});return out;}
function menuCam(t){const {S,AP,cam,SHOW,showroomOn,ZS,env,world}=ctx;
  const on=!!(showroomOn()&&SHOW.m);if(SHOW.m)SHOW.m.visible=on;
  if(on!==SHOW.on){SHOW.on=on;if(on)env.setTime(16.3,'fair');else MSH.i=-1;if(!on)cam.clearViewOffset();}
  if(on){const c=SHOW.c,r=SHOW.r,a=t*0.11+0.5,d=Math.max(13,r*2.1);cam.near=0.5;cam.fov=40;setMFade(0);
    const x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;cam.position.set(x,Math.max(c.y+r*0.32,S.groundAt(x,z)+1.8),z);cam.lookAt(c.x,c.y-r*0.05,c.z);
    const W=innerWidth,H=innerHeight,off=W>900?Math.min(260,W*0.19):0;cam.setViewOffset(W,H,-off,0,W,H);cam.updateProjectionMatrix();return;}
  if(!MSH.list)MSH.list=menuShots();const Ls=MSH.list;
  let fresh=false;if(MSH.i<0||t-MSH.t0>Ls[MSH.i].dur){MSH.i=(MSH.i+1)%Ls.length;MSH.t0=t;fresh=true;env.setTime(Ls[MSH.i].hour,Ls[MSH.i].wx||'fair');}
  const sh=Ls[MSH.i],el=t-MSH.t0;setMFade(Ls.length>1?Math.max(0,1-el/1.1,(el-(sh.dur-1.1))/1.1):0);
  const W=innerWidth,H=innerHeight,off=W>900?Math.min(230,W*0.17):0;
  if(sh.apron){if(!ZS){const A=MAIN_AP,p=fromLocal(A,-A.len*0.18+el*1.2,A.side*(A.flatW-25)),l=fromLocal(A,A.len*0.35,-A.side*600);cam.near=1;cam.fov=50;
      cam.position.set(p.x,A.elev+9+Math.sin(t*0.03)*1.5,p.z);cam.lookAt(l.x,A.elev+160,l.z);}
    else{const A=AP.ZRH16,p=fromLocal(A,1600-el*1.2,-380+el*0.3),l=fromLocal(A,1150,-720);cam.near=1;cam.fov=46;// freies Vorfeld mit Blick über Rollweg und Piste (nicht mehr auf eine Terminalwand)
      cam.position.set(p.x,A.elev+16+Math.sin(t*0.03)*1.5,p.z);cam.lookAt(l.x,A.elev+12,l.z);}}
  else{const u=el/sh.dur,e=u*u*(3-2*u)*0.6+u*0.4,lp=(a,b)=>a+(b-a)*e;cam.near=2;cam.fov=48;
    cam.position.set(lp(sh.a[0],sh.b[0]),lp(sh.a[1],sh.b[1]),lp(sh.a[2],sh.b[2]));cam.lookAt(lp(sh.la[0],sh.lb[0]),lp(sh.la[1],sh.lb[1]),lp(sh.la[2],sh.lb[2]));}
  cam.setViewOffset(W,H,-off,0,W,H);cam.updateProjectionMatrix();
  if(fresh&&world)world.updateTrees(cam.position,true);}
function setMFade(v){const {$,clamp}=ctx;const f=$('mfade');if(f){const o=String(Math.round(clamp(v,0,1)*100)/100);if(f.style.opacity!==o)f.style.opacity=o;}}
return {updateCam,menuShots,menuCam,setMFade,MSH};}
