// Schleppstart für den Segler: eine Schleppmaschine (Alpina S-72) zieht den Segler am 40-m-Seil auf Ausklinkhöhe.
// Die Schleppmaschine fliegt fest vorgegeben (rollen, abheben, steigen, ab 180 m über Platz Kreise weg vom höheren Gelände);
// das Seil wirkt als Feder auf den Segler (F.extF in flight.js). R klinkt aus; bei zu viel Zug reisst die Sollbruchstelle.
import * as THREE from 'three';
import {MOBILE} from './device.js';
const RT=MOBILE?'«Ausklinken»':'R';// 17.27: am Handy heisst der Knopf so
const DEG=Math.PI/180,G=9.81,ROPE=40,K=1800,C=700,FMAX=4200,BREAK=3900;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

export function createTow({scene,buildModel,animateModel,P,F,heightAt,toast}){
  const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(F.q);fwd.y=0;fwd.normalize();
  const yaw0=Math.atan2(-fwd.x,-fwd.z),gearH=P.gearH||1.2;
  const T={P,m:buildModel('alpina',{landingLight:true}),state:'wait',t:0,v:0,vy:0,yaw:yaw0,pitch:0,bank:0,turn:0,attached:true,elev0:F.pos.y,pos:F.pos.clone().addScaledVector(fwd,ROPE+5.5),
    dPrev:ROPE,over:0,hint:0,away:0,objs:[]};
  T.pos.y=heightAt(T.pos.x,T.pos.z)+gearH;
  scene.add(T.m);T.objs.push(T.m);
  // Seil: leicht durchhängende Linie zwischen Bugkupplung des Seglers und Heck der Schleppmaschine
  const N=16,rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  T.rope=new THREE.Line(rg,new THREE.LineBasicMaterial({color:0xe8e2d0}));T.rope.frustumCulled=false;scene.add(T.rope);T.objs.push(T.rope);
  toast('Schleppstart: das Seil ist eingeklinkt. Die Schleppmaschine zieht gleich los – bei etwa 75 km/h leicht ziehen (↓), dann knapp über ihr bleiben. '+RT+(MOBILE?' löst das Seil.':' klinkt aus.'),7500);

  const tail=new THREE.Vector3(),hook=new THREE.Vector3(),dir=new THREE.Vector3(),tf=new THREE.Vector3();
  T.release=(why)=>{if(!T.attached)return;T.attached=false;F.extF=null;F.tow=null;if(!F.onGround){F.gammaT=-2.5*DEG;F.bHold=null;}/* sanft in den Gleitflug */T.state='away';T.away=0;toast(why||'Ausgeklinkt – guten Flug! Such dir unter den Quellwolken die Thermik.',4500);};
  T.update=(dt,FF,ctl)=>{
    T.t+=dt;const agl0=T.pos.y-T.elev0;
    // --- Schleppmaschine ---
    if(T.state==='wait'){if(T.t>3.5)T.state='roll';}
    else if(T.state==='roll'){T.v=Math.min(30,T.v+2.0*dt);if(T.v>=27)T.state='climb';}
    else if(T.state==='climb'){
      T.v+=clamp(33-T.v,-1,1)*dt;T.vy+=clamp(4.0-T.vy,-1.2*dt,1.2*dt);
      // ab 180 m über dem Platz kreisen – zur Seite mit dem tieferen Gelände; Gelände vorn zu hoch: weiterdrehen
      if(agl0>180&&!T.turn){const sideH=s=>{let h=0;for(const d of [500,1000,1500]){const a=T.yaw+s*Math.PI/2;h=Math.max(h,heightAt(T.pos.x-Math.sin(a)*d,T.pos.z-Math.cos(a)*d));}return h;};T.turn=sideH(1)<sideH(-1)?1:-1;}
      const ahead=heightAt(T.pos.x-Math.sin(T.yaw)*700,T.pos.z-Math.cos(T.yaw)*700);
      const want=T.turn?(ahead>T.pos.y-120?2:1)*T.turn*3.2*DEG:0;T.yr=(T.yr||0)+clamp(want-(T.yr||0),-2*DEG*dt,2*DEG*dt);
      if(T.attached&&agl0>650)T.release('Ausklinkhöhe erreicht (650 m über Platz) – automatisch ausgeklinkt. Guten Flug!');
      if(T.attached&&agl0>420&&!T.hint){T.hint=1;toast('Gute Höhe – mit '+RT+(MOBILE?' vom Seil lösen':' ausklinken')+', wenn du bereit bist.',4000);}}
    else if(T.state==='away'){T.away+=dt;T.v+=clamp(36-T.v,-1,1)*dt;T.vy+=clamp(-3.5-T.vy,-1.2*dt,1.2*dt);T.yr=(T.yr||0)+clamp(-(T.turn||1)*4*DEG-(T.yr||0),-3*DEG*dt,3*DEG*dt);
      const gh=heightAt(T.pos.x,T.pos.z);if(T.pos.y<gh+150)T.vy=Math.max(T.vy,1);
      if(T.away>45){for(const o of T.objs)scene.remove(o);T.done=true;return;}}
    if(T.state!=='wait'&&T.state!=='roll')T.yaw+=(T.yr||0)*dt;
    T.pos.x-=Math.sin(T.yaw)*T.v*dt;T.pos.z-=Math.cos(T.yaw)*T.v*dt;
    if(T.state==='climb'||T.state==='away')T.pos.y+=T.vy*dt;else T.pos.y=heightAt(T.pos.x,T.pos.z)+gearH;
    {const gh=heightAt(T.pos.x,T.pos.z)+gearH;if(T.pos.y<gh){T.pos.y=gh;T.vy=Math.max(T.vy,0);}}
    T.pitch+=((T.state==='climb'?Math.atan2(T.vy,T.v)+2*DEG:T.state==='away'?Math.atan2(T.vy,T.v):0)-T.pitch)*Math.min(1,dt*1.5);
    T.bank+=(Math.atan(T.v*(T.yr||0)/G)-T.bank)*Math.min(1,dt*2);
    T.m.position.copy(T.pos);T.m.rotation.order='YXZ';T.m.rotation.set(T.pitch,T.yaw,T.bank);
    animateModel(T.m,{flapPos:T.state==='climb'&&agl0<100?0.33:0,gearPos:1,rpm:T.state==='wait'?0.25:0.95,groundSpeed:T.state==='roll'?T.v:0,landingLight:false,night:0},T.t,dt);
    // --- Seil ---
    tf.set(0,0,-1).applyQuaternion(T.m.quaternion);tail.copy(T.pos).addScaledVector(tf,-4.6).y+=0.3;
    const gf=new THREE.Vector3(0,0,-1).applyQuaternion(FF.q);hook.copy(FF.pos).addScaledVector(gf,2.4);hook.y-=0.25;
    if(T.attached){
      dir.subVectors(tail,hook);const d=dir.length();dir.divideScalar(d||1);const rate=(d-T.dPrev)/Math.max(dt,1e-3);T.dPrev=d;
      let f=d>ROPE?K*(d-ROPE)+C*Math.max(0,rate):0;f=Math.min(f,FMAX);
      FF.extF=FF.extF||new THREE.Vector3();FF.extF.copy(dir).multiplyScalar(f);FF.tow=T;
      T.over=f>BREAK?T.over+dt:Math.max(0,T.over-dt);
      if(T.over>0.35)T.release('Seil gerissen – zu viel Zug! Bleib beim nächsten Mal ruhig hinter der Schleppmaschine.');
      if(d>ROPE*3)T.release('Seil gerissen – zu weit weg von der Schleppmaschine.');
      // mit Flughilfe: Segler folgt der Schleppmaschine (Steigwinkel und Kurve), solange man nicht selbst steuert
      if(T.attached&&FF.assist&&!FF.onGround){if(Math.abs(FF.elev)<0.06){const want=Math.atan2(tail.y+3-hook.y,Math.hypot(tail.x-hook.x,tail.z-hook.z));FF.gammaT=clamp(want*0.6+Math.atan2(T.vy,T.v)*0.4,-3*DEG,10*DEG);}
        if(Math.abs(FF.ail)<0.04){const e=new THREE.Euler().setFromQuaternion(FF.q,'YXZ'),ty=Math.atan2(-(tail.x-hook.x),-(tail.z-hook.z));let err=ty-e.y;err=Math.atan2(Math.sin(err),Math.cos(err));FF.bHold=clamp(err*1.6+T.bank*0.6,-25*DEG,25*DEG);}}
    }else FF.extF=null;
    // Linie zeichnen (am Ende des Schlepps hängt das Seil an der Schleppmaschine)
    const p=T.rope.geometry.attributes.position,end=T.attached?hook:tail.clone().addScaledVector(tf,-ROPE*0.9).add(new THREE.Vector3(0,-ROPE*0.35,0));
    const dd=tail.distanceTo(end),sag=Math.max(0.3,(ROPE-Math.min(dd,ROPE))*0.45+0.6);
    for(let i=0;i<N;i++){const s=i/(N-1);p.setXYZ(i,tail.x+(end.x-tail.x)*s,tail.y+(end.y-tail.y)*s-sag*4*s*(1-s),tail.z+(end.z-tail.z)*s);}p.needsUpdate=true;
  };
  T.dispose=()=>{for(const o of T.objs)scene.remove(o);};
  return T;
}

// Windenstart (15.15): eine Seilwinde 1000 m voraus zieht den Segler am Stahlseil in etwa 40 s auf rund 400 m über Grund.
// Die Winde regelt den Zug auf etwa 105 km/h (F.extF in flight.js); mit Flughilfe hebt der Segler von selbst ab und geht in den steilen Steigflug.
// Ausklinken: R, automatisch wenn das Seil steiler als 65° steht (Segler fast über der Winde) oder bei zu viel Zug (Sollbruchstelle).
const WD=1100,WV=29,WFMAX=5200,VBREAK=41;
export function createWinch({scene,P,F,heightAt,toast}){
  const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(F.q);fwd.y=0;fwd.normalize();
  const T={state:'wait',t:0,attached:true,elev0:F.pos.y-(P.gearH||0.6),objs:[],over:0,hint:0,drop:null,winch:true};
  T.pos=F.pos.clone().addScaledVector(fwd,WD);T.pos.y=heightAt(T.pos.x,T.pos.z)+1.6;
  // Windenfahrzeug: kleiner Lastwagen mit Seiltrommel
  {const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xd9a21b,roughness:0.6}),dk=new THREE.MeshStandardMaterial({color:0x222428,roughness:0.8});
    const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.2,6),m);b.position.y=0.4;g.add(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,2.0,16),dk);c.rotation.z=Math.PI/2;c.position.set(0,1.8,1.2);g.add(c);
    for(const sx of [-1.1,1.1])for(const sz of [-2,2]){const w=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.4,12),dk);w.rotation.z=Math.PI/2;w.position.set(sx,-0.9,sz);g.add(w);}
    g.position.copy(T.pos);g.rotation.y=Math.atan2(-fwd.x,-fwd.z);scene.add(g);T.objs.push(g);}
  const N=24,rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  T.rope=new THREE.Line(rg,new THREE.LineBasicMaterial({color:0xcfd3d6}));T.rope.frustumCulled=false;scene.add(T.rope);T.objs.push(T.rope);
  toast('Windenstart: das Seil ist eingeklinkt, die Winde zieht gleich an. Mit Flughilfe hebt der Segler von selbst ab und steigt steil – sonst nach dem Abheben kräftig ziehen (↓). '+RT+(MOBILE?' löst das Seil.':' klinkt aus.'),8000);
  const hook=new THREE.Vector3(),dir=new THREE.Vector3();
  T.release=(why)=>{if(!T.attached)return;T.attached=false;F.extF=null;F.tow=null;T.drop={p:hook.clone(),v:0};if(!F.onGround){F.gammaT=-2.5*DEG;F.bHold=null;}T.state='away';
    toast(why||'Ausgeklinkt – guten Flug! Das Seil sinkt am Fallschirm zur Winde zurück.',4500);};
  T.update=(dt,FF)=>{T.t+=dt;
    const gf=new THREE.Vector3(0,0,-1).applyQuaternion(FF.q);hook.copy(FF.pos).addScaledVector(gf,1.6);hook.y-=0.4;
    if(T.state==='wait'&&T.t>3)T.state='pull';
    if(T.attached&&T.state==='pull'){
      dir.subVectors(T.pos,hook);const d=dir.length();dir.divideScalar(d||1);
      const Vs=FF.ias||0,ramp=Math.min(1,(T.t-3)/1.5),f=clamp(1700+650*(WV-Vs),0,WFMAX)*ramp;
      FF.extF=FF.extF||new THREE.Vector3();FF.extF.copy(dir).multiplyScalar(f);FF.tow=T;
      const agl=hook.y-heightAt(hook.x,hook.z),ang=Math.atan2(T.pos.y>hook.y?0:hook.y-T.pos.y,Math.hypot(hook.x-T.pos.x,hook.z-T.pos.z));
      // mit Flughilfe: nach dem Abheben flach beschleunigen, ab 15 m steil steigen
      if(FF.assist&&!FF.onGround&&Math.abs(FF.elev)<0.06)FF.gammaT=agl<15?5*DEG:Math.min(34*DEG,(FF.gammaT||0)+8*DEG*dt);
      T.over=Vs>VBREAK?T.over+dt:Math.max(0,T.over-dt);/* zu schnell = zu viel Zug am Seil */
      if(T.over>1)T.release('Sollbruchstelle gerissen – zu schnell (über 150 km/h). Beim nächsten Mal etwas mehr ziehen, dann bleibt das Tempo kleiner.');
      else if(ang>65*DEG)T.release(`Ausgeklinkt über der Winde – ${Math.round(agl)} m über Grund. Guten Flug!`);
      else if(d<60)T.release('Seil zu kurz – automatisch ausgeklinkt.');
      if(T.attached&&agl>250&&!T.hint){T.hint=1;toast('Gleich oben – die Winde klinkt automatisch aus, oder selbst mit '+RT+'.',3500);}}
    // Seil zeichnen: gespannt leicht durchhängend; nach dem Ausklinken sinkt das Ende am Fallschirm zur Winde
    const p=T.rope.geometry.attributes.position;let end=hook;
    if(!T.attached&&T.drop){const q=T.drop;q.v=Math.min(6,q.v+dt*3);const gh=heightAt(q.p.x,q.p.z);q.p.y=Math.max(gh+0.2,q.p.y-q.v*dt);
      const h=new THREE.Vector3().subVectors(T.pos,q.p);h.y=0;const L=h.length();if(L>2)q.p.addScaledVector(h.normalize(),Math.min(L,14*dt*(q.p.y-gh<5?3:1)));end=q.p;
      if(L<3&&q.p.y-gh<1){for(const o of T.objs)if(o!==T.objs[0])scene.remove(o);T.done=true;return;}}
    const sag=T.attached?6+Math.max(0,(T.pos.distanceTo(end)-200)*0.012):30;
    for(let i=0;i<N;i++){const s=i/(N-1);p.setXYZ(i,T.pos.x+(end.x-T.pos.x)*s,T.pos.y+0.8+(end.y-T.pos.y-0.8)*s-sag*4*s*(1-s),T.pos.z+(end.z-T.pos.z)*s);}p.needsUpdate=true;};
  T.dispose=()=>{for(const o of T.objs)scene.remove(o);};
  return T;
}
