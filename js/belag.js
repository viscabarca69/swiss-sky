// 17 (Punkte 30 und 31): Piste, Rollwege und Vorfeld aus der Nähe – Körnung, geteerte Risse, Flecken; bei Regen dunkler, glänzend, mit Pfützen und Spiegelbild; bei Schneefall Schneetreiben.
// Eine Stelle für alle Beläge: taxirender.js pave() ruft belag(m) auf. Rechnet mit Orten relativ zu uBo (sonst reicht die Genauigkeit bei 60 km nicht).
import * as THREE from 'three';
export const BU={uNa:{value:0},uBo:{value:new THREE.Vector3()},uBt:{value:0},uSn:{value:0},uWd:{value:new THREE.Vector2(4,0)},uBn:{value:null},uSpT:{value:null},uSpM:{value:new THREE.Matrix4()},uSpK:{value:0},uSkZ:{value:new THREE.Color(0.3,0.4,0.6)},uSkH:{value:new THREE.Color(0.7,0.75,0.8)},uSkL:{value:1}};
function rauschen(){const N=256,d=new Uint8Array(N*N*4);let s=4711;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<d.length;i++)d[i]=r()*255;const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
const KOPF=`#include <common>
varying vec3 vBw;uniform vec3 uBo;uniform float uNa,uBt,uSn,uSpK,uSkL;uniform vec2 uWd;uniform sampler2D uBn,uSpT;uniform mat4 uSpM;uniform vec3 uSkZ,uSkH;float bPf;
// weiches Rauschen mit s Metern je Zelle (glatt überblendet, damit Risse und Pfützen runde Formen haben)
vec4 bw(vec2 p,float s){p=p/s+0.5;vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.0-15.0)+10.0);return textureLod(uBn,(i+f-0.5+0.5)/256.0,0.0);}`;
const FARBE=`#include <color_fragment>
{vec2 w=vBw.xz;vec2 dx=dFdx(w),dy=dFdy(w);float fw=max(length(dx),length(dy)),nah=1.0-smoothstep(0.03,0.14,fw),mit=1.0-smoothstep(0.25,1.4,fw);
 vec4 b1=texture2D(uBn,w/6.1),b2=texture2D(uBn,w/61.0),g1=bw(w,9.0),g2=bw(w+31.7,38.0);
 diffuseColor.rgb*=1.0+nah*0.30*(b1.r-0.5)+0.20*mit*(b2.g-0.5)+0.16*(g2.g-0.5);
 // 17.27 (147): Korn des Asphalts aus nächster Nähe – Steinchen mit dunklen Fugen, einzelne helle Kiesel
 {float gn=1.0-smoothstep(0.0025,0.016,fw);if(gn>0.0){vec4 k1=texture2D(uBn,w/1.31),k2=texture2D(uBn,w.yx/0.83+0.37);float ko=0.55*k1.g+0.45*k2.r;diffuseColor.rgb*=1.0+gn*(0.52*(ko-0.5)-0.22*smoothstep(0.42,0.18,ko));diffuseColor.rgb+=gn*0.10*smoothstep(0.86,1.0,k2.a)*k1.b;}}
 // helle Steine im Belag
 diffuseColor.rgb+=nah*0.045*smoothstep(0.90,1.0,b1.b);
#ifdef BELAG_RISS
 {// 16.29: geteerte Risse – einzelne, fast gerade Linien mit leichtem Zittern (vorher Höhenlinien eines Rauschens: sah aus wie eine Landkarte)
  vec2 cz=vec2(21.0,15.0),cc=floor(w/cz),qq=(fract(w/cz)-0.5)*cz;vec4 zz=textureLod(uBn,(cc+vec2(41.5,87.5))/256.0,0.0);if(zz.r>0.60){float an=(zz.g-0.5)*0.7+(zz.b>0.45?0.0:1.5708),ca=cos(an),sa=sin(an);vec2 e=vec2(ca*qq.x+sa*qq.y,ca*qq.y-sa*qq.x);
  float zi=(bw(w,3.3).r-0.5)*0.75+(bw(w+9.0,0.9).g-0.5)*0.16,d=abs(e.y+zi),le=2.5+3.6*zz.a,br=(0.022+0.022*g1.r)*(1.0-smoothstep(le*0.55,le,abs(e.x)));
  diffuseColor.rgb*=1.0-0.42*mit*step(0.002,br)*(1.0-smoothstep(br,br+max(fw,0.012),d))*clamp(br/max(fw,0.01),0.0,1.0);}
  // Flickstellen: dunklere, glattere Rechtecke
  vec2 c=floor(w/vec2(23.0,17.0)),q=fract(w/vec2(23.0,17.0));vec4 z=textureLod(uBn,(c+0.5)/256.0,0.0);float fl=step(0.86,z.r)*step(0.18,q.x)*step(q.x,0.35+0.4*z.g)*step(0.25,q.y)*step(q.y,0.45+0.35*z.b);diffuseColor.rgb*=1.0-0.20*fl*mit;}
#endif
 // Schneetreiben: Streifen ziehen mit dem Wind über den Belag, an ruhigen Stellen bleibt etwas liegen
 if(uSn>0.001){float L=max(length(uWd),0.5);vec2 r=uWd/L,a=vec2(dot(w,r),dot(w,vec2(-r.y,r.x)));float t=uBt*(1.6+L*0.9);vec2 k=vec2(a.x-t,a.y+sin(a.x*0.05+uBt*0.3)*1.5);float s=bw(k*vec2(0.075,1.0),0.42).r*0.5+bw(k*vec2(0.12,1.0)+7.0,0.95).g*0.5,gu=0.25+0.75*bw(vec2(a.x-t*0.7,a.y)*vec2(0.45,1.0),19.0).b;
  float sn=smoothstep(0.50,0.86,s+0.16*(gu-0.5))*gu*gu*0.72+smoothstep(0.66,0.84,g1.g)*0.42;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.78,0.82,0.88),clamp(sn*uSn,0.0,0.9));}
 bPf=0.0;if(uNa>0.001){bPf=smoothstep(0.56,0.70,0.60*g1.a+0.40*bw(w+77.0,3.1).g)*smoothstep(0.30,0.55,g2.b)*smoothstep(0.25,0.9,uNa);diffuseColor.rgb*=mix(1.0,mix(0.62,0.42,bPf),uNa);}}`;
const GLANZ=`if(uNa>0.001){vec3 P=vBw+uBo,Vw=normalize(cameraPosition-P);float ab=length(cameraPosition-P);vec2 w=vBw.xz;
 vec2 rp=(texture2D(uBn,w/1.9+uBt*vec2(0.9,-0.7)).rg+texture2D(uBn,w/3.7+uBt*vec2(-0.6,0.8)).ba-1.0)*exp(-ab*0.02)*(0.05+0.05*bPf);
 vec3 Nw=normalize(vec3(rp.x,1.0,rp.y));float cs=clamp(dot(Nw,Vw),0.0,1.0),F=0.02+0.98*pow(1.0-cs,5.0);vec3 R=reflect(-Vw,Nw);vec3 sp=mix(uSkZ,uSkH,pow(1.0-clamp(abs(R.y),0.0,1.0),2.0))*uSkL;
 if(uSpK>0.001){vec4 c=uSpM*vec4(vBw,1.0);vec2 u=c.xy/max(c.w,1e-4)+rp*0.35;float rauh=1.0-bPf;vec4 s=vec4(0.0);float W=0.0;
  // nasser Asphalt zieht Spiegelbilder in die Länge, Pfützen spiegeln klar
  for(int i=-3;i<=3;i++){float f=float(i),g=exp(-f*f*0.22);s+=textureLod(uSpT,u+vec2(0.0,f*0.013*rauh),0.4+2.6*rauh)*g;W+=g;}s/=W;
  vec2 e=smoothstep(vec2(0.0),vec2(0.03),u)*smoothstep(vec2(0.0),vec2(0.03),1.0-u);sp=sp*(1.0-s.a*uSpK*e.x*e.y)+s.rgb*uSpK*e.x*e.y;}
 outgoingLight=mix(outgoingLight,sp,clamp(F*uNa*mix(0.66,1.0,bPf),0.0,1.0));}
#include <opaque_fragment>`;
export function belag(m,riss){if(!BU.uBn.value)BU.uBn.value=rauschen();const alt=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')?m.onBeforeCompile:null,k=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey():'';
  m.onBeforeCompile=(sh,r)=>{if(alt)alt(sh,r);Object.assign(sh.uniforms,BU);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBw;uniform vec3 uBo;').replace('#include <begin_vertex>','#include <begin_vertex>\n{mat4 mb=modelMatrix;mb[3].xyz-=uBo;vBw=(mb*vec4(position,1.0)).xyz;}');
    sh.fragmentShader=(riss?'#define BELAG_RISS\n':'')+sh.fragmentShader.replace('#include <common>',KOPF).replace('#include <color_fragment>',FARBE).replace('#include <opaque_fragment>',GLANZ);};
  m.customProgramCacheKey=()=>'belag2'+(riss?'r':'')+k;return m;}
