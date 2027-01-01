// Version 15.27 (Arbeitsliste 28y): Bäume nur dort, wo in echt welche stehen.
// Quellen: Luftbild (mitgeliefert oder live von swisstopo, 2 m bzw. 8 m je Punkt) und Waldmischungsgrad LFI (BAFU, 30-m-Raster).
// Strassen, Gleise und Häuser (OpenStreetMap) bleiben frei. Nichts wird erfunden.
import {frei} from './speicher.js';
import * as THREE from 'three';
import {HALF,G,N1,CELL,CF,fineForest,GEO} from './worldgen.js';

// ---------- Baumkronen im Luftbild ----------
// Bildpunkt (px,py): Bits 0–1 = 1 Laubkrone, 2 dunkle Nadelkrone (grün, dunkel und rau); Bit 2 = sicher offen (hell oder ganz glatt: Strasse, Feld, Lichtung)
const RING=[[4,0],[3,3],[0,4],[-3,3],[-4,0],[-3,-3],[0,-4],[3,-3]];
export function crownAt(D,w,h,px,py,rough,ring=RING){let r=0,g=0,b=0,n=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=px+dx,Y=py+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const o=(Y*w+X)*4;r+=D[o];g+=D[o+1];b+=D[o+2];n++;}
  if(!n)return 0;r/=n;g/=n;b/=n;const l=(r+g+b)/3;if(l>118||r>g+14)return 4;
  let s1=0,s2=0,m=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=px+dx,Y=py+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const o=(Y*w+X)*4,v=(D[o]+D[o+1]+D[o+2])/3;s1+=v;s2+=v*v;m++;}
  const sd=Math.sqrt(Math.max(0,s2/m-(s1/m)*(s1/m)));if(sd<(rough?4.5:2))return 4;
  if(!(l<92&&g>=r-2&&g>=b-4&&g-b>3&&sd>=(rough?11:5)))return 0;
  // ein dunkler Feldrand ist keine Baumreihe: rundum (8 m) muss es entweder heller sein (Einzelbaum, Hecke) oder gleich dunkel und grün (Gehölz)
  if(rough){let nb=0,nd=0;for(const [a,c] of ring){const X=Math.max(1,Math.min(w-2,px+a)),Y=Math.max(1,Math.min(h-2,py+c));let R=0,G2=0;for(let e=-1;e<=1;e++)for(let q=-1;q<=1;q++){const o=((Y+e)*w+X+q)*4;R+=D[o]+D[o+1]+D[o+2];G2+=D[o+1]-D[o+2];}
      R/=27;if(R>l+10)nb++;else if(R<96&&G2>18)nd++;}if(nb<6&&nd<7)return 0;}
  return l<62?2:1;}

// Live-Luftbild: je Kachel der Ebenen 1 (2 m) und 2 (8 m) eine kleine Karte merken
const TM=[null,new Map(),new Map()],QT=[];let cv=null,cx=null,changed=null;
export const onCrowns=f=>{changed=f;};
const fertig=t=>{const M=TM[t.lv];M.delete(t.k);M.set(t.k,t);if(M.size>420)M.delete(M.keys().next().value);if(changed)changed(t);};
// 16.23: Baumkronen in einem Hintergrund-Thread aus den Luftbildern lesen. Vorher musste die Grafikkarte das Bild dem Hauptprogramm zurückgeben
// (getImageData, auf dem Laptop bis 8 ms je Bild) und das Auswerten lief zwischen den Bildern mit.
let WKR=null,wn=0;const WAIT=new Map();
function werker(){if(WKR!==null)return WKR;WKR=false;try{if(typeof OffscreenCanvas==='undefined')return false;
    const src=`const RING=${JSON.stringify(RING)};const crownAt=${crownAt.toString()};let c=null,x=null;onmessage=e=>{const {id,bm,w,h,grob}=e.data;try{if(!c||c.width<w||c.height<h){c=new OffscreenCanvas(Math.max(w,512),Math.max(h,512));x=c.getContext('2d',{willReadFrequently:true});}x.drawImage(bm,0,0);bm.close();const D=x.getImageData(0,0,w,h).data,m=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)m[j*w+i]=crownAt(D,w,h,i,j,grob,RING);postMessage({id,m},[m.buffer]);}catch(q){postMessage({id,m:null});}};`;
    const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),W=new Worker(u);URL.revokeObjectURL(u);W.onmessage=e=>{const t=WAIT.get(e.data.id);WAIT.delete(e.data.id);if(t&&e.data.m){t.m=e.data.m;fertig(t);}};W.onerror=e=>{e.preventDefault&&e.preventDefault();WKR=false;WAIT.clear();};WKR=W;}catch(e){WKR=false;}return WKR;}
export function crownTile(lv,X,Y,x0,z0,x1,z1,bm){if(lv!==1&&lv!==2)return;const t={lv,k:X*65536+Y,x0,z0,x1,z1,w:bm.width,h:bm.height,D:null};const W=werker();
  if(W&&typeof ImageBitmap!=='undefined'&&(bm instanceof ImageBitmap||bm instanceof HTMLCanvasElement)){/* 17.28: auch die zusammengesetzten Kacheln an der Landesgrenze (Genf, Basel) – sie liefen noch über den Hauptthread */createImageBitmap(bm).then(b=>{const id=++wn;WAIT.set(id,t);W.postMessage({id,bm:b,w:t.w,h:t.h,grob:lv===1},[b]);}).catch(()=>{});return;}
  try{if(!cv){cv=document.createElement('canvas');cx=cv.getContext('2d',{willReadFrequently:true});}if(cv.width<bm.width||cv.height<bm.height){cv.width=Math.max(cv.width,bm.width);cv.height=Math.max(cv.height,bm.height);}
    cx.drawImage(bm,0,0);t.D=cx.getImageData(0,0,bm.width,bm.height).data;QT.push(t);}catch(e){}}
// Ohne Hintergrund-Thread: je Bild höchstens eine Kachel auswerten (rund 3 ms)
// 15.31: in Streifen von 16 Zeilen, solange Zeit bleibt (go)
export function crownStep(go){const t=QT[0];if(!t)return;const m=t.m1||(t.m1=new Uint8Array(t.w*t.h));let y=t.y||0;
  do{const e=Math.min(t.h,y+16);for(;y<e;y++)for(let x=0;x<t.w;x++)m[y*t.w+x]=crownAt(t.D,t.w,t.h,x,y,t.lv===1);}while(y<t.h&&(!go||go()));t.y=y;if(y<t.h)return;QT.shift();t.m1=null;
  t.D=null;t.m=m;fertig(t);}
const NZ=[0,65536,16384],merc=z=>{const r=(GEO.lat0-z/GEO.kz)*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2;};
export function streamCrown(x,z){const u=(GEO.lon0+x/GEO.kx+180)/360;let v=-1;
  for(let lv=1;lv<3;lv++){if(!TM[lv].size)continue;if(v<0)v=merc(z);const t=TM[lv].get(Math.floor(u*NZ[lv])*65536+Math.floor(v*NZ[lv]));if(!t)continue;
    const i=Math.floor((x-t.x0)/(t.x1-t.x0)*t.w),j=Math.floor((z-t.z0)/(t.z1-t.z0)*t.h);if(i<0||j<0||i>=t.w||j>=t.h)continue;return lv*8+t.m[j*t.w+i];}
  return -1;}

// ---------- Walddaten weich statt in 30-m-Quadraten ----------
export function forestFrac(x,z){const gx=(x+HALF)/CF,gz=(z+HALF)/CF,i=Math.floor(gx),j=Math.floor(gz),fx=gx-i,fz=gz-j,X=i*CF-HALF,Z=j*CF-HALF;
  const a=fineForest(X,Z),b=fineForest(X+CF,Z),c=fineForest(X,Z+CF),d=fineForest(X+CF,Z+CF);
  return(a>0)*(1-fx)*(1-fz)+(b>0)*fx*(1-fz)+(c>0)*(1-fx)*fz+(d>0)*fx*fz;}
export function forestKind(x,z){const f=fineForest(x,z);if(f>0)return f;for(const [a,b] of [[CF,0],[-CF,0],[0,CF],[0,-CF]]){const q=fineForest(x+a*0.7,z+b*0.7);if(q>0)return q;}return 2;}

// ---------- freie Flächen: Strassen, Gleise, Häuser ----------
const LW={motorway:15,trunk:9,primary:7,secondary:6.5,tertiary:6,unclassified:5.5,residential:5.5,living_street:5,rail:8,narrow:6.5};
// Bitkarte (4 m) für das Quadrat ab (x0,z0): 1 = hier kein Baum
export function* freeMap(LD,HD,x0,z0,size){const R=4,N=Math.ceil(size/R)+1,M=new Uint8Array(N*N);
  const dot=(x,z,r)=>{const i0=Math.max(0,Math.ceil((x-r-x0)/R)),i1=Math.min(N-1,Math.floor((x+r-x0)/R)),j0=Math.max(0,Math.ceil((z-r-z0)/R)),j1=Math.min(N-1,Math.floor((z+r-z0)/R));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)M[j*N+i]=1;};
  if(LD){const {H,kind,nv,pt,ofs,blocks,NB}=LD,Q=H.q,b0=Math.floor((x0-40+H.half)/H.blk)-1,b1=Math.floor((x0+size+40+H.half)/H.blk)+1,c0=Math.floor((z0-40+H.half)/H.blk)-1,c1=Math.floor((z0+size+40+H.half)/H.blk)+1;
    const W=H.kinds.map(k=>LW[k]||0);
    for(let bz=c0;bz<=c1;bz++)for(let bx=b0;bx<=b1;bx++){const B=blocks.get(bz*NB+bx);if(!B)continue;const X0=bx*H.blk-H.half,Z0=bz*H.blk-H.half;
      for(let l=B.s;l<B.s+B.n;l++){if(l%150===149)yield;const w=W[kind[l]];if(!w)continue;const n=nv[l],o=ofs[l];let x=pt[o]+16384,z=pt[o+1]+16384;
        for(let i=1;i<n;i++){const px=X0+x*Q,pz=Z0+z*Q;x+=pt[o+i*2];z+=pt[o+i*2+1];const qx=X0+x*Q,qz=Z0+z*Q;
          if(Math.max(px,qx)<x0-20||Math.min(px,qx)>x0+size+20||Math.max(pz,qz)<z0-20||Math.min(pz,qz)>z0+size+20)continue;
          const len=Math.hypot(qx-px,qz-pz),s=Math.max(1,Math.ceil(len/5));for(let k=0;k<=s;k++)dot(px+(qx-px)*k/s,pz+(qz-pz)*k/s,w);}}}}
  if(HD){const {H,P,esc,blocks,NB}=HD,Q=H.q,b0=Math.floor((x0-60+H.half)/H.blk),b1=Math.floor((x0+size+60+H.half)/H.blk),c0=Math.floor((z0-60+H.half)/H.blk),c1=Math.floor((z0+size+60+H.half)/H.blk);
    for(let bz=c0;bz<=c1;bz++)for(let bx=b0;bx<=b1;bx++){const B=blocks.get(bz*NB+bx);if(!B)continue;const X0=bx*H.blk-H.half,Z0=bz*H.blk-H.half;let zq=0,e=B.e;
      for(let k=0;k<B.n;k++){if(k%500===499)yield;const j=B.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));let w=P.w[j],d=P.d[j];w=w===255?esc[e++]*0.25:w<128?w*0.25:32+(w-128);d=d===255?esc[e++]*0.25:d<128?d*0.25:32+(d-128);
        const x=X0+(P.x0l[j]|(P.x0h[j]<<8))*Q,z=Z0+zq*Q,r=Math.hypot(w,d)/2+5;if(x+r<x0||x-r>x0+size||z+r<z0||z-r>z0+size)continue;
        const a=P.ang[j]/128*Math.PI,ca=Math.cos(a),sa=Math.sin(a),hw=w/2+4,hd=d/2+4;
        const i0=Math.max(0,Math.floor((x-r-x0)/R)),i1=Math.min(N-1,Math.ceil((x+r-x0)/R)),j0=Math.max(0,Math.floor((z-r-z0)/R)),j1=Math.min(N-1,Math.ceil((z+r-z0)/R));
        for(let jj=j0;jj<=j1;jj++)for(let i=i0;i<=i1;i++){const dx=x0+i*R-x,dz=z0+jj*R-z;if(Math.abs(dx*ca-dz*sa)<hw&&Math.abs(dx*sa+dz*ca)<hd)M[jj*N+i]=1;}}}}
  return(x,z)=>{const i=Math.round((x-x0)/R),j=Math.round((z-z0)/R);return i<0||j<0||i>=N||j>=N||!M[j*N+i];};}

// ---------- Waldboden im gemalten Gelände (ohne Luftbild): Anteil je 120 m fürs ganze Land, 30 m im Fenster um die Kamera ----------
const WN=1024;
// 15.39 (Punkt 26): In der hindernisfreien Zone der Pisten stehen keine Bäume – dort auch keinen dunklen Waldboden malen (vorher leere dunkle Flecken neben der Piste)
let clr=null;export const setForestClear=f=>{clr=f;};const isF=(x,z)=>fineForest(x,z)>0&&!(clr&&clr(x,z));
export const WDU={foB:{value:null},foBB:{value:new THREE.Vector4(0,0,1,0)}};
// 16.28: im gleichen Bild (Geländeshader: höchstens 16 Texturen) steckt das Felsrelief – rgb kachelbar mit Mipmaps, a = Waldfenster
const fD=new Uint8Array(WN*WN*4);for(let i=0;i<fD.length;i+=4){fD[i]=fD[i+1]=128;fD[i+2]=204;}
{const t=new THREE.DataTexture(fD,WN,WN,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;WDU.foB.value=t;}
export async function ladeFels(){try{const {FELS}=await import('./felsbild.js'),im=new Image();im.src=FELS;await im.decode();const c=document.createElement('canvas');c.width=c.height=WN;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,WN,WN).data;
  for(let j=0;j<WN;j++)for(let i=0;i<WN;i++){const a=(j*WN+i)*4,b=((WN-1-j)*WN+i)*4;fD[b]=d[a];fD[b+1]=d[a+1];fD[b+2]=d[a+2];}frei(d);c.width=c.height=0;WDU.foB.value.needsUpdate=true;}catch(e){}}
// a = Anteil aus der 120-m-Karte; die steckt seit 15.29 in clsMap.g (Schweiz-Maske in lkMap.a) – der Geländeshader darf höchstens 16 Texturen haben
export const WALD_GLSL=`uniform sampler2D foB;uniform vec4 foBB;
float waldAt(vec2 p,float a){if(foBB.w>0.5){vec2 u=(p-foBB.xy)/foBB.z,e=min(u,1.0-u);float k=smoothstep(0.0,0.06,min(e.x,e.y));if(k>0.0)a=mix(a,textureLod(foB,u,0.0).a,k);}return a;}`;
export let far8=null;let win=null;export const waldFrei=()=>{if(far8){frei(far8);far8=[];}};/* 16.34: nach dem Bauen der Karten nicht mehr nötig (9 MB) */
export async function initWald(inCH,tick){const a=new Uint8Array(N1*N1);
  for(let j=0;j<N1;j++){const z=-HALF+j*CELL;for(let i=0;i<N1;i++){const x=-HALF+i*CELL;if(!inCH(x,z))continue;let n=0;for(let q=-2;q<2;q++)for(let p=-2;p<2;p++)if(isF(x+(p+0.5)*CF,z+(q+0.5)*CF))n++;a[j*N1+i]=n*255/16;}
    if(j%256===0)await tick();}
  far8=a;return a;}
export function waldWindow(cam,inCH,go){if(!far8)return;const g=WN/8;const ci=Math.round((cam.x+HALF)/CF/g)*g,cj=Math.round((cam.z+HALF)/CF/g)*g;
  if(win&&!win.todo&&Math.max(Math.abs(win.ci-ci),Math.abs(win.cj-cj))<WN/6)return;
  if(!win||!win.todo)win={ci,cj,row:0,a:new Uint8Array(WN*WN),todo:true};
  const X=-HALF+(win.ci-WN/2)*CF,Z=-HALF+(win.cj-WN/2)*CF;for(let q=0;q<64&&win.row<WN&&(!go||q<1||go());q++,win.row++){const z=Z+win.row*CF;for(let i=0;i<WN;i++){const x=X+i*CF;if(isF(x,z)&&inCH(x,z))win.a[win.row*WN+i]=255;}}
  if(win.row>=WN){win.todo=false;for(let i=0;i<WN*WN;i++)fD[i*4+3]=win.a[i];WDU.foB.value.needsUpdate=true;WDU.foBB.value.set(X-CF/2,Z-CF/2,WN*CF,1);}}
// Wald in die Karte malen (das Geländebild selbst enthält in der Schweiz keinen Wald mehr)
export function waldCanvas(q=1){if(!far8)return null;const c=document.createElement('canvas'),M=Math.ceil(N1/q);c.width=c.height=M;const x=c.getContext('2d'),d=x.createImageData(M,M);
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){const k=j*q*N1+i*q,o=(j*M+i)*4;d.data[o]=34;d.data[o+1]=52;d.data[o+2]=29;d.data[o+3]=far8[k]>100?235:far8[k]*1.6;}x.putImageData(d,0,0);frei(d.data);return c;}
