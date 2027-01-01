// Rollwege aus OpenStreetMap sichtbar machen: Belag, Vorfelder, gelbe Mittellinien, Haltemarkierungen,
// Rollweg-Befeuerung (Zürich grüne Mittellinienlichter, sonst blaue Randlichter), Stoppbalken und Pistenschilder.
// Kleine Flugplätze (oft Graspisten) bekommen nur das Netz für die Wegsuche, keinen Belag.
import {belag} from './belag.js';
import * as THREE from 'three';
import {taxiNet,standsFor} from './taxinet.js';
import {TAXIWAYS} from './taxiways.js';
import {toLocal,FINE,CF,CELL,HALF} from './worldgen.js';
import {inOrtho} from './ortho.js';
import {LOWMEM,einmal} from './device.js';
// Belag (Piste, Rollweg, Vorfeld): wird nach dem Gelände gezeichnet und schreibt keine Tiefe. So schneidet der nach vorn gezogene Belag
// (polygonOffset gegen Flimmern) nicht mehr die unteren Teile der Räder ab – vorher steckten die Räder scheinbar halb im Boden.
// 17.4 (Punkt 106): Seit 17.0 wird das eigene Flugzeug zuerst gezeichnet (main.js «vorne»), der Belag also danach. Der Versatz nach Neigung (polygonOffsetFactor) wächst mit grober Auflösung –
// am Handy schob er die Piste aus 22 m rund 15 cm über die Räder. Darum hier nur noch der feste Teil (Units): unter 1 mm in der Nähe, mehrere Meter in der Ferne.
export function pave(m,order,riss=true){m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-120;m.userData.pave=order;return belag(m,riss);}
// 17.21 (Punkt 178): gemalte Linien werden in der Ferne nie schmaler als 0,8 Bildpunkte, dafür durchsichtiger – vorher zerfielen sie zu Punktreihen. aB = Abstand des Eckpunkts von der Linienmitte (x, z)
const LB={uVH:{value:new THREE.Vector2(1600,900)}};
export function schmal(m,ex=.7){const alt=m.onBeforeCompile,k=m.customProgramCacheKey();m.transparent=true;m.onBeforeCompile=(sh,r)=>{alt(sh,r);sh.uniforms.uVH=LB.uVH;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aB;varying float vLi;uniform vec2 uVH;').replace('#include <project_vertex>',`#include <project_vertex>
vLi=1.0;if(dot(aB,aB)>0.0&&gl_Position.w>0.0){vec3 mi=position-vec3(aB.x,0.0,aB.y);mat4 mv=projectionMatrix*modelViewMatrix;vec4 c=mv*vec4(mi,1.0);if(c.w>0.0){vec2 o2=(gl_Position.xy/gl_Position.w-c.xy/c.w)*uVH*0.5;vec4 c2=mv*vec4(mi+normalize(vec3(-aB.y,0.0,aB.x))*min(2.0,c.w*0.05),1.0);vec2 rl=(c2.xy/c2.w-c.xy/c.w)*uVH*0.5;float lr=length(rl),l=lr>0.001?abs(o2.x*rl.y-o2.y*rl.x)/lr:length(o2);/* 17.27: quer zur Linie gemessen, schräg gesehene Linien zerfielen sonst in Striche */if(l<0.8){float k=min(0.8/max(l,0.01),16.0);gl_Position=mv*vec4(mi+vec3(aB.x,0.0,aB.y)*k,1.0);vLi=max(pow(1.0/k,${ex.toFixed(2)}),0.12);}${ex>1?'vLi=smoothstep(0.9,2.4,l);/* schwarzer Rand nur, wo er mindestens einen Bildpunkt breit ist – ohne Kantenglättung sah man sonst Striche */':''}}}`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLi;').replace('#include <opaque_fragment>','diffuseColor.a*=vLi;\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>k+'|'+ex+'|linie';return m;}
const linienBild=r=>{const t=r.getRenderTarget();if(t)LB.uVH.value.set(t.width,t.height);else r.getDrawingBufferSize(LB.uVH.value);};
const BIG=new Set(['LSZH','LSGG','LFSB']);
function canvasT(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}t.anisotropy=4;if(LOWMEM)t.onUpdate=()=>{c.width=c.height=1;};/* 16.34: Handy – das Bild liegt danach auf der Grafikkarte */return einmal(t);}
function rnd(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}
// 17.35: konvexe Fläche an den Dreiecken des Geländenetzes zerschneiden – der Belag liegt dann überall gleich hoch über dem Boden.
// Vorher spannten sich bis 30 m grosse Platten über Kuppen, und das Gras stiess durch (Payerne, Buochs, Meiringen)
function anGelaende(P,B,y){const C=FINE.T?CF:CELL;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;const Q=P.map(([x,z])=>{const u=(x+HALF)/C,v=(z+HALF)/C;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);return[u,v];});
  const ab=(L,f)=>{const o=[];for(let i=0,j=L.length-1;i<L.length;j=i++){const a=L[j],b=L[i],p=f(a),q=f(b);if(p>=0!==q>=0){const t=p/(p-q);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}if(q>=0)o.push(b);}return o;};
  for(let i=Math.floor(u0);i<u1;i++){const S1=ab(ab(Q,q=>q[0]-i),q=>i+1-q[0]);if(S1.length<3)continue;for(let j=Math.floor(v0);j<v1;j++){const S2=ab(ab(S1,q=>q[1]-j),q=>j+1-q[1]);if(S2.length<3)continue;
    for(const h of[1,-1]){const L=ab(S2,q=>h*(i+j+1-q[0]-q[1]));if(L.length<3)continue;let F=0;for(let k=1;k<L.length-1;k++)F+=(L[k][1]-L[0][1])*(L[k+1][0]-L[0][0])-(L[k][0]-L[0][0])*(L[k+1][1]-L[0][1]);if(Math.abs(F)*C*C<.02)continue;if(F<0)L.reverse();
      const V=L.map(q=>{const x=q[0]*C-HALF,z=q[1]*C-HALF;return B.v(x,y(x,z),z,10);});for(let k=1;k<V.length-1;k++)B.tri(V[0],V[k],V[k+1]);}}}}
// einfache Geometrie-Sammler (Position + Welt-UV)
function Buf(){const P=[],U=[],I=[],B=[];return{P,U,I,v(x,y,z,uS,bx=0,bz=0){P.push(x,y,z);B.push(bx,bz);U.push(x/(uS||10),z/(uS||10));return P.length/3-1;},
  tri(a,b,c){I.push(a,b,c);},quad(a,b,c,d){I.push(a,b,c,a,c,d);},
  mesh(mat){if(!I.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    g.setIndex(P.length/3>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));g.computeVertexNormals();g.computeBoundingSphere();
    if(mat.customProgramCacheKey().endsWith('|linie'))g.setAttribute('aB',new THREE.Float32BufferAttribute(B,2));const m=new THREE.Mesh(g,mat);if(g.attributes.aB)m.onBeforeRender=linienBild;m.receiveShadow=true;m.userData.baked=1;return m;}};}
export function buildOsmTaxi({S,AIRPORTS,grpOf,L,nightMats}){
  const out={nets:{},drawn:{}};
  const asphT=canvasT(128,128,(x,w,h)=>{x.fillStyle='#7c7f82';x.fillRect(0,0,w,h);const r=rnd(7);for(let i=0;i<2200;i++){const v=110+r()*40|0;x.fillStyle=`rgba(${v},${v},${v+2},0.35)`;x.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
    for(let i=0;i<6;i++){x.fillStyle=`rgba(30,30,30,${0.02+r()*0.04})`;x.beginPath();x.arc(r()*w,r()*h,6+r()*20,0,7);x.fill();}},true);
  const concT=canvasT(128,128,(x,w,h)=>{x.fillStyle='#a3a29d';x.fillRect(0,0,w,h);const r=rnd(11);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=150+(r()-0.5)*18|0;x.fillStyle=`rgb(${v},${v},${v-4})`;x.fillRect(i*64+1,j*64+1,62,62);}
    for(let i=0;i<1500;i++){const v=120+r()*60|0;x.fillStyle=`rgba(${v},${v},${v},0.25)`;x.fillRect(r()*w,r()*h,1,1);}
    for(let i=0;i<8;i++){x.fillStyle=`rgba(40,35,30,${0.04+r()*0.07})`;x.beginPath();x.arc(r()*w,r()*h,3+r()*10,0,7);x.fill();}},true);
  const mAsph=pave(new THREE.MeshStandardMaterial({map:asphT,color:0xb2b0aa,roughness:0.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-26}),-4);
  const mApron=pave(new THREE.MeshStandardMaterial({map:concT,color:0xd8d6d0,roughness:0.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-22}),-4.5,false);
  const mNeu=pave(new THREE.MeshStandardMaterial({map:canvasT(128,128,(x,w,h)=>{x.fillStyle='#b9b8b2';x.fillRect(0,0,w,h);const r=rnd(23);for(let i=0;i<900;i++){const v=165+r()*40|0;x.fillStyle=`rgba(${v},${v},${v-3},0.22)`;x.fillRect(r()*w,r()*h,2,2);}x.fillStyle='rgba(120,119,115,0.55)';x.fillRect(0,0,w,1);x.fillRect(0,0,1,h);},true),color:new THREE.Color(.88,.88,.86),roughness:0.9}),-4.6,false);
  const mYel=schmal(pave(new THREE.MeshStandardMaterial({color:0xe3b21c,roughness:0.6,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-34}),-2,false));
  const mRand=schmal(pave(new THREE.MeshStandardMaterial({color:0x202224,roughness:0.85,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-32}),-2.2,false),1.6),NUM=[];
  const mDark=new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:0.7,side:THREE.DoubleSide});
  // Schilder: Atlas mit allen Texten (rot «16-34» + schwarz/gelb «E11»)
  const signs=[];// {A,x,z,dx,dz,red,loc}
  const nets=[];
  for(const ic of Object.keys(TAXIWAYS)){const net=taxiNet(ic);if(!net||!net.edges.length)continue;out.nets[ic]=net;
    const A0=AIRPORTS.find(a=>a.icao===ic);if(!A0)continue;const small=net.rws.every(R=>R.small||R.wasSmall);nets.push({ic,net,A0,small});}
  // Abfrage: liegt ein Punkt auf Belag (Rollweg, Vorfeld, Piste)? – für das Verschieben von Gebäuden
  out.paved=(ic,x,z,mg,rm=20)=>{const net=out.nets[ic];if(!net)return false;mg=mg||0;
    if(net.rws.some(R=>{const l=toLocal(R,x,z);return Math.abs(l.across)<R.w/2+rm+mg&&Math.abs(l.along)<R.len/2+80;}))return true;
    for(const P of net.aprons){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}if(c)return true;}
    const {X,Z,edges,grid,C,key}=net;for(let gi=-1;gi<=1;gi++)for(let gj=-1;gj<=1;gj++){const L2=grid.get(key(Math.floor(x/C)+gi,Math.floor(z/C)+gj));if(L2)for(const k of L2){const e=edges[k],ax=X[e.a],az=Z[e.a],dx=X[e.b]-ax,dz=Z[e.b]-az;let t=((x-ax)*dx+(z-az)*dz)/(e.len*e.len);t=Math.max(0,Math.min(1,t));
      if(!e.rwy&&Math.hypot(ax+dx*t-x,az+dz*t-z)<(BIG.has(ic)?e.w:Math.min(e.w,18))/2+3+mg)return true;}}
    return false;};
  const sgnTxt=new Map();const cell=LOWMEM?[128,32]:[256,64];
  for(const {ic,net,A0,small} of nets){
    const zO=inOrtho(A0.x,A0.z),g=grpOf(A0),Y=(x,z,o)=>S.heightAt(x,z)+o,wOf=e=>BIG.has(ic)?e.w:Math.min(e.w,18);
    const onRwy=(x,z,m)=>net.rws.some(R=>{const l=toLocal(R,x,z);return Math.abs(l.across)<R.w/2+(m||0)&&Math.abs(l.along)<R.len/2+(m||0);});
    const {X,Z,edges,adj}=net;
    if(!small){
      // --- Belag (nicht mit Luftbild: dort zeigt das Bild die echten Flächen und Linien)
      if(zO)out.drawn[ic]=true;
      if(!zO){const B=Buf(),Ap=Buf(),pip2=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;},aufVf=(x,z)=>net.aprons.some(P=>pip2(P,x,z));// 16.30: auf dem Vorfeld kein Asphaltband über den Beton legen, nur die Linie
        for(const e of edges){if(e.rwy)continue;const ax=X[e.a],az=Z[e.a],dx=(X[e.b]-ax)/e.len,dz=(Z[e.b]-az)/e.len,nx=-dz,nz=dx,h=wOf(e)/2,n=Math.max(1,Math.ceil(e.len/12));let s0=-1;
          for(let k=0;k<=n;k++){const sm=e.len*(k+.5)/n,da=k<n&&!onRwy(ax+dx*sm,az+dz*sm,1)&&!aufVf(ax+dx*sm,az+dz*sm);if(da&&s0<0)s0=e.len*k/n;if(!da&&s0>=0){const s1=e.len*k/n,p=(q,w)=>[ax+dx*q+nx*w,az+dz*q+nz*w];anGelaende([p(s0,h),p(s1,h),p(s1,-h),p(s0,-h)],B,(x,z)=>Y(x,z,.12));s0=-1;}}}
        // runde Knoten (Kreuzungen, Kurven, Enden)
        for(let i=0;i<net.N;i++){if(!adj[i].length||onRwy(X[i],Z[i],2)||aufVf(X[i],Z[i]))continue;let h=0;for(const k of adj[i])if(!edges[k].rwy)h=Math.max(h,wOf(edges[k])/2);if(!h)continue;
          const P=[];for(let q=0;q<14;q++){const a=q/14*Math.PI*2;P.push([X[i]+Math.cos(a)*h,Z[i]+Math.sin(a)*h]);}anGelaende(P,B,(x,z)=>Y(x,z,.125));}
        // Vorfelder: Dreiecke, am Geländenetz zerschnitten
        for(const P0 of net.aprons){let P=P0.slice();if(P.length>3&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<0.5)P.pop();if(P.length<3)continue;
          const tri=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);
          for(const [i,j,k] of tri)anGelaende([P[i],P[j],P[k]],Ap,(x,z)=>Y(x,z,.1));}
        const m1=B.mesh(mAsph),m2=Ap.mesh(mApron);if(m1){m1.renderOrder=-4;g.add(m1);}if(m2){m2.renderOrder=-4.5;g.add(m2);}
      }
      if(zO&&edges.some(e=>e.neu)){// 17.27: Rollwege, die es im Luftbild noch nicht gibt: Betonband mit runden Knoten
        const B=Buf(),im=(x,z)=>!onRwy(x,z,1);
        for(const e of edges){if(!e.neu||e.rwy)continue;const ax=X[e.a],az=Z[e.a],dx=(X[e.b]-ax)/e.len,dz=(Z[e.b]-az)/e.len,h=wOf(e)/2,nx=-dz*h,nz=dx*h,n=Math.max(1,Math.ceil(e.len/8));const auf=P=>anGelaende(P,B,(x,z)=>Y(x,z,.11));for(let k=0;k<n;k++){const s=e.len*k/n,t=e.len*(k+1)/n,m=(s+t)/2,p=(q,w)=>[ax+dx*q+nx*w,az+dz*q+nz*w];if(im(ax+dx*m,az+dz*m))auf([p(s,1),p(t,1),p(t,-1),p(s,-1)]);}
          for(const q of[e.a,e.b]){if(!im(X[q],Z[q]))continue;const P=[];for(let j=0;j<16;j++){const w=j/16*Math.PI*2;P.push([X[q]+Math.cos(w)*h,Z[q]+Math.sin(w)*h]);}auf(P);}}
        const m=B.mesh(mNeu);if(m){m.renderOrder=-4.6;g.add(m);}}
      {// gelbe Mittellinien (nicht auf der Piste). 16.30: auch über dem Luftbild – dort sind die echten Linien nur unscharfe Flecken – mit schwarzem Rand wie auf hellem Beton
        const C=Buf(),D=Buf(),rand=BIG.has(ic)||zO;
        const band=(x0,z0,x1,z1,h0=.18)=>{const l=Math.hypot(x1-x0,z1-z0);if(l<.01)return;const nx=-(z1-z0)/l*h0,nz=(x1-x0)/l*h0;if(rand){const q=1.9;D.quad(D.v(x0+nx*q,Y(x0,z0,0.16),z0+nz*q,10,nx*q,nz*q),D.v(x1+nx*q,Y(x1,z1,0.16),z1+nz*q,10,nx*q,nz*q),D.v(x1-nx*q,Y(x1,z1,0.16),z1-nz*q,10,-nx*q,-nz*q),D.v(x0-nx*q,Y(x0,z0,0.16),z0-nz*q,10,-nx*q,-nz*q));}
          C.quad(C.v(x0+nx,Y(x0,z0,0.17),z0+nz,10,nx,nz),C.v(x1+nx,Y(x1,z1,0.17),z1+nz,10,nx,nz),C.v(x1-nx,Y(x1,z1,0.17),z1-nz,10,-nx,-nz),C.v(x0-nx,Y(x0,z0,0.17),z0-nz,10,-nx,-nz));};
        const zug=P=>{for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/8));for(let k=0;k<n;k++){const x0=a+(c-a)*k/n,z0=b+(d-b)*k/n,x1=a+(c-a)*(k+1)/n,z1=b+(d-b)*(k+1)/n;if(!onRwy((x0+x1)/2,(z0+z1)/2,3))band(x0,z0,x1,z1);}}};
        // Knicke ausrunden: an Knoten mit zwei Kanten bis 11 m zurückschneiden und eine Kurve ziehen
        const cut=new Map(),key2=(k,n)=>k+'|'+n;for(let i=0;i<net.N;i++){const L=adj[i].filter(k=>!edges[k].rwy&&!edges[k].wiese);if(L.length!==2)continue;const [p,q]=L.map(k=>{const e=edges[k],m=e.a===i?e.b:e.a;return{k,len:e.len,x:(X[m]-X[i])/e.len,z:(Z[m]-Z[i])/e.len};}),co=p.x*q.x+p.z*q.z;if(co<-.995||co>.7)continue;const c=Math.min(11,p.len*.45,q.len*.45);cut.set(key2(p.k,i),c);cut.set(key2(q.k,i),c);
          const P=[];for(let u=0;u<=6;u++){const t=u/6,a=(1-t)*(1-t),b=2*t*(1-t),g2=t*t;P.push([(X[i]+p.x*c)*a+X[i]*b+(X[i]+q.x*c)*g2,(Z[i]+p.z*c)*a+Z[i]*b+(Z[i]+q.z*c)*g2]);}zug(P);}
        edges.forEach((e,k)=>{if(e.rwy||e.wiese)return;const ax=X[e.a],az=Z[e.a],dx=(X[e.b]-ax)/e.len,dz=(Z[e.b]-az)/e.len,c0=cut.get(key2(k,e.a))||0,c1=e.len-(cut.get(key2(k,e.b))||0);zug([[ax+dx*c0,az+dz*c0],[ax+dx*c1,az+dz*c1]]);});
        // Haltemarkierung: zwei durchgezogene und zwei gestrichelte Linien quer über den Rollweg, gestrichelt auf der Pistenseite
        for(const h of net.holds){const n=h.n;if(n<0||!adj[n].length)continue;const e=edges[adj[n][0]],m=e.a===n?e.b:e.a;let tx=X[m]-X[n],tz=Z[m]-Z[n];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
          // zeigt t zur Piste? (Abstand zur nächsten Pistenachse nimmt ab)
          const dR=(x,z)=>Math.min(...net.rws.map(R=>Math.abs(toLocal(R,x,z).across)));if(dR(X[n]+tx*5,Z[n]+tz*5)>dR(X[n],Z[n])){tx=-tx;tz=-tz;}
          const hw=wOf(e)/2,nx=-tz,nz=tx;
          [[0,1],[0.6,1],[1.2,0],[1.8,0]].forEach(([o,solid])=>{const cx=X[n]+tx*o,cz=Z[n]+tz*o;const st=solid?[[-hw,hw]]:Array.from({length:Math.floor(hw)},(_,i)=>[-hw+i*2,-hw+i*2+1]);
            for(const [a,b] of st){const p=(s,q)=>C.v(cx+nx*s+tx*q,Y(cx+nx*s,cz+nz*s,0.18),cz+nz*s+tz*q);C.quad(p(a,-0.15),p(b,-0.15),p(b,0.15),p(a,0.15));}});}
        // Standplätze: Haltebalken und gemalte Nummer
        for(const s of standsFor(ic,true)){if(onRwy(s.x,s.z,20))continue;const rx=-s.fz,rz=s.fx,v=(f,r,o,B)=>{const x=s.x+s.fx*f+rx*r,z=s.z+s.fz*f+rz*r;return B.v(x,Y(x,z,o),z);};C.quad(v(-.2,-1.6,.17,C),v(-.2,1.6,.17,C),v(.2,1.6,.17,C),v(.2,-1.6,.17,C));if(rand)D.quad(v(-.4,-1.8,.16,D),v(-.4,1.8,.16,D),v(.4,1.8,.16,D),v(.4,-1.8,.16,D));if(s.ref)NUM.push({g,s,Y});
          if(s.ex!=null){/* Einrolllinie ab dem Rollweg */const l=Math.hypot(s.x-s.ex,s.z-s.ez),n=Math.max(1,Math.ceil(l/8));for(let k=0;k<n;k++){const a0=-l+l*k/n,a1=-l+l*(k+1)/n;C.quad(v(a0,-.18,.17,C),v(a0,.18,.17,C),v(a1,.18,.17,C),v(a1,-.18,.17,C));if(rand)D.quad(v(a0,-.34,.16,D),v(a0,.34,.16,D),v(a1,.34,.16,D),v(a1,-.34,.16,D));}}}
        const m3=C.mesh(mYel);if(m3){m3.renderOrder=-2;g.add(m3);}const m4=D.mesh(mRand);if(m4){m4.renderOrder=-2.2;g.add(m4);}out.drawn[ic]=true;}
      // --- Befeuerung
      const green=ic==='LSZH'||ic==='LSGG',blue=!green;let lit=0;const cap=LOWMEM?1500:6000;
      for(const e of edges){if(e.rwy||e.wiese||lit>cap)continue;const ax=X[e.a],az=Z[e.a],dx=(X[e.b]-ax)/e.len,dz=(Z[e.b]-az)/e.len;
        if(green){for(let s=15;s<e.len;s+=30){const x=ax+dx*s,z=az+dz*s;if(onRwy(x,z,5))continue;L({x,z},Y(x,z,0.3),[0.2,1,0.35],1.3);lit++;}}
        else if(blue&&!e.lane){const hw=wOf(e)/2+1.2;for(let s=20;s<e.len;s+=45){const x=ax+dx*s,z=az+dz*s;if(onRwy(x,z,8))continue;for(const q of [-1,1]){const lx=x-dz*hw*q,lz=z+dx*hw*q;/* 17.35: nur am Rand – auf dem Vorfeld und auf kreuzenden Rollwegen standen die blauen Lichter mitten im Weg */if(out.paved(ic,lx,lz,-3.6,0))continue;L({x:lx,z:lz},Y(lx,lz,0.4),[0.25,0.35,1],1.5);lit++;}}}}
      // Stoppbalken (rot) an den grossen Flughäfen
      if(BIG.has(ic))for(const h of net.holds){const n=h.n;if(n<0||!adj[n].length)continue;const e=edges[adj[n][0]],m=e.a===n?e.b:e.a,tl=Math.hypot(X[m]-X[n],Z[m]-Z[n])||1,nx=-(Z[m]-Z[n])/tl,nz=(X[m]-X[n])/tl,hw=wOf(e)/2;
        for(let s=-hw+1.5;s<=hw-1.5;s+=3)L({x:X[n]+nx*s,z:Z[n]+nz*s},Y(X[n],Z[n],0.3),[1,0.12,0.08],1.2);}
    }
    // --- Pistenschilder an den Haltepunkten (auch in Zürich)
    if(!small)for(const h of net.holds){const n=h.n;if(n<0||!adj[n].length)continue;let R=null,bd=1e9;for(const Q of net.rws){const l=toLocal(Q,X[n],Z[n]);if(Math.abs(l.along)<Q.len/2+200&&Math.abs(l.across)<bd){bd=Math.abs(l.across);R=Q;}}if(!R||bd>220)continue;
      const l=toLocal(R,X[n],Z[n]),near=l.along<0?R.rwyA:R.rwyB,far=l.along<0?R.rwyB:R.rwyA,e=edges[adj[n][0]],m=e.a===n?e.b:e.a;let tx=X[m]-X[n],tz=Z[m]-Z[n];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
      const dR=(x,z)=>Math.abs(toLocal(R,x,z).across);if(dR(X[n]+tx*5,Z[n]+tz*5)>dR(X[n],Z[n])){tx=-tx;tz=-tz;}
      const red=`${near}-${far}`,loc=(h.ref||'').slice(0,6),key=red+'|'+loc;if(!sgnTxt.has(key))sgnTxt.set(key,sgnTxt.size);
      // links neben dem Rollweg, Blick zur Piste: links = (tz,-tx)
      const off=wOf(e)/2+7;signs.push({g:grpOf(A0),x:X[n]+tz*off-tx*2,z:Z[n]-tx*off-tz*2,fx:-tx,fz:-tz,cell:sgnTxt.get(key),wide:!!loc});}
  }
  // 16.30: gemalte Standplatznummern (gelb auf schwarzem Feld), 7 m vor dem Haltebalken rechts der Linie, von der Rollgasse her lesbar
  if(NUM.length){const T=[...new Set(NUM.map(n=>String(n.s.ref).slice(0,5)))],cw=128,ch=64,cols=16,H=THREE.MathUtils.ceilPowerOfTwo(Math.ceil(T.length/cols)*ch),at=canvasT(cols*cw,H,x=>{x.fillStyle='#1c1e20';x.fillRect(0,0,cols*cw,H);x.fillStyle='#e8b81e';x.font='bold 54px Arial';x.textAlign='center';x.textBaseline='middle';T.forEach((s,i)=>x.fillText(s,(i%cols+.5)*cw,(Math.floor(i/cols)+.54)*ch,cw-10));});
    const mN=pave(new THREE.MeshStandardMaterial({map:at,roughness:0.75,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-33}),-2.1,false),by=new Map();
    for(const n of NUM){if(!by.has(n.g))by.set(n.g,Buf());const B=by.get(n.g),s=n.s,i=T.indexOf(String(s.ref).slice(0,5)),u0=(i%cols)/cols,u1=u0+1/cols,v1=1-Math.floor(i/cols)*ch/H,v0=v1-ch/H,rx=-s.fz,rz=s.fx,p=(f,r,u,v)=>{const x=s.x+s.fx*f+rx*r,z=s.z+s.fz*f+rz*r;B.P.push(x,n.Y(x,z,.165),z);B.U.push(u,v);return B.P.length/3-1;};B.quad(p(-9,1.1,u0,v0),p(-9,4.7,u1,v0),p(-7.2,4.7,u1,v1),p(-7.2,1.1,u0,v1));}
    for(const [g,B] of by){const m=B.mesh(mN);if(m){m.renderOrder=-2.1;g.add(m);}}}
  // Atlas zeichnen und Schilder bauen
  if(signs.length){const [cw,ch]=cell,cols=Math.floor(2048/cw),rows=Math.ceil(sgnTxt.size/cols),H=Math.min(2048,THREE.MathUtils.ceilPowerOfTwo(Math.max(1,rows)*ch));
    const atlas=canvasT(cols*cw,H,(x)=>{for(const [key,i] of sgnTxt){const [red,loc]=key.split('|'),cx=(i%cols)*cw,cy=Math.floor(i/cols)*ch;if(cy>=H)continue;
        const sp=loc?0.62:1;x.fillStyle='#c8161d';x.fillRect(cx,cy,cw*sp,ch);x.fillStyle='#fff';x.font=`bold ${ch*0.62}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(red,cx+cw*sp/2,cy+ch*0.54);
        if(loc){x.fillStyle='#111';x.fillRect(cx+cw*sp,cy,cw*(1-sp),ch);x.fillStyle='#f2c200';x.fillText(loc,cx+cw*(1+sp)/2,cy+ch*0.54);x.strokeStyle='#f2c200';x.lineWidth=ch*0.06;x.strokeRect(cx+cw*sp+ch*0.08,cy+ch*0.08,cw*(1-sp)-ch*0.16,ch*0.84);}}});
    atlas.anisotropy=8;const mS=new THREE.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:new THREE.Color(0,0,0),roughness:0.6});if(nightMats)nightMats.push(mS);
    const byG=new Map();for(const s of signs){if(!byG.has(s.g))byG.set(s.g,{F:Buf(),K:Buf()});const {F,K}=byG.get(s.g),i=s.cell,u0=(i%cols)*cw/(cols*cw),u1=u0+cw/(cols*cw),v1=1-Math.floor(i/cols)*ch/H,v0=v1-ch/H;
      const W=s.wide?3.4:2.2,Hh=0.85,y0=S.heightAt(s.x,s.z)+0.45,rx=s.fz,rz=-s.fx;// rechts aus Sicht des Betrachters (er blickt gegen f)
      const p=(a,b,d)=>[s.x+rx*a+s.fx*d,y0+b,s.z+rz*a+s.fz*d];const f=(q,u,v)=>{F.P.push(...q);F.U.push(u,v);return F.P.length/3-1;};
      const a=f(p(-W/2,0,0.13),u0,v0),b=f(p(W/2,0,0.13),u1,v0),c=f(p(W/2,Hh,0.13),u1,v1),d=f(p(-W/2,Hh,0.13),u0,v1);F.quad(a,b,c,d);
      // Kasten + zwei Beine (dunkel)
      const box=(cx,cy,w,hh,dd)=>{const pts=[];for(const [i2,j2,k2] of [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]){const q=p(cx-w/2+w*i2,cy+hh*j2,-dd/2+dd*k2+0.0);pts.push(K.v(q[0],q[1],q[2]));}
        for(const [q1,q2,q3,q4] of [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]])K.quad(pts[q1],pts[q2],pts[q3],pts[q4]);};
      box(0,0,W+0.1,Hh+0.05,0.24);box(-W/2+0.3,-0.45,0.08,0.45,0.08);box(W/2-0.3,-0.45,0.08,0.45,0.08);}
    for(const [g,{F,K}] of byG){const m1=F.mesh(mS),m2=K.mesh(mDark);if(m1){m1.castShadow=false;g.add(m1);}if(m2){m2.castShadow=true;g.add(m2);}}}
  return out;}
