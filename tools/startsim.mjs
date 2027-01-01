// startsim.mjs [typen] – Start, Steigen und Tempo aus dem Flugmodell rechnen (ohne Browser): node tools/startsim.mjs l320 l380
//   Spalten: Beladung · Vr (kt) nach s/m · abgehoben s/m/kt · grösstes Steigen (ft/min) bis 1500 ft · Steigen 3000 m bei 1,45 Vref · Höchsttempo waagrecht auf 3000 m (kt)
import * as THREE from 'three';import {createFlight,stepFlight,stallSpeed} from '../js/flight.js';import {loadP,trimSpeeds} from '../js/loadout.js';import fs from 'fs';
const src=fs.readFileSync(new URL('../js/aircraft.js',import.meta.url),'utf8');
const hol=id=>{const i=src.indexOf(`${id}:{id:'${id}'`);let d=0,j=i+id.length+1;do{if(src[j]=='{')d++;if(src[j]=='}')d--;j++;}while(d);return Function('DEG','return '+src.slice(i+id.length+1,j))(Math.PI/180);};
const KT=1.944,FT=196.85,L=+(process.env.BAHN||3600),W={slopeAt:()=>0,heightAt:()=>430,isLake:()=>false,waterLevel:()=>0,runwayAt:(x,z)=>-z<L&&-z>-50?1:0,airportZone:()=>1,wind:null};
for(const id of (process.argv[2]?process.argv.slice(2):['l32n','l320','l330','l340','l346','l350','l747','l380','l777','l787','foehn','m24','fl18','fl35','titlis','porter','ju52','feuer','alpina','saentis']))for(const last of (process.env.LAST||'n').split('')){
  const lauf=(toga,frueh)=>{const P=loadP(hol(id),last),F=createFlight(P,new THREE.Vector3(0,430+P.gearH,0),0,{});F.flaps=P.flapCL.length>2&&P.cls!=='small'?1:P.id==='porter'?1:0;F.flapPos=F.flaps/(P.flapCL.length-1);let t=0,vr=null,ab=null,vs=0,ax=0;const dt=1/60;
    for(let i=0;i<60*150;i++){F.thr=1;F.toga=toga;const V=F.vel.length(),h=F.pos.y-430;const c={pitch:frueh?1:F.onGround?(V>=P.Vr?1:0):(F.airTime<3?0.35:0),roll:0,yaw:0};if(V>10&&F.onGround)ax=Math.max(ax,V);
      stepFlight(F,c,dt,W);t+=dt;if(!vr&&V>=P.Vr)vr=[t,-F.pos.z,P.Vr];if(!ab&&!F.onGround)ab=[t,-F.pos.z,F.vel.length()];if(ab&&h>60&&F.gear)F.gear=false;if(ab&&h<460)vs=Math.max(vs,F.vel.y);if(F.crashed||h>460)break;}
    return{F,P,vr,ab,vs,t};};
  const a=lauf(false),b=lauf(true),f=lauf(true,true);const P=a.P;
  // Höchsttempo und Steigen auf 3000 m
  const hoch=(h,V0,steig)=>{const P2=loadP(hol(id),last),F=createFlight(P2,new THREE.Vector3(0,h,0),0,{air:true,speed:V0,thr:1});F.flaps=0;F.flapPos=0;F.gear=false;F.gearPos=P2.fixedGear?1:0;F.thr=1;F.eng=1;const W2={...W,heightAt:()=>0,runwayAt:()=>0,airportZone:()=>0};let g=0,n=0,E0=null;for(let i=0;i<60*(steig?14:400);i++){F.thr=1;stepFlight(F,{pitch:0,roll:0,yaw:0},1/60,W2);F.pos.y=h;if(steig&&i===240)E0=[F.vel.lengthSq()/2];if(F.crashed)return NaN;}
    if(steig){const D=0;}return F.vel.length();};
  const ps=(h,V)=>{const P2=loadP(hol(id),last),F=createFlight(P2,new THREE.Vector3(0,h,0),0,{air:true,speed:V,thr:1});F.flaps=0;F.flapPos=0;F.gear=false;F.gearPos=P2.fixedGear?1:0;F.thr=1;F.eng=1;const W2={...W,heightAt:()=>0,runwayAt:()=>0,airportZone:()=>0};let v0=0,e=0;for(let i=0;i<60*6;i++){F.eng=1;stepFlight(F,{pitch:0,roll:0,yaw:0},1/60,W2);if(i===180)e=F.vel.lengthSq()/2+9.81*F.pos.y;}return(F.vel.lengthSq()/2+9.81*F.pos.y-e)/9.81/(179/60);};
  const z=(o)=>o.ab?`${o.ab[0].toFixed(0)} s ${o.ab[1].toFixed(0)} m ${(o.ab[2]*KT).toFixed(0)} kt`:'hebt nicht ab';
  console.log(id.padEnd(8),last,(P.mass/1000).toFixed(1).padStart(6)+' t','Vr',(P.Vr*KT).toFixed(0),a.vr?`${a.vr[0].toFixed(0)} s ${a.vr[1].toFixed(0)} m`:'-','| ab',z(a),'| TOGA',z(b),'| früh gezogen',z(f),'| steigt',(a.vs*FT).toFixed(0),'/',(b.vs*FT).toFixed(0),'ft/min | 1500 m',(ps(1500,P.Vref*1.45)*FT).toFixed(0),'| 9000 m',(ps(9000,Math.min(230,P.Vref*2.4))*FT).toFixed(0),'| max 3000 m',(hoch(3000,P.Vref*2)*KT).toFixed(0),'kt',a.F.crashed?'ABSTURZ':'');}
