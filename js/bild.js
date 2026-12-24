// Bildaufbau (16.22): Welt in eine eigene Fläche mit anpassbarer Auflösung zeichnen, dann geschärft auf den Bildschirm; das Cockpit kommt danach
// direkt in voller Bildschirmauflösung darüber. So bleiben Schrift und Instrumente immer scharf, auch wenn die Landschaft für mehr Bilder pro Sekunde
// gröber gerechnet wird – und beim Umschalten der Stufen muss kein einziges Material neu übersetzt werden (das hielt das Spiel sekundenlang an).
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {nur} from './tempo.js';
// Umgebungsverdeckung (GTAO): nur feste Flächen in der Nähe der Kamera, Wolken/Wasser/Partikel bleiben aussen vor
class AOPass extends GTAOPass{constructor(sc,cm,w,h,res){super(sc,cm,Math.round(w*res),Math.round(h*res));this.res=res;}
  setSize(w,h){super.setSize(Math.max(1,Math.round(w*(this.res||1))),Math.max(1,Math.round(h*(this.res||1))));}
  overrideVisibility(){const c=this._visibilityCache;this.scene.traverse(o=>{c.set(o,o.visible);const m=o.material;
  if(o.isPoints||o.isLine||o.isSprite||o.userData.noAO||(m&&!Array.isArray(m)&&(m.transparent||m.depthWrite===false)))o.visible=false;});}}
// Ausgabe: Belichtung und Farbraum wie bisher (ACES), dazu Schärfen nach Umgebungskontrast (wie AMD CAS) und feines Rauschen gegen Farbstufen im Himmel
class Ausgabe extends Pass{constructor(){super();this.material=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tDiffuse:{value:null},uPx:{value:new THREE.Vector2()},uS:{value:0.35},uB:{value:0},uRg:{value:0},uRt:{value:0},uRv:{value:0},uWi:{value:0},uEi:{value:0},uKR:{value:new THREE.Matrix3()},uTan:{value:new THREE.Vector2(1,1)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uPx;uniform float uS;varying vec2 vUv;
uniform float uB;
vec3 H(vec2 u){return min(texture2D(tDiffuse,u).rgb,vec3(60.0));}
// Hochrechnen mit Catmull-Rom (5 Proben) statt Bildpunkte linear zu verschmieren
vec3 K(vec2 u){vec2 s=u/uPx,t1=floor(s-0.5)+0.5,f=s-t1,w0=f*(-0.5+f*(1.0-0.5*f)),w1=1.0+f*f*(-2.5+1.5*f),w2=f*(0.5+f*(2.0-1.5*f)),w3=f*f*(-0.5+0.5*f),w12=w1+w2,o=w2/w12;vec2 a=(t1-1.0)*uPx,b=(t1+o)*uPx,c=(t1+2.0)*uPx;
 float k0=w12.x*w0.y,k1=w0.x*w12.y,k2=w12.x*w12.y,k3=w3.x*w12.y,k4=w12.x*w3.y;return max((H(vec2(b.x,a.y))*k0+H(vec2(a.x,b.y))*k1+H(b)*k2+H(vec2(c.x,b.y))*k3+H(vec2(b.x,c.y))*k4)/(k0+k1+k2+k3+k4),0.0);}
vec3 T(vec2 u){vec3 c=uB>0.5?K(u):H(u);
#ifdef TONE_MAPPING
 c=toneMapping(c);
#endif
 return sqrt(clamp(c,0.0,1.0));}
// 16.26 (Punkt 19): Regen auf der Frontscheibe – Tropfen brechen das Bild der Welt, laufen je nach Fahrt nach unten oder oben, Scheibenwischer räumen; im Winter Eis am Rand.
// p = Ort auf einer gedachten Scheibe vor dem Piloten: die Tropfen kleben am Flugzeug, nicht am Bildschirm
uniform float uRg,uRt,uRv,uWi,uEi;uniform mat3 uKR;uniform vec2 uTan;
float z1(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float zn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(z1(i),z1(i+vec2(1,0)),f.x),mix(z1(i+vec2(0,1)),z1(i+vec2(1,1)),f.x),f.y);}
vec3 perlen(vec2 p,float s,float t,float n){vec2 q=p*s,id=floor(q),f=fract(q)-0.5;float r=z1(id+n),ph=fract(t*(0.03+0.07*z1(id+7.0+n))+r),g=(0.10+0.20*z1(id+9.0+n))*smoothstep(0.0,0.06,ph)*(1.0-smoothstep(0.8,1.0,ph))*step(r,uRg*0.8);
 vec2 c=(vec2(z1(id+1.7+n),z1(id+3.1+n))-0.5)*0.5,d=f-c;float l=length(d),m=g>0.0?smoothstep(g,g*0.6,l):0.0;return vec3(d/max(g,0.02)*m,m);}
vec3 laeufer(vec2 p,float t){float v=mix(-0.10,1.6,smoothstep(8.0,55.0,uRv));vec2 q=vec2(p.x*(11.0/(1.0+0.35*abs(p.y))),p.y*1.5-t*v);q.x+=0.35*(zn(vec2(floor(q.x)*3.1,p.y*4.0))-0.5);vec2 id=floor(q),f=fract(q);float r=z1(id+floor(q.x)*0.37);if(r>uRg*0.75)return vec3(0.0);
 float hy=0.5+0.3*(z1(id+5.0)-0.5),x=f.x-0.5-0.5*(z1(id+2.0)-0.5),y=(f.y-hy)*sign(v+1e-4);vec2 d=vec2(x,y*7.3);float g=0.11,l=length(d),m=smoothstep(g,g*0.55,l);vec3 o=vec3(d/g*m,m);
 float s=smoothstep(0.055,0.02,abs(x))*step(y,0.0)*smoothstep(-0.55,-0.02,y);o.xy+=vec2(x/0.05,0.0)*s*0.55*(1.0-m);o.z=max(o.z,s*0.6);return o;}
float wisch(vec2 p,vec2 o,float a0,float a1,float R,float T0,out float blatt){vec2 d=p-o;float l=length(d),a=atan(d.x,d.y),k=clamp((a-a0)/(a1-a0),0.001,0.999),u=acos(1.0-2.0*k)/6.28318,ph=fract(uRt/T0),w=min(fract(ph-u),fract(ph-1.0+u))*T0,j=a0+(a1-a0)*0.5*(1.0-cos(6.28318*ph));
 blatt=smoothstep(0.012,0.006,abs(sin(a-j))*l)*step(cos(a-j),2.0)*step(0.18,l)*step(l,R)*step(0.0,cos(a-j));return l<R&&l>0.18&&a>a0&&a<a1?1.0-exp(-w*1.5):1.0;}
void main(){vec2 su=vUv;float bl=0.0,eis=0.0,rnd=0.0;
 if(uRg>0.0||uEi>0.0){vec3 d=uKR*vec3((vUv*2.0-1.0)*uTan,-1.0);if(d.z<-0.12){vec2 p=d.xy/-d.z;
  if(uRg>0.0){float w=1.0,b1=0.0,b2=0.0;if(uWi>0.0){w=min(wisch(p,vec2(-0.62,-0.95),-0.35,1.05,1.28,1.5,b1),wisch(p,vec2(1.55,-0.95),-1.05,0.35,1.28,1.5,b2));w=mix(1.0,w,uWi);bl=max(b1,b2)*uWi;}
   vec3 o=perlen(p,24.0,uRt,0.0)+perlen(p,43.0,uRt,21.0)*0.8+perlen(p,75.0,uRt,43.0)*0.6+laeufer(p,uRt);o*=smoothstep(0.02,0.5,w);vec2 q=(o.xy*0.050+0.0022*w*uRg*(vec2(zn(p*9.0+uRt*0.3),zn(p*9.0+40.0))-0.5));su=clamp(vUv-q/uTan*0.5,vec2(0.001),vec2(0.999));rnd=clamp(o.z,0.0,1.0)*length(o.xy);}
  if(uEi>0.0){vec2 e=abs(p-vec2(0.35,0.05))*vec2(0.62,1.25);float k=max(e.x,e.y)+0.16*(zn(p*14.0)-0.5)+0.10*(zn(p*41.0)-0.5);eis=smoothstep(1.02-0.42*uEi,1.30-0.30*uEi,k)*uEi*(0.75+0.25*zn(p*90.0));}}}
 vec3 c=T(su);if(rnd>0.0)c*=1.0-0.18*smoothstep(0.55,1.0,rnd);if(eis>0.0)c=mix(c,sqrt(vec3(0.78,0.84,0.90))*clamp(0.35+dot(c,vec3(0.45)),0.0,1.0),eis*0.82);c=mix(c,vec3(0.02),bl);
 if(uS>0.0&&uRg<=0.0){vec3 a=T(vUv+vec2(uPx.x,0.0)),b=T(vUv-vec2(uPx.x,0.0)),d=T(vUv+vec2(0.0,uPx.y)),e=T(vUv-vec2(0.0,uPx.y));vec3 mi=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));
  vec3 k=sqrt(clamp(min(mi,1.0-mx)/max(mx,vec3(1e-4)),0.0,1.0))*(-uS*0.2);c=clamp((c+(a+b+d+e)*k)/(1.0+4.0*k),0.0,1.0);}
 c*=c;gl_FragColor=vec4(c,1.0);
#include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/255.0;}`});this.q=new FullScreenQuad(this.material);}
  render(r,w,read){const u=this.material.uniforms;u.tDiffuse.value=read.texture;u.uPx.value.set(1/read.width,1/read.height);r.setRenderTarget(this.renderToScreen?null:w);this.q.render(r);}
  dispose(){this.material.dispose();this.q.dispose();}}
export function createBild({renderer,scene,cam,cam2,IGPU}){
  const B={composer:null,bloom:null,ao:null,pr:1,ck:false};let bw=1,bh=1;
  // an = eigene Fläche (Computer); sonst direkt auf den Bildschirm (Handy, Sparmodus)
  B.bau=({an,bloom,ao,pr,k})=>{if(B.composer){B.composer.dispose();for(const p of B.composer.passes)if(p.dispose)p.dispose();}B.composer=B.bloom=B.ao=null;B.pr=pr;B.k=k;if(!an){B.groesse();return;}
    const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),C=B.composer=new EffectComposer(renderer,rt);C.addPass(new RenderPass(scene,cam));
    if(ao){const a=B.ao=new AOPass(scene,cam,innerWidth,innerHeight,ao);a.normalMaterial.flatShading=true;a.normalMaterial.side=THREE.DoubleSide;a.normalMaterial.needsUpdate=true;a.updateGtaoMaterial({radius:3.5,distanceExponent:1.3,thickness:3,scale:1.5,samples:16,distanceFallOff:1});a.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:12,rings:2,samples:16});a.blendIntensity=1;C.addPass(a);}
    if(bloom){const b=B.bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.3,0.5,2.2);{const h=b.materialHighPassFilter;h.fragmentShader=h.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );','vec4 texel = texture2D( tDiffuse, vUv );\n\t\t\tif(!(dot(texel.rgb,vec3(1.0))<1e5))texel=vec4(0.0,0.0,0.0,1.0);texel.rgb=clamp(texel.rgb,0.0,60.0);');h.needsUpdate=true;}/* 16.21: ein einziger ungültiger Bildpunkt (NaN) wurde durch das Leuchten zu einem grossen schwarzen Rechteck */
      if(IGPU){const s=b.setSize.bind(b);b.setSize=(w,h)=>s(w>>1,h>>1);}C.addPass(b);}
    B.aus=new Ausgabe();C.addPass(B.aus);B.groesse();};
  // Bildschirmfläche: k = Bildpunkte je CSS-Pixel (fest), Welt: pr (wird angepasst)
  B.groesse=()=>{const d=window.devicePixelRatio||1;bw=innerWidth;bh=innerHeight;if(!B.composer){renderer.setPixelRatio(Math.min(d,B.pr));renderer.setSize(bw,bh);return;}
    const k=Math.min(d,B.k||1);if(renderer.getPixelRatio()!==k)renderer.setPixelRatio(k);renderer.setSize(bw,bh);B.welt();};
  B.welt=()=>{const C=B.composer,p=Math.min(B.pr,renderer.getPixelRatio());if(!C)return;C.setPixelRatio(p);C.setSize(bw,bh);{const U=B.aus.material.uniforms,k=p<renderer.getPixelRatio()-0.05;U.uS.value=k?0:0.3;U.uB.value=k?1:0;}/* 16.23: hochgerechnetes Bild nicht nachschärfen – das machte aus feinem Rauschen ein Muster */};
  B.setPr=v=>{B.pr=v;if(B.composer)B.welt();else B.groesse();};
  // Höhe und Grösse der Weltfläche in Bildpunkten (Lampen, Wolken)
  B.hoehe=()=>B.composer?B.composer.renderTarget1.height:renderer.domElement.height;
  B.mass=v=>B.composer?v.set(B.composer.renderTarget1.width,B.composer.renderTarget1.height):renderer.getDrawingBufferSize(v);
  // Cockpit und eigenes Flugzeug in eigenem Durchgang (Tiefe gelöscht, Nahebene 5 cm) – Welt mit Nahebene 1 m, sonst flimmern Seeufer und Pisten
  const cockpit=m=>{const au=renderer.shadowMap.autoUpdate,ac=renderer.autoClear;renderer.shadowMap.autoUpdate=false;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.clearDepth();nur(scene,m,()=>renderer.render(scene,cam2));renderer.autoClear=ac;renderer.shadowMap.autoUpdate=au;};
  // Scheibe im Cockpit: r = Regen 0–1, v = Fahrt (m/s), w = Wischer 0/1, e = Eis 0–1; q = Lage des Flugzeugs
  const _qa=new THREE.Quaternion(),_ma=new THREE.Matrix4();
  B.scheibe=(r,t,v,w,e,q)=>{if(!B.aus)return;const u=B.aus.material.uniforms;u.uRg.value=r;u.uEi.value=e;if(!(r>0||e>0))return;u.uRt.value=t%900;u.uRv.value=v;u.uWi.value=w;_qa.copy(q).invert().multiply(cam.quaternion);u.uKR.value.setFromMatrix4(_ma.makeRotationFromQuaternion(_qa));const h=Math.tan(cam.fov*Math.PI/360);u.uTan.value.set(h*cam.aspect,h);};
  B.zeichne=(mitCk,model)=>{if(B.composer&&!window.__noComp)B.composer.render();else renderer.render(scene,cam);if(mitCk)cockpit(model);};
  // Programme schon beim Laden übersetzen, und zwar für die Fläche, auf die später wirklich gezeichnet wird. Alle zugleich im Hintergrund statt eines nach dem anderen
  B.vor=(obj,camera=cam,schirm)=>{const p=renderer.getRenderTarget();renderer.setRenderTarget(B.composer&&!schirm?B.composer.renderTarget1:null);try{return renderer.compile(obj,camera,scene);}finally{renderer.setRenderTarget(p);}};
  B.bereit=async(M,ms=4000)=>{const t0=performance.now(),P=renderer.properties;let L=[...(M||[])];while(L.length&&performance.now()-t0<ms){L=L.filter(m=>{const p=P.get(m).currentProgram;return p&&!p.isReady();});if(L.length)await new Promise(r=>setTimeout(r,20));}};
  return B;}
