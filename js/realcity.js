// Echte Gebäude aus swissBUILDINGS3D 3.0 (Quelle: swisstopo) für ausgewählte Städte
// Datei: data/buildings.bin (gzip) – pro 1-km-Kachel Gebäude-Köpfe, Positions-Deltas (Byte-Ebenen) und Index-Codes
import {FERN} from './device.js';
import {bytesOf} from './dataload.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ORU,ORTHO_GLSL_HEAD,inAirportArea} from './ortho.js';
import {BUILDINGS} from './swissdata.js';
import {nightU,litU} from './gfx.js';
import {lotrecht} from './lotrecht.js';
import {toXZ,rwObstacle,FLATS,toLocal,AIRPORTS} from './worldgen.js';
// grosse Bauten neben der Piste (Fracht, Werft, Feuerwehr) auch ohne eingezeichnetes Vorfeld; Zürich hat genaue Flächen (ortho.js)
const MIL=AIRPORTS.filter(A=>A.mil).slice(0,6),uMil={value:Array.from({length:6},(_,i)=>new THREE.Vector3(MIL[i]?MIL[i].x:0,MIL[i]?MIL[i].z:0,MIL[i]?MIL[i].len*.5+500:0))},milNah=(x,z)=>MIL.some(A=>Math.hypot(A.x-x,A.z-z)<A.len*.5+500);// 17.23: Armeeflugplätze: Hallen in gedecktem Grün statt Glasfassaden
const ZA=AIRPORTS.find(A=>A.icao==='LSZH'),ZRHnah=(x,z)=>!!ZA&&Math.hypot(ZA.x-x,ZA.z-z)<4500;/* lange Glasdocks gibt es nur in Zürich; an kleineren Plätzen sind grosse Bauten Hallen */
const flugNah=(x,z)=>AIRPORTS.some(A=>{if(A.icao==='LSZH'||A.len<900)return false;const l=toLocal(A,x,z);return Math.abs(l.across)<620&&Math.abs(l.along)<A.len/2+150;});
import {hitIndex,FILT} from './osmhouses.js';
import {amGate} from './airports3d.js';
// Wahrzeichen: Gebäude im Umkreis bekommen ein eigenes Aussehen (Art 2 = Sandstein mit Kupfer- oder Schieferdach, 6 = roter Sandstein mit bunten Ziegeln)
// tint < 128 → grünes Kupferdach, sonst dunkles Dach; nachts werden Kirchen und Wahrzeichen angestrahlt
const LANDMARKS=[
  {n:'Bundeshaus',lat:46.94680,lon:7.44425,r:55,hMin:30,ty:2,tint:30},
  {n:'Zytglogge',lat:46.94797,lon:7.44781,r:9,hMin:25,ty:2,tint:230,clock:{d:3.4,dy:11,h:30}},
  {n:'Basler Münster',lat:47.55642,lon:7.59231,r:45,hMin:20,ty:6,tint:60},
  {n:'Kathedrale St. Gallen',lat:47.42335,lon:9.37730,r:45,hMin:20,ty:2,tint:30},
  {n:'Prime Tower',lat:47.38617,lon:8.51726,r:30,hMin:80,ty:7,tint:128},
  {n:'Cathédrale Saint-Pierre',lat:46.20100,lon:6.14848,r:40,hMin:40,ty:2,tint:30},
  {n:'Grossmünster',lat:47.37002,lon:8.54403,r:32,hMin:22,ty:2,tint:230},
  {n:'Fraumünster',lat:47.36962,lon:8.54127,r:26,hMin:18,ty:2,tint:30,clock:{d:3.6,dy:3,h:70}},
  {n:'St. Peter',lat:47.37112,lon:8.54097,r:30,hMin:22,ty:2,tint:230,clock:{d:8.7,dy:6,h:55}},
  {n:'Stadtkirche Zofingen',lat:47.28884,lon:7.94527,r:22,hMin:14,ty:2,tint:230,clock:{d:2.6,dy:3,h:45}}].map(L=>({...L,...toXZ(L.lat,L.lon)}));

export async function loadRealCity(){
  const u8=await bytesOf(BUILDINGS);
  if(String.fromCharCode(u8[0],u8[1],u8[2],u8[3])!=='SSB2')throw new Error('Gebäudedaten: falsches Format');
  const hl=u8[4]|(u8[5]<<8)|(u8[6]<<16)|(u8[7]<<24);
  const H=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+hl)));
  return {H,data:u8,base:8+hl};
}

// Abdeckung: Vierecke (Kachelgrenzen) – dort werden keine generierten Häuser gebaut
// apOnly: nur die Flugplatz-Quadrate (9. Wert) – dort stehen auch die echten Flughafengebäude
export function coverTest(RC,apOnly){
  if(!RC)return ()=>false;
  const Q=RC.H.cover.filter(c=>!apOnly||c.length>8).map(c=>{const p=[[c[0],c[1]],[c[2],c[3]],[c[4],c[5]],[c[6],c[7]]];
    const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);return {p,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};});
  return (x,z)=>{for(const q of Q){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1)continue;let s=0,ok=true;
    for(let i=0;i<4;i++){const a=q.p[i],b=q.p[(i+1)&3],c=(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);if(c===0)continue;const sg=c>0?1:-1;if(!s)s=sg;else if(sg!==s){ok=false;break;}}
    if(ok)return true;}return false;};
}

function cityMaterial(){
  const m=new THREE.MeshStandardMaterial({roughness:0.86,metalness:0.0,side:THREE.DoubleSide,flatShading:true});
  m.onBeforeCompile=sh=>{
    sh.uniforms.uNight=nightU;sh.uniforms.uMil=uMil;sh.uniforms.uLit=litU;Object.assign(sh.uniforms,ORU);
    // 15.20 (Arbeitsliste 20/22): ab 1,2 km zur Luftbildfarbe hin abtönen – keine grellweissen Klötze an fernen Hängen
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_fragment>','{float hk=smoothstep(1000.0,6000.0,distance(vWP.xz,cameraPosition.xz));vec4 h4=orthoAt(vWP.xz);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*0.75,h4.rgb*0.95,h4.a),hk*0.6);}\n#include <lights_physical_fragment>');
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aInfo;varying vec2 vInfo;varying vec3 vWP;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvInfo=aInfo;vWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uNight,uLit;uniform vec3 uMil[6];varying vec2 vInfo;varying vec3 vWP;
${FILT}float winLit;float winMask;float farLit;float glassM;float metA;float cool;float flood;
${ORTHO_GLSL_HEAD}
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// Dachfarbe aus scharfen Luftbildern: mitgelieferte Kacheln und Stream-Ebenen 0,5 m / 2 m (gröbere Ebenen verschmieren Dach und Garten)
vec4 roofPhoto(vec2 wp){vec4 s=orthoStatic(wp);if(s.a>0.999)return s;vec4 a=stLvl(stT1,stL[1],wp),b=stLvl(stT0,stL[0],wp);a.rgb=mix(a.rgb,b.rgb,b.a);a.a=max(a.a,b.a);a.rgb*=orGain;
 float A=s.a+a.a*(1.0-s.a);return vec4((s.rgb*s.a+a.rgb*a.a*(1.0-s.a))/max(A,1e-4),A);}`)
      .replace('#include <map_fragment>',`#include <map_fragment>
vec3 nW=normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.0)*viewMatrix).xyz);/* 16.26: aus der Blickposition (kleine Zahlen), sonst rauscht die Wandrichtung */if(dot(nW,cameraPosition-vWP)<0.0)nW=-nW;
float t=floor(vInfo.x+0.5)/255.0;float k=floor(vInfo.y+0.5);/* 16.30: gerundet, sonst rauschen die Zufallswerte je Bildpunkt */winLit=0.0;winMask=0.0;farLit=0.0;glassM=0.0;metA=0.0;cool=0.0;flood=0.0;
vec3 c;
if(abs(nW.y)<0.4&&k>15.5){
  // Flughafengebäude: Glasfassaden, Metallpaneele, Fensterbänder
  float sub=floor((k-16.0)/48.0),hb=k-16.0-sub*48.0;float hA=vWP.y-(200.0+floor(vInfo.x+0.5)*2.0);
  /* 17.23: Grenze nicht bei genau 45 Grad – dort liegen in Genf alle Gebäude, die Wahl der Achse sprang von Bildpunkt zu Bildpunkt (ausgefranste Fenster) */float u=abs(nW.x)*1.17>abs(nW.z)?vWP.z:vWP.x;float vr=hh(vec2(floor(vInfo.x+0.5)*1.7+3.0,floor(hb+0.5)*2.3+floor(vInfo.x+0.5)));/* 16.30: je Gebäude statt je 40-m-Feld, vorher wechselte die Farbe mitten in der Wand */
  float top=step(hb-1.1,hA);cool=1.0;
  // 16.30: Blick in die Räume hinter dem Glas (Decke mit Lichtbändern, Boden, Rückwand), Brüstungen je Geschoss, Paneelfugen, Schmutz am Sockel, Schatten unter der Dachkante
  float nah=1.0-smoothstep(140.0,420.0,distance(vWP,cameraPosition));float innen=0.35;
  if(nah>0.0&&(sub<0.5||(sub>1.5&&sub<2.5))){vec3 vd=normalize(vWP-cameraPosition);float dn=max(0.06,-dot(vd,nW)),fhR=sub<0.5?4.2:3.7;vec2 di=vec2(abs(nW.x)*1.17>abs(nW.z)?vd.z:vd.x,vd.y)/dn;vec2 rp=vec2(mod(u,6.0),mod(hA,fhR));
    float tx=(di.x>0.0?6.0-rp.x:rp.x)/max(1e-3,abs(di.x)),ty=(di.y>0.0?fhR-rp.y:rp.y)/max(1e-3,abs(di.y)),tm=min(min(tx,ty),7.0);float hr=hh(floor(vec2(u/6.0,hA/fhR))+vr);
    if(ty<=tm+1e-4)innen=di.y>0.0?0.42+0.9*step(0.72,fract(tm/2.1))*step(0.3,hr):0.20+0.10*step(0.5,fract(tm/1.2));else if(tx<=tm+1e-4)innen=0.34;else innen=0.26+0.22*hr;innen*=exp(-tm*0.13);innen=mix(0.35,innen,nah);}
  if(sub<0.5){
    vec2 g=vec2(u/1.5,hA/4.2);vec2 f=fract(g);float aa=fwidth(g.x)+fwidth(g.y);float fade=1.0-smoothstep(0.15,0.6,aa);float fy=1.0-smoothstep(0.15,0.6,fwidth(g.y));
    vec2 ff=vec2(max(fwidth(u),1e-3),max(fwidth(vWP.y),1e-3));float fr=1.0-fst(u-0.045,ff.x,1.5,1.41)*fst(hA-0.10,ff.y,4.2,4.02);float br=mix(0.22,step(0.78,f.y),fy);
    fr=max(fr,top);if(hA<0.4)fr=1.0;
    vec3 gc=mix(vec3(0.50,0.58,0.64),vec3(0.55,0.61,0.64),vr)*(0.92+0.16*hh(floor(g)+vr)*fade);gc*=mix(1.0,0.45+innen*1.15,0.75*nah);
    vec3 pc=mix(vec3(0.47,0.52,0.56),vec3(0.60,0.62,0.63),vr);
    c=mix(mix(gc,pc,br),vec3(0.70,0.72,0.74),fr);glassM=(1.0-fr)*(1.0-0.75*br);
    winMask=glassM;winLit=(1.0-fr)*(1.0-br)*fade*step(0.3,hh(floor(g/vec2(4.0,1.0))+vec2(t*13.0,vr)))*(0.25+1.1*innen);farLit=(1.0-fade)*0.07;
  }else if(sub<1.5){
    float rb=u/0.55;float rs=1.0-smoothstep(0.1,0.5,fwidth(rb));vec2 pn=vec2(u/6.6,hA/3.2);float ps=1.0-smoothstep(0.03,0.2,fwidth(pn.x)+fwidth(pn.y));
    vec3 h0=vr<0.35?vec3(0.83,0.84,0.85):vr<0.6?vec3(0.72,0.75,0.78):vr<0.8?vec3(0.80,0.79,0.75):vec3(0.60,0.65,0.70);
    c=h0*(0.97+0.05*hh(floor(pn)+vr*7.0)*ps);c*=1.0-0.13*rs*smoothstep(0.26,0.5,abs(fract(rb)-0.5));
    c*=1.0-0.22*ps*max(1.0-step(0.022,fract(pn.y)),1.0-step(0.012,fract(pn.x)));
    float cb=step(hb-4.6,hA)*step(hA,hb-2.6);vec2 g=vec2(u/2.0,0.0);float fade=1.0-smoothstep(0.15,0.6,fwidth(g.x));
    float win=cb*step(0.06,fract(g.x))*fade;c*=1.0-0.10*step(hA,hb-4.6)*smoothstep(hb-9.0,hb-4.6,hA)*hh(floor(vec2(u*1.7,1.0)))*ps;c=mix(c,vec3(0.50,0.57,0.62),win);glassM=win;winMask=win;winLit=win*0.25;
    if(top>0.5)c=vec3(0.52,0.55,0.58);if(hA<0.9)c=vec3(0.44,0.44,0.43);metA=0.25;
    // Tore: jedes dritte Feld ein Rolltor mit Rahmen
    float tf=floor(u/6.6),tu=fract(u/6.6)*6.6;if(hb>7.0&&hh(vec2(tf,floor(vr*50.0)))<0.3){float to=step(0.9,tu)*step(tu,5.7)*step(hA,4.6),ra=step(0.7,tu)*step(tu,5.9)*step(hA,4.8);c=mix(c,vec3(0.36,0.39,0.42),ra*ps);c=mix(c,mix(vec3(0.62,0.64,0.65),vec3(0.30,0.42,0.55),step(0.7,vr))*(1.0-0.16*step(0.86,fract(hA/0.55))),to*ps);}
    // 17.23: hohe Hallen mit grossen Schiebetoren: sechs bis sieben Flügel auf Schienen, Lichtband, Rahmen – vorher eine leere Wand
    if(hb>11.0){float hf=floor(u/46.0),hu=mod(u,46.0)-3.0;if(hh(vec2(hf,floor(vr*70.0)+2.0))<0.62){float HT=min(hb-3.2,18.5),qs=1.0-smoothstep(0.05,0.35,fwidth(u)),im=step(0.0,hu)*step(hu,40.0)*step(hA,HT),ra=step(-0.7,hu)*step(hu,40.7)*step(hA,HT+0.9);
      float pt=hu/5.714,pf=fract(pt),pi=floor(pt);vec3 tc=mix(vec3(0.60,0.64,0.67),vec3(0.36,0.46,0.55),step(0.6,fract(vr*7.3)))*(0.93+0.09*mod(pi,2.0));tc*=1.0-0.35*qs*(1.0-step(0.022,pf));tc*=1.0-0.10*qs*step(0.90,fract(hu/0.6))*(1.0-step(HT*0.58,hA));
      float lb=step(HT*0.60,hA)*step(hA,HT*0.76)*step(0.05,pf)*step(pf,0.95),sp=step(0.05,fract(pf*4.0))*step(0.06,fract((hA-HT*0.60)/1.4));tc=mix(tc,mix(vec3(0.42,0.50,0.55),vec3(0.62,0.66,0.68),1.0-mix(1.0,sp,qs)),lb);tc*=1.0-0.5*step(hA,0.35);tc*=1.0-0.22*smoothstep(HT-1.6,HT,hA);
      c=mix(c,vec3(0.40,0.43,0.46),ra);c=mix(c,tc,im);float g1=lb*im*mix(1.0,sp,qs);glassM=max(glassM*(1.0-im),g1*0.8);winMask=glassM;winLit=mix(winLit,g1*0.55,im);}}
  }else if(sub<2.5){
    vec2 g=vec2(u/1.35,hA/3.7);vec2 f=fract(g);float aa=fwidth(g.x)+fwidth(g.y);float fade=1.0-smoothstep(0.15,0.6,aa);
    float win=step(0.27,f.y)*step(f.y,0.84)*step(0.06,f.x);if(hA<4.2)win=step(0.35,hA)*step(hA,3.7)*step(0.04,f.x);
    win*=1.0-top;float w2=win*fade;
    c=mix(vec3(0.82,0.83,0.83),vec3(0.70,0.72,0.73),step(0.6,vr))-0.05*vr;c*=1.0-0.14*fade*(1.0-step(0.03,fract(u/2.7)))*(1.0-win);c*=1.0-0.12*smoothstep(0.27,0.05,f.y)*fade*hh(vec2(floor(g.x*2.0),3.0));
    vec3 g2=vec3(0.52,0.58,0.62)*(0.88+0.24*hh(floor(g))*fade);g2*=mix(1.0,0.45+innen*1.15,0.75*nah);float sto=step(0.72,hh(floor(g)+vr*3.0))*step(0.84-0.40*hh(floor(g)*1.7),f.y);g2=mix(g2,vec3(0.66,0.67,0.67),sto*0.85);
    c=mix(c,g2,w2);c=mix(c,vec3(0.45,0.51,0.56),(1.0-fade)*0.5*(1.0-top));glassM=(1.0-fade)*0.45*(1.0-top);
    glassM=max(glassM,w2*(1.0-0.6*sto));winMask=w2;winLit=w2*step(0.5,hh(floor(g)+vec2(t*7.0,vr)))*(0.3+innen);farLit=(1.0-fade)*0.07;
    // aus der Ferne: einzelne Fenster nicht mehr auflösbar, Geschosse schon → durchgehende Fensterbänder statt weisser Wand
    float fadeY=1.0-smoothstep(0.15,0.6,fwidth(g.y));float wb=step(0.27,f.y)*step(f.y,0.84)*(1.0-top)*step(4.2,hA)*fadeY*(1.0-fade)*0.85;
    c=mix(c,vec3(0.50,0.56,0.61),wb);glassM=max(glassM,wb);winMask=max(winMask,wb);
  }else if(sub>3.5){// 16.30: Kontrollturm – Sichtbeton mit Schalungsfugen, schmales Fensterband für die Treppe
    float ps=1.0-smoothstep(0.05,0.3,fwidth(hA/2.7)+fwidth(u/1.35));c=vec3(0.74,0.74,0.72)*(0.95+0.07*hh(floor(vec2(u/2.7,hA/2.7)))*ps);c*=1.0-0.15*ps*max(1.0-step(0.02,fract(hA/2.7)),1.0-step(0.03,fract(u/2.7)));
    float w=step(abs(fract(u/5.4)-0.5),0.09)*step(fract(hA/2.7),0.72)*step(1.0,hA)*step(hA,hb-8.0)*ps;c=mix(c,vec3(0.45,0.52,0.57),w);glassM=w;winMask=w;winLit=w*0.5;if(hA<0.6)c*=0.75;
  }else{
    float rb=u/0.5;float rs=1.0-smoothstep(0.1,0.5,fwidth(rb));
    c=mix(vec3(0.80,0.81,0.82),vec3(0.72,0.73,0.72),vr)*(1.0-0.06*rs*smoothstep(0.3,0.5,abs(fract(rb)-0.5)));
    c*=0.96+0.07*hh(floor(vec2(u/5.0,hA/2.8))+vr*9.0)*rs;
    // 17.23: Nebengebäude mit Fensterband, Toren und Türen
    {float ab=1.0-smoothstep(0.1,0.5,fwidth(u)),bf=floor(u/5.0),bu=mod(u,5.0),h1=hh(vec2(bf,floor(vr*40.0)+5.0));if(hb>3.2){float th=min(hb-0.9,3.6);if(h1<0.30){float to=step(0.7,bu)*step(bu,4.3)*step(hA,th),rr=step(0.5,bu)*step(bu,4.5)*step(hA,th+0.2);c=mix(c,vec3(0.38,0.40,0.42),rr*ab);c=mix(c,mix(vec3(0.66,0.67,0.67),vec3(0.35,0.45,0.56),step(0.55,vr))*(1.0-0.14*step(0.84,fract(hA/0.5))),to*ab);}
      else{float y0=min(1.15,hb*0.3),fw=step(y0,hA)*step(hA,min(y0+1.35,hb-0.8))*step(0.35,bu)*step(bu,4.65)*step(0.06,fract((bu-0.35)/1.075));fw*=step(h1,0.86);c=mix(c,vec3(0.46,0.53,0.57),fw*ab);glassM=fw*ab;winMask=glassM;winLit=fw*ab*step(0.45,h1)*0.5;if(h1>0.86){float tu=step(1.9,bu)*step(bu,2.95)*step(hA,2.15);c=mix(c,vec3(0.30,0.34,0.38),tu*ab);}}}}c*=1.0-0.18*rs*(1.0-step(0.03,fract(hA/2.8)));if(hA<0.5)c*=0.7;if(top>0.5)c*=0.85;metA=0.2;
  }
  if(sub>0.5&&(sub<1.5||sub>2.5&&sub<3.5))for(int i=0;i<6;i++)if(distance(vWP.xz,uMil[i].xy)<uMil[i].z){c=mix(vec3(dot(c,vec3(0.33))),c,0.45)*mix(vec3(0.84,0.92,0.70),vec3(0.93,0.88,0.73),step(0.55,vr));break;}
  c*=mix(0.70,1.0,smoothstep(-0.2,2.6,hA))*mix(1.0,0.86,smoothstep(hb-2.4,hb-1.1,hA)*(1.0-top));
}else if(abs(nW.y)<0.4){
  // 17.24: verputzte Wände in den Farben einer Schweizer Kleinstadt (vorher fast alle weiss)
  {float t9=fract(t*51.0)*9.0;c=t9<1.0?vec3(0.80,0.77,0.71):t9<2.0?vec3(0.77,0.71,0.61):t9<3.0?vec3(0.83,0.82,0.78):t9<4.0?vec3(0.70,0.68,0.64):t9<5.0?vec3(0.81,0.74,0.57):t9<6.0?vec3(0.76,0.64,0.55):t9<7.0?vec3(0.68,0.71,0.71):t9<8.0?vec3(0.80,0.71,0.65):vec3(0.68,0.69,0.60);}
  if(k>0.5&&k<1.5)c=mix(vec3(0.55,0.62,0.68),vec3(0.78,0.78,0.76),step(0.5,t));
  else if(k>1.5&&k<2.5)c=vec3(0.80,0.76,0.68);
  else if(k>2.5&&k<3.5)c=vec3(0.78,0.78,0.77);
  else if(k>3.5&&k<4.5)c=vec3(0.86,0.90,0.90);
  else if(k>5.5&&k<6.5)c=vec3(0.60,0.33,0.27)*(0.92+0.08*hh(floor(vWP.xz*0.5)+floor(vWP.y)));
  else if(k>6.5&&k<7.5){c=vec3(0.22,0.33,0.32)*(0.92+0.16*step(0.82,fract((vWP.y-0.8)/3.9)));glassM=0.9;winMask=0.5;winLit=0.35*step(0.55,hh(floor(vec2(vWP.x+vWP.z,vWP.y)/vec2(4.0,3.9))));}
  else if(k>7.5&&k<9.5){// Kirche/Wahrzeichen: Sandstein in Lagen, hohe Spitzbogenfenster unten, schräge Turmhelme in Dachfarbe
    float hG=vWP.y-(250.0+2.0*vInfo.x);float u=abs(nW.x)*1.17>abs(nW.z)?vWP.z:vWP.x;
    float sAA=1.0-smoothstep(0.25,0.8,fwidth(u/1.1)+fwidth(vWP.y/0.55));
    c=vec3(0.80,0.75,0.66)*(1.0+sAA*(0.06*hh(floor(vec2(u/1.1,vWP.y/0.55)))-0.03))*(1.0-0.05*sAA*step(0.92,fract(vWP.y/0.55)));
    vec2 g=vec2(u/4.4,hG);float fx=abs(fract(g.x)-0.5);float aa=fwidth(g.x);float fade=1.0-smoothstep(0.08,0.3,aa);
    float arch=step(hG,10.0+0.55*sqrt(max(0.0,1.0-(fx/0.14)*(fx/0.14))))*step(3.2,hG)*step(fx,0.14);
    float bel=step(abs(fract(g.x*1.6)-0.5),0.12)*step(0.0,hG-22.0)*step(fract((hG-22.0)/9.0),0.32)*step(hG,60.0);
    float w=max(arch,bel*0.8)*fade;c=mix(c,vec3(0.13,0.14,0.19),w*0.85);winMask=w*0.5;winLit=arch*fade*0.45*step(0.35,hh(floor(g)+vec2(t*5.0,1.0)));
    if(nW.y>0.04||hG>52.0){c=k<8.5?vec3(0.32,0.52,0.43):vec3(0.29,0.29,0.31);winMask=0.0;winLit=0.0;}}
  else if(k>4.5)c=vec3(0.62,0.60,0.56);
  // Kirchen und Wahrzeichen: nachts von unten angestrahlt
  if((k>1.5&&k<2.5)||(k>5.5&&k<9.5&&!(k>6.5&&k<7.5)))flood=0.5;
  if(k>5.5&&k<6.5&&nW.y>0.12){vec2 q=floor(vec2(vWP.x+vWP.z,vWP.x-vWP.z)/2.6);float h3=fract((q.x+q.y*2.0)/3.0);c=h3<0.3?vec3(0.52,0.24,0.17):h3<0.62?vec3(0.66,0.55,0.26):vec3(0.27,0.36,0.29);}
  if(k<1.5||(k>1.5&&k<2.5)){
    float u=abs(nW.x)*1.17>abs(nW.z)?vWP.z:vWP.x;float tall=step(0.5,k)*step(k,1.5);
    // 15.24 (20): flächengetreu gefilterte Fenster mit hellem Rahmen, Wohnhäuser teils mit Fensterläden, Hochhäuser mit Bändern
    float fh=tall>0.5?3.4:2.9,cw=tall>0.5?2.4:3.0+0.9*fract(t*5.3),ww=tall>0.5?1.95:1.05+0.35*fract(t*9.1),hw=tall>0.5?1.7:1.35,sl=tall>0.5?1.0:0.95,y=vWP.y-0.8;vec2 ff=vec2(max(fwidth(u),0.012),max(fwidth(vWP.y),0.012));
    vec2 id=vec2(floor(u/cw),floor(y/fh));float nr=1.0-smoothstep(0.12,0.6,max(ff.x,ff.y)),o=(cw-ww)*0.5;float has=mix(0.9,step(0.1,hh(id*1.3+t*17.0)),nr);if(tall>0.5)has=1.0;
    float wy=fst(y-sl,ff.y,fh,hw),w=fst(u-o,ff.x,cw,ww)*wy*has,ig,wi;
    // 17.24: Fenster sitzen 16 cm tief in der Wand (Rahmen und Glas entlang des Blickstrahls verschoben)
    vec3 vd=vWP-cameraPosition,rs_=vd/max(0.08*length(vd),-dot(vd,nW))+nW;vec2 pr=clamp(vec2(abs(nW.x)*1.17>abs(nW.z)?rs_.z:rs_.x,rs_.y),-4.0,4.0)*nr,p2=vec2(u,y)+pr*0.16,p3=vec2(u,y)+pr*0.42;
    wi=fst(p2.x-o,ff.x,cw,ww)*fst(p2.y-sl,ff.y,fh,hw)*w;ig=fst(p2.x-o-0.08,ff.x,cw,ww-0.16)*fst(p2.y-sl-0.08,ff.y,fh,hw-0.16)*w;if(tall<0.5)ig*=1.0-0.9*fst(p2.x-cw*0.5+0.03,ff.x,cw,0.06);
    float st_=k>1.5?0.35:1.0;/* 17.4: jedes Haus hat seine eigene Belegung (manche ganz dunkel), zwei Fenster gehören zu einem Zimmer, wenige sind hell, die meisten gedämpft; Rollläden halb oder ganz unten */float oc=clamp(uLit*(0.12+1.75*pow(hh(vec2(t*413.0,3.0)),1.5)),0.0,0.92),hf=hh(floor(vWP.xz/5.0)+floor(vWP.y/3.0)*3.1+t);winMask=ig*st_;farLit=smoothstep(0.6,1.7,max(ff.x,ff.y))*step(1.0-oc*0.75,hf)*(0.05+0.30*hf*fract(hf*37.0))*(k>1.5?0.3:1.0);/* 17.2: erst, wenn die Fenster selbst nicht mehr zu sehen sind – vorher leuchteten ganze Wandfelder */
    vec2 rm=vec2(floor(id.x*0.5),id.y);float r=hh(rm+vec2(t*91.0,t*37.0)),hb2=hh(rm*1.7+t),wf=clamp((mod(y,fh)-sl)/hw,0.0,1.0),ro=hh(id*3.1+t*5.0),roll=ro>0.62?smoothstep(0.0,0.04,wf-(1.0-ro)*2.4)*(1.0-0.05):0.0;winLit=winMask*mix(oc*0.42,step(1.0-oc,r)*(0.10+1.15*hb2*hb2*hb2+0.22*hb2)*(0.62+0.55*wf)*(1.0-roll*nr),1.0-smoothstep(0.55,1.5,max(ff.x,ff.y)));cool=nr*pow(hh(rm*2.3+t*3.0),3.0);
    {vec2 pq=vec2(u,y)+t*97.0;c*=0.93+0.07*vrn(pq*0.55)+0.035*vrn(pq*3.1)*nr;c*=1.0-0.07*smoothstep(0.55,0.95,vrn(vec2(pq.x*1.9,y*0.16+t*71.0)))*nr;}
    if(k<0.5){float lad=step(0.55,fract(t*13.7))*(fst(u-o+0.5,ff.x,cw,ww+1.0)*wy*has-w);float s3=fract(t*31.0);vec3 lc=s3<0.35?vec3(0.27,0.40,0.32):s3<0.65?vec3(0.42,0.30,0.22):vec3(0.46,0.48,0.49);c=mix(c,lc*(0.85+0.15*fst(y,ff.y,0.12,0.09)),clamp(lad,0.0,1.0));}
    if(k<0.5){float si=fst(u-o+0.07,ff.x,cw,ww+0.14)*has;c*=1.0-0.15*si*fst(y-sl+0.24,ff.y,fh,0.16);c=mix(c,vec3(0.73,0.72,0.70),si*fst(y-sl+0.09,ff.y,fh,0.09));}/* Fensterbank */
    c=mix(c,c*(p2.y-sl-floor((y-sl)/fh)*fh>hw?0.66:0.82),clamp(w-wi,0.0,1.0)*st_);float fa=fract(t*23.0);c=mix(c,fa<0.62?vec3(0.80,0.79,0.77):fa<0.82?vec3(0.33,0.34,0.35):vec3(0.52,0.41,0.31),clamp(wi-ig,0.0,1.0)*st_*(tall>0.5?0.5:1.0));
    vec3 gl=vec3(0.21,0.24,0.28)+vec3(0.08,0.10,0.12)*tall;if(nr>0.0&&k<1.5){float xw=(mod(p3.x,cw)-o)/ww,yw=(mod(p3.y,fh)-sl)/hw,k1=hh(id*2.3+t),k2=hh(id*4.1+t);gl=mix(gl,vec3(0.18,0.20,0.23)+vec3(0.10,0.08,0.06)*k2*(1.0-yw),nr*(1.0-tall));
      if(tall<0.5)gl=mix(gl,mix(vec3(0.63,0.61,0.58),vec3(0.57,0.51,0.44),k2)*(0.86+0.14*fst(p3.x,ff.x,0.11,0.06)),step(0.52,k1)*(1.0-smoothstep(0.20,0.27,min(xw,1.0-xw)))*nr);gl=mix(gl,vec3(0.66,0.65,0.63)*(0.90+0.10*fst(p3.y,ff.y,0.07,0.05)),step(k1,0.18)*smoothstep(k2*0.8-0.02,k2*0.8+0.02,yw)*nr);}
    c=mix(c,gl,winMask*0.94);}
}else if(nW.y>0.985){
  c=mix(vec3(0.50,0.50,0.49),vec3(0.62,0.61,0.58),fract(t*7.0));
  if(t>0.86&&k<0.5)c=vec3(0.36,0.45,0.30);
  if(k>2.5&&k<3.5)c=mix(vec3(0.47,0.48,0.48),vec3(0.63,0.63,0.61),fract(t*11.0));/* 15.42: Hallendächer aus Bitumen, Kies und Blech statt grellweiss */
}else{
  vec3 r0=vec3(0.55,0.35,0.27),r1=vec3(0.49,0.30,0.24),r2=vec3(0.42,0.38,0.36),r3=vec3(0.59,0.39,0.30),r4=vec3(0.37,0.36,0.35);
  c=t<0.27?r0:t<0.42?r1:t<0.56?r3:t<0.8?r2:r4;
  if(k>1.5&&k<2.5)c=t<0.5?vec3(0.32,0.52,0.43):vec3(0.30,0.29,0.30);
  if(k>7.5&&k<8.5)c=vec3(0.32,0.52,0.43);if(k>8.5&&k<9.5)c=vec3(0.29,0.29,0.31);
  if(k>0.5&&k<1.5)c=vec3(0.42,0.43,0.44);
  // Basler Münster: bunt glasierte Ziegel im Rautenmuster
  if(k>5.5&&k<6.5){vec2 q=floor(vec2(vWP.x+vWP.z,vWP.x-vWP.z)/2.6);float h3=fract((q.x+q.y*2.0)/3.0);c=h3<0.3?vec3(0.52,0.24,0.17):h3<0.62?vec3(0.66,0.55,0.26):vec3(0.27,0.36,0.29);}
}
diffuseColor.rgb*=pow(c,vec3(2.2));
// Dächer im Luftbild-Gebiet: echte Dachfarbe aus dem Luftbild
if(nW.y>0.4){vec4 o4=roofPhoto(vWP.xz);float w=o4.a*(nW.y>0.985?0.95:0.85);
 if(w>0.01)diffuseColor.rgb=mix(diffuseColor.rgb,o4.rgb*0.82,w);
 if(w<0.6){vec4 g=orthoAt(vWP.xz);if(g.a>0.0)diffuseColor.rgb=mix(diffuseColor.rgb,g.rgb*0.82,g.a*0.3*(1.0-w));}
 {float rn=1.0-smoothstep(0.2,0.9,fwidth(vWP.x*4.0)+fwidth(vWP.z*4.0)),rm=1.0-smoothstep(0.2,0.9,fwidth(vWP.x*0.6)+fwidth(vWP.z*0.6));diffuseColor.rgb*=1.0+rn*(0.20*hh(floor(vWP.xz*8.0))-0.10)+rm*(0.10*hh(floor(vWP.xz*1.1))-0.05);}/* 16.30: Kies und Korn auf dem Dach, wenn man nah ist */
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.80,0.83,0.87),orSea.x*smoothstep(orMo.x-60.0,orMo.x+120.0,(cameraPosition.y-(vec4(vViewPosition,0.0)*viewMatrix).y))*(nW.y>0.985?0.55:0.8));}`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=mix(vec3(1.0,0.74,0.44),vec3(1.0,0.90,0.74),cool)*(winLit*mix(1.5,0.8,cool)+farLit)*uNight+diffuseColor.rgb*vec3(1.0,0.86,0.62)*flood*uNight+diffuseColor.rgb*vec3(1.0,0.66,0.36)*0.055*uNight;/* 17.2: Schein der Strassen */')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.15,winMask);roughnessFactor=mix(roughnessFactor,0.05,glassM);if(metA>0.0)roughnessFactor=min(roughnessFactor,0.5);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{/* 17.23: Scheiben unter Augenhöhe spiegeln den Boden – das Umgebungsbild ist dort fast schwarz, also die Farbe des Glases zeigen */float rd=normalize(vWP-cameraPosition).y;glassM*=mix(1.0,0.30,smoothstep(0.03,-0.10,rd));}metalnessFactor=max(metalnessFactor,max(glassM*0.92,metA));');
  };
  return m;
}

// Zifferblätter an Kirchtürmen: eine gemeinsame Canvas-Textur, Zeiger zeigen die Spielzeit, nachts beleuchtet
const CLK={c:null,t:null,h:-1,mats:[]};
function drawClock(h){const x=CLK.c.getContext('2d'),R=128;x.clearRect(0,0,256,256);x.fillStyle='#161a22';x.beginPath();x.arc(R,R,125,0,7);x.fill();
  x.strokeStyle='#c9a54a';x.lineWidth=9;x.beginPath();x.arc(R,R,117,0,7);x.stroke();x.lineWidth=3;x.beginPath();x.arc(R,R,100,0,7);x.stroke();
  for(let i=0;i<12;i++){x.save();x.translate(R,R);x.rotate(i/12*Math.PI*2);x.fillStyle='#ddb95c';x.fillRect(-5,-112,10,i%3===0?30:20);x.restore();}
  const hand=(a,len,w)=>{x.save();x.translate(R,R);x.rotate(a);x.fillStyle='#e6c466';x.beginPath();x.moveTo(-w/2,14);x.lineTo(w/2,14);x.lineTo(w*0.3,-len);x.lineTo(-w*0.3,-len);x.closePath();x.fill();x.restore();};
  hand((h%12)/12*Math.PI*2,60,14);hand(((h%1)*60)/60*Math.PI*2,94,9);x.fillStyle='#e6c466';x.beginPath();x.arc(R,R,10,0,7);x.fill();CLK.t.needsUpdate=true;CLK.h=h;}
function clockMat(){if(!CLK.t){CLK.c=document.createElement('canvas');CLK.c.width=CLK.c.height=256;CLK.t=new THREE.CanvasTexture(CLK.c);CLK.t.colorSpace=THREE.SRGBColorSpace;CLK.t.anisotropy=4;drawClock(10.17);}
  const m=new THREE.MeshStandardMaterial({map:CLK.t,emissiveMap:CLK.t,emissive:0xffffff,emissiveIntensity:0,roughness:0.5,metalness:0.2,polygonOffset:true,polygonOffsetFactor:-2});CLK.mats.push(m);return m;}
export function setClockTime(h,night){if(!CLK.t)return;const r=Math.round(((h%24)+24)%24*60)/60;if(Math.abs(r-CLK.h)>0.001)drawClock(r);for(const m of CLK.mats)m.emissiveIntensity=0.85*(night||0);}
// Turmschaft eines Gebäudes finden: höchste Höhenstufe unter der Spitze mit kleinem Grundriss
function towerTop(pos,v0,v,tw){const ys=[];for(let j=v0;j<v;j++)ys.push(pos[j*3+1]);const lv=[...new Set(ys.map(y=>Math.round(y*2)/2))].sort((a,b)=>b-a);
  // Kandidaten: Höhenstufen mit kleinem Grundriss; der Schaft oben hat den vollen Turmquerschnitt (Helm-Stufen sind schmaler) → grösste Fläche, davon die höchste
  const cand=[];for(const L of lv.slice(1)){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,n=0;for(let j=v0;j<v;j++)if(Math.abs(pos[j*3+1]-L)<0.6){const x=pos[j*3],z=pos[j*3+2];n++;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
    if(n>=3&&x1-x0>2.5&&z1-z0>2.5&&Math.max(x1-x0,z1-z0)<=tw)cand.push({y:L,x0,x1,z0,z1,a:(x1-x0)*(z1-z0)});}
  if(!cand.length)return null;const amax=Math.max(...cand.map(c=>c.a));return cand.filter(c=>c.a>=0.85*amax).sort((a,b)=>b.y-a.y)[0];}

// Gebäude-Meshes pro Kachel aufbauen; Häuser auf die Spiel-Geländehöhe setzen
// Generator: gibt nach je ~30 Gebäuden ab, damit der Aufbau auch während des Flugs laufen kann; Rückgabe wie bisher {meshes,update,count,hit}
// 16.30 (Punkt 55): Turmkanzel auf den höchsten schlanken Bau je Flugplatz – ausladende Glaskanzel mit schrägen Scheiben, Umgang mit Geländer, Dach mit Antennen und Hindernislicht
function turmKanzeln(scene,L){const W=new Map();for(const k of L){let b=null,bd=1e9;for(const A of FLATS){const d=Math.hypot(A.x-k[0],A.z-k[2]);if(d<bd){bd=d;b=A;}}if(!b||bd>b.len/2+1600)continue;const id=b.icao||b.id;if(k[3]<2.4||k[3]>8.4)continue;const o=W.get(id);if(!o||k[1]>o[1])W.set(id,k);}
  const St=o=>new THREE.MeshStandardMaterial(o),weiss=St({color:0xdadcdb,roughness:.55}),glas=St({color:0x8fa7ac,roughness:.05,metalness:.85,envMapIntensity:1.3,side:THREE.DoubleSide}),dkl=St({color:0x2c3136,roughness:.6}),st=St({color:0x9aa0a5,roughness:.4,metalness:.6}),rot=new THREE.MeshBasicMaterial({color:0xff2a18,toneMapped:false});
  for(const [x,y,z,r0] of W.values()){const g=new THREE.Group(),r=Math.max(3.4,r0*1.12),N=12,add=(geo,m,px,py,pz)=>{const q=new THREE.Mesh(geo,m);q.position.set(px,py,pz);q.castShadow=q.receiveShadow=true;g.add(q);return q;};
    add(new THREE.CylinderGeometry(r+1.7,r*.98,2.0,N),weiss,0,-4.6,0);add(new THREE.CylinderGeometry(r+1.75,r+1.75,.22,N),st,0,-3.5,0);add(new THREE.CylinderGeometry(r+.15,r+.1,1.0,N),weiss,0,-2.95,0);
    add(new THREE.CylinderGeometry(r+1.15,r+.15,3.1,N,1,true),glas,0,-.9,0);add(new THREE.CylinderGeometry(r*.55,r*.55,3.0,N),dkl,0,-.95,0);
    for(let i=0;i<N;i++){const a=(i+0)/N*Math.PI*2,s=Math.sin(a),c=Math.cos(a),p=add(new THREE.BoxGeometry(.12,3.28,.12),weiss,s*(r+.65),-.9,c*(r+.65));p.rotation.order='YXZ';p.rotation.y=a;p.rotation.x=Math.atan2(1,3.1);
      const q=add(new THREE.BoxGeometry(.06,1.1,.06),st,s*(r+1.68),-2.85,c*(r+1.68));q.castShadow=false;const b=(i+.5)/N*Math.PI*2,h=(r+1.68)*Math.cos(Math.PI/N),l=2*(r+1.68)*Math.sin(Math.PI/N);for(const yy of[-2.32,-2.75]){const w=add(new THREE.BoxGeometry(l,.05,.05),st,Math.sin(b)*h,yy,Math.cos(b)*h);w.rotation.y=b;w.castShadow=false;}}
    add(new THREE.CylinderGeometry(r+1.75,r+1.45,.55,N),weiss,0,.9,0);add(new THREE.CylinderGeometry(r*.6,r*.75,.9,N),dkl,0,1.6,0);for(const [a,h] of[[.6,4.2],[2.6,3.2],[4.6,5]])add(new THREE.CylinderGeometry(.035,.05,h,6),st,Math.sin(a)*r*.7,1.2+h/2,Math.cos(a)*r*.7);
    add(new THREE.CylinderGeometry(.9,.9,.5,14),weiss,-r*.4,2.4,0);const l=add(new THREE.SphereGeometry(.2,8,6),rot,0,2.4,0);l.castShadow=false;const B=new Map();for(const o of g.children){o.updateMatrix();o.geometry.applyMatrix4(o.matrix);if(!B.has(o.material))B.set(o.material,[]);B.get(o.material).push(o.geometry);}for(const [m,q] of B){const o=new THREE.Mesh(mergeGeometries(q,false),m);o.position.set(x,y,z);o.castShadow=m!==rot;o.receiveShadow=true;o.matrixAutoUpdate=false;o.updateMatrix();scene.add(o);}}}
export function buildRealCity(scene,RC,S,lights){const g=realCityJob(scene,RC,S,lights);let r;do r=g.next();while(!r.done);return r.value;}
export function* realCityJob(scene,RC,S,lights,api){
  const {H,base}=RC,sc=H.sc,mat=cityMaterial(),meshes=[];let nb=0,update=cp=>upd(cp);
  // Kollision (Hineinfliegen = Absturz): gedrehter Quader je Gebäude (Hauptachse aus den Grundriss-Punkten), ohne Flughafen-Gebäude (dort wird angedockt)
  let data=RC.data;const HI=hitIndex(),apFlat=(x,z)=>{for(const A of FLATS){const l=toLocal(A,x,z);if(Math.abs(l.across)<A.flatW+40&&Math.abs(l.along)<A.flatL+40)return true;}return false;};
  // Dachaufbauten (Flughafen Zürich): ein InstancedMesh für alle Geräte
  const roofBoxes=(()=>{const max=2500,geo=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshStandardMaterial({color:0xb9bec3,roughness:0.55,metalness:0.35});
    const im=new THREE.InstancedMesh(geo,m,max);im.count=0;im.castShadow=true;im.receiveShadow=true;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),SC=new THREE.Vector3(),col=new THREE.Color();
    const R={max,n:0,im,add(x,y,z,sx,sy,sz,a,r){E.set(0,a,0);Q.setFromEuler(E);V.set(x,y,z);SC.set(sx,sy,sz);M.compose(V,Q,SC);im.setMatrixAt(R.n,M);col.setScalar(0.78+0.3*r);if(r>0.82)col.setRGB(0.45,0.47,0.5);im.setColorAt(R.n,col);R.n++;im.count=R.n;}};return R;})();
  for(const C of H.chunks){
    let o=base+C.o;const NB=C.nb,NV=C.nv,NI=C.ni;
    const bh=new DataView(data.buffer,data.byteOffset+o,NB*6);o+=NB*6;
    const pl=k=>data.subarray(o+k*NV,o+(k+1)*NV);const lo=[pl(0),pl(1),pl(2)],hi=[pl(3),pl(4),pl(5)];o+=6*NV;
    const clo=data.subarray(o,o+NI),chi=data.subarray(o+NI,o+2*NI);
    const pos=new Float32Array(NV*3),info=new Uint8Array(NV*2),idx=NV>65535?new Uint32Array(NI):new Uint16Array(NI);
    const acc=[0,0,0],BL=[],XP=[],XT=[];let v=0,ii=0;
    for(let b=0;b<NB;b++){if(b%30===29)yield;
      const nv=bh.getUint16(b*6,true),nt=bh.getUint16(b*6+2,true),tint=bh.getUint8(b*6+4),ty=bh.getUint8(b*6+5);
      let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9,gone=false;const v0=v;
      for(let j=0;j<nv;j++,v++){for(let c=0;c<3;c++){const d=(lo[c][v]|(hi[c][v]<<8))<<16>>16;acc[c]=(acc[c]+d)<<16>>16;}
        const x=acc[0]/sc,y=acc[1]/sc,z=acc[2]/sc;pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;info[v*2]=tint;info[v*2+1]=ty;
        if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;if(y<y0)y0=y;if(y>y1)y1=y;}
      // Boden: tiefster Punkt des Spielgeländes unter dem Grundriss (kein Schweben am Hang)
      const gx=C.cx,gz=C.cz;let g=Infinity;
      for(const [px,pz] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]])g=Math.min(g,S.heightAt(gx+px,gz+pz));
      g-=0.4;for(let j=v0;j<v;j++)pos[j*3+1]+=g;
      // im Weg eines Flugzeugs (Piste, Streifen, Anflugschneise über der Hindernisfläche): Gebäude weglassen
      if(rwObstacle(gx+x0,gz+z0,gx+x1,gz+z1,g+y1,true)){for(let j=v0;j<v;j++){pos[j*3]=pos[v0*3];pos[j*3+1]=g-50;pos[j*3+2]=pos[v0*3+2];}RC.removed=(RC.removed||0)+1;gone=true;}
      // Flughafengebäude (Zürich, sonst am Vorfeldrand): Art aus Form/Höhe – k = 16 + Art*48 + Höhe (Art 0 Glas-Terminal/Dock, 1 Hangar, 2 Büro mit Fensterbändern, 3 Nebengebäude); tint = (Bodenhöhe-200 m)/2
      if(!gone&&(inAirportArea(gx+(x0+x1)/2,gz+(z0+z1)/2,Math.max(x1-x0,z1-z0)/2)||(x1-x0)*(z1-z0)>500&&g<700&&g>205&&flugNah(gx+(x0+x1)/2,gz+(z0+z1)/2))){const w=x1-x0,d=z1-z0,hb=y1-y0,asp=Math.max(w,d)/Math.max(1,Math.min(w,d)),ar=w*d;
        const turm=hb>16&&ar<260&&asp<1.9;if(turm)(RC.kanzeln||(RC.kanzeln=[])).push([gx+(x0+x1)/2,g+y1,gz+(z0+z1)/2,Math.sqrt(ar/Math.PI)]);
        const sub=turm?4:hb<7.5?3:milNah(gx+(x0+x1)/2,gz+(z0+z1)/2)?1:amGate(gx+x0,gz+z0,gx+x1,gz+z1)&&ar>1500||ZRHnah(gx,gz)&&(asp>3.2||hb>17&&!(ar>3500))?0:ar>3500&&hb>13||!ZRHnah(gx,gz)&&ar>700?1:2,at=16+sub*48+Math.min(47,Math.round(hb)),gt=Math.max(0,Math.min(255,Math.round((g+y0-200)/2)));
        for(let j=v0;j<v;j++){info[j*2]=gt;info[j*2+1]=at;}}
      if(!gone){const wx=gx+(x0+x1)/2,wz=gz+(z0+z1)/2;      for(const L of LANDMARKS)if(Math.abs(wx-L.x)<L.r&&Math.abs(wz-L.z)<L.r&&Math.hypot(wx-L.x,wz-L.z)<L.r&&y1-y0>=L.hMin){
        // Kirchen/Wahrzeichen: Art 8 (Kupferdach) bzw. 9 (Schieferdach), Art 6 = Basler Münster; x = Bodenhöhe (250 m + 2 m Schritte) für Fenster und Turmhelme im Shader
        const ty=L.ty===2?(L.tint<128?8:9):L.ty,gx2=L.ty===2||L.ty===6?Math.max(0,Math.min(255,Math.round((g+y0-250)/2))):L.tint;
        for(let j=v0;j<v;j++){info[j*2]=gx2;info[j*2+1]=ty;}
        if(L.clock&&!L.clockDone&&y1-y0>=L.clock.h){const T=towerTop(pos,v0,v,16);if(T){L.clockDone=true;const cy=T.y-L.clock.dy,mx=(T.x0+T.x1)/2,mz=(T.z0+T.z1)/2,geo=new THREE.CircleGeometry(L.clock.d/2,40),mt=clockMat();
          for(const [px,pz,ry] of [[T.x1+0.15,mz,Math.PI/2],[T.x0-0.15,mz,-Math.PI/2],[mx,T.z1+0.15,0],[mx,T.z0-0.15,Math.PI]]){const c=new THREE.Mesh(geo,mt);c.position.set(gx+px,cy,gz+pz);c.rotation.y=ry;c.matrixAutoUpdate=false;c.updateMatrix();scene.add(c);}}}}}
      if(lights&&!gone&&nb%2===0&&(x1-x0)*(z1-z0)>70){/* 15.50: Strassenlampen neben dem Haus – vorher lagen sie im Haus drin und waren unsichtbar */const q=(nb>>1)%4;lights.push(gx+(q===0?x0-5:q===1?x1+5:(x0+x1)/2),g+6.5,gz+(q===2?z0-5:q===3?z1+5:(z0+z1)/2));}
      const ii0=ii;let hw=0;for(let j=0;j<nt*3;j++,ii++){const code=clo[ii]|(chi[ii]<<8);let l;if(code===0)l=hw++;else l=hw-code;idx[ii]=v0+l;}
      if(gone){nb++;continue;}
      {const t0=XT.length,neu=info[v0*2+1]<2&&lotrecht(pos,idx,ii0,ii,g+y0,g+y1,NV,XP,XT);BL.push([neu?t0:ii0,neu?XT.length:ii,Math.sqrt((x1-x0)*(z1-z0))+(y1-y0)*0.8,neu?XT:idx]);}
      {const wx=gx+(x0+x1)/2,wz=gz+(z0+z1)/2;if(y1-y0>2.5&&!inAirportArea(wx,wz,Math.max(x1-x0,z1-z0)/2)&&!apFlat(wx,wz)){let sx=0,sz=0,m=0;for(let j=v0;j<v;j++){sx+=pos[j*3];sz+=pos[j*3+2];m++;}
        const mx=sx/m,mz=sz/m;let cxx=0,czz=0,cxz=0;for(let j=v0;j<v;j++){const dx=pos[j*3]-mx,dz=pos[j*3+2]-mz;cxx+=dx*dx;czz+=dz*dz;cxz+=dx*dz;}
        const a=-0.5*Math.atan2(2*cxz,cxx-czz),ca=Math.cos(a),sa=Math.sin(a);let u0=1e9,u1=-1e9,w0=1e9,w1=-1e9;
        for(let j=v0;j<v;j++){const dx=pos[j*3]-mx,dz=pos[j*3+2]-mz,u=dx*ca-dz*sa,w=dx*sa+dz*ca;if(u<u0)u0=u;if(u>u1)u1=u;if(w<w0)w0=w;if(w>w1)w1=w;}
        const um=(u0+u1)/2,wm=(w0+w1)/2,top=g+y1-(y1-y0)*0.12,bu=u1-u0,bw=w1-w0;let ganz=true;
        // 16.24: verwinkelte Grossbauten (L-, U-Form) in Felder teilen – sonst stiess man im leeren Hof oder auf dem Vorfeld gegen ein unsichtbares Haus
        if(bu*bw>900){let A=0;const T=[];for(let q=ii0;q<ii;q+=3){const a=idx[q]*3,b2=idx[q+1]*3,c2=idx[q+2]*3,ar=Math.abs((pos[b2]-pos[a])*(pos[c2+2]-pos[a+2])-(pos[c2]-pos[a])*(pos[b2+2]-pos[a+2]))/2;if(ar<0.3||pos[a+1]-g-y0<2)continue;A+=ar;T.push(a,b2,c2);}
          if(A>0&&A<bu*bw*0.74){ganz=false;const nu=Math.max(1,Math.min(14,Math.round(bu/12))),nw=Math.max(1,Math.min(14,Math.round(bw/12)));
            const drin=(px,pz)=>{for(let q=0;q<T.length;q+=3){const ax=pos[T[q]],az=pos[T[q]+2],bx=pos[T[q+1]],bz=pos[T[q+1]+2],cx=pos[T[q+2]],cz=pos[T[q+2]+2],d1=(px-bx)*(az-bz)-(ax-bx)*(pz-bz),d2=(px-cx)*(bz-cz)-(bx-cx)*(pz-cz),d3=(px-ax)*(cz-az)-(cx-ax)*(pz-az);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))return true;}return false;};
            for(let i=0;i<nu;i++)for(let k=0;k<nw;k++){const uu=u0+bu*(i+0.5)/nu,ww=w0+bw*(k+0.5)/nw,qx=mx+uu*ca+ww*sa,qz=mz-uu*sa+ww*ca;if(drin(qx,qz))HI.add(gx+qx,gz+qz,ca,sa,bu/nu/2,bw/nw/2,top);}}}
        if(ganz)HI.add(gx+mx+um*ca+wm*sa,gz+mz-um*sa+wm*ca,ca,sa,Math.max(0.5,bu/2-0.6),Math.max(0.5,bw/2-0.6),top);}}
      // Flughafen: Lüftungsgeräte und Aufbauten auf grossen Flachdächern (nur wo wirklich Dach ist: Punkt in einem Dach-Dreieck)
      if(roofBoxes&&inAirportArea(gx+(x0+x1)/2,gz+(z0+z1)/2,Math.max(x1-x0,z1-z0)/2)&&(x1-x0)*(z1-z0)>1200&&y1-y0>6){
        const top=y1+g-0.8,tris=[];let ang=0,best=0;
        for(let q=ii0;q<ii;q+=3){const a=idx[q],b2=idx[q+1],c2=idx[q+2];if(pos[a*3+1]>top&&pos[b2*3+1]>top&&pos[c2*3+1]>top){tris.push([a,b2,c2]);
          for(const [u,w] of [[a,b2],[b2,c2],[c2,a]]){const dx=pos[w*3]-pos[u*3],dz=pos[w*3+2]-pos[u*3+2],L=dx*dx+dz*dz;if(L>best){best=L;ang=Math.atan2(dx,dz);}}}}
        const inside=(px,pz)=>{for(const [a,b2,c2] of tris){const ax=pos[a*3],az=pos[a*3+2],bx=pos[b2*3],bz=pos[b2*3+2],cx=pos[c2*3],cz=pos[c2*3+2];
          const d1=(px-bx)*(az-bz)-(ax-bx)*(pz-bz),d2=(px-cx)*(bz-cz)-(bx-cx)*(pz-cz),d3=(px-ax)*(cz-az)-(cx-ax)*(pz-az);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))return pos[a*3+1];}return null;};
        let seed=(nb*9301+49297)%233280;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
        const n=Math.min(14,Math.round((x1-x0)*(z1-z0)/900));
        for(let t=0;t<n*3&&roofBoxes.n<roofBoxes.max;t++){const px=x0+(x1-x0)*(0.08+0.84*rnd()),pz=z0+(z1-z0)*(0.08+0.84*rnd());const ry=inside(px,pz);if(ry==null)continue;
          // Abstand zum Dachrand: alle vier Ecken des Geräts müssen auch auf dem Dach liegen
          const sx=2.2+rnd()*3.5,sz=1.8+rnd()*2.6,sy=1.1+rnd()*1.4,ca=Math.cos(ang),sa=Math.sin(ang);let ok=true;
          for(const [ex,ez] of [[sx,sz],[-sx,sz],[sx,-sz],[-sx,-sz]]){if(inside(px+(ex*ca+ez*sa)*0.6,pz+(-ex*sa+ez*ca)*0.6)==null){ok=false;break;}}if(!ok)continue;
          roofBoxes.add(gx+px,ry+sy/2,gz+pz,sx,sy,sz,ang,rnd());}}
      nb++;}
    const geo=new THREE.BufferGeometry();
    // 15.39 (Punkt 11): Gebäude nach Grösse ordnen – aus der Ferne wird nur der Anfang gezeichnet (ein Einfamilienhaus ist auf 9 km kleiner als ein Bildpunkt)
    BL.sort((a,b)=>b[2]-a[2]);const lod=[0,0];let oo=0,nn=0;const nI=BL.reduce((n,q)=>n+q[1]-q[0],0),MP=new Int32Array(NV+XP.length/4).fill(-1),Q=[],I=new Uint32Array(nI);
    for(const [a,b,g,src] of BL){for(let i=a;i<b;i++){const k=src[i];let n=MP[k];if(n<0){n=MP[k]=nn++;Q.push(k);}I[oo++]=n;}if(g>24)lod[0]=oo;if(g>42)lod[1]=oo;}
    /* nur Punkte behalten, die noch gebraucht werden */const P2=new Float32Array(nn*3),I2=new Uint8Array(nn*2);for(let n=0;n<nn;n++){let k=Q[n];if(k<NV){P2[n*3]=pos[k*3];P2[n*3+1]=pos[k*3+1];P2[n*3+2]=pos[k*3+2];}else{const e=(k-NV)*4;P2[n*3]=XP[e];P2[n*3+1]=XP[e+1];P2[n*3+2]=XP[e+2];k=XP[e+3];}I2[n*2]=info[k*2];I2[n*2+1]=info[k*2+1];}
    geo.setAttribute('position',new THREE.BufferAttribute(P2,3));geo.setAttribute('aInfo',new THREE.BufferAttribute(I2,2));const ix=nn>65535?I:new Uint16Array(I);
    geo.setIndex(new THREE.BufferAttribute(ix,1));geo.computeBoundingSphere();
    const m=new THREE.Mesh(geo,mat);m.position.set(C.cx,0,C.cz);m.castShadow=true;m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();
    scene.add(m);meshes.push({m,cx:C.cx,cz:C.cz,r:geo.boundingSphere.radius,n:ix.length,lod});if(api){api.update=update;api.hit=(x,z,y,r)=>HI.hit(x,z,y,r);}yield;}
  if(RC.kanzeln)turmKanzeln(scene,RC.kanzeln);
  data=null;RC.data=null;/* 16.25: Rohdaten (33 MB) freigeben */
  if(roofBoxes.n){roofBoxes.im.instanceMatrix.needsUpdate=true;if(roofBoxes.im.instanceColor)roofBoxes.im.instanceColor.needsUpdate=true;roofBoxes.im.computeBoundingSphere();scene.add(roofBoxes.im);}
  // Kacheln weiter als ~25 km ausblenden
  // 15.53 (Punkt 12): Ab 7 km sind nur noch grosse Gebäude übrig; diese je 4-km-Feld zu einem Netz, das alle Einzelkacheln des Felds ersetzt
  const SUP=[];{const F=new Map();for(const c of meshes){const k=Math.floor(c.cx/4000)+','+Math.floor(c.cz/4000);let l=F.get(k);if(!l)F.set(k,l=[]);l.push(c);}
    for(const L of F.values()){if(L.length<2)continue;let nv=0,ni=0;const mp=L.map(c=>{const I=c.m.geometry.index.array,M=new Map();for(let i=0;i<c.lod[0];i++)if(!M.has(I[i]))M.set(I[i],nv++);ni+=c.lod[0];return M;});if(!ni)continue;
      const ox=L[0].cx,oz=L[0].cz,P=new Float32Array(nv*3),N=new Float32Array(nv*2),X=new Uint32Array(ni);let o=0,l1=0;
      L.forEach((c,j)=>{const p=c.m.geometry.attributes.position,a=c.m.geometry.attributes.aInfo;for(const [i,n] of mp[j]){P[n*3]=p.getX(i)+c.cx-ox;P[n*3+1]=p.getY(i);P[n*3+2]=p.getZ(i)+c.cz-oz;N[n*2]=a.getX(i);N[n*2+1]=a.getY(i);}});
      for(const s of [0,1]){L.forEach((c,j)=>{const I=c.m.geometry.index.array;for(let i=s?c.lod[1]:0;i<c.lod[1-s];i++)X[o++]=mp[j].get(I[i]);});if(!s)l1=o;}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aInfo',new THREE.BufferAttribute(N,2));g.setIndex(new THREE.BufferAttribute(X,1));g.computeBoundingSphere();
      const m=new THREE.Mesh(g,mat);m.position.set(ox,0,oz);m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();m.visible=false;scene.add(m);SUP.push({m,L,n0:o,n1:l1});}}
  update=cp=>{upd(cp);for(const s of SUP){let far=true,vis=false;for(const c of s.L){if(c.e<6000){far=false;break;}if(c.m.visible)vis=true;}s.m.visible=far&&vis;if(!far)continue;let n=0;for(const c of s.L){if(c.e<9500)n=1;c.m.visible=false;}const k=n?s.n0:s.n1;if(k!==s.k){s.k=k;s.m.geometry.setDrawRange(0,k);}if(!k)s.m.visible=false;}};if(api)api.update=update;
  function upd(cp){for(const c of meshes){const d=Math.hypot(cp.x-c.cx,cp.z-c.cz);c.m.visible=d<25000+Math.max(0,cp.y-1500)*4;const e=Math.hypot(Math.max(0,d-c.r),Math.max(0,cp.y-600))/FERN.k,n=e<6000?c.n:e<9500?c.lod[0]:c.lod[1];c.e=e;if(n!==c.k){c.k=n;c.m.geometry.setDrawRange(0,n);if(!n)c.m.visible=false;}else if(!n)c.m.visible=false;}}
  // Grundrisse: Dachdreiecke (ax,az,bx,bz,cx,cz) aller Gebäude in einem Rechteck – für abgestellte Flugzeuge
  const grund=(x0,z0,x1,z1)=>{const O=[];for(const c of meshes){if(c.cx+c.r<x0||c.cx-c.r>x1||c.cz+c.r<z0||c.cz-c.r>z1)continue;const p=c.m.geometry.attributes.position.array,I=c.m.geometry.index.array;
    for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3,ax=p[a]+c.cx,bx=p[b]+c.cx,dx=p[d]+c.cx;if(Math.max(ax,bx,dx)<x0||Math.min(ax,bx,dx)>x1)continue;const az=p[a+2]+c.cz,bz=p[b+2]+c.cz,dz=p[d+2]+c.cz;if(Math.max(az,bz,dz)<z0||Math.min(az,bz,dz)>z1)continue;
      if(Math.abs((bx-ax)*(dz-az)-(dx-ax)*(bz-az))<0.2)continue;if(Math.max(p[a+1],p[b+1],p[d+1])<S.heightAt(ax,az)+2)continue;O.push(ax,az,bx,bz,dx,dz);}}return O;};
  return {meshes:[...meshes,...SUP].map(c=>c.m),update,count:nb,grund,hit:(x,z,y,r)=>HI.hit(x,z,y,r)};
}
