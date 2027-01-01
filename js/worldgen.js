// Welt: Zürich – Mittelland – Bern – Oberland – Wallis aus echten Höhendaten
import {frei} from './speicher.js';
import {dfetch,bytesOf,gunzip} from './dataload.js';
import {reussFein} from './luzern_geo.js';
import {GEO,LAKES,AIRPORTS_RAW,TOWNS,PEAKS,ROADS,RIVERS,TERRAIN,AREA_ID,AREA_NAME,BORDER} from './swissdata.js';
import {sstep,clamp} from './noise.js';
import {loadFine} from './finedata.js';
import {LOWMEM} from './device.js';
export {TOWNS,PEAKS,ROADS,RIVERS,LAKES,AREA_ID,AREA_NAME,GEO,BORDER};
export const HALF=GEO.half,WORLD=2*HALF,G=GEO.g,N1=G+1,CELL=WORLD/G;
export const toXZ=(lat,lon)=>({x:(lon-GEO.lon0)*GEO.kx,z:-(lat-GEO.lat0)*GEO.kz});

const EXT={SIO:[200,0],GRE:[250,0],BRN:[250,0],INT:[150,0],MEI:[150,0],REI:[260,0],RAR:[260,0],ZRH16:[300,0],ZRH14:[300,0],ZRH10:[300,0],EMM:[700,0],BUO:[500,-250],ALP:[500,0],BIR:[560,0],HAU:[520,0],WAN:[700,0]};
// Version 8: alle Pisten mindestens ~2.6 km und 45 m breit (L-320/L-330 tauglich); [Verlängerung am A-Ende, am B-Ende] in Metern, je nach Gelände
const EXT8={BUO:[223,0],ALP:[450,150],BIR:[675,675],HAU:[700,676],BRN:[312,312],INT:[377,376],MEI:[228,228],REI:[766,765],RAR:[755,754],SIO:[212,211],GRE:[684,683],LOC:[150,150],LUG:[0,452],ACH:[332,332]};
// 17.23 (Punkt 190): Dübendorf und Locarno (Lage, Richtung und Länge nach Luftfahrthandbuch; Rollwege fehlen in den Kartendaten)
const NEU=AREA_ID==='ch'?[{id:'DUB',mil:true,icao:'LSMD',name:'Dübendorf',...toXZ(47.39860,8.64823),a:1.8885,len:2355,w:40,elev:445,rwyA:'11',rwyB:'29'},{id:'LOC',mil:true,side:-1,icao:'LSZL',name:'Locarno',...toXZ(46.16080,8.87860),a:1.4530,len:800,w:23,elev:199,rwyA:'08',rwyB:'26'}]:[];
export const AIRPORTS=[...AIRPORTS_RAW,...NEU].filter(A=>A.id!=='WAN').map(A0=>{
  const e=EXT[A0.id]||[0,0],x8=EXT8[A0.id]||[0,0],A={...A0,len:A0.len+e[0]+x8[0]+x8[1],w:A0.keepSmall?A0.w:Math.max(A0.w,45),lenOld:A0.len+e[0],eA:x8[0],eB:x8[1],wasSmall:!!A0.small,small:!!A0.keepSmall};
  const sh=e[1]+(x8[1]-x8[0])/2;if(sh){A.x+=Math.sin(A0.a)*sh;A.z-=Math.cos(A0.a)*sh;}A.sh8=(x8[1]-x8[0])/2;
  const big=A.icao==='LSZH',small=!!A0.keepSmall;
  return{...A,sin:Math.sin(A.a),cos:Math.cos(A.a),
    flatW:big?280:small?70:160,flatL:A.len/2+(big?320:small?90:180),blend:big?500:small?220:380,
    side:A0.side?A0.side:A.id==='ZRH16'?-1:A.id==='EMM'?-1:A.id==='BUO'?1:A.id==='INT'?-1:A.id==='MEI'?1:1,hdg:((Math.round(A.a*180/Math.PI)%360)+360)%360};
});
// Missionspunkte wurden für die alten Pistenlängen gesetzt: Längsposition auf die verlängerte Piste umrechnen
export const alongV8=(A,al)=>{if(!A.lenOld||(!A.eA&&!A.eB))return al;const h=A.lenOld/2;const a=al>h?al+A.eB:al<-h?al-A.eA:-h-A.eA+(al+h)*(A.lenOld+A.eA+A.eB)/A.lenOld;return a-A.sh8;};
export const toLocal=(A,x,z)=>{const dx=x-A.x,dz=z-A.z;return{along:dx*A.sin-dz*A.cos,across:dx*A.cos+dz*A.sin};};
export const fromLocal=(A,along,across)=>({x:A.x+along*A.sin+across*A.cos,z:A.z-along*A.cos+across*A.sin});
export const APM=Object.fromEntries(AIRPORTS.map(a=>[a.id,a]));
// zusätzliche flache Zone: Vorfeld Zürich
const Z16=APM.ZRH16;
// Regionalflughäfen: ebenes Vorfeld/Terminal-Gelände neben der Piste
const REGF=AIRPORTS.filter(A=>!A.mil&&!A.small&&A.icao!=='LSZH').map(A=>{const p=fromLocal(A,-A.len*0.12,A.side*(A.w/2+85+150));return{...A,flatW:150,flatL:420,blend:260,x:p.x,z:p.z};});
export const FLATS=Z16?[...AIRPORTS,...REGF,{...Z16,flatW:330,flatL:720,blend:300,x:fromLocal(Z16,1550,-640).x,z:fromLocal(Z16,1550,-640).z}]:[...AIRPORTS,...REGF];
export const MAIN_AP=AIRPORTS.find(a=>a.main)||AIRPORTS[0];
// Hindernisfreiheit: Piste mit Streifen ganz frei; An-/Abflugschneisen (bis 4 km hinter dem Pistenende, 15 % Aufweitung)
// frei bis zur Hindernisfläche 1:40 über der Pistenhöhe. Rechteck (Weltkoordinaten, achsparallel) + Oberkante (absolute Höhe).
// real=true: echte Gebäude (swisstopo/OSM) – bei kleinen Plätzen nur Piste, schmaler Streifen und kurze, steilere Schneise (1:15 bis 1.2 km),
// sonst verschwinden ganze Quartiere (z. B. Strengelbach unter der Schneise von Zofingen)
// 15.44 (Punkt 13): Pisten in 4-km-Feldern – vorher prüfte jede Abfrage alle Pisten der Schweiz (beim Laden rund 100 Mio. Prüfungen)
const CG=4000,cgk=(x,z)=>Math.floor(x/CG)*4096+Math.floor(z/CG),NOAP=[],gridOf=(L,rOf)=>{const M=new Map();for(const A of L){const r=rOf(A);for(let i=Math.floor((A.x-r)/CG);i<=Math.floor((A.x+r)/CG);i++)for(let j=Math.floor((A.z-r)/CG);j<=Math.floor((A.z+r)/CG);j++){const k=i*4096+j;let l=M.get(k);if(!l)M.set(k,l=[]);l.push(A);}}return M;};
let RWG=null,FLG=null;
export const rwCells=(x0,z0,x1,z1)=>{if(!RWG)RWG=gridOf(AIRPORTS,A=>A.len/2+4200);const k=cgk(x0,z0);return k===cgk(x1,z1)&&k===cgk(x0,z1)&&k===cgk(x1,z0)?RWG.get(k)||NOAP:AIRPORTS;};
// Ebenen, die (mit Rand m) am Ort in Frage kommen; gleiche Reihenfolge wie FLATS
export const flatCells=(x,z,m)=>{if(m>350)return FLATS;if(!FLG)FLG=gridOf(FLATS,A=>Math.hypot(A.flatW,A.flatL)+530);return FLG.get(cgk(x,z))||NOAP;};
export function rwObstacle(x0,z0,x1,z1,top,real){
  for(const A of rwCells(x0,z0,x1,z1)){const L2=A.len/2,R=L2+4200;if(x1<A.x-R||x0>A.x+R||z1<A.z-R||z0>A.z+R)continue;
    let amin=1e9,amax=-1e9,cmin=1e9,cmax=-1e9;
    for(let k=0;k<4;k++){const x=k&1?x1:x0,z=k&2?z1:z0,dx=x-A.x,dz=z-A.z,al=dx*A.sin-dz*A.cos,ac=dx*A.cos+dz*A.sin;
      if(al<amin)amin=al;if(al>amax)amax=al;if(ac<cmin)cmin=ac;if(ac>cmax)cmax=ac;}
    const rs=real&&A.small,sw=A.w/2+(rs?12:A.small?35:60),ov=rs?30:90;
    if(amax>-L2-ov&&amin<L2+ov&&cmax>-sw&&cmin<sw)return A;
    const cAbs=cmin>0?cmin:cmax<0?-cmax:0;
    for(const sg of [1,-1]){if(sg>0?amax<=L2:amin>=-L2)continue;const d=Math.max(0,sg>0?amin-L2:-amax-L2);
      if(rs?(d<1200&&cAbs<A.w/2+25+0.1*d&&top>A.elev+d/15-1):(real?d<3500&&cAbs<A.w/2+30+0.1*d&&top>A.elev+5+d/24:d<4000&&cAbs<A.w/2+60+0.15*d&&top>A.elev+d/40-2))return A;}}/* 16.34 (Punkt 61): echte Häuser fallen nur noch weg, wenn sie wirklich in den Anflug ragen (Gleitweg 3° = 15 m + d/19) – vorher fehlte die halbe Ortschaft vor der Piste */
  return null;}
export const ICAOS=[...new Set(AIRPORTS.map(a=>a.icao))].map(icao=>({icao,name:AIRPORTS.find(a=>a.icao===icao).name,rwys:AIRPORTS.filter(a=>a.icao===icao)}));

export async function buildGrid(progress){
  // Offline-Version: Höhendaten als Data-URL direkt dekodieren (kein fetch – das sperren manche Vorschau-Fenster)
  let blob;if(TERRAIN.startsWith('data:')){const b64=TERRAIN.slice(TERRAIN.indexOf(',')+1),bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);blob=new Blob([u],{type:'image/webp'});}
  else{const res=await dfetch(TERRAIN);if(!res.ok)throw new Error('Höhendaten fehlen ('+res.status+')');blob=await res.blob();}
  let bmp;try{bmp=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});}catch(e){bmp=await createImageBitmap(blob);}
  const cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;const ctx=cv.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(bmp,0,0);bmp.close&&bmp.close();blob=null;
  const H=new Float32Array(N1*N1),LK=new Uint8Array(N1*N1);
  // 16.34 (Punkt 66): in Streifen lesen und die Leinwand sofort freigeben – vorher lagen vier Kopien der Karte (150 MB) gleichzeitig im Speicher
  for(let j=0;j<N1;j+=256){const n=Math.min(256,N1-j),d=ctx.getImageData(0,j,N1,n).data;for(let k=0,o=j*N1;k<N1*n;k++){H[o+k]=((d[k*4]<<8)|d[k*4+1])/10-100;LK[o+k]=d[k*4+2];}frei(d);}cv.width=cv.height=1;
  progress&&progress(0.5);await new Promise(r=>setTimeout(r,0));
  let UF=null;try{UF=await loadShore();shoreBase(UF,H,LK);}catch(e){console.warn('Uferdaten:',e.message);}
  const grob=LOWMEM||typeof location!=='undefined'&&/[?&]coarse/.test(location.search);if(grob)uferGrob(H,LK);
  applyFlats(H,LK);
  // feines Höhenmodell (30 m) – nicht im Sparmodus; fehlt es, bleibt das 120-m-Raster
  if(!grob){try{FINE.T=await loadFine('terrain');prepFine(FINE.T);if(UF)shoreFine(UF,H,LK);reussEin(H,LK);}catch(e){console.warn('Feines Höhenmodell nicht geladen:',e.message);FINE.T=null;}}
  try{FINE.W=await loadFine('forest');}catch(e){FINE.W=null;}
  progress&&progress(1);
  return{H,LK};
}
// ---------- Feinraster (CELL/4): Abweichung zum Grundraster + Wald ----------
export const FF=4,NF=G*FF,CF=CELL/FF;
export const FINE={T:null,W:null,lut:null};
// Kodierung c (int8): d = sign(c)·(c/K)²; in Flugplatz-Ebenen wird die Abweichung beim Laden ausgeblendet
function prepFine(T){const lut=T.lut,enc=T.enc,Z=T.zero;FINE.lut=lut;
  for(const A of FLATS){const R=Math.hypot(A.flatW,A.flatL)+A.blend;
    const i0=Math.max(0,Math.floor((A.x-R+HALF)/CF)),i1=Math.min(NF,Math.ceil((A.x+R+HALF)/CF)),j0=Math.max(0,Math.floor((A.z-R+HALF)/CF)),j1=Math.min(NF,Math.ceil((A.z+R+HALF)/CF));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const t=T.tiles[(j>>8)*T.NT+(i>>8)];if(!t)continue;const o=((j&255)<<8)|(i&255);if(t[o]===Z)continue;
      const x=-HALF+i*CF,z=-HALF+j*CF,dx=x-A.x,dz=z-A.z,al=dx*A.sin-dz*A.cos,ac=dx*A.cos+dz*A.sin;
      const ex=Math.max(0,Math.abs(ac)-A.flatW),ez=Math.max(0,Math.abs(al)-A.flatL),dd=Math.hypot(ex,ez);if(dd>=A.blend)continue;
      const m=1-sstep(0,A.blend,dd);t[o]=enc(lut[t[o]]*(1-m));}}}
// Abweichung am Feinknoten (fi, fj ganzzahlig)
export function fineD(fi,fj){const T=FINE.T;if(!T)return 0;if(fi<0)fi=0;else if(fi>NF)fi=NF;if(fj<0)fj=0;else if(fj>NF)fj=NF;
  const t=T.tiles[(fj>>8)*T.NT+(fi>>8)];return t?FINE.lut[t[((fj&255)<<8)|(fi&255)]]:0;}
// Wald am Ort: -1 = keine Daten, 0 kein Wald, 1 Nadelwald (< 30 % Laubholz), 2 Mischwald, 3 Laubwald (> 70 % Laubholz)
export function fineForest(x,z){const W=FINE.W;if(!W)return -1;const fi=Math.round((x+HALF)/CF),fj=Math.round((z+HALF)/CF);if(fi<0||fj<0||fi>NF||fj>NF)return -1;
  const t=W.tiles[(fj>>8)*W.NT+(fi>>8)];if(!t)return 0;const b=t[((fj&255)<<6)|((fi&255)>>2)];return (b>>(((fi&255)&3)*2))&3;}
// 16.33: Seeufer genau (data/shore.bin aus tools/pipeline/shore_fine.py): Seemaske im 120-m-Raster und Feinknoten am Ufer nach dem Höhenmodell von swisstopo.
// Vorher fehlten in Zellen mit Seemaske die Feinhöhen, das Ufer lag bis 100 m daneben und im Luftbild lief Wasser den Hang hinauf.
const SHORE=typeof window!=='undefined'&&window.__OFF&&window.__OFF.shore||'data/shore.bin';
async function loadShore(){const u=await bytesOf(SHORE,1),b=await gunzip(u),dv=(b!==u&&frei(u),new DataView(b.buffer,b.byteOffset,b.byteLength)),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));let o=4+n;
  const vi=k=>{const L=new Uint32Array(k);let p=0;for(let i=0;i<k;i++){let v=0,s=1,e;do{e=b[o++];v+=(e&127)*s;s*=128;}while(e&128);p+=v;L[i]=p;}return L;},by=k=>b.subarray(o,o+=k),mk=vi(h.nm),mv=by(h.nm),K=vi(h.n),V=by(h.n),I=by(h.n);
  // 17.2: Land hinter Staumauern liegt tief unter dem Seespiegel – dort gilt die echte Höhe, und es wird kein Wasser gezeichnet
  if(h.nt){const T=vi(h.nt);for(let i=0;i<h.nt;i++)TROCKEN.set(T[i],(b[o+i*2]|b[o+i*2+1]<<8)/2);}return{mk,mv,K,V,I};}
export const TROCKEN=new Map();// Feinknoten → Höhe
const trockenBei=(x,z)=>TROCKEN.has(Math.round((z+HALF)/CF)*(NF+1)+Math.round((x+HALF)/CF));
const uferH=(v,lv)=>v===0?lv-1.2:v===1?lv-3:lv+(v-1)*0.5;
function shoreBase(U,H,LK){for(let i=0;i<U.mk.length;i++){const k=U.mk[i],v=U.mv[i];LK[k]=v;if(v)H[k]=Math.min(H[k],LAKES[v-1].level-3);}
  const W1=NF+1;for(let i=0;i<U.K.length;i++){const q=U.K[i],a=q%W1,c=(q-a)/W1;if(a%FF||c%FF)continue;const k=(c/FF)*N1+a/FF,v=U.V[i];if(v===255){H[k]=TROCKEN.get(q);continue;}if(U.I[i]>27&&H[k]>LAKES[U.I[i]-1].level+.4)continue;if(!LK[k]&&v>1)H[k]=uferH(U.V[i],LAKES[U.I[i]-1].level);}}
// 16.42 (Punkt 102): glatte Uferlinie. Der Rand Wasser/Land springt von Knoten zu Knoten; steht daneben eine hohe Böschung, wird die Schnittlinie mit dem Wasser gezackt. Darum bekommen die Knoten am
// Ufer Höhen nach ihrer Umgebung (Anteil Land im Umkreis, gewichtet 1-2-1): die Schnittlinie läuft dann mitten zwischen Wasser und Land durch. m = Anteil Land 0…1, K = Höhe je halbem Anteil
const uferM=(land,w)=>{let a=0,n=0;for(let i=0;i<9;i++){const g=w[i];n+=g;a+=land[i]*g;}return a/n;},UW=[1,2,1,2,4,2,1,2,1],glatt=(m,l,K)=>l?Math.max(.4,(m-.5)*2*K):-Math.max(.4,(.5-m)*2*K);
function uferGlatt(U){const n=U.K.length,K=U.K,V=U.V,W1=NF+1,M=new Float32Array(n),l=new Uint8Array(9);let a=0,b=0;for(let i=0;i<n;i++){const q=K[i],s=V[i]>1?1:0;l.fill(s);
    while(a<n&&K[a]<q-W1-1)a++;while(b<n&&K[b]<q+W1-1)b++;for(let k=a;k<n&&K[k]<=q-W1+1;k++)l[K[k]-q+W1+1]=V[k]>1?1:0;for(let k=b;k<n&&K[k]<=q+W1+1;k++)l[K[k]-q-W1+7]=V[k]>1?1:0;
    if(i&&K[i-1]===q-1)l[3]=V[i-1]>1?1:0;if(i+1<n&&K[i+1]===q+1)l[5]=V[i+1]>1?1:0;M[i]=uferM(l,UW);}return M;}
// ohne Feindaten (Handy): dasselbe im 120-m-Raster
function uferGrob(H,LK){const l=new Uint8Array(9),D=[-N1-1,-N1,-N1+1,-1,0,1,N1-1,N1,N1+1];for(let j=1;j<N1-1;j++)for(let i=1;i<N1-1;i++){const k=j*N1+i,s=LK[k]?0:1;let id=LK[k],misch=false;for(let q=0;q<9;q++){const e=LK[k+D[q]];l[q]=e?0:1;if(e&&!id)id=e;if(l[q]!==s)misch=true;}if(!misch)continue;
    const lv=LAKES[id-1].level,h=lv+glatt(uferM(l,UW),s,14);H[k]=s?Math.min(H[k],h):Math.min(h,lv-.4);}}
function shoreFine(U,H,LK){const T=FINE.T,W1=NF+1,S=makeSampler(H,LK),lut=T.lut,MU=uferGlatt(U);for(let i=0;i<U.K.length;i++){const q=U.K[i],a=q%W1,c=(q-a)/W1,x=-HALF+a*CF,z=-HALF+c*CF;let flach=false;
    for(const A of flatCells(x,z,0)){const dx=x-A.x,dz=z-A.z,ex=Math.max(0,Math.abs(dx*A.cos+dz*A.sin)-A.flatW),ez=Math.max(0,Math.abs(dx*A.sin-dz*A.cos)-A.flatL);if(ex*ex+ez*ez<A.blend*A.blend){flach=true;break;}}if(flach)continue;
    const lv=LAKES[U.I[i]-1].level,v=U.V[i],b=S.baseAt(x,z);const m=MU[i],h=v===255?TROCKEN.get(q):v<2?lv+glatt(m,0,7):m<.995?Math.min(uferH(v,lv),lv+glatt(m,1,7)):uferH(v,lv);let e=T.enc(h-b);if(v===255);else if(v<2)while(e>1&&b+lut[e]>lv-0.3)e--;else while(e<254&&b+lut[e]<lv+0.25)e++;
    const ti=(c>>8)*T.NT+(a>>8);let t=T.tiles[ti];if(!t){if(e===T.zero||!e&&!T.zero)continue;t=T.tiles[ti]=new Uint8Array(65536);if(T.zero)t.fill(T.zero);}t[((c&255)<<8)|(a&255)]=e;}}
// 17.8 (184): die Reuss in Luzern – im Höhenmodell war von ihr nur ein Tümpel übrig
export function reussEin(H,LK){const T=FINE.T;if(!T)return;const S=makeSampler(H,LK);reussFein({H,LK,HALF,CELL,CF,FF,N1,LAKES,hol:(i,j)=>S.nodeH(i,j),setz:(i,j,h)=>{const b=S.baseAt(-HALF+i*CF,-HALF+j*CF),ti=(j>>8)*T.NT+(i>>8);let t=T.tiles[ti];if(!t){t=T.tiles[ti]=new Uint8Array(65536);if(T.zero)t.fill(T.zero);}t[((j&255)<<8)|(i&255)]=T.enc(h-b);}});}
export function applyFlats(H,LK){
  for(const A of FLATS){
    const R=Math.hypot(A.flatW,A.flatL)+A.blend;const i0=Math.max(0,Math.floor((A.x-R+HALF)/CELL)),i1=Math.min(G,Math.ceil((A.x+R+HALF)/CELL)),j0=Math.max(0,Math.floor((A.z-R+HALF)/CELL)),j1=Math.min(G,Math.ceil((A.z+R+HALF)/CELL));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=-HALF+i*CELL,z=-HALF+j*CELL,dx=x-A.x,dz=z-A.z,al=dx*A.sin-dz*A.cos,ac=dx*A.cos+dz*A.sin;
      const ex=Math.max(0,Math.abs(ac)-A.flatW),ez=Math.max(0,Math.abs(al)-A.flatL),dd=Math.hypot(ex,ez);
      if(dd<A.blend&&!LK[j*N1+i]){const k=j*N1+i,m=1-sstep(0,A.blend,dd);H[k]=H[k]*(1-m)+A.elev*m;}}
  }
}
export function makeSampler(H,LK){
  function baseAt(x,z){
    let gx=(x+HALF)/CELL,gz=(z+HALF)/CELL;gx=clamp(gx,0,G-0.0001);gz=clamp(gz,0,G-0.0001);
    const i=gx|0,j=gz|0,fx=gx-i,fz=gz-j,a=H[j*N1+i],b=H[(j+1)*N1+i],c=H[(j+1)*N1+i+1],d=H[j*N1+i+1];
    if(fx+fz<=1)return a+(d-a)*fx+(b-a)*fz;
    return c+(b-c)*(1-fx)+(d-c)*(1-fz);
  }
  // Feinraster: Dreiecke wie das Geländenetz (Diagonale (i+1,j)–(i,j+1)); liegen ganz in den Dreiecken des Grundrasters
  function detailAt(x,z){
    let gx=(x+HALF)/CF,gz=(z+HALF)/CF;gx=clamp(gx,0,NF-0.0001);gz=clamp(gz,0,NF-0.0001);
    const i=gx|0,j=gz|0,fx=gx-i,fz=gz-j,a=fineD(i,j),b=fineD(i,j+1),c=fineD(i+1,j+1),d=fineD(i+1,j);
    if(fx+fz<=1)return a+(d-a)*fx+(b-a)*fz;
    return c+(b-c)*(1-fx)+(d-c)*(1-fz);
  }
  const heightAt=FINE.T?(x,z)=>baseAt(x,z)+detailAt(x,z):baseAt;
  // wie die gezeichnete Wasserfläche (15.37): eine Zelle hat Wasser, wenn eine ihrer vier Ecken zum See gehört – vorher zählte nur die nächste Ecke, am Ufer fehlte ein Streifen
  function lakeId(x,z){const gx=clamp((x+HALF)/CELL,0,G-0.0001),gz=clamp((z+HALF)/CELL,0,G-0.0001),i=gx|0,j=gz|0,k=j*N1+i;return LK[k+(gx-i>0.5?1:0)+(gz-j>0.5?N1:0)]||LK[k]||LK[k+1]||LK[k+N1]||LK[k+N1+1];}
  function waterLevel(x,z){const id=lakeId(x,z);return id&&!(id>27&&TROCKEN.size&&trockenBei(x,z))?LAKES[id-1].level:-1e9;}
  function slopeAt(x,z){const e=CELL;const hx=heightAt(x+e,z)-heightAt(x-e,z),hz=heightAt(x,z+e)-heightAt(x,z-e);return Math.hypot(hx,hz)/(2*e);}
  function isLake(x,z){const w=waterLevel(x,z);return w>-1e8&&heightAt(x,z)<w;}
  function groundAt(x,z){return Math.max(heightAt(x,z),waterLevel(x,z));}
  // Höhe am Feinknoten (für das Geländenetz)
  const nodeH=(fi,fj)=>{fi=Math.max(0,Math.min(NF,fi));fj=Math.max(0,Math.min(NF,fj));return baseAt(-HALF+fi*CF,-HALF+fj*CF)+fineD(fi,fj);};
  return{heightAt,slopeAt,isLake,waterLevel,groundAt,lakeId,nodeH,baseAt};
}
// ---------- 15.37 (Punkt 22): Häuser im Wasser ----------
// Die Seeflächen stammen aus einem 120-m-Raster und reichen stellenweise über das echte Ufer hinaus: rund 30 000 echte Gebäude standen im Wasser. Die Gebäude liegen
// genau, also wird dort, wo sie stehen, das Ufer korrigiert: Feinknoten (30 m) unter und neben Gebäuden auf Pegel + 1,3 m anheben. Was danach allein im See steht
// (Badehäuser, Stege), wird beim Bauen weggelassen (wetAt). D = Gebäudedaten aus osmhouses.js.
const LIFT=1.3;
export async function shoreFix(D,H,LK,S,tick){const M=await shoreNodes(D,H,LK,S,tick);return M?shoreSet(M,H,S):0;}
// aus den Startdaten (15.44): gleiche Knoten, vorgerechnet
export function shoreFrom(ST,H,S){const M=new Map();for(let i=0;i<ST.q.length;i++)M.set(ST.q[i],{lv:ST.lv[i]});return shoreSet(M,H,S);}
export async function shoreNodes(D,H,LK,S,tick){const T=FINE.T;if(!T||!D)return null;const {H:hd,P,blocks}=D,Q=hd.q,B=hd.blk,h=hd.half,M=new Map(),W1=NF+1;let t0=performance.now();
  for(const b of blocks.values()){const x0=b.bx*B-h,z0=b.bz*B-h,i0=clamp(Math.floor((x0+HALF)/CELL)-1,0,G),i1=clamp(Math.ceil((x0+B+HALF)/CELL)+1,0,G),j0=clamp(Math.floor((z0+HALF)/CELL)-1,0,G),j1=clamp(Math.ceil((z0+B+HALF)/CELL)+1,0,G);
    let any=false;for(let j=j0;j<=j1&&!any;j++)for(let i=i0;i<=i1;i++)if(LK[j*N1+i]){any=true;break;}if(!any)continue;
    let zq=0;for(let k=0;k<b.n;k++){const j=b.s+k;zq=(k===0?0:zq)+(P.dzl[j]|(P.dzh[j]<<8));const x=x0+(P.x0l[j]|(P.x0h[j]<<8))*Q,z=z0+zq*Q,lv=S.waterLevel(x,z);if(lv<-1e8||S.heightAt(x,z)>lv+0.6)continue;
      // 17.3: Seit 16.33 ist das Ufer genau. Nur noch grosse Gebäude (Hallen, Werften auf aufgeschüttetem Land) heben den Boden, und nur unter sich – vorher warf jedes Bootshaus eine bis 180 m lange grüne Zunge in den See
      const w=P.w[j],d=P.d[j],hb=Math.max(w<128?w*0.25:w-96,d<128?d*0.25:d-96)*0.5;if(hb<13)continue;const r=4+Math.min(90,hb);
      for(let a=Math.ceil((x-r+HALF)/CF);a<=Math.floor((x+r+HALF)/CF);a++)for(let c=Math.ceil((z-r+HALF)/CF);c<=Math.floor((z+r+HALF)/CF);c++){if(a<4||c<4||a>NF-4||c>NF-4)continue;const q=c*W1+a,o=M.get(q);if(o)o.n++;else M.set(q,{n:1,lv});}}
    if(tick&&performance.now()-t0>40){await tick();t0=performance.now();}}
  // Lücken zwischen den Häusern schliessen: Knoten mit mindestens drei angehobenen Nachbarn
  for(let it=0;it<2;it++){const add=new Map();for(const [q,o] of M)for(const dq of [1,-1,W1,-W1]){const p=q+dq;if(M.has(p))continue;const e=add.get(p);if(e)e.n++;else add.set(p,{n:1,lv:o.lv});}for(const [q,o] of add)if(o.n>=3)M.set(q,{n:0,lv:o.lv});}
  const nx=q=>-HALF+(q%W1)*CF,nz=q=>-HALF+Math.floor(q/W1)*CF;
  // zusammenhängende Gruppen: ohne Verbindung zum trockenen Land und mit wenigen Gebäuden → keine künstliche Insel
  const seen=new Set();for(const q0 of [...M.keys()]){if(seen.has(q0))continue;const st=[q0],g=[];let land=false,n=0;seen.add(q0);while(st.length){const q=st.pop(),o=M.get(q);g.push(q);n+=o.n;if(!land&&S.heightAt(nx(q),nz(q))>o.lv)land=true;
      for(const dq of [1,-1,W1,-W1]){const p=q+dq;if(M.has(p)){if(!seen.has(p)){seen.add(p);st.push(p);}}else if(!land&&S.heightAt(nx(p),nz(p))>o.lv)land=true;}}
    if(!land&&n<60)for(const q of g)M.delete(q);}
  if(tick)await tick();return M;}
function shoreSet(M,H,S){const T=FINE.T;if(!T)return 0;const W1=NF+1,nx=q=>-HALF+(q%W1)*CF,nz=q=>-HALF+Math.floor(q/W1)*CF;
  // zuerst die Grundknoten (120 m), dann die Abweichung der Feinknoten
  for(const [q,o] of M){const a=q%W1,c=Math.floor(q/W1);if(a%FF||c%FF)continue;const k=(c/FF)*N1+a/FF;if(H[k]<o.lv+LIFT)H[k]=o.lv+LIFT;}
  let n=0;for(const [q,o] of M){const a=q%W1,c=Math.floor(q/W1),base=S.baseAt(nx(q),nz(q)),ti=(c>>8)*T.NT+(a>>8);if(base+fineD(a,c)>=o.lv+LIFT)continue;
    let t=T.tiles[ti];if(!t){t=T.tiles[ti]=new Uint8Array(65536);if(T.zero)t.fill(T.zero);}t[((c&255)<<8)|(a&255)]=T.enc(o.lv+LIFT+0.1-base);n++;}
  return n;}
// steht hier sichtbares Wasser? (See wie gezeichnet, Fluss = Band entlang der Linie)
export function makeWet(S){const C=200,K=new Map(),key=(a,b)=>(a+5000)*10000+b+5000;
  for(const R of RIVERS){const hw=(R.osm?R.w:Math.max(18,R.w))/2-1;for(let i=0;i<R.pts.length-1;i++){const [ax,az]=R.pts[i],[bx,bz]=R.pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/100)),s=[ax,az,bx-ax,bz-az,hw];let last=-1;
    for(let q=0;q<=n;q++){const k=key(Math.floor((ax+(bx-ax)*q/n)/C),Math.floor((az+(bz-az)*q/n)/C));if(k===last)continue;last=k;const l=K.get(k);if(l)l.push(s);else K.set(k,[s]);}}}
  return(x,z)=>{const lv=S.waterLevel(x,z);if(lv>-1e8&&S.heightAt(x,z)<lv+0.15)return true;const a=Math.floor(x/C),b=Math.floor(z/C);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=K.get(key(a+i,b+j));if(l)for(const s of l){const t=clamp(((x-s[0])*s[2]+(z-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]||1),0,1);if(Math.hypot(x-s[0]-s[2]*t,z-s[1]-s[3]*t)<s[4])return true;}}
    return false;};}
// Umrechnung von Koordinaten der früheren Einzelkarten (zs/bo) in die grosse Karte
const OLDG={zs:{lat0:47.2,lon0:8.5,kx:75635.40599039201,kz:111132},bo:{lat0:46.6,lon0:7.88,kx:76486.58170274837,kz:111132}};
export const oldXZ=(area,x,z)=>{const g=OLDG[area];return toXZ(g.lat0-z/g.kz,g.lon0+x/g.kx);};
