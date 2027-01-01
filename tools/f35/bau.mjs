// bau.mjs – Aussenmodell der F/L-35 aus dem FlightGear-Modell F-35A (GPL v2; VooDoo, FGUK, P. Jedvaj, D. Faber, F-GTUX, P. Amoroso)
//   node tools/f35/bau.mjs <Ordner F-35A/Models> → js/f35dat.js (Netze, quantisiert) · Bild: tools/f35/bild.py
// Rahmen im Spiel: x = rechts, y = oben, z = nach hinten; AC3D: x nach hinten, y oben, z links
import fs from 'node:fs';import path from 'node:path';import {MeshoptSimplifier} from 'meshoptimizer';import * as THREE from 'three';import {MeshBVH} from 'three-mesh-bvh';
const Q=process.argv[2],ZIEL=process.argv[3]||'js/f35dat.js';await MeshoptSimplifier.ready;
const T=fs.readFileSync(path.join(Q,'F-35A.ac'),'latin1').split('\n');const O=[];let i=0;const st=[[0,0,0]];
const kids=[];let cur=null;
while(i<T.length){const l=T[i];if(l.startsWith('OBJECT')){cur={n:'',tex:'',loc:[0,0,0],V:[],F:[]};O.push(cur);}
  else if(l.startsWith('name '))cur.n=l.slice(5).trim().replace(/"/g,'');else if(l.startsWith('texture '))cur.tex=path.basename(l.slice(8).trim().replace(/"/g,'').replace(/\\/g,'/'));else if(l.startsWith('loc '))cur.loc=l.slice(4).trim().split(/\s+/).map(Number);
  else if(l.startsWith('numvert ')){const n=+l.split(' ')[1];for(let k=0;k<n;k++){const p=T[i+1+k].trim().split(/\s+/).map(Number);cur.V.push([p[0]+cur.loc[0],p[1]+cur.loc[1],p[2]+cur.loc[2]]);}i+=n;}
  else if(l.startsWith('refs ')){const n=+l.split(' ')[1],R=[];for(let k=0;k<n;k++){const p=T[i+1+k].trim().split(/\s+/).map(Number);R.push(p);}i+=n;for(let k=1;k<n-1;k++)cur.F.push([R[0],R[k],R[k+1]]);}
  i++;}
void st;void kids;
// Atlas: Haut oben (2048²), darunter vier Felder 512² (Ziel 2048×2560); Werte in Bildanteilen, v von oben
const AT={'35A-1.png':[0,0,1,.8],'35A-2.png':[0,.8,.25,.2],'35A-3.png':[.25,.8,.25,.2],'35A-4.png':[.5,.8,.25,.2],'35_miscellaneous_details.png':[.75,.8,.25,.2],'F35_miscellaneous_details.png':[.75,.8,.25,.2]};
const FEST={well:[.985,.985],leucht:[.985,.965],dunkel:[.985,.945]};// kleine Farbflecken unten rechts im Atlas
const N=(...a)=>new RegExp('^('+a.join('|')+')$');
// Gruppen: Name, Teile, Fehlergrenze (m), Art
const G=[
 ['rumpf',N('ForwardFuselage','PortRearFuselage','StarboardRearFuselage','PortWingMidFuselage','StarboardWingMidFuselage','FuelPortandIntakesandBits','LuneburgLenses','PortInsideBayDoor','StarboardInsideBayDoor','PortOutsideBayDoor','StarboardOutsideBayDoor','PortBayDoor3','StarboardBayDoor3','PortFuelDoor','StarFuelDoor','PortFuelDoor\\.001','StarFuelDoor\\.001','LadderAccessDoor','ForwardHookDoor\\.001','RearHookDoor\\.001','PortBit','StarboardBit','FrontSensorFrame','FormationStrips','CockpitTub'),.003],
 ['tank',N('FuelHousingandInternalOrdinance'),.006,.4],
 ['sensor',N('FrontSensorGlass','SensorBall'),.002],
 ['motor',N('Engine'),.008,.5],
 ['schacht',N('GearBays'),.008],
 ['haube',N('CanopyFrame','CanopyFrame2','CanopyBits'),.0014],['hglas',N('CanopyGlass'),.0025],
 ['fluegelkL',N('PortSlat'),.002],['klappeL',N('PortFlap'),.002],
 ['hoeheL',N('PortElevon'),.002],['seiteL',N('PortRudder'),.001],['seiteR',N('StarboardRudder'),.001],
 ['torBL',N('PortNoseGearDoor','PortNoseGearDoor\\.001'),.002],
 ['torVL',N('PortFrontGearDoor','PortFrontGearDoor\\.001'),.002],
 ['torHL',N('PortRearGearDoor','PortRearGearDoor\\.001'),.002],
 ['bug',N('NoseUpperStrut','NoseGearUpperSpring','NoseLowerSpring','NoseGearBit3'),.006,.4],['bugU',N('NoseLowerStrut'),.004,.4],['bugA',N('NoseActuator'),.006,.4],['radB',N('NoseWheel','NoseWheel\\.001'),.0025],
 ['beinL',N('PortUpperStrut','PortUpperSpring','PortLowerSpring','PortGearActuator','PortLowerStrut'),.006,.4],['fedL',N('PortSpring3','PortSpring4'),.006,.4],['radL',N('PortWheel'),.004,.5],
 ];// rechte Klappen, Tore und Räder: gespiegelt im Spiel (js/f35.js)
const out={g:[]},B=[];let bo=0;const push=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);const o=bo;B.push(b);bo+=b.length;const p=(4-bo%4)%4;if(p){B.push(Buffer.alloc(p));bo+=p;}return o;};
const cr=Math.cos(38*Math.PI/180);
// Verdeckung (Einlauf, Schächte, Düse): 96 Strahlen je Ecke gegen den ganzen Rumpf
const WAND=/^(ForwardFuselage|PortRearFuselage|StarboardRearFuselage|PortWingMidFuselage|StarboardWingMidFuselage|FuelPortandIntakesandBits|GearBays|Port(Inside|Outside)BayDoor|Starboard(Inside|Outside)BayDoor|FuelHousingandInternalOrdinance|PortElevon|StarboardElevon)$/;
let BV=null;{const P=[];for(const o of O)if(WAND.test(o.n))for(const f of o.F)for(const r of f){const v=o.V[r[0]];P.push(-v[2],v[1],v[0]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));BV=new MeshBVH(g);}
const DIR=[];for(let q=0;q<96;q++){const y=1-(q+.5)/96*2,a=q*2.399963,r=Math.sqrt(1-y*y);DIR.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}
const AOT=/^(rumpf|schacht|motor|tank|bug|bugU|bugA|beinL)$/,RY=new THREE.Ray();
const ao=v=>{const n=new THREE.Vector3(v[3],v[4],v[5]),o=new THREE.Vector3(v[0],v[1],v[2]).addScaledVector(n,.012);let s=0,w=0;for(const d of DIR){const c=d.dot(n);if(c<=.05)continue;w+=c;RY.origin.copy(o);RY.direction.copy(d);const h=BV.raycastFirst(RY,THREE.DoubleSide);s+=c*(h?Math.min(1,h.distance/3.2)**1.3*.75:1);}return w?s/w:1;};let summe=0,vor=0;
for(const [name,re,err,gw=1] of G){const Fs=[];for(const o of O)if(re.test(o.n)&&o.F.length)for(const f of o.F){const q=f.map(r=>{const v=o.V[r[0]];return[-v[2],v[1],v[0]];});Fs.push({p:q,uv:f.map(r=>[r[1],r[2]]),tex:o.tex,n:o.n});}
  if(!Fs.length){console.log('LEER',name);continue;}
  // Flächennormalen, Ecken nach Winkel glätten
  for(const f of Fs){const a=f.p[0],b=f.p[1],c=f.p[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];f.nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...f.nn);f.a=l;f.un=l?f.nn.map(x=>x/l):[0,1,0];}
  const E=new Map(),key=p=>p.map(x=>Math.round(x*5e3)).join(',');for(const f of Fs){if(f.a<1e-10)continue;for(const p of f.p){const k=key(p);let e=E.get(k);if(!e)E.set(k,e=[]);e.push(f);}}
  const VX=[],VM=new Map(),IX=[];
  for(const f of Fs){if(f.a<1e-10)continue;let R=AT[f.tex];const F0=f.n==='GearBays'?FEST.well:f.n==='FormationStrips'?FEST.leucht:!R?FEST.dunkel:null;
    const cu=Math.floor((f.uv[0][0]+f.uv[1][0]+f.uv[2][0])/3),cv=Math.floor((f.uv[0][1]+f.uv[1][1]+f.uv[2][1])/3);
    f.p.forEach((p,k)=>{const n=[0,0,0];for(const g of E.get(key(p)))if(g.un[0]*f.un[0]+g.un[1]*f.un[1]+g.un[2]*f.un[2]>cr)for(let q=0;q<3;q++)n[q]+=g.nn[q];const l=Math.hypot(...n)||1;
      let U=F0||[R[0]+R[2]*Math.min(.9995,Math.max(.0005,f.uv[k][0]-cu)),R[1]+R[3]*(1-Math.min(.9995,Math.max(.0005,f.uv[k][1]-cv)))];const nn=n.map(x=>x/l);
      const kk=key(p)+'|'+nn.map(x=>Math.round(x*40)).join(',')+'|'+U.map(x=>Math.round(x*8192)).join(',');let id=VM.get(kk);if(id==null){id=VX.length;VM.set(kk,id);VX.push([...p,...nn,...U]);}IX.push(id);});}
  const nv=VX.length,P=new Float32Array(nv*3),A=new Float32Array(nv*5);VX.forEach((v,q)=>{P.set(v.slice(0,3),q*3);A.set(v.slice(3),q*5);});let I=new Uint32Array(IX);vor+=I.length/3;
  const [J,e]=MeshoptSimplifier.simplifyWithAttributes(I,P,3,A,5,[.011*gw,.011*gw,.011*gw,.5*gw,.5*gw],null,0,err,['ErrorAbsolute','Prune']);I=J;
  // nur benutzte Ecken
  const m=new Map(),W=[];const X=new Uint16Array(I.length);for(let q=0;q<I.length;q++){let d=m.get(I[q]);if(d==null){d=W.length;m.set(I[q],d);W.push(VX[I[q]]);}X[q]=d;}
  if(W.length>65535)throw new Error(name+' zu gross');
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const v of W)for(let q=0;q<3;q++){lo[q]=Math.min(lo[q],v[q]);hi[q]=Math.max(hi[q],v[q]);}const ex=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);
  const p=new Uint16Array(W.length*3),n=new Int8Array(W.length*3),u=new Uint16Array(W.length*2),col=AOT.test(name)?new Uint8Array(W.length):null;if(col)W.forEach((v,q)=>{col[q]=Math.round(255*Math.max(.04,Math.min(1,ao(v)*1.06)));});W.forEach((v,q)=>{for(let k=0;k<3;k++){p[q*3+k]=Math.round((v[k]-lo[k])/ex*65535);n[q*3+k]=Math.round(v[3+k]*127);}u[q*2]=Math.round(v[6]*65535);u[q*2+1]=Math.round(v[7]*65535);});
  // Abstände statt Werte: packt besser
  out.g.push({n:name,v:W.length,i:X.length,lo:lo.map(x=>+x.toFixed(4)),ex:+ex.toFixed(4),p:push(p),nn:push(n),u:push(u),x:push(X),...(col?{c:push(col)}:{})});summe+=X.length/3;console.log(name.padEnd(10),(IX.length/3+'').padStart(6),'→',(X.length/3+'').padStart(6),'Ecken',W.length,'Fehler',(e*1000).toFixed(1),'mm');}
const roh=Buffer.concat(B);const {gzipSync}=await import('node:zlib');console.log('Dreiecke',vor,'→',summe,'roh',roh.length,'gz',gzipSync(roh,{level:9}).length);
fs.writeFileSync(ZIEL,`// F/L-35: Netze aus dem FlightGear-Modell F-35A (GPL v2; VooDoo, FGUK Development Dream Team, P. Jedvaj, D. Faber, F-GTUX, P. Amoroso), gebaut mit tools/f35/bau.mjs\nexport const F35={g:${JSON.stringify(out.g)},b:'${roh.toString('base64')}'};\n`);
