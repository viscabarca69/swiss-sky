// Cockpit der L-320neo / L-321neo (16.0): Bordsysteme (js/ck/a320code.js, übersetzt aus dem A320-family-Projekt), Blickpunkte, Bildschirme, Startablauf.
import {createA320,STEP} from '../ck_a320.js';
import {koppeln,ablauf} from '../ck_airbus.js';
import {boot,PN,INI,NS,make} from './a320code.js';
const D=Math.PI/180;
export async function start({K,T,G,low}){const F=G.F,P=G.P,pause=()=>new Promise(r=>setTimeout(r,0));
  const S=createA320({sys:{PN,INI,NS,make},boot,svg:JSON.parse(K.extra('svg')),airports:T.plaetze,tip:t=>T.toast(t,2500),dbg:!!T.dbg});await pause();
  const f={h:12,min:0,sec:0,eng:[0,0],fail:[0,0]};let pr=0,pp=0,ph=0,t0=-1;const w180=a=>((a+540)%360)-180;
  // Flugzustand des Spiels → Eingabe der Bordsysteme
  function fluss(dt){const e=T.euler(F.q),q=F.q,vx=F.vel.x,vy=F.vel.y,vz=F.vel.z,V=Math.hypot(vx,vy,vz),W=T.wind(),ll=T.ll(F.pos.x,F.pos.z),g=T.S.groundAt(F.pos.x,F.pos.z);
    f.alt=F.pos.y-(P.gearH||3)*(F.onGround?1:0);f.agl=Math.max(0,F.pos.y-g-(P.gearH||3));if(F.onGround)f.agl=0;f.lat=ll.lat;f.lon=ll.lon;const ax=vx-W.x,ay=vy-W.y,az=vz-W.z;f.tas=Math.hypot(ax,ay,az);f.gs=Math.hypot(vx,vz);f.vs=vy;f.ve=vx;f.vn=-vz;
    f.hdg=((-e.y/D)%360+360)%360;f.trk=f.gs>2?((Math.atan2(vx,-vz)/D)+360)%360:f.hdg;f.pitch=e.x/D;f.roll=-e.z/D;const d=Math.max(dt,1e-3);f.p=(f.roll-pr)*D/d;f.q=(f.pitch-pp)*D/d;f.r=w180(f.hdg-ph)*D/d;pr=f.roll;pp=f.pitch;ph=f.hdg;
    f.gam=V>3?Math.asin(Math.max(-1,Math.min(1,vy/V)))/D:0;f.alpha=f.tas>15?T.alpha(F,ax,ay,az):0;f.beta=0;f.g=F.gz??1;f.ny=0;f.tempC=T.temp(F.pos.y);f.wd=((Math.atan2(-W.x,W.z)/D)+360)%360;f.ws=Math.hypot(W.x,W.z);
    f.wow=F.onGround;f.noseUp=!!F.noseUp;f.gear=F.gearPos;f.ail=F.ail||0;f.elev=F.elev||0;f.rud=F.rud||0;f.brake=F.brake?0.8:F.abAct?0.4:0;const c=T.uhr();f.h=Math.floor(c/3600)-T.utc;if(f.h<0)f.h+=24;f.min=Math.floor(c/60)%60;f.sec=Math.floor(c)%60;f.day=24;f.mon=12;
    const m=F.thrMul??1,ep=F.eng||0;f.eng[0]=f.eng[1]=F.cold&&!F.cold.ok?0:ep;S.agl=f.agl;if(m<1&&G.emOn){if(m===0)f.fail[0]=f.fail[1]=1;else if((F.asym||0)<0)f.fail[1]=1;else f.fail[0]=1;}else f.fail[0]=f.fail[1]=0;f.kg=F.m;f.fuel=F.fuel??8000;f.licht=1-T.nacht();void q;}
  S.qnh=T.qnh();fluss(0.07);S.fuel(f.fuel);S.start(f);await pause();
  const lauf=async(n,z)=>{let t=performance.now();for(let i=0;i<n;i++){S.step(f);if(performance.now()-t>7){await pause();t=performance.now();}if(z&&i>30&&!S.get('systems/acconfig/autoconfig-running'))return;}};
  // Ausgangszustand passend zum Flug
  const kalt=F.cold&&!F.cold.ok,A=S.X.acconfig;await lauf(20);S.set('systems/acconfig/mismatch-reason','XX');
  if(kalt){A.colddark();await lauf(1500,1);}else{A.taxi();await lauf(1500,1);if(!F.onGround||F.eng>0.2||T.pisteAn()){A.takeoff();await lauf(900,1);}
    // die Hilfsturbine ist nach dem Rollen längst aus
    const U=S.X.systems.APUController.APU;S.set('controls/pneumatics/switches/apu',0);S.set('controls/apu/master',0);U.resetStuff();U.setState(0);S.apu=0;S.apuE=f.tempC;S.set('controls/engines/engine[2]/cutoff',1);S.set('controls/engines/engine[2]/starter',0);U.signals.available.setValue(0);await lauf(30);}
  if(!kalt)S.set('instrumentation/altimeter/setting-inhg',Math.round(S.qnh/33.8639*100)/100);
  const N=koppeln(S,T);S.koppel=N;
  // Beleuchtung nach Tageszeit
  if(T.nacht()>0.25){for(const[k,v]of[['controls/lighting/main-panel-knb',0.7],['controls/lighting/overhead-panel-knb',0.7],['controls/lighting/fcu-panel-knb',0.7],['controls/lighting/ped-flood-knb',0.35],['controls/lighting/main-flood-knb',0.22]])S.set(k,v);}
  if(!F.onGround){S.set('controls/gear/lever-cockpit',F.gear?3:0);for(const k of['gear/gear/wow','gear/gear[1]/wow','gear/gear[2]/wow'])S.set(k,false);}
  N.vor(F,G,f);await lauf(F.onGround?30:320);
  /* 17.35: Reserveanzeige – sie richtet sich nach dem Einschalten 90 s lang aus; laufen die Triebwerke schon, ist das längst vorbei (vorher stand sie die erste Minute still) */if(!kalt){const I=S.X.canvas_iesi&&S.X.canvas_iesi.A320IESI;if(I&&I.MainScreen)I.MainScreen._IESITime=-999;}
  const Q=n=>()=>(S.R.PL[n]||[])[0],an=(bus,kn)=>()=>S.get('systems/electrical/bus/'+bus)>100&&S.get('controls/lighting/DU/'+kn)>0.01;
  const nd=(i,bus,kn)=>{const on=an(bus,kn);return(x,cv,G)=>{if(!on())return;const k=cv.width/768;x.setTransform(k,0,0,k,0,0);const x2=N.cv||(N.cv=[]);let c=x2[i];if(!c){c=x2[i]=document.createElement('canvas');c.width=c.height=768;}N.nd(c.getContext('2d'),i,F,G,f);x.setTransform(1,0,0,1,0,0);x.drawImage(c,0,0,cv.width,cv.height);};};
  const X={P:S.P,fns:S.fns,S,N,f,auge:[-0.53,0.79,0.05],mitte:[0,0.55,-0.1],
    blicke:[{k:'flug',n:'Kapitän',t:[-0.47,0.50,-0.9],f:68},{k:'pfd',n:'PFD · ND',e:[-0.42,0.40,-0.1],t:[-0.42,0.17,-0.72],f:40},{k:'fcu',n:'Autopilot',e:[-0.02,0.53,-0.2],t:[-0.02,0.425,-0.7],f:42},{k:'ecam',n:'ECAM',e:[0,0.42,-0.06],t:[0,0.11,-0.7],f:46},{k:'mcdu',n:'MCDU',e:[-0.2,0.42,-0.02],t:[-0.2,0.04,-0.34],f:42},{k:'ped',n:'Mittelkonsole',e:[0,0.72,0.26],t:[0,0.0,-0.03],f:52},{k:'ohv',n:'Overhead vorn',e:[0,0.62,0.12],t:[0,0.94,-0.13],f:62},{k:'ohp',n:'Overhead hinten',e:[0,0.62,0.34],t:[0,1.3,-0.02],f:60},{k:'vlinks',n:'Blick links',t:[-1.55,0.55,-0.35],f:66},{k:'vrecht',n:'Blick rechts',t:[1.4,0.55,-0.5],f:66},{k:'fo',n:'Copilot',e:[0.53,0.79,0.05],t:[0.47,0.50,-0.9],f:68}],
    schirme:[{k:'pfd1',quelle:Q('pfd1.screen')},{k:'nd1',view:[768,768],w:768,malen:nd(0,'ac-ess-shed','du2')},{k:'ewd',quelle:Q('uecam.screen')},{k:'sd',quelle:Q('lecam.screen')},{k:'iesi',quelle:Q('iesi.screen'),w:512},{k:'mcdu1',quelle:Q('mcdu1.screen'),w:640},{k:'nd2',view:[768,768],w:768,malen:nd(1,'ac-2','du5')},{k:'pfd2',quelle:Q('pfd2.screen'),w:768},{k:'mcdu2',quelle:Q('mcdu2.screen'),w:640}],
    schritt:STEP,step(F,G,dt){fluss(dt);N.vor(F,G,f);S.step(f);X.nachher(F,G);X.pTick();},nachher(){},setarg(){}};
  // Triebwerke: was im Cockpit läuft, treibt das Flugzeug. Kaltstart endet, wenn beide Triebwerke laufen; abgestellt heisst kein Schub
  X.abstellen=()=>{S.set('controls/engines/engine/cutoff-switch',1);S.set('controls/engines/engine[1]/cutoff-switch',1);return true;};X.dunkel=()=>{S.set('systems/acconfig/mismatch-reason','XX');A.colddark();};
  X.nachher=(F,G)=>{const a=S.run[0]===1,b=S.run[1]===1;if(F.cold&&!F.cold.ok){const C=F.cold;C.k=-1;C.av=S.get('systems/electrical/bus/ac-1')>100||S.get('systems/electrical/bus/ac-ess')>100;C.eng[0]=a?2:0;C.eng[1]=b?2:0;C.spin=0.03*(Math.min(1,S.n2[0]/70)+Math.min(1,S.n2[1]/70));if(a&&b){C.ok=true;C.spin=0;T.toast('Beide Triebwerke laufen ✓',2200);}return;}
    if(G.emOn||G.lesson)return;const m=(a+b)/2;if(m<1||X.aus){X.aus=m<1;if(F.onGround&&m===0&&!F.cold&&F.vel.length()<2){/* am Standplatz abgestellt: wieder Kaltstart */F.cold={bat:true,pump:true,bcn:true,av:true,eng:[0,0],k:-1,tk:0,spin:0,ok:false};F.thr=F.eng=0;F.thrMul=1;F.asym=0;return;}F.thrMul=m;F.asym=a===b?0:b?1:-1;}};
  const W=ablauf(S,K,T);let nP=G.cfg&&G.cfg.pannen&&!G.mission&&!G.lesson?S.t+(G.cfg.pannen===2?60:240)*(0.7+Math.random()*0.8):1e9;
  X.panne=id=>{const q=W.panne(id,G);if(q)T.panne(q.n,q.t);else T.toast('Keine weitere Panne möglich – zuerst die laufende lösen',2200);return q;};
  X.pTick=()=>{if(S.t>nP&&!F.crashed&&(!F.onGround||F.vel.length()<3)&&!(F.cold&&!F.cold.ok)){nP=S.t+(G.cfg.pannen===2?150:600)*(0.7+Math.random()*0.8);if(!S.pan)X.panne();}const r=W.pannenTick(G,F);if(r){G.pannenN=(G.pannenN||0)+1;T.toast(`Panne gelöst: ${r.n} – ${r.s<60?r.s+' s':Math.floor(r.s/60)+' min '+r.s%60+' s'} ✓`,4500);T.gong();}};X.W=W;X.LI=W.LI;X.ohne=n=>/\.screen$|^dcduScreen|^tray|^footrest|^ELTSw|^CockpitDoorSwitch/.test(n);X.liste=(G,F)=>W.liste(G,F);X.ids=W.ids;
  // Töne: [Datei, Schleife, Lautstärke, Bedingung]
  const g=k=>S.get(k),snd=k=>()=>g('sim/sound/'+k)>0;let v1=0;
  X.toene=[['btn1',0,1,snd('btn1')],['ohbtn',0,1,snd('oh-btn')],['btn3',0,1,snd('btn3')],['knb',0,0.9,snd('knb1')],['sw',0,1,snd('switch1')],['pb',0,0.35,snd('pushbutton')],['apbtn',0,0.6,snd('apdiscbtn')],
    ['sc',0,0.8,snd('warnings/chime')],['crc',1,0.7,()=>g('sim/sound/warnings/crc')>0&&g('ECAM/warnings/master-warning-light')>0],['cch',1,0.5,snd('warnings/cchord')],['cricket',1,0.4,snd('warnings/cricket')],['klick',0,0.8,snd('warnings/click')],
    ['cavl',1,0.7,()=>g('it-autoflight/output/ap-warning')===2],['cav1',0,0.7,()=>g('it-autoflight/output/ap-warning')===1],['cab',0,0.5,()=>g('sim/sound/seatbelt-sign')>0||g('sim/sound/no-smoking-sign')>0],
    ['relb',0,0.5,()=>g('sim/sound/relay-batt-1')>0||g('sim/sound/relay-batt-2')>0],['relx',0,0.6,snd('relay-ext')],['rela',0,0.6,snd('relay-apu')],['det',0,0.7,()=>S.P.get('systems/fadec/control-1/detent-text')],
    ['efis',1,0.32,()=>g('systems/electrical/bus/ac-1')>110],['yhyd',1,0.35,()=>g('systems/hydraulic/sources/yellow-elec/pump-operate')>0],['ptu',1,0.42,()=>g('systems/hydraulic/sources/ptu/ptu-loop-sound')>0],['bell',0,0.7,()=>g('controls/switches/emerCall')>0],
    ['v1',0,1,()=>F.onGround&&S.ias>=(S.X.fmgc.FMGCInternal.v1||999)&&F.thr>0.6]];
  void low;void t0;void v1;return X;
}
