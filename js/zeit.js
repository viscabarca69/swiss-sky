// Zeitliches Hochrechnen (17.0, Punkt 80): Die Welt wird mit rund drei Vierteln der Bildpunkte je Seite gerechnet, jedes Bild um einen Bruchteil eines Bildpunkts versetzt. Aus den letzten rund zehn
// Bildern entsteht daraus das volle, scharfe Bild – die Grafikkarte rechnet halb so viele Bildpunkte, und Kanten sind glatter als mit der vierfachen Glättung, die dafür wegfällt.
// Eigene Umsetzung nach den bekannten Verfahren (Karis 2014 «Temporal Supersampling», Salvi 2016 «Variance Clipping»). Das eigene Flugzeug bekommt seine eigene Bewegung, damit es nicht verwischt.
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
const FS=`precision highp float;varying vec2 vUv;uniform sampler2D tC,tH;uniform highp sampler2D tD;uniform vec2 uL,uF,uJ;uniform mat4 uR,uIV,uW,uE;uniform vec3 uB0,uB1;uniform float uN,uBox;
vec3 tm(vec3 c){return c/(1.0+dot(c,vec3(0.25,0.5,0.25)));}vec3 it(vec3 c){return c/max(1e-3,1.0-dot(c,vec3(0.25,0.5,0.25)));}
vec3 yc(vec3 c){return vec3(dot(c,vec3(0.25,0.5,0.25)),dot(c,vec3(0.5,0.0,-0.5)),dot(c,vec3(-0.25,0.5,-0.25)));}vec3 rg(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
// Verlauf mit Catmull-Rom lesen (5 Proben): sonst wird das Bild mit jeder Bewegung weicher
vec4 alt(vec2 u){vec2 s=u/uF,t1=floor(s-0.5)+0.5,f=s-t1,w0=f*(-0.5+f*(1.0-0.5*f)),w1=1.0+f*f*(-2.5+1.5*f),w2=f*(0.5+f*(2.0-1.5*f)),w3=f*f*(-0.5+0.5*f),w12=w1+w2,o=w2/w12;vec2 a=(t1-1.0)*uF,b=(t1+o)*uF,c=(t1+2.0)*uF;
 float k0=w12.x*w0.y,k1=w0.x*w12.y,k2=w12.x*w12.y,k3=w3.x*w12.y,k4=w12.x*w3.y;vec4 m=textureLod(tH,b,0.0);vec3 q=tm(textureLod(tH,vec2(b.x,a.y),0.0).rgb)*k0+tm(textureLod(tH,vec2(a.x,b.y),0.0).rgb)*k1+tm(m.rgb)*k2+tm(textureLod(tH,vec2(c.x,b.y),0.0).rgb)*k3+tm(textureLod(tH,vec2(b.x,c.y),0.0).rgb)*k4;
 return vec4(max(q/(k0+k1+k2+k3+k4),0.0),m.a);}
// scharfer Filter (Lanczos 2, genähert) für die neuen Bildpunkte
float la(float x2){if(x2>=4.0)return 0.0;float a=0.4*x2-1.0,b=0.25*x2-1.0;return(1.5625*a*a-0.5625)*b*b;}
void main(){vec2 s=vUv/uL+uJ,t=floor(s)+0.5;ivec2 it0=ivec2(t),mx=ivec2(1.0/uL+0.5)-1;
 vec3 su=vec3(0.0),m1=vec3(0.0),m2=vec3(0.0),mi=vec3(9.0),ma=vec3(-9.0);float sw=0.0,wc=0.0,dn=1.0;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(it0+ivec2(x,y),ivec2(0),mx);vec3 c=min(texelFetch(tC,q,0).rgb,vec3(60.0));if(!(dot(c,vec3(1.0))<1e5))c=vec3(0.0);c=yc(tm(max(c,0.0)));
  vec2 d=t+vec2(x,y)-s;float d2=dot(d,d),w=la(d2);su+=c*w;sw+=w;wc=max(wc,exp(-3.4*d2));mi=min(mi,c);ma=max(ma,c);m1+=c;m2+=c*c;dn=min(dn,texelFetch(tD,q,0).r);}
 vec3 cur=clamp(su/max(sw,0.2),mi,ma);m1/=9.0;vec3 sg=sqrt(max(m2/9.0-m1*m1,0.0));
 // woher kommt dieser Bildpunkt? Welt steht still, das eigene Flugzeug bewegt sich mit
 vec4 p=vec4(vUv*2.0-1.0,dn*2.0-1.0,1.0),z;float eig=0.0;
 if(uBox>0.5&&dn<0.99995){vec4 r=uIV*p;vec3 l=(uW*vec4(r.xyz/r.w,1.0)).xyz;if(all(greaterThan(l,uB0))&&all(lessThan(l,uB1))){eig=1.0;z=uE*vec4(l,1.0);}}
 if(eig<0.5)z=uR*p;vec2 v=z.xy/z.w*0.5+0.5;float ok=uN*step(0.0,z.w)*step(0.0,v.x)*step(v.x,1.0)*step(0.0,v.y)*step(v.y,1.0);
 float ke=eig*32.0;if(ok<0.5){gl_FragColor=vec4(it(rg(cur)),wc+ke);return;}
 vec4 H=alt(v);
 // 17.7 (132): der Verlauf merkt sich, ob dort das eigene Flugzeug war (+32). Boden, der eben noch vom Rad verdeckt war, fängt neu an – vorher zogen Räder und Rumpf dunkle Schlieren
 if(eig>0.5?H.a<20.0:H.a>12.0){gl_FragColor=vec4(it(rg(cur)),wc+ke);return;}H.a=max(0.0,H.a-ke);vec3 h=yc(H.rgb);float be=length((v-vUv)/uF);
 // Verlauf auf die Farben der Umgebung begrenzen: neu Freigelegtes und Bewegtes hinterlässt keine Spuren
 float g=mix(1.9,0.9,clamp(be*0.4,0.0,1.0));vec3 e=sg*g+mix(0.004,0.0004+0.012*m1.x,clamp(be,0.0,1.0)),dv=h-m1,k=abs(dv)/e;float mk=max(k.x,max(k.y,k.z));vec3 hc=mk>1.0?m1+dv/mk:h;
 float n=H.a*(mk>1.0?clamp(1.35-0.35*mk,0.25,1.0):1.0),mxn=mix(11.0,eig>0.5?6.5:4.0,clamp(be*0.12,0.0,1.0)),a=wc/(n+wc);
 gl_FragColor=vec4(it(rg(mix(hc,cur,clamp(a,0.03,1.0)))),min(n+wc,mxn)+ke);}`;
const HAL=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};
export class Zeitbild extends Pass{
  constructor(cam){super();this.cam=cam;this.needsSwap=false;this.i=0;this.n=0;this.leer=true;const t=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});this.h=[t(),t()];
    const M=()=>({value:new THREE.Matrix4()}),V2=()=>({value:new THREE.Vector2()}),V3=()=>({value:new THREE.Vector3()});
    this.u={tC:{value:null},tH:{value:null},tD:{value:null},uL:V2(),uF:V2(),uJ:V2(),uR:M(),uIV:M(),uW:M(),uE:M(),uB0:V3(),uB1:V3(),uN:{value:0},uBox:{value:0}};
    this.m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:this.u,vertexShader:VS,fragmentShader:FS});this.q=new FullScreenQuad(this.m);
    this.P=new THREE.Matrix4();this.PI=new THREE.Matrix4();this.vR=new THREE.Matrix4();this.alt={P:new THREE.Matrix4(),R:new THREE.Matrix4(),c:new THREE.Vector3(),q:new THREE.Quaternion(),fov:0,M:new THREE.Matrix4(),mod:null};this.c=new THREE.Vector3();this.a=new THREE.Matrix4();this.b=new THREE.Matrix4();this.modell=null;this.kasten=null;this.lw=this.lh=4;}
  get texture(){return this.h[this.i&1].texture;}
  setSize(w,h){this.lw=w;this.lh=h;}/* Grösse der gerechneten Welt */
  gross(w,h){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(this.h[0].width===w&&this.h[0].height===h)return;for(const t of this.h)t.setSize(w,h);this.leer=true;}
  // eigenes Flugzeug: Modell und Grösse in seinen eigenen Achsen (unten knapp über dem Boden abgeschnitten)
  eigen(model,box){this.modell=model;this.kasten=box;}
  vor(){const c=this.cam,n=1+this.n%16,x=HAL(n,2)-0.5,y=HAL(n,3)-0.5;this.n++;this.P.copy(c.projectionMatrix);this.PI.copy(c.projectionMatrixInverse);this.u.uJ.value.set(x,y);const e=c.projectionMatrix.elements;e[8]-=x*2/this.lw;e[9]-=y*2/this.lh;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();this.an=true;}
  nach(){if(!this.an)return;this.an=false;this.cam.projectionMatrix.copy(this.P);this.cam.projectionMatrixInverse.copy(this.PI);}
  render(r,w,read){const c=this.cam,u=this.u,A=this.alt,P=this.P;c.getWorldPosition(this.c);this.vR.copy(c.matrixWorldInverse).setPosition(0,0,0);
    const weit=this.c.distanceTo(A.c),dr=A.q.angleTo(c.quaternion);if(weit>60||dr>0.5||Math.abs(A.fov-c.fov)>4)this.leer=true;/* Schnitt: neu beginnen */
    // Welt: jetzt (Kamera im Ursprung) → vorher
    this.a.multiplyMatrices(P,this.vR);u.uIV.value.copy(this.a).invert();this.b.makeTranslation(this.c.x-A.c.x,this.c.y-A.c.y,this.c.z-A.c.z);const pv=this.a.multiplyMatrices(A.P,A.R);u.uR.value.copy(pv).multiply(this.b).multiply(u.uIV.value);
    const m=this.modell,k=this.kasten,box=!!(m&&k&&m.visible&&A.mod===m);u.uBox.value=box?1:0;if(m){m.updateMatrixWorld();if(box){u.uB0.value.copy(k.min);u.uB1.value.copy(k.max);const M=this.b.copy(m.matrixWorld);M.elements[12]-=this.c.x;M.elements[13]-=this.c.y;M.elements[14]-=this.c.z;u.uW.value.copy(M).invert();
      M.copy(A.M);M.elements[12]-=A.c.x;M.elements[13]-=A.c.y;M.elements[14]-=A.c.z;u.uE.value.copy(pv).multiply(M);}A.M.copy(m.matrixWorld);}A.mod=m;
    u.tC.value=read.texture;u.tD.value=read.depthTexture;u.tH.value=this.texture;u.uL.value.set(1/read.width,1/read.height);this.i++;const z=this.h[this.i&1];u.uF.value.set(1/z.width,1/z.height);u.uN.value=this.leer?0:1;this.leer=false;
    r.setRenderTarget(z);this.q.render(r);A.P.copy(P);A.R.copy(this.vR);A.c.copy(this.c);A.q.copy(c.quaternion);A.fov=c.fov;}
  dispose(){for(const t of this.h)t.dispose();this.m.dispose();this.q.dispose();}}
