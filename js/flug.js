// Fertig gerechnete Flugzeuge (16.25): abgestellte Flugzeuge und Linienverkehr kommen als je ein Netz mit einer Textur aus data/ck/flug.bin (tools/mkflug.mjs).
// Vorher baute das Spiel nach dem Start rund 15 Modelle in voller Auflösung zusammen (etwa 15 s Rechenzeit, einzelne Hänger über 1 s) und hielt deren Lackierungen im Speicher.
import {frei} from './speicher.js';
import * as THREE from 'three';
import {dfetch} from './dataload.js';
import {LOWMEM} from './device.js';
import {makeGlow} from './env.js';
import {auspacken} from './flugpack.js';
const OFF=typeof window!=='undefined'&&window.__OFF,KL=256;// Breite der kleinen Bilder für die Ferne
export function createFlug(renderer){
  const T=new Map(),uN={value:0};let B=null,I0=0;
  // Leuchtende Kabinenfenster: Maske unten rechts im selben Bild (nur für die beiden Seitenansichten)
  const mat=(t,J)=>{const m=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:0.45,metalness:0,envMapIntensity:1});const em=new THREE.Vector3(...J.em),e2=new THREE.Vector3(...(J.e2||[2,0,0]));/* 17.11: Streifen hinter dem Flügel */
    m.onBeforeCompile=sh=>{sh.uniforms.uNf=uN;sh.uniforms.uEm={value:em};sh.uniforms.uE2={value:e2};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aRM;varying vec2 vRM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=aRM;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRM;uniform float uNf;uniform vec3 uEm,uE2;').replace('#include <roughnessmap_fragment>','float roughnessFactor=max(0.08,vRM.x);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y;')
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uNf>0.01&&vMapUv.y>uEm.x&&vMapUv.y<uEm.x+uEm.y)totalEmissiveRadiance+=vec3(1.0,0.82,0.56)*texture2D(map,vec2(0.5+vMapUv.x*0.5,uEm.z+(vMapUv.y-uEm.x)*0.5)).r*uNf*1.6;\nif(uNf>0.01&&vMapUv.y>uE2.x&&vMapUv.y<uE2.x+uE2.y)totalEmissiveRadiance+=vec3(1.0,0.82,0.56)*texture2D(map,vec2(0.5+vMapUv.x*0.5,uE2.z+(vMapUv.y-uE2.x)*0.5)).r*uNf*1.6;');};
    m.customProgramCacheKey=()=>'flug';return m;};
  const tex=b=>{const t=new THREE.Texture(b);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t;};
  const bild=async(J,w)=>createImageBitmap(new Blob([new Uint8Array(B,I0+J.t[0],J.t[1])],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(w?{resizeWidth:w,resizeHeight:Math.round(w*J.H/J.W),resizeQuality:'high'}:{})});
  async function laden(wait){let b;const q=OFF&&OFF.ck&&OFF.ck('flug');if(q){const s=atob(q),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);b=u.buffer;}else{const r=await dfetch('data/ck/flug.bin');if(!r.ok)throw new Error('flug.bin '+r.status);b=await r.arrayBuffer();}
    const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));B=b.slice(4+n+H.net);I0=0;const QN=new Blob([new Uint8Array(b,4+n,H.net)]);frei(b);/* 16.34: nur die Bilder behalten, 9 MB frei */const EN=LOWMEM?a=>a.slice():a=>a;const N=await new Response(QN.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(H.v>1)for(const J of Object.values(H.typ))auspacken(N,J.G);
    for(const [id,J] of Object.entries(H.typ)){const box=new THREE.Box3(new THREE.Vector3(...J.box.slice(0,3)),new THREE.Vector3(...J.box.slice(3))),bs=box.getBoundingSphere(new THREE.Sphere());
      const L=(LOWMEM?[J.G[1],J.G[1],J.G[2]]:J.G).map((g,k,A)=>{if(k&&g===A[k-1])return null;const u=new Uint16Array(N,g.p[0],g.n*3),P=new Float32Array(g.n*3);for(let i=0;i<g.n;i++)for(let e=0;e<3;e++)P[i*3+e]=u[i*3+e]*J.s+J.box[e];
        const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(EN(new Int8Array(N,g.o[0],g.n*4)),4,true),uv:new THREE.BufferAttribute(EN(new Uint16Array(N,g.u[0],g.n*2)),2,true),color:new THREE.BufferAttribute(EN(new Uint8Array(N,g.f[0],g.n*4)),4,true),aRM:new THREE.BufferAttribute(EN(new Uint8Array(N,g.m[0],g.n*4)),4,true)};
        const ix=new THREE.BufferAttribute(EN(g.by===4?new Uint32Array(N,g.i[0],g.i[1]/4):new Uint16Array(N,g.i[0],g.i[1]/2)),1),mk=(a,c)=>{const q=new THREE.BufferGeometry();for(const k in at)q.setAttribute(k,at[k]);q.setIndex(ix);q.setDrawRange(a,c);q.boundingSphere=bs;q.boundingBox=box;return q;},[z,f,r,p]=g.c;
        return{alles:mk(z,f+r+p),boden:mk(z,f),luft:mk(0,z+f),rad:r?mk(z+f,r):null,prop:p?mk(z+f+r,p):null};});if(!L[1])L[1]=L[0];/* Handy: die feinste Stufe entfällt */
      const t=tex(await bild(J,KL));T.set(id,{id,J,L,box,klein:t,gross:null,d:1e9,m:mat(t,J)});if(wait)await wait();}
    if(LOWMEM)frei(N);return T.size;}
  // grosses Bild nur für Typen in der Nähe
  const E={T,get da(){return T.size>0;},laden,hat:id=>T.has(id),nacht:n=>{uN.value=n;},
    nah(id,d){const q=T.get(id);if(q&&d<q.d)q.d=d;},
    pflege(){for(const q of T.values()){if(q.d<(LOWMEM?420:1100)&&!q.gross&&!q.w){q.w=1;bild(q.J,LOWMEM?768:0).then(b=>{q.gross=tex(b);if(LOWMEM){const t=q.gross;t.onUpdate=()=>{t.onUpdate=null;b.close&&b.close();};}/* 16.35 */q.m.map=q.gross;}).catch(()=>{}).finally(()=>{q.w=0;});}else if(q.d>(LOWMEM?900:3500)&&q.gross){q.m.map=q.klein;q.gross.dispose();q.gross.image&&q.gross.image.close&&q.gross.image.close();q.gross=null;}}for(const q of T.values())q.d=1e9;}};
  // ---------- einzelnes Flugzeug für den Verkehr ----------
  let SCH=null;const scheibe=()=>SCH||(SCH=new THREE.MeshBasicMaterial({color:0x2a2d30,transparent:true,opacity:0.16,side:THREE.DoubleSide,depthWrite:false}));
  E.flieger=id=>{const q=T.get(id),m=new THREE.Group(),k=new THREE.Group();m.add(k);const ne=g=>{const o=new THREE.Mesh(g,q.m);o.castShadow=true;k.add(o);return o;},F={id,rumpf:ne(q.L[0].boden),rad:q.L[0].rad&&ne(q.L[0].rad),prop:q.L[0].prop&&ne(q.L[0].prop),l:-1,g:-1};
    F.sch=(q.J.pr||[]).map(p=>{const o=new THREE.Mesh(new THREE.CircleGeometry(p.r*1.02,36),scheibe());o.position.set(...p.c);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...p.n));o.visible=false;k.add(o);return o;});
    const P=q.J.li?q.J.li.p:[],u={uI:{value:2.2},uScale:{value:500},uFogD:{value:0.00003}},pos=[],col=[],sz=[];for(const p of P){pos.push(...p.p);col.push(...p.c);sz.push(p.s||0.6);}
    const S=pos.length?{P:makeGlow(pos,col,sz,u),u,pts:P}:null;if(S)k.add(S.P);m.userData={flug:F,parts:{lights:S}};return m;};
  E.stufe=(m,d,fern)=>{const F=m.userData.flug,q=T.get(F.id),l=d<170?0:d<900?1:2;E.nah(F.id,d);F.fern=fern;if(l!==F.l){F.l=l;F.g=-1;}F.rumpf.visible=!fern;if(fern){if(F.rad)F.rad.visible=false;if(F.prop)F.prop.visible=false;for(const s of F.sch)s.visible=false;}else F.g=-1;const cs=l<2;F.rumpf.castShadow=cs;if(F.rad)F.rad.castShadow=cs;return fern?2:l;};
  E.bewege=(m,st,t)=>{const F=m.userData.flug,q=T.get(F.id),G=q.L[Math.max(0,F.l)],p=m.userData.parts;if(!F.fern){const g=st.gearPos??1;
      if(g!==F.g||F.l!==F.gl){F.g=g;F.gl=F.l;F.rumpf.geometry=g>0.02?G.boden:G.luft;if(F.rad){F.rad.visible=g>0.02&&!!G.rad;if(G.rad)F.rad.geometry=G.rad;/* Einfahren: das Fahrwerk verschwindet nach oben im Rumpf */F.rad.position.y=(1-g)*(q.box.max.y-q.box.min.y)*0.2;}}
      const dreht=(st.rpm||0)>0.15;if(F.prop){F.prop.visible=!dreht&&!!G.prop;if(G.prop)F.prop.geometry=G.prop;}for(const s of F.sch)s.visible=dreht&&F.l<2;}
    const S=p.lights;if(S){const c=S.P.geometry.attributes.gcol;let neu=false;S.pts.forEach((q,k)=>{let v=null;if(q.beacon){const on=(t%1.3)<0.12;v=on?[1,0.12,0.05]:[0.05,0,0];}else if(q.strobe){const ph=t%1.2,on=ph<0.05||(ph>0.14&&ph<0.18);v=on?[1.6,1.6,1.7]:[0,0,0];}if(v&&c.getX(k)!==v[0]){c.setXYZ(k,...v);neu=true;}});if(neu)c.needsUpdate=true;}};
  // Schatten unter abgestellten Flugzeugen: Umriss von oben, weich (die echte Schattenkarte reicht nur rund 80 m weit)
  E.schatten=(id,n)=>{const q=T.get(id),b=q.box,hw=Math.max(-b.min.x,b.max.x)*1.12,z0=b.min.z,z1=b.max.z,hl=(z1-z0)/2*1.08,zc=(z0+z1)/2,rt=new THREE.WebGLRenderTarget(128,128,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
    const sc=new THREE.Scene();sc.add(new THREE.Mesh(q.L[1].boden,new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide})));const c=new THREE.OrthographicCamera(-hw,hw,hl,-hl,0.1,200);c.position.set(0,b.max.y+20,zc);c.up.set(0,0,-1);c.lookAt(0,0,zc);
    const pr=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(sc,c);renderer.setRenderTarget(pr);renderer.setClearColor(cc,ca);renderer.shadowMap.autoUpdate=au;
    const m=new THREE.MeshBasicMaterial({color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-130});m.onBeforeCompile=sh=>{sh.uniforms.uSd={value:rt.texture};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vSd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSd=uv;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vSd;uniform sampler2D uSd;').replace('#include <map_fragment>','float sA=texture2D(uSd,vSd,1.6).a*0.55+texture2D(uSd,vSd,3.2).a*0.45;vec2 sR=smoothstep(0.0,0.06,min(vSd,1.0-vSd));diffuseColor.a=sA*0.62*sR.x*sR.y;');};m.customProgramCacheKey=()=>'flugsch';
    const g=new THREE.PlaneGeometry(hw*2,hl*2).rotateX(-Math.PI/2).translate(0,0,zc),im=new THREE.InstancedMesh(g,m,n);im.renderOrder=1;im.userData.noAO=1;return im;};
  return E;}
