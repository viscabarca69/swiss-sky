// Cockpit der Rega (16.0): FlightGear EC145 (GPL v2), Pilot rechts. Drei grosse Bildschirme (FND, VMS), Kopfschalter mit Triebwerkwahl OFF · IDLE · FLIGHT ergänzt.
import {basis} from '../ck_basis.js';
import {FN} from './ec145fn.js';
import {fndHeli,vmsHeli,isis,mcdu} from '../ck_schirme.js';
import {FUNK} from '../ck_ga.js';
import {TASTEN,KLN94} from '../ck_fms.js';
const LI='controls/lighting/',Z='zusatz/',B=[0,1];
const C={fms:{t:TASTEN,g:KLN94,v:0.38},hell:1.4,art:'tp',n:2,volt:28,leer2:68,rpm:383,rpmL:0.7,ffl:60,ffm:130,tanks:1,ndR:10,ndM:'rose',bat:[Z+'batt'],gen:[Z+'gen1',Z+'gen2'],avi:[Z+'avionik'],
  namen:{[Z+'main1']:'Triebwerk 1: OFF · IDLE · FLIGHT',[Z+'main2']:'Triebwerk 2: OFF · IDLE · FLIGHT',[Z+'batt']:'Batterie-Hauptschalter',[Z+'pitot']:'Staurohrheizung'},
  auge:[0.38,0.42,0.42],mitte:[0,0.1,0.1],blicke:[{k:'flug',n:'Pilot',t:[0.33,0.2,-0.6],f:70},{k:'inst',n:'Flugbildschirm',e:[0.26,0.16,0.16],t:[0.25,0.04,-0.24],f:52},{k:'mitte',n:'Triebwerke',e:[0.03,0.18,0.18],t:[0.02,0.02,-0.24],f:54},{k:'konsole',n:'Mittelkonsole',e:[0.0,0.22,0.24],t:[0.0,-0.3,0.0],f:58},{k:'oben',n:'Kopfschalter',e:[0.02,0.36,0.54],t:[0.0,0.69,0.4],f:62},{k:'unten',n:'Blick nach unten',e:[0.5,0.36,0.3],t:[0.75,-0.8,-0.5],f:70},{k:'vlinks',n:'Blick links',t:[-1.6,0.3,-0.2],f:72},{k:'fo',n:'Linker Sitz',e:[-0.38,0.42,0.42],t:[-0.33,0.2,-0.6],f:70}],
  ini:{...FUNK,[Z+'batt']:1,[Z+'gen1']:1,[Z+'gen2']:1,[Z+'avionik']:1,[Z+'main1']:2,[Z+'main2']:2,[LI+'nav-lights']:1,[LI+'beacon']:1,'instrumentation/enav/selected':0},
  kalt:{[Z+'batt']:0,[Z+'gen1']:0,[Z+'gen2']:0,[Z+'avionik']:0,[Z+'main1']:0,[Z+'main2']:0,[LI+'nav-lights']:0,[LI+'beacon']:0},nacht:{[Z+'licht']:1},
  mot:i=>({cut:[Z+'main'+(i+1),0,2,0,'oben']}),
  motor:(S,i)=>{const on=S.get(Z+'main'+(i+1))>0.5;return{an:on,starter:on&&S.volt>18,zuend:true};},
  takt(S,F){F.rotZiel=B.some(i=>S.run[i]&&S.get(Z+'main'+(i+1))>1.5)?1:0.7;const p=Math.max(0,Math.min(1.1,F.eng||0));for(const i of B)S.n1[i]=S.run[i]?68+30*p:S.n2[i];S.dim=S.an(Z+'licht')?0.8:0;for(const k of ['radarBase','bg'])void k;},
  liste:({P,ein,run,S})=>({KALT:[ein('Batterie-Hauptschalter EIN',[Z+'batt'],0,'oben'),ein('Treibstoffpumpen EIN',[Z+'pumpe1',Z+'pumpe2'],0,'oben'),ein('Rundumlicht EIN',[LI+'beacon'],0,'oben'),...B.map(i=>P(`Triebwerk ${i+1}: MAIN auf IDLE`,()=>run(i),()=>S.set(Z+'main'+(i+1),1),[Z+'main'+(i+1)],'oben'))],
    NACH:[P('Beide MAIN auf FLIGHT',()=>B.every(i=>S.get(Z+'main'+(i+1))>1.5),()=>B.forEach(i=>S.set(Z+'main'+(i+1),2)),[Z+'main1',Z+'main2'],'oben'),ein('Generatoren EIN',[Z+'gen1',Z+'gen2'],0,'oben'),ein('Avionik EIN',[Z+'avionik'],0,'oben')],START:[P('Rotordrehzahl 100 %',()=>S.D.nr>96,null),ein('Positionslichter EIN',[LI+'nav-lights'],0,'oben')],STEIG:[P('Steigrate unter 1500 ft/min halten',()=>S.D.vs<1500,null)],LAND:[ein('Landelicht EIN',[LI+'landing-lights'],0,'oben')]}),
  schirme:S=>[{k:'fnd2',malen:S.mal(fndHeli),w:640,v:1.266},{k:'fnd1',malen:S.malND({mode:'rose'}),w:512,v:1.266},{k:'vms',malen:S.mal(vmsHeli),w:512,v:1.266},{k:'isis',malen:S.mal(isis),w:256},{k:'mcdu1',malen:S.mal(S.fms.malen(mcdu,0)),w:384,v:0.9},{k:'mcdu2',malen:S.mal(S.fms.malen(mcdu,0)),w:384,v:0.9}],
  lampen:S=>[{p:[0,0.65,0.2],d:[0,-0.8,-0.6],att:[1,0,1.5],cut:65,col:[1,0.85,0.65],g:0.45,v:()=>S.licht()}]};
export const start=o=>basis({...o,C,FN});
