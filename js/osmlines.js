// Strassen, Bahnlinien, Hochspannungsleitungen und Seilbahnen aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL)
// Daten: data/lines.bin (+ _2 …) aus tools/pipeline/osm_lines.py, Format SSL1 (Beschreibung dort).
// Gezeichnet blockweise (2 km) um die Kamera: Strassen/Gleise als Bänder auf dem Gelände, Masten und Leitungen, Seilbahnen mit fahrenden Kabinen,
// Strassenlaternen in der Nacht. Leitungen und Seile sind Hindernisse (hit).
import {frei} from './speicher.js';
import {nightU} from './gfx.js';
import {autosNah,autoTyp,autoFarbe,AUTOMASS,kabineGeo,kabStoff,stationGeo} from './verkehrsmittel.js';
import * as THREE from 'three';
import {LOWMEM,FB} from './device.js';
import {ORU,ORTHO_GLSL_HEAD} from './ortho.js';

import {bytesOf} from './dataload.js';
const OFF=typeof window!=='undefined'&&window.__OFF||null;
export const LINES_SRC=OFF&&OFF.lines||'data/lines.bin';

export async function loadLines(){
  const u8=await bytesOf(LINES_SRC);
  if(String.fromCharCode(u8[0],u8[1],u8[2],u8[3])!=='SSL1')throw new Error('Linien: falsches Format');
  const hl=u8[4]|(u8[5]<<8)|(u8[6]<<16)|(u8[7]<<24),H=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+hl)));
  let o=8+hl;const P={};for(const [k,len] of H.planes){P[k]=u8.slice(o,o+len);o+=len;}
  frei(u8);const kind=P.kind,flag=P.flag,nv=new Uint16Array(P.nv.buffer),pt=new Int16Array(P.p.buffer);
  // Blöcke und Zeiger je Linie
  const NB=Math.floor(2*H.half/H.blk)+1,blocks=new Map(),ofs=new Uint32Array(H.n+1);let li=0,po=0;
  for(let i=0;i<H.bl.length;i+=3){const bx=H.bl[i],bz=H.bl[i+1],n=H.bl[i+2];blocks.set(bz*NB+bx,{bx,bz,s:li,n});for(let k=0;k<n;k++){ofs[li]=po;po+=nv[li]*2;li++;}}
  ofs[li]=po;
  // Bahn-Ketten (für die Züge): Punkte in Metern, Tunnel-/Brücken-Merker
  const rk=P.rk,rn=new Uint32Array(P.rn.buffer),rp=new Int32Array(P.rp.buffer),rt=P.rt,chains=[];let q=0,t=0;
  for(let c=0;c<rk.length;c++){const n=rn[c],pts=new Float32Array(n*2),tf=rt.subarray(t,t+n);let x=0,z=0;
    for(let k=0;k<n;k++){x+=rp[q++];z+=rp[q++];pts[k*2]=x*H.q;pts[k*2+1]=z*H.q;}t+=n;let L=0;for(let k=1;k<n;k++)L+=Math.hypot(pts[k*2]-pts[k*2-2],pts[k*2+1]-pts[k*2-1]);
    chains.push({kind:rk[c],pts,tf,len:L});}
  return {H,kind,flag,nv,pt,ofs,blocks,NB,chains};
}

// Breite je Art (m) und Farbe
const KW={motorway:11.5,trunk:9,primary:7.5,secondary:6.5,tertiary:5.8,unclassified:4.6,residential:4.8,living_street:4,rail:4.2,narrow:3.4};
const KC={motorway:0x55575a,trunk:0x5a5c5f,primary:0x5e6063,secondary:0x626467,tertiary:0x67686a,unclassified:0x6d6c69,residential:0x6a6a6b,living_street:0x737270,rail:0x6a6058,narrow:0x6a6058};
const MARK={motorway:2,trunk:2,primary:2,secondary:1,tertiary:1};
const CARGAP={motorway:110,trunk:170,primary:240,secondary:380,tertiary:700};
const SPD={motorway:33,trunk:25,primary:20,secondary:18,tertiary:15};
const LAMP={residential:1,living_street:1,tertiary:1,unclassified:1,secondary:1,primary:1};

function towerGeo(){// Gittermast vereinfacht: vier gespreizte Eckstiele, Querriegel, zwei Traversen, Spitze; Höhe 1, Breite wird skaliert
  const parts=[],UP=new THREE.Vector3(0,1,0),bar=(a,b,r)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();
    const g=new THREE.CylinderGeometry(r,r,L,3,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);parts.push(g);};
  const w=y=>0.11-(0.075*Math.min(1,y/0.95));
  for(const sx of [-1,1])for(const sz of [-1,1])bar([sx*0.11,0,sz*0.11],[sx*0.035,0.97,sz*0.035],0.008);
  for(const y of [0.22,0.45,0.66,0.86]){const r=w(y);bar([-r,y,-r],[r,y,-r],0.005);bar([-r,y,r],[r,y,r],0.005);bar([-r,y,-r],[-r,y,r],0.005);bar([r,y,-r],[r,y,r],0.005);}
  for(const [y0,y1] of [[0,0.22],[0.22,0.45],[0.45,0.66]]){const r0=w(y0),r1=w(y1);bar([-r0,y0,-r0],[r1,y1,-r1],0.004);bar([r0,y0,r0],[-r1,y1,r1],0.004);}
  const a1=new THREE.BoxGeometry(0.5,0.012,0.018);a1.translate(0,0.74,0);parts.push(a1);
  const a2=new THREE.BoxGeometry(0.36,0.012,0.018);a2.translate(0,0.88,0);parts.push(a2);
  const tp=new THREE.ConeGeometry(0.03,0.08,4);tp.translate(0,1.0,0);parts.push(tp);
  return merge(parts);}
function merge(gs){const pos=[],idx=[],cl=[];let o=0;for(const g0 of gs){if(g0.attributes.color)cl.push(...g0.attributes.color.array);const g=g0.index?g0:g0;const p=g.attributes.position.array;for(let i=0;i<p.length;i++)pos.push(p[i]);
    if(g.index)for(const i of g.index.array)idx.push(i+o);else for(let i=0;i<p.length/3;i++)idx.push(i+o);o+=p.length/3;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(cl.length)g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();return g;}

export function createLines(scene,D,opt){
  const {H,kind,flag,nv,pt,ofs,blocks,NB}=D,S=opt.S,Q=H.q,BLK=H.blk,HALF=H.half,KN=H.kinds;
  const R=Math.min(opt.radius||7000,LOWMEM?3500:1e9),DROP=R+2500;
  const roadMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
  // wo ein Luftbild liegt (mitgeliefert oder gestreamt), zeigt es die Strassen schon am echten Ort: Band dort weglassen
  roadMat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,ORU);sh.uniforms.uNight=nightU;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aLi;attribute vec4 aRd;varying float vLi;varying vec4 vRd;varying vec3 vWPs;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvLi=aLi;vRd=aRd;vWPs=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPs;varying float vLi;varying vec4 vRd;uniform float uNight;\n'+ORTHO_GLSL_HEAD).replace('#include <color_fragment>',`#include <color_fragment>
/* 17.24 (179): Trottoir mit Randstein an Quartierstrassen; Nachkommastelle von vRd.w × 10 = Trottoirbreite in m, vRd.z = halbe Breite mit Trottoir */
/* 17.2: Fahrbahnmarkierung und Belag aus der Nähe – vRd: quer −1…1, längs (m), halbe Breite, Art (0 keine, 1 Mittellinie, 2 dazu Randlinien) */
{float px=max(0.004,fwidth(vRd.x*vRd.z)),q=vRd.x*vRd.z,tr=fract(vRd.w)*10.0,hR=vRd.z-tr;if(tr>0.05){float t1=smoothstep(hR-px*0.5,hR+px*0.5,abs(q)),kb=t1*(1.0-smoothstep(hR+0.16,hR+0.16+px,abs(q)));diffuseColor.rgb*=mix(1.0,1.30,t1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.36,0.35,0.33),kb*min(1.0,0.16/px));diffuseColor.rgb*=1.0-0.25*(1.0-smoothstep(0.0,0.10+px,abs(abs(q)-hR+0.08)))*min(1.0,0.1/px);}if(px<0.7){float gr=fract(sin(dot(floor(vWPs.xz*3.0),vec2(12.99,78.23)))*43758.5);diffuseColor.rgb*=(0.93+0.12*gr*(1.0-smoothstep(0.1,0.5,px)))*(1.0-0.10*(1.0-smoothstep(0.35,0.75,abs(abs(q)-vRd.z*0.5))));
 if(vRd.w>0.5){float w=0.14,k=min(1.0,w/px),d=abs(q),m=(1.0-smoothstep(w*0.5,w*0.5+px,d))*step(fract(vRd.y/(vRd.w>1.5?18.0:9.0)),0.334);if(vRd.w>1.5)m=max(m,1.0-smoothstep(w*0.5,w*0.5+px,abs(d-(vRd.z-0.45))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.62),m*k*0.85);}}}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n/* 17.2: Lichtkegel der Strassenlampen auf der Fahrbahn */totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.0,0.62,0.31)*vLi*vLi*2.0*uNight;').replace('void main() {','void main() {\n{vec2 hq=floor(vWPs.xz*0.7);float hn=fract(sin(dot(hq,vec2(12.9898,78.233)))*43758.5453);if(orthoAt(vWPs.xz).a>0.4+0.35*hn&&distance(vWPs,cameraPosition)>330.0+2400.0*orPk+150.0*fract(sin(dot(floor(vWPs.xz*3.0),vec2(39.3,11.1)))*4375.8))discard;}/* 17.24: aus der Nähe scharfes Band statt verwaschenes Luftbild */');};
  const skip=opt.skip||(()=>false);
  const towerG=towerGeo(),towerMat=new THREE.MeshStandardMaterial({color:0x737a80,roughness:0.6,metalness:0.45,side:THREE.DoubleSide});
  // Leitungen sind 1 Pixel breit: aus der Ferne ausblenden, sonst liegen schwarze Kratzer über der Landschaft
  const fadeLine=(m,d0,d1)=>{m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vDz;').replace('#include <project_vertex>','#include <project_vertex>\nvDz=-mvPosition.z;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vDz;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=clamp(1.0-(vDz-'+d0.toFixed(1)+')/'+(d1-d0).toFixed(1)+',0.0,1.0);');};return m;};
  const wireMat=fadeLine(new THREE.LineBasicMaterial({color:0x34383d,transparent:true,opacity:0.85,depthWrite:false}),250,1300);
  const cableMat=fadeLine(new THREE.LineBasicMaterial({color:0x26282b,transparent:true,depthWrite:false}),500,2400);
  const stG=stationGeo(),stMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.8}),cabG=kabineGeo(),cabMat=kabStoff(),CABC=[0xc8102e,0xf2f3f4,0x1f5fa8,0xf0b429,0xc8102e];
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,230,170,1)');g.addColorStop(0.25,'rgba(255,200,120,0.55)');g.addColorStop(1,'rgba(255,180,90,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
  const lampMat=new THREE.PointsMaterial({map:glowTex,size:15,color:0xffc890,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,opacity:0});
  // 17.2 (Punkt 93): Aus der Nähe sind Strassenlampen kleine helle Köpfe mit schwachem Hof, keine Bälle von 15 m; aus der Ferne bleiben es feine Punkte. Masse in Metern: Kopf k, Hof h
  const lampe=(m,k,h,st)=>{m.map=null;m.size=1;m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vPM,vPS;').replace('#include <logdepthbuf_vertex>','vPM=size*scale*projectionMatrix[1][1]/max(-mvPosition.z,1.0);gl_PointSize=clamp('+(h*2).toFixed(2)+'*vPM,3.0,340.0);vPS=gl_PointSize;\n#include <logdepthbuf_vertex>');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vPM,vPS;').replace('#include <color_fragment>','#include <color_fragment>\n{float q=length(gl_PointCoord-0.5)*2.0;if(q>1.0)discard;float rp=q*vPS*0.5,rm=rp/max(vPM,0.001),kp=max('+k.toFixed(2)+'*vPM,0.9),kern=1.0-smoothstep(kp*0.7,kp*0.7+1.2,rp),hof='+st.toFixed(2)+'/(1.0+rm*rm*3.2)*(1.0-q*q)*(1.0-q),fern=1.0-smoothstep(0.35,1.6,vPM);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0,0.93,0.80),kern*0.75*(1.0-fern));diffuseColor.rgb*=mix(vec3(1.0),vec3(1.0,0.80,0.52)*mix(0.42,0.85,smoothstep(0.05,0.6,vPM)),fern);diffuseColor.a*=clamp(mix(max(kern,hof),exp(-q*q*3.2),fern),0.0,1.0);diffuseColor.rgb*=1.0+kern*0.9*(1.0-fern);}');};m.customProgramCacheKey=()=>'lampe'+k+'_'+h+'_'+st;return m;};
  lampe(lampMat,.22,5.5,.42);const mastMat=fadeLine(new THREE.LineBasicMaterial({color:0x5b6166,transparent:true,depthWrite:false}),140,520);
  const carG=(()=>{const a=new THREE.BoxGeometry(1.8,1.2,4.4).translate(0,0.72,0),b=new THREE.BoxGeometry(1.6,0.6,2.3).translate(0,1.62,0.2);return merge([a,b]);})(),carMat=new THREE.MeshStandardMaterial({roughness:0.35,metalness:0.5}),cc=new THREE.Color();
  const headMat=new THREE.PointsMaterial({map:glowTex,size:4.5,sizeAttenuation:true,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,opacity:0});lampe(headMat,.1,1.7,.5);
  const live=new Map(),nahA=autosNah(scene,72),NULLM=new THREE.Matrix4().makeScale(0,0,0);let night=0;
  const P2=(j,k,x0,z0)=>{// k-ter Punkt der Linie j in Metern
    let o=ofs[j],x=pt[o]+16384,z=pt[o+1]+16384;for(let i=1;i<=k;i++){x+=pt[o+i*2];z+=pt[o+i*2+1];}return [x0+x*Q,z0+z*Q];};
  function pts(j,x0,z0){const n=nv[j],o=ofs[j],out=new Float32Array(n*2);let x=pt[o]+16384,z=pt[o+1]+16384;out[0]=x0+x*Q;out[1]=z0+z*Q;
    for(let i=1;i<n;i++){x+=pt[o+i*2];z+=pt[o+i*2+1];out[i*2]=x0+x*Q;out[i*2+1]=z0+z*Q;}return out;}
  // Segment-Hindernisse (Leitungen/Seile) je Block: Raster 64 m
  function segIndex(){const seg=[],cells=new Map(),C=64,K=(i,j)=>(i+8000)*20000+(j+8000);
    return {seg,add(ax,ay,az,bx,by,bz){const k=seg.length;seg.push(ax,ay,az,bx,by,bz);const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/(C*0.5)));
        const seen=new Set();for(let i=0;i<=n;i++){const u=i/n,x=ax+(bx-ax)*u,z=az+(bz-az)*u,key=K(Math.floor(x/C),Math.floor(z/C));if(seen.has(key))continue;seen.add(key);let l=cells.get(key);if(!l)cells.set(key,l=[]);l.push(k);}},
      // Abstand Bewegungsstrecke p0→p1 zu jedem Seil-Stück (Strecke–Strecke), damit schnelle Flugzeuge nicht zwischen zwei Bildern durchrutschen
      hit(px,py,pz,qx,qy,qz,r){const l=cells.get(K(Math.floor(qx/C),Math.floor(qz/C)));if(!l)return false;
        const d1x=qx-px,d1y=qy-py,d1z=qz-pz,a=d1x*d1x+d1y*d1y+d1z*d1z;
        for(const k of l){const ax=seg[k],ay=seg[k+1],az=seg[k+2],d2x=seg[k+3]-ax,d2y=seg[k+4]-ay,d2z=seg[k+5]-az,rx=px-ax,ry=py-ay,rz=pz-az;
          const e=d2x*d2x+d2y*d2y+d2z*d2z||1e-6,f=d2x*rx+d2y*ry+d2z*rz,c=d1x*rx+d1y*ry+d1z*rz,b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;
          let s=a<1e-6?0:den>1e-9?Math.min(1,Math.max(0,(b*f-c*e)/den)):0,t=(b*s+f)/e;
          if(t<0){t=0;s=a<1e-6?0:Math.min(1,Math.max(0,-c/a));}else if(t>1){t=1;s=a<1e-6?0:Math.min(1,Math.max(0,(b-c)/a));}
          const ex=px+d1x*s-(ax+d2x*t),ey=py+d1y*s-(ay+d2y*t),ez=pz+d1z*s-(az+d2z*t);if(ex*ex+ey*ey+ez*ez<r*r)return true;}return false;}};}
  function* build(id){
    const B=blocks.get(id);if(!B)return null;const x0=B.bx*BLK-HALF,z0=B.bz*BLK-HALF;
    const pos=[],col=[],idx=[],lic=[],rda=[];let vi=0;const c3=new THREE.Color();
    const cars=[],park=[],lamps=[],maste=[],towers=[],wires=[],cables=[],stations=[],cabins=[],SI=segIndex();
    const aerEnds=new Map();// Endpunkte der Seilbahn-Stücke zählen (Station = nur einmal)
    for(let j=B.s;j<B.s+B.n;j++){const kn=KN[kind[j]];if(kn!=='aerial')continue;const p=pts(j,x0,z0),n=nv[j];for(const i of [0,n-1]){const key=Math.round(p[i*2])+','+Math.round(p[i*2+1]);aerEnds.set(key,(aerEnds.get(key)||0)+1);}}
    for(let j=B.s;j<B.s+B.n;j++){if((j-B.s)%6===5)yield;const kn=KN[kind[j]],fl=flag[j],p=pts(j,x0,z0),n=nv[j];
      if(KW[kn]){// Band auf dem Gelände (Brücke: Höhe zwischen den Enden)
        const hw=KW[kn]*0.5,bri=fl&1,tro=!bri&&(kn==='residential'||kn==='living_street')?1.4:0;c3.setHex(KC[kn]);const dens=[];
        for(let i=0;i<n-1;i++){const ax=p[i*2],az=p[i*2+1],bx=p[i*2+2],bz=p[i*2+3],L=Math.hypot(bx-ax,bz-az),m=Math.max(1,Math.ceil(L/18));for(let k=0;k<m;k++){const u=k/m;dens.push(ax+(bx-ax)*u,az+(bz-az)*u);}}
        dens.push(p[n*2-2],p[n*2-1]);const m=dens.length/2;if(m<2)continue;
        const ys=[],oks=[],mauer=[];let prevOk=true;const ya=S.heightAt(dens[0],dens[1]),yb=S.heightAt(dens[m*2-2],dens[m*2-1]);let Ls=0;const cum=[0];for(let i=1;i<m;i++){Ls+=Math.hypot(dens[i*2]-dens[i*2-2],dens[i*2+1]-dens[i*2-1]);cum.push(Ls);}
        // 17.24 (Punkt 183): Uferstrassen – kurze Stücke, die in der groben Seemaske liegen (bis ~160 m), laufen auf einer Quaimauer durch statt abzubrechen
        const quai=new Map();if(!bri&&opt.see)for(let i=1;i<m-1;i++){if(!opt.see(dens[i*2],dens[i*2+1]))continue;let e=i;while(e<m-1&&opt.see(dens[e*2],dens[e*2+1]))e++;if(e<m-1&&e-i<=9){const h0=S.heightAt(dens[i*2-2],dens[i*2-1]),h1=S.heightAt(dens[e*2],dens[e*2+1]);for(let k=i;k<e;k++)quai.set(k,h0+(h1-h0)*(k-i+1)/(e-i+1)+.12);}i=e;}
        for(let i=0;i<m;i++){const a=Math.max(0,i-1),b=Math.min(m-1,i+1),dx=dens[b*2]-dens[a*2],dz=dens[b*2+1]-dens[a*2+1],L=Math.hypot(dx,dz)||1,tb=tro&&i>0&&i<m-1?tro:0,hb=hw+tb,nx=-dz/L*hb,nz=dx/L*hb,x=dens[i*2],z=dens[i*2+1];
          const qy=quai.get(i),fl2=bri||qy!==undefined,y=bri?Math.max(S.heightAt(x,z),ya+(yb-ya)*(Ls?cum[i]/Ls:0))+0.5:qy!==undefined?Math.max(qy,S.heightAt(x,z)+.12):S.heightAt(x,z)+0.12;
          const ok=fl2||!skip(x,z);ys.push(y);oks.push(ok?1:0);
          pos.push(x+nx,fl2?y:S.heightAt(x+nx,z+nz)+0.12,z+nz,x-nx,fl2?y:S.heightAt(x-nx,z-nz)+0.12,z-nz);col.push(c3.r,c3.g,c3.b,c3.r,c3.g,c3.b);{const li=LAMP[kn]?(i===0||i===m-1?.55:i%2===0&&(i*7+j)%3!==0?1:.25):0;/* an den Enden überall gleich hell, sonst brach das Licht an jeder Kreuzung ab */lic.push(li*.72,li);const mk=(MARK[kn]||0)+tb*.1;rda.push(1,cum[i],hb,mk,-1,cum[i],hb,mk);}
          if(i>0&&ok&&prevOk)idx.push(vi-2,vi,vi-1,vi-1,vi,vi+1);vi+=2;prevOk=ok;if(!ok)continue;if(qy!==undefined&&i<m-1)mauer.push(i);
          if(LAMP[kn]&&i>0&&i<m-1&&i%2===0&&(i*7+j)%3!==0){const lx=x+nx*(1+(tb?-.25:1)/hb),lz=z+nz*(1+(tb?-.25:1)/hb),k=1.6/hb;lamps.push(lx-nx*k,y+7.3,lz-nz*k);if(!LOWMEM)maste.push(lx,y-.2,lz,lx,y+7.4,lz,lx,y+7.4,lz,lx-nx*k,y+7.5,lz-nz*k);}}
        for(const i of mauer)for(const s of[1,-1]){const P=k=>{const a=Math.max(0,k-1),b=Math.min(m-1,k+1),dx=dens[b*2]-dens[a*2],dz=dens[b*2+1]-dens[a*2+1],L=Math.hypot(dx,dz)||1;return[dens[k*2]-dz/L*hw*s,ys[k],dens[k*2+1]+dx/L*hw*s];},A=P(i-1),B2=i-1>=0?P(i):A,b0=vi;for(const[q,k]of[[A,i-1],[B2,i]])for(const d of[0,3.2]){pos.push(q[0],q[1]-d,q[2]);col.push(.30,.29,.27);lic.push(0,0);rda.push(s*.5,cum[k],hw,0);}if(s>0)idx.push(b0,b0+1,b0+3,b0,b0+3,b0+2);else idx.push(b0,b0+3,b0+1,b0,b0+2,b0+3);vi+=4;}
        // 17.24 (Punkt 179): parkierte Autos am Rand der Quartierstrassen
        if((kn==='residential'||kn==='living_street')&&!bri&&Ls>50)for(let i=1;i<m-1;i++){const h=((i*7349+j*9151)>>>0)%997/997;if(h>.20||!oks[i]||!oks[i+1])continue;const ax=dens[i*2],az=dens[i*2+1],dx=dens[i*2+2]-ax,dz=dens[i*2+3]-az,L=Math.hypot(dx,dz);if(L<9)continue;const s=(j>>1)&1?1:-1,c=hw-.62,n2=h<.07&&L>13?2:1;for(let k=0;k<n2;k++){const u=n2>1?.27+.5*k:.5;park.push(ax+dx*u-dz/L*c*s,ys[i]+(ys[i+1]-ys[i])*u,az+dz*u+dx/L*c*s,Math.atan2(-dx*s,-dz*s)+(h*40%1-.5)*.06);}}
        // Autos auf grösseren Strassen (Einbahn: alle in Zeichenrichtung; Autobahnen sind in OSM je Richtung eine Einbahn)
        const gap=CARGAP[kn];if(gap&&Ls>60&&oks.some(o=>o)){const cnt=Math.floor(Ls/gap+((j*0.618)%1));const ow=fl&2;
          for(let k=0;k<cnt;k++){const dir=ow?1:(k%2?-1:1),lane=ow?((k%2)-0.5)*hw*0.9:dir*hw*0.42;cars.push({d:dens,ys,oks,cum,len:Ls,s:(k+0.5)/cnt*Ls,dir,lane,sp:(SPD[kn]||14)*(0.85+0.3*((k*0.37+j*0.11)%1)),h:0});}}
        continue;}
      if(kn==='power'){const drawPower=(p,n)=>{const vc=fl>>4,Ht=vc===4?52:vc===3?42:vc===2?30:16,arm=vc>=3?9:vc===2?6:2.2;
        const tops=[];for(let i=0;i<n;i++){const x=p[i*2],z=p[i*2+1],a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=p[b*2]-p[a*2],dz=p[b*2+1]-p[a*2+1],L=Math.hypot(dx,dz)||1,g=S.heightAt(x,z);
          towers.push(x,g-0.5,z,Math.atan2(dx,dz),Ht,vc>=2?Ht*0.42:Ht*0.25);tops.push([x,g,z,-dz/L,dx/L]);}
        // Leiterseile: je Seite zwei auf Traversenhöhe, Erdseil oben
        const att=vc>=2?[[-arm,0.74],[arm,0.74],[-arm*0.72,0.88],[arm*0.72,0.88],[0,1.04]]:[[-arm,0.9],[arm,0.9],[0,1.0]];
        for(let i=0;i<n-1;i++){const A=tops[i],Bt=tops[i+1],span=Math.hypot(Bt[0]-A[0],Bt[2]-A[2]),sag=Math.min(18,span*span/(8*900));
          for(const [lo,hf] of att){const ax=A[0]+A[3]*lo,az=A[2]+A[4]*lo,ay=A[1]+Ht*hf,bx=Bt[0]+Bt[3]*lo,bz=Bt[2]+Bt[4]*lo,by=Bt[1]+Ht*hf;let px=ax,py=ay,pz=az;
            for(let k=1;k<=8;k++){const u=k/8,x=ax+(bx-ax)*u,z=az+(bz-az)*u,y=ay+(by-ay)*u-4*sag*u*(1-u);wires.push(px,py,pz,x,y,z);px=x;py=y;pz=z;}
            SI.add(ax,ay,az,(ax+bx)/2,(ay+by)/2-sag,(az+bz)/2);SI.add((ax+bx)/2,(ay+by)/2-sag,(az+bz)/2,bx,by,bz);}}
};
        if(opt.noPower){let a=0;const keep=[];for(let i=0;i<=n;i++){const bad=i<n&&opt.noPower(p[i*2],p[i*2+1]);if(i===n||bad){if(i-a>=2)keep.push([a,i]);a=i+1;}}for(const [a0,b0] of keep)drawPower(p.slice(a0*2,b0*2),b0-a0);}else drawPower(p,n);
        continue;}
      if(kn==='aerial'){const ty=fl>>4,Ht=ty===1?28:ty===3?11:16,sup=[];
        for(let i=0;i<n;i++){const x=p[i*2],z=p[i*2+1],g=S.heightAt(x,z),key=Math.round(x)+','+Math.round(z),end=(i===0||i===n-1)&&aerEnds.get(key)===1;
          if(end){const a=i===0?1:n-2,dx=p[a*2]-x,dz=p[a*2+1]-z;stations.push(x,g-1,z,Math.atan2(dx,dz));sup.push([x,g+7,z]);}
          else{towers.push(x,g-0.5,z,0,Ht,1.6);sup.push([x,g+Ht,z]);}}
        for(let i=0;i<sup.length-1;i++){const A=sup[i],Bs=sup[i+1],span=Math.hypot(Bs[0]-A[0],Bs[2]-A[2]),sag=span*(ty===1?0.03:0.015);let px=A[0],py=A[1],pz=A[2];
          for(let k=1;k<=10;k++){const u=k/10,x=A[0]+(Bs[0]-A[0])*u,z=A[2]+(Bs[2]-A[2])*u;let y=A[1]+(Bs[1]-A[1])*u-4*sag*u*(1-u);y=Math.max(y,S.heightAt(x,z)+6);cables.push(px,py,pz,x,y,z);px=x;py=y;pz=z;}
          SI.add(A[0],A[1],A[2],(A[0]+Bs[0])/2,(A[1]+Bs[1])/2-sag,(A[2]+Bs[2])/2);SI.add((A[0]+Bs[0])/2,(A[1]+Bs[1])/2-sag,(A[2]+Bs[2])/2,Bs[0],Bs[1],Bs[2]);
          cabins.push({A,B:Bs,sag,ty,len:Math.hypot(span,Bs[1]-A[1])});}
        continue;}
    }
    yield;const ms=[];
    if(vi){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aLi',new THREE.Float32BufferAttribute(lic,1));g.setAttribute('aRd',new THREE.Float32BufferAttribute(rda,4));g.setIndex(idx);g.computeVertexNormals();
      const m=new THREE.Mesh(g,roadMat);m.receiveShadow=true;m.renderOrder=1;ms.push(m);}
    if(towers.length){const nT=towers.length/6,M=new THREE.InstancedMesh(towerG,towerMat,nT),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(),v=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
      for(let i=0;i<nT;i++){const o=i*6;q.setFromAxisAngle(UP,towers[o+3]);m4.compose(v.set(towers[o],towers[o+1],towers[o+2]),q,s.set(towers[o+5]*2.2,towers[o+4],towers[o+5]*2.2));M.setMatrixAt(i,m4);}
      M.computeBoundingSphere();M.castShadow=true;M.userData.weg=[6500,M.boundingSphere];ms.push(M);}
    if(wires.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(wires,3));g.computeBoundingSphere();const w=new THREE.LineSegments(g,wireMat);w.userData.weg=[1320,g.boundingSphere];ms.push(w);}
    if(cables.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(cables,3));g.computeBoundingSphere();const w=new THREE.LineSegments(g,cableMat);w.userData.weg=[2450,g.boundingSphere];ms.push(w);}
    if(stations.length){const nS=stations.length/4,M=new THREE.InstancedMesh(stG,stMat,nS),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(12,10.5,16),v=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
      for(let i=0;i<nS;i++){const o=i*4;q.setFromAxisAngle(UP,stations[o+3]);m4.compose(v.set(stations[o],stations[o+1],stations[o+2]),q,s);M.setMatrixAt(i,m4);}M.computeBoundingSphere();M.castShadow=true;M.name='bahnstation';ms.push(M);}
    let cab=null;if(cabins.length){// Kabinen: Gondeln alle 70 m, Sessel alle 35 m, Pendelbahn eine Kabine je Abschnitt
      const list=[];for(const c of cabins){const sp=c.ty===1?c.len:c.ty===3?35:70,cnt=c.ty===1?1:Math.max(1,Math.floor(c.len/sp));for(let k=0;k<cnt;k++)list.push({c,o:k/cnt});}
      cab=[];for(const ty of[1,2,3]){const l=list.filter(k=>(k.c.ty===1||k.c.ty===3?k.c.ty:2)===ty);if(!l.length)continue;const M=new THREE.InstancedMesh(cabG[ty],cabMat,l.length);M.frustumCulled=false;M.castShadow=true;M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);l.forEach((k,i)=>{const B=k.c.B;M.setColorAt(i,cc.set(CABC[Math.abs(Math.round(B[0]*0.7+B[2]*1.3))%CABC.length]));});M.name='kabine'+ty;cab.push({M,list:l});ms.push(M);}}
    let car=null;if(cars.length){const M=new THREE.InstancedMesh(carG,carMat,cars.length);M.frustumCulled=false;M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      cars.forEach((c,i)=>{c.typ=autoTyp((i*.7548777+c.len*.013)%1);autoFarbe(c.f=new THREE.Color(),i,c.typ);M.setColorAt(i,c.f);});M.name='autos';
      const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(cars.length*6),3));const hc=[];for(let i=0;i<cars.length;i++)hc.push(1,0.93,0.78,1,0.12,0.05);hg.setAttribute('color',new THREE.Float32BufferAttribute(hc,3));
      const HL=new THREE.Points(hg,headMat);HL.frustumCulled=false;car={M,list:cars,HL};ms.push(M,HL);}
    let parkL=null;if(park.length&&!LOWMEM){const n=park.length/4,M=new THREE.InstancedMesh(carG,carMat,n),L=[],q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3(),U=new THREE.Vector3(0,1,0);
      for(let i=0;i<n;i++){const o=i*4,typ=i%9===4?2:(i*7)%5<2?0:1,A=AUTOMASS[typ],e={x:park[o],y:park[o+1],z:park[o+2],typ,f:autoFarbe(new THREE.Color(),i*5+3,typ),nah:false,m:new THREE.Matrix4()};q.setFromAxisAngle(U,park[o+3]);e.m.compose(v.set(e.x,e.y-.05,e.z),q,s.set(1,1,1));e.w=new THREE.Matrix4().compose(v.set(e.x,e.y-.1,e.z),q,s.set(A[0],A[1],A[2]));M.setMatrixAt(i,e.w);M.setColorAt(i,e.f);L.push(e);}
      M.computeBoundingSphere();M.name='parkiert';M.userData.weg=[1900,M.boundingSphere];ms.push(M);parkL={M,L};}
    let lampP=null;if(lamps.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lamps,3));lampP=new THREE.Points(g,lampMat);lampP.frustumCulled=true;g.computeBoundingSphere();ms.push(lampP);if(maste.length){const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(maste,3));h.computeBoundingSphere();const w=new THREE.LineSegments(h,mastMat);w.userData.weg=[540,h.boundingSphere];ms.push(w);}}
    for(const m of ms){m.matrixAutoUpdate=false;scene.add(m);}
    return {ms,SI,cab,car,park:parkL,x0,z0};
  }
  function drop(id){const L=live.get(id);if(!L)return;for(const m of L.ms){scene.remove(m);if(m.geometry!==towerG&&m.geometry!==stG&&!cabG.includes(m.geometry)&&m.geometry!==carG)m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}live.delete(id);}
  let lastX=1e9,lastZ=1e9,want=[],job=null,bz2=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
  function update(cp,force,t,nightV){if(window.__HALT)t=100;// Test: Verkehr anhalten
    const t0=performance.now();night=nightV||0;lampMat.opacity=Math.min(1,night*1.4);lampMat.visible=night>0.01;headMat.visible=night>0.01;/* 15.52: am Tag gar nicht zeichnen */
    if(force||Math.hypot(cp.x-lastX,cp.z-lastZ)>250){lastX=cp.x;lastZ=cp.z;
      for(const id of [...live.keys()]){const b=blocks.get(id),cx=b.bx*BLK-HALF+BLK/2,cz=b.bz*BLK-HALF+BLK/2;if(Math.hypot(cx-cp.x,cz-cp.z)>DROP+BLK*0.7)drop(id);}
      want=[];const r=Math.ceil(R/BLK)+1,bx0=Math.floor((cp.x+HALF)/BLK),bz0=Math.floor((cp.z+HALF)/BLK);
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const bx=bx0+i,bz=bz0+j;if(bx<0||bz<0||bx>=NB||bz>=NB)continue;const id=bz*NB+bx;if(live.has(id)||!blocks.has(id))continue;
        const cx=bx*BLK-HALF+BLK/2,cz=bz*BLK-HALF+BLK/2,dd=Math.hypot(cx-cp.x,cz-cp.z)-BLK*0.7;if(dd<R)want.push([dd,id]);}
      want.sort((a,b)=>b[0]-a[0]);}
    const go=()=>force?performance.now()-t0<300:FB.left()>0.8;
    while((job||want.length)&&go()){if(!job){const [,id]=want.pop();if(live.has(id))continue;job={id,g:build(id)};}const r=job.g.next();if(r.done){if(r.value)live.set(job.id,r.value);job=null;}}
    headMat.opacity=Math.min(1,night*1.6);
    // 15.53 (Punkt 12): Seile sind ab 1,3 km (Bahnen 2,4 km) ganz ausgeblendet, Masten ab 6,5 km nur noch Flimmern: gar nicht erst zeichnen
    for(const L of live.values())for(const m of L.ms){const w=m.userData.weg;if(w)m.visible=w[1].center.distanceTo(cp)-w[1].radius<w[0];}
    // Autos (nur nahe Blöcke)
    bz2++;nahA.leeren();for(const L of live.values()){if(!L.car)continue;const dl=Math.hypot(L.x0+BLK/2-cp.x,L.z0+BLK/2-cp.z,cp.y-(L.car.list[0]?L.car.list[0].ys[0]:cp.y)),near=dl<4500;L.car.M.visible=near;L.car.HL.visible=near&&night>0.05;if(!near)continue;if(dl>BLK&&!force&&(bz2+Math.round((L.x0+HALF)/BLK))%4)continue;/* 16.25: weiter weg genügt jedes vierte Bild (ein Auto ist dort kleiner als zwei Bildpunkte) */
      const HP=L.car.HL.geometry.attributes.position.array;
      L.car.list.forEach((c,i)=>{if(!window.__HALT)c.s+=c.sp*Math.min(5,t-(c.t??t))*c.dir;c.t=t;c.s=((c.s%c.len)+c.len)%c.len;
        let k=Math.min(c.h,c.cum.length-2);while(k<c.cum.length-2&&c.cum[k+1]<c.s)k++;while(k>0&&c.cum[k]>c.s)k--;c.h=k;
        const d=c.d,ax=d[k*2],az=d[k*2+1],bx=d[k*2+2],bz=d[k*2+3],Lk=c.cum[k+1]-c.cum[k]||1,u=Math.min(1,Math.max(0,(c.s-c.cum[k])/Lk)),dx=(bx-ax)/Lk,dz=(bz-az)/Lk;
        const x=ax+(bx-ax)*u-dz*c.lane,z=az+(bz-az)*u+dx*c.lane,y=c.ys[k]+(c.ys[k+1]-c.ys[k])*u;
        q.setFromAxisAngle(UP,Math.atan2(-dx*c.dir,-dz*c.dir));const vis=c.oks[k]&&c.oks[k+1];const nah=vis&&dl<=BLK&&(x-cp.x)**2+(y-cp.y)**2+(z-cp.z)**2<176400&&!nahA.voll(c.typ),A=AUTOMASS[c.typ];if(nah){m4.compose(v.set(x,y-0.05,z),q,sc.set(1,1,1));nahA.dazu(c.typ,m4,c.f);sc.set(0,0,0);}else if(vis)sc.set(A[0],A[1],A[2]);else sc.set(0,0,0);m4.compose(v.set(x,vis?y-0.1:y-50,z),q,sc);L.car.M.setMatrixAt(i,m4);/* 25b: wo die Strasse nicht gezeichnet ist (Flugplatz), fährt kein Auto */
        const o=i*6,hx=dx*c.dir,hz=dz*c.dir;HP[o]=x+hx*2.3;HP[o+1]=y+0.6;HP[o+2]=z+hz*2.3;HP[o+3]=x-hx*2.3;HP[o+4]=y+0.7;HP[o+5]=z-hz*2.3;if(!vis)HP[o+1]=HP[o+4]=-1e4;});
      L.car.M.instanceMatrix.needsUpdate=true;if(night>0.05)L.car.HL.geometry.attributes.position.needsUpdate=true;}
    for(const L of live.values()){if(!L.park||!L.park.M.visible)continue;if(cp.x<L.x0-420||cp.x>L.x0+BLK+420||cp.z<L.z0-420||cp.z>L.z0+BLK+420)continue;let neu=false;const M=L.park.M;L.park.L.forEach((e,i)=>{const nah=(e.x-cp.x)**2+(e.y-cp.y)**2+(e.z-cp.z)**2<(e.nah?152100:122500)&&!nahA.voll(e.typ);if(nah)nahA.dazu(e.typ,e.m,e.f);if(nah!==e.nah){e.nah=nah;M.setMatrixAt(i,nah?NULLM:e.w);neu=true;}});if(neu)M.instanceMatrix.needsUpdate=true;}
    nahA.fertig();
    // Kabinen bewegen (nur nahe Blöcke)
    for(const L of live.values()){if(!L.cab)continue;const fern=Math.hypot(L.x0+BLK/2-cp.x,L.z0+BLK/2-cp.z)>5000;for(const C of L.cab){C.M.visible=!fern;if(fern)continue;
      C.list.forEach((k,i)=>{const c=k.c,sp=c.ty===1?8:c.ty===3?2.3:5;let u=c.ty===1?0.5-0.5*Math.cos((t*sp/Math.max(1,c.len))*Math.PI):((k.o+t*sp/Math.max(1,c.len))%1);
        const x=c.A[0]+(c.B[0]-c.A[0])*u,z=c.A[2]+(c.B[2]-c.A[2])*u,y=c.A[1]+(c.B[1]-c.A[1])*u-4*c.sag*u*(1-u);
        q.setFromAxisAngle(UP,Math.atan2(c.A[0]-c.B[0],c.A[2]-c.B[2]));m4.compose(v.set(x,y,z),q,sc.set(1,1,1));C.M.setMatrixAt(i,m4);});
      C.M.instanceMatrix.needsUpdate=true;}}
  }
  function hit(px,py,pz,qx,qy,qz,r){for(const L of live.values()){if(qx<L.x0-200||qx>L.x0+BLK+200||qz<L.z0-200||qz>L.z0+BLK+200)continue;if(L.SI.hit(px,py,pz,qx,qy,qz,r))return true;}return false;}
  // Test: ein Seil-Stück nahe einem Punkt (Mitte, Richtung)
  function debugSeg(x,z){let best=null,bd=1e18;for(const L of live.values()){const g=L.SI.seg;for(let k=0;k<g.length;k+=6){const mx=(g[k]+g[k+3])/2,mz=(g[k+2]+g[k+5])/2,d=(mx-x)**2+(mz-z)**2;if(d<bd){bd=d;best=[mx,(g[k+1]+g[k+4])/2,mz,g[k+3]-g[k],g[k+5]-g[k+2]];}}}return best;}
  return {update,hit,debugSeg,get blocks(){return live.size;}};
}

// alle Linien bestimmter Arten als Punktlisten in Metern (für die Geländetextur in der Ferne)
export function eachLine(D,names,cb){const {H,kind,nv,pt,ofs,blocks}=D,want=new Set(names.map(n=>H.kinds.indexOf(n)).filter(k=>k>=0)),Q=H.q;
  for(const B of blocks.values()){const x0=B.bx*H.blk-H.half,z0=B.bz*H.blk-H.half;
    for(let j=B.s;j<B.s+B.n;j++){if(!want.has(kind[j]))continue;const n=nv[j],o=ofs[j],p=[];let x=pt[o]+16384,z=pt[o+1]+16384;p.push([x0+x*Q,z0+z*Q]);
      for(let i=1;i<n;i++){x+=pt[o+i*2];z+=pt[o+i*2+1];p.push([x0+x*Q,z0+z*Q]);}cb(p,H.kinds[kind[j]]);}}}
