// Echte Gebäude für die ganze Schweiz: Grundrisse aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL), Geschosse/Baujahr aus dem GWR (BFS).
// Daten: data/houses.txt (+ _2 …) aus tools/pipeline/osm_houses.py + houses_pack.py, Format SSH2 (Beschreibung in houses_pack.py). Jedes Gebäude = 1–4 gedrehte Rechtecke
// mit Traufhöhe, Dachform (flach, Sattel, Walm, Turmhelm) und Farben. Gezeichnet wird nur rund um die Kamera, in Blöcken zu 2 km,
// die im Lauf des Flugs nach und nach (Zeitbudget je Bild) gebaut und weit hinten wieder abgebaut werden.
import * as THREE from 'three';
import {windowShader} from './gfx.js';
import {ORU,ORTHO_GLSL_HEAD} from './ortho.js';
import {LOWMEM} from './device.js';

const OFF=typeof window!=='undefined'&&window.__OFF||null;
export const HOUSES_SRC=OFF&&OFF.houses||'data/houses.txt';

async function bytesOf(src){
  let txt;
  if(src.startsWith('data:'))txt=src.slice(src.indexOf(',')+1);
  else{const r=await fetch(src);if(!r.ok)throw new Error(src+' fehlt ('+r.status+')');txt=(await r.text()).trim();
    for(let k=2;k<9;k++){const r2=await fetch(src.replace(/\.txt$/,'_'+k+'.txt'));if(!r2.ok)break;txt+=(await r2.text()).trim();}}
  const bin=atob(txt),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  if(u8[0]===0x1f&&u8[1]===0x8b){if(typeof DecompressionStream==='undefined')throw new Error('Browser kann gzip nicht entpacken');
    return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
  return u8;}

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
  return {H,P,esc,blocks,NB,cov};
}

export function housesCover(D){
  if(!D)return ()=>false;const N=D.H.cov.n,R=D.H.cov.res,h=D.H.half,c=D.cov;
  return (x,z)=>{const i=Math.floor((x+h)/R),j=Math.floor((z+h)/R);return i>=0&&j>=0&&i<N&&j<N&&c[j*N+i]===1;};}

// Farben je Art (0 Wohnhaus, 1 Scheune/Schopf, 2 Gewerbe/Industrie, 3 Kirche/Turm); welche aus der Palette, entscheidet der Ort (fest, nicht zufällig)
const C3=a=>a.map(c=>new THREE.Color(c));
const WALLS=[C3([0xf1ede4,0xece3cf,0xe3d6bd,0xd8d6d0,0xefe2b6,0xead0c0,0xd9e0e2,0xdccdb0,0xf1ede4,0xece3cf]),C3([0x8a5e3a,0x6e4a2e,0x8a5e3a,0xc5c8ca,0xe3d6bd]),
  C3([0xa9adb0,0xc5c8ca,0xbfbcb4,0xd8d6d0,0x9aa3a8]),C3([0xf3f0e8,0xece6d8])];
const ROOFS=[C3([0x9c4a33,0x9c4a33,0x9c4a33,0x7e3a2a,0x7e3a2a,0x7a4a36,0x5a3d30,0x4a4a4e,0x77777a,0x8a4b35]),C3([0x77777a,0x77777a,0x5a3d30,0x4a4a4e,0x9c4a33,0x3f4246]),
  C3([0x77777a,0x8a8680,0x3f4246,0x9a968e]),C3([0x9c4a33,0x4a4a4e,0x7e3a2a])];
const FLAT=C3([0x9a968e,0x9a968e,0xb4b2ac,0x4e4e50,0x6f7f58,0x8a8680,0x7d7b76]),SPIRE=C3([0x5f8f78,0x3f4246,0x9c4a33,0x5f8f78]),ALP=C3([0x8a8680,0x3f4246,0x6e6a64]),WOOD=C3([0x8a5e3a,0x6e4a2e]);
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

// 15.20 (Arbeitsliste 20/22): Häuser ab etwa 1,2 km mit der Distanz zur Luftbildfarbe hin abtönen – keine grellweissen Punkte an den Hängen
// 15.23 (22): Häuser am schattigen Hang so dunkel wie der Hang selbst (iSl = Geländeneigung am Haus) – die Sonne schien bisher auch auf Dörfer im Schattenhang
export const HSUN={value:new THREE.Vector3(0,1,0)};
const SLV='attribute vec2 iSl;varying vec2 vSl;',SLF='varying vec2 vSl;uniform vec3 uHS;',SLS=v=>`\n{float nl=dot(normalize(vec3(-vSl.x,1.0,-vSl.y)),normalize(uHS));float hs=clamp(nl/max(uHS.y,0.15),0.28,1.0);diffuseColor.rgb*=mix(1.0,hs,smoothstep(200.0,1800.0,distance(${v}.xz,cameraPosition.xz)));}\n`;
const slopeOf=(S,x,z)=>[(S.heightAt(x+45,z)-S.heightAt(x-45,z))/90,(S.heightAt(x,z+45)-S.heightAt(x,z-45))/90];
const HFADE=v=>`\n{float hk=smoothstep(700.0,4500.0,distance(${v}.xz,cameraPosition.xz));vec4 h4=orthoAt(${v}.xz);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*0.38+vec3(0.030,0.042,0.022),h4.rgb*0.95,h4.a),hk*0.8);}\n`;
// Gleiches Abtönen für beliebige Hausmaterialien (generierte Dörfer in world3d): eigene Weltposition, Einsatz vor der Beleuchtung
export function distFade(m){const o=m.onBeforeCompile,key0=String(m.customProgramCacheKey());m.onBeforeCompile=(sh,r)=>{if(o)o(sh,r);Object.assign(sh.uniforms,ORU);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPd;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#ifdef USE_INSTANCING\nvWPd=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n#else\nvWPd=(modelMatrix*vec4(transformed,1.0)).xyz;\n#endif');
  const head=sh.fragmentShader.includes('uniform vec4 orSea;')?ORTHO_GLSL_HEAD.replace('uniform vec4 orSea;',''):ORTHO_GLSL_HEAD;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPd;\n'+head).replace('#include <lights_physical_fragment>',HFADE('vWPd')+'#include <lights_physical_fragment>');};
  m.customProgramCacheKey=()=>key0+'_df';return m;}
function wallMaterial(){
  const m=windowShader(new THREE.MeshStandardMaterial({roughness:0.9})),ob=m.onBeforeCompile;
  m.onBeforeCompile=sh=>{ob(sh);Object.assign(sh.uniforms,ORU);sh.uniforms.uHS=HSUN;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SLV+'attribute float aTop;attribute float iFac;attribute vec3 iRoof;varying float vTop;varying float vFac;varying vec3 vRoof;varying vec3 vWPh;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvSl=iSl;vTop=aTop;vFac=iFac;vRoof=iRoof;vWPh=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SLF+'varying float vTop;varying float vFac;varying vec3 vRoof;varying vec3 vWPh;\n'+ORTHO_GLSL_HEAD)
      .replace('if(abs(vNo.y)<0.5){','if(abs(vNo.y)<0.5&&vFac<0.5||abs(vNo.y)<0.5&&vFac>1.5&&vFac<2.5){')
      .replace('float tall=step(16.0,vSz.y);','float tall=max(step(16.0,vSz.y),step(1.5,vFac));')
      .replace('#include <lights_physical_fragment>',SLS('vWPh')+HFADE('vWPh')+'#include <lights_physical_fragment>')
      .replace('else if(vNo.y>0.5&&vSz.y>16.0){diffuseColor.rgb*=0.55;}',
        // Flachdach: Dachfarbe, wo ein Luftbild liegt dessen Farbe
        `else if(vTop>0.5){vec3 c=pow(vRoof,vec3(2.2));vec4 o4=orthoAt(vWPh.xz);c=mix(c,o4.rgb*0.82,o4.a*0.8);c=mix(c,vec3(0.80,0.83,0.87),orSea.x*0.6);diffuseColor.rgb=c;}`);
  };
  m.customProgramCacheKey=()=>'osmWall';return m;}
// Winter: Dachflächen (nach oben zeigend) verschneit – Weltnormale aus der Blicknormale
export function winterRoofs(m,key){const o=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(o)o(sh,r);sh.uniforms.orSea=ORU.orSea;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 orSea;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 nWw=inverseTransformDirection(normal,viewMatrix);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.8,0.83,0.87),orSea.x*smoothstep(0.1,0.42,abs(nWw.y))*0.9);}`);};
  m.customProgramCacheKey=()=>key||'winterRoof';return m;}
function roofMaterial(){
  const m=new THREE.MeshStandardMaterial({roughness:0.85,flatShading:true});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,ORU);sh.uniforms.uHS=HSUN;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SLV+'attribute float aRid;attribute float iRid;varying vec3 vWPr;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z*=mix(1.0,iRid,aRid);')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvSl=iSl;vWPr=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SLF+'varying vec3 vWPr;\n'+ORTHO_GLSL_HEAD)
      .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 nW=normalize(cross(dFdx(vWPr),dFdy(vWPr)));if(nW.y<0.0)nW=-nW;
 if(nW.y>0.3){vec4 o4=orthoAt(vWPr.xz);diffuseColor.rgb=mix(diffuseColor.rgb,o4.rgb*0.8,o4.a*0.75);}
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.82,0.85,0.88),orSea.x*smoothstep(0.1,0.42,nW.y)*0.9);}`).replace('#include <lights_physical_fragment>',SLS('vWPr')+HFADE('vWPr')+'#include <lights_physical_fragment>');
  };
  m.customProgramCacheKey=()=>'osmRoof';return m;}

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
  const {H,P,esc,blocks,NB}=D,S=opt.S,Q=H.q,BLK=H.blk,HALF=H.half;
  const R=Math.min(opt.radius||8000,LOWMEM?3500:1e9),DROP=R+2500;
  const WG=wallGeo(),RG=roofGeo(),wallMat=wallMaterial(),roofMat=roofMaterial();
  const live=new Map(),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),p=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),col=new THREE.Color();
  let count=0;
  // Bauen eines Blocks: Rechtecke dekodieren, ausschliessen (echte swisstopo-Gebäude, Flugplätze, Schneisen), Instanzen füllen
  function build(id){
    const B=blocks.get(id);if(!B)return null;
    const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF,check=opt.near?opt.near(x0,z0,x0+BLK,z0+BLK):true;
    const n=B.n,nW=n+Math.ceil(n/3)+4,wm=new Float32Array(nW*16),wc=new Float32Array(nW*3),wr=new Float32Array(nW*3),wf=new Float32Array(nW),wsl=new Float32Array(nW*2),rsl=new Float32Array(n*2),ch=[],rm=new Float32Array(n*16),rc=new Float32Array(n*3),rr=new Float32Array(n);
    let nw=0,nr=0,zq=0,e=B.e;const HI=hitIndex();
    for(let k=0;k<n;k++){const j=B.s+k;
      zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));const xq=P.x0l[j]|(P.x0h[j]<<8);
      let w=P.w[j],d=P.d[j];w=w===255?esc[e++]*0.25:w<128?w*0.25:32+(w-128);d=d===255?esc[e++]*0.25:d<128?d*0.25:32+(d-128);
      const x=x0+xq*Q,z=z0+zq*Q,a=P.ang[j]/128*Math.PI,hc=P.he[j],he0=hc<=200?hc*0.25:50+(hc-200)*2.5,kc=P.k[j];
      let sh=kc&7;const pc=(kc>>3)&3,fac=(kc>>5)&3;if(sh===4)sh=1;// Pultdach als flaches Satteldach
      if(sh===3&&Math.max(w,d)>18)sh=0;// grosse «Türme» (Kühlturm Leibstadt/Gösgen, Silos): kein riesiger Spitzhelm
      // Sockel und Mindesthöhe: GWR zählt nur Vollgeschosse – Wohnhäuser stehen auf einem Sockel, Bauernhäuser haben hohe Wände unter dem Dach
      const he=fac===0?Math.max(he0+0.6,w*d>60?3.9:3):fac===1&&w*d>120?Math.max(he0,4.2):he0;
      const hr=sh===0?(w*d>60?0.5:0.3):sh===3?w*SPK[pc]:Math.min(fac===3?11:7.5,w*0.5*PITCH[pc]);
      if(check&&opt.skip(x,z,Math.max(w,d)*0.5))continue;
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
      if(y0>1050){if(sh&&sh!==3&&fac!==2)rcol=ALP[h2%3];if(fac===0&&he<9&&h2%3!==0)wcol=WOOD[h2&1];}
      col.copy(wcol).multiplyScalar(0.94+h1*0.1);col.toArray(wc,nw*3);
      rcol.toArray(wr,nw*3);wf[nw]=fac;const sl=slopeOf(S,x,z);wsl.set(sl,nw*2);nw++;
      if(sh){const ov=sh===3?1.04:(fac===0?1:0.5);
        m4.compose(p.set(x,top,z),q,sc.set(sh===3?w*1.04:w+ov*0.9,Math.max(0.5,hr),sh===3?d*1.04:d+ov*0.8));m4.toArray(rm,nr*16);
        col.copy(rcol).multiplyScalar(0.9+h1*0.2);col.toArray(rc,nr*3);
        rr[nr]=sh===2?Math.max(0,1-w/Math.max(d,0.1)):sh===3?0:1;rsl.set(sl,nr*2);nr++;
        // Kamin bei jedem ~4. Wohnhaus: kleiner Klotz am First, Quelle für Kaminrauch im Winter
        if(fac===0&&(sh===1||sh===2)&&h2%4===1&&nw<nW&&w>5){const off=d*0.22*((h2&2)?1:-1),cx=x+sa*off,cz=z+ca*off,cy=top+hr*0.55;
          m4.compose(p.set(cx,cy,cz),q,sc.set(0.7,hr*0.45+1.1,0.7));m4.toArray(wm,nw*16);col.set(0x8a5a48);col.toArray(wc,nw*3);col.set(0x5a5450).toArray(wr,nw*3);wf[nw]=1;wsl.set(sl,nw*2);nw++;
          ch.push(cx,cy+hr*0.45+1.2,cz);}}
    }
    if(!nw)return {ms:[],n:0,HI};
    const g1=WG.clone();g1.setAttribute('iFac',new THREE.InstancedBufferAttribute(wf.subarray(0,nw),1));g1.setAttribute('iSl',new THREE.InstancedBufferAttribute(wsl.subarray(0,nw*2),2));g1.setAttribute('iRoof',new THREE.InstancedBufferAttribute(wr.subarray(0,nw*3),3));
    const M1=new THREE.InstancedMesh(g1,wallMat,nw);M1.instanceMatrix=new THREE.InstancedBufferAttribute(wm.subarray(0,nw*16),16);M1.instanceColor=new THREE.InstancedBufferAttribute(wc.subarray(0,nw*3),3);
    M1.count=nw;M1.computeBoundingSphere();M1.matrixAutoUpdate=false;M1.frustumCulled=true;const ms=[M1];
    if(nr){const g2=RG.clone();g2.setAttribute('iRid',new THREE.InstancedBufferAttribute(rr.subarray(0,nr),1));
      g2.setAttribute('iSl',new THREE.InstancedBufferAttribute(rsl.subarray(0,nr*2),2));const M2=new THREE.InstancedMesh(g2,roofMat,nr);M2.instanceMatrix=new THREE.InstancedBufferAttribute(rm.subarray(0,nr*16),16);M2.instanceColor=new THREE.InstancedBufferAttribute(rc.subarray(0,nr*3),3);
      M2.count=nr;M2.computeBoundingSphere();M2.matrixAutoUpdate=false;ms.push(M2);}
    for(const m of ms){scene.add(m);}
    return {ms,n:nw,HI,x0,z0,ch:new Float32Array(ch)};
  }
  function drop(id){const L=live.get(id);if(!L)return;for(const m of L.ms){scene.remove(m);m.geometry.dispose();m.dispose();}count-=L.n;live.delete(id);}
  // Ferne Häuser (R … RF): einfache Klötze in Dachfarbe, damit beim Näherkommen nichts aus dem Nichts auftaucht
  const RF=LOWMEM?0:Math.min(R*1.9,R+8000),far=new Map(),FG=new THREE.BoxGeometry(1,1,1).translate(0,0.5,0);
  const farMat=new THREE.MeshLambertMaterial({color:0xffffff});winterRoofs(farMat,'osmFar');
  // 15.20 (Arbeitsliste 22): ferne Häuser gehen mit der Distanz in die Farbe des Luftbilds über – sonst flimmern sie an den Hängen als weisse
  // und rote Punkte (ein Haus ist auf 10 km kleiner als ein Pixel; das Luftbild zeigt das Dorf ohnehin)
  {const o=farMat.onBeforeCompile,uR=new THREE.Vector2(R*0.8,RF);farMat.onBeforeCompile=(sh,r)=>{o(sh,r);Object.assign(sh.uniforms,ORU);sh.uniforms.uFarR={value:uR};sh.uniforms.uHS=HSUN;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SLV+'varying vec3 vWPf;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvSl=iSl;vWPf=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SLF+'varying vec3 vWPf;uniform vec2 uFarR;\n'+ORTHO_GLSL_HEAD.replace('uniform vec4 orSea;','')).replace('#include <color_fragment>',`#include <color_fragment>
{float fk=smoothstep(uFarR.x,uFarR.y,distance(vWPf.xz,cameraPosition.xz));vec4 o4=orthoAt(vWPf.xz);diffuseColor.rgb=mix(diffuseColor.rgb,o4.rgb*0.9,fk*0.85*o4.a);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*0.45+vec3(0.026,0.036,0.019),diffuseColor.rgb*0.3+vec3(0.034,0.047,0.025),fk),1.0-o4.a);diffuseColor.rgb=mix(diffuseColor.rgb,o4.rgb*0.95,0.7*o4.a);}`+SLS('vWPf'));};}
  function buildFar(id){const B=blocks.get(id);if(!B)return null;const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF,check=opt.near?opt.near(x0,z0,x0+BLK,z0+BLK):true;
    const n=B.n,fm=new Float32Array(n*16),fc=new Float32Array(n*3),fsl=new Float32Array(n*2);let nf=0,zq=0,e=B.e;
    for(let k=0;k<n;k++){const j=B.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));const xq=P.x0l[j]|(P.x0h[j]<<8);
      let w=P.w[j],d=P.d[j];w=w===255?esc[e++]*0.25:w<128?w*0.25:32+(w-128);d=d===255?esc[e++]*0.25:d<128?d*0.25:32+(d-128);
      if(w*d<45)continue;const x=x0+xq*Q,z=z0+zq*Q;if(check&&opt.skip(x,z,Math.max(w,d)*0.5))continue;
      const hc=P.he[j],kc=P.k[j],sh=kc&7,fac=(kc>>5)&3,he=Math.max(hc<=200?hc*0.25:50+(hc-200)*2.5,3.5),y=S.heightAt(x,z),h2=((j*40503+zq*131+xq*7)>>>0)%9973;
      q.setFromAxisAngle(UP,P.ang[j]/128*Math.PI);m4.compose(p.set(x,y-1.5,z),q,sc.set(w,he+1.5+(sh?Math.min(5,w*0.3):0.3),d));m4.toArray(fm,nf*16);
      const RPl=sh===0?FLAT:sh===3?SPIRE:ROOFS[fac],WP=WALLS[fac];col.copy(RPl[(h2>>3)%RPl.length]).lerp(WP[h2%WP.length],sh?0.3:0.55);col.toArray(fc,nf*3);fsl.set(slopeOf(S,x,z),nf*2);nf++;}
    if(!nf)return {ms:[]};const fg=FG.clone();fg.setAttribute('iSl',new THREE.InstancedBufferAttribute(fsl.subarray(0,nf*2),2));const M=new THREE.InstancedMesh(fg,farMat,nf);M.instanceMatrix=new THREE.InstancedBufferAttribute(fm.subarray(0,nf*16),16);M.instanceColor=new THREE.InstancedBufferAttribute(fc.subarray(0,nf*3),3);
    M.count=nf;M.computeBoundingSphere();M.matrixAutoUpdate=false;scene.add(M);return {ms:[M]};}
  function dropFar(id){const L=far.get(id);if(!L)return;for(const m of L.ms){scene.remove(m);m.geometry.dispose();m.dispose();}far.delete(id);}
  let farWant=[];
  let lastX=1e9,lastZ=1e9,want=[];
  function update(cp,force){
    const t0=performance.now();
    if(force||Math.hypot(cp.x-lastX,cp.z-lastZ)>250){lastX=cp.x;lastZ=cp.z;
      for(const id of [...live.keys()]){const b=blocks.get(id),cx=b.bx*BLK-HALF+BLK/2,cz=b.bz*BLK-HALF+BLK/2;if(Math.hypot(cx-cp.x,cz-cp.z)>DROP+BLK*0.7)drop(id);}
      want=[];const r=Math.ceil(R/BLK)+1,bx0=Math.floor((cp.x+HALF)/BLK),bz0=Math.floor((cp.z+HALF)/BLK);
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const bx=bx0+i,bz=bz0+j;if(bx<0||bz<0||bx>=NB||bz>=NB)continue;const id=bz*NB+bx;if(live.has(id)||!blocks.has(id))continue;
        const cx=bx*BLK-HALF+BLK/2,cz=bz*BLK-HALF+BLK/2,dd=Math.hypot(cx-cp.x,cz-cp.z)-BLK*0.7;if(dd<R)want.push([dd,id]);}
      want.sort((a,b)=>b[0]-a[0]);
      if(RF){farWant=[];for(const id of [...far.keys()]){const b=blocks.get(id),dd=Math.hypot(b.bx*BLK-HALF+BLK/2-cp.x,b.bz*BLK-HALF+BLK/2-cp.z)-BLK*0.7;if(dd>RF+2500)dropFar(id);}
        const rf=Math.ceil(RF/BLK)+1;for(let i=-rf;i<=rf;i++)for(let j=-rf;j<=rf;j++){const bx=bx0+i,bz=bz0+j;if(bx<0||bz<0||bx>=NB||bz>=NB)continue;const id=bz*NB+bx;if(far.has(id)||live.has(id)||!blocks.has(id))continue;
          const dd=Math.hypot(bx*BLK-HALF+BLK/2-cp.x,bz*BLK-HALF+BLK/2-cp.z)-BLK*0.7;if(dd>=R-BLK&&dd<RF)farWant.push([dd,id]);}
        farWant.sort((a,b)=>b[0]-a[0]);}}
    const budget=force?400:(want.length&&want[want.length-1][0]<1500?12:5);
    while(want.length&&performance.now()-t0<budget){const [,id]=want.pop();if(live.has(id))continue;const L=build(id);if(L){live.set(id,L);count+=L.n;}}
    // fertige nahe Blöcke ersetzen ihre Klötze
    for(const id of far.keys())if(live.has(id))dropFar(id);
    if(!want.length)while(farWant.length&&performance.now()-t0<budget*0.6){const [,id]=farWant.pop();if(far.has(id)||live.has(id))continue;far.set(id,buildFar(id));}
    // Schatten nur nahe der Kamera
    for(const [id,L] of live){const b=blocks.get(id),cx=b.bx*BLK-HALF+BLK/2,cz=b.bz*BLK-HALF+BLK/2,near=Math.hypot(cx-cp.x,cz-cp.z)<4500;for(const m of L.ms)m.castShadow=near;}
  }
  // Lichter für die Nacht-Ansicht aus der Ferne: jedes ~20. Gebäude
  function lights(out,every=20,skip){let e0=0;
    for(const B of blocks.values()){const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF;let zq=0;
      for(let k=0;k<B.n;k++){const j=B.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));if((j%every)!==0)continue;
        const x=x0+(P.x0l[j]|(P.x0h[j]<<8))*Q,z=z0+zq*Q;if(skip&&skip(x,z))continue;out.push(x+2,S.heightAt(x,z)+2.5,z+2);e0++;}}
    return e0;}
  function hit(x,z,y,r){for(const L of live.values()){if(!L.HI||!L.n)continue;if(x<L.x0-150||x>L.x0+BLK+150||z<L.z0-150||z>L.z0+BLK+150)continue;if(L.HI.hit(x,z,y,r))return true;}return false;}
  // Kamine nahe der Kamera (für den Rauch)
  function chimneys(cp,max=600,rad=2500){const out=[];for(const L of live.values()){if(!L.ch||!L.ch.length)continue;if(cp.x<L.x0-rad||cp.x>L.x0+BLK+rad||cp.z<L.z0-rad||cp.z>L.z0+BLK+rad)continue;
      for(let i=0;i<L.ch.length&&out.length<max*3;i+=3)if(Math.hypot(L.ch[i]-cp.x,L.ch[i+2]-cp.z)<rad)out.push(L.ch[i],L.ch[i+1],L.ch[i+2]);}return out;}
  // Test: Datensätze um einen Punkt (Lage, Grösse, Traufhöhe, Art, Bodenhöhen)
  function debugAt(px,pz,r=60){const out=[],bx=Math.floor((px+HALF)/BLK),bz=Math.floor((pz+HALF)/BLK),B=blocks.get(bz*NB+bx);if(!B)return out;const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF;let zq=0,e=B.e;
    for(let k=0;k<B.n;k++){const j=B.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));let w=P.w[j],d=P.d[j];w=w===255?esc[e++]*0.25:w<128?w*0.25:32+(w-128);d=d===255?esc[e++]*0.25:d<128?d*0.25:32+(d-128);
      const x=x0+(P.x0l[j]|(P.x0h[j]<<8))*Q,z=z0+zq*Q;if(Math.hypot(x-px,z-pz)<r)out.push({x:+x.toFixed(1),z:+z.toFixed(1),w,d,he:P.he[j]<=200?P.he[j]*0.25:50+(P.he[j]-200)*2.5,k:P.k[j],g:+S.heightAt(x,z).toFixed(1),skip:opt.skip(x,z,Math.max(w,d)*0.5)});}
    return out;}
  return {update,lights,hit,chimneys,debugAt,get count(){return count;},get blocks(){return live.size;},total:H.n};
}
