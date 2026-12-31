// Bildaufbau (16.22): Welt in eine eigene Fläche mit anpassbarer Auflösung zeichnen, dann geschärft auf den Bildschirm; das Cockpit kommt danach
// direkt in voller Bildschirmauflösung darüber. So bleiben Schrift und Instrumente immer scharf, auch wenn die Landschaft für mehr Bilder pro Sekunde
// gröber gerechnet wird – und beim Umschalten der Stufen muss kein einziges Material neu übersetzt werden (das hielt das Spiel sekundenlang an).
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {Umgebung} from './ao.js';
import {Zeitbild} from './zeit.js';
import {nur} from './tempo.js';
import {Auge} from './auge.js';
// Ausgabe: Belichtung und Farbraum wie bisher (ACES), dazu Schärfen nach Umgebungskontrast (wie AMD CAS) und feines Rauschen gegen Farbstufen im Himmel
class Ausgabe extends Pass{constructor(){super();this.material=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tDiffuse:{value:null},uPx:{value:new THREE.Vector2()},uS:{value:0.35},uB:{value:0},uRg:{value:0},uRt:{value:0},uRv:{value:0},uWi:{value:0},uEi:{value:0},uKR:{value:new THREE.Matrix3()},uTan:{value:new THREE.Vector2(1,1)},uSo:{value:new THREE.Vector4()},uSoC:{value:new THREE.Color(1,1,1)},uSoK:{value:0},uAs:{value:1.6},uVe:{value:new THREE.Vector4()},tBl:{value:null},uBl:{value:0},tAo:{value:null},tTi:{value:null},uAo:{value:0},uNF:{value:new THREE.Vector2(1,1e5)},uAp:{value:new THREE.Vector2()},uStr:{value:new THREE.Vector3()},uRb:{value:new THREE.Vector4()},uRbT:{value:0},tEx:{value:null},uEx:{value:new THREE.Vector4(0,-1.6,0.8,1.3)}},
    // 16.26: Blendung durch die Sonne – ob die Scheibe frei ist, liest der Eckpunkt-Teil direkt aus dem fertigen Bild (die alte Lösung konnte das geglättete Bild nicht lesen und leuchtete durch Berge und Dach)
    vertexShader:'varying vec2 vUv;varying float vSo;varying float vEx;uniform sampler2D tEx;uniform vec4 uEx;uniform sampler2D tDiffuse;uniform vec4 uSo;uniform float uAs;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);vEx=uEx.x>0.0?clamp(exp2((uEx.y-textureLod(tEx,vec2(0.5),0.0).r)*uEx.x),uEx.z,uEx.w):1.0;vSo=0.0;if(uSo.z>0.0){float s=0.0;for(int i=0;i<25;i++){vec2 o=(vec2(float(i%5),float(i/5))-2.0)*0.5*uSo.w;vec2 p=uSo.xy+vec2(o.x/uAs,o.y);if(p.x<0.0||p.y<0.0||p.x>1.0||p.y>1.0)continue;s+=smoothstep(3.5,9.0,dot(textureLod(tDiffuse,p,0.0).rgb,vec3(0.3333)));}vSo=uSo.z*min(1.0,s/20.0);}}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uPx;uniform float uS;varying vec2 vUv;
uniform float uB;varying float vSo;varying float vEx;uniform vec4 uSo;uniform vec3 uSoC;uniform float uSoK,uAs;uniform vec4 uVe;
// 16.34: Leuchten und Umgebungsschatten kommen erst hier dazu – vorher waren das je ein eigener Durchgang in voller, vierfach geglätteter Auflösung
uniform sampler2D tBl,tAo;uniform highp sampler2D tTi;uniform float uBl,uAo;uniform vec2 uNF,uAp;uniform vec3 uStr;uniform vec4 uRb;uniform float uRbT;
vec3 schatt(vec2 u){float d=textureLod(tTi,u,0.0).r,z=uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));if(z>850.0)return vec3(1.0);vec2 p=u/uAp-0.5,f=fract(p),b=(floor(p)+0.5)*uAp;float k=1.0/(0.04+0.01*z);
 vec4 q0=textureLod(tAo,b,0.0),q1=textureLod(tAo,b+vec2(uAp.x,0.0),0.0),q2=textureLod(tAo,b+vec2(0.0,uAp.y),0.0),q3=textureLod(tAo,b+uAp,0.0);
 vec4 w=vec4((1.0-f.x)*(1.0-f.y),f.x*(1.0-f.y),(1.0-f.x)*f.y,f.x*f.y)*(1.0/(1.0+abs(vec4(q0.a,q1.a,q2.a,q3.a)-z)*k*4.0))+1e-4;return mix(vec3(1.0),(q0.rgb*w.x+q1.rgb*w.y+q2.rgb*w.z+q3.rgb*w.w)/(w.x+w.y+w.z+w.w),uAo);}
vec3 gZ,gS;
vec3 H(vec2 u){return min(texture2D(tDiffuse,u).rgb,vec3(60.0));}
// Hochrechnen mit Catmull-Rom (5 Proben) statt Bildpunkte linear zu verschmieren
vec3 K(vec2 u){vec2 s=u/uPx,t1=floor(s-0.5)+0.5,f=s-t1,w0=f*(-0.5+f*(1.0-0.5*f)),w1=1.0+f*f*(-2.5+1.5*f),w2=f*(0.5+f*(2.0-1.5*f)),w3=f*f*(-0.5+0.5*f),w12=w1+w2,o=w2/w12;vec2 a=(t1-1.0)*uPx,b=(t1+o)*uPx,c=(t1+2.0)*uPx;
 float k0=w12.x*w0.y,k1=w0.x*w12.y,k2=w12.x*w12.y,k3=w3.x*w12.y,k4=w12.x*w3.y;return max((H(vec2(b.x,a.y))*k0+H(vec2(a.x,b.y))*k1+H(b)*k2+H(vec2(c.x,b.y))*k3+H(vec2(b.x,c.y))*k4)/(k0+k1+k2+k3+k4),0.0);}
vec3 T(vec2 u){vec3 c=((uB>0.5?K(u):H(u))*gS+gZ)*vEx;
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
 gZ=uBl>0.0?textureLod(tBl,su,0.0).rgb*uBl:vec3(0.0);gS=uAo>0.0?schatt(su):vec3(1.0);vec3 c=T(su);if(rnd>0.0)c*=1.0-0.18*smoothstep(0.55,1.0,rnd);if(eis>0.0)c=mix(c,sqrt(vec3(0.78,0.84,0.90))*clamp(0.35+dot(c,vec3(0.45)),0.0,1.0),eis*0.82);c=mix(c,vec3(0.02),bl);
 if(uS>0.0&&uRg<=0.0){vec3 a=T(vUv+vec2(uPx.x,0.0)),b=T(vUv-vec2(uPx.x,0.0)),d=T(vUv+vec2(0.0,uPx.y)),e=T(vUv-vec2(0.0,uPx.y));vec3 mi=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));
  vec3 k=sqrt(clamp(min(mi,1.0-mx)/max(mx,vec3(1e-4)),0.0,1.0))*(-uS*0.2);c=clamp((c+(a+b+d+e)*k)/(1.0+4.0*k),0.0,1.0);}
 // 16.26 (Punkt 18): Spiegelung von Blendschutz und Kabinenlicht in der Frontscheibe, nur ganz schwach
 if(uVe.a>0.0){vec3 d=uKR*vec3((vUv*2.0-1.0)*uTan,-1.0);if(d.z<-0.12){vec2 p=d.xy/-d.z;float b=smoothstep(0.75,-0.35,p.y),m=zn(vec2(p.x*2.3+5.0,p.y*5.0))*0.6+zn(vec2(p.x*7.0,p.y*17.0+3.0))*0.4;c=1.0-(1.0-c)*(1.0-uVe.rgb*uVe.a*b*(0.30+0.95*m));}}
 // 17.2 (Punkt 88): Lichtstrahlen – was hell um die Sonne steht, zieht Strahlen über Dunst und Hänge; Wolken und Grate werfen die Lücken
 if(uStr.z>0.0){vec2 dv=(uStr.xy-vUv)*0.92/14.0;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))),s=0.0,g=1.0;vec2 u=vUv+dv*j;for(int i=0;i<14;i++){if(u.x>0.0&&u.y>0.0&&u.x<1.0&&u.y<1.0){float b=dot(textureLod(tDiffuse,u,0.0).rgb,vec3(0.3333));s+=smoothstep(0.52,1.7,b)*g;}g*=0.955;u+=dv;}
  float l=length((vUv-uStr.xy)*vec2(uAs,1.0));vec3 f=uSoC*s/14.0*uStr.z*(exp(-l*1.5)*0.46+0.05);c=1.0-(1.0-c)*(1.0-clamp(f,0.0,0.7));}
 // 17.2 (Punkt 89): Regenbogen gegenüber der Sonne – Hauptbogen 42°, schwacher Nebenbogen 52° mit umgekehrten Farben, dazwischen dunkler
 if(uRb.w>0.004){vec3 d=normalize(vec3((vUv*2.0-1.0)*uTan,-1.0));float w=acos(clamp(dot(d,uRb.xyz),-1.0,1.0))*57.29578,k=1.0;if(uRbT>0.5){float z=textureLod(tTi,vUv,0.0).r;z=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));k=smoothstep(500.0,2600.0,z);}
  if(k>0.0&&w<58.0){float p=(w-40.3)/2.3,q=(53.6-w)/3.4;vec3 a=exp(-pow((vec3(p)-vec3(0.80,0.50,0.20))*4.2,vec3(2.0))),b=exp(-pow((vec3(q)-vec3(0.80,0.50,0.20))*4.2,vec3(2.0)))*0.32;float in1=(1.0-smoothstep(39.5,41.6,w))*0.085,dk=smoothstep(42.4,43.4,w)*(1.0-smoothstep(49.6,51.0,w))*0.05;
   c=c*(1.0-dk*uRb.w*k);c=1.0-(1.0-c)*(1.0-clamp((a*vec3(0.62,0.50,0.58)+b*vec3(0.6,0.5,0.55)+in1)*uRb.w*k,0.0,0.6));}}
 if(vSo>0.004){vec2 a=vec2(uAs,1.0),s=(vUv-uSo.xy)*a,m=(vec2(0.5)-uSo.xy)*a,q=(vUv-0.5)*a;float l=length(s),w=atan(s.y,s.x);vec3 f=uSoC*(exp(-l*26.0)*0.55+exp(-l*7.0)*0.26+exp(-l*2.2)*0.085+(pow(abs(sin(w*4.0+0.7)),90.0)+0.6*pow(abs(sin(w*4.0+1.9)),160.0))*exp(-l*8.0)*0.22);
  for(int i=0;i<5;i++){float k=i==0?0.45:i==1?0.8:i==2?1.35:i==3?1.75:2.3,R=i==0?0.030:i==1?0.016:i==2?0.075:i==3?0.028:0.13,d=length(q-m*(k-1.0));vec3 u=i==0?vec3(0.5,0.75,1.0):i==1?vec3(1.0,0.75,0.45):i==2?vec3(0.45,0.8,0.6):i==3?vec3(1.0,0.6,0.5):vec3(0.45,0.6,1.0);f+=uSoC*u*smoothstep(R,R*0.86,d)*(0.35+0.65*smoothstep(R*0.3,R,d))*(i==4?0.018:i==2?0.024:0.045);}
  // Frontscheibe: feine Kratzer und Staub leuchten rund um die Sonne auf
  if(uSoK>0.0){float g=zn(vec2(w*46.0,l*9.0))*zn(vec2(w*130.0+l*11.0,l*3.0)),t=step(0.988,z1(floor(s*230.0)));f+=uSoC*uSoK*(g*exp(-l*3.2)*0.34+t*exp(-l*3.5)*0.16+exp(-l*1.5)*0.045);}
  c=1.0-(1.0-c)*(1.0-clamp(f*vSo,0.0,0.96));}
 c*=c;gl_FragColor=vec4(c,1.0);
#include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/255.0;}`});this.q=new FullScreenQuad(this.material);this.auge=new Auge();}
  render(r,w,read,dt){const u=this.material.uniforms,b=this.bloom,a=this.ao;u.uBl.value=b&&b.enabled?1:0;if(b)u.tBl.value=b.renderTargetsHorizontal[0].texture;u.uAo.value=a&&a.enabled?a.staerke:0;{const t=read.depthTexture;u.uRbT.value=t?1:0;if(t){u.tTi.value=t;u.uNF.value.set(this.cam.near,this.cam.far);}}if(a){u.tAo.value=a.texture;u.tTi.value=read.depthTexture;u.uNF.value.copy(a.nf);u.uAp.value.set(1/a.w,1/a.h);}{const z=this.zeit;u.tDiffuse.value=z?z.texture:read.texture;if(z)u.uPx.value.copy(z.u.uF.value);else u.uPx.value.set(1/read.width,1/read.height);}/* 17.0: mit zeitlichem Hochrechnen ist das Bild hier schon in voller Schärfe */if(u.uEx.value.x>0){this.auge.miss(r,read.texture,dt);u.tEx.value=this.auge.texture;}r.setRenderTarget(this.renderToScreen?null:w);this.q.render(r);}
  dispose(){this.material.dispose();this.q.dispose();this.auge.dispose();}}
export function createBild({renderer,scene,cam,cam2,IGPU}){
  const B={composer:null,bloom:null,ao:null,zeit:null,pr:1,ck:false};let eM=null,eK=null;let bw=1,bh=1;
  // an = eigene Fläche (Computer); sonst direkt auf den Bildschirm (Handy, Sparmodus)
  B.licht={d:new THREE.Vector3(0,1,0),s:new THREE.Color(1,1,1),h:new THREE.Color(1,1,1)};
  B.bau=({an,bloom,ao,pr,k,zeit})=>{if(B.composer){B.composer.dispose();for(const p of B.composer.passes)if(p.dispose)p.dispose();}B.composer=B.bloom=B.ao=B.zeit=null;B.pr=pr;B.k=k;if(!an){B.groesse();return;}
    const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:zeit?0:4,...(ao||zeit?{depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)}:{})}),C=B.composer=new EffectComposer(renderer,rt);C.addPass(new RenderPass(scene,cam));
    if(ao){C.addPass(B.ao=new Umgebung(cam));B.ao.licht=B.licht;}
    if(bloom){const b=B.bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.3,0.5,2.2);{const h=b.materialHighPassFilter;h.fragmentShader=h.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );','vec4 texel = texture2D( tDiffuse, vUv );\n\t\t\tif(!(dot(texel.rgb,vec3(1.0))<1e5))texel=vec4(0.0,0.0,0.0,1.0);texel.rgb=clamp(texel.rgb,0.0,60.0);');h.needsUpdate=true;}/* 16.21: ein einziger ungültiger Bildpunkt (NaN) wurde durch das Leuchten zu einem grossen schwarzen Rechteck */
      // 16.26: Der Weichzeichner von three.js schneidet die Glockenkurve bei einer Standardabweichung ab – helle Lampen bekamen nachts einen eckigen Hof. Jetzt fällt sie bis zum Rand auf null
      for(const m of b.separableBlurMaterials){const c=m.uniforms.gaussianCoefficients&&m.uniforms.gaussianCoefficients.value;if(!c||!c.length)continue;const n=c.length,su=c.reduce((a,v,i)=>a+v*(i?2:1),0),w=c.map((v,i)=>Math.exp(-0.5*Math.pow(i/(n/2.5),2))),sw=w.reduce((a,v,i)=>a+v*(i?2:1),0);for(let i=0;i<n;i++)c[i]=w[i]/sw*su;}
      if(IGPU){const s=b.setSize.bind(b);b.setSize=(w,h)=>s(w>>1,h>>1);}{const q=b.fsQuad,z=q.render.bind(q);q.render=r=>{if(q.material!==b.blendMaterial)z(r);};}/* 16.34: das Dazurechnen macht die Ausgabe */C.addPass(b);}
    if(zeit){C.addPass(B.zeit=new Zeitbild(cam));B.zeit.eigen(eM,eK);}
    B.aus=new Ausgabe();B.aus.cam=cam;B.aus.zeit=B.zeit;B.aus.bloom=B.bloom;B.aus.ao=B.ao;C.addPass(B.aus);B.groesse();};
  // Bildschirmfläche: k = Bildpunkte je CSS-Pixel (fest), Welt: pr (wird angepasst)
  B.groesse=()=>{const d=window.devicePixelRatio||1;bw=innerWidth;bh=innerHeight;if(!B.composer){renderer.setPixelRatio(Math.min(d,B.pr));renderer.setSize(bw,bh);return;}
    const k=Math.min(d,B.k||1);if(renderer.getPixelRatio()!==k)renderer.setPixelRatio(k);renderer.setSize(bw,bh);B.welt();};
  B.welt=()=>{const C=B.composer,p=Math.min(B.pr,renderer.getPixelRatio());if(!C)return;C.setPixelRatio(1);C.setSize(Math.round(bw*p),Math.round(bh*p));/* ganze Zahlen, sonst passt das Raster nicht zum Bild */if(B.zeit)B.zeit.gross(bw*renderer.getPixelRatio(),bh*renderer.getPixelRatio());{const U=B.aus.material.uniforms,k=!B.zeit&&p<renderer.getPixelRatio()-0.05;U.uS.value=B.zeit?0.4:k?0:0.3;U.uB.value=k?1:0;}/* 16.23: hochgerechnetes Bild nicht nachschärfen – das machte aus feinem Rauschen ein Muster */};
  B.setPr=v=>{B.pr=v;if(B.composer)B.welt();else B.groesse();};
  // Höhe und Grösse der Weltfläche in Bildpunkten (Lampen, Wolken)
  B.hoehe=()=>B.composer?B.composer.renderTarget1.height:renderer.domElement.height;
  B.mass=v=>B.composer?v.set(B.composer.renderTarget1.width,B.composer.renderTarget1.height):renderer.getDrawingBufferSize(v);
  // Cockpit und eigenes Flugzeug in eigenem Durchgang (Tiefe gelöscht, Nahebene 5 cm) – Welt mit Nahebene 1 m, sonst flimmern Seeufer und Pisten
  const cockpit=m=>{const au=renderer.shadowMap.autoUpdate,ac=renderer.autoClear;renderer.shadowMap.autoUpdate=false;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.clearDepth();nur(scene,m,()=>renderer.render(scene,cam2));renderer.autoClear=ac;renderer.shadowMap.autoUpdate=au;};
  // Scheibe im Cockpit: r = Regen 0–1, v = Fahrt (m/s), w = Wischer 0/1, e = Eis 0–1; q = Lage des Flugzeugs
  const _qa=new THREE.Quaternion(),_ma=new THREE.Matrix4();
  B.scheibe=(r,t,v,w,e,q,ve)=>{if(!B.aus)return;const u=B.aus.material.uniforms;u.uRg.value=r;u.uEi.value=e;if(ve)u.uVe.value.set(ve[0],ve[1],ve[2],ve[3]);else u.uVe.value.w=0;if(!(r>0||e>0||ve))return;u.uRt.value=t%900;u.uRv.value=v;u.uWi.value=w;_qa.copy(q).invert().multiply(cam.quaternion);u.uKR.value.setFromMatrix4(_ma.makeRotationFromQuaternion(_qa));const h=Math.tan(cam.fov*Math.PI/360);u.uTan.value.set(h*cam.aspect,h);};
  // Sonne für die Blendung: d = Richtung, k = Stärke, ck = Frontscheibe davor (0–1)
  const _so=new THREE.Vector3(),_sf=new THREE.Vector3();
  B.sonne=(d,c,k,ck)=>{if(!B.aus)return false;const u=B.aus.material.uniforms;u.uSo.value.z=0;u.uSoK.value=ck;if(k<=0.01)return true;cam.getWorldDirection(_sf);if(_sf.dot(d)<0.1)return true;_so.copy(d).multiplyScalar(5e4).add(cam.position).project(cam);if(Math.abs(_so.x)>1.03||Math.abs(_so.y)>1.03)return true;const r=0.0125/(2*Math.tan(cam.fov*Math.PI/360)),e=Math.min(1,(1.03-Math.max(Math.abs(_so.x),Math.abs(_so.y)))*12);u.uSo.value.set(_so.x*0.5+0.5,_so.y*0.5+0.5,k*e,r);u.uAs.value=cam.aspect;const m=Math.max(c.r,c.g,c.b,1e-3);u.uSoC.value.setRGB(c.r/m,c.g/m,c.b/m);return true;};
  // 17.2: Lichtstrahlen (k = Stärke) und Regenbogen (r = Stärke) – d = Richtung zur Sonne
  const _rb=new THREE.Vector3();B.himmelslicht=(d,k,r)=>{if(!B.aus)return;const u=B.aus.material.uniforms;u.uStr.value.z=0;u.uRb.value.w=0;const h=Math.tan(cam.fov*Math.PI/360);
    if(k>.01){cam.getWorldDirection(_sf);if(_sf.dot(d)>.25){_so.copy(d).multiplyScalar(5e4).add(cam.position).project(cam);const e=Math.min(1,Math.max(0,(1.7-Math.max(Math.abs(_so.x),Math.abs(_so.y)))*1.6));if(e>0){u.uStr.value.set(_so.x*.5+.5,_so.y*.5+.5,k*e);u.uAs.value=cam.aspect;}}}
    if(r>.01&&d.y<.66){_rb.copy(d).negate().transformDirection(cam.matrixWorldInverse);u.uRb.value.set(_rb.x,_rb.y,_rb.z,r*Math.min(1,(.66-d.y)*6));u.uTan.value.set(h*cam.aspect,h);}};
  // 17.2: Anpassung ans Licht – k = Stärke (0 = aus), z = Zielhelligkeit (log2), Grenzen
  B.auge=(k,z,lo,hi)=>{if(B.aus)B.aus.material.uniforms.uEx.value.set(k,z,lo,hi);};B.augeNeu=()=>{if(B.aus)B.aus.auge.neu=true;};
  // eigenes Flugzeug und seine Grösse (für das zeitliche Hochrechnen)
  B.eigen=(m,k)=>{eM=m;eK=k;if(B.zeit)B.zeit.eigen(m,k);};
  // 17.28 (10): Probelauf fürs Cockpit. Übersetzte Programme allein reichen nicht: Beim ersten echten Zeichnen lädt der Browser noch alle Netze hoch und stellt den Zustand der Grafikkarte zusammen –
  // auf Luis' Laptop stand das Bild beim ersten Blick ins Cockpit 1,6 s still. Darum wird das Cockpit vorher in Portionen in einen einzigen Bildpunkt gezeichnet, den das nächste Bild gleich überschreibt
  let PR=null;B.probe=(root,model)=>new Promise(fertig=>{const L=[];root.traverse(o=>{if((o.isMesh||o.isLine||o.isPoints)&&o.visible)L.push(o);});PR={L,i:0,root,model,fertig};});
  const probeTick=()=>{const q=PR,V=[],M=q.L.map(o=>o.layers.mask),T=q.L.slice(q.i,q.i+=3),au=renderer.shadowMap.autoUpdate,ac=renderer.autoClear;if(!T.length||!q.root.parent){PR=null;q.fertig();return;}
    if(!q.licht){q.licht=1;scene.traverse(o=>{if(o.isLight)o.layers.enable(1);});}for(let o=q.root;o&&o!==scene;o=o.parent)if(!o.visible){o.visible=true;V.push(o);}
    const f=T.map(o=>o.frustumCulled);for(const o of q.L)o.layers.mask=0;for(const o of T){o.layers.mask=2;o.frustumCulled=false;}
    renderer.shadowMap.autoUpdate=false;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
    try{nur(scene,q.model,()=>renderer.render(scene,cam2));}finally{renderer.setScissorTest(false);renderer.autoClear=ac;renderer.shadowMap.autoUpdate=au;q.L.forEach((o,i)=>{o.layers.mask=M[i];});T.forEach((o,i)=>{o.frustumCulled=f[i];});for(const o of V)o.visible=false;}};
  B.zeichne=(mitCk,model)=>{if(PR){if(mitCk){PR.fertig();PR=null;}else probeTick();}if(B.composer&&!window.__noComp){const z=B.zeit;if(z)z.vor();try{B.composer.render();}finally{if(z)z.nach();}}else renderer.render(scene,cam);if(mitCk)cockpit(model);};
  // Programme schon beim Laden übersetzen, und zwar für die Fläche, auf die später wirklich gezeichnet wird. Alle zugleich im Hintergrund statt eines nach dem anderen
  B.vor=(obj,camera=cam,schirm)=>{const p=renderer.getRenderTarget();renderer.setRenderTarget(B.composer&&!schirm?B.composer.renderTarget1:null);try{return renderer.compile(obj,camera,scene);}finally{renderer.setRenderTarget(p);}};
  B.bereit=async(M,ms=4000)=>{const t0=performance.now(),P=renderer.properties;let L=[...(M||[])];while(L.length&&performance.now()-t0<ms){L=L.filter(m=>{const p=P.get(m).currentProgram;return p&&!p.isReady();});if(L.length)await new Promise(r=>setTimeout(r,20));}};
  return B;}
