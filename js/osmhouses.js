// Echte Gebäude für die ganze Schweiz: Grundrisse aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL), Geschosse/Baujahr aus dem GWR (BFS).
// Daten: data/houses.bin (+ _2 …) aus tools/pipeline/osm_houses.py + houses_pack.py, Format SSH2 (Beschreibung in houses_pack.py). Jedes Gebäude = 1–4 gedrehte Rechtecke
// mit Traufhöhe, Dachform (flach, Sattel, Walm, Turmhelm) und Farben. Gezeichnet wird nur rund um die Kamera, in Blöcken zu 2 km,
// die im Lauf des Flugs nach und nach (Zeitbudget je Bild) gebaut und weit hinten wieder abgebaut werden.
import {frei} from './speicher.js';
import * as THREE from 'three';
import {windowShader} from './gfx.js';
import {ORU,ORSEA,ORTHO_GLSL_HEAD} from './ortho.js';
import {LOWMEM,FB,FERN} from './device.js';

import {bytesOf,durchlauf} from './dataload.js';
const OFF=typeof window!=='undefined'&&window.__OFF||null;
export const HOUSES_SRC=OFF&&OFF.houses||'data/houses.bin';


export async function loadHouses(){
  const u8=await bytesOf(HOUSES_SRC);
  if(String.fromCharCode(u8[0],u8[1],u8[2],u8[3])!=='SSH2')throw new Error('Gebäude (OSM): falsches Format');
  const hl=u8[4]|(u8[5]<<8)|(u8[6]<<16)|(u8[7]<<24),H=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+hl)));
  let o=8+hl;const P={};for(const [k,len] of H.planes){P[k]=u8.subarray(o,o+len);o+=len;}
  const esc=new Uint16Array(P.esc.length/2);for(let i=0;i<esc.length;i++)esc[i]=P.esc[2*i]|(P.esc[2*i+1]<<8);
  // Blöcke: Start im Datensatz und im Escape-Strom
  const NB=Math.floor(2*H.half/H.blk)+1,blocks=new Map();let s=0,e=0;
  for(let i=0;i<H.bl.length;i+=3){const bx=H.bl[i],bz=H.bl[i+1],n=H.bl[i+2];blocks.set(bz*NB+bx,{bx,bz,s,n,e});
    for(let j=s;j<s+n;j++){if(P.w[j]===255)e++;if(P.d[j]===255)e++;}s+=n;}
  // Abdeckung (1-km-Zellen mit echten Daten): dort keine erfundenen Häuser
  const cb=atob(H.cov.b64),cz=new Uint8Array(cb.length);for(let i=0;i<cb.length;i++)cz[i]=cb.charCodeAt(i);
  const cov=new Uint8Array(await new Response(new Blob([cz]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  // auch Zellen ausserhalb der Grenze, in denen der Auszug echte Gebäude enthält (Randstreifen im Ausland): dort ebenfalls nichts erfinden
  {const N=H.cov.n,R=H.cov.res,h=H.half,Q=H.q;for(const B of blocks.values()){const x0=B.bx*H.blk-h,z0=B.bz*H.blk-h;let zq=0;
    for(let k=0;k<B.n;k++){const j=B.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));const i=Math.floor((x0+(P.x0l[j]|(P.x0h[j]<<8))*Q+h)/R),jj=Math.floor((z0+zq*Q+h)/R);
      if(i>=0&&jj>=0&&i<N&&jj<N)cov[jj*N+i]=1;}}}
  return {H,P,esc,blocks,NB,cov,alle:LOWMEM?[...blocks.values()]:null,kopf:8+hl};
}
// ---------- Handy: nur ein Ausschnitt im Speicher (17.29) ----------
const REG=30000,WAHL=(D,x,z)=>{const h=D.H.half,b=D.H.blk;return D.alle.filter(B=>Math.hypot(B.bx*b-h+b/2-x,B.bz*b-h+b/2-z)<REG);},FELD=D=>D.H.planes.map(p=>p[0]).filter(k=>k!=='esc');
function tausch(D,x,z,S,P2){const M=new Map();for(const {B,s} of S)M.set(B.bz*D.NB+B.bx,{bx:B.bx,bz:B.bz,s,n:B.n,e:B.e});D.P=P2;D.blocks=M;D.mitte=[x,z];}
const leer=(D,x,z)=>{let n=0;const S=WAHL(D,x,z).map(B=>{const s=n;n+=B.n;return{B,s};}),P={};for(const k of FELD(D))P[k]=new Uint8Array(n);return[S,P];};
// beim ersten Laden liegen die ganzen Daten noch da: nur umkopieren
export function houseRegionNah(D,x,z){if(!D.alle||D.mitte)return;const[S,P]=leer(D,x,z);for(const k in P)for(const {B,s} of S)P[k].set(D.P[k].subarray(B.s,B.s+B.n),s);const alt=D.P;tausch(D,x,z,S,P);frei(alt.w);/* alle Ebenen liegen im selben Puffer */}
// später: Datei durchlaufen lassen und nur die Blöcke im Umkreis herausgreifen – nie liegt alles auf einmal im Speicher
export async function houseRegion(D,x,z){if(!D.alle||D.laedt)return;D.laedt=true;try{const[S,P]=leer(D,x,z),T=[];let o=D.kopf;for(const [k,len] of D.H.planes){if(P[k])for(const {B,s} of S)T.push([o+B.s,B.n,P[k],s]);o+=len;}
    let i=0,c=0;await durchlauf(HOUSES_SRC,u=>{const e=c+u.length;while(i<T.length){const t=T[i],a=Math.max(t[0],c),b=Math.min(t[0]+t[1],e);if(a<b)t[2].set(u.subarray(a-c,b-c),t[3]+a-t[0]);if(t[0]+t[1]<=e)i++;else break;}c=e;});if(i<T.length)throw new Error('unvollständig');const alt=D.P;tausch(D,x,z,S,P);setTimeout(()=>{for(const k in alt)frei(alt[k]);},20000);/* ein laufender Hausbau liest noch aus den alten Feldern */}catch(e){console.warn('Häuser nachladen:',e.message);D.wart=performance.now()+20000;}finally{D.laedt=false;}}

export function housesCover(D){
  if(!D)return ()=>false;const N=D.H.cov.n,R=D.H.cov.res,h=D.H.half,c=D.cov;
  return (x,z)=>{const i=Math.floor((x+h)/R),j=Math.floor((z+h)/R);return i>=0&&j>=0&&i<N&&j<N&&c[j*N+i]===1;};}

// Farben je Art (0 Wohnhaus, 1 Scheune/Schopf, 2 Gewerbe/Industrie, 3 Kirche/Turm); welche aus der Palette, entscheidet der Ort (fest, nicht zufällig)
const C3=a=>a.map(c=>new THREE.Color(c));
const WALLS=[C3([0xdbd3c2,0xd4c8ae,0xcbbc9e,0xbfbdb5,0xd6c595,0xcdaf97,0xb8bfc0,0xc3b18c,0xd9d5ca,0xcabca1,0xb9a27c,0xafb2af,0xc69b7d,0xa6ad97,0xd2beb1,0xb4a789,0xddd9cf]),C3([0x7d5a3c,0x674830,0x6f5138,0xa9aaa6,0xb9a98c]),
  C3([0x9ea2a4,0xb4b7b8,0xb0ada5,0xc6c4bd,0x8c959b,0x7c858a,0xa39c8e]),C3([0xeeebe2,0xe4dece])];
const ROOFS=[C3([0x8f5844,0x85503e,0x7a4a3b,0x6c4538,0x7f5646,0x6a4a3e,0x54423a,0x4d4b4b,0x6f6b67,0x935f49,0x5f5048,0x77503f]),C3([0x706d69,0x6b6763,0x5a443a,0x4c4b4b,0x80503f,0x45474a]),
  C3([0x7a7975,0x8a867e,0x55585a,0x96928a]),C3([0x85503e,0x4c4b4c,0x6c4538])];
const FLAT=C3([0x8f8b83,0x98948b,0xa5a299,0x6f6d69,0x73785f,0x878279,0x7d7a72]),SPIRE=C3([0x6a8c7c,0x45484b,0x85503e,0x6a8c7c]),ALP=C3([0x827d76,0x55565a,0x6e6862]),WOOD=C3([0x7d5a3c,0x674830,0x8d6a48]);
const PITCH=[24,30,37,47].map(d=>Math.tan(d*Math.PI/180)),SPK=[0.6,1.2,2.4,3.2];

function wallGeo(){// Einheitsquader (Boden y=0, Decke y=1) ohne Bodenfläche; Attribut top=1 auf der Decke (Flachdach-Farbe)
  const g=new THREE.BoxGeometry(1,1,1).translate(0,0.5,0),idx=g.index.array,keep=[];
  for(let f=0;f<idx.length;f+=6){const n=g.attributes.normal.getY(idx[f]);if(n<-0.5)continue;for(let k=0;k<6;k++)keep.push(idx[f+k]);}
  g.setIndex(keep);const top=new Float32Array(g.attributes.position.count);for(let i=0;i<top.length;i++)top[i]=g.attributes.normal.getY(i)>0.5?1:0;
  g.setAttribute('aTop',new THREE.BufferAttribute(top,1));g.deleteAttribute('uv');return g;}
function roofGeo(){// Satteldach, First entlang z; First-Ecken (aRid=1) werden je Gebäude zusammengeschoben (Walm, Turmhelm)
  const v=[-0.5,0,-0.5, 0.5,0,-0.5, 0.5,0,0.5, -0.5,0,0.5, 0,1,-0.5, 0,1,0.5];
  const t=[0,4,1, 3,2,5, 0,3,5, 0,5,4, 1,4,5, 1,5,2];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(t);
  g.setAttribute('aRid',new THREE.Float32BufferAttribute([0,0,0,0,1,1],1));const n=g.toNonIndexed();n.computeVertexNormals();return n;}

// 17.24 (Punkt 180): Dach aus der Nähe (Blöcke bis ~1,1 km) – Dicke, Untersicht, Ortbretter, Giebel in der Wandflucht statt an der Dachkante, Wandstreifen unter dem Dach.
// aOf = Versatz in Metern, aDa = Höhe folgt der Dachfläche, aKl: 1 nur Satteldach, 2 nur Walm/Helm, aTl: 0 Ziegel, 1 Holz/Rand, 2 Wand
function roofNah(){const A={position:[],aRid:[],aOf:[],aDa:[],aKl:[],aTl:[]},v=(k,t,L)=>{for(const[x,y,z,rd=0,ox=0,oy=0,oz=0,da=0]of L){A.position.push(x,y,z);A.aRid.push(rd);A.aOf.push(ox,oy,oz);A.aDa.push(da);A.aKl.push(k);A.aTl.push(t);}},q4=(k,t,a,b,c,d)=>v(k,t,[a,b,c,a,c,d]),D=-.17,h=.5;
  // Ziegelflächen (Satteldach und Walm), Walmdreiecke
  q4(0,0,[-h,0,-h],[-h,0,h],[0,1,h,1],[0,1,-h,1]);q4(0,0,[h,0,h],[h,0,-h],[0,1,-h,1],[0,1,h,1]);v(2,0,[[h,0,-h],[-h,0,-h],[0,1,-h,1]]);v(2,0,[[-h,0,h],[h,0,h],[0,1,h,1]]);
  // Untersicht: beim Satteldach schräg, beim Walm waagrecht
  q4(1,1,[-h,0,-h,0,0,D],[0,1,-h,1,0,D],[0,1,h,1,0,D],[-h,0,h,0,0,D]);q4(1,1,[h,0,h,0,0,D],[0,1,h,1,0,D],[0,1,-h,1,0,D],[h,0,-h,0,0,D]);q4(2,1,[-h,0,-h,0,0,D],[h,0,-h,0,0,D],[h,0,h,0,0,D],[-h,0,h,0,0,D]);
  // Traufbretter, Ortbretter
  q4(0,1,[-h,0,-h,0,0,D],[-h,0,h,0,0,D],[-h,0,h],[-h,0,-h]);q4(0,1,[h,0,h,0,0,D],[h,0,-h,0,0,D],[h,0,-h],[h,0,h]);q4(2,1,[h,0,-h,0,0,D],[-h,0,-h,0,0,D],[-h,0,-h],[h,0,-h]);q4(2,1,[-h,0,h,0,0,D],[h,0,h,0,0,D],[h,0,h],[-h,0,h]);
  for(const x of[-h,h]){const a=[x,0,h,0,0,D],b=[0,1,h,1,0,D],c=[0,1,h,1],d=[x,0,h],e=[x,0,-h,0,0,D],f=[0,1,-h,1,0,D],g=[0,1,-h,1],i=[x,0,-h];if(x<0){q4(1,1,a,b,c,d);q4(1,1,f,e,i,g);}else{q4(1,1,b,a,d,c);q4(1,1,e,f,g,i);}}
  // Giebel (Fünfeck in der Wandflucht) und Wandstreifen unter der Traufe
  const X=.45,Z=.4;for(const z of[-h,h]){const s=Math.sign(z),a=[-h,0,z,0,X,-.1,-s*Z],b=[h,0,z,0,-X,-.1,-s*Z],c=[h,0,z,0,-X,0,-s*Z,1],d=[0,1,z,1,0,0,-s*Z],e=[-h,0,z,0,X,0,-s*Z,1];v(1,2,s>0?[a,b,c,a,c,d,a,d,e]:[b,a,e,b,e,d,b,d,c]);}
  q4(1,2,[-h,0,-h,0,X,-.1,Z],[-h,0,h,0,X,-.1,-Z],[-h,0,h,0,X,0,-Z,1],[-h,0,-h,0,X,0,Z,1]);q4(1,2,[h,0,h,0,-X,-.1,-Z],[h,0,-h,0,-X,-.1,Z],[h,0,-h,0,-X,0,Z,1],[h,0,h,0,-X,0,-Z,1]);
  const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,new THREE.Float32BufferAttribute(A[k],k==='position'||k==='aOf'?3:1));g.computeVertexNormals();return g;}

// 15.20 (Arbeitsliste 20/22): Häuser ab etwa 1,2 km mit der Distanz zur Luftbildfarbe hin abtönen – keine grellweissen Punkte an den Hängen
// 15.23 (22): Häuser am schattigen Hang so dunkel wie der Hang selbst (iSl = Geländeneigung am Haus) – die Sonne schien bisher auch auf Dörfer im Schattenhang
export const HSUN={value:new THREE.Vector3(0,1,0)};
const SLV='attribute vec2 iSl;varying vec2 vSl;',SLF='varying vec2 vSl;uniform vec3 uHS;',SLS=v=>`\n{float nl=dot(normalize(vec3(-vSl.x,1.0,-vSl.y)),normalize(uHS));float hs=clamp(nl/max(uHS.y,0.15),0.28,1.0);diffuseColor.rgb*=mix(1.0,hs,smoothstep(200.0,1800.0,distance(${v}.xz,cameraPosition.xz)));}\n`;
const slopeOf=(S,x,z)=>[(S.heightAt(x+45,z)-S.heightAt(x-45,z))/90,(S.heightAt(x,z+45)-S.heightAt(x,z-45))/90];
const HFADE=v=>`\n{float hk=smoothstep(700.0,4500.0,distance(${v}.xz,cameraPosition.xz));vec4 h4=orthoAt(${v}.xz);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*0.38+vec3(0.030,0.042,0.022),h4.rgb*0.95,h4.a),hk*0.8);}\n`;
// Gleiches Abtönen für beliebige Hausmaterialien (generierte Dörfer in world3d): eigene Weltposition, Einsatz vor der Beleuchtung
export function distFade(m){const o=m.onBeforeCompile,key0=String(m.customProgramCacheKey());m.onBeforeCompile=(sh,r)=>{if(o)o(sh,r);Object.assign(sh.uniforms,ORU);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPd;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#ifdef USE_INSTANCING\nvWPd=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n#else\nvWPd=(modelMatrix*vec4(transformed,1.0)).xyz;\n#endif');
  const head=ORTHO_GLSL_HEAD;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPd;\n'+head).replace('#include <lights_physical_fragment>',HFADE('vWPd')+'#include <lights_physical_fragment>');};
  m.customProgramCacheKey=()=>key0+'_df';return m;}
// 15.24 (20): Fassaden. Alle Muster sind flächengetreu gefiltert (Anteil der Pixelfläche) – in der Ferne bleibt der Fensteranteil als dunklere Wand stehen,
// statt dass die Fenster verschwinden und ein weisser Klotz übrig bleibt. Raster immer auf die Wandlänge und Geschosse eingepasst (keine angeschnittenen Fenster).
export const FILT=`float fcv(float x,float f,float a,float b){return clamp((min(x+f*0.5,b)-max(x-f*0.5,a))/f,0.0,1.0);}
float fsi(float x,float P,float d){return floor(x/P)*d+min(mod(x,P),d);}
float fst(float x,float f,float P,float d){return clamp((fsi(x+f*0.5,P,d)-fsi(x-f*0.5,P,d))/f,0.0,1.0);}
float vrh(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.0);}
float vrn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.0-2.0*f);return mix(mix(vrh(i),vrh(i+vec2(1,0)),f.x),mix(vrh(i+vec2(0,1)),vrh(i+vec2(1,1)),f.x),f.y);}
`;
const FACADE=`
if(vTop>0.5){// Flachdach: Kies oder Folie, Randabschluss, Aufbauten; wo ein Luftbild liegt dessen Farbe
 vec3 c=vRoof*0.82*(0.92+0.16*wh(floor(vL.xz*1.3)+vSeed));vec4 o4=orthoAt(vWPh.xz);vec2 e2=vSz.xz*0.5-abs(vL.xz);float ed=min(e2.x,e2.y),fe=max(fwidth(ed),1e-3);
 float at=fcv(ed,fe,-1.0,0.35);c=mix(c,vec3(0.42,0.41,0.39),at*0.7);float sk=fst(vL.x+vSz.x*0.5-3.0,fe,9.0,1.6)*fst(vL.z+vSz.z*0.5-4.0,fe,11.0,2.4)*step(2.5,ed)*step(200.0,vSz.x*vSz.z);c=mix(c,vec3(0.45,0.50,0.54),sk*0.8);
 c=mix(c,o4.rgb*0.85,o4.a*0.8);c=mix(c,vec3(0.80,0.83,0.87),orSea.x*smoothstep(orMo.x-60.0,orMo.x+120.0,(cameraPosition.y-(vec4(vViewPosition,0.0)*viewMatrix).y))*0.6);diffuseColor.rgb=c;}
else if(abs(vNo.y)<0.5){
 bool sx=abs(vNo.x)>0.5;float Wd=sx?vSz.z:vSz.x,H=vSz.y-0.6,u=(sx?vL.z:vL.x)+Wd*0.5,y=vL.y-0.6;vec2 f=vec2(max(fwidth(u),1e-3),max(fwidth(y),1e-3));
 vec2 sd=floor(vSeed*0.5);float s1=wh(sd),s2=wh(sd+7.3),s3=wh(sd*1.7+2.1),s4=wh(sd+vNo.xz*5.0);float nr=1.0-smoothstep(0.12,0.6,max(f.x,f.y));vec3 wall=diffuseColor.rgb;
 vec2 pq=vec2(u,y)+sd*3.7;wall*=0.90+0.13*vrn(pq*0.55)+0.07*vrn(pq*3.1)*nr;wall*=1.0-0.13*smoothstep(0.55,0.95,vrn(vec2(pq.x*1.9,y*0.16+s1*9.0)))*nr;/* 17.24: Verputz mit weichen Flecken und Laufspuren statt Karos */wall*=1.0-0.22*fcv(y,f.y,-2.0,0.45);wall*=1.0-0.18*fcv(y,f.y,H-0.35,H+1.0);vec3 c=wall;
 if(vFac>0.5&&vFac<1.5){// Scheune: Bretter, Tor
  c*=0.82+0.18*step(0.12,fract(u/0.28+s1))*nr+0.12*(1.0-nr);float dr=fcv(u,f.x,Wd*0.5-min(1.7,Wd*0.3),Wd*0.5+min(1.7,Wd*0.3))*fcv(y,f.y,0.0,min(3.2,H*0.75))*step(0.5,s4);c=mix(c,wall*0.45,dr);}
 else if(vFac>2.5){// Kirche: hohe schmale Fenster
  float n=max(1.0,floor(Wd/4.2)),cw=Wd/n;float x=mod(u,cw)-cw*0.5,h0=H*0.3,h1=H*0.72;float ar=h1-x*x*1.6;float w=fst(u-(cw-1.1)*0.5,f.x,cw,1.1)*fcv(y,f.y,h0,ar)*step(5.0,H);c=mix(c,vec3(0.06,0.07,0.09),w*0.9);winMask=w;winLit=w*0.35;}
 else if(vFac>1.5){// Gewerbe und Industrie: Blechpaneele mit Fensterband und Toren, hohe Bauten als Büro mit Bändern
  if(H>9.5||s1<0.35){float fl=max(1.0,floor(H/3.5+0.2)),fh=H/fl,n=max(1.0,floor(Wd/1.6)),cw=Wd/n;float b=fst(y-1.0,f.y,fh,fh*0.46)*fcv(u,f.x,0.5,Wd-0.5);float mu=fst(u,f.x,cw,0.10);winMask=b*(1.0-mu);
   vec2 id=vec2(floor(u/cw/3.0),floor(y/fh));winLit=winMask*step(1.0-min(0.92,uLit*(0.12+1.6*s2*s2)),wh(id+sd))*(0.15+1.2*pow(wh(id*1.9+sd),3.0));/* 17.4 */c=mix(c,vec3(0.30,0.32,0.34),b*mu*0.6);c=mix(c,vec3(0.045,0.06,0.075),winMask*0.92);}
  else{c*=1.0-0.10*fst(u+s1,f.x,1.1,0.10)-0.12*fst(y,f.y,2.4,0.06);float rb=fcv(y,f.y,H-1.9,H-0.8)*fcv(u,f.x,0.8,Wd-0.8)*step(0.45,s2);float mu=fst(u,f.x,2.2,0.12);winMask=rb*(1.0-mu);winLit=winMask*step(1.0-uLit*0.5,wh(vec2(floor(u/6.6))+sd))*(0.25+0.9*wh(vec2(floor(u/6.6)*1.7)+sd));c=mix(c,vec3(0.05,0.065,0.08),winMask*0.9);
   float P=7.0+s3*5.0,gx=u-(mod(Wd,P))*0.5-P*0.5+1.8;float g=fst(gx,f.x,P,3.6)*fcv(y,f.y,0.0,min(3.8,H*0.62))*step(0.4,s4)*step(0.0,gx)*step(gx,Wd-mod(Wd,P)-P+3.7)*step(8.0,Wd);vec3 gc=s3<0.4?vec3(0.24,0.26,0.28):s3<0.7?vec3(0.42,0.42,0.40):vec3(0.16,0.22,0.30);c=mix(c,gc*(0.85+0.15*fst(y,f.y,0.5,0.42)),g);}}
 else{// Wohnhaus: Fenster mit Rahmen und Sprosse, Läden, Haustür, Mehrfamilienhäuser mit Balkonen
  bool cha=vFac>0.1;float fl=max(1.0,floor(H/2.8+0.3)),fh=H/fl,flat_=cha?0.0:step(8.5,H)*step(0.4,s2),ww=mix(0.95+0.35*s2,1.5+0.5*s3,flat_),n=max(1.0,floor(Wd/(ww+1.35+s1*0.9))),cw=Wd/n,hh_=min(1.35,fh*0.5),sl=fh*0.33,o=(cw-ww)*0.5;vec2 id=vec2(floor(u/cw),floor(y/fh));
  if(cha){// Chalet: verputztes Erdgeschoss, darüber Bohlen mit Fugen, sonnengebräunt
   float eg=fcv(y,f.y,-2.0,fh*0.98),bo=floor(y/0.21);vec3 ho=wall*(0.80+0.34*wh(vec2(bo,floor(u/3.7+wh(vec2(bo,s1))))+sd)*nr+0.17*(1.0-nr))*(1.0-0.42*fst(y,f.y,0.21,0.028));ho*=1.0-0.30*fst(y+0.12,f.y,fh,0.24)*step(fh*0.8,y);c=mix(ho,vec3(0.74,0.71,0.65)*(0.93+0.07*vrn(pq*2.0)),eg);}
  float has=mix(0.88,step(0.12,wh(id*1.3+sd+vNo.xz)),nr);float dr=0.0;if(s4>0.5&&abs(id.x-floor(n*s3))<0.5){dr=fcv(mod(u,cw)-cw*0.5,f.x,-0.55,0.55)*fcv(y,f.y,0.0,2.15);if(id.y<0.5)has=0.0;}
  float wy=fst(y-sl,f.y,fh,hh_),w=fst(u-o,f.x,cw,ww)*wy*has;
  // Fenster sitzen 16 cm tief in der Wand: Rahmen und Glas entlang des Blickstrahls verschoben, dazwischen die Leibung
  vec2 pr=clamp((sx?vec2(vVl.z,vVl.y):vVl.xy)/max(abs(sx?vVl.x:vVl.z),0.05),-4.0,4.0)*nr,p2=vec2(u,y)+pr*0.16,p3=vec2(u,y)+pr*0.42;
  float wi=fst(p2.x-o,f.x,cw,ww)*fst(p2.y-sl,f.y,fh,hh_)*w,ig=fst(p2.x-o-0.08,f.x,cw,ww-0.16)*fst(p2.y-sl-0.08,f.y,fh,hh_-0.16)*w;float sp=fst(p2.x-cw*0.5+0.03,f.x,cw,0.06);ig*=1.0-sp*0.9;
  float lad=step(0.42,s1)*(1.0-flat_)*step(ww+1.15,cw)*(fst(u-o+0.52,f.x,cw,ww+1.04)*wy*has-w);vec3 lc=s3<0.3?vec3(0.06,0.14,0.09):s3<0.55?vec3(0.16,0.08,0.05):s3<0.8?vec3(0.20,0.22,0.23):vec3(0.10,0.15,0.24);
  c=mix(c,lc*(0.8+0.2*fst(y,f.y,0.12,0.09)),clamp(lad,0.0,1.0));{float si=fst(u-o+0.07,f.x,cw,ww+0.14)*has,sb=1.0-step(0.5,dr);c*=1.0-0.30*si*fst(y-sl+0.24,f.y,fh,0.16)*sb;c=mix(c,vec3(0.50,0.49,0.46),si*fst(y-sl+0.09,f.y,fh,0.09)*sb);/* Fensterbank mit Schatten */
   c=mix(c,wall*(p2.y-sl-floor((y-sl)/fh)*fh>hh_?0.42:0.66),clamp(w-wi,0.0,1.0));vec3 ra=s3<0.62?vec3(0.62,0.61,0.58):s3<0.82?vec3(0.085,0.09,0.095):vec3(0.24,0.145,0.075);c=mix(c,ra,clamp(wi-ig,0.0,1.0));
   float xw=(mod(p3.x,cw)-o)/ww,yw=(mod(p3.y,fh)-sl)/hh_,k1=wh(id*2.3+sd),k2=wh(id*4.1+sd);vec3 gl=vec3(0.030,0.038,0.048)+vec3(0.05,0.042,0.034)*k2*(1.0-yw)*nr;/* Zimmer dunkel, Vorhänge oder Storen hinter dem Glas */
   gl=mix(gl,mix(vec3(0.36,0.34,0.31),vec3(0.30,0.24,0.18),k2)*(0.75+0.25*fst(p3.x,f.x,0.11,0.06)),step(0.52,k1)*(1.0-smoothstep(0.20,0.27,min(xw,1.0-xw)))*nr);gl=mix(gl,vec3(0.40,0.39,0.37)*(0.82+0.18*fst(p3.y,f.y,0.07,0.05)),step(k1,0.16)*smoothstep(k2*0.8-0.02,k2*0.8+0.02,yw)*nr);c=mix(c,gl,ig*0.95);}
  if(flat_>0.5&&(abs(vNo.z)>0.5)==(s1>0.5)){float ba=fst(u,f.x,cw*2.0,cw)*step(u,floor(n*0.5)*2.0*cw+0.01);float re=ba*fst(y-fh*0.08,f.y,fh,fh*0.84)*step(fh*0.9,y);c=mix(c,c*0.42,re*0.75);c=mix(c,wall*(0.75+0.2*s3),ba*fst(y,f.y,fh,1.0)*step(fh*0.9,y)*0.9);c=mix(c,vec3(0.5,0.5,0.49),ba*fst(y+0.1,f.y,fh,0.16)*step(fh*0.9,y));ig*=1.0-ba*0.5;}
  c=mix(c,vec3(0.10,0.07,0.05)+vec3(0.12,0.10,0.08)*s1,dr);winMask=ig;{/* 17.4: jedes Haus eigene Belegung (manche dunkel), Zimmer verschieden hell, Rollläden teils unten, oben am Fenster heller (Deckenlampe) */
   float oc=clamp(uLit*(0.12+1.75*pow(wh(sd*1.37+3.3),1.5)),0.0,0.92),hb=wh(id*1.7+sd),wf=clamp((mod(y,fh)-sl)/hh_,0.0,1.0),ro=wh(id*3.1+sd),roll=ro>0.62?smoothstep(0.0,0.04,wf-(1.0-ro)*2.4)*0.95:0.0;
   winTon=wh(id*5.3+sd);winLit=ig*mix(oc*0.42,step(1.0-oc,wh(id+sd*0.37+vNo.xz*3.1))*(0.12+1.2*hb*hb*hb+0.25*hb)*(0.62+0.55*wf)*(1.0-roll*nr),1.0-smoothstep(0.55,1.5,max(f.x,f.y)));}}
 diffuseColor.rgb=c;}
`;
function wallMaterial(){
  const m=windowShader(new THREE.MeshStandardMaterial({roughness:0.9})),ob=m.onBeforeCompile;
  m.onBeforeCompile=sh=>{ob(sh);Object.assign(sh.uniforms,ORU);sh.uniforms.uHS=HSUN;
    const fl=t=>t.replace('varying vec3 vSz;varying vec2 vSeed;','flat varying vec3 vSz;flat varying vec2 vSeed;');sh.vertexShader=fl(sh.vertexShader);sh.fragmentShader=fl(sh.fragmentShader);/* je Haus konstant, sonst rauscht floor() */
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SLV+'attribute float aTop;attribute float iFac;attribute vec3 iRoof;flat varying float vTop;flat varying float vFac;flat varying vec3 vRoof;varying vec3 vWPh,vVl;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvSl=iSl;vTop=aTop;vFac=iFac;vRoof=iRoof;vWPh=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;{vec3 dv=vWPh-cameraPosition;vVl=vec3(dot(dv,normalize(instanceMatrix[0].xyz)),dv.y,dot(dv,normalize(instanceMatrix[2].xyz)));}');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SLF+'flat varying float vTop;flat varying float vFac;flat varying vec3 vRoof;varying vec3 vWPh,vVl;\n'+FILT+ORTHO_GLSL_HEAD)
      .replace(/if\(abs\(vNo\.y\)<0\.5\)\{float u=[\s\S]*?diffuseColor\.rgb\*=0\.55;\}/,'')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+FACADE)
      .replace('#include <lights_physical_fragment>',SLS('vWPh')+HFADE('vWPh')+'#include <lights_physical_fragment>');
  };
  m.customProgramCacheKey=()=>'osmWall3';return m;}
// Winter: Dachflächen (nach oben zeigend) verschneit – Weltnormale aus der Blicknormale
export function winterRoofs(m,key){const o=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(o)o(sh,r);sh.uniforms.orSea=ORU.orSea;sh.uniforms.orMo=ORU.orMo;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>'+ORSEA).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 nWw=inverseTransformDirection(normal,viewMatrix);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.8,0.83,0.87),orSea.x*smoothstep(orMo.x-60.0,orMo.x+120.0,(cameraPosition.y-(vec4(vViewPosition,0.0)*viewMatrix).y))*smoothstep(0.1,0.42,abs(nWw.y))*0.9);}`);};
  m.customProgramCacheKey=()=>key||'winterRoof';return m;}
function roofMaterial(){
  const m=new THREE.MeshStandardMaterial({roughness:0.85,flatShading:true});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,ORU);sh.uniforms.uHS=HSUN;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SLV+'attribute float aRid,aDa,aKl,aTl;attribute vec3 aOf;attribute float iRid;attribute vec3 iWal;flat varying float vTl;varying vec3 vWal;varying vec3 vRl;varying vec3 vWPr;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 dS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float klein=step(1.5,iRid),rid=iRid-2.0*klein;transformed.z*=mix(1.0,rid,aRid);transformed+=aOf*vec3(1.0-0.5*klein,1.0,1.0-0.5*klein)/dS;if(aDa>0.5)transformed.y=1.0-2.0*abs(transformed.x);if(aKl>0.5&&(aKl<1.5)!=(rid>0.99))transformed=vec3(0.0);vTl=aTl;vWal=iWal;vRl=transformed*dS;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvSl=iSl;vWPr=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SLF+'flat varying float vTl;varying vec3 vWPr;varying vec3 vWal;varying vec3 vRl;\n'+FILT+ORTHO_GLSL_HEAD)
      .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 nW=normalize(cross(dFdx(vRl),dFdy(vRl)));if(nW.y<0.0)nW=-nW;/* 16.26: aus den kleinen Hauskoordinaten – aus den Weltkoordinaten (60 km) war die Neigung verrauscht, Giebel flimmerten */
 if(vTl>0.5&&vTl<1.5){nW.y=0.2;diffuseColor.rgb=mix(vWal*0.80,vec3(0.21,0.145,0.095),step(0.45,fract(vWal.r*37.0+vWal.b*91.0)))*(0.86+0.14*fst(vRl.z,max(fwidth(vRl.z),1e-3),0.16,0.145));}/* Untersicht und Bretter: gestrichen oder Holz */
 else if(nW.y<0.12||vTl>1.5)diffuseColor.rgb=vWal*(0.92-0.10*fcv(vRl.y,max(fwidth(vRl.y),1e-3),-1.0,0.12));/* Giebel = Wand */
 else{float fr=max(fwidth(vRl.y),1e-3);diffuseColor.rgb*=1.0-0.22*fst(vRl.y,fr,0.26,0.07);vec2 zi=floor(vRl.yz*vec2(3.8,3.6));float zh=fract(sin(dot(zi,vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb*=1.0+(0.30*zh-0.15-0.10*fst(vRl.z,max(fwidth(vRl.z),1e-3),0.278,0.03))*smoothstep(0.5,0.1,fr);diffuseColor.rgb*=0.90+0.20*vrn(vRl.yz*0.45+vWal.rb*50.0);}
 if(nW.y>0.3){vec4 o4=orthoAt(vWPr.xz);diffuseColor.rgb=mix(diffuseColor.rgb,o4.rgb*0.8,o4.a*0.75);}
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.82,0.85,0.88),orSea.x*smoothstep(orMo.x-60.0,orMo.x+120.0,(cameraPosition.y-(vec4(vViewPosition,0.0)*viewMatrix).y))*smoothstep(0.1,0.42,nW.y)*0.9);}`).replace('#include <lights_physical_fragment>',SLS('vWPr')+HFADE('vWPr')+'#include <lights_physical_fragment>');
  };
  m.customProgramCacheKey=()=>'osmRoof4';return m;}

// Kollision: gedrehte Quader (Mitte x,z, cos/sin, halbe Breite/Länge, Oberkante) in einem Raster aus Zellen
export function hitIndex(C=48){
  const B=[],cells=new Map(),K=(i,j)=>(i+8000)*20000+(j+8000);
  return {get n(){return B.length/7;},
    add(x,z,ca,sa,hw,hd,top){const k=B.length;B.push(x,z,ca,sa,hw,hd,top);const ex=Math.abs(hw*ca)+Math.abs(hd*sa)+6,ez=Math.abs(hw*sa)+Math.abs(hd*ca)+6;
      for(let i=Math.floor((x-ex)/C);i<=Math.floor((x+ex)/C);i++)for(let j=Math.floor((z-ez)/C);j<=Math.floor((z+ez)/C);j++){const key=K(i,j);let L=cells.get(key);if(!L)cells.set(key,L=[]);L.push(k);}},
    hit(x,z,y,r){const L=cells.get(K(Math.floor(x/C),Math.floor(z/C)));if(!L)return false;
      for(const k of L){if(y>B[k+6])continue;const dx=x-B[k],dz=z-B[k+1],u=dx*B[k+2]-dz*B[k+3],v=dx*B[k+3]+dz*B[k+2];if(Math.abs(u)<B[k+4]+r&&Math.abs(v)<B[k+5]+r)return true;}return false;}};
}

// opt: {S, skip(x,z,r) → true = hier nicht bauen, obstacle(x0,z0,x1,z1,top) → true = im Weg eines Flugzeugs, radius, lights}
export function createHouses(scene,D,opt){
  const {H,esc,NB}=D,S=opt.S,Q=H.q,BLK=H.blk,HALF=H.half,ecke=id=>({bx:id%NB,bz:Math.floor(id/NB)});
  const R=Math.min(opt.radius||8000,LOWMEM?3500:1e9),DROP=R+2500;
  const WG=wallGeo(),RG=roofGeo(),RN=LOWMEM?null:roofNah(),wallMat=wallMaterial(),roofMat=roofMaterial();
  const live=new Map(),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),p=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),col=new THREE.Color();
  let count=0;
  // Bauen eines Blocks: Rechtecke dekodieren, ausschliessen (echte swisstopo-Gebäude, Flugplätze, Schneisen), Instanzen füllen
  function* build(id){
    const B=D.blocks.get(id),P=D.P;if(!B)return null;
    const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF,check=opt.near?opt.near(x0,z0,x0+BLK,z0+BLK):true;
    const n=B.n,nW=n+Math.ceil(n/3)+4,wm=new Float32Array(nW*16),wc=new Float32Array(nW*3),wr=new Float32Array(nW*3),wf=new Float32Array(nW),wsl=new Float32Array(nW*2),rsl=new Float32Array(n*2),rwl=new Float32Array(n*3),ch=[],rm=new Float32Array(n*16),rc=new Float32Array(n*3),rr=new Float32Array(n);
    let nw=0,nr=0,zq=0,e=B.e;const HI=hitIndex(),hd=[];
    // 16.28: Alpental? (Berge ringsum deutlich höher) → Chalets; Südtessin → Steinhäuser bleiben verputzt
    let ring=-1e9;for(let i=0;i<12;i++)for(const D of[1500,2800,4200])ring=Math.max(ring,S.heightAt(x0+BLK/2+Math.cos(i*.5236)*D,z0+BLK/2+Math.sin(i*.5236)*D));const sued=opt.sued?opt.sued(x0+BLK/2,z0+BLK/2):false;
    for(let k=0;k<n;k++){const j=B.s+k;if(k%40===39)yield;
      zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));const xq=P.x0l[j]|(P.x0h[j]<<8);
      let w=P.w[j],d=P.d[j];w=w===255?esc[e++]*0.25:w<128?w*0.25:32+(w-128);d=d===255?esc[e++]*0.25:d<128?d*0.25:32+(d-128);
      const x=x0+xq*Q,z=z0+zq*Q,a=P.ang[j]/128*Math.PI,hc=P.he[j],he0=hc<=200?hc*0.25:50+(hc-200)*2.5,kc=P.k[j];
      let sh=kc&7,fac=(kc>>5)&3;const pc=(kc>>3)&3;if(fac===0&&w*d>300&&check&&opt.flug&&opt.flug(x,z))fac=1;/* 17.23: grosse Bauten am Flugplatz sind Hallen, keine Wohnblöcke */if(sh===4)sh=1;// Pultdach als flaches Satteldach
      if(sh===3&&(Math.max(w,d)>18||check&&opt.flug&&opt.flug(x,z,320)))sh=0;/* 17.23: auch kein Kirchturmdach auf dem Kontrollturm */// grosse «Türme» (Kühlturm Leibstadt/Gösgen, Silos): kein riesiger Spitzhelm
      // Sockel und Mindesthöhe: GWR zählt nur Vollgeschosse – Wohnhäuser stehen auf einem Sockel, Bauernhäuser haben hohe Wände unter dem Dach
      const he=fac===0?Math.max(he0+0.6,w*d>60?3.9:3):fac===1&&w*d>120?Math.max(he0,4.2):he0;
      const hr=sh===0?(w*d>60?0.5:0.3):sh===3?w*SPK[pc]:Math.min(fac===3?11:7.5,w*0.5*PITCH[pc]);
      if(opt.wet&&opt.wet(x,z)||check&&opt.skip(x,z,Math.max(w,d)*0.5))continue;
      const ca=Math.cos(a),sa=Math.sin(a),hx=w*0.5,hz=d*0.5;
      // Ecken: lokale x (w) → (cos a, −sin a), lokale z (d) → (sin a, cos a)
      let y0=1e9,y1=-1e9;
      for(const [u,v] of [[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]]){const y=S.heightAt(x+u*ca+v*sa,z-u*sa+v*ca);if(y<y0)y0=y;if(y>y1)y1=y;}
      if(y1-y0>Math.max(12,he*1.5))continue;// steiler Hang: lieber weglassen als schweben
      const base=y0-0.6,top=Math.max((y0+y1)*0.5+he,y1+he*0.85);
      if(check&&opt.obstacle(x-hz,z-hz,x+hz,z+hz,top+(sh?hr:0)))continue;
      q.setFromAxisAngle(UP,a);HI.add(x,z,ca,sa,hx,hz,top+(sh?hr*0.6:0));
      m4.compose(p.set(x,base,z),q,sc.set(w,top-base,d));m4.toArray(wm,nw*16);
      const h1=((j*2654435761)>>>0)/4294967296,h2=((j*40503+zq*131+xq*7)>>>0)%9973;
      const WP=WALLS[fac],RP=sh===0?FLAT:sh===3?SPIRE:ROOFS[fac];let wcol=WP[h2%WP.length],rcol=RP[(h2>>3)%RP.length];
      // Alpen: Dächer aus Stein/Blech, kleine Häuser oft aus Holz
      if(y0>1050){if(sh&&sh!==3&&fac!==2)rcol=ALP[h2%3];if(fac===0&&he<9&&h2%3!==0&&sued)wcol=WOOD[h2%3];}
      const alp=!sued&&fac===0&&(y0>1050||y0>540&&ring-y0>850),stil=alp&&he<11&&w*d<360&&h2%7!==0?1:sued?2:0;/* grosse Hotels und Mehrfamilienhäuser bleiben verputzt */if(stil===1){wcol=WOOD[h2%5===4?1:h2%3];if(y0<=1050&&sh&&sh!==3)rcol=h2%2?ALP[h2%3]:rcol;}
      if(fac===0&&w*d>38)hd.push(x,z,base,top,w,d,a,fac,sh,hr,stil,(j*7919+13)&0xffffff,rcol.r,rcol.g,rcol.b);
      col.copy(wcol).multiplyScalar(0.94+h1*0.1);col.toArray(wc,nw*3);
      rcol.toArray(wr,nw*3);wf[nw]=stil===1?.25:fac;const sl=slopeOf(S,x,z);wsl.set(sl,nw*2);nw++;
      if(sh){const ov=sh===3?1.04:(fac===0?1:0.5);
        m4.compose(p.set(x,top,z),q,sc.set(sh===3?w*1.04:w+ov*0.9,Math.max(0.5,hr),sh===3?d*1.04:d+ov*0.8));m4.toArray(rm,nr*16);
        col.copy(rcol).multiplyScalar(0.9+h1*0.2);col.toArray(rc,nr*3);
        rr[nr]=(sh===2?Math.max(0,1-w/Math.max(d,0.1)):sh===3?0:1)+(fac===0?0:2);/* +2: schmaler Dachvorsprung */rsl.set(sl,nr*2);wcol.toArray(rwl,nr*3);nr++;
        // Kamin bei jedem ~4. Wohnhaus: kleiner Klotz am First, Quelle für Kaminrauch im Winter
        if(fac===0&&(sh===1||sh===2)&&h2%4===1&&nw<nW&&w>5){const off=d*0.22*((h2&2)?1:-1),cx=x+sa*off,cz=z+ca*off,cy=top+hr*0.55;
          m4.compose(p.set(cx,cy,cz),q,sc.set(0.7,hr*0.45+1.1,0.7));m4.toArray(wm,nw*16);col.set(0x8a5a48);col.toArray(wc,nw*3);col.set(0x5a5450).toArray(wr,nw*3);wf[nw]=1;wsl.set(sl,nw*2);nw++;
          ch.push(cx,cy+hr*0.45+1.2,cz);}}
    }
    if(!nw)return {ms:[],n:0,HI};
    yield;
    const g1=WG.clone();g1.setAttribute('iFac',new THREE.InstancedBufferAttribute(wf.subarray(0,nw),1));g1.setAttribute('iSl',new THREE.InstancedBufferAttribute(wsl.subarray(0,nw*2),2));g1.setAttribute('iRoof',new THREE.InstancedBufferAttribute(wr.subarray(0,nw*3),3));
    const M1=new THREE.InstancedMesh(g1,wallMat,nw);M1.instanceMatrix=new THREE.InstancedBufferAttribute(wm.subarray(0,nw*16),16);M1.instanceColor=new THREE.InstancedBufferAttribute(wc.subarray(0,nw*3),3);
    M1.count=nw;M1.computeBoundingSphere();M1.matrixAutoUpdate=false;M1.frustumCulled=true;const ms=[M1];
    yield;if(nr){const g2=RG.clone();g2.setAttribute('iRid',new THREE.InstancedBufferAttribute(rr.subarray(0,nr),1));
      g2.setAttribute('iSl',new THREE.InstancedBufferAttribute(rsl.subarray(0,nr*2),2));g2.setAttribute('iWal',new THREE.InstancedBufferAttribute(rwl.subarray(0,nr*3),3));const M2=new THREE.InstancedMesh(g2,roofMat,nr);M2.instanceMatrix=new THREE.InstancedBufferAttribute(rm.subarray(0,nr*16),16);M2.instanceColor=new THREE.InstancedBufferAttribute(rc.subarray(0,nr*3),3);
      M2.count=nr;M2.computeBoundingSphere();M2.matrixAutoUpdate=false;ms.push(M2);if(RN){const gn=RN.clone();for(const k of['iRid','iSl','iWal'])gn.setAttribute(k,g2.attributes[k]);M2.userData.dach=[g2,gn];}}
    for(const m of ms){scene.add(m);}
    return {ms,n:nw,HI,x0,z0,ch:new Float32Array(ch),hd:new Float32Array(hd)};
  }
  function drop(id){const L=live.get(id);if(!L)return;for(const m of L.ms){scene.remove(m);for(const g of m.userData.dach||[m.geometry])g.dispose();m.dispose();}count-=L.n;live.delete(id);}
  // Ferne Häuser (R … RF): einfache Klötze in Dachfarbe, damit beim Näherkommen nichts aus dem Nichts auftaucht
  const RF=LOWMEM?0:Math.max(R*1.9,11000),far=new Map(),FG=new THREE.BoxGeometry(1,1,1).translate(0,0.5,0);{const I=[...FG.index.array];I.splice(18,6);FG.setIndex(I);FG.clearGroups();}/* ohne Boden */
  const farMat=new THREE.MeshLambertMaterial({color:0xffffff});winterRoofs(farMat,'osmFar');
  // 15.20 (Arbeitsliste 22): ferne Häuser gehen mit der Distanz in die Farbe des Luftbilds über – sonst flimmern sie an den Hängen als weisse
  // und rote Punkte (ein Haus ist auf 10 km kleiner als ein Pixel; das Luftbild zeigt das Dorf ohnehin)
  {const o=farMat.onBeforeCompile,uR=new THREE.Vector2(R*0.8,RF);farMat.onBeforeCompile=(sh,r)=>{o(sh,r);Object.assign(sh.uniforms,ORU);sh.uniforms.uFarR={value:uR};sh.uniforms.uHS=HSUN;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SLV+'varying vec3 vWPf;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvSl=iSl;vWPf=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SLF+'varying vec3 vWPf;uniform vec2 uFarR;\n'+ORTHO_GLSL_HEAD).replace('#include <color_fragment>',`#include <color_fragment>
{float fk=smoothstep(uFarR.x,uFarR.y,distance(vWPf.xz,cameraPosition.xz));vec4 o4=orthoAt(vWPf.xz);diffuseColor.rgb=mix(diffuseColor.rgb,o4.rgb*0.9,fk*0.85*o4.a);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*0.45+vec3(0.026,0.036,0.019),diffuseColor.rgb*0.3+vec3(0.034,0.047,0.025),fk),1.0-o4.a);diffuseColor.rgb=mix(diffuseColor.rgb,o4.rgb*0.95,0.7*o4.a);}`+SLS('vWPf'));};}
  function* buildFar(id){const B=D.blocks.get(id),P=D.P;if(!B)return null;const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF,check=opt.near?opt.near(x0,z0,x0+BLK,z0+BLK):true;
    const n=B.n,fm=new Float32Array(n*16),fc=new Float32Array(n*3),fsl=new Float32Array(n*2);let nf=0,zq=0,e=B.e;
    for(let k=0;k<n;k++){const j=B.s+k;if(k%120===119)yield;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));const xq=P.x0l[j]|(P.x0h[j]<<8);
      let w=P.w[j],d=P.d[j];w=w===255?esc[e++]*0.25:w<128?w*0.25:32+(w-128);d=d===255?esc[e++]*0.25:d<128?d*0.25:32+(d-128);
      if(w*d<45)continue;const x=x0+xq*Q,z=z0+zq*Q;if(opt.wet&&opt.wet(x,z)||check&&opt.skip(x,z,Math.max(w,d)*0.5))continue;
      const hc=P.he[j],kc=P.k[j],sh=kc&7,fac=(kc>>5)&3,he=Math.max(hc<=200?hc*0.25:50+(hc-200)*2.5,3.5),y=S.heightAt(x,z),/* 17.3: Berghütten und Bergstationen auf Graten: das ferne Gelände ist gröber, sie schwebten darüber – aus der Ferne weglassen */grat=y>1500&&y-(S.heightAt(x+260,z)+S.heightAt(x-260,z)+S.heightAt(x,z+260)+S.heightAt(x,z-260))/4>14,h2=((j*40503+zq*131+xq*7)>>>0)%9973;if(grat)continue;
      q.setFromAxisAngle(UP,P.ang[j]/128*Math.PI);m4.compose(p.set(x,y-1.5,z),q,sc.set(w,he+1.5+(sh?Math.min(5,w*0.3):0.3),d));m4.toArray(fm,nf*16);
      const RPl=sh===0?FLAT:sh===3?SPIRE:ROOFS[fac],WP=WALLS[fac];col.copy(RPl[(h2>>3)%RPl.length]).lerp(WP[h2%WP.length],sh?0.3:0.55);col.toArray(fc,nf*3);fsl.set(slopeOf(S,x,z),nf*2);nf++;}
    if(!nf)return {ms:[]};
    yield;
    // 15.26 (28v): grosse Gebäude zuerst – ganz ferne Blöcke zeigen nur noch diese (ein Einfamilienhaus ist auf 10 km kaum ein Pixel gross)
    {const o=[...Array(nf).keys()],A=i=>Math.hypot(fm[i*16],fm[i*16+2])*Math.hypot(fm[i*16+8],fm[i*16+10]);const ar=o.map(A);o.sort((a,b)=>ar[b]-ar[a]);const a=fm.slice(0,nf*16),b=fc.slice(0,nf*3),c=fsl.slice(0,nf*2);
      o.forEach((s,d)=>{fm.set(a.subarray(s*16,s*16+16),d*16);fc.set(b.subarray(s*3,s*3+3),d*3);fsl.set(c.subarray(s*2,s*2+2),d*2);});}
    const fg=FG.clone();fg.setAttribute('iSl',new THREE.InstancedBufferAttribute(fsl.subarray(0,nf*2),2));const M=new THREE.InstancedMesh(fg,farMat,nf);M.instanceMatrix=new THREE.InstancedBufferAttribute(fm.subarray(0,nf*16),16);M.instanceColor=new THREE.InstancedBufferAttribute(fc.subarray(0,nf*3),3);
    M.count=nf;M.computeBoundingSphere();M.userData.n=nf;M.matrixAutoUpdate=false;scene.add(M);return {ms:[M]};}
  function dropFar(id){const L=far.get(id);if(!L)return;for(const m of L.ms){scene.remove(m);m.geometry.dispose();m.dispose();}far.delete(id);}
  let farWant=[];
  let lastX=1e9,lastZ=1e9,want=[],job=null,jobF=null,tF=0;
  function update(cp,force){
    const t0=performance.now();
    if(force||Math.hypot(cp.x-lastX,cp.z-lastZ)>250){lastX=cp.x;lastZ=cp.z;
      for(const id of [...live.keys()]){const b=ecke(id),cx=b.bx*BLK-HALF+BLK/2,cz=b.bz*BLK-HALF+BLK/2;if(Math.hypot(cx-cp.x,cz-cp.z)>DROP+BLK*0.7)drop(id);}
      want=[];const r=Math.ceil(R/BLK)+1,bx0=Math.floor((cp.x+HALF)/BLK),bz0=Math.floor((cp.z+HALF)/BLK);
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const bx=bx0+i,bz=bz0+j;if(bx<0||bz<0||bx>=NB||bz>=NB)continue;const id=bz*NB+bx;if(live.has(id)||!D.blocks.has(id))continue;
        const cx=bx*BLK-HALF+BLK/2,cz=bz*BLK-HALF+BLK/2,dd=Math.hypot(cx-cp.x,cz-cp.z)-BLK*0.7;if(dd<R)want.push([dd,id]);}
      want.sort((a,b)=>b[0]-a[0]);
      if(RF){farWant=[];for(const id of [...far.keys()]){const b=ecke(id),dd=Math.hypot(b.bx*BLK-HALF+BLK/2-cp.x,b.bz*BLK-HALF+BLK/2-cp.z)-BLK*0.7;if(dd>RF+2500)dropFar(id);}
        const rf=Math.ceil(RF/BLK)+1;for(let i=-rf;i<=rf;i++)for(let j=-rf;j<=rf;j++){const bx=bx0+i,bz=bz0+j;if(bx<0||bz<0||bx>=NB||bz>=NB)continue;const id=bz*NB+bx;if(far.has(id)||live.has(id)||!D.blocks.has(id))continue;
          const dd=Math.hypot(bx*BLK-HALF+BLK/2-cp.x,bz*BLK-HALF+BLK/2-cp.z)-BLK*0.7;if(dd>=R-BLK&&dd<RF)farWant.push([dd,id]);}
        farWant.sort((a,b)=>b[0]-a[0]);}}
    // 15.31: Blöcke entstehen in kleinen Schritten über mehrere Bilder (gemeinsames Budget FB), nahe zuerst
    const go=()=>force?performance.now()-t0<400:FB.left()>0.8;
    while((job||want.length)&&go()){if(!job){const [,id]=want.pop();if(live.has(id))continue;job={id,g:build(id)};}const r=job.g.next();if(r.done){const L=r.value;if(L){live.set(job.id,L);count+=L.n;}job=null;}}
    // fertige nahe Blöcke ersetzen ihre Klötze
    for(const id of far.keys())if(live.has(id))dropFar(id);
    if(!want.length&&!job)while((jobF||farWant.length)&&go()){if(!jobF){const [,id]=farWant.pop();if(far.has(id)||live.has(id))continue;jobF={id,g:buildFar(id)};}const r=jobF.g.next();if(r.done){if(r.value)far.set(jobF.id,r.value);jobF=null;}}
    if(!force&&t0-tF<180)return;tF=t0;/* 16.22: Auswahl nach Distanz fünfmal je Sekunde genügt */
    for(const L of far.values())for(const m of L.ms){const c=m.boundingSphere.center,d=Math.hypot(c.x-cp.x,c.z-cp.z)/FERN.k,f=d<8000?1:d<10500?0.45:d<13000?0.2:0;m.count=Math.ceil(m.userData.n*f);m.visible=f>0;}
    // Schatten nur nahe der Kamera
    for(const [id,L] of live){const b=ecke(id),cx=b.bx*BLK-HALF+BLK/2,cz=b.bz*BLK-HALF+BLK/2,near=Math.hypot(cx-cp.x,cz-cp.z)<4500;for(const m of L.ms){m.castShadow=near;const D=m.userData.dach;if(D){const hs=m.boundingSphere,na=Math.hypot(Math.max(Math.abs(b.bx*BLK-HALF+BLK/2-cp.x)-BLK/2,0),Math.max(Math.abs(b.bz*BLK-HALF+BLK/2-cp.z)-BLK/2,0),Math.max(0,cp.y-hs.center.y-150))<(m.geometry===D[1]?480:400);m.geometry=D[na?1:0];}}}
  }
  // Lichter für die Nacht-Ansicht aus der Ferne: jedes ~20. Gebäude
  function lights(out,every=20,skip){let e0=0;
    for(const B of D.blocks.values()){const P=D.P;const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF;let zq=0;const st=every>20?every:B.n>1600?Math.min(6,every):every;/* 15.50: in dichten Städten mehr Lichter */
      for(let k=0;k<B.n;k++){const j=B.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));if((j%st)!==0)continue;
        const x=x0+(P.x0l[j]|(P.x0h[j]<<8))*Q,z=z0+zq*Q;if(skip&&skip(x,z))continue;out.push(x+2,S.heightAt(x,z)+2.5,z+2);e0++;}}
    return e0;}
  function hit(x,z,y,r){for(const L of live.values()){if(!L.HI||!L.n)continue;if(x<L.x0-150||x>L.x0+BLK+150||z<L.z0-150||z>L.z0+BLK+150)continue;if(L.HI.hit(x,z,y,r))return true;}return false;}
  // 16.28: Häuser im Umkreis r (für dorf.js): f([x,z,Fuss,Traufe,Breite,Tiefe,Winkel,Art,Dachform,Dachhöhe,Stil,Saat,r,g,b])
  function nah(x,z,r,f){for(const L of live.values()){const H=L.hd;if(!H||x<L.x0-r||x>L.x0+BLK+r||z<L.z0-r||z>L.z0+BLK+r)continue;for(let i=0;i<H.length;i+=15)if(Math.abs(H[i]-x)<r&&Math.abs(H[i+1]-z)<r&&Math.hypot(H[i]-x,H[i+1]-z)<r)f(H.subarray(i,i+15));}}
  // Kamine nahe der Kamera (für den Rauch)
  function chimneys(cp,max=600,rad=2500){const out=[];for(const L of live.values()){if(!L.ch||!L.ch.length)continue;if(cp.x<L.x0-rad||cp.x>L.x0+BLK+rad||cp.z<L.z0-rad||cp.z>L.z0+BLK+rad)continue;
      for(let i=0;i<L.ch.length&&out.length<max*3;i+=3)if(Math.hypot(L.ch[i]-cp.x,L.ch[i+2]-cp.z)<rad)out.push(L.ch[i],L.ch[i+1],L.ch[i+2]);}return out;}
  // Test: Datensätze um einen Punkt (Lage, Grösse, Traufhöhe, Art, Bodenhöhen)
  function debugAt(px,pz,r=60){const out=[],bx=Math.floor((px+HALF)/BLK),bz=Math.floor((pz+HALF)/BLK),B=D.blocks.get(bz*NB+bx),P=D.P;if(!B)return out;const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF;let zq=0,e=B.e;
    for(let k=0;k<B.n;k++){const j=B.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));let w=P.w[j],d=P.d[j];w=w===255?esc[e++]*0.25:w<128?w*0.25:32+(w-128);d=d===255?esc[e++]*0.25:d<128?d*0.25:32+(d-128);
      const x=x0+(P.x0l[j]|(P.x0h[j]<<8))*Q,z=z0+zq*Q;if(Math.hypot(x-px,z-pz)<r)out.push({x:+x.toFixed(1),z:+z.toFixed(1),w,d,he:P.he[j]<=200?P.he[j]*0.25:50+(P.he[j]-200)*2.5,k:P.k[j],g:+S.heightAt(x,z).toFixed(1),skip:opt.skip(x,z,Math.max(w,d)*0.5)});}
    return out;}
  return {update,nah,lights,hit,chimneys,debugAt,get count(){return count;},get blocks(){return live.size;},total:H.n};
}
