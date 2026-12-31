// 17.20 (Punkt 139): Frachttüren der Verkehrsjets zum Öffnen – Umriss auf der Haut und eingerichteter Frachtraum dahinter (Rollenbahn, Container oder Koffer mit Netz)
import * as THREE from 'three';
import {bauer} from './tuer.js';
import {rand} from './jettuer.js';
const TAU=2*Math.PI;
// H, yc wie in jettuer.js; fracht: [{z,b,h,a}]; breit = Grossraumjet mit Containern
export function frachtTueren(H,yc,fracht,breit){const L=fracht.map(c=>{const R0=H(yc(c.z),c.z,Math.sin(c.a*TAU),Math.cos(c.a*TAU)),U=rand(c.b,c.h,.13).map(([u,v])=>{const f=c.a*TAU-v/R0,z=c.z+u,m=yc(z),d=H(m,z,Math.sin(f),Math.cos(f))??R0;return[z,m+d*Math.cos(f)];});return{s:1,U,art:'klappe',innen:1,winkel:2.85,x:(z,y)=>{const w=H(y,z,1,0);return w===null?null:w+.012;}};});
  return{tueren:L,raum:()=>raum(H,fracht,L,breit)};}
function raum(H,F,L,breit){const G=new THREE.Group(),B=bauer();F.forEach((c,i)=>{const ys=L[i].U.map(p=>p[1]),y0=Math.min(...ys)+.07,y1=Math.max(...ys)+.03,h=y1-y0,za=c.z-c.b/2-(breit?1.7:.9),zb=c.z+c.b/2+(breit?1.7:.9),w=y=>{let m=9;for(let k=0;k<=12;k++){const x=H(y,za-.03+(zb-za+.06)*k/12,1,0);if(x!==null)m=Math.min(m,x);}return m>8?1.2:m;},w0=w(y0-.05)-.07,wm=w(y0+h*.38)-.08,w1=w(y0+h*.76)-.08,zm=(za+zb)/2,l=zb-za;
    const li=(x,y,z,nx,ny)=>{const t=(y-y0)/h;return(.5+.42*t)*(ny>.5?.85:ny<-.5?1.05:nx?.92:1)*(x>0?1.05:.92);};
    B.box(w0*2,.05,l,0,y0-.025,zm,0x7d848b,1,li);B.box(w1*2.04,.05,l,0,y1+.02,zm,0xe4e2da,1,li);for(const z of[za,zb])B.box(Math.min(w0,w1)*2.05,h,.04,0,y0+h/2,z,0xd6d3c8,1,li);
    for(const q of[-1,1])for(const[a,b,x]of[[0,.42,w0],[.38,.8,wm],[.76,1.02,w1]])for(const[u,v]of q<0?[[za,zb]]:[[za,c.z-c.b/2-.02],[c.z+c.b/2+.02,zb]])B.box(.04,(b-a)*h,v-u,q*x,y0+(a+b)/2*h,(u+v)/2,0xd9d6cb,1,li);
    B.box(.1,.02,l*.8,0,y1-.012,zm,0xfff6e0,1.6);B.box(.1,.02,.5,w1*.6,y1-.012,c.z,0xfff6e0,1.6);
    if(breit){/* Rollenbahn quer in der Türe, zwei Reihen LD3-Container dahinter */for(let k=0;k<Math.round(c.b/.16);k++)B.box(w0*1.7,.03,.045,.1,y0+.015,c.z-c.b/2+.08+k*.16,0xaab0b6,1,li);
      for(const[x,z]of[[-w0*.52,c.z-c.b*.29],[-w0*.52,c.z+c.b*.29]]){const cw=w0*.92,cd=Math.min(1.5,c.b*.55),ch=Math.min(1.58,h-.1);B.box(cw,ch,cd,x,y0+.05+ch/2,z,0xb9bfc5,1,li);for(const u of[-.49,0,.49])B.box(cw+.02,.045,.05,x,y0+.05+ch*.5,z+u*cd,0x878e95,1,li);for(const v of[.02,.98])B.box(cw+.03,.06,cd+.02,x,y0+.05+ch*v,z,0x8b9299,1,li);B.box(.012,ch*.8,cd*.86,x+cw/2+.008,y0+.05+ch*.48,z,0x2f5f9a,1,li);B.box(.014,.12,cd*.5,x+cw/2+.012,y0+.05+ch*.7,z,0xe8ebee,1,li);}}
    else{let s=i*17+5;const r=()=>(s=(s*16807)%2147483647)/2147483647,C=[0x23262b,0x27406e,0x6e1f28,0x3d5a45,0x55585e,0x1f3b3a,0x7a5a36];const n=Math.max(2,Math.floor(l/.42));for(let k=0;k<n;k++)for(let e=0;e<3;e++){if(e===2&&r()<.45)continue;const a=.5+r()*.12,b=.22+r()*.06,d=.33+r()*.05;B.box(a,b,d,-w0*.35+(r()-.5)*.12-e*.03,y0+.13+e*.27,za+.25+k*(l-.5)/Math.max(1,n-1),C[(r()*C.length)|0],1.15,li);}for(let k=0;k<=8;k++)B.box(.012,h*.8,.014,.12,y0+h*.4,za+.1+k*(l-.2)/8,0xc9b46a,1,li);for(let k=0;k<4;k++)B.box(.012,.014,l-.2,.12,y0+.12+k*.24,zm,0xc9b46a,1,li);}
  });G.add(new THREE.Mesh(B.fertig(),new THREE.MeshBasicMaterial({vertexColors:true})));return G;}
