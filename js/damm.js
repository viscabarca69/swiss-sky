// Swiss Sky – Staumauern (17.2): an jedem Stausee steht die Mauer dort, wo sie wirklich steht (Linien aus swissTLMRegio, © swisstopo).
// Krone 3 m über dem Pegel, Rückseite bis auf den Talboden; gebogene Linien werden schlanke Bogenmauern, gerade und niedrige Dämme sind breit und grün.
import * as THREE from 'three';
import {DAEMME} from './dammdaten.js';
import {LAKES} from './worldgen.js';
const lenOf=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l;};
// nächster Punkt auf den Mauerlinien eines Sees (für die Wasserkante)
const JE=new Map();for(const D of DAEMME){if(!JE.has(D.s))JE.set(D.s,[]);JE.get(D.s).push(D.p);}
export function amDamm(id,x,z,max){const L=JE.get(id);if(!L)return null;let b=null,bd=max*max;for(const p of L)for(let i=1;i<p.length;i++){const ax=p[i-1][0],az=p[i-1][1],dx=p[i][0]-ax,dz=p[i][1]-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),X=ax+dx*t,Z=az+dz*t,q=(X-x)**2+(Z-z)**2;if(q<bd){bd=q;b=[X,Z];}}return b;}
function betonTex(){const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');let s=7;const q=()=>{s=(s*16807)%2147483647;return s/2147483647;};g.fillStyle='#aaa79e';g.fillRect(0,0,512,512);
  for(let i=0;i<1700;i++){g.fillStyle=q()<.5?'rgba(66,64,58,.05)':'rgba(242,240,232,.06)';g.fillRect(q()*512,q()*512,3+q()*26,2+q()*5);}
  for(let i=0;i<70;i++){const x=q()*512,l=80+q()*400,k=g.createLinearGradient(0,0,0,l);k.addColorStop(0,'rgba(46,44,40,.20)');k.addColorStop(1,'rgba(46,44,40,0)');g.fillStyle=k;g.fillRect(x,0,2+q()*8,l);}
  g.fillStyle='rgba(48,46,42,.5)';for(let x=0;x<512;x+=128)g.fillRect(x,0,1.6,512);g.fillStyle='rgba(48,46,42,.22)';for(let y=0;y<512;y+=64)g.fillRect(0,y,512,1.4);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
export function createDaemme(scene,S){
  const B=[],X={n:0},mauer=[[],[],[]],gras=[[],[],[]],krone=[[],[],[]],bru=[[],[],[]];
  for(const D of DAEMME){const L=LAKES[D.s-1];if(!L)continue;const lv=L.level,P0=D.p,len=lenOf(P0);if(len<40)continue;
    // gleichmässig abtasten (rund 14 m), an beiden Enden 14 m in den Hang verlängern
    const n=Math.max(4,Math.round(len/14)),Q=[];{const a=P0[0],b=P0[1],y=P0[P0.length-1],w=P0[P0.length-2],e1=Math.hypot(a[0]-b[0],a[1]-b[1])||1,e2=Math.hypot(y[0]-w[0],y[1]-w[1])||1,P=[[a[0]+(a[0]-b[0])/e1*14,a[1]+(a[1]-b[1])/e1*14],...P0,[y[0]+(y[0]-w[0])/e2*14,y[1]+(y[1]-w[1])/e2*14]],l2=lenOf(P);let k=1,acc=0;for(let i=0;i<=n;i++){const s=l2*i/n;let sl=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);while(k<P.length-1&&acc+sl<s){acc+=sl;k++;sl=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);}const t=Math.min(1,(s-acc)/(sl||1));Q.push([P[k-1][0]+(P[k][0]-P[k-1][0])*t,P[k-1][1]+(P[k][1]-P[k-1][1])*t]);}}
    // Ecken der groben Linie ausrunden
    for(let it=0;it<2;it++){const R=Q.map(q=>[...q]);for(let i=1;i<n;i++)for(let k=0;k<2;k++)Q[i][k]=R[i-1][k]*.25+R[i][k]*.5+R[i+1][k]*.25;}
    const N=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l];});
    // Talseite: dort liegt das Gelände tiefer als der Pegel und ist kein See
    let sd=0;for(let i=1;i<n;i++)for(const o of [45,80])for(const s of [1,-1]){const x=Q[i][0]+N[i][0]*o*s,z=Q[i][1]+N[i][1]*o*s;sd+=s*(S.isLake(x,z)?-1:Math.min(1,(lv-S.heightAt(x,z))/20));}
    if(sd<0)for(const v of N){v[0]=-v[0];v[1]=-v[1];}
    const cr=lv+3,tief=(i,o)=>cr-S.heightAt(Q[i][0]+N[i][0]*o,Q[i][1]+N[i][1]*o);let H=0;
    // Das Höhenmodell enthält viele Mauern schon als Geländeform: Profil talwärts abtasten, bis der Hangfuss erreicht ist (flacher als 45°)
    const PR=[];for(let i=0;i<=n;i++){const p=[];let m=0;for(let o=4;o<=330;o+=3){m=Math.max(m,tief(i,o));p.push(m);}let e=0;for(let k=0;k<p.length;k++){const v=p[Math.min(p.length-1,k+15)]-p[k];if(k*3+4>24&&v<34)break;e=k;}PR.push([p,Math.max(p[Math.min(p.length-1,e+3)],tief(i,28))]);}
    for(let i=1;i<n;i++)H=Math.max(H,PR[i][1]);if(H<6)continue;
    const a=Q[0],b=Q[n],m=Q[n>>1],sag=Math.abs((b[0]-a[0])*(a[1]-m[1])-(a[0]-m[0])*(b[1]-a[1]))/(Math.hypot(b[0]-a[0],b[1]-a[1])||1)/len,bogen=sag>.07&&H>35,damm=!bogen&&H<26,w=bogen?7:damm?9:11,k0=bogen?Math.max(.2,34/H):damm?2:.78,off=y=>w+Math.max(0,y-(damm?.5:7))*k0;
    const T=damm?gras:mauer,V=damm?6:14,b0=T[0].length/3,hm=[];
    // Rückseite: mindestens so weit draussen wie das Gelände (plus 2 m), höchstens bis zum Fuss
    const O=[];for(let i=0;i<=n;i++){const p=PR[i][0],E=[];let k=0,o=0;const yM=Math.min(PR[i][1]+4,H+4);let y=0;for(;y<=yM;y+=2){while(k<p.length-1&&p[k]<y)k++;o=Math.max(o,off(y),y>3&&p[k]>=y?k*3+4+4:0);E.push(o);if(y>4&&tief(i,o)<=y-6)break;}O.push(E);hm.push(Math.min(y,yM)+3);}
    const oV=(i,y)=>{const E=O[i],k=Math.min(E.length-1,y/2),a=Math.floor(k),b=Math.min(E.length-1,a+1);return E[a]+(E[b]-E[a])*(k-a)+Math.max(0,y/2-E.length+1)*2*k0;};
    for(let it=0;it<2;it++){const h=[...hm];for(let i=1;i<n;i++)hm[i]=Math.max(h[i],(h[i-1]+h[i+1])/2);}
    let s=0;for(let i=0;i<=n;i++){if(i)s+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);for(let j=0;j<=V;j++){const y=hm[i]*j/V,o=oV(i,y);T[0].push(Q[i][0]+N[i][0]*o,cr-y,Q[i][1]+N[i][1]*o);T[1].push(s/60,-y/60);}}
    for(let i=0;i<n;i++)for(let j=0;j<V;j++){const a=b0+i*(V+1)+j,c=a+V+1;T[2].push(a,c,a+1,c,c+1,a+1);}
    // Wasserseite und Krone mit Brüstung
    const band=(A,o1,y1,o2,y2)=>{const f=A[0].length/3;let l=0;for(let i=0;i<=n;i++){if(i)l+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);A[0].push(Q[i][0]+N[i][0]*o1,y1,Q[i][1]+N[i][1]*o1,Q[i][0]+N[i][0]*o2,y2,Q[i][1]+N[i][1]*o2);A[1].push(l/60,-y1/60,l/60,-y2/60-Math.abs(o2-o1)/60);}for(let i=0;i<n;i++){const a=f+i*2;A[2].push(a,a+1,a+2,a+1,a+3,a+2);}};
    band(T,-.6,cr-Math.min(34,H),-.6,cr);band(krone,-.6,cr,w,cr);if(!damm)for(const o of [-.6,w-.5]){band(bru,o,cr,o,cr+1.1);band(bru,o,cr+1.1,o+.5,cr+1.1);band(bru,o+.5,cr+1.1,o+.5,cr);}
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of Q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);}const r=340;B.push({Q,N,n,cr,off:oV,H,box:[x0-r,x1+r,z0-r,z1+r],name:L.name});X.n++;}
  const M=(A,mat)=>{if(!A[2].length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A[0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(A[1],2));g.setIndex(A[2]);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=true;scene.add(m);return m;};
  const tx=betonTex();M(mauer,new THREE.MeshStandardMaterial({map:tx,roughness:.93,side:THREE.DoubleSide}));M(gras,new THREE.MeshStandardMaterial({color:0x55613a,roughness:1,side:THREE.DoubleSide}));M(krone,new THREE.MeshStandardMaterial({color:0x6a6a69,roughness:.95,side:THREE.DoubleSide}));M(bru,new THREE.MeshStandardMaterial({color:0xb6b3aa,roughness:.9,side:THREE.DoubleSide}));
  X.liste=B;
  // Berührung: zwischen Wasserseite und Rückseite der Mauer
  X.hit=p=>{for(const D of B){const b=D.box;if(p.y>D.cr+1.5||p.x<b[0]||p.x>b[1]||p.z<b[2]||p.z>b[3]||p.y<D.cr-D.H-10)continue;let bi=-1,bd=1e9;for(let i=0;i<=D.n;i++){const d=Math.hypot(D.Q[i][0]-p.x,D.Q[i][1]-p.z);if(d<bd){bd=d;bi=i;}}if(bi<1||bi>=D.n)continue;const o=(p.x-D.Q[bi][0])*D.N[bi][0]+(p.z-D.Q[bi][1])*D.N[bi][1];if(o>-2&&o<D.off(bi,Math.max(0,D.cr-p.y))+1)return'der Staumauer'+(D.name==='Lac des Dix'?' Grande Dixence':'');}return null;};
  return X;}
