// Airbus-Cockpit ↔ Spiel (16.0): Hebel, Autopilot-Bedienfeld (FCU), Flugregler-Anzeigen (FMA), Navigationsanzeige.
// Das Spiel fliegt (js/flight.js, Autopilot in main.js); hier wird in beide Richtungen abgeglichen. Dreht der Pilot am FCU, folgt der Autopilot – und umgekehrt.
import {drawND,terrain} from './ck_nd.js';
const D=Math.PI/180,FT=3.280839895,KT=1.943844,wrap=a=>((a%360)+360)%360,w180=a=>((a+540)%360)-180,clamp=(v,a,b)=>v<a?a:v>b?b:v;
export function koppeln(S,T){const {set,get,p,X}=S,FM=X.fmgc,I=FM.ITAF,ev=[],L={},Tx={};
  // die eigene Regelung der Vorlage ruht: das Spiel gibt Betriebsarten und Ziele vor
  for(const t of ['loopTimer','slowLoopTimer']){FM[t].stop();FM[t].start=()=>{};}
  for(const k of ['loop','slowLoop','updateFmaAp','revertBasicMode','takeoffGoAround','updateThrustMode','checkLnav','checkLoc','checkGs'])if(I[k])I[k]=()=>{};
  I.ap1Master=s=>ev.push(['ap',+s?1:0,1]);I.ap2Master=s=>ev.push(['ap',+s?1:0,2]);I.athrMaster=s=>ev.push(['athr',+s?1:0]);
  I.fd1Master=s=>{FM.Output.fd1.setBoolValue(+s?1:0);FM.fmaFd();};I.fd2Master=s=>{FM.Output.fd2.setBoolValue(+s?1:0);FM.fmaFd();};
  I.setLatMode=n=>ev.push(['lat',+n]);I.setVertMode=n=>ev.push(['vert',+n]);I.setLatArm=()=>{};I.toggleTrkFpa=()=>{};
  const nIn='it-autoflight/input/',nOut='it-autoflight/output/',nI='it-autoflight/internal/';
  const Z={hdg:null,alt:null,spd:null,vs:null,man:1,ap:0,pbrk:0,lat:'',vert:''};// eigene Wahl am FCU, solange der Autopilot aus ist
  // Wert, den beide Seiten ändern dürfen: hat der Pilot im Cockpit gestellt → apply, sonst Spielwert übernehmen
  const sy=(k,v,apply)=>{const c=p(k).v,n=typeof c==='number'?c:c===true?1:c?+c||0:0;if(L[k]!==undefined&&Math.abs(n-L[k])>1e-5){L[k]=n;const r=apply(n);if(r===false){set(k,typeof c==='boolean'?!!v:v);L[k]=+v;}return true;}
    if(Math.abs(n-v)>1e-5)set(k,typeof c==='boolean'?!!v:v);L[k]=+v;return false;};
  const text=(k,t,f)=>{if(Tx[k]!==t){Tx[k]=t;f(t);}};
  function vor(F,G,f){const A=G.ap,P=F.P,K=S.tas&&S.ias>40?S.tas/S.ias*1.0:1/KT;/* m/s je Knoten angezeigt */const gnd=F.onGround,Vm=F.vel.length();
    // ---- Hebel ----
    if(!Z.ini){Z.ini=1;Z.alt=Math.ceil((F.pos.y*FT+4500)/1000)*1000;Z.hdg=Math.round(f.hdg)||360;Z.spd=Math.round(P.Vref*KT*1.25);set(nIn+'alt',Z.alt);set(nIn+'hdg',Z.hdg);set(nIn+'kts',Z.spd);set('controls/autobrake/mode',0);}
    const auto=!!(A||G.athr),lv=F.reversing?0:auto?0.625:F.thr<0.008?0:Math.min(1,F.thr);
    for(const i of ['','[1]'])sy('controls/engines/engine'+i+'/throttle',lv,v=>{if(auto){if(v>0.62||v<0.6){T.toast('Schubhebel bewegt – Autothrust AUS',1600);if(G.athr)G.athr=null;F.thr=clamp(v,0,1);}}else F.thr=clamp(v,0,1);if(i==='')L['controls/engines/engine[1]/throttle']=undefined,set('controls/engines/engine[1]/throttle',v),L['controls/engines/engine[1]/throttle']=v;});
    {const g0=get('controls/gear/lever-cockpit');if(g0<=0||g0>=3)sy('controls/gear/lever-cockpit',F.gear?3:0,v=>{const d=v>1;if(d===!!F.gear)return;if(gnd||G.gearStuck)return false;T.key('KeyG');});}
    /* 17.12 (192, Luis: «die klappen klemmen»): Der Hebel ist «flaps» (0, .2, .4, .6, .8), «flaps-input» rechnet das Cockpit in jedem Schritt daraus neu – vorher stellte es die Klappen nach Taste V oder F sofort zurück */
    const FL=[0,.2,.4,.8];sy('controls/flight/flaps',FL[F.flaps|0]===.4&&Z.k3?.6:FL[F.flaps|0],v=>{Z.k3=v>.5&&v<.7;const n=v>=.7?3:v>=.3?2:v>=.1?1:0;if(n!==(F.flaps|0)){F.flaps=n;T.klick();}});
    sy('controls/gear/brake-parking',G.pbrk?1:0,v=>{G.pbrk=v>0.5;T.toast(G.pbrk?'Parkbremse gesetzt':'Parkbremse gelöst',1300);});
    sy('controls/flight/speedbrake',gnd?(F.spoiler?get('controls/flight/speedbrake'):G.sbrk||0):F.brake||F.apSb?1:G.sbrk||0,v=>{G.sbrk=v;});
    sy('controls/autobrake/mode',F.autobrake|0,v=>{F.autobrake=v|0;});
    set('engines/engine/reverser-pos-norm',F.reversing?1:0);set('engines/engine[1]/reverser-pos-norm',F.reversing?1:0);
    // ---- FCU ----
    const mode=A?A.mode||'HDG':'',inNav=mode==='ROUTE'||mode==='ANFLUG'||mode==='AUTOLAND'||mode==='ZIEL';
    const vk=v=>Math.round(v/K),spdT=A?(A.vT||A.spd):G.athr?G.athr.spd:null;
    if(spdT!=null)Z.spd=vk(Z.sel?(A?A.spd:G.athr.spd):spdT);
    sy(nIn+'kts',clamp(Z.spd,100,350),v=>{Z.spd=v;Z.sel=1;if(A){A.spd=v*K;A.max=false;}if(G.athr)G.athr.spd=v*K;});
    if(A&&A.hdg!=null)Z.hdg=Math.round(A.hdg)||360;
    sy(nIn+'hdg',Z.hdg,v=>{Z.hdg=v;Z.hT=S.t;if(A&&!inNav){A.hdg=v;A.nav=false;}});
    if(A&&!Z.aP&&!inNav)Z.alt=Math.round(A.alt*FT/100)*100;
    sy(nIn+'alt',Z.alt,v=>{Z.alt=v;Z.aP=1;if(A&&!inNav&&Math.abs(F.vel.y)>1.5){A.alt=v/FT;Z.aP=0;}});
    sy(nIn+'vs',A&&A.vs!=null?Math.round(A.vs*FT*0.6)*100:get(nIn+'vs'),v=>{if(A&&A.vs!=null)A.vs=v/FT/60;});
    for(let e;(e=ev.shift());){const[k,v]=e;
      if(k==='ap'){if(v&&!A){if(gnd){T.toast('Autopilot erst in der Luft');set(nIn+'ap'+e[2],0);}else{Z.ap=e[2];T.apEin();if(G.ap){if(Z.aP){G.ap.alt=Z.alt/FT;Z.aP=0;}}}}else if(!v&&A&&!(Z.ap===2&&e[2]===1&&get(nIn+'ap2')>0)){T.apAus();}else if(v&&A)Z.ap=e[2];}
      else if(k==='athr'){if(v){if(!A&&!gnd&&!G.athr){G.athr={spd:Math.max(P.Vref*1.1,Z.sel?Z.spd*K:Vm)};T.toast('Autothrust EIN – hält '+vk(G.athr.spd)+' kt',1800);}}else{if(G.athr){G.athr=null;T.toast('Autothrust AUS',1400);}else if(A)T.toast('Autothrust gehört zum Autopiloten: AP zuerst ausschalten',2200);}}
      else if(k==='lat'&&A){if(v===1)A.nav=true;else if(v===0||v===3){A.nav=false;A.hdg=v===3?f.hdg:Z.hdg;}else if(v===2)T.anflug();}
      else if(k==='vert'&&A){if(v===4){A.nav=inNav?false:A.nav;A.vs=null;A.alt=Z.alt/FT;Z.aP=0;}else if(v===8){A.nav=true;A.vs=null;A.alt=Z.alt/FT;Z.aP=0;}else if(v===1||v===5){A.vs=get(nIn+'vs')/FT/60||(F.vel.y>1||F.vel.y<-1?F.vel.y:0);A.alt=Z.alt/FT;Z.aP=0;if(inNav)A.nav=false;}else if(v===2)T.anflug();else if(v===0){A.vs=null;A.alt=F.pos.y;}}
      else if(!A&&(k==='lat'||k==='vert')&&!gnd&&v<9)T.toast('Zuerst den Autopiloten einschalten (AP1)',1800);}
    if(get('it-autoflight/input/spd-managed')>0&&Z.sel){Z.sel=0;}if(!Z.sel&&get('it-autoflight/input/spd-managed')<=0&&(A||G.athr)&&Z.spdM!==0){/* gezogen */Z.sel=1;}Z.spdM=get('it-autoflight/input/spd-managed');
    // ---- Anzeigen des Autopiloten ----
    const O=(k,v)=>{const q=p(nOut+k),c=typeof q.v==='boolean'?+q.v:q.v;if(c!==v){set(nOut+k,v);return true;}return false;};
    const on=A?1:0;let c=O('ap1',on&&Z.ap!==2?1:0);c=O('ap2',on&&Z.ap===2?1:0)||c;c=O('athr',auto||(!gnd||F.thr>0.5)&&G.athrArm?1:0)||c;
    if(c||Z.fI!==1){Z.fI=1;FM.fmaAp();FM.fmaAthr();FM.fmaFd();}if(!!get(nIn+'ap1')!==!!(on&&Z.ap!==2)){p(nIn+'ap1').v=on&&Z.ap!==2?1:0;}if(!!get(nIn+'ap2')!==!!(on&&Z.ap===2))p(nIn+'ap2').v=on&&Z.ap===2?1:0;p(nIn+'athr').v=auto?1:0;
    const agl=f.agl,tgt=(A?A.alt:Z.alt/FT),dA=tgt-F.pos.y;let lt='',vt='';
    if(gnd&&F.vel.length()<40&&F.thr<0.8&&!Z.to){lt='';vt='';}
    else if(gnd&&(F.thr>0.8||Z.to)&&!(mode==='AUTOLAND')){Z.to=F.thr>0.5||F.vel.length()>25?1:0;lt=G.path||G.wp?'':'';vt='T/O CLB';}
    else if(mode==='AUTOLAND'){lt=gnd?'ROLLOUT':'LOC';vt=gnd?'ROLLOUT':agl<16?'FLARE':'LAND';}
    else if(mode==='DURCHSTARTEN'){lt='T/O';vt='G/A CLB';}
    else{if(!gnd)Z.to=0;const g=G.apprG;if(mode==='ANFLUG'&&g&&(g.phase==='final'||g.phase==='if')){lt='LOC';vt=g.phase==='final'?'G/S':F.vel.y<-1.2?'DES':'ALT HLD';}
      else{lt=inNav||!A&&(G.wp||G.path||G.appr)&&!G.lesson?'LNAV':'HDG';const cap=Math.abs(dA)<Math.max(20,Math.abs(F.vel.y)*9);
        vt=!A&&agl<460&&F.vel.y>1.5&&!Z.air?'T/O CLB':A&&A.vs!=null&&!cap?'V/S':inNav?(F.vel.y>1.5?'CLB':F.vel.y<-1.5?'DES':'ALT HLD'):Math.abs(dA)<18?'ALT HLD':cap?'ALT CAP':dA>0?'SPD CLB':'SPD DES';}
      if(agl>460)Z.air=1;}
    if(gnd)Z.air=0;
    text('lat',lt,t=>I.updateLatText(t));text('vert',vt,t=>I.updateVertText(t));O('lat',lt==='LNAV'?1:lt==='LOC'?2:lt==='HDG'?0:lt?5:9);O('vert',{'ALT HLD':0,'V/S':1,'G/S':2,'ALT CAP':3,'SPD CLB':4,'SPD DES':4,'CLB':8,'DES':8,'FLARE':6,'LAND':6,'T/O CLB':7,'G/A CLB':7,'ROLLOUT':10}[vt]??9);
    O('thr-mode',/CLB/.test(vt)&&F.thr>0.72?2:/DES|FLARE/.test(vt)&&F.thr<0.06?1:0);
    text('arm',(mode==='ANFLUG'&&lt!=='LOC'?'L':'')+(mode==='ANFLUG'&&vt!=='G/S'?'G':''),t=>{I.updateLocArm(t.includes('L')?1:0);I.updateGsArm(t.includes('G')?1:0);});
    set(nI+'alt',Z.alt);set(nI+'alt-diff',Z.alt-F.pos.y*FT);set('it-autoflight/custom/show-hdg',!(A&&inNav)||S.t-(Z.hT||-99)<6);set('it-autoflight/custom/show-spd',!!Z.sel||!A);FM.Internal.altManaged&&FM.Internal.altManaged.setBoolValue(0);
    // Flugleitbalken: zu Kurs und Höhe
    {const err=w180((A?A.hdg??f.hdg:Z.hdg)-f.hdg),bT=A?f.roll:clamp(err*1.3,-25,25),vT=clamp(dA*0.09,-9,13),gT=A?f.gam:Z.to||vt==='T/O CLB'?12.5-f.alpha:Math.asin(clamp(vT/Math.max(60,Vm),-0.14,0.2))/D;set('it-autoflight/fd/roll-bar',clamp(bT-f.roll,-30,30));set('it-autoflight/fd/pitch-bar',clamp(gT-f.gam,-12,12));}
    // Geschwindigkeiten für PFD und FMGC
    const M=FM.FMGCInternal,vr=Math.round(P.Vr/K);if(gnd&&F.vel.length()<30||!Z.v){Z.v=1;M.v1=vr-3;M.vr=vr;M.v2=vr+6;M.v1set=M.vrset=M.v2set=1;set('FMGC/internal/v1-set',1);}
    M.crzFt=Math.max(Z.alt,10000);M.crzSet=1;
    // 16.22: FROM/TO im Bordcomputer (Seite INIT, z. B. LSZH/LSGG) setzt das Ziel; ATIS-Abruf der Vorlage gibt es hier nicht
    if(!Z.at){Z.at=1;for(const q of X.atsu&&X.atsu.ATISInstances||[])if(q&&!q.newStation)q.newStation=()=>{};}if(M.toFromSet&&M.arrApt&&M.arrApt!==Z.mz){Z.mz=M.arrApt;T.ziel(M.arrApt);if(G.ap)G.ap.nav=true;}
    // Landekurs und Gleitpfad
    const il=gnd&&F.vel.length()<30?null:T.ils(F);set('instrumentation/nav/in-range',!!il);set('instrumentation/nav/nav-loc',!!il);set('instrumentation/nav/has-gs',!!il);set('instrumentation/nav/gs-in-range',!!il);set('instrumentation/nav/signal-quality-norm',il?1:0);
    set('instrumentation/nav/heading-needle-deflection-norm',il?clamp(il.loc/2,-1,1):0);set('instrumentation/nav/gs-needle-deflection-norm',il?clamp(-il.gs/2,-1,1):0);if(il){set('instrumentation/nav/nav-distance',il.d);set('instrumentation/dme/indicated-distance-nm',il.d/1852);}
    const ls=mode==='ANFLUG'||mode==='AUTOLAND'||!A&&G.appr&&il&&il.d<18000;if(!!ls!==!!Z.ls){Z.ls=ls;set('modes/pfd/ILS1',ls?1:0);}
  }
  // ---- Navigationsanzeige ----
  const TR=[{},{}];let seqT=0;
  function route(G,F){const a=[];let act=-1;if(G.appr&&G.appr.pts){const q=G.appr.pts,i0=G.apprG?G.apprG.bi:0;for(let i=i0;i<q.length;i+=4)a.push({x:q[i].x,z:q[i].z});const e=q[q.length-1];a.push({x:e.x,z:e.z,n:(G.appr.A?G.appr.A.icao:'')+(G.appr.rwy||'')});act=a.length-1;}
    else if(G.path&&G.obj){const i0=G.ap&&G.ap.pi||0;for(let i=i0;i<G.path.length;i+=6)if(!G.path[i].brk)a.push({x:G.path[i].x,z:G.path[i].z});}
    else if(G.plan&&G.plan.length){G.plan.forEach((w,i)=>a.push({x:w.x,z:w.z,n:kurz(w.name,i)}));act=0;}else if(G.wp){a.push({x:G.wp.x,z:G.wp.z,n:kurz(G.wp.name,0)});act=0;}return{a,act};}
  const kurz=(n,i)=>n?n.replace(/[^A-Za-zÄÖÜäöü0-9]/g,'').toUpperCase().slice(0,5):'WP'+(i+1);
  function nd(x,side,F,G,f){const q=side?'[1]':'',m=get('instrumentation/efis'+q+'/mfd/pnl_mode-num'),rng=get('instrumentation/efis'+q+'/inputs/range-nm')||20;const R=route(G,F),il=T.ils(F);let wp=null;const r0=R.act>=0?R.a[R.act]:G.obj&&G.obj[G.oi]&&G.obj[G.oi].x!=null?{x:G.obj[G.oi].x,z:G.obj[G.oi].z,n:kurz(G.obj[G.oi].name||'',0)}:null;
    if(r0){const dx=r0.x-F.pos.x,dz=r0.z-F.pos.z,d=Math.hypot(dx,dz),gs=Math.max(60,f.gs);const t=f.h*60+f.min+d/gs/60;wp={n:r0.n||'WPT',brg:wrap(Math.atan2(dx,-dz)/D),dist:d/1852,eta:f.gs>30?String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0'):''};}
    let te=null;if(get('instrumentation/efis'+q+'/inputs/terr')>0||get('controls/instrumentation/terr-nd'+(side?'-r':'-l'))>0||G.ckTerr)te=terrain(TR[side],T.S,F.pos,rng,F.gear);
    drawND(x,T.S,{hdg:f.hdg,trk:f.trk,gs:f.gs*KT,tas:f.tas*KT,wd:f.wd,ws:f.ws*KT,range:rng,mode:m===3?'arc':m===4?'plan':'rose',pos:F.pos,route:R.a,act:R.act,wp,apts:T.apts(),traffic:T.verkehr(F),sel:Z.hdg,nav:G.ap?/ROUTE|ZIEL|ANFLUG|AUTOLAND/.test(G.ap.mode||''):!!(G.wp||G.path||G.appr),terr:te,msg:il&&G.appr?'ILS '+il.rwy:'',msgc:'#f04bd6'});}
  return{vor,nd,Z,L};
}
// ---------- Ablauf: vom kalten Flugzeug bis zur Landung (Checkliste mit Taste X, je Punkt: erledigt?, ausführen, zeigen) ----------
export function ablauf(S,K,T){const {set,get,X}=S,run=i=>S.run[i]===1,an=k=>get(k)>0.4,EL='controls/electrical/switches/',FU='controls/fuel/switches/',AP='controls/apu/',ohp='ohp';
  const ids=re=>{const o=[];for(const a of K.J.ani)if(a.l&&re.test(a.l))for(const i of a.o)if(i>0&&!o.includes(i))o.push(i);return o;};
  const pk=['pump-left-1','pump-left-2','pump-center-1','pump-center-2','pump-right-1','pump-right-2'],irs=[0,1,2].map(i=>'controls/adirs/ir'+(i?'['+i+']':'')+'/knob');
  const P=(t,ok,tun,re,b)=>({t,ok,tun,re,b});
  const KALT=[P('Parkbremse gesetzt',G=>!!G.pbrk||an('controls/gear/brake-parking'),()=>set('controls/gear/brake-parking',1),/^Parkbremse/,'ped'),
    P('BAT 1 und BAT 2 EIN',()=>an(EL+'bat-1')&&an(EL+'bat-2'),()=>{set(EL+'bat-1',1);set(EL+'bat-2',1);},/^BAT [12]:/,ohp),
    P('ADIRS 1, 2, 3 auf NAV',()=>irs.every(k=>get(k)===1),()=>{for(let i=0;i<3;i++){set(irs[i],1);X.systems.ADIRSControlPanel.irModeSw(i,1);X.systems.ADIRS.ADIRunits[i].instAlign();}},/^Trägheitsnavigation/,ohp),
    P('APU MASTER EIN',()=>an(AP+'master'),()=>set(AP+'master',1),/^APU MASTER/,ohp),
    P('APU START – warten bis AVAIL',()=>get('engines/engine[2]/n1')>94,()=>{if(!an(AP+'master'))return T.toast('Zuerst APU MASTER',1500);X.systems.APUController.APU.startCommand();},/^APU START/,ohp),
    P('APU BLEED EIN',()=>an('controls/pneumatics/switches/apu'),()=>set('controls/pneumatics/switches/apu',1),/^APU BLEED/,ohp),
    P('Treibstoffpumpen EIN (alle 6)',()=>pk.every(k=>an(FU+k)),()=>{for(const k of pk)set(FU+k,1);},/^Treibstoffpumpe/,ohp),
    P('Positionslichter und BEACON EIN',()=>an('controls/switches/beacon')&&an('controls/lighting/nav-lights-switch'),()=>{set('controls/switches/beacon',1);set('controls/lighting/nav-lights-switch',1);},/BEACON|^Positionslichter/,ohp),
    P('Anschnallzeichen EIN',()=>get('controls/switches/seatbelt-sign')>0.9,()=>set('controls/switches/seatbelt-sign',1),/^Anschnallzeichen/,ohp),
    P('ENG MODE auf IGN/START',()=>get('controls/ignition/start-sw')===2||run(0)&&run(1),()=>set('controls/ignition/start-sw',2),/^ENG MODE/,'ped'),
    P('ENG 2 MASTER EIN – warten bis Leerlauf',()=>run(1),()=>{if(S.apu<90)T.toast('Zum Anlassen braucht es Druckluft der APU (AVAIL)',2200);set('controls/engines/engine[1]/cutoff-switch',0);},/^ENG 2 MASTER/,'ped'),
    P('ENG 1 MASTER EIN – warten bis Leerlauf',()=>run(0),()=>{set('controls/engines/engine/cutoff-switch',0);},/^ENG 1 MASTER/,'ped')];
  const NACH=[P('ENG MODE auf NORM',()=>get('controls/ignition/start-sw')===1,()=>set('controls/ignition/start-sw',1),/^ENG MODE/,'ped'),
    P('APU BLEED AUS, APU MASTER AUS',()=>!an('controls/pneumatics/switches/apu')&&!an(AP+'master'),()=>{set('controls/pneumatics/switches/apu',0);set(AP+'master',0);},/^APU (BLEED|MASTER)/,ohp)];
  const START=[P('Klappen 1 bis 2',(G,F)=>F.flaps>=1&&F.flaps<=2,(G,F)=>{F.flaps=1;},/^Klappenhebel/,'ped'),
    P('Spoiler scharf (GND SPLRS ARMED)',()=>an('controls/flight/speedbrake-arm'),()=>{set('controls/flight/speedbrake',0);set('controls/flight/speedbrake-arm',1);},/^Spoiler/,'ped'),
    P('Autobrake MAX',(G,F)=>F.autobrake===3,(G,F)=>{F.autobrake=3;},/^Autobrake MAX/,'ecam'),
    P('Landescheinwerfer und STROBE EIN',()=>get('controls/switches/landing-lights-l')>0.9&&get('controls/switches/strobe')>0.9,()=>{set('controls/switches/landing-lights-l',1);set('controls/switches/landing-lights-r',1);set('controls/switches/strobe',1);},/^(Landeschein|Blitzl)/,ohp),
    P('Höhe am FCU wählen',()=>!!S.koppel.Z.aP,null,/^ALT:/,'fcu'),
    P('T.O CONFIG drücken',()=>{if(get('ECAM/to-config-test')>0)S.toC=1;return S.toC>0;},()=>{S.toC=1;set('ECAM/to-config-test',1);setTimeout(()=>set('ECAM/to-config-test',0),2500);},/^T\.O CONFIG/,'ped'),
    P('Parkbremse lösen',G=>!G.pbrk,()=>set('controls/gear/brake-parking',0),/^Parkbremse/,'ped')];
  const STEIG=[P('Fahrwerk EIN',(G,F)=>!F.gear,(G,F)=>{if(F.gear)T.key('KeyG');},/^Fahrwerkhebel/,'ecam'),
    P('Autopilot EIN (AP1)',G=>!!G.ap,()=>T.apEin(),/^AP1/,'fcu'),
    P('Klappen EIN',(G,F)=>F.flaps===0,(G,F)=>{F.flaps=0;},/^Klappenhebel/,'ped'),
    P('Spoiler nicht mehr scharf',()=>!an('controls/flight/speedbrake-arm'),()=>set('controls/flight/speedbrake-arm',0),/^Spoiler/,'ped'),
    P('Landescheinwerfer EINGEFAHREN (über 10 000 ft)',(G,F)=>F.pos.y<3048||get('controls/switches/landing-lights-l')<0.4,()=>{set('controls/switches/landing-lights-l',0);set('controls/switches/landing-lights-r',0);},/^Landeschein/,ohp)];
  const LAND=[P('QNH eingestellt',()=>Math.abs(get('instrumentation/altimeter/setting-inhg')*33.8639-S.qnh)<1.2,()=>set('instrumentation/altimeter/setting-inhg',Math.round(S.qnh/33.8639*100)/100),/^Luftdruck/,'fcu'),
    P('Anschnallzeichen EIN',()=>get('controls/switches/seatbelt-sign')>0.9,()=>set('controls/switches/seatbelt-sign',1),/^Anschnallzeichen/,ohp),
    P('Autobrake LO oder MED',(G,F)=>F.autobrake===1||F.autobrake===2,(G,F)=>{F.autobrake=2;},/^Autobrake (LO|MED)/,'ecam'),
    P('Spoiler scharf',()=>an('controls/flight/speedbrake-arm'),()=>{set('controls/flight/speedbrake',0);set('controls/flight/speedbrake-arm',1);},/^Spoiler/,'ped'),
    P('Landescheinwerfer EIN',()=>get('controls/switches/landing-lights-l')>0.9,()=>{set('controls/switches/landing-lights-l',1);set('controls/switches/landing-lights-r',1);},/^Landeschein/,ohp),
    P('Fahrwerk AUS',(G,F)=>F.gear&&F.gearPos>0.98,(G,F)=>{if(!F.gear)T.key('KeyG');},/^Fahrwerkhebel/,'ecam'),
    P('Klappen FULL',(G,F)=>F.flaps>=3,(G,F)=>{F.flaps=3;},/^Klappenhebel/,'ped')];
  // ---------- Pannen: echte Fehler in den Bordsystemen. Der ECAM zeigt Meldung und Massnahmen, hier dieselben Schritte auf Deutsch ----------
  const FL='systems/failures/',fb=i=>'controls/engines/engine'+(i?'[1]':'')+'/',HY='controls/hydraulic/switches/',PN='controls/pneumatics/switches/';
  const brand=i=>{const w=i?'right':'left',m=i+1;return{id:'feuer'+m,n:`Triebwerkbrand ${m}`,t:`Feuer im Triebwerk ${m}! Abstellen, absperren, löschen.`,go:()=>set(FL+`fire/engine-${w}-fire`,1),weg:()=>get(`systems/fire/engine${m}/warning-active`)<1&&S.t-S.pan.t>3,
    L:[P(`ENG ${m} MASTER AUS`,()=>get(fb(i)+'cutoff-switch')>0.5,()=>set(fb(i)+'cutoff-switch',1),new RegExp(`^ENG ${m} MASTER`),'ped'),P(`ENG ${m} FIRE drücken (Schutzklappe öffnen)`,()=>an(fb(i)+'fire-btn'),()=>{set('controls/engines/engine'+(i?'[1]':'')+'/fire-btn-cover',1);set(fb(i)+'fire-btn',1);},new RegExp(`ENG ${m} FIRE`),ohp),
      P(`AGENT 1 auslösen (10 s nach FIRE)`,()=>get(fb(i)+'agent1-btn')>0,()=>loesch(i),new RegExp(`Löschflasche 1 für Triebwerk ${m}`),ohp),P('Feuer aus',()=>{const w=get(`systems/fire/engine${m}/warning-active`)>0;if(w)S.pan.w=1;return S.pan.w&&!w;},null,/^Master Warning/,'flug')]};};
  const loesch=i=>{set(fb(i)+'agent1-btn',1);};
  const PAN=[brand(0),brand(1),
    {id:'gen1',n:'Generator 1 ausgefallen',t:'GEN 1 FAULT: zurückstellen, sonst die APU als Ersatz starten.',go:()=>set(FL+'electrical/gen-1',1),L:[P('GEN 1 AUS',()=>S.pan.a||(S.pan.a=!an(EL+'gen-1')),()=>set(EL+'gen-1',0),/^GEN 1:/,ohp),P('APU MASTER EIN',()=>an(AP+'master'),()=>set(AP+'master',1),/^APU MASTER/,ohp),P('APU START – bis AVAIL',()=>S.apu>94,()=>X.systems.APUController.APU.startCommand(),/^APU START/,ohp),P('APU GEN EIN',()=>an(EL+'apu')&&S.apu>94,()=>set(EL+'apu',1),/^APU GEN/,ohp)]},
    {id:'strom',n:'Beide Generatoren ausgefallen',t:'Stromausfall! Die Notturbine (RAT) versorgt nur das Nötigste. Generatoren zurückstellen.',luft:1,go:()=>{set(FL+'electrical/gen-1',1);set(FL+'electrical/gen-2',1);},L:[P('RAT ausgefahren (Notstrom)',()=>get('systems/electrical/bus/ac-ess')>100||S.apu>94,()=>set(EL+'emer-elec-man-on',1),/^Notpropeller \(RAT\) mit/,ohp),P('GEN 1 und GEN 2 AUS',()=>{if(!S.pan.a&&!an(EL+'gen-1')&&!an(EL+'gen-2')){S.pan.a=1;set(FL+'electrical/gen-1',0);set(FL+'electrical/gen-2',0);}return S.pan.a;},()=>{set(EL+'gen-1',0);set(EL+'gen-2',0);},/^GEN [12]:/,ohp),P('GEN 1 und GEN 2 EIN – Strom wieder da',()=>{return S.pan.a&&an(EL+'gen-1')&&get('systems/electrical/bus/ac-1')>100&&get('systems/electrical/bus/ac-2')>100;},()=>{set(EL+'gen-1',1);set(EL+'gen-2',1);},/^GEN [12]:/,ohp)]},
    {id:'hydg',n:'Leck in der grünen Hydraulik',t:'Grüne Hydraulik verliert Öl: Pumpe und PTU abschalten.',go:()=>set(FL+'hydraulic/green-leak',1),L:[P('PTU AUS',()=>!an(HY+'ptu'),()=>set(HY+'ptu',0),/^PTU:/,ohp),P('Hydraulikpumpe Triebwerk 1 AUS',()=>!an(HY+'green-edp'),()=>set(HY+'green-edp',0),/^Hydraulik grün/,ohp)]},
    {id:'pumpe',n:'Beide linken Treibstoffpumpen ausgefallen',t:'Treibstoffpumpen links ausgefallen: Querleitung öffnen.',go:()=>{set(FL+'fuel/left-tank-pump-1',1);set(FL+'fuel/left-tank-pump-2',1);},L:[P('X FEED EIN',()=>an(FU+'crossfeed'),()=>set(FU+'crossfeed',1),/^X FEED/,ohp),P('Pumpen links 1 und 2 AUS',()=>!an(FU+'pump-left-1')&&!an(FU+'pump-left-2'),()=>{set(FU+'pump-left-1',0);set(FU+'pump-left-2',0);},/^Treibstoffpumpe links/,ohp)]},
    {id:'elac',n:'Rechner ELAC 1 ausgefallen',t:'ELAC 1 (Quer- und Höhenruder) reagiert nicht: aus- und wieder einschalten.',go:()=>set(FL+'fctl/elac1',1),L:[P('ELAC 1 AUS',()=>S.pan.a||(S.pan.a=!an('controls/fctl/switches/elac1')),()=>set('controls/fctl/switches/elac1',0),/^ELAC 1/,ohp),P('ELAC 1 EIN',()=>S.pan.a&&an('controls/fctl/switches/elac1'),()=>{set(FL+'fctl/elac1',0);set('controls/fctl/switches/elac1',1);},/^ELAC 1/,ohp)],nach:()=>set(FL+'fctl/elac1',0)},
    {id:'aus2',n:'Triebwerk 2 ausgegangen',t:'Flammabriss in Triebwerk 2: im Flug wieder anlassen.',luft:1,go:()=>{S.flam[1]=1;},L:[P('ENG MODE auf IGN/START',()=>S.pan.b||(S.pan.b=get('controls/ignition/start-sw')===2),()=>set('controls/ignition/start-sw',2),/^ENG MODE/,'ped'),P('ENG 2 MASTER AUS',()=>{if(get(fb(1)+'cutoff-switch')>0.5){S.pan.a=1;S.flam[1]=0;}return S.pan.a;},()=>set(fb(1)+'cutoff-switch',1),/^ENG 2 MASTER/,'ped'),P('ENG 2 MASTER EIN – warten bis Leerlauf',()=>S.pan.a&&run(1),()=>set(fb(1)+'cutoff-switch',0),/^ENG 2 MASTER/,'ped'),P('ENG MODE auf NORM',()=>S.pan.b&&run(1)&&get('controls/ignition/start-sw')===1,()=>set('controls/ignition/start-sw',1),/^ENG MODE/,'ped')]}];
  // 16.22: nur Pannen, die sich im jetzigen Zustand auch lösen lassen (z. B. kein Generatorausfall an einem stehenden Triebwerk)
  const geht=q=>{const m=/^(feuer|aus)(\d)$/.exec(q.id);return m?run(+m[2]-1)&&run(2-m[2]):run(0)&&run(1);};
  function panne(id,G){const L=PAN.filter(q=>geht(q)&&(!q.luft||!G.F.onGround)&&(!id||q.id===id)&&!(S.panA||[]).includes(q.id));if(!L.length||S.pan)return null;const q=L[Math.floor(Math.random()*L.length)];(S.panA||(S.panA=[])).push(q.id);S.pan={id:q.id,n:q.n,L:q.L,t:S.t,q};q.go();return q;}
  function pannenTick(G,F){const p=S.pan;if(!p||S.t-p.t<4)return null;if(p.L.every(q=>q.ok(G,F))){if(p.q.nach)p.q.nach();S.pan=null;return{n:p.n,s:Math.round(S.t-p.t)};}return null;}
  return{LI:{KALT,NACH,START,STEIG,LAND},PAN,panne,pannenTick,liste(G,F){const agl=S.agl||0;let L,n;if(S.pan&&S.pan.L){L=S.pan.L;n=S.pan.n;}else if(F.cold&&!F.cold.ok){L=KALT;n='Kaltstart';}else if(F.onGround){L=(get('controls/ignition/start-sw')!==1||an(AP+'master')&&F.cold?NACH:[]).concat(START);n='Vor dem Start';}else if(F.vel.y>-1.5&&!G.appr&&(agl<3500||F.flaps||F.gear)&&!(G.lt)){L=STEIG;n='Nach dem Start';}else{L=LAND;n='Anflug und Landung';}
      return{n,L:L.map((q,i)=>({txt:q.t,ok:!!q.ok(G,F),id:q.tun?String(i+1):null,q}))};},ids};
}
