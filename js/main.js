// SWISS SKY (früher Alpenflug) – Hauptprogramm
import {shaderKurz} from './shaderkurz.js';
import {dataStart} from './dataload.js';
import {HSUN} from './osmhouses.js';
import * as THREE from 'three';
import {buildGrid,makeSampler,AIRPORTS,APM,ICAOS,TOWNS,PEAKS,LAKES,HALF,N1,WORLD,toLocal,fromLocal,toXZ,AREA_ID,AREA_NAME,MAIN_AP,GEO,oldXZ} from './worldgen.js';
const ZS=true;// eine grosse Karte (früher: zs oder bo)
const EWZ=24,EWC=48;const ewIds=()=>[...(save.edelweiss||[]),...(save.edelweissBO||[]).map(i=>i+EWZ),...(save.edelweissCH||[]).map(i=>i+EWC)];
document.querySelectorAll('.lsub').forEach(e=>e.textContent='Flugsimulator · '+AREA_NAME);
import {buildWorld} from './world3d.js';
import {createEnv,glowU,makeGlow} from './env.js';
import {createHimmel,einbauen} from './himmel3d.js';
import {createMitfliegen} from './mitfliegen.js';
import {buildAirports} from './airports3d.js';
import {PLANES,AIRLINER,buildModel,bakeModel,optimizeModel,animateModel,lichtPos,LIV_TPL,LIV_COL,LIV_BASE,livSpec} from './aircraft.js';
import {createGround} from './ground.js';
import {createHeli,stepHeli} from './heli.js';
import {heliAP} from './heliap.js';
import {createAlbum} from './album.js';
import {createPassagiere} from './passagiere.js';
import {zeigLeute} from './insassen.js';
import {createLagen} from './lagen.js';
import {createGeschichte} from './geschichte.js';
import {createShow} from './show.js';
import {createFilm} from './film.js';
import {createCareer,PRICE,ORDER,fmtCHF,jobMission,dailyJob,freeJobs,BADGES,encodeShare,decodeShare,todayKey,wayPath} from './career.js';
import {createFlight,stepFlight,stallSpeed} from './flight.js';
import {biegeAn,biege,biegeWdh,stoss} from './biegung.js';
import {MISSIONS as ALL_MISSIONS,buildObjectives,pfadFrei,turnRadius} from './missions.js';
import {runwayAt,approachOptions,planApproach,approachGuide,finalSlope,climbGrad} from './approach.js';
import {initOrtho,onOrthoReady,orthoPaved,ORU} from './ortho.js';
let orthoUp=null,streamUp=null,streamWarned=false;
const HB_R=new THREE.Vector3();
const MISSIONS=ALL_MISSIONS;
import {createHUD} from './hud.js';
import {createAudio} from './audio.js';
import {schlank,ladeHoch,tileBig,tileVis,lampCull,tinyCull,nightU,snapRivers,litU,litFrac} from './gfx.js';
import {createFx} from './fx.js';
import {LESSONS,tutorTick,heliHilfe,TASTEN_HELI} from './tutorial.js';
import {createGamepad,createMenuNav,BTN} from './gamepad.js';
import {createWeather,WIND_PRESETS} from './weather.js';
import {createATC,CALLSIGN,setAtcLang,qnhFor} from './atc.js';
import {createTraffic} from './traffic.js';
import {createLage} from './standlage.js';
import {createParkiert} from './parkiert.js';
import {createAbfertigung} from './abfertigung.js';import {klappen,klappenTick} from './klapptuer.js';import {createStartlauf} from './startlauf.js';import {createRundbild} from './rundbild.js';import {createEinwinker} from './einwinker.js';import {createWaechten} from './waechten.js';import {createSpuren} from './spuren.js';import {createHandy} from './handy.js';
import {createAnlauf} from './anlauf.js';
import {createVollbild} from './vollbild.js';import {createRuckler} from './ruckler.js';
import {createFlutlicht} from './flutlicht.js';
import {createVorfeld} from './vorfeld.js';
import {createGras,schneewall} from './gras.js';
import {createSpiegel} from './spiegel.js';
import {tempo,huellen,bildNeu,bildZeichnen} from './tempo.js';
import {createWarte} from './warte.js';import {createFetzen} from './fetzen.js';import {createFront} from './front.js';import {createSicht} from './sicht.js';import {createTempo} from './angebot.js';
import {createBild} from './bild.js';
import {createAnordnen} from './anordnen.js';
import {createFlug} from './flug.js';
import {createLeistung,OHNE_GPU,zweitesFenster} from './leistung.js';
import {createAttractions,createGuide} from './attractions.js';
import {buildHelipads} from './helipads.js';
import {createGroundOps} from './groundops.js';
import {createTow,createWinch} from './tow.js';
import {createCockpit} from './cockpit.js';
import {createCockpit3D} from './cockpit3d.js';
import {createGearFx} from './gearfx.js';
import {loadP,trimSpeeds,fuelText,LOADS,FUELCFG} from './loadout.js';
import {klapMax,klapPos,vfeVon,startStufe,startOk,autobrake,abName,abMax,landetSelbst,gipfel} from './typen.js';
import {bodenArt,bodenLicht,stadtRings,ALBEDO} from './bodenlicht.js';
import {neuerBlitz} from './blitz.js';
import {NASS} from './nahhaut.js';
import {createUmspiegel} from './umspiegel.js';
import {createCopilot} from './copilot.js';
import {createChecklist} from './checklist.js';
import {createLogbook,SPECIAL_LIV,logGet} from './logbook.js';
import {createCamera} from './camera.js';
import {createMenus} from './menus.js';
import {setClockTime} from './realcity.js';
import {LOWMEM,MOBILE,CRASHED,STUFE,CK3NEIN,HQ,HQW,gutLauf,verloren,LETZT,stelle,setLite,FB,FERN,appReady} from './device.js';
import {taxiNet,holdFor,standsFor,planPushback,route} from './taxinet.js';
import {standListe} from './standwahl.js';
import {UNITS,uTxt,VORS,brg as navBrg} from './units.js';
import {initStream} from './stream.js';

const _el={},$=id=>_el[id]&&_el[id].isConnected?_el[id]:(_el[id]=document.getElementById(id)),DEG=Math.PI/180;
// gemeinsamer Zustand für die ausgelagerten Module (Getter liefern immer den aktuellen Wert, z. B. den laufenden Flug G)
const CTX={jahr:f=>world&&world.setSeason(f.season||'summer',tagVon(f.monat)),get HANDY(){return HANDY;},brueckeWeg:F=>ABF.brueckeWeg(G,F),anfahrt:(x,z,m)=>ABF.anfahrt(G,x,z,m),nahe:(x,z,m,an)=>ABF.nahe(x,z,m,an),beladen:g=>VF.fertig&&ABF.fertigFuer(g),haeuser:(x,z,r)=>{const h=VF.gebaeude?VF.gebaeude(x,z,r):null;return h&&((a,b,m)=>h(a,b,m)||ABF.belegt(a,b,m));},abfBlick:()=>ABF.blick(G),get GESCH(){return GESCH;},album:()=>inhalt(),get G(){return G;},get S(){return S;},get AP(){return AP;},get atc(){return atc;},get audio(){return audio;},get scene(){return scene;},get hud(){return hud;},get career(){return career;},get save(){return save;},get attr(){return attr;},get renderer(){return renderer;},get MISSIONS(){return MISSIONS;},buildComposer:(...a)=>buildComposer(...a),wolkenWahl:()=>wolkenWahl(),checkBadges:(...a)=>checkBadges(...a),ewIds:(...a)=>ewIds(...a),fmtH:(...a)=>fmtH(...a),hourName:(...a)=>hourName(...a),liveWeather:(...a)=>liveWeather(...a),myLivery:(...a)=>myLivery(...a),renderLog:(...a)=>renderLog(...a),showBrief:(...a)=>showBrief(...a),starsHtml:(...a)=>starsHtml(...a),totalStars:(...a)=>totalStars(...a),get cam(){return cam;},get drag(){return drag;},get lastDrag(){return lastDrag;},get SHOW(){return SHOW;},get wx(){return wx;},get clamp(){return clamp;},get state(){return state;},get env(){return env;},get pad(){return pad;},get K(){return K;},get T(){return T;},ZS,applyShake:(...a)=>applyShake(...a),rpClear:(...a)=>rpClear(...a),showroomOn:(...a)=>showroomOn(...a),get world(){return world;},$,DEG,esc:(...a)=>esc(...a),
  award:(...a)=>award(...a),fmtT:(...a)=>fmtT(...a),nearestAP:(...a)=>nearestAP(...a),persist:(...a)=>persist(...a),toast:(...a)=>toast(...a),setTxt:(...a)=>setTxt(...a)};
const {setupGate,tugTick,noseDist,placeTug,startPushback,pushTick,planTaxi,buildTaxiDots,routeToRunway}=createGroundOps(CTX);
const {buildCockpit,updateCockpit}=createCockpit(CTX);
// 16.0: echte 3D-Cockpits (js/cockpit3d.js)
/* 16.38: am Handy ist das grosse 3D-Cockpit nur auf Wunsch an (Optionen) – es brauchte bis 300 MB auf einmal; 16.40: stattdessen das Rundbild */let ckLahm=false;const ck3Aus=()=>{const v=save.settings.ck3||'auto';return v==='off'||v==='auto'&&(LOWMEM&&!MOBILE||HANDY&&(STUFE>0||CK3NEIN||ckLahm))&&!window.__ckFull;}/* 17.37 (219): am Handy zuerst sofort das Rundbild, das echte Cockpit lädt dahinter und löst es ab */;
const RBD=createRundbild({get G(){return G;},get scene(){return scene;},get env(){return env;},get hud(){return hud;},$,tex:t=>renderer.initTexture(t),get an(){return ck3Aus()||HANDY&&!CK3.aktiv(G);},stufe:STUFE});
const CK3=createCockpit3D({get G(){return G;},vor:o=>BILD.bereit(BILD.vor(o,cam2,true),9000),probe:o=>BILD.probe(o,G&&G.model),tex:t=>renderer.initTexture(t),get state(){return state;},get env(){return env;},get cam(){return cam2;},get renderer(){return renderer;},get low(){return(LOWMEM||MOBILE)&&!window.__ckFull;},get audio(){return audio;},get noCk3(){return ck3Aus();},/* am Handy erst laden, wenn man kurz im Cockpit bleibt und der Start vorbei ist */zuLahm(){if(!HANDY||(save.settings.ck3||'auto')!=='auto')return;ckLahm=true;toast('Das 3D-Cockpit ist für dieses Handy zu schwer – es geht mit dem einfachen Cockpit weiter',4500);},sanft:t=>!HANDY||!RBD.hat(G.P)||performance.now()-t>3000&&!ANL.an,$,
  T:{get S(){return S;},key:c=>keyAction(c),toast,klick:()=>audio.click(),apEin:()=>apEngage(false),apAus:()=>apOff('Autopilot AUS'),ils:F=>ilsDev(F),ll:(x,z)=>({lat:GEO.lat0-z/GEO.kz,lon:GEO.lon0+x/GEO.kx}),euler:q=>new THREE.Euler().setFromQuaternion(q,'YXZ'),
    wind:()=>WF.wind||{x:0,y:0,z:0},temp:y=>simTemp(y),uhr:()=>simClock(),get utc(){return(G&&G.season)==='summer'?2:1;},nacht:()=>env.night,pisteAn:()=>!!(G&&WF.runwayAt(G.F.pos.x,G.F.pos.z)),stall:F=>stallSpeed(F),vmax:F=>vmoAt(F.P,F.pos.y).tas,karte:()=>$('mini'),qnh:()=>{let b=AIRPORTS[0],d=1e12;for(const A of AIRPORTS){const q=(A.x-G.F.pos.x)**2+(A.z-G.F.pos.z)**2;if(q<d){d=q;b=A;}}return qnhFor(b.icao);},alpha:(F,x,y,z)=>{const v=new THREE.Vector3(x,y,z).applyQuaternion(_gq1.copy(F.q).invert());return Math.atan2(-v.y,-v.z)/DEG;},
    ziel:ic=>{const A=AIRPORTS.find(a=>a.icao===ic);if(!A||!G)return null;setWp(A.x,A.z);return A.name;},
    apts:()=>CKAP||(CKAP=AIRPORTS.map(A=>{const a=fromLocal(A,-A.len/2,0),b=fromLocal(A,A.len/2,0);return{x:A.x,z:A.z,n:A.icao,rw:[{x0:a.x,z0:a.z,x1:b.x,z1:b.z}]};})),
    plaetze:()=>{const M=new Map();for(const A of AIRPORTS){let q=M.get(A.icao);const L=(x,z)=>({lat:GEO.lat0-z/GEO.kz,lon:GEO.lon0+x/GEO.kx});if(!q)M.set(A.icao,q={icao:A.icao,name:A.name.toUpperCase(),...L(A.x,A.z),elev:A.elev,rw:[]});for(const r of [0,1]){const p=fromLocal(A,(r?1:-1)*A.len/2,0);q.rw.push({id:r?A.rwyB:A.rwyA,...L(p.x,p.z),hdg:(A.hdg+(r?180:0))%360,len:Math.round(A.len)});}}return[...M.values()];},
    verkehr:()=>[...(traffic?traffic.list.filter(a=>a.pos&&a.m&&a.m.visible!==false&&a.pos.y>S.groundAt(a.pos.x,a.pos.z)+15).map(a=>({x:a.pos.x,z:a.pos.z,y:a.pos.y,vs:a.vel?a.vel.y:0})):[]),...MP.verkehr()],anflug:()=>apprNah(),gong:()=>audio.chime(),alarm:rot=>rot?audio.alarm():audio.chime(),panne:(n,t)=>{if(G.cam!==1)audio.alarm();showEmerg(n.toUpperCase(),t+' Checkliste (X) zeigt die Schritte.');CK.auf();const g=G;setTimeout(()=>{if(G===g)hideEmerg();},11000);}}});CTX.CK3=CK3;CTX.RBD=RBD;let CKAP=null;
const GFX=createGearFx(CTX);const {flareTick,vaporSetup,vaporTick,gearTick,touchFx,puffTick,applyShake,makeContactShadow,contactShadowTick}=GFX;
// 17.2 (Punkt 84): Triebwerke am Ziel abstellen – im echten Cockpit mit den Treibstoffhebeln, sonst direkt
const motorAus=F=>{const n=Math.max(1,F.P.engines||1);F.cold={bat:true,pump:true,bcn:true,av:true,eng:new Array(n).fill(0),k:-1,tk:0,spin:0,ok:false,zu:true};F.thr=0;};
const COP=createCopilot({$,toast:(...a)=>toast(...a),get audio(){return audio;},state:()=>state,sag:t=>{if(save.settings.callouts!==false&&!ABF.still(G))say(t,'de-DE',1.02,1);},imCockpit:()=>!!(G&&G.cam===1&&CK3.aktiv(G)),zeigen:q=>CK3.zeig(q),schritte:F=>CK.schritte(F),mach:(F,i)=>CK.mach(F,i),push:()=>{if(G.atGate)startPushback();},
  boarding:()=>{const s=ABF.stand(G);return s&&!s.raus?s:null;},aussteigen:()=>{if(!G.ausst)return{fertig:false,txt:'Triebwerke laufen aus …',warum:'Erst wenn alles steht, darf jemand ans Flugzeug.'};const s=G.ausOk?ABF.stand(G):null;return s?{...s,warum:s.fertig?'':'Koffer und Reinigung laufen nebenher.'}:{fertig:true};},
  abstellen:()=>{const F=G.F;if(CK3.aktiv(G)&&CK3.cur.A.abstellen&&CK3.cur.A.abstellen()){if(!(G.abstT>0))G.abstT=5;F.thr=0;}else motorAus(F);toast('Triebwerke aus',1800);},
  dunkel:()=>{G.dunkel=1;const F=G.F;if(CK3.aktiv(G)&&CK3.cur.A.dunkel)CK3.cur.A.dunkel();if(F.cold)F.cold.bat=F.cold.pump=F.cold.bcn=F.cold.av=false;audio.click();},
  bilanz:()=>`Flugzeit ${(m=>m+(m===1?' Minute':' Minuten'))(Math.max(1,Math.round(G.t/60)))}.`,menue:()=>showMenu()});
const CK=createChecklist({get CK3(){return CK3;},$,get G(){return G;},toast:(...a)=>toast(...a),get audio(){return audio;},groundAt:(x,z)=>S.groundAt(x,z),onRunway:()=>!!(G&&WF.runwayAt(G.F.pos.x,G.F.pos.z)),units:()=>save.settings.units||'metric'});
const {renderLog,logCommit,markVisit}=createLogbook(CTX);
const {updateCam,menuShots,menuCam,setMFade,MSH}=createCamera(CTX);
const {esc,THUMB,TH,thumbKey,SHOW,SPOT,airportPlan,ewInfo,getDaily,hdgName,livBind,livHTML,openCareer,renderBadges,renderCareer,renderFree,renderHangar,renderJobs,renderRecords,renderSettings,rwyHdg,setSub,shareObj,showroomOn,showroomSet,thumbFill,thumbImg,thumbTick}=createMenus(CTX);
const _tv=new Map();function setTxt(id,v){v=String(v);if(_tv.get(id+'t')!==v){_tv.set(id+'t',v);$(id).textContent=v;}}
function setHTML(id,v){v=String(v);if(_tv.get(id+'h')!==v){_tv.set(id+'h',v);$(id).innerHTML=v;}}
function setSty(id,k,v){v=String(v);if(_tv.get(id+k)!==v){_tv.set(id+k,v);$(id).style[k]=v;}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const AP=APM;

// ---------- Speicher ----------
let save={stars:{},grades:{},settings:{units:'metric',assist:true,vol:0.7,quality:'high',invert:false,level:'weak',atc:true,voice:true,traffic:true,padSensS:'1',callouts:true,leute:true,guide:true,dialekt:false,atcLang:'en',vib:'1',touch:'auto',keys:{}},free:{plane:'alpina',ap:'ZRH16',rev:false,air:false,hour:12.5,weather:'fair'}};
save.lessons={};
try{const s=JSON.parse(localStorage.getItem('alpenflug-ch1'));if(s){save.lessons=s.lessons||{};save.stars=s.stars||{};save.grades=s.grades||{};Object.assign(save.settings,s.settings||{});Object.assign(save.free,s.free||{});save.edelweiss=s.edelweiss||[];save.edelweissBO=s.edelweissBO||[];save.edelweissCH=s.edelweissCH||[];if(s.career)save.career=s.career;}}catch(e){}
zeigLeute(save.settings.leute!==false);// 17.5: Piloten und Gäste in den Flugzeugen
// 16.34: am Computer «Fein» (nur die Schärfe gleitet, js/leistung.js), am Handy die volle Automatik – 16.33 hatte sie auch dort ausgeschaltet (einmalig umgestellt)
if(save.settings.agv!==3){save.settings.autog=MOBILE?'an':'fein';save.settings.agv=3;}
const persist=()=>{try{localStorage.setItem('alpenflug-ch1',JSON.stringify(save));}catch(e){}};
const career=createCareer(save,persist);
// 16.30: neuer Inhalt – Album, Passagiere mit Meinung, unerwartete Lagen, Geschichte
// 16.31: die zwei nächsten fremden Flugzeuge hört man vorbeifliegen
const FT={L:[],r:new THREE.Vector3(),m:new WeakMap()};function fremdTon(dt){const W=audio.T;if(!W||!W.fremd)return;const L=FT.L;L.length=0;if(traffic&&dt>0){const C=cam.position;FT.r.set(1,0,0).applyQuaternion(cam.quaternion);for(const a of traffic.list){if(!a.pos)continue;const x=a.pos.x-C.x,y=a.pos.y-C.y,z=a.pos.z-C.z,d=Math.hypot(x,y,z);let q=FT.m.get(a);if(!q)FT.m.set(a,q={d,vr:0,k:{}});const v=(d-q.d)/dt;q.d=d;if(Math.abs(v)<340)q.vr+=(v-q.vr)*Math.min(1,dt*6);if(d>2600)continue;const p=a.phase||'',n=a.kind==='dep'?/roll|climb/.test(p)?1:.25:a.kind==='ga'?.7:p==='final'?.5:p==='goaround'?1:p==='rollout'?.35:.22;
  L.push({key:q.k,id:a.id,d,vr:q.vr,pan:(x*FT.r.x+y*FT.r.y+z*FT.r.z)/Math.max(d,1),n});}L.sort((a,b)=>a.d-b.d);}W.fremd(L);}
const PAX=createPassagiere(),GESCH=createGeschichte({career,persist,geld:n=>{career.add(n);persist();},award:id=>award(id)});let ALB=null,LAG=null,SCHNAPP=null,SHOW6=null;
function inhalt(){if(!ALB&&S){ALB=createAlbum({S,award:id=>award(id),geld:n=>{career.add(n);persist();},toast:(t,d)=>toast(t,d),klang:()=>audio.chime(),foto:f=>{SCHNAPP=f;}});
    LAG=createLagen({S,stat:()=>career.C.lagen||(career.C.lagen={}),toast:(t,d)=>toast(t,d),say:(...a)=>say(...a),audio,pad,save,geld:n=>{career.add(n);persist();},award:id=>award(id),AIRPORTS,runwayAt:(x,z)=>WF.runwayAt(x,z),pax:PAX,fahrzeug:pisteFz});}return ALB;}
// 16.33: das Fahrzeug, wegen dem man durchstarten muss, steht wirklich da – ein Follow-me und ein Lieferwagen in der Aufsetzzone
let PFZ=[];function pisteFz(A,F){if(PFZ.length){VF.FP.entferne(e=>PFZ.includes(e));PFZ=[];}if(!A)return;const s=Math.sign(toLocal(A,F.pos.x,F.pos.z).along)||1;for(const [typ,al,ac,ry] of[['folge',A.len/2-420,2,.5],['transporter',A.len/2-436,-5,1.9]]){const p=fromLocal(A,s*al,ac);PFZ.push(VF.FP.stell(typ,p.x,S.heightAt(p.x,p.z)+.05,p.z,A.a+ry));}}
// kleines Foto fürs Album: Bildmitte, 16:9, gleich nach dem Zeichnen vom Bild geholt
function schnappTick(){if(!SCHNAPP)return;const f=SCHNAPP;SCHNAPP=null;try{const q=renderer.domElement,c=document.createElement('canvas');c.width=256;c.height=144;const h=Math.min(q.height,q.width*9/16)*0.86,w=h*16/9;c.getContext('2d').drawImage(q,(q.width-w)/2,(q.height-h)*0.45,w,h,0,0,256,144);f(c.toDataURL('image/jpeg',0.72));}catch(e){f(null);}}
const myLivery=id=>career.C.liv[id]||null;
const QUAL={ultra:{tex:4096,trees:50000,treeSpacing:13,treeRadius:4400,treeCards:260,farms:2200,houseR:7500,house:1.15,shadows:true,aniso:16,pr:2,reflect:true,bloom:true},
  high:{tex:4096,trees:36000,treeSpacing:14,treeRadius:4000,treeCards:200,farms:1900,houseR:6500,house:1,shadows:true,aniso:8,pr:1.5,reflect:false,bloom:false},
  medium:{tex:4096,trees:20000,treeSpacing:17,treeRadius:3200,treeCards:120,farms:1200,houseR:5000,house:0.75,shadows:true,aniso:4,pr:1.25,reflect:false,bloom:false},
  low:{tex:2048,trees:7000,treeSpacing:26,treeRadius:2300,farms:500,houseR:4000,house:0.45,shadows:false,aniso:2,pr:1,reflect:false,bloom:false}};
// Sparmodus (Telefon/Tablet, wenig Speicher oder nach einem Absturz): höchstens «Niedrig», Gelände-Textur 2048
const HQUAL={low:{},medium:{trees:12000,treeSpacing:21,treeRadius:2800,farms:900,houseR:4800,house:0.65,aniso:4},high:{trees:18000,treeSpacing:18,treeRadius:3200,treeCards:70,farms:1200,houseR:5400,house:0.8,aniso:4,shadows:true,shadowMap:1024}};/* 17.4: eigene Stufen fürs Handy (device.js HQ) */
const Q={...(LOWMEM?{...QUAL.low,...(MOBILE?HQUAL[HQ]:null)}:QUAL[save.settings.quality]||QUAL.high),world:WORLD};
const ANO=createAnordnen($);{const j=$('jobBtn'),t=$('tr');if(j&&t)t.insertBefore(j,$('wpInfo'));}/* 16.24: «Aufträge hier» unter die Minikarte statt darüber */
const LEVEL={off:0,weak:0.35,mid:0.8,strong:1.7};
if(!AP[save.free.ap]){save.free.ap=MAIN_AP.id;save.free.rev=false;}

// ---------- Renderer ----------
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});const SKURZ=shaderKurz(THREE,renderer);
// Shader-Prüfung erzwingt auf Windows (D3D11) ein Warten auf jede Übersetzung – nur mit ?debug
renderer.debug.checkShaderErrors=/[?&]debug/.test(location.search);
// Grafikkarte verloren (meist Speicher voll): Hinweis statt eingefrorenem Bild, beim nächsten Start Sparmodus
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();if(MOBILE&&document.visibilityState!=='hidden')verloren();
  if(document.getElementById('glLost'))return;const d=document.createElement('div');d.id='glLost';
  d.style.cssText='position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(8,14,24,.92);color:#fff;font:16px system-ui;text-align:center;padding:24px';
  d.innerHTML='<b style="font-size:20px">Die 3D-Grafik wurde unterbrochen</b><span>Das passiert nach dem Standby oder wenn der Grafikspeicher voll ist.</span><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button style="font:inherit;padding:10px 22px;border-radius:10px;border:0;background:#2f80ed;color:#fff">Neu laden</button><button style="font:inherit;padding:10px 22px;border-radius:10px;border:1px solid rgba(255,255,255,.4);background:none;color:#fff">Mit einfacher Grafik laden</button></div>';
  const[b1,b2]=d.querySelectorAll('button');b1.onclick=()=>location.reload();b2.onclick=()=>{const u=new URL(location.href);u.searchParams.set('lite','1');location.href=u.href;};document.body.appendChild(d);},false);
// Integrierte Grafik (Intel Iris/UHD, AMD-APU, Handy-GPU): Auflösung höchstens 1,25 (Ultra 1,5; 16.33, vorher 1 und 1,25) – bei Bildschirm-Skalierung 200 % sonst 2,25-mal so viele Pixel
const GPU=(()=>{try{const gl=renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');return e?String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)):'';}catch(e){return '';}})();
const IGPU=/Intel|Iris|UHD|HD Graphics|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics|Mali|Adreno|PowerVR|SwiftShader|llvmpipe/i.test(GPU)&&!/NVIDIA|GeForce|Quadro|RTX|Radeon RX|Radeon Pro|Arc\(TM\) A|Arc A\d/i.test(GPU);
const prFor=q=>{const b=(QUAL[q]||QUAL.high).pr;return IGPU?Math.min(b,MOBILE?q==='ultra'?1.25:1:q==='ultra'?1.5:q==='high'?1.25:1):b;};
Q.pr=LOWMEM?QUAL.low.pr:prFor(save.settings.quality||'high');
if(STUFE>0){Q.trees=2500;Q.treeRadius=1200;Q.houseR=2200;}if(STUFE>2)Q.tex=1024;/* 16.35: Sparstufen am Handy nach einem Abbruch (device.js) */const HANDY=document.documentElement.classList.contains('handy');
// 16.42: Am Handy war das Bild nur 844 × 390 Punkte gross und darum pixelig. Jetzt beginnt es bei 1,3 und geht bis 1,7, solange es flüssig bleibt (leistung.js handy())
if(HANDY&&LOWMEM&&STUFE<2)Q.pr=STUFE?1.3:HQ==='high'?2:1.7;
// 16.22: Die Spiegelung zeichnet die ganze Welt ein zweites Mal (rund ein Drittel der Rechenzeit) – auf eingebauter Laptop-Grafik nie, dort spiegelt das Wasser den Himmel
if(IGPU&&!/[?&]voll=1/.test(location.search)){/* ?voll=1: alles an, für Werbebilder */Q.reflect=false;FERN.k=FERN.b=0.75;}
// Laptop-Grafik: weniger Bäume (echte Wälder sind dichter als die erfundenen – sonst über 1 Mio. Dreiecke nur für Bäume)
if(IGPU&&!LOWMEM){Q.trees=Math.min(Q.trees,22000);Q.treeRadius=Math.min(Q.treeRadius,3300);Q.treeCards=Math.min(Q.treeCards||0,130);Q.houseR=Math.min(Q.houseR,4800);}/* 16.22: weiter weg stehen Häuser als einfache Klötze */
renderer.info.autoReset=false;// Zähler je Bild statt je Durchgang (loop)
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=Q.shadows;renderer.shadowMap.type=IGPU?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;if(IGPU)Q.shadowMap=2048;
// 16.1: neues Licht (Berg- und Wolkenschatten) muss vor dem ersten Material eingebaut sein; auf Handys nur, wenn eingeschaltet
const NEU_LICHT=save.settings.licht3!=='off'&&(!(MOBILE||LOWMEM)||save.settings.licht3==='on'||save.settings.wolk3==='on');if(NEU_LICHT)einbauen();
const scene=new THREE.Scene();tempo(scene);huellen(renderer);
const FX=createFx(scene);let fxChimT=0;
// genau EIN Scheinwerferlicht in der ganzen Szene, immer vorhanden (Lichterzahl bleibt konstant → keine Shader-Neuübersetzung)
const LAND=new THREE.SpotLight(0xfff1dc,0,1400,0.32,0.6,1.3);scene.add(LAND,LAND.target);
const _lv=new THREE.Vector3();
function landLight(){const sp=G&&G.model&&G.model.userData.parts&&G.model.userData.parts.spot;
  if(!sp||!sp.at||!G.model.visible){LAND.intensity=0;return;}
  sp.at.getWorldPosition(LAND.position);sp.to.getWorldPosition(_lv);LAND.target.position.copy(_lv);LAND.target.updateMatrixWorld();LAND.intensity=sp.intensity||0;}
// Cockpitsicht: Welt und eigenes Flugzeug getrennt rendern (Ebene 1 = eigenes Flugzeug + Cockpit, zweite Kamera mit Nahebene 5 cm)
const cam2=new THREE.PerspectiveCamera(60,1,0.05,3000);cam2.layers.set(1);let ckMod=null,ckOn=false,ckModel=null;
// 16.26: schwache Spiegelung in der Frontscheibe: am Tag Himmel und Blendschutz, nachts das Instrumentenlicht
const _ve=[0,0,0,0];function schleier(){const n=env.night,c=CK3.cur,L=c&&c.ok&&c.A.S&&c.A.S.licht?Math.min(1.2,c.A.S.licht()):0.4,s=Math.min(1,env.sun.intensity/3)*(1-n);_ve[0]=0.80*s+n;_ve[1]=0.88*s+0.78*n;_ve[2]=s+0.52*n;_ve[3]=0.035*(1-n)+0.05*s+0.055*n*L;return _ve;}
let SPI=null,SPG=null;let GRAS=null,grasT=-9,grasAP=[],grasO=[1e9,1e9],wallIC=null;const WALL=[],wallM=new THREE.MeshStandardMaterial({color:0xdfe5ec,roughness:0.95});let talT=-9,talY=450;let ck3On=null;function ckSync(){const d3=G&&(CK3.aktiv(G)||HANDY||RBD.aktiv(G))?G.model:null,on=!!(G&&G.cam===1&&G.cockpit&&G.cockpit.visible&&G.model&&G.model.visible&&!window.__camHold&&!window.__dbgCam);
  if(on&&(!ckOn||ckModel!==G.model)){if(ckModel&&ckModel!==G.model)ckModel.traverse(o=>o.layers.disable(1));
    scene.traverse(o=>{if(o.isLight)o.layers.enable(1);});G.model.traverse(o=>o.layers.enable(1));G.cockpit.traverse(o=>o.layers.set(1));ckModel=G.model;}
  else if(!on&&ckOn&&ckModel){ckModel.traverse(o=>o.layers.disable(1));if(G&&G.cockpit)G.cockpit.traverse(o=>o.layers.set(1));ckModel=null;}
  if(G&&G.model&&(on!==ckOn||G.model!==ckMod)&&(ckMod=G.model))G.model.traverse(o=>{if(o.name==='fgInner')o.visible=!on;});/* 15.22: schwarze FG-Innenhülle (L-747) stand als Balken vor den Scheiben */
  // echtes Cockpit: das eigene Flugzeug von aussen ausblenden (nur Ebene 1 mit dem Cockpit bleibt)
  const w3=on?d3:null;if(w3!==ck3On){if(ck3On)ck3On.traverse(o=>{if(o.userData.lm3!==undefined){o.layers.mask=o.userData.lm3;delete o.userData.lm3;}});if(w3){const R3=new Set();if(CK3.aktiv(G))CK3.cur.K.root.traverse(o=>R3.add(o));if(RBD.cur)RBD.cur.g.traverse(o=>R3.add(o));/* 16.38: Handy ohne 3D-Cockpit – freie Sicht nach vorn, das eigene Flugzeug samt altem Cockpit ausgeblendet */w3.traverse(o=>{if(R3.has(o)){o.layers.set(1);return;}o.userData.lm3=o.layers.mask&~2;o.layers.mask=0;});}ck3On=w3;}
  ckOn=on;
  if(on){cam.near=1;cam.updateProjectionMatrix();cam2.position.copy(cam.position);cam2.quaternion.copy(cam.quaternion);cam2.fov=cam.fov;cam2.aspect=cam.aspect;cam2.updateProjectionMatrix();cam2.updateMatrixWorld();}
  return on;}
// Umgebungsschatten (16.34: aus dem Tiefenbild, js/ao.js – kein zweiter Durchgang durch die Szene mehr): «Auto» ab «Hoch», auf Laptop-Grafik ab «Ultra»
function aoWanted(){const v=save.settings.ao||'auto',q=LOWMEM?'low':save.settings.quality||'high';if(MOBILE||LOWMEM||v==='off')return 0;return v==='on'||q==='ultra'||q==='high'&&!IGPU?1:0;}
// Bildschirmfläche: am Computer in voller Schärfe (Laptop-Grafik höchstens 1,6-fach); die Welt darin nach Qualität und gemessener Leistung
const kSchirm=()=>Math.min(window.devicePixelRatio||1,IGPU?1.6:2);
// 17.0 (Punkt 80): Kantenglättung – «Auto»: auf Laptop-Grafik zeitlich hochgerechnet (js/zeit.js), sonst vierfach. Anteil der gerechneten Bildpunkte je Seite nach Qualität
const zeitAn=()=>{const v=save.settings.kante||'auto';return!(MOBILE||LOWMEM)&&(v==='zeit'||v==='auto'&&IGPU);},ZANT={ultra:0.87,high:0.77,medium:0.70,low:0.62},prWelt=()=>zeitAn()?kSchirm()*(ZANT[save.settings.quality]||0.77):Math.min(window.devicePixelRatio||1,HANDY&&LOWMEM?Math.min(Q.pr,1.3):Q.pr);
if(zeitAn()&&!/, -0\.4 \)/.test(THREE.ShaderChunk.map_fragment))THREE.ShaderChunk.map_fragment=THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','texture2D( map, vMapUv, -0.4 )');/* weniger Bildpunkte: Bilder dafür schärfer lesen, die Zeit glättet */
function buildComposer(){const an=!(MOBILE||LOWMEM);ORU.orLB.value=zeitAn()?-0.4:0;BILD.bau({an,bloom:!!Q.bloom,ao:an?aoWanted():0,pr:prWelt(),k:kSchirm(),zeit:an&&zeitAn()});}
const cam=new THREE.PerspectiveCamera(60,1,1,160000);
const BILD=createBild({renderer,scene,cam,cam2,IGPU});
const WARTE=createWarte({renderer,vor:(o,sch)=>BILD.vor(o,sch?cam2:cam,sch)});// 17.0 (Punkt 82): Neues im Hintergrund übersetzen
const ANL=createAnlauf({renderer,scene,BILD,stelle});
function resize(){BILD.groesse();cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
// 16.34: iPhone-Browser melden beim Drehen und beim Ein- und Ausblenden ihrer Leisten zuerst noch die alte Grösse – kurz danach nochmals nachmessen
{let w=innerWidth,h=innerHeight;const nach=()=>{for(const t of[120,400,1000])setTimeout(()=>{if(innerWidth!==w||innerHeight!==h){w=innerWidth;h=innerHeight;dispatchEvent(new Event('resize'));}},t);};addEventListener('orientationchange',nach);if(window.visualViewport)visualViewport.addEventListener('resize',nach);}

const hud=createHUD(),audio=createAudio();audio.setVolume(save.settings.vol);
const wx=createWeather(scene);
setAtcLang(save.settings.atcLang);const atc=createATC(audio,{voice:()=>save.settings.voice!==false,onPenalty:t=>{toast('Regelverstoss: '+t,5000);pad.rumble(0.3,0.6,250);},onInfo:t=>toast(t,6500)});
const nav=createMenuNav();
const pad=createGamepad((on,P)=>{toast(on?`Controller verbunden${P.isPS?' (PlayStation)':''} – los geht's!`:'Controller getrennt',3500);document.body.classList.toggle('haspad',on);setTimeout(()=>{if(!$('tSet').classList.contains('hidden'))renderSettings();},400);{const k=$('padkeys');if(k){k.dataset.ps=k.dataset.ps||k.textContent;k.textContent=on&&!P.isPS?k.dataset.ps.replace(/R2/g,'RT').replace(/L2/g,'LT').replace(/L1/g,'LB').replace(/R1/g,'RB').replace('✕','A').replace('○','B').replace('□','X').replace('△','Y'):k.dataset.ps;}}if(state==='menu')renderSettings();});
// 15.41 (Punkte 28/29): Gebiete mit doppelt so weit reichendem scharfem Luftbild – Region Zofingen und die grossen Stadtzentren (Mitte, Radius in m)
const FOCUS=[[47.288,7.945,3200],[47.283,7.920,2200],[47.314,7.925,2400],[47.305,7.892,2200],[47.321,7.902,1800],[47.256,7.948,2000],
  [47.374,8.541,3600],[47.557,7.590,2600],[46.948,7.445,2600],[46.203,6.145,2600],[46.520,6.633,2400],[47.051,8.307,2200],[47.425,9.376,2200],[47.500,8.727,2000],[46.005,8.952,2200],[47.138,7.246,1800],
  [46.758,7.628,1800],[47.392,8.045,1700],[47.352,7.905,1700],[47.474,8.307,1700],[47.168,8.517,1700],[47.697,8.634,1700],[46.850,9.532,1700],[46.805,7.158,1700],[46.991,6.930,1800],[46.232,7.359,1600],[47.208,7.537,1700]]
  .map(([a,b,r])=>{const p=toXZ(a,b);return [p.x,p.z,r];});
const inFocus=(x,z,m)=>FOCUS.some(f=>Math.hypot(f[0]-x,f[1]-z)<f[2]+(m||0));
let S,world,env,airports,WF,cityGlow,traffic,attr,groundT=null,helipads=null;const CITYG=[];const cityU={uI:{value:0},uScale:{value:500},uFogD:{value:0.00003},uCity:{value:1}};
// 15.50 (Punkt 34): Farbe der Lichter je Quartier (900 m): warmes Natriumlicht, neutrales oder kühles LED, dazu einzelne Reklamen
function cityCol(P,col,sz){for(let i=0;i<P.length;i+=3){const h=Math.abs(Math.sin(Math.floor(P[i]/900)*12.9898+Math.floor(P[i+2]/900)*78.233)*43758.5453)%1,r=Math.random(),q=h*0.7+r*0.3;
  if(r>0.985){const c=[[1,0.18,0.12],[0.25,0.55,1],[0.3,1,0.5]][i%9/3|0];col.push(...c);}else if(q<0.55)col.push(1,0.66+r*0.12,0.30+r*0.14);else if(q<0.82)col.push(1,0.84+r*0.08,0.62+r*0.14);else col.push(0.86,0.93,1);sz.push(9+r*9);}}
const prog=(p,t)=>{$('lbar').style.width=(p*100).toFixed(1)+'%';if(t)$('lstep').textContent=t;if(window.__desk)window.__desk.progress(Math.min(1,p),t);if(t)stelle('Laden – '+t);};
let lateP=null;let deskOn=!!document.getElementById('desk');
window.__deskPlay=()=>{deskOn=false;audio.init();last=performance.now();};
// zurück auf den Desktop: Flug pausieren, Ton aus, Spiel ruht, bis man über die Taskleiste zurückkehrt
function toDesktop(){if(!window.__desk||!window.__desk.show)return;if(state==='map')toggleMap();if(state==='fly')togglePause();try{speechSynthesis.cancel();}catch(e){}audio.update({silent:true});K.clear();deskOn=true;window.__desk.show();}if(window.__deskWantPlay)setTimeout(()=>window.__deskPlay(),0);

// ---------- Neue Grafik (16.1): räumliche Wolken, Berg- und Wolkenschatten ----------
// Auto: am Computer ab «Mittel», auf Handys und im Sparmodus aus (Handy: nur auf «An», mit weniger Auflösung)
function wolkenStufe(){const v=save.settings.wolk3||'auto',q=LOWMEM?'low':save.settings.quality||'high';if(v==='off'||!NEU_LICHT)return null;if(v==='auto'&&(MOBILE||LOWMEM||q==='low'))return null;
  return MOBILE||LOWMEM?{skala:0.22,schritte:40,takt:2}:IGPU||q==='medium'||q==='low'?{skala:0.3,schritte:54,takt:2}:q==='ultra'?{skala:0.5,schritte:96,takt:1}:{skala:0.42,schritte:72,takt:1};}
let SICHT=null;/* 17.0 (Punkt 83): verdecktes Gelände weglassen (sicht.js) */const sichtNeu=H=>{SICHT=createSicht({scene,S,half:HALF,cell:2*HALF/(N1-1),n1:N1,H});};
function himmelNeu(H){if(!NEU_LICHT)return;try{const st=wolkenStufe()||{};env.h3=createHimmel(renderer,scene,env,H,N1,HALF,{...st,...(IGPU?{hn:1536,bn:1024,wn:512}:{})});env.spiegelt=!!Q.reflect;env.h3.takt=st.takt;env.h3.setzeWolken(!!wolkenStufe());if(world.sat)env.h3.satellit(world.sat);}catch(e){console.warn('Neue Grafik',e);env.h3=null;}}
function wolkenWahl(){const h=env&&env.h3,s=wolkenStufe();if(!h)return;h.setzeWolken(!!s);if(s){h.skala=s.skala;h.schritte=s.schritte;h.takt=s.takt;h.neu();}}

// ---------- Laden ----------
async function boot(){
  dataStart();
  prog(0.01,'Höhenmodell wird berechnet');await new Promise(r=>setTimeout(r,30));
  const {H,LK}=await buildGrid(p=>prog(p*0.08,'Höhendaten der Schweiz werden geladen'));S=makeSampler(H,LK);
  snapRivers(S);// Flüsse in die Talsohle
  world=await buildWorld(scene,H,LK,S,Q,(p,t)=>prog(0.08+p*1.1,t));sichtNeu(H);
  orthoUp=initOrtho(renderer);onOrthoReady(()=>{if(world)world.treesDirty();});
  // Luftbilder der ganzen Schweiz live von swisstopo (fällt still auf den generierten Boden zurück)
  try{streamUp=initStream(renderer,{focus:inFocus,eco:()=>world.uEco.value>0.5,enabled:(save.settings.stream||'on')!=='off'&&STUFE<2,onDead:()=>{if(streamWarned)return;streamWarned=true;
    toast('Luftbilder nicht erreichbar – es bleibt der generierte Boden.',7000);}});}catch(e){console.warn('Luftbild-Stream',e);}
  prog(0.85,'Himmel und Licht');await new Promise(r=>setTimeout(r,0));
  env=createEnv(renderer,scene,Q);env.hoehe=BILD.hoehe;env.mass=BILD.mass;env.onSun=d=>{world.uSun.value.copy(d);HSUN.value.copy(d);};
  himmelNeu(H);
  buildComposer();
  prog(0.9,'Flughäfen werden gebaut');await new Promise(r=>setTimeout(r,0));
  airports=buildAirports(scene,S,addParked,world&&world.inRealAp);if(world&&airports.foot)world.apFoot=airports.foot;
  // 17.35: keine Bäume auf oder dicht an Belag und Standplätzen (Basel, Payerne: Tanne direkt neben der Flügelspitze); Fahrzeuge nur auf Belag
  if(world&&airports.osm){const nah=(x,z,r,f)=>{const N=airports.osm.nets;for(const ic in N){const n=N[ic];if(!n)continue;if(!n.bb){const b=n.bb=[1e9,-1e9,1e9,-1e9];for(let i=0;i<n.X.length;i++){b[0]=Math.min(b[0],n.X[i]);b[1]=Math.max(b[1],n.X[i]);b[2]=Math.min(b[2],n.Z[i]);b[3]=Math.max(b[3],n.Z[i]);}}
      if(x>n.bb[0]-r&&x<n.bb[1]+r&&z>n.bb[2]-r&&z<n.bb[3]+r&&f(ic,n))return true;}return false;};
    world.standFrei=(x,z)=>nah(x,z,80,(ic,n)=>airports.osm.paved(ic,x,z,7,0)||n.stands.some(s=>Math.hypot(s.x-x,s.z-z)<42)||[0,1,2,3,4,5,6,7].filter(k=>airports.osm.paved(ic,x+Math.cos(k*.785)*34,z+Math.sin(k*.785)*34,0,0)).length>5/* Grasinsel mitten im Vorfeld */);
    world.aufBelag=(x,z)=>nah(x,z,300,ic=>airports.osm.paved(ic,x,z,-1,0))||AIRPORTS.some(A=>{if(Math.abs(A.x-x)>3000||Math.abs(A.z-z)>3000)return false;const l=toLocal(A,x,z);return airports.flach(A,l.along,l.across);});}
  try{helipads=buildHelipads(scene,S,world.heavy);}catch(e){console.warn('Landeplätze',e);}
  traffic=createTraffic(scene,S,buildModel,animateModel,PLANES,helipads,FLUG);traffic.own=()=>career?career.air.flights():[];traffic.fern=id=>PK.fern(id,2);traffic.zoom=()=>PK.zoom;
  attr=createAttractions(scene,S,{collected:ewIds(),area:AREA_ID,realCover:world.inReal,osm:!!world.osmLines});
  try{groundT=createGround(scene,S,Q,world);}catch(e){console.warn('Bodenverkehr',e);}
  {const cl=world.cityLights,n=cl.length/3,col=[],sz=[];cityCol(cl,col,sz);cityGlow=makeGlow(cl,col,sz,cityU);CITYG.push(cityGlow);scene.add(cityGlow);}
  // Landeplattformen (Spitaldach, Hütte) zählen als Boden
  WF={heightAt:(x,z)=>{const h=S.heightAt(x,z),d=helipads&&helipads.deckAt(x,z);return d!=null&&d>h?d:h;},slopeAt:S.slopeAt,isLake:S.isLake,waterLevel:S.waterLevel,groundAt:S.groundAt,
    runwayAt:(x,z)=>{for(const A of AIRPORTS){const l=toLocal(A,x,z);if(Math.abs(l.across)<A.w/2+3&&Math.abs(l.along)<A.len/2+6)return A;}return null;},
    airportZone:(x,z)=>{for(const A of AIRPORTS){const l=toLocal(A,x,z);if(Math.abs(l.across)<A.flatW-8&&Math.abs(l.along)<A.flatL-8)return A;}return null;},
    isForest:(x,z)=>!!(world.isForest&&world.isForest(x,z,0)>0)};
  try{world.water.userData.far=90000;if(LOWMEM)schlank(scene);tileBig(scene,24000,LOWMEM);lampCull(scene);if(HANDY)ladeHoch(renderer,world.karten||[]);}catch(e){console.warn('Kacheln',e);}
  env.setTime(20.0,'fair');
  menuCam(0);world.updateTrees(cam.position,true);
  prog(0.97,'Shader werden vorbereitet');await new Promise(r=>setTimeout(r,0));
  LEI.start();if(!HANDY)/* am Handy übersetzt der Anlauf (anlauf.js) die Programme einzeln */try{await BILD.bereit(BILD.vor(scene),12000);}catch(e){console.warn('Shader',e);}
  prog(1,'Bereit');
  $('loading').classList.add('fade');setTimeout(()=>$('loading').remove(),900);
  showMenu();if(window.__deskGo){const z=window.__deskGo;window.__deskGo=null;setTimeout(()=>deskZiel(z),60);}
  // 15.44: Häuser und Stadtgebäude im Hintergrund nachladen
  // zuerst abgestellte Flugzeuge und Verkehrsmodelle (je ~0,1 s Rechenzeit, mit Pausen), gleichzeitig laden die Hausdaten
  if(STUFE<2)dataStart(true);stelle('Menü – Flugzeuge werden nachgeladen');const pause=()=>new Promise(r=>setTimeout(r,state==='fly'?400:30));
  lateP=(async()=>{await pause();if(STUFE>1)return;try{await FLUG.laden(pause);}catch(e){console.warn('Flugzeugdaten:',e.message);}try{await PK.finalize(pause,LOWMEM?[]:['l346']);}catch(e){console.warn('Abgestellte Flugzeuge',e);}try{await traffic.prewarm(pause);}catch(e){console.warn('Verkehrsmodelle',e);}})();
  if(world.late){lateP=lateP.then(()=>{if(state==='menu')stelle('Menü – Häuser werden nachgeladen');return world.late();}).then(async L=>{if(STUFE<2)try{window.__park=await PK.entwirren(world,(...q)=>airports.osm.paved(...q),pause);window.__vf=await VF.aufstellen(PK.PARKED,S,world,pause,LOWMEM);}catch(e){console.warn('Standplätze',e);}const n=L.length/3,col=[],sz=[];cityCol(L,col,sz);if(n){const g=makeGlow(L,col,sz,cityU);CITYG.push(g);scene.add(g);lampCull(scene);}appReady(null);window.__lateDone=true;if(state==='menu')stelle('Menü – alles geladen');}).catch(e=>console.warn('Nachladen:',e));}else lateP.then(()=>{window.__lateDone=true;});
  if(OHNE_GPU(GPU)&&!/Headless/.test(navigator.userAgent))setTimeout(()=>toast('Dein Browser zeichnet ohne Grafikkarte – so läuft kein 3D-Spiel flüssig. Browser-Einstellungen → System → «Hardwarebeschleunigung verwenden» einschalten und den Browser neu starten.',15000),1500);
  zweitesFenster(()=>toast('Swiss Sky ist noch in einem anderen Fenster offen. Beide teilen sich die Grafikkarte – schliess eines davon, dann läuft es flüssiger.',9000));
  if(CRASHED&&LOWMEM&&!HANDY)setTimeout(()=>toast('Swiss Sky wurde beim letzten Mal unerwartet beendet – der Sparmodus ist jetzt eingeschaltet (Einstellungen → Grafik).',7000),1500);
}
// Abgestellte Flugzeuge: js/parkiert.js
const FLUG=createFlug(renderer);
let FLU=null;const VF=createVorfeld({scene,PLANES,AIRLINER});const ABF=createAbfertigung({scene,terrain:()=>S,VF,AIRLINER,toast:(m,d)=>toast(m,d),audio,bruecken:()=>airports.bruecken||[],loesen:b=>airports.brueckeLoesen(b),geparkt:()=>PARKED});
// 16.33 (Punkt 36): Einwinker am Standplatz und beim Pushback; Wand = Grundriss des Terminals oder ein Haus
const EW=createEinwinker({scene,terrain:()=>S,VF,haus:(x,z)=>{const q=world.grund?world.grund(x-2,z-2,x+2,z+2):[];for(let i=0;i<q.length;i+=6){const d=(a,b)=>(x-q[b])*(q[a+1]-q[b+1])-(q[a]-q[b])*(z-q[b+1]),u=d(i,i+2),v=d(i+2,i+4),w=d(i+4,i);if(!((u<0||v<0||w<0)&&(u>0||v>0||w>0)))return true;}return world.hitHaus(x,z,S.heightAt(x,z)+1.5,1.2);}});
// 16.33: steht ein Triebwerk, tritt der Autopilot das Seitenruder (vorher hing das Flugzeug 30° schräg und kam nicht mehr herum)
const gierAus=F=>F.asym?clamp(-F.asym*0.1*F.eng/(F.P.cls==='small'?0.22:F.P.cls==='regional'?0.15:0.105),-1,1):0;
let WAE=null;const naseVor=P=>{const C=AIRLINER[P.id];return C?C.L/2:({foehn:14.2,m24:8.2,titlis:7.2,feuer:9.5,fl18:8.5,fl35:8.9,ju52:9}[P.id]||4);};// 16.30 (Punkt 36)

const LAGE=createLage();const PK=createParkiert({scene,PLANES,buildModel,bakeModel,FLUG,get S(){return S;}}),PARKED=PK.PARKED,addParked=PK.addParked,parkVis=PK.vis;

// ---------- Eingabe ----------
const K=new Set();
let state='load',G=null;
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT'&&e.target.type==='text'){if(e.code==='Escape'||e.code==='Enter')e.target.blur();return;}
  if(deskOn)return;
  if(REC){e.preventDefault();recordKey(e.code);return;}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(e.code))e.preventDefault();
  const code=REMAP[e.code]??e.code;K.add(code);if(e.repeat)return;
  // Menü: Esc schliesst das Briefing, Enter startet es
  if(state==='menu'&&!$('brief').classList.contains('hidden')){if(e.code==='Escape'){$('brief').classList.add('hidden');return;}if(e.code==='Enter'&&$('bGo')){$('bGo').click();return;}}
  if(state==='result'&&e.code==='Escape'&&$('rMenu')){$('rMenu').click();return;}
  keyAction(code);
});
// nächster sinnvoller Schritt für den Kontextknopf: Pushback am Gate, sonst was der Funk vorschlägt
function ctxNext(){if(!G||!G.F||state!=='fly')return null;if(G.atGate&&!G.push)return{t:'Pushback',k:'KeyJ'};if(G.push)return null;
  const p=atc&&atc.on&&atc.prompt;if(p&&/T drücken/.test(p)){const t=p.split(/[–-]\s*/).slice(1).join(' – ').trim()||'Funk';return{t:t.charAt(0).toUpperCase()+t.slice(1),k:'KeyT'};}
  const F=G.F;if(atc&&atc.on&&F.onGround&&!G.taxiRoute&&F.vel.length()<3&&!WF.runwayAt(F.pos.x,F.pos.z)&&atc.phase==='ground')return{t:'Rollfreigabe anfordern',k:'KeyT'};
  return null;}
let ctxT=0,ctxLast='';
function ctxUpdate(T){if(T-ctxT<0.25)return;ctxT=T;const n=ctxNext(),b=$('ctxBtn'),k=n?n.t:'';if(k===ctxLast)return;ctxLast=k;if(!b)return;
  if(!n){b.classList.add('hidden');return;}b.querySelector('span').textContent=n.t;b.classList.remove('hidden');b.onclick=()=>{const m=ctxNext();if(m)keyAction(m.k);};}
function keyAction(code){
  if(G&&G.tut&&G.tut.s)G.tut.s[code]=true;
  if(state==='replay'){if(code==='Escape'||code==='KeyP'||code==='Backspace')endReplay();else if(code==='Space')rpPause();else if(code==='KeyC'){RP.next=true;RP.lock=true;}else if(code==='KeyH')$('replay').classList.toggle('mini');else if(/^Digit[1-7]$/.test(code))rpCam(+code[5]-1);else if(code==='Home')rpGo(0);else if(code==='KeyL')rpGo(rpLand());else if(code==='KeyE')rpSpeed(1);else if(code==='KeyQ')rpSpeed(-1);else if(code==='ArrowLeft')rpSeek(-5);else if(code==='ArrowRight')rpSeek(5);else if(code==='KeyA'){RP.lock=!RP.lock;rpLbl();}return;}
  if(MP.offen){if(code==='Escape'||code==='KeyY')MP.schliessen();return;}if(code==='KeyY'&&(state==='fly'||state==='pause')){MP.oeffnen();return;}
  if(state==='pause'&&['KeyP','Escape','Tab'].includes(code)){togglePause();return;}
  if(state==='map'){if(['KeyM','Escape'].includes(code)){toggleMap();return;}if(code==='Equal'||code==='NumpadAdd'||code==='BracketRight'){mapZoom(1.5);return;}if(code==='Minus'||code==='NumpadSubtract'||code==='Slash'){mapZoom(1/1.5);return;}if(code==='Delete'||code==='Backspace'||code==='KeyX'){clearWp();return;}if(code==='Digit0'||code==='Numpad0'){mapCenter();return;}}
  if(state==='jobs'){if(code==='Escape'||code==='KeyL'||code==='Backspace')jobsClose();else{const k=/^(Digit|Numpad)([1-4])$/.exec(code);if(k)jobsTake(+k[2]-1);}return;}
  if(state==='photo'){photoKey(code);return;}
  if(code==='KeyK'&&G&&(state==='fly'||state==='pause')){togglePhoto();return;}
  if(state!=='fly'||!G)return;const F=G.F;
  if(G.atGate&&(code==='KeyJ'||code==='KeyU')){startPushback();return;}
  if(code==='Enter'&&!G.apAsk){const n=ctxNext();if(n){keyAction(n.k);return;}}
  if(G.apAsk){if(code==='KeyU'||code==='Digit1'||code==='Numpad1'||code==='Enter'){apEngage(false);return;}if(code==='KeyH'||code==='Digit2'||code==='Numpad2'){apEngage(true);return;}if(code==='Escape'||code==='Backspace'){apAskClose();return;}}
  if(CK.open&&/^(Digit|Numpad)[1-9]$/.test(code)&&CK.key(F,+code.slice(-1)))return;
  switch(code){
    case'KeyX':if(G.cam===5){G.paxS=-(G.paxS||1);G.look.set(0,0);audio.click();break;}CK.toggle();audio.click();break;
    case'KeyR':if(G.tow&&G.tow.attached&&!(F.onGround&&F.vel.length()<1.5)){G.tow.release();audio.click();}else tuerTaste(F);break;/* 17.19: im Stand öffnet R die Haube, unterwegs klinkt es aus */
    case'KeyZ':{if(G.lesson||(G.mission&&!G.mission.contract)){toast('Zeitraffer gibt es im Freiflug und bei Aufträgen');break;}const agl=F.pos.y-S.groundAt(F.pos.x,F.pos.z);if(F.onGround||agl<300){toast('Zeitraffer nur in der Luft, ab 300 m über Grund');break;}const w=(G.warp||1)>=4?1:(G.warp||1)*2;audio.click();setWarp(w,w>1?`Zeitraffer ${w}× – Z schaltet weiter`:'Zeitraffer aus');break;}
    case'KeyG':if(G.gearStuck){G.pump=(G.pump||0)+1;audio.click();pad.rumble(0.15,0.3,90);if(G.pump>=6){G.gearStuck=false;F.gear=true;audio.gear();toast('Fahrwerk ausgefahren und verriegelt ✓',2600);hideEmerg();}else toast(`Handpumpe: ${G.pump} / 6`,900);break;}
      if(F.P.fixedGear)toast('Festes Fahrwerk – immer ausgefahren');else if(F.onGround)toast('Am Boden bleibt das Fahrwerk unten');else{F.gear=!F.gear;audio.gear();toast(F.gear?'Fahrwerk wird ausgefahren':'Fahrwerk wird eingefahren');}break;
    case'KeyF':if(!klapMax(F.P)){toast(F.P.heli?'Ein Helikopter hat keine Klappen':'Dieses Flugzeug hat keine Klappen');break;}if(F.flaps<klapMax(F.P)){F.flaps++;audio.click();toast('Klappen '+F.P.flapNames[F.flaps]);}break;
    case'KeyV':if(F.flaps>0){F.flaps--;audio.click();toast('Klappen '+F.P.flapNames[F.flaps]);}break;
    case'KeyC':if(LOWMEM&&!G.ckWart&&(G.cam+1)%6===1&&CK3.laedt(G)&&!(HANDY&&RBD.hat(G.P))){G.ckWart=true;toast('Cockpit wird geladen …',6000);break;}/* 16.36: am Handy lädt das 3D-Cockpit erst jetzt – bis es da ist, bleibt die Aussensicht */G.cam=(G.cam+(G.ckWart?2:1))%6;G.ckWart=false;if(G.cam===4&&!G.model.userData.parts.gcam)G.cam=5;if(G.cam===5&&!AIRLINER[G.P.id])G.cam=0;G.camSnap=true;G.look.set(0,0);toast(['Verfolgerkamera',HANDY&&!CK3.aktiv(G)&&!RBD.hat(G.P)?'Pilotensicht':'Cockpit','Vorbeiflug-Kamera','Weitwinkel-Kamera','Fahrwerkskamera (Bauch, Blick aufs Bugrad)','Fensterplatz – Ziehen: umschauen, X: Seite wechseln'][G.cam]);break;
    case'KeyM':toggleMap();break;
    case'Tab':if(CK3.lupe())break;/* falls through */
    case'KeyP':case'Escape':togglePause();break;
    case'Space':if(SHOW6&&SHOW6.an()&&SHOW6.rauch())break;dropCrate();break;
    case'KeyH':F.assist=!F.assist;F.gammaT=Math.asin(clamp(F.vel.y/Math.max(F.vel.length(),1),-1,1));toast(F.assist?'Flughilfe EIN (hält die Flugbahn)':'Flughilfe AUS (manuell)');break;
    case'KeyL':if(G.jobIcao)jobsOpen();else if(!G.mission&&!G.lesson)toast('Aufträge gibt es, wenn du an einem Flughafen stehst');break;
    case'KeyN':toast(audio.toggleMute()?'Ton aus – N schaltet ihn wieder ein':'Ton an',audio.muted?3500:1400);break;
    case'KeyU':if(F.P.heli){heliApTaste(F);break;}if(G.ap){apOff('Autopilot AUS');}else if(F.onGround)toast('Autopilot erst in der Luft');else apAskOpen();break;
    case'KeyO':if(!autobrake(F.P)){toast('Dieses Flugzeug hat keine Autobrake');break;}F.autobrake=((F.autobrake|0)+1)%(abMax(F.P)+1);audio.click();toast('Autobrake '+abName(F.P,F.autobrake)+(F.autobrake?' – bremst nach dem Aufsetzen von selbst':''));break;
    case'KeyI':save.settings.units=save.settings.units==='metric'?'aviation':'metric';persist();audio.click();toast(save.settings.units==='metric'?'Einheiten: km/h und Meter':'Einheiten: Knoten und Fuss (wie im Cockpit)');break;
    case'KeyT':{// am Boden abseits der Piste: Rollweg über das echte Netz planen, dann nennt der Funk die Rollwege
      const F=G&&G.F;if(F&&F.onGround&&!G.taxiRoute&&!G.atGate&&!G.push&&F.vel.length()<6&&!WF.runwayAt(F.pos.x,F.pos.z)){try{if(routeToRunway())buildTaxiDots();}catch(e){console.warn('Rollweg',e);}}
      atc.press(atcCtx());break;}
  }
}
addEventListener('keyup',e=>K.delete(REMAP[e.code]??e.code));
addEventListener('blur',()=>{K.clear();if(state==='fly')togglePause();});
let drag=null,lastDrag=0;
$('c').addEventListener('contextmenu',e=>e.preventDefault());
$('c').addEventListener('pointerdown',e=>{if(CK3.pDown(e)){audio.init();return;}drag={x:e.clientX,y:e.clientY};audio.init();});
addEventListener('pointerup',e=>{if(CK3.pUp(e))return;drag=null;lastDrag=performance.now();});
addEventListener('pointermove',e=>{{const r=CK3.pMove(e);if(r==='drag')drag={x:e.clientX,y:e.clientY};else if(r)return;}if(!drag||!G)return;G.look.x-=(e.clientX-drag.x)*0.006;G.look.y=clamp(G.look.y+(e.clientY-drag.y)*0.005,-1.2,1.3);drag={x:e.clientX,y:e.clientY};lastDrag=performance.now();});
// Zoomen (Mausrad, Trackpad-Pinch = Rad mit Strg) gehört dem Spiel – sonst zoomt der Browser die ganze Seite mit
$('c').addEventListener('wheel',e=>{e.preventDefault();if(CK3.rad(e))return;if(G){const d=clamp(e.deltaY,-60,60)*(e.ctrlKey?0.012:0.002);G.zoom=clamp(G.zoom*Math.exp(d),0.45,4);}},{passive:false});
addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault();},{passive:false});
for(const ev of ['gesturestart','gesturechange','gestureend'])addEventListener(ev,e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key)&&state!=='menu')e.preventDefault();});

// ---------- Flug starten ----------
const ringTex=(a,b)=>{const c=document.createElement('canvas');c.width=512;c.height=16;const x=c.getContext('2d');for(let i=0;i<32;i++){x.fillStyle=i%2?a:b;x.fillRect(i*16,0,16,16);}x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,0,512,3);x.fillStyle='rgba(120,70,0,.35)';x.fillRect(0,13,512,3);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t;},RING_TEX=ringTex('#ffb21c','#fff3b0'),RING_TEX_B=ringTex('#22b4ff','#e4f7ff');
const ringMat=(fin)=>new THREE.MeshBasicMaterial({color:0xffffff,map:fin?RING_TEX_B:RING_TEX,transparent:true,opacity:1,fog:env.weather!=='fog',toneMapped:false});
const ringHalo=(r,col)=>{const h=new THREE.Mesh(new THREE.TorusGeometry(r,3.0,8,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,depthWrite:false,fog:true,toneMapped:false}));h.name='halo';return h;};
const crateGeo=new THREE.BoxGeometry(1.4,1.4,1.4),crateMat=new THREE.MeshStandardMaterial({color:0x9a6a36,roughness:0.85});
const chuteGeo=new THREE.SphereGeometry(4,16,8,0,Math.PI*2,0,Math.PI/2),chuteMat=new THREE.MeshStandardMaterial({color:0xff6a1a,roughness:0.7,side:THREE.DoubleSide});
function cleanup(){FX.clearCrash();if(G&&G.puffs){for(const q of G.puffs){scene.remove(q.m);q.m.material.dispose();}G.puffs=[];}try{logCommit();}catch(e){console.warn('Logbuch',e);}{const b=$('tdb');if(b)b.className='';}if(G&&G.cshadow){try{G.cshadow.userData.rt.dispose();}catch(e){}}atc.stop();PARKED.forEach(p=>{if(p.gate||!p.m.visible){p.gate=false;parkVis(p,true);}});wx.set({dir:240},0);audio.setRain&&audio.setRain(0);if(!G)return;if(G.tow)G.tow.dispose();for(const o of G.dyn){scene.remove(o);o.traverse&&o.traverse(q=>{if(q.geometry&&!q.isSprite)q.geometry.dispose();});}/* 16.25: Netze des letzten Flugs freigeben; gemeinsam benutzte lädt die Grafikkarte beim nächsten Mal neu */if(G.rfx)G.rfx.forEach(f=>scene.remove(f.m));if(G.ckM)for(const m of G.ckM){for(const k of['map','emissiveMap','alphaMap','bumpMap','normalMap','roughnessMap'])if(m[k])m[k].dispose();m.dispose();}if(G.P.heli&&G.model)G.model.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k of['map','emissiveMap','alphaMap','bumpMap','normalMap','roughnessMap'])if(m[k])m[k].dispose();});/* die Helikopter malen ihre Bilder auch jedes Mal neu (16 MB) *//* 17.34 (208): das einfache Cockpit wird je Flug neu gemalt – seine zehn Bilder blieben bisher auf der Grafikkarte */G=null;}
// echter Rollhalt (OSM): auf dem Rollweg kurz vor der Haltelinie, Nase zur Piste
function holdStart(A,s,P){const net=taxiNet(A.icao),h=net&&holdFor(net,A,s);if(!h||!net.adj[h.n].length)return null;let best=null;
  for(const k of net.adj[h.n]){const e=net.edges[k],m=e.a===h.n?e.b:e.a,d=Math.abs(toLocal(A,net.X[m],net.Z[m]).across);if(!best||d>best.d)best={m,d,len:e.len};}
  const ux=net.X[best.m]-net.X[h.n],uz=net.Z[best.m]-net.Z[h.n],ul=Math.hypot(ux,uz)||1,back=Math.min(best.len,P.prop?12:30);
  return{x:net.X[h.n]+ux/ul*back,z:net.Z[h.n]+uz/ul*back,yaw:Math.atan2(ux/ul,uz/ul)};}
// 17.2 (Punkt 87): Tag im Jahr aus der Wahl im Menü (null = nur Jahreszeit, 'heute' oder Monat 1–12)
const tagVon=m=>m==='heute'?Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5):+m>=1&&+m<=12?(+m-.5)*30.44:null,zeitVon=t=>{const m=Math.floor(((t%365.25)/30.44)%12)+1;return m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn';};
// 17.37: Wer am Handy auf «Fliegen» tippt, während Häuser und Flugzeuge noch nachladen, hatte beide Speicherspitzen gleichzeitig – erst fertig laden, dann losfliegen
let wartF=null;function wartStart(cfg){if(wartF){wartF.cfg=cfg;return;}const e=document.createElement('div'),t0=performance.now();e.id='anl';e.innerHTML='<b></b><div><i></i></div><span>Häuser und Flugzeuge werden fertig geladen</span>';e.querySelector('b').textContent=PLANES[cfg.plane]?PLANES[cfg.plane].name:'Flug';document.body.append(e);const w=wartF={cfg};
  const h=()=>{const t=performance.now()-t0;e.querySelector('i').style.width=Math.round(96*(1-Math.exp(-t/9000)))+'%';if(!window.__lateDone&&t<45000){setTimeout(h,200);return;}setTimeout(()=>{wartF=null;e.remove();if(state==='menu')startFlight({...w.cfg,__w:1});},500);};h();}
function startFlight(cfg){if(HANDY&&state==='menu'&&!window.__lateDone&&!cfg.__w){wartStart(cfg);return;}
  stelle('Flug wird vorbereitet – '+(PLANES[cfg.plane]?PLANES[cfg.plane].name:cfg.mission||'Mission'));
  VB.flug();RU.neu(`${cfg.plane||cfg.mission||'Mission'}${cfg.ap?' ab '+cfg.ap:''}`);
  LEI.pause(2.5);cfg=MP.cfg(cfg);queueMicrotask(()=>MP.flug());cleanup();audio.init();
  const mission=cfg.dyn||(cfg.mission?MISSIONS.find(m=>m.id===cfg.mission):null);
  const lesson=cfg.lesson?LESSONS.find(l=>l.id===cfg.lesson):null;
  FUELCFG.on=!!(mission||lesson)||save.settings.fuel!=='off';
  const planeId=mission?mission.plane:lesson?lesson.plane:cfg.plane,P=loadP(PLANES[planeId],mission||lesson?'n':save.settings.load||'n');
  const hour=mission?mission.hour:lesson?lesson.hour:cfg.hour,tagF=mission||lesson?null:tagVon(cfg.monat),season0=lesson?null:tagF!=null?zeitVon(tagF):(mission&&mission.season)||cfg.season||(save.free&&save.free.season);
  // im Winter fällt Niederschlag als Schnee (kein Regen auf verschneitem Boden)
  let weather=mission?mission.weather:lesson?lesson.weather:cfg.weather;const mitFront=weather==='front'&&season0!=='winter';if(weather==='front')weather=mitFront?'fair':'snow';if(season0==='winter'&&(weather==='rain'||weather==='storm'))weather='snow';
  const seasonF=weather==='snow'?'winter':season0||'summer';
  env.tag=tagF;env.setTime(hour,weather);
  let pos,yaw,air=!mission&&(lesson?lesson.air:cfg.air);/* Segler am Boden: Schleppstart (tow.js) */
  const at=mission?mission.air:lesson&&lesson.pos;if(at){const p=toXZ(at.lat,at.lon);pos=new THREE.Vector3(p.x,at.alt,p.z);yaw=-at.hdg*DEG;air=true;}
  else{const [apId,rev,mAir]=mission?mission.start:lesson?[lesson.ap,lesson.rev]:[cfg.ap,cfg.rev];const A=AP[apId],s=rev?-1:1;yaw=-A.a+(rev?Math.PI:0);if(mAir)air=true;
    if(air){const aa=lesson&&lesson.airAt||(mAir&&[mAir.dist,mAir.agl]),dist=aa?aa[0]:P.prop?6000:10000;const p=fromLocal(A,-s*(A.len/2+dist),0);let alt=A.elev+(aa?aa[1]:P.prop?420:560);
      for(let d=0;d<=dist+800;d+=150){const q=fromLocal(A,-s*(A.len/2+d),0);alt=Math.max(alt,S.groundAt(q.x,q.z)+(d>dist-1500?280:150));}
      pos=new THREE.Vector3(p.x,alt,p.z);}
    else if(!mission&&!lesson&&cfg.hold&&!P.heli&&!P.glider&&holdStart(A,s,P)){const hs=holdStart(A,s,P);pos=new THREE.Vector3(hs.x,S.heightAt(hs.x,hs.z)+P.gearH,hs.z);yaw=hs.yaw;}
    else if(!mission&&!lesson&&cfg.hold&&!P.heli&&!P.glider){// Rollhalt: neben der Piste vor der Haltelinie, Nase zur Piste
      const sd=A.side||1,p=fromLocal(A,-s*(A.len/2-110),sd*(A.w/2+60));pos=new THREE.Vector3(p.x,S.heightAt(p.x,p.z)+P.gearH,p.z);const dx=-sd*Math.cos(A.a),dz=-sd*Math.sin(A.a);yaw=Math.atan2(-dx,-dz);}
    else{const p=fromLocal(A,-s*(A.len/2-25-(P.prop?0:30)),0);pos=new THREE.Vector3(p.x,A.elev+P.gearH,p.z);}}
  let gateP=null;if((mission?mission.gate:cfg.gate)&&P.cls==='jet'&&(mission||(AP[cfg.ap]&&AP[cfg.ap].icao==='LSZH'))){const cand=PARKED.filter(q=>q.A.icao==='LSZH'&&AIRLINER[q.id]);gateP=cand.find(q=>q.id===planeId&&q.along>1500)||cand.find(q=>q.id===planeId)||cand.sort((a,b)=>b.along-a.along)[0];
    if(gateP){parkVis(gateP,false);gateP.gate=true;pos=gateP.m.position.clone();yaw=gateP.m.rotation.y;air=false;}}
  // andere Flugplätze: Start auf einem echten Standplatz (OSM), Nase in die Box
  let standS=null,standPB=null;if(!mission&&!lesson&&cfg.gate&&!gateP&&AP[cfg.ap]){const A0=AP[cfg.ap],jet=P.cls==='jet'&&!!AIRLINER[planeId],L=standListe(A0.icao,jet,AIRLINER[planeId],planeId);
    if(L.length){const C0=AIRLINER[planeId],back=C0?-C0.ng-(C0.cg||0):2.5/* 17.35: das Bugrad steht auf dem Haltepunkt */,/* 17.35: Räder (zählen doppelt), Flügelspitzen, Heck und der Platz der Fahrzeuge am Bug auf Belag statt in der Wiese */gras=s=>s.q!==null?s.q/2:standGras(A0,s.x-s.fx*back,s.z-s.fz*back,s.fx,s.fz,C0,P),occ=s=>PARKED.some(q=>Math.hypot(q.m.position.x-s.x,q.m.position.z-s.z)<(q.abs?45:30)),pool=L.map(s=>[s,Math.random()*.4+(s.ap?0:1)+gras(s)+(s.zus||0)+(occ(s)?2.2:0)])/* 17.35: besetzte Plätze kommen zuletzt statt gar nicht – das abgestellte Flugzeug räumt den Platz */.sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
      const net=taxiNet(A0.icao),h=jet?holdFor(net,A0,cfg.rev?-1:1):null;
      let notPB=null;const nehme=(s,pb)=>{const x=s.x-s.fx*back,z=s.z-s.fz*back;standS=s;standPB=pb&&{pb,h};pos=new THREE.Vector3(x,S.heightAt(x,z)+P.gearH,z);yaw=Math.atan2(-s.fx,-s.fz);air=false;};for(const s of pool.slice(0,16)){const x=s.x-s.fx*back,z=s.z-s.fz*back;let pb=null;
        if(jet&&h){try{pb=planPushback(net,x,z,[s.fx,s.fz],AIRLINER[planeId]?AIRLINER[planeId].L:30,h.n,{jet:true});}catch(e){pb=null;}if(!pb)continue;if(pushStoesst(pb,AIRLINER[planeId],s.fx,s.fz)){notPB=notPB||[s,pb];continue;}}
        nehme(s,pb);break;}if(!standS&&notPB)nehme(...notPB);}
    // 16.30: Plätze ohne eingezeichnete Standplätze – der Platz eines abgestellten Flugzeugs
    if(!standS){const q=PARKED.filter(q=>q.A&&q.A.icao===A0.icao&&q.m.visible&&!q.gate&&!q.m.userData.bunker&&(AIRLINER[q.id]||!AIRLINER[planeId])).map(q=>[q,Math.random()*.4+standGras(q.A,q.m.position.x,q.m.position.z,-Math.sin(q.m.rotation.y),-Math.cos(q.m.rotation.y),AIRLINER[planeId],P)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])[0];if(q){parkVis(q,false);q.gate=true;const m=q.m.position;yaw=q.m.rotation.y;pos=new THREE.Vector3(m.x,S.heightAt(m.x,m.z)+P.gearH,m.z);standS={x:m.x,z:m.z,fx:-Math.sin(yaw),fz:-Math.cos(yaw)};air=false;}}}
  // abgestellte Flugzeuge, die am Startplatz im Weg stehen, ausblenden (vorher konnte der eigene Jet in einem geparkten stecken)
  if(!air){const own=(AIRLINER[planeId]?AIRLINER[planeId].L:14)/2;for(const q of PARKED){if(!q.m.visible)continue;const ql=(AIRLINER[q.id]?AIRLINER[q.id].L:14)/2;if(Math.hypot(q.m.position.x-pos.x,q.m.position.z-pos.z)<(own+ql)*0.8+4){parkVis(q,false);q.gate=true;}}}
  if(standPB){const hs=AIRL(planeId)*.52+6,W=standPB.pb.path;for(const q of PARKED)if(q.m.visible&&!q.fest&&W.some((p,i)=>i%3===0&&Math.hypot(q.m.position.x-p[0],q.m.position.z-p[1])<hs+AIRL(q.id)*.5)){parkVis(q,false);q.gate=true;}}// 17.35: auch im Weg des Pushbacks steht nichts
  let startAP=null,startRev=false;if(!(mission&&mission.air)){const st=mission?mission.start:lesson?[lesson.ap,lesson.rev]:[cfg.ap,cfg.rev];startAP=AP[st[0]];startRev=!!st[1];}
  if(P.heli&&!air&&!standS&&!(mission&&mission.air)){const st=mission?mission.start:lesson?[lesson.ap,lesson.rev]:[cfg.ap,cfg.rev];const A=AP[st[0]],s=st[1]?-1:1,p=fromLocal(A,-s*(A.len/2-120),A.side*Math.min(75,(A.flatW||100)-30));pos=new THREE.Vector3(p.x,S.heightAt(p.x,p.z)+P.gearH,p.z);}
  const F=P.heli?createHeli(P,pos,yaw,{air,assist:save.settings.assist,speed:25}):createFlight(P,pos,yaw,{air,assist:save.settings.assist,level:LEVEL[save.settings.level]??0.35,speed:P.Vref*1.3});
  if(air&&!P.heli){F.thr=F.eng=P.glider?0:P.prop?0.55:0.42;F.gammaT=mission&&mission.air?-1.5*DEG:-2.5*DEG;if(!P.prop){F.flaps=1;F.flapPos=klapPos(P,1);}}
  else if(!air&&!P.prop&&!P.heli&&!gateP&&!lesson&&!F.cold){F.flaps=startStufe(P);F.flapPos=klapPos(P,F.flaps);}/* 15.25 (28n): Jets stehen auf der Piste mit Startklappen (vorher 0 → Abheben erst 30 kt später) */
  if(gateP){F.brake=true;}
  CK.reset(cfg,F);{const e=$('warp');if(e)e.classList.add('hidden');}
  if(lesson&&lesson.airAt){F.gammaT=0;F.thr=F.eng=0.62;}if(lesson&&lesson.noAssist)F.assist=false;
  const model=optimizeModel(buildModel(planeId,{landingLight:true,livery:myLivery(planeId)}));biegeAn(model,P);scene.add(model);if(SHOW.m)SHOW.m.visible=false;cam.clearViewOffset();setMFade(0);
  F.ct=model.userData.parts.contacts||null;
  G={cfg,mission,F,P,model,dyn:[model],obj:mission?buildObjectives(mission,S,ringOpt(P)):[],oi:0,t:0,cam:0,camSnap:true,look:new THREE.Vector2(),zoom:1,
     crates:mission?(/\bDL?\(/.test(mission.obj.toString())?P.crates:0):lesson?0:P.crates,lesson,tut:lesson?{k:0,alt00:pos.y}:null,boxes:[],fx:[],trail:[],lastTouch:null,done:false,liftMsg:false,comfort:100,rec:[],recT:0,startAP,startRev,flyby:null,camPos:new THREE.Vector3(),lastWarn:'',gh:[],ghN:0};
  if(mission&&!mission.dyn&&career.C.ghost!==false){const gd=career.ghostGet(mission.id);if(gd&&gd.d&&gd.d.length>70){G.ghost={d:gd.d,t:gd.t,m:makeGhost(planeId)};scene.add(G.ghost.m);G.dyn.push(G.ghost.m);}}
  if(P.glider&&!air&&!mission&&!lesson&&cfg.hold){G.tow=createWinch({scene,P,F,heightAt:(x,z)=>WF.heightAt(x,z),toast});}/* 15.15 Windenstart */
  else if(P.glider&&!air&&!mission&&!lesson){G.tow=createTow({scene,buildModel,animateModel,P:PLANES.alpina,F,heightAt:(x,z)=>WF.heightAt(x,z),toast});}
  // Cockpit-Innenraum
  G.cockpit=buildCockpit(model,P);G.ckM=new Set();G.cockpit.traverse(o=>{o.layers.set(1);for(const m of[].concat(o.material||[]))G.ckM.add(m);});
  try{G.cshadow=makeContactShadow(model);scene.add(G.cshadow);G.dyn.push(G.cshadow);{const b=G.cshadow.userData.box.clone().expandByScalar(0.25);b.min.y=P.heli?b.min.y:-P.gearH+0.05;BILD.eigen(model,b);}}catch(e){console.warn('Kontaktschatten',e);G.cshadow=null;}
  G.vap=null;try{vaporSetup();}catch(e){console.warn('Kondensfahnen',e);}
  setupStage3(mission,P);G.atGate=!!gateP;if(gateP&&!mission)G.obj=buildObjectives({obj:({TX})=>[TX()]},S);if(gateP)setupGate();
  if(standS){G.standStart=standS;if(standPB){G.pushPlan=standPB.pb;G.taxiRoute=standPB.pb.taxi;G.taxiHold=standPB.h;G.atGate=true;}
    const msg=G.atGate?`Am Standplatz${standS.ref?' '+standS.ref:''} – Enter/J: Pushback, danach T: Rollfreigabe.`:`Am Standplatz${standS.ref?' '+standS.ref:''} – T: Rollfreigabe anfordern, dann den grünen Punkten folgen.`;setTimeout(()=>{if(G&&!G.push&&G.F&&G.F.onGround)toast(msg,6000);},600);}
  objMeshes(pos,yaw,air,P);ABF.weg();EW.weg();const g0=G,vorA=[];if((gateP||standS)&&!P.heli&&!lesson&&!G.F.P.fighter){const f=()=>{if(G===g0)ABF.start(G,G.F,weather==='snow'||seasonF==='winter');};if(HANDY)vorA.push(['Abfertigung',f]);else try{f();}catch(e){console.warn('Abfertigung',e);}}
  if(mission&&mission.show){const F=G.F;F.flaps=0;F.flapPos=0;F.vel.setLength(195);F.thr=.82;F.eng=.82;}// Flugshow: sauber und schnell in der Luft beginnen
  state='fly';if(HANDY){state='pause';ANL.start(P.name,()=>{if(state==='pause'&&$('pause').classList.contains('hidden')){state='fly';last=performance.now();}},[...vorA,['Landschaft',()=>{if(G===g0)world.updateTrees(pos,true);}]]);}/* 16.37: am Handy kommt die Welt Stück für Stück auf die Grafik */
  ['menu','brief','result','pause','mapov'].forEach(id=>$(id).classList.add('hidden'));$('hud').classList.remove('hidden');chudApply();{const k=$('keys');if(k){if(k.dataset.std==null)k.dataset.std=k.textContent;k.textContent=PLANES[planeId].heli?TASTEN_HELI:k.dataset.std;}}/* 17.6: kompakte oder volle Anzeige bei jedem Abflug neu nach der Fenstergrösse wählen */
  if(!HANDY)world.updateTrees(pos,true);
  // Wetter, Wind, Funk, Verkehr
  let wk=mission?(mission.wind||'light'):lesson?'calm':(cfg.wind||'light');if(weather==='storm'&&(wk==='light'||wk==='calm'))wk='storm';const wp=typeof wk==='string'?WIND_PRESETS[wk]||WIND_PRESETS.light:wk;
  const wdir=(typeof wk==='object'&&wk.dir!=null)?wk.dir:wk==='foehn'?195:(mission&&mission.windDir)||(cfg.windDir??(240+Math.round((Math.random()-0.5)*60)));
  const wet=weather==='rain'||weather==='storm'||weather==='snow';wx.set({...wp,dir:wdir},wet?1:0,weather==='snow');audio.setRain&&audio.setRain(weather==='rain'||weather==='storm'?1:0);G.windDir=wdir;if(mitFront)G.front=createFront({env,wx,setRain:r=>audio.setRain&&audio.setRain(r),toast:(m,d)=>toast(m,d),G,basis:{dir:wdir,spd:wp.spd,gust:wp.gust,turb:wp.turb}});
  world.setSeason(seasonF,tagF!=null&&(weather!=='snow'||zeitVon(tagF)==='winter')?tagF:null);// Jahreszeit aus dem Freiflug-Menü gilt auch für Aufträge/Missionen ohne eigene
  G.ltT=4+Math.random()*6;
  G.hour=hour;G.season=seasonF;G.wxName=weather;if(!mission&&!lesson&&cfg.liveCH&&LIVE){G.live=true;try{applyLive(true);}catch(e){}}
  const dest=G.obj.find(o=>o.type==='land')?.ap||null;
  atc.start({enabled:!lesson&&!(mission&&(mission.race||mission.show))&&!P.heli&&!P.glider&&save.settings.atc!==false,onGround:!air,startAP,dest,callsign:CALLSIGN[planeId]||'HB-XYZ'});
  if(traffic){traffic.on=save.settings.traffic!==false;traffic.quiet=new Set(mission?G.obj.filter(o=>(o.type==='land'||o.type==='spot')&&o.ap).map(o=>o.ap.icao):[]);traffic.reset();}
  if(mission&&mission.race)G.race=true;if(mission&&mission.ski&&G.model.userData.parts.ski)G.model.userData.parts.ski.visible=true;
  if(lesson){toast('Flugschule: '+lesson.name,3500);return;}
  if(G.atGate){toast('Am Gate in Zürich · Pushback mit J (Controller: ◀)',6000);return;}
  if(G.ghost){const g=G;setTimeout(()=>{if(G===g&&state==='fly')toast(`Geisterflug: Rekord ${fmtT(g.ghost.t)} – schlag ihn!`,3500);},4800);}
  toast(air?'Im Anflug – viel Glück!':P.fixedGear?'Vollgas mit W – bei der blauen R-Marke ↓ ziehen':'Vollgas mit W – bei R ↓ ziehen, danach Fahrwerk einfahren (G)',4500);
}
// Ziele: Ringe, Abwurfziele, Flugbahn-Band (auch für Aufträge, die im freien Flug ohne Neustart angenommen werden)
function objMeshes(pos,yaw,air,P){
  let prev=pos.clone();
  G.obj.forEach((o,i)=>{
    if(o.type==='ring'){const m=new THREE.Mesh(new THREE.TorusGeometry(o.r,o.final?1.0:1.5,12,64),ringMat(o.final));m.add(ringHalo(o.r,o.final?0x41d2ff:0xffc23a));
      m.position.set(o.x,o.y,o.z);const nx=G.obj[i+1]||o;let d=o.dir?new THREE.Vector3(o.dir[0],0,o.dir[1]):new THREE.Vector3(nx.x-prev.x,(nx.y-prev.y)*0.3,nx.z-prev.z);
      if(d.lengthSq()<1e-4)d.set(0,0,-1);/* 16.24: Richtungen haben Länge 1 – gerundet oft knapp darunter, dann stand der Ring quer (immer nach Norden) */m.lookAt(m.position.clone().add(d));o.mesh=m;scene.add(m);G.dyn.push(m);prev=m.position.clone();}
    else if(o.type==='drop'){const g=new THREE.Group();
      const hut=new THREE.Mesh(new THREE.BoxGeometry(9,5,12),new THREE.MeshStandardMaterial({color:0x6b4a32,roughness:0.9}));hut.position.y=2.5;g.add(hut);
      const rf=new THREE.Mesh(new THREE.ConeGeometry(9,4.5,4),new THREE.MeshStandardMaterial({color:0x50525a}));rf.position.y=7;rf.rotation.y=Math.PI/4;rf.scale.z=1.35;g.add(rf);
      const tg=new THREE.Mesh(new THREE.RingGeometry(o.r-5,o.r,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3b2f,transparent:true,opacity:0.85,side:THREE.DoubleSide,depthWrite:false}));tg.position.y=1.5;g.add(tg);o.ringMesh=tg;
      const fl=makeGlow([0,22,0],[1,0.3,0.1],[14]);g.add(fl);
      g.position.set(o.x,o.y,o.z);scene.add(g);G.dyn.push(g);o.mesh=g;prev=new THREE.Vector3(o.x,o.y+300,o.z);}
    else prev=new THREE.Vector3(o.x,o.y,o.z);
  });
  // sichtbare Flugbahn durch die Ringe (nicht bei Helikoptern und Rennen mit eigener Linie)
  G.path=null;if(G.obj.some(o=>o.type==='ring')&&!P.heli){G.path=pfadFrei(G.obj,{x:pos.x,y:pos.y-(air?0:P.gearH),z:pos.z,hx:-Math.sin(yaw),hz:-Math.cos(yaw),ground:!air,jet:!P.prop,r:turnRadius(P),gr:climbGrad(null,P,pos.y+600),gnd:hangHoehe},(a,b)=>wayPath(a,b,S,!P.prop));if(G.path.length>4)buildPathRibbon();else G.path=null;
    // Ringe quer zur Bahn ausrichten
    for(const o of G.obj)if(o.type==='ring'&&o.mesh&&o.hd&&!o.dir){const k=o.pi?Math.min(G.path.length-1,o.pi[1]-1):-1,q=k>0?G.path[k]:null,qp=k>2?G.path[k-3]:null,dy=q&&qp?(q.y-qp.y)/Math.max(1,Math.hypot(q.x-qp.x,q.z-qp.z)):0;o.mesh.lookAt(o.mesh.position.clone().add(new THREE.Vector3(o.hd[0],dy*0.5,o.hd[1])));}}
  G.pred=new THREE.Mesh(new THREE.RingGeometry(4,7,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));G.pred.visible=false;scene.add(G.pred);G.dyn.push(G.pred);
  refreshRings();
  {const mission=G.mission;inhalt();if(ALB){ALB.neu();LAG.neu(G,!G.lesson&&(!mission||!!mission.contract)&&!(mission&&(mission.week||mission.contract&&mission.contract.daily)));}if(mission&&mission.comfort&&(mission.contract||mission.gesch!=null))PAX.start(G);else PAX.aus();}
}
// kurzer Leucht-Impuls beim Durchfliegen eines Rings
function ringPop(o){if(!o.mesh)return;const m=new THREE.Mesh(o.mesh.geometry,new THREE.MeshBasicMaterial({color:o.final?0x7fe3ff:0xffe08a,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  m.position.copy(o.mesh.position);m.quaternion.copy(o.mesh.quaternion);scene.add(m);(G.rfx=G.rfx||[]).push({m,t:0});}
function ringFx(dt){if(!G||!G.rfx||!G.rfx.length)return;for(const f of G.rfx){f.t+=dt;f.m.scale.setScalar(1+f.t*2.2);f.m.material.opacity=Math.max(0,0.9*(1-f.t/0.7));}
  G.rfx=G.rfx.filter(f=>{if(f.t<0.7)return true;scene.remove(f.m);f.m.material.dispose();return false;});}
function refreshRings(){PATH_U.uOi.value=G.oi;G.obj.forEach((o,i)=>{if(o.type!=='ring'||!o.mesh)return;if(i<G.oi){o.mesh.visible=false;return;}const m=o.mesh.material;m.opacity=i===G.oi?1:0.32;o.mesh.scale.setScalar(i===G.oi?1:0.9);const h=o.mesh.getObjectByName('halo');if(h)h.visible=i===G.oi;});}
function dropCrate(){
  if(G.P.amphib){dropWater();return;}
  const F=G.F;if(F.onGround||G.crates<=0){toast(G.crates<=0?'Keine Kisten an Bord':'Am Boden nicht möglich');return;}
  G.crates--;audio.click();
  const g=new THREE.Group();g.add(new THREE.Mesh(crateGeo,crateMat));const ch=new THREE.Mesh(chuteGeo,chuteMat);ch.position.y=7;ch.visible=false;g.add(ch);
  const lines=new THREE.Mesh(new THREE.ConeGeometry(4,6,8,1,true),new THREE.MeshBasicMaterial({color:0xdddddd,wireframe:true}));lines.position.y=3.8;lines.visible=false;g.add(lines);
  g.position.copy(F.pos).add(new THREE.Vector3(0,-F.P.bellyH-1.5,0));scene.add(g);G.dyn.push(g);
  G.boxes.push({g,ch,lines,v:F.vel.clone(),t:0,landed:false});
}
function crateStep(p,v,t,dt){const chute=t>0.9;v.y-=9.81*dt;if(chute){const k=Math.exp(-dt*1.1);v.x*=k;v.z*=k;v.y=-6+(v.y+6)*Math.exp(-dt*2.2);}else v.multiplyScalar(1-0.02*dt);p.addScaledVector(v,dt);}

// ---------- Bewertung ----------
// Aussenlandung: Sinkrate, Tempo (nahe Überziehgeschwindigkeit ist gut), Querlage, Gelände (eben, kein Hang)
function gradeOutlanding(ev,F){const P=F.P,lin=(v,g,b)=>clamp(1-(v-g)/(b-g),0,1),V=F.vel.length(),vs=P.Vs||P.Vr*0.85;
  const s1=lin(ev.sink||0,0.8,P.ldgSink*1.6)*25,s2=lin(V/vs,1.15,1.9)*25,s3=lin(Math.abs(ev.bank||0),2,10)*25,sl=WF.slopeAt(F.pos.x,F.pos.z),s4=lin(sl,0.03,0.14)*25,tot=s1+s2+s3+s4;
  return{letter:tot>=90?'S':tot>=76?'A':tot>=60?'B':tot>=45?'C':'D',out:true,parts:[['Sinkrate',s1,(ev.sink||0).toFixed(1)+' m/s'],['Tempo',s2,Math.round(V*3.6)+' km/h'],['Querlage',s3,Math.abs(ev.bank||0).toFixed(1)+'°'],['Gelände',s4,'Hang '+(sl*100).toFixed(0)+' %']]};}
function gradeLanding(ev,F){
  const A=ev.rw,P=F.P;const l=toLocal(A,ev.x,ev.z);const dir=new THREE.Vector3(A.sin,0,-A.cos);const s=F.vel.dot(dir)>=0?1:-1;
  const td=s>0?l.along+A.len/2:A.len/2-l.along;const aim=A.len>=2400?400:A.len>=1200?250:150;
  const lin=(v,g,b)=>clamp(1-(v-g)/(b-g),0,1);
  const sG=({small:0.9,regional:1.0,jet:1.1}[P.cls]??1.4),s1=lin(ev.sink,sG,P.ldgSink*1.25)*25;
  const s2=lin(Math.abs(l.across),A.w*0.08,A.w*0.42)*25;
  const s3=td<aim*0.4?clamp(td/(aim*0.4),0,1)*25:td<=aim*1.6?25:lin(td,aim*1.6,aim*3.2)*25;
  const [p0,p1]={small:[2,11],regional:[1.5,8],jet:[1.5,7.5]}[P.cls]||[2,11];/* 15.23: F/L-18D (fighter) – vorher Absturz beim Aufsetzen */const pp=ev.pitch<p0?lin(p0-ev.pitch,0,4):ev.pitch>p1?lin(ev.pitch-p1,0,4):1;
  const s4=lin(ev.bank,2,10)*15+pp*10;const tot=s1+s2+s3+s4;
  const letter=tot>=90?'S':tot>=76?'A':tot>=60?'B':tot>=45?'C':'D';
  const parts=[['Sinkrate',s1,ev.sink.toFixed(1)+' m/s'],['Mittellinie',s2,Math.abs(l.across).toFixed(1)+' m daneben'],['Aufsetzpunkt',s3,Math.round(td)+' m nach Schwelle'],['Fluglage',s4,`Neigung ${ev.bank.toFixed(0)}°, Nase ${ev.pitch.toFixed(0)}°`]];
  const appr=gradeApproach(A,s,F);if(appr)parts.push(['Anflug',appr.tot/4,appr.txt]);
  return{ap:A,tot,letter,appr,parts};
}
// Anflug-Wertung (15.0): die letzten 3 km vor der Schwelle (ab 300 m) – Gleitpfad, Tempo gegenüber Vref, Mittellinie
const SLOPE=new Map();
function apprSample(F,agl,dt){if(F.onGround||agl>700){return;}G.apT=(G.apT||0)+dt;if(G.apT<0.25)return;G.apT=0;const a=G.apS||(G.apS=[]);
  a.push({x:F.pos.x,z:F.pos.z,y:F.pos.y,v:F.ias??F.vel.length(),t:G.t});while(a.length&&G.t-a[0].t>120)a.shift();}
function gradeApproach(A,s,F){const S0=G.apS||[],P=F.P;if(P.heli||P.glider)return null;const key=A.id+(s<0?'r':'');
  if(!SLOPE.has(key)){let d=3;try{const fs=finalSlope(A,s<0,S,!P.prop);if(fs.deg<20)d=Math.max(3,fs.deg);}catch(e){}SLOPE.set(key,Math.tan(d*DEG));}
  const g=SLOPE.get(key);let n=0,eh=0,ev=0,el=0;
  for(const q of S0){if(G.t-q.t>90)continue;const l=toLocal(A,q.x,q.z),dB=-(s>0?l.along+A.len/2:A.len/2-l.along);if(dB<300||dB>3000||Math.abs(l.across)>400)continue;
    const dh=q.y-(A.elev+15+dB*g);n++;eh+=dh*dh;ev+=Math.abs(q.v-P.Vref*1.08);el+=l.across*l.across;}
  if(n<6)return null;const rh=Math.sqrt(eh/n),mv=ev/n,rl=Math.sqrt(el/n),lin=(v,a,b)=>clamp(1-(v-a)/(b-a),0,1);
  const tot=lin(rh,8,45)*40+lin(mv,2.5,12)*35+lin(rl,10,80)*25,letter=tot>=90?'S':tot>=76?'A':tot>=60?'B':tot>=45?'C':'D';
  const kt=UNITS.mode!=='metric';return{tot,letter,txt:`Note ${letter} · Gleitpfad ±${kt?Math.round(rh*3.28)+' ft':Math.round(rh)+' m'} · Tempo ±${kt?Math.round(mv*1.944)+' kt':Math.round(mv*3.6)+' km/h'} · Mittellinie ±${Math.round(rl)} m`};}


// ---------- Bodennähe beim Landen: Balken, Trend, Zeit bis zum Aufsetzen, Abfang-Hinweis ----------
function groundCue(F,P,agl,dt){const el=$('gnd');if(!el)return;if(G.tdbUntil!=null&&G.t>G.tdbUntil){G.tdbUntil=null;$('tdb').classList.remove('on');}const range=P.heli?25:P.cls==='small'?30:50,vs=F.vel.y,down=P.fixedGear||P.heli||F.gearPos>0.5;
  const C=G.gc||(G.gc={on:el.classList.contains('on'),fl:$('flare').classList.contains('on')?1:0,last:0});
  const show=!F.onGround&&!F.crashed&&agl<range*1.25&&agl>-1&&down&&vs<1.5&&(F.airTime||0)>3;
  if(show!==C.on){C.on=show;el.classList.toggle('on',show);}
  if(!show){if(C.fl){C.fl=0;$('flare').classList.remove('on');}return;}
  const k=clamp(agl/range,0,1),sink=Math.max(0,-vs),lim=P.ldgSink||2.5,cls=sink>lim?'red':sink>lim*0.7?'amber':'';
  if(cls!==C.cls){el.classList.remove('red','amber');if(cls)el.classList.add(cls);C.cls=cls;}
  $('gplane').style.bottom=(k*100)+'%';const k3=clamp((agl+vs*3)/range,0,1);const lo=Math.min(k,k3),hi=Math.max(k,k3);setSty('gtrend','bottom',(lo*100)+'%');setSty('gtrend','height',((hi-lo)*100)+'%');
  setTxt('gval',(save.settings.units==='metric'?Math.max(0,Math.round(agl)):Math.max(0,Math.round(agl*3.281)))+(save.settings.units==='metric'?' m':' ft'));
  setTxt('gtime',sink>0.3?`Boden in ${Math.max(0,agl/sink).toFixed(1)} s`:'hält Höhe');
  // Abfangen: knapp über dem Boden noch zu schnell sinkend
  const fh=P.heli?3:P.cls==='small'?5:P.cls==='regional'?8:11,need=agl<fh&&sink>lim*0.75&&!P.heli;
  if(need&&!C.fl){C.fl=1;$('flare').classList.add('on');if(G.t-C.last>6){C.last=G.t;audio.click&&audio.click();}}else if(!need&&C.fl&&(agl>fh*1.6||sink<lim*0.5)){C.fl=0;$('flare').classList.remove('on');}}

// ---------- Simulation ----------
// Zeitraffer (Z): 1× → 2× → 4× → 1×, nur in der Luft ab 300 m über Grund (Physik in kleinen Schritten, also gleich genau)
function setWarp(w,msg){if(!G)return;G.warp=w;const e=$('warp');if(e){e.textContent=w>1?`Zeitraffer ${w}×`:'';e.classList.toggle('hidden',w<=1);}if(msg)toast(msg,1800);}
// 16.42 (Punkt 107): Steuern mit dem Daumen. Links/rechts gibt die Querlage vor, nicht die Drehrate: Knüppel halb nach rechts = halbe Schräglage, loslassen = waagrecht.
// Auf/ab ändert die Flugbahn, loslassen hält sie; fast waagrecht rastet sie ein. Am Boden lenkt der Knüppel das Bugrad, und auf der Piste hält das Flugzeug von selbst die Mitte.
function touchSteuer(F,ctl,dt,inv){const m=Math.hypot(TOUCH.x,TOUCH.y),q=m<0.07?0:Math.pow((m-0.07)/0.93,1.55)/m,k=1-Math.exp(-dt*(m<0.07?16:11));TOUCH.sx=(TOUCH.sx||0)+(TOUCH.x*q-(TOUCH.sx||0))*k;TOUCH.sy=(TOUCH.sy||0)+(TOUCH.y*q-(TOUCH.sy||0))*k;
  const x=Math.abs(TOUCH.sx)<0.004?0:TOUCH.sx,y=Math.abs(TOUCH.sy)<0.004?0:TOUCH.sy,P=F.P,frei=!ctl.roll&&!ctl.pitch&&!ctl.yaw;if(TOUCH.yaw)ctl.yaw=TOUCH.yaw;
  if(Math.abs(y)>Math.abs(ctl.pitch))ctl.pitch=y*inv;
  if(P.heli||!F.assist||G.ap||!HANDY){if(Math.abs(x)>Math.abs(ctl.roll))ctl.roll=-x;return;}
  if(F.onGround){if(Math.abs(x)>Math.abs(ctl.roll))ctl.roll=-x*0.5;const V=F.vel.length();
    if(x){if(!TOUCH.yaw)ctl.yaw=-x;TOUCH.gera=0;}
    else if(frei&&!TOUCH.yaw&&V>9){const A=WF.runwayAt(F.pos.x,F.pos.z);if(A){const l=toLocal(A,F.pos.x,F.pos.z),e=new THREE.Euler().setFromQuaternion(F.q,'YXZ').y,sd=Math.cos(wrapA(-e-A.a))>=0?1:-1,soll=A.a+(sd<0?Math.PI:0)-clamp(l.across*sd/Math.max(60,V*3.2),-0.10,0.10),er=wrapA(soll+e);
      if(Math.abs(er)<0.35){TOUCH.gera=Math.min(1,(TOUCH.gera||0)+dt*1.5);ctl.yaw=clamp(-er*5,-0.6,0.6)*TOUCH.gera;}}}
    return;}
  // in der Luft: Querlage nach Knüppelstellung (nur wenn nichts anderes steuert)
  if(ctl.roll)return;const mb=(P.fighter?75:P.cls==='jet'?38:P.cls==='regional'?42:50)*DEG,bk=F.bank||0,want=-x*mb,br=TOUCH.pb==null?0:(bk-TOUCH.pb)/Math.max(dt,1e-3);TOUCH.pb=bk;
  if(!x&&Math.abs(bk)<1.1*DEG&&Math.abs(br)<2.5*DEG){ctl.roll=0;}else ctl.roll=clamp((want-bk)/((P.fighter?22:13)*DEG)-br*0.35,-1,1);
  if(!y&&F.gammaT!=null&&Math.abs(F.gammaT)<1.1*DEG&&F.airTime>12&&!F.steigA){const agl=F.pos.y-S.groundAt(F.pos.x,F.pos.z);if(agl>150)F.gammaT*=Math.exp(-dt*1.5);}}
function step(dt){
  const F=G.F;LAGE.aus(F);G.t+=dt;
  if(G.t>=G.ghN&&!F.crashed&&G.gh.length<28000){G.ghN+=0.25;const q=F.q;G.gh.push(Math.round(F.pos.x*10)/10,Math.round(F.pos.y*10)/10,Math.round(F.pos.z*10)/10,Math.round(q.x*1e3)/1e3,Math.round(q.y*1e3)/1e3,Math.round(q.z*1e3)/1e3,Math.round(q.w*1e3)/1e3);}
  if(G.ghost){const d=G.ghost.d,n=d.length/7,f=Math.min(n-1.001,G.t/0.25),i=Math.floor(f),u=f-i,a=i*7,b=a+7,m=G.ghost.m;m.visible=G.t/0.25<n-1;
    m.position.set(d[a]+(d[b]-d[a])*u,d[a+1]+(d[b+1]-d[a+1])*u,d[a+2]+(d[b+2]-d[a+2])*u);_gq1.set(d[a+3],d[a+4],d[a+5],d[a+6]).normalize();_gq2.set(d[b+3],d[b+4],d[b+5],d[b+6]).normalize();m.quaternion.slerpQuaternions(_gq1,_gq2,u);}
  const inv=save.settings.invert?-1:1;
  // Tastatur: Ausschlag wächst mit der Haltedauer (kurz tippen = feine Korrektur, halten = voller Ausschlag)
  const kh=G.kh||(G.kh={l:0,r:0,u:0,d:0}),kL=K.has('ArrowLeft')||K.has('KeyA'),kR=K.has('ArrowRight')||K.has('KeyD'),kU=K.has('ArrowUp'),kD=K.has('ArrowDown');
  kh.l=kL?kh.l+dt:0;kh.r=kR?kh.r+dt:0;kh.u=kU?kh.u+dt:0;kh.d=kD?kh.d+dt:0;const rmpR=t=>0.3+0.7*Math.min(1,t/1.0),rmpP=t=>0.35+0.65*Math.min(1,t/0.8);
  const ctl={pitch:((kD?rmpP(kh.d):0)-(kU?rmpP(kh.u):0))*inv,roll:(kL?rmpR(kh.l):0)-(kR?rmpR(kh.r):0),yaw:(K.has('KeyQ')?1:0)-(K.has('KeyE')?1:0)};
  const gp=pad.connected&&state!=='map';let gpYawL=false,gpYawR=false,thrUp=K.has('KeyW')?1:0,thrDn=K.has('KeyS')?1:0;
  if(gp){const sp=parseFloat(save.settings.padSensS||1),cv=v=>Math.sign(v)*Math.pow(Math.abs(v),1.5)*sp;
    if(Math.abs(pad.ly)>Math.abs(ctl.pitch))ctl.pitch=clamp(cv(pad.ly),-1,1)*inv;if(Math.abs(pad.lx)>Math.abs(ctl.roll))ctl.roll=clamp(-cv(pad.lx),-1,1);
    gpYawL=pad.down.has(BTN.L1);gpYawR=pad.down.has(BTN.R1);if(gpYawL||gpYawR)ctl.yaw=(gpYawL?1:0)-(gpYawR?1:0);if(pad.ax&&pad.ax.yaw!=null&&Math.abs(pad.ax.yaw)>0.02)ctl.yaw=clamp(-pad.ax.yaw,-1,1);
    thrUp=Math.max(thrUp,pad.r2>0.06?pad.r2:0);thrDn=Math.max(thrDn,pad.l2>0.06?pad.l2:0);
    if(G.cam!==2&&(Math.abs(pad.rx)>0||Math.abs(pad.ry)>0)){G.look.x-=pad.rx*dt*2.2;G.look.y=clamp(G.look.y+pad.ry*dt*1.6,-1.2,1.3);lastDrag=performance.now();}}
  if(TOUCH.on)touchSteuer(F,ctl,dt,inv);
  if(G.ap){
    if(Math.abs(ctl.pitch)>0.15||Math.abs(ctl.roll)>0.15){apOff('Autopilot AUS (Steuereingabe)');}
    else apStep(F,ctl,dt,thrUp,thrDn,gpYawL,gpYawR);
  }
  if(!thrUp&&F.thr>=0.995)G.togaB=1;else if(F.thr<0.9)G.togaB=0;/* 17.12: TOGA erst, wenn man die Schubtaste loslässt und nochmals drückt – vorher gab gehaltenes W immer vollen Schub */
  if(!G.ap&&thrUp){F.thr=Math.min(1,F.thr+dt*0.6*thrUp);
    // 16.27: voller Startschub (TOGA)
    if(F.thr>=1&&G.togaB&&(F.flex>0&&F.flex<0.995||F.cl<0.985)&&!F.toga&&(G.togaT=(G.togaT||0)+dt)>0.12){F.toga=true;toast('TOGA – voller Startschub',1800);}}else G.togaT=0;if(F.thr<0.5)F.toga=false;
  if(F.onGround&&F.flex>0&&F.flex<0.93&&!G.flexT&&F.vel.length()>4){G.flexT=1;if(!HANDY)toast(`Startschub reduziert auf ${Math.round(F.flex*100)} % – reicht für Piste und Gewicht. Voller Schub (TOGA): Schubtaste loslassen und nochmals drücken.`,4200);}
  if(!G.ap&&gp&&pad.ax&&pad.ax.thr!=null&&!F.P.heli){const v=pad.ax.thr<0.03?0:pad.ax.thr>0.97?1:pad.ax.thr;if(G.axT==null)G.axT=v;else if(Math.abs(v-G.axT)>0.012){G.axT=v;F.thr=v;}}
  if(!G.ap&&thrDn)F.thr=Math.max(0,F.thr-dt*0.6*thrDn);
  F.brake=K.has('KeyB')||(gp&&pad.down.has(BTN.X))||!!(G.ap&&G.ap.abrk)||!!(G.pbrk&&F.onGround);F.sbL=F.onGround?0:G.sbrk||0;
  // 16.0: Autothrust ohne Autopilot (A/THR am Bedienfeld)
  if(G.athr&&!G.ap){if(thrUp||thrDn||F.onGround){G.athr=null;if(!F.onGround)toast('Autothrust AUS (Schubhebel)',1500);}else{const A=G.athr,v=F.vel.length(),er=Math.max(A.spd,stallSpeed(F)*1.2)-v;if(A.ti==null)A.ti=F.thr;A.ti=clamp(A.ti+er*0.012*dt,0,1);F.thr=clamp(A.ti+er*0.045+Math.asin(clamp(F.vel.y/Math.max(v,1),-1,1))*2.2,0,1);}}
  // Wind & Turbulenz
  {const agl0=F.pos.y-S.groundAt(F.pos.x,F.pos.z);wx.terrain(dt,F.pos,S,G.hour);WF.wind=wx.update(dt,agl0);F.wv=(F.wv??Math.hypot(WF.wind.x,WF.wind.z))+(Math.hypot(WF.wind.x,WF.wind.z)-(F.wv??0))*Math.min(1,dt/40);/* mittlerer Wind für die Bahnplanung */wx.kick(F,dt);if(G.therm){G.lift=thermalLift(F.pos.x,F.pos.y,F.pos.z,agl0);WF.wind.y+=G.lift;}}
  const wasGround=F.onGround;
  F.apIn=!!G.ap;liveTick(dt);
  // nach der Landung: Weg zu einem freien Standplatz (OSM) – vom Stand zum Stand
  if(G.arrAP&&!G.arrDone&&F.onGround&&!G.push&&F.vel.length()<13&&!WF.runwayAt(F.pos.x,F.pos.z)&&(!G.arrTry||performance.now()-G.arrTry>4000)){G.arrTry=performance.now();
    const A=G.arrAP,net=taxiNet(A.icao),L=net?standListe(A.icao,F.P.cls==='jet',AIRLINER[F.P.id],F.P.id):[];
    if(L.length){const occ=s=>PARKED.some(q=>q.m.visible&&Math.hypot(q.m.position.x-s.x,q.m.position.z-s.z)<(q.abs?45:30)),e=new THREE.Euler().setFromQuaternion(F.q,'YXZ');
      const cand=L.filter(s=>!occ(s)).sort((a,b)=>Math.hypot(a.x-F.pos.x,a.z-F.pos.z)+(a.ap?0:600)+(a.zus?900:0)-Math.hypot(b.x-F.pos.x,b.z-F.pos.z)-(b.ap?0:600)-(b.zus?900:0)).slice(0,5);let best=null;
      for(const s of cand){const r=route(net,F.pos.x,F.pos.z,s.n,{jet:F.P.cls==='jet',maxD:200,heading:[-Math.sin(e.y),-Math.cos(e.y)]});if(r&&(!best||r.len<best.r.len))best={s,r};}
      G.arrDbg={n:L.length,c:cand.length,ok:!!best};if(best){G.arrDone=true;if(best.s.ex!==undefined)best.r.pts.push([best.s.ex,best.s.ez]);best.r.pts.push([best.s.x,best.s.z]);G.taxiRoute=best.r;G.taxiHold={x:best.s.x,z:best.s.z,fx:best.s.fx,fz:best.s.fz,ref:best.s.ref,stand:true};buildTaxiDots();audio.chime();
        toast(`Willkommen in ${A.name}! Rollen Sie zum Standplatz${best.s.ref?' '+best.s.ref:''}${best.r.names.length?' via '+best.r.names.slice(0,5).join(', '):''} – den grünen Punkten nach.`,7000);}}}
  const dk=dockTick(F);
  if(G.taxiHold&&G.taxiHold.stand&&!G.parked&&F.onGround&&F.vel.length()<(dk?0.4:1.5)&&(dk?dk.d<2.5&&Math.abs(dk.l)<6:Math.hypot(F.pos.x-G.taxiHold.x,F.pos.z-G.taxiHold.z)<14)){G.parked=true;if(G.taxiDots)G.taxiDots.visible=false;audio.chime();toast(dk?`Angedockt: ${Math.abs(dk.d).toFixed(1)} m ${dk.d<0?'zu weit':'vor der Marke'}, ${Math.abs(dk.l).toFixed(1)} m neben der Linie · ${Math.abs(dk.d)<0.8&&Math.abs(dk.l)<0.8?'perfekt':Math.abs(dk.d)<2&&Math.abs(dk.l)<2?'gut':'geht besser'}`:'Parkposition erreicht – Bremse setzen, Triebwerke aus. Schöner Flug!',6000);dockTick(F);}
  if(G.taxiDots&&G.taxiDots.visible&&G.taxiHold&&!G.taxiHold.stand&&F.onGround&&Math.hypot(F.pos.x-G.taxiHold.x,F.pos.z-G.taxiHold.z)<28){G.taxiDots.visible=false;audio.chime();toast('Rollhalt erreicht – T: Startfreigabe anfordern, dann auf die Piste rollen.',4500);}
  CK.update(F,dt);
  COP.tick(G,F,dt);if(G.parked&&F.cold&&!F.cold.ok)F.cold.zu=true;if(G.abstT>0&&(G.abstT-=dt)<=0&&!(F.cold&&!F.cold.ok))motorAus(F);if(G.parked&&F.cold&&!F.cold.ok&&F.eng<.08&&!G.ausst){G.ausst=1;audio.chime();try{G.ausOk=ABF.ankunft(G,F);}catch(e){console.warn('Aussteigen',e);}}
  if(G.lesson&&G.lesson.engFail&&!G.done){F.thr=0;F.eng=Math.min(F.eng,0.02);if(F.cold)F.cold.ok=false;}// Notlande-Lektion: Motor steht
  if(G.tow&&!G.tow.done&&!G.done)G.tow.update(dt,F,ctl);
  F.vmo=F.P.heli||F.P.fighter?0:vmoAt(F.P,F.pos.y).tas;
  if(F.onGround&&!G.standTip&&F.brake&&F.thr>0.25&&F.vel.length()<1){G.standTip=1;toast('Start aus dem Stand: Bremse (B) halten, Schub hochfahren – Airliner etwa 40–55 %, dann B loslassen und Vollschub.',5500);}
  if(F.skid&&!G.skidTip){G.skidTip=1;toast('Die Räder rutschen – zu viel Schub auf der Bremse. Schub zurück oder Bremse lösen.',4500);}/* 15.17: Widerstandsanstieg an der Höchstgeschwindigkeit (flight.js) */
  if(G.push)pushTick(F,dt);else if(F.P.heli){ctl.coll=gp&&pad.ax&&pad.ax.thr!=null?clamp((pad.ax.thr-0.5)*2.2,-1,1):thrUp-thrDn;const as=F.assist;if(G.hap)heliApTick(F,ctl,dt,thrUp-thrDn);const n=Math.ceil(dt/(1/120));for(let i=0;i<n;i++)stepHeli(F,ctl,dt/n,WF);F.assist=as;if(F.ruettel>0.05)G.shake=Math.max(G.shake||0,F.ruettel*0.05);}else{if(G.ap&&F.steigA)F.steigA=false;const n=Math.ceil(dt/(1/120));for(let i=0;i<n;i++)stepFlight(F,ctl,dt/n,WF);}
  // Kisten
  for(const b of G.boxes){if(b.landed){b.t+=dt;if(b.t>12)b.g.visible=false;continue;}b.t+=dt;crateStep(b.g.position,b.v,b.t,dt);const chute=b.t>0.9;b.ch.visible=b.lines.visible=chute;
    const gh=S.groundAt(b.g.position.x,b.g.position.z);if(b.g.position.y<=gh+0.7){b.landed=true;b.t=0;b.g.position.y=gh+0.7;b.ch.visible=b.lines.visible=false;
      const o=G.obj[G.oi];if(o&&o.type==='drop'){const d=Math.hypot(b.g.position.x-o.x,b.g.position.z-o.z);if(d<o.r){if(d<10)award('treffer');toast(`Treffer bei ${o.name}! ${Math.round(d)} m vom Ziel`);audio.chime();o.ringMesh.material.color.set(0x3ddc6a);G.oi++;refreshRings();}else toast(`Daneben – ${Math.round(d)} m vom Ziel`);}}}
  const o=G.obj[G.oi];
  if(o&&o.type==='drop'&&G.crates===0&&G.boxes.every(b=>b.landed)&&!G.done)return finish(false,'Keine Kisten mehr an Bord.');
  // Ereignisse
  for(const ev of F.events){
    if(ev.type==='wirbelring')toast('Wirbelring! Der Helikopter sackt im eigenen Abwind durch – Nase vor und Fahrt aufnehmen.',4200);
    if(ev.type==='liftoff'&&!G.liftMsg){G.liftMsg=true;toast(F.P.heli?(F.P.fixedGear?'Abgehoben! Nase vor zum Losfliegen, alles loslassen = schweben':'Abgehoben! Nase vor zum Losfliegen, Fahrwerk einfahren mit G')+' · Autopilot U':F.P.fixedGear?'Abgehoben! Klappen einfahren mit V':'Abgehoben! Fahrwerk einfahren mit G');}
    if(ev.type==='liftoff')atc.event('liftoff');
    if(ev.type==='nosedown'&&!F.water){audio.nose&&audio.nose(ev.rate);G.shake=Math.max(G.shake||0,0.04+Math.min(0.25,ev.rate*3));pad.rumble(0.25,0.2,120);}
    if(ev.type==='touchdown'&&ev.rw&&!ev.water&&F.airTime>20&&!G.mission){G.arrAP=ev.rw;G.arrDone=false;G.arrTry=0;G.parked=false;}
    if(ev.type==='touchdown'){G.recTd=G.rec.length;pad.rumble(Math.min(1,0.25+ev.sink*0.18),0.5,180+ev.sink*60);if(!G.lesson){const ap0=ev.rw||WF.airportZone(F.pos.x,F.pos.z);if(ap0)markVisit(ap0);}atc.event('touchdown',{ap:ev.rw||WF.airportZone(F.pos.x,F.pos.z)});if(G.mission&&G.mission.comfort&&ev.sink>2.2)G.comfort-=Math.min(30,(ev.sink-2.2)*15);audio.touch(ev.sink);if(ev.heli){const gr=heliGrade(ev);G.lastTouch=gr;toast(`Landung ${gr.letter} · Sinkrate ${ev.sink.toFixed(1)} m/s`,2600);}else if(ev.rw){const gr=gradeLanding(ev,F);G.lastTouch=gr;G.tdLetter=gr.letter;G.tdAppr=gr.appr?gr.appr.letter:null;if(gr.appr&&!G.mission&&!G.lesson)toast('Anflug: '+gr.appr.txt,5000);}}
    if(ev.type==='touchdown'&&!ev.water){stoss(ev.sink);touchFx(F,ev);if(ev.rw&&!wx.snow&&!F.P.heli){if(!SPUR)SPUR=createSpuren({scene,hoehe:(x,z)=>S.heightAt(x,z)});SPUR.aufsetzen(F,F.ct,ev.sink);}if(ev.pitch<-2.5)toast('Bugrad zuerst aufgesetzt – harte Landung. Kurz vor dem Aufsetzen die Nase leicht anheben (↓).',4500);}
    if(ev.type==='touchdown'&&ev.water){audio.splash(1.5);G.waterTouch=ev.sink;}
    if(ev.type==='touchdown'){const so=G.obj[G.oi];if(so&&so.type==='spot'&&(ev.rw===so.ap)){const al=toLocal(so.ap,ev.x,ev.z).along,d=Math.abs(al-(-so.ap.len/2+so.tgt));(G.spots=G.spots||[]).push(d);G.oi++;audio.chime();toast(`Ziellandung ${so.k}/${so.n}: ${d.toFixed(1)} m neben der Linie${so.k<so.n?' – Vollgas und durchstarten!':''}`,3200);}}
    if(ev.type==='outlanding'){audio.touch(ev.sink||1);const gr=gradeOutlanding(ev,F);G.lastTouch=gr;G.tdLetter=gr.letter;toast(`Aussenlandung geglückt · Note ${gr.letter}`,3200);}
    if(ev.type==='crash'){audio.crash();pad.rumble(1,1,900);boom(F.pos);G.model.visible=false;{const g=G;setTimeout(()=>{if(G===g&&!g.done&&state!=='replay')finish(false,ev.reason);},2600);}}
  }
  F.events.length=0;
  if(F.crashed)return;
  if(attr&&!G.lesson){const c=attr.collect(F.pos);if(c){save.edelweiss=c.ids.filter(i=>i<EWZ);save.edelweissBO=c.ids.filter(i=>i>=EWZ&&i<EWC).map(i=>i-EWZ);save.edelweissCH=c.ids.filter(i=>i>=EWC).map(i=>i-EWC);persist();audio.chime();pad.rumble(0.2,0.6,200);toast(`Goldenes Edelweiss «${c.name}» gefunden! ${c.count} / ${c.total}`,3500);if(c.count>=10)award('sammler');if(c.count>=c.total)award('edel');}
    const ha=attr.hit(F.pos);if(ha){F.crashed=true;G.crashW='Sehenswürdigkeit';audio.crash();pad.rumble(1,1,900);boom(F.pos);G.model.visible=false;const g=G;setTimeout(()=>{if(G===g&&!g.done)finish(false,'Zusammenstoss mit '+ha+'!');},2600);return;}}
  // In ein Haus geflogen (echte Gebäude): Rumpf und beide Flügelspitzen prüfen; ganz langsam (Rollen ans Gate, Heli auf dem Spitaldach) zählt nicht
  if(world.hitBuilding&&!G.lesson){const sp=F.vel.length();if(sp>(F.onGround?5:12)){const P=F.P,wt=(P.wingTip||8)*0.92;HB_R.set(1,0,0).applyQuaternion(F.q);let hb=false;
    for(const k of [0,1,-1]){const x=F.pos.x+HB_R.x*wt*k,z=F.pos.z+HB_R.z*wt*k,y=F.pos.y+HB_R.y*wt*k-(k?0:(P.gearH||1.5)*0.5);if(world.hitBuilding(x,z,y,k?0.4:1.2)){hb=true;break;}}
    if(hb){F.crashed=true;G.crashW='Gebäude';audio.crash();pad.rumble(1,1,900);boom(F.pos);G.model.visible=false;const g=G;setTimeout(()=>{if(G===g&&!g.done&&state!=='replay')finish(false,'In ein Gebäude geflogen!');},2600);return;}}}
  // Hochspannungsleitungen und Seilbahn-Seile: Rumpf und Flügel (Seil dünn, Flügel breit)
  if(world.hitWire&&!G.lesson&&!F.onGround&&F.vel.length()>8){const P=F.P,wt=(P.wingTip||8)*0.9;HB_R.set(1,0,0).applyQuaternion(F.q);let hw=false;
    const mx=F.vel.x*dt,my=F.vel.y*dt,mz=F.vel.z*dt;
    for(const k of [0,0.25,-0.25,0.5,-0.5,0.75,-0.75,1,-1]){const x=F.pos.x+HB_R.x*wt*k,y=F.pos.y+HB_R.y*wt*k,z=F.pos.z+HB_R.z*wt*k;if(world.hitWire(x-mx,y-my,z-mz,x,y,z,k?1.6:2.2)){hw=true;break;}}
    if(hw){F.crashed=true;G.crashW='Hindernis';audio.crash();pad.rumble(1,1,900);boom(F.pos);G.model.visible=false;const g=G;setTimeout(()=>{if(G===g&&!g.done&&state!=='replay')finish(false,'In eine Leitung geflogen!');},2600);return;}}
  {const hitAI=traffic&&traffic.hit(F);if(hitAI){F.crashed=true;G.crashW='Flugzeug';audio.crash();pad.rumble(1,1,900);boom(F.pos);G.model.visible=false;{const g=G;setTimeout(()=>{if(G===g&&!g.done)finish(false,'Zusammenstoss mit '+hitAI.cs+'!');},2600);}return;}}
  atc.update(dt,atcCtx());
  if(F.onGround&&F.vel.length()<1&&!G.stopMsg&&G.t>5){G.stopMsg=true;atc.event('stopped');}else if(!F.onGround)G.stopMsg=false;
  // Passagierkomfort: nur deutlich unruhiges Fliegen kostet; ruhige Phasen lassen die Passagiere langsam wieder entspannen
  if(G.mission&&G.mission.comfort&&!F.onGround){// Komfort wie im echten Flugzeug: normales Steigen/Sinken stört nicht, erst starke Lage, sehr steile Bahn oder harte Lastwechsel
    const bank=Math.abs(F.bank||0)/DEG,vs=F.vel.y;let d=0;if(bank>35)d+=(bank-35)*0.05;if(vs<-20)d+=(-20-vs)*0.06;if(vs>25)d+=(vs-25)*0.05;
    const e2=new THREE.Euler().setFromQuaternion(F.q,'YXZ'),pt=e2.x/DEG;if(pt>25)d+=(pt-25)*0.08;if(pt<-15)d+=(-15-pt)*0.08;
    // senkrechte Beschleunigung geglättet (einzelne Böen-Spitzen zählen nicht)
    const ay=(F.vel.y-(G.lvy??F.vel.y))/Math.max(dt,1e-3);G.lvy=F.vel.y;G.ayF=(G.ayF??0)+(ay-(G.ayF??0))*Math.min(1,dt*2);if(Math.abs(G.ayF)>4)d+=(Math.abs(G.ayF)-4)*0.05;
    if(d>0){G.comfort=Math.max(0,G.comfort-d*dt);if(d>1.5&&G.t-(G.cMsg||0)>12){G.cMsg=G.t;toast('Die Passagiere werden unruhig …',1800);}}
    else G.comfort=Math.min(100,G.comfort+0.05*dt);}
  G.recT+=dt;if(G.recT>=0.1){G.recT=0;/* 15.48: die letzten 15–20 Minuten statt nur die ersten 15 */if(G.rec.length>=12000){G.rec.splice(0,3000);if(G.recTd!=null)G.recTd-=3000;if(G.recTo!=null)G.recTo-=3000;}if(G.recAir!==!F.onGround){if(G.recAir===false)G.recTo=G.rec.length;G.recAir=!F.onGround;}G.rec.push([F.pos.x,F.pos.y,F.pos.z,F.q.x,F.q.y,F.q.z,F.q.w,F.flapPos,F.gearPos,F.eng,F.onGround?F.vel.length():0,F.ail,F.elev,F.rud,(F.spoiler?1:0)|(F.reversing?2:0)|(F.airbrake?4:0)|(F.onGround?8:0)]);}
  if(G.lesson&&!G.done){const r=tutorTick(G.lesson,G.tut,tutCtx(F),dt);if(r.stepDone&&!r.done){audio.chime();toast('✓ Gut gemacht!',1600);}if(r.done){audio.chime();return finishLesson();}}
  if(G.P.glider){F.thr=0;F.eng=0;if(!F.onGround&&G.t-(G.varT||0)>0.45){G.varT=G.t;audio.vario(F.vel.y);}}
  emergTick(F);stage3Tick(F,dt);calloutTick(F,dt);guideTick(F,dt);ABF.tick(G,F,dt);tugTick(dt);EW.tick(G,F,dt,dk,naseVor(F.P));tuerTick(F,dt);if(ALB){ALB.tick(F,dt);LAG.tick(F,G,dt);PAX.tick(G,F,S,dt,env.night);}if(F.P.heli||(G.obj[G.oi]&&G.obj[G.oi].type==='hland'))regaTick(F,dt);formTick(F,dt);{const o=G.obj[G.oi];if(o&&o.type==='show'){if(!SHOW6)SHOW6=createShow({scene,buildModel,animateModel,S,toast:(t,d)=>toast(t,d),audio,pad});const R=SHOW6.tick(G,F,o,dt,innerHeight*renderer.getPixelRatio()/(2*Math.tan(cam.fov*DEG/2)),0.25+0.75*Math.min(1,env.sun.intensity/3));if(R){G.showR=R;G.oi++;SHOW6.weg();}}}
  // Ziele
  if(o){
    if(o.type==='ring'){const d=Math.hypot(F.pos.x-o.x,F.pos.y-o.y,F.pos.z-o.z);if(d<o.r*1.2+12){audio.chime();ringPop(o);G.oi++;refreshRings();const left=G.obj.slice(G.oi).filter(x=>x.type==='ring').length;toast(left?`Ring geschafft – noch ${left}`:'Alle Ringe geschafft!');}}
    else if(o.type==='taxi'&&F.onGround&&Math.hypot(F.pos.x-o.x,F.pos.z-o.z)<o.r){G.oi++;audio.chime();toast('Rollhalt erreicht – auf die Piste rollen, ausrichten und starten (T: Startfreigabe).',4500);if(G.taxiDots)G.taxiDots.visible=false;}
    else if(o.type==='wland'&&F.water&&F.vel.length()<3&&Math.hypot(F.pos.x-o.x,F.pos.z-o.z)<o.r){G.oi++;audio.chime();toast('Wasserlandung geglückt!',2500);}
    else if(o.type==='land'&&F.onGround&&F.vel.length()<2.5){const z=WF.airportZone(F.pos.x,F.pos.z);
      if(z===o.ap&&G.lastTouch&&G.lastTouch.ap===o.ap)G.oi++;else if(z&&z!==o.ap&&G.t-(G.wrongT||0)>8){G.wrongT=G.t;toast(`Falscher Flugplatz – Ziel ist ${o.ap.name}`);}}
    if(G.oi>=G.obj.length&&G.obj.length&&G.mission)finish(true);
  }
  if(G.t%2<dt)G.trail.push([F.pos.x,F.pos.z]);
}
function boom(p){try{const F=G&&G.F,P=F&&F.P;FX.crash(S,p,F?F.vel:new THREE.Vector3(),P?Math.max(6,(P.wingTip||6)*1.6):10,[0xe8e8e8,0xf2f2f2,0x1d2b4a,0xc8102e]);}catch(e){console.warn('Wrack',e);}
  const m=new THREE.Mesh(new THREE.SphereGeometry(6,20,14),new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:1,toneMapped:false}));m.position.copy(p);scene.add(m);G.dyn.push(m);
  const sm=new THREE.Mesh(new THREE.SphereGeometry(6,16,10),new THREE.MeshStandardMaterial({color:0x2a2a2a,transparent:true,opacity:0.8,depthWrite:false}));sm.position.copy(p);scene.add(sm);G.dyn.push(sm);G.fx.push({m,sm,t:0});}


// ---------- HUD ----------
let toastT;function toast(t,ms){const el=$('toast');el.textContent=uTxt(t);el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),ms||2400);}
const fmtD=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m';
function updateHUD(dt){
  const F=G.F,P=G.P,e=new THREE.Euler().setFromQuaternion(F.q,'YXZ');const V=F.ias??F.vel.length();
  const ground=S.groundAt(F.pos.x,F.pos.z),agl=F.pos.y-(F.gearPos>0.9?P.gearH:P.bellyH)-ground;
  const hdg=((-e.y/DEG)%360+360)%360,trk=V>3?((Math.atan2(F.vel.x,-F.vel.z)/DEG)+360)%360:hdg;
  let drift=(trk-hdg+540)%360-180;
  const units={metric:save.settings.units==='metric'};
  if(P.fighter){const M=F.mach||0;if(M>=1&&(G.machPrev??0)<1&&!F.onGround){audio.boom();if(!G.boomToast){G.boomToast=1;toast('Überschallknall – Mach 1! Am Boden hört man den Knall.',3500);}}G.machPrev=M;}/* F/L-18D: Schallmauer */
  G.prevV=G.prevV??V;const trend=(V-G.prevV)/Math.max(dt,1e-3);G.prevV=V;G.trend=(G.trend||0)*0.92+trend*0.08;
  const spdW=speedWarn(F,P,V);
  const ils=F.onGround?null:ilsDev(F);
  // 16.25: Anzeige höchstens 30-mal je Sekunde, und gar nicht, wenn sie im Cockpit oder in der schlanken Ansicht ausgeblendet ist
  const pfdWeg=!(G.cam===1&&RBD.aktiv(G)&&RBD.pfd)&&(G.cam===1&&CK3.aktiv(G)||document.body.classList.contains('chud')&&!document.body.classList.contains('chudfull'));
  if(!pfdWeg&&(T>=(G.pfdT||0)||G.pfdT>T+1)&&!(G.pfdT=T+(HANDY?0.055:0.027),0))hud.drawPFD({ils,ground0:F.onGround,units,pitch:e.x,bank:e.z,speed:V,vs0:stallSpeed(F),vr:P.Vr,alt:F.pos.y-P.gearH*(F.onGround?1:0),ground,agl:F.onGround?0:agl,vspeed:F.vel.y,heading:hdg,track:trk,
    gamma:V>3?Math.asin(clamp(F.vel.y/V,-1,1)):e.x,drift:drift*DEG,assist:F.assist,prot:F.prot,stall:F.stalled||(V>5&&!F.onGround&&V<stallSpeed(F)*1.03),wpBrg:G.wp?wpBrg(F):null,trend:G.trend,overspeed:spdW&&spdW.k!=='zone',spdLbl:spdW?spdW.lbl:'',spdAmber:spdW&&spdW.k==='zone',mach:P.fighter?F.mach||0:null});
  G.dtL=dt;LAUF.tick(G,V,F.onGround?0:agl);groundCue(F,P,agl,dt);contactShadowTick(F,P);apprSample(F,agl,dt);
  if(G.cam===1&&!CK3.aktiv(G))updateCockpit(F);
  // Systeme
  const eng=F.eng;
  setTxt('thrLbl',P.prop?(P.id==='alpina'?'DREHZAHL':'DREHMOMENT'):'N1');
  if(P.load&&FUELCFG.on){G.fuelT=(G.fuelT||0)+dt;if(G.fuelT>0.5){G.fuelT=0;trimSpeeds(P,F);const fr=$('fuelRow');if(fr.style.display==='none'){fr.style.display='';$('fuelBarW').style.display='';}
    setTxt('fuelVal',fuelText(F));const fb=$('fuelBar'),pc=F.fuel/P.load.fuelMax;fb.style.width=(pc*100).toFixed(1)+'%';fb.style.background=pc<0.06?'#ff5a4a':pc<0.15?'#ffb340':'';
    if(F.fuel<=0&&!G.fuelOut){G.fuelOut=true;toast('Treibstoff leer – Triebwerke aus. Im Gleitflug landen!',6000);audio.chime&&audio.chime();}
    else if(pc<0.06&&!G.fuelLow&&!F.onGround){G.fuelLow=true;toast('Treibstoff knapp – nächsten Flugplatz anfliegen.',4500);}}}
  else if(G.fuelT==null){G.fuelT=0;const fr=$('fuelRow');if(fr){fr.style.display='none';$('fuelBarW').style.display='none';}}
  if(document.body.classList.contains('chud')){G.chT=(G.chT||0)+dt;if(G.chT>0.12){G.chT=0;const met=units.metric,vs=F.vel.y;
    setTxt('cSpd',Math.round(met?V*3.6:V*1.944));setTxt('cSpdU',met?'km/h':'kt');setTxt('cAlt',(met?Math.round(F.pos.y/10)*10:Math.round(F.pos.y*3.2808/10)*10).toLocaleString('de-CH'));setTxt('cAltU',met?'m':'ft');
    setTxt('cVs',(vs>0.25?'+':'')+(met?vs.toFixed(1):String(Math.round(vs*196.85/50)*50)));setTxt('cVsU',met?'m/s':'ft/min');setTxt('cHdg',String(Math.round(hdg)%360).padStart(3,'0'));setTxt('cThr',Math.round((F.thr||0)*100));
    const cs=$('cSpd');cs.className=spdW&&spdW.k!=='zone'?'bad':(V>5&&!F.onGround&&V<stallSpeed(F)*1.1)?'warn':'';$('cVs').className=!F.onGround&&agl<300&&vs<-5?'bad':'';}}
  setTxt('thrVal',P.id==='alpina'?Math.round(F.cold&&!F.cold.ok?eng*4500:700+eng*1950)+' U/min':Math.round(P.prop?eng*100:F.cold&&!F.cold.ok?(F.cold.zu?22*Math.min(1,eng*9):eng*360):22+eng*76)+' %');
  setSty('thrBar','width',(F.thr*100)+'%');setSty('thrBar2','width',(eng*100)+'%');
  setTxt('flapVal',P.flapNames[Math.min(F.flaps,P.flapNames.length-1)]);setSty('flapBar','width',(F.flapPos*100)+'%');
  const gl=$('gearLights');const gp=F.gearPos;gl.className='gear '+(P.fixedGear?'fixed':gp>0.98?'down':gp<0.02?'up':'transit');
  setTxt('gearTxt',P.fixedGear?'FEST':gp>0.98?'AUSGEFAHREN':gp<0.02?'EINGEFAHREN':'IN BEWEGUNG');
  if(!G.apAsk&&!$('apAsk').classList.contains('hidden'))$('apAsk').classList.add('hidden');
  {let ic=null;if(!G.mission&&!G.lesson&&F.onGround&&F.vel.length()<4&&!F.crashed){const A=nearAirport(F);if(A)ic=A.icao;}G.jobIcao=ic;const jb=$('jobBtn');if(!!ic===jb.classList.contains('hidden'))jb.classList.toggle('hidden',!ic);}
  {const z=audio.aus()?'':'none',q=$('tonInd');if(q.style.display!==z)q.style.display=z;}
  $('brkInd').classList.toggle('on',F.brake);{const ab=autobrake(F.P)?F.autobrake|0:0;const e=$('abInd');if(e){e.style.display=ab?'':'none';e.classList.toggle('on',!!F.abAct);setTxt('abInd','AUTOBRAKE '+abName(F.P,ab));}}$('splInd').classList.toggle('on',!!F.spoiler);$('astInd').classList.toggle('on',F.assist);$('apInd').classList.toggle('on',!!G.ap);setTxt('apInd',G.ap?`AP ${G.ap.mode&&G.ap.mode!=='HDG'?'▸'+G.ap.mode+' ':''}${String(Math.round(G.ap.hdg)).padStart(3,'0')}° · ${Math.round(units.metric?G.ap.alt:G.ap.alt*3.281)} · ${Math.round(units.metric?(G.ap.vT||G.ap.spd)*3.6:(G.ap.vT||G.ap.spd)*1.944)}${G.ap.max?' MAX':''}${G.ap.why?' ('+G.ap.why+')':''}`:'AUTOPILOT');
  setTxt('crateInd',G.crates>0?`KISTEN ${G.crates}`:'');setSty('crateInd','display',G.crates>0?'':'none');
  const s=Math.floor(G.t-(G.tm0||0));setTxt('timer',`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`);
  // Ziel
  const o=G.obj[G.oi];let title,txt,dist='';
  if(G.appr&&G.apprG&&!G.lesson&&(!G.mission||!o||o.type==='land')){const g=G.apprG;title=`ANFLUG PISTE ${G.appr.rwy} · ${G.appr.name.toUpperCase()}`;txt=(g.lines.slice(0,2).join(' · ')||'Folge der violetten Bahn')+(G.ap?' · Autopilot fliegt den Anflug':'');dist=fmtD(g.toGo);}
  else if(!G.mission&&G.wp&&!G.lesson){const dd=Math.hypot(F.pos.x-G.wp.x,F.pos.z-G.wp.z),eta=dd/Math.max(20,Math.hypot(F.vel.x,F.vel.z));title='EIGENES ZIEL · '+(G.wp.name||'Kartenpunkt').toUpperCase();txt=`Kurs ${String(Math.round(wpBrg(F))).padStart(3,'0')}° · ca. ${Math.max(1,Math.round(eta/60))} min · Folge der türkisen Linie${G.ap?' · Autopilot fliegt hin':' · Autopilot (U) fliegt hin'}`;dist=fmtD(dd);}
  else if(!G.mission&&G.P.amphib&&!G.lesson){const f=G.ff&&G.ff.o;title=f&&!f.out?`WALDBRAND LÖSCHEN${G.ff.fs.length>1?` · NOCH ${G.ff.fs.filter(q=>!q.out).length} VON ${G.ff.fs.length}`:''}${G.ff.pts?` · ${G.ff.pts} PUNKTE`:''}`:`FREIER FLUG · FEUERVOGEL${G.ff&&G.ff.pts?` · ${G.ff.pts} PUNKTE`:''}`;txt=F.onGround&&!F.water?'Start frei – ein Waldbrand wartet auf dich (rot auf der Karte)':scoopHint(F);if(f&&!f.out)dist=fmtD(Math.hypot(F.pos.x-f.x,F.pos.z-f.z));}
  else if(!G.mission){title='FREIER FLUG';txt=`Erkunde die ganze Schweiz – von Genf bis ins Engadin · Goldene Edelweiss: ${ewIds().length} / ${attr?attr.edelweissTotal:72} · Karte (M): Ziel antippen`;}
  else if(!o){title='GESCHAFFT';txt='';}
  else{const same=G.obj.filter(x=>x.type===o.type),k=same.indexOf(o)+1;
    if(o.type==='ring'){title=o.final?`ENDANFLUG ${k}/${same.length}`:`RING ${k} / ${same.length}`;txt=o.final?'Blaue Ringe markieren den Gleitpfad zur Piste.':o.name?`Sehenswürdigkeit: ${o.name} – flieg durch den Ring.`:'Fliege durch den gelben Ring.';}
    else if(o.type==='scoop'){title=`WASSER SCHÖPFEN · ${o.name.toUpperCase()}`;txt=scoopHint(F);}
    else if(o.type==='fire'){title=`FEUER · ${o.name.toUpperCase()}`;txt=G.tank?'Tief anfliegen (unter 150 m über Grund) und mit Leertaste / ▼ abwerfen.':'Tank leer – zuerst Wasser schöpfen.';}
    else if(o.type==='wland'){title=`WASSERLANDUNG · ${o.name.toUpperCase()}`;txt='Fahrwerk EINGEFAHREN lassen, sanft auf dem See aufsetzen und ausgleiten.';}
    else if(o.type==='taxi'){title=G.atGate||G.push?'PUSHBACK':'ROLLEN ZUR PISTE 34';txt=G.atGate?'Taste J bzw. ◀ drücken – der Schlepper stösst dich zurück.':G.push?'Der Schlepper stösst dich zurück …':'Bremse lösen (B), wenig Schub, den grünen Lichtern folgen. Lenken mit A/D bzw. Stick.';}
    else if(o.type==='hland'&&o.zone){title='AUSSENLANDUNG · '+o.name.toUpperCase();txt=G.F.onGround&&G.hw?`Angehalten … ${Math.round(Math.min(1,G.hw/o.wait)*100)} %`:(o.hint||'Aufsetzen und im orangen Kreis anhalten');}
    else if(o.type==='form'){const fm=G.form;title='FORMATION · '+Math.round(fm?fm.t:0)+' / '+o.dur+' s';txt=fm?(fm.d<35?'Position halten – gut so!':fm.d<120?`Zur Position rechts hinter dem Leader: noch ${Math.round(fm.d)} m`:`Den Leader einholen: ${fmtD(fm.d)}`):'';}
    else if(o.type==='hland'){title=(o.kind==='pad'?'LANDEN · ':'EINSATZORT · ')+o.name.toUpperCase();txt=G.F.onGround&&G.hw?`${o.kind==='pad'?'Patient wird übergeben':'Patient wird versorgt und eingeladen'} … ${Math.round(Math.min(1,G.hw/o.wait)*100)} %`:o.kind==='pad'?'Auf dem H landen: langsam anfliegen, schweben, sanft absetzen.':'Beim weissen Kreuz landen (Hang flach genug, sanft aufsetzen).';}
    else if(o.type==='show'){const q=SHOW6&&SHOW6.text();title=q?q.titel:'FLUGSHOW';txt=q?q.txt:'Sammeln über dem See';}
    else if(o.type==='lvs'){const dv=Math.hypot(F.pos.x-o.vx,F.pos.y-F.P.gearH-o.vy,F.pos.z-o.vz),da=Math.hypot(F.pos.x-o.x,F.pos.z-o.z);title='LAWINENSUCHE · '+o.name.toUpperCase();txt=da>o.r*2.2?`Zum Lawinenkegel fliegen – ${fmtD(da)}`:dv>o.r*1.6?'Kein Signal. Tiefer und über den Lawinenkegel':`Signal ${Math.max(1,Math.round(dv))}${dv>40?' – weiter suchen':dv>16?' – ganz nah':' – hier! Ruhig halten'}`;}
    else if(o.type==='hover'){title='SEILWINDE · '+o.name.toUpperCase();txt=(o.txt||`Über dem Boot schweben – tiefer als ${o.h} m, ruhig halten`)+(G.hw?` … ${Math.round(Math.min(1,G.hw/o.wait)*100)} %`:'');}
    else if(o.type==='spot'){title=`ZIELLANDUNG ${o.k} / ${o.n}`;txt='Möglichst genau auf der weiss-orangen Linie aufsetzen, dann durchstarten.'+(G.spots&&G.spots.length?` · bisher Ø ${(G.spots.reduce((a,b)=>a+b,0)/G.spots.length).toFixed(1)} m`:'');}
    else if(o.type==='drop'){title=`ABWURF: ${o.name}`;txt='Leertaste: Kiste am Fallschirm abwerfen. Der weisse Kreis zeigt den Landepunkt.';}
    else{title=`LANDUNG IN ${o.ap.name.toUpperCase()}`;txt='Aufsetzen und bis zum Stillstand bremsen (B).';}
    dist=fmtD(Math.hypot(F.pos.x-o.x,F.pos.z-o.z));}
  // Gleitpfad
  let glide='';const glc=G.P.amphib&&!G.appr&&!F.gear?null:computeGlide(F);/* Feuervogel mit eingefahrenem Fahrwerk: kein Landehinweis beim Schöpfen */if(glc&&!(HANDY&&G.appr&&G.apprG&&G.apprG.phase==='final'))glide=glc.html;/* am Handy nur eine Aussage zum Gleitpfad */
  if(G.lesson){const L=G.lesson,S=L.steps[G.tut.k];if(S){title=`LEKTION ${LESSONS.indexOf(L)+1} · ${L.name.toUpperCase()}`;txt=S.t;dist=`Schritt ${G.tut.k+1}/${L.steps.length}`;
    if(!(S.land&&glc)&&S.info){let inf='';try{if(G.tut.c)inf=S.info(G.tut.c);}catch(e){}glide=inf?`<b class="ok">▸ ${inf}</b>`:'';}}}
  if(P.heli&&!G.mission&&!G.lesson&&!G.race&&!save.settings.heliOk){const h=heliHilfe(G.hhS||(G.hhS={hh:0}),F,agl,TOUCH.on);if(h){title=h.titel;txt=h.txt;}else{save.settings.heliOk=1;persist();audio.chime();toast('Gut geflogen! Mehr dazu in der Flugschule: «Helikopter fliegen»',4000);}}
  if(G.mission&&G.mission.comfort)txt+=` · Komfort ${Math.round(G.comfort)} %`;
  if(G.race){title='⏱ '+fmtT(G.t)+' · '+title;}
  if(G.ghost&&G.mission)txt+=` · Rekord ${fmtT(G.ghost.t)}`;
  if(G.P.glider&&!F.onGround)txt+=` · Vario ${F.vel.y>=0?'+':''}${F.vel.y.toFixed(1)} m/s`;
  if(G.P.amphib&&G.mission&&!(o&&(o.type==='scoop'||o.type==='fire')))txt+=` · Tank ${G.tank?'voll':'leer'}`;
  {const w=wx.cur;if(w&&w.spd>0.8){const um=save.settings.units==='metric';setSty('windInd','display','');const rel=Math.round((w.dir-hdg)/3)*3*DEG;
    setHTML('windInd',`<i style="transform:rotate(${rel+Math.PI}rad)">➤</i><b>${String(Math.round(w.dir/10)*10||360).padStart(3,'0')}° · ${um?Math.round(w.spd*3.6)+' km/h':Math.round(w.spd*1.944)+' kt'}</b>${wx.mtn&&wx.mtn.txt?' · <span style="color:#ffd23f">'+wx.mtn.txt+'</span>':''}`);}else setSty('windInd','display','none');}
  UNITS.mode=save.settings.units||'metric';setTxt('objtitle',uTxt(title));setTxt('objtext',uTxt(TOUCH.on?txt.replace(/ \((?:Taste )?[A-Z]\)/g,''):txt));/* am Handy gibt es keine Tasten */document.body.classList.toggle('objzu',TOUCH.on&&!G.mission&&!G.lesson&&!G.race&&title==='FREIER FLUG'&&G.t>(HANDY?7:12));setTxt('objdist',uTxt(dist));setHTML('glide',uTxt(glide));setSty('glide','display',glide?'':'none');
  // Warnungen
  let w='';const vs=stallSpeed(F);
  if(!F.onGround&&(F.stalled||(V<vs*1.04&&V>5)))w='ÜBERZOGEN – NASE RUNTER, SCHUB!';
  else if(!F.onGround&&agl<180&&F.vel.y<-Math.max(6,agl/7))w='BODEN – HOCHZIEHEN!';
  else if(P.amphib&&!F.onGround&&F.gearPos>0.1&&agl<80&&S.isLake(F.pos.x,F.pos.z)&&S.isLake(F.pos.x+F.vel.x*6,F.pos.z+F.vel.z*6))w='WASSER: FAHRWERK EINFAHREN (G)';
  else if(!F.onGround&&!F.gear&&agl<300&&!(P.amphib&&(S.isLake(F.pos.x,F.pos.z)||S.isLake(F.pos.x+F.vel.x*8,F.pos.z+F.vel.z*8)))&&(P.glider?agl<130:F.flaps>=2||V<P.Vref*1.25))w='FAHRWERK AUSFAHREN (G)';
  else if(F.flapPos>0.05&&V>vfeVon(P,F.flaps|0)*Math.exp(Math.max(0,F.pos.y)/17000)*1.04)w='KLAPPEN – ZU SCHNELL';
  else if(F.tailStrike&&V>10)w='HECK BERÜHRT – NASE RUNTER';
  else if(F.gipfel&&!F.onGround&&F.vel.y>-1&&!P.heli)w='GIPFELHÖHE – HÖHER GEHT ES NICHT';
  else if(Math.abs(F.pos.x)>HALF-2500||Math.abs(F.pos.z)>HALF-2500)w='GRENZE DES FLUGGEBIETS – UMKEHREN';
  setTxt('warn',w);$('warn').classList.toggle('show',!!w);
  // Marker
  const mk=$('marker');
  if(o&&!F.crashed){const tp=new THREE.Vector3(o.x,o.type==='drop'?o.y+25:o.y,o.z);if(o.type==='land'){const sd=1;tp.y=o.ap.elev+5;}
    const v=tp.clone().project(cam),Wd=innerWidth,Hd=innerHeight;let x=(v.x*0.5+0.5)*Wd,y=(-v.y*0.5+0.5)*Hd;const behind=v.z>1;if(behind){x=Wd-x;y=Hd-y;}
    const m=80,off=behind||x<m||x>Wd-m||y<m||y>Hd-m;
    if(off){const cx=Wd/2,cy=Hd/2;let dx=x-cx,dy=y-cy;if(Math.abs(dx)<1&&Math.abs(dy)<1)dy=1;const k=Math.min((cx-m)/Math.max(Math.abs(dx),1e-6),(cy-m)/Math.max(Math.abs(dy),1e-6));x=cx+dx*k;y=cy+dy*k;mk.querySelector('.arr').style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;}
    if(off)[x,y]=ANO.frei(x,y);mk.classList.toggle('off',off);mk.style.display='block';mk.style.transform=`translate(${x}px,${y}px)`;setTxt('mdist',fmtD(F.pos.distanceTo(tp)));}
  else mk.style.display='none';
  if(!(HANDY&&state==='map')&&(T>=(G.miniT||0)||G.miniT>T+1)&&(G.pfdT!==T+(HANDY?0.055:0.027)||T>G.miniT+0.05)){G.miniT=T+0.09;/* nicht im gleichen Bild wie die Hauptanzeige */hud.drawMini(world.mapCanvas,{fire:G.ff?G.ff.fs.filter(q=>!q.out):null,gold:attr&&!G.lesson?attr.dots():[],traffic:[...(traffic?traffic.dots():[]),...MP.dots()],half:HALF,x:F.pos.x,z:F.pos.z,heading:hdg,range:P.heli?5000:P.prop?(P.id==='titlis'?10000:7000):P.mass>150000?16000:12000,wp:G.wp,appr:G.appr,path:G.path},G.obj,G.oi,AIRPORTS);}
  if(G.wp)G.wp.lbl=(G.wp.name||'Eigenes Ziel')+' · '+fmtD(Math.hypot(F.pos.x-G.wp.x,F.pos.z-G.wp.z));
  apprTick(F);wpHud(F,cam);
  if(state==='map'){if(MV.cur){const p=poiNear(MV.cur.x,MV.cur.z,26/mapXf().k);MV.cur.lbl=(p?p.name+' · ':'')+fmtD(Math.hypot(F.pos.x-(p?p.x:MV.cur.x),F.pos.z-(p?p.z:MV.cur.z)))+(runwayAt(MV.cur.x,MV.cur.z,Math.max(350,24/mapXf().k))?(MV.padCur?'  ✕ Anflug':'  · Klick: Landeanflug wählen'):MV.padCur?'  ✕ setzen':'');}
    mapGross();hud.drawMap($('mapc'),world.mapCanvas,{merken:HANDY?240:70,half:HALF,x:F.pos.x,z:F.pos.z,heading:hdg,view:MV,wp:G.wp,plan:G.plan,cur:MV.cur,path:G.path},G.obj,G.oi,AIRPORTS,TOWNS,G.trail,{vors:VORS,lakes:LAKES,peaks:PEAKS,fire:G.ff?G.ff.fs.filter(q=>!q.out):null,gold:attr?attr.dots():[],traffic:[...(traffic?traffic.dots():[]),...MP.dots()],appr:G.appr});}
}
function computeGlide(F){const P=F.P;if(P.heli||P.glider&&!G.obj.some(o=>o.type==='land'))return null;const la=G.obj.find((x,i)=>i>=G.oi&&x.type==='land')?.ap||(G.lesson?nearestAP(F.pos,G.lesson.ap):!G.mission?nearestAP(F.pos):null);
  if(!la||F.onGround)return null;const l=toLocal(la,F.pos.x,F.pos.z);const fw=new THREE.Vector3(0,0,-1).applyQuaternion(F.q);const sd=(fw.x*la.sin-fw.z*la.cos)>=0?1:-1;
  const d=(-sd*la.len/2-l.along)*sd;const aim=la.len>=2400?400:la.len>=1200?250:150;
  if(!(d>-aim&&d<9000&&Math.abs(l.across)<2000))return null;const sl=la.small?0.06:0.0524;const ideal=la.elev+15+(d+aim*0.6)*sl;const dev=F.pos.y-P.gearH-ideal;const ok=Math.abs(dev)<12+d*0.006;
  const txt=ok?'Gleitpfad ✓':dev>0?`${Math.round(dev)} m zu hoch`:`${Math.round(-dev)} m zu tief`;
  return{ok,dev,d,across:l.across,txt,html:`Piste ${sd>0?la.rwyA:la.rwyB} · ${fmtD(Math.max(0,d))} · `+(ok?'<b class="ok">Gleitpfad ✓</b>':dev>0?`<b class="hi">${txt}</b>`:`<b class="lo">${txt}</b>`)+(Math.abs(l.across)>40?` · ${l.across>0?'links halten':'rechts halten'}`:'')};}
function tutCtx(F){const P=F.P,V=F.vel.length(),e=new THREE.Euler().setFromQuaternion(F.q,'YXZ'),hdg=((-e.y/DEG)%360+360)%360;const A=AP[G.lesson.ap]||AP[G.lesson.ap+'16'];
  return{F,P,G,V,hdg,bank:F.bank||0,vs:F.vel.y,agl:F.pos.y-P.gearH-S.groundAt(F.pos.x,F.pos.z),vst:stallSpeed(F),glide:computeGlide(F),distAP:A?Math.hypot(F.pos.x-A.x,F.pos.z-A.z):0};}
function nearestAP(p,prefer){if(prefer&&AP[prefer]){const A0=AP[prefer];const cand=AIRPORTS.filter(A=>A.icao===A0.icao);let b=null,bd=1e9;for(const A of cand){const l=toLocal(A,p.x,p.z);const d=Math.abs(l.across);if(d<bd){bd=d;b=A;}}return b;}let b=null,bd=1e9;for(const A of AIRPORTS){const d=Math.hypot(p.x-A.x,p.z-A.z);if(d<bd){bd=d;b=A;}}return bd<16000?b:null;}

// ---------- Menüs ----------
function starsHtml(n){let s='';for(let i=0;i<3;i++)s+=`<i class="${i<n?'on':''}">★</i>`;return`<span class="stars">${s}</span>`;}
const totalStars=()=>Object.values(save.stars).reduce((a,b)=>a+b,0);
const rankName=n=>n>=16?'Flugkapitän':n>=11?'Erster Offizier':n>=6?'Linienpilot in Ausbildung':n>=2?'Privatpilot':'Flugschüler';
const hourName=h=>h>=21.5||h<5.5?'Nacht':h>=19?'Abend':h>=16?'Nachmittag':h>=11?'Mittag':'Morgen';
const fmtH=h=>`${Math.floor(h)}:${String(Math.round((h%1)*60)).padStart(2,'0')}`;
function showMenu(){EW.weg();
  state='menu';cleanup();env.tag=null;env.setTime(20.0,'fair');world.setSeason(save.free&&save.free.season||'summer',tagVon(save.free&&save.free.monat));SHOW.on=false;
  ['hud','brief','result','pause','mapov'].forEach(id=>$(id).classList.add('hidden'));$('menu').classList.remove('hidden');
  const n=totalStars();$('rank').innerHTML=`<b>${rankName(n)}</b><span>${n} / ${ALL_MISSIONS.length*3} Sterne</span>`;
  $('mlist').innerHTML=MISSIONS.map((m,i)=>`<div class="mis" data-id="${m.id}"><div class="num">${i+1}</div><div class="mi"><b>${m.name}</b><span>${PLANES[m.plane].name} · ${hourName(m.hour)} · ${m.air?'Luftstart':m.start[2]?'Anflug '+AP[m.start[0]].name:AP[m.start[0]].name}</span></div><div class="mr">${starsHtml(save.stars[m.id]||0)}${save.grades[m.id]?`<em>${save.grades[m.id]}</em>`:''}</div></div>`).join('');
  $('mlist').querySelectorAll('.mis').forEach(el=>el.onclick=()=>{audio.init();showBrief(el.dataset.id);});
  $('llist').innerHTML=LESSONS.map((L,i)=>`<div class="mis" data-id="${L.id}"><div class="num">${L.exam?'★':i+1}</div><div class="mi"><b>${L.name}</b><span>${PLANES[L.plane].name} · ${L.steps.length} Schritte · ${AP[L.ap].name}</span></div><div class="mr">${save.lessons[L.id]?`<em>${save.lessons[L.id]}</em>`:''}</div></div>`).join('');
  $('llist').querySelectorAll('.mis').forEach(el=>el.onclick=()=>{audio.init();showLessonBrief(el.dataset.id);});
  renderFree();renderSettings();ewInfo();renderCareer();
}
function showBrief(x){const m=typeof x==='string'?MISSIONS.find(q=>q.id===x):x,P=PLANES[m.plane],job=m.contract;
  const stTxt=m.air?'In der Luft':m.start[2]?'Im Anflug auf '+AP[m.start[0]].name:AP[m.start[0]].name+' · Piste '+(m.start[1]?AP[m.start[0]].rwyB:AP[m.start[0]].rwyA);
  const wk=m.week&&(career.C.week||{})[m.week];const last=m.week?`<div><span>Dein Rekord</span><b>${wk&&wk[0]?wk[0].p+' Punkte':'–'}</b></div>`:job?`<div><span>${job.daily?'Belohnung':'Lohn (Note B)'}</span><b>${fmtCHF(job.pay)}${job.daily?' + Abzeichen':''}</b></div>`
    :`<div><span>Bestwert</span><b>${save.grades[m.id]||'–'} ${starsHtml(save.stars[m.id]||0)}${career.C.best[m.id]?' · '+fmtT(career.C.best[m.id]):''}</b></div>`;
  $('brief').innerHTML=`<div class="panel brief"><div class="eyebrow">${m.week?'WOCHEN-CHALLENGE':job?(job.daily?'TAGESAUFGABE':'AUFTRAG'):m.gesch!=null?'PRÜFUNGSFLUG · KAPITEL '+(m.gesch+1):'MISSION '+(MISSIONS.indexOf(m)+1)}</div><h2>${m.name}</h2><p>${m.brief}</p>
  <div class="facts"><div class="fpl" data-id="${m.plane}">${thumbImg(m.plane,'xs')}<div><span>Flugzeug</span><b>${P.name}${job&&job.daily&&!career.owns(m.plane)?' · Probeflug':''}</b></div></div><div><span>Start</span><b>${stTxt}</b></div><div><span>Uhrzeit</span><b>${fmtH(m.hour)}</b></div>${last}</div>
  <canvas id="bMap" width="760" height="270"></canvas><div class="tip"><b>Tipp:</b> ${m.tip}${!job&&career.C.ghost!==false&&career.ghostGet(m.id)?' <br><b>Geisterflug:</b> Dein Rekordflug fliegt als blaues Geisterflugzeug mit.':''}</div><div class="btnrow"><button id="bGo">Abflug</button><button class="ghost" id="bBack">Zurück</button></div></div>`;
  try{briefMap(m);}catch(e){console.warn('briefMap',e);$('bMap').remove();}
  $('brief').classList.remove('hidden');$('bGo').onclick=()=>startFlight(m.dyn?{dyn:m}:{mission:m.id});$('bBack').onclick=()=>$('brief').classList.add('hidden');}
function trackMap(){const cv=$('rMap');if(!cv)return;const tr=G.trail.concat([[G.F.pos.x,G.F.pos.z]]);if(tr.length<3){cv.remove();return;}
  const pts=tr.concat(G.obj.map(o=>[o.x,o.z]));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
  const ex=Math.max(1800,(x1-x0)/2*1.25),ez=Math.max(900,(z1-z0)/2*1.3),zm=clamp(Math.min(HALF/ex,HALF*cv.height/(cv.width*ez)),0.6,10);
  const e=new THREE.Euler().setFromQuaternion(G.F.q,'YXZ');
  hud.drawMap(cv,world.mapCanvas,{half:HALF,x:G.F.pos.x,z:G.F.pos.z,from:tr[0],heading:((-e.y/DEG)%360+360)%360,view:{z:zm,cx:(x0+x1)/2,cz:(z0+z1)/2}},G.obj,0,AIRPORTS,TOWNS,tr,{lakes:LAKES,peaks:PEAKS,gold:[],traffic:[]});}
function missionStart(m){if(m.air){const p=toXZ(m.air.lat,m.air.lon);return{x:p.x,z:p.z,hdg:m.air.hdg};}
  const [id,rev,mAir]=m.start,A=AP[id],s=rev?-1:1,hdg=((A.a/DEG-(rev?180:0))%360+360)%360;const p=mAir?fromLocal(A,-s*(A.len/2+mAir.dist),0):fromLocal(A,-s*(A.len/2-60),0);return{x:p.x,z:p.z,hdg};}
// höchstes Gelände im Umkreis von 55 m: an steilen Hängen zählt auch die seitliche Ablage
const hangHoehe=(x,z)=>Math.max(S.groundAt(x,z),S.groundAt(x+55,z),S.groundAt(x-55,z),S.groundAt(x,z+55),S.groundAt(x,z-55));
const ringOpt=P=>({vref:P.heli?0:P.Vref,gr:P.heli||P.glider?null:y=>climbGrad(null,P,y)});
function briefMap(m){const cv=$('bMap'),P0=PLANES[m.plane],objs=buildObjectives(m,S,ringOpt(P0)),st=missionStart(m),pts=[[st.x,st.z],...objs.map(o=>[o.x,o.z])];
  let path=null;if(!P0.heli&&objs.some(o=>o.type==='ring')){const gr=!m.air&&!(m.start&&m.start[2]),y=S.groundAt(st.x,st.z)+(gr?0:400);path=pfadFrei(objs,{x:st.x,y,z:st.z,hx:Math.sin(st.hdg*DEG),hz:-Math.cos(st.hdg*DEG),ground:gr,jet:!P0.prop,r:turnRadius(P0),gr:climbGrad(null,P0,y+600),gnd:hangHoehe},(a,b)=>wayPath(a,b,S,!P0.prop));}
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
  const ex=Math.max(2200,(x1-x0)/2*1.3),ez=Math.max(1200,(z1-z0)/2*1.35),zm=clamp(Math.min(HALF/ex,HALF*cv.height/(cv.width*ez)),0.6,9);
  hud.drawMap(cv,world.mapCanvas,{half:HALF,x:st.x,z:st.z,heading:st.hdg,view:{z:zm,cx:(x0+x1)/2,cz:(z0+z1)/2},lastLbl:true,path},objs,0,AIRPORTS,TOWNS,[],{lakes:LAKES,peaks:PEAKS,gold:[],traffic:[]});}
$('fGo').onclick=async()=>{audio.init();const f=save.free;
  if(f.liveCH){try{await fetchLiveCH();const tt=new Date(LIVE.time);f.hour=tt.getHours()+tt.getMinutes()/60;}catch(e){f.liveCH=false;f.live=null;toast('Echtwetter nicht erreichbar – es gilt das eingestellte Wetter.',3500);}}
  startFlight({...f});};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('sel',x===b));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('hidden',t.id!==b.dataset.t));audio.init();});
function chudApply(){const m=save.settings.hudc||'auto',auto=MOBILE||(innerWidth<760||innerHeight<500);document.body.classList.toggle('chud',m==='on'||(m==='auto'&&auto));}
addEventListener('resize',chudApply);chudApply();window.__chudApply=chudApply;
$('chud').onclick=()=>document.body.classList.toggle('chudfull');
$('mMit').onclick=$('pMit').onclick=()=>{audio.init();MP.oeffnen();};
$('mQuick').onclick=()=>{audio.init();const f=save.free||{};startFlight({...f,ap:'ZRH10',rev:true,gate:false,hold:false,air:false,liveCH:false,live:null,plane:PLANES[f.plane]?f.plane:'l32n'});};
$('qReload').onclick=()=>{try{location.reload();}catch(e){}};
function togglePause(){if(state==='fly'){state='pause';renderPause();$('pause').classList.remove('hidden');nav.clear();try{speechSynthesis.pause();}catch(e){}}else if(state==='pause'){state='fly';$('pause').classList.add('hidden');$('hud').classList.remove('hidden');nav.clear();try{speechSynthesis.resume();}catch(e){}}}
function karteZu(){if(!HAP.karte||state!=='map')return;HAP.karte=false;setTimeout(()=>{if(state==='map')toggleMap();},650);}
function toggleMap(){if(state==='map')HAP.karte=false;if(state==='fly'){state='map';$('mapov').classList.remove('hidden');mapGross();MV.cur=null;if(!G.mapSeen){G.mapSeen=true;mapFit();}else if(MV.z>1)mapCenter();mapHint();}else if(state==='map'){state='fly';$('mapov').classList.add('hidden');MV.drag=null;}}
// ---------- Interaktive Karte: eigenes Ziel, Zoom, Verschieben ----------
const MV={z:1,cx:0,cz:0,cur:null,drag:null,padCur:false};
const mapXf=()=>hud.mapXf($('mapc').width,HALF,MV,$('mapc').height);
const mapVh=()=>$('mapc').height/$('mapc').width;// am Handy füllt die Karte den ganzen Bildschirm (17.5)
function mapGross(){if(!HANDY)return;const c=$('mapc'),r=Math.min(2,devicePixelRatio||1),w=Math.round(c.clientWidth*r),h=Math.round(c.clientHeight*r);if(w>50&&h>50&&(c.width!==w||c.height!==h)){c.width=w;c.height=h;mapClamp();}}
function mapClamp(){const h=HALF/MV.z,v=h*mapVh();MV.cx=clamp(MV.cx,-HALF+h,HALF-h);MV.cz=v>=HALF?0:clamp(MV.cz,-HALF+v,HALF-v);}
function mapZoom(f,px,py){const S=$('mapc').width,Sh=$('mapc').height;if(px==null){px=S/2;py=Sh/2;}const w=mapXf().inv(px,py);MV.z=clamp(MV.z*f,1,14);const k=mapXf().k;MV.cx=w.x-(px-S/2)/k;MV.cz=w.z-(py-Sh/2)/k;mapClamp();}
// beim ersten Öffnen: Flugzeug, restliche Ziele und eigenes Ziel ins Bild
function mapFit(){const F=G.F,pts=[[F.pos.x,F.pos.z],...G.obj.slice(G.oi).map(o=>[o.x,o.z])];if(G.wp)pts.push([G.wp.x,G.wp.z]);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
  const ext=Math.max(4000,(x1-x0)/2*1.35,(z1-z0)/2*1.35/Math.min(1,mapVh()));MV.z=clamp(HALF/ext,1,4);MV.cx=(x0+x1)/2;MV.cz=(z0+z1)/2;mapClamp();}
function mapCenter(){if(!G)return;if(MV.z<2.2)MV.z=2.5;MV.cx=G.F.pos.x;MV.cz=G.F.pos.z;mapClamp();}
function mapHint(){$('mapHint').innerHTML=TOUCH.on&&!pad.connected?'<b>Tippen</b> Ziel setzen · <b>Zwei Finger</b> zoomen · <b>Ziehen</b> verschieben · <b>✕</b> schliessen':pad.connected?'<b>Stick</b> Cursor · <b>✕</b> Ziel setzen · <b>□</b> löschen · <b>R1/L1</b> Zoom · <b>R-Stick</b> verschieben · <b>△</b> zum Flugzeug · <b>○</b> schliessen':'<b>Klick</b> Ziel setzen · <b>Rechtsklick/Entf</b> löschen · <b>Mausrad/+−</b> Zoom · <b>Ziehen</b> verschieben · <b>M</b> schliessen';}
function poiNear(x,z,rad){let best=null,bd=rad;const tryP=(n,px,pz,vor)=>{const d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;best={name:n,x:px,z:pz,vor};}};
  for(const V of VORS)tryP('VOR '+V.id+' '+V.n,V.x,V.z,V);
  const seen={};for(const A of AIRPORTS){if(seen[A.icao])continue;seen[A.icao]=1;tryP(A.name,A.x,A.z);}
  for(const P of PEAKS)tryP(P.name,P.x,P.z);for(const T of TOWNS)tryP(T.name,T.x,T.z);for(const L of LAKES)if(!/^(See|Stausee|Bergsee)$/.test(L.name))tryP(L.name,L.cx,L.cz);
  if(G&&G.obj)G.obj.forEach((o,i)=>{if(i>=G.oi&&o.name)tryP(o.name,o.x,o.z);});return best;}
function setWp(x,z){if(!G)return;const p=poiNear(x,z,26/mapXf().k);const h=HALF-1500;const w=p?{x:p.x,z:p.z,name:p.name,vor:p.vor}:{x:clamp(x,-h,h),z:clamp(z,-h,h),name:null};
  // Flugplan-Modus: Punkte anhängen (VOR, Flugplätze, Orte, Kartenpunkte), aktiv ist immer der erste
  if(MV.plan){if(!G.plan||!G.plan.length){G.plan=[];G.planFrom={x:G.F.pos.x,z:G.F.pos.z};}G.plan.push(w);G.planN=(G.planN||0);if(G.plan.length===1){G.wp=w;G.wpDone=false;if(G.ap){G.ap.nav=true;G.ap.alt=Math.max(G.ap.alt,routeSafeAlt(G.F.pos,w));}}
    audio.click();toast(`Flugplan: + ${w.name||'Kartenpunkt'} (${G.plan.length} ${G.plan.length>1?'Punkte':'Punkt'})`,1800);return;}
  G.plan=null;G.wp=w;
  G.wpDone=false;if(G.ap){G.ap.nav=true;G.ap.alt=Math.max(G.ap.alt,routeSafeAlt(G.F.pos,G.wp));}audio.click();pad.rumble(0.1,0.3,80);toast(HAP.karte?`Autopilot fliegt nach ${G.wp.name||'Kartenpunkt'}`:`Ziel gesetzt: ${G.wp.name||'Kartenpunkt'} – folge der türkisen Linie`,2600);karteZu();}
// 16.0: APPR am Autopilot-Bedienfeld: Anflug auf den nächsten passenden Flugplatz voraus
// echte Pistenlängen (im Spiel sind kleine Plätze verlängert) – der Vorschlag richtet sich nach dem Vorbild
const ECHTL={LSZN:700,LSZF:717,LSGR:650,LSMI:1370,LSMM:2000,LSMA:2000,LSZC:2000,LSTA:1000,LSZG:1000,LSZB:1730,LSME:2500,LSZS:1840,LSZA:1420,LSGS:2000,LSZR:1500,LSXZ:620};
// reicht die Piste? Landestrecke aus der Anfluggeschwindigkeit, Grossraumflugzeuge brauchen mehr (vorher schlug der Autopilot der L-321neo Hausen am Albis vor)
function pisteReicht(A){const P=G.P,C=AIRLINER[P.id];if(A.small&&P.cls==='jet')return false;return(ECHTL[A.icao]||A.len)>=Math.max(C&&C.L>55?2300:0,P.Vref*P.Vref/4.6*(P.cls==='jet'?1.25:1)+(P.cls==='small'||P.prop?120:300));}
function apprNah(){if(!G||!G.F)return;if(G.appr){if(G.ap)G.ap.nav=true;return;}const F=G.F,vh=Math.max(1,Math.hypot(F.vel.x,F.vel.z)),w=WF.wind;let b=null,bs=1e9;for(const A of AIRPORTS){if(!pisteReicht(A))continue;const dx=A.x-F.pos.x,dz=A.z-F.pos.z,d=Math.hypot(dx,dz);if(d>60000||d<4000)continue;const ah=(dx*F.vel.x+dz*F.vel.z)/(d*vh),s=d*(1.5-0.5*ah);if(s<bs){bs=s;b=A;}}
  if(!b){toast('Kein passender Flugplatz im Umkreis von 60 km',2500);return;}const O=approachOptions(b.icao);let best=null,bw=-1e9;for(const o of O){const h=o.A.a+(o.rev?Math.PI:0),hw=-(w.x*Math.sin(h)-w.z*Math.cos(h)),sc=hw+(o.safe?6:0)+(o.A===b?0.5:0);if(sc>bw){bw=sc;best=o;}}if(best){setAppr(best);if(G.ap)G.ap.nav=true;}}
// 17.0 (Punkt 108, Luis: «Autopilot auf Handy geht auch nicht»): der Autopilot am Handy. Ein Tipp schaltet ihn ein, darunter öffnet sich das Feld mit Landen, Ziel, Aus und den Werten.
const HAP={karte:false,an:()=>!!(G&&(G.ap||G.hap)),
  ein(){const F=G.F,P=G.P;if(HAP.an())return true;if(F.crashed)return false;if(F.onGround){toast('Autopilot: zuerst starten – ab etwa 30 m über Boden übernimmt er',2600);return false;}
    if(P.heli){heliApTaste(F);return!!G.hap;}const agl=F.pos.y-S.groundAt(F.pos.x,F.pos.z);if(agl<30){toast('Autopilot: noch etwas höher steigen',1800);return false;}apEngage(false);if(!G.ap)return false;
    // kurz nach dem Start: weiter steigen, beschleunigen, Fahrwerk und Klappen einfahren – sonst hielte er das Flugzeug langsam und knapp über den Dächern
    const A=G.ap;if(!P.glider&&!G.appr&&!G.path&&agl<700){A.alt=Math.max(A.alt,S.groundAt(F.pos.x,F.pos.z)+(P.cls==='small'?600:1000));A.spd=Math.max(A.spd,Math.min(apMaxSpd(F,P),P.Vref*(P.fighter?2.6:P.cls==='small'?1.5:1.85)));}A.kon=true;return true;},
  aus(){if(G.hap)heliApTaste(G.F);else apOff('Autopilot AUS – du fliegst');},
  stand(){if(!G||!G.F)return null;const F=G.F,P=G.P,A=G.ap,H=G.hap,m=save.settings.units==='metric',z=P.heli?heliZiel():null;if(!A&&!H)return{an:false};
    const L=A&&A.nav!==false&&G.appr,R=A&&A.nav!==false&&!L&&G.path&&G.obj&&G.obj[G.oi]&&G.obj[G.oi].pi,W=A&&A.nav!==false&&!L&&!R&&G.wp;
    return{an:true,heli:!!H,anflug:!!(L||R||A&&A.al),txt:A&&A.al?'landet':A&&A.ga?'startet durch':L?`Anflug ${G.appr.name} · Piste ${G.appr.rwy}`:R?'folgt der Route':W?`fliegt nach ${G.wp.name||'Kartenpunkt'}`:z?`fliegt ${z.n}`:A&&A.nav!==false&&G.mission&&A.mode==='ZIEL'?'fliegt zum nächsten Ziel':'hält Kurs und Höhe',
      hoehe:m?Math.round((H?H.soll??H.h:A.alt)/10)*10+' m':Math.round((H?H.soll??H.h:A.alt)*3.281/50)*50+' ft',tempo:A?m?Math.round(A.spd*3.6/5)*5+' km/h':Math.round(A.spd*1.944/5)*5+' kt':'',kurs:A?String(Math.round(A.hdg)%360).padStart(3,'0')+'°':'',land:!H&&!P.glider};},
  dreh(w,d){const m=save.settings.units==='metric',A=G.ap,H=G.hap,F=G.F;audio.click();if(H){if(w==='h'){const q=d*(m?50:200/3.281);H.dh=clamp(H.dh+q,-60,600);if(H.h!=null)H.h+=q;}return;}if(!A)return;
    if(w==='h'){const e=m?100:500/3.281;A.alt=Math.max(S.groundAt(F.pos.x,F.pos.z)+150,Math.round(A.alt/e+d)*e);A.vs=null;}
    else if(w==='v'){const e=m?20/3.6:10/1.944;A.max=false;A.spd=clamp(Math.round(A.spd/e+d)*e,Math.max(stallSpeed(F)*1.3,G.P.Vref*1.05),apMaxSpd(F,G.P));}
    else{A.nav=false;A.hdg=(Math.round(A.hdg/10+d)*10+360)%360;}},
  tempo(v){const A=G.ap;if(!A)return false;const F=G.F,lo=Math.max(stallSpeed(F)*1.3,G.P.Vref*1.1);A.max=v>0.97;A.spd=lo+(Math.max(lo,apMaxSpd(F,G.P))-lo)*v;return true;},
  ziel(){HAP.karte=true;toggleMap();},
  plaetze(){const F=G.F,vh=Math.max(1,Math.hypot(F.vel.x,F.vel.z)),q=[],da=new Set();for(const A of AIRPORTS){if(!pisteReicht(A)||da.has(AP_NAME(A.icao)))continue;const dx=A.x-F.pos.x,dz=A.z-F.pos.z,d=Math.hypot(dx,dz);if(d>90000)continue;da.add(AP_NAME(A.icao));q.push({icao:A.icao,name:AP_NAME(A.icao),km:Math.round(d/1000),w:d*(1.35-0.35*(dx*F.vel.x+dz*F.vel.z)/(d*vh||1))+(d<4000?9000:0)});}return q.sort((a,b)=>a.w-b.w).slice(0,4);},
  lande(ic){const w=WF.wind;let best=null,bw=-1e9;for(const o of approachOptions(ic)){const h=o.A.a+(o.rev?Math.PI:0),sc=-(w.x*Math.sin(h)-w.z*Math.cos(h))+(o.safe?6:0);if(sc>bw){bw=sc;best=o;}}if(!best){toast('Hier geht kein Anflug',2000);return;}if(!G.ap)HAP.ein();setAppr(best);if(G.ap)G.ap.nav=true;}};
function clearWp(){if(!G||!G.wp)return;G.wp=null;G.plan=null;if(G.ap)G.ap.nav=false;audio.click();toast('Eigenes Ziel gelöscht',1500);}
// ---------- Anflugplaner: Piste auf der Karte antippen → Anflug wählen ----------
function apprMenu(x,z,cx,cy){if(!G||G.lesson||MV.plan)return false;const A=runwayAt(x,z,Math.max(350,24/mapXf().k));if(!A)return false;
  const opts=approachOptions(A.icao),box=$('mapPop');
  box.innerHTML=`<b>${esc(A.name)} (${A.icao})</b>`+opts.map((o,i)=>`<button data-i="${i}" class="${o.safe?'':'warn'}">✈ Landeanflug Piste ${o.rwy}<small>${o.safe?'Kurs '+String(Math.round(((Math.atan2((o.rev?-1:1)*o.A.sin,(o.rev?-1:1)*o.A.cos)/DEG)+360)%360)).padStart(3,'0')+'°':'nicht empfohlen – Gelände'}</small></button>`).join('')+`<button data-i="wp" class="ghost">📍 Nur als Ziel setzen</button><button data-i="x" class="ghost">Abbrechen</button>`;
  const r=$('mapc').getBoundingClientRect();box.style.left=Math.min(cx+12,r.width-250)+'px';box.style.top=Math.min(cy-10,r.height-60-opts.length*52)+'px';box.classList.remove('hidden');
  box.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ev.stopPropagation();box.classList.add('hidden');const k=b.dataset.i;if(k==='x')return;if(k==='wp'){setWp(x,z);return;}setAppr(opts[+k]);});
  return true;}
function apprAuto(x,z){if(!G||G.lesson)return false;const A=runwayAt(x,z,Math.max(350,24/mapXf().k));if(!A)return false;const F=G.F;
  // Gamepad: die geländesichere Richtung mit der kürzesten Kurve
  const opts=approachOptions(A.icao).filter(o=>o.safe);if(!opts.length)return false;let best=opts[0],bd=1e9;
  for(const o of opts){const s=o.rev?-1:1,hx=s*o.A.sin,hz=-s*o.A.cos,d=Math.acos(clamp((F.vel.x*hx+F.vel.z*hz)/Math.max(1,Math.hypot(F.vel.x,F.vel.z)),-1,1));if(d<bd){bd=d;best=o;}}
  setAppr(best);return true;}
// keine geländesichere Bahn: andere Pistenrichtung nehmen, wenn sie geht; sonst sagen, welche Höhe es braucht (nie eine Linie durch den Berg zeigen)
function apprRefuse(nw,o){for(const q of approachOptions(o.A.icao)){if(!q.safe||q.A===o.A&&q.rev===o.rev)continue;const p=planApproach(G.F,G.P,q,S);if(p&&p.ok){setAppr(q);toast(`Piste ${o.rwy}: von hier kein sicherer Weg (Berg im Weg) – Anflug auf Piste ${q.rwy} geplant`,6000);return true;}}
  if(nw.wind){clearAppr();G.apprOpt=null;toast(`${nw.wind===1?'Zu viel Wind: ':''}Für ${G.P.name} ist das Tal beim Anflug auf ${o.A.name} ${nw.wind===1?'heute ':''}zu eng. Wähle einen anderen Flugplatz.`,7500);audio.warn&&audio.warn();return true;}
  clearAppr();G.apprOpt=null;toast(`Kein sicherer Anflug auf Piste ${o.rwy} von hier: ein Berg ist im Weg. Zuerst auf etwa ${Math.round(nw.needY/50)*50} m steigen, dann den Anflug nochmals wählen.`,7500);audio.warn&&audio.warn();return true;}
function setAppr(o){if(!G)return;G.apprOpt=o;const nw=planApproach(G.F,G.P,o,S);if(nw&&nw.refused&&apprRefuse(nw,o))return;G.appr=nw;if(G.appr&&G.appr.fafUsed)G.apprOpt={...o,faf:G.appr.fafUsed,fafMin:1};G.apprT=G.t;G.wp=null;buildApprRibbon();if(G.ap)G.ap.nav=true;audio.click();karteZu();
  const pl=G.appr,tod=pl.iTOD>=0?` · Sinkflug in ${(pl.pts[pl.iTOD].s/1000).toFixed(1)} km`:'';
  if(pl.unsafe){const alt=approachOptions(o.A.icao).find(q=>q!==o&&q.safe);toast(pl.cdef>40?`Achtung: Von hier aus steigt kein Flugzeug schnell genug über das Gelände vor Piste ${pl.rwy} – zuerst Höhe gewinnen (in einem Tal kreisen) und den Anflug dann neu wählen.`:`Achtung: Aus dieser Richtung gibt es keinen sicheren Anflug auf Piste ${pl.rwy} – das Gelände ist im Weg.${alt?' Besser Piste '+alt.rwy+' wählen.':''}`,6500);audio.warn&&audio.warn();return;}
  const orb=pl.detour?' · holt weiter aus, um abzusinken':pl.loop?` · grosse Abbauschlaufe im Tal (${pl.orbits}×)`:pl.orbits?` · ${pl.orbits} ${pl.climbOrb?'Steigkreise':'Abbaukreise'}`:'',hi=pl.vex>120?` · Achtung: ${Math.round(pl.vex)} m zu hoch am Gleitpfad – stark sinken`:pl.gE>0.062?' · steiler Sinkflug, Luftbremse (B)':'';
  toast(`Anflug Piste ${pl.rwy} ${pl.name}: ${(pl.L/1000).toFixed(1)} km${tod}${orb}${hi}${pl.ang?' · Zwischenanflug schräg durchs Tal':''} – folge der violetten Bahn`,4500);}
function clearAppr(){if(!G||!G.appr)return;G.appr=null;G.apprG=null;if(G.apprRib){scene.remove(G.apprRib);G.apprRib.geometry.dispose();G.apprRib=null;}}
// goldenes Band mit Pfeilen entlang der Flugbahn durch die Ringe; bereits durchflogene Abschnitte verschwinden (uOi)
const PATH_U={uOi:{value:0}};
function buildPathRibbon(){const pts=G.path,pos=[],idx=[],al=[],ac=[],lg=[],fin=[],W=G.P.prop?14:22;
  for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*W/2,nz=dx/l*W/2,p=pts[i];
    const f=G.obj[p.leg]&&(G.obj[p.leg].final||G.obj[p.leg].type==='land')?1:0;
    pos.push(p.x+nx,p.y,p.z+nz,p.x-nx,p.y,p.z-nz);al.push(p.s,p.s);ac.push(-1,1);lg.push(p.leg,p.leg);fin.push(f,f);}
  for(let k=0;k<pts.length-1;k++){if(pts[k].brk)continue;const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  g.setAttribute('al',new THREE.Float32BufferAttribute(al,1));g.setAttribute('ac',new THREE.Float32BufferAttribute(ac,1));g.setAttribute('lg',new THREE.Float32BufferAttribute(lg,1));g.setAttribute('fin',new THREE.Float32BufferAttribute(fin,1));
  {const cl=[];fin.forEach(f=>cl.push(...(f?[0.03,0.55,1.0]:[1.0,0.45,0.04])));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));}
  const mat=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:0.7,side:THREE.DoubleSide,depthWrite:false,fog:true,toneMapped:false});
  mat.onBeforeCompile=sh=>{sh.uniforms.uOi=PATH_U.uOi;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float al;attribute float ac;attribute float lg;attribute float fin;varying float vAl;varying float vAc;varying float vLg;varying float vFin;varying vec3 vWp;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvAl=al;vAc=ac;vLg=lg;vFin=fin;vWp=(modelMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uOi;varying float vAl;varying float vAc;varying float vLg;varying float vFin;varying vec3 vWp;')
      .replace('#include <opaque_fragment>',`if(vLg<uOi-0.5)discard;
 float dc=length(vWp-cameraPosition);
 // Pfeile (Spitze in Flugrichtung) alle 90 m, dazwischen dünne Randlinien
 float ch=fract((vAl+abs(vAc)*42.0)/90.0);float arrow=smoothstep(0.0,0.04,ch)*(1.0-smoothstep(0.22,0.27,ch));float edge=smoothstep(0.78,0.9,abs(vAc));
 float a=max(arrow,edge*0.85)*smoothstep(70.0,380.0,dc);if(a<0.02)discard;
 diffuseColor.a*=a;
#include <opaque_fragment>`);};
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=3;PATH_U.uOi.value=0;
  scene.add(m);G.pathRib=m;G.dyn.push(m);}
// violettes Band in der Luft entlang der geplanten Bahn (Sollhöhe)
function buildApprRibbon(){if(G.apprRib){scene.remove(G.apprRib);G.apprRib.geometry.dispose();}const pts=G.appr.pts,pos=[],idx=[],al=[],W=G.P.prop?16:26;
  for(let i=0;i<pts.length;i+=2){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*W/2,nz=dx/l*W/2,p=pts[i];
    pos.push(p.x+nx,p.y,p.z+nz,p.x-nx,p.y,p.z-nz);const t=(i/pts.length);al.push(t,t);}
  for(let k=0;k<pos.length/6-1;k++){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  g.setAttribute('al',new THREE.Float32BufferAttribute(al.map((t,k)=>pts[Math.min(pts.length-1,(k>>1)*2)].s),1));
  // nahe der Kamera ausblenden, gestrichelt alle 120 m (wirkt wie Leitlinien in der Luft)
  const mat=new THREE.MeshBasicMaterial({color:0xd65cff,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false,fog:true});
  mat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float al;varying float vAl;varying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAl=al;vWp=(modelMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAl;varying vec3 vWp;').replace('#include <opaque_fragment>','float dc=length(vWp-cameraPosition);diffuseColor.a*=smoothstep(60.0,320.0,dc)*(0.35+0.65*mix(smoothstep(0.40,0.47,fract(vAl/120.0)),0.55,smoothstep(0.35,0.9,fwidth(vAl)/60.0)))*(1.0-0.55*smoothstep(9000.0,26000.0,dc));/* 17.39: weit weg laufen die Striche zu einem ruhigen Band zusammen */\n#include <opaque_fragment>');};
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=3;
  scene.add(m);G.apprRib=m;G.dyn.push(m);}
// Warnung wie im Airliner: Startschub ohne Startklappen
function configWarn(F,P){if(F.onGround&&!P.prop&&!P.fighter&&!P.heli&&F.thr>0.75&&!startOk(P,F.flaps|0)&&!G.cfgW&&!F.crashed&&S.runwayAt(F.pos.x,F.pos.z)){G.cfgW=true;toast('CONFIG: Klappen auf Startstellung setzen (F) – ohne Klappen hebt der Jet rund 25 kt später ab',4500);audio.warn&&audio.warn();}if(!F.onGround||F.thr<0.3)G.cfgW=false;}
function apprTick(F){configWarn(F,G.P);if(!G.appr)return;G.apprG=approachGuide(G.appr,F,G.P);const g=G.apprG;
  // weit weg von der Bahn: neu berechnen (höchstens alle 12 s)
  if(g.phase!=='final'&&Math.hypot(g.p.x-F.pos.x,g.p.z-F.pos.z)>1800&&G.t-G.apprT>12){const nw=planApproach(F,G.P,G.apprOpt,S,true);G.apprT=G.t;if(nw&&!nw.refused){G.appr=nw;buildApprRibbon();toast('Anflug neu berechnet',2000);G.apprG=approachGuide(G.appr,F,G.P);}}
  if(F.onGround&&g.phase==='final'){clearAppr();toast('Gelandet – Anflug beendet',2200);}}
// Geschwindigkeitsgrenzen: Höchstgeschwindigkeit, Klappen, Tempolimit im Flugplatz-Nahbereich – mit Erklärung beim ersten Überschreiten
const VMO={alpina:94,saentis:136,segler:69,porter:78,ju52:80,titlis:158,foehn:212,m24:226,feuer:125,rega:75,e160:88,fl18:1e4,fl35:1e4};/* Kampfjet: keine Höchstgeschwindigkeit (Luis: «fliegen ohne Grenzen») */
// Verkehrsjets: echte VMO (angezeigte Fahrt, kt) und MMO nach Herstellerangaben – vorher stand hier die wahre Fahrt (L-321neo 480 kt statt 350 kt)
const VMO_JET={l320:[350,0.82],l32n:[350,0.82],l330:[330,0.86],l340:[330,0.86],l346:[330,0.86],l350:[340,0.89],l380:[340,0.89],l747:[365,0.9],l777:[330,0.89],l787:[350,0.90]};
function vmoAt(P,h){const j=VMO_JET[P.id];if(!j)return{tas:VMO[P.id]||P.Vr*3};const sig=Math.pow(Math.max(0.2,1-2.2558e-5*h),4.2559),a=340.3*Math.sqrt(Math.max(216.65,288.15-0.0065*h)/288.15);
  return{tas:Math.min(j[0]/1.944/Math.sqrt(sig),j[1]*a),kt:j[0],mmo:j[1]};}
// ---------- Autopilot ----------
// Folgt der Route wie ein Flugmanagement-System: Ringbahn der Mission/des Auftrags, Anflugplan oder eigenes Ziel.
// Querführung: «Pure Pursuit» auf einen Punkt voraus (ergibt von selbst Kurvenvorhalt), Querlage gedämpft geregelt.
// Höhe: Bahnhöhe plus Vorsteuerung der Bahnneigung. Tempo: gewähltes Tempo, aber rechtzeitig langsamer vor engen Kurven,
// unter Klappen-Grenzen und vor dem Endanflug; Schub mit PI-Regler, Luftbremse wenn es im Sinkflug zu schnell wird.
// ---------- Autoland (15.18, Arbeitsliste 26): Airliner und Regionaljets landen mit dem Autopiloten bis zum Stillstand ----------
// unter 110 m: Pistenachse statt Bahn, Abfangen ab einer Höhe passend zur Sinkrate (Sinkrate exponentiell abbauen), Schub auf Leerlauf («Retard»),
// nach dem Aufsetzen Bugrad absenken, Spoiler, Autobrake und Umkehrschub, auf der Mittellinie bleiben, bei Rollgeschwindigkeit AUS
const AUTOLAND=P=>landetSelbst(P)||(window.__apAlle||(save.settings.alAlle??HANDY))&&!P.heli&&!P.glider;/* 17.38 (234): wie in echt nur Verkehrsjets (CAT III) und der Föhn; die anderen auf Wunsch (Optionen) *//* 16.29: auch F/L-18. 17.0 (Punkt 108): am Handy landen auch die Kleinflugzeuge von selbst (Vorbild: Garmin Autoland) */
function autoland(F,ctl,dt,R,agl){const A=G.ap,P=F.P;if(!R){apOff('Autopilot AUS – jetzt von Hand landen');return;}
  const v=Math.max(1,F.vel.length()),vh=Math.max(1,Math.hypot(F.vel.x,F.vel.z)),trk=Math.atan2(F.vel.x,-F.vel.z);agl-=P.gearH||2;/* Radhöhe */
  if(!A.al){const s=Math.sign(F.vel.x*R.sin-F.vel.z*R.cos)||1;A.al={R,s,ph:'land'};toast('Autoland: Landung mit Autopilot – Steuereingabe übernimmt',2600);}
  const L=A.al,s=L.s,psiR=Math.atan2(s*R.sin,s*R.cos),l=toLocal(R,F.pos.x,F.pos.z),ex=s*l.across;
  const e=new THREE.Euler().setFromQuaternion(F.q,'YXZ'),hdgR=-e.y;
  const Lx=clamp(vh*4,120,600),psiD=psiR-Math.atan(clamp(ex/Lx,-0.6,0.6));A.mode='AUTOLAND';A.why='';
  if(!F.onGround&&L.ph!=='roll'){
    const rate=clamp(wrapA(psiD-trk)*0.25,-0.05,0.05),lim=(agl<15?4:10)*DEG;let want=clamp(-Math.atan(vh*rate/9.81),-lim,lim);
    const bk=F.bank||0,br=A.pb==null?0:(bk-A.pb)/Math.max(dt,1e-3);A.pb=bk;ctl.roll=clamp((want-bk)/(6*DEG)*0.85-br*0.32,-1,1);ctl.yaw=gierAus(F);
    const vs=F.vel.y;
    if(!L.fl){// Gleitpfad zur Aufsetzzone ~350 m hinter der Schwelle halten; Abfanghöhe nach Sinkrate (Jet ~10–15 m)
      const dA=-s*l.along-(R.len/2-350),gsA=Math.max(2.6*DEG,Math.min(6*DEG,Math.atan2(Math.max(5,agl),Math.max(200,dA)))),hF=clamp(-vs*2.9,6,20);
      F.gammaT=clamp(-gsA+clamp((Math.tan(3*DEG)*Math.max(0,dA)-agl)*0.004,-1.5*DEG,1.5*DEG),-7*DEG,0);
      if(agl<hF){L.fl={h:agl,tau:Math.max(1.6,agl/Math.max(0.6,-vs-0.7))};toast('Autoland: Abfangen',1400);}}
    if(L.fl){const vsT=-(0.7+Math.max(0,agl)/L.fl.tau);F.gammaT=Math.asin(clamp((vsT+(vsT-vs)*0.9)/v,-0.2,0.06));}/* mit Vorhalt: die Bahn folgt dem Befehl träge */
    // Tempo: Vref·1,25 halten, ab Abfangen Leerlauf
    const vT=Math.max(P.Vref*1.08,stallSpeed(F)*1.22)/* in der Höhe (Samedan) und schwer beladen braucht es mehr */,er=vT-v;if(A.ti==null)A.ti=F.thr;A.ti=clamp(A.ti+er*0.012*dt,0,1);
    F.thr=L.fl&&agl<L.fl.h*0.7?Math.max(0,F.thr-dt*0.5):clamp(A.ti+er*0.045+Math.sin(F.gammaT)*2.2,0,1);
    if(!F.gear&&!P.fixedGear&&!G.gearStuck){F.gear=true;audio.gear&&audio.gear();}
    return;}
  // Ausrollen
  // wie im Airbus: Autobrake MED (3 m/s²), Umkehrschub bis etwa 60 kt (30 m/s), unter Rollgeschwindigkeit Bremse von Hand
  if(L.ph!=='roll'){L.ph='roll';F.autobrake=F.autobrake||(abMax(F.P)>3?3:2);F.abOn=true;toast('Autoland: Aufgesetzt – Spoiler, Autobrake, Umkehrschub',2200);}
  F.thr=0;F.spoiler=true;ctl.roll=0;ctl.pitch=-0.12;
  const vl=Math.hypot(F.vel.x,F.vel.z),yErr=wrapA(psiD-hdgR);ctl.yaw=clamp(-yErr*4,-1,1);F.revOn=vl>30;A.abrk=!F.abOn&&vl>6;
  if(vl<6){A.abrk=false;F.revOn=false;F.spoiler=false;apOff('Autoland: ausgerollt – Autopilot AUS. T: Rollfreigabe zum Standplatz');}}
function apOff(msg){if(!G||!G.ap)return;if(G.F){G.F.apSb=false;G.F.revOn=false;}G.ap=null;if(audio.apAus&&(G.P.cls==='jet'||G.P.cls==='regional'||G.P.fighter))audio.apAus();if(msg)toast(msg,3000);}
// Krümmung je Bahnpunkt mit Vorzeichen (+ = Rechtskurve), Kompass-Richtung: atan2(dx,-dz)
function pathCurv(pts){if(pts.kk)return pts.kk;const n=pts.length,kk=new Float32Array(n);
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-4)],b=pts[i],c=pts[Math.min(n-1,i+4)];if(a.brk||c.brk||a===c)continue;
    const h1=Math.atan2(b.x-a.x,-(b.z-a.z)),h2=Math.atan2(c.x-b.x,-(c.z-b.z)),d=Math.hypot(b.x-a.x,b.z-a.z)/2+Math.hypot(c.x-b.x,c.z-b.z)/2;let e=h2-h1;while(e>Math.PI)e-=2*Math.PI;while(e<-Math.PI)e+=2*Math.PI;kk[i]=d>1?e/d:0;}
  return pts.kk=kk;}
// nächster Bahnpunkt (nur vorwärts suchen, damit Schleifen/Kreuzungen nicht verwechselt werden)
// Gerade zum Ziel mit Mindesthöhe über Gelände, für den Steigkreis ohne Bahn
function zielLinie(F,Z){const d=Math.min(12000,Math.hypot(Z.x-F.pos.x,Z.z-F.pos.z)),L=Math.hypot(Z.x-F.pos.x,Z.z-F.pos.z)||1,n=Math.max(3,Math.ceil(d/250)),q=[];for(let i=0;i<=n;i++){const u=d*i/n/L,x=F.pos.x+(Z.x-F.pos.x)*u,z=F.pos.z+(Z.z-F.pos.z)*u;q.push({x,z,y:i<1?-1e9:d*i/n>L-900?(Z.type==='ring'?Z.y+20:-1e9):S.groundAt(x,z)+165});}q.push(q[n],q[n]);return q;}
function pathNearest(pts,F,i0,iMax,back){/* 17.33: zuerst nur die nächsten 700 m der Bahn – kreuzt sie sich in einer Schlaufe, sprang der Autopilot sonst auf das spätere Stück */
  if(i0>0&&pts[i0]&&pts[i0].s!=null){let j=i0;const e=pts[i0].s+Math.max(700,F.vel.length()*6);while(j<pts.length-1&&pts[j].s<e)j++;const q=pathNear0(pts,F,i0,Math.min(iMax??pts.length-1,j),back);if(q.bd<450)return q;}return pathNear0(pts,F,i0,iMax,back);}
function pathNear0(pts,F,i0,iMax,back){let bi=Math.max(0,i0),bd=Infinity;const i1=Math.min(pts.length-1,iMax??pts.length-1,i0+300);
  for(let i=Math.max(0,i0-(back??6));i<=i1;i++){if(i>i0&&pts[i].brk)break;const d=Math.hypot(pts[i].x-F.pos.x,pts[i].z-F.pos.z);if(d<bd){bd=d;bi=i;}}return{bi,bd};}
const ZONE_AP=128*0.93;
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
// Durchstarten: volle Leistung, 8–9° steigen, Pistenkurs, Fahrwerk und Klappen stufenweise ein; ab 600 m über Grund neuer Anflug auf dieselbe Piste
function goAround(F,ctl,dt,agl,v,trk){const A=G.ap,P=F.P;A.mode='DURCHSTARTEN';A.why='';A.vT=P.Vref*1.5;F.apSb=false;A.spl=false;F.thr=v>P.Vref*1.7?0.6:1;A.ti=0.6;F.gammaT=clamp((v/P.Vref-1.06)*38,2,10)*DEG;/* 17.34: steiler und langsamer – mit 1,5·Vref kam er aus engen Tälern nicht mehr herum */
  const bk=F.bank||0,br=A.pb==null?0:(bk-A.pb)/Math.max(dt,1e-3);A.pb=bk;const w=clamp(-wrapA(A.gaH-trk)*1.2,-0.35,0.35);ctl.roll=clamp((w-bk)/(6*DEG)*0.85-br*0.32,-1,1);ctl.yaw=gierAus(F);
  if(F.vel.y>2&&F.gear&&!P.fixedGear&&!G.gearStuck){F.gear=false;audio.gear&&audio.gear();}if((F.flaps|0)>startStufe(P)&&v>P.Vref*1.25&&G.t-(A.flT||-99)>(klapMax(P)>4?2:4)){F.flaps--;A.flT=G.t;}
  if(agl>600&&v>P.Vref*1.2){A.ga=0;A.ti=0.6;if(G.apprOpt){const nw=planApproach(F,G.P,G.apprOpt,S);if(nw&&nw.refused){A.hdg=((trk/DEG)+360)%360;A.alt=Math.max(A.alt,nw.needY);A.nav=false;toast(nw.wind?'Kein Platz für einen neuen Anflug hier – wähle einen anderen Flugplatz':`Kein sicherer neuer Anflug von hier – der Autopilot steigt auf ${nw.needY} m`,4500);return;}G.appr=nw;G.apprT=G.t;buildApprRibbon();toast('Neuer Anflug geplant',2500);}}}
const abrissBei=(F,fp)=>{const o=F.flapPos;F.flapPos=fp;const s=stallSpeed(F);F.flapPos=o;return s;};
function apStep(F,ctl,dt,thrUp,thrDn,gpYawL,gpYawR){
  if(G.ap.al){const L=G.ap.al;autoland(F,ctl,dt,L.R,F.pos.y-S.groundAt(F.pos.x,F.pos.z));return;}
  const A=G.ap,P=F.P;if(A.alt>gipfel(P)-100)A.alt=gipfel(P)-100;const vg=Math.max(1,F.vel.length()),ia=F.ias>5&&!P.heli?F.ias:vg;A.va=A.va==null?ia:A.va+(ia-A.va)*Math.min(1,dt/1.2);/* 17.33 (210): Tempo gegen die Luft, nicht über Grund – im Sturm hielt der Autopilot sonst 90 m/s über Grund und kam mit Rückenwind an den Strömungsabriss */
  const v=Math.max(1,A.va),vh=Math.max(1,Math.hypot(F.vel.x,F.vel.z)),e=new THREE.Euler().setFromQuaternion(F.q,'YXZ'),hdg=((-e.y/DEG)%360+360)%360;
  const trk=Math.atan2(F.vel.x,-F.vel.z),agl=F.pos.y-S.groundAt(F.pos.x,F.pos.z);
  const J=!!P.fighter;/* 16.29 (Punkt 52): eigener Regler für den Kampfjet – vorher flog er wie ein Airliner (30° Querlage, 3,5° Steigen) auf Bahnen, die mit 70° geplant waren */
  if(thrUp){A.spd+=dt*(J?28:6)*thrUp;A.max=false;}if(thrDn){A.spd=Math.max(stallSpeed(F)*1.3,A.spd-dt*(J?28:6)*thrDn);A.max=false;}
  if(K.has('KeyQ')||gpYawL){A.hdg=(A.hdg-dt*15+360)%360;A.nav=false;}if(K.has('KeyE')||gpYawR){A.hdg=(A.hdg+dt*15)%360;A.nav=false;}
  if(A.max)A.spd=apMaxSpd(F,P);
  let yT=A.alt,ff=0,cap=Infinity,mode='HDG',want=null,landing=false;
  const eng=G.mission&&P.prop&&!P.heli&&P.mass<6000&&!G.appr,/* 17.33: Missionskurs mit kleinen Propellerflugzeugen darf bis 40° Querlage gehen – die Bahn ist für 38° gerechnet */
    mbCmd=J?64*DEG:eng?40*DEG:Math.min(30,P.maxBank||30)*DEG+(G.appr&&G.appr.ol>0&&agl>250?4*DEG:0),mbPlan=Math.tan((J?50:eng?33:Math.min(24,(P.maxBank||30)-4))*DEG)*9.81;
  // Bahn folgen: Kurs der Bahn + Krümmung (Vorsteuerung) + Ablage-Korrektur; Höhe und Neigung der Bahn; Tempo vorausplanen
  const follow=(pts,bi,last)=>{const kk=pathCurv(pts),p0=pts[bi],j1=Math.min(last,bi+3),p1=pts[j1];
    const psiP=j1>bi?Math.atan2(p1.x-p0.x,-(p1.z-p0.z)):trk,ex=(F.pos.x-p0.x)*Math.cos(psiP)+(F.pos.z-p0.z)*Math.sin(psiP);
    // Krümmung etwas voraus (Querlage braucht Zeit zum Aufbauen)
    let j=bi,acc=0;while(j<last&&acc<vh*(J?1.1:3)&&!pts[j+1].brk){acc+=Math.hypot(pts[j+1].x-pts[j].x,pts[j+1].z-pts[j].z);j++;}
    const ks=kk[j],Lx=clamp(vh*(J?3.4:4.5),250,1600),psiD=psiP-Math.atan(clamp(ex/Lx,-1.2,1.2));
    const rate=vh*ks+(J?clamp(wrapA(psiD-trk)*0.42,-0.2,0.2):clamp(wrapA(psiD-trk)*0.2,-0.1,0.1));want=-Math.atan(vh*rate/9.81);A.hdg=((psiD/DEG)+360)%360;
    const k2=Math.min(last,bi+6),p2=pts[k2];yT=p0.y;const ds=Math.hypot(p2.x-p0.x,p2.z-p0.z);ff=ds>1?Math.atan2(p2.y-p0.y,ds):0;
    if(G.t-(A.capT||-9)>0.25){A.capT=G.t;let c=Infinity,cA=Infinity,d=0;const lo=G.obj&&G.obj.find(q=>q.type==='land'),DST=(G.appr&&G.appr.A)||(lo&&lo.ap)||null;
      // schon jetzt im Nahbereich eines Flughafens (auch beim Abflug): Tempolimit einhalten
      if(agl<1100&&AIRPORTS.some(q=>Math.hypot(q.x-F.pos.x,q.z-F.pos.z)<11000)){c=Math.min(c,ZONE_AP);cA=c;}
      for(let i=bi;i<last&&d<40000;i++){if(pts[i+1].brk)break;d+=Math.hypot(pts[i+1].x-pts[i].x,pts[i+1].z-pts[i].z);const k=Math.abs(kk[i+1]);let vi=k>1e-5?Math.sqrt((pts[i+1].orb?mbPlan*1.13:mbPlan)/k):Infinity;
        let va=Infinity;const o=G.obj&&pts[i+1].leg!=null?G.obj[pts[i+1].leg]:null;if(o&&(o.final||o.type==='land')&&!P.heli)va=P.Vref*(o.type==='land'?1.25:1.4);
        if(DST&&(i&3)===0&&pts[i+1].y-DST.elev<1100&&Math.hypot(pts[i+1].x-DST.x,pts[i+1].z-DST.z)<11500)va=Math.min(va,ZONE_AP);
        const dd=Math.max(0,d-vh*4);if(va<Infinity)cA=Math.min(cA,Math.sqrt(va*va+2*0.32*dd));vi=Math.min(vi,va);
        if(vi<Infinity)c=Math.min(c,Math.sqrt(vi*vi+2*0.32*dd));}A.cap=c;A.capA=cA;}
    cap=A.cap-Math.max(0,vg-v)*0.7;/* Kurven gelten über Grund */A.ex=Math.abs(ex);return Math.abs(ex);};
  if(A.ga){goAround(F,ctl,dt,agl,v,trk);return;}
  if(A.kr&&A.krI!=null){if(G.appr){if(A.krP===G.appr.pts)G.appr.last=A.krI;}else if(A.krP===G.path)A.pi=A.krI;}/* im Steig-/Sinkkreis bleibt der Bahnpunkt stehen */
  if(A.nav!==false&&G.appr)G.apprG=approachGuide(G.appr,F,P);
  if(A.nav!==false&&G.appr&&G.apprG){const g=G.apprG,pts=G.appr.pts;mode='ANFLUG';if(!A.spA){A.spA=1;if(!A.max)A.spd=Math.max(A.spd,P.Vref*(J?2:P.prop?1.5:1.7));}/* nach dem Start auf ein sauberes Steigtempo beschleunigen */follow(pts,g.bi,pts.length-1);
    if(g.phase!=='route')cap=Math.min(cap,P.Vref*(g.phase==='final'?1.3:1.45));
    else if(G.appr.sS<G.appr.sIF-500&&g.p.s>G.appr.sS-4000)cap=Math.min(cap,P.Vref*1.45);// steiler Abschnitt: vorher langsam und konfiguriert
    else if(pts.slice(g.bi,g.bi+150).some(q=>q.orb))cap=Math.min(cap,P.Vref*1.5);// vor und in Abbau-/Steigkreisen langsam
    else if(G.appr.iTOD>=0&&g.bi>=G.appr.iTOD)cap=Math.min(cap,Math.max(P.Vref*1.6,apMaxSpd(F,P)*0.82));
    landing=g.phase==='final';
    // 15.23 (26): nicht stabilisiert (zu hoch, zu schnell, neben der Achse) → durchstarten und Anflug neu planen, höchstens zweimal
    if(landing&&AUTOLAND(P)&&!A.ga&&agl<190&&g.toGo>250&&(g.dy>42||v>P.Vref*1.5||Math.abs(g.xt)>70)){if((A.gaN|0)<2){A.ga=1;A.gaN=(A.gaN|0)+1;A.gaH=trk;toast('Anflug nicht stabilisiert – Autopilot startet durch',3500);}}
    if(landing&&agl<110&&!A.ga){if(AUTOLAND(P)){autoland(F,ctl,dt,G.appr.A||(G.apprOpt&&G.apprOpt.A),agl);return;}apOff('Autopilot AUS – jetzt von Hand landen');return;}}
  else if(A.nav!==false&&G.path&&G.obj&&G.obj[G.oi]&&!P.heli){const o=G.obj[G.oi],pts=G.path;
    if(o.pi){const lo=o.pi[0],hi=o.pi[1];
      if(A.pi==null||A.piO!==G.oi||A.pi<lo-2||A.pi>hi+60){A.pi=pathNearest(pts,F,lo,hi,0).bi;A.piO=G.oi;}
      let r=pathNearest(pts,F,A.pi,Math.min(pts.length-1,hi+60));if(r.bd>3000)r=pathNearest(pts,F,lo,hi,0);A.pi=r.bi;
      mode=o.type==='land'?'ANFLUG':'ROUTE';follow(pts,A.pi,pts.length-1);landing=(o.type==='land'||!!o.final)&&A.ex<250;
      // Ring knapp verpasst (Autopilot hat ihn schon hinter sich): weiter zum nächsten statt umzukehren
      if(o.type==='ring'&&A.pi>=hi-1&&!A.kr){const d=Math.hypot(F.pos.x-o.x,F.pos.y-o.y,F.pos.z-o.z);if(d>o.r*1.2+12&&d>(A.lastD||0)&&d<2500){G.oi++;refreshRings();toast('Ring knapp verpasst – der Autopilot fliegt weiter',2200);}A.lastD=d;}else A.lastD=0;
      if(o.type==='land'&&agl<90&&A.ex<120){if(AUTOLAND(P)){autoland(F,ctl,dt,o.ap,agl);return;}apOff('Autopilot AUS – jetzt von Hand landen');return;}}}
  // 16.33: Missionsziel ohne Bahn (etwa der Ring nach einer Gletscherlandung): direkt hinfliegen; für die Landung den Anflug selbst planen (vorher hielt der Autopilot nur Kurs)
  let ZW=G.wp;if(want==null&&A.nav!==false&&!ZW&&!G.appr&&G.mission&&!P.heli&&G.obj&&G.obj[G.oi]&&!G.obj[G.oi].pi){const o=G.obj[G.oi];if(o.type==='land'&&A.apO!==G.oi){A.apO=G.oi;const L=approachOptions(o.ap.icao).filter(q=>q.safe&&(q.A===o.ap||o.ap.icao!=='LSZH'));for(const q of L){const n=planApproach(F,P,q,S);if(n&&n.ok&&!n.refused){setAppr(q);toast(`Autopilot: Anflug auf Piste ${q.rwy} geplant`,3000);break;}}if(!G.appr&&L[0])setAppr(L[0]);}
    if(!G.appr&&(o.type==='ring'||o.type==='land'||o.type==='drop'||o.type==='hland')){ZW=o;if(o.type==='ring'&&o.dir){/* 17.33: Endanflug-Ring: zuerst zu einem Punkt davor, damit die Richtung stimmt */if(A.leO!==G.oi){A.leO=G.oi;A.leF=0;A.leN=0;const l0=P.prop?P.mass>8000?4500:3200:6500;let bw=1e9;A.le=l0;for(let l=l0;l>=l0*.6;l-=l0*.1){let m=0;for(const u of[.5,1,1.25])m=Math.max(m,S.groundAt(o.x-o.dir[0]*l*u,o.z-o.dir[1]*l*u));const w=m+(l0-l)*.12;if(w<bw){bw=w;A.le=l;}}}/* Punkt davor nicht in den Berg legen */
      const le=A.le,lx=o.x-o.dir[0]*le,lz=o.z-o.dir[1]*le,dl=Math.hypot(lx-F.pos.x,lz-F.pos.z),rx=F.pos.x-o.x,rz=F.pos.z-o.z,la=rx*o.dir[0]+rz*o.dir[1],qu=rx*o.dir[1]-rz*o.dir[0],ri=Math.sin(trk)*o.dir[0]-Math.cos(trk)*o.dir[1];
      if(dl<900||ri>0.8&&la<-1500&&Math.abs(qu)<500)A.leF=1;
      if(A.leF&&(la>-1500||la>-le*.5)&&la<-200&&(ri<0.5||Math.abs(qu)>-la*.5+100)&&A.leN<2){A.leF=0;A.leN++;}/* quer zum Ring angekommen → noch einmal ausholen, statt dahinter in den Hang zu kurven */
      if(!A.leF)ZW={...o,x:lx,z:lz,y:Math.max(o.y+60,S.groundAt(lx,lz)+220),dir:null};else if(la<-400){const u=Math.min(0,la+Math.max(1100,v*18));ZW={...o,x:o.x+o.dir[0]*u,z:o.z+o.dir[1]*u};}/* auf der verlängerten Pistenachse hereinfliegen */}const d=Math.hypot(o.x-F.pos.x,o.z-F.pos.z);A.alt=o.type==='ring'?(d<9000?ZW.y:Math.max(ZW.y,A.alt)):Math.max(A.alt,(o.y||S.groundAt(o.x,o.z))+300);cap=Math.min(cap,Math.max(P.Vref*1.45,Math.sqrt(Math.pow(P.Vref*1.45,2)+2*.35*Math.max(0,d-1500))));}}
  // 17.33: Gerade zum Missionsziel versperrt → Weg durch die Täler suchen und Punkt für Punkt abfliegen
  if(want==null&&A.nav!==false&&ZW&&ZW!==G.wp&&G.mission){const k=G.oi+(ZW.dir===null?'v':'');if(A.zlO!==k||A.zl&&!A.zl.length&&G.t-A.zlT>240){A.zlO=k;A.zlT=G.t;A.zl=[];const L=zielLinie(F,ZW),g=climbGrad(F,P,F.pos.y+300);let zu=false;for(let i=1;i<L.length-2;i++)if(L[i].y-60>F.pos.y+g*Math.hypot(L[i].x-F.pos.x,L[i].z-F.pos.z)){zu=true;break;}
      if(zu){const h=q=>({x:q.x,z:q.z,y:Math.max(q.y,S.groundAt(q.x,q.z)+235)});try{A.zl=wayPath(h(F.pos),h(ZW),S,!P.prop)||[];}catch(e){}}}
    if(A.zl&&A.zl.length){if(Math.hypot(A.zl[0].x-F.pos.x,A.zl[0].z-F.pos.z)<1100){A.zl.shift();A.zlT=G.t;}if(A.zl.length){ZW=A.zl[0];A.alt=Math.max(ZW.y-150,S.groundAt(ZW.x,ZW.z)+200);}}}
  if(want==null&&A.nav!==false&&ZW){mode='ZIEL';const b=Math.atan2(ZW.x-F.pos.x,-(ZW.z-F.pos.z)),dd=Math.max(300,Math.hypot(ZW.x-F.pos.x,ZW.z-F.pos.z)),al=wrapA(b-trk);
    want=J?-Math.atan(vh*0.42*al/9.81):Math.abs(al)>Math.PI/2?-Math.sign(al)*mbCmd:-Math.atan(2*vh*vh*Math.sin(al)/(Math.min(dd,v*8)*9.81));A.hdg=((b/DEG)+360)%360;
    if(!J){/* 17.33: im Direktflug so steil steigen, wie das Ziel es verlangt (vorher höchstens 3,5°); liegt es im eigenen Wendekreis, zuerst geradeaus weg – sonst kreiste er ewig darum herum */
      if(A.alt>F.pos.y+40)ff=Math.max(ff,Math.min(0.12,(A.alt-F.pos.y)/dd));
      const R=vh*vh/(9.81*Math.tan(mbCmd*.95));if(A.weg&&(dd>2.3*R||Math.abs(al)<0.6))A.weg=0;else if(!A.weg&&!A.kr&&Math.abs(al)>0.95&&dd<1.75*R){let frei=true;for(let q=300;q<=2.6*R&&frei;q+=300)if(S.groundAt(F.pos.x+Math.sin(trk)*q,F.pos.z-Math.cos(trk)*q)>F.pos.y-130)frei=false;A.weg=frei?1:0;}if(A.weg)want=0;}}
  if(want==null){const err=(((A.hdg-(J?trk/DEG:hdg)+540)%360+360)%360-180)*DEG;want=-Math.atan(vh*(J?0.42:0.125)*err/9.81);if(Math.abs(err)>2.6)want=-Math.sign(A.dreh||(A.dreh=err||1))*mbCmd;else A.dreh=0;}
  // 17.33 (209): Steigkreis – liegt die Bahn weiter vorne höher, als das Flugzeug bis dorthin steigen kann, kreist der Autopilot auf der freieren Seite, bis die Höhe reicht (vorher flog er unter der Bahn in den Berg)
  if((mode==='ROUTE'||mode==='ZIEL'||mode==='ANFLUG'&&(!landing||ff>0.01||A.kr))&&agl>60&&!J&&!P.heli&&!P.glider&&P.Tmax&&!(landing&&agl<250&&ff<=0.01)){const an=mode==='ANFLUG',zi=mode==='ZIEL',pt=zi?zielLinie(F,ZW):an?G.appr.pts:G.path,i0=zi?0:A.kr&&A.krP===pt?A.krI:an?(A.kr=A.kd=0,G.apprG?G.apprG.bi:0):A.kr?(A.kr=A.kd=0,A.pi):A.pi;/* neue Bahn: Kreis beenden */
    if(G.t-(A.krC||-9)>(A.kr?0.2:0.5)&&pt&&(!an||G.apprG&&G.apprG.phase==='route')){A.krC=G.t;const gr=climbGrad(F,P,F.pos.y)*1.2,vz=Math.max(-45,(v*v-Math.pow(P.Vref*1.4,2))/19.6*.7);let d=Math.hypot(pt[i0].x-F.pos.x,pt[i0].z-F.pos.z),de=0;const o0=G.obj&&G.obj[G.oi];/* Tempo zählt als Höhe: schneller = Reserve, langsamer = fehlt */
      for(let i=i0;i<pt.length-2&&d<9000;i++){if(pt[i].brk||pt[i+1].orb)break;if(i>i0)d+=Math.hypot(pt[i].x-pt[i-1].x,pt[i].z-pt[i-1].z);de=Math.max(de,(an?Math.min(pt[i].y-45,S.groundAt(pt[i].x,pt[i].z)+(P.prop?130:250)):pt[i].y-45)-F.pos.y-vz-gr*d);}/* im Anflug zählt nur das Gelände, nicht das Steigprofil */A.krD=de;
      let su=0;if(zi&&!landing&&ZW.y!=null&&ZW.type==='ring'){const dz=Math.hypot(ZW.x-F.pos.x,ZW.z-F.pos.z);su=F.pos.y-ZW.y-(P.prop?0.1:0.075)*dz-(ZW.r||0)*.5;}/* auch im Direktflug: zu hoch → hier sinken statt über dem Ring vorbei in den nächsten Hang */if(!an&&!zi&&o0&&o0.pi&&(o0.type==='ring'&&!(o0.final&&G.obj[G.oi-1]&&G.obj[G.oi-1].final))){let q=Math.hypot(pt[i0].x-F.pos.x,pt[i0].z-F.pos.z)*.5;let mx=pt[i0].y-30;for(let i=i0+1;i<Math.min(o0.pi[1],pt.length-1);i++){q+=Math.hypot(pt[i].x-pt[i-1].x,pt[i].z-pt[i-1].z);mx=Math.max(mx,pt[i].y+10);}su=Math.min(F.pos.y-o0.y-(P.prop?0.1:0.075)*q-(o0.r||0)*.5,F.pos.y-mx);}/* zu hoch für das nächste Ziel */
      const RK=v*v/(9.81*Math.tan(27*DEG)),q1=pt[Math.min(pt.length-1,i0+2)],ri=Math.atan2(q1.x-pt[i0].x,-(q1.z-pt[i0].z)),nah=zi?Math.cos(trk-ri)>0.9||Math.hypot(ZW.x-F.pos.x,ZW.z-F.pos.z)<RK*1.9:(Math.cos(trk-ri)>0.75||Math.cos(trk-(A.krH||0))>0.93)&&Math.hypot(pt[i0].x-F.pos.x,pt[i0].z-F.pos.z)<Math.max(300,v*10);/* erst dort aus dem Kreis, wo er auf die Bahn zeigt */
      if(A.kr){if(A.kd&&de>5)A.kd=0;const fe=A.kd?su<=0:de<=0;A.kf=fe?1:0;if(fe&&nah||G.t-A.krT>600){if(!fe&&(F.thrMul??1)<.95){A.krT=G.t;toast('Der Schub reicht nicht über die Berge – wähle einen näheren Flugplatz im Navi',5000);}else A.kr=A.kd=0;}}
      else if(su>90&&G.t-(A.krT||-999)>30&&agl>400){const R=Math.pow(P.Vref*1.45,2)/(9.81*Math.tan(((F.thrMul??1)<.9?15:27)*DEG))*1.1,hoch=sd=>{let m=-1e9;const cx=F.pos.x+Math.cos(trk)*sd*R,cz=F.pos.z+Math.sin(trk)*sd*R;for(let k=0;k<20;k++){const a=k*Math.PI/10;m=Math.max(m,S.groundAt(cx+Math.sin(a)*R*1.15,cz-Math.cos(a)*R*1.15));}return m;},hr=hoch(1),hl=hoch(-1);if(Math.min(hr,hl)<F.pos.y-su-120){A.kr=hr<hl?-1:1;A.kd=1;A.krT=G.t;A.krP=pt;A.krI=i0;A.krH=trk;A.kf=0;toast(`Autopilot: kreist zum Sinken, ${Math.round(su/10)*10} m zu hoch`,3200);}}
      else if(de>60&&G.t-(A.krT||-999)>30&&agl>70){const R=Math.pow(P.Vref*1.45,2)/(9.81*Math.tan(((F.thrMul??1)<.9?15:27)*DEG))*1.1,hoch=sd=>{let m=-1e9;const cx=F.pos.x+Math.cos(trk)*sd*R,cz=F.pos.z+Math.sin(trk)*sd*R;for(let k=0;k<20;k++){const a=k*Math.PI/10;m=Math.max(m,S.groundAt(cx+Math.sin(a)*R*1.15,cz-Math.cos(a)*R*1.15));}return m;},hr=hoch(1),hl=hoch(-1),h=Math.min(hr,hl);
        if(h<F.pos.y-40){A.kr=hr<hl?-1:1;A.krT=G.t;A.krP=pt;A.krI=i0;A.krH=trk;A.kf=0;toast(`Autopilot: kreist zum Steigen, es fehlen ${Math.round(de/10)*10} m`,3200);}}}
    if(A.kr){want=A.kr*((F.thrMul??1)<.9?15:27)*DEG;cap=Math.min(cap,P.Vref*1.45);landing=false;if(A.kf){yT=F.pos.y;ff=0;}else if(A.kd){yT=F.pos.y-150;ff=-0.09;}else{yT=F.pos.y+400;ff=0.05;}}}else A.kr=A.kd=0;
  // Geländeschutz: Bahn 25 s vorausrechnen, notfalls steigen (nicht im Endanflug)
  // Geländeschutz (wie ein Bodenannäherungs-Warnsystem): geradeaus und entlang der Kurve vorausrechnen,
  // notfalls steigen, langsamer werden und zur Seite mit dem tiefsten Gelände ausweichen
  if(A.vs!=null&&(mode==='HDG'||mode==='ZIEL')){const d=A.alt-F.pos.y;if(Math.abs(d)<Math.max(20,Math.abs(A.vs)*9)&&d*A.vs>=0)A.vs=null;}
  let pull=false;if(mode==='HDG'||mode==='ZIEL'||(A.ex||0)>(J?150:landing&&agl<200?300:130)){const nahB=!J&&mode!=='HDG'&&mode!=='ZIEL'&&(A.ex||0)<300,mg=J?130:P.prop?70:90,bk0=F.bank||0,om=-9.81*Math.tan(clamp(bk0,-0.6,0.6))/vh,H=J?13:nahB?9:clamp(v*0.13,17,32);/* knapp neben der Bahn nur das unmittelbar Nahe */
    for(const turn of [0,1]){let px=F.pos.x,pz=F.pos.z,py=F.pos.y,ps=trk;for(let t=2.5;t<=H&&!pull;t+=2.5){ps+=om*turn*2.5;px+=Math.sin(ps)*vh*2.5;pz-=Math.cos(ps)*vh*2.5;py+=Math.min(0,F.vel.y)*2.5;if(py-S.groundAt(px,pz)<mg)pull=true;}}}
  if(pull){if(!A.pullT||G.t-A.pullT>8)toast('Gelände voraus – Autopilot steigt und weicht aus',2200);A.pullT=G.t;A.alt=Math.max(A.alt,F.pos.y+60);if(!J)cap=Math.min(cap,P.Vref*1.8);
    const hiAt=a=>{let m=0;for(const r of [1500,3000,4500,6000])m=Math.max(m,S.groundAt(F.pos.x+Math.sin(a)*r,F.pos.z-Math.cos(a)*r));return m;};
    if(A.kr)want=A.kr*((F.thrMul??1)<.9?17:29)*DEG;/* im Kreis bleiben: dort ist es frei */
    else if(agl<60&&!J&&F.vel.y>-2)want=clamp(want,-7*DEG,7*DEG);/* 17.33: knapp über dem Boden zuerst steigen, nicht kurven */
    else if(J?hiAt(trk)>F.pos.y+900:(()=>{const g=climbGrad(F,P,F.pos.y)*1.1;for(let q=400;q<=5200;q+=400)if(S.groundAt(F.pos.x+Math.sin(trk)*q,F.pos.z-Math.cos(trk)*q)+50>F.pos.y+g*q)return true;return false;})()/* nur ausweichen, wenn das Gelände voraus nicht zu übersteigen ist */){if(!A.pD||G.t-A.pDt>9){/* jede Richtung als Kurve vorausfliegen, die mit dem meisten Abstand gewinnt */let best=30,bh=-Infinity;const bkE=(eng?35:28)*DEG,g=climbGrad(F,P,F.pos.y)*(J?1:.8),omE=9.81*Math.tan(bkE)/vh;
        for(const o of [-170,-130,-100,-70,-40,-20,20,40,70,100,130,170]){let px=F.pos.x,pz=F.pos.z,ps=trk,py=F.pos.y,mi=Infinity;for(let t=0;t<46;t+=1.5){if(Math.abs(ps-trk)<Math.abs(o)*DEG)ps+=Math.sign(o)*omE*1.5;px+=Math.sin(ps)*vh*1.5;pz-=Math.cos(ps)*vh*1.5;py+=vh*1.5*g;mi=Math.min(mi,py-S.groundAt(px,pz));}const h=Math.min(mi,220)-Math.abs(o)*.25;if(h>bh){bh=h;best=o;}}A.pD=best;A.pDt=G.t;A.pH=((trk/DEG)+best+360)%360;}/* Ausweichrichtung 9 s halten – sonst kippte er jede Sekunde auf die andere Seite und flog geradeaus in den Hang */
      want=(A.pD<0?1:-1)*(eng?35:28)*DEG;if(mode==='HDG')A.hdg=A.pH;}
    else want=clamp(want,-12*DEG,12*DEG);}
  want=clamp(want,-mbCmd,mbCmd);const bk=F.bank||0,br=A.pb==null?0:(bk-A.pb)/Math.max(dt,1e-3);A.pb=bk;
  ctl.roll=J?clamp((want-bk)*1.05-br*0.12,-0.42,0.42):clamp((want-bk)/(6*DEG)*0.85-br*0.32,-1,1);ctl.yaw=gierAus(F);
  // Höhe
  if(mode!=='HDG'&&mode!=='ZIEL')A.alt=yT;
  const gMax=(J?22:P.prop?7:8)*DEG,dH=A.alt-F.pos.y;let gT=clamp(ff,-gMax,gMax)+(J?Math.sign(dH)*Math.min(Math.abs(dH)*0.0035,Math.sqrt(7*Math.abs(dH))/v,(mode==='HDG'||mode==='ZIEL'?(v<A.spd*0.8&&dH>0?5:16):9)*DEG):clamp(dH*0.0012,-3.5*DEG,3.5*DEG));
  if(A.vs!=null&&(mode==='HDG'||mode==='ZIEL'))gT=clamp(Math.asin(clamp(A.vs/v,-0.3,0.3)),-gMax,gMax);/* 16.0: V/S-Knopf am Autopilot-Bedienfeld */
  gT+=Math.min(0.03,(1/Math.cos(Math.min(Math.abs(bk),0.6))-1)*0.12);// in der Kurve etwas mehr ziehen
  if(pull)gT=Math.max(gT,(J?28:P.prop?9:10)*DEG);gT=clamp(gT,-gMax-2*DEG,pull?(J?30:12)*DEG:gMax+2*DEG);if(J){const w0=A.gw??Math.asin(clamp(F.vel.y/v,-1,1)),m=9.81*1.4/v*dt*(pull?2:1);A.gw=w0+clamp(gT-w0,-m*0.6,m);F.gammaT=A.gw;F.nH=false;}else F.gammaT=gT;/* Kampfjet: höchstens rund +1,4 / −0,8 g */
  // 17.33 (209): nie steiler steigen, als der Schub beim Steigtempo hergibt – sonst wird das Flugzeug immer langsamer, kommt hinter die Leistungskurve und steigt kaum noch (Säntis blieb so mit 35 m/s am Berg hängen)
  if(!P.heli){const gV=Math.asin(clamp(F.vel.y/vg,-1,1)),ac=A.v0==null?0:clamp((vg-A.v0)/Math.max(dt,1e-3)/9.81,-0.3,0.5);A.v0=vg;/* über Grund: Böen stören die Beschleunigung nicht */A.gp=A.gp==null?gV+ac:A.gp+(gV+ac-A.gp)*Math.min(1,dt/2.2);
    const vr=Math.max(stallSpeed(F)*1.3,Math.min(P.Vref*(P.prop?1.4:1.55)*Math.exp(Math.max(0,F.pos.y)/17000),A.vT||1e9)),li=A.gp+clamp((v-vr)/vr*(v<vr?0.35:0.8),v<stallSpeed(F)*1.2?-0.07:-0.03,0.3);/* begrenzt: voller Steigschub, das Tempo hält die Nase */
    if(!J&&(!landing||ff>0.01)&&F.gammaT>0&&F.gammaT>li&&(A.gL||F.thr>0.95)){A.gL=1;F.gammaT=Math.max(-0.02,agl<500?Math.min(A.gp*0.55,0.05):-1,li);A.ti=clamp(1-Math.sin(F.gammaT)*2.2,0,1);}else A.gL=0;}
  // Tempo
  const n=(P.flapNames||[]).length,fk=F.flaps|0,vD=Math.exp(Math.max(0,F.pos.y)/17000)/* Klappentempo gilt für die angezeigte Fahrt, in der Höhe ist die wirkliche grösser */,vfe=fk>0&&n>1?vfeVon(P,fk)*0.95*vD:Infinity;
  // Klappen und Fahrwerk wie ein Copilot: nach dem Start einfahren, vor dem Anflug schrittweise ausfahren
  if((mode==='ROUTE'||mode==='ANFLUG'||mode==='ZIEL'&&G.mission)&&!P.heli){const nf=(P.flapNames||[]).length;
    const vfeK0=k=>vfeVon(P,k)*0.99*vD,mitte=(()=>{let k=1;while(k<nf-1&&klapPos(P,k)<.42)k++;return k;})(),fw=nf>4?16/nf:4;if(nf>1&&G.t-(A.flT||-99)>fw){const vc=Math.min(A.spd,A.capA??Infinity,mode==='ANFLUG'?cap:Infinity)/vD,stz=mode==='ANFLUG'&&G.apprG&&G.appr&&(G.apprG.phase==='if'||G.appr.sS<G.appr.sIF-500&&G.apprG.p.s>G.appr.sS-1500),st=stz&&ff<-0.062/* steiler Zwischenanflug: früh ganz konfigurieren */,steigt=(ff>0.015||dH>120)&&(!landing||ff>0.015)&&!st&&!(G.apprG&&mode==='ANFLUG'&&G.apprG.toGo<15000),fd0=dH>300&&agl>500&&!landing&&!st?0:(landing&&agl<1500)||(st&&v<vfeK0(nf-1))?nf-1:vc<P.Vref*(P.prop?1.14:1.24)?nf-1:vc<P.Vref*(P.prop?1.28:1.42)?mitte:vc<P.Vref*(P.prop?1.42:1.58)?startStufe(P):0,fk=F.flaps|0,fd=steigt?Math.min(fd0,fk,Math.max(0,fk-(agl>60?1:0))):fd0;/* 17.33: im Steigflug nach dem Start nie Klappen nachfahren, sondern einziehen – Föhn und Ju 52 blieben sonst mit Landeklappen hängen und stiegen kaum *//* 16.33: Propellerflugzeuge später – sonst flog der Autopilot dauernd knapp über dem Klappenlimit */
      const vfeK=vfeK0;
      if(fk<fd&&v<vfeK(fk+1)){F.flaps=fk+1;A.flT=G.t;audio.click();toast('Autopilot: Klappen '+P.flapNames[F.flaps],1600);}
      else if(fk>fd&&(!landing||steigt)&&v>Math.max(abrissBei(F,klapPos(P,fk-1))*1.2,steigt?0:P.Vref*Math.min(1.2+0.1*(fk*3/(nf-1)-1),1.63-0.45*klapPos(P,fk)))/* erst einfahren, wenn es auch mit weniger Klappen 20 % über dem Abriss ist *//* 17.12: beim langen Steigen mit vollem Schub früher einfahren, sonst fehlt der Schub zum Beschleunigen */){F.flaps=fk-1;A.flT=G.t;audio.click();toast('Autopilot: Klappen '+P.flapNames[F.flaps],1600);}}
    if(!G.gearStuck&&!P.fixedGear){if((landing&&agl<1200||mode==='ANFLUG'&&G.apprG&&G.appr&&(G.apprG.phase==='if'||G.appr.sS<G.appr.sIF-500&&G.apprG.p.s>G.appr.sS-1500)&&ff<-0.062&&v<P.Vref*1.75)&&!F.gear){F.gear=true;audio.gear&&audio.gear();toast('Autopilot: Fahrwerk aus',1600);}
      else if(!landing&&F.gear&&agl>120&&F.vel.y>1.5&&mode!=='ANFLUG'&&(G.oi===0||mode==='ROUTE')&&!(G.obj[G.oi]&&G.obj[G.oi].final)){F.gear=false;audio.gear&&audio.gear();toast('Autopilot: Fahrwerk ein',1600);}}}
  else if(A.kon&&!P.heli&&agl>90&&F.vel.y>-1&&(mode==='HDG'||mode==='ZIEL')){/* 17.0: am Handy räumt der Copilot nach dem Start auf (einmal; danach gehören Klappen und Fahrwerk wieder dem Piloten) */
    if(!G.gearStuck&&!P.fixedGear&&F.gear){F.gear=false;audio.gear&&audio.gear();toast('Autopilot: Fahrwerk ein',1600);}
    else if((F.flaps|0)>0){if(G.t-(A.flT||-99)>(klapMax(P)>4?2:4)&&v>Math.max(abrissBei(F,klapPos(P,(F.flaps|0)-1))*1.18,P.Vref*(1.2+0.1*((F.flaps|0)*3/Math.max(1,klapMax(P))-1)))){F.flaps--;A.flT=G.t;audio.click();toast('Autopilot: Klappen '+P.flapNames[F.flaps],1600);}}else A.kon=false;}
  if(landing&&ff>0.015)cap=Math.max(cap,P.Vref*1.35);/* über einen Hügel zum Endanflug: Tempo zum Steigen behalten */
  const vT=Math.max(stallSpeed(F)*1.25,landing?P.Vref*1.06:0,pull?P.Vref*1.45:0,Math.min(A.spd,cap,vfe));A.vT=vT;A.mode=mode;
  A.why=vT<A.spd-1?(vT>=vfe-0.5?'Klappen':cap<=ZONE_AP+0.5?'Tempolimit Nahbereich':cap<A.spd?(landing?'Anflug':'Kurve/Anflug voraus'):''):A.max?apMaxWhy(F,P):'';/* warum begrenzt */
  const er=vT-v;if(A.ti==null)A.ti=F.thr;A.ti=clamp(A.ti+er*0.012*dt,0,1);const kP=P.prop&&er>1?0.045+Math.min(1,(er-1)/3)*0.07:0.045/* 17.14: Propellerflugzeuge fielen im steilen Sinkflug und in Kurven unter das Solltempo und pendelten */,kr=P.prop?(1/Math.cos(Math.min(Math.abs(bk),0.7))-1)*0.8:0;F.thr=pull&&er>-15||A.gL&&er>-6?1:clamp(A.ti+er*kP+kr+Math.sin(F.gammaT)*2.2,0,1);
  if(er<-4&&F.thr<0.04&&!F.onGround&&agl>250){F.apSb=true;A.spl=true;}else if(A.spl&&(er>-1.5||agl<250)){F.apSb=false;A.spl=false;}}
function speedWarn(F,P,V){if(F.onGround||!G||G.lesson&&G.lesson.noWarn)return null;const u=save.settings.units==='metric',f=v=>u?`${Math.round(v*3.6/10)*10} km/h`:`${Math.round(v*1.944/5)*5} kt`;
  const VM=vmoAt(P,F.pos.y),vmo=VM.tas,n=(P.flapNames||[]).length,k=F.flaps|0,vfe=k>0&&n>1?vfeVon(P,k)*Math.exp(Math.max(0,F.pos.y)/17000):Infinity,z=atc.zone;let w=null;
  if(V>vmo)w={k:'vmo',lbl:'MAX '+f(vmo).replace(' km/h','').replace(' kt',''),msg:`Tempo rot = zu schnell! Die Höchstgeschwindigkeit der ${P.name} ist ${VM.kt?`${VM.kt} kt angezeigte Fahrt bzw. Mach ${VM.mmo.toFixed(2).replace('.',',')} – in dieser Höhe ${f(vmo)}`:f(vmo)}. Schub reduzieren (S), Nase etwas hoch oder Luftbremse (B).`};
  else if(V>vfe&&!P.heli)w={k:'vfe',lbl:'KLAPPEN',msg:`Tempo rot = zu schnell für Klappen ${P.flapNames[k]}: höchstens ${f(vfe)}. Klappen einfahren (${TOUCH.on?'Klappen −':'V'}) oder langsamer werden.`};
  else if(z&&V>z.limit)w={k:'zone',lbl:'LIMIT '+f(z.limit).replace(' km/h','').replace(' kt',''),msg:''};
  if(w&&w.msg){G.spdMsg=G.spdMsg||{};const t=G.t;if(!(G.spdMsg[w.k]>t-25)){G.spdMsg[w.k]=t;toast(w.msg,6000);}}
  // Folgen einer grossen Überschreitung: über 110 % länger als 3 s → Punktabzug; über 118 % länger als 3 s → Strukturschaden (Inspektion, Ruder weicher)
  {const dtw=Math.min(0.2,G.t-(G.ovsT0??G.t));G.ovsT0=G.t;const r=V/vmo;if(!P.fighter&&r>1.1){G.ovsA=(G.ovsA||0)+dtw;G.ovsMax=Math.max(G.ovsMax||0,r);
      if(G.ovsA>3&&!G.ovsPen){G.ovsPen=1;audio.warn&&audio.warn();toast(`Deutlich zu schnell (${Math.round((r-1)*100)} % über der Grenze) – das gibt Punktabzug.`,5000);}
      if(r>1.18){G.ovsB=(G.ovsB||0)+dtw;if(G.ovsB>3&&!G.ovsDmg){G.ovsDmg=1;F.dmg=0.75;toast('Strukturschaden durch Überschreitung! Das Flugzeug reagiert träger – nach der Landung muss es zur Inspektion.',7000);}}}
    else G.ovsA=Math.max(0,(G.ovsA||0)-dtw*0.5);}
  return w;}
// Autopilot einschalten: erst wählen, ob das Tempo gehalten oder auf Höchstgeschwindigkeit beschleunigt wird
function apAskOpen(){const F=G.F,u=save.settings.units==='metric',f=v=>u?`${Math.round(v*3.6/10)*10} km/h`:`${Math.round(v*1.944/5)*5} kt`;G.apAsk=true;
  $('apAsk').innerHTML=`<b>Autopilot</b><button data-m="0"><kbd>1</kbd> Tempo halten <small>${f(F.vel.length())}</small></button><button data-m="1"><kbd>2</kbd> Höchstgeschwindigkeit <small>${f(apMaxSpd(F,G.P))}</small></button><span>Esc: abbrechen · Controller: ◀ Tempo halten, ▶ Höchstgeschwindigkeit</span>`;
  $('apAsk').classList.remove('hidden');$('apAsk').querySelectorAll('button').forEach(b=>b.onclick=()=>apEngage(b.dataset.m==='1'));audio.click();}
function apAskClose(){G.apAsk=false;$('apAsk').classList.add('hidden');}
// 15.17 (Arbeitsliste 28, Variante B): der Autopilot fliegt bis knapp unter die echte Grenze (98 %), im Nahbereich unter das Tempolimit
function apMaxSpd(F,P){const vmo=P.fighter?340.3*Math.sqrt(Math.max(216.65,288.15-0.0065*F.pos.y)/288.15)*(F.pos.y>10000?1.38:0.94):vmoAt(P,F.pos.y).tas,z=atc.zone;let v=vmo*0.98;if(z&&z.limit)v=Math.min(v,z.limit*0.98);return Math.max(v,P.Vref*1.4);}
function apMaxWhy(F,P){const VM=vmoAt(P,F.pos.y),z=atc.zone;if(z&&z.limit&&z.limit*0.98<VM.tas*0.98)return'Tempolimit Nahbereich';if(P.fighter)return F.pos.y>10000?'Mach 1,35':'Mach 0,92 – Überschall erst über 10 000 m';return VM.kt?(VM.mmo*340.3*Math.sqrt(Math.max(216.65,288.15-0.0065*F.pos.y)/288.15)<VM.kt/1.944/Math.sqrt(Math.pow(Math.max(0.2,1-2.2558e-5*F.pos.y),4.2559))?'Mach '+VM.mmo.toFixed(2).replace('.',','):VM.kt+' kt angezeigt'):'Höchstgeschwindigkeit';}
function apEngage(max){apAskClose();const F=G.F;if(G.ap||F.onGround)return;const e=new THREE.Euler().setFromQuaternion(F.q,'YXZ');
  G.ap={hdg:((-e.y/DEG)%360+360)%360,alt:Math.max(F.pos.y,S.groundAt(F.pos.x,F.pos.z)+150),spd:max?apMaxSpd(F,G.P):F.ias>5&&!G.P.heli?F.ias:F.vel.length(),max,nav:true};if(G.wp)G.ap.alt=Math.max(G.ap.alt,routeSafeAlt(F.pos,G.wp));F.assist=true;
  const sp=max?' · beschleunigt auf Höchstgeschwindigkeit':' · hält das Tempo';
  toast(G.appr?`Autopilot EIN – fliegt den Anflug auf Piste ${G.appr.rwy}${sp} ${AUTOLAND(G.P)?'und landet':'(Landung von Hand)'}`:G.path&&G.obj[G.oi]&&!G.P.heli?`Autopilot EIN – folgt der Route durch die Ringe${sp} ${AUTOLAND(G.P)?'und landet':'(Landung von Hand)'}`:G.wp?`Autopilot EIN – fliegt zum Ziel ${G.wp.name||''} (${Math.round(G.ap.alt)} m)${sp}`:G.mission&&G.obj[G.oi]&&!G.obj[G.oi].pi&&['ring','land','hland','drop'].includes(G.obj[G.oi].type)?`Autopilot EIN – fliegt zum nächsten Ziel${sp}`:`Autopilot EIN – hält Kurs und Höhe${sp}`,3200);}
// Freier Flug: am Flughafen stehen → Passagier- und Frachtflüge annehmen
function nearAirport(F){let best=null,bd=1e9;for(const A of AIRPORTS){const l=toLocal(A,F.pos.x,F.pos.z);if(Math.abs(l.along)<A.len/2+700&&Math.abs(l.across)<900){const d=Math.hypot(l.along,l.across);if(d<bd){bd=d;best=A;}}}return best;}
let JOBS=[];
function jobsOpen(){if(!G||!G.jobIcao)return;const A=AIRPORTS.find(a=>a.icao===G.jobIcao),name=AP_NAME(G.jobIcao);JOBS=freeJobs(G.P.id,G.jobIcao,S,Math.floor(Date.now()/900000));
  $('jobsT').textContent='Aufträge ab '+name;
  $('jobsL').innerHTML=JOBS.length?JOBS.map((j,i)=>`<button class="job" data-i="${i}"><kbd>${i+1}</kbd><div><b>${esc(j.title)}</b><small>${j.km} km · ${j.pax?'Passagiere':'Fracht'} · ${esc(j.brief.slice(0,90))}…</small></div><span class="pay">${fmtCHF(j.pay)}</span></button>`).join('')
    :`<p class="hint">Mit der ${G.P.name} gibt es hier gerade keine passenden Flüge${['l340','l346','l350','l787','l777','l747','l380'].includes(G.P.id)?' – Grossraumflugzeuge fliegen nur ab Zürich':''}.</p>`;
  $('jobsL').querySelectorAll('.job').forEach(el=>el.onclick=()=>jobsTake(+el.dataset.i));
  state='jobs';$('jobsOv').classList.remove('hidden');nav.clear();audio.click();}
function jobsClose(){$('jobsOv').classList.add('hidden');if(state==='jobs')state='fly';nav.clear();}
function jobsTake(i){const j=JOBS[i];if(!j)return;jobsClose();const m=jobMission(j,'free'+j.n);
  // 15.17 (Arbeitsliste 28d): im freien Flug ohne Neustart – gleiches Flugzeug, gleicher Ort, Triebwerke und Zustand bleiben
  if(G&&G.F&&!G.F.crashed&&G.F.onGround&&!G.mission&&!G.lesson&&G.P.id===m.plane){jobLive(m,j);return;}if(G.cfg&&G.cfg.hour!=null){m.hour=G.cfg.hour;m.weather=G.cfg.weather||m.weather;}
  startFlight({dyn:m});toast(`Auftrag angenommen: ${j.title} · Lohn ${fmtCHF(j.pay)}`,4200);}
function jobLive(m,j){const F=G.F,P=G.P;if(G.cfg&&G.cfg.hour!=null)m.hour=G.cfg.hour;
  G.mission=m;G.obj=buildObjectives(m,S,ringOpt(P));G.oi=0;G.tm0=G.t;G.comfort=100;G.lastTouch=null;G.done=false;G.jobLive=true;if(m.comfort)PAX.start(G);
  G.crates=/\bDL?\(/.test(m.obj.toString())?P.crates:0;G.ovsA=G.ovsB=G.ovsMax=0;G.ovsPen=G.ovsDmg=false;G.gh=[];G.ghN=0;
  if(m.start&&AP[m.start[0]]){G.startAP=AP[m.start[0]];G.startRev=!!m.start[1];}
  const d=new THREE.Vector3(0,0,-1).applyQuaternion(F.q);objMeshes(F.pos.clone(),Math.atan2(-d.x,-d.z),false,P);objSpecial();
  const dest=G.obj.find(o=>o.type==='land')?.ap||null;
  atc.start({enabled:!P.heli&&!P.glider&&save.settings.atc!==false,onGround:true,startAP:G.startAP,dest,callsign:CALLSIGN[P.id]||'HB-XYZ'});
  toast(`Auftrag angenommen: ${j.title} · Lohn ${fmtCHF(j.pay)} – es geht hier weiter, rolle zur Piste ${G.startAP?G.startAP.name:''}.`,5200);audio.chime&&audio.chime();}
const AP_NAME=icao=>{const a=AIRPORTS.find(q=>q.icao===icao);return (a&&a.name)||icao;};
$('jobsX').onclick=()=>jobsClose();
// 15.51: Uhrzeit im Flug (Sekunden seit Mitternacht) und Abflugtafel
const simClock=()=>((G.hour??12)*3600+G.t)%86400;
function showBoard(icao,sec,flug){const B=traffic&&traffic.board&&traffic.board(icao,sec);if(!B){toast('Für diesen Platz gibt es keinen Flugplan.');return;}const hm=t=>`${String(Math.floor(t/3600)%24).padStart(2,'0')}:${String(Math.floor(t/60)%60).padStart(2,'0')}`,A=AIRPORTS.find(a=>a.icao===icao);
  const st=e=>{const a=flug&&traffic.list.find(q=>q.fl===e);if(a)return a.kind==='dep'?(a.phase==='roll'?'startet':'gestartet'):a.phase==='final'?'im Anflug':'gelandet';return e.late?`neu ${hm(e.at)}`:e.at-sec<0?'verspätet':e.kind==='dep'&&e.at-sec<900?'Boarding':'pünktlich';};
  const T=(L,h,o)=>`<div><h4>${h}</h4><table class="fids"><tr><th>Zeit</th><th>${o}</th><th>Flug</th><th>Status</th></tr>${L.map(e=>`<tr class="${e.own?'own':''}"><td>${hm(e.t)}</td><td>${esc(e.city)}<small>${PLANES[e.id].name.replace('LUIS ','')}</small></td><td>${e.no}</td><td class="${/neu|versp/.test(st(e))?'lt':''}">${st(e)}</td></tr>`).join('')||'<tr><td colspan="4">Nachtruhe – keine Flüge mehr</td></tr>'}</table></div>`;
  $('boardB').innerHTML=`<h3>${esc(A?A.name:icao)} · ${hm(sec)} Uhr</h3><div class="fidg">${T(B.dep,'Abflug','nach')}${T(B.arr,'Ankunft','aus')}</div>${B.conf?`<p class="hint">${B.conf}. Gelb: Flüge deiner Airline.</p>`:''}`;$('boardOv').classList.remove('hidden');nav.clear();}
const boardOn=()=>!$('boardOv').classList.contains('hidden');$('boardX').onclick=()=>{$('boardOv').classList.add('hidden');nav.clear();};
addEventListener('keydown',e=>{if(!boardOn())return;e.stopImmediatePropagation();if(['Escape','Backspace','KeyP','Enter'].includes(e.code)){e.preventDefault();$('boardX').onclick();}},true);
$('pBoard').onclick=()=>{let b=null,bd=1e9;for(const H of traffic.hubs||[]){const d=Math.hypot(H.C.x-G.F.pos.x,H.C.z-G.F.pos.z);if(d<bd){bd=d;b=H.icao;}}showBoard(b,simClock(),true);};
$('jobBtn').onclick=()=>{if(state==='fly')jobsOpen();};
function wpBrg(F){return((Math.atan2(G.wp.x-F.pos.x,-(G.wp.z-F.pos.z))/DEG)+360)%360;}
// höchstes Gelände entlang der Strecke + Reserve (für den Autopiloten)
function routeSafeAlt(p,w){let m=0;for(let i=0;i<=40;i++){const u=i/40,x=p.x+(w.x-p.x)*u,z=p.z+(w.z-p.z)*u;for(const o of [-500,0,500])m=Math.max(m,S.groundAt(x+o,z),S.groundAt(x,z+o));}return Math.min(m+350,5200);}
function mapPad(dt){if(!G)return;const S0=$('mapc').width,H0=$('mapc').height,T=mapXf();
  if(Math.abs(pad.lx)>0||Math.abs(pad.ly)>0){if(!MV.cur||!MV.padCur)MV.cur={x:G.F.pos.x,z:G.F.pos.z};MV.padCur=true;const sp=Math.pow(Math.hypot(pad.lx,pad.ly),1.6)*520/T.k*dt,a=Math.atan2(pad.ly,pad.lx);MV.cur.x+=Math.cos(a)*sp;MV.cur.z+=Math.sin(a)*sp;
    const h=HALF-200;MV.cur.x=clamp(MV.cur.x,-h,h);MV.cur.z=clamp(MV.cur.z,-h,h);
    const px=T.X(MV.cur.x),py=T.Y(MV.cur.z),m=70;if(MV.z>1&&(px<m||px>S0-m||py<m||py>H0-m)){MV.cx+=(px<m?-1:px>S0-m?1:0)*300/T.k*dt;MV.cz+=(py<m?-1:py>H0-m?1:0)*300/T.k*dt;mapClamp();}}
  if(Math.abs(pad.rx)>0||Math.abs(pad.ry)>0){MV.cx+=pad.rx*600/T.k*dt;MV.cz+=pad.ry*600/T.k*dt;mapClamp();}
  if(pad.r2>0.1||pad.l2>0.1)mapZoom(1+(pad.r2-pad.l2)*dt*2);}
$('mini').addEventListener('click',()=>{if(state==='fly')toggleMap();});$('mini').title='Grosse Karte öffnen (M)';
{const mc=$('mapc'),mpos=e=>{const r=mc.getBoundingClientRect();return[(e.clientX-r.left)/r.width*mc.width,(e.clientY-r.top)/r.height*mc.height];};
  const PT=new Map();mc.addEventListener('pointerdown',e=>{PT.set(e.pointerId,[e.clientX,e.clientY]);if(PT.size===2){const[a,b]=[...PT.values()];MV.pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:MV.z};MV.drag=null;return;}},true);
  mc.addEventListener('pointerup',e=>{PT.delete(e.pointerId);if(PT.size<2)MV.pinch=null;},true);mc.addEventListener('pointercancel',e=>{PT.delete(e.pointerId);MV.pinch=null;});
  mc.addEventListener('pointerdown',e=>{if(e.button!==0||state!=='map'||MV.pinch)return;MV.drag={x:e.clientX,y:e.clientY,cx:MV.cx,cz:MV.cz,moved:false};try{mc.setPointerCapture(e.pointerId);}catch(_){}});
  mc.addEventListener('pointermove',e=>{if(state!=='map')return;if(PT.has(e.pointerId))PT.set(e.pointerId,[e.clientX,e.clientY]);if(MV.pinch&&PT.size===2){const[a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=mc.getBoundingClientRect(),sc=mc.width/r.width;const mx=((a[0]+b[0])/2-r.left)*sc,my=((a[1]+b[1])/2-r.top)*sc;mapZoom(clamp(MV.pinch.z*d/MV.pinch.d,1,8)/MV.z,mx,my);return;}const[px,py]=mpos(e),T=mapXf();
    if(MV.drag){const dx=e.clientX-MV.drag.x,dy=e.clientY-MV.drag.y;if(Math.hypot(dx,dy)>6)MV.drag.moved=true;if(MV.drag.moved){const r=mc.getBoundingClientRect(),sc=mc.width/r.width;MV.cx=MV.drag.cx-dx*sc/T.k;MV.cz=MV.drag.cz-dy*sc/T.k;mapClamp();}}
    if(e.pointerType==='mouse'){MV.cur=T.inv(px,py);MV.padCur=false;}});
  mc.addEventListener('pointerup',e=>{if(state==='map'&&MV.drag&&!MV.drag.moved&&!MV.pinch){const[px,py]=mpos(e),w=mapXf().inv(px,py),r=mc.getBoundingClientRect();if(!apprMenu(w.x,w.z,e.clientX-r.left,e.clientY-r.top))setWp(w.x,w.z);}MV.drag=null;});
  mc.addEventListener('pointerleave',()=>{if(!MV.padCur)MV.cur=null;});
  mc.addEventListener('contextmenu',e=>{e.preventDefault();clearWp();clearAppr();});
  mc.addEventListener('wheel',e=>{e.preventDefault();if(state!=='map')return;const[px,py]=mpos(e);const d=clamp(e.deltaY,-60,60)*(e.ctrlKey?0.02:0.0037);mapZoom(Math.exp(-d),px,py);},{passive:false});
  $('mapPlan').onclick=()=>{MV.plan=!MV.plan;$('mapPlan').classList.toggle('on',MV.plan);audio.click();toast(MV.plan?'Flugplan: Punkte der Reihe nach antippen – VOR-Stationen sind die blauen Sechsecke':'Flugplan-Modus aus',3200);};$('mapZin').onclick=()=>mapZoom(1.5);$('mapZout').onclick=()=>mapZoom(1/1.5);$('mapCtr').onclick=()=>mapCenter();$('mapClr').onclick=()=>{clearWp();clearAppr();};$('mapClose').onclick=()=>{if(state==='map')toggleMap();};}
function wpHud(F,cam){const el=$('wpmk'),info=$('wpInfo');if(!G.wp||F.crashed||G.lesson){el.style.display='none';info.style.display='none';return;}
  const dd=Math.hypot(F.pos.x-G.wp.x,F.pos.z-G.wp.z);
  if(dd<(G.P.heli?250:G.P.mass>60000?1500:700)&&!G.wpDone&&G.plan&&G.plan.length>1){audio.chime();pad.rumble(0.2,0.5,180);const pv=G.wp.name||'Kartenpunkt';G.plan.shift();G.wp=G.plan[0];G.planFrom={x:F.pos.x,z:F.pos.z};
    toast(`${pv} ✓ – weiter nach ${G.wp.name||'Kartenpunkt'} (${G.plan.length} übrig)`,2600);if(G.ap){G.ap.nav=true;G.ap.alt=Math.max(G.ap.alt,routeSafeAlt(F.pos,G.wp));}return;}
  if(dd<(G.P.heli?250:G.P.mass>60000?1500:700)&&!G.wpDone){G.wpDone=true;G.plan=null;audio.chime();pad.rumble(0.2,0.5,180);toast(`Ziel erreicht: ${G.wp.name||'Kartenpunkt'} ✓`,3000);G.wp=null;if(G.ap)G.ap.nav=false;el.style.display='none';info.style.display='none';return;}
  const gy=Math.max(S.groundAt(G.wp.x,G.wp.z),0)+60,v=new THREE.Vector3(G.wp.x,gy,G.wp.z).project(cam),Wd=innerWidth,Hd=innerHeight;let x=(v.x*0.5+0.5)*Wd,y=(-v.y*0.5+0.5)*Hd;const behind=v.z>1;if(behind){x=Wd-x;y=Hd-y;}
  const m=90,off=behind||x<m||x>Wd-m||y<m||y>Hd-m;
  if(off){const cx=Wd/2,cy=Hd/2;let dx=x-cx,dy=y-cy;if(Math.abs(dx)<1&&Math.abs(dy)<1)dy=1;const k=Math.min((cx-m)/Math.max(Math.abs(dx),1e-6),(cy-m)/Math.max(Math.abs(dy),1e-6));x=cx+dx*k;y=cy+dy*k;el.querySelector('.arr').style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;}
  if(off)[x,y]=ANO.frei(x,y);el.classList.toggle('off',off);el.style.display=state==='map'?'none':'block';el.style.transform=`translate(${x}px,${y}px)`;setTxt('wpdist',fmtD(dd));
  if(G.mission||G.plan||G.wp.vor){info.style.display='';const v=G.wp.vor,b=wpBrg(F),p3=n=>String(Math.round(n)%360).padStart(3,'0');let dev='';
    if(G.plan&&G.planFrom){const A=G.planFrom,B=G.wp,L=Math.hypot(B.x-A.x,B.z-A.z);if(L>500){const xt=((B.x-A.x)*(F.pos.z-A.z)-(B.z-A.z)*(F.pos.x-A.x))/L;if(Math.abs(xt)>150)dev=` · Ablage ${fmtD(Math.abs(xt))} ${xt>0?'rechts':'links'}`;}}
    setHTML('wpInfo',`<i></i>${v?`VOR ${v.id} ${v.f} MHz`:esc(G.wp.name||'Eigenes Ziel')} · ${fmtD(dd)} · Kurs ${p3(b)}°${v?' · Radial '+p3(b+180)+'°':''}${dev}${G.plan&&G.plan.length>1?` · noch ${G.plan.length} Punkte`:''}`);}else info.style.display='none';}

$('pResume').onclick=togglePause;$('pDesk').onclick=toDesktop;$('mDesk').onclick=toDesktop;$('pMap').onclick=()=>{togglePause();toggleMap();};
$('pVol').oninput=e=>{save.settings.vol=parseFloat(e.target.value);if(audio.muted&&save.settings.vol>0)audio.toggleMute();/* 17.11: wer den Regler bewegt, will etwas hören */audio.setVolume(save.settings.vol);persist();};
// Xbox- und andere Controller: Tasten so beschriften, wie sie auf dem Gerät stehen
const padN=s=>pad.isPS?s:s.replace('Touchpad','–').replace('Options','Menü').replace('Create','Ansicht').replace(/R(\d)/g,(m,d)=>['','RB','RT','R-Stick drücken'][d]).replace(/L(\d)/g,(m,d)=>['','LB','LT','L-Stick drücken'][d]).replace('✕','A').replace('○','B').replace('□','X').replace('△','Y');
const PADK={thrUp:'R2',thrDn:'L2',pUp:'L-Stick ↓',pDn:'L-Stick ↑',rL:'L-Stick ←',rR:'L-Stick →',yL:'L1',yR:'R1',fDn:'□',fUp:'△',gear:'○',brk:'✕',drop:'▼',cam:'R3',map:'▲ / Touchpad',pause:'Options',assist:'▶',ap:'◀',radio:'L3 / Create',photo:'–',push:'–'};
// Grafik im Pausenmenü: Auflösung, Leuchten und Umgebungsschatten sofort, Bäume/Texturen/Schatten ab dem nächsten Start
function applyQuality(q){if(!QUAL[q])return;const was=save.settings.quality||'high';save.settings.quality=q;persist();
  Q.pr=prFor(q);Q.bloom=QUAL[q].bloom;LEI.neu();buildComposer();resize();wolkenWahl();
  if(was!==q)$('pQualH').textContent='Auflösung und Effekte sofort umgestellt – Bäume, Schatten und Texturen ab dem nächsten Laden der Seite.';}
// Grafik im Pausenmenü immer wählbar – auch aus dem Sparmodus heraus (der braucht für volle Texturen/Bäume einen Neustart der Seite)
let qualPend=null;
function setQualPause(v){qualPend=v;const st=save.settings;let msg='';if(MOBILE){st.hq=v;persist();$('pQualH').innerHTML=v===HQ?'':'Gilt ab dem nächsten Laden der Seite. <button class="chip" id="pReload">Jetzt neu laden (Flug endet)</button>';const r=$('pReload');if(r)r.onclick=()=>{try{localStorage.removeItem('swissSky-leben');}catch(e){}location.reload();};renderSettings();return;}
 
  if(v==='lite'){st.lite='on';persist();applyQuality('low');msg=LOWMEM?'':'Sparmodus ab dem nächsten Laden der Seite (kleinere Texturen, weniger Objekte).';}
  else{if(LOWMEM||st.lite==='on'){st.lite=LOWMEM?'off':'auto';setLite(st.lite);}persist();applyQuality(v);
    if(LOWMEM)msg='Sparmodus aus – Auflösung sofort umgestellt, volle Texturen, Bäume und Schatten ab dem nächsten Laden der Seite.';}
  if(msg)$('pQualH').innerHTML=esc(msg)+' <button class="chip" id="pReload">Jetzt neu laden (Flug endet)</button>';
  else if(v==='lite')$('pQualH').textContent='';
  const r=$('pReload');if(r)r.onclick=()=>{try{localStorage.removeItem('swissSky-leben');}catch(e){}location.reload();};
  renderSettings();}
function renderPause(){if(!G)return;const o=G.obj[G.oi];$('pEye').textContent='PAUSE · '+(G.lesson?'LEKTION':G.mission?(G.mission.contract?'AUFTRAG':'MISSION'):'FREIER FLUG');
  const s=Math.floor(G.t),tt=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  $('pStat').innerHTML=`<b>${esc(G.lesson?G.lesson.name:G.mission?G.mission.name:'Freier Flug · '+G.P.name)}</b><span>Flugzeit ${tt}${G.obj.length?` · Ziel ${Math.min(G.oi+1,G.obj.length)} von ${G.obj.length}`:''}${G.wp?' · Eigenes Ziel: '+esc(G.wp.name||'Kartenpunkt'):''}</span>`;
  $('pAssist').innerHTML=[['1','An'],['0','Aus']].map(([v,n])=>`<button class="chip ${(G.F.assist?'1':'0')===v?'sel':''}" data-v="${v}">${n}</button>`).join('');
  $('pAssist').querySelectorAll('button').forEach(b=>b.onclick=()=>{G.F.assist=b.dataset.v==='1';save.settings.assist=G.F.assist;persist();renderPause();});
  const chips=(id,vals,cur,fn)=>{$(id).innerHTML=vals.map(([v,n])=>`<button class="chip ${cur===v?'sel':''}" data-v="${v}">${n}</button>`).join('');$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{fn(b.dataset.v);renderPause();});};
  chips('pUnits',[['metric','Metrisch'],['aviation','Pilot (kt, ft)']],save.settings.units||'metric',v=>{save.settings.units=v;UNITS.mode=v;persist();});
  chips('pLeute',[['1','Zeigen'],['0','Ausblenden']],save.settings.leute===false?'0':'1',v=>{save.settings.leute=v==='1';zeigLeute(v==='1');persist();});
  if(MOBILE)chips('pQual',[['low','Sparsam'],['medium','Mittel'],['high','Hoch']],qualPend||HQW,setQualPause);else chips('pQual',[['lite','Sparmodus'],['low','Niedrig'],['medium','Mittel'],['high','Hoch'],['ultra','Ultra']],qualPend||(LOWMEM?'lite':save.settings.quality||'high'),setQualPause);
  $('pVol').value=save.settings.vol??0.7;
  const k=save.settings.keys||{},gp=pad.connected,skip=gp?['photo','push','tuer']:[];
  $('pKeys').innerHTML=(gp?'<p class="hint">Controller</p>':'')+'<div class="kgrid">'+ACTS.filter(a=>!skip.includes(a[0])&&!(a[0]==='drop'&&!G.crates&&!G.P.amphib)&&!(a[0]==='push'&&!G.atGate)&&!(a[0]==='tuer'&&!klappen(G.model))).map(([a,n,d])=>`<span>${n}</span><kbd>${gp?padN(PADK[a]):keyName(k[a]||d)}</kbd>`).join('')+'</div>';}
// 15.47: Entfernung und Dopplereffekt für die Vorbeiflug-Kamera (die anderen Kameras fliegen mit)
const _cs=new THREE.Vector3();// 15.49 (Punkt 39): Andockhilfe wie an echten Gates – Abstand bis zum Halt, Abweichung von der Mittellinie, STOPP
function dockTick(F){const el=$('dock'),H=G.taxiHold;if(!H||!H.stand||H.fx==null||G.parked||!F.onGround){if(!el.classList.contains('hidden'))el.classList.add('hidden');return null;}
  const L=AIRLINER[G.P.id],back=L?L.L*0.32:2.5,dx=H.x-H.fx*back-F.pos.x,dz=H.z-H.fz*back-F.pos.z,d=dx*H.fx+dz*H.fz,l=-(dx*-H.fz+dz*H.fx),e=new THREE.Vector3(0,0,-1).applyQuaternion(F.q),al=e.x*H.fx+e.z*H.fz;
  const on=d<45&&d>-12&&Math.abs(l)<18&&al>0.6;el.classList.toggle('hidden',!on);if(!on)return null;const v=F.vel.length(),fast=v>4.5&&d<30||v>2.2&&d<8;
  const st=d<-1.2?'ZU WEIT':d<0.9?'STOPP':fast?'LANGSAM':d<3?'GLEICH':G.P.name.replace(/^LUIS /,'').slice(0,12),k=st+Math.round(d*(d<10?10:1))+Math.round(l*4);
  if(G.dkK!==k){G.dkK=k;el.className=st==='STOPP'||st==='ZU WEIT'?'stop':fast?'fast':'';el.children[0].textContent=st;el.children[1].textContent=(d<10?Math.max(0,d).toFixed(1).replace('.',','):Math.round(d))+' m';el.querySelector('.dkb i').style.height=clamp(d/30,0,1)*100+'%';const a=Math.abs(l)<0.5?'●':l>0?'◀':'▶';el.children[3].textContent=a==='●'?a:`${a} ${Math.abs(l).toFixed(1).replace('.',',')} m`;}
  return{d,l};}
const sndKind=()=>G.P.prop?(['alpina','saentis','ju52'].includes(G.P.id)?'piston':'turboprop'):'jet';
// 16.29: zusätzlich, ob man vor (1) oder hinter (−1) dem Flugzeug steht – vorne hört man den Bläser, hinten den Strahl
const _cf=new THREE.Vector3();function camSound(F,m){const o=camSound0(F,m);if(G.model){_cs.copy(cam.position).sub(G.model.position);const d=_cs.length()||1;_cf.set(0,0,-1).applyQuaternion(G.model.quaternion);o.vorn=_cs.dot(_cf)/d;if(m==null&&G.cam!==2||m!=null&&m!==3&&m!==6)o.dist=Math.max(o.dist,d*0.6);}o.agl=Math.max(0,cam.position.y-S.groundAt(cam.position.x,cam.position.z));if(G.model)o.ho=Math.max(1,G.model.position.y-S.groundAt(G.model.position.x,G.model.position.z));return o;}
function camSound0(F,m){if(m!=null?(m===3||m===6):G.cam!==2)return{dist:0,dop:1};if(m===0||m===5)return{dist:_cs.copy(cam.position).sub(F.pos).length(),dop:1};_cs.copy(cam.position).sub(F.pos);const d=_cs.length()||1,v=_cs.dot(F.vel)/d;return{dist:d,dop:clamp(343/(343-clamp(v,-250,250)),0.55,2.2)};}
$('pPhoto').onclick=()=>togglePhoto();$('pReplay').onclick=()=>startReplay();$('pRestart').onclick=()=>startFlight(G.cfg);$('pMenu').onclick=showMenu;
function finish(ok,reason){
  if(!G||G.done)return;G.done=true;state='result';$('hud').classList.add('hidden');$('mapov').classList.add('hidden');atc.stop();
  const m=G.mission,job=m&&m.contract,t=Math.floor(G.t-(G.tm0||0)),ts=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;let h;const earn=[];
  const rp=G.rec.length>30?(G.recTd>0?'<button class="ghost" id="rLand">Landung ansehen</button>':'')+'<button class="ghost" id="rReplay">Wiederholung</button>'+(FILM.kann()&&G.rec.length>400?'<button class="ghost" id="rFilm">Film machen</button>':''):'';
  const atcLine=atc.c&&atc.c.enabled!==false?`<span>Funk</span><div class="b"><div style="width:${atc.score()}%"></div></div><span class="sub">${atc.pen.length?atc.pen.join(', '):'vorbildlich'}</span>`:'';
  const earnHtml=()=>earn.length?`<div class="earn">${earn.map(([l,v])=>`<div><span>${l}</span><b class="${v<0?'neg':''}">${v>0?'+ ':''}${fmtCHF(v)}</b></div>`).join('')}<div class="tot"><span>Kontostand</span><b>${fmtCHF(career.C.money)}</b></div></div>`:'';
  if(ok){let st,letter,parts='',sub='';const ord='SABCD';
    if(m.race){const lim=m.race;st=G.t<=lim[0]?3:G.t<=lim[1]?2:1;letter=st===3?'S':st===2?'A':'B';sub=`Zeit ${ts} · ★★★ unter ${fmtT(lim[0])} · ★★ unter ${fmtT(lim[1])}`;
      parts=`<span>Zeit</span><div class="b"><div style="width:${clamp(100*lim[0]/G.t,5,100)}%"></div></div><span class="sub">${ts}</span>`;}
    else if(G.showR){const R=G.showR;letter=R.letter;st=letter==='S'||letter==='A'?3:letter==='D'?1:2;sub=`Schnitt der Jury ${R.schnitt.toFixed(1).replace('.',',')} von 10 · Technik, Nähe, Wow`;parts=createShow({}).html(R);if(R.schnitt>=7.8)award('show');}
    else if(m.contest&&G.spots&&G.spots.length){const avg=G.spots.reduce((a,b)=>a+b,0)/G.spots.length;letter=avg<6?'S':avg<12?'A':avg<25?'B':avg<50?'C':'D';st=avg<12?3:avg<25?2:1;sub=`Ø ${avg.toFixed(1)} m neben der Linie`;
      parts=G.spots.map((d,i)=>`<span>Landung ${i+1}</span><div class="b"><div style="width:${clamp(100-d*2,4,100)}%"></div></div><span class="sub">${d.toFixed(1)} m</span>`).join('');}
    else if(!G.lastTouch&&G.waterTouch!=null){const sk=G.waterTouch;letter=sk<1?'S':sk<1.6?'A':sk<2.4?'B':sk<3.2?'C':'D';st=letter==='S'||letter==='A'?3:letter==='D'?1:2;sub=`Flugzeit ${ts}`;
      parts=`<span>Sinkrate</span><div class="b"><div style="width:${clamp(100-sk*25,5,100)}%"></div></div><span class="sub">${sk.toFixed(1)} m/s auf dem Wasser</span>`;}
    else if(G.lastTouch){const gr=G.lastTouch;letter=gr.letter;st=letter==='S'||letter==='A'?3:letter==='D'?1:2;
      parts=gr.parts.map(p=>`<span>${p[0]}</span><div class="b"><div style="width:${p[1]/25*100}%"></div></div><span class="sub">${p[2]}</span>`).join('');sub=`Flugzeit ${ts}`;}
    else{const c=G.comfort;letter=c>=95?'S':c>=85?'A':c>=65?'B':c>=45?'C':'D';st=letter==='S'||letter==='A'?3:letter==='D'?1:2;sub=`Flugzeit ${ts}`;}
    if(m.comfort){const c=Math.round(G.comfort);parts+=`<span>Komfort</span><div class="b"><div style="width:${c}%"></div></div><span class="sub">${c} % zufriedene Passagiere</span>`;st=Math.min(st,c>=85?3:c>=65?2:1);}
    if(atcLine){parts+=atcLine;if(atc.pen.length)st=Math.max(1,st-1);}
    if(G.ovsPen){parts+=`<span>Tempo</span><div class="b"><div style="width:${clamp(100-(G.ovsMax-1)*400,5,100)}%"></div></div><span class="sub">Höchstgeschwindigkeit um ${Math.round((G.ovsMax-1)*100)} % überschritten${G.ovsDmg?' · Strukturschaden':''}</span>`;st=Math.max(1,st-1);}
    let rec=false;
    if(!m.dyn){const old=save.stars[m.id]||0;rec=st>old;save.stars[m.id]=Math.max(old,st);if(!save.grades[m.id]||ord.indexOf(letter)<ord.indexOf(save.grades[m.id]))save.grades[m.id]=letter;
      const base=2500+MISSIONS.indexOf(m)*700;if(st>old)earn.push([`Neue Sterne (${old} → ${st})`,Math.round(base*(st-old)/3/50)*50]);else earn.push(['Wiederholungsflug',Math.round(base*0.15*st/3/50)*50]);
      const bt=career.C.best[m.id];if(!bt||G.t<bt){career.C.best[m.id]=Math.round(G.t*10)/10;career.ghostSet(m.id,G.t,G.gh);sub+=bt?` · neue Bestzeit (−${(bt-G.t).toFixed(1)} s)`:' · erste Bestzeit gesetzt';}
      else sub+=` · Bestzeit ${fmtT(bt)}`;}
    else if(m.week){const g=G.lastTouch,pt=g&&g.tot!=null?Math.round(g.tot*7+(g.appr?g.appr.tot:g.tot*0.8)*3):0,W=career.C.week||(career.C.week={}),L=W[m.week]||(W[m.week]=[]),first=!L.length,best=L[0]?L[0].p:0;L.push({p:pt,l:letter,d:Date.now()});L.sort((a,b)=>b.p-a.p);L.length=Math.min(5,L.length);for(const k of Object.keys(W).sort().slice(0,-10))delete W[k];
      sub+=` · ${pt} Punkte${first?' · erstes Ergebnis dieser Woche':pt>best?` · neuer Wochenrekord (+${pt-best})`:` · Wochenrekord ${best}`}`;earn.push(['Wochen-Challenge',first?4000:pt>best?1500:0]);}
    else if(m.gesch!=null)sub+=` · verlangt: Note ${m.note}`;
    else if(job.daily){if(career.C.daily[job.daily])earn.push(['Tagesaufgabe (heute schon erfüllt)',0]);else{career.C.daily[job.daily]=1;earn.push(['Tagesaufgabe erfüllt',5000]);}}
    else{const gf={S:1.3,A:1.15,B:1,C:0.8,D:0.5}[letter]||1;earn.push([`Lohn · Note ${letter}`,Math.round(job.pay*gf/50)*50]);
      if(m.comfort){const c=Math.round(G.comfort);if(c<70)earn.push([`Komfortabzug (${c} %)`,-Math.round(job.pay*(70-c)/100/50)*50]);}
      if(atc.pen.length)earn.push(['Busse der Flugsicherung',-Math.round(job.pay*0.1*atc.pen.length/50)*50]);
      if(G.ovsDmg)earn.push(['Inspektion nach Strukturschaden',-Math.round(job.pay*0.35/50)*50]);
      {const v={S:3,A:2,B:1,C:0,D:-2}[letter]??0;if(v)career.air.rep(v);}career.jobDone(job.n);career.refill(S);}
    const px=m.comfort&&PAX.an()?PAX.schluss(G,G.cfg.weather):null;if(px){const Q=career.C.pax||(career.C.pax={n:0,s:0});Q.n++;Q.s+=px.sterne;if(job&&!job.daily&&px.trink)earn.push(['Trinkgeld und Weiterempfehlung',Math.round(job.pay*px.trink/50)*50]);if(px.sterne>=4.5)career.air.rep(1);else if(px.sterne<2.5)career.air.rep(-1);if(Q.n>=10&&Q.s/Q.n>=4.2)award('sterne');}
    const ge=m.gesch!=null?GESCH.pruefe(m,letter,G.comfort):null;if(ge&&ge.lohn)earn.push(['Prüfung bestanden (gutgeschrieben)',ge.lohn]);
    career.add(earn.reduce((a,e)=>a+e[1],0)-(ge?ge.lohn||0:0));persist();
    checkBadges({ok:true,m,letter,st});try{logCommit({ok:true,letter});}catch(e){}
    const next=!m.dyn&&MISSIONS[MISSIONS.indexOf(m)+1];
    h=`<div class="reshead"><div><div class="eyebrow">${m.week?'WOCHEN-CHALLENGE':ge?(ge.ok?'PRÜFUNG BESTANDEN':'PRÜFUNG NICHT BESTANDEN'):job?(job.daily?'TAGESAUFGABE ERFÜLLT':'AUFTRAG ERLEDIGT'):'MISSION ERFÜLLT'}</div><h2>${m.name}</h2><div class="sub">${sub}${rec?' · neuer Bestwert':''}</div>${starsHtml(st)}</div><div class="grade">${letter}</div></div>
      ${ge?`<div class="geo ${ge.ok?'ok':''}">${esc(ge.text)}</div>`:''}<div class="res">${parts}</div>${px?PAX.html(px,esc):''}<canvas id="rMap" width="760" height="220"></canvas>${earnHtml()}
      <div class="btnrow">${ge?'<button id="rGesch">Zur Geschichte</button>':''}${next?'<button id="rNext">Nächste Mission</button>':''}${job&&!job.daily?'<button id="rJobs">Zu den Aufträgen</button>':'<button class="ghost" id="rAgain">Nochmal</button>'}${rp}<button class="ghost" id="rMenu">Menü</button></div>`;
    $('resbody').innerHTML=h;if(next)$('rNext').onclick=()=>showBrief(next.id);if(ge)$('rGesch').onclick=()=>{showMenu();openCareer('cGes');};
  }else{
    if(job&&!job.daily&&G.F.crashed){const fee=Math.max(500,Math.round((PRICE[job.plane]||0)*0.02/50)*50);earn.push(['Reparatur des Flugzeugs',-fee]);career.add(-fee);career.air.rep(-6);}
    h=`<div class="eyebrow red">${job?'AUFTRAG GESCHEITERT':m?'MISSION GESCHEITERT':'FLUG BEENDET'}</div><h2>${m?m.name:G.lesson?G.lesson.name:'Freier Flug'}</h2><p class="big">${reason}</p><canvas id="rMap" width="760" height="220"></canvas>${earnHtml()}
    <div class="tip"><b>Tipp:</b> Im Endanflug Klappen setzen (F / Quadrat), Schub reduzieren und mit der Nase leicht unter dem Horizont sinken. Kurz vor dem Aufsetzen sanft ↓ ziehen. Zu schnell? Luftbremse (B / Kreuz).</div>
    <div class="btnrow"><button id="rAgain">Nochmal</button>${rp}<button class="ghost" id="rMenu">Menü</button></div>`;$('resbody').innerHTML=h;}
  try{trackMap();}catch(e){const c=$('rMap');if(c)c.remove();}
  if($('rAgain'))$('rAgain').onclick=()=>startFlight(G.cfg);if($('rJobs'))$('rJobs').onclick=()=>{showMenu();openCareer('cJobs');};
  $('rMenu').onclick=showMenu;if($('rReplay'))$('rReplay').onclick=()=>startReplay();if($('rLand'))$('rLand').onclick=()=>startReplay(rpLand());if($('rFilm'))$('rFilm').onclick=()=>FILM.start();$('result').classList.remove('hidden');nav.clear();
}
// ---------- Tastenbelegung ----------
const ACTS=[['thrUp','Schub mehr','KeyW'],['thrDn','Schub weniger','KeyS'],['pUp','Nase hoch (ziehen)','ArrowDown'],['pDn','Nase runter','ArrowUp'],['rL','Kurve links','KeyA'],['rR','Kurve rechts','KeyD'],
  ['yL','Seitenruder links','KeyQ'],['yR','Seitenruder rechts','KeyE'],['fDn','Klappen aus','KeyF'],['fUp','Klappen ein','KeyV'],['gear','Fahrwerk','KeyG'],['brk','Bremse / Luftbremse','KeyB'],
  ['drop','Abwurf','Space'],['cam','Kamera','KeyC'],['map','Karte','KeyM'],['pause','Pause','KeyP'],['assist','Flughilfe','KeyH'],['ap','Autopilot','KeyU'],['radio','Funk','KeyT'],['photo','Fotomodus','KeyK'],['push','Pushback','KeyJ'],['tuer','Türen / Haube auf, zu','KeyR'],['abrk','Autobrake','KeyO'],['units','Einheiten km/h ↔ kt','KeyI'],['check','Checkliste','KeyX'],['warp','Zeitraffer 1×/2×/4×','KeyZ']];
let REMAP={},REC=null;
function buildRemap(){REMAP={};const k=save.settings.keys||{};for(const [a,,d] of ACTS){const p=k[a];if(p&&p!==d&&REMAP[d]===undefined)REMAP[d]='None';}for(const [a,,d] of ACTS){const p=k[a];if(p&&p!==d)REMAP[p]=d;}}
const keyName=c=>!c?'–':c.startsWith('Key')?c.slice(3):c.startsWith('Digit')?c.slice(5):({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Leertaste',ShiftLeft:'Shift',ShiftRight:'Shift rechts',ControlLeft:'Ctrl',Enter:'Enter',Backspace:'⌫',Tab:'Tab'}[c]||c);
function renderKeys(){const k=save.settings.keys||{};$('kMap').innerHTML=ACTS.map(([a,n,d])=>`<span>${n}</span><button class="chip kb ${REC===a?'sel':''}" data-a="${a}">${REC===a?'Taste drücken …':keyName(k[a]||d)}</button>`).join('');
  $('kMap').querySelectorAll('.kb').forEach(b=>b.onclick=()=>{REC=b.dataset.a;renderKeys();});}
function recordKey(code){const a=REC;REC=null;if(code!=='Escape'){const k=save.settings.keys=save.settings.keys||{};const def=Object.fromEntries(ACTS.map(x=>[x[0],x[2]]));
  const other=ACTS.find(([b,,d])=>b!==a&&(k[b]||d)===code);if(other)k[other[0]]=k[a]||def[a];k[a]=code;persist();buildRemap();toast(`${ACTS.find(x=>x[0]===a)[1]}: ${keyName(code)}${other?' (getauscht mit «'+other[1]+'»)':''}`,2600);}renderKeys();}
$('kReset').onclick=()=>{save.settings.keys={};persist();buildRemap();renderKeys();toast('Standard-Tastenbelegung wiederhergestellt');};
buildRemap();renderKeys();
// ---------- Vibration ----------
{const r0=pad.rumble;pad.rumble=(a,b,ms)=>{const k=parseFloat(save.settings.vib??1);if(k>0)r0(a*k,b*k,ms);};}
// ---------- Touch-Steuerung ----------
const TOUCH={on:false,x:0,y:0,yaw:0};
const isTouchDev=()=>{try{return matchMedia('(pointer: coarse)').matches||'ontouchstart' in window;}catch(e){return false;}};
function touchActive(){const t=save.settings.touch||'auto';return t==='on'||(t==='auto'&&isTouchDev());}
const LAUF=createStartlauf({$,save,TOUCH,pad});// 16.38: «Abheben ab …»
const HY=createHandy({$,save,PLANES,persist,renderFree,thumbImg,eigen:id=>{const l=myLivery(id);return l?JSON.stringify(l):'';},desktop:toDesktop,ap:HAP});// 16.36: Handy-Oberfläche
const VB=createVollbild({touch:touchActive,auto:()=>(save.settings.voll||'auto')!=='aus',toast:(m,d)=>toast(m,d)});// 16.33 (Punkt 43)
// 16.34: Handy hochkant – unten liegen Knüppel und Knöpfe, darum rückt das Bild nach oben (nur Aussenansichten)
let SPUR=null;/* eigene Reifenspuren (spuren.js) */let hkAn=0;function hochkant(){const z=TOUCH.on&&state==='fly'&&innerWidth<innerHeight*0.8&&G&&G.cam!==1&&G.cam!==5?innerWidth*1e4+innerHeight:0;if(z===hkAn)return;hkAn=z;if(z)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.15,innerWidth,innerHeight);else cam.clearViewOffset();}
// 16.34 (Luis: «man soll doch auf Querformat spielen auf dem Handy»): im Hochformat wartet der Flug, bis das Handy quer liegt. Drehen kann eine Webseite auf dem iPhone nicht selbst
const DREH={el:null,ok:false,t:0};function drehTick(){const hoch=innerWidth<innerHeight*0.9;
  if(DREH.el){if(hoch&&!DREH.ok&&state==='pause')return;DREH.el.remove();DREH.el=null;if(state==='pause'){state='fly';K.clear();try{speechSynthesis.resume();}catch(e){}}return;}
  if(!hoch||DREH.ok||state!=='fly'||!G||!document.documentElement.classList.contains('handy')){DREH.t=0;return;}
  const n=performance.now();if(!DREH.t)DREH.t=n;if(VB.geht&&n-DREH.t<1600)return;/* Android dreht beim Vollbild von selbst */
  state='pause';try{speechSynthesis.pause();}catch(e){}const d=DREH.el=document.createElement('div');d.id='dreh';
  d.innerHTML='<svg viewBox="0 0 64 64" width="104" height="104" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g><rect x="20" y="8" width="24" height="48" rx="5"/><path d="M29 13h6"/></g></svg><h2>Handy quer halten</h2><p>Swiss Sky fliegst du im Querformat. Der Flug wartet, bis du gedreht hast.</p><p class="kl">Es dreht sich nichts? Schalte im Kontrollzentrum die Drehsperre aus.</p><button>Im Hochformat weiterfliegen</button>';
  d.querySelector('button').onclick=()=>{DREH.ok=true;};document.body.append(d);}
function touchSync(){const on=touchActive()&&state==='fly';TOUCH.on=on;$('touch').classList.toggle('hidden',!on);if(document.body.classList.contains('touchui')!==touchActive()){document.body.classList.toggle('touchui',touchActive());VB.zeigen();}}
{// 16.42 (Punkt 107): schwimmender Knüppel – die Mitte liegt dort, wo der Daumen aufsetzt (ganze Ecke unten links), mit kleiner Totzone und feiner Kurve
  const st=$('tStick'),kn=$('tKnob'),zo=HANDY?document.createElement('div'):st;if(HANDY){zo.id='tZone';st.before(zo);}let id=null,cx=0,cy=0,R=60;
  const mv=e=>{let dx=(e.clientX-cx)/R,dy=(e.clientY-cy)/R;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}TOUCH.x=dx;TOUCH.y=dy;kn.style.transform=`translate(${(dx*R*0.8).toFixed(1)}px,${(dy*R*0.8).toFixed(1)}px)`;};
  zo.addEventListener('pointerdown',e=>{if(id!=null)return;e.preventDefault();id=e.pointerId;zo.setPointerCapture(id);st.style.transform='';const r=st.getBoundingClientRect();R=HANDY?Math.min(62,r.width*0.46):r.width/2;cx=r.left+r.width/2;cy=r.top+r.height/2;
    if(HANDY){const x=clamp(e.clientX,r.width*0.42,innerWidth*0.45),y=clamp(e.clientY,innerHeight*0.30,innerHeight-r.height*0.30);st.style.transform=`translate(${x-cx}px,${y-cy}px)`;cx=x;cy=y;st.classList.add('an');}mv(e);});
  zo.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e);});
  const up=e=>{if(e.pointerId!==id)return;id=null;TOUCH.x=TOUCH.y=0;kn.style.transform='';st.style.transform='';st.classList.remove('an');};zo.addEventListener('pointerup',up);zo.addEventListener('pointercancel',up);
  const th=$('tThr');let tid=null;const tv=e=>{const r=th.getBoundingClientRect(),v=clamp(1-(e.clientY-r.top)/r.height,0,1);if(G&&G.F&&!(HANDY&&HAP.tempo(v)))G.F.thr=v;$('tThrFill').style.height=(v*100)+'%';};
  th.addEventListener('pointerdown',e=>{tid=e.pointerId;th.setPointerCapture(tid);tv(e);});th.addEventListener('pointermove',e=>{if(e.pointerId===tid)tv(e);});th.addEventListener('pointerup',()=>tid=null);
  document.querySelectorAll('#tBtns button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();audio.init();const c=b.dataset.k;if(b.dataset.hold)K.add(c);else keyAction(c);});
    b.addEventListener('pointerup',()=>{if(b.dataset.hold)K.delete(b.dataset.k);});b.addEventListener('pointerleave',()=>{if(b.dataset.hold)K.delete(b.dataset.k);});});
  document.querySelectorAll('#tRud button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();TOUCH.yaw=+b.dataset.y;});const u=()=>TOUCH.yaw=0;b.addEventListener('pointerup',u);b.addEventListener('pointerleave',u);});HY.flug();}
// ---------- Fotomodus ----------
const PH={yaw:0,pit:0.25,dist:30,filt:0,hud:true,prev:'fly',drag:null};
const PFILT=[['Normal','none'],['Warm','sepia(0.25) saturate(1.3) contrast(1.05)'],['Kino','contrast(1.18) saturate(0.82) brightness(0.96)'],['Schwarzweiss','grayscale(1) contrast(1.18)'],['Retro','sepia(0.6) contrast(1.08) brightness(1.04)'],['Lebhaft','saturate(1.65) contrast(1.08)']];
function togglePhoto(){
  if(state!=='photo'){PH.prev=state;state='photo';try{speechSynthesis.pause();}catch(e){}
    G.model.position.copy(G.F.pos);G.model.quaternion.copy(G.F.q);
    const F=G.F,off=cam.position.clone().sub(G.model.position);PH.dist=clamp(off.length(),G.P.camDist*0.6,300);PH.yaw=Math.atan2(off.x,off.z);PH.pit=Math.asin(clamp(off.y/Math.max(1,off.length()),-0.3,1.4));
    ['hud','pause','mapov'].forEach(id=>$(id).classList.add('hidden'));$('photo').classList.remove('hidden');photoUI();if(G.cockpit)G.cockpit.visible=false;G.model.visible=!G.F.crashed;}
  else{state=PH.prev==='pause'?'pause':'fly';$('photo').classList.add('hidden');$('c').style.filter='';try{speechSynthesis.resume();}catch(e){}
    if(state==='pause')$('pause').classList.remove('hidden');else $('hud').classList.remove('hidden');G.camSnap=true;}}
function photoUI(){$('phFilt').textContent=PFILT[PH.filt][0];$('c').style.filter=PFILT[PH.filt][1]==='none'?'':PFILT[PH.filt][1];$('photo').classList.toggle('nohint',!PH.hud);}
function photoKey(code){if(!$('phOv').classList.contains('hidden')){if(code==='Escape'||code==='Enter'||code==='Space')$('phOv').classList.add('hidden');return;}if(code==='Escape'||code==='KeyK'||code==='KeyP')togglePhoto();else if(code==='Enter'||code==='Space')snapPhoto();else if(code==='KeyF'){PH.filt=(PH.filt+1)%PFILT.length;photoUI();}else if(code==='KeyH'){PH.hud=!PH.hud;photoUI();}}
function photoTick(dt){const t=G.model.position,k=dt*1.4;
  if(K.has('ArrowLeft')||K.has('KeyA'))PH.yaw+=k;if(K.has('ArrowRight')||K.has('KeyD'))PH.yaw-=k;if(K.has('ArrowUp'))PH.pit=Math.min(1.45,PH.pit+k*0.7);if(K.has('ArrowDown'))PH.pit=Math.max(-0.35,PH.pit-k*0.7);
  if(K.has('KeyW'))PH.dist=Math.max(4,PH.dist*(1-dt*1.2));if(K.has('KeyS'))PH.dist=Math.min(600,PH.dist*(1+dt*1.2));
  const cp=Math.cos(PH.pit);cam.position.set(t.x+Math.sin(PH.yaw)*cp*PH.dist,t.y+Math.sin(PH.pit)*PH.dist,t.z+Math.cos(PH.yaw)*cp*PH.dist);const gh=S.groundAt(cam.position.x,cam.position.z)+1.5;if(cam.position.y<gh)cam.position.y=gh;
  cam.up.set(0,1,0);cam.lookAt(t);cam.fov=45;cam.near=0.5;cam.updateProjectionMatrix();}
function snapPhoto(){try{BILD.zeichne(false);const src=renderer.domElement,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');
    const f=PFILT[PH.filt][1];if(f!=='none')x.filter=f;x.drawImage(src,0,0);x.filter='none';
    x.font=`700 ${Math.round(c.height*0.022)}px Inter,Arial`;x.fillStyle='rgba(255,255,255,0.85)';x.textAlign='right';x.fillText('SWISS SKY · '+G.P.name,c.width-c.height*0.03,c.height*0.965);
    const url=c.toDataURL('image/jpeg',0.92),d=new Date(),fn=`alpenflug-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}${String(d.getSeconds()).padStart(2,'0')}.jpg`;
    PH.url=url;PH.fn=fn;PH.blob=null;c.toBlob(b=>{PH.blob=b;},'image/jpeg',0.92);$('phImg').src=url;$('phOv').classList.remove('hidden');audio.click();
    const fl=$('phFlash');fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');}catch(e){toast('Foto konnte nicht erstellt werden.',2500);}}
$('phClose').onclick=()=>$('phOv').classList.add('hidden');
let DLNS=null;async function getDL(){if(DLNS)return DLNS;try{if(window.claude&&window.claude.use)DLNS=await window.claude.use('downloads');}catch(e){}return DLNS;}
$('phDl').onclick=async()=>{const d=await getDL();
  if(d){try{const data=PH.blob||await (await fetch(PH.url)).blob();await d.save({filename:PH.fn,data});toast('Foto gespeichert 📷',2500);}catch(e){if(e&&e.code==='declined')return;if(e&&e.code==='rate_limited'){toast('Bitte einen Moment warten …',2000);return;}toast('Speichern hier nicht möglich – Bild mit Rechtsklick bzw. lange drücken sichern.',3500);}return;}
  try{const a=document.createElement('a');a.href=PH.url;a.download=PH.fn;document.body.appendChild(a);a.click();a.remove();}catch(e){toast('Bild mit Rechtsklick bzw. lange drücken sichern.',3000);}};
{const cv=$('c');cv.addEventListener('pointerdown',e=>{if(state==='photo'){PH.drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);}});
  cv.addEventListener('pointermove',e=>{if(state==='photo'&&PH.drag){PH.yaw-=(e.clientX-PH.drag[0])*0.006;PH.pit=clamp(PH.pit+(e.clientY-PH.drag[1])*0.005,-0.35,1.45);PH.drag=[e.clientX,e.clientY];}});
  cv.addEventListener('pointerup',()=>{PH.drag=null;});cv.addEventListener('wheel',e=>{if(state==='photo'){e.preventDefault();PH.dist=clamp(PH.dist*(1+Math.sign(e.deltaY)*0.1),4,600);}},{passive:false});}
// ---------- Callouts & Kabinenansagen ----------
function pickVoice(lang){try{const vs=speechSynthesis.getVoices();return vs.find(v=>v.lang===lang)||vs.find(v=>v.lang&&v.lang.replace('_','-').startsWith(lang.slice(0,2)))||null;}catch(e){return null;}}
function say(text,lang,rate,pitch,force){if(save.settings.callouts===false&&!force)return;if(lang==='en-US'&&audio.stimme&&audio.stimme(text))return;try{const u=new SpeechSynthesisUtterance(text),v=pickVoice(lang);if(v)u.voice=v;u.lang=lang;u.rate=rate||1;u.pitch=pitch||1;u.volume=Math.min(1,(save.settings.vol??0.7)+0.25);speechSynthesis.speak(u);}catch(e){}}
const CO_H=[2500,1000,500,200,100,50,40,30,20,10],CO_T={2500:'twenty five hundred',1000:'one thousand',500:'five hundred',200:'minimums',100:'one hundred',50:'fifty',40:'forty',30:'thirty',20:'twenty',10:'ten'};
function airlineName(){const n=(livSpec(G.P.id,myLivery(G.P.id)).name||'LUIS AIRLINES').toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());return n;}
// ILS-Anzeige: Abweichung vom Landekurs und vom 3°-Gleitpfad (Punkte: 1 Punkt = 0,7° quer bzw. 0,35° Gleitpfad)
function ilsDev(F){let best=null,bd=1e9;const pick=G.appr?[[G.appr.A,G.appr.rev]]:null;
  const cand=pick||AIRPORTS.flatMap(A=>[[A,false],[A,true]]);
  for(const [A,rev] of cand){const s=rev?-1:1,l=toLocal(A,F.pos.x,F.pos.z),d=-(l.along*s)-A.len/2+300;if(d<300||d>22000)continue;
    const hdgR=A.a+(rev?Math.PI:0),fx=Math.sin(hdgR),fz=-Math.cos(hdgR),vh=Math.hypot(F.vel.x,F.vel.z);if(!pick&&vh>20&&(F.vel.x*fx+F.vel.z*fz)/vh<0.85)continue;
    const loc=Math.atan2(l.across*s,d)/DEG;if(!pick&&Math.abs(loc)>8)continue;if(d<bd){bd=d;best={A,rev,d,loc,s};}}
  if(!best)return null;const gp=(best.A.small?3.5:3)*DEG,h=F.pos.y-F.P.gearH-best.A.elev,gs=(Math.atan2(h,best.d)-gp)/DEG;
  return{loc:clamp(-best.loc/0.7,-2.6,2.6),gs:clamp(gs/0.35,-2.6,2.6),rwy:best.rev?best.A.rwyB:best.A.rwyA,d:best.d};}
let GD=null;// 15.47: Rundflug-Führer
function guideTick(F,dt){if(!GD){GD=createGuide($('guide'),S,{peaks:PEAKS,towns:TOWNS,lakes:LAKES},t=>say(t,'de-CH',1.02,1,true));}if(GD.G!==G){GD.G=G;GD.reset();}
  GD.tick(dt,F,F.pos.y-S.groundAt(F.pos.x,F.pos.z),save.settings.guide??true,F.crashed||G.done||(G.mission&&G.mission.race)||(F.gearPos>0.5&&!F.P.fixedGear&&F.vel.y<-1&&F.pos.y-S.groundAt(F.pos.x,F.pos.z)<900));}
function calloutTick(F,dt){
  if(save.settings.callouts===false||F.crashed||G.done)return;const P=F.P,big=(P.cls==='jet'||P.cls==='regional')&&!P.amphib,agl=F.pos.y-S.groundAt(F.pos.x,F.pos.z)-P.gearH,ft=agl*3.281,vs=F.vel.y;
  const C=G.co||(G.co={arm:new Set(CO_H.filter(h=>ft>h+200)),w:{},cab:{}});
  if(!F.onGround){for(const h of CO_H){if(ft>h+250)C.arm.add(h);else if(C.arm.has(h)&&ft<=h&&vs<-0.3&&big&&F.gearPos>0.5){C.arm.delete(h);say(h===10&&P.cls==='jet'&&F.thr>0.12?'retard':CO_T[h],'en-US',1.3,0.85);break;}}
    // kleine Flugzeuge: Höhenansagen auf Deutsch in Metern
    if(!big&&!P.heli&&(P.fixedGear||F.gearPos>0.5)){const SM=C.sm||(C.sm={arm:new Set()}),HS=[30,20,10,5],TX={30:'dreissig',20:'zwanzig',10:'zehn',5:'fünf'};
      for(const h of HS){if(agl>h+15)SM.arm.add(h);else if(SM.arm.has(h)&&agl<=h&&vs<-0.4){SM.arm.delete(h);say(TX[h],'de-CH',1.25,1.0);break;}}}
    const warn=(k,txt,cond)=>{if(cond&&G.t-(C.w[k]||-99)>5){C.w[k]=G.t;say(txt,'en-US',1.2,0.8);}};
    const bk=Math.abs(F.bank||0)/DEG;warn('bank','bank angle, bank angle',bk>(P.cls==='jet'?37:47));
    if(big&&F.airTime>1.5&&F.airTime<8&&vs>1.5&&!C.pr){C.pr=1;say('positive rate','en-US',1.2,0.85);}
    // 16.27: Ablauf nach dem Abheben – Fahrwerk, Steigschub, Klappen
    if(big&&C.pr&&F.airTime<150){if(!C.gu&&F.airTime>4.5&&vs>1&&F.gear&&!P.fixedGear){C.gu=1;say('gear up','en-US',1.15,0.95);toast('Positive Steigrate – Fahrwerk einziehen (G)',3200);}
      if(!C.cl&&agl>455&&F.flex>0&&!G.ap){C.cl=1;say('climb thrust','en-US',1.15,0.95);}
      if(!C.fl&&agl>330&&F.flaps>0&&(F.ias??F.vel.length())>P.Vr*1.24){C.fl=1;say('flaps up','en-US',1.15,0.95);toast('Tempo passt – Klappen stufenweise einfahren (V)',3200);}}
    if(big){warn('sink','sink rate',agl>40&&agl<760&&vs<-10.5);warn('pull','pull up, pull up',agl>20&&agl<320&&vs<-17);
      warn('gear','too low, gear',!P.fixedGear&&F.gearPos<0.5&&agl<150&&agl>15&&vs<-1&&F.vel.length()<P.Vref*1.35&&!G.gearStuck);}}
  // Startlauf: «V one» kurz vor, «rotate» bei der Abhebegeschwindigkeit
  if(big&&F.onGround&&F.thr>0.6){const V=F.ias??F.vel.length();if(V<P.Vr*0.3)C.ts=C.h=0;if(V<P.Vr*0.6){C.v1=0;C.vr=0;C.pr=0;}
    if(!C.ts&&V>26&&F.eng>0.75){C.ts=1;say('thrust set','en-US',1.2,0.95);}else if(!C.h&&V>=51.4&&P.Vr>60){C.h=1;say('one hundred knots','en-US',1.2,0.95);}
    if(!C.v1&&V>=P.Vr*0.94){C.v1=1;say('V one','en-US',1.2,0.85);}else if(!C.vr&&V>=P.Vr){C.vr=1;say('rotate','en-US',1.2,0.85);}}
  // Kabinenansagen (Passagierflugzeuge)
  if(!big||(save.settings.kabArt||'aus')==='aus'||(G.mission&&G.mission.contract&&!G.mission.contract.pax))return;/* 17.7 (128): Ansagen nur auf Wunsch */const cd=save.settings.kabArt==='ch',K=C.cab,ann=(k,txt)=>{if(K[k])return;K[k]=1;audio.dingdong();setTimeout(()=>say(txt,'de-CH',1.02,1),1300);};
  if(F.onGround&&G.t>3&&!G.lastTouch)ann('w',cd?`Grüezi mitenand und herzlich willkomme a Bord vo ${airlineName()}. Da redt Ihre Kapitän. Bitte schnalled Sie sich aa – mir started i Kürzi. Mir wünsched Ihne en schöne Flug.`:`Grüezi mitenand und herzlich willkommen an Bord von ${airlineName()}. Hier spricht Ihr Kapitän. Bitte schnallen Sie sich an – wir starten in Kürze. Wir wünschen Ihnen einen angenehmen Flug.`);
  if(!F.onGround&&(F.airTime>100||agl>1500)&&vs<4&&!K.a)ann('c',cd?'Mini Dame und Herre, s Aaschnallzeiche isch usgloffe. Gnüssed Sie d Ussicht uf d Schwiizer Alpe und d Seeä.':'Meine Damen und Herren, das Anschnallzeichen ist erloschen. Geniessen Sie die Aussicht auf die Schweizer Alpen und die Seen.');
  const o=G.obj[G.oi];if(!F.onGround&&((o&&o.final)||(F.gearPos>0.5&&agl<700&&vs<-1&&F.airTime>30)))ann('a',cd?'Kabinebsatzig, bitte Plätz für d Landig iinäh.':'Kabinenbesatzung, bitte Plätze für die Landung einnehmen.');
  if(F.onGround&&G.lastTouch&&F.vel.length()<22){const ap=G.lastTouch.ap||nearestAP(F.pos);ann('l',cd?`Mini Dame und Herre, willkomme z ${ap&&ap.name?ap.name:'Huus i de Schwiiz'}. Bitte bliibed Sie aagschnallt, bis s Flugzüg ganz stoht. Merci vilmal und uf Widerluege!`:`Meine Damen und Herren, willkommen in ${ap&&ap.name?ap.name:'der Schweiz'}. Bitte bleiben Sie angeschnallt, bis das Flugzeug zum Stillstand gekommen ist. Merci vielmal und uf Wiederluege!`);}
}
// ---------- Echtwetter Schweiz (Open-Meteo: aktuelles Wetter an 40 Orten der ganzen Schweiz) ----------
// Unterwegs gilt jeweils das Wetter der Gegend, über der man fliegt (Nebel im Mittelland, Sonne in den Alpen, Föhnwind …).
const WXP=[['Genf',46.20,6.14],['Lausanne',46.52,6.63],['Neuenburg',46.99,6.93],['La Chaux-de-Fonds',47.10,6.83],['Delémont',47.36,7.34],['Basel',47.56,7.59],['Biel',47.14,7.25],['Freiburg',46.80,7.15],
  ['Bern',46.95,7.44],['Thun',46.76,7.63],['Interlaken',46.69,7.86],['Jungfraujoch',46.55,7.98],['Gstaad',46.47,7.29],['Sitten',46.23,7.36],['Zermatt',46.02,7.75],['Brig',46.32,7.99],
  ['Olten',47.35,7.90],['Zofingen',47.29,7.95],['Aarau',47.39,8.04],['Luzern',47.05,8.31],['Engelberg',46.82,8.41],['Zürich',47.38,8.54],['Flughafen Zürich',47.46,8.55],['Winterthur',47.50,8.72],
  ['Schaffhausen',47.70,8.63],['Zug',47.17,8.52],['Altdorf',46.88,8.64],['Andermatt',46.63,8.59],['Glarus',47.04,9.07],['St. Gallen',47.42,9.37],['Altenrhein',47.49,9.56],['Chur',46.85,9.53],
  ['Davos',46.80,9.84],['Samedan',46.53,9.88],['Scuol',46.80,10.30],['Bellinzona',46.19,9.02],['Locarno',46.17,8.80],['Lugano',46.00,8.95],['Airolo',46.53,8.61],['Poschiavo',46.32,10.06]];
let LIVE=null;
const WXN={storm:'Gewitter',snow:'Schneefall',rain:'Regen',fog:'Nebel',cloudy:'bewölkt',fair:'leicht bewölkt',clear:'klar'};
const wxClass=(code,cc,vis)=>code>=95?'storm':(code>=71&&code<=77)||code===85||code===86?'snow':(code>=51&&code<=67)||(code>=80&&code<=82)?'rain':code===45||code===48||(vis!=null&&vis<1200)?'fog':cc>80?'cloudy':cc>25?'fair':'clear';
async function fetchLiveCH(force){
  if(LIVE&&!force&&Date.now()-LIVE.t<15*60e3)return LIVE;
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${WXP.map(p=>p[1]).join(',')}&longitude=${WXP.map(p=>p[2]).join(',')}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility&timezone=Europe%2FZurich`;
  const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),9000);const r=await fetch(u,{signal:ac.signal});clearTimeout(tm);if(!r.ok)throw new Error('HTTP '+r.status);
  let j=await r.json();if(!Array.isArray(j))j=[j];
  LIVE={t:Date.now(),time:j[0].current.time,pts:j.map((d,i)=>{const c=d.current,q=toXZ(WXP[i][1],WXP[i][2]);
    return{n:WXP[i][0],x:q.x,z:q.z,T:c.temperature_2m,code:c.weather_code,cc:c.cloud_cover,ws:c.wind_speed_10m/3.6,wd:c.wind_direction_10m,wg:c.wind_gusts_10m/3.6,vis:c.visibility};})};
  return LIVE;}
// Wetter am Ort: Wetterlage vom nächsten Messort, Wind/Temperatur aus den drei nächsten gemittelt
function liveAt(x,z){const L=LIVE.pts.map(p=>({p,d:Math.hypot(p.x-x,p.z-z)})).sort((a,b)=>a.d-b.d).slice(0,3);
  let sw=0,T=0,vx=0,vz=0,wg=0,cc=0;for(const {p,d} of L){const w=1/Math.max(800,d)**2;sw+=w;T+=p.T*w;wg+=p.wg*w;cc+=p.cc*w;const a=p.wd*DEG;vx+=Math.sin(a)*p.ws*w;vz+=Math.cos(a)*p.ws*w;}
  const n=L[0].p,spd=Math.hypot(vx,vz)/sw,vote={};for(const {p,d} of L){const c=wxClass(p.code,p.cc,p.vis);vote[c]=(vote[c]||0)+1/Math.max(800,d)**2;}
  const cls=Object.keys(vote).sort((a,b)=>vote[b]-vote[a])[0];return{n:n.n,cls,T:T/sw,spd,dir:(Math.atan2(vx,vz)/DEG+360)%360,gust:Math.max(0,wg/sw-spd)};}
function liveText(lw){return`${lw.n}: ${Math.round(lw.T)} °C · ${WXN[lw.cls]} · Wind ${Math.round(lw.dir/10)*10}° ${Math.round(lw.spd*3.6)} km/h`;}
function applyLive(first){const F=G.F,lw=liveAt(F.pos.x,F.pos.z),wet=lw.cls==='rain'||lw.cls==='storm'||lw.cls==='snow';
  wx.set({spd:lw.spd,gust:lw.gust*0.7,turb:Math.min(0.9,0.08+lw.gust/14),dir:lw.dir},wet?1:0,lw.cls==='snow'||(wet&&(lw.T<1.5||G.season==='winter')));G.liveWet=!!wet;G.windDir=lw.dir;
  // Wetterwechsel erst, wenn die neue Lage ~1 min lang gilt (kein Hin- und Herspringen an Grenzen zwischen Messorten); Übergang weich
  if(lw.cls!==env.weather){if(!first){if(G.liveC!==lw.cls){G.liveC=lw.cls;G.liveN=0;}if(++G.liveN<7)return;}
    env.setTime(G.hour,lw.cls,!first);audio.setRain&&audio.setRain(lw.cls==='rain'||lw.cls==='storm'?1:0);if(!first)toast('Echtwetter · '+liveText(lw),4200);}
  G.liveC=lw.cls;G.liveN=0;G.liveTxt=liveText(lw);}
function liveTick(dt){if(!G||!G.live||!LIVE)return;G.liveT=(G.liveT||0)-dt;if(G.liveT>0)return;G.liveT=8;
  if(Date.now()-LIVE.t>15*60e3&&!G.liveF){G.liveF=1;fetchLiveCH(true).catch(()=>{}).finally(()=>{if(G)G.liveF=0;});}
  try{applyLive(false);}catch(e){}}
async function liveWeather(){const f=save.free;toast('Echtwetter der ganzen Schweiz wird geladen …',1800);
  try{await fetchLiveCH(true);const tt=new Date(LIVE.time),hour=tt.getHours()+tt.getMinutes()/60;
    const A=AP[f.ap],lw=A?liveAt(A.x,A.z):liveAt(LIVE.pts[21].x,LIVE.pts[21].z);
    f.liveCH=true;f.weather=lw.cls;f.hour=hour;f.wind={spd:lw.spd,gust:lw.gust*0.7,turb:Math.min(0.9,0.08+lw.gust/14),dir:lw.dir};
    {const mo=tt.getMonth()+1;f.monat=lw.cls==='snow'?null:'heute';f.season=(lw.cls==='snow'||(lw.T<3&&[11,12,1,2,3].includes(mo)))?'winter':mo>=3&&mo<=5?'spring':mo>=9||mo<=2?'autumn':'summer';/* milder Winter: Regen auf kahlem Boden statt auf Schnee */}
    f.live=`${fmtH(hour)} · ${liveText(lw)} · unterwegs gilt das Wetter der jeweiligen Gegend`;persist();renderFree();toast('Echtwetter Schweiz aktiv · '+liveText(lw),4000);}
  catch(e){toast('Wetterdienst nicht erreichbar. Im claude.ai-Fenster sperrt der Browser Internet-Abfragen – Echtwetter funktioniert in der Desktop-Datei «Swiss Sky.html» und auf viscabarca69.github.io/swiss-sky.',7000);}}
// ---------- Helikopter-Autopilot (16.29) ----------
function heliZiel(){const o=G.obj&&G.obj[G.oi];if(o&&o.x!=null&&o.type!=='ring')return{x:o.x,z:o.z,n:'zum Einsatzort'};if(o&&o.type==='ring')return{x:o.x,z:o.z,y:o.y,n:'zum nächsten Ring'};if(o&&o.ap)return{x:o.ap.x,z:o.ap.z,n:'nach '+(o.ap.name||'zum Flugplatz')};if(G.wp)return{x:G.wp.x,z:G.wp.z,n:'nach '+(G.wp.name||'zum Kartenpunkt')};return null;}
function heliApTaste(F){if(G.hap){G.hap=null;F.vHold=null;F.hpR=0;F.hp=null;toast('Autopilot AUS',1600);audio.click();return;}if(F.onGround||F.engAus){toast('Autopilot erst in der Luft');return;}
  _heE.setFromQuaternion(F.q,'YXZ');const z=heliZiel(),v=Math.hypot(F.vel.x,F.vel.z);G.hap={yaw:_heE.y,v,h:F.pos.y,dh:0};audio.chime();toast(z?`Autopilot EIN – fliegt ${z.n}, bleibt über dem Gelände und schwebt dort. Landen von Hand.`:'Autopilot EIN – hält Kurs, Tempo und Höhe und steigt vor Bergen. Ziel setzen: Karte (M)',4200);}
const _heE=new THREE.Euler(0,0,0,'YXZ');
function heliApTick(F,ctl,dt,co){if(Math.abs(ctl.pitch)>0.15||Math.abs(ctl.roll)>0.15||F.onGround||F.engAus){G.hap=null;F.vHold=null;F.hpR=0;F.hp=null;toast('Autopilot AUS (Steuereingabe)',1800);return;}
  if(co){G.hap.dh=clamp(G.hap.dh+co*dt*12,-60,600);if(G.hap.h!=null)G.hap.h+=co*dt*12;}F.assist=true;_heE.setFromQuaternion(F.q,'YXZ');if(heliAP(G.hap,F,ctl,dt,S,_heE.y,heliZiel())==='da')toast('Über dem Ziel – der Autopilot hält die Position. Zum Landen Leistung zurücknehmen und Autopilot aus (U).',4200);}
// ---------- Rega ----------
function heliGrade(ev){const sk=ev.sink,hs=ev.hs||0,v=sk+hs*0.35,letter=v<0.6?'S':v<1.0?'A':v<1.6?'B':v<2.4?'C':'D';
  return{letter,ap:ev.rw||WF.airportZone(ev.x,ev.z),parts:[['Sinkrate',clamp(25-sk*8,2,25),`${sk.toFixed(1)} m/s`],['Drift',clamp(25-hs*5,2,25),`${hs.toFixed(1)} m/s über Grund`],['Hang',clamp(25-(ev.slope||0)*80,2,25),`${Math.round(Math.atan(ev.slope||0)/DEG)}° Neigung`]]};}
function regaSetup(o){
  if(o.type==='hland'&&o.kind==='site'){const g=new THREE.Group();g.position.set(o.x,o.y,o.z);
    const N=50,sp=new Float32Array(N*3);for(let i=0;i<N;i++){sp[i*3]=(Math.random()-0.5)*6;sp[i*3+1]=Math.random()*140;sp[i*3+2]=(Math.random()-0.5)*6;}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const sm=new THREE.Points(sg,new THREE.PointsMaterial({map:smokeTex,color:0xff7a1a,size:26,transparent:true,opacity:0.7,depthWrite:false}));sm.frustumCulled=false;sm.position.set(18,0,6);g.add(sm);o.sm=sm;
    const cr=new THREE.MeshBasicMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-90});for(const r of [Math.PI/4,-Math.PI/4]){const geo=new THREE.PlaneGeometry(8,1.2,8,1).rotateX(-Math.PI/2).rotateY(r),pa=geo.attributes.position;for(let i=0;i<pa.count;i++)pa.setY(i,S.groundAt(o.x+pa.getX(i),o.z+pa.getZ(i))-o.y+0.12);g.add(new THREE.Mesh(geo,cr));}
    const jm=new THREE.MeshStandardMaterial({color:0xd7263d,roughness:0.6}),sk=new THREE.MeshStandardMaterial({color:0xe0b896});
    const p1=new THREE.Mesh(new THREE.CapsuleGeometry(0.28,1.1,4,8),jm);p1.position.set(14,1,4);g.add(p1);const h1=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),sk);h1.position.set(14,1.95,4);g.add(h1);
    const p2=new THREE.Mesh(new THREE.CapsuleGeometry(0.28,1.1,4,8),new THREE.MeshStandardMaterial({color:0x1d4ed8}));p2.rotation.z=Math.PI/2;p2.position.set(16,0.35,5);g.add(p2);
    g.add(makeGlow([18,2,6],[1,0.45,0.1],[10]));scene.add(g);G.dyn.push(g);o.mesh=g;}
  if(o.type==='hland'&&o.kind==='pad'){const g=new THREE.Group();g.position.set(o.x,o.y+0.15,o.z);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
    x.fillStyle='#2b2f36';x.beginPath();x.arc(128,128,126,0,7);x.fill();x.strokeStyle='#ffd23f';x.lineWidth=10;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.fillStyle='#ffffff';x.font='900 150px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('H',128,136);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const pad=new THREE.Mesh(new THREE.CircleGeometry(12,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:t,roughness:0.8,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-60}));g.add(pad);
    const pos=[],col=[],sz=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;pos.push(Math.cos(a)*12.5,0.4,Math.sin(a)*12.5);col.push(0.2,1,0.4);sz.push(1.4);}g.add(makeGlow(pos,col,sz));
    const ws=new THREE.Mesh(new THREE.ConeGeometry(0.5,2.4,10,1,true).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0xff7a1a,side:THREE.DoubleSide}));ws.position.set(16,5,0);g.add(ws);const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,5,6),M_POLE);pole.position.set(17.2,2.5,0);g.add(pole);
    scene.add(g);G.dyn.push(g);o.mesh=g;}
  if(o.type==='lvs'){lawine(o);}
  if(o.type==='hover'&&(o.land||!S.isLake(o.x,o.z))){bergung(o);return;}
  if(o.type==='hover'){const g=new THREE.Group();g.position.set(o.x,o.y,o.z);const hull=new THREE.Mesh(new THREE.BoxGeometry(2.4,1,7.5),new THREE.MeshStandardMaterial({color:0xf2f2f0,roughness:0.5}));hull.position.y=0.3;g.add(hull);
    const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,9,6),M_POLE);mast.position.set(0,5,-0.5);mast.rotation.z=0.35;g.add(mast);
    const sail=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,7.5,0),new THREE.Vector3(0,0,3.2)]),new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide}));sail.position.set(0.6,1.4,-0.5);sail.rotation.z=0.35;g.add(sail);
    const pp=new THREE.Mesh(new THREE.CapsuleGeometry(0.25,1,4,8),new THREE.MeshStandardMaterial({color:0xff7a1a}));pp.position.set(0,1.5,2.4);g.add(pp);g.add(makeGlow([0,3,2.4],[1,0.4,0.1],[9]));
    scene.add(g);G.dyn.push(g);o.mesh=g;}}
// 16.30: Bergung an Land – Rauchfackel, Verletzter, Begleiter, Stirnlampen; beim Verschütteten eine Fahne
// 17.35: stösst das Heck oder ein Flügel beim Zurückschieben an ein Gebäude (Sitten)? Erst möglich, wenn die Häuser geladen sind
function pushStoesst(pb,C,fx0,fz0){if(!pb||!C||!VF.gebaeude)return false;const P=pb.path,cg=C.cg||0,hs=C.wing.x0+C.wing.span,h=VF.gebaeude(P[0][0],P[0][1],230),cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const L=cum[cum.length-1],stoss=(x,z,w)=>{const fx=-Math.sin(w),fz=-Math.cos(w);for(const[g,q]of[[C.L*.5,0],[-C.L*.5-1.5,0],[-C.L*.33,0],[-C.L*.47,C.L*.17],[-C.L*.47,-C.L*.17],[C.L*.05-hs*.5,hs+1],[C.L*.05-hs*.5,-hs-1],[0,hs*.6],[0,-hs*.6]]){const f=g-cg;if(h(x+fx*f-fz*q,z+fz*f+fx*q))return true;}
    for(const q of PARKED)if(q.m.visible&&q.abs&&q.fest&&Math.hypot(q.m.position.x-x,q.m.position.z-z)<hs+AIRL(q.id)*.5)return true;return false;};
  // dieselbe Fahrt wie pushTick (groundops.js): die Nase folgt dem Weg höchstens mit 5° je Sekunde
  let w=Math.atan2(-fx0,-fz0),i=0,lx=1e9,lw=9;for(let s=0,n=0;n<900;n++){while(i<P.length-2&&cum[i+1]<s)i++;const t=Math.min(1,Math.max(0,(s-cum[i])/((cum[i+1]-cum[i])||1))),x=P[i][0]+(P[i+1][0]-P[i][0])*t,z=P[i][1]+(P[i+1][1]-P[i][1])*t,a=P[Math.max(0,i-3)],b=P[Math.min(P.length-1,i+4)],y=Math.atan2(b[0]-a[0],b[1]-a[1]),d=Math.atan2(Math.sin(y-w),Math.cos(y-w)),ab=Math.max(0,Math.abs(d)-.12);
    if(s-lx>3||s<lx||Math.abs(w-lw)>.07){lx=s;lw=w;if(stoss(x,z,w))return true;}if(s>=L&&ab<.02)return false;const v=Math.max(.3,Math.min(2.6,.5+s*.25,.3+(L-s)*.3,2.6-Math.min(2.2,ab*3.2))),dt=Math.min(.5,.5/v);s=Math.min(L,s+v*dt);w+=Math.sign(d)*Math.min(Math.abs(d),Math.min(Math.abs(d)*3,.085)*dt);}return false;}
const AIRL=id=>AIRLINER[id]?AIRLINER[id].L:14;
// 17.35: wie viel eines Standplatzes liegt in der Wiese? 0 = alles auf Belag, bis 6 (Mitte des Flugzeugs bei x/z, Blick fx/fz)
function standGras(A,x,z,fx,fz,C0,P){const L=C0?C0.L:P.heli?10:14,sp=P.heli?4:P.span||(C0?L*.95:16),pv=(f,q)=>{const a=x+fx*f-fz*q,b=z+fz*f+fx*q,l=toLocal(A,a,b);return airports.osm.paved(A.icao,a,b,-3,0)||airports.flach(A,l.along,l.across);};
  let n=0;for(const f of C0?[L*.42,-L*.1]:P.heli?[3,-3]:[3.2,-1.2])for(const q of[-1,1])if(!pv(f,(f>0?.6:C0?4:2)*q))n++;
  for(const[f,q]of[[L*.5,0],[L*.5+8,5],[L*.5+8,-5],[L*.5+8,0],[L*.3,8],[L*.3,-8],[-L*.1,sp/2],[-L*.1,-sp/2]])if(!pv(f,q))n+=.25;return n;}
function bergung(o){const g=new THREE.Group();g.position.set(o.x,o.y,o.z);const y=(x,z)=>S.groundAt(o.x+x,o.z+z)-o.y,mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.7}),mensch=(x,z,c,liegt)=>{const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.24,1.0,4,8),mat(c)),k=new THREE.Mesh(new THREE.SphereGeometry(0.16,10,8),mat(0xf2f2f2)),q=new THREE.Group();b.position.y=0.75;k.position.y=1.55;q.add(b,k);q.position.set(x,y(x,z),z);if(liegt)q.rotation.z=Math.PI/2-0.1;q.traverse(m=>{m.castShadow=true;});g.add(q);};
  mensch(1.1,0.4,0xe0a020,true);if(!o.lawine)mensch(2.4,-0.6,0x2a5ea8);
  if(o.lawine){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,2.6,6),M_POLE);p.position.set(0,y(0,0)+1.3,0);const f=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.55),new THREE.MeshStandardMaterial({color:0xff3b20,side:THREE.DoubleSide,emissive:0x601008}));f.position.set(0.46,y(0,0)+2.3,0);g.add(p,f);g.add(makeGlow([0,y(0,0)+2.9,0],[1,0.25,0.1],[9]));g.visible=false;}
  else{const N=40,sp=new Float32Array(N*3);for(let i=0;i<N;i++){sp[i*3]=(Math.random()-0.5)*4;sp[i*3+1]=Math.random()*90;sp[i*3+2]=(Math.random()-0.5)*4;}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const sm=new THREE.Points(sg,new THREE.PointsMaterial({map:smokeTex,color:0xff5a2a,size:17,transparent:true,opacity:0.6,depthWrite:false}));sm.frustumCulled=false;sm.position.set(5,y(5,3),3);g.add(sm);o.sm=sm;g.add(makeGlow([5,y(5,3)+1,3],[1,0.4,0.1],[9]));}
  scene.add(g);G.dyn.push(g);o.mesh=g;}
// Lawinenkegel: aufgeworfener, klumpiger Schnee über dem Gelände, dazu Retter mit Lampen am Rand
function lawine(o){const n=56,R=o.r*1.25,pos=[],ix=[],h2=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,v=j/n*2-1,x=o.x+u*R,z=o.z+v*R,e=Math.max(0,1-(u*u+v*v)*(1+0.35*Math.sin(Math.atan2(v,u)*5))),k=0.4+1.6*h2(i,j)+1.2*h2(i>>1,j>>1);pos.push(x-o.x,S.groundAt(x,z)-o.y+(e>0?Math.min(1,e*4)*k:-1.5),z-o.z);}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setIndex(ix);const gn=ge.toNonIndexed();gn.computeVertexNormals();const g=new THREE.Group();g.position.set(o.x,o.y,o.z);const m=new THREE.Mesh(gn,new THREE.MeshStandardMaterial({color:0xe4ebf2,roughness:0.95}));m.receiveShadow=true;g.add(m);
  const P=[],C=[],Z=[];for(let i=0;i<7;i++){const a=i/7*6.283+0.4,x=Math.sin(a)*R*0.9,z=Math.cos(a)*R*0.9;P.push(x,S.groundAt(o.x+x,o.z+z)-o.y+1.7,z);C.push(0.85,0.92,1);Z.push(3.2);}g.add(makeGlow(P,C,Z));scene.add(g);G.dyn.push(g);o.mesh=g;}
const M_POLE=new THREE.MeshStandardMaterial({color:0xd0d4d8,roughness:0.4,metalness:0.6});
function regaTick(F,dt){
  if(helipads&&F.onGround){const P=helipads.near(F.pos.x,F.pos.z,12);if(P&&G.padDone!==P.n){G.padDone=P.n;audio.chime();toast(`Gelandet: ${P.n}${P.k==='huette'?' ('+Math.round(P.y)+' m ü. M.)':P.roof?' – Dachlandeplatz':''}`,3200);if(G.flog)G.flog.pads=(G.flog.pads||0)+1;if(P.k==='spital'){const C=career.C;C.spitals=C.spitals||{};C.spitals[P.n]=1;persist();if(Object.keys(C.spitals).length>=5)award('spital');}}}
  else if(helipads&&!F.onGround&&G.padDone&&F.pos.y-S.groundAt(F.pos.x,F.pos.z)>40)G.padDone=null;
  winchTick(F,dt);
  const o=G.obj[G.oi];if(!o)return;
  for(const q of G.obj){if(q.sm){const a=q.sm.geometry.attributes.position.array;for(let i=0;i<a.length;i+=3){a[i+1]+=dt*(6+i%5);a[i]+=dt*((WF.wind?WF.wind.x:0)*0.5);a[i+2]+=dt*((WF.wind?WF.wind.z:0)*0.5);if(a[i+1]>160){a[i+1]=0;a[i]=(Math.random()-0.5)*5;a[i+2]=(Math.random()-0.5)*5;}}q.sm.geometry.attributes.position.needsUpdate=true;}}
  const d=Math.hypot(F.pos.x-o.x,F.pos.z-o.z);
  if(o.type==='hland'){if(F.onGround&&d<o.r&&(F.P.heli||F.vel.length()<6)){G.hw=(G.hw||0)+dt;if(G.hw>=o.wait){G.hw=0;G.oi++;audio.chime();pad.rumble(0.2,0.4,200);toast(o.msg||(o.kind==='pad'?'Patient übergeben – Einsatz erfolgreich!':'Patient versorgt und an Bord – jetzt ab ins Spital!'),3500);}}else if(!F.onGround)G.hw=0;}
  if(o.type==='lvs'){// Suchgerät: Piepsen wird mit der Nähe schneller und höher, wie bei einem echten Lawinenverschütteten-Suchgerät
    const dv=Math.hypot(F.pos.x-o.vx,F.pos.y-F.P.gearH-o.vy,F.pos.z-o.vz);if(dv<o.r*1.6&&!F.crashed){o.bt=(o.bt||0)-dt;if(o.bt<0){o.bt=clamp(dv/190,0.07,1.3);audio.pieps(clamp(2900-dv*6,1500,2900),clamp(0.16-dv*0.0004,0.05,0.16));pad.rumble(0,0.12,40);}}
    if(dv<17&&F.vel.length()<3.5){G.hw=(G.hw||0)+dt;if(G.hw>2.5){G.hw=0;G.oi++;audio.chime();toast('Signal geortet! Der Retter steckt eine Fahne – jetzt mit der Winde runter.',4500);const n=G.obj[G.oi];if(n&&n.mesh)n.mesh.visible=true;}}else G.hw=0;}
  if(o.type==='hover'){const agl=F.pos.y-F.P.gearH-o.y;if(!F.onGround&&d<o.r&&agl<o.h&&F.vel.length()<4){G.hw=(G.hw||0)+dt;if(G.hw>=o.wait){G.hw=0;G.oi++;audio.chime();toast(o.lawine?'Er lebt! Verschütteter an Bord – so schnell wie möglich ins Spital!':o.wand?'Beide Kletterer sind an Bord – ab ins Spital!':'Person mit der Seilwinde geborgen – ab ins Spital!',4000);if(o.lawine)award('lawine');}}else G.hw=Math.max(0,(G.hw||0)-dt*0.5);}}
// Formationsflug: der Leader fliegt seine Runde, gezählt wird die Zeit in der Position rechts hinten (30 m hinter, 20 m neben ihm)
function formTick(F,dt){const o=G.obj[G.oi];
  if(G.form&&(!o||o.type!=='form')){const fm=G.form;fm.after=(fm.after||0)+dt;fm.s+=fm.v*dt/fm.L;if(fm.after>25){scene.remove(fm.m);G.form=null;return;}formPose(fm,dt);return;}
  if(!o||o.type!=='form')return;
  if(!G.form){const pts=o.pts.map(p=>new THREE.Vector3(p.x,p.y,p.z)),cur=new THREE.CatmullRomCurve3(pts,true,'centripetal',0.5),L=cur.getLength(),sp=cur.getSpacedPoints(Math.round(L/10));
    const m=buildModel(o.lead,{landingLight:false});scene.add(m);G.dyn.push(m);G.form={m,sp,n:sp.length-1,L,s:0,v:o.v,t:0,d:999,bank:0};formPose(G.form,0);}
  const fm=G.form,q=fm.pos,fw=fm.fw,rt=new THREE.Vector3(-fw.z,0,fw.x).normalize();const slot=q.clone().addScaledVector(fw,-30).addScaledVector(rt,20);
  fm.d=F.pos.distanceTo(slot);const behind=F.pos.distanceTo(q);
  // wartet, wenn der Spieler zurückfällt
  const v=fm.v*(behind>260?0.72:behind>140?0.88:1);fm.s=(fm.s+v*dt/fm.L)%1;formPose(fm,dt);
  if(fm.d<35){fm.t+=dt;if(Math.floor(fm.t)%10===0&&Math.floor(fm.t-dt)%10!==0&&fm.t>1)audio.click();}
  o.x=q.x;o.z=q.z;o.y=q.y;
  if(fm.t>=o.dur){G.oi++;audio.chime();pad.rumble(0.2,0.4,200);toast('Formation gehalten – tolle Vorführung! Der Leader dreht ab.',3500);}}
function formPose(fm,dt){const f=fm.s*fm.n,i=Math.floor(f)%fm.n,k=f-Math.floor(f),a=fm.sp[i],b=fm.sp[(i+1)%fm.n];fm.pos=(fm.pos||new THREE.Vector3()).lerpVectors(a,b,k);
  const fw=b.clone().sub(a).normalize();const yaw=Math.atan2(-fw.x,-fw.z);let dy=yaw-(fm.yaw??yaw);dy=Math.atan2(Math.sin(dy),Math.cos(dy));const om=dt>0?dy/dt:0;fm.yaw=yaw;fm.fw=fw;
  fm.bank+=(clamp(Math.atan(fm.v*om/9.81),-0.9,0.9)-fm.bank)*Math.min(1,dt*2);fm.m.position.copy(fm.pos);fm.m.rotation.order='YXZ';fm.m.rotation.set(Math.asin(clamp(fw.y,-1,1))+2*DEG,yaw,fm.bank);
  animateModel(fm.m,{flapPos:0,gearPos:0,rpm:0.8,groundSpeed:0,landingLight:false,night:env.night},G.t,dt);}
// 17.18 (170, 171): Türen mit R (am Handy Knopf «Türen»). Am Boden gehen alle auf, im Schwebeflug bis 100 km/h nur die Schiebetüre links; beim Anrollen, Abheben oder schnellen Flug schliessen sie von selbst. Bei der Seilwinde öffnet die linke Türe allein.
function tuerTaste(F){const K=klappen(G.model);if(!K)return;const T=G.model.userData.parts.tueren,hb=T[0].art==='haube',fr=T[0].art==='klappe',w=fr?'Frachttüren gehen':hb?'Haube geht':T.length>1?'Türen gehen':'Türe geht';if(K.halt){toast('Die Abfertigung öffnet und schliesst die Türen');return;}if(K.ziel){K.ziel=0;K.auto=0;audio.click();toast(w+' zu',1400);return;}const v=F.vel.length();
  if((F.onGround||F.water)&&v<1.5)K.ziel=1;else if(F.P.heli&&!F.onGround&&v<28)K.ziel=2;else{toast(F.P.heli?'Türen öffnen geht am Boden oder im Schwebeflug (unter 100 km/h)':(fr?'Frachttüren':hb?'Haube':T.length>1?'Türen':'Türe')+' öffnen geht nur im Stand');return;}K.auto=0;audio.click();toast(K.ziel===1?w+' auf':'Schiebetüre links geht auf',1400);}
function tuerTick(F,dt){const K=klappen(G.model);if(G.tuerM!==G.model){G.tuerM=G.model;G.tuerB=-1;const b=document.querySelector('#tBtns [data-k="KeyR"]');if(b){b.classList.toggle('hidden',!K);if(K)(b.querySelector('span')||b).textContent=G.model.userData.parts.tueren[0].art==='haube'?'Haube':'Türen';}}if(!K)return;const v=F.vel.length(),dB=G.tow&&G.tow.attached&&!(F.onGround&&v<1.5)?2:F.P.heli||F.onGround||F.water?1:0;if(dB!==G.tuerB){G.tuerB=dB;/* 17.27: am Handy im Flug kein Knopf «Türen», ausser beim Helikopter; am Schleppseil heisst er «Ausklinken» */const b=document.querySelector('#tBtns [data-k="KeyR"]');if(b){b.classList.toggle('hidden',!dB);(b.querySelector('span')||b).textContent=dB===2?'Ausklinken':G.model.userData.parts.tueren[0].art==='haube'?'Haube':'Türen';}}if(K.ziel===1&&(!F.onGround&&!F.water||v>3))K.ziel=F.P.heli&&v<28?2:0;if(K.ziel===2&&v>31)K.ziel=0;
  if(G.model.userData.parts.winde){const an=G.hw>.2&&!F.onGround;if(an&&!K.ziel){K.ziel=2;K.auto=1;}else if(!an&&K.auto&&K.ziel===2){K.ziel=0;K.auto=0;}}
  klappenTick(G.model,Math.min(dt,.1));}
// Seilwinde: beim Schweben über dem Bergungsort fährt der Retter am Seil hinunter und kommt mit der Person wieder hoch
function winchTick(F,dt){const o=G.obj[G.oi],on=o&&o.type==='hover'&&G.model&&G.model.userData.parts;
  if(!on){if(G.winch){G.winch.g.visible=false;}return;}
  if(!G.winch){const g=new THREE.Group(),rope=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,1,5).translate(0,-0.5,0),new THREE.MeshStandardMaterial({color:0x222222}));
    const man=()=>{const m=new THREE.Group(),b=new THREE.Mesh(new THREE.CapsuleGeometry(0.22,0.9,4,8),new THREE.MeshStandardMaterial({color:0xd7263d,roughness:0.6}));b.position.y=-0.75;m.add(b);
      const h=new THREE.Mesh(new THREE.SphereGeometry(0.16,10,8),new THREE.MeshStandardMaterial({color:0xf2f2f2}));h.position.y=-0.1;m.add(h);return m;};
    const m1=man(),m2=man();m2.children[0].material=new THREE.MeshStandardMaterial({color:0x2a5ea8});m2.position.x=0.4;g.add(rope,m1,m2);scene.add(g);G.dyn.push(g);G.winch={g,rope,m1,m2};}
  const W=G.winch,wi=G.model.userData.parts.winde,hp=wi?wi.clone():new THREE.Vector3(1.37,0.95,-1.6);/* 17.18: Seil kommt aus der Winde links (vorher rechts aus der Luft) */G.model.localToWorld(hp);const gy=o.y,L0=Math.max(2,hp.y-gy-1.6);
  const f=clamp((G.hw||0)/o.wait,0,1),down=f<0.5?f*2:2-f*2,L=Math.max(0.6,L0*down);W.g.visible=true;W.g.position.copy(hp);
  W.rope.scale.y=L;W.m1.position.y=-L;W.m2.visible=f>0.5;W.m2.position.y=-L-0.1;}
// ---------- Gewitter ----------
let FETZ=null,wkT=0,wkD=0,echT=0,bArt='gras',bT=0,bStadt=0,bAlt='',bZ=0,UMSP=null,bHoch=0;const WKF=new THREE.Color(),_ev=new THREE.Vector3();
function lightning(dt){G.ltT-=dt;if(G.bolt&&!G.bolt.tick(dt,BILD.hoehe(),cam.aspect)){G.bolt.weg();G.bolt=null;}
  if(G.ltT>0)return;G.ltT=5+Math.random()*9;if(G.bolt)G.bolt.weg();const F=G.F,a=Math.random()*Math.PI*2,d=1500+Math.random()*7000,x=F.pos.x+Math.cos(a)*d,z=F.pos.z+Math.sin(a)*d,gy=S.groundAt(x,z),top=Math.max(gy+900,1620);/* 17.4: bis in die Wolkenbasis, dort ausgeblendet */
  const B=G.bolt=neuerBlitz(scene,{x,z,gy,top});G.dyn.push(B.m,B.hof);
  (env.flP||(env.flP=new THREE.Vector3())).set(x,z,2200+Math.random()*1400);for(const [t,k] of B.schlag)setTimeout(()=>env.flash(k*(1-d/14000)),t*1000);setTimeout(()=>audio.thunder(d),75);if(d<3500)setTimeout(()=>pad.rumble(0.3,0.5,300),d/343*1000);}
// ---------- Etappe 3: Notfälle, Löschflüge, Thermik ----------
const THERMALS=[[46.957,8.268,290,3.4,2650],[46.973,8.243,300,3.8,2800],[46.988,8.300,250,2.8,2350],[46.93,8.335,270,3.1,2500],[46.946,8.292,230,2.6,2250],
  [47.056,8.482,290,3.1,2450],[47.0,8.392,240,2.6,2050],[47.03,8.668,280,3.3,2550],[47.35,8.487,240,2.3,1650],[47.12,8.3,260,2.4,1750],
  [47.3,8.22,250,2.2,1600],[47.21,8.62,260,2.6,1900],[47.155,8.74,280,3.0,2300],[47.43,8.3,230,2.1,1500],[46.97,8.6,270,3.2,2500],[47.08,8.17,250,2.4,1800]];
let THERM=[];
const THERMALS_BO=[[46.645,7.66,280,3.4,3000],[46.694,7.55,260,3.0,2700],[46.70,7.80,250,2.8,2300],[46.613,7.95,280,3.3,2900],[46.66,8.05,280,3.5,3100],[46.56,7.87,270,3.2,3300],[46.787,8.05,260,3.1,2800],[46.62,7.70,250,2.6,2500],[46.75,7.75,230,2.4,2000],[46.60,8.12,290,3.6,3500],[46.50,7.70,270,3.2,3200],[46.85,7.60,220,2.2,1700]];
const smokeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,0.9)');g.addColorStop(0.5,'rgba(255,255,255,0.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t;})();
function setupStage3(mission,P){
  G.therm=!!((mission&&mission.thermals)||(!mission&&P.glider));G.tank=0;G.scoopT=0;G.ff=null;G.spots=[];G.waterTouch=null;G.emOn=false;G.gearStuck=false;G.deadProp=null;hideEmerg();
  if(G.therm){THERM=[...THERMALS,...THERMALS_BO].map(([la,lo,r,w,top])=>{const p=toXZ(la,lo);return{x:p.x,z:p.z,r,w,top};});
G.quell=env.quellwolken(THERM);scene.add(G.quell);G.dyn.push(G.quell);}
  objSpecial();
}
function mkFire(o){const g=new THREE.Group();g.position.set(o.x,o.y,o.z);const pos=[],col=[],sz=[];for(let i=0;i<70;i++){const a=Math.random()*7,r=Math.random()*o.r*0.85;pos.push(Math.cos(a)*r,3+Math.random()*16,Math.sin(a)*r);const k=Math.random();col.push(1,0.22+k*0.5,0.04);sz.push(22+Math.random()*34);}
      const fl=makeGlow(pos,col,sz);g.add(fl);const N=70,sp=new Float32Array(N*3);for(let i=0;i<N;i++){sp[i*3]=(Math.random()-0.5)*50;sp[i*3+1]=Math.random()*700;sp[i*3+2]=(Math.random()-0.5)*50;}
      const sgeo=new THREE.BufferGeometry();sgeo.setAttribute('position',new THREE.BufferAttribute(sp,3));const smat=new THREE.PointsMaterial({map:smokeTex,color:0x4a4644,size:110,transparent:true,opacity:0.55,depthWrite:false,sizeAttenuation:true});
      const sm=new THREE.Points(sgeo,smat);sm.frustumCulled=false;g.add(sm);const tg=new THREE.Mesh(new THREE.RingGeometry(o.r-6,o.r,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3b2f,transparent:true,opacity:0.7,side:THREE.DoubleSide,depthWrite:false}));tg.position.y=3;g.add(tg);
      scene.add(g);G.dyn.push(g);o.mesh=g;o.fl=fl;o.sm=sm;o.tg=tg;}
// besondere Ziele (Rega-Landeplatz, Feuer, Wasserlandung, Landemarke)
function objSpecial(){
  for(const o of G.obj){
    if(o.type==='hland'||o.type==='hover'||o.type==='lvs')regaSetup(o);
    if(o.type==='fire')mkFire(o);
    if(o.type==='wland'){const g=new THREE.Group();const bm=new THREE.MeshStandardMaterial({color:0xff7a1a,roughness:0.5});for(let i=0;i<10;i++){const a=i/10*Math.PI*2,b=new THREE.Mesh(new THREE.SphereGeometry(1.4,12,8),bm);b.position.set(Math.cos(a)*220,0.6,Math.sin(a)*220);g.add(b);}
      g.add(makeGlow([0,8,0],[1,0.5,0.1],[16]));g.position.set(o.x,o.y,o.z);scene.add(g);G.dyn.push(g);o.mesh=g;}
    if(o.type==='spot'&&!G.obj.some(q=>q.type==='spot'&&q!==o&&q.mesh)){const A=o.ap,g=new THREE.Group(),p=fromLocal(A,-A.len/2+o.tgt,0);
      const bar=new THREE.Mesh(new THREE.PlaneGeometry(A.w*0.95,3).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff}));bar.position.y=0.12;g.add(bar);
      for(const k of [-1,1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(A.w*0.95,1.2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff7a1a}));b.position.set(0,0.13,k*2.6);g.add(b);
        const cone=new THREE.Mesh(new THREE.ConeGeometry(0.6,1.4,12),new THREE.MeshStandardMaterial({color:0xff7a1a}));cone.position.set(k*(A.w/2+4),0.7,0);g.add(cone);}
      g.position.set(p.x,A.elev+0.02,p.z);g.rotation.y=-A.a;scene.add(g);G.dyn.push(g);o.mesh=g;}
  }
}
function thermalLift(x,y,z,agl){let w=0;for(const T of THERM){const d2=((x-T.x)**2+(z-T.z)**2)/(T.r*T.r);if(d2>12)continue;const d=Math.sqrt(d2);
  let v=T.w*Math.exp(-d2)-0.8*Math.exp(-((d-1.9)**2)*1.5);if(y>T.top-300)v*=Math.max(0,(T.top-y)/300);v*=Math.min(1,Math.max(0,(agl-25)/120));w+=v;}return w;}
function showEmerg(t,x){const el=$('emerg');el.innerHTML=`<b>⚠ ${t}</b><span>${x}</span>`;el.classList.add('on');}
function hideEmerg(){const el=$('emerg');if(el)el.classList.remove('on');}
function emergTick(F){const E=G.mission&&G.mission.emerg;if(!E||G.emOn||F.crashed)return;const go=E.at!=null?G.t>=E.at:E.ring!=null?G.oi>=E.ring:false;if(!go)return;G.emOn=true;let t='',x='';
  if(E.type==='engine'){F.thrMul=0;F.thr=0;G.deadProp=0;t='MOTORAUSFALL';x=E.txt||'Kein Schub mehr! Rund 145 km/h halten und nach Hausen am Albis gleiten.';}
  if(E.type==='engine2'){F.thrMul=0.5;F.asym=-1;G.deadProp=0;t='TRIEBWERK 2 AUSGEFALLEN';x='Mit dem Seitenruder (Q bzw. L1) gegen das Gieren halten, Vollgas, flache Kurven.';}
  if(E.type==='gear'){G.gearStuck=true;G.pump=0;F.gear=false;t='HYDRAULIKFEHLER';x='Fahrwerk klemmt – Taste G bzw. ○ sechsmal drücken (Handpumpe).';}
  audio.alarm();pad.rumble(0.6,0.8,600);showEmerg(t,x);setTimeout(()=>{if(G&&G.emOn&&E.type!=='gear')hideEmerg();},14000);}
// 15.35 (Punkt 44): Schöpfen auf jedem See, auch im freien Flug, dazu dort laufend ein Waldbrand in der Nähe
const scoopPct=()=>Math.round(Math.min(1,(G.scoopT||0)/3)*100);
function scoopHint(F){const lk=S.isLake(F.pos.x,F.pos.z),h=lk?F.pos.y-S.waterLevel(F.pos.x,F.pos.z)-(F.P.waterH||1):1e9,V=F.vel.length();
  if(G.tank)return F.water?'Tank voll! Schub geben und mit ↓ abheben':'Tank voll: tief zum Feuer (unter 150 m über Grund), kurz davor Leertaste';
  if(h>400)return'Tank leer: Fahrwerk ein und tief über einen See fliegen, um Wasser zu schöpfen';
  if(F.gearPos>0.1)return'Fahrwerk einfahren (G) – mit ausgefahrenem Fahrwerk überschlägt sich das Flugzeug!';
  if(F.water||h<4)return V>F.P.Vref*0.6?`Schub geben und übers Wasser gleiten · Tank ${scoopPct()} %`:'Mehr Schub – zum Schöpfen zu langsam';
  if(V>F.P.Vref*1.45)return'Schub weg (S), Klappen setzen (F) – aufsetzen mit rund 150 km/h';
  return F.vel.y<-3.5?'Etwas flacher – sanft aufs Wasser setzen':'Flach weiter sinken und sanft auf dem Wasser aufsetzen';}
const nearLake=(x,z)=>{for(let i=0;i<24;i++){const b=i/8*Math.PI*2,r=1500*(1+Math.floor(i/8));if(S.isLake(x+Math.sin(b)*r,z+Math.cos(b)*r)&&S.isLake(x+Math.sin(b)*(r+700),z+Math.cos(b)*(r+700)))return true;}return false;};
const burns=(x,z)=>Math.abs(x)<HALF-3000&&Math.abs(z)<HALF-3000&&world.isForest&&world.isForest(x,z,0)>0&&S.groundAt(x,z)<1500&&S.slopeAt(x,z)<=0.7;
const mkFree=(x,z)=>{const o={type:'fire',x,z,y:S.groundAt(x,z),r:85,name:'Wald',free:true,t0:G.t};mkFire(o);return o;};
function newFire(F){for(let k=0;k<400;k++){const a=Math.random()*Math.PI*2,d=3500+Math.random()*(k<200?6500:14000),x=F.pos.x+Math.sin(a)*d,z=F.pos.z-Math.cos(a)*d;if(burns(x,z)&&nearLake(x,z))return mkFree(x,z);}return null;}
// 15.39 (Punkt 45): Ein Einsatz = mehrere Brandherde nahe beieinander. Bleibt einer zu lange liegen, greift er über. Punkte je Treffer (Genauigkeit, Tempo), am Schluss Lohn.
const FMAX=5,FSPREAD=170;
function spread(W,from){for(let k=0;k<60;k++){const a=Math.random()*Math.PI*2,d=230+Math.random()*(k<30?200:450),x=from.x+Math.sin(a)*d,z=from.z+Math.cos(a)*d;if(!burns(x,z)||W.fs.some(q=>Math.hypot(q.x-x,q.z-z)<200))continue;const o=mkFree(x,z);W.fs.push(o);return o;}return null;}
function freeFireTick(F,dt){if(G.mission||G.lesson||!G.P.amphib||F.crashed)return;const W=G.ff||(G.ff={o:null,fs:[],t:3,n:0,pts:0,lvl:0});
  for(const q of W.fs)if(q.out&&!q.gone&&G.t-q.outT>14){scene.remove(q.mesh);q.gone=true;}
  const act=W.fs.filter(q=>!q.out);
  if(W.fs.length&&!act.length&&!W.done&&W.fs.every(q=>q.outT!=null)){W.done=true;W.t=16;W.lvl++;const T=G.t-W.t0,par=150+170*W.fs.length,tb=Math.round(Math.max(0,1-T/par/1.6)*150),sum=W.ep+tb,lohn=Math.round(sum*12/50)*50,best=(save.fire||{}).best||0;W.pts+=tb;
    save.fire={best:Math.max(best,sum),n:((save.fire||{}).n||0)+1};career.add(lohn);persist();toast(`Einsatz beendet: ${W.fs.length} Brandherde in ${fmtT(T)} · ${sum} Punkte${tb?` (Tempo +${tb})`:''}${sum>best?' – Rekord!':` · Rekord ${best}`} · +${lohn} Fr.`,7000);if(W.fs.length>=3)award('loesch');}
  if(act.length&&act.every(q=>Math.hypot(q.x-F.pos.x,q.z-F.pos.z)>26000)){for(const q of W.fs)if(!q.gone)scene.remove(q.mesh);W.fs=[];W.o=null;W.t=4;return;}
  // übergreifen: nur, solange der Einsatz überschaubar bleibt
  if(act.length&&W.fs.length<FMAX&&G.t-W.ts>FSPREAD){W.ts=G.t;const o=spread(W,act[Math.floor(Math.random()*act.length)]);if(o)toast('Achtung: Der Brand greift über – ein neuer Brandherd!',3500);}
  // Ziel = nächster Brandherd; bleibt beim bisherigen, solange der andere nicht deutlich näher ist
  let b=null,bd=1e9;for(const q of act){const d=Math.hypot(q.x-F.pos.x,q.z-F.pos.z)-(q===W.o?250:0);if(d<bd){bd=d;b=q;}}W.o=b||(W.fs.length?W.fs[W.fs.length-1]:null);
  if((!W.fs.length||W.done)&&(W.t-=dt)<0){W.t=20;const o=newFire(F);if(o){for(const q of W.fs)if(!q.gone)scene.remove(q.mesh);W.fs=[o];W.o=o;W.done=false;W.ep=0;W.t0=W.ts=G.t;const m=Math.min(3,1+W.lvl);for(let i=1;i<m;i++)spread(W,o);
    toast(`Waldbrand ${fmtD(Math.hypot(o.x-F.pos.x,o.z-F.pos.z))} entfernt${W.fs.length>1?` – ${W.fs.length} Brandherde`:''}, auf der Karte rot markiert. Wasser vom See holen und löschen!`,5000);}}}
function stage3Tick(F,dt){
  const o=G.obj[G.oi];freeFireTick(F,dt);
  if(G.P.amphib&&!G.tank&&!F.crashed){const lk=S.isLake(F.pos.x,F.pos.z),skim=lk&&(F.water||F.pos.y-S.waterLevel(F.pos.x,F.pos.z)<(F.P.waterH||1)+4);
    if(skim&&F.vel.length()>F.P.Vref*0.6&&F.gearPos<=0.1){G.scoopT+=dt;if(G.t-(G.splT||0)>0.45){G.splT=G.t;audio.splash(0.6);}
      if(G.scoopT>=3){G.tank=1;G.scoopT=0;if(o&&o.type==='scoop'){G.oi++;refreshRings();}audio.chime();pad.rumble(0.3,0.4,250);toast('Tank voll – 6000 Liter Wasser an Bord! Jetzt abheben.',2800);}}}
  for(const q of G.ff?[...G.obj,...G.ff.fs]:G.obj){if(q.type!=='fire'||!q.mesh||q.gone)continue;const a=q.sm.geometry.attributes.position,arr=a.array;const steam=q.outT!=null?(G.t-q.outT):0;
    for(let i=0;i<arr.length;i+=3){arr[i+1]+=dt*(14+i%7);arr[i]+=dt*((WF.wind?WF.wind.x:0)*0.6+Math.sin(i+G.t*0.3)*2);arr[i+2]+=dt*((WF.wind?WF.wind.z:0)*0.6);if(arr[i+1]>720){arr[i+1]=0;arr[i]=(Math.random()-0.5)*50;arr[i+2]=(Math.random()-0.5)*50;}}
    a.needsUpdate=true;if(q.outT!=null){q.sm.material.opacity=Math.max(0,0.45-steam*0.04);if(q.sm.material.opacity<=0)q.sm.visible=false;}else q.fl.scale.setScalar(1+0.1*Math.sin(G.t*11+q.x));}
  if(G.fxw){const W=G.fxw;W.t+=dt;const a=W.p.geometry.attributes.position,arr=a.array;for(let i=0;i<arr.length;i+=3){W.v[i+1]-=9.81*dt*0.8;arr[i]+=W.v[i]*dt;arr[i+1]+=W.v[i+1]*dt;arr[i+2]+=W.v[i+2]*dt;const gh=S.groundAt(arr[i],arr[i+2]);if(arr[i+1]<gh)arr[i+1]=gh;}
    a.needsUpdate=true;W.p.material.opacity=Math.max(0,0.8-W.t*0.12);if(W.t>7){scene.remove(W.p);G.fxw=null;}}
}
function dropWater(){const F=G.F;if(F.onGround){toast('Am Boden nicht möglich');return;}if(!G.tank){toast('Tank leer – zuerst auf dem See Wasser schöpfen.',2400);return;}
  G.tank=0;audio.splash(2.5);pad.rumble(0.5,0.6,400);
  const N=520,pos=new Float32Array(N*3),v=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=F.pos.x+(Math.random()-0.5)*3;pos[i*3+1]=F.pos.y-2-Math.random()*2;pos[i*3+2]=F.pos.z+(Math.random()-0.5)*3;
    const d=i/N;v[i*3]=F.vel.x*(0.92-d*0.5)+(Math.random()-0.5)*6;v[i*3+1]=F.vel.y*0.5-Math.random()*3;v[i*3+2]=F.vel.z*(0.92-d*0.5)+(Math.random()-0.5)*6;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:smokeTex,color:0xdff2ff,size:9,transparent:true,opacity:0.8,depthWrite:false}));p.frustumCulled=false;scene.add(p);
  if(G.fxw)scene.remove(G.fxw.p);G.fxw={p,v,t:0};G.dyn.push(p);
  const agl=F.pos.y-S.groundAt(F.pos.x,F.pos.z),tf=Math.sqrt(2*Math.max(5,agl)/9.81),ix=F.pos.x+F.vel.x*tf*0.75,iz=F.pos.z+F.vel.z*tf*0.75;
  let o=G.obj[G.oi];if((!o||o.type!=='fire')&&G.ff){let bd=1e9;o=null;for(const q of G.ff.fs){const d=Math.hypot(ix-q.x,iz-q.z);if(!q.out&&d<bd){bd=d;o=q;}}}if(!o||o.free&&Math.hypot(ix-o.x,iz-o.z)>1500){toast('Wasser abgeworfen.');return;}
  const d=Math.hypot(ix-o.x,iz-o.z);
  if(agl>170){toast('Zu hoch – das Wasser zerstäubt, bevor es ankommt. Höchstens 150 m über Grund!',3200);return;}
  if(d<o.r){if(!o.free){G.oi++;refreshRings();}else{G.ff.n++;o.out=true;o.hit=60+Math.round(60*(1-d/o.r));G.ff.ep+=o.hit;G.ff.pts+=o.hit;G.ff.ts=G.t;}const g2=G;setTimeout(()=>{if(G!==g2)return;o.out=true;o.outT=G.t;o.fl.visible=false;o.tg.material.color.set(0x3ddc6a);o.sm.material.color.set(0xd8dde2);audio.chime();toast(o.free?`${d<25?'Volltreffer':'Gelöscht'}! +${o.hit} Punkte${G.ff.fs.some(q=>!q.out)?` · noch ${G.ff.fs.filter(q=>!q.out).length} – wieder Wasser holen`:''}`:`Volltreffer! Das Feuer am ${o.name} ist gelöscht.`,3500);if(d<20)award('treffer');},tf*900);}
  else toast(`Daneben – ${Math.round(d)} m vom Feuer. Wieder Wasser schöpfen!`,2800),o.free||(G.oi=Math.max(0,G.obj.lastIndexOf(G.obj.slice(0,G.oi).filter(q=>q.type==='scoop').pop())),refreshRings());}
// ---------- Geisterflugzeug ----------
const _gq1=new THREE.Quaternion(),_gq2=new THREE.Quaternion(),GHM=new THREE.MeshBasicMaterial({color:0x9fdcff,transparent:true,opacity:0.32,depthWrite:false});
function makeGhost(id){const m=buildModel(id);m.traverse(o=>{if(o.isMesh){o.material=GHM;o.castShadow=false;o.receiveShadow=false;}else if(o.isPoints||o.isSprite)o.visible=false;});m.visible=false;return m;}
// ---------- Abzeichen ----------
const badgeQ=[];let badgeBusy=false;
function showBadge(b){badgeQ.push(b);if(!badgeBusy)nextBadge();}
function nextBadge(){const b=badgeQ.shift();if(!b){badgeBusy=false;return;}badgeBusy=true;const el=$('badgePop');
  el.innerHTML=`<div class="bm">${b[3]}</div><div class="bt"><small>ABZEICHEN ERHALTEN</small><b>${b[1]}</b><span>${b[2]}</span></div>`;el.classList.add('show');audio.chime();pad.rumble(0.2,0.5,180);
  setTimeout(()=>{el.classList.remove('show');setTimeout(nextBadge,500);},3400);}
function award(id){const b=career.award(id);if(b)showBadge(b);}
function checkBadges(r){
  if(r&&r.ok&&r.m){const id=r.m.id;if(id==='n2')award('gletscher');if(id==='n4')award('formation');if(id==='c8')award('heimat');if(id==='n3')award('autobahn');}
  if(r&&r.ok){award('erster');const lt=G.lastTouch;if(lt&&r.letter==='S')award('butter');if(lt&&env.night>0.6)award('nacht');
    if(r.m.id==='m14')award('nebel');if(r.m.id==='m13')award('foehn');if(r.m.race&&r.st===3)award('renn');if(r.m.comfort&&G.comfort>=95)award('pax');
    if(atc.c&&atc.c.enabled!==false&&!atc.pen.length&&career.stat('noPen')>=5)award('funk');
    if(G.P.id==='l380'&&lt)award('gross');if(r.m.id==='m18')award('loesch');if(['m25','m26','m27'].every(id=>save.stars[id]))award('rega');if(r.m.id==='m21')award('segel');if(['m15','m16','m17'].every(id=>save.stars[id]))award('notfall');if(r.m.contest&&G.spots&&G.spots.length&&G.spots.reduce((a,b)=>a+b,0)/G.spots.length<10)award('ziel');const j=r.m.contract;if(j&&j.daily)award('tages');if(j&&!j.daily&&career.C.done>=10)award('auftrag');}
  if(totalStars()>=30)award('kapitaen');if(career.C.earned>=1e6)award('unter');if(ORDER.every(id=>career.owns(id)))award('flotte');}
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
// Temperatur ohne Live-Wetter: Jahreszeit, Tageszeit, Wetter und Höhe (−6,5 °C/km) – Winter mit Schnee bleibt unter null
function simTemp(elev){const se=G.season||'summer',h=G.hour!=null?G.hour:12,w=G.wxName||'clear';
  const base={winter:1,spring:12,summer:23,autumn:11}[se]??15,amp=({winter:3,summer:6}[se]??5)*(w==='fog'||w==='cloudy'||w==='snow'||w==='rain'?0.4:1);
  let T=base+amp*Math.cos((h-15)/24*2*Math.PI)-0.0065*(Math.max(0,elev||420)-420)+(w==='rain'||w==='storm'?-3:w==='fog'?-2:w==='cloudy'?-1:w==='foehn'?5:0);
  if(w==='snow')T=Math.min(T,-1);return T;}
function atcCtx(){const F=G.F,A=G.startAP,tx=G.obj&&G.obj.find(o=>o.type==='taxi');return{F,taxiVia:G.taxiRoute?G.taxiRoute.names:null,taxiHold:(tx&&tx.ref)||(G.taxiHold&&G.taxiHold.ref)||'',metric:save.settings.units==='metric',wind:{...wx.cur,gustTxt:wx.cfg.gust>3},traffic,startRwy:A?(G.startRev?A.rwyB:A.rwyA):'',startRwyObj:A,pad:pad.connected,agl:F.pos.y-S.groundAt(F.pos.x,F.pos.z)-F.P.gearH,onRwy:!!WF.runwayAt(F.pos.x,F.pos.z),temp:G.live&&LIVE&&LIVE.T!=null?LIVE.T:simTemp(A?A.elev:S.groundAt(F.pos.x,F.pos.z)),vis:env&&env.fogVis?env.fogVis():null};}
// ---------- Wiederholung ----------
const RP={t:0,mode:0,camT:0,next:false,anchor:new THREE.Vector3(),speed:1,lock:false,pause:false};
const RPS=[0.25,0.5,1,2,4,8];
// 15.48: Bedienleiste mit Knöpfen, Marken für Start und Landung, Zeit/Tempo/Höhe
function rpLbl(){$('rpCam').textContent=CAMN[RP.mode]+(RP.lock?'':' · Regie wechselt automatisch');$('rpPlay').textContent=RP.pause?'▶':'❚❚';$('rpSpd').textContent='× '+String(RP.speed).replace('.',',');
  $('rpCams').querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.dataset.c==='a'?!RP.lock:RP.lock&&+b.dataset.c===RP.mode));}
function rpPause(){RP.pause=!RP.pause;rpLbl();}
function rpCam(m){RP.mode=m;RP.lock=true;RP.reanchor=true;rpLbl();}
const rpLand=()=>G.recTd!=null&&G.recTd>0?Math.max(0,G.recTd*0.1-14):Math.max(0,(G.rec.length-1)*0.1-25);
function rpGo(t){RP.t=clamp(t,0,Math.max(0,(G.rec.length-1)*0.1-0.3));RP.reanchor=true;RP.pause=false;rpLbl();}
function rpSpeed(d){const i=RPS.indexOf(RP.speed);RP.speed=RPS[clamp((i<0?2:i)+d,0,RPS.length-1)];rpLbl();}
function rpSeek(sec){if(!G||!G.rec)return;const dur=(G.rec.length-1)*0.1;RP.t=clamp(RP.t+sec,0,Math.max(0,dur-0.2));RP.reanchor=true;}
function startReplay(at){if(!G||G.rec.length<10)return;state='replay';RP.neu=true;RP.zu=0;RP.chk=0;RP.t=typeof at==='number'?at:0;RP.pause=false;$('replay').classList.remove('mini');for(const q of G.puffs||[])q.m.visible=false;RP.mode=0;RP.camT=0;RP.next=false;RP.speed=1;RP.lock=false;RP.prevState=G.done?'result':'pause';
  ['result','pause','hud','mapov'].forEach(id=>$(id).classList.add('hidden'));$('replay').classList.remove('hidden');G.model.visible=true;G.cockpit.visible=false;atc.stop();const dur=(G.rec.length-1)*0.1;let mk='';for(const [i,n] of [[G.recTo,'Start'],[G.recTd,'Landung']])if(i>0&&i*0.1<dur)mk+=`<i style="left:${i*0.1/dur*100}%" title="${n}"></i>`;$('rpMk').innerHTML=mk;$('rpLd').style.display=G.recTd>0?'':'none';rpLbl();}
function endReplay(){if(state!=='replay')return;$('replay').classList.add('hidden');const F=G.F;G.model.position.copy(F.pos);G.model.quaternion.copy(F.q);G.model.visible=!F.crashed;
  if(RP.prevState==='result'){state='result';$('result').classList.remove('hidden');}else{state='pause';$('pause').classList.remove('hidden');}nav.clear();}
// 16.30: Film aus der Aufzeichnung
const FILM=createFilm({get G(){return G;},get S(){return S;},RP,rpGo,rpCam,startReplay,endReplay,audio,toast:(t,d)=>toast(t,d),zustand:()=>state,award:id=>award(id),flugzeug:g=>g.P.name,titel:g=>g.mission?g.mission.name.replace(/^Prüfung \d+: /,''):'Über die Schweiz'});
const CAMN=['Verfolger','Vorbeiflug','Boden','Flügel','Tower','Kino','Fahrwerk'];
$('rpCams').innerHTML='<button data-c="a">Automatisch</button>'+CAMN.map((n,i)=>`<button data-c="${i}">${n}</button>`).join('');
$('rpCams').onclick=e=>{const c=e.target.dataset&&e.target.dataset.c;if(c==null)return;if(c==='a'){RP.lock=false;rpLbl();}else rpCam(+c);e.target.blur();};
for(const [id,f] of [['rpPlay',()=>rpPause()],['rpB',()=>rpSeek(-10)],['rpF',()=>rpSeek(10)],['rp0',()=>rpGo(0)],['rpLd',()=>rpGo(rpLand())],['rpSm',()=>rpSpeed(-1)],['rpSp',()=>rpSpeed(1)],['rpHd',()=>$('replay').classList.add('mini')],['rpX',()=>endReplay()],['rpFi',()=>FILM.start()]])$(id).onclick=e=>{f();if(e.currentTarget)e.currentTarget.blur();};
$('c').addEventListener('pointerdown',()=>{if(state==='replay')$('replay').classList.remove('mini');});
$('replay').querySelector('.rpb').addEventListener('pointerdown',e=>{if(state!=='replay'||!G)return;const r=e.currentTarget.getBoundingClientRect(),dur=(G.rec.length-1)*0.1;RP.t=clamp((e.clientX-r.left)/r.width,0,0.999)*dur;RP.reanchor=true;});
const _rc=new THREE.Raycaster();
// freie Sicht? Gelände entlang der Linie abtasten und Häuser per Strahl prüfen
// kurz: nur Gelände und Häuser per Raster (für jedes Bild) – 17.11: echte Häuser aus swissBUILDINGS3D zählten bisher nicht als Hindernis, die Kamera stand hinter dem Terminal
function rpClear(a,b,kurz){const d=a.distanceTo(b),n=Math.min(48,12+Math.floor(d/25)),R=world&&world.hitHaus;for(let i=0;i<n;i++){const u=i/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=a.y+(b.y-a.y)*u;const g=S.groundAt(x,z);if(g>y-(i?0.5:0.3))return false;if(R&&y-g<140&&u*d<d-8&&world.hitHaus(x,z,y,0.4))return false;}
  if(kurz)return true;
  if(world&&world.blockers){try{_rc.set(a,b.clone().sub(a).normalize());_rc.far=d-5;if(_rc.intersectObjects(world.blockers,false).length)return false;_rc.set(b,a.clone().sub(b).normalize());_rc.far=d-0.5;if(_rc.intersectObjects(world.blockers,false).length)return false;}catch(e){}}return true;}
function replayTick(dt){const R=G.rec,dur=(R.length-1)*0.1;if(!RP.pause)RP.t+=dt*RP.speed;if(RP.t>=dur){RP.t=dur-0.01;if(!RP.pause){RP.pause=true;rpLbl();}}/* am Schluss stehen bleiben statt hinauswerfen */if(RP.pause)dt=0;
  const f=RP.t/0.1,i=Math.floor(f),u=f-i,a=R[i],b=R[Math.min(R.length-1,i+1)];
  const p=new THREE.Vector3(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u),q=new THREE.Quaternion(a[3],a[4],a[5],a[6]).slerp(new THREE.Quaternion(b[3],b[4],b[5],b[6]),u);
  G.model.position.copy(p);G.model.quaternion.copy(q);{const C=G.model.userData.parts.contacts,h=p.y-S.heightAt(p.x,p.z);G.model.userData.rh=C&&a[8]>0.98&&h<G.F.P.gearH+0.6?h:null;}
  animateModel(G.model,{h:G.model.userData.rh,q:G.model.quaternion,onGround:G.model.userData.rh!=null&&G.model.userData.rh<G.F.P.gearH+0.25,flapPos:a[7],gearPos:a[8],rpm:0.2+0.8*a[9],groundSpeed:a[10],ail:a[11],elev:a[12],rud:a[13],spoiler:!!(a[14]&1),rev:!!(a[14]&2),airbrake:!!(a[14]&4),thr:a[9],landingLight:env.night>0.2&&a[8]>0.5,night:env.night},T,dt);LAGE.modell(G.model,S,G.model.userData.parts.contacts,!!(a[14]&8)&&!G.P.heli);
  {// Durchbiegung: Lastvielfaches aus der Bahn (Beschleunigung über 0,6 s) und der Lage
    const w=R[Math.max(0,i-3)],m=R[i],z=R[Math.min(R.length-1,i+3)],k=i>=3&&i+3<R.length?1/0.09:0,up=new THREE.Vector3(0,1,0).applyQuaternion(q),bo=!!(a[14]&8);
    biegeWdh(G.model,dt*RP.speed,{n:bo?Math.min(1,(a[10]/Math.max(20,G.P.vr||70))**2)*0.8:((w[0]+z[0]-2*m[0])*k*up.x+((w[1]+z[1]-2*m[1])*k+9.81)*up.y+(w[2]+z[2]-2*m[2])*k*up.z)/9.81,V:a[10]||60,boden:bo});}
  RP.camT-=dt;const vel=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).multiplyScalar(10);const sp=vel.length(),dir=sp>1?vel.clone().normalize():new THREE.Vector3(0,0,-1).applyQuaternion(q);
  if(RP.camT<=0||RP.next||RP.reanchor){if(RP.next)RP.mode=(RP.mode+1)%7;else if(RP.camT<=0&&!RP.lock)RP.mode=(RP.mode+1+Math.floor(Math.random()*2))%6;if(RP.mode===6&&G.P.heli)RP.mode=0;if(!RP.lock&&env.cat3&&(RP.mode===1||RP.mode===2||RP.mode===4))RP.mode=RP.mode===2?3:5;/* im dichten Nebel sieht man von weitem nichts */if(RP.mode===5)RP.ang=Math.random()*6.28;RP.next=false;RP.reanchor=false;RP.neu=true;RP.zu=0;RP.camT=5+Math.random()*3;
    const side=new THREE.Vector3(-dir.z,0,dir.x).normalize(),P=G.P;
    // 17.11 (Luis: «in der Wiederholung verschwinden die Flugzeuge manchmal einfach»): Vorbeiflug und Tower prüften die Sicht nicht – die Kamera stand im Berg oder dahinter. Jetzt mehrere Standorte, sonst Kino
    if(RP.mode===1){const w=Math.max(120,sp*4),durch=p.clone().addScaledVector(dir,w);let ok=false;for(const [sg,h] of [[1,0],[-1,0],[1,30],[-1,30],[1,90],[-1,90]]){RP.anchor.copy(p).addScaledVector(dir,w).addScaledVector(side,sg*(P.wingTip*3+12));RP.anchor.y=Math.max(p.y+P.wingTip*0.5+3+h,S.groundAt(RP.anchor.x,RP.anchor.z)+3+h);if(rpClear(RP.anchor,p)&&rpClear(RP.anchor,durch)){ok=true;break;}}if(!ok)RP.mode=5;}
    if(RP.mode===2){// Bodenkamera: Standort ohne Haus oder Hügel in der Sichtlinie suchen
      const s0=Math.random()<0.5?-1:1,ahead=Math.max(200,sp*5),pass=p.clone().addScaledVector(dir,ahead);let ok=false;
      for(const [sg,lat,h] of [[s0,1,1.8],[-s0,1,1.8],[s0,1.8,1.8],[-s0,1.8,1.8],[s0,1,9],[-s0,1,9]]){RP.anchor.copy(p).addScaledVector(dir,ahead).addScaledVector(side,sg*lat*(40+P.wingTip*2));RP.anchor.y=S.groundAt(RP.anchor.x,RP.anchor.z)+h;
        if(rpClear(RP.anchor,p)&&rpClear(RP.anchor,pass)){ok=true;break;}}
      if(!ok){RP.mode=0;}}
    if(RP.mode===4){let best=null,bd=1e9;for(const A of AIRPORTS){const d=Math.hypot(A.x-p.x,A.z-p.z);if(d<bd){bd=d;best=A;}}const tp=bd<6000?fromLocal(best,best.len*0.2,best.side*420):{x:p.x+side.x*600,z:p.z+side.z*600};
      const y0=bd<6000?best.elev+55:S.groundAt(tp.x,tp.z)+40;let ok=false;for(const h of [0,40,120,260]){RP.anchor.set(tp.x,y0+h,tp.z);if(rpClear(RP.anchor,p)&&rpClear(RP.anchor,p.clone().addScaledVector(dir,sp*4))){ok=true;break;}}if(!ok||!RP.lock&&RP.anchor.distanceTo(p)>2500)RP.mode=5;}
    rpLbl();}
  const P=G.P;cam.up.set(0,1,0);let fov=55;
  G.model.visible=true;if(ck3On){const h=ck3On;ck3On=null;h.traverse(o=>{if(o.userData.lm3!==undefined){o.layers.mask=o.userData.lm3;delete o.userData.lm3;}});}
  // feste Kameras: verdeckt ein Hügel oder Haus die Sicht länger als eine Drittelsekunde, wechselt die Kamera
  if(RP.mode===1||RP.mode===2||RP.mode===4){RP.chk=(RP.chk||0)-dt;if(RP.chk<=0){RP.chk=0.15;RP.zu=rpClear(RP.anchor,p,true)?0:(RP.zu||0)+0.15;if(RP.zu>0.35){RP.zu=0;RP.mode=5;RP.ang=Math.atan2(cam.position.z-p.z,cam.position.x-p.x)-RP.t*0.13;RP.camT=5;rpLbl();}}}
  // mitfliegende Kameras: über Hügel und Häuser heben, bis das Flugzeug zu sehen ist
  const frei=c=>{const y0=c.y;for(const h of [0,4,12,30,70]){c.y=y0+h;if(rpClear(c,p,true))return c;}c.y=y0;return c;};
  if(RP.mode===0){const want=p.clone().addScaledVector(dir,-P.camDist*1.3).add(new THREE.Vector3(0,P.camH*0.6+P.camDist*0.18,0));const gh=S.groundAt(want.x,want.z)+2;if(want.y<gh)want.y=gh;frei(want);if(RP.neu||cam.position.distanceTo(p)>P.camDist*8+sp)cam.position.copy(want);else cam.position.lerp(want,1-Math.exp(-dt*4));if(cam.position.y<S.groundAt(cam.position.x,cam.position.z)+1.5)cam.position.y=S.groundAt(cam.position.x,cam.position.z)+1.5;cam.lookAt(p);}
  else if(RP.mode===3){const off=new THREE.Vector3(P.wingTip*0.75,P.camH*0.25,P.camDist*0.05).applyQuaternion(q);cam.position.copy(p).add(off);cam.up.set(0,1,0).applyQuaternion(q);cam.lookAt(new THREE.Vector3(0,P.camH*0.08,P.camDist*0.10).applyQuaternion(q).add(p));/* 17.14: fest am Flugzeug statt an der Flugbahn, sonst rutschte der Rumpf aus dem Bild */fov=68;}
  else if(RP.mode===5){// Kino: langsam kreisende Kamera, die mitfliegt
    const an=(RP.ang||0)+RP.t*0.13,D=P.camDist*1.05+P.wingTip*0.7;cam.position.copy(p).add(new THREE.Vector3(Math.cos(an)*D,P.camH*0.35+D*(0.12+0.16*Math.sin(RP.t*0.21)),Math.sin(an)*D));const gh=S.groundAt(cam.position.x,cam.position.z)+1.6;if(cam.position.y<gh)cam.position.y=gh;frei(cam.position);cam.lookAt(p);fov=42;}
  else if(RP.mode===6){// Fahrwerk: unter dem Rumpf, Blick nach vorne auf Räder und Piste
    const L=P.camDist*0.42,off=new THREE.Vector3(P.wingTip*0.42,-P.gearH*0.42,L).applyQuaternion(q);cam.position.copy(p).add(off);const gh=S.groundAt(cam.position.x,cam.position.z)+0.45;if(cam.position.y<gh)cam.position.y=gh;cam.lookAt(p.clone().add(new THREE.Vector3(0,-P.gearH*0.55,0).applyQuaternion(q)));fov=50;}
  else{cam.position.copy(RP.anchor);cam.lookAt(p);const d=cam.position.distanceTo(p);fov=clamp(2*Math.atan(P.wingTip*(RP.mode===4?4:3.2)/d)/DEG,6,60);}
  RP.neu=false;cam.fov=fov;cam.near=0.5;cam.updateProjectionMatrix();$('rpBar').style.width=(RP.t/dur*100)+'%';RP.p=p;RP.v=vel;RP.a=a;const mm=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`,tx=uTxt(`${mm(RP.t)} / ${mm(dur)} · ${Math.round(sp*3.6)} km/h · ${Math.round(Math.max(0,p.y-S.groundAt(p.x,p.z)-P.gearH))} m über Grund`);if(RP.tx!==tx){RP.tx=tx;$('rpInfo').textContent=tx;}
}

function finishLesson(){
  const L=G.lesson,i=LESSONS.indexOf(L),gr=G.lastTouch&&L.steps.some(s=>s.land)?G.lastTouch:null;
  if(L.exam&&gr&&gr.letter==='D'){G.done=false;return finish(false,`Landung mit Note D – für die Prüfung braucht es mindestens C. Versuch es nochmal!`);}
  G.done=true;state='result';$('hud').classList.add('hidden');$('mapov').classList.add('hidden');
  award('erster');if(L.exam)award('schein');
  const val=gr?gr.letter:'✓',ord='SABCD✓';const old=save.lessons[L.id];if(!old||ord.indexOf(val)<ord.indexOf(old))save.lessons[L.id]=val;persist();
  const next=LESSONS[i+1];
  $('resbody').innerHTML=`<div class="reshead"><div><div class="eyebrow">${L.exam?'PRÜFUNG BESTANDEN':'LEKTION ABGESCHLOSSEN'}</div><h2>${L.name}</h2><div class="sub">${L.exam?'Herzlichen Glückwunsch – du hast die Flugschule abgeschlossen! Weiter geht es in der Karriere.':next?'Nächste Lektion: '+next.name:'Alle Lektionen geschafft!'}</div></div><div class="grade">${val}</div></div>
    ${gr?`<div class="res">${gr.parts.map(p=>`<span>${p[0]}</span><div class="b"><div style="width:${p[1]/25*100}%"></div></div><span class="sub">${p[2]}</span>`).join('')}</div>`:''}
    <div class="btnrow">${next?'<button id="rNext">Nächste Lektion</button>':''}<button class="ghost" id="rAgain">Nochmal</button><button class="ghost" id="rMenu">Menü</button></div>`;
  if(next)$('rNext').onclick=()=>showLessonBrief(next.id);
  $('rAgain').onclick=()=>startFlight(G.cfg);$('rMenu').onclick=showMenu;$('result').classList.remove('hidden');
}
function showLessonBrief(id){const L=LESSONS.find(x=>x.id===id),P=PLANES[L.plane],A=AP[L.ap];
  $('brief').innerHTML=`<div class="panel brief"><div class="eyebrow">FLUGSCHULE · LEKTION ${LESSONS.indexOf(L)+1}</div><h2>${L.name}</h2><p>${L.brief}</p>
  <div class="facts"><div class="fpl" data-id="${L.plane}">${thumbImg(L.plane,'xs')}<div><span>Flugzeug</span><b>${P.name}</b></div></div><div><span>Ort</span><b>${A.name}${L.air?' · in der Luft':' · Piste '+(L.rev?A.rwyB:A.rwyA)}</b></div><div><span>Schritte</span><b>${L.steps.length}</b></div><div><span>Ergebnis</span><b>${save.lessons[L.id]||'–'}</b></div></div>
  <div class="tip"><b>So geht's:</b> Der Fluglehrer zeigt oben jeweils den nächsten Schritt. Sobald du ihn erfüllt hast, kommt automatisch der nächste.</div><div class="btnrow"><button id="bGo">Los geht's</button><button class="ghost" id="bBack">Zurück</button></div></div>`;
  $('brief').classList.remove('hidden');$('bGo').onclick=()=>startFlight({lesson:id});$('bBack').onclick=()=>$('brief').classList.add('hidden');}

// ---------- Automatische Grafikanpassung ----------
// 15.0: FPS-Anzeige und Messflug (echte Leistung auf dem eigenen Gerät statt nur Software-Grafik im Test)
const FPSM={on:false,el:null,t:0,n:0,rec:null};
function gpuName(){try{const gl=renderer.getContext(),d=gl.getExtension('WEBGL_debug_renderer_info');return d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);}catch(e){return 'unbekannt';}}
// Zeit der Grafikkarte und des Prozessors je Bild (nur wenn die Anzeige oder der Messflug läuft): zeigt, wer bremst
const GT2={ext:null,q:[],ms:0,cpu:0,t0:0,neu:0,cl:0,i:0};
function gtBegin(){if(!FPSM.on&&!FPSM.rec&&GT2.i++%3)return;const gl=renderer.getContext();if(GT2.ext===null)GT2.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')||false;if(!GT2.ext)return;
  while(GT2.q.length&&gl.getQueryParameter(GT2.q[0],gl.QUERY_RESULT_AVAILABLE)){const q=GT2.q.shift();/* 16.28: ohne GPU_DISJOINT – diese Abfrage wartet jedes Mal, bis die Grafikkarte alles abgearbeitet hat (kostete den Prozessor viele ms je Bild); Ausreisser fallen über den Median weg */const v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;if(v>0&&v<(GT2.ms?Math.max(60,GT2.ms*6):400)){GT2.ms=GT2.ms?GT2.ms*0.8+v*0.2:v;GT2.neu=v;}gl.deleteQuery(q);}
  if(GT2.q.length<4){GT2.cur=gl.createQuery();gl.beginQuery(GT2.ext.TIME_ELAPSED_EXT,GT2.cur);}}
function gtEnd(){if(GT2.cur){const gl=renderer.getContext();gl.endQuery(GT2.ext.TIME_ELAPSED_EXT);GT2.q.push(GT2.cur);GT2.cur=null;}const c=GT2.cl=performance.now()-GT2.t0;GT2.cpu=GT2.cpu?GT2.cpu*0.9+c*0.1:c;}
const gtTxt=()=>`${GT2.ms?`Grafikkarte ${GT2.ms.toFixed(0)} ms · `:''}Prozessor ${GT2.cpu.toFixed(0)} ms`;
function fpsTick(raw){if(FPSM.rec)FPSM.rec.push(raw);if(!FPSM.on)return;FPSM.t+=raw;FPSM.n++;if(FPSM.t<0.5)return;
  if(!FPSM.el){FPSM.el=document.createElement('div');FPSM.el.style.cssText='position:fixed;left:8px;top:8px;z-index:99;padding:4px 8px;border-radius:6px;background:rgba(10,14,22,.72);color:#9fe6a8;font:600 12px/1.3 ui-monospace,Menlo,monospace;pointer-events:none;white-space:normal';document.body.appendChild(FPSM.el);ANO.fps=FPSM.el;}
  const f=FPSM.n/FPSM.t,I={calls:GT2.calls|0,triangles:GT2.tri||0};FPSM.el.textContent=`${f.toFixed(0)} FPS · ${I.calls} Draw Calls · ${(I.triangles/1e6).toFixed(2)} Mio △ · Stufe ${LEI.stufe} · Welt ${BILD.pr.toFixed(2)} / Bild ${renderer.getPixelRatio().toFixed(2)} · ${gtTxt()}`;FPSM.t=0;FPSM.n=0;}
function fpsToggle(v){FPSM.on=v==null?!FPSM.on:!!v;save.settings.fps=FPSM.on;persist();if(FPSM.el)FPSM.el.style.display=FPSM.on?'':'none';const b=$('sFps');if(b)b.classList.toggle('sel',FPSM.on);}
// 15.39 (Punkt 11): am Schluss des Messflugs jeden Teil der Szene kurz weglassen – zeigt auf Luis' Gerät, was wirklich bremst
async function messTeile(){const X=world.extras||{},W=ms=>new Promise(r=>setTimeout(r,ms)),out=[];
  const mess=async()=>{await W(500);FPSM.rec=[];GT2.ms=0;await W(1500);const a=FPSM.rec.filter(x=>x>0&&x<1).sort((p,q)=>p-q);return a.length?[a[a.length>>1]*1000,GT2.ms]:[0,0];};
  const weg=L=>()=>{const S0=[];for(const o of L())o&&o.traverse(q=>{S0.push([q,q.layers.mask]);q.layers.mask=0;});return()=>S0.forEach(([q,m])=>{q.layers.mask=m;});};
  const nm=n=>scene.children.filter(o=>o.name===n),hv=world.heavy||[];
  const P=[['Bäume',weg(()=>nm('baeume'))],['Häuser',weg(()=>[...hv.filter(o=>o.name!=='baeume'),...scene.children.filter(o=>o.isInstancedMesh)])],['Flughäfen',weg(()=>scene.children.filter(o=>o.isGroup&&o.userData.c))],['Wolken',weg(()=>env.clouds?[env.clouds]:[])],['Wasser',weg(()=>[world.water,X.reflector])],
    ['Gelände-Feinheiten',()=>{const v=world.uEco.value;world.uEco.value=1;return()=>{world.uEco.value=v;};}],['Nachbearbeitung',()=>{const b=BILD.bloom,v=b&&b.enabled;if(b)b.enabled=false;return()=>{if(b)b.enabled=v;};}],['halbe Auflösung',()=>{const v=BILD.pr;BILD.setPr(v*0.7);return()=>BILD.setPr(v);}]];
  const f=([a,g])=>`${a.toFixed(1)}${g?` (GPU ${g.toFixed(1)})`:''}`,b0=await mess();out.push(`  alles an: ${f(b0)}`);
  for(const [n,fn] of P){let z=null;try{z=fn();const m=await mess();out.push(`  ${n}: ${f(m)}`);}catch(e){out.push(`  ${n}: –`);}if(z)z();}
  return out;}
function messflug(){if(FPSM.rec)return;const st=()=>{FPSM.rec=[];const lv0=LEI.stufe;window.__noPerf=true;const t0=performance.now();toast('Messflug läuft – rund 65 Sekunden nichts drücken …',4000);
  setTimeout(async()=>{const r=FPSM.rec.filter(x=>x>0&&x<1),teile=await messTeile();FPSM.rec=null;window.__noPerf=false;if(!r.length)return;const fps=r.map(x=>1/x).sort((a,b)=>a-b),avg=r.length/r.reduce((a,b)=>a+b,0),low=fps[Math.floor(fps.length*0.01)],I={calls:GT2.calls|0,triangles:GT2.tri||0};
    const txt=[`Swiss Sky Messflug ${new Date().toLocaleString('de-CH')}`,`Gerät: ${navigator.userAgent.replace(/^Mozilla\/5\.0 /,'')}`,`Grafik: ${gpuName()}`,`Fenster: ${innerWidth}×${innerHeight} · Pixelverhältnis Welt ${BILD.pr.toFixed(2)}, Bild ${renderer.getPixelRatio().toFixed(2)} (Gerät ${(devicePixelRatio||1).toFixed(2)})`,
      `Qualität: ${save.settings.quality||'auto'} · Sparmodus ${LOWMEM?'an':'aus'} · Stufe vorher ${lv0}`,`Bilder/s: Mittel ${avg.toFixed(1)} · 1 % tief ${low.toFixed(1)} · Minimum ${fps[0].toFixed(1)} · ${r.length} Bilder in ${((performance.now()-t0)/1000).toFixed(0)} s`,`Draw Calls ${I.calls} · Dreiecke ${(I.triangles/1e6).toFixed(2)} Mio`,gtTxt()+' je Bild','Ohne … (ms je Bild):',...teile].join('\n');
    bericht('Messflug fertig',txt);},45000);};
  if(state!=='fly'){startFlight({plane:'l32n',ap:'ZRH16',air:true,rev:false,hour:13,weather:'clear'});setTimeout(st,5000);}else st();}
function bericht(titel,txt){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;background:rgba(5,8,14,.6)';
    d.innerHTML=`<div style="background:#101826;color:#e8edf5;border-radius:14px;padding:20px 22px;max-width:640px;width:92%;font:14px/1.45 Inter,system-ui,sans-serif"><b style="font-size:18px">${titel}</b><textarea readonly style="width:100%;height:170px;margin:12px 0;background:#0a0f18;color:#cfe;border:1px solid #2a3446;border-radius:8px;padding:8px;font:12px ui-monospace,monospace">${txt}</textarea><div style="display:flex;gap:8px"><button class="primary" id="mfCopy">Kopieren</button><button class="ghost" id="mfClose">Schliessen</button></div></div>`;
    document.body.appendChild(d);const ta=d.querySelector('textarea');d.querySelector('#mfCopy').onclick=()=>{ta.select();try{navigator.clipboard.writeText(txt).catch(()=>document.execCommand('copy'));}catch(e){document.execCommand('copy');}toast('Kopiert – einfach an Claude schicken',2500);};d.querySelector('#mfClose').onclick=()=>d.remove();}
window.__messflug=messflug;
{const a=$('sFps'),b=$('sMess');if(a){a.onclick=()=>fpsToggle();a.classList.toggle('sel',!!save.settings.fps);}{const c=$('sBer');if(c)c.onclick=()=>{const t=RU.letzter();if(t)bericht('Bericht vom letzten Flug',t);else toast('Noch kein Flug aufgezeichnet – zuerst eine Minute fliegen',3000);};}if(b)b.onclick=()=>{document.querySelectorAll('.overlay.show,.panel.show').forEach(e=>e.classList.remove('show'));messflug();};
 if(save.settings.fps||/[?&]fps\b/.test(location.search))setTimeout(()=>fpsToggle(true),500);}
const prBase=()=>zeitAn()?prWelt():Math.min(window.devicePixelRatio||1,Q.pr);
const LEI=createLeistung({zeit:zeitAn,BILD,FERN,renderer,LOWMEM,HANDY,gpu:GPU,prBase,Q,world:()=>world,env:()=>env,save:()=>save,state:()=>state,toast:(...a)=>toast(...a),laedt:()=>!window.__lateDone});
// 17.28 (10): bei wenigen Bildern pro Sekunde einmal fragen, ob flüssiger eingestellt werden soll; nicht beim Starten und Landen
const TEMPO=createTempo({st:()=>save.settings,persist,neu:()=>{if(env)buildComposer();renderSettings();},toast:(...a)=>toast(...a),laeuft:()=>state==='fly'&&!!G&&!!G.F&&!G.F.crashed&&!LOWMEM&&!MOBILE&&!window.__noPerf&&!FILM.an(),laedt:()=>!window.__lateDone,voll:()=>{const F=G.F;return !F.onGround&&F.pos.y-S.groundAt(F.pos.x,F.pos.z)<450||F.onGround&&F.vel&&F.vel.length()>12;}});
// ---------- Controller ----------
setTimeout(()=>{pad.maps=save.settings.joy||(save.settings.joy={});pad.onMap=persist;},0);const PADFLY={[BTN.O]:'KeyG',[BTN.SQ]:'KeyF',[BTN.TRI]:'KeyV',[BTN.UP]:'KeyM',[BTN.DOWN]:'Space',[BTN.LEFT]:'KeyU',[BTN.RIGHT]:'KeyH',[BTN.R3]:'KeyC',[BTN.L3]:'KeyT',[BTN.CREATE]:'KeyL',[BTN.PAD]:'KeyM',[BTN.OPTIONS]:'KeyP'};
function padTick(dt){pad.poll(dt);if(!pad.connected)return;if(state==='photo'){PH.yaw-=pad.rx*dt*1.6+pad.lx*dt*1.6;PH.pit=clamp(PH.pit+(pad.ry+pad.ly)*dt*1.2,-0.35,1.45);PH.dist=clamp(PH.dist*(1+(pad.l2-pad.r2)*dt*1.5),4,600);}
  if(pad.learn){if(pad.learnTick())renderSettings();return;}
  if(state!=='fly'&&state!=='replay'&&state!=='load'&&state!=='photo'&&state!=='map')nav.sync();
  if(state==='map')mapPad(dt);
  const E=pad.edges.slice();if(pad.stickDir!=null&&state!=='fly'&&state!=='replay'&&state!=='map')E.push(pad.stickDir);
  for(const b of E){
    if(state==='fly'){const c=(pad.map&&pad.map.btn&&pad.map.btn[b])||(pad.map&&pad.map.on?null:PADFLY[b]);if(c){audio.init();keyAction(c);}continue;}
    if(state==='map'){if(b===BTN.O||b===BTN.UP||b===BTN.PAD||b===BTN.OPTIONS)toggleMap();else if(b===BTN.X){if(MV.cur&&!apprAuto(MV.cur.x,MV.cur.z))setWp(MV.cur.x,MV.cur.z);}else if(b===BTN.SQ){clearWp();clearAppr();}else if(b===BTN.TRI)mapCenter();else if(b===BTN.R1)mapZoom(1.5);else if(b===BTN.L1)mapZoom(1/1.5);continue;}
    if(state==='photo'){if(!$('phOv').classList.contains('hidden')){if(b===BTN.X||b===BTN.O)$('phOv').classList.add('hidden');continue;}if(b===BTN.X)photoKey('Enter');else if(b===BTN.O||b===BTN.OPTIONS)photoKey('Escape');else if(b===BTN.SQ)photoKey('KeyF');else if(b===BTN.TRI)photoKey('KeyH');continue;}
    if(state==='replay'){if(b===BTN.X||b===BTN.R3){RP.next=true;RP.lock=true;}else if(b===BTN.O||b===BTN.OPTIONS)endReplay();else if(b===BTN.R1)rpSpeed(1);else if(b===BTN.L1)rpSpeed(-1);else if(b===BTN.LEFT)rpSeek(-5);else if(b===BTN.RIGHT)rpSeek(5);else if(b===BTN.TRI){RP.lock=!RP.lock;rpLbl();}else if(b===BTN.SQ)rpPause();else if(b===BTN.UP)$('replay').classList.toggle('mini');else if(b===BTN.DOWN)rpGo(rpLand());continue;}
    if(state==='load')continue;
    audio.init();nav.sync();
    if(b===BTN.UP)nav.move('u');else if(b===BTN.DOWN)nav.move('d');else if(b===BTN.LEFT)nav.move('l');else if(b===BTN.RIGHT)nav.move('r');
    else if(b===BTN.X)nav.press();
    else if(b===BTN.L1)nav.tab(-1);else if(b===BTN.R1)nav.tab(1);
    else if(boardOn()&&(b===BTN.O||b===BTN.OPTIONS))$('boardX').onclick();
    else if(b===BTN.O){if(!$('brief').classList.contains('hidden')){$('brief').classList.add('hidden');nav.clear();}else if(state==='pause')togglePause();}
    else if(b===BTN.OPTIONS&&state==='pause')togglePause();
  }
}

// ---------- Hauptschleife ----------
let last=performance.now(),T=0,fpsA=0;
// Sicherung: wirft ein Teilsystem einen Fehler, läuft das Bild weiter (Fehler einmal melden statt einfrieren)
const OOPS=new Set();
// Zeitmessung je Bereich (nur mit window.__prof, für Tests): window.__PF = {Bereich:{n,s,m}}
const PF=window.__PF={};
// 16.33 (Punkt 10): Fahrtenschreiber für Ruckler
const geraet=()=>[`Gerät: ${navigator.userAgent.replace(/^Mozilla\/5\.0 /,'')}`,`Grafik: ${gpuName()}`,`Fenster: ${innerWidth}×${innerHeight} · Pixelverhältnis Welt ${BILD?BILD.pr.toFixed(2):'?'} · Qualität ${save.settings.quality||'auto'} · Sparmodus ${LOWMEM?'an':'aus'} · Kanten ${zeitAn()?'zeitlich':'vierfach'} (${save.settings.kante||'auto'}) · Automatik ${save.settings.autog} · Stufen: ${LEI.liste().join(', ')||'keine'} · ${renderer.info&&GT2.calls|0} Aufrufe`];
const RU=createRuckler({kopf:geraet,kamera:()=>G?G.cam:0,ort:()=>{const F=G&&G.F;if(!F)return'';const A=nearestAP(F.pos);return`${A?`${A.name} ${(Math.hypot(A.x-F.pos.x,A.z-F.pos.z)/1000).toFixed(0)} km`:''}, ${Math.round(F.pos.y)} m, ${Math.round(F.vel.length()*3.6)} km/h, Kamera ${G.cam}`;}});
function pf(t,f){const a=performance.now(),r=f(),d=performance.now()-a;RU.teil(t,d);if(!window.__prof)return r;const e=PF[t]||(PF[t]={n:0,s:0,m:0});e.n++;e.s+=d;if(d>e.m)e.m=d;return r;}
function safe(tag,fn){try{pf(tag,fn);}catch(e){if(!OOPS.has(tag)){OOPS.add(tag);console.error('Fehler in '+tag,e);try{toast('Interner Fehler ('+tag+') – Spiel läuft weiter. Bitte Screenshot an Claude: '+String(e&&e.message||e).slice(0,80),7000);}catch(_){}}}}
const RUHIG={menu:1,pause:1,jobs:1,result:1};let ruhT=0,mapN=0;
function loop(now){
  requestAnimationFrame(loop);bildNeu();GT2.t0=performance.now();{const I=renderer.info.render;GT2.calls=I.calls;GT2.tri=I.triangles;}renderer.info.reset();let raw=(now-last)/1000,dt=Math.min(0.05,raw);last=now;T+=dt;
  if(!env)return;
  if(deskOn){LEI.pause(2);return;}
  // 16.35 (Punkt 71): am Handy liegt hinter dem Menü ein Bild – die 3D-Welt wird erst im Flug gezeichnet (spart Speicher, Akku und Wartezeit beim Tippen)
  if(HANDY&&state==='menu'){LEI.pause(2);padTick(dt);thumbTick();/* 17.5: Bilder eigener Lackierungen – vorher drehte sich dort am Handy endlos der Ladekreis */audio.update({silent:true});return;}
  // 16.22: Menü und Pause brauchen keine 60 Bilder – Laptop-Grafik und Akku schonen (warme Laptops drosseln sonst genau im Flug); ist ein Bild sehr teuer, nur zwei je Sekunde, damit die Knöpfe sofort reagieren
  if(RUHIG[state]&&!ANL.an&&!FPSM.rec&&!window.__noPerf){ruhT+=raw;const teuer=Math.max(GT2.cl,GT2.ms),soll=teuer>150?0.5:teuer>60?0.12:state==='menu'?(IGPU?1/30:0):IGPU?1/15:1/30;if(ruhT<soll-0.004){padTick(dt);return;}raw=ruhT;ruhT=0;dt=Math.min(0.1,raw);LEI.bild(teuer/1000,GT2.neu,GT2.cl);}
  else LEI.bild(raw,GT2.neu,GT2.cl);RU.bild(raw,state==='fly'&&!FPSM.rec,GT2.ms,!window.__lateDone,G?G.t:0);TEMPO.bild(raw,GT2.ms,GT2.cl);GT2.neu=0;fpsTick(raw);padTick(dt);thumbTick();if((T*4|0)!==TOUCH.tk){TOUCH.tk=T*4|0;touchSync();}if(TOUCH.on&&G&&G.F){const f=$('tThrFill');if(f)f.style.height=(G.F.thr*100)+'%';HY.tick(G);}if(groundT&&state!=='pause'&&state!=='photo')groundT.update(dt,cam.position,env.night>0.35);
  if(G&&state==='photo'){photoTick(dt);env.gy=S.groundAt(cam.position.x,cam.position.z);env.update(G.model.position,cam,P_shadow(G.P));audio.update({silent:true});}
  else if(G&&state==='replay'){replayTick(dt);wx.updateRain(dt,cam);env.agl=null;env.gy=S.groundAt(cam.position.x,cam.position.z);env.update(G.model.position,cam,P_shadow(G.P));const a=RP.a;if(a&&!RP.pause&&RP.speed>=0.5&&RP.speed<=2)audio.update({kind:G.P.heli?'heli':G.P.glider?'none':sndKind(),rpm:G.P.heli?1:0.25+0.75*a[9],speed:RP.v.length()*(RP.mode===3||RP.mode===6?1:0.35),id:G.P.id,...camSound({pos:RP.p,vel:RP.v},RP.mode),roll:RP.mode===6?a[10]:0,heavy:G.P.mass>4000,rev:!!(a[14]&2),inside:false,stall:false,gearMove:false,gearDrag:0,ab:!!G.P.ab&&a[9]>0.955});else audio.update({silent:true});}
  else if(G&&(state==='fly'||state==='map'||state==='result'||state==='pause'||state==='jobs')){
    const F=G.F;
    if(state==='fly'||state==='map'){if(G.warp>1){const F=G.F,agl=F.pos.y-S.groundAt(F.pos.x,F.pos.z);if(F.onGround||F.crashed||agl<300||F.stalled||G.lesson){setWarp(1,agl<300&&!F.crashed?'Zeitraffer aus – unter 300 m über Grund':'Zeitraffer aus');}}
      pf('Physik',()=>step(dt*(G.warp||1)));if(env.weather==='storm')lightning(dt);}
    G.model.position.copy(F.pos);G.model.quaternion.copy(F.q);if(!F.P.heli){const h=F.pos.y-F.P.gearH-S.groundAt(F.pos.x,F.pos.z);if(h<1.5)G.model.position.y+=0.055*(1-Math.max(0,h)/1.5);}/* 16.42 (Punkt 106): Pistenbelag und Markierung liegen 3–6 cm über dem Boden – die Räder standen darin */
    const Vg=F.onGround?F.vel.length():0;const GT=gearTick(F,state==='fly'||state==='map'?dt:0,Vg);
    animateModel(G.model,{schoepf:G.P.amphib&&!G.tank&&!F.crashed&&F.gearPos<=.1&&S.isLake(F.pos.x,F.pos.z)&&F.pos.y-S.waterLevel(F.pos.x,F.pos.z)<25,onGround:!!F.onGround,nws:F.onGround?Math.max(-1,Math.min(1,(F.rud||0)+(F.ail||0)*0.4))/(1+Vg/12):0,susp:F.susp?F.susp.y:0,h:F.ct&&!F.water&&!F.crashed&&F.gearPos>0.98?F.pos.y-S.heightAt(F.pos.x,F.pos.z):null,q:G.model.quaternion,pitch:F.gearPos>0.98?Math.max(0,Math.min(0.25,Math.asin(Math.max(-1,Math.min(1,new THREE.Vector3(0,0,-1).applyQuaternion(F.q).y))))):0,flapPos:F.flapPos,ail:F.ail,elev:F.elev,rud:F.rud,gearPos:F.gearPos,rpm:F.crashed?0:F.P.heli?F.rotor:F.cold&&!F.cold.ok?F.eng*3:0.2+0.8*F.eng,groundSpeed:GT.spin,innen:G.cam===1,brakeGlow:GT.glow,taxiLight:(env.night>0.2||!!F.onGround)&&F.gearPos>0.9,landingLight:env.night>0.2&&F.gearPos>0.5&&!(F.onGround&&(G.atGate||G.push||G.parked||F.cold&&!F.cold.ok||G.standStart&&F.thr<.06&&Math.hypot(G.standStart.x-F.pos.x,G.standStart.z-F.pos.z)<26))/* 17.35: am Standplatz ist der Scheinwerfer aus, sonst stand ein heller Kegel vor der Nase */,night:env.night,spoiler:!!F.spoiler,airbrake:!!F.airbrake&&!F.onGround,rev:!!F.reversing,thr:F.crashed?0:F.eng,mach:F.mach||0},T,state==='fly'||state==='map'?dt:0);
    if(LAGE.an(F,S,state==='fly'||state==='map'?dt:0)){const y=G.model.position.y-LAGE.y0;G.model.position.copy(F.pos);G.model.position.y+=y;G.model.quaternion.copy(F.q);}/* 17.39 (239): auf geneigtem Boden stehen alle Räder auf */
    if(G.deadProp!=null){const pr=G.model.userData.parts.props[G.deadProp];if(pr){pr.bl.visible=true;pr.disc.visible=false;pr.g.rotation.z+=(state==='fly'?dt:0)*(F.onGround?0:1.2);}}
    const pl=G.model.userData.parts.lights;if(pl){pl.u.uScale.value=glowU.uScale.value;pl.u.uFogD.value=glowU.uFogD.value;pl.u.uI.value=lichtPos(env.night);}
    biege(F,state==='fly'||state==='map'?dt:0,G);puffTick(state==='fly'||state==='map'?dt:0);vaporTick(state==='fly'||state==='map'?dt:0);
    for(const f of G.fx){f.t+=dt;f.m.scale.setScalar(1+f.t*9);f.m.material.opacity=Math.max(0,1-f.t*0.8);f.sm.scale.setScalar(1+f.t*6);f.sm.position.y+=dt*6;f.sm.material.opacity=Math.max(0,0.8-f.t*0.12);}
    // Abwurf-Vorhersage
    const o=G.obj[G.oi];if(o&&o.type==='drop'&&!F.onGround&&G.crates>0){const p=F.pos.clone().add(new THREE.Vector3(0,-F.P.bellyH-1.5,0)),v=F.vel.clone();let t=0;for(let i=0;i<400;i++){crateStep(p,v,t,0.1);t+=0.1;const gh=S.groundAt(p.x,p.z);if(p.y<=gh+0.5){p.y=gh+1.5;break;}}G.pred.position.copy(p);G.pred.visible=true;}else G.pred.visible=false;
    G.obj.forEach((x,i)=>{if(x.type==='ring'&&x.mesh&&i===G.oi)x.mesh.rotation.z+=dt*0.5;});ringFx(state==='fly'?dt:0);
    updateCam(dt);wx.updateRain(dt,cam);
    if(F.stalled&&!F.onGround&&state==='fly'&&(T%0.6)<dt)pad.rumble(0.15,0.35,120);
    if(state!=='result')pf('HUD',()=>updateHUD(dt));{const n=Math.round(env.night*10)/10;if(G.hudN!==n){G.hudN=n;const h=$('hud');h.style.setProperty('--hn',(1-0.22*n).toFixed(2));h.classList.toggle('nachtd',n>0.05);/* 16.28: Filter nur auf den Anzeigen, nicht auf der ganzen Bildfläche */}}
    env.eco=world.uEco.value>0.5;
    // 15.42: das eigene Flugzeug zuerst zeichnen – der Boden dahinter wird dann nicht berechnet
    if(!G.model.userData.vorne){G.model.userData.vorne=true;G.model.traverse(o=>{const m=o.material;if(o.isMesh&&m&&!Array.isArray(m)&&!m.transparent&&m.depthWrite&&!o.renderOrder)o.renderOrder=-30;});}
    env.gy=S.groundAt(cam.position.x,cam.position.z);pf('Umgebung',()=>env.update(F.pos,cam,P_shadow(G.P)));flareTick(!(BILD.sonne&&BILD.sonne(env.sunDir,env.sun.color,env.elev>-1?1:0,G.cam===1&&F?1:0)));
    audio.update({silent:state!=='fly'&&state!=='map'||F.crashed,kind:G.P.heli?'heli':G.P.glider||(F.cold&&!F.cold.ok&&F.eng<0.004)?'none':sndKind(),rpm:G.P.heli?F.rotor*(0.6+0.4*F.eng):F.cold&&!F.cold.ok?F.eng*4:0.25+0.75*F.eng,speed:F.vel.length(),id:G.P.id,...camSound(F),roll:F.onGround&&!F.crashed?F.vel.length():0,heavy:G.P.mass>4000,rev:!!F.reversing,flapMove:Math.abs((F.flapPos??0)-(G.fpL??0))>1e-4&&((G.fpL=F.flapPos),true),inside:G.cam===1||G.cam===5,stall:F.stalled&&!F.onGround,gearMove:GT.move,gearDrag:F.P.fixedGear?0:F.gearPos,ab:!!F.P.ab&&F.eng>0.955,fenster:G.cam===5?1:0,rot:F.rotor,last:G.P.heli?clamp((F.thrust||0)/((F.m||G.P.mass)*9.81*1.25)-0.35,0,1):0,bvi:F.ruettel||0,fw:F.P.fixedGear?0.6:F.gearPos,brems:!!F.airbrake,spo:F.spoiler||(F.airbrake?1:0),kl:F.flapPos||0,starr:!!F.P.fixedGear,kalt:!!(F.cold&&!F.cold.ok),gras:F.onGround&&!WF.runwayAt(F.pos.x,F.pos.z)&&!WF.airportZone(F.pos.x,F.pos.z),schlepp:!!(F.tow&&F.tow.winch)});
    fremdTon(state==='fly'?dt:0);
  }else if(state==='menu'){GFX.hideFlare();if(BILD.sonne)BILD.sonne(env.sunDir,env.sun.color,0,0);menuCam(T);env.update(cam.position.clone().add(new THREE.Vector3(0,-60,0)),cam,120);audio.update({silent:true});}
  if(traffic&&state!=='load')safe('Verkehr',()=>{traffic.clock=G&&state!=='menu'?simClock():null;traffic.claim=G&&state!=='menu'&&atc.on&&atc.clrLdg&&atc.ldgAP&&!G.F.onGround?atc.ldgAP.icao:null;traffic.update(state==='pause'?0:dt,G&&state!=='menu'?G.F:null,T,env.night,{s:glowU.uScale.value,f:glowU.uFogD.value},cam.position);});
  if(attr&&state!=='load')safe('Attraktionen',()=>attr.update(state==='pause'?0:dt,T,cam,env.night,glowU.uScale.value,wx.wind));

  safe('Funk',()=>ctxUpdate(performance.now()/1000));safe('Anordnen',()=>ANO.tick(performance.now()/1000));if(window.__dbgCam)cam.position.set(window.__dbgCam[0],window.__dbgCam[1],window.__dbgCam[2]);/* Testkamera auch für Nachladen und Detailstufen */if(G&&G.quell)G.quell.userData.sortiere(cam.position);world.lineT=T;FB.reset(raw);world.lineNight=env.night;safe('Gelände',()=>world.updateTrees(cam.position));{const agl=cam.position.y-S.groundAt(cam.position.x,cam.position.z);world.treeLod(agl,cam.position);if(world.dorfTick)safe('Dorf',()=>world.dorfTick(agl,cam.position));tileVis(cam.position);tinyCull(scene,cam,world.terrain,G&&G.model,BILD.hoehe());if(orthoUp)safe('Luftbild',()=>orthoUp(cam.position,agl));if(streamUp)safe('Luftbild-Stream',()=>streamUp.update(cam.position,agl));}
  safe('Tallicht',()=>{const p=cam.position;if(T-talT>1||T<talT){talT=T;const q=[];for(let i=0;i<16;i++){const r=i%2?1400:3200,a=i*0.3927;q.push(S.groundAt(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r));}q.sort((a,b)=>a-b);talY=q[2];}env.licht32(G?G.hour:20,talY);});
  safe('Flugplätze',()=>{airports.update(G&&G.cam!==1?G.F.pos:cam.position,T,glowU.uScale.value,glowU.uFogD.value);});
  cityU.uI.value=env.night*2.1;for(const g of CITYG)g.visible=env.night>0.02;/* am Tag gar nicht erst zeichnen */if(helipads){helipads.setNight(env.night);if(G&&G.F)helipads.update(G.F.pos,1/30);}cityU.uScale.value=glowU.uScale.value;cityU.uFogD.value=glowU.uFogD.value;
  world.waterTex.offset.x=T*0.006;world.waterTex.offset.y=T*0.004;
  nightU.value=env.night;litU.value=litFrac(G&&G.hour!=null?G.hour:20);
  FX.update(now/1000,dt,G&&G.F?WF.wind:null,BILD.hoehe());
  if((fxChimT-=dt)<0){fxChimT=2.5;FX.chimneys(world&&world.season==='winter'&&world.osmHouses?world.osmHouses.chimneys(cam.position,LOWMEM?80:220,1600):[]);}
  world.windS=wx.cfg.spd||0;setClockTime(G&&G.hour!=null?G.hour:12,env.night);airports.setNight(env.night);if(!FLU&&S&&VF.fertig)FLU=createFlutlicht({scene,S,AIRPORTS,mehr:PK.PARKED.filter(q=>q.A&&!q.weg&&!q.m.userData.bunker).map(q=>({ic:q.A.icao,x:q.m.position.x,z:q.m.position.z,k:!AIRLINER[q.id]}))});env.vorfeld=FLU?FLU.tick(env.night,cam.position):0;world.water.material.envMapIntensity=1.15*(1-0.8*env.night);const X=world.extras;if(X){X.windSpd=wx.cfg.spd;if(X.updateWater)X.updateWater(cam,T,env);X.updateBoats(dt,T,cam.position,wx.cfg.spd);}
  hochkant();drehTick();if(MOBILE&&state==='fly'&&G&&(T-(G.stT||-9)>5)){G.stT=T;const A=nearestAP(G.F.pos);stelle(`${CK3.lad||CK3.cur&&G.cam===1?'Cockpit 3D – ':''}Flug ${Math.round(G.t)} s – ${G.P.name}${A?' bei '+A.name:''}, Kamera ${G.cam}${window.__lateDone?'':', Häuser laden noch'}`);}
  if(window.__camHold){const h=window.__camHold;cam.position.set(h[0],h[1],h[2]);cam.up.set(0,1,0);cam.lookAt(h[3],h[4],h[5]);cam.fov=h[6]||50;cam.near=1;cam.updateProjectionMatrix();}
  if(window.__dbgCam){const d=window.__dbgCam;cam.position.set(d[0],d[1],d[2]);cam.up.set(0,1,0);cam.lookAt(d[3],d[4],d[5]);cam.fov=d[6]||50;cam.near=0.5;cam.updateProjectionMatrix();}// Testkamera (nur für Bild-Tests)
  safe('Abgestellt',()=>{PK.tick(cam);VF.tick(cam);});safe('Flugzeugbilder',()=>{FLUG.nacht(Math.min(1,env.night*1.4));FLUG.pflege();});safe('Mitflieger',()=>MP.tick(dt||0.016,T));if(MOBILE&&state==='fly')gutLauf(Math.min(dt||0,.2));safe('Scheinwerfer',landLight);safe('Cockpit 3D',()=>{RBD.tick(dt,T);CK3.tick(state==='fly'?dt*(G?G.warp||1:1):0,T);});safe('Cockpit-Ebene',ckSync);safe('Cockpit-Schatten',()=>CK3.vorBild(renderer));
  safe('Spiegel',()=>{if(!SPI)SPI=createSpiegel(renderer,scene,{breite:()=>innerWidth*renderer.getPixelRatio()});const F=G&&G.F,reg=G?wx.snow?0:wx.rain>0||G.liveWet?1:0:0,ap=F&&(reg||SPI.nass>0)?nearestAP(F.pos):null,nah=ap&&Math.hypot(cam.position.x-ap.x,cam.position.z-ap.z)<(ap.len||1500)/2+2600,neu=G!==SPG;SPG=G;
    SPI.tick(state==='pause'?0:dt||0.016,cam,nah?ap.elev+0.05:null,reg,Q.shadows&&!LOWMEM,env,!!wx.snow,F?WF.wind:null,neu);});
  safe('Wächten',()=>{if(!WAE)WAE=createWaechten({scene,terrain:()=>S,saison:()=>G?G.season||'summer':'summer'});WAE.tick(cam,LOWMEM?.6:1.2);});
  safe('Gras',()=>{const p=cam.position;if(!GRAS){GRAS=createGras(scene,S,{budget:()=>FB.left()>1.2,belegt:(x,z)=>{for(const A of grasAP){const l=toLocal(A,x,z);if(Math.abs(l.across)<A.w/2+(A.small?1.5:5)&&Math.abs(l.along)<A.len/2+(A.small?6:42))return true;if(airports.osm.paved(A.icao,x,z,-2.2,8)||airports.flach(A,l.along,l.across))return true;if(FLU&&FLU.orte.some(o=>Math.abs(o[0]-x)<48&&Math.abs(o[1]-z)<48))return true;const N=airports.osm.nets[A.icao];if(N&&N.stands&&N.stands.length>12&&N.stands.some(s=>Math.abs(s.x-x)<42&&Math.abs(s.z-z)<42))return true;}return S.isLake(x,z)||world.wetAt(x,z)||world.strasseBei&&world.strasseBei(x,z)||orthoPaved(x,z,12)===1||world.hitHaus(x,z,S.heightAt(x,z)+1,1.2);}});}
    const agl=p.y-S.groundAt(p.x,p.z),W0=world.season==='winter'&&world.schneeBei(p.y-agl)||wx.snow;if(agl<40&&(T-grasT>1.5||T<grasT||Math.hypot(p.x-grasO[0],p.z-grasO[1])>150)){grasT=T;grasO[0]=p.x;grasO[1]=p.z;const L=AIRPORTS.filter(A=>Math.hypot(A.x-p.x,A.z-p.z)<A.len/2+900);if(L.length!==grasAP.length||L.some((A,i)=>A!==grasAP[i])){grasAP=L;GRAS.aus();}}/* 16.29: nach einem Sprung sofort neu – sonst wuchs beim Start eines Flugs Gras auf der Piste */
    GRAS.tick(p,agl,wx.cfg.spd||0,T,!W0&&!LOWMEM&&!MOBILE&&(Q.treeCards||0)>0&&state!=='menu',Q.treeCards>=260?58:Q.treeCards>=200?48:34);
    // Schneewälle an den geräumten Pisten (Winter)
    const A=W0&&G&&G.F?nearestAP(G.F.pos):null,ic=A&&Math.hypot(A.x-p.x,A.z-p.z)<A.len/2+5000?A.icao:null;if(ic!==wallIC){wallIC=ic;for(const m of WALL){scene.remove(m);m.geometry.dispose();}WALL.length=0;if(ic)for(const B of AIRPORTS)if(B.icao===ic){const m=new THREE.Mesh(schneewall(B,fromLocal,(x,z)=>S.heightAt(x,z),(x,z)=>airports.osm.paved(ic,x,z,2)||AIRPORTS.some(C=>{if(C===B||C.icao!==ic)return false;const l=toLocal(C,x,z);return Math.abs(l.across)<C.w/2+8&&Math.abs(l.along)<C.len/2+60;})),wallM);m.receiveShadow=true;m.userData.noAO=1;scene.add(m);WALL.push(m);}}});
  if(G&&state==='fly'&&G.front)safe('Front',()=>G.front.tick(dt*(G.warp||1)));
  // 17.2 (Punkt 88): in der Wolke – Fetzen, Tropfen auf der Scheibe, Rütteln
  safe('Wolke',()=>{const h=env&&env.h3,an=h&&h.hier&&G&&state!=='menu';if(!FETZ){if(!an)return;FETZ=createFetzen(scene);}if((wkT-=dt)<0){wkT=.12;wkD=an?h.hier(cam.position):0;}wx.wolke=wkD;if(G)G.inWk=wkD;FETZ.tick(dt||.016,cam,state==='pause'?0:wkD,an&&h.wolkenFarbe?h.wolkenFarbe(WKF):null);});
  // 17.2 (Punkt 91): Licht vom Boden, weicher Schatten unter dem Flugzeug, Anpassung des Auges
  safe('Bodenlicht',()=>{if(!env||!S||!world)return;if((bT-=dt)<0){bT=.35;const q=G&&G.F&&state!=='menu'?G.F.pos:cam.position,h=bHoch=q.y-S.groundAt(q.x,q.z);bStadt=env.night>.05?stadtRings(world,q.x,q.z,h):0;bArt=h>2600?'gras':bodenArt(S,world,q.x,q.z,!!(G&&G.F&&G.F.onGround&&!G.F.water));}bodenLicht(env,bArt,dt,bHoch);env.stadt=(env.stadt||0)+((bStadt||0)-(env.stadt||0))*Math.min(1,dt*.9);
    // 17.3: Logolicht am Seitenleitwerk (Linienflugzeuge, nachts)
    {const an=G&&G.F&&G.model&&AIRLINER[G.P.id]&&env.night>.05&&!(G.F.cold&&!G.F.cold.av),z=an?env.night*.85:0;NASS.uLg.value+=(z-NASS.uLg.value)*Math.min(1,dt*3);if(an){const A=AIRLINER[G.P.id],b=G.model.children[0],c=G.cshadow&&G.cshadow.userData.box;NASS.uLgM.value.copy(b.matrixWorld).invert();if(c)NASS.uLgB.value.set(c.max.z-b.position.z-A.L*.245,A.R*(A.sy||1)*.98,c.max.y-b.position.y,.75);}}
    {const r=G&&G.F&&!wx.snow&&!(CK3.aktiv&&CK3.aktiv(G))?Math.max(wx.rain||0,wkD*.5):0,n=NASS.uNs;n.value+=(Math.min(1,r*1.3)-n.value)*Math.min(1,dt*(r>n.value?.5:.035));if(n.value<.004)n.value=0;NASS.uNt.value=(NASS.uNt.value+dt)%600;NASS.uNv.value=G&&G.F?G.F.vel.length():0;}
    // Bodenfarbe in der allgemeinen Spiegelung nachführen (selten: kostet eine Neuberechnung)
    if((bZ-=dt)<0&&bAlt!==bArt&&ALBEDO[bArt]){bZ=6;bAlt=bArt;env.bodenAlb=ALBEDO[bArt];env.umgebung();}
    {const an=G&&G.F&&G.model&&G.model.visible&&!LOWMEM&&!MOBILE&&(save.settings.quality==='ultra'||save.settings.quality==='high')&&(state==='fly'||state==='pause')&&!(CK3.aktiv&&CK3.aktiv(G));if(an){if(!UMSP)UMSP=createUmspiegel({renderer,scene,env,schritt:IGPU?7:3,pause:IGPU?8:0});UMSP.tick(G.model,world,!!G.F.onGround&&!IGPU,dt);}else if(UMSP&&UMSP.an)UMSP.aus();}
    // 17.2 (Punkt 97): Echo der Talwände – nur draussen und nah am Hang
    if((echT-=dt)<0&&audio.T&&audio.T.tal){echT=.6;const aus=G&&G.F&&state==='fly'&&G.cam!==1&&G.cam!==5&&!G.F.crashed,c=cam.position,y=_ev.set(1,0,0).applyQuaternion(cam.quaternion),W2=[null,null];if(aus)for(let i=0;i<16;i++){const a=i*Math.PI/8,dx=Math.cos(a),dz=Math.sin(a),s=dx*y.x+dz*y.z;if(Math.abs(s)<.3)continue;const j=s>0?1:0;for(let r=150;r<1900;r+=125)if(S.heightAt(c.x+dx*r,c.z+dz*r)>c.y+15){if(W2[j]==null||r<W2[j])W2[j]=r;break;}}for(let j=0;j<2;j++){const m=W2[j];audio.T.tal(j,m||900,m?.34*Math.pow(1-m/2100,1.2):0);}}
    /* 17.4 (Punkt 91): Licht einer weissen Fläche in Sonne und Schatten – Massstab für den farbigen Abglanz (ao.js) */
    if(BILD.licht&&env.sunDir&&env.hemi){const L=BILD.licht,h=env.hemi;L.d.copy(env.sunDir);L.s.copy(env.sun.color).multiplyScalar(Math.max(0,env.sun.intensity)*.318);L.h.copy(h.color).lerp(h.groundColor,.25).multiplyScalar(h.intensity*.318);const z=.16*(1-env.night)+.03;L.h.r+=z;L.h.g+=z;L.h.b+=z;}
    if(BILD.auge){const an=save.settings.auge!==false&&G&&state!=='menu'&&!LOWMEM;BILD.auge(an?.42*(1-env.night)*Math.min(1,Math.max(0,(env.elev+4)/10)):0,-1.4,.90,1.38);}});
  safe('Himmelslicht',()=>{if(!BILD.himmelslicht||!env.sunDir)return;const dr=(Q.reflect||Q.bloom||save.settings.quality==='high')&&!LOWMEM,s=env.sun.intensity/3.4,w=env.weather,k=dr&&G&&state!=='menu'?Math.min(1,s*1.4)*(w==='fog'?1:w==='schauer'?1:w==='fair'?.62:w==='cloudy'?.8:w==='foehn'?.45:.4)*(env.elev<14?1.25:1):0;BILD.himmelslicht(env.sunDir,wkD>.3?0:k,G&&G.front?G.front.bogen*Math.min(1,s*2):G&&G.liveWet&&(w==='fair'||w==='schauer')?.6:0);});
  bildZeichnen();gtBegin();if(env)safe('Himmel',()=>env.vorBild(cam,T));if(BILD.bloom)BILD.bloom.strength=0.22+0.5*env.night;{const ci=ckOn&&G&&G.F&&(G.cam===1||G.cam===5),nass=ci&&(wx.rain>0&&!wx.snow||wkD>.12),kalt=ci&&env.tempC!=null&&env.tempC<-2;G&&(G.regS=(G.regS||0)+((nass?Math.max(wx.snow?0:wx.rain,wkD*.42):0)-(G.regS||0))*Math.min(1,dt*0.8));const R=ci&&(G.regS||0)>0.02?G.regS:0,V=ci?G.F.vel.length():0;BILD.scheibe&&BILD.scheibe(R,T,V,R>0.05&&V<130&&(G.P.cls==='jet'||G.P.cls==='regional')?1:0,ci&&(wx.snow&&wx.rain>0?0.8:world.season==='winter'?0.45:kalt?0.3:0)||0,ci?G.model.quaternion:cam.quaternion,ci&&G.cam===1?schleier():null);}
  if(ANL.an&&!ANL.bild()){/* noch nichts zu zeichnen */}else if(state!=='map'||!HANDY&&mapN++%4===0){warteTick();if(SICHT&&G)pf('Verdeckt',()=>SICHT.tick(cam.position,!!G.camSnap));pf('Rendern',()=>BILD.zeichne(ckOn,G&&G.model));WARTE.nach();}if(SCHNAPP)schnappTick();if(FILM.an())FILM.bild(renderer.domElement,Math.min(0.1,T-(FILM.lt??T)));FILM.lt=T;
  gtEnd();
}
const P_shadow=P=>PK.grossNah?Math.max(P.shadow,72):P.shadow;
// 17.0 (Punkt 82): nach dem Start eines Flugs alles, was erst später sichtbar wird, in Ruhe übersetzen (Regen, Rauch, Cockpit-Durchgang, Fahrwerk)
let wtG=null,wtN=0;function warteTick(){const an=state==='fly'&&!!G&&!ANL.an&&!FILM.an();if(G!==wtG){wtG=G;wtN=0;WARTE.leeren();WARTE.eigen=G&&G.model;}WARTE.an=an&&wtN>20;if(!an)return;wtN++;if(wtN===45){WARTE.vorbereiten(scene);if(!HANDY&&!LOWMEM&&G.model)WARTE.schirm(G.model);}if(wtN>45&&wtN%3===0)WARTE.ruhig();}
boot().then(()=>requestAnimationFrame(loop)).catch(e=>{console.error(e);$('lstep').textContent='Fehler: '+e.message;});
// ---------- Zusammen fliegen (16.2) ----------
const MP=createMitfliegen({get state(){return state;},get G(){return G;},get S(){return S;},get env(){return env;},get wx(){return wx;},get cam(){return cam;},scene,save,persist,audio,PLANES,livSpec,buildModel,optimizeModel,animateModel,esc,fmtD,toast:(...a)=>toast(...a),startFlight:c=>startFlight({...c,__w:1}),livery:id=>livSpec(id,myLivery(id)),
  fmtH:h=>(save.settings.units||'metric')==='metric'?Math.round(h/10)*10+' m':Math.round(h*0.328084)*10+' ft',naechster:(x,z)=>AIRPORTS.reduce((b,a)=>Math.hypot(a.x-x,a.z-z)<Math.hypot(b.x-x,b.z-z)?a:b)});
{const m=location.hash.match(/^#mit=([\w-]{90,})/);if(m){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}MP.gast(m[1]);}}
// 16.21: Ziele vom Desktop aus (Direkt losfliegen, Suche): 'quick', Menü-Reiter oder {plane,ap}
function deskZiel(z){if(state==='load'||!world){window.__deskGo=z;return;}if(state!=='menu')return;if(z==='quick'){$('mQuick').click();return;}if(z&&typeof z==='object'){const f=save.free;if(PLANES[z.plane])f.plane=z.plane;if(z.ap&&AP[z.ap])Object.assign(f,{ap:z.ap,rev:false,air:false,gate:false,hold:false});persist();renderFree();z='tFree';}const b=document.querySelector(`#menu .tabs [data-t="${z}"]`);if(b)b.click();}
window.__deskZiel=deskZiel;
window.__af={SKURZ,standsFor,standListe,pushStoesst,planPushback,taxiNet,holdFor,apprTick,get COP(){return COP;},TEMPO,get __RP(){return RP;},__startReplay:startReplay,__replayTick:replayTick,__rpClear:rpClear,CK,get UMSP(){return UMSP;},get IGPU(){return IGPU;},get save(){return save;},WARTE,get SICHT(){return SICHT;},HAP,lokal:toLocal,buildComposer,get ABF(){return ABF;},get EW(){return EW;},get WAE(){return WAE;},get SPUR(){return SPUR;},VB,TOUCH,RU,get FILM(){return FILM;},get LAG(){return LAG;},get ALB(){return ALB;},PAX,GESCH,get SHOW6(){return SHOW6;},get SCHNAPP(){return SCHNAPP;},VF,audio,get SPI(){return SPI;},PK,MP,get cam2(){return cam2;},get streamUp(){return streamUp;},CK3,RBD,get late(){return lateP;},updateCam:d=>updateCam(d),BILD,LEI,__simStep:(n,dt)=>{for(let i=0;i<n&&G&&!G.done;i++)step(dt);},__gradeAppr:(A,s)=>gradeApproach(A,s,G.F),__airportPlan:(i,f)=>airportPlan(i,f),__setWp:(x,z,plan)=>{MV.plan=!!plan;setWp(x,z);MV.plan=false;},__VORS:VORS,setStream:v=>{if(streamUp)streamUp.setEnabled(v);},get stream(){return streamUp&&streamUp.state;},pushTick:(dt)=>{if(G.push)pushTick(G.F,dt);return !!G.push;},setAO:v=>{save.settings.ao=v;buildComposer();return !!BILD.ao;},get helipads(){return helipads;},get taxiDbg(){return planTaxi.dbg;},apEngage,get taxiPath(){return G.taxiPath;},get taxiMs(){return G.taxiMs;},startPushback,animateModel,AIRLINER,get attr(){return attr;},buildObjectives,AIRPORTS,fromLocal,get airports(){return airports;},apprTest:(icao,i)=>{setAppr(approachOptions(icao)[i]);return G.appr;},apprMenu,mapXf,get groundT(){return groundT;},MSH,THUMB,TH,thumbTick,setWp,clearWp,MV,mapZoom,mapCenter,__jm:jobMission,career,showMenu,setSub,renderCareer,openCareer,getDaily,showBrief,finish,award,toXZ,get S(){return S;},MISSIONS,get traffic(){return traffic;},atc,keyAction,startReplay,get env(){return env;},renderer,get world(){return world;},get composer(){return BILD.composer;},set noComp(v){window.__noComp=v;},buildModel,PLANES,THREE,get G(){return G;},startFlight,K,get state(){return state;},cam,scene,simAP:(sec)=>{for(let t=0;t<sec;t+=1/30){const F=G.F;K.clear();const A=G.obj.find(o=>o.type==='land')?.ap||(G.lesson&&AP[G.lesson.ap]);if(!A)break;const l=toLocal(A,F.pos.x,F.pos.z);const sgn0=(F.vel.x*A.sin-F.vel.z*A.cos)>=0?1:-1;const d=(-sgn0*A.len/2-l.along)*sgn0;const ideal=A.elev+F.P.gearH+Math.max(0,d+150)*0.0524;const agl=F.pos.y-F.P.gearH-S.heightAt(F.pos.x,F.pos.z);
  const wantVs=F.onGround?0:agl>6?clamp((ideal-F.pos.y)*0.15-0.0524*F.vel.length(),-6,2):-0.5;const vs=F.vel.y;if(!F.onGround){if(vs<wantVs-0.3)K.add('ArrowDown');else if(vs>wantVs+0.3)K.add('ArrowUp');}
  {const sgn=(F.vel.x*A.sin-F.vel.z*A.cos)>=0?1:-1;const ac=l.across*sgn;const vlat=(F.vel.x*A.cos+F.vel.z*A.sin)*sgn;const want=clamp(-ac*0.05,-25,25);const err=want-vlat;const bk=(F.bank||0)/DEG;const wb=clamp(-err*3,-20,20);if(F.onGround){if(ac>2)K.add('KeyA');else if(ac<-2)K.add('KeyD');}else if(bk<wb-3)K.add('KeyA');else if(bk>wb+3)K.add('KeyD');}const V=F.vel.length();if(!F.onGround){if(V<F.P.Vref*1.05)K.add('KeyW');else if(V>F.P.Vref*1.15)K.add('KeyS');}else{K.add('KeyS');K.add('KeyB');}
  step(1/30);if(G.done||F.crashed)break;}K.clear();const F=G.F;return{v:F.vel.length(),y:F.pos.y,gnd:F.onGround,done:G.done,crashed:F.crashed,lt:G.lastTouch&&G.lastTouch.letter,oi:G.oi,n:G.obj.length};},
  sim:(sec,keys=[])=>{keys.forEach(k=>K.add(k));for(let t=0;t<sec;t+=1/30){step(1/30);if(!G||G.F.crashed)break;}keys.forEach(k=>K.delete(k));updateCam(1);updateCam(1);const F=G.F;return{v:F.vel.length(),y:F.pos.y,gnd:F.onGround,bank:F.bank,crashed:F.crashed};}};
