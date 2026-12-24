// A320-Familie (16.0): verbindet die übersetzten Bordsysteme (js/ck/a320sys.js, a320nas.js) mit dem Spiel.
// Zuerst werden Luftdaten, Lage und Fahrwerk eingespeist, dann laufen Triebwerke, APU und Tanks, dann die Regler (JSBSim, 15 Hz) und die Programme (Nasal).
import {createProps,createRT,SYS} from './nasalrt.js';
import {createFpl} from './ckfpl.js';
const D=Math.PI/180,FT=3.280839895,KT=1.943844,LB=2.20462262;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>((a%360)+360)%360;
const seek=(v,t,up,dn)=>v<t?Math.min(t,v+up):Math.max(t,v-dn);
export const STEP=1/15;
export function createA320({sys,boot,svg,airports,tip,dbg}){
  const P=createProps(),R=createRT(P,{dbg,tip,svg:p=>svg[p.replace(/^Aircraft\/A320-family\/Models\/Instruments\//,'')]});
  for(const k in sys.INI)P.node(k).v=sys.INI[k];
  const n=sys.PN.map(k=>P.node(k));for(const q of n)if(q.v===undefined)q.v=0;
  const CH=sys.make(n,Array.from({length:sys.NS},()=>({})),SYS);
  const fp=createFpl(P,airports);Object.assign(R.fn,fp.fn);R.fn.geo=fp.geo;
  const N={},p=k=>N[k]||(N[k]=P.node(k)),set=(k,v)=>{const q=p(k);if(q.L)q.set(v);else q.v=v;},get=k=>{const v=p(k).v;return typeof v==='number'?v:v===true?1:v?+v||0:0;};
  set('sim/version/flightgear','2099.1.1');set('sim/minimum-fg-version','2020.3.0');set('controls/adirs/skip',1);set('systems/acconfig/options/adirs-skip',1);set('systems/acconfig/options/weight-kgs',1);set('systems/acconfig/options/welcome-skip',1);
  set('options/system/weight-kgs',1);set('options/hide-canvas-outside',0);set('sim/current-view/internal',1);set('sim/time/elapsed-sec',0);
  for(const i of ['','[1]','[2]']){set('gear/gear'+i+'/wow',true);set('gear/gear'+i+'/position-norm',1);}
  const J='fdm/jsbsim/';
  const S={P,R,X:{},p,set,get,t:0,acc:0,fr:0,run:[0,0],flam:[0,0],n1:[0,0],n2:[0,0],egt:[15,15],ff:[0,0],apu:0,apuE:15,tank:[0,0,0,0,0,300,300,100],qnh:1013.25,F:null,rat:0};
  P.listen(J+'propulsion/set-running',q=>{const i=+q.v;if(i===2){S.apu=100;S.apuE=380;}else if(i===0||i===1){S.run[i]=1;S.n1[i]=20.1;S.n2[i]=70.2;S.egt[i]=430;S.hold=8;S.tank[5+i]=300;}});
  for(const i of [0,1])P.listen(J+'propulsion/engine'+(i?'[1]':'')+'/n2',q=>{if(q.v===0.1){S.run[i]=0;S.n1[i]=S.n2[i]=0.1;}});
  const fns=boot(R.fn,R.RT,S.X);set('systems/acconfig/options/weight-kgs',1);set('options/system/weight-kgs',1);
  // Tanks: 0 links aussen, 1 links innen, 2 Mitte, 3 rechts innen, 4 rechts aussen (kg); 5–7 Leitungen (lb)
  const CAP=[688,5435,6476,5435,688];
  S.fuel=kg=>{const t=S.tank,o=Math.min(CAP[0],kg*0.12);t[0]=t[4]=o;let r=kg-2*o;const i=Math.min(CAP[1],r/2);t[1]=t[3]=i;t[2]=Math.max(0,Math.min(CAP[2],r-2*i));};
  S.fuel(8000);
  // ---------- Luftdaten, Lage, Fahrwerk ----------
  function feed(f){const alt=f.alt*FT,rho=Math.pow(Math.max(0.1,1-2.25577e-5*f.alt),4.2559),T=f.tempC,a=Math.sqrt(1.4*287.05*(T+273.15)),mach=f.tas/a,ias=f.tas*Math.sqrt(rho)*KT*(1+0.02*mach*mach);S.ias=ias;S.tas=f.tas;
    const std=(1-Math.pow(1-6.8755856e-6*alt,5.2558797))*29.92126,stat=S.qnh/33.8639-std,pt=stat*Math.pow(1+0.2*mach*mach,3.5);
    set('position/altitude-ft',alt);set('position/altitude-agl-ft',f.agl*FT);set('position/gear-agl-ft',f.agl*FT);set('position/gear-agl-m',f.agl);set('position/ground-elev-ft',alt-f.agl*FT);set('position/latitude-deg',f.lat);set('position/longitude-deg',f.lon);
    set('velocities/airspeed-kt',ias);set('velocities/groundspeed-kt',f.gs*KT);set('velocities/mach',mach);set('velocities/vertical-speed-fps',f.vs*FT);set('velocities/speed-east-fps',f.ve*FT);set('velocities/speed-north-fps',f.vn*FT);
    set('orientation/heading-deg',f.hdg);set('orientation/heading-magnetic-deg',f.hdg);set('orientation/track-deg',f.gs>1?f.trk:f.hdg);set('orientation/track-magnetic-deg',f.gs>1?f.trk:f.hdg);set('orientation/pitch-deg',f.pitch);set('orientation/roll-deg',f.roll);set('orientation/roll-rate-degps',f.p/D);set('orientation/pitch-rate-degps',f.q/D);set('orientation/yaw-rate-degps',f.r/D);set('orientation/side-slip-deg',f.beta);set('orientation/alpha-deg',f.alpha);
    set('accelerations/pilot-g',f.g);for(const q of ['','[1]']){set('instrumentation/radar-altimeter'+q+'/radar-altitude-ft',f.agl*FT);set('instrumentation/radar-altimeter'+q+'/radar-altitude-ft-corrected',f.agl*FT);set('engines/engine'+q+'/oil-qt-actual',16.4);}set(J+'accelerations/wdot-ft_sec2',0);set('controls/gear/steering',f.rud);set('accelerations/pilot-gdamped',f.g);set('environment/temperature-degc',T);set('environment/wind-from-heading-deg',f.wd);set('environment/wind-speed-kt',f.ws*KT);set('environment/pressure-sea-level-inhg',S.qnh/33.8639);set('environment/magnetic-variation-deg',0);
    set(J+'aero/alpha-deg',f.alpha);set(J+'aero/beta-deg',f.beta);set(J+'aero/beta-rad',f.beta*D);set(J+'aero/qbar-psf',0.5*1.225*rho*f.tas*f.tas*0.0208854);set(J+'velocities/mach',mach);set(J+'velocities/vc-kts',ias);set(J+'velocities/p-rad_sec',f.p);set(J+'velocities/q-rad_sec',f.q);set(J+'velocities/r-rad_sec',f.r);set(J+'velocities/r-aero-rad_sec',f.r);set(J+'velocities/u-fps',f.tas*FT);set(J+'velocities/v-fps',f.tas*Math.sin(f.beta*D)*FT);set(J+'velocities/v-north-fps',f.vn*FT);set(J+'velocities/v-east-fps',f.ve*FT);
    set(J+'attitude/theta-rad',f.pitch*D);set(J+'attitude/pitch-rad',f.pitch*D);set(J+'attitude/phi-rad',f.roll*D);set(J+'attitude/roll-rad',f.roll*D);set(J+'accelerations/Ny',f.ny||0);set(J+'atmosphere/density-altitude',alt);set(J+'propulsion/tat-c',T+0.2*mach*mach*(T+273.15));set(J+'inertia/weight-lbs',f.kg*LB);set(J+'inertia/cg-x-in',S.cg||0);set(J+'inertia/empty-weight-lbs',f.kg*LB*0.62);
    for(const i of ['','[1]','[2]']){set('systems/pitot'+i+'/measured-total-pressure-inhg',pt);set('systems/static'+i+'/pressure-inhg',stat);}
    for(let i=0;i<7;i++){const q=i?'['+i+']':'';const s=get('instrumentation/altimeter'+q+'/setting-inhg')||29.92;set('instrumentation/altimeter'+q+'/pressure-alt-ft',alt+(29.9213-S.qnh/33.8639)*925);set('instrumentation/altimeter'+q+'/indicated-altitude-ft',alt+(s-S.qnh/33.8639)*925);set('instrumentation/altimeter'+q+'/setting-hpa',s*33.8639);set('instrumentation/altimeter'+q+'/mode-c-alt-ft',Math.round((alt+(29.9213-S.qnh/33.8639)*925)/100)*100);set('instrumentation/altimeter'+q+'/mode-s-alt-ft',Math.round((alt+(29.9213-S.qnh/33.8639)*925)/10)*10);}
    set('instrumentation/airspeed-indicator/indicated-speed-kt',ias);set('instrumentation/airspeed-indicator/indicated-mach',mach);set('instrumentation/slip-skid-ball/indicated-slip-skid',clamp((f.ny||0)*10,-10,10));
    const w=[f.wow&&!f.noseUp,f.wow,f.wow];['','[1]','[2]'].forEach((q,i)=>{const g='gear/gear'+q;if(p(g+'/wow').v!==!!w[i])set(g+'/wow',!!w[i]);set(g+'/position-norm',f.gear);set(g+'/compression-norm',w[i]?0.6:0);set(g+'/rollspeed-ms',w[i]?f.gs:0);set(J+'gear/unit'+q+'/WOW',w[i]?1:0);});
    set('controls/flight/aileron',f.ail);set('controls/flight/elevator',-f.elev);set('controls/flight/rudder',f.rud);set('controls/gear/brake-left',f.brake);set('controls/gear/brake-right',f.brake);
    set('sim/time/utc/hour',f.h);set('sim/time/utc/minute',f.min);set('sim/time/utc/second',f.sec);set('sim/time/utc/day',f.day||24);set('sim/time/utc/month',f.mon||12);set('sim/time/utc/year',f.year||2026);{const z=q=>String(q).padStart(2,'0');set('instrumentation/clock/indicated-string',z(f.h)+':'+z(f.min)+':'+z(f.sec));set('sim/time/utc/day-seconds',f.h*3600+f.min*60+f.sec);}set('rendering/scene/diffuse/red',f.licht??1);set('sim/frame-rate',60);}
  // ---------- Triebwerke (LEAP-1A26), APU, Tanks ----------
  function plant(dt,f){if(S.hold>0)S.hold--;
    for(let i=0;i<2;i++){const q=i?'[1]':'',st=get('systems/ignition/starter-jsb-'+(i+1))>0,cut=get('systems/ignition/cutoff-jsb-'+(i+1))>0,fire=S.tank[5+i]>1;let a=S.n1[i],b=S.n2[i],e=S.egt[i];const wind=clamp(f.tas/250,0,1);if(cut)S.flam[i]=0;
      if(S.run[i]){if((cut&&!(S.hold>0))||!fire||f.fail&&f.fail[i]||S.flam[i])S.run[i]=0;const th=clamp(f.eng[i],0,1),t1=20.1+81*Math.pow(th,0.62);a=seek(a,t1,dt*28,dt*28);const t2=70.2+(a-20.1)*0.38;b=seek(b,t2,dt*14,dt*14);const te=430+330*Math.pow(clamp((a-20)/81,0,1),1.5);e+=(te-e)*Math.min(1,dt*0.7);S.ff[i]=(330+2600*Math.pow(clamp((a-20)/81,0,1.1),1.7))*Math.pow(Math.max(0.2,1-f.alt/14000),0.8);}
      else if((st&&b>14||f.tas>90&&get('controls/ignition/start-sw')===2&&b>5)&&!cut&&fire&&!(f.fail&&f.fail[i])&&!S.flam[i]){b=seek(b,70.4,dt*(b<45?1.9:3.4),dt*4);a=seek(a,20.1*clamp((b-15)/55,0,1),dt*1.6,dt*4);const te=b<48?120+(b-14)*15:630-(b-48)*8;e+=(te-e)*Math.min(1,dt*0.9);S.ff[i]=140+(b-14)*4;if(b>69.8&&a>19.6)S.run[i]=1;}
      else if(st){b=seek(b,30,dt*1.7,dt*3);a=seek(a,4,dt*0.35,dt*3);e+=(25-e)*Math.min(1,dt*0.05);S.ff[i]=0;}
      else{b=seek(b,wind*14,dt*2,dt*(1.2+b*0.09));a=seek(a,wind*18,dt*2,dt*(0.8+a*0.09));e+=(f.tempC+(b>5?60:0)-e)*Math.min(1,dt*0.035);S.ff[i]=0;}
      S.n1[i]=a;S.n2[i]=b;S.egt[i]=e;const E='engines/engine'+q,K=J+'propulsion/engine'+q;set(E+'/n1',a);set(E+'/n2',b);set(E+'/egt-degf',e*1.8+32);set(E+'/egt-degc',e);set(E+'/fuel-flow_pph',S.ff[i]*LB);set(E+'/oil-pressure-psi',b>5?20+b*0.45:0);set(E+'/running',S.run[i]);set(E+'/cranking',st&&!S.run[i]?1:0);
      p(K+'/n1').v=a;p(K+'/n2').v=b;set(K+'/IdleThrust',900);set(K+'/thrust-lbs',f.eng[i]*27000*S.run[i]);S.used=S.used||[0,0];S.used[i]+=S.ff[i]*LB*dt/3600;set(K+'/fuel-used-lbs',S.used[i]);S.tank[5+i]=Math.max(0,S.tank[5+i]-S.ff[i]*LB*dt/3600);}
    // APU APS3200: Anlasser bis 55 %, dann Selbstlauf auf 100 %
    {const st=get('controls/engines/engine[2]/starter')>0,cut=get('controls/engines/engine[2]/cutoff')>0,ok=S.tank[7]>1;const fast=get('systems/acconfig/autoconfig-running')>0;let a=S.apu;if(!cut&&ok&&(a>4.5||fast)){a=seek(a,100,dt*(fast?60:a<30?3.2:a<60?4:6),0);S.apuE+=((a<60?640:a<98?520:380)-S.apuE)*Math.min(1,dt*0.8);}else if(st&&cut){a=seek(a,6,dt*1.6,0);}else{a=seek(a,0,0,dt*(2+a*0.05));S.apuE+=(f.tempC-S.apuE)*Math.min(1,dt*0.03);}
      S.apu=a;set('engines/engine[2]/n1',a);set(J+'propulsion/engine[2]/n1',a);set('engines/engine[2]/egt-degf',S.apuE*1.8+32);set('engines/engine[2]/egt-degc',S.apuE);set('systems/apu/egt-degC',S.apuE);set('engines/engine[2]/running',a>50?1:0);if(a>50)S.tank[7]=Math.max(0,S.tank[7]-0.06*dt);}
    // Tanks: Pumpen und Ventile rechnet das Treibstoffsystem (Flüsse in lb/s)
    const t=S.tank;for(let i=0;i<8;i++){const q=J+'propulsion/tank'+(i?'['+i+']':''),fl=get(q+'/external-flow-rate-pps');if(i<5)t[i]=clamp(t[i]+fl*dt/LB,0,CAP[i]);else t[i]=clamp(t[i]+fl*dt,0,i===7?100:300);}
    // Gesamtmenge = Treibstoff des Spiels
    if(f.fuel!=null){const s=t[0]+t[1]+t[2]+t[3]+t[4],d=(f.fuel-s)/2;if(Math.abs(d)>400)S.fuel(f.fuel);else for(const i of [1,3])t[i]=clamp(t[i]+d,0,CAP[i]);}
    let sum=0;for(let i=0;i<8;i++){const q=i?'['+i+']':'',C='consumables/fuel/tank'+q,kg=i<5?t[i]:t[i]/LB,cap=i<5?CAP[i]:136;set(J+'propulsion/tank'+q+'/contents-lbs',kg*LB);set(J+'propulsion/tank'+q+'/pct-full',kg/cap*100);set(C+'/level-kg',kg);set(C+'/level-lbs',kg*LB);set(C+'/level-gal_us',kg*LB/6.7);set(C+'/capacity-gal_us',cap*LB/6.7);set(C+'/level-norm',kg/cap);set(C+'/unusable-gal_us',0);set(C+'/temperature_degC',12);if(i<5)sum+=kg;}
    set('consumables/fuel/total-fuel-lbs',sum*LB);set('consumables/fuel/total-fuel-kg',sum);
    set('systems/hydraulic/blue-qty-input',7.5);set('systems/hydraulic/green-qty-input',14.8);set('systems/hydraulic/yellow-qty-input',12.6);}
  S.feed=feed;
  S.step=f=>{S.fr++;S.t+=STEP;set('sim/time/elapsed-sec',S.t);set(J+'simulation/channel-dt',STEP);feed(f);plant(STEP,f);for(const[e,g]of CH)if(S.fr%e===0)g(STEP*e);P.poll();R.tick(STEP);if(S.nach)S.nach(f);};
  S.start=f=>{feed(f);set('sim/signals/fdm-initialized',1);S.ini=1;};
  // Zustände: 'kalt' (alles aus), 'bereit' (APU läuft, vor dem Anlassen), 'rollen' (Triebwerke laufen), 'start' (startbereit), 'flug'
  S.zustand=(z,f,max=1500)=>{const A=S.X.acconfig;set('systems/acconfig/mismatch-reason','XX');if(z==='kalt')A.colddark();else if(z==='bereit')A.beforestart();else if(z==='rollen')A.taxi();else A.takeoff();let i=0;for(;i<max;i++){S.step(f);if(i>30&&!get('systems/acconfig/autoconfig-running'))break;}return i;};
  S.fns=fns;return S;
}
