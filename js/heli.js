// Helikopter-Flugphysik (Rega H-145): Kollektiv, zyklische Steuerung, Heckrotor, Bodeneffekt, Kufenlandung
import * as THREE from 'three';
const DEG=Math.PI/180,G=9.81;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const _e=new THREE.Euler(0,0,0,'YXZ'),_up=new THREE.Vector3(),_f=new THREE.Vector3(),_r=new THREE.Vector3(),_F=new THREE.Vector3(),_va=new THREE.Vector3(),_q=new THREE.Quaternion(),_ax=new THREE.Vector3();

export function createHeli(P,pos,heading,opt={}){
  const F={P,pos:pos.clone(),vel:new THREE.Vector3(),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,heading,0,'YXZ')),w:new THREE.Vector3(),
    thr:opt.air?0.5:0,eng:opt.air?0.6:0,rotor:opt.air?1:0,flaps:0,flapPos:0,gear:true,gearPos:1,brake:false,spoiler:false,onGround:!opt.air,assist:opt.assist!==false,
    alpha:0,beta:0,stalled:false,airTime:opt.air?10:0,groundTime:0,ail:0,elev:0,rud:0,crashed:false,events:[],bank:0,ias:0,heli:true,tailStrike:false};
  if(opt.air){F.vel.set(0,0,-(opt.speed||25)).applyQuaternion(F.q);}
  return F;
}
function crash(F,reason){F.crashed=true;F.events.push({type:'crash',reason});}

// 16.29 (Punkt 57, Luis: «und auch Helikopter Handling»): Steuerung neu. Mit Flughilfe hält der Autopilot des Vorbilds (H145/ACH160 fliegen so) beim Loslassen
// im Schwebeflug den Ort und im Reiseflug Tempo und Kurs; die Nase nickt weich an und fängt sich, ohne nachzuschwingen; am Tempo-Limit nimmt sie sich selbst zurück.
// ctl: pitch (+ = Nase hoch), roll (+ = links), yaw (+ = links), coll (-1..1, nur mit Flughilfe)
const _n=new THREE.Vector3(),_qt=new THREE.Quaternion(),_Y=new THREE.Vector3(0,1,0);
function lehne(F,W,yaw){// am Boden: Kufen oder Räder folgen dem Hang
  const e=1.4,x=F.pos.x,z=F.pos.z;let a=0,b=0;if(!W.isLake(x,z)){a=(W.heightAt(x+e,z)-W.heightAt(x-e,z))/(2*e);b=(W.heightAt(x,z+e)-W.heightAt(x,z-e))/(2*e);}
  _n.set(-clamp(a,-.3,.3),1,-clamp(b,-.3,.3)).normalize();_e.set(0,yaw,0,'YXZ');F.q.setFromEuler(_e);F.q.premultiply(_qt.setFromUnitVectors(_Y,_n));}
export function stepHeli(F,ctl,dt,W){
  const P=F.P;if(F.crashed)return;
  const sm=Math.min(1,dt*9);F.elev+=(ctl.pitch-F.elev)*sm;F.ail+=(ctl.roll-F.ail)*sm;F.rud+=(ctl.yaw-F.rud)*sm;
  if(!P.fixedGear){const g=F.gear?1:0;F.gearPos+=clamp(g-F.gearPos,-dt/5.5,dt/5.5);}
  // Rotor hochfahren: beim ersten Anheben des Kollektivs
  // 16.01: Kaltstart – ohne laufendes Triebwerk dreht nichts; danach läuft der Rotor von selbst hoch (IDLE 70 %, FLIGHT 100 %)
  if(!F.engAus){const C=F.cold;if(C&&!C.ok){if(F.onGround){F.rotor=Math.max(0,F.rotor-dt*0.05);F.rotor=Math.max(F.rotor,(C.spin||0)*3);}}else if(F.thr>0.05||!F.onGround||C){const z=F.onGround&&F.rotZiel!=null?F.rotZiel:1;F.rotor+=Math.max(-dt*0.12,Math.min(dt*(C?0.12:0.35),z-F.rotor));}}
  _e.setFromQuaternion(F.q,'YXZ');let pitch=_e.x,yaw=_e.y,roll=_e.z;
  _up.set(0,1,0).applyQuaternion(F.q);_f.set(0,0,-1).applyQuaternion(F.q);_r.set(1,0,0).applyQuaternion(F.q);
  const rho=1.225*Math.exp(-F.pos.y/8500),mass=F.m||P.mass,Tmax=2.0*mass*G*Math.pow(rho/1.225,0.6)*F.rotor*F.rotor;
  const gh=W.heightAt(F.pos.x,F.pos.z),lake=W.isLake(F.pos.x,F.pos.z),surf=lake?W.waterLevel(F.pos.x,F.pos.z):gh;
  const h=F.pos.y-P.gearH-surf;
  _va.copy(F.vel);if(W.wind)_va.sub(W.wind);const vh=Math.hypot(_va.x,_va.z);F.ias=_va.length();
  // Bodeneffekt und Translationsauftrieb; beim Übergang (6–14 m/s) rüttelt es leicht
  const ge=1+0.14*clamp(1-h/(2*P.rotorR),0,1),tl=1+0.08*clamp((vh-7)/10,0,1)*clamp((40-vh)/15,0,1);F.ruettel=F.onGround?0:Math.exp(-Math.pow((vh-10)/3.2,2))*0.6+clamp((-F.vel.y-3)/5,0,1)*clamp((9-vh)/6,0,1);
  const cosT=Math.max(0.55,_up.y),cd=P.drag||2.1,Vm=P.Vmax;
  const fwdH=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),rgtH=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),vf=F.vel.dot(fwdH),vr=F.vel.dot(rgtH);
  // ---- Kollektiv: mit Flughilfe = Steig-/Sinkrate (Hebel federt zur Mitte = Höhe halten) ----
  let T;
  if(F.engAus){// Autorotation: der Fahrtwind hält den Rotor in Schwung, kurz über dem Boden wird die Drehzahl in Auftrieb umgesetzt
    const fk=clamp(pitch/(16*DEG),0,1)*clamp((vh-7)/9,0,1),vs0=-(9+clamp(Math.abs(vh-32)-4,0,25)*0.28*(1-fk))*(1-0.72*fk),fl=h<(F.assist?11:9)&&(F.assist||F.thr>0.55),vz=fl?-Math.max(0.7,h*0.42):vs0;F.rotor=clamp(F.rotor+dt*(fl?-0.05-0.11*clamp((vz-vs0)/8,0,1)+fk*0.08:(1.02+fk*0.04-F.rotor)*0.5-(F.assist?0:clamp(F.thr-0.35,0,1)*0.5)),0.15,1.06);
    T=clamp(mass*(G+(vz-F.vel.y)*1.6)/cosT,0,Tmax*1.05*ge);}
  else if(F.assist){if(Math.abs(ctl.coll||0)<0.05&&!F.onGround)F.thr+=(0.5-F.thr)*Math.min(1,dt*5);
    let vsCmd=(F.thr-0.5)*2*(F.thr>0.5?9:8);if(h<30&&vsCmd<0)vsCmd=Math.max(vsCmd,-(0.8+h*0.24));F.vsT=(F.vsT??F.vel.y)+clamp(vsCmd-(F.vsT??F.vel.y),-dt*7,dt*6);
    const need=mass*(G+(F.vsT-F.vel.y)*2.4)/cosT;T=F.onGround&&F.thr<0.52?F.thr*Tmax*0.9:clamp(need,0,Tmax*ge*tl);if(F.onGround&&F.thr>0.52){T=Math.max(T,mass*G*1.08/cosT);F.vsT=0.2;}}
  else{T=(Math.min(F.thr*2*mass*G*F.rotor*F.rotor,Tmax)*ge*tl-mass*0.4*F.vel.y)/Math.max(0.82,_up.y);T=Math.max(0,T);/* 17.7: Hebel in der Mitte = schweben, auf jeder Höhe; der Rotor dämpft Steigen und Sinken */// (in Schräglage gleicht der Regler den verlorenen Auftrieb aus) Wirbelring: steil und langsam in den eigenen Abwind sinken kostet Auftrieb
    const wr=clamp((-_va.y-4.5)/4,0,1)*clamp((8-vh)/5,0,1);T*=1-0.42*wr;if(wr>0.5&&!(F.wrT>0)){F.wrT=8;F.events.push({type:'wirbelring'});}if(F.wrT>0)F.wrT-=dt;}
  T=Math.min(T,Tmax*ge*tl*1.05);F.eng=F.engAus?0:clamp(0.3+0.7*T/(mass*G*1.6),0,1)*F.rotor;F.thrust=T;
  // Kräfte
  _F.set(0,-mass*G,0).addScaledVector(_up,T);
  const qh=0.5*rho*vh;_F.x-=qh*cd*_va.x;_F.z-=qh*cd*_va.z;_F.y-=0.5*rho*Math.abs(_va.y)*_va.y*14+0.5*rho*vh*_va.y*1.5;
  // ---- am Boden ----
  if(F.onGround){F.groundTime+=dt;F.w.set(0,0,0);
    if(T>mass*G*1.02&&F.rotor>0.95&&!F.engAus){F.onGround=false;F.airTime=0;F.vel.y=0.35;F.vsT=0.6;F.hp=null;F.events.push({type:'liftoff'});}
    else{// ausgleiten: Kufen reiben, Räder rollen (E-160 kann mit dem Steuer langsam rollen, Bremse hält)
      const sp=Math.hypot(F.vel.x,F.vel.z),rad=!P.fixedGear;let v=vf;if(rad&&F.rotor>0.9&&!F.brake)v+=clamp(-ctl.pitch,-0.5,1)*1.7*dt;const br=(rad?(F.brake?4:0.35):4.5)*dt;v=Math.abs(v)<br?0:v-Math.sign(v)*br;v=clamp(v,-2.5,rad?9:12);if(!rad&&sp<0.05)v=0;
      yaw+=F.rud*(0.2+(rad?Math.min(0.5,Math.abs(v)*0.12):0))*dt*F.rotor;F.vel.set(-Math.sin(yaw)*v,0,-Math.cos(yaw)*v);F.pos.x+=F.vel.x*dt;F.pos.z+=F.vel.z*dt;F.pos.y=(lake?surf:W.heightAt(F.pos.x,F.pos.z))+P.gearH;lehne(F,W,yaw);F.bank=0;return;}}
  F.airTime+=dt;
  // ---- Lage ----
  // 17.7 (Punkt 140, Luis: «zieht immer auf eine Seite, sobald man einmal die Seite steuert»): Loslassen heisst in jeder Betriebsart waagrecht. Mit Flughilfe bremst er danach sanft und bleibt dort stehen, wo er zur Ruhe kommt
  // (vorher zog ihn die Ortshaltung zurück und ein Integralanteil schaukelte ihn auf); ohne Flughilfe blieb er in voller Schräglage hängen. Der Wind wird direkt ausgeglichen, statt ihn erst zu erraten.
  let pt,rt;const bMax=(P.maxBank||35)*DEG,cP=Math.abs(ctl.pitch)<0.05,cR=Math.abs(ctl.roll)<0.05,vaf=_va.dot(fwdH),var_=_va.dot(rgtH),dl=v=>-Math.atan(0.5*rho*cd*v*Math.abs(v)/(mass*G)),wq=v=>-Math.atan(qh*cd*v/(mass*G)),k=clamp((vf-5)/6,0,1);
  if(F.assist){
    if(!cP){F.vHold=null;F.hp=null;}else if(F.vHold==null)F.vHold=vf>9?Math.min(vf-pitch*4,Vm*1.05):0;
    if(!cR)F.hp=null;const steht=F.vHold===0&&cP&&cR&&!F.engAus;let zf=0,zr=0;
    if(steht){if(!F.hp&&Math.hypot(vf,vr)<0.8){F.hp=F.pos.clone().addScaledVector(F.vel,0.9);F.iv=F.ir=0;}
      if(F.hp){const dx=F.hp.x-F.pos.x,dz=F.hp.z-F.pos.z,l=F.hpR?3:1.2;if(Math.hypot(dx,dz)>(F.hpR||12))F.hp=null;else{zf=clamp((dx*fwdH.x+dz*fwdH.z)*0.28,-l,l);zr=clamp((dx*rgtH.x+dz*rgtH.z)*0.28,-l,l);F.iv=clamp((F.iv||0)+(vf-zf)*0.006*dt,-0.05,0.05);F.ir=clamp((F.ir||0)+(vr-zr)*0.006*dt,-0.05,0.05);}}}
    if(!F.hp)F.iv=F.ir=0;
    if(!cP){// Hebel vor: beschleunigen, am Tempo-Limit nur noch halten; zurück: bremsen, rückwärts höchstens 8 m/s
      const z=ctl.pitch<0?clamp((Vm*0.985-vf)/11,0,1):clamp((vf+8)/6,0,1);pt=wq(vaf)+ctl.pitch*(ctl.pitch<0?23:21)*DEG*z;}
    else if(F.vHold===0)pt=wq(vaf)+clamp((vf-zf)*0.085,-0.24,0.24)+F.iv;
    else pt=wq(vaf)+clamp((vf-F.vHold)*0.045,-0.26,0.26);
    // seitwärts: im Schweben neigt er sich je nach Ausschlag; losgelassen bremst er mit höchstens 13°. Im Vorwärtsflug ist Schräglage eine Kurve, losgelassen fliegt er geradeaus weiter
    const sb=wq(var_)*(1-k)+clamp((vr-zr)*0.085,-0.22,0.22)*(1-k)+(F.ir||0);rt=cR?sb:wq(var_)*(1-k)+ctl.roll*Math.min(bMax,(13+Math.max(0,vf)*1.6)*DEG);
    pt=clamp(pt,-27*DEG,24*DEG);rt=clamp(rt,-bMax,bMax);}
  else{F.hp=null;F.vHold=null;pt=dl(vf)*clamp((vf-6)/8,0,1)+ctl.pitch*24*DEG;rt=ctl.roll*Math.min(42*DEG,(20+Math.max(0,vf)*1.5)*DEG);}
  // gedämpfte Feder: Nicken 2,7, Rollen 4 rad/s – fasst zügig zu und schwingt nicht nach
  F.w.x+=((pt-pitch)*7.3-F.w.x*5)*dt;F.w.z+=((rt-roll)*16-F.w.z*7.8)*dt;
  // Gieren: Pedale + saubere Kurve im Vorwärtsflug + Wetterfahne; im Schweben hält er den Kurs
  const coord=k*clamp(G*Math.tan(roll)/Math.max(vh,9),-0.75,0.75),slip=Math.atan2(vr,Math.max(4,Math.abs(vf)))*-0.7*k*(vf>0?1:0);
  const yt=ctl.yaw*(0.95-0.4*k)+coord+slip+(F.engAus&&!F.assist?0.12:0);F.w.y+=(yt-F.w.y)*Math.min(1,dt*5);
  // Rumpf und Heckflosse drücken im Vorwärtsflug gegen das Schieben: die Bahn folgt der Nase
  if(k>0&&vf>0)F.vel.addScaledVector(rgtH,-vr*(1-Math.exp(-dt*1.5*k)));
  // Winkelgeschwindigkeit (Welt) in Euler-Änderung übertragen
  const lim=F.assist?1:1.35;pitch=clamp(pitch+F.w.x*dt,-40*DEG*lim,40*DEG*lim);roll=clamp(roll+F.w.z*dt,-50*DEG*lim,50*DEG*lim);yaw+=F.w.y*dt;
  _e.set(pitch,yaw,roll,'YXZ');F.q.setFromEuler(_e);F.bank=Math.atan2(_r.y,_up.y);
  F.vel.addScaledVector(_F,dt/mass);
  {const v=F.vel.length(),vx=Vm*1.08;if(v>vx)F.vel.multiplyScalar(1-Math.min(1,dt*1.5)*(1-vx/v));}
  F.pos.addScaledVector(F.vel,dt);
  // ---- Bodenkontakt ----
  const gh2=W.heightAt(F.pos.x,F.pos.z),lake2=W.isLake(F.pos.x,F.pos.z),surf2=lake2?W.waterLevel(F.pos.x,F.pos.z):gh2;
  if(F.pos.y-P.gearH<=surf2){
    const sink=-F.vel.y,hs=Math.hypot(F.vel.x,F.vel.z),tilt=Math.max(Math.abs(pitch),Math.abs(roll))/DEG,sl=W.slopeAt(F.pos.x,F.pos.z);
    if(lake2)return crash(F,'Im See notgewassert – der Helikopter ist gekentert.');
    if(!P.fixedGear&&F.gearPos<0.9)return crash(F,'Mit eingefahrenem Fahrwerk aufgesetzt.');
    if(sink>P.ldgSink*1.25)return crash(F,`Zu harte Landung (Sinkrate ${sink.toFixed(1)} m/s).`);
    if(hs>(F.engAus?14:9)||Math.abs(vr)>4)return crash(F,'Mit zu viel Fahrt aufgesetzt – der Helikopter ist umgekippt.');
    if(tilt>18)return crash(F,'Die Rotorblätter haben den Boden berührt.');
    if(sl>0.36)return crash(F,'Der Hang ist zu steil – der Helikopter ist abgerutscht.');
    F.onGround=true;F.pos.y=surf2+P.gearH;F.vel.set(fwdH.x*vf,0,fwdH.z*vf);F.w.set(0,0,0);F.vsT=null;F.hp=null;F.thr=Math.min(F.thr,0.3);lehne(F,W,yaw);
    if(F.airTime>3)F.events.push({type:'touchdown',sink,pitch:0,bank:0,x:F.pos.x,z:F.pos.z,rw:W.runwayAt(F.pos.x,F.pos.z)||W.airportZone(F.pos.x,F.pos.z),heli:true,hs,slope:sl});
  }
  // Rotor im Gelände (Hang seitlich/vorne)
  else{for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=F.pos.x+(_r.x*dx+_f.x*dz)*P.rotorR,z=F.pos.z+(_r.z*dx+_f.z*dz)*P.rotorR;
    if(F.pos.y+0.9>W.heightAt(x,z)&&F.pos.y+0.2<W.heightAt(x,z)&&!W.isLake(x,z))return crash(F,'Der Rotor hat den Hang gestreift.');}}
}
