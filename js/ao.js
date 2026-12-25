// Umgebungsschatten aus dem Tiefenbild (16.34, Punkt 62). Vorher zeichnete das Spiel dafür die ganze Welt ein zweites Mal und rechnete in voller Auflösung –
// auf Laptop-Grafik der grösste Einzelposten. Jetzt: halbe Auflösung, 12 Proben je Bildpunkt auf einer Spirale (Verfahren nach McGuire 2012, eigene Umsetzung),
// kantentreu geglättet; das Hochrechnen auf die volle Schärfe macht die Ausgabe in bild.js. Kein zusätzlicher Durchgang durch die Szene.
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
const TIEFE='float tz(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}';/* Tiefenwert → Meter vor der Kamera */
const mat=(fs,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,vertexShader:VS,fragmentShader:fs});
export class Umgebung extends Pass{constructor(cam){super();this.cam=cam;this.needsSwap=false;this.staerke=1;const t=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:THREE.RGFormat,depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});this.a=t();this.b=t();this.texture=this.a.texture;
    this.nf=new THREE.Vector2();this.px=new THREE.Vector2();
    this.m1=mat(`precision highp float;uniform highp sampler2D tD;uniform vec2 uNF,uTan,uPx;uniform float uR,uK,uS;varying vec2 vUv;${TIEFE}
vec3 P(vec2 v){vec2 u=(floor(v/uPx)+0.5)*uPx;float z=tz(textureLod(tD,u,0.0).r);return vec3((u*2.0-1.0)*uTan*z,-z);}
void main(){float d=textureLod(tD,vUv,0.0).r,z=tz(d);if(d>=1.0||z>900.0){gl_FragColor=vec4(1.0,min(z,6e4),0.0,1.0);return;}
 vec3 C=P(vUv);vec2 q=uPx;z=-C.z;
 vec3 l=C-P(vUv-vec2(q.x,0.0)),r=P(vUv+vec2(q.x,0.0))-C,u=P(vUv+vec2(0.0,q.y))-C,o=C-P(vUv-vec2(0.0,q.y));
 vec3 N=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(o.z)<abs(u.z)?o:u));
 float rp=uR*uK/z,ra=min(rp,72.0);/* Radius in Bildpunkten */if(rp<1.5){gl_FragColor=vec4(1.0,z,0.0,1.0);return;}
 float R=uR*ra/rp,R2=R*R,a0=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))),s=0.0,j=fract(0.7548777*gl_FragCoord.x+0.5698403*gl_FragCoord.y),bias=0.012*R+0.0006*z;
 for(int i=0;i<12;i++){float t=(float(i)+0.35+0.5*j)/12.0,w=a0+float(i)*2.3999632;vec2 e=vec2(cos(w),sin(w))*max(1.0,ra*t);vec3 Q=P(vUv+e*uPx*2.0)-C;float v2=dot(Q,Q),vn=dot(Q,N)-bias,f=max(R2-v2,0.0)/R2;s+=f*f*f*max(vn/(0.02*R2+v2)*R,0.0);}
 float ao=max(0.0,1.0-uS*s/12.0);ao=mix(ao,1.0,smoothstep(350.0,850.0,z));gl_FragColor=vec4(ao,z,0.0,1.0);}`,{tD:{value:null},uNF:{value:this.nf},uTan:{value:new THREE.Vector2()},uPx:{value:this.px},uR:{value:3.2},uK:{value:1},uS:{value:2.6}});
    this.m2=mat(`precision highp float;uniform sampler2D tA;uniform vec2 uD;varying vec2 vUv;
void main(){vec2 c=textureLod(tA,vUv,0.0).rg;if(c.g>900.0){gl_FragColor=vec4(c,0.0,1.0);return;}float s=c.r*0.30,w=0.30,k=1.0/(0.06+0.012*c.g);
 for(int i=1;i<4;i++){float g=i==1?0.24:i==2?0.16:0.09;for(int j=-1;j<2;j+=2){vec2 q=textureLod(tA,vUv+uD*float(i*j),0.0).rg;float e=g*max(0.0,1.0-abs(q.g-c.g)*k);s+=q.r*e;w+=e;}}
 gl_FragColor=vec4(s/w,c.g,0.0,1.0);}`,{tA:{value:null},uD:{value:new THREE.Vector2()}});this.q=new FullScreenQuad(this.m1);}
  setSize(w,h){this.w=Math.max(1,w>>1);this.h=Math.max(1,h>>1);this.a.setSize(this.w,this.h);this.b.setSize(this.w,this.h);this.px.set(1/w,1/h);}
  render(r,wr,rd){const c=this.cam,u=this.m1.uniforms,t=Math.tan(c.fov*Math.PI/360);u.tD.value=rd.depthTexture;this.nf.set(c.near,c.far);u.uTan.value.set(t*c.aspect,t);u.uK.value=this.h*0.5/t;const q=this.q;
    q.material=this.m1;r.setRenderTarget(this.a);q.render(r);q.material=this.m2;const v=this.m2.uniforms;v.tA.value=this.a.texture;v.uD.value.set(1/this.w,0);r.setRenderTarget(this.b);q.render(r);v.tA.value=this.b.texture;v.uD.value.set(0,1/this.h);r.setRenderTarget(this.a);q.render(r);}
  dispose(){this.a.dispose();this.b.dispose();this.m1.dispose();this.m2.dispose();this.q.dispose();}}
