// 17.4: Blitze. Vorher ein gleichmässig dicker Schlauch ohne Äste. Jetzt ein verästelter Kanal (Mittelpunkt-Verschiebung), der aus der Wolkenbasis wächst,
// aufleuchtet, zwei- bis viermal nachflackert und verglüht. Bänder statt Schläuche: in der Ferne nie dünner als gut ein Bildpunkt, darum ein weicher Hof.
import * as THREE from 'three';
const MAT=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,uniforms:{uI:{value:0},uG:{value:1},uH:{value:720},uA:{value:1.6},uD:{value:9000}},
  vertexShader:`attribute vec3 aD;attribute vec4 aB;uniform float uH,uA;varying float vS,vT,vB,vF;varying float vW;
void main(){vec4 a=projectionMatrix*viewMatrix*vec4(position,1.0),b=projectionMatrix*viewMatrix*vec4(position+aD,1.0);vec2 r=vec2(uA,1.0),d=(b.xy/b.w-a.xy/a.w)*r;d=length(d)>1e-6?normalize(d):vec2(0.0,1.0);
 float px=aB.x*projectionMatrix[1][1]*0.5*uH/max(a.w,1.0),hof=max(px*9.0,7.0);vW=max(px,1.15)/hof;a.xy+=vec2(-d.y,d.x)/r*aB.y*hof*2.0/uH*a.w;vS=aB.y;vT=aB.z;vB=aB.w;vF=a.w;gl_Position=a;}`,
  fragmentShader:`uniform float uI,uG,uD;varying float vS,vT,vB,vF;varying float vW;
void main(){if(vT>uG)discard;float s=abs(vS),k=smoothstep(vW,vW*0.35,s),h=exp(-s*s*7.0)*(1.0-s);float spitze=uG<1.0?1.0+3.0*smoothstep(0.08,0.0,uG-vT):1.0;
 float oben=pow(smoothstep(0.0,0.30,vT),4.0),d=exp(-vF/uD);/* oben verliert er sich in der Wolke */gl_FragColor=vec4((vec3(0.80,0.88,1.0)*k*16.0*vB+vec3(0.42,0.50,1.0)*h*0.85)*vB*uI*spitze*oben*d,1.0);}`});
/* Schein: Regen und Wolke rund um den Kanal leuchten auf */
const HOF=u=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{uI:u.uI,uD:u.uD,uM:{value:new THREE.Vector3()}},
  vertexShader:`uniform vec3 uM;varying vec2 vP;varying float vD;void main(){vP=position.xy;vec4 c=viewMatrix*vec4(uM,1.0);vD=-c.z;c.xy+=position.xy*vec2(2300.0,1150.0);gl_Position=projectionMatrix*c;}`,
  fragmentShader:`uniform float uI,uD;varying vec2 vP;varying float vD;void main(){float r=dot(vP,vP);if(r>1.0)discard;float g=exp(-r*5.0)*(1.0-r)+0.9*exp(-r*46.0);gl_FragColor=vec4(vec3(0.50,0.58,0.95)*g*0.60*uI*exp(-vD/(uD*0.8))*smoothstep(150.0,900.0,vD),1.0);}`});
let M=null,HM=null,HG=null;
/* Kanal von a nach b als gezackte Linie; grob = Auslenkung im Verhältnis zur Länge */
function kanal(a,b,stufen,grob,rnd){let P=[a,b],w=a.distanceTo(b)*grob;for(let s=0;s<stufen;s++){const Q=[P[0]];for(let i=1;i<P.length;i++){const m=P[i-1].clone().lerp(P[i],.5+(rnd()-.5)*.24);m.x+=(rnd()-.5)*w;m.z+=(rnd()-.5)*w;m.y+=(rnd()-.5)*w*.35;Q.push(m,P[i]);}P=Q;w*=.55;}return P;}
export function neuerBlitz(scene,o){const {x,z,gy,top,rnd=Math.random}=o,pos=[],dir=[],b=[],ix=[],H=top-gy;
  const band=(P,w0,w1,t0,t1,h0,h1)=>{const n0=pos.length/3,n=P.length;for(let i=0;i<n;i++){const f=i/(n-1),A=P[Math.max(0,i-1)],B=P[Math.min(n-1,i+1)],d=B.clone().sub(A).normalize(),w=w0+(w1-w0)*f,t=t0+(t1-t0)*f,h=h0+(h1-h0)*f;for(const s of[-1,1]){pos.push(P[i].x,P[i].y,P[i].z);dir.push(d.x,d.y,d.z);b.push(w,s,t,h);}if(i<n-1){const k=n0+i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}}};
  const oben=new THREE.Vector3(x+(rnd()-.5)*H*.55,top,z+(rnd()-.5)*H*.55),fuss=new THREE.Vector3(x,gy,z),K=kanal(oben,fuss,6,.20,rnd),n=K.length;band(K,2.6,2.2,0,1,1,1);
  const ast=(A,t,len,w,h,tief)=>{const e=A.clone(),a=rnd()*6.283,q=.45+rnd()*.75;e.x+=Math.cos(a)*len*q;e.z+=Math.sin(a)*len*q;e.y-=len*(.55+rnd()*.75);const P=kanal(A,e,tief?4:5,.24,rnd),t1=Math.min(.99,t+len/H*.9);band(P,w,w*.35,t,t1,h,h*.10);
    if(tief<1)for(let k=0,m=1+Math.floor(rnd()*3);k<m;k++){const i=3+Math.floor(rnd()*(P.length-6)),f=i/P.length;ast(P[i],t+(t1-t)*f,len*(.25+rnd()*.3),w*.55,h*(1-f)*.7,tief+1);}};
  for(let k=0,m=5+Math.floor(rnd()*5);k<m;k++){const i=Math.floor(n*(.14+.52*rnd())),f=i/n;ast(K[i],f,H*(.16+rnd()*.34)*(1.1-f*.6),1.2,.24+rnd()*.26,0);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(dir,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(b,4));g.setIndex(ix);
  if(!M){M=MAT();HM=HOF(M.uniforms);HG=new THREE.PlaneGeometry(2,2);}HM.uniforms.uM.value.set(x+(oben.x-x)*.7,gy+H*.72,z+(oben.z-z)*.7);const hof=new THREE.Mesh(HG,HM);hof.frustumCulled=false;hof.renderOrder=6.9;hof.userData.noAO=1;scene.add(hof);const m=new THREE.Mesh(g,M);m.frustumCulled=false;m.renderOrder=7;m.userData.noAO=1;scene.add(m);
  const st=[];let t=.075;for(let k=0,q=2+Math.floor(rnd()*3);k<q;k++){st.push([t,k?.45+rnd()*.4:1]);t+=.055+rnd()*.085;}
  const B={m,hof,t:0,ende:t+.35,schlag:st,tick(dt,hoehe,asp){B.t+=dt;const U=M.uniforms;U.uH.value=hoehe||720;U.uA.value=asp||1.6;let I=B.t<.075?.10:0;for(const [a,k] of st)if(B.t>=a)I=Math.max(I*Math.exp(-0),k*Math.exp(-(B.t-a)*(B.t-a<.03?0:17)));U.uI.value=I;U.uG.value=Math.min(1,B.t/.07);m.visible=hof.visible=I>.012;return B.t<B.ende;},weg(){scene.remove(m,hof);g.dispose();}};return B;}
