// Flughäfen: Pisten mit Markierungen, Rollwege, Gebäude, Befeuerung, PAPI
import * as THREE from 'three';
import {fahrzeug} from './fahrzeuge.js';
import {inOrtho,lv95ToXZ} from './ortho.js';
// [Typ, E, N, Kurs, Abstand Flugzeugmitte–Dockfassade in Kursrichtung (0 = Aussenposition ohne Brücke)]
const ZRH_STANDS=[["l380",2683861.8,1257401.9,156,0],["l350",2683939.9,1257401.9,186,56.75],["l340",2684013.2,1257399.4,186,60.75],["l777",2684096.2,1257394.5,186,63.25],["l350",2684164.6,1257389.6,186,64.5],["l330",2684242.7,1257382.3,186,64.5],["l350",2684313.5,1257375.0,186,63.75],["l340",2684384.3,1257372.6,186,67.25],["l340",2683981.4,1257250.5,6,57.0],["l330",2684052.2,1257243.2,6,57.75],["l787",2684123.0,1257238.3,6,56.25],["l330",2684198.7,1257231.0,6,56.5],["l350",2684269.5,1257223.6,6,57.5],["l747",2684352.5,1257216.3,6,57.5],["l330",2684425.8,1257216.3,6,0],["l320",2684336.6,1256292.0,184.5,0],["l32n",2684377.6,1256285.5,184.5,46.25],["l320",2684419.9,1256279.0,184.5,56.5],["l32n",2684518.9,1256272.5,184.5,59.25],["l320",2684559.9,1256262.7,184.5,52.75],["l32n",2684296.2,1256458.0,4.5,35.75],["l320",2684337.2,1256458.0,4.5,32.25],["l32n",2684377.6,1256448.2,4.5,38.25],["l320",2684418.6,1256441.7,4.5,40.75],["l32n",2684459.0,1256454.8,4.5,24.25],["l320",2684518.9,1256435.2,4.5,38.25],["l330",2684462.2,1256103.2,4.5,66.25]];
// Genf (LSGG): Kontakt-Gates A1–A10, F61 (Hauptterminal), B31–B44 (Satelliten 30/40), C15–C19 (Aile Est). [Typ, E, N, Kurs, F, Drehpunkte]
// Achsen aus den OSM-Standlinien, Brücken-Drehpunkte aus OSM (aeroway=jet_bridge) bzw. bei der Aile Est wie Zürich (F); geprüft am SWISSIMAGE 2026
const GVA_STANDS=[["l32n",2497037.2,1120634.8,150.3,0.0,[[2497078.5,1120622.6]]],["l320",2497069.5,1120665.0,136.2,0.0,[[2497112.7,1120654.8]]],["l320",2497104.5,1120698.6,135.7,0.0,[[2497153.0,1120692.9]]],["l32n",2497137.1,1120724.7,135.8,0.0,[[2497170.7,1120709.9]]],["l32n",2497164.3,1120756.5,135.7,0.0,[[2497201.9,1120739.5]]],["l320",2497195.5,1120784.0,135.5,0.0,[[2497238.5,1120774.3]]],["l32n",2497244.2,1120828.7,136.0,0.0,[[2497282.3,1120828.1]]],["l32n",2497272.4,1120859.0,135.6,0.0,[[2497308.4,1120853.0]]],["l32n",2497303.2,1120887.1,135.7,0.0,[[2497341.6,1120884.6]]],["l32n",2497179.1,1120904.8,0.5,0.0,[[2497145.2,1120915.5]]],["l320",2497118.0,1120855.8,90.6,0.0,[[2497132.2,1120888.8]]],["l32n",2497070.1,1120912.7,180.7,0.0,[[2497105.8,1120901.8]]],["l32n",2497133.6,1120962.6,270.7,0.0,[[2497122.8,1120929.4]]],["l32n",2497305.7,1121029.5,0.8,0.0,[[2497281.1,1121040.1]]],["l32n",2497257.0,1120983.3,89.9,0.0,[[2497267.4,1121016.7]]],["l320",2497205.7,1121044.3,180.3,0.0,[[2497240.6,1121030.2]]],["l32n",2497264.3,1121091.1,270.3,0.0,[[2497253.7,1121056.9]]],["l330",2497474.2,1121081.8,135.8,47.83,0],["l32n",2497542.9,1121129.2,135.8,34.8,0],["l350",2497589.0,1121198.1,135.8,52.9,0],["l320",2497654.0,1121239.7,135.8,38.26,0],["l340",2497707.2,1121303.7,135.8,47.85,0]];
// Basel-Mulhouse (LFSB, Frankreich – kein SWISSIMAGE): die 6 Brücken der Y-Jetée = Ausbuchtungen im OSM-Terminal (Festbrücke + Rotunde).
// [Typ, lat, lon, Kurs, 0, Rotunden [[lat,lon]], Festbrücken-Ansatz an der Fassade [[lat,lon]]] – Kontrolle am IGN-Luftbild
const BSL_STANDS=[["l32n",47.5988551,7.5276558,65.3,0,[[47.5991265,7.527901]],[[47.5991983,7.5280606]]],["l320",47.5987018,7.5281542,65.3,0,[[47.5989868,7.5282398]],[[47.5990632,7.5283662]]],["l32n",47.5984093,7.5284875,65.3,0,[[47.5986808,7.5285318]],[[47.5987301,7.5287845]]],["l32n",47.5980467,7.528689,65.3,0,[[47.5983101,7.5287373]],[[47.5983028,7.5289367]]],["l32n",47.5994842,7.5293496,155.8,0,[[47.5994399,7.5296566]],[[47.5992015,7.5298091]]],["l320",47.5984206,7.5301136,6.6,0,[[47.5987066,7.530154]],[[47.5989585,7.5299949]]]];
// Terminals aus OpenStreetMap, wo swisstopo-Gebäude fehlen: Genf «Aile Est» (2021), Basel-Mulhouse. {ICAO:[[Höhe m,[lat,lon,…]]]}
const OSM_HALLS={"LSGG":[[19,[46.2319955,6.1084638,46.2318804,6.1086053,46.2318224,6.1086839,46.2319136,6.1088218,46.2317871,6.1090087,46.2319574,6.1092605,46.2319914,6.1093058,46.232087,6.1091797,46.2321068,6.1091536,46.2321612,6.1090639,46.232814,6.1100577,46.2351038,6.1134833,46.2352629,6.113257,46.2329202,6.1098158,46.2324305,6.1090965]]],"LFSB":[[13,[47.5996009,7.5311545,47.6002393,7.5307111,47.600231,7.530685,47.6002215,7.5306917,47.6001777,7.5305525,47.600123,7.5305902,47.6001066,7.530538,47.6002672,7.5304271,47.6002836,7.5304794,47.6002306,7.5305159,47.6002826,7.5306811,47.6003009,7.5306683,47.6004212,7.5310496,47.6003595,7.5310923,47.6004485,7.5313746,47.600514,7.5315825,47.6003263,7.5317127,47.6002868,7.5317401,47.6002473,7.5317675,47.6000095,7.5319324,47.5999699,7.5319598,47.5999304,7.5319872,47.5997774,7.5320933,47.5996283,7.5321968,47.5995901,7.5322232,47.5995519,7.5322497,47.599312,7.5324161,47.599291,7.5324306,47.5992735,7.5324428,47.599235,7.5324694,47.5990566,7.5325932,47.5989911,7.5323852,47.5989777,7.5323427,47.5989021,7.532103,47.5988219,7.5321586,47.5987564,7.5319507,47.5986687,7.5320114,47.5986922,7.5320859,47.5984209,7.532274,47.5984436,7.5323459,47.5981562,7.5325207,47.5981472,7.5324638,47.5978669,7.5326582,47.597791,7.5324175,47.5983447,7.5320335,47.5983527,7.5320588,47.5986243,7.5318705,47.5986315,7.5318933,47.5987191,7.5318326,47.5987021,7.5317787,47.5987107,7.5317728,47.5986577,7.5316048,47.5986008,7.5316443,47.598584,7.5315912,47.5987452,7.5314795,47.598762,7.5315326,47.5987094,7.531569,47.5987623,7.531737,47.5987823,7.5317231,47.5993825,7.5313062,47.599374,7.5312793,47.5993291,7.5313105,47.5992886,7.5311814,47.5992077,7.5312374,47.5991632,7.531097,47.5992445,7.5310404,47.5992408,7.5310287,47.5991111,7.5310635,47.5991016,7.5310326,47.5991843,7.5309758,47.5991826,7.5309718,47.5991807,7.5309565,47.599183,7.5309413,47.599189,7.5309285,47.5991978,7.5309202,47.5992061,7.5309179,47.5991405,7.5307083,47.5991794,7.5306815,47.5991741,7.5306648,47.5991729,7.5306459,47.5989748,7.5300367,47.5987525,7.5301924,47.5987779,7.5302719,47.5987425,7.5302967,47.5986667,7.5300588,47.5987021,7.530034,47.5987268,7.5301115,47.5989492,7.5299557,47.5988714,7.5296965,47.5988123,7.5295157,47.5985356,7.5292319,47.5978458,7.5291466,47.5977503,7.5292126,47.597325,7.5291597,47.5977449,7.5288682,47.5980438,7.528905,47.5980429,7.5289208,47.5982871,7.5289508,47.5982886,7.5289241,47.5982974,7.5287664,47.5982217,7.528757,47.5982247,7.528702,47.5983297,7.5287149,47.5983267,7.52877,47.5983226,7.5287695,47.5983138,7.5289272,47.5985193,7.5289525,47.5985801,7.5289107,47.5985731,7.5288886,47.5986993,7.5288014,47.5986322,7.5285876,47.5985768,7.5286258,47.5985609,7.528575,47.59872,7.5284651,47.598736,7.5285159,47.5986829,7.5285526,47.5987501,7.5287664,47.5988795,7.528677,47.5988859,7.5286974,47.598946,7.5286563,47.5990646,7.528403,47.5989762,7.5283119,47.5989722,7.5283204,47.5989407,7.528288,47.5990032,7.5281545,47.5990347,7.528187,47.5989895,7.5282835,47.5990779,7.5283746,47.5990936,7.5283907,47.5992094,7.5281434,47.5991944,7.528128,47.5992036,7.5281084,47.5991151,7.5280172,47.5991102,7.5280278,47.5990804,7.5279972,47.5991425,7.5278645,47.5991723,7.5278951,47.599129,7.5279877,47.5992175,7.5280788,47.5992245,7.528086,47.5993957,7.5277204,47.5998145,7.5274292,47.5995722,7.5279466,47.5994752,7.5280135,47.5990815,7.5288541,47.599052,7.5293637,47.5991047,7.5295357,47.5991943,7.5298114,47.5994175,7.5296535,47.5994074,7.529622,47.5994452,7.5295953,47.5994721,7.5296788,47.5994703,7.52968,47.5994951,7.5297571,47.5994591,7.5297826,47.5994306,7.5296942,47.5992072,7.5298522,47.5994045,7.530482,47.5994126,7.5304983,47.5994185,7.5305169,47.599442,7.5305007,47.5994522,7.5305331,47.599558,7.5304591,47.5997278,7.5303405,47.5997399,7.5303787,47.5995854,7.5304869,47.5996177,7.5305197,47.5995846,7.5305428,47.5995132,7.5305927,47.5995168,7.5306063,47.5995166,7.5306218,47.5995124,7.5306361,47.5995049,7.5306469,47.5994951,7.5306526,47.5994894,7.5306522,47.5995248,7.5307651,47.5996312,7.5306912,47.5996967,7.5308978,47.5995896,7.5309721,47.5996302,7.5311017,47.5995925,7.5311278]],[6,[47.5991016,7.5310326,47.5989311,7.5310775,47.5989346,7.5311068,47.5991111,7.5310635]],[6,[47.597791,7.5324175,47.5978669,7.5326582,47.5978528,7.532668,47.5977769,7.5324272]],[7,[47.5991047,7.5295357,47.5992313,7.5294475,47.5995312,7.5303938,47.5994045,7.530482,47.5992072,7.5298522,47.5991943,7.5298114]],[7,[47.5988714,7.5296965,47.5987324,7.5297936,47.5990337,7.530743,47.5991729,7.5306459,47.5989748,7.5300367,47.5989492,7.5299557]]]};
// 17.23 (Punkt 178): steht das Gebäude (Rechteck) an einer Fluggastbrücke in Genf? Dann ist es Terminal und keine Halle
let GATE_XZ=null;export function amGate(x0,z0,x1,z1,m=38){GATE_XZ=GATE_XZ||GVA_STANDS.filter(g=>g[5]&&g[5].length).map(g=>{const p=lv95ToXZ(g[5][0][0],g[5][0][1]);return Array.isArray(p)?p:[p.x,p.z];});return GATE_XZ.some(([x,z])=>x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m);}
// Liegt (x,z) in einem OSM-Terminal oder näher als m daran? (Bäume und erfundene Häuser der Spielwelt meiden die Grundrisse)
let HALLS_XZ=null;
export function inOsmHall(x,z,m){m=m||0;
  if(!HALLS_XZ){HALLS_XZ=[];for(const ic in OSM_HALLS)for(const [,ll] of OSM_HALLS[ic]){const P=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(let i=0;i<ll.length;i+=2){const v=toXZ(ll[i],ll[i+1]);P.push(v);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}HALLS_XZ.push({P,x0,x1,z0,z1});}}
  for(const H of HALLS_XZ){if(x<H.x0-m||x>H.x1+m||z<H.z0-m||z>H.z1+m)continue;const P=H.P;let c=false;
    for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)c=!c;
      if(m){const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(a.x+dx*t-x,a.z+dz*t-z)<m)return true;}}
    if(c)return true;}
  return false;}
import {createBruecken} from './bruecken.js';
import {halle} from './hallen.js';
import {militaer} from './militaer.js';// 17.23 (Punkt 190)
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {LOWMEM,TEXS,einmal} from './device.js';
import {buildOsmTaxi,pave} from './taxirender.js';
import {toLocal,toXZ,RIVERS} from './worldgen.js';
import {AIRPORTS,fromLocal} from './worldgen.js';
import {mulberry} from './noise.js';
import {makeGlow} from './env.js';
import {AIRLINER,PLANES} from './aircraft.js';
import {taxiNet,nearestEdge} from './taxinet.js';
// Masten stehen auf den Docks (hinter den Flugzeugnasen, Pushback geht weg davon) – nur nicht direkt auf einer Rollweg-/Rollgassenlinie
const mastBlocked=(x,z)=>{const net=taxiNet('LSZH');if(!net)return false;return !!nearestEdge(net,x,z,12);};
function canvasT(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return einmal(t);}
// 16.30: Glasfassade in 512 × 256 je 8 × 4,2 m: vier Scheiben mit Himmelsspiegelung, Räume dahinter (Decke, Leuchten, Stützen), Storen, Brüstungsband mit Fugen, Rahmen mit Schattenkante
function facadeMat(rx,ry){
  const S=512,H=256,r0=mulberry(11),R=[...Array(16)].map(()=>r0());
  const draw=(x,w,h)=>{const br=h*.2,fh=h-br;x.fillStyle='#39434b';x.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){const x0=i*w/4,pw=w/4,g=x.createLinearGradient(0,br,0,h);g.addColorStop(0,'#a3b8c5');g.addColorStop(.3,'#7d929e');g.addColorStop(.75,'#65777f');g.addColorStop(1,'#87959c');x.fillStyle=g;x.fillRect(x0,br,pw,fh);
      x.fillStyle='rgba(235,240,240,.20)';for(let k=0;k<3;k++)x.fillRect(x0+18+k*36,br+8+k*3,24,4);x.fillStyle='rgba(12,16,20,.35)';x.fillRect(x0+pw*(.2+.5*R[i]),br+22,9,fh-40);x.fillStyle='rgba(190,185,170,.12)';x.fillRect(x0,h-34,pw,20);
      if(R[i+4]>.6){x.fillStyle='rgba(206,210,212,.82)';const s=fh*(.18+.4*R[i+8]);x.fillRect(x0+6,br+6,pw-12,s);x.fillStyle='rgba(120,126,130,.35)';for(let q=br+8;q<br+s;q+=5)x.fillRect(x0+6,q,pw-12,1);}
      x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.moveTo(x0+pw*.15,h);x.lineTo(x0+pw*.6,br);x.lineTo(x0+pw*.85,br);x.lineTo(x0+pw*.4,h);x.fill();}
    const b=x.createLinearGradient(0,0,0,br);b.addColorStop(0,'#c3c8cb');b.addColorStop(.85,'#a9afb3');b.addColorStop(1,'#62686d');x.fillStyle=b;x.fillRect(0,0,w,br);x.fillStyle='rgba(60,66,72,.5)';for(let i=0;i<4;i++)x.fillRect(i*w/4,0,2,br);
    for(let i=0;i<=4;i++){x.fillStyle='rgba(10,14,18,.4)';x.fillRect(i*w/4+4,br,4,fh);x.fillStyle='#cfd3d6';x.fillRect(i*w/4-4,br,8,fh);}x.fillStyle='#cfd3d6';x.fillRect(0,h-8,w,8);x.fillRect(0,br,w,5);x.fillStyle='rgba(10,14,18,.45)';x.fillRect(0,br+5,w,5);};
  const map=canvasT(S,H,draw,[rx,ry]);
  const em=canvasT(S,H,(x,w,h)=>{const br=h*.2;x.fillStyle='#000';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){if(R[i+12]>.78)continue;const g=x.createLinearGradient(0,br,0,h);g.addColorStop(0,'#fff0d4');g.addColorStop(.35,'#ffd49a');g.addColorStop(1,'#a87c4a');x.fillStyle=g;x.globalAlpha=.55+.45*R[i];x.fillRect(i*w/4+5,br+10,w/4-10,h-br-19);x.globalAlpha=1;x.fillStyle='rgba(40,26,14,.5)';x.fillRect(i*w/4+w/4*(.2+.5*R[i]),br+22,9,h-br-40);}},[rx,ry]);
  const mr=canvasT(S,H,(x,w,h)=>{const br=h*.2;x.fillStyle='rgb(0,150,20)';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle='rgb(0,20,205)';x.fillRect(i*w/4+4,br+5,w/4-8,h-br-13);if(R[i+4]>.6){x.fillStyle='rgb(0,70,60)';x.fillRect(i*w/4+6,br+6,w/4-12,(h-br)*(.18+.4*R[i+8]));}}},[rx,ry]);mr.colorSpace=THREE.NoColorSpace;
  const mat=new THREE.MeshStandardMaterial({map,emissiveMap:em,emissive:new THREE.Color(0,0,0),roughnessMap:mr,metalnessMap:mr,roughness:1,metalness:1,envMapIntensity:1.25});return{mat};
}
function apronMat(A){
  const W=512,H=1024,s=A.side,stands=[960,1090,1210,1330,1440,1520,1630,1690];
  const t=canvasT(W,H,(x)=>{x.fillStyle='#8d8e8c';x.fillRect(0,0,W,H);const r=mulberry(3);
    for(let i=0;i<60;i++)for(let j=0;j<120;j++){const v=128+(r()-0.5)*14|0;x.fillStyle=`rgb(${v},${v},${v-2})`;x.fillRect(i*W/60+0.5,j*H/120+0.5,W/60-1,H/120-1);}
    for(let i=0;i<300;i++){x.fillStyle=`rgba(40,35,30,${r()*0.12})`;x.beginPath();x.arc(r()*W,r()*H,2+r()*14,0,7);x.fill();}
    const X=ac=>((ac-s*620)+220)/440*W,Y=al=>(1-((al-1300)+480)/960)*H;
    x.strokeStyle='#e6b800';x.lineWidth=2.2;x.beginPath();x.moveTo(X(s*470),0);x.lineTo(X(s*470),H);x.stroke();
    for(const al of stands){x.beginPath();x.moveTo(X(s*470),Y(al+40));x.quadraticCurveTo(X(s*470),Y(al),X(s*520),Y(al));x.lineTo(X(s*745),Y(al));x.stroke();
      x.fillStyle='#e6b800';x.fillRect(X(s*745)-3,Y(al)-7,6,14);
      x.strokeStyle='#d33';x.lineWidth=1.4;x.strokeRect(Math.min(X(s*650),X(s*780)),Y(al+30),Math.abs(X(s*780)-X(s*650)),Y(al-30)-Y(al+30));x.strokeStyle='#e6b800';x.lineWidth=2.2;
      x.save();x.translate(X(s*700),Y(al+22));x.fillStyle='#fff';x.font='bold 13px Arial';x.textAlign='center';x.fillText('E'+(stands.indexOf(al)+12),0,0);x.restore();}});
  return pave(new THREE.MeshStandardMaterial({map:t,roughness:0.9,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),-4.5);
}


// Vorfeld eines Regionalflughafens: Betonplatten, gelbe Rolllinien und Standplätze
function regApron(A){const q=LOWMEM?1:3,t=canvasT(256*q,768*q,(x,W0,H0)=>{const W=256,H=768;x.scale(q,q);/* 16.30: dreifach so scharf, feine Linien mit dunklem Rand */x.fillStyle='#8a8b88';x.fillRect(0,0,W,H);const r=mulberry(A.len|0);
    for(let i=0;i<20;i++)for(let j=0;j<60;j++){const v=128+(r()-0.5)*8|0;x.fillStyle=`rgb(${v},${v},${v-2})`;x.fillRect(i*W/20+0.5,j*H/60+0.5,W/20-1,H/60-1);}
    for(let i=0;i<140;i++){x.fillStyle=`rgba(40,35,30,${r()*0.12})`;x.beginPath();x.arc(r()*W,r()*H,2+r()*10,0,7);x.fill();}
    {const r2=mulberry(77);for(let i=0;i<2600;i++){const v=110+r2()*60|0;x.fillStyle=`rgba(${v},${v},${v-2},.22)`;x.fillRect(r2()*W,r2()*H,.4+r2()*.7,.4+r2()*.7);}for(let i=0;i<26;i++){x.strokeStyle='rgba(50,50,48,.28)';x.lineWidth=.3;x.beginPath();let px=r2()*W,py=r2()*H;x.moveTo(px,py);for(let k=0;k<6;k++)x.lineTo(px+=(r2()-.5)*16,py+=(r2()-.5)*16);x.stroke();}}
    for(const [col,lw] of[['#1d1f21',1.5],['#e3b21c',.75]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(W*0.25,0);x.lineTo(W*0.25,H);x.stroke();
    for(let k=0;k<6;k++){const y=H*(0.1+k*0.15);x.beginPath();x.moveTo(W*0.25,y+30);x.quadraticCurveTo(W*0.25,y,W*0.4,y);x.lineTo(W*0.92,y);x.stroke();}}
    for(let k=0;k<6;k++){const y=H*(0.1+k*0.15);x.fillStyle='#e3b21c';x.fillRect(W*0.9-.4,y-1.6,.8,3.2);
      x.save();x.translate(W*0.7,y-14);x.fillStyle='#fff';x.font='bold 7px Arial';x.textAlign='center';x.fillText(String(k+1),0,0);x.restore();}});
  return pave(new THREE.MeshStandardMaterial({map:t,roughness:0.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),-4.5);}
// 15.23 (18/23): Piste im Shader statt als grosse Textur – Markierungen mit Flächendeckung je Pixel (messerscharf, ohne Treppen, kein Flimmern),
// Asphalt mit Körnung, Bahnen, Reifenabrieb in den Aufsetzzonen. Nur die Pistennummern bleiben eine kleine Textur. Spart je Piste bis 11 MB und viel Ladezeit.
function rwyNumTex(A){const W=256,H=512,q=LOWMEM?.5:1,c=document.createElement('canvas');c.width=W*q;c.height=H*q;const x=c.getContext('2d');x.scale(q,q);x.fillStyle='#000';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
  [A.rwyA,A.rwyB].forEach((t,i)=>{const n=String(t).replace(/[LRC]$/,''),l=(String(t).match(/[LRC]$/)||[''])[0];x.save();x.translate(W/2,i*H/2+H/4);const f=(s,px,y,h)=>{x.font='bold '+px+'px Arial';const w=x.measureText(s).width;x.save();x.translate(0,y);x.scale(Math.min(1.25,W*0.82/w),h);x.fillText(s,0,0);x.restore();};if(l){f(n,120,-52,1);f(l,110,62,1);}else f(n,170,4,1.35);x.restore();});
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;}
let RWN=null;function rwyNoise(){if(RWN)return RWN;const N=256,d=new Uint8Array(N*N*4),r=mulberry(77);for(let i=0;i<N*N;i++){const v=r();d[4*i]=v*255;d[4*i+1]=r()*255;d[4*i+2]=r()<0.04?255:r()*120;d[4*i+3]=255;}RWN=new THREE.DataTexture(d,N,N);RWN.wrapS=RWN.wrapT=THREE.RepeatWrapping;RWN.magFilter=THREE.LinearFilter;RWN.minFilter=THREE.LinearMipmapLinearFilter;RWN.generateMipmaps=true;RWN.anisotropy=8;RWN.needsUpdate=true;return RWN;}
function runwayMat(A,o){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.92,...o}),big=A.len>=2400,keys=Math.min(8,Math.max(2,Math.floor((A.w/2-2.5)/3.6))),aim=big?400:A.len>=1200?250:150,aw=A.w>=45?10:A.w>=30?6:4,ao=A.w>=45?10:A.w*0.27;
  const U={rwD:{value:new THREE.Vector4(A.w,A.len,keys,aim)},rwE:{value:new THREE.Vector4(aw,ao,A.len>=1200?1:0,A.w>=30?13:Math.max(5,A.w*0.4))},rwT:{value:rwyNumTex(A)},rwN:{value:rwyNoise()},rwR:{value:({LSZH:1,LSGG:1,LFSB:.85,LSZB:.5,LSZA:.45,LSGS:.42,LSME:.5,LSMP:.5,LSMM:.4,LSZR:.38,LSZG:.3})[A.icao]||(big?.3:.14)}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRw=vec2(position.x,-position.z);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vRw;uniform vec4 rwD,rwE;uniform sampler2D rwT,rwN;uniform float rwR;
float rh(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float rcv(float x,float f,float a,float b){return clamp((min(x+f*0.5,b)-max(x-f*0.5,a))/f,0.0,1.0);}
float rbx(vec2 p,vec2 f,vec2 c,vec2 h){return rcv(p.x,f.x,c.x-h.x,c.x+h.x)*rcv(p.y,f.y,c.y-h.y,c.y+h.y);}
// periodische Streifen: Anteil der Fläche [0,d) je Periode P (Integral, deshalb auch in der Ferne ruhig)
float rsi(float x,float P,float d){return floor(x/P)*d+min(mod(x,P),d);}
float rst(float x,float f,float P,float d){return clamp((rsi(x+f*0.5,P,d)-rsi(x-f*0.5,P,d))/f,0.0,1.0);}`).replace('#include <map_fragment>',`
{vec2 p=vRw,f=max(vec2(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y)))),vec2(1e-4));float W=rwD.x,L=rwD.y,ax=abs(p.x),e=L*0.5-abs(p.y);/* e: Abstand vom Pistenende */
 vec3 n1=texture2D(rwN,p/3.1).rgb,n2=texture2D(rwN,p/vec2(37.0,160.0)).rgb,n3=texture2D(rwN,p/vec2(260.0,900.0)+0.37).rgb;
 float g=0.140+0.034*(n1.r-0.5)+0.026*(n2.r-0.5)+0.022*(n3.g-0.5)+0.05*step(0.97,n1.b)*smoothstep(0.35,0.05,f.x);
 float lane=abs(fract(p.x/7.5+0.5)-0.5)*7.5;g*=1.0-0.28*clamp(1.0-lane/max(0.05,f.x),0.0,1.0)*smoothstep(0.6,0.1,f.x);/* Arbeitsnähte alle 7,5 m */
 g*=1.0+0.05*step(0.5,fract(floor(p.x/7.5+0.5)*0.37));
 float tz=smoothstep(120.0,320.0,e)*(1.0-smoothstep(rwD.w+250.0,rwD.w+900.0,e)),tr=exp(-pow((ax-3.6)/2.6,2.0))+0.45*exp(-pow((ax-9.0)/2.2,2.0))*step(40.0,W);
 float st=texture2D(rwN,vec2(p.x/1.9,p.y/420.0)).r;float rub=clamp(tz*tr*(0.45+0.75*st),0.0,0.85);
 // 16.34 (Punkt 69): Gummiabrieb. Grundton der Aufsetzzone nach Verkehr (rwR), darüber einzelne Reifenspuren – je Bahn von 28 cm Breite eigene Länge, Lage und Stärke, am Anfang scharf, hinten auslaufend
 rub*=0.35+0.65*rwR;
 {float fein=1.0-smoothstep(0.10,0.34,f.x),su=0.0;if(fein>0.0){for(int k=0;k<3;k++){float b=k==2?0.42:0.28,o=float(k)*0.37,cx=floor(p.x/b+o),fx=abs(fract(p.x/b+o)-0.5)*2.0,h=rh(vec2(cx,float(k)*7.0+3.0)),P=k==2?190.0:120.0,y=e/P+h*5.0,iy=floor(y),fy=fract(y),h2=rh(vec2(cx+float(k)*31.0,iy)),h3=rh(vec2(iy,cx+17.0));
   float len=0.10+0.45*h3,sp=smoothstep(0.0,0.02,fy)*(1.0-smoothstep(len*0.55,len,fy))*(1.0-smoothstep(0.55,0.95,fx));su=max(su,sp*step(1.0-(0.10+0.62*tz*tr)*(0.25+0.75*rwR),h2)*(0.45+0.55*h3)*(tz*0.9+0.10*step(e,L*0.5)));}
   // Bremsspuren am Ende der Rollstrecke und vor den Abzweigungen: selten, lang, als Paar
   float cy=floor(p.y/95.0),q1=rh(vec2(cy,5.0));if(q1>1.0-0.30*rwR){float x0=(rh(vec2(cy,9.0))-0.5)*W*0.45,bg=(rh(vec2(cy,2.0))-0.5)*0.05,yl=fract(p.y/95.0),pa=abs(abs(p.x-x0-bg*yl*95.0)-1.9);su=max(su,(1.0-smoothstep(0.10,0.22,pa))*smoothstep(0.05,0.10,yl)*(1.0-smoothstep(0.35,0.80,yl))*0.55);}}
  rub=clamp(max(rub,su*fein*0.88),0.0,0.92);}
 g=mix(g,0.034,rub);
 vec2 q=vec2(p.x,e);float mk=0.0;
 mk=max(mk,rcv(ax,f.x,W*0.5-1.65,W*0.5-0.75)*rcv(e,f.y,5.0,1e5));/* Seitenlinien */
 mk=max(mk,rcv(p.x,f.x,-0.45,0.45)*rst(e-75.0,f.y,50.0,30.0)*step(75.0,e));/* Mittellinie 30 m / 20 m Lücke */
 {float kx=ax-2.1;mk=max(mk,rst(kx,f.x,3.6,1.8)*step(0.0,kx)*step(kx,rwD.z*3.6)*step(kx,rwD.z*3.6-0.9)*rcv(e,f.y,6.0,36.0));}/* Schwellenstreifen */
 mk=max(mk,rbx(vec2(ax,e),f,vec2(rwE.y,rwD.w+22.0),vec2(rwE.x*0.5,22.5)));/* Zielmarken */
 if(rwE.z>0.5){for(int i=0;i<4;i++){float d=i==0?150.0:450.0+150.0*float(i);if(d>L*0.5-100.0)continue;mk=max(mk,rbx(vec2(ax,e),f,vec2(rwE.y-1.6,d+11.0),vec2(0.9,11.0)));if(i<2)mk=max(mk,rbx(vec2(ax,e),f,vec2(rwE.y+1.6,d+11.0),vec2(0.9,11.0)));}}
 {float s=p.y<0.0?1.0:-1.0;vec2 nu=vec2(p.x*s/rwE.w+0.5,(e-46.0)/18.0);if(nu.x>0.0&&nu.x<1.0&&nu.y>0.0&&nu.y<1.0){vec2 uv=vec2(nu.x,nu.y*0.5+(s>0.0?0.5:0.0));mk=max(mk,smoothstep(0.35,0.65,texture2D(rwT,uv).r));}}
 float wear=0.80+0.20*n1.g-0.55*rub-0.10*(1.0-n2.g);diffuseColor.rgb=mix(vec3(g*1.02,g,g*0.955),vec3(0.80,0.80,0.77),clamp(mk*wear,0.0,1.0));}`);};
  m.customProgramCacheKey=()=>'runway3';return m;}

// inReal(x,z): echte swisstopo-Gebäude decken die Stelle ab – dann keine erfundenen Terminals, Hallen, Tower
export function buildAirports(scene,S,addParked,inReal){
  const out={papi:[],flashers:[],windsocks:[]};
  const asph=pave(new THREE.MeshStandardMaterial({color:0x595752,roughness:0.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),-6);
  const asph2=pave(new THREE.MeshStandardMaterial({color:0x6c6b67,roughness:0.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),-5);
  const white=new THREE.MeshStandardMaterial({color:0xe8e8e6,roughness:0.6}),concrete=new THREE.MeshStandardMaterial({color:0xb9b6ae,roughness:0.85});
  const glass=new THREE.MeshStandardMaterial({color:0x3a5266,roughness:0.08,metalness:0.7,envMapIntensity:1.4});
  const metal=new THREE.MeshStandardMaterial({color:0x9aa3ab,roughness:0.45,metalness:0.6});
  const lp=[],lc=[],ls=[];const L=(p,y,c,s)=>{lp.push(p.x,y,p.z);lc.push(...c);ls.push(s);};
  // Gebäude und Kleinteile je Flugplatz in einer Gruppe: weit entfernte Flugplätze werden ausgeblendet (Pisten bleiben sichtbar)
  const AG={},grpOf=A=>{let g=AG[A.icao];if(!g){g=AG[A.icao]=new THREE.Group();g.userData.c={x:A.x,z:A.z};g.matrixAutoUpdate=false;scene.add(g);}return g;};
  const place=(A,obj,along,across,y,rot)=>{const p=fromLocal(A,along,across);obj.position.set(p.x,(y??A.elev),p.z);obj.rotation.y=-A.a+(rot||0);grpOf(A).add(obj);return obj;};
  // 16.30: belegte Flächen merken, damit dort kein Gras wächst
  const FLA={};out.flach=(A,al,ac)=>!!(FLA[A.id]&&FLA[A.id].some(f=>Math.abs(al-f[0])<f[3]/2+1.2&&Math.abs(ac-f[1])<f[2]/2+1.2));
  const flat=(A,al,ac,w,l,mat,y)=>{(FLA[A.id]=FLA[A.id]||[]).push([al,ac,w,l]);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2),mat);m.receiveShadow=true;m.renderOrder=mat.userData.pave||0;place(A,m,al,ac,A.elev+(y||0.04));return m;};
  let hNr=0;const hangar=(A,al,ac,w,d,h,rot)=>{const k=hNr++;return place(A,halle(w,d,h,-Math.sign(ac)||1,{wand:A.mil?'gruen':['hell','beige','grau'][k%3],dach:rot?'dachRot':'dach',akz:A.mil?2:k}),al,ac);};
  const red=new THREE.MeshStandardMaterial({color:0x8a3a2a,roughness:0.7});
  const nightMats=[];out.nightMats=nightMats;
  const doorT=canvasT(256,256,(x,w,h)=>{x.fillStyle='#b9bec3';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle=i%2?'#aab0b6':'#c3c8cc';x.fillRect(i*16,0,16,h);x.fillStyle='#8f969c';x.fillRect(i*16,0,1,h);}x.fillStyle='#7b8288';for(let j=1;j<6;j++)x.fillRect(0,j*h/6,w,2);});
  const logoT=canvasT(1024,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#0b2545';x.font='900 170px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('LUIS',w/2-60,h/2+6);x.fillStyle='#d7263d';x.save();x.translate(w/2+250,h/2);x.rotate(-0.5);x.fillRect(-90,-18,180,36);x.restore();});
  const luisHangar=(A,al,ac,w,d,h)=>{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),white);b.position.y=h/2;g.add(b);
    const R=w*0.62,a=Math.asin(w/2/R);const rf=new THREE.Mesh(new THREE.CylinderGeometry(R,R,d+1,28,1,false,-a,2*a),metal);rf.rotation.x=Math.PI/2;rf.position.y=h-R*Math.cos(a)+0.3;g.add(rf);
    const door=new THREE.Mesh(new THREE.PlaneGeometry(w*0.86,h*0.8),new THREE.MeshStandardMaterial({map:doorT,roughness:0.5,metalness:0.4}));door.position.set(0,h*0.4,d/2+0.08);g.add(door);
    const logo=new THREE.Mesh(new THREE.PlaneGeometry(w*0.5,w*0.125),new THREE.MeshStandardMaterial({map:logoT,roughness:0.6}));logo.position.set(0,h*0.9,d/2+0.1);g.add(logo);
    const nav=new THREE.Mesh(new THREE.BoxGeometry(w,1.2,1.2),new THREE.MeshStandardMaterial({color:0x0b2545}));nav.position.set(0,h*0.8+0.6,d/2+0.6);g.add(nav);
    g.children.forEach(m=>{m.castShadow=true;m.receiveShadow=true;});return place(A,g,al,ac);};
  const parkRot=s=>s<0?Math.PI/2:-Math.PI/2;
  // ---- Fluggastbrücken (Zürich, echte Standplätze): Festbrücke ab Dockfassade, Rotunde, Teleskoptunnel mit Glasband, Fahrwerk, Kabine mit Faltenbalg
  const bW=new THREE.MeshStandardMaterial({color:0xd9dcdf,roughness:0.42,metalness:0.3}),bG=new THREE.MeshStandardMaterial({color:0x6c8294,roughness:0.08,metalness:0.8});
  const bD=new THREE.MeshStandardMaterial({color:0x2b2c2e,roughness:0.85}),bY=new THREE.MeshStandardMaterial({color:0xe8b62a,roughness:0.55}),bS=new THREE.MeshStandardMaterial({color:0x8d939a,roughness:0.5,metalness:0.5});
  const vW=new THREE.MeshStandardMaterial({color:0xeef0f1,roughness:0.5}),vGl=new THREE.MeshStandardMaterial({color:0x1d262d,roughness:0.15,metalness:0.6});
  const SD=Math.PI/180;
  // Quader von Bodenpunkt a nach b (Breite w, Höhe h), geneigt wie die Verbindung
  const beam=(g,a,b,w,hh,mat)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dz);const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,Math.hypot(L,dy)),mat);
    m.position.set((a.x+b.x)/2,(a.y+b.y)/2+hh/2,(a.z+b.z)/2);m.rotation.order='YXZ';m.rotation.y=Math.atan2(dx,dz);m.rotation.x=-Math.atan2(dy,L);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
  const blk=(g,x,y,z,w,hh,d,ry,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),mat);m.position.set(x,y+hh/2,z);m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
  const frame=(id,p,h)=>{const C=AIRLINER[id],fw={x:Math.sin(h*SD),z:-Math.cos(h*SD)},lf={x:-Math.cos(h*SD),z:-Math.sin(h*SD)},gy=S.heightAt(p.x,p.z);
    return{C,gy,ry:-h*SD,at:(f,l,y)=>new THREE.Vector3(p.x+fw.x*f+lf.x*l,y,p.z+fw.z*f+lf.z*l)};};
  const bruecke=createBruecken({nightMats});
  out.bruecken=[];const oneBridge=(g,fr,R,floorY,ryF,rot,f0,df)=>{const o={id:out.bruecken.length,gy:fr.gy,at:fr.at,R,floorY,ryF,rot,f0,df};out.bruecken.push(Object.assign(fr.at(df,R+1.5,0),{id:o.id,o}));bruecke(g,o);};
  // 16.33: Brücke beim Pushback – gebackene Fassung ausblenden (Dreiecke auf einen Punkt legen) und bewegliche dafür aufstellen; weg() stellt den alten Zustand her
  out.brueckeLoesen=b=>{const T=BR_TEILE.get(b.id)||[],alt=T.map(({mesh,s,n})=>{const x=mesh.geometry.index,k=x.array.slice(s,s+n);x.array.fill(x.array[s],s,s+n);x.needsUpdate=true;return k;}),D=bruecke.beweglich(b.o,bakeStatic);scene.add(D.g);return{...D,n:T.length,weg(){T.forEach(({mesh,s},i)=>{const x=mesh.geometry.index;x.array.set(alt[i],s);x.needsUpdate=true;});scene.remove(D.g);D.g.traverse(q=>{if(q.geometry)q.geometry.dispose();});}};};
  // Brücken eines Standplatzes. Zürich: aus dem Fassadenabstand F (Rotunde 9 m vor der Fassade, seitlich versetzt).
  // Genf/Basel: piv = gemessene Drehpunkte (Rotunden) je Tür, fix = Ansatz der Festbrücke an der Fassade (oder 0: Rotunde direkt am Gebäude);
  // ll: Punkte in WGS84 statt LV95
  function jetBridges(g,id,p,h,F,piv,fix,ll){const fr=frame(id,p,h),{C,gy,at}=fr,R=C.R,floorY=gy+PLANES[id].gearH+C.tuerY,ryF=Math.max(floorY+0.6,gy+3.2);
    if(piv){const P=q=>{const v=ll?toXZ(q[0],q[1]):lv95ToXZ(q[0],q[1]);return new THREE.Vector3(v.x,ryF,v.z);};
      piv.forEach((q,i)=>oneBridge(g,fr,R,floorY,ryF,P(q),fix&&fix[i]?P(fix[i]):null,C.L/2-C.cg-C.doors[i]*C.L));return;}
    const nd=C.L>50?2:1;let lPrev=0;
    for(let i=0;i<nd;i++){const df=C.L/2-C.cg-C.doors[i]*C.L/* 16.39: Rumpfmitte liegt cg hinter dem Bezugspunkt */,rf=F-9;let lr=R+4+0.55*(rf-df);if(i)lr=Math.max(lr+4,lPrev+9);lPrev=lr;
      oneBridge(g,fr,R,floorY,ryF,at(rf,lr,ryF),at(F+1,lr,ryF),df);}}
  // ---- Terminal aus einem OSM-Grundriss: Glasfassade (Module 8 × 4,2 m), Flachdach; Grundrisse je Flugplatz für clearOf
  const hallF=facadeMat(1,1).mat,hallR=new THREE.MeshStandardMaterial({color:0xaeb2b5,roughness:0.85});nightMats.push(hallF);const HALLP={};
  const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)c=!c;}return c;};
  const inHall=(ic,x,z,m)=>(HALLP[ic]||[]).some(P=>inPoly(P,x,z)||(m&&[[m,0],[-m,0],[0,m],[0,-m]].some(([dx,dz])=>inPoly(P,x+dx,z+dz))));
  function osmHall(A,H,ll){const P=[];for(let i=0;i<ll.length;i+=2)P.push(toXZ(ll[i],ll[i+1]));(HALLP[A.icao]=HALLP[A.icao]||[]).push(P);
    let y0=Infinity;for(const v of P)y0=Math.min(y0,S.heightAt(v.x,v.z));y0-=0.3;const y1=y0+H+0.3,n=P.length;
    // Wände nach aussen zeigen lassen: an der längsten Kante prüfen, ob die Normale ins Innere zeigt
    let li=0,lm=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b.x-a.x,b.z-a.z);if(l>lm){lm=l;li=i;}}
    {const a=P[li],b=P[(li+1)%n],dx=(b.x-a.x)/lm,dz=(b.z-a.z)/lm;if(inPoly(P,(a.x+b.x)/2-dz*0.6,(a.z+b.z)/2+dx*0.6))P.reverse();}
    const pos=[],uv=[],idx=[];let k=0,run=0;
    for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<0.05)continue;
      pos.push(a.x,y0,a.z,b.x,y0,b.z,b.x,y1,b.z,a.x,y1,a.z);uv.push(run/8,0,(run+l)/8,0,(run+l)/8,(y1-y0)/4.2,run/8,(y1-y0)/4.2);run+=l;idx.push(k,k+1,k+2,k,k+2,k+3);k+=4;}
    const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));wg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));wg.setIndex(idx);wg.computeVertexNormals();
    const tri=THREE.ShapeUtils.triangulateShape(P.map(v=>new THREE.Vector2(v.x,v.z)),[]),rp=[],ri=[];for(const v of P)rp.push(v.x,y1,v.z);
    for(const [a,b,c] of tri){const cr=(P[b].z-P[a].z)*(P[c].x-P[a].x)-(P[b].x-P[a].x)*(P[c].z-P[a].z);if(cr>=0)ri.push(a,b,c);else ri.push(a,c,b);}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));rg.setIndex(ri);rg.computeVertexNormals();
    const g=grpOf(A);for(const [geo,mat] of [[wg,hallF],[rg,hallR]]){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;g.add(m);}
    // 16.30: Dachkante mit Überstand, Sockel, senkrechte Lisenen, Technik auf dem Dach
    const st=(w,h,d,x,y,z,ry,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);};
    for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<1)continue;const ry=Math.atan2(dx,dz),ux=dx/l,uz=dz/l,nx=-uz,nz=ux,sg=inPoly(P,(a.x+b.x)/2+nx*.6,(a.z+b.z)/2+nz*.6)?-1:1,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
      st(1.1,.55,l+1.0,mx+nx*sg*.32,y1+.12,mz+nz*sg*.32,ry,white);st(.35,.7,l,mx-nx*sg*.2,y1+.6,mz-nz*sg*.2,ry,hallR);st(.3,.75,l+.2,mx+nx*sg*.08,y0+.55,mz+nz*sg*.08,ry,concrete);
      if(l>7)for(let q=4;q<l-1;q+=8)st(.34,y1-y0-.4,.16,a.x+ux*q+nx*sg*.17,(y0+y1)/2,a.z+uz*q+nz*sg*.17,ry,white);}
    {let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of P){x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}const r=mulberry(Math.round(Math.abs(x0*7+z0))|1),ry=Math.atan2(P[1%n].x-P[0].x,P[1%n].z-P[0].z),nD=Math.min(26,Math.round((x1-x0)*(z1-z0)/900)+3);
      for(let k=0,q=0;k<nD&&q<200;q++){const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r();if(![[0,0],[4,0],[-4,0],[0,4],[0,-4]].every(([p,u])=>inPoly(P,x+p,z+u)))continue;k++;const w=1.6+r()*3.2,d=1.8+r()*4,h=.9+r()*1.5;st(w,h,d,x,y1+h/2+.15,z,ry,r()<.5?hallR:metal);if(r()<.5)st(w*.7,.35,d*.8,x,y1+h+.3,z,ry,white);}}}
  // Kontakt-Standplätze mit Brücken (Genf, Basel): abgestellte Flugzeuge, Brücken, Bodenfahrzeuge; gibt die Flugzeug-Mitten zurück
  function gateStands(A,ST,ll){const out=[],G0=grpOf(A);let si=0;
    for(const [id,a,b,h,F,piv,fix] of ST){const p=ll?toXZ(a,b):lv95ToXZ(a,b),occ=!LOWMEM||si%2===0;out.push(p);
      if(addParked&&occ)addParked(id,A,0,0,0,0,{x:p.x,z:p.z,h});
      jetBridges(G0,id,p,h,F,piv||null,fix||null,ll);si++;}
    return out;}
  // Rollwege, Vorfelder, Schilder und Rollweg-Lichter aus OpenStreetMap
  const OSM=buildOsmTaxi({S,AIRPORTS,grpOf,L,nightMats});out.osm=OSM;
  // grösstes OSM-Vorfeld als Anker für Terminal, Tower und Hallen: Seite, Längsposition, äusserer Rand
  const apronAnchor=A=>{const net=OSM.nets[A.icao];if(!net)return null;let best=null;
    for(const P of net.aprons){let ar=0,cx=0,cz=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const f=P[j][0]*P[i][1]-P[i][0]*P[j][1];ar+=f;cx+=(P[j][0]+P[i][0])*f;cz+=(P[j][1]+P[i][1])*f;}
      if(Math.abs(ar)<1)continue;cx/=3*ar;cz/=3*ar;const l=toLocal(A,cx,cz);if(Math.abs(l.along)>A.len/2+600||Math.abs(l.across)>900)continue;if(!best||Math.abs(ar)>best.ar)best={ar:Math.abs(ar),P,l};}
    if(!best)return null;const sd=Math.sign(best.l.across)||A.side;let far=0;for(const p of best.P)far=Math.max(far,sd*toLocal(A,p[0],p[1]).across);return{s:sd,al:best.l.along,far};};
  // Gebäude, die auf Rollweg/Vorfeld/Piste stehen, quer zur Piste nach aussen schieben und auf das Gelände setzen
  // Flussabschnitte in der Nähe eines Flugplatzes (einmal je Platz gesammelt)
  let wetSegs=[];const wetFor=A=>{wetSegs=[];for(const R of RIVERS){const P=R.pts;for(let i=0;i+1<P.length;i++){const [ax,az]=P[i],[bx,bz]=P[i+1];if(Math.hypot(ax-A.x,az-A.z)<A.len/2+4000)wetSegs.push([ax,az,bx,bz,Math.max(18,R.w)/2+25]);}}};
  const wet=(x,z)=>{for(const [ax,az,bx,bz,r] of wetSegs){const ex=bx-ax,ez=bz-az,L2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/L2;t=Math.max(0,Math.min(1,t));if(Math.hypot(ax+ex*t-x,az+ez*t-z)<r)return true;}return false;};
  const clearOf=(A,objs,sd)=>{if(!OSM.drawn[A.icao])return;wetFor(A);if(!OSM.drawn[A.icao])return;const ux=A.cos*sd,uz=A.sin*sd,bb=new THREE.Box3();
    for(const o of objs){o.updateMatrixWorld(true);bb.setFromObject(o);if(bb.isEmpty())continue;const x0=bb.min.x,x1=bb.max.x,z0=bb.min.z,z1=bb.max.z,sx=Math.max(4,(x1-x0)/6),sz=Math.max(4,(z1-z0)/6);
      // frei = kein Belag, kein See, kein Fluss; gesucht wird nach aussen, entlang der Piste und schräg
      const hit=(ox,oz)=>{for(let x=x0;x<=x1+0.1;x+=sx)for(let z=z0;z<=z1+0.1;z+=sz){const px=x+ox,pz=z+oz;if(OSM.paved(A.icao,px,pz,3)||S.isLake(px,pz)||wet(px,pz)||inHall(A.icao,px,pz,6))return true;}return false;};
      let dx=0,dz=0;if(hit(0,0)){let f=null;for(let r=10;r<=420&&!f;r+=10)for(const [a,b] of [[1,0],[0,1],[0,-1],[0.7,0.7],[0.7,-0.7],[-0.5,1],[-0.5,-1]]){const ox=ux*a*r+A.sin*b*r,oz=uz*a*r-A.cos*b*r;if(!hit(ox,oz)){f=[ox,oz];break;}}if(f){[dx,dz]=f;o.position.x+=dx;o.position.z+=dz;}}
      let mn=Infinity;for(const [x,z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]])mn=Math.min(mn,S.heightAt(x+dx,z+dz));if(isFinite(mn)&&Math.abs(mn-A.elev)>0.3)o.position.y+=mn-A.elev-0.2;
      o.updateMatrixWorld(true);}};
  // abgestellte Flugzeuge auf echte OSM-Standplätze (Nase entlang der Zufahrt)
  const parkOnStands=(A,max,bigOK,excl)=>{const net=OSM.nets[A.icao];if(!net||!addParked||!OSM.drawn[A.icao])return 0;const {X,Z,adj,edges}=net,cand=[];
    for(const st of net.stands){const n=st.n;if(n<0||adj[n].length!==1)continue;const e=edges[adj[n][0]],m=e.a===n?e.b:e.a,dl=Math.hypot(X[n]-X[m],Z[n]-Z[m])||1;
      let nn=1e9;for(const o of net.stands)if(o!==st)nn=Math.min(nn,Math.hypot(o.x-st.x,o.z-st.z));cand.push({x:X[n],z:Z[n],fx:(X[n]-X[m])/dl,fz:(Z[n]-Z[m])/dl,nn});}
    const pick=[],rr=mulberry(A.len|0);cand.sort((a,b)=>b.nn-a.nn);
    for(const c of cand){if(pick.length>=max)break;if(pick.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<45)||(excl&&excl.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<60)))continue;pick.push(c);}
    let k=0;for(const c of pick){const id=bigOK&&c.nn>=40?(rr()<0.5?'l320':'l32n'):c.nn>=20?(rr()<0.5?'foehn':'titlis'):(rr()<0.5?'alpina':'saentis');
      const Lh=id[0]==='l'||id==='foehn'?14:id==='titlis'?6:3,h=Math.atan2(c.fx,-c.fz)*180/Math.PI;const r=addParked(id,A,0,0,0,0,{x:c.x-c.fx*Lh,z:c.z-c.fz*Lh,h,frei:true});if(r&&r.m)grpOf(A).add(r.m);k++;}
    return k;};
  for(const A of AIRPORTS){
    const rw=new THREE.Mesh(new THREE.PlaneGeometry(A.w,A.len).rotateX(-Math.PI/2),pave(runwayMat(A,{polygonOffset:true,polygonOffsetFactor:-3-(A.id==='ZRH14'?1:A.id==='ZRH10'?2:0),polygonOffsetUnits:-3-(A.id==='ZRH14'?1:A.id==='ZRH10'?2:0)}),-3+(A.id==='ZRH14'?0.1:A.id==='ZRH10'?0.2:0)));
    rw.receiveShadow=true;rw.renderOrder=rw.material.userData.pave;place(A,rw,0,0,A.elev+0.06);scene.add(rw);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(A.w+(A.small?6:16),A.len+(A.small?20:80)).rotateX(-Math.PI/2),asph);sh.receiveShadow=true;sh.renderOrder=-6;place(A,sh,0,0,A.elev+0.03);scene.add(sh);
    const s=A.side;const zrh=A.icao==='LSZH';
    const zO=zrh&&inOrtho(A.x,A.z);const realB=!zrh&&!!(inReal&&inReal(A.x,A.z));// Zürich mit Luftbild: Rollwege, Vorfeld und Gebäude sind echt (Luftbild + swisstopo-Gebäude)
    const osmD=!!OSM.drawn[A.icao];// echte Rollwege vorhanden: keine erfundenen Parallel-Rollwege
    const tx=zO||osmD?0:A.id==='ZRH16'?190:zrh?0:A.small?0:85,tw=zrh?25:16;
    if(tx){
      flat(A,0,s*(A.w/2+tx),tw,A.len*0.92,asph2);
      const cons=zrh?[-A.len*0.45,-A.len*0.22,A.len*0.05,A.len*0.3,A.len*0.45]:[-A.len*0.45,0,A.len*0.45];
      for(const al of cons){flat(A,al,s*(A.w/2+tx/2),tx,tw,asph2,0.045);
        for(let k=0;k<tx;k+=30){L(fromLocal(A,al+tw/2+1,s*(A.w/2+k)),A.elev+0.3,[0.2,0.35,1],1.6);L(fromLocal(A,al-tw/2-1,s*(A.w/2+k)),A.elev+0.3,[0.2,0.35,1],1.6);}}
      for(let al=-A.len*0.46;al<A.len*0.46;al+=60)for(const q of [-1,1])L(fromLocal(A,al,s*(A.w/2+tx)+q*(tw/2+1)),A.elev+0.3,[0.2,0.35,1],1.6);
    }
    if(A.id==='ZRH16'&&zO){
      // Flugzeuge an den echten Standplätzen (aus dem Luftbild abgelesen): Dock E (Grossraum), Dock A/B (L-320)
      let si=0;
      // Sparmodus: nur jeder zweite Standplatz belegt (jedes Flugzeug kostet Grafikspeicher)
      for(const [id,E,N,h,F] of ZRH_STANDS){const p=lv95ToXZ(E,N),occ=!LOWMEM||si%2===0;if(addParked&&occ)addParked(id,A,0,0,0,0,{x:p.x,z:p.z,h});
        if(F)jetBridges(grpOf(A),id,p,h,F);si++;}/* Bodenfahrzeuge: vorfeld.js */
      // Vorfeld-Flutlicht an den Docks
      // auf den Docks (Mittellinie zwischen den Standreihen, Dock E und Dock A/B) statt auf dem Vorfeld hinter den Flugzeugen – dort lagen sie in den Pushback-Wegen
      for(const [e0,e1,n] of [[2683860,2684400,1257322],[2684300,2684530,1256372]])
        for(let e=e0;e<=e1;e+=90){const p=lv95ToXZ(e,n),gy=S.heightAt(p.x,p.z);
          // keine Masten in Rollgassen und Pushback-Wegen (sonst schiebt der Schlepper das Flugzeug durch den Mast)
          if(mastBlocked(p.x,p.z))continue;const ms=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.6,28,8),metal);ms.position.set(p.x,gy+14,p.z);ms.castShadow=true;scene.add(ms);
          for(const o of [-1.4,0,1.4])L({x:p.x+o,z:p.z},gy+28,[1,0.92,0.75],6);}
    }else if(A.id==='ZRH16'){
      const SX=s;const NOSE=740,FACE=792;
      flat(A,1300,s*620,440,960,apronMat(A));flat(A,1300,s*(A.w/2+tx/2+205),tx+30,40,asph2,0.045);
      // Terminal mit Glasfassade
      const term=new THREE.Group();const TL=640,TW=56,TH=21;
      const fl=facadeMat(TL/9,TH/4.2),fs=facadeMat(TW/9,TH/4.2);
      const tb=new THREE.Mesh(new THREE.BoxGeometry(TW,TH,TL),[fs.mat,fs.mat,concrete,concrete,fl.mat,fl.mat]);
      // Box-Seiten: +x/-x sind die langen Seiten (Länge TL entlang z)
      tb.material=[fl.mat,fl.mat,concrete,concrete,fs.mat,fs.mat];tb.position.y=TH/2;term.add(tb);nightMats.push(fl.mat,fs.mat);
      const roof=new THREE.Mesh(new THREE.BoxGeometry(TW+10,1.4,TL+12),white);roof.position.y=TH+0.7;term.add(roof);
      for(let k=0;k<6;k++){const vault=new THREE.Mesh(new THREE.CylinderGeometry(30,30,TW*0.9,24,1,true,-0.6,1.2),metal);vault.rotation.z=Math.PI/2;vault.position.set(0,TH+1.4-30*Math.cos(0.6)+0.2,-TL/2+55+k*106);term.add(vault);}
      const mid=new THREE.Mesh(new THREE.BoxGeometry(70,32,90),[fs.mat,fs.mat,concrete,concrete,fs.mat,fs.mat]);mid.position.set(s*8,16,0);term.add(mid);
      const lsr=new THREE.Mesh(new THREE.BoxGeometry(18,7,TL*0.8),concrete);lsr.position.set(-s*(TW/2+9),6,0);term.add(lsr);// Vorfahrt
      for(let k=0;k<10;k++){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,6,8),white);c.position.set(-s*(TW/2+16),3,-TL*0.38+k*TL*0.084);term.add(c);}
      term.children.forEach(m=>{m.castShadow=true;m.receiveShadow=true;});place(A,term,1300,s*(FACE+TW/2));
      // Parkhaus
      const ph=new THREE.Group();for(let k=0;k<6;k++){const d=new THREE.Mesh(new THREE.BoxGeometry(60,0.6,150),concrete);d.position.y=k*3.2+0.3;ph.add(d);}
      for(let i=-1;i<=1;i+=2)for(let k=-4;k<=4;k++){const c=new THREE.Mesh(new THREE.BoxGeometry(0.8,16,0.8),concrete);c.position.set(i*29,8,k*18);ph.add(c);}
      const cars=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,1.4,4.4),new THREE.MeshStandardMaterial({roughness:0.4,metalness:0.4}),400);let ci=0;const rr=mulberry(9),m4=new THREE.Matrix4(),cc=new THREE.Color();
      for(let k=0;k<6;k++)for(let r=0;r<4;r++)for(let j=0;j<28&&ci<400;j++){if(rr()<0.3)continue;m4.makeTranslation(-21+r*14,k*3.2+1.3,-68+j*5);cars.setMatrixAt(ci,m4);cars.setColorAt(ci,cc.setHSL(rr(),rr()*0.5,0.2+rr()*0.6));ci++;}
      cars.count=ci;ph.add(cars);ph.children.forEach(m=>{m.castShadow=true;m.receiveShadow=true;});place(A,ph,1050,s*(FACE+TW+70));
      // Fluggastbrücken + Flugzeuge
      const gw=new THREE.MeshStandardMaterial({color:0xc9ccd0,roughness:0.5,metalness:0.4});
      const stands=[[960,'l380'],[1090,'l350'],[1210,'l346'],[1330,'l330'],[1440,'l320'],[1520,'l320']];
      for(const [al,id] of stands){let nf=null;
        if(addParked){const inf=addParked(id,A,al,0,parkRot(s),s*NOSE);nf=inf&&inf.nf;}
        const C=AIRLINER[id],R=C.R*(C.sy||1);const doorAc=NOSE-C.doors[0]*C.L-(nf?0:0);const dy=A.elev+PLANES[id].gearH+C.tuerY+1.05;
        const ends=[[al+s*(R+1.3),doorAc,dy]];if(C.deck2)ends.push([al+s*(R*0.85+1.3),NOSE-C.doors[0]*C.L-2,dy+3.4]);
        ends.forEach(([ea,ec,ey],bi)=>{const sa=ea+s*(10+bi*6),sc=FACE,sy=A.elev+5.5+bi*3;
          const p0=fromLocal(A,sa,s*sc),p1=fromLocal(A,ea,s*(ec+1.5));const dx=p1.x-p0.x,dz=p1.z-p0.z,dyy=ey-sy,L=Math.hypot(dx,dz);
          const br=new THREE.Mesh(new THREE.BoxGeometry(3.2,3.1,L),gw);br.position.set((p0.x+p1.x)/2,(sy+ey)/2+1.4,(p0.z+p1.z)/2);br.rotation.order='YXZ';br.rotation.y=Math.atan2(dx,dz);br.rotation.x=-Math.atan2(dyy,L);br.castShadow=true;scene.add(br);
          const cab=new THREE.Mesh(new THREE.BoxGeometry(4.2,3.6,4.2),gw);cab.position.set(p1.x,ey+1.6,p1.z);cab.rotation.y=br.rotation.y;scene.add(cab);
          const lp2=fromLocal(A,(sa+ea)/2*0.4+ea*0.6,s*((sc+ec)/2*0.4+ec*0.6));const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,ey-A.elev,6),metal);leg.position.set(lp2.x,(ey+A.elev)/2,lp2.z);scene.add(leg);
          const wh=new THREE.Mesh(new THREE.BoxGeometry(3,1,1.6),new THREE.MeshStandardMaterial({color:0x333333}));wh.position.set(lp2.x,A.elev+0.5,lp2.z);scene.add(wh);});
        }
      // Tower
      const tower=new THREE.Group();const sh1=new THREE.Mesh(new THREE.CylinderGeometry(3.2,5.6,50,20),concrete);sh1.position.y=25;tower.add(sh1);
      const bal=new THREE.Mesh(new THREE.CylinderGeometry(9.6,7,3,20),white);bal.position.y=50.5;tower.add(bal);
      const cab=new THREE.Mesh(new THREE.CylinderGeometry(9.8,8.4,6,20),glass);cab.position.y=55;tower.add(cab);const cr=new THREE.Mesh(new THREE.CylinderGeometry(10.8,10,1.6,20),white);cr.position.y=58.8;tower.add(cr);
      const cr2=new THREE.Mesh(new THREE.CylinderGeometry(6,8,2.5,20),metal);cr2.position.y=60.8;tower.add(cr2);
      const ant=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.25,10,6),metal);ant.position.y=67;tower.add(ant);const rad=new THREE.Mesh(new THREE.SphereGeometry(2.4,16,10),white);rad.position.set(3,64,0);tower.add(rad);
      const base=new THREE.Mesh(new THREE.BoxGeometry(30,9,30),[fs.mat,fs.mat,concrete,concrete,fs.mat,fs.mat]);base.position.y=4.5;tower.add(base);
      tower.children.forEach(m=>m.castShadow=true);place(A,tower,760,s*470);L(fromLocal(A,760,s*470),A.elev+72.5,[1,0.1,0.05],4);
      // Hangars mit Toren und LUIS-Logo
      flat(A,1880,s*555,340,240,asph2,0.035);flat(A,1700,s*500,40,400,asph2,0.036);
      for(let k=0;k<3;k++)luisHangar(A,1980+k*0,s*(450+k*105),88,78,26);
      // Tanklager
      for(let k=0;k<4;k++){const t=new THREE.Mesh(new THREE.CylinderGeometry(11,11,12,24),new THREE.MeshStandardMaterial({color:0xdfe3e6,roughness:0.5,metalness:0.3}));t.castShadow=true;place(A,t,2250+(k%2)*28,s*(800+(k>>1)*28),A.elev+6);}
      // Flutlichtmasten
      for(let al=900;al<=1720;al+=135){const ms=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.6,30,8),metal);place(A,ms,al+20,s*600,A.elev+15);const hd=new THREE.Mesh(new THREE.BoxGeometry(4,1.6,1),metal);place(A,hd,al+20,s*600,A.elev+30.5);
        for(const o of [-1.4,0,1.4])L(fromLocal(A,al+20+o,s*600),A.elev+29.8,[1,0.92,0.75],6);}
      if(addParked){addParked('foehn',A,1630,s*720,parkRot(s));addParked('titlis',A,1690,s*735,parkRot(s));addParked('alpina',A,1790,s*580,0.3);addParked('saentis',A,1815,s*600,0.3);}
    }else if(A.mil){const n0=grpOf(A).children.length;
      try{militaer({A,S,grp:grpOf(A),addParked,wenig:LOWMEM});}catch(e){console.warn('Militärflugplatz',A.id,e);}
      if(!osmD)flat(A,-A.len*0.2+60,s*(A.w/2+tx-40),62,230,regApron(A));/* zwischen Piste und Rollweg – dahinter läuft in Interlaken die A8 */
      if(!realB){
      for(let k=0;k<4;k++){const g=new THREE.Group();const R=14;const sc=new THREE.Mesh(new THREE.CylinderGeometry(R,R,30,16,1,false,-Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color:0x6f7465,roughness:0.9}));sc.rotation.x=Math.PI/2;g.add(sc);g.children.forEach(m=>m.castShadow=true);place(A,g,-A.len*0.2-180+k*110,s*(A.w/2+tx+150),A.elev,0);}
      hangar(A,-A.len*0.2+260,s*(A.w/2+tx+120),70,60,18);
      if(A.id!=='LOC'){/* dort steht der echte Turm */const tw2=new THREE.Group();const s1=new THREE.Mesh(new THREE.BoxGeometry(7,18,7),concrete);s1.position.y=9;tw2.add(s1);const c2=new THREE.Mesh(new THREE.BoxGeometry(10,5,10),glass);c2.position.y=20.5;tw2.add(c2);place(A,tw2,A.len*0.1,s*(A.w/2+tx+60));}
      clearOf(A,grpOf(A).children.slice(n0),s);
      }
      if(addParked&&!parkOnStands(A,LOWMEM?1:3,false)&&A.id!=='DUB'&&A.id!=='LOC'){const q=osmD?60:-30;addParked('titlis',A,-A.len*0.2+90,s*(A.w/2+tx+q),parkRot(s));addParked('titlis',A,-A.len*0.2+120,s*(A.w/2+tx+q),parkRot(s));}
    }else if(zrh){/* Nebenpisten in Zürich: Gebäude stehen beim Hauptterminal */
    }else if(!A.small){
      try{militaer({A,S,grp:grpOf(A),addParked,wenig:LOWMEM});}catch(e){console.warn('Militärteil',A.id,e);}
      // Regionalflughafen: Vorfeld mit Standplätzen, Terminal mit Glasfront und Namen, Tower, Hangars, Tanklager, Parkplatz, Fahrzeuge
      const an=osmD?apronAnchor(A):null,s=an?an.s:A.side;// mit OSM: Gebäude hinter das echte Vorfeld
      const G0=grpOf(A),n0=G0.children.length,aC=an?an.al:-A.len*0.12,acA=an?s*(an.far-69):s*(A.w/2+tx+95),big=['LSZB','LSGS','LSME','LSZG','LSGG','LFSB','LSMP','LSZA'].includes(A.icao);
      if(!an){flat(A,aC,acA,150,440,regApron(A),0.05);flat(A,aC,s*(A.w/2+tx/2+8),tx-10,36,asph2,0.045);}
      if(OSM_HALLS[A.icao])for(const [H,ll] of OSM_HALLS[A.icao])osmHall(A,H,ll);
      if(!realB){
      // Terminal (nicht, wo der echte Grundriss aus OSM steht)
      if(!OSM_HALLS[A.icao]){const tb=new THREE.Group(),TL=big?150:90,TH=big?12:9,TW=24,f1=facadeMat(TL/8,TH/4),f2=facadeMat(TW/8,TH/4);nightMats.push(f1.mat,f2.mat);
        const b=new THREE.Mesh(new THREE.BoxGeometry(TW,TH,TL),[f1.mat,f1.mat,concrete,concrete,f2.mat,f2.mat]);b.position.y=TH/2;tb.add(b);
        const rf=new THREE.Mesh(new THREE.BoxGeometry(TW+8,0.9,TL+8),white);rf.position.y=TH+0.45;tb.add(rf);
        const can=new THREE.Mesh(new THREE.BoxGeometry(8,0.5,TL*0.5),white);can.position.set(s*(TW/2+4),5.2,0);tb.add(can);
        for(let k=0;k<6;k++){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,5,8),white);c.position.set(s*(TW/2+7.5),2.5,-TL*0.22+k*TL*0.088);tb.add(c);}
        const sign=new THREE.Mesh(new THREE.PlaneGeometry(TL*0.55,TH*0.42),new THREE.MeshBasicMaterial({map:canvasT(1024,128,(x,w,h)=>{x.fillStyle='#0b2545';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='900 84px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText((A.name||'').toUpperCase(),w/2,h/2+4);}),toneMapped:false}));
        sign.position.set(-s*(TW/2+0.2),TH+3.4,0);sign.rotation.y=-s*Math.PI/2;tb.add(sign);
        const sb=new THREE.Mesh(new THREE.BoxGeometry(0.4,TH*0.5,TL*0.57),white);sb.position.set(-s*(TW/2-0.1),TH+3.4,0);tb.add(sb);
        tb.children.forEach(m=>{m.castShadow=true;m.receiveShadow=true;});place(A,tb,aC,acA+s*(75+TW/2+4));}
      // Tower
      {const tw=new THREE.Group(),Hh=big?30:22;const sh1=new THREE.Mesh(new THREE.CylinderGeometry(2.2,3.2,Hh,16),concrete);sh1.position.y=Hh/2;tw.add(sh1);
        const bal=new THREE.Mesh(new THREE.CylinderGeometry(6.2,4.6,1.6,16),white);bal.position.y=Hh+0.8;tw.add(bal);
        const cab=new THREE.Mesh(new THREE.CylinderGeometry(6.0,5.2,4.2,16),glass);cab.position.y=Hh+3.7;tw.add(cab);
        const cr=new THREE.Mesh(new THREE.CylinderGeometry(6.8,6.4,1.2,16),white);cr.position.y=Hh+6.4;tw.add(cr);
        const an=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.16,7,6),metal);an.position.y=Hh+10.5;tw.add(an);
        const bs=new THREE.Mesh(new THREE.BoxGeometry(16,6,16),concrete);bs.position.y=3;tw.add(bs);
        tw.children.forEach(m=>m.castShadow=true);place(A,tw,aC+260,acA+s*40);L(fromLocal(A,aC+260,acA+s*40),A.elev+Hh+14.2,[1,0.1,0.05],3);}
      // Radar (dreht sich)
      if(big){const rd=new THREE.Group();const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.9,14,10),metal);mast.position.y=7;rd.add(mast);
        const dish=new THREE.Group();dish.position.y=15;const d1=new THREE.Mesh(new THREE.BoxGeometry(9,2.6,0.4),white);dish.add(d1);rd.add(dish);place(A,rd,aC+420,acA+s*120);out.radars=(out.radars||[]);out.radars.push(dish);}
      // Hangars und LUIS-Wartungshalle
      hangar(A,aC-290,acA+s*20,52,46,15,red);hangar(A,aC-350,acA+s*20,52,46,15,red);
      if(big)luisHangar(A,aC-440,acA+s*35,70,62,22);
      // Tanklager, Feuerwehr
      for(let k=0;k<3;k++){const t=new THREE.Mesh(new THREE.CylinderGeometry(6,6,8,20),new THREE.MeshStandardMaterial({color:0xdfe3e6,roughness:0.5,metalness:0.3}));t.castShadow=true;place(A,t,aC+340+k*16,acA+s*120,A.elev+4);}
      {const fw=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(18,8,30),new THREE.MeshStandardMaterial({color:0xd8d2c4,roughness:0.8}));b.position.y=4;fw.add(b);
        for(let k=0;k<3;k++){const d=new THREE.Mesh(new THREE.PlaneGeometry(5,5.5),new THREE.MeshStandardMaterial({color:0xc4302b,roughness:0.5}));d.position.set(-s*9.05,2.8,-9+k*9);d.rotation.y=-s*Math.PI/2;fw.add(d);}
        fw.children.forEach(m=>m.castShadow=true);place(A,fw,aC+200,acA+s*20);
        const tr=fahrzeug('feuerwehr');tr.userData.baked=1;place(A,tr,aC+215,acA-s*5,A.elev,-s*Math.PI/2);}
      // Parkplatz mit Autos
      {flat(A,aC,acA+s*(75+24+40),70,140,asph2,0.04);const cars=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,1.4,4.4),new THREE.MeshStandardMaterial({roughness:0.4,metalness:0.4}),120);let ci=0;const rr=mulberry(A.len),m4=new THREE.Matrix4(),cc=new THREE.Color(),q=new THREE.Quaternion();
        for(let r=0;r<5;r++)for(let j=0;j<26&&ci<120;j++){if(rr()<0.35)continue;const p=fromLocal(A,aC-62+j*5,acA+s*(75+24+14+r*12));q.setFromAxisAngle(new THREE.Vector3(0,1,0),-A.a+Math.PI/2);m4.compose(new THREE.Vector3(p.x,A.elev+0.75,p.z),q,new THREE.Vector3(1,1,1));cars.setMatrixAt(ci,m4);cars.setColorAt(ci,cc.setHSL(rr(),rr()*0.5,0.2+rr()*0.6));ci++;}
        cars.count=ci;cars.castShadow=true;G0.add(cars);}
      for(const [t,al,ac,ry] of [['tanker',aC-40,acA+s*30,.2],['transporter',aC+60,acA+s*35,1.4],['folge',aC+110,acA+s*20,.6]]){const v=fahrzeug(t);v.userData.baked=1;place(A,v,al,ac,A.elev,ry);}
      clearOf(A,G0.children.slice(n0),s);
      }
      // geparkte Flugzeuge: auf echten Standplätzen, sonst auf dem erfundenen Vorfeld
      const ST=A.icao==='LSGG'?GVA_STANDS:A.icao==='LFSB'?BSL_STANDS:null,excl=ST?gateStands(A,ST,A.icao==='LFSB'):null;
      if(addParked&&!parkOnStands(A,LOWMEM?2:big?6:4,big,excl)){let np=0;const P2=(id,al,ac)=>{if(LOWMEM&&np++>=2)return;const r=addParked(id,A,al,ac,parkRot(s));if(r&&r.m)G0.add(r.m);};
        if(big){P2('l320',aC-120,acA+s*30);P2('foehn',aC-20,acA+s*25);P2('titlis',aC+70,acA+s*20);}
        else{P2('foehn',aC-60,acA+s*25);P2('titlis',aC+30,acA+s*20);}
        P2('alpina',aC-200,acA+s*10);P2('saentis',aC-140,acA+s*10);/* 16.33: stand 10 m neben dem Vorfeld im Gras */}
    }else{
      flat(A,-A.len*0.3,s*(A.w/2+40),60,90,asph2);
      if(!realB){
      hangar(A,-A.len*0.3,s*(A.w/2+85),24,28,8,red);
      {const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(10,4,16),new THREE.MeshStandardMaterial({color:0xe7dcc6,roughness:0.9}));b.position.y=2;g.add(b);
       const r=new THREE.Mesh(new THREE.CylinderGeometry(0.01,7.6,4,4,1).rotateY(Math.PI/4).scale(1,1,1.6),red);r.position.y=6;g.add(r);
       const ter=new THREE.Mesh(new THREE.BoxGeometry(5,0.3,14),new THREE.MeshStandardMaterial({color:0x8a6a4a}));ter.position.set(7,0.15,0);g.add(ter);
       for(let k=0;k<3;k++){const u=new THREE.Mesh(new THREE.ConeGeometry(1.8,1.2,10),new THREE.MeshStandardMaterial({color:k%2?0xd7263d:0xffffff}));u.position.set(7,2.6,-4+k*4);g.add(u);const st=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.4,4),metal);st.position.set(7,1.2,-4+k*4);g.add(st);}
       g.children.forEach(m=>{m.castShadow=true;});place(A,g,-A.len*0.3+60,s*(A.w/2+70));}
      }
      if(addParked){addParked('alpina',A,-A.len*0.3+20,s*(A.w/2+35),parkRot(s));addParked('saentis',A,-A.len*0.3-15,s*(A.w/2+40),parkRot(s));}
    }
    // Windsack
    const ws=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.15,8,6),white);pole.position.y=4;ws.add(pole);
    const sockG=new THREE.CylinderGeometry(0.35,0.7,4.5,10,1,true);sockG.rotateZ(Math.PI/2);sockG.translate(2.4,0,0);
    const sock=new THREE.Mesh(sockG,new THREE.MeshStandardMaterial({color:0xff6a1a,roughness:0.7,side:THREE.DoubleSide}));sock.position.y=7.8;ws.add(sock);
    place(A,ws,-A.len/2+Math.min(250,A.len*0.25),-s*(A.w/2+(A.small?25:45)));out.windsocks.push(sock);
    // Befeuerung
    const sp=A.len>2000?60:50;
    for(let al=-A.len/2;al<=A.len/2+0.1;al+=sp)for(const q of [-1,1])L(fromLocal(A,al,q*(A.w/2+1.5)),A.elev+0.4,[1,0.9,0.72],2.2);
    for(let ac=-A.w/2;ac<=A.w/2;ac+=3){L(fromLocal(A,-A.len/2-1,ac),A.elev+0.3,[0.2,1,0.35],2);L(fromLocal(A,A.len/2+1,ac),A.elev+0.3,[0.2,1,0.35],2);}
    if(!zrh&&A.len>=2400)for(let al=-A.len/2+30;al<A.len/2;al+=30)L(fromLocal(A,al,0),A.elev+0.15,(Math.abs(al)>A.len/2-600&&Math.round(al/30)%2)?[1,0.2,0.1]:[1,0.95,0.85],1.2);
    if(zrh)for(let al=-A.len/2+30;al<A.len/2;al+=30)L(fromLocal(A,al,0),A.elev+0.15,(Math.abs(al)>A.len/2-900&&Math.round(al/30)%2)?[1,0.2,0.1]:[1,0.95,0.85],1.4);
    const aim=A.len>=2400?400:A.len>=1200?250:150;
    for(const sg of [1,-1]){
      if(zrh){const fl=[];for(let d=60;d<=900;d+=30){for(let k=-2;k<=2;k++)L(fromLocal(A,-sg*(A.len/2+d),k*1.6),A.elev+1+d*0.004,[1,0.95,0.8],2.0);
          if(d===300)for(let k=-7;k<=7;k++)L(fromLocal(A,-sg*(A.len/2+d),k*2),A.elev+2,[1,0.95,0.8],2);fl.push(fromLocal(A,-sg*(A.len/2+d),0));}
        const fp=[],fc=[],fs=[];fl.reverse().forEach(p=>{fp.push(p.x,A.elev+4,p.z);fc.push(0,0,0);fs.push(5);});
        const F=makeGlow(fp,fc,fs);scene.add(F);out.flashers.push(F);}
      else{// vereinfachte Anflugbefeuerung (420 m mit Querbalken) und Blitzlichter
        const fl=[];for(let d=60;d<=420;d+=30){for(let k=-1;k<=1;k++)L(fromLocal(A,-sg*(A.len/2+d),k*1.6),A.elev+1+d*0.003,[1,0.95,0.8],1.8);if(d===300)for(let k=-5;k<=5;k++)L(fromLocal(A,-sg*(A.len/2+d),k*2.2),A.elev+1.8,[1,0.95,0.8],1.8);fl.push(fromLocal(A,-sg*(A.len/2+d),0));}
        const fp=[],fc=[],fs=[];fl.reverse().forEach(p=>{fp.push(p.x,A.elev+3,p.z);fc.push(0,0,0);fs.push(4);});const F=makeGlow(fp,fc,fs);scene.add(F);out.flashers.push(F);
        const pm=new THREE.MeshStandardMaterial({color:0x8d939a,roughness:0.5,metalness:0.5});for(let d=60;d<=420;d+=60){const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.15,1+d*0.003,5),pm);place(A,pl,-sg*(A.len/2+d),0,A.elev+(1+d*0.003)/2);}}
      // PAPI an jeder Piste, auch an kleinen Plätzen
      const pu={uI:{value:2.4},uScale:{value:500},uFogD:{value:0.00003},uNah:{value:1}};const pp=[],pc=[],ps=[],units=[];
      for(let k=0;k<4;k++){const p=fromLocal(A,-sg*(A.len/2-aim),-sg*(A.w/2+14+k*9));pp.push(p.x,A.elev+1,p.z);pc.push(1,1,1);ps.push(4.5);units.push(new THREE.Vector3(p.x,A.elev+1,p.z));}
      const P=makeGlow(pp,pc,ps,pu);scene.add(P);out.papi.push({P,units,thr:[3.5,3.17,2.83,2.5],u:pu});
      for(let k=0;k<4;k++){const box=new THREE.Mesh(new THREE.BoxGeometry(1.2,1,1.5),new THREE.MeshStandardMaterial({color:0x222222}));place(A,box,-sg*(A.len/2-aim),-sg*(A.w/2+14+k*9),A.elev+0.5);}
    }
  }
  const lights=makeGlow(lp,lc,ls);scene.add(lights);out.lights=lights;
  out.setNight=n=>{for(const m of nightMats)m.emissive.setScalar(n*1.4);};
  // Gebäude, Fahrzeuge usw. je Flugplatz zusammenfassen (Windsäcke, Radarschirme, abgestellte Flugzeuge bleiben einzeln)
  // 15.20 (Arbeitsliste 25c): Grundrisse der eigenen Flughafenbauten (Terminal, Hangar, Turm …) – dort keine OSM-Häuser; sonst stehen die echten
  // Gebäude aus OSM jetzt auch auf dem Flugplatz (vorher war die ganze Flugplatzfläche leer und die Häuser nur als Luftbild flach am Boden)
  {const bx=new THREE.Box3(),F=[];for(const k in AG){AG[k].updateMatrixWorld(true);AG[k].traverse(o=>{if(!o.isMesh||o.userData.parts)return;bx.setFromObject(o);
     const w=bx.max.x-bx.min.x,d=bx.max.z-bx.min.z;if(bx.max.y-bx.min.y>2.5&&w<600&&d<600&&w*d>4)F.push(bx.min.x,bx.min.z,bx.max.x,bx.max.z);});}
   for(const id in FLA){const A=AIRPORTS.find(a=>a.id===id);if(!A||inOrtho(A.x,A.z))continue;for(const [al,ac,w,l] of FLA[id]){const n=Math.max(1,Math.round(l/30)),m=Math.max(1,Math.round(w/30)),h=(Math.abs(A.sin)+Math.abs(A.cos))*Math.max(l/n,w/m)/2;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=fromLocal(A,al-l/2+(i+.5)*l/n,ac-w/2+(j+.5)*w/m);F.push(p.x-h,p.z-h,p.x+h,p.z+h);}}}/* 16.30: keine Bäume und Häuser auf dem Vorfeld */
   out.foot=F;}
  {const rd=new Set(out.radars||[]),ws=new Set(out.windsocks);for(const k in AG)bakeStatic(AG[k],o=>!!(o.userData.parts||o.userData.baked||ws.has(o)||rd.has(o)));}
  out.update=(eye,t,glowScale,fogD)=>{
    for(const k in AG){const g=AG[k],c=g.userData.c;g.visible=Math.hypot(eye.x-c.x,eye.z-c.z)<24000+Math.max(0,eye.y-1500)*3;}
    for(const P of out.papi){P.u.uScale.value=glowScale;P.u.uFogD.value=fogD;const c=P.P.geometry.attributes.gcol;
      P.units.forEach((u,k)=>{const dh=Math.hypot(eye.x-u.x,eye.z-u.z),ang=Math.atan2(eye.y-u.y,dh)*180/Math.PI;const w=ang>P.thr[k];c.setXYZ(k,1,w?1:0.08,w?1:0.05);});c.needsUpdate=true;}
    const ph=(t*2)%1;
    for(const F of out.flashers){const c=F.geometry.attributes.gcol,n=c.count,on=Math.floor(ph*n*1.6);for(let k=0;k<n;k++){const v=k===on?3:0;c.setXYZ(k,v,v,v);}c.needsUpdate=true;}
    for(const s of out.windsocks){s.rotation.y=Math.sin(t*0.7)*0.15+0.6;s.rotation.z=-0.15+Math.sin(t*3)*0.04;}
    for(const d of out.radars||[])d.rotation.y=t*1.6;
  };
  return out;
}

// Starre Teile einer Gruppe je Material zu einem Mesh zusammenfassen (weniger Draw-Calls).
// skip(o) = true: Objekt samt Kindern bleibt unverändert (z. B. bewegte Teile).
const BR_TEILE=new Map();// Fluggastbrücke → Stücke der zusammengefassten Netze
export function bakeStatic(root,skip){
  root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),drop=[];
  const walk=(o,br)=>{if(o!==root&&skip&&skip(o))return;if(o.userData.br!=null)br=o.userData.br;
    if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.geometry&&o.geometry.attributes.position){
      let vis=true;for(let q=o;q&&q!==root;q=q.parent)if(!q.visible){vis=false;break;}
      if(vis){const g=o.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
        if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
        if(!g.index){const n=g.attributes.position.count,ix=new Uint32Array(n);for(let i=0;i<n;i++)ix[i]=i;g.setIndex(new THREE.BufferAttribute(ix,1));}
        g.morphAttributes={};g.groups=[];const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);g.applyMatrix4(m);
        if(m.determinant()<0){const a=g.index.array;for(let k=0;k<a.length;k+=3){const t=a[k];a[k]=a[k+1];a[k+1]=t;}}
        const key=o.material.uuid+(o.castShadow?'s':'')+(o.receiveShadow?'r':'')+(o.renderOrder?'o'+o.renderOrder:'');if(!groups.has(key))groups.set(key,{mat:o.material,cs:o.castShadow,rs:o.receiveShadow,ro:o.renderOrder||0,gs:[],br:[]});groups.get(key).gs.push(g);groups.get(key).br.push(br);drop.push(o);}}
    for(const c of o.children.slice())walk(c,br);};
  walk(root);
  for(const o of drop){if(o.children.length){const p=o.parent;for(const c of o.children.slice()){o.remove(c);c.applyMatrix4(o.matrix);p.add(c);}}o.parent&&o.parent.remove(o);}
  let n=0;for(const {mat,cs,rs,ro,gs,br} of groups.values()){if(gs.length<2&&!drop.length)continue;
    for(const g of gs)if(g.index.array instanceof Uint16Array)g.setIndex(new THREE.BufferAttribute(Uint32Array.from(g.index.array),1));
    const mg=mergeGeometries(gs,false);if(!mg)continue;mg.computeBoundingSphere();const mm=new THREE.Mesh(mg,mat);mm.castShadow=cs;mm.receiveShadow=rs;mm.renderOrder=ro;mm.userData.baked=1;root.add(mm);n++;if(br.some(q=>q!=null)){let s=0;gs.forEach((g,i)=>{const k=g.index.count;if(br[i]!=null){if(!BR_TEILE.has(br[i]))BR_TEILE.set(br[i],[]);BR_TEILE.get(br[i]).push({mesh:mm,s,n:k});}s+=k;});}gs.forEach(g=>g.dispose());}
  root.userData.baked=true;return root;}
