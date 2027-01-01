// Flugphysik: Auftrieb, Widerstand, Schub, Anstellwinkel, Bodenkontakt
import * as THREE from 'three';
import {burnFuel} from './loadout.js';import {klapCL,klapPos,autobrake,gipfel,steigSchub,leerlaufWiderstand} from './typen.js';
const V3=THREE.Vector3,DEG=Math.PI/180,G=9.81;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const CO_SIGN=1;
const _a=new V3(),_f=new V3(),_u=new V3(),_r=new V3(),_v=new V3(),_F=new V3(),_t=new V3(),_l=new V3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ');

// 15.27 (28x): Höhe des Bezugspunkts über Boden, wenn die Räder bei dieser Lage gerade aufstehen (Aufstandspunkte aus dem Modell, F.ct).
// Das Bugbein darf einfedern (0,25 m), die Hauptbeine tragen. Ohne Punkte: Standhöhe gearH.
const _gc=new THREE.Vector3();
export function gearDepth(F){const C=F.ct;if(!C)return F.P.gearH;let d=-1e9;for(const c of C){_gc.set(c.x,c.y,c.z).applyQuaternion(F.q);d=Math.max(d,-_gc.y-(c.nose&&c.mv?0.25:0));}return d;}
// in der Luft sind die Federbeine ausgefahren: sie berühren den Boden etwas früher
const gearExt=F=>{if(!F.ct)return 0;let o=1;for(const c of F.ct)if(!c.nose)o=Math.min(o,c.ol);return o*Math.min(1,Math.max(0,((F.airTime||0)-2)/2));};
// Nicken beim Bremsen: je weiter vorne das Bugrad, desto kleiner der Winkel (gleicher Federweg)
const npArm=F=>{if(!F.ct)return 1;let a=1;for(const c of F.ct)if(c.nose)a=Math.max(a,-c.z);return Math.min(1,9/a);};
export function createFlight(P,pos,heading,opt={}){
  const F={P,pos:pos.clone(),vel:new V3(),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,heading,0,'YXZ')),w:new V3(),
    thr:0,eng:0,flaps:0,flapPos:0,gear:true,gearPos:1,brake:false,spoiler:false,onGround:true,assist:opt.assist!==false,level:opt.level??0.35,gammaT:0,
    m:P.mass,fuel:P.load?P.load.fuel0:null,alpha:0,beta:0,stalled:false,airTime:0,groundTime:0,ail:0,elev:0,rud:0,crashed:false,events:[],CL:0,qbar:0,tailStrike:false};
  if(opt.air){const sp=opt.speed||P.Vref*1.35;F.onGround=false;F.vel.set(0,0,-sp).applyQuaternion(F.q);F.thr=F.eng=opt.thr??0.55;
    if(!P.fixedGear){F.gear=false;F.gearPos=0;}F.airTime=10;}
  else if(P.tail)F.q.setFromEuler(new THREE.Euler(P.tail*DEG,heading,0,'YXZ'));/* 15.52: Spornrad – steht mit der Nase nach oben */
  return F;
}
export function stallSpeed(F){if(F.P.heli)return 0;const P=F.P,rho=1.225*Math.exp(-F.pos.y/8500);const CLmax=P.CL0+klapCL(P,F.flapPos)+P.CLa*(P.alphaStall+(P.asF??-2)*F.flapPos)*DEG;return Math.sqrt(2*F.m*G/(rho*P.S*CLmax));}

// 17.33 (211): Schub je nach Tempo und Steigschub wie bei wirklichen Mantelstromtriebwerken (1 − 0,49·√Mach); vorher verlor ein Triebwerk mit dem Tempo fast nichts,
// Linienjets stiegen darum doppelt so schnell wie das Vorbild. Steigschub unten 78 % (Grossraum 70 %, dort wird immer reduziert gestiegen), ab 7500 m alles.
export function schubFaktor(P,V,y){if(P.prop)return Math.max(0.15,1-V/P.Vprop*0.75);if(P.fighter)return 1-V/(P.Vjet||650);return 1-0.49*Math.sqrt(Math.max(0,V)/Math.max(295,340.3-0.0041*Math.max(0,y)));}
export function steigAnteil(P,y){if(P.prop||P.fighter||P.heli||P.id==='m24')return 1;const c=steigSchub(P)||((P.base?P.base.mass:P.mass)>150000?0.7:0.78);return clamp(c+(1-c)*y/7500,c,1);}
function crash(F,reason){F.crashed=true;F.events.push({type:'crash',reason});}

// 16.27: normaler Start mit reduziertem Schub («FLEX»): so viel, dass Piste und Gewicht passen (Laufzeit wie beim Vorbild), nicht immer alles.
// F.toga = voller Schub auf Wunsch. Nach dem Abheben bleibt der Startschub bis etwa 450 m über Grund und geht dann weich in den normalen Schub über.
// 17.12 (191, Luis: «dass die flugzeuge zu schnell abheben … es soll real sein wie im echten leben auch die beschleunigung»): vorher brauchten alle Linienjets gleich viel (25,5 s), egal ob L-320neo oder L-380.
// Jetzt je Flugzeug die Zeit vom Schubgeben bis Vr bei normaler Beladung, schwerer beladen entsprechend länger
const STARTZEIT={saentis:16,alpina:16.5,titlis:17,porter:8,ju52:20.5,feuer:19,foehn:23.5,m24:17.5,l32n:28,l320:31,l330:34,l340:43,l346:38,l350:34,l747:39,l777:36,l787:33,l380:41};
function startschub(F,T,dt,W,fwd){const P=F.P,tz=STARTZEIT[P.id];if(P.fighter||P.heli||F.water||P.prop&&!tz)return 1;
  if(F.onGround){const V=F.vel.length();if(F.thr<0.5||F.reversing)F.flex=0;else if(!F.flex&&V<25&&F.eng>0.02){let L=0;while(L<4200&&W.runwayAt(F.pos.x+fwd.x*L,F.pos.z+fwd.z*L))L+=100;F.bahn=L;const vr=P.Vr||70,sw=P.base?P.mass/P.base.mass:1,a=Math.max(vr/((tz||30)*sw),vr*vr/(2*(P.prop?0.42:0.50)*Math.max(P.prop?250:500,L))),T0=T/Math.max(0.02,F.eng);F.flex=clamp((a*(P.prop?1.2:1.18)+0.32)*F.m/T0,0.24,1);F.flexZ=F.flex;}
    return F.flex&&!F.toga?F.flex:1;}
  // 17.12: Steigschub (CLB) bei eingefahrenen Klappen, unten 70–78 %, mit der Höhe bis 100 % – wie im Airbus nach «THR CLB». TOGA gibt wieder alles
  const clb=!F.toga&&F.flapPos<0.02&&F.gearPos<0.5&&(F.thrMul??1)>.9?steigAnteil(P,F.pos.y):1;/* mit einem Triebwerk: voller Dauerschub */
  if((F.thrMul??1)<.9&&F.flex)F.flex=Math.min(1,F.flex+dt*0.1);
  if(!F.flex||F.flex>=1)return F.cl=Math.min(1,(F.cl??1)+clamp(clb-(F.cl??1),-dt*0.05,dt*0.1));if(P.prop){if(F.airTime>3)F.flex=Math.min(1,F.flex+dt*0.03);}else if(F.toga)F.flex=Math.min(1,F.flex+dt*0.25);else if(F.airTime>45||F.pos.y-W.heightAt(F.pos.x,F.pos.z)>450+(P.gearH||0))F.flex=Math.min(1,F.flex+dt*0.022);return F.cl=Math.min(F.flex,clb);}
export function stepFlight(F,ctl,dt,W){
  const P=F.P;if(F.crashed)return;
  // Ausschlag folgt der Eingabe, beim Loslassen schneller zurück (kein Nachrollen)
  const sm=(c,v)=>Math.min(1,dt*(Math.abs(c)<Math.abs(v)?14:7));F.elev+=(ctl.pitch-F.elev)*(P.fighter?Math.min(1,dt*13):sm(ctl.pitch,F.elev));F.ail+=(ctl.roll-F.ail)*(P.fighter?Math.min(1,dt*18):sm(ctl.roll,F.ail));F.rud+=(ctl.yaw-F.rud)*sm(ctl.yaw,F.rud);
  const TM=P.prop||P.fighter?1.22:1/* 17.12: Strahltriebwerke mit dem wirklichen Standschub (vorher 22 % zu viel: L-320neo stieg mit 6000 ft/min) */,SP=P.prop?1.3:1.7;if(F.cold&&!F.cold.ok)F.eng+=(F.cold.spin-F.eng)*Math.min(1,dt*(F.cold.zu?.32:1.5));// Kaltstart: nur Anlasser-Drehzahl, kein Schub
  else{// 16.27: Strahltriebwerke laufen aus dem Leerlauf träge an und ziehen erst ab etwa einem Drittel zügig durch. Beim Start zuerst auf rund 40 % stabilisieren, dann Startschub
    let zi=F.thr,g=1;if(!P.prop&&F.thr>F.eng){const q=clamp((F.eng-0.08)/0.3,0,1);g=P.fighter?0.7+0.5*q:0.42+0.8*q*q*(3-2*q);
      if(!P.fighter&&F.onGround&&F.thr>0.55&&F.vel.lengthSq()<144){if(F.stab==null)F.stab=1;if(F.stab>0){zi=Math.min(zi,0.44);if(F.eng>0.4)F.stab-=dt;}}else if(F.vel.lengthSq()>144)F.stab=0;}else if(F.thr<0.5)F.stab=null;
    F.eng+=(zi-F.eng)*Math.min(1,dt*P.spool*SP*(F.thr<F.eng?1.4:g));}
  if(F.flaps>P.flapCL.length-1)F.flaps=P.flapCL.length-1;/* 16.28: F/L-18 hat nur drei Stellungen («undefined») */
  F.flapPos+=clamp(klapPos(P,F.flaps)-F.flapPos,-dt*0.2,dt*0.2);
  if(P.fixedGear){F.gear=true;F.gearPos=1;}else F.gearPos+=clamp((F.gear?1:0)-F.gearPos,-dt/(P.glider?2.5:10),dt/(P.glider?2.5:10))/* 15.24: 10 s wie beim Vorbild (vorher 7 s) */;
  const fwd=_f.set(0,0,-1).applyQuaternion(F.q),up=_u.set(0,1,0).applyQuaternion(F.q),right=_r.set(1,0,0).applyQuaternion(F.q);
  const VA=_a.copy(F.vel);if(W.wind&&!F.onGround)VA.sub(W.wind);else if(W.wind&&F.onGround)VA.addScaledVector(fwd,-W.wind.dot(fwd));
  const Vs=VA.length(),vdir=Vs>0.5?_v.copy(VA).divideScalar(Vs):_v.copy(fwd);F.ias=Vs;
  const u=VA.dot(fwd),wv=VA.dot(up),sv=VA.dot(right);
  const alpha=Vs>2?Math.atan2(-wv,Math.max(Math.abs(u),0.5)):0,beta=Vs>3?Math.atan2(sv,Math.max(Math.abs(u),2)):0;
  F.alpha=alpha;F.beta=beta;
  const rho=1.225*Math.exp(-F.pos.y/8500),qbar=0.5*rho*Vs*Vs;F.qbar=qbar;
  const flapCL=klapCL(P,F.flapPos),as=(P.alphaStall+(P.asF??-2)*F.flapPos-(F.eis||0)*3.4)*DEG;/* 16.30: Eis auf den Flügeln → früherer Strömungsabriss *//* 16.29: asF – mit Klappen steht die Nase im Anflug wie beim Vorbild 3–4° hoch (vorher flogen L-350 und L-380 mit der Nase nach unten an) */
  let CL;
  if(alpha>as){const CLs=P.CL0+flapCL+P.CLa*as;CL=CLs*Math.max(0.55,1-(alpha-as)*2.4);F.stalled=!F.onGround;}
  else if(alpha<-as*0.8){const CLs=P.CL0+flapCL-P.CLa*as*0.8;CL=CLs*Math.max(0.55,1-(-as*0.8-alpha)*2.4);F.stalled=!F.onGround;}
  else{CL=P.CL0+flapCL+P.CLa*alpha;F.stalled=false;}
  F.airbrake=!F.onGround&&(F.brake||!!F.apSb||F.sbL>0.3);/* apSb: Luftbremse vom Autopiloten (15.23, vorher wirkungslos) */
  F.spoiler=(F.onGround&&F.thr<0.05&&Vs>8&&!P.prop)||F.airbrake;
  if(F.spoiler)CL*=F.airbrake?0.9:0.5;
  const idle=!P.Tmax?0/* Segelflugzeug: kein stehender Propeller – gleitet jetzt 1:34 wie die ASK 21, vorher 1:16 */:Math.max(0,1-F.eng/0.3)*(P.prop?leerlaufWiderstand(P):P.fighter?0.02:0.004+0.016*Math.max(F.gearPos,F.flapPos));/* 17.33: glatt gleitet ein Linienjet im Leerlauf fast wie mit Schub (vorher 29 % zu steil) */
  // Bodeneffekt: unter etwa einer halben Spannweite trägt der Flügel mehr und der induzierte Widerstand sinkt – das Flugzeug «schwebt» beim Abfangen
  let kInd=1;if(!F.onGround&&!P.heli){const span=(P.wingTip||10)*2,h=F.pos.y-P.gearH-W.heightAt(F.pos.x,F.pos.z);if(h<span*0.5&&h>-1){const r=Math.pow(16*Math.max(h,0.3)/span,2);kInd=0.4+0.6*r/(1+r);CL*=1+0.04*(1-Math.max(h,0)/(span*0.5));}F.gEff=1-kInd;}else if(F.onGround&&!P.heli&&!F.spoiler&&!F.water)CL*=P.cls==='jet'?1.09:1.05;/* 17.12: Bodeneffekt auch beim Rotieren */
  F.CL=CL;
  // Kampfjet: Wellenwiderstand ab Mach 0,85 (Spitze knapp über Mach 1, darüber wieder etwas kleiner)
  let CDw=0;if(P.wave){const a=Math.max(295,340.3-0.0041*Math.max(0,F.pos.y)),M=Vs/a;F.mach=M;const s1=clamp((M-0.85)/0.2,0,1);CDw=P.wave*s1*s1*(3-2*s1)*(1-0.3*clamp((M-1.05)/0.75,0,1.3));}
  if(F.vmo){const r=Vs/F.vmo;if(r>0.96){const s=clamp((r-0.96)/0.12,0,1.6);CDw+=P.CD0*4*s*s;}}/* 15.17: Widerstandsanstieg kurz vor der Höchstgeschwindigkeit */
  const CD=CDw+P.CD0+P.K*kInd*CL*CL+P.flapCD*F.flapPos+P.gearCD*F.gearPos+(F.spoiler?(F.airbrake?(!P.Tmax?0.075:P.prop?0.045:0.07):0.08):0)+idle+(F.stalled?0.22:0)+Math.abs(beta)*0.6;
  let T=P.prop?TM*P.Tmax*F.eng*schubFaktor(P,Vs,F.pos.y):TM*P.Tmax*F.eng*schubFaktor(P,Vs,F.pos.y)*(P.ab?1+(P.ab-1)*clamp((F.eng-0.955)/0.045,0,1):1);/* Nachbrenner im letzten Schubbereich */
  // 17.38 (231): Dienstgipfelhöhe – darüber bleibt dem Vorbild kaum noch Schub zum Steigen; 300 m vorher lässt er nach, 900 m darüber ist die Hälfte weg
  {const gh=gipfel(P);F.gipfel=F.pos.y>gh-60;if(F.pos.y>gh-300)T*=clamp(1-(F.pos.y-gh+300)/2400,0.35,1);}
  T*=(P.fighter?Math.pow(rho/1.225,0.7)*(1+0.25*(F.mach||0)):Math.pow(rho/1.225,0.75))*(F.thrMul??1);/* Kampfjet: Staudruck hilft dem Triebwerk */T*=startschub(F,T,dt,W,fwd);if(P.load&&!burnFuel(F,dt))T=0;F.thrust=T;
  _F.set(0,-F.m*G,0);
  if(Vs>0.5){_l.crossVectors(right,vdir).normalize();_F.addScaledVector(_l,qbar*P.S*CL);_F.addScaledVector(vdir,-qbar*P.S*CD);_F.addScaledVector(right,-qbar*P.S*2.4*beta);}
  _F.addScaledVector(fwd,T);if(F.extF)_F.add(F.extF);/* Schleppseil (tow.js) */
  const lift=qbar*P.S*CL;

  if(F.onGround){
    F.groundTime+=dt;
    _e.setFromQuaternion(F.q,'YXZ');let pitch=_e.x-(F.npS||0),yaw=_e.y;/* F.np: Nicken aus Federung (Bremsen/Beschleunigen), nur Optik */
    const vl0=F.vel.x*-Math.sin(yaw)+F.vel.z*-Math.cos(yaw);
    // Bugradsteuerung: beim Rollen kräftig (enge Kurven auf dem Vorfeld), bei Startgeschwindigkeit nur noch fein
    const sr=P.steer*1.9*clamp(Math.abs(vl0)/2,0,1)/(1+Math.abs(vl0)/9+(vl0/25)*(vl0/25));
    yaw+=(F.rud+F.ail*0.4)*sr*dt*(vl0<0?-1:1);
    const rotOK=Vs>P.Vr*(P.prop?0.82:0.92);let dnR=0;
    if(F.elev>0.12&&rotOK){F.rotT=(F.rotT||0)+dt;pitch+=F.elev*P.rotRate*dt*(P.tail?1:Math.min(1,0.3+F.rotT*0.8));/* 16.27: weich anziehen statt ruckartig */}
    else if(F.tow&&F.assist&&Vs>P.Vr*1.05&&F.elev>-0.1)pitch+=0.05*dt;/* im Schlepp hebt der Segler mit Flughilfe von selbst leicht ab */
    // 15.18 (Arbeitsliste 28c): Bugrad senken wie im Video – mit neutralem Höhenruder sinkt die Nase zuerst langsam (Höhenruder trägt noch),
    // mit abnehmendem Tempo schneller; Drücken senkt sie zügig. Vorher: Nase blieb bis 0,65·Vr oben und fiel dann mit 5,7°/s.
    else if(pitch>0){const vr=P.Vr*0.75;dnR=F.elev<-0.1?0.05+(-F.elev)*0.07:(Vs>vr?0.6:0.6+(vr-Vs)/vr*4)*DEG;pitch-=dnR*dt;}
    // 15.52: Spornradflugzeug – langsam liegt der Sporn auf, ab etwa 55 % von Vr hebt sich das Heck von selbst; Ziehen hält es unten
    if(P.tail){const rest=P.tail*DEG,k=clamp((Vs/P.Vr-0.5)/0.25,0,1)*(F.elev>0.25?0.25:1),tg=rest*(1-k);if(!(F.elev>0.12&&rotOK)){const d=tg-(_e.x-(F.npS||0));pitch=(_e.x-(F.npS||0))+(F.groundTime<0.3&&Vs<2?d:clamp(d,-0.16*dt,0.12*dt));}}
    pitch=clamp(pitch,0,P.tailStrike*DEG);
    if(P.tail)F.noseUp=false;else if(pitch>0.6*DEG)F.noseUp=true;else if(F.noseUp&&pitch<=0.0005){F.noseUp=false;F.npv=(F.npv||0)-clamp(dnR*1.6,0.02,0.09);F.events.push({type:'nosedown',v:Vs,rate:dnR});}
    F.tailStrike=!P.tail&&pitch>=P.tailStrike*DEG-0.002;
    // Federbeine: nach dem Aufsetzen federt der Rumpf weich ein und aus, eine Restquerlage legt sich sanft
    const SU=F.susp;if(SU){const om=P.cls==='jet'?6:P.cls==='regional'?7.5:9,ze=0.62;SU.v+=(-om*om*SU.y-2*ze*om*SU.v)*dt;SU.y+=SU.v*dt;SU.r*=Math.exp(-dt*7);
      if(Math.abs(SU.y)<0.002&&Math.abs(SU.v)<0.01&&Math.abs(SU.r)<0.001)F.susp=null;}
    F.npS=F.np||0;/* 15.25: genau den Anteil merken, der in der Lage steckt – sonst frass das Nicken beim Beschleunigen die Rotation */_e.set(pitch+F.npS,yaw,F.susp?F.susp.r:0,'YXZ');F.q.setFromEuler(_e);F.w.set(0,0,0);
    const ff=_t.set(-Math.sin(yaw),0,-Math.cos(yaw));
    let vl=F.vel.dot(ff);
    const N=Math.max(0,F.m*G-Math.max(0,lift*Math.cos(pitch)));
    const rw=W.runwayAt(F.pos.x,F.pos.z),mu=F.water?0.045+Math.min(0.06,Math.abs(F.vel.length())*0.0016):rw?0.015:0.06;
    const rev=(F.brake||F.revOn)&&P.reverse&&Math.abs(vl)>12?P.Tmax*P.reverse:0;F.reversing=rev>0;
    const a=(_F.dot(ff)-Math.sign(vl)*rev)/F.m;let fr=(mu*N+(F.brake&&!F.water?P.brakeMu*N:0))/F.m;
    // 15.17 Start aus dem Stand (Arbeitsliste 28b): die Bremsen halten Airliner bis etwa 55 % Schub, Regionaljets bis 70 %, Kleinflugzeuge und Kampfjet bei Vollgas;
    // darüber rutschen die blockierten Räder (Gleitreibung kleiner als Haftreibung) – das Flugzeug kriecht los, Reifen quietschen und qualmen
    const hold=P.cls==='jet'?0.55:P.cls==='regional'?0.7:2;F.skid=!!(F.brake&&!F.water&&a>0&&Math.abs(vl)<25&&(F.eng>hold||F.skid&&F.eng>hold-0.05));
    if(F.skid)fr=(mu*N+P.brakeMu*0.3*N)/F.m;
    // Autobrake nach dem Aufsetzen: bremst auf die gewählte Verzögerung (LO 1,7 / MED 3 / MAX 6 m/s²); aus bei Bremse, Schub oder Rollgeschwindigkeit
    if(F.abOn){if(F.brake||F.thr>0.3||Math.abs(vl)<7||F.water)F.abOn=false;else{const dec=(autobrake(P)||{d:[0,1.7,3,6]}).d[F.autobrake|0]||0,have=mu*N/F.m+rev/F.m-a*Math.sign(vl);fr+=clamp(dec-have,0,P.brakeMu*G);F.abAct=true;}}
    if(!F.abOn)F.abAct=false;
    // Rollhilfe: mit Flughilfe abseits der Piste höchstens etwa 30 Knoten
    if(F.assist&&!rw&&!F.water&&Math.abs(vl)>15&&F.thr<0.5)fr+=Math.min(2,(Math.abs(vl)-15)*0.8);
    if(Math.abs(vl)<0.05&&Math.abs(a)<=fr)vl=0;else{vl+=a*dt;const dv=fr*dt;if(Math.abs(vl)<=dv)vl=0;else vl-=Math.sign(vl)*dv;}
    const ay=_F.y/F.m;
    // Federung nickt: Bremsen und Umkehrschub drücken die Nase ins Bugrad, Schub hebt sie leicht (Feder-Dämpfer, ~0,25° je m/s²)
    {const aL=(vl-vl0)/Math.max(dt,1e-3)*(vl0<0?-1:1),npT=clamp(aL*0.0045,-1.3*DEG,0.5*DEG)*(pitch<0.5*DEG?1:0.25)*npArm(F),om=4.5,ze=0.5;
      F.npv=(F.npv||0)+(-om*om*((F.np||0)-npT)-2*ze*om*(F.npv||0))*dt;F.np=clamp((F.np||0)+F.npv*dt,-2.5*DEG,1.5*DEG);}
    F.vel.copy(ff).multiplyScalar(vl);
    if(ay>0.2&&pitch>1.5*DEG){F.susp=null;F.np=F.npv=F.npS=0;F.noseUp=false;F.onGround=false;F.lifted=true;F.water=false;F.vel.y=ay*dt;F.w.x=F.elev>0.12?F.elev*P.rotRate:0;F.airTime=0;F.gammaT=Math.max(3*DEG,pitch*0.6);F.rotT=0;F.steigA=true;F.steigT=0;F.thT=null;F.steigV=null;F.steigB=2;F.events.push({type:'liftoff'});}
    F.pos.addScaledVector(F.vel,dt);
    if(F.onGround){
      const lk=W.isLake(F.pos.x,F.pos.z);
      if(lk&&P.amphib){F.water=true;F.pos.y=W.waterLevel(F.pos.x,F.pos.z)+P.waterH;return;}
      if(F.water&&!lk&&F.gearPos<0.9)return crash(F,'Mit eingefahrenem Fahrwerk ans Ufer gerutscht.');
      F.water=false;F.pos.y=W.heightAt(F.pos.x,F.pos.z)+gearDepth(F)+(F.susp?F.susp.y*(P.fixedGear?0.1:1)+(P.fixedGear?Math.abs(F.susp.r)*(P.gearW||1.1):0):0);/* 15.35: feste Fahrwerke haben keine Federbeine im Modell – Räder sanken sonst bis 10 cm ein *//* 28x: auf den Rädern stehen, auch mit gehobener Nase */
      if(lk)return crash(F,'Im See versunken.');
      if(!W.airportZone(F.pos.x,F.pos.z)&&W.slopeAt(F.pos.x,F.pos.z)>(P.id==='porter'?0.27:0.18)&&Math.abs(vl)>4)return crash(F,'Im unebenen Gelände verunglückt.');
      if(Math.abs(vl)>9&&W.isForest&&!W.runwayAt(F.pos.x,F.pos.z)&&!W.airportZone(F.pos.x,F.pos.z)&&W.isForest(F.pos.x,F.pos.z))return crash(F,'In den Wald gerollt.');
    }
    return;
  }

  // ---- in der Luft ----
  F.airTime+=dt;F.groundTime=0;
  const ce=clamp(qbar/P.qRef,0,1.6),ceF=Math.max(ce,0.75);
  const bankL=Math.atan2(right.y,up.y);F.bank=bankL;
  let aCmd;
  const gamma=Math.asin(clamp(F.vel.y/Math.max(F.vel.length(),1),-1,1));
  const cosPhi=Math.max(0.45,Math.cos(bankL)),qS=Math.max(qbar,40)*P.S;
  const aLvl=(F.m*G*Math.cos(gamma)/qS-P.CL0-flapCL)/P.CLa,aReq=(F.m*G*Math.cos(gamma)/(qS*cosPhi)-P.CL0-flapCL)/P.CLa;
  // 15.26 (28w): Kampfjet – Lastvielfaches für jede Querlage: bis 70° Höhe halten (1/cos), über Messerflug auf 0, im Rückenflug gedrückt (−1), damit er auch dort nicht wegtaucht
  const fj=!!P.fighter,cB=Math.cos(bankL),aB=Math.abs(bankL)/DEG,nz=fj?(aB<=70?1/cB:aB<110?2.92*(1-(aB-70)/40):aB<140?-(aB-110)/30:-1):0;
  const aRq=fj?(F.m*G*Math.cos(gamma)*nz/qS-P.CL0-flapCL)/P.CLa:aReq,gs=fj?cB:1,gM=fj?75:22;
  // 15.50: Looping – ganz gezogen höchstens 7,5 g und nie über den Strömungsabriss; vorher riss die Strömung ab, und die Querlagen-Regelung drehte ihn im Senkrechten wieder zurück
  const aG=fj?Math.min(as-2.5*DEG,(7.5*F.m*G/qS-P.CL0-flapCL)/P.CLa):0,steil=fj&&Math.abs(gamma)>50*DEG,loop=fj&&(F.elev>0.3&&(steil||Math.abs(F.w.x)>0.12)||steil);
  if(F.assist){
    if(Math.abs(F.elev)>0.06){F.gammaT=gamma;F.prot=false;if(fj)F.nH=true;if(F.steigA){F.thT=null;F.steigT=0;F.steigV=Vs;}aCmd=fj&&F.elev>0?(loop?aLvl*Math.max(0,cB):aRq)*(1-F.elev)+Math.min(aG,(Vs<150?aRq:0)+(9+24*clamp((Vs-90)/60,0,1))*DEG)*F.elev:aRq+F.elev*(F.elev>0?9:7)*DEG;}
    // 16.27: nach dem Abheben die Fluglage halten: lässt man los, bleibt die Nase stehen und das Flugzeug steigt in die Bahn hinein. Vorher fiel sie sofort um 5° auf die noch flache Flugbahn zurück
    else if(F.steigA){if(F.thT==null)F.thT=clamp(Math.asin(clamp(fwd.y,-1,1))+F.w.x*0.25,2*DEG,(fj?28:P.cls==='small'?13:17.5)*DEG);const V2=Math.sqrt(2*F.m*G/(rho*P.S*(P.CL0+flapCL+P.CLa*as)))*1.13;if(Vs<V2)F.thT=Math.max(3*DEG,F.thT-(V2-Vs)/V2*0.5*dt);
      const er=F.thT-Math.asin(clamp(fwd.y,-1,1)),kg=P.kAlpha*ceF,w=P.dampP/1.7;aCmd=alpha+clamp(er*w*w/kg,-5*DEG,5*DEG);F.gammaT=gamma;const be=(Vs-(F.steigV??Vs))/Math.max(dt,1e-3);F.steigV=Vs;F.steigB=(F.steigB??2)+(be-(F.steigB??2))*Math.min(1,dt*0.8);F.steigT=Math.abs(alpha-aRq)<0.5*DEG&&Math.abs(F.steigB)<0.35?(F.steigT||0)+dt:0;/* erst wenn Bahn und Tempo ruhig sind, wieder die Bahn halten */if(F.steigT>1.5||F.airTime>45||cosPhi<0.8){F.steigA=false;F.thT=null;}}
    // 16.29 (Punkt 54): Hornet – beim Loslassen bleibt die Nase stehen, und die Flugbahn zieht nach (Drehrate null wie beim Vorbild). Vorher fiel die Nase um den ganzen Anstellwinkel zurück, mit −0,4 g
    else if(fj&&F.nH){const q=(nz-cB*Math.cos(gamma))*G/Math.max(Vs,40);aCmd=alpha+(q*P.dampP-(F.w.x-q)*2.5)/(P.kAlpha*ceF);F.gammaT=gamma;if(Math.abs(alpha-aRq)<0.7*DEG&&Math.abs(F.w.x-q)<3*DEG||Vs<(F.vst||0)*1.12)F.nH=false;}
    else aCmd=aRq+clamp((F.gammaT-gamma)*2.6*gs,-6*DEG,6*DEG)-F.w.x*0.15;
    // 16.29 (Punkt 26): Abfanghilfe wie das Flare-Gesetz im Airbus. Kurz über dem Boden sinkt er höchstens noch so schnell, wie die Höhe erlaubt; wer ziehen will, zieht feiner.
    // Und nach dem Abfangen steigt er im Leerlauf nicht wieder weg, sondern setzt sich weich (vorher schwebte er 12 s und fiel dann durch)
    if(!P.heli&&!F.water&&F.airTime>12&&F.gearPos>0.9&&F.thr<0.62){const hr=F.pos.y-gearDepth(F)-W.heightAt(F.pos.x,F.pos.z),hF=P.mass>12000&&!P.fighter?15:P.mass>3500?9:6;if(hr<hF*1.7&&hr>-1&&Vs<Math.max(P.Vref*1.45,F.m>0?40:0)){
      const Vh=Math.max(20,F.vel.length()),mi=P.mass>12000?1.5:1.0;if(hr<hF&&F.elev<0.05){const lim=-(mi+hr*(3.4/hF))/Vh;if(F.gammaT<lim)F.gammaT+=(lim-F.gammaT)*Math.min(1,dt*3.2);}
      if(F.thr<0.32&&Math.abs(F.elev)<=0.06&&F.flapPos>0.3){const ob=-(0.45+0.09*Math.max(0,hr))/Vh;if(F.gammaT>ob)F.gammaT+=clamp(ob-F.gammaT,-1.5*DEG*dt,0);}}}
    const Vst=Math.sqrt(2*F.m*G/(rho*P.S*(P.CL0+flapCL+P.CLa*as)));F.vst=Vst;
    if(Vs<Vst*1.08&&F.elev<0.5){const agl=F.pos.y-W.heightAt(F.pos.x,F.pos.z);const floor=agl<250?0:-12*DEG;if(F.gammaT>floor){if(!F.prot)F.gPre=F.gammaT;F.gammaT=Math.max(floor,F.gammaT-(Vst*1.12-Vs)/Vst*0.8*dt);F.prot=true;}}
    else if(F.prot&&Vs>Vst*1.3){const gt=Math.min(0,F.gPre??0);F.gammaT=Math.min(gt,F.gammaT+0.6*DEG*dt);if(F.gammaT>=gt-0.001||Math.abs(F.elev)>0.06)F.prot=false;}
    F.gammaT=clamp(F.gammaT,(fj?-75:-18)*DEG,(F.tow&&F.tow.winch?36:gM)*DEG);/* Windenstart: steiler Steigflug */
    aCmd=clamp(aCmd,-7*DEG,as-2.5*DEG);
  }else aCmd=fj&&F.elev>0?2*DEG*(1-F.elev)+aG*F.elev:2*DEG+clamp(aReq-aLvl,0,6*DEG)+F.elev*(F.elev>0?P.alphaStall+4:9)*DEG;
  F.w.x+=(P.kAlpha*(aCmd-alpha)*ceF-P.dampP*F.w.x)*dt;
  // 16.27: kurz nach dem Abheben dreht die Nase höchstens so schnell wie beim Vorbild (Airbus: rund 3° je Sekunde)
  if(F.airTime<8&&F.lifted){const m=(P.fighter?8.5:P.cls==='jet'?3.1:P.cls==='regional'?3.8:5)*DEG;F.w.x=clamp(F.w.x,-m*1.4,m*(1+Math.max(0,F.airTime-5)));}
  let rt;
  const mb=(P.maxBank||55)*DEG;
  const over=Math.abs(bankL)-mb;
  // Querruder: Rollraten-Befehl (wie Fly-by-Wire) – kleine Ausschläge = langsames, feines Rollen
  if(loop&&Math.abs(F.ail)<=0.04){rt=0;F.bHold=null;}
  else if(Math.abs(F.ail)>0.04){const ai=F.apIn?F.ail:Math.sign(F.ail)*Math.pow(Math.abs(F.ail),1.4);rt=ai*P.rollRate*Math.min(1,ce*1.2+0.2)*(F.dmg||1);F.bHold=null;
    if(Math.sign(F.ail)===Math.sign(bankL)){const room=(mb-Math.abs(bankL))/(7*DEG);rt=room>0?rt*Math.min(1,room):-Math.sign(bankL)*(over*4+0.02);}}
  else{const rb=Math.abs(F.rud)>0.05?F.rud*(P.cls==='small'?6:5)*DEG:0;// Seitenruder: flache Kurve, nur leichte Querlage
    if(Math.abs(F.rud)>0.05){rt=clamp((rb-bankL)*1.6,-P.rollRate*0.5,P.rollRate*0.5);F.bHold=null;}
    else if(!F.assist||F.level>=1.5)rt=F.level>0?clamp(-bankL*F.level,-P.rollRate*0.45,P.rollRate*0.45):0;
    else{// Querlage halten (Normal Law): losgelassene Querlage bleibt stehen; über 33° zurück auf 33°, unter der Schwelle sanft waagrecht
      // Kampfjet (28w): keine 33°-Grenze; erst merken, wenn er ausgerollt hat – sonst schwingt er auf den Wert beim Loslassen zurück
      if(fj){if(F.bHold==null&&Math.abs(F.w.z)<0.1)F.bHold=Math.abs(bankL)<1.5*DEG?0:bankL;const d=F.bHold==null?0:Math.atan2(Math.sin(F.bHold-bankL),Math.cos(F.bHold-bankL));rt=clamp(d*1.8,-0.6,0.6);}
      else{
      const thr=F.level>0.5?3*DEG:F.level>0?1.2*DEG:0,lim=33*DEG;
      if(F.bHold==null)F.bHold=Math.abs(bankL)<thr?0:clamp(bankL,-lim,lim);
      rt=clamp((F.bHold-bankL)*1.8,-P.rollRate*0.45,P.rollRate*0.45);}}
    if(over>0)rt=-Math.sign(bankL)*Math.max(Math.abs(rt),over*4+0.05);}
  F.w.z+=(rt-F.w.z)*Math.min(1,dt*(fj?(Math.abs(F.ail)<0.5*Math.abs(F.w.z/P.rollRate)||Math.abs(F.ail)<=0.04?14:6):4.5));/* Hornet stoppt die Rolle fast sofort */
  const yr=(F.rud*(P.cls==='small'?0.22:P.cls==='regional'?0.15:0.105)+(F.asym||0)*0.1*F.eng)*Math.min(1,0.35+ce);
  // Kurvenkoordination (mit Flughilfe, wie ein Gierdämpfer): die Nase dreht mit der Kurve mit, kaum Schiebewinkel
  const wco=F.assist&&Vs>15&&!loop?CO_SIGN*G*Math.sin(P.fighter?bankL:clamp(bankL,-1.2,1.2))/Vs:0;
  F.w.y+=(-beta*2.2*ceF+(yr+wco-F.w.y)*3.2)*dt;
  const ang=F.w.length()*dt;if(ang>1e-7){_t.copy(F.w).normalize();_q.setFromAxisAngle(_t,ang);F.q.multiply(_q).normalize();}
  F.vel.addScaledVector(_F,dt/F.m);
  // Kein seitliches Rutschen: die Flugbahn folgt der Nase (Seitenleitwerk + Rumpf), mit Seitenruder besonders direkt.
  // Gerechnet gegenüber der Luft – bei Seitenwind bleibt der natürliche Vorhaltewinkel.
  if(Vs>12){const wx=W.wind?W.wind.x:0,wy=W.wind?W.wind.y:0,wz=W.wind?W.wind.z:0;const ax=F.vel.x-wx,ay=F.vel.y-wy,az=F.vel.z-wz,sp=Math.hypot(ax,ay,az);
    const sv2=ax*right.x+ay*right.y+az*right.z,k=1-Math.exp(-dt*((F.assist?1.1:0.45)+2.4*Math.abs(F.rud)));
    let nx=ax-right.x*sv2*k,ny=ay-right.y*sv2*k,nz=az-right.z*sv2*k;const ns=Math.hypot(nx,ny,nz)||1;F.vel.set(nx*sp/ns+wx,ny*sp/ns+wy,nz*sp/ns+wz);}
  F.pos.addScaledVector(F.vel,dt);
  const gh=W.heightAt(F.pos.x,F.pos.z),lake=W.isLake(F.pos.x,F.pos.z);
  const surf=lake?W.waterLevel(F.pos.x,F.pos.z):gh,gd=gearDepth(F),bottom=F.pos.y-(lake&&P.amphib?P.waterH:F.gearPos>0.9?gd+gearExt(F):P.bellyH);
  // 15.31 (28ae): kurz nach dem Abheben schwenken die Haupträder beim Weiterdrehen noch nach unten – das galt als Aufsetzen, das Flugzeug fiel in jedem Schritt auf
  // die Piste zurück und kam erst los, wenn die Nase am Anschlag stand. Jetzt bleiben die Räder am Boden, bis es steigt.
  if(bottom<=surf&&F.airTime<2&&F.vel.y>-0.3&&F.gearPos>0.9&&!F.water&&!(lake&&P.amphib)&&F.lifted){F.pos.y=surf+gd+gearExt(F);if(F.vel.y<0)F.vel.y=0;return;}
  if(bottom<=surf){
    const sink=-F.vel.y;_e.setFromQuaternion(F.q,'YXZ');const pitch=_e.x/DEG,bank=Math.abs(_e.z)/DEG;
    if(lake&&P.amphib){if(F.gearPos>0.1)return crash(F,'Mit ausgefahrenem Fahrwerk gewassert – das Flugzeug hat sich überschlagen.');
      if(sink>P.ldgSink*2.3)return crash(F,`Zu harter Aufprall auf dem Wasser (${sink.toFixed(1)} m/s).`);if(bank>(P.wingStrike||14))return crash(F,'Ein Flügel hat das Wasser berührt.');if(pitch<-4)return crash(F,'Mit der Nase ins Wasser getaucht.');
      F.onGround=true;F.water=true;F.pos.y=surf+P.waterH;F.vel.y=0;_e.set(clamp(_e.x,0,P.tailStrike*DEG),_e.y,0,'YXZ');F.q.setFromEuler(_e);F.w.set(0,0,0);
      if(F.airTime>4)F.events.push({type:'touchdown',sink,pitch,bank,x:F.pos.x,z:F.pos.z,rw:null,water:true});return;}
    if(lake)return crash(F,'Notwasserung im See.');
    if(F.gearPos<0.9)return crash(F,'Bauchlandung – das Fahrwerk war nicht ausgefahren (G).');
    const maxBank=P.wingStrike||14;
    if(sink>P.ldgSink*2.3)return crash(F,`Zu harter Aufprall (Sinkrate ${sink.toFixed(1)} m/s).`);
    if(bank>maxBank)return crash(F,'Eine Flügelspitze hat den Boden berührt.');
    // Bugrad zuerst: nur bei steiler Nase oder hartem Aufprall ein Absturz, sonst harte Landung (Hinweis in main.js)
    if(pitch<-11||(pitch<-5&&sink>P.ldgSink*1.4))return crash(F,'Mit der Nase voran aufgeschlagen.');
    const rw=W.runwayAt(F.pos.x,F.pos.z),zone=W.airportZone(F.pos.x,F.pos.z);
    // Aussenlandung: überall möglich, wo kein Wasser, Wald oder Steilhang ist (Häuser: Kollision in main.js)
    if(!rw&&!zone){const sl=W.slopeAt(F.pos.x,F.pos.z);
      if(W.isForest&&W.isForest(F.pos.x,F.pos.z))return crash(F,'In den Wald gestürzt – zwischen den Bäumen kann man nicht landen.');
      if(sl>(P.id==='porter'?0.25:0.16))return crash(F,'Am steilen Hang aufgeschlagen.');
      if(sink>P.ldgSink*1.8)return crash(F,`Zu harter Aufprall im Gelände (Sinkrate ${sink.toFixed(1)} m/s).`);
      F.events.push({type:'outlanding',sink,bank,pitch});}
    F.onGround=true;F.lifted=false;const y0=clamp(F.pos.y-gh-gd,-0.05,0.5);F.pos.y=gh+gd+y0;F.vel.y=0;F.susp={y:y0,v:-Math.min(sink,4.5),r:clamp(_e.z,-0.2,0.2)};F.np=F.npv=F.npS=0;F.noseUp=_e.x>0.6*DEG;if(F.autobrake)F.abOn=true;
    _e.set(clamp(_e.x,0,P.tailStrike*DEG),_e.y,F.susp.r,'YXZ');F.q.setFromEuler(_e);F.w.set(0,0,0);
    if(F.airTime>4)F.events.push({type:'touchdown',sink,pitch,bank,x:F.pos.x,z:F.pos.z,rw:rw||zone,grass:!rw});
  }
}
