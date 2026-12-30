// Kabinenfenster mit Tiefe (17.1, Punkt 100). Vorher: schwarze Flecken mit sichtbaren Ecken oder gezackten Rändern.
// Jedes Fenster ist jetzt ein eigenes, sauber gerundetes Stück auf der Rumpfwölbung: Rahmen, Gummidichtung, Scheibe. Dahinter rechnet der Shader je Bildpunkt,
// was man durch das Fenster sähe: innere Verkleidung, Blende (zum Teil heruntergezogen), Sitzlehnen, Fluggäste, Kabinendecke mit Licht und die Fenster gegenüber.
// Lage und Grösse kommen aus den bisherigen Fenstern: Löcher der FlightGear-Modelle (userData.fw=1) oder Streifen aus cabinGlass (userData.fw={…}).
import * as THREE from 'three';
import {LEUTE} from './insassen.js';
const V=THREE.Vector3,SEG=28;
let MAT=null;
function stoff(){// ein Stoff je Flugzeug (das Kabinenlicht wird einzeln geregelt)
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.06,metalness:0,envMapIntensity:0.85,emissive:new THREE.Color(1,0.80,0.56),emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4});
  m.name='kabFenster';m.onBeforeCompile=sh=>{sh.uniforms.kfLeute=LEUTE;// Fluggäste abschaltbar (17.5)
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aQ;attribute vec4 aS;attribute vec3 aU;varying vec2 vQ;flat varying vec4 vS;varying vec3 vU;').replace('#include <fog_vertex>','#include <fog_vertex>\nvQ=aQ;vS=aS;vU=normalMatrix*aU;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vQ;flat varying vec4 vS;varying vec3 vU;uniform float kfLeute;
float kfZ(float n){return fract(sin(n*78.233+11.7)*43758.5453);}
float kfD(vec2 q,vec2 r,float p){q=abs(q)/r;return pow(pow(q.x,p)+pow(q.y,p),1.0/p);}
float kfK(vec2 q,vec2 r,float rd){vec2 d=abs(q)-r+rd;return length(max(d,0.0))+min(max(d.x,d.y),0.0)-rd;}
float kfRauh=0.06,kfLicht=0.0,kfGlas=0.0;`).replace('#include <color_fragment>',`#include <color_fragment>
{ vec2 R=vS.xy;float sd=vS.z,mr=min(R.x,R.y),e=(1.0-kfD(vQ,R,3.4))*mr,px=max(1e-5,max(fwidth(vQ.x),fwidth(vQ.y)));
  vec3 N=normalize(vNormal),U=normalize(vU-N*dot(vU,N)),T=cross(U,N),V=normalize(vViewPosition);
  // Blickrichtung ins Innere: x längs, y hoch, z Tiefe
  vec3 D=vec3(-dot(V,T),-dot(V,U),max(0.12,dot(V,N)));vec2 st=D.xy/D.z;
  vec3 rahmen=vec3(0.60,0.62,0.645),gummi=vec3(0.028,0.029,0.031),c;float licht=1.0;
  float fein=1.0-smoothstep(0.010,0.035,px);
  // Kabine: Rückwand mit den Fenstern gegenüber, Decke mit Lichtband
  float priv=vS.w<0.0?1.0:0.0,tief=abs(vS.w);vec2 pw=vQ+st*tief;float ob=abs(fract(pw.x/0.533)-0.5)*0.533,fg=1.0-smoothstep(-0.02,0.02,kfK(vec2(ob,pw.y),vec2(0.11,0.16),0.08));
  c=mix(vec3(0.060,0.058,0.055),vec3(0.55,0.60,0.66),fg*0.75);licht=mix(0.55,0.10,fg);
  float decke=smoothstep(0.55,0.75,pw.y);c=mix(c,vec3(0.20,0.19,0.175),decke);licht=mix(licht,1.25,decke);float boden=smoothstep(-0.45,-0.7,pw.y);c=mix(c,vec3(0.02,0.022,0.03),boden);licht=mix(licht,0.12,boden);
  // Sitzreihe am Fenster: Lehnen alle 81 cm, Kopfstütze, bei zwei von drei Plätzen ein Fluggast
  vec2 ps=vQ+st*0.42;float ab=mix(0.81,1.22,priv);float lz=ps.x+sd*ab,k=floor(lz/ab),lx=(fract(lz/ab)-0.5)*ab;float zs=kfZ(k+floor(sd*97.0));
  float lehne=1.0-smoothstep(-0.012,0.012,kfK(vec2(lx+0.20,ps.y+0.33),vec2(0.062,0.44),0.05)),stz=1.0-smoothstep(-0.01,0.01,kfK(vec2(lx+0.20,ps.y-0.03),vec2(0.068,0.075),0.04));
  float kopf=zs<0.66*kfLeute?1.0-smoothstep(-0.012,0.012,length(vec2((lx+0.065)*1.12,ps.y+0.025+zs*0.05))-0.098):0.0,rumpf=zs<0.66*kfLeute?1.0-smoothstep(-0.02,0.02,kfK(vec2(lx+0.04,ps.y+0.42),vec2(0.13,0.27),0.10)):0.0;
  vec3 kleid=mix(vec3(0.09,0.12,0.20),mix(vec3(0.30,0.28,0.26),vec3(0.24,0.07,0.06),step(0.5,kfZ(k*3.1))),step(0.35,kfZ(k*1.7)));
  c=mix(c,mix(vec3(0.030,0.045,0.095),vec3(0.36,0.27,0.18),priv),lehne);licht=mix(licht,0.35,lehne);c=mix(c,vec3(0.30,0.30,0.31),stz*0.8);
  c=mix(c,kleid*0.7,rumpf);c=mix(c,mix(vec3(0.33,0.21,0.15),vec3(0.055,0.036,0.026),smoothstep(-0.02,0.045,ps.y+0.02+zs*0.05-lx*0.35)),kopf);licht=mix(licht,0.55,max(kopf,rumpf));
  // innere Verkleidung (9 cm hinter der Scheibe) und Blende davor
  vec2 pi=vQ+st*0.09;float inn=kfK(pi,R*vec2(0.94,0.92),mr*0.72);float wand=smoothstep(-0.006,0.006,inn);c=mix(c,vec3(0.50,0.49,0.465)*(0.55+0.45*smoothstep(0.05,0.0,inn)),wand);licht=mix(licht,0.75,wand);
  float zu=kfZ(sd*13.7+3.0),bl=zu<0.42?0.0:zu<0.72?0.12+0.35*kfZ(sd*5.1):zu<0.86?0.62:1.05;vec2 pb=vQ+st*0.055;float un=R.y-bl*2.0*R.y,blende=bl>0.0?smoothstep(-0.004,0.004,pb.y-un)*(1.0-wand):0.0;
  c=mix(c,vec3(0.56,0.55,0.525)*(0.93+0.07*sin(pb.y*320.0)*fein)*(1.0-0.45*(1.0-smoothstep(0.0,0.012,pb.y-un))),blende);licht=mix(licht,0.30,blende);
  // von weitem nur der Mittelwert – sonst flimmert es
  vec3 mw=mix(vec3(0.075,0.074,0.074),vec3(0.40,0.395,0.38),clamp(bl,0.0,1.0)*0.85);c=mix(mw,c,fein);licht=mix(mix(0.62,0.32,clamp(bl,0.0,1.0)),licht,fein);
  c*=vec3(0.50,0.52,0.53);/* getöntes Glas, zwei Scheiben */
  c*=0.55+0.45*smoothstep(0.0,0.05,e);
  float g=smoothstep(0.009-px*0.5,0.009+px*0.5,e),q=smoothstep(-px*0.5,px*0.5,e);
  // Rahmen: leichte Fase, unten heller als oben
  vec3 ra=rahmen*(0.86+0.20*smoothstep(-0.013,-0.002,e))*(1.0-0.10*vQ.y/R.y);
  ra=mix(ra,gummi*1.3,priv);diffuseColor.rgb=mix(mix(ra,gummi,q),c,g);kfRauh=mix(mix(0.38,0.75,q),0.045,g);kfLicht=licht*g;kfGlas=g;}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=kfRauh;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=kfLicht;');};
  m.customProgramCacheKey=()=>'kabFenster';return m;}
// Löcher der Vorlage: zusammenhängende Teile → Mitte, Normale, Breite, Höhe
function ausNetz(g){const p=g.attributes.position,n=g.attributes.normal,ix=g.index?g.index.array:null,N=ix?ix.length:p.count,id=new Map(),of=new Int32Array(p.count),q=v=>Math.round(p.getX(v)*500)+','+Math.round(p.getY(v)*500)+','+Math.round(p.getZ(v)*500);
  for(let v=0;v<p.count;v++){const k=q(v);let a=id.get(k);if(a===undefined)id.set(k,a=v);of[v]=a;}const par=Int32Array.from(of),f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a];}return a;};
  for(let t=0;t<N;t+=3){const a=f(of[ix?ix[t]:t]);for(let e=1;e<3;e++){const b=f(of[ix?ix[t+e]:t+e]);if(b!==a)par[b]=a;}}
  const K=new Map();for(let t=0;t<N;t++){const v=ix?ix[t]:t,k=f(of[v]);let c=K.get(k);if(!c)K.set(k,c=[]);c.push(v);}
  // Stücke desselben Fensters zusammenlegen (in der Vorlage der L-320 sind einzelne Scheiben geteilt)
  {const Q=[...K.entries()].map(([k,L])=>{let x=0,y=0,z=0;for(const v of L){x+=p.getX(v);y+=p.getY(v);z+=p.getZ(v);}return[k,x/L.length,y/L.length,z/L.length];});for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){const a=Q[i],b=Q[j];if(a[0]<0||b[0]<0||Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3])>.24)continue;K.get(a[0]).push(...K.get(b[0]));K.delete(b[0]);b[0]=-1;}}
  const W=[];for(const L of K.values()){const lo=new V(1e9,1e9,1e9),hi=new V(-1e9,-1e9,-1e9),nn=new V(),a=new V();for(const v of L){a.fromBufferAttribute(p,v);lo.min(a);hi.max(a);nn.add(a.fromBufferAttribute(n,v));}
    nn.normalize();const c=lo.clone().add(hi).multiplyScalar(.5);if(nn.x*c.x<0)nn.negate();const w=hi.z-lo.z,h=Math.hypot(hi.x-lo.x,hi.y-lo.y);if(w<.12||h<.15||w>.8||h>.8)continue;
    // Mitte auf die Haut heben: der Kasten liegt bei gewölbtem Rumpf etwas innerhalb
    let m=-1e9;for(const v of L)m=Math.max(m,a.fromBufferAttribute(p,v).sub(c).dot(nn));W.push({c:c.addScaledVector(nn,Math.min(.03,m)*.6),n:nn,w,h});}
  const med=k=>W.map(q=>q[k]).sort((a,b)=>a-b)[W.length>>1],mw=med('w'),mh=med('h');const R=W.filter(q=>q.w>mw*.7&&q.h>mh*.7);
  // Richtung aus den Nachbarn (Mittelwert der mittleren): einzelne Scheiben der Vorlage stehen schief
  const m3=(L,k)=>L.map(q=>q.n[k]).sort((a,b)=>a-b)[L.length>>1];const NN=R.map(q=>{const L=R.filter(o=>o.c.x*q.c.x>0&&Math.abs(o.c.z-q.c.z)<1.7&&Math.abs(o.c.y-q.c.y)<.5);return L.length<3?q.n:new V(m3(L,'x'),m3(L,'y'),m3(L,'z')).normalize();});R.forEach((q,i)=>{q.n=NN[i];if(q.w<mw*.93)q.w=mw;if(q.h<mh*.93)q.h=mh;});return R;/* kleine Reste (Türfenster der Vorlage) weg */}
function ausStreifen(g,s){const p=g.attributes.position,NN=s.NP+1,W=[],P=(u,v)=>{const j=Math.min(s.NT-1e-4,Math.max(0,u*s.NT)),i=v*s.NP,j0=j|0,i0=Math.min(s.NP-1,i|0),fj=j-j0,fi=i-i0,q=(a,b)=>new V().fromBufferAttribute(p,a*NN+b);return q(j0,i0).lerp(q(j0,i0+1),fi).lerp(q(j0+1,i0).lerp(q(j0+1,i0+1),fi),fj);};
  for(const x of s.xs){const u=(x/s.L-s.ta)/(s.tb-s.ta),c=P(u,.5),t=P(Math.min(1,u+.004),.5).sub(P(Math.max(0,u-.004),.5)),h=P(u,.6).sub(P(u,.4));if(h.y<0)h.negate();const n=new V().crossVectors(h,t).normalize();if(n.x*c.x<0)n.negate();W.push({c:c.addScaledVector(n,-(s.hub||.015)),n,w:s.ww,h:s.wh});}return W;}
// Rumpf der L-320/L-321: Die Vorlage hat um jedes Fenster geknickte Normalen (dunkle Zacken unter den Fenstern). Im geraden Rumpf kommen sie hier aus der Ellipse des Querschnitts.
export function hautNormalen(geos,R){const G=geos.filter(g=>!g.userData.kn);if(!G.length)return;const B=new Map(),a=new V();for(const g of geos){const p=g.attributes.position;for(let v=0;v<p.count;v++){const x=Math.abs(p.getX(v)),y=p.getY(v),k=Math.round(p.getZ(v));if(x>R*1.12||y>R*1.3||y<-R*1.3)continue;let b=B.get(k);if(!b)B.set(k,b={rx:0,yo:-9});b.rx=Math.max(b.rx,x);if(x<.35)b.yo=Math.max(b.yo,y);}}
  const K=[...B.keys()].sort((x,y)=>x-y),mitte=K.map(k=>B.get(k)).filter(b=>b.rx>R*.93&&b.yo>0),med=f=>{const L=mitte.map(f).sort((x,y)=>x-y);return L[L.length>>1];};if(mitte.length<6)return;const RX=med(b=>b.rx),YO=med(b=>b.yo);let ys=0,n=0;/* Höhe der breitesten Stelle */for(const g of geos){const p=g.attributes.position;for(let v=0;v<p.count;v++)if(Math.abs(Math.abs(p.getX(v))-RX)<.012){ys+=p.getY(v);n++;}}const Y0=n?ys/n:0,RY=YO-Y0;
  /* 17.15 (156): nur dort, wo der Rumpf wirklich gerade ist – am Übergang zu Bug und Heck sprangen die Normalen stückweise um (helle Zacken hinter der vorderen Türe) */const rm=k=>{let m=0;for(let d=-1;d<=1;d++){const b=B.get(k+d);if(b)m=Math.max(m,b.rx);}return m;},kw=K.map(k=>{let m=1;for(let d=-2;d<=2;d++){const x=rm(k+d);if(x>RX*.5)m=Math.min(m,Math.max(0,(x/RX-.98)/.012));}return m;}),zw=z=>{const f=Math.floor(z),i=K.indexOf(f),j=K.indexOf(f+1);return i<0||j<0?0:kw[i]+(kw[j]-kw[i])*(z-f);};
  for(const g of G){g.userData.kn=1;const p=g.attributes.position,q=g.attributes.normal;for(let v=0;v<p.count;v++){const x=p.getX(v),y=p.getY(v)-Y0,F=x*x/(RX*RX)+y*y/(RY*RY);if(Math.abs(x)<RX*.72||Math.abs(F-1)>.05)continue;a.set(x/(RX*RX),y/(RY*RY),0).normalize();const d=a.x*q.getX(v)+a.y*q.getY(v)+a.z*q.getZ(v);if(d<.88)continue;const t=Math.min(1,(1-Math.abs(F-1)/.05)*3)*zw(p.getZ(v));if(t<=0)continue;q.setXYZ(v,a.x*t+q.getX(v)*(1-t),a.y*t+q.getY(v)*(1-t),a.z*t+q.getZ(v)*(1-t));}q.needsUpdate=true;}}
// Haut unter einem Fenster: Abstand der Haut zur Fensterebene an einer Stelle (Strahl entlang der Normalen)
function hautSuche(geos){const B=new Map(),T=[];for(const g of geos){const p=g.attributes.position.array,ix=g.index?g.index.array:null,n=ix?ix.length:p.length/3;for(let t=0;t<n;t+=3){const v=[0,1,2].map(e=>(ix?ix[t+e]:t+e)*3),z=v.map(k=>p[k+2]),x=(p[v[0]]+p[v[1]]+p[v[2]])/3;const id=T.length;T.push([p,...v]);const z0=Math.floor(Math.min(...z)*2),z1=Math.floor(Math.max(...z)*2);if(z1-z0>40)continue;for(let k=z0;k<=z1;k++){const s=k+(x>0?'r':'l');let b=B.get(s);if(!b)B.set(s,b=[]);b.push(id);}}}
  const A=new V(),e1=new V(),e2=new V(),h=new V(),q=new V(),o=new V();return(px,n)=>{let best=null;for(const id of B.get(Math.floor(px.z*2)+(px.x>0?'r':'l'))||[]){const[p,a,b,c]=T[id];A.set(p[a],p[a+1],p[a+2]);e1.set(p[b],p[b+1],p[b+2]).sub(A);e2.set(p[c],p[c+1],p[c+2]).sub(A);h.crossVectors(n,e2);const d=e1.dot(h);if(Math.abs(d)<1e-10)continue;o.copy(px).sub(A);const u=o.dot(h)/d;if(u<-1e-4||u>1.0001)continue;q.crossVectors(o,e1);const w=n.dot(q)/d;if(w<-1e-4||u+w>1.0001)continue;const t=e2.dot(q)/d;if(Math.abs(t)<.25&&(best===null||t>best))best=t;}return best;};}
const GEO=new Map();
// body: Rumpf, key: Zwischenspeicher, o: {tief: Kabinenbreite, k: Verkleinerung der Öffnung}
export function kabFenster(body,parts,key,o={}){const alt=body.children.filter(m=>m.isMesh&&m.userData.fw);if(!alt.length)return 0;let g=GEO.get(key);
  if(!g){const such=o.haut&&o.haut.length?hautSuche(o.haut):null,W=[];for(const m of alt){m.updateMatrix();const q=m.geometry,L=m.userData.fw===1?ausNetz(q):ausStreifen(q,m.userData.fw);for(const w of L){w.c.applyMatrix4(m.matrix);W.push(w);}}
    const P=[],N=[],Q=[],S=[],U=[],I=[];let nr=0;for(const w of W){const n=w.n,t=new V(0,0,1).addScaledVector(n,-n.z).normalize(),u=new V().crossVectors(t,n);if(u.y<0)u.negate();const hw=w.w/2*(o.k||1),hh=w.h/2*(o.k||1),r=Math.max(1.2,o.r||2),b0=P.length/3,rd=(Math.sin(++nr*91.17)*43758.5453)%1,sd=rd<0?rd+1:rd,tief=(o.tief||3.4)*(o.privat?-1:1);
      let hub=.012;if(such){/* so weit heben, dass Rahmen und Dichtung überall knapp über der Haut liegen */let m=null;const pt=new V();for(let i=0;i<12;i++){const w0=i/12*2*Math.PI,ca=Math.cos(w0),sa=Math.sin(w0),l=Math.pow(Math.pow(Math.abs(ca),3.4)+Math.pow(Math.abs(sa),3.4),-1/3.4),a=(hw+.02)*ca*l,b=(hh+.02)*sa*l,d=such(pt.copy(w.c).addScaledVector(t,a).addScaledVector(u,b),n);if(d!=null)m=Math.max(m??-1,d+b*b/(2*r));}if(m!=null)hub=Math.max(-.05,Math.min(.09,m))+.005;}
      const put=(a,b)=>{const s=-b*b/(2*r)+hub,x=w.c.x+t.x*a+u.x*b+n.x*s,y=w.c.y+t.y*a+u.y*b+n.y*s,z=w.c.z+t.z*a+u.z*b+n.z*s,nb=new V().copy(n).addScaledVector(u,b/r).normalize();P.push(x,y,z);N.push(nb.x,nb.y,nb.z);Q.push(a,b);S.push(hw,hh,sd,tief);U.push(u.x,u.y,u.z);};
      put(0,0);const mr=Math.min(hw,hh),RI=[.55,1-.012/mr,1+.013/mr];for(const f of RI)for(let i=0;i<SEG;i++){const a=i/SEG*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),l=Math.pow(Math.pow(Math.abs(ca),3.4)+Math.pow(Math.abs(sa),3.4),-1/3.4);put(hw*ca*l*f,hh*sa*l*f);}
      const dreh=new V().crossVectors(t,u).dot(n)>0,tri=(a,b,c)=>dreh?I.push(b0+a,b0+b,b0+c):I.push(b0+a,b0+c,b0+b);
      for(let i=0;i<SEG;i++){const j=(i+1)%SEG;tri(0,1+i,1+j);for(let q=0;q<2;q++){const a=1+q*SEG;tri(a+i,a+SEG+i,a+SEG+j);tri(a+i,a+SEG+j,a+j);}}}
    g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aQ',new THREE.Float32BufferAttribute(Q,2));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,4));g.setAttribute('aU',new THREE.Float32BufferAttribute(U,3));g.setIndex(I);g.computeBoundingSphere();g.userData.n=W.length;GEO.set(key,g);}
  for(const m of alt){body.remove(m);const i=(parts.cabin||[]).indexOf(m.material);if(i>=0)parts.cabin.splice(i,1);}
  const mt=stoff();if(o.privat)mt.name='kabFensterP';const m=new THREE.Mesh(g,mt);m.name='kabFenster';m.castShadow=false;m.receiveShadow=true;m.renderOrder=1;body.add(m);(parts.cabin=parts.cabin||[]).push(mt);return g.userData.n;}
