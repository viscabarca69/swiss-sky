// Aussenhaut aus der Nähe (17.1, Punkt 98): Blechfelder, Nietreihen und das leichte Wellen der Bleche zwischen den Spanten.
// Alles entsteht je Bildpunkt aus der Lage auf dem Rumpf (gestochen scharf, ohne Textur) und verschwindet mit dem Abstand, bevor es flimmern könnte.
// Luis mag keine senkrechten Linien auf den Rümpfen der Verkehrsflugzeuge: dort sind die Stösse nur aus wenigen Metern und nur ganz schwach zu sehen.
// art: linie (Verkehrsflugzeug), jagd (F/L-18), blech (Metallflugzeug mit Nieten), heli, glatt (Verbundstoff: nur Wellen des Lacks)
import * as THREE from 'three';
// 17.2 (Punkt 92): Regen auf dem Lack – Tropfen und Rinnsale, die mit dem Fahrtwind nach hinten laufen; danach trocknet es langsam ab
// 17.3: Logolicht – Scheinwerfer am Höhenleitwerk leuchten nachts das Seitenleitwerk an. uLgM = Welt → Flugzeug, uLgB = (hinten ab z, unten y, oben y, halbe Dicke); nur das eigene Flugzeug
export const NASS={uNs:{value:0},uNt:{value:0},uNv:{value:0},uLg:{value:0},uLgM:{value:new THREE.Matrix4()},uLgB:{value:new THREE.Vector4(1e6,0,1,1)}};
const KOPF=`
uniform float uNs,uNt,uNv;
float nhZ(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// Deckung einer Linie der Breite w im Abstand d bei Punktgrösse px
float nhL(float d,float w,float px){return clamp(w/max(px,w),0.0,1.0)*(1.0-smoothstep(w*0.5,w*0.5+px,d));}
// Nietreihe: a längs der Reihe, d Abstand zur Reihe
float nhN(float a,float d,float t,float r,float px){vec2 q=vec2((fract(a/t)-0.5)*t,d);float s=1.0-smoothstep(r-px*0.5,r+px*0.5,length(q));float m=r*r*3.1416/(t*max(px,2.0*r))*(1.0-smoothstep(r,r+px,d));return mix(s,m,smoothstep(r*0.5,r*1.4,px));}
`;
const ART={
  fin:' ',/* Seitenleitwerk: nur Regen und Logolicht */
  linie:`{float ph=atan(P.x,P.y-nhY),s=abs(ph)*nhR,f=1.0-smoothstep(0.004,0.013,px);
    if(f>0.0&&abs(N.y)<0.985){float d=1e3;for(int i=0;i<5;i++)d=min(d,abs(s-nhR*(0.42+0.56*float(i))));float zf=abs(fract(P.z/5.334)-0.5)*5.334;zf=2.667-zf;
      dk+=f*(0.16*nhL(d,0.004,px)+0.10*nhL(zf,0.003,px)+0.13*nhN(P.z,abs(d-0.02),0.04,0.0035,px)+0.09*nhN(s,abs(zf-0.02),0.04,0.0035,px));}
    float w=1.0-smoothstep(0.012,0.05,px);if(w>0.0){vec2 c=vec2(P.z/0.533,s/0.42);vec2 k=floor(c),u=fract(c)-0.5;float a=0.5+nhZ(k)*0.9;wl+=w*0.0055*a*vec2(sin(u.x*6.2832),sin(u.y*6.2832)*0.6);}}`,
  jagd:`{bool ob=abs(N.y)>0.6;vec2 q=ob?vec2(P.z,abs(P.x)):vec2(P.z,P.y+3.0);float f=1.0-smoothstep(0.012,0.034,px);
    if(f>0.0){float hr=ob?0.58:0.47,r=floor(q.y/hr),l=0.62+0.75*nhZ(vec2(r,ob?3.1:7.7)),x=q.x+nhZ(vec2(r,1.3))*l,c=floor(x/l);float fy=min(fract(q.y/hr),1.0-fract(q.y/hr))*hr,fx=min(fract(x/l),1.0-fract(x/l))*l;
      float z=nhZ(vec2(c,r)+(ob?0.0:31.0));if(z>0.62){float m=fract(x/l)*l-l*(0.35+0.3*fract(z*7.0));fx=min(fx,abs(m));}
      float e=min(fx,fy),ln=nhL(e,0.0045,px),ni=(fx<fy?nhN(q.y,abs(fx-0.022),0.052,0.0042,px):nhN(q.x,abs(fy-0.022),0.052,0.0042,px));
      dk+=f*(0.42*ln+0.26*ni);hl+=f*0.10*nhL(abs(e-0.005),0.003,px);
      // kleine Wartungsdeckel mit Verschlüssen
      if(z<0.16){vec2 m=vec2(fract(x/l)*l-l*0.5,(fract(q.y/hr)-0.5)*hr);float ra=0.055+z*0.25,d=abs(length(m)-ra);dk+=f*(0.36*nhL(d,0.004,px));float a=atan(m.y,m.x);dk+=f*0.28*nhN(a*ra,abs(length(m)-ra+0.013),0.045,0.004,px);}
      dk+=f*0.035*(nhZ(vec2(c*3.0,r))-0.5);}}`,
  blech:`{bool ob=abs(N.y)>0.7;vec2 q=ob?vec2(P.z,abs(P.x)):vec2(P.z,P.y+3.0);float f=1.0-smoothstep(0.004,0.014,px);/* 17.16: Blechstösse als feine Linie auch aus 15–35 m */float g=1.0-smoothstep(0.016,0.045,px);if(g>0.0){float zf=0.31-abs(fract(q.x/0.62)-0.5)*0.62,yf=0.155-abs(fract(q.y/0.31)-0.5)*0.31;dk+=g*(0.075*(1.0-smoothstep(px*0.4,px*1.3,zf))+0.045*(1.0-smoothstep(px*0.4,px*1.3,yf)));}
    if(f>0.0){float zf=abs(fract(q.x/0.62)-0.5)*0.62,yf=abs(fract(q.y/0.31)-0.5)*0.31;zf=0.31-zf;yf=0.155-yf;
      dk+=f*(0.17*nhL(zf,0.003,px)+0.13*nhL(yf,0.0025,px)+0.24*nhN(q.y,abs(zf-0.014),0.032,0.0034,px)+0.20*nhN(q.x,abs(yf-0.012),0.032,0.0034,px));}
    float w=1.0-smoothstep(0.008,0.03,px);if(w>0.0){vec2 c=q/vec2(0.62,0.31),k=floor(c),u=fract(c)-0.5;float a=0.4+nhZ(k)*0.9;wl+=w*0.007*a*vec2(sin(u.x*6.2832),sin(u.y*6.2832));}}`,
  // 17.16 (160): Flügel – q.x quer (Spannweite), q.y ab Vorderkante; nhT = Pfeilung, nhZ0 = Vorderkante in der Mitte, nhMt = Breite der blanken Vorderkante
  fluegel:`{float sx=abs(P.x);vec2 q=vec2(sx,P.z-nhZ0-sx*nhT);float f=1.0-smoothstep(0.02,0.06,px),n=1.0-smoothstep(0.004,0.014,px);
    if(f>0.0&&abs(N.y)>0.25){float rb=abs(fract(q.x/RS)-0.5)*RS;rb=0.5*RS-rb;float sp=min(min(abs(q.y-max(nhMt,0.05)),abs(q.y-L1)),abs(q.y-L2)),lw=max(0.004,px*0.8);
      float a=1.0-smoothstep(lw*0.5,lw*0.5+px,rb),b=1.0-smoothstep(lw*0.5,lw*0.5+px,sp);dk+=f*(0.10*a+0.13*b);dk+=n*(0.22*nhN(q.y,abs(rb-0.016),0.036,0.0036,px)+0.20*nhN(q.x,abs(sp-0.015),0.036,0.0036,px));
      if(TK>0.5&&N.y<0.0&&sx>2.2&&sx<11.0){vec2 e=vec2((fract(q.x/RS)-0.5)*RS,q.y-1.34)/vec2(0.19,0.11);float d=abs(length(e)-1.0)*0.13;dk+=f*0.20*(1.0-smoothstep(lw*0.5,lw*0.5+px,d));}}
    if(q.y<nhMt&&nhMt>0.0&&sx>1.72){float w=smoothstep(nhMt,nhMt-max(px,0.006),q.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.62,0.64,0.67),w);metalnessFactor=mix(metalnessFactor,0.85,w);roughnessFactor=mix(roughnessFactor,0.24,w);}}`,
  heli:`{vec2 q=vec2(P.z,P.y+3.0);float f=1.0-smoothstep(0.003,0.011,px);
    if(f>0.0){float zf=abs(fract(q.x/0.86+0.31)-0.5)*0.86;zf=0.43-zf;dk+=f*(0.10*nhL(zf,0.0025,px)+0.20*nhN(q.y,abs(zf-0.013),0.036,0.0036,px));}
    float w=1.0-smoothstep(0.008,0.03,px);wl+=w*0.003*vec2(sin(P.z*9.0+P.y*3.0),sin(P.y*11.0+P.z*4.0));}`,
  glatt:`{float w=1.0-smoothstep(0.006,0.025,px);wl+=w*0.0022*vec2(sin(P.z*7.0+P.y*5.0),sin(P.y*9.0-P.z*6.0));}`};
// o: {pos,nor: vorhandene Varyings mit Lage und Normale, R: Rumpfradius, yc: Höhe der Rumpfmitte}
export function nahhaut(m,art,o={}){if(!m||m.__nah||!ART[art])return m;m.__nah=art;const alt=m.onBeforeCompile,key=m.customProgramCacheKey,k0=key.call(m),R=(o.R||2).toFixed(3),Y=(o.yc||0).toFixed(3);
  m.onBeforeCompile=function(sh,r){alt.call(this,sh,r);Object.assign(sh.uniforms,NASS);if(sh.fragmentShader.includes('float nhZ('))return;/* Kopie eines schon behandelten Stoffs */const pos=o.pos||'vNhP',nor=o.nor||'vNhN';
    if(!o.pos){sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNhP,vNhN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNhP=position;vNhN=normal;');}
    // 17.3: Bei streifendem Licht warf jede Facette des Modells einen Schattenstreifen auf die nächste – dort zählt nur noch die Neigung zur Sonne
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*);/,(m,q)=>`{float nhS=${q};directLight.color*=mix(1.0,nhS,smoothstep(0.04,0.32,dot(normal,directLight.direction)));}`));
    if(art==='linie'||art==='fin'){sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uLgM;varying vec3 vLg;').replace('#include <project_vertex>','#include <project_vertex>\nvLg=(uLgM*modelMatrix*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uLg;uniform vec4 uLgB;varying vec3 vLg;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uLg>0.01&&vLg.z>uLgB.x&&vLg.y>uLgB.y&&abs(vLg.x)<uLgB.w){float h=(vLg.y-uLgB.y)/(uLgB.z-uLgB.y);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.0,0.94,0.82)*uLg*smoothstep(0.0,0.14,h)*(1.0-0.72*h)*smoothstep(0.0,2.5,vLg.z-uLgB.x);}');}
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+(o.pos?'':'varying vec3 vNhP,vNhN;')+KOPF).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 nhDn=vec3(0.0);
{vec3 P=${pos},N=normalize(${nor});float px=max(1e-5,length(fwidth(P))*0.6),dk=0.0,hl=0.0;const float nhR=${R},nhY=${Y},nhT=${(o.T||0).toFixed(4)},nhZ0=${(o.z0||0).toFixed(4)},nhMt=${(o.mt||0).toFixed(3)};vec2 wl=vec2(0.0);
${(o.loch||[]).map(([x,y,rx,ry,n])=>`{vec2 q=abs((vec2(abs(P.x),P.y)-vec2(${x.toFixed(4)},${y.toFixed(4)}))/vec2(${rx.toFixed(4)},${ry.toFixed(4)}));if(P.z<${(o.lochZ||0).toFixed(3)}&&pow(q.x,${n.toFixed(2)})+pow(q.y,${n.toFixed(2)})<1.0)discard;}`).join('')}
if(px<0.06){${ART[art].replace(/RS|L1|L2|TK/g,k=>(+(({RS:o.rs||1.15,L1:o.l1||.95,L2:o.l2||1.75,TK:o.tk??1})[k])).toFixed(3))}
diffuseColor.rgb*=1.0-clamp(dk,0.0,0.6);diffuseColor.rgb+=hl*0.12;roughnessFactor=min(1.0,roughnessFactor+dk*0.5);
if(uNs>0.01){roughnessFactor*=1.0-0.5*uNs;diffuseColor.rgb*=1.0-0.05*uNs;float f=1.0-smoothstep(0.0022,0.0085,px);if(f>0.0){float wd=smoothstep(8.0,45.0,uNv);bool ob=abs(N.y)>0.75;vec2 q=ob?P.zx:P.zy;
  // Tropfen
  vec2 c=q*vec2(26.0,26.0),k=floor(c),u=fract(c)-0.5;float h=nhZ(k+(ob?0.0:19.0)),ph=fract(h+uNt*0.05),rr=(0.12+0.26*fract(h*7.0))*uNs*step(h,uNs*0.75)*smoothstep(0.0,0.2,ph)*(1.0-smoothstep(0.8,1.0,ph));vec2 o=u-(vec2(fract(h*13.0),fract(h*29.0))-0.5)*0.4;float l=length(o);if(rr>0.0&&l<rr)wl+=f*o/rr*0.55;
  // Rinnsale: am Boden nach unten, im Flug nach hinten
  if(!ob){vec2 g=mix(vec2(P.z,P.y),vec2(P.y,-P.z),wd);float s=floor(g.x*13.0),a=fract(g.x*13.0+0.25*sin(g.y*9.0+s))-0.5,n=fract(g.y*0.55+uNt*mix(0.12,1.6,wd)+nhZ(vec2(s,3.0))),t=step(nhZ(vec2(s,9.0)),0.45*uNs)*smoothstep(0.0,0.05,n)*(1.0-smoothstep(0.05,0.75,n));float w=smoothstep(0.16,0.0,abs(a))*t*f;wl+=w*mix(vec2(a*3.0,0.0),vec2(0.0,a*3.0),wd);roughnessFactor*=1.0-0.4*w;}}}
if(wl!=vec2(0.0)){/* Tangenten aus den Ableitungen: längs = z, quer = Umfang */vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),u=dFdx(P),v=dFdy(P);float du=u.z,dv=v.z,det=length(a)*length(b);if(det>1e-9){vec3 T=normalize(a*du+b*dv+1e-6),B=cross(normal,T);nhDn=T*wl.x+B*wl.y;normal=normalize(normal+nhDn);}}
}}`).replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normalize(clearcoatNormal+nhDn);\n#endif');
  };m.customProgramCacheKey=()=>k0+'|nah'+art+R+(o.z0?'|'+o.z0.toFixed(2)+o.T+(o.rs||''):'')+(o.loch?'|'+o.loch.join():'');m.needsUpdate=true;return m;}
