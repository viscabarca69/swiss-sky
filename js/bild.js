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
class Ausgabe extends Pass{constructor(){super();this.material=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tDiffuse:{value:null},uPx:{value:new THREE.Vector2()},uS:{value:0.35},uB:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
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
void main(){vec3 c=T(vUv);
 if(uS>0.0){vec3 a=T(vUv+vec2(uPx.x,0.0)),b=T(vUv-vec2(uPx.x,0.0)),d=T(vUv+vec2(0.0,uPx.y)),e=T(vUv-vec2(0.0,uPx.y));vec3 mi=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));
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
  B.zeichne=(mitCk,model)=>{if(B.composer&&!window.__noComp)B.composer.render();else renderer.render(scene,cam);if(mitCk)cockpit(model);};
  // Programme schon beim Laden übersetzen, und zwar für die Fläche, auf die später wirklich gezeichnet wird. Alle zugleich im Hintergrund statt eines nach dem anderen
  B.vor=(obj,camera=cam,schirm)=>{const p=renderer.getRenderTarget();renderer.setRenderTarget(B.composer&&!schirm?B.composer.renderTarget1:null);try{return renderer.compile(obj,camera,scene);}finally{renderer.setRenderTarget(p);}};
  B.bereit=async(M,ms=4000)=>{const t0=performance.now(),P=renderer.properties;let L=[...(M||[])];while(L.length&&performance.now()-t0<ms){L=L.filter(m=>{const p=P.get(m).currentProgram;return p&&!p.isReady();});if(L.length)await new Promise(r=>setTimeout(r,20));}};
  return B;}
