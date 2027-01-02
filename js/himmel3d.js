// Neue Grafik (16.1): räumliche Wolken (Strahlen durch 3D-Rauschen), Wolkenschatten und Bergschatten auf allem Beleuchteten, Dunst leuchtet zur Sonne hin.
// Ablauf je Bild: Wolken in ein kleines Bild rechnen → mit dem letzten Bild verrechnen (glättet) → als Fläche mit eigener Tiefe in die Szene zeichnen
// (Gelände und Flugzeuge verdecken sie dadurch mit scharfer Kante). Die Schattenkarte «tWelt» liegt um die Kamera, nahe fein und fern grob.
import * as THREE from 'three';
import {mulberry,clamp,sstep} from './noise.js';
import {ORU} from './ortho.js';

// ---------- gemeinsame Werte für alle beleuchteten Materialien ----------
// uWelt: Mitte x,z der Schattenkarte, Massstab, Stärke Bergschatten; uSchat: Stärke Wolkenschatten, Höhe Wolkenbasis, Obergrenze, Weichheit Bergschatten
export const GU={tWelt:{value:null},uWelt:{value:new THREE.Vector4(0,0,9000,0)},uSchat:{value:new THREE.Vector4(0,2000,3000,30)},uSoD:{value:new THREE.Vector3(0,1,0)},uSoG:{value:new THREE.Color(0,0,0)},uSoS:{value:new THREE.Color(0,0,0)},uTn:{value:new THREE.Vector4(450,0.018,0,0)},uAlp:{value:new THREE.Vector4(0,0,0,9000)}};// 16.28: uTn = Talnebel (Grundhöhe, 1/Dicke, Stärke), uAlp = Alpenglühen (Farbe, Höhe der Erdschattengrenze)
// Berge und Wolken im Wasser spiegeln, ohne die Szene ein zweites Mal zu zeichnen: Strahl durch das Höhenraster, Farbe aus der Geländetextur
export const SPU={tHoch:{value:null},uHalf:{value:1},tSat:{value:null},tKarte:{value:null},uW1:{value:new THREE.Vector4(0,0.3,2000,3000)},uOff:{value:new THREE.Vector3()},uSp:{value:0},uSpS:{value:new THREE.Color()},uSpA:{value:new THREE.Color()},uSpW:{value:new THREE.Color()},uSpZ:{value:new THREE.Color()},uSpH:{value:new THREE.Color()}};
export function spiegelung(m){const o=m.onBeforeCompile,k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+'|spiegel';m.onBeforeCompile=(sh,r)=>{o.call(m,sh,r);Object.assign(sh.uniforms,SPU,{uSn:ORU.orMo,uSe:ORU.orSea});const eis=sh.fragmentShader.includes('varying float vEis;')?'&&vEis<0.5':'';// 17.2: Eis spiegelt nicht, und die Berge spiegeln sich so verschneit, wie sie sind
  sh.fragmentShader='uniform sampler2D tHoch,tSat,tKarte;uniform float uHalf,uSp;uniform vec4 uW1,uSn,uSe;uniform vec3 uOff,uSpS,uSpA,uSpW,uSpZ,uSpH;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','if(uSp>0.0'+eis+`){vec3 V=normalize(vViewPosition)*mat3(viewMatrix),wp=cameraPosition-vViewPosition*mat3(viewMatrix),Nw=normal*mat3(viewMatrix),R=reflect(-V,normalize(mix(vec3(0.0,1.0,0.0),Nw,0.16)));R.y=max(R.y,0.012);R=normalize(R);
 float f=0.03+0.97*pow(1.0-clamp(dot(V,normalize(mix(vec3(0.0,1.0,0.0),Nw,0.6))),0.0,1.0),5.0),s=70.0,s0=0.0,hit=0.0;
 for(int i=0;i<26;i++){vec3 p=wp+R*s;if(textureLod(tHoch,(p.xz+uHalf)/(2.0*uHalf),0.0).r>p.y){hit=1.0;break;}s0=s;s*=1.215;}
 f=clamp(f*1.25+0.10,0.0,1.0);vec3 c=mix(uSpZ,uSpH,pow(1.0-R.y,4.0));
 if(hit>0.5){for(int i=0;i<5;i++){float m=(s0+s)*0.5;vec3 p=wp+R*m;if(textureLod(tHoch,(p.xz+uHalf)/(2.0*uHalf),0.0).r>p.y)s=m;else s0=m;}vec3 p=wp+R*s;vec2 u=(p.xz+uHalf)/(2.0*uHalf);float e=2.0*uHalf/2048.0;vec3 n=normalize(vec3(textureLod(tHoch,u-vec2(1.0/2048.0,0.0),0.0).r-textureLod(tHoch,u+vec2(1.0/2048.0,0.0),0.0).r,2.0*e,textureLod(tHoch,u-vec2(0.0,1.0/2048.0),0.0).r-textureLod(tHoch,u+vec2(0.0,1.0/2048.0),0.0).r));
  float fr=1.0;
#ifdef USE_FOG
  fr=sonneFrei((p-cameraPosition)*transpose(mat3(viewMatrix)));
#endif
  c=mix(textureLod(tSat,vec2(u.x,1.0-u.y),1.5).rgb,vec3(0.74,0.78,0.84),smoothstep(uSn.x-60.0,uSn.x+180.0,p.y)*smoothstep(0.55,0.8,n.y)*(uSe.x>0.5?0.88:0.75))*(uSpS*max(dot(n,uSoD),0.0)*fr+uSpA)*0.8;
#ifdef USE_FOG
  c=mix(c,uSpA*1.6,1.0-exp(-s*fogDensity*0.9));
#endif
  }
 else if(uW1.x>0.0){float t=(uW1.z*0.7+uW1.w*0.3-wp.y)/R.y;if(t<45000.0){vec2 q=(wp+R*t).xz+uOff.xz;float k=smoothstep(1.0-uW1.x,1.0-uW1.x+uW1.y*1.3,textureLod(tKarte,q/42000.0,0.0).r);c=mix(c,uSpW,k*0.62*(1.0-smoothstep(14000.0,42000.0,t)));}}
 outgoingLight=mix(outgoingLight,c,f*uSp);}
#include <opaque_fragment>`);};}
// Wolken vor Lichtpunkten (Sterne, Stadt, Piste): Bild und Tiefe der Wolken, uWa = 1/Breite, 1/Höhe, an
export const WKU={tWk:{value:null},tWz:{value:null},uWa:{value:new THREE.Vector3()}};
export function einbauen(){
  const C=THREE.ShaderChunk;if(C.__neu)return;C.__neu=true;
  C.lights_pars_begin=`#ifdef USE_FOG
uniform sampler2D tWelt;uniform vec4 uWelt;uniform vec4 uSchat;uniform vec4 uAlp;
float sonneFrei(vec3 v){vec3 w=cameraPosition+v*mat3(viewMatrix);vec2 p=(w.xz-uWelt.xy)/uWelt.z,t=texture2D(tWelt,p/(1.0+length(p))*0.5+0.5).rg;
return mix(1.0,smoothstep(-uSchat.w,uSchat.w,w.y-t.g),uWelt.w)*mix(1.0,mix(t.r,1.0,smoothstep(uSchat.y,uSchat.z,w.y)),uSchat.x);}
#endif
`+C.lights_pars_begin;
  C.lights_fragment_begin=C.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n#if defined( USE_FOG ) && ( UNROLLED_LOOP_INDEX == 0 )\n{float sF=sonneFrei(geometryPosition),yW=cameraPosition.y+(geometryPosition*mat3(viewMatrix)).y;directLight.color=(directLight.color+uAlp.rgb*smoothstep(uAlp.w-250.0,uAlp.w+650.0,yW))*sF;}\n#endif');
  // jedes Material bekommt die gemeinsamen Werte, auch solche mit eigenem onBeforeCompile
  const M=THREE.Material.prototype,std=function(sh){Object.assign(sh.uniforms,GU);};
  Object.defineProperty(M,'onBeforeCompile',{configurable:true,get(){return std;},set(f){const w=function(sh,r){f.call(this,sh,r);Object.assign(sh.uniforms,GU);};w.toString=()=>f.toString();Object.defineProperty(this,'onBeforeCompile',{value:w,writable:true,configurable:true,enumerable:true});}});
}

// ---------- Rauschen ----------
// kachelbares Perlin- und Worley-Rauschen, in Häppchen gerechnet (blockiert das Bild nicht)
function perlin(seed){const r=mulberry(seed),P=new Uint8Array(512),g=[];for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=r()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]];}for(let i=0;i<256;i++)P[i+256]=P[i];
  for(let i=0;i<256;i++){const z=r()*2-1,a=r()*6.2832,s=Math.sqrt(1-z*z);g.push(s*Math.cos(a),s*Math.sin(a),z);}
  const f=t=>t*t*t*(t*(t*6-15)+10);
  return(x,y,z,p)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,u=f(fx),v=f(fy),w=f(fz),m=a=>((a%p)+p)%p,x0=m(X),x1=m(X+1),y0=m(Y),y1=m(Y+1),z0=m(Z),z1=m(Z+1);
    const G=(a,b,c,dx,dy,dz)=>{const k=P[P[P[a]+b]+c]*3;return g[k]*dx+g[k+1]*dy+g[k+2]*dz;},L=(a,b,t)=>a+(b-a)*t;
    return L(L(L(G(x0,y0,z0,fx,fy,fz),G(x1,y0,z0,fx-1,fy,fz),u),L(G(x0,y1,z0,fx,fy-1,fz),G(x1,y1,z0,fx-1,fy-1,fz),u),v),L(L(G(x0,y0,z1,fx,fy,fz-1),G(x1,y0,z1,fx-1,fy,fz-1),u),L(G(x0,y1,z1,fx,fy-1,fz-1),G(x1,y1,z1,fx-1,fy-1,fz-1),u),v),w);};}
function worley(n,seed){const r=mulberry(seed),A=new Float32Array(n*n*n*3).map(()=>r());
  return(x,y,z)=>{x*=n;y*=n;z*=n;const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let b=9;for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=(X+i+n)%n,c=(Y+j+n)%n,d=(Z+k+n)%n,o=(d*n*n+c*n+a)*3,dx=X+i+A[o]-x,dy=Y+j+A[o+1]-y,dz=Z+k+A[o+2]-z,q=dx*dx+dy*dy+dz*dz;if(q<b)b=q;}return 1-Math.min(1,Math.sqrt(b));};}
async function haeppchen(n,f,ms=7){let t=performance.now();for(let i=0;i<n;i++){f(i);if(performance.now()-t>ms){await new Promise(r=>setTimeout(r,0));t=performance.now();}}}
async function form3D(n){const D=new Uint8Array(n*n*n),p=perlin(11),w1=worley(4,3),w2=worley(8,5),w3=worley(16,7);
  await haeppchen(n*n,q=>{const z=q/n|0,y=q%n;for(let x=0;x<n;x++){const X=x/n,Y=y/n,Z=z/n;let f=0,a=0.5,k=4;for(let o=0;o<3;o++){f+=a*p(X*k,Y*k,Z*k,k);a*=0.5;k*=2;}const pe=clamp(0.5+f*0.95,0,1),wo=w1(X,Y,Z)*0.6+w2(X,Y,Z)*0.28+w3(X,Y,Z)*0.12;
      // Perlin-Worley: weicher Zusammenhang mit Blumenkohl-Ballen
      D[(z*n+y)*n+x]=255*clamp((pe*0.42+wo*0.78-0.22)/0.78,0,1);}});return D;}
async function detail3D(n){const D=new Uint8Array(n*n*n),w1=worley(4,13),w2=worley(8,17),w3=worley(14,19);
  await haeppchen(n*n,q=>{const z=q/n|0,y=q%n;for(let x=0;x<n;x++){const X=x/n,Y=y/n,Z=z/n;D[(z*n+y)*n+x]=255*clamp(w1(X,Y,Z)*0.55+w2(X,Y,Z)*0.3+w3(X,Y,Z)*0.15,0,1);}});return D;}
// Wetterkarte: r = Rang des Rauschens (gleichverteilt: Bedeckung stimmt in Prozent), g = Höhe der Wolken, b = Schichten
async function karte(n){const p=perlin(23),R=new Float32Array(n*n),D=new Uint8Array(n*n*4);
  await haeppchen(n,j=>{for(let i=0;i<n;i++){const X=i/n,Y=j/n;let f=0,a=0.5,k=6;for(let o=0;o<5;o++){f+=a*p(X*k,Y*k,0.5+o,k);a*=0.55;k*=2;}R[j*n+i]=f;let g=0;a=0.6;k=7;for(let o=0;o<3;o++){g+=a*p(X*k,Y*k,3.5+o,k);a*=0.5;k*=2;}let b=0;a=0.6;k=16;for(let o=0;o<3;o++){b+=a*p(X*k,Y*k,7.5+o,k);a*=0.5;k*=2;}const q=(j*n+i)*4;D[q+1]=255*clamp(0.5+g*1.1,0,1);D[q+2]=255*clamp(0.5+b*1.1,0,1);D[q+3]=255;}});
  const o=new Uint32Array(n*n).map((_,i)=>i).sort((a,b)=>R[a]-R[b]);for(let i=0;i<o.length;i++)D[o[i]*4]=255*i/(o.length-1);return D;}

// Wetter: Bedeckung, Weichheit, Basis, Obergrenze, Dichte, Stärke des Schattens, waagrechte Grösse
const WET={clear:[0.15,0.20,2300,3200,1,0.8,1],fair:[0.42,0.34,2100,4200,1,0.85,1],cloudy:[1.12,0.40,1700,3000,1,0.42,1.1],rain:[1.35,0.45,1300,3500,1.2,0.12,1.2],snow:[1.3,0.45,1250,3200,0.9,0.12,1.2],storm:[1.30,0.50,1250,9800,1.5,0.12,1.5],schauer:[0.62,0.34,1500,6200,1.25,0.62,1.25],foehn:[0.22,0.22,4300,5000,0.6,0.5,2.6],fog:[1.5,0.3,740,1120,1.2,0,0.62]};

const VS='varying vec2 vU;void main(){vU=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}';
const HOCH=`uniform sampler2D tHoch;uniform float uHalf;float boden(vec2 p){return textureLod(tHoch,(p+uHalf)/(2.0*uHalf),0.0).r;}`;
const DICHTE=`precision highp sampler3D;
uniform sampler2D tKarte;uniform sampler3D tForm,tDet;uniform vec4 uW1;uniform vec4 uW2;uniform vec3 uOff;uniform float uAm;
// uW1: Bedeckung, Weichheit, Basis, Obergrenze; uW2: Dichte, Grösse, Schicht, Nahbereich ohne Wolken
float dichte(vec3 p,bool fein){float h=(p.y-uW1.z)/(uW1.w-uW1.z);if(h<=0.0||h>=1.0)return 0.0;
 vec2 xz=(p.xz+uOff.xz)/uW2.y;vec4 w=textureLod(tKarte,xz/42000.0,0.0);
 // 17.2 (Punkt 88): Gewittertürme – über den kräftigsten Zellen breitet sich ganz oben ein Amboss aus
 float am=0.0;if(uAm>0.0&&h>0.60){float gr=(w.r*2.0+textureLod(tKarte,(xz+vec2(1300.0,0.0))/42000.0,0.0).r+textureLod(tKarte,(xz-vec2(900.0,900.0))/42000.0,0.0).r)*0.25;am=uAm*smoothstep(0.62,0.76,h)*(1.0-smoothstep(0.86,0.97,h))*smoothstep(0.72,0.86,gr)*(0.35+0.65*textureLod(tForm,vec3(xz.x,p.y*2.6,xz.y)/7600.0,0.0).r)*0.55;}
 float c=smoothstep(1.0-uW1.x,1.0-uW1.x+uW1.y,w.r);if(c<=0.0)return am>0.0?am:-1.0;if(uW1.x<0.2){c*=smoothstep(0.34,0.60,textureLod(tKarte,xz/19000.0+0.37,0.0).b);if(c<=0.0)return -1.0;}/* 16.28: bei klarem Wetter kleine Haufen statt einzelner glatter Eier */float kl=smoothstep(0.0,0.30,c);
 float top=mix(mix(0.30,1.0,w.g)*mix(0.30,1.0,c),0.72+0.28*w.b,uW2.z),pr=smoothstep(0.0,min(mix(0.05,0.12,uW2.z),240.0/(uW1.w-uW1.z)),h)*(1.0-smoothstep(top*0.5,top,h));if(pr<=0.0)return am;
 vec3 q=vec3(xz.x,p.y/uW2.y+uOff.y,xz.y);float s=textureLod(tForm,q/vec3(3600.0,3000.0,3600.0),0.0).r,cp=c*pr;float d=(s-(1.0-cp)-0.05)/max(cp,1e-3);if(d<=0.0)return am;
 if(fein){float e=textureLod(tDet,q/640.0,0.0).r;if(uW2.w>0.5)e=e*0.62+0.38*textureLod(tDet,q.zxy/173.0,0.0).r;e=mix(1.0-e,e,clamp(h*7.0,0.0,1.0))*0.62;d=(d-e*(1.0-d*0.7))/(1.0-e);d=min(1.0,d*1.7);}return max(max(d,0.0)*uW2.x*kl,am);}`;

export function createHimmel(renderer,scene,env,H,N1,HALF,o={}){
  const X={an:false,bereit:false,licht:o.licht!==false,skala:o.skala||0.5,schritte:o.schritte||72};
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const sc=new THREE.Scene(),quad=new THREE.Mesh(tri);quad.frustumCulled=false;sc.add(quad);
  const mat=(fs,u,vs)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:(vs||VS).replace(/varying/g,'out'),fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,blending:THREE.NoBlending,fog:false});
  const RT=(w,h,k={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false,...k});
  const pass=(m,rt,sci)=>{quad.material=m;const p=renderer.getRenderTarget(),a=renderer.shadowMap.autoUpdate,c=renderer.autoClear;renderer.shadowMap.autoUpdate=false;renderer.autoClear=false;if(sci){rt.scissorTest=true;rt.scissor.set(...sci);}else rt.scissorTest=false;renderer.setRenderTarget(rt);renderer.render(sc,cam);renderer.setRenderTarget(p);renderer.autoClear=c;renderer.shadowMap.autoUpdate=a;};
  // ---------- Höhen ----------
  const hn=o.hn||2048,hT=(()=>{const D=new Uint16Array(hn*hn),h=THREE.DataUtils.toHalfFloat,k=(N1-1)/hn;for(let j=0;j<hn;j++){const y=Math.min(N1-1,Math.round((j+0.5)*k));for(let i=0;i<hn;i++)D[j*hn+i]=h(H[y*N1+Math.min(N1-1,Math.round((i+0.5)*k))]);}
    const t=new THREE.DataTexture(D,hn,hn,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})();
  const uH={tHoch:{value:hT},uHalf:{value:HALF}};
  // Bergschatten: für jeden Punkt die Höhe, ab der die Sonne zu sehen ist
  const bn=o.bn||2048;let bRT=null,bOk=false,bJob=null;
  const bM=mat(`precision highp float;in vec2 vU;out vec4 o;${HOCH}uniform vec3 uSun;
void main(){vec2 p=(vU*2.0-1.0)*uHalf,d=normalize(uSun.xz+1e-6);float tn=max(uSun.y,0.012)/max(length(uSun.xz),1e-4),h=-1000.0,s=170.0,m=5200.0/tn;for(int i=0;i<80;i++){if(s>m||s>90000.0)break;h=max(h,boden(p+d*s)-s*tn);s*=1.083;}o=vec4(h,0.0,0.0,1.0);}`,{...uH,uSun:GU.uSoD});
  // ---------- Schattenkarte um die Kamera ----------
  const wn=o.wn||768,wRT=[RT(wn,wn),RT(wn,wn)];let wI=0,wT=-9,wJob=-1;const wC=new THREE.Vector3(1e9,0,0),wN=new THREE.Vector3();
  const N={tKarte:{value:null},tForm:{value:null},tDet:{value:null},uW1:{value:new THREE.Vector4(0,0.3,2000,3000)},uW2:{value:new THREE.Vector4(1,1,0,0)},uOff:{value:new THREE.Vector3()},uAm:{value:0}};
  const wM=mat(`precision highp float;in vec2 vU;out vec4 o;uniform vec4 uWelt;uniform vec3 uSoD;uniform sampler2D tBerg;uniform float uWo;${HOCH}${DICHTE}
void main(){vec2 q=vU*2.0-1.0;float l=min(length(q),0.985);q=normalize(q+1e-6)*l;vec2 p=uWelt.xy+q/(1.0-l)*uWelt.z;float hs=textureLod(tBerg,(p+uHalf)/(2.0*uHalf),0.0).r,T=1.0;
 if(uWo>0.5){float y=boden(p),e=max(uSoD.y,0.12);vec3 dir=normalize(vec3(uSoD.x,e,uSoD.z)),a=vec3(p.x,y,p.y);float t0=max(0.0,(uW1.z-y)/dir.y),t1=max(0.0,(uW1.w-y)/dir.y),dt=min(t1-t0,5200.0)/8.0,s=0.0;for(int i=0;i<8;i++)s+=max(0.0,dichte(a+dir*(t0+dt*(float(i)+0.5)),false));T=exp(-s*dt*0.0065);}
 o=vec4(T,hs,0.0,1.0);}`,{...uH,...N,uWelt:{value:new THREE.Vector4()},uSoD:GU.uSoD,tBerg:{value:null},uWo:{value:0}});
  // ---------- Wolken ----------
  const U={...uH,...N,uCam:{value:new THREE.Vector3()},uIV:{value:new THREE.Matrix4()},uSun:GU.uSoD,uSunC:{value:new THREE.Color()},uObn:{value:new THREE.Color()},uUnt:{value:new THREE.Color()},uFog:{value:new THREE.Color()},uFD:{value:2e-5},uGl:GU.uSoG,uGs:GU.uSoS,uJit:{value:0},uN:{value:72},uRes:{value:new THREE.Vector2()},uFl:{value:0},uFlP:{value:new THREE.Vector3(0,0,2600)},uRe:{value:new THREE.Vector2()},tBerg:{value:null},uBerg:{value:0}};
  const cM=mat(`precision highp float;in vec2 vU;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform vec3 uCam,uSun,uSunC,uObn,uUnt,uFog,uGl,uGs;uniform mat4 uIV;uniform float uFD,uJit,uFl,uBerg;uniform vec3 uFlP;uniform vec2 uRe;uniform int uN;uniform vec2 uRes;uniform sampler2D tBerg;${HOCH}${DICHTE}
float hg(float m,float g){float k=1.0-g*g;return k/pow(1.0+g*g-2.0*g*m,1.5);}
float dunst(float d,float y0,float dy){float fq=uFD*d,ya=max(y0-450.0,0.0)/1300.0,yb=max(y0+dy-450.0,0.0)/1300.0,q=yb-ya,av=abs(q)<0.02?exp(-ya):(exp(-ya)-exp(-yb))/q;return 1.0-exp(-(fq*fq+(1.0-smoothstep(5e-5,1.1e-4,uFD))*fq*av*0.78));}
// Regenvorhang unter den kräftigen Zellen: schräge Streifen, nach unten dünner
float vorhang(vec3 p,float b){float q=(b-p.y);vec2 x=(p.xz+uOff.xz+vec2(q*0.32,q*0.12))/uW2.y;float r=textureLod(tKarte,x/42000.0,0.0).r,c=smoothstep(0.80,0.93,r);if(c<=0.0)return 0.0;float st=textureLod(tForm,vec3(x.x,q*0.05,x.y)/1500.0,0.0).r;return c*smoothstep(0.30,0.72,st)*(1.0-0.45*q/uRe.y)*uRe.x;}
void main(){vec3 d=normalize((uIV*vec4(vU*2.0-1.0,-1.0,1.0)).xyz);o0=vec4(0.0);o1=vec4(0.0);
 float lo0=uW1.z,lo=uRe.x>0.0?lo0-uRe.y:lo0,hi=uW1.w,t0=0.0,t1;if(uCam.y<lo){if(d.y<=0.0005)return;t0=(lo-uCam.y)/d.y;t1=(hi-uCam.y)/d.y;}else if(uCam.y>hi){if(d.y>=-0.0005)return;t0=(hi-uCam.y)/d.y;t1=(lo-uCam.y)/d.y;}else t1=d.y>0.0?(hi-uCam.y)/max(d.y,1e-5):(lo-uCam.y)/min(d.y,-1e-5);
 const float WEIT=78000.0;t1=min(t1,WEIT);if(t0>=t1)return;
 // Gelände beendet den Strahl (grob abgetastet); genauer macht es die Tiefe beim Einzeichnen
 float mu=dot(d,uSun),ph0=mix(hg(mu,0.62),hg(mu,-0.18),0.45),ph1=mix(hg(mu,0.31),1.0,0.5);
 float T=1.0,tz=0.0,tw=0.0,j=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(uJit*64.0)*5.588238,vec2(0.06711056,0.00583715))));vec3 col=vec3(0.0);
 float lang=t1-t0,dt=max(38.0,min(t0*0.02+38.0,lang/24.0)),t=t0+dt*j;int leer=0;
 for(int i=0;i<uN;i++){if(t>t1||T<0.012)break;vec3 p=uCam+d*t;dt=clamp(t*0.0135,42.0,900.0)*(72.0/float(uN));
  if(p.y<lo0){float r=p.y<boden(p.xz)?-1.0:vorhang(p,lo0);if(r<0.0)break;dt=max(dt,160.0);if(r<=0.002){t+=dt*1.25;continue;}float a=1.0-exp(-r*0.0011*dt),fo=dunst(t,uCam.y,p.y-uCam.y);vec3 L=uUnt*1.25+uSunC*0.05*ph1+vec3(0.8,0.87,1.0)*uFl*0.5*exp(-dot(p.xz-uFlP.xy,p.xz-uFlP.xy)/(uFlP.z*uFlP.z));col+=T*a*mix(L,uFog,fo);tz+=T*a*t;tw+=T*a;T*=1.0-a;t+=dt;continue;}
  float s=dichte(p,true);
  if(s<=0.0){t+=dt*(s<0.0?2.4:1.35);continue;}
  float g=boden(p.xz);if(p.y<g-60.0)break;s*=smoothstep(20.0,190.0,p.y-g)*(1.0-smoothstep(WEIT*0.72,WEIT,t));if(s<=0.003){t+=dt;continue;}
  float od=0.0,l=45.0,ls=0.0;for(int k=0;k<5;k++){vec3 q=p+uSun*(ls+l*0.5);od+=max(0.0,dichte(q,k<2))*l;ls+=l;l*=1.9;}od*=0.040;
  float h=clamp((p.y-lo0)/(hi-lo0),0.0,1.0),be=mix(1.0,smoothstep(-60.0,60.0,p.y-textureLod(tBerg,(p.xz+uHalf)/(2.0*uHalf),0.0).r),uBerg);
  vec3 L=uSunC*be*(exp(-od)*ph0*0.62+exp(-od*0.30)*ph1*0.34+exp(-od*0.08)*0.12)*(0.55+0.45*(1.0-exp(-s*22.0)));
  L+=mix(uUnt,uObn,0.25+0.75*h)*(0.55+0.45*exp(-s*2.0))+vec3(0.80,0.87,1.0)*uFl*(0.10+3.2*exp(-dot(p.xz-uFlP.xy,p.xz-uFlP.xy)/(uFlP.z*uFlP.z)));/* 17.2: der Blitz leuchtet von innen, rund um seine Zelle */
  float a=1.0-exp(-s*0.060*dt);
  float fo=dunst(t,uCam.y,p.y-uCam.y);vec3 fc=uFog+uGl*pow(clamp(0.5+0.5*dot(normalize(d.xz),normalize(uSun.xz+1e-5)),0.0,1.0),5.0)*exp(-max(d.y,0.0)*7.0)+uGs*pow(max(mu,0.0),12.0);
  col+=T*a*mix(L,fc,fo);tz+=T*a*t;tw+=T*a;T*=1.0-a;t+=dt;}
 float A=1.0-T;if(A<0.004)return;A=min(1.0,A*1.012);tz/=max(tw,1e-4);o0=vec4(col,A);o1=vec4(min(tz,60000.0)*A,A,0.0,1.0);/* 16.33: über 65 504 läuft die halbe Genauigkeit über – hoch über den Wolken wurde der Himmel dadurch schwarz */}`,U);
  const tM=mat(`precision highp float;in vec2 vU;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D tA,tB,tHA,tHB;uniform vec2 uPx;uniform mat4 uPV,uIV;uniform vec3 uDC;uniform float uMix;
void main(){vec4 c=texture(tA,vU),z=texture(tB,vU),m=c,m2=c*c,zz=z;vec4 mi=c,ma=c;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;vec2 u=vU+vec2(x,y)*uPx;vec4 q=textureLod(tA,u,0.0);m+=q;m2+=q*q;mi=min(mi,q);ma=max(ma,q);zz+=textureLod(tB,u,0.0);}m/=9.0;m2=sqrt(max(m2/9.0-m*m,0.0));
 float t=zz.g>0.001?zz.r/zz.g:30000.0;vec4 q=uPV*vec4(normalize((uIV*vec4(vU*2.0-1.0,-1.0,1.0)).xyz)*t+uDC,1.0);vec2 u=q.xy/q.w*0.5+0.5;float k=uMix;if(q.w<=0.0||u.x<0.0||u.y<0.0||u.x>1.0||u.y>1.0)k=1.0;
 vec4 ha=texture(tHA,u),hb=texture(tHB,u);if(any(isnan(ha))||any(isinf(ha))||any(isnan(hb))||any(isinf(hb))){ha=c;hb=z;k=1.0;}vec4 lo=max(mi,m-m2*1.6),hi=min(ma,m+m2*1.6);vec4 hc=clamp(ha,lo,hi);k=max(k,min(1.0,length(ha.rgba-hc.rgba)*0.25));c=k>=1.0?m:mix(c,m,0.65);/* 16.21: Nachbarn mitmitteln – sonst bleibt ein feines Streifenmuster in den Wolken */o0=mix(hc,c,k);o1=mix(hb,zz/9.0,max(k,0.25));/* 17.39: Entfernung gleich weit über den Rand hinaus wie die Farbe */}`,{tA:{value:null},tB:{value:null},tHA:{value:null},tHB:{value:null},uPx:{value:new THREE.Vector2()},uPV:{value:new THREE.Matrix4()},uIV:U.uIV,uDC:{value:new THREE.Vector3()},uMix:{value:1}});
  let cRT=null,hRT=[],hi=0,frisch=true;const pv=new THREE.Matrix4(),lp=new THREE.Vector3(1e9,0,0),mrt=(w,h)=>new THREE.WebGLMultipleRenderTargets(w,h,2,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false});
  const gr=new THREE.Vector2();
  function groesse(){if(env.mass)env.mass(gr);else renderer.getDrawingBufferSize(gr);const w=Math.max(160,Math.round(gr.x*X.skala)),h=Math.max(90,Math.round(gr.y*X.skala));if(cRT&&cRT.width===w&&cRT.height===h)return;if(cRT){cRT.dispose();hRT.forEach(r=>r.dispose());}cRT=mrt(w,h);hRT=[mrt(w,h),mrt(w,h)];frisch=true;}
  // ---------- Einzeichnen ----------
  const dU={tC:{value:null},tZ:{value:null},uZ:{value:new THREE.Vector4()},uF:{value:new THREE.Vector3()},uIV:U.uIV,uDC:{value:new THREE.Vector3()},uVs:{value:new THREE.Vector2()},uKl:{value:new THREE.Vector2(1,1)},uAn:{value:1},uDeck:{value:1},uPH:{value:new THREE.Matrix4()},uTk:{value:0}};
  const dM=new THREE.ShaderMaterial({uniforms:dU,transparent:true,depthWrite:false,depthTest:true,fog:false,
    vertexShader:'uniform float uAn;varying vec2 vU;void main(){vU=position.xy*0.5+0.5;gl_Position=uAn>0.5?vec4(position.xy,0.0,1.0):vec4(3.0,3.0,3.0,1.0);}',
    fragmentShader:`uniform sampler2D tC,tZ;uniform vec4 uZ;uniform vec3 uF,uDC;uniform mat4 uIV,uPH;uniform float uDeck,uTk;uniform vec2 uVs,uKl;varying vec2 vU;
// 17.39: weiche Kurve durch 16 Wolkenpunkte (4 Proben) statt gerade dazwischen – sonst haben die Ränder Treppen
vec4 weich(sampler2D T,vec2 u){vec2 p=u*uKl-0.5,i=floor(p),f=p-i,g=1.0-f,a=g*g*g/6.0,b=(4.0-3.0*f*f*(2.0-f))/6.0,d=f*f*f/6.0,c=1.0-a-b-d,s0=a+b,s1=c+d,o0=(i-0.5+b/s0)/uKl,o1=(i+1.5+d/s1)/uKl;return(texture2D(T,o0)*s0.x+texture2D(T,vec2(o1.x,o0.y))*s1.x)*s0.y+(texture2D(T,vec2(o0.x,o1.y))*s0.x+texture2D(T,o1)*s1.x)*s1.y;}
void main(){vec2 u=vU+uVs;vec3 di=normalize((uIV*vec4(u*2.0-1.0,-1.0,1.0)).xyz);if(uTk>0.5){vec4 y=texture2D(tZ,u);vec4 q=uPH*vec4(di*(y.g>0.01?y.r/y.g:20000.0)+uDC,1.0);u=clamp(q.xy/q.w*0.5+0.5,0.0,1.0);}// Zwischenbild: letztes Wolkenbild an die neue Blickrichtung angepasst
 vec4 c=weich(tC,u);if(c.a<0.006)discard;vec4 z=weich(tZ,u);if(z.g<0.0006)discard;/* 16.28b: ohne Entfernung keine Wolke – sonst lag ihr Rand vor dem Hang (weisse Striche im Wald) */float t=z.r/z.g,vz=max(t*dot(di,uF),uZ.z);
 gl_FragDepth=clamp((uZ.x*-vz+uZ.y)/vz*0.5+0.5,0.0,0.9999999);gl_FragColor=vec4(c.rgb/c.a,c.a*uDeck);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const dMesh=new THREE.Mesh(tri,dM);dMesh.frustumCulled=false;dMesh.renderOrder=1;dMesh.visible=false;dMesh.name='wolken3d';scene.add(dMesh);let haupt=null;
  // 17.39 (238): zeit.js versetzt jedes Bild um einen Bruchteil eines Punkts – die Wolken machen das mit, sonst zittern sie beim Zusammenrechnen
  dMesh.onBeforeRender=(r,s,c)=>{dU.uAn.value=c===haupt?1:0;const e=c.projectionMatrix.elements;dU.uVs.value.set((e[8]-e8)/2,(e[9]-e9)/2);};let e8=0,e9=0;X.mesh=dMesh;X.dU=dU;
  // ---------- Wetter und Licht ----------
  let wet='fair',deck=1;const ziel={};
  function setze(w,sofort){wet=WET[w]?w:'fair';const q=WET[wet],W=N.uW1.value,V=N.uW2.value;ziel.w=[q[0],q[1],q[2],q[3]];ziel.v=[q[4],q[6],wet==='rain'||wet==='snow'||wet==='fog'||wet==='foehn'?1:wet==='cloudy'?0.6:wet==='storm'?0.62:0];ziel.am=wet==='storm'?1:wet==='schauer'?.55:0;ziel.re=wet==='storm'?[1.25,1150]:wet==='schauer'?[1,1450]:[0,0];ziel.s=q[5];if(sofort){N.uAm.value=ziel.am;U.uRe.value.set(...ziel.re);W.set(...ziel.w);V.set(...ziel.v,1);X.sch=q[5];deck=1;}else deck=-1;}
  function licht(sofort){const f=env.fogColor;const da=Math.exp(-Math.pow((env.elev-3)/8,2));U.uSunC.value.copy(env.sun.color).lerp(new THREE.Color(1.3,0.55,0.22),0.65*da).multiplyScalar((1+0.5*da)*env.sun.intensity/Math.PI*2.0*(wet==='storm'?2:wet==='rain'||wet==='snow'?2.1:wet==='cloudy'?1.5:wet==='fog'?0.72:1));
    U.uObn.value.copy(env.hemi.color).multiplyScalar((wet==='fog'?0.42:0.72)*env.hemi.intensity);U.uUnt.value.copy(env.hemi.color).lerp(new THREE.Color(0.55,0.56,0.52),0.45*(1-env.night)).multiplyScalar((wet==='storm'?0.22:wet==='rain'?0.36:0.46)*env.hemi.intensity);if(wet==='storm')U.uObn.value.multiplyScalar(0.6);
    SPU.uSpS.value.copy(env.sun.color).multiplyScalar(env.sun.intensity/Math.PI);SPU.uSpA.value.copy(env.hemi.color).multiplyScalar(env.hemi.intensity*0.42);SPU.uSpW.value.copy(U.uSunC.value).multiplyScalar(0.42).add(U.uObn.value);
    U.uFog.value.copy(f);if(sofort!==false){bJob={i:0};wT=-9;}}
  SPU.tHoch.value=hT;SPU.uHalf.value=HALF;SPU.uW1.value=N.uW1.value;SPU.uOff.value=N.uOff.value;X.off=N.uOff.value;X.info=()=>({deck,wet,w:N.uW1.value.toArray(),v:N.uW2.value.toArray(),wT});/* für Standbilder verschiebbar */X.satellit=t=>{SPU.tSat.value=t;SPU.uSp.value=t?1:0;};
  X.licht2=()=>licht(false);
  X.setTime=(w,smooth)=>{setze(w,!smooth);licht();if(!smooth){frisch=true;wC.x=1e9;}};
  // Bergschatten in Streifen rechnen (16 Bilder lang), beim Start auf einmal
  function berg(alles){if(!bJob||!X.licht)return;if(!bRT)bRT=RT(bn,bn);const n=16;do{const y=Math.floor(bn*bJob.i/n),h=Math.floor(bn*(bJob.i+1)/n)-y;pass(bM,bRT,[0,y,bn,h]);bJob.i++;}while(alles&&bJob.i<n);if(bJob.i>=n){bJob=null;bOk=true;U.tBerg.value=wM.uniforms.tBerg.value=bRT.texture;wT=-9;}}
  function welt(p,t,alles){if(!bOk)return;if(wJob<0){if(t-wT<0.7&&p.distanceToSquared(wC)<160*160&&!alles)return;wJob=0;wN.copy(p);wT=t;}
    const R=wRT[1-wI];wM.uniforms.uWelt.value.set(Math.round(wN.x/20)*20,Math.round(wN.z/20)*20,9000,0);wM.uniforms.uWo.value=X.bereit&&X.wolken?1:0;const n=4;do{pass(wM,R,[0,Math.floor(wn*wJob/n),wn,Math.ceil(wn/n)]);wJob++;}while(alles&&wJob<n);
    if(wJob>=n){wJob=-1;wI=1-wI;wC.copy(wN);GU.tWelt.value=wRT[wI].texture;const q=wM.uniforms.uWelt.value;GU.uWelt.value.set(q.x,q.y,q.z,X.licht?X.bk??1:0);}}
  // ---------- je Bild ----------
  let bild=0,tL=0;const vm=new THREE.Matrix4(),vr=new THREE.Matrix4();
  X.bildVor=(c,t)=>{haupt=c;const dt=clamp(t-tL,0,0.1);tL=t;c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();
    // Licht: Sonnenrichtung, Dunstfarbe zur Sonne hin
    const el=env.elev;X.bk=sstep(-1.5,2,el)*(1-0.85*(wet==='rain'||wet==='storm'||wet==='snow'?1:wet==='cloudy'?0.5:0));if(!X.licht&&!X.an)return;
    const W=N.uW1.value,V=N.uW2.value;if(ziel.w){if(deck<0){deck=Math.min(0,deck+dt/2.2);if(deck>=0){N.uAm.value=ziel.am;U.uRe.value.set(...ziel.re);W.set(...ziel.w);V.set(...ziel.v,1);X.sch=ziel.s;deck=0.001;wT=-9;}}else if(deck<1)deck=Math.min(1,deck+dt/2.5);}
    N.uOff.value.x+=dt*7;N.uOff.value.z+=dt*4;N.uOff.value.y+=dt*0.6;
    GU.uSchat.value.set(X.wolken&&X.licht?(X.sch||0)*Math.abs(deck)*sstep(1,9,el):0,W.z,W.w,26);
    if(X.licht){const s=!bOk;berg(s||X.schnell);welt(c.position,t,s||X.schnell);}
    dMesh.visible=false;X.zeigt=false;WKU.uWa.value.z=0;if(!X.bereit||!X.an||!X.wolken)return;
    groesse();const w=cRT.width,h=cRT.height;U.uCam.value.setFromMatrixPosition(c.matrixWorld);/* 17.39 (237): alles um die Kamera rechnen. Mit der ganzen Weltposition (Genf: 158 km) reichte die Genauigkeit der Grafikkarte nicht, die Wolken standen in Streifen und wackelten */vr.copy(c.matrixWorldInverse).setPosition(0,0,0);vm.multiplyMatrices(c.projectionMatrix,vr);U.uIV.value.copy(vm).invert();const C=U.uCam.value;dU.uDC.value.subVectors(C,lp);tM.uniforms.uDC.value.subVectors(C,lp);U.uJit.value=(bild++*0.61803399)%1;U.uN.value=X.schritte;U.uRes.value.set(w,h);dU.uKl.value.set(w,h);
    U.uFog.value.copy(scene.fog.color);U.uFD.value=scene.fog.density;U.uFl.value=(env.fl||0)*1.6;if(env.flP)U.uFlP.value.copy(env.flP);U.uBerg.value=bOk&&X.licht?X.bk:0;if(!U.tBerg.value)U.tBerg.value=hT;
    const sprung=lp.distanceToSquared(U.uCam.value)>600*600;if((X.takt||1)>1&&bild%X.takt&&!frisch&&!sprung){dU.uTk.value=1;zeige(c);return;}dU.uTk.value=0;
    pass(cM,cRT);const A=hRT[hi],B=hRT[1-hi],u=tM.uniforms;u.tA.value=cRT.texture[0];u.tB.value=cRT.texture[1];u.tHA.value=A.texture[0];u.tHB.value=A.texture[1];u.uPx.value.set(1/w,1/h);u.uPV.value.copy(pv);
    lp.copy(C);dU.uDC.value.set(0,0,0);u.uMix.value=frisch||sprung?1:X.mix??0.13;frisch=false;pass(tM,B);hi=1-hi;pv.copy(vm);dU.uPH.value.copy(vm);
    dU.tC.value=B.texture[0];dU.tZ.value=B.texture[1];zeige(c);};
  function zeige(c){const e=c.projectionMatrix.elements;e8=e[8];e9=e[9];dU.uZ.value.set(e[10],e[14],260,0)/* mitten in der Wolke: Flugzeuge bis 260 m bleiben ganz sichtbar (sonst zerschneidet das Rauschen die Flügel) */;c.getWorldDirection(dU.uF.value);dU.uDeck.value=Math.abs(deck);dMesh.visible=true;X.zeigt=true;WKU.tWk.value=dU.tC.value;WKU.tWz.value=dU.tZ.value;WKU.uWa.value.set(1/gr.x,1/gr.y,1);}
  // Rauschen im Hintergrund erzeugen, danach Umschalten von den einfachen Wolken
  X.laden=async()=>{if(X.lad)return X.lad;return X.lad=(async()=>{const n=o.fn||72,m=32,[A,B,K]=[await form3D(n),await detail3D(m),await karte(512)];const t3=(D,s)=>{const t=new THREE.Data3DTexture(D,s,s,s);t.format=THREE.RedFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t;};
    roh={A,n,K};N.tForm.value=t3(A,n);N.tDet.value=t3(B,m);const k=new THREE.DataTexture(K,512,512);k.wrapS=k.wrapT=THREE.RepeatWrapping;k.minFilter=k.magFilter=THREE.LinearFilter;k.needsUpdate=true;N.tKarte.value=k;SPU.tKarte.value=k;X.bereit=true;wT=-9;frisch=true;})();};
  // 17.2 (Punkt 88): Dichte der Wolke an einem Ort, auf dem Prozessor gerechnet (gleiche Formel, ohne feine Fetzen) – für Durchflug, Tropfen und Rütteln
  let roh=null;X.hier=p=>{if(!roh||!X.wolken||!X.an)return 0;const W=N.uW1.value,V=N.uW2.value,O=N.uOff.value,h=(p.y-W.z)/(W.w-W.z);if(h<=0||h>=1)return 0;const xz=(p.x+O.x)/V.y,zz=(p.z+O.z)/V.y,fr=v=>v-Math.floor(v),K=roh.K,mk=(x,z,c)=>{const i=fr(x/42000)*512-.5,j=fr(z/42000)*512-.5,a=Math.floor(i),b=Math.floor(j),u=i-a,v=j-b,g=(q,w)=>K[(((w+512)%512)*512+(q+512)%512)*4+c];return((g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v)/255;};
    const r=mk(xz,zz,0),c=sstep(1-W.x,1-W.x+W.y,r);if(c<=0)return 0;const g=mk(xz,zz,1),b=mk(xz,zz,2),L=(a,b2,t)=>a+(b2-a)*t,top=L(L(.3,1,g)*L(.3,1,c),.72+.28*b,V.z),pr=sstep(0,L(.05,.12,V.z),h)*(1-sstep(top*.5,top,h));if(pr<=0)return 0;
    const n=roh.n,A=roh.A,q=[fr(xz/3600)*n-.5,fr((p.y/V.y+O.y)/3000)*n-.5,fr(zz/3600)*n-.5],i=q.map(Math.floor),f=q.map((v,k)=>v-i[k]),a=(x,y,z)=>A[(((i[2]+z+n)%n)*n+(i[1]+y+n)%n)*n+(i[0]+x+n)%n];let s=0;for(let k=0;k<8;k++){const x=k&1,y=k>>1&1,z=k>>2;s+=a(x,y,z)*(x?f[0]:1-f[0])*(y?f[1]:1-f[1])*(z?f[2]:1-f[2]);}s/=255;
    const cp=c*pr;return Math.max(0,Math.min(1,(s-(1-cp)-.05)/Math.max(cp,1e-3)*1.6-.12))*Math.abs(deck);};
  X.wolkenFarbe=t=>t.copy(U.uSunC.value).multiplyScalar(.22).add(U.uObn.value);
  X.setzeWolken=v=>{X.wolken=v;X.an=v;if(env.fogSheet)env.fogSheet.renderOrder=v?0.5:2;/* Nebeldecke unter die räumlichen Wolken */if(v)X.laden();if(!v)dMesh.visible=false;wT=-9;};
  X.weg=()=>{X.setzeWolken(false);};
  X.neu=()=>{frisch=true;};
  return X;
}
