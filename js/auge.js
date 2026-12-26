// Swiss Sky – das Auge passt sich an (17.2, Punkt 91): misst die mittlere Helligkeit des Bildes und hellt Gewitter, Schattentäler und Wald etwas auf, dunkelt Schnee und Gegenlicht etwas ab.
// Zwei Flächen mit je einem einzigen Bildpunkt wechseln sich ab: neuer Wert = alter Wert, langsam zum gemessenen hin (hell geht schneller als dunkel, wie beim Auge).
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
export class Auge{
  constructor(){const f=()=>new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false});this.a=f();this.b=f();this.neu=true;
    this.m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tB:{value:null},tV:{value:null},uD:{value:0.016},uN:{value:1},uJ:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.0,1.0);}',
      fragmentShader:`uniform sampler2D tB,tV;uniform float uD,uN,uJ;
void main(){float s=0.0,w=0.0;for(int j=0;j<9;j++)for(int i=0;i<14;i++){vec2 u=(vec2(float(i),float(j))+0.5+0.35*vec2(sin(uJ+float(j)*2.1),cos(uJ*1.3+float(i)*1.7)))/vec2(14.0,9.0);vec2 c=u-vec2(0.5,0.47);float g=1.0-0.62*clamp(dot(c,c)*3.2,0.0,1.0);
  vec3 q=textureLod(tB,u,0.0).rgb;float l=dot(q,vec3(0.2126,0.7152,0.0722));if(!(l>=0.0))continue;l=clamp(l,0.004,6.0);s+=log2(l)*g;w+=g;}
 float n=w>0.0?s/w:-1.5,v=texture2D(tV,vec2(0.5)).r;if(uN>0.5||!(abs(v)<20.0))v=n;float k=1.0-exp(-uD/(n>v?0.55:1.5));gl_FragColor=vec4(mix(v,n,k),n,0.0,1.0);}`});this.q=new FullScreenQuad(this.m);}
  get texture(){return this.a.texture;}
  // jedes zweite Bild reicht
  miss(r,tex,dt){this.n=(this.n||0)+1;this.t=(this.t||0)+Math.min(0.2,dt||0.016);if(this.n%2&&!this.neu)return;const u=this.m.uniforms;u.tB.value=tex;u.tV.value=this.a.texture;u.uD.value=this.t;u.uN.value=this.neu?1:0;u.uJ.value=this.n*0.7%40;this.t=0;this.neu=false;const p=r.getRenderTarget();r.setRenderTarget(this.b);this.q.render(r);r.setRenderTarget(p);const x=this.a;this.a=this.b;this.b=x;}
  dispose(){this.a.dispose();this.b.dispose();this.m.dispose();this.q.dispose();}
}
