// Echte Luftbilder (SWISSIMAGE 10 cm von swisstopo, auf 0,5 m bzw. 2 m verkleinert) als Boden:
// Flughafen Zürich und Strengelbach/Zofingen. Die Bilder werden im Geländeshader eingeblendet –
// ein Übersichtsbild je Gebiet (2 m/Pixel) und bis zu vier scharfe Kacheln (0,5 m/Pixel) in der Nähe der Kamera.
import * as THREE from 'three';
import {GEO,AIRPORTS} from './worldgen.js';
import {taxiNet} from './taxinet.js';
import {crownAt} from './wald.js';
import {LOWMEM,STUFE} from './device.js';
import {bildAus} from './luft.js';
import {STU,STREAM_GLSL} from './stream.js';

// Gebiete in Schweizer Landeskoordinaten (LV95), Kacheln 1 km × 1 km, benannt nach der Südwest-Ecke in km
// T: Pixel je km im Übersichtsbild (Zürich/Strengelbach 512 = 2 m, neuere Gebiete 256 = 4 m – die scharfen Kacheln übernehmen die Nähe)
export const ORTHO_REGIONS=[
  {id:'zrh',name:'Flughafen Zürich',e0:2682,e1:2686,n0:1254,n1:1261,T:512},
  {id:'sbg',name:'Strengelbach/Zofingen',e0:2636,e1:2640,n0:1235,n1:1239,T:512},
  {id:'gva',name:'Flughafen Genf',e0:2495,e1:2500,n0:1119,n1:1124,T:256,ic:'LSGG'},// 2495/2496_1123 (Frankreich): IGN BD ORTHO
  {id:'brn',name:'Flughafen Bern-Belp',e0:2603,e1:2606,n0:1194,n1:1198,T:256,ic:'LSZB'},
  {id:'lug',name:'Flughafen Lugano-Agno',e0:2712,e1:2716,n0:1094,n1:1098,T:256,ic:'LSZA'},
  {id:'sio',name:'Flughafen Sion',e0:2589,e1:2594,n0:1117,n1:1120,T:256,ic:'LSGS'},
  {id:'gre',name:'Flugplatz Grenchen',e0:2596,e1:2600,n0:1224,n1:1227,T:256,ic:'LSZG'},
  {id:'emm',name:'Militärflugplatz Emmen',e0:2664,e1:2668,n0:1214,n1:1219,T:256,ic:'LSME'},
  {id:'ach',name:'Flugplatz St. Gallen-Altenrhein',e0:2758,e1:2762,n0:1260,n1:1263,T:256,ic:'LSZR'},
  {id:'bsl',name:'Flughafen Basel-Mulhouse',e0:2603,e1:2611,n0:1268,n1:1275,T:256,ic:'LFSB'}];// Frankreich: IGN BD ORTHO (tools/pipeline/ign_ortho.py), Basel-Allschwil SWISSIMAGE
const ORTHO_DATA=typeof window!=='undefined'&&window.__OFF&&window.__OFF.ortho||null; // Offline-Datei: Bilder als Data-URLs
/* 17.32 (221): ein Übersichtsbild je Gebiet (u_<id>.avif) und Doppelkacheln (p_<E>_<N0>.bin: Länge der ersten, dann zwei AVIF) statt 424 Dateien – tools/ortho_packen.py */
const url=(key,end)=>ORTHO_DATA&&ORTHO_DATA[key]||`data/ortho/${key}.${end}`;
const PAK=new Map();function kachel(R,e,n){const n0=R.n0+((n-R.n0)>>1)*2,key=`p_${e}_${n0}`;let p=PAK.get(key);if(p)PAK.delete(key);
  else p=(ORTHO_DATA&&ORTHO_DATA[key]?Promise.resolve(new Blob([Uint8Array.from(atob(ORTHO_DATA[key]),c=>c.charCodeAt(0))])):fetch(url(key,'bin')).then(r=>{if(!r.ok)throw new Error(r.status);return r.blob();}))
    .then(async b=>{const l=new DataView(await b.slice(0,4).arrayBuffer()).getUint32(0,true);const m=new Uint8Array(await b.slice(4,5).arrayBuffer())[0]===82?'image/webp':'image/avif';/* 17.36: AVIF (gleich scharf, ein Drittel kleiner) */return[b.slice(4,4+l,m),b.slice(4+l,b.size,m)];});
  PAK.set(key,p);p.catch(()=>PAK.delete(key));while(PAK.size>(LOWMEM?3:8))PAK.delete(PAK.keys().next().value);return p.then(q=>q[n-n0]);}

// LV95 -> WGS84 (Näherungsformeln von swisstopo) -> Spielkoordinaten
function lv95ToXZ(E,N){const y=(E-2600000)/1e6,x=(N-1200000)/1e6;
  const lam=(2.6779094+4.728982*y+0.791484*y*x+0.1306*y*x*x-0.0436*y*y*y)*100/36;
  const phi=(16.9023892+3.238272*x-0.270978*y*y-0.002528*x*x-0.0447*y*y*x-0.0140*x*x*x)*100/36;
  return{x:(lam-GEO.lon0)*GEO.kx,z:-(phi-GEO.lat0)*GEO.kz};}
// Spiel (x,z) -> LV95 (E,N): je Gebiet eine affine Abbildung (Fehler < 0,3 m auf wenigen km)
function fitAffine(R){const S=new Float64Array(9),bE=new Float64Array(3),bN=new Float64Array(3);
  for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const E=(R.e0+(R.e1-R.e0)*i/8)*1000,N=(R.n0+(R.n1-R.n0)*j/8)*1000,p=lv95ToXZ(E,N),v=[p.x,p.z,1];
    for(let a=0;a<3;a++){bE[a]+=v[a]*E;bN[a]+=v[a]*N;for(let b=0;b<3;b++)S[a*3+b]+=v[a]*v[b];}}
  const m=new THREE.Matrix3().fromArray(S).invert().elements;// symmetrisch -> Reihenfolge egal
  const sol=b=>[0,1,2].map(r=>m[r]*b[0]+m[3+r]*b[1]+m[6+r]*b[2]);
  return{E:sol(bE),N:sol(bN)};}
for(const R of ORTHO_REGIONS){R.aff=fitAffine(R);}
const toEN=(R,x,z)=>[R.aff.E[0]*x+R.aff.E[1]*z+R.aff.E[2],R.aff.N[0]*x+R.aff.N[1]*z+R.aff.N[2]];
// liegt ein Punkt im Luftbild-Gebiet? (für Bäume, Häuser, Strassen der Spielwelt)
export function orthoAt(x,z,margin){margin=margin||0;for(const R of ORTHO_REGIONS){const [E,N]=toEN(R,x,z);
  if(E>R.e0*1000+margin&&E<R.e1*1000-margin&&N>R.n0*1000+margin&&N<R.n1*1000-margin){
    if(R.skip&&R.skip.includes(Math.floor(E/1000)+'_'+Math.floor(N/1000)))return null;return R;}}return null;}
export const inOrtho=(x,z,m)=>!!orthoAt(x,z,m);
// Spiel (x,z) -> LV95 [E,N] im Luftbild-Gebiet (sonst null)
export function toLV95(x,z){const R=orthoAt(x,z);return R?toEN(R,x,z):null;}
// Flughafen Zürich: Gelände der Flughafengebäude (LV95, Meter) – dort moderne Fassaden statt Wohnhaus-Fenster
const ZRH_AREA=[[[2683780,1257150],[2684560,1257150],[2684560,1257500],[2683780,1257500]],
  [[2684200,1256750],[2685950,1256750],[2685950,1256400],[2685400,1256100],[2685350,1255200],[2684750,1255150],[2684200,1255400]],
  [[2683750,1255850],[2684200,1255850],[2684200,1255100],[2683750,1255100]]];
export function inAirportArea(x,z,r=0){/* r = halbe Gebäudegrösse: grosse Hallen liegen mit der Mitte weit hinter dem Vorfeldrand */const p=toLV95(x,z);if(p){const [E,N]=p;
  for(const P of ZRH_AREA){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];
    if((yi>N)!==(yj>N)&&E<(xj-xi)*(N-yi)/(yj-yi)+xi)c=!c;}if(c)return true;}}
  return nearApron(x,z,90+Math.min(110,r));}
// übrige Flugplätze: Gebäude am Rand eines OSM-Vorfelds sind Flughafengebäude (Bodenhöhe 210–700 m: so weit reicht die Kodierung im Gebäude-Shader)
let APR=null;
function apronList(){if(APR)return APR;APR=[];const seen=new Set();
  for(const A of AIRPORTS){if(seen.has(A.icao)||A.icao==='LSZH')continue;seen.add(A.icao);if(A.elev<210||A.elev>700)continue;
    let net=null;try{net=taxiNet(A.icao);}catch(e){net=null;}if(!net)continue;
    for(const P of net.aprons){if(P.length<3)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [px,pz] of P){x0=Math.min(x0,px);x1=Math.max(x1,px);z0=Math.min(z0,pz);z1=Math.max(z1,pz);}
      APR.push({P,x0,x1,z0,z1});}
    /* 17.23: Standplätze ohne gezeichnetes Vorfeld (Genf Südwest) */for(const q of net.stands||[])APR.push({P:[[q.x-12,q.z-12],[q.x+12,q.z-12],[q.x+12,q.z+12],[q.x-12,q.z+12]],x0:q.x-12,x1:q.x+12,z0:q.z-12,z1:q.z+12});}
  return APR;}
function nearApron(x,z,m){for(const a of apronList()){if(x<a.x0-m||x>a.x1+m||z<a.z0-m||z>a.z1+m)continue;const P=a.P;let c=false,d=1e9;
    for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;
      const dx=xj-xi,dz=zj-zi,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-xi)*dx+(z-zi)*dz)/L2));d=Math.min(d,Math.hypot(xi+dx*t-x,zi+dz*t-z));}
    if(c||d<m)return true;}
  return false;}
// Mittelpunkt eines Gebiets in Spielkoordinaten
export function orthoCenter(id){const R=ORTHO_REGIONS.find(r=>r.id===id);return lv95ToXZ((R.e0+R.e1)*500,(R.n0+R.n1)*500);}
export {lv95ToXZ};

const blank=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);blank.needsUpdate=true;
// Uniforms (werden vom Geländeshader übernommen)
// Jahreszeit: orSea = (Winter, Herbst, Frühling, 0); orLb = Laubholzanteil (LFI; 1 = keine Daten → Höhe entscheidet)
/* 17.2 (Punkt 87): orMo = (Schneegrenze in m, Winterruhe 0–1, Blumen 0–1, Stoppelfelder 0–1) – aus dem Datum */
export const ORU={orSea:{value:new THREE.Vector4(0,0,0,0)},orMo:{value:new THREE.Vector4(2750,0,0,0)},orLa:{value:[new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0)]},orA:{value:blank},orB:{value:blank},orH0:{value:blank},orH1:{value:blank},orH2:{value:blank},orH3:{value:blank},
  orAE:{value:new THREE.Vector3()},orAN:{value:new THREE.Vector3()},orBE:{value:new THREE.Vector3()},orBN:{value:new THREE.Vector3()},
  orABox:{value:new THREE.Vector4(0,0,1,1)},orBBox:{value:new THREE.Vector4(0,0,1,1)},orOn:{value:new THREE.Vector2(0,0)},
  orHT:{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,0,0))},orGain:{value:0.92},orLB:{value:0}/* 17.0: Schärfe der Luftbilder, wenn das Bild zeitlich hochgerechnet wird */,...STU};
// im Shader relativ zur Südwest-Ecke des Gebiets rechnen (kleine Zahlen -> genug Genauigkeit in float32)
// zwei Plätze im Shader (A, B): jeweils die zwei Gebiete, die der Kamera am nächsten sind und schon geladen sind
const rel=(a,o)=>[a[0],a[1],a[2]-o],SLOT=[null,null];
function setSlot(k,R){SLOT[k]=R;const P=k?['orB','orBE','orBN','orBBox']:['orA','orAE','orAN','orABox'];
  if(!R){ORU.orOn.value.setComponent(k,0);ORU[P[0]].value=blank;return;}
  ORU[P[0]].value=R.tex;ORU[P[1]].value.fromArray(rel(R.aff.E,R.e0*1000));ORU[P[2]].value.fromArray(rel(R.aff.N,R.n0*1000));
  ORU[P[3]].value.set(0,0,(R.e1-R.e0)*1000,(R.n1-R.n0)*1000);ORU.orOn.value.setComponent(k,1);}
// Abstand Kamera – Gebiet (m, 0 innerhalb)
function regionDist(R,x,z){const [E,N]=toEN(R,x,z);return Math.hypot(Math.max(0,R.e0*1000-E,E-R.e1*1000),Math.max(0,R.n0*1000-N,N-R.n1*1000));}

export const ORSEA='\n#ifndef ORSEA\n#define ORSEA\nuniform vec4 orSea;uniform vec4 orMo;\n#endif\n';
export const ORTHO_GLSL_HEAD=ORSEA+`float orLb=1.0;float orSl=0.0;// Laubanteil: setzt der Geländeshader aus lkMap.b
// 16.23: weiches Rauschen statt harter 5-m-Kästchen; unter einem Bildpunkt blendet es aus. Die alte Formel mit sin() ergab auf Intel-Grafik im Winter ein Streifenmuster auf den Hängen
float seaI(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float seaH(vec2 p){vec2 i=floor(p),f=fract(p),w=fwidth(p);f=f*f*(3.0-2.0*f);float k=1.0-smoothstep(0.35,0.9,max(w.x,w.y));if(k<=0.0)return 0.5;return mix(0.5,mix(mix(seaI(i),seaI(i+vec2(1.0,0.0)),f.x),mix(seaI(i+vec2(0.0,1.0)),seaI(i+vec2(1.0,1.0)),f.x),f.y),k);}
// Luftbild (Sommer) je Jahreszeit umfärben: Vegetation an der Grün-Dominanz, Wald an der Dunkelheit erkannt; Laubanteil aus dem LFI
uniform vec4 orLa[3];
vec3 seasonPhoto(vec3 c,vec3 wp,vec4 sea){
 if(sea.x+sea.y+sea.z+orMo.y+orMo.z+orMo.w+orSea.w<0.001)return c;
 float l=dot(c,vec3(0.3,0.59,0.11));float veg=clamp((c.g-max(c.r,c.b))*9.0+0.1,0.0,1.0);float dark=1.0-smoothstep(0.035,0.12,l);
 if(sea.y>0.0){float lb=orLb;if(lb>0.99)lb=0.7-0.6*smoothstep(900.0,1500.0,wp.y);
  float n=seaH(wp.xz/14.0),n2=seaH(wp.xz/37.0+3.0);vec3 au=mix(mix(vec3(0.42,0.13,0.03),vec3(0.46,0.27,0.04),smoothstep(0.25,0.45,n)),vec3(0.30,0.24,0.06),smoothstep(0.55,0.8,n));au*=0.55+0.9*n2;
  float laub=smoothstep(0.2,0.8,lb+(n2-0.5)*0.4);c=mix(c,au*(0.32+l*3.0),veg*dark*sea.y*laub*0.85);
  c=mix(c,c*vec3(1.18,1.0,0.55)+vec3(0.02,0.012,0.0),veg*(1.0-dark)*sea.y*0.75);}
 if(sea.z>0.0)c=mix(c,c*vec3(0.92,1.15,0.82),veg*sea.z*0.7);
 // Blumenwiesen: Löwenzahn im Mittelland, auf der Alp bunte Tupfen in Flecken
 if(orMo.z>0.0){float al=smoothstep(1100.0,1500.0,wp.y),fk=smoothstep(0.50,0.72,seaH(wp.xz/46.0+7.0)),wi=(1.0-dark)*veg*(1.0-smoothstep(2150.0,2500.0,wp.y));float kn=seaH(wp.xz/1.7),fe=smoothstep(0.62,0.86,kn);
  vec3 bl=mix(vec3(0.60,0.50,0.055),mix(vec3(0.52,0.46,0.42),mix(vec3(0.30,0.14,0.34),vec3(0.56,0.36,0.05),step(0.55,seaI(floor(wp.xz/2.6)))),0.6),al);c=mix(c,bl*(0.7+l*2.2),orMo.z*wi*fk*(0.12+0.40*fe));}
 // Stoppelfelder: abgeerntetes Getreide leuchtet strohgelb
 if(orMo.w>0.0){float st=(1.0-dark)*smoothstep(-0.02,0.06,(c.r-c.g)/max(l,0.02))*smoothstep(0.10,0.30,(c.g-c.b)/max(l,0.02))*(1.0-smoothstep(750.0,950.0,wp.y));c=mix(c,vec3(0.47,0.385,0.205)*(0.72+l*1.6),st*orMo.w*0.6);}
 // 17.3: Lärchenwälder im Engadin, Wallis und Tessin – im Luftbild dunkelgrün, im Oktober golden, danach kahl (orSea.w: 1 = golden, 2 = kahl; orLa = Mitte und 1/Radius je Gebiet)
 if(orSea.w>0.01&&l<0.235){float g=0.0;for(int i=0;i<3;i++)g=max(g,1.0-length((wp.xz-orLa[i].xy)*orLa[i].zw));g=clamp(g*1.7,0.0,1.0)*smoothstep(1250.0,1600.0,wp.y)*(1.0-smoothstep(2250.0,2420.0,wp.y));if(g>0.01){/* 17.4: weiche Übergänge – Fichten und Arven in grossen Gruppen statt Tupfen, helle Waldränder werden mit golden (vorher blieb rundum ein graugrüner Saum), grauer Fels nicht */
  float n1=seaH(wp.xz/13.0),n3=seaH(wp.xz/95.0+5.0),gr=smoothstep(0.03,0.30,(c.g-c.b)/max(l,0.015)),im=smoothstep(0.56,0.80,n3*0.70+n1*0.30)*(1.0-0.55*g),w=min(1.0,orSea.w),dk=max(dark*(0.45+0.55*gr),gr*(1.0-smoothstep(0.050,0.115,l))*0.85);
  vec3 go=mix(vec3(0.35,0.21,0.022),vec3(0.45,0.31,0.036),n1)*(0.28+min(l,0.055)*4.6);c*=mix(vec3(1.0),vec3(1.05,1.0,0.82),gr*g*w*(1.0-dark));c=mix(c,mix(go,vec3(0.13,0.10,0.072)*(0.5+l*7.0),clamp(orSea.w-1.0,0.0,1.0)),g*(1.0-0.75*im)*dk*w*0.90);}}
 // Winterruhe: Wiesen fahl und bräunlich, Laubwald kahl
 if(orMo.y>0.0){float lb=orLb>0.99?0.7-0.6*smoothstep(900.0,1500.0,wp.y):orLb,n2=seaH(wp.xz/37.0+3.0),laub=smoothstep(0.2,0.8,lb+(n2-0.5)*0.4);c=mix(c,vec3(l)*vec3(1.16,1.02,0.70),veg*(1.0-dark)*orMo.y*0.50);c=mix(c,vec3(0.118,0.096,0.076)*(0.45+l*7.0),veg*dark*laub*orMo.y*0.88);}
 if(sea.x>0.0){// 15.45 (Punkt 30): graue Flächen (Strassen, Rollwege, Vorfeld) sind geräumt, mit Schneeresten; alles andere liegt unter Schnee
  float mx=max(c.r,max(c.g,c.b)),ch=(mx-min(c.r,min(c.g,c.b)))/max(mx,0.01),pav=(1.0-smoothstep(0.13,0.24,ch))*smoothstep(0.045,0.085,l)*(0.84+0.14*seaH(wp.xz/7.0));
  // 16.31: über der Waldgrenze gibt es keine geräumten Strassen – grauer Fels galt dort als Strasse und bekam Ränder wie Schimmel. Jetzt entscheidet die Steilheit: flach = Schnee, steil = Fels mit Schneeresten
  float alp=smoothstep(1450.0,2050.0,wp.y),sA=1.0-smoothstep(0.27,0.47,orSl+(seaH(wp.xz/9.0+wp.y*0.05)-0.5)*0.09+(seaH(wp.xz/61.0)-0.5)*0.14);pav*=1.0-alp;
  float hs=0.86+0.14*smoothstep(380.0,800.0,wp.y);float s=sea.x*hs*((1.0-dark)*0.97+dark*mix(0.36,0.62,smoothstep(orMo.x+100.0,orMo.x+700.0,wp.y)));
  s=mix(s,sea.x*(sA*0.98+(1.0-sA)*(0.16+0.30*smoothstep(0.10,0.30,l))),alp);s*=smoothstep(orMo.x-70.0,orMo.x+190.0,wp.y+(seaH(wp.xz/83.0)-0.5)*150.0);float ground=0.97;vec3 sn=vec3(0.78,0.81,0.86)*(0.88+0.25*seaH(wp.xz/5.0));sn*=mix(1.0,0.90+0.22*smoothstep(0.03,0.30,l),alp);c=mix(c,sn,clamp(s*ground*(1.0-pav),0.0,1.0));}
 return c;}
uniform sampler2D orA,orB,orH0,orH1,orH2,orH3;uniform vec3 orAE,orAN,orBE,orBN;uniform vec4 orABox,orBBox;uniform vec2 orOn;uniform vec4 orHT[4];uniform float orGain,orLB;
${STREAM_GLSL}
// Luftbild an einer Weltposition: rgb (linear) + Deckung (0 ausserhalb, weicher Rand 350 m)
vec4 orthoStatic(vec2 wp){vec3 P3=vec3(wp.x,wp.y,1.0);vec2 eA=vec2(dot(P3,orAE),dot(P3,orAN)),eB=vec2(dot(P3,orBE),dot(P3,orBN));vec3 oc=vec3(0.0);float m=0.0;
 vec2 uA=(eA-orABox.xy)/orABox.zw,uB=(eB-orBBox.xy)/orBBox.zw;
 if(orOn.x>0.5&&uA.x>0.0&&uA.x<1.0&&uA.y>0.0&&uA.y<1.0){float ed=min(min(eA.x,orABox.z-eA.x),min(eA.y,orABox.w-eA.y));vec4 t4=texture2D(orA,uA,orLB);m=smoothstep(0.0,350.0,ed)*smoothstep(0.5,1.0,t4.a);oc=t4.rgb/max(t4.a,0.5);}
 else if(orOn.y>0.5&&uB.x>0.0&&uB.x<1.0&&uB.y>0.0&&uB.y<1.0){float ed=min(min(eB.x,orBBox.z-eB.x),min(eB.y,orBBox.w-eB.y));vec4 t4=texture2D(orB,uB,orLB);m=smoothstep(0.0,350.0,ed)*smoothstep(0.5,1.0,t4.a);oc=t4.rgb/max(t4.a,0.5);}
 if(m>0.0){
  #define ORHI(k,S) if(orHT[k].z>0.5){vec2 u=((orHT[k].w>0.5?eB:eA)-orHT[k].xy)/1000.0;if(u.x>0.0&&u.x<1.0&&u.y>0.0&&u.y<1.0)oc=texture2D(S,u,orLB).rgb;}
  ORHI(0,orH0) ORHI(1,orH1) ORHI(2,orH2) ORHI(3,orH3)
 }
 return vec4(oc*orGain,m);}
// 16.34 (Punkt 64): weichgezeichnetes Übersichtsbild (rund 8 m) – liefert den Farbton von Belägen aus der Nähe, wo das Foto selbst nur noch aus Flecken besteht
vec3 orWeich(vec2 wp){vec3 P3=vec3(wp.x,wp.y,1.0);vec2 u=(vec2(dot(P3,orAE),dot(P3,orAN))-orABox.xy)/orABox.zw;if(orOn.x>0.5&&u.x>0.0&&u.x<1.0&&u.y>0.0&&u.y<1.0)return textureLod(orA,u,1.0).rgb*orGain;
 u=(vec2(dot(P3,orBE),dot(P3,orBN))-orBBox.xy)/orBBox.zw;if(orOn.y>0.5&&u.x>0.0&&u.x<1.0&&u.y>0.0&&u.y<1.0)return textureLod(orB,u,1.0).rgb*orGain;return vec3(-1.0);}
// mitgelieferte Luftbilder (Zürich, Strengelbach: Flugzeuge entfernt) vor dem Stream; dazwischen weich überblenden
vec4 orthoAt(vec2 wp){vec4 s=orthoStatic(wp);if(s.a>0.999)return s;vec4 t=streamAt(wp+orW);if(t.a<0.001)return s;t.rgb*=orGain;orPk=stP*t.a*(1.0-s.a);
 float A=s.a+t.a*(1.0-s.a);return vec4((s.rgb*s.a+t.rgb*t.a*(1.0-s.a))/max(A,1e-4),A);}`;
// nach der Grundfarbe des Geländes: Luftbild darüberlegen
export const ORTHO_GLSL_BODY=`
oM=o4P.a;{vec4 o4=o4P;if(orSea.y+orSea.z+orMo.y+orMo.z+orMo.w+orSea.w>0.0)diffuseColor.rgb=seasonPhoto(diffuseColor.rgb,vWP,vec4(0.0,orSea.y,orSea.z,0.0));// erfundener Boden (Winter hat er schon)
 if(oM>0.0){vec3 ph=o4.rgb;orSl=1.0-vWN.y;
  // 15.36 (Punkt 18): Die Aufnahmen stammen aus verschiedenen Jahreszeiten – kahle, braune Wälder lagen neben sattgrünen. Wo laut Walddaten Wald steht, bekommt das Bild
  // einen gemeinsamen Sommerton; Struktur (Kronen, Wege, Schatten) bleibt. Im Winter nicht.
  if(orSea.x<0.5||vWP.y<orMo.x+60.0){float wf=smoothstep(0.3,0.65,waldAt(vWP.xz,wRaw))*step(0.5,lk.a);if(wf>0.0){float l=dot(ph,vec3(0.3,0.59,0.11)),br=smoothstep(-0.14,0.06,(ph.r-ph.g)/max(l,0.004));
   float lb=orLb>0.99?0.5:orLb,op=1.0-smoothstep(0.10,0.2,l);vec3 tgt=mix(vec3(0.62,1.12,0.55),vec3(0.80,1.18,0.42),lb);tgt*=mix(0.86,1.16,vn(vWP.xz*0.0019)*0.5+vn(vWP.xz*0.0075+3.0)*0.5);float l2=0.037*pow(max(l,0.0008)/0.030,0.72);
   ph=mix(ph,tgt*l2,wf*op*(0.35+0.6*br));}}
  // 17.2 (Punkt 90): viele Aufnahmen stammen aus dem Vorfrühling – braunes Gras rund um die Pisten. In der warmen Jahreszeit wird es grün; Asphalt, rote Dächer und ein Teil der Äcker bleiben
  if((orSea.x<0.5||vWP.y<orMo.x-150.0)&&orSea.y<0.35&&orMo.y<0.35){float l=dot(ph,vec3(0.3,0.59,0.11)),mx=max(ph.r,max(ph.g,ph.b)),mn=min(ph.r,min(ph.g,ph.b)),q=(ph.r-ph.g)/max(l,0.004);
   float br=smoothstep(-0.03,0.10,q)*(1.0-smoothstep(0.50,0.80,q))*smoothstep(0.20,0.38,(mx-mn)/max(mx,0.004))*(1.0-smoothstep(1250.0,1600.0,vWP.y))*(1.0-smoothstep(0.20,0.34,l));
   if(br>0.01){float nm=smoothstep(0.36,0.52,vn(vWP.xz*0.0021)*0.6+vn(vWP.xz*0.008)*0.4);ph=mix(ph,vec3(0.86,1.15,0.40)*(l*0.92+0.004),br*mix(0.35,0.88,nm));}}
  // 16.31 (Punkt 55): Uferland, das im Bild noch Wasser ist (Seegrenze und Bild liegen einige Meter auseinander) – sonst standen dunkelblaue Hügel am Ufer. Dort Uferböschung statt Wasserfarbe
  {float lv=(lk.r*65280.0+lk.g*255.0)/16.0,dh=vWP.y-lv;if(lv>1.0&&dh>0.4&&dh<90.0){float l=dot(ph,vec3(0.3,0.59,0.11)),wl=smoothstep(0.02,0.35,(ph.b-ph.r)/max(l,0.003))*smoothstep(-0.12,0.10,(ph.b-ph.g*0.86)/max(l,0.003))*max(1.0-smoothstep(0.05,0.11,l),smoothstep(0.30,0.60,(ph.b-ph.r)/max(l,0.003))*(1.0-smoothstep(0.24,0.36,l))/* 17.3: auch helles, türkises Wasser */)*smoothstep(0.4,1.8,dh)*(1.0-smoothstep(50.0,90.0,dh));
   ph=mix(ph,mix(vec3(0.040,0.062,0.022),vec3(0.075,0.095,0.040),vn(vWP.xz*0.05))*(0.7+0.6*vn(vWP.xz*0.4)),wl);}}
  diffuseColor.rgb=mix(diffuseColor.rgb,seasonPhoto(ph,vWP,orSea),oM);}}
`;

// Baumkronen im Luftbild (Übersichtsbild): Code wie crownAt in wald.js, -1 = noch kein Bild
const READY=[];export const onOrthoReady=f=>READY.push(f);
export function orthoTree(x,z){const R=orthoAt(x,z);if(!R||!R.pix)return -1;const [E,N]=toEN(R,x,z);
  return crownAt(R.pix,R.pw,R.ph,Math.floor((E/1000-R.e0)*R.T),Math.floor((R.n1-N/1000)*R.T),true);}
// Befestigte Fläche im Luftbild (Asphalt, Beton): grau, wenig Farbe, nicht grün. -1 = kein Luftbild
export function orthoPaved(x,z,grau=24){const R=orthoAt(x,z);if(!R||!R.pix)return -1;const [E,N]=toEN(R,x,z);
  const px=Math.floor((E/1000-R.e0)*R.T),py=Math.floor((R.n1-N/1000)*R.T);let r=0,g=0,b=0,n=0;
  for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++){const X=px+dx,Y=py+dy;if(X<0||Y<0||X>=R.pw||Y>=R.ph)continue;const o=(Y*R.pw+X)*4;r+=R.pix[o];g+=R.pix[o+1];b+=R.pix[o+2];n++;}
  if(!n)return -1;r/=n;g/=n;b/=n;const l=(r+g+b)/3,sat=Math.max(r,g,b)-Math.min(r,g,b);
  return(sat<grau&&l>50&&l<225&&!(g>r+5&&g>b+3))?1:0;}
// Laden: Übersichtsbilder sofort (Atlas je Gebiet), scharfe Kacheln je nach Kameraposition
export function initOrtho(renderer){
  const cache=new Map(),slots=[null,null,null,null],loader=new THREE.TextureLoader();let last=-1,slotDirty=true;
  const aniso=renderer.capabilities.getMaxAnisotropy();
  const loadImg=src=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src;});
  // 16.34 (Punkt 66): Handy – nur Gebiete in der Nähe laden (eines nach dem anderen) und ferne wieder freigeben; alle zehn auf einmal brauchten rund 270 MB (Zeichenfläche, Bildpunkte, Grafikspeicher). Die Zeichenfläche wird überall freigegeben, sobald das Bild auf der Grafikkarte liegt
  let holt=false;const holen=async(R,ri)=>{holt=true;const nx=R.e1-R.e0,ny=R.n1-R.n0,T=R.T,cv=document.createElement('canvas');cv.width=nx*T;cv.height=ny*T;const c=cv.getContext('2d',{willReadFrequently:LOWMEM});
    const im=await loadImg(url('u_'+R.id,'avif'));if(im&&c)c.drawImage(im,0,0,cv.width,cv.height);if(im&&LOWMEM)im.src='';try{R.pix=c.getImageData(0,0,cv.width,cv.height).data;R.pw=cv.width;R.ph=cv.height;}catch(e){}
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=aniso;tx.wrapS=tx.wrapT=THREE.ClampToEdgeWrapping;tx.onUpdate=()=>{tx.onUpdate=null;cv.width=cv.height=1;};
    if(LOWMEM)renderer.initTexture(tx);R.tex=tx;last=-1;slotDirty=true;holt=false;
    for(const f of READY)f(R);};
  if(!LOWMEM)ORTHO_REGIONS.forEach(holen);
  if(LOWMEM)for(const R of ORTHO_REGIONS)R.T=Math.min(R.T,256);
  const sparsam=cp=>{let best=null,bd=22000;ORTHO_REGIONS.forEach((R,ri)=>{const d=regionDist(R,cp.x,cp.z);if(R.tex){if(d>45000){if(SLOT.includes(R)){const i=SLOT.indexOf(R);setSlot(i,null);}R.tex.dispose();R.tex=null;R.pix=null;slotDirty=true;}}else if(d<bd){bd=d;best=[R,ri];}});if(best&&!holt)holen(...best);};

  // scharfe Kacheln (2048²): im Hintergrund dekodieren, dann höchstens eine je Bild auf die Grafikkarte (sonst Hänger beim Nachladen)
  const PEND=[],bitmapOK=typeof createImageBitmap==='function';
  const done=(o,t)=>{t.needsUpdate=true;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;PEND.push({o,t});};
  const get=(ri,e,n)=>{const key=ri+'_'+e+'_'+n;let o=cache.get(key);if(!o){o={key,ri,e,n,tex:null,used:0};cache.set(key,o);const K=kachel(ORTHO_REGIONS[ri],e,n);
      if(bitmapOK)K.then(b=>bildAus(b,LOWMEM?{imageOrientation:'flipY',resizeWidth:1024,resizeHeight:1024}:{imageOrientation:'flipY'}))
        .then(bm=>{const t=new THREE.Texture(bm);t.flipY=false;if(LOWMEM)t.onUpdate=()=>{t.onUpdate=null;bm.close();};done(o,t);}).catch(()=>setTimeout(()=>cache.delete(key),20000));
      else K.then(b=>{const u=URL.createObjectURL(b);loader.load(u,t=>{URL.revokeObjectURL(u);done(o,t);});}).catch(()=>setTimeout(()=>cache.delete(key),20000));}
    o.used=performance.now();return o;};
  return function update(cp,agl){
    if(PEND.length){const {o,t}=PEND.shift();if(cache.get(o.key)===o){renderer.initTexture(t);o.tex=t;last=-1;}else{t.dispose();if(t.image&&t.image.close)t.image.close();}}
    const now=performance.now();if(now-last<400)return;last=now;if(STUFE>2)return;if(LOWMEM)sparsam(cp);
    // die zwei nächsten geladenen Gebiete in die Shader-Plätze (ein Gebiet behält seinen Platz)
    const near=ORTHO_REGIONS.filter(R=>R.tex).map(R=>({R,d:regionDist(R,cp.x,cp.z)})).sort((a,b)=>a.d-b.d).slice(0,2).map(o=>o.R);
    if(slotDirty||near.some(R=>!SLOT.includes(R))||SLOT.some(R=>R&&!near.includes(R))){slotDirty=false;
      const nx=[SLOT[0]&&near.includes(SLOT[0])?SLOT[0]:null,SLOT[1]&&near.includes(SLOT[1])?SLOT[1]:null];
      for(const R of near)if(!nx.includes(R))nx[nx[0]?1:0]=R;setSlot(0,nx[0]);setSlot(1,nx[1]);}
    // die vier nächsten Kacheln (nur unterhalb ~3500 m über Grund – darüber reicht das Übersichtsbild)
    const want=[];if(agl<3500)ORTHO_REGIONS.forEach((R,ri)=>{if(!SLOT.includes(R))return;const [E,N]=toEN(R,cp.x,cp.z);
      for(let e=R.e0;e<R.e1;e++)for(let n=R.n0;n<R.n1;n++){if(R.skip&&R.skip.includes(e+'_'+n))continue;const dx=Math.max(0,e*1000-E,E-(e+1)*1000),dy=Math.max(0,n*1000-N,N-(n+1)*1000),d=Math.hypot(dx,dy);if(d<2200)want.push({ri,e,n,d});}});
    want.sort((a,b)=>a.d-b.d);const sel=want.slice(0,LOWMEM?2:4).map(w=>get(w.ri,w.e,w.n));
    // Plätze stabil halten: was schon geladen ist, bleibt im gleichen Platz
    const next=[null,null,null,null];sel.forEach(o=>{const i=slots.indexOf(o);if(i>=0&&o.tex)next[i]=o;});
    sel.forEach(o=>{if(next.includes(o)||!o.tex)return;const i=next.indexOf(null);if(i>=0)next[i]=o;});
    for(let i=0;i<4;i++){slots[i]=next[i];const o=next[i],H=ORU.orHT.value[i];ORU['orH'+i].value=o?o.tex:blank;const R=o&&ORTHO_REGIONS[o.ri],sl=R?SLOT.indexOf(R):-1;if(o&&sl>=0)H.set((o.e-R.e0)*1000,(o.n-R.n0)*1000,1,sl);else{H.set(0,0,0,0);ORU['orH'+i].value=blank;}}
    // Speicher: höchstens 8 scharfe Kacheln behalten
    const KEEP=LOWMEM?3:8;if(cache.size>KEEP){const arr=[...cache.values()].filter(o=>!slots.includes(o)).sort((a,b)=>a.used-b.used);while(cache.size>KEEP&&arr.length){const o=arr.shift();if(o.tex){o.tex.dispose();if(o.tex.image&&o.tex.image.close)o.tex.image.close();}cache.delete(o.key);}}};
}
