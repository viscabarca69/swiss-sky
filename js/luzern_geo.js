// 17.8 (Punkt 184, Luis: «Luzern sieht scheisse aus», «Kapellbrücke komplett falsch»): die Reuss vom Seeauslauf bis zum Nordpol und die Lage der Bauwerke, abgelesen aus dem Luftbild von swisstopo
// (WMS ch.swisstopo.swissimage, 0,7 m je Bildpunkt; tw/luz_geo.py). N, S = Ufer von West nach Ost, K = Kapellbrücke, T = Wasserturm, SP = Spreuerbrücke, SEE = Seebrücke, RAT = Rathaussteg, REU = Reussbrücke, BR = Brücken weiter unten (Geissmatt, St. Karli, Autobahn) mit Breite,
// KKL = Dachecken, JES = Türme der Jesuitenkirche, HOF = Türme der Hofkirche, MAU = Museggmauer mit ihren Türmen
import {GEO} from './swissdata.js';
const D={
  N:[[47.055362,8.291976],[47.055321,8.293917],[47.055199,8.294755],[47.055117,8.295594],[47.054994,8.296432],[47.05479,8.297151],[47.054544,8.29763],[47.053972,8.298349],[47.053629,8.298888],[47.05335,8.299092],[47.053195,8.299547],[47.053032,8.300146],[47.052786,8.300745],[47.052459,8.301464],[47.052132,8.302182],[47.052075,8.302214],[47.051906,8.302672],[47.05175,8.303038],[47.051563,8.303267],[47.051375,8.303771],[47.051344,8.304045],[47.051394,8.304412],[47.0515,8.304961],[47.051638,8.305602],[47.051719,8.305922],[47.051781,8.306426],[47.051906,8.306975],[47.05205,8.307433],[47.052219,8.307891],[47.052363,8.308211],[47.052469,8.308532],[47.052581,8.308807],[47.052863,8.309154],[47.053,8.309228],[47.053313,8.309338],[47.05355,8.309814],[47.053844,8.310455]],
  S:[[47.05497,8.291976],[47.054831,8.293557],[47.054667,8.295234],[47.054585,8.295953],[47.054422,8.296672],[47.054136,8.297151],[47.053808,8.29763],[47.05344,8.298109],[47.053171,8.298565],[47.05295,8.298828],[47.052827,8.299068],[47.052541,8.299547],[47.052173,8.300266],[47.051928,8.300745],[47.051641,8.301404],[47.051437,8.301756],[47.051281,8.302123],[47.051125,8.30258],[47.051031,8.303038],[47.050969,8.303267],[47.050906,8.303862],[47.050875,8.304412],[47.050875,8.305236],[47.050875,8.306151],[47.050938,8.306792],[47.051019,8.307708],[47.051075,8.30844],[47.051106,8.308898],[47.051144,8.309081],[47.051188,8.309493],[47.051237,8.309951],[47.051219,8.310455]],
  K:[[47.052331,8.308184],[47.051369,8.307241],[47.051288,8.307158],[47.051056,8.306637],[47.050919,8.306637]],
  T:[47.051262,8.307296],
  SP:[[47.051638,8.301482],[47.051988,8.301775],[47.051994,8.302324]],
  SEE:[[47.052675,8.308953],[47.05115,8.309228]],
  RAT:[[47.051788,8.305904],[47.050875,8.30616]],
  REU:[[47.051388,8.303871],[47.050906,8.303862]],
  BR:[[[47.05344,8.299068],[47.053056,8.298589],14],[[47.05443,8.298061],[47.053727,8.297295],8],[[47.055035,8.296097],[47.054348,8.296696],24],[[47.055117,8.295306],[47.054528,8.295881],8]],
  KKL:[[47.050906,8.311462],[47.051,8.312854],[47.049988,8.313],[47.049888,8.311572]],
  JES:[[47.050688,8.305007],[47.050744,8.305291]],
  HOF:[[47.055658,8.31362],[47.055475,8.313718]],
  MAU:[[47.05322,8.299511],[47.053514,8.300805],[47.053817,8.302003],[47.054062,8.302961],[47.053817,8.302136],[47.054025,8.302929],[47.054275,8.303844],[47.054492,8.30476],[47.054708,8.305492],[47.054983,8.306469]]};

const xz=q=>[(q[1]-GEO.lon0)*GEO.kx,-(q[0]-GEO.lat0)*GEO.kz];
export const LUZ=Object.fromEntries(Object.entries(D).map(([k,v])=>[k,typeof v[0]==='number'?xz(v):k==='BR'?v.map(([a,b,w])=>[xz(a),xz(b),w]):v.map(xz)]));
export const LUZ_DA=GEO.lon0<8.29&&GEO.lon0+GEO.half/GEO.kx>8.32;
const ab=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
export const zurLinie=(x,z,L)=>{let m=1e9;for(let i=0;i<L.length-1;i++){const d=ab(x,z,L[i],L[i+1]);if(d<m)m=d;}return m;};
const POLY=[...LUZ.N,...[...LUZ.S].reverse()];
const innen=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;};
// Abstand zum Ufer: negativ im Wasser
export const uferAb=(x,z)=>{const d=Math.min(zurLinie(x,z,LUZ.N),zurLinie(x,z,LUZ.S));return innen(x,z,POLY)?-d:d;};
const KX=[Math.min(...POLY.map(p=>p[0])),Math.min(...POLY.map(p=>p[1])),Math.max(...LUZ.SEE.map(p=>p[0]))+70,Math.max(...POLY.map(p=>p[1]))];
// Feinknoten (30 m) rund um die Reuss: Höhe = Seespiegel + Abstand zum Ufer. Die Wasserlinie liegt damit auf wenige Meter genau, obwohl das Raster grob ist. hol(fi, fj) = Höhe, setz(fi, fj, h)
export function reussFein({H,LK,HALF,CELL,CF,FF,N1,LAKES,hol,setz}){if(!LUZ_DA)return 0;const id=LAKES.findIndex(l=>/Vierwald|Luzern/i.test(l.name||l.n||''))+1;if(!id)return 0;const lv=LAKES[id-1].level;let n=0;
  // jede Zelle am Fluss braucht eine Ecke mit Seekennung, sonst wird dort kein Wasser gezeichnet
  for(let j=Math.floor((KX[1]-60+HALF)/CELL);j<=(KX[3]+60+HALF)/CELL;j++)for(let i=Math.floor((KX[0]+20+HALF)/CELL);i<=(KX[2]+HALF)/CELL;i++){const k=j*N1+i;if(LK[k]||LK[k+1]||LK[k+N1]||LK[k+N1+1])continue;let bk=-1,bd=1e9,nass=false;
      for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)if(uferAb(-HALF+(i+a/4)*CELL,-HALF+(j+b/4)*CELL)<8)nass=true;if(!nass)continue;for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const d=uferAb(-HALF+(i+a)*CELL,-HALF+(j+b)*CELL);if(d<bd){bd=d;bk=k+a+b*N1;}}LK[bk]=id;}
  const L=[];for(let fj=Math.floor((KX[1]-90+HALF)/CF);fj<=(KX[3]+90+HALF)/CF;fj++)for(let fi=Math.floor((KX[0]+HALF)/CF);fi<=(KX[2]+HALF)/CF;fi++){const x=-HALF+fi*CF,z=-HALF+fj*CF,d=uferAb(x,z),h0=hol(fi,fj);let h=h0;
      if(d<0)h=lv+Math.max(-4.5,d*.2-.05);else if(d<16)h=lv+Math.max(.12,Math.min(1.9,d*.2));else if(d<50){const z1=lv+1.75;h=h0<z1?z1:z1+(h0-z1)*(d-16)/34;}else if(h0<lv+1.2&&d<150)h=lv+1.8;if(h!==h0)L.push(fi,fj,h);}
  for(let i=0;i<L.length;i+=3){setz(L[i],L[i+1],L[i+2]);n++;}return n;}
// kein Haus dort, wo eigene Bauwerke stehen
const nahK=(x,z,r)=>innen(x,z,LUZ.KKL)||Math.hypot(x-LUZ.T[0],z-LUZ.T[1])<9+r*.5||zurLinie(x,z,LUZ.K)<7||zurLinie(x,z,LUZ.SP)<7;
export const luzernFrei=(x,z,r=0)=>!LUZ_DA||x<KX[0]||x>KX[2]+400||z<KX[1]-400||z>KX[3]+500?false:nahK(x,z,r)||x<KX[2]&&uferAb(x,z)<-4||LUZ.HOF.some(p=>Math.hypot(x-p[0],z-p[1])<5)||LUZ.MAU.some(p=>Math.hypot(x-p[0],z-p[1])<7);
// hier zeichnet der See die Reuss, nicht das Flussband
export const reussImSee=(x,z)=>LUZ_DA&&x>KX[0]+70&&x<KX[2]&&z>KX[1]-60&&z<KX[3]+60&&uferAb(x,z)<60;
