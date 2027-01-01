// 3D-Welt: Gelände (echte Höhendaten), Satellitenbild, Seen, Wälder, Orte
import {frei,Reihe} from './speicher.js';
import {GRR} from './gras.js';
import {nahBaeume} from './baeume.js';
import {LOWMEM,STUFE,FB,FERN} from './device.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildExtras,windowShader,nightU} from './gfx.js';
import {loadRealCity,coverTest,buildRealCity,realCityJob} from './realcity.js';
import {dataStart,startData} from './dataload.js';
import {makeSimplex,fbm,hash2,clamp,sstep,mulberry} from './noise.js';
import {toXZ,WORLD,HALF,G,N1,CELL,AIRPORTS,FLATS,TOWNS,ROADS,RIVERS,LAKES,BORDER,toLocal,FINE,FF,NF,CF,fineD,fineForest,rwObstacle,rwCells,flatCells,shoreFix,shoreFrom,shoreNodes,makeWet,TROCKEN,reussEin} from './worldgen.js';
import {luzernFrei} from './luzern_geo.js';
import {bytesOf} from './dataload.js';
import {amDamm,dammGrund,inMauer} from './damm.js';
import {militaerEben,militaerFrei,MSCHNEE} from './militaer.js';
import {ORU,ORTHO_GLSL_HEAD,ORTHO_GLSL_BODY,inOrtho,orthoTree} from './ortho.js';
import {spiegelung} from './himmel3d.js';
import {inOsmHall} from './airports3d.js';
import {createDorf} from './dorf.js';
import {crownStep,onCrowns,streamCrown,forestFrac,forestKind,freeMap,WDU,WALD_GLSL,initWald,ladeFels,waldWindow,waldCanvas,waldFrei,far8,setForestClear} from './wald.js';
import {loadHouses,housesCover,createHouses,winterRoofs,distFade,houseRegion,houseRegionNah} from './osmhouses.js';
import {loadLines,createLines,eachLine} from './osmlines.js';

const tick=()=>new Promise(r=>setTimeout(r,0));
const SF=makeSimplex(71),SV=makeSimplex(97);

export async function buildWorld(scene,H,LK,S,Q,progress){
  const W={uWin:{value:0},eis:{value:new THREE.Vector2(0,9000)},uEco:{value:0},uVf:{value:new THREE.Vector4(1,0,0,0)},uSun:{value:new THREE.Vector3(0.3,0.8,0.3)}};
  progress(0.01,'Echte Gebäude von swisstopo werden geladen');await tick();
  // 15.44 (Punkt 13): mit den Startdaten (Abdeckung, Ufer) geht es ohne die Hausdaten los; diese kommen nach dem Start (W.late)
  const EXP=typeof location!=='undefined'&&/[?&]exportstart/.test(location.search),ST=EXP||Q.house===0?null:await startData();if(!ST)dataStart(true);
  let RC=null;if(!ST)try{RC=await loadRealCity();}catch(e){console.warn('Echte Gebäude nicht geladen:',e.message);}
  const RCc=ST?{H:{cover:ST.H.cover}}:RC,inReal=LOWMEM&&!EXP?()=>false:coverTest(RCc);/* 16.34: am Handy ohne die genauen 3D-Stadtgebäude (rund 230 MB) – dort stehen die Häuser aus OpenStreetMap wie im übrigen Land */W.inReal=inReal;W.inRealAp=coverTest(RCc,true);W.inOrtho=inOrtho;
  // Echte Gebäude ganze Schweiz (OpenStreetMap + GWR): wo Daten liegen, keine erfundenen Häuser, Kirchtürme, Hochhäuser
  progress(0.015,'Gebäude der ganzen Schweiz werden geladen');await tick();
  let HD=null;if(!ST&&!(Q.house===0)){try{HD=await loadHouses();}catch(e){console.warn('Gebäude (OSM) nicht geladen:',e.message);}}
  const inHouses=housesCover(ST?{H:{cov:ST.H.cov,half:ST.H.half},cov:ST.cov}:HD);W.inHouses=inHouses;
  progress(0.018,'Ufer werden angepasst');try{if(EXP){const M=await shoreNodes(HD,H,LK,S,tick);window.__START={cover:RC.H.cover,cov:{n:HD.H.cov.n,res:HD.H.cov.res},half:HD.H.half,covBytes:HD.cov,nodes:[...M].map(([q,o])=>[q,o.lv])};}
    W.shoreN=ST?shoreFrom(ST,H,S):await shoreFix(HD,H,LK,S,tick);}catch(e){console.warn('Ufer:',e);}try{reussEin(H,LK);}catch(e){console.warn('Reuss:',e);}try{W.dammN=dammGrund(H,LK);}catch(e){console.warn('Staumauern:',e);}try{W.milN=militaerEben(H,LK);}catch(e){console.warn('Militärflugplätze:',e);}W.wetAt=makeWet(S);
  // Strassen, Bahn, Leitungen, Seilbahnen (OpenStreetMap)
  let LD=null;if(!(Q.house===0)){try{LD=await loadLines();W.railChains=LD.chains;W.hasLines=true;}catch(e){console.warn('Linien (OSM) nicht geladen:',e.message);}}
  const RWS=AIRPORTS.filter(a=>inOrtho(a.x,a.z,-2000)).map(a=>({x:a.x,z:a.z,dx:Math.sin(a.a),dz:-Math.cos(a.a),h:a.len/2}));
  const rwNear=(x,z,d)=>RWS.some(r=>{const px=x-r.x,pz=z-r.z,t=Math.max(-r.h,Math.min(r.h,px*r.dx+pz*r.dz));return Math.hypot(px-t*r.dx,pz-t*r.dz)<d;});
  // ---------- Hilfsgitter ----------
  // 16.34 (Punkt 66): am Handy von Anfang an 16 Bit je Wert (qX = Umrechnung) – der Aufbau brauchte sonst 95 MB mehr
  // und nur jeden zweiten Punkt (240 m, 16.35): 14 statt 57 MB
  const QG=LOWMEM?2:1,GQ=G/QG,NG=GQ+1,CQ=CELL*QG;const F16=s=>{if(!LOWMEM)return new Float32Array(N1*N1);const A=new Int16Array(NG*NG);A.q=1/s;return A;};let SL=F16(6000),FO=F16(5000),TW=F16(20000),VA=F16(9000);
  const qS=LOWMEM?1/6000:1,qF=LOWMEM?1/5000:1,qT=LOWMEM?1/20000:1,qV=LOWMEM?1/9000:1,wS=1/qS,wF=1/qF,wT=1/qT,wV=1/qV;
  // 16.25: nach dem Aufbau genügen 16 Bit je Wert (spart rund 57 MB)
  const kompakt=()=>{frei(VA);VA=null;if(LOWMEM)return;const k=(A,s)=>{const B=new Int16Array(A.length);for(let i=0;i<A.length;i++)B[i]=Math.max(-32767,Math.min(32767,Math.round(A[i]*s)));B.q=1/s;return B;};SL=k(SL,6000);FO=k(FO,5000);TW=k(TW,20000);};
  for(let j=0;j<N1;j+=QG){const z=-HALF+j*CELL;
    for(let i=0;i<N1;i+=QG){const x=-HALF+i*CELL,k=j/QG*NG+i/QG;
      const hx=H[j*N1+Math.min(G,i+1)]-H[j*N1+Math.max(0,i-1)],hz=H[Math.min(G,j+1)*N1+i]-H[Math.max(0,j-1)*N1+i];
      SL[k]=Math.min(5.4,Math.hypot(hx,hz)/(2*CELL))*wS;
      VA[k]=fbm(SV,x/6000,z/6000,3)*wV;
    }
    if(j%128===0){progress(0.02+0.08*j/N1,'Landschaft wird analysiert');await tick();}
  }
  for(const T of TOWNS){const R=T.r*1.35,i0=Math.max(0,Math.floor((T.x-R+HALF)/CQ)),i1=Math.min(GQ,Math.ceil((T.x+R+HALF)/CQ)),j0=Math.max(0,Math.floor((T.z-R+HALF)/CQ)),j1=Math.min(GQ,Math.ceil((T.z+R+HALF)/CQ));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=-HALF+i*CQ,z=-HALF+j*CQ,d=Math.hypot(x-T.x,z-T.z)/T.r;if(d<1.35){const k=j*NG+i;TW[k]=Math.max(TW[k],Math.min(1.6,1-d+0.3*SV(x/350,z/350))*wT);}}}
  const isWater=k=>LK[k]&&H[k]<LAKES[LK[k]-1].level;
  const FLR=new Map(FLATS.map(A=>[A,Math.hypot(A.flatW,A.flatL)]));
  const airportNear=(x,z,m)=>{const F=flatCells(x,z,m);for(let i=0;i<F.length;i++){const A=F[i],r=FLR.get(A)+(m>0?m*1.5:0),dx=x-A.x,dz=z-A.z;if(dx*dx+dz*dz>r*r)continue;const l=toLocal(A,x,z);if(Math.abs(l.across)<A.flatW+m&&Math.abs(l.along)<A.flatL+m)return A;}return null;};
  function sample(arr,x,z){let gx=(x+HALF)/CQ,gz=(z+HALF)/CQ;gx=clamp(gx,0,GQ-1e-4);gz=clamp(gz,0,GQ-1e-4);const i=gx|0,j=gz|0,fx=gx-i,fz=gz-j,k=j*NG+i;
    return(arr[k]*(1-fx)*(1-fz)+arr[k+1]*fx*(1-fz)+arr[k+NG]*(1-fx)*fz+arr[k+NG+1]*fx*fz)*(arr.BYTES_PER_ELEMENT===2?arr.q:1);}
  function forestThr(h,sl){return 0.3+(h<650?0.06:0)+(h>1750?(h-1750)/200:0)-Math.min(sl,0.7)*0.45;}
  // Schweiz-Maske aus der Landesgrenze (240 m): dort gelten die echten Walddaten (LFI), ausserhalb der erfundene Wald
  const CHM=(()=>{if(!BORDER.length||!FINE.W)return null;const N=1536,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true});
    const P=v=>(v+HALF)/(2*HALF)*N;c.fillStyle='#fff';c.beginPath();for(const r of BORDER){for(let i=0;i<r.length;i+=2)i?c.lineTo(P(r[i]),P(r[i+1])):c.moveTo(P(r[i]),P(r[i+1]));c.closePath();}c.fill('evenodd');
    const d=c.getImageData(0,0,N,N).data,m=new Uint8Array(N*N);for(let k=0;k<N*N;k++)m[k]=d[k*4]>127?1:0;frei(d);cv.width=cv.height=0;/* 16.34: gibt den Speicher der Zeichenfläche sofort frei (Safari hält ihn sonst lange) */return{N,m};})();
  const inCH=(x,z)=>{if(!CHM)return false;const N=CHM.N,i=Math.floor((x+HALF)/(2*HALF)*N),j=Math.floor((z+HALF)/(2*HALF)*N);return i>=0&&j>=0&&i<N&&j<N&&CHM.m[j*N+i]===1;};
  W.inCH=inCH;
  // Laubholzanteil für die Herbstfärbung (240 m): 0 Nadel … 255 Laub; 255 auch ohne Daten (Shader: Höhe entscheidet)
  let laubAt=null;if(CHM){const N=1537,u8=new Uint8Array(N*N).fill(255),C2=2*HALF/(N-1),off=[-80,0,80];
    for(let j=0;j<N;j++){const z=-HALF+j*C2;for(let i=0;i<N;i++){const x=-HALF+i*C2;if(!inCH(x,z))continue;let n=0,sum=0;
      for(const a of off)for(const b of off){const f=fineForest(x+a,z+b);if(f>0){n++;sum+=f===1?0:f===2?0.5:1;}}
      u8[j*N+i]=n?Math.round(sum/n*254):178;}
      if(j%192===0)await tick();}
    laubAt=(x,z)=>u8[Math.max(0,Math.min(N-1,Math.round((z+HALF)/C2)))*N+Math.max(0,Math.min(N-1,Math.round((x+HALF)/C2)))];}
  // erfundener Wald nur dort rechnen, wo er gebraucht wird (ausserhalb der Schweiz; innen -5 = keiner)
  for(let j=0;j<NG;j++){const z=-HALF+j*CQ;for(let i=0;i<NG;i++){const x=-HALF+i*CQ;FO[j*NG+i]=(CHM&&inCH(x,z)?-5:fbm(SF,x/2600,z/2600,4)+0.35*fbm(SF,x/750+9,z/750,2))*wF;}if(j%256===0)await tick();}
  // Waldboden in der Schweiz: malt der Geländeshader aus den echten Daten (wald.js, 30 m um die Kamera); im Geländebild selbst steht dort keiner
  if(CHM){setForestClear((x,z)=>!!airportNear(x,z,30)||militaerFrei(x,z)||rwCells(x-6,z-6,x+6,z+6).length>0&&!!rwObstacle(x-6,z-6,x+6,z+6,S.heightAt(x,z)+30,true));
    await initWald(inCH,tick);setTimeout(ladeFels,3000);}
  // Rückgabe: 0 kein Wald; erfunden 1 (Laub-betont) / 2 (Nadel-betont); echt 11 Nadel, 12 Misch, 13 Laub (LFI: Laubholzanteil)
  function isForest(x,z,jit){
    if(CHM&&inCH(x,z)){if(forestFrac(x,z)<0.5||S.isLake(x,z))return 0;return 10+forestKind(x,z);}
    if(S.isLake(x,z))return 0;const h=S.heightAt(x,z);const sl=sample(SL,x,z);
    if(sl>1.05||h>2050||(sl>0.75&&h>1500))return 0;if(sample(TW,x,z)>0.03)return 0;
    const f=sample(FO,x,z)+jit-forestThr(h,sl);return f>0?(h>900?2:1):0;
  }
  W.isForest=isForest;

  // ---------- Satellitenbild + Klassenkarte ----------
  const T=Q.tex,px=WORLD/T;
  const cv=document.createElement('canvas');cv.width=cv.height=T;const ctx=cv.getContext('2d');
  const img=ctx.createImageData(T,T),D=img.data;
  // 17.2 (Punkt 90): Fels, Geröll und Gletscher dort, wo sie wirklich sind (swissTLMRegio, data/land.bin aus tools/pipeline/land.py). Die Farbe kommt ins gemalte Bild, die Art in dessen
  // Deckung (255 nichts, 213 Fels, 170 Geröll, 128 Gletscher) – so braucht der Bodenshader keine weitere Textur
  let LA=null;try{LA=await bytesOf(window.__OFF&&window.__OFF.land||'data/land.bin');for(let i=4096;i<LA.length;i++)LA[i]^=LA[i-4096];}catch(e){console.warn('Bodenbedeckung fehlt:',e);}const LAok=!!LA,LQ=4096/T;W.gletscher=LA&&!LOWMEM?(x,z)=>{const c=LA[Math.max(0,Math.min(4095,(z+HALF)/WORLD*4096|0))*4096+Math.max(0,Math.min(4095,(x+HALF)/WORLD*4096|0))];return c===3||c>15;}:()=>false;
  for(let j=0;j<T;j++){
    const z=-HALF+(j+0.5)*px,gz=(z+HALF)/CELL,j0=Math.min(G-1,gz|0),fz=gz-j0,gzq=(z+HALF)/CQ,jq=Math.min(GQ-1,gzq|0),fzq=gzq-jq;
    for(let i=0;i<T;i++){
      const x=-HALF+(i+0.5)*px,gx=(x+HALF)/CELL,i0=Math.min(G-1,gx|0),fx=gx-i0,k=j0*N1+i0;
      const w00=(1-fx)*(1-fz),w10=fx*(1-fz),w01=(1-fx)*fz,w11=fx*fz;
      const gxq=(x+HALF)/CQ,iq=Math.min(GQ-1,gxq|0),fxq=gxq-iq,q=jq*NG+iq,q00=(1-fxq)*(1-fzq),q10=fxq*(1-fzq),q01=(1-fxq)*fzq,q11=fxq*fzq;// Hilfsgitter (Handy: halb so fein)
      const h=H[k]*w00+H[k+1]*w10+H[k+N1]*w01+H[k+N1+1]*w11;
      const sl=(SL[q]*q00+SL[q+1]*q10+SL[q+NG]*q01+SL[q+NG+1]*q11)*qS;
      const va=(VA[q]*q00+VA[q+1]*q10+VA[q+NG]*q01+VA[q+NG+1]*q11)*qV;
      const kk=(fx<0.5?0:1)+(fz<0.5?0:N1)+k,lid=LK[kk];
      const hn=hash2(i,j),hn2=hash2(i>>1,j>>1);
      let r,g,b;
      if(lid&&h<LAKES[lid-1].level){const t=clamp((LAKES[lid-1].level-h)/50,0,1);r=58-30*t;g=86-34*t;b=88-26*t;}
      else{
        const fo=(FO[q]*q00+FO[q+1]*q10+FO[q+NG]*q01+FO[q+NG+1]*q11)*qF;
        const tw=(TW[q]*q00+TW[q+1]*q10+TW[q+NG]*q01+TW[q+NG+1]*q11)*qT;
        const snow=3050+va*220+hn*50-(sl<0.5?120:0);/* 17.2: nur noch ewiger Schnee ins Bild gemalt – den Rest macht der Schnee nach Datum; vorher lagen im Juli weisse Flecken ab 2100 m */
        if(h>snow&&sl<1.4){const s=0.88+0.12*hn;r=236*s;g=240*s;b=248*s;}
        else if((LA||sl<0.62)&&h>1900&&h<=2620+va*200){const s=0.86+0.24*hn,t=clamp((h-1900)/800,0,1)*0.75+hn2*0.25;r=(98+20*t)*s;g=(112-2*t)*s;b=(62+18*t)*s;}
        else if(LA?h>2620+va*200:sl>1.0||h>2150+va*220||(sl>0.72&&h>1450)){const t=hn2*0.5+0.25+va*0.35;r=110+42*t;g=104+38*t;b=94+34*t;if(sl<0.7){r+=14;g+=12;b+=6;}if(h>snow-200&&hn>0.6){r=214;g=218;b=226;}}
        else if(tw>0.02+hn*0.3){const q=hash2(i>>1,j>>1);
          if(inHouses(x,z)){if(q<0.5){r=92;g=112;b=64;}else if(q<0.8){r=122;g=121;b=118;}else{r=140;g=137;b=130;}}
          else if(q<0.32){r=150;g=92;b=72;}else if(q<0.55){r=124;g=122;b=124;}else if(q<0.7){r=90;g=108;b=62;}else{r=150;g=144;b=136;}
          const s=0.85+0.3*hn;r*=s;g*=s;b*=s;}
        else if(fo+(hn-0.5)*0.05-forestThr(h,sl)>0){const s=0.72+0.5*hn*hn2;if(h>900){r=30*s;g=47*s;b=30*s;}else{r=42*s;g=62*s;b=32*s;}}
        else if(h>1650){const s=0.9+0.2*hn;r=126*s;g=130*s;b=80*s;}
        else if(sl<0.16&&h<1150){const s=0.95+0.1*hn;r=112*s;g=126*s;b=64*s;}
        else{const s=0.9+0.2*hn;r=98*s;g=122*s;b=60*s;}
        const m=0.9+0.2*(va*0.5+0.5);r*=m;g*=m;b*=m;
      }
      let al=255;if(LA&&!(lid&&h<LAKES[lid-1].level)){const c=LA[(j*LQ|0)*4096+(i*LQ|0)],s=0.88+0.24*hn;if(c===3||c>15){r=222+14*hn;g=229+12*hn;b=238+10*hn;al=c>15?128-Math.min(20,c-16)*3:128;}else if(c===2){r=132*s;g=127*s;b=117*s;al=170;}else if(c===1){r=118*s;g=112*s;b=104*s;al=213;}
        else if(c===4){r=112*s;g=121*s;b=66*s;}else if(c===5){r=98*s;g=124*s;b=62*s;}else if(c===6&&h>700){r=116*s;g=116*s;b=70*s;}}
      const o=(j*T+i)*4;D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=al;
    }
    if(j%256===0){progress(0.1+0.4*j/T,'Satellitenbild wird gemalt');await tick();}
  }
  ctx.putImageData(img,0,0);frei(D);
  const W2P=(x)=>(x+HALF)/px;
  ctx.lineCap='round';ctx.lineJoin='round';
  const stroke=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(W2P(p[0]),W2P(p[1])):c.moveTo(W2P(p[0]),W2P(p[1])));c.stroke();};
  for(const R of RIVERS){ctx.strokeStyle='rgb(46,74,80)';ctx.lineWidth=Math.max(1.4,R.w/px);stroke(ctx,R.pts);}
  {const rs=Math.max(0.55,21.5/px),runs=R=>{if(!LD||!CHM)return [R.pts];const o=[];let c=[];for(const p of R.pts){if(inCH(p[0],p[1])){if(c.length>1)o.push(c);c=[];}else c.push(p);}if(c.length>1)o.push(c);return o;};
    // mit OSM-Linien: in der Schweiz die echten Hauptstrassen (Autobahn bis Nebenstrasse), ausserhalb weiter die groben
    for(const R of ROADS)for(const pts of runs(R)){ctx.strokeStyle='rgba(72,70,68,0.92)';ctx.lineWidth=(R.w*0.7+0.6)*rs;stroke(ctx,pts);ctx.strokeStyle='rgba(152,148,142,0.9)';ctx.lineWidth=R.w*0.35*rs;stroke(ctx,pts);}
    if(LD&&!LOWMEM){/* 16.34: am Handy ist ein Bildpunkt 180 m breit, die Strassen sieht man nicht – ihre Punktlisten brauchten kurz rund 600 MB */const RW={motorway:2.6,trunk:2.1,primary:1.7,secondary:1.1,rail:0.9};
      eachLine(LD,['secondary','primary','trunk','motorway','rail'],(pts,k)=>{ctx.strokeStyle=k==='rail'?'rgba(96,86,76,0.75)':'rgba(72,70,68,0.92)';ctx.lineWidth=RW[k]*rs;stroke(ctx,pts);
        if(k!=='rail'){ctx.strokeStyle='rgba(152,148,142,0.9)';ctx.lineWidth=RW[k]*0.45*rs;stroke(ctx,pts);}});}}
  for(const A of AIRPORTS){ctx.save();ctx.translate(W2P(A.x),W2P(A.z));ctx.rotate(A.a);ctx.fillStyle='rgb(100,124,64)';ctx.fillRect(-A.flatW*0.85/px,-A.flatL*0.97/px,A.flatW*1.7/px,A.flatL*1.94/px);ctx.restore();}
  progress(0.52,'Textur wird hochgeladen');await tick();
  const sat=new THREE.CanvasTexture(cv);if(LOWMEM)sat.onUpdate=()=>{sat.onUpdate=null;cv.width=cv.height=1;};sat.colorSpace=THREE.SRGBColorSpace;sat.anisotropy=Q.aniso;sat.minFilter=THREE.LinearMipmapLinearFilter;
  // Klassenkarte (Felder, Wald, Siedlung)
  // 16.1: mit neuem Licht teilen sich Klassen- und Seekarte eine Feldtextur (Ebenen 0 und 1) – der Geländeshader darf höchstens 16 Texturen haben
  const NL=!!THREE.ShaderChunk.__neu,QK=!NL&&LOWMEM?2:1,NK=G/QK+1/* Handy: beide Karten in halber Auflösung (240 m), spart 57 MB im Speicher und auf der Grafikkarte */,kb=new Uint8Array(NK*NK*(NL?8:4)),cls=NL?kb.subarray(0,N1*N1*4):kb;
  for(let j=0;j<N1;j+=QK)for(let i=0;i<N1;i+=QK){const k=j*N1+i,x=-HALF+i*CELL,z=-HALF+j*CELL,o=((G-j)/QK*NK+i/QK)*4,h=H[k],q=(j/QG|0)*NG+(i/QG|0),sl=SL[q]*qS;
    const wat=isWater(k),town=TW[q]*qT>0.05,fo=!wat&&!town&&FO[q]*qF-forestThr(h,sl)>0&&sl<=1.0&&h<2050;
    cls[o]=(!wat&&!town&&!fo&&sl<0.16&&h<1150&&!airportNear(x,z,-40))?255:0;cls[o+1]=far8&&inCH(x,z)?far8[k]:fo?255:0;cls[o+2]=town?Math.min(255,40+TW[q]*qT*200):0;cls[o+3]=town&&(inReal(x,z)||inHouses(x,z))?0:255;}
  if(LA&&LOWMEM)frei(LA);const clsTex=NL?new THREE.DataArrayTexture(kb,N1,N1,2):new THREE.DataTexture(cls,NK,NK,THREE.RGBAFormat);clsTex.magFilter=THREE.LinearFilter;clsTex.minFilter=THREE.LinearFilter;if(!NL)clsTex.needsUpdate=true;
  // Seespiegel je Gitterpunkt (auch 3 Punkte um den See herum) für den Uferstreifen: R/G = Höhe·16 (16 bit), 0 = kein See
  const lkd=NL?kb.subarray(N1*N1*4):new Uint8Array(NK*NK*4);{const R=3;for(let j=0;j<N1;j++)for(let i=0;i<N1;i++){const id=LK[j*N1+i];if(!id)continue;const lv=Math.round(LAKES[id-1].level*16);
    for(let b=-R;b<=R;b++)for(let a2=-R;a2<=R;a2++){const ii=i+a2,jj=j+b;if(ii<0||jj<0||ii>G||jj>G)continue;const o=(((G-jj)/QK|0)*NK+(ii/QK|0))*4;if(lkd[o]|lkd[o+1])continue;lkd[o]=lv>>8;lkd[o+1]=lv&255;}}
    // B = Laubholzanteil (255 = keine Daten), A = in der Schweiz: spart zwei Texturen
    for(let j=0;j<N1;j+=QK)for(let i=0;i<N1;i+=QK){const x=-HALF+i*CELL,z=-HALF+j*CELL,o=((G-j)/QK*NK+i/QK)*4;lkd[o+2]=laubAt?laubAt(x,z):255;lkd[o+3]=far8&&inCH(x,z)?255:0;}}
  const lkTex=NL?null:new THREE.DataTexture(lkd,NK,NK,THREE.RGBAFormat);if(NL)clsTex.needsUpdate=true;else{lkTex.magFilter=THREE.NearestFilter;lkTex.minFilter=THREE.NearestFilter;lkTex.needsUpdate=true;}
  W.karten=[sat,clsTex,lkTex];
  // Kartenbild
  const MW=LOWMEM?1024:T>=4096?4096:T>=2048?2048:1024;const mc=document.createElement('canvas');mc.width=mc.height=MW;{const m=mc.getContext('2d');m.imageSmoothingQuality='high';for(let k=0;k<(LA?7:1);k++)m.drawImage(cv,0,0,MW,MW);/* die Deckung trägt die Art des Bodens – mehrfach übereinander ist sie wieder dicht */{const w=waldCanvas(LOWMEM?2:1);if(w){m.drawImage(w,0,0,MW,MW);w.width=w.height=0;}}
    // Reliefschattierung (Licht aus Nordwesten) für eine plastische Karte
    {const q=LOWMEM?2:1,HN=Math.ceil(N1/q),hc=document.createElement('canvas');hc.width=hc.height=HN;const hx=hc.getContext('2d'),id=hx.createImageData(HN,HN),L=[-0.55,0.68,-0.48],ll=Math.hypot(...L),fl=L[1]/ll;
      for(let j=0;j<N1;j+=q)for(let i=0;i<N1;i+=q){const hl=H[j*N1+Math.max(0,i-1)],hr=H[j*N1+Math.min(N1-1,i+1)],hu=H[Math.max(0,j-1)*N1+i],hd=H[Math.min(N1-1,j+1)*N1+i];
        const dx=(hr-hl)/(2*CELL)*1.6,dz=(hd-hu)/(2*CELL)*1.6,nl=Math.hypot(dx,1,dz),sh=(-dx*L[0]+L[1]-dz*L[2])/nl/ll,v=Math.max(0,Math.min(255,128+190*(sh-fl))),o=(j/q*HN+i/q)*4;
        id.data[o]=id.data[o+1]=id.data[o+2]=v;id.data[o+3]=255;}
      hx.putImageData(id,0,0);frei(id.data);m.save();m.globalCompositeOperation='soft-light';m.globalAlpha=0.85;m.drawImage(hc,0,0,MW,MW);m.restore();hc.width=hc.height=0;}const k=MW/WORLD,P=v=>(v+HALF)*k;m.lineCap=m.lineJoin='round';
    // Landesgrenze: Ausland abgedunkelt und entsättigt (Linie, Flüsse und Strassen zeichnet hud.js als Vektoren in jeder Zoomstufe scharf, siehe mc.vec)
    if(BORDER.length){const ring=(r)=>{for(let i=0;i<r.length;i+=2)i?m.lineTo(P(r[i]),P(r[i+1])):m.moveTo(P(r[i]),P(r[i+1]));m.closePath();};
      m.save();m.beginPath();m.rect(0,0,MW,MW);BORDER.forEach(ring);m.clip('evenodd');m.globalCompositeOperation='saturation';m.fillStyle='hsl(0,0%,50%)';m.globalAlpha=0.55;m.fillRect(0,0,MW,MW);
      m.globalCompositeOperation='source-over';m.globalAlpha=1;m.fillStyle='rgba(18,26,40,0.32)';m.fillRect(0,0,MW,MW);m.restore();}}
  if(LOWMEM)LA=null;/* 17 MB, nur zum Malen gebraucht */
  // 15.38 (Punkt 24): Linien der Karte in Kacheln zu 16 km – vorher lagen Flüsse (~650 m breit) und grobe weisse Strassen fest im Kartenbild
  // 17.5 (Punkt 71): dazu eine grobe Fassung (Punkte mindestens 160 m auseinander) für weite Ausschnitte – das iPhone brach beim Öffnen der Karte ab, weil je Bild über 100'000 Punkte neu gezeichnet wurden
  {const C=16000,V={C,cells:new Map(),grob:new Map(),border:null},add=(cls,pts)=>{linie(V.cells,cls,pts);const g=[pts[0]];let l=pts[0];for(let i=1;i<pts.length;i++){const p=pts[i];if(i===pts.length-1||Math.hypot(p[0]-l[0],p[1]-l[1])>160){g.push(p);l=p;}}linie(V.grob,cls,g);},linie=(Z,cls,pts)=>{let pc=null,q=null;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],k=Math.floor((a[0]+b[0])/2/C)+','+Math.floor((a[1]+b[1])/2/C);
        if(k!==pc){let c=Z.get(k);if(!c)Z.set(k,c={});q=c[cls]||(c[cls]=new Path2D());q.moveTo(a[0],a[1]);pc=k;}q.lineTo(b[0],b[1]);}};
    for(const R of RIVERS)add(R.w>=70?'r3':R.w>=28?'r2':'r1',R.pts);
    for(const R of ROADS){if(!LD||!CHM){add(R.w>2?'mot':'main',R.pts);continue;}let c=[];for(const p of R.pts){if(inCH(p[0],p[1])){if(c.length>1)add(R.w>2?'mot':'main',c);c=[];}else c.push(p);}if(c.length>1)add(R.w>2?'mot':'main',c);}
    if(LD)eachLine(LD,['secondary','primary','trunk','motorway','rail'],(pts,k)=>add(k==='motorway'?'mot':k==='secondary'?'sec':k==='rail'?'rail':'main',pts));
    if(BORDER.length){const b=V.border=new Path2D();for(const r of BORDER){for(let i=0;i<r.length;i+=2)i?b.lineTo(r[i],r[i+1]):b.moveTo(r[i],r[i+1]);b.closePath();}}
    mc.vec=V;}
  W.mapCanvas=mc;

  // ---------- Gelände-Mesh ----------
  const tmat=new THREE.MeshStandardMaterial({map:sat,roughness:0.97,metalness:0,envMapIntensity:0.55});
  tmat.onBeforeCompile=sh=>{
    // 15.42 (Punkt 11): Boden ist matt – Spiegelglanz und Himmelsspiegelung (mehrere Texturproben je Bildpunkt) durch feste Näherung ersetzen
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )','irradiance * 0.005'))
      .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*);/,(m,a)=>`{float fsH=${a};if(fK>0.0){float g=dot(normalize(vWN),uSun);fsH=mix(fsH,mix(smoothstep(0.0,0.16,g),fsH,smoothstep(0.08,0.30,g)),fK);}directLight.color*=fsH;}`))/* 16.28: an Wänden im Streiflicht ist die Schattenkarte zu grob (Punktmuster) – dort zählt die Neigung */
      .replace('#include <lights_fragment_maps>','#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )\niblIrradiance += getIBLIrradiance( geometryNormal );iblIrradiance=mix(vec3(dot(iblIrradiance,vec3(0.3,0.59,0.11))),iblIrradiance,0.6);/* 16.23: Schattenhänge nicht mehr tiefblau */radiance += iblIrradiance * RECIPROCAL_PI;\n#endif');
    sh.uniforms.clsMap={value:clsTex};if(!NL)sh.uniforms.lkMap={value:lkTex};sh.uniforms.uWin=W.uWin;sh.uniforms.uGrR=GRR;sh.uniforms.uNacht=nightU;sh.uniforms.uEco=W.uEco;sh.uniforms.uVf=W.uVf;sh.uniforms.uSun=W.uSun;Object.assign(sh.uniforms,ORU,WDU);
    // Geomorphing: jede Ecke gleitet mit der Entfernung auf die Höhe der nächstgröberen Stufe (aM.x) – beim Stufenwechsel springt nichts
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;attribute vec2 aM;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{float dd=distance(cameraPosition,transformed);transformed.y=mix(transformed.y,aM.x,smoothstep(aM.y*0.55,aM.y,dd));}')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
${NL?'uniform highp sampler2DArray clsMap;':'uniform sampler2D clsMap;uniform sampler2D lkMap;'}uniform float uWin,uEco,uNacht;uniform vec2 uGrR;uniform vec4 uVf;uniform vec3 uSun;varying vec3 vWP;varying vec3 vWN;
${ORTHO_GLSL_HEAD}
${WALD_GLSL}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}// 15.40: die alte Formel verlor weit vom Kartenmittelpunkt an Genauigkeit – Fels und Wiesen bekamen Streifen
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm3(vec2 p){return vn(p)*0.62+vn(p*2.7+7.1)*0.38;}
vec3 fieldCol(float id){vec3 c=id<0.22?vec3(0.38,0.48,0.23):id<0.4?vec3(0.42,0.52,0.25):id<0.52?vec3(0.35,0.45,0.21):id<0.62?vec3(0.47,0.53,0.28):id<0.72?vec3(0.58,0.56,0.33):id<0.8?vec3(0.64,0.6,0.39):id<0.88?vec3(0.5,0.42,0.3):vec3(0.45,0.5,0.27);return pow(c,vec3(2.2));}
// Rauschen mit sauberer Streuung in x und z (h21 wird bei feinem Raster streifig)
float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// Steine (17.2, Punkt 90): Buckel je Zelle, .x = Höhe 0–1, .y = Kennung
vec2 stein(vec2 p){vec2 i=floor(p),f=fract(p);float m=0.0,id=0.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=i+o;float a=gh(c),r=0.26+0.46*gh(c+7.3);vec2 q=o+vec2(a,gh(c+31.7))-f;q.x*=0.75+0.5*a;float v=1.0-dot(q,q)/(r*r);if(v>m){m=v;id=a;}}return vec2(sqrt(m),id);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(gh(i),gh(i+vec2(1.0,0.0)),f.x),mix(gh(i+vec2(0.0,1.0)),gh(i+vec2(1.0,1.0)),f.x),f.y);}
float detH(vec2 p){return vn(p*0.07)+vn(p*0.31)*0.35;}
// 16.28 (Punkt 33): Felswand aus der Nähe – Relief aus dem kachelbaren Bild (foB.rgb) in zwei Grössen: 48 m und 254 m; xy = Steigung entlang/senkrecht, z = Lichteinfall
vec3 fT(vec2 q,vec2 a,vec2 b,float m){float l=log2(max(sqrt(length(a)*length(b)),max(length(a),length(b))*0.35)*1024.0/m);vec3 t=textureLod(foB,q/m,l).rgb*2.0-1.0;vec2 v=clamp(t.xy,vec2(-0.985),vec2(0.985));return vec3(0.8*log((1.0+v)/(1.0-v)),(t.z+1.0)*0.625);}
// 17.24 (Punkt 182): Wiederholung gebrochen – Koordinaten leicht verzogen, zwei verschieden gedrehte Lagen nach weichem Rauschen gewechselt, dazu Grossformen (1,1 km); vorher sah die Wand aus der Ferne wie Mauerwerk aus
const mat2 FR=mat2(0.927,0.375,-0.375,0.927);
vec3 fT2(vec2 q,vec2 a,vec2 b,float m,float w){vec3 A=vec3(0.0),B=vec3(0.0);if(w<0.99)A=fT(q,a,b,m);if(w>0.01){B=fT(FR*q+vec2(m*0.37,m*0.61),a,b,m);B.xy=B.xy*FR;}return mix(A,B,w);}
vec3 felsT(vec2 q,vec2 a,vec2 b){vec2 qw=q+(vec2(gn(q*0.0071),gn(q*0.0071+9.0))-0.5)*46.0;float w=smoothstep(0.40,0.60,gn(q*0.0093+3.0)),w2=smoothstep(0.40,0.60,gn(q*0.0031+21.0));vec3 n=fT2(qw,a,b,48.0,w),g=fT2(qw+vec2(94.0,28.0),a,b,254.0,w2),k=vec3(0.0,0.0,1.0);float kw=smoothstep(0.25,0.9,max(length(a),length(b)));if(kw>0.01)k=mix(k,fT(qw*vec2(1.0,0.8)+vec2(310.0,77.0),a,b,1130.0),kw);return vec3(n.xy+g.xy*1.05+k.xy*0.85,n.z*g.z*mix(1.0,k.z,0.55));}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
float dCam=length(vWP-cameraPosition);float fK=0.0,fSp=0.0;vec3 fRe=vec3(0.0);float gHo=0.0,rkF=0.0,glF=0.0;float near=1.0-smoothstep(500.0,7000.0,dCam);float mpp=length(fwidth(vWP.xz));
// 15.25 (28o): Luftbild zuerst – wo es ganz deckt, entfällt die ganze Berechnung des gemalten Bodens (rund 40 Rauschwerte je Pixel)
float oN=stP*(1.0-smoothstep(1400.0,4200.0,dCam));if(oN>0.01){vec2 q=vWP.xz;orW=(vec2(vn(q*0.21)+0.8*vn(q*0.63+9.0),vn(q*0.21+31.0)+0.8*vn(q*0.63+57.0))-0.9)*4.6*oN;}
vec4 o4P=orthoAt(vWP.xz);float oM=0.0;
// 17.36 (222): mitgelieferte Bilder sind aus der Nähe zu grob – Ränder leicht ausgefranst, nachgeschärft, dazu feine Körnung
oN*=orPk;if(oN>0.01){vec4 wc=stWeich(vWP.xz);if(wc.a>0.0){vec3 d=o4P.rgb-wc.rgb*orGain;o4P.rgb=max(o4P.rgb+d*1.5*oN,o4P.rgb*0.35);}
 float g1=vn(vWP.xz*0.11)*0.5+vn(vWP.xz*0.34+5.0)*0.5,g2=vn(vWP.xz*1.1);o4P.rgb*=1.0+oN*((g1-0.5)*0.34*(1.0-smoothstep(2.0,7.0,mpp))+(g2-0.5)*0.26*(1.0-smoothstep(0.5,2.0,mpp)));}
if(orPk>0.01&&vWP.y>1500.0){float bl=smoothstep(0.12,0.5,(o4P.b-o4P.g)/max(o4P.g,0.004))*smoothstep(1500.0,2000.0,vWP.y)*orPk;o4P.rgb=mix(o4P.rgb,dot(o4P.rgb,vec3(0.3,0.59,0.11))*vec3(1.30,1.38,1.56),bl*0.85);}// tiefblaue Schneeschatten
vec4 cl=${NL?'texture(clsMap,vec3(vMapUv,0.0))':'texture2D(clsMap,vMapUv)'};float wRaw=cl.g;vec4 lk=${NL?`texture(clsMap,vec3((floor(vMapUv*${N1}.0)+0.5)/${N1}.0,1.0))`:'texture2D(lkMap,vMapUv)'};orLb=lk.b;
// 17.36: steile Felswände zieht ein senkrecht aufgenommenes, grobes Bild in lange Streifen – dort bleibt der gezeichnete Fels
if(stP>0.5&&orPk>0.0)o4P.a*=1.0-max(smoothstep(0.24,0.40,1.0-vWN.y),smoothstep(0.10,0.22,1.0-vWN.y)*(1.0-smoothstep(0.02,0.06,dot(o4P.rgb,vec3(0.3,0.59,0.11))))/* tiefer Schatten im Bild */)*smoothstep(1000.0,1500.0,vWP.y)*(1.0-0.9*smoothstep(0.3,0.7,cl.g))*(1.0-smoothstep(7000.0,16000.0,dCam))*min(1.0,orPk*1.2);
if(o4P.a<0.998-uEco*0.6){
 float n=fbm3(vWP.xz*0.05);float n2=fbm3(vWP.xz*0.6);
 float m=vn(vWP.xz*0.0012)*0.5+vn(vWP.xz*0.004)*0.5;
 vec3 base=diffuseColor.rgb*mix(1.0,0.78+0.44*n,near)*mix(1.0,0.88+0.24*n2,1.0-smoothstep(150.0,1500.0,dCam))*(0.93+0.14*m);
 // Berggebiet: über ~1300 m und an steilen Hängen keine Äcker mehr, sondern Alpweiden; in Bergtälern ab ~800 m nur Wiesen (keine Getreidefarben)
 float slF=1.0-vWN.y,alpF=smoothstep(1150.0,1450.0,vWP.y+(n-0.5)*220.0),mtnF=smoothstep(700.0,950.0,vWP.y),fW=cl.r*(1.0-max(alpF,smoothstep(0.09,0.17,slF)));
 if(cl.r>0.01){vec3 mw=pow(mix(mix(vec3(0.40,0.49,0.24),vec3(0.50,0.53,0.30),vn(vWP.xz*0.006)),vec3(0.50,0.47,0.31),smoothstep(0.55,0.85,vn(vWP.xz*0.0025))*0.7),vec3(2.2))*(0.76+0.48*fbm3(vWP.xz*0.018))*(0.9+0.2*n2);
  base=mix(base,mw,cl.r*max(alpF,smoothstep(0.09,0.17,slF))*0.55);}
 if(fW>0.01){float rg=floor(vn(vWP.xz*0.00011)*4.0);float ang=rg*0.42+(vn(vWP.xz*0.00007+2.0)-0.5)*0.25;float ca=cos(ang),sa=sin(ang);vec2 q=vec2(ca*vWP.x+sa*vWP.z,-sa*vWP.x+ca*vWP.z);
  // natürlichere Parzellen: leicht geschwungene Ränder, Feldgrösse je Gegend verschieden, manche Felder geteilt
  q+=vec2(vn(q*0.0035),vn(q*0.0035+5.3))*36.0-18.0;
  vec2 cs=vec2(130.0+90.0*h21(vec2(rg,1.3)),70.0+55.0*h21(vec2(rg,4.7)));float ix=floor(q.x/cs.x);float off=h21(vec2(ix,7.0))*cs.y;vec2 cell=vec2(ix,floor((q.y+off)/cs.y));vec2 f=vec2(fract(q.x/cs.x),fract((q.y+off)/cs.y));
  if(h21(cell+5.5)<0.45){float sp=0.3+0.4*h21(cell+8.8);float s2=step(sp,f.x);cell=cell*2.0+vec2(s2,0.0);f.x=s2>0.5?(f.x-sp)/(1.0-sp):f.x/sp;cs.x*=s2>0.5?1.0-sp:sp;}
  float id=h21(cell+3.1);id=mix(id,id*0.6,mtnF);vec3 pc=fieldCol(id)*(0.84+0.3*vn(vWP.xz*0.03))*(0.92+0.16*n2);
  // Bewirtschaftungsspuren je Feld: Mähstreifen (Wiese), Saatreihen (Getreide), Furchen (Acker); Richtung pro Feld zufällig
  {float dirR=h21(cell+11.7);float u=dirR<0.5?q.y:q.x;
   if(id<0.62){float per=7.0;float a=1.0-smoothstep(per*0.25,per*0.5,mpp);pc*=1.0+0.07*a*sign(sin(u*6.2832/per))*smoothstep(0.0,0.3,abs(sin(u*6.2832/per)));}
   else if(id<0.8){float per=0.9;float a=1.0-smoothstep(per*0.3,per*0.7,mpp);pc*=mix(1.0,0.86+0.2*abs(sin(u*3.1416/per)),a);pc*=1.0+0.06*(1.0-smoothstep(5.0,40.0,mpp))*(vn(q*0.05)-0.5);}
   else if(id<0.88){float per=1.4;float a=1.0-smoothstep(per*0.3,per*0.7,mpp);pc*=mix(1.0,0.78+0.3*smoothstep(0.2,0.8,abs(sin(u*3.1416/per))),a);}}
  float ed=min(min(f.x,1.0-f.x)*cs.x,min(f.y,1.0-f.y)*cs.y);float hedge=1.0-smoothstep(1.0,1.0+max(mpp,1.5)*1.6,ed);
  pc=mix(pc,pow(vec3(0.3,0.36,0.2),vec3(2.2)),hedge*0.6);
  // Feldwege (Kies) entlang mancher Feldränder
  if(h21(cell+9.3)<0.3){float tw=f.y*cs.y;float tr=(1.0-smoothstep(2.4,2.4+max(mpp,0.5),tw))*smoothstep(0.4,0.4+max(mpp,0.5),tw);pc=mix(pc,pow(vec3(0.62,0.58,0.5),vec3(2.2))*(0.9+0.2*n2),tr*(1.0-smoothstep(6.0,22.0,mpp)));}
  float aa=1.0-smoothstep(25.0,90.0,mpp);base=mix(base,mix(base,pc,aa*0.75),fW);}
 {float wf=waldAt(vWP.xz,cl.g)*step(0.5,lk.a);cl.g*=step(lk.a,0.5);wf=smoothstep(0.36,0.6,wf+(n2-0.5)*0.22)*(1.0-cl.b*0.0);if(wf>0.0){vec3 wc=pow(mix(vec3(0.19,0.275,0.135),vec3(0.15,0.225,0.135),smoothstep(800.0,1100.0,vWP.y)),vec3(2.2));// 15.40 (Punkt 25): Bestände statt Einheitsgrün – Alter, Laub- und Nadelflecken, bis in die Ferne sichtbar
  float t1=vn(vWP.xz*0.0019+vec2(n*0.6)),t2=vn(vWP.xz*0.0075+3.0),t3=vn(vWP.xz*0.028);wc=mix(wc,pow(vec3(0.27,0.34,0.13),vec3(2.2)),smoothstep(0.42,0.72,t2*0.55+lk.b*0.4+t1*0.2)*(1.0-smoothstep(900.0,1300.0,vWP.y))*0.7);
  wc*=mix(0.72,1.34,t1*0.5+t2*0.3+t3*0.2);base=mix(base,wc*(0.8+0.5*n),wf);cl.g=max(cl.g,wf);}}
 if(cl.g>0.01){float c=vn(vWP.xz*0.11)*vn(vWP.xz*0.33+3.0);float c2=vn(vWP.xz*0.9);base*=mix(1.0,(0.5+1.05*c)*(0.85+0.3*c2),cl.g*(1.0-smoothstep(1500.0,9000.0,dCam)));}
 // Seeufer: schmaler Kies-/Sandstreifen knapp über dem Seespiegel, stellenweise Schilf
 {if(lk.r+lk.g>0.001){float lv=(lk.r*65280.0+lk.g*255.0)/16.0,dh=vWP.y-lv;float bch=(1.0-smoothstep(0.8,2.6,dh+(n-0.5)*1.6))*smoothstep(-1.0,0.1,dh)*(1.0-smoothstep(0.18,0.35,1.0-vWN.y))*smoothstep(0.00025,0.00095,1.0-vWN.y);/* 17.2: nur am geneigten Ufer – flaches Land auf Seehöhe war hunderte Meter weit Sand */
  float reed=smoothstep(0.62,0.78,vn(vWP.xz*0.018))*(1.0-smoothstep(0.4,1.6,dh));vec3 sand=pow(mix(vec3(0.6,0.57,0.5),vec3(0.52,0.5,0.46),vn(vWP.xz*0.05)),vec3(2.2))*(0.85+0.3*n2);
  vec3 rc=pow(vec3(0.43,0.45,0.27),vec3(2.2))*(0.75+0.5*n2);base=mix(base,mix(sand,rc,reed),bch*(1.0-cl.b*0.7)*0.85);}}
 if(cl.b>0.01){// Siedlung: verzogenes, gedrehtes Strassennetz; Parzellen meist Gärten, im Zentrum mehr Plätze/Asphalt
  float ta=floor(vn(vWP.xz*0.00013+3.0)*5.0)*0.37;float tc=cos(ta),ts=sin(ta);vec2 w=vec2(vn(vWP.xz*0.004),vn(vWP.xz*0.004+9.0))*10.0;
  vec2 tq=vec2(tc*vWP.x+ts*vWP.z,-ts*vWP.x+tc*vWP.z)+w;vec2 bs=vec2(74.0,58.0);vec2 bi=floor(tq/bs),bf=fract(tq/bs)*bs;
  float dx=min(bf.x,bs.x-bf.x),dy=min(bf.y,bs.y-bf.y);float eX=step(0.25,h21(bi+vec2(0.3,1.7))),eY=step(0.2,h21(bi+vec2(5.1,0.2)));
  float aw=max(mpp,0.6);float stX=(1.0-smoothstep(2.8,2.8+aw,dx))*eX,stY=(1.0-smoothstep(2.8,2.8+aw,dy))*eY;float street=max(stX,stY);float rl=1.0-cl.a;street*=1.0-rl;
  float r=h21(bi+0.5);float dense=smoothstep(0.45,0.95,cl.b);
  vec3 garden=pow(vec3(0.4,0.52,0.28),vec3(2.2))*(0.85+0.3*vn(vWP.xz*0.12));
  float tb=smoothstep(0.55,0.75,vn(vWP.xz*0.09+r*7.0));garden=mix(garden,pow(vec3(0.2,0.3,0.15),vec3(2.2)),tb*0.7);
  vec3 paved=pow(mix(vec3(0.55,0.54,0.51),vec3(0.62,0.6,0.56),h21(bi+2.2)),vec3(2.2))*(0.92+0.16*vn(vWP.xz*0.3));
  vec3 blk=mix(garden,paved,step(r,0.07+0.55*dense));
  blk=mix(blk,mix(garden,paved*0.92,smoothstep(0.38,0.62,vn(vWP.xz*0.012+4.0)*0.7+0.25*dense+0.15*vn(vWP.xz*0.05))),rl);
  vec3 uc=mix(blk,pow(vec3(0.33,0.33,0.34),vec3(2.2)),street*(1.0-smoothstep(4.0,14.0,mpp)));uc*=0.94+0.12*n2;
  vec3 far=mix(base,pow(vec3(0.52,0.52,0.48),vec3(2.2)),0.35+0.4*dense);
  base=mix(base,mix(uc,far,smoothstep(1500.0,7000.0,dCam)),smoothstep(0.02,0.3,cl.b)*0.85);}
 float slope=1.0-vWN.y;
 // Alpine Zone über der Waldgrenze: kurzes, graugrünes Gras mit Steinen statt sattem Wiesengrün
 {float alp=smoothstep(1850.0,2500.0,vWP.y+(n-0.5)*220.0)*(1.0-cl.b);vec3 ac=pow(mix(vec3(0.38,0.42,0.27),vec3(0.46,0.43,0.35),smoothstep(0.4,0.7,vn(vWP.xz*0.002))),vec3(2.2))*(0.85+0.3*n2);base=mix(base,ac,alp*0.75);
  // Alpweiden: Zwergsträucher, Blockfelder und Rinnen statt einer glatten grünen Fläche
  float al2=smoothstep(1250.0,1700.0,vWP.y)*(1.0-cl.g)*(1.0-cl.b)*(1.0-smoothstep(2500.0,2800.0,vWP.y)),sb=vn(vWP.xz*0.0062+vn(vWP.xz*0.02)*1.6)*0.6+vn(vWP.xz*0.027)*0.4;
  base=mix(base,base*vec3(0.62,0.74,0.55),al2*smoothstep(0.5,0.68,sb)*0.8);al2*=${LAok?'0.35':'1.0'};base=mix(base,pow(vec3(0.44,0.43,0.39),vec3(2.2))*(0.75+0.5*vn(vWP.xz*0.11)),al2*smoothstep(0.68,0.80,vn(vWP.xz*0.0091+5.0)*0.55+vn(vWP.xz*0.043)*0.30+vn(vWP.xz*0.19)*0.15)*smoothstep(0.05,0.16,slope)*0.7);}
 float scF=0.0,lEr=0.0;{float lE=(1.0-sampledDiffuseColor.a)*2.0+((n-0.5)*0.26+(n2-0.5)*0.14)*step(0.02,1.0-sampledDiffuseColor.a),lk0=1.0-smoothstep(70.0,190.0,mpp);lEr=lE;rkF=smoothstep(0.17,0.27,lE)*(1.0-smoothstep(0.46,0.56,lE))*lk0;scF=smoothstep(0.46,0.56,lE)*(1.0-smoothstep(0.80,0.90,lE))*lk0;glF=smoothstep(0.80,0.92,lE)*lk0;}
 float rock=smoothstep(0.16,0.3,slope+(n-0.5)*0.12)*smoothstep(650.0,1100.0,vWP.y);rock=max(rock*${LAok?'0.55':'1.0'},rkF*0.92);rock*=1.0-0.8*cl.g*(1.0-smoothstep(0.3,0.46,slope));// auf steilen Hängen wächst in der Schweiz Wald: Fels erst, wo es wirklich senkrecht wird
 // Fels: Gesteinsschichten (Bänderung), Farbwechsel Kalk/Gneis, dunkle Klüfte; Geröllhalden am Hangfuss
 float geo=vn(vWP.xz*0.00035);vec3 rc0=mix(vec3(0.5,0.49,0.46),vec3(0.4,0.38,0.36),smoothstep(0.35,0.65,geo));
 float bAA=1.0-smoothstep(6.0,22.0,mpp);float bw=vWP.y+dot(vWP.xz,vec2(0.21,-0.13))+(vn(vWP.xz*0.0041)-0.5)*170.0+(vn(vWP.xz*0.017)-0.5)*38.0;float band=1.0+(0.34*(gn(vec2(bw*0.0085,vn(vWP.xz*0.0016)*5.0))-0.5)+0.24*(gn(vec2(bw*0.031,vn(vWP.xz*0.0033)*7.0+3.0))-0.5)+0.16*bAA*(gn(vec2(bw*0.11,n*2.0+9.0))-0.5));/* 17.24: Schichten schräg, ungleich dick und gewellt statt gleichmässiger waagrechter Linien */float flw=1.0-smoothstep(0.13,0.34,slope);band=mix(band,1.0,flw);// 17.2: auf flacheren Felsflächen Muster von oben statt seitlich (seitlich wurden daraus lange Striche entlang der Höhenlinien)
 // Wandkoordinate quer zur Falllinie: von zwei Seiten gemischt (x+z allein zog auf schrägen Wänden endlose waagrechte Striche)
 float wz=vWN.z*vWN.z/max(1e-4,vWN.x*vWN.x+vWN.z*vWN.z);wz=smoothstep(0.35,0.65,wz);float ry=vWP.y+vn(vWP.xz*0.013)*22.0;
 const mat2 FQ=mat2(0.79,0.61,-0.61,0.79);float crack=smoothstep(0.62,0.8,mix(mix(vn(FQ*vec2(vWP.z*1.5,ry*0.9)*0.06),vn(FQ*vec2(vWP.x*1.5,ry*0.9)*0.06),wz),vn(mat2(0.8,0.6,-0.6,0.8)*vWP.xz*0.083+vn(vWP.xz*0.02)*1.5),flw))*(1.0-0.78*flw);
 vec3 rcol=pow(mix(rc0,vec3(dot(rc0,vec3(0.34)))+vec3(0.055,0.05,0.045),rkF*0.6),vec3(2.2))*(0.7+0.5*mix(mix(vn(FQ*vec2(vWP.z*1.2,ry*1.4)*0.07)*0.6+vn(FQ*vec2(vWP.z,ry)*0.019+7.0)*0.4,vn(FQ*vec2(vWP.x*1.2,ry*1.4)*0.07)*0.6+vn(FQ*vec2(vWP.x,ry)*0.019+7.0)*0.4,wz),vn(vWP.xz*0.061+4.0)*0.6+vn(vWP.xz*0.21)*0.4,flw))*(0.85+0.3*n2)*band*(1.0-0.45*crack*near)*1.4;
 base=mix(base,rcol,rock*0.85);
 {float scree=smoothstep(0.1,0.16,slope)*(1.0-smoothstep(0.24,0.32,slope))*smoothstep(1650.0,2150.0,vWP.y)*smoothstep(0.47,0.60,vn(vWP.xz*0.003)*0.75+vn(vWP.xz*0.019)*0.25);
  float sf=1.0-smoothstep(4.0,16.0,mpp);vec3 sc=pow(vec3(0.53,0.51,0.47),vec3(2.2))*(0.78+0.44*mix(0.5,vn(vWP.xz*0.16),sf))*(0.80+0.40*vn(vWP.xz*0.034))*(0.9+0.2*n);base=mix(base,sc,max(scree*${LAok?'0.0':'0.7'},scF*0.86)*(1.0-0.35*smoothstep(3.0,12.0,mpp)));}
 // Gletscher: unten blankes, graublaues Eis mit Schuttstreifen in Fliessrichtung, oben Firn
 if(glF>0.0){vec2 gd=normalize(vWN.xz+vec2(1e-4)),gq=vec2(dot(vWP.xz,vec2(-gd.y,gd.x)),dot(vWP.xz,gd));vec3 ic=mix(vec3(0.34,0.40,0.44),vec3(0.60,0.65,0.68),n)*(0.86+0.28*n2);{// Mittelmoränen: dunkle Bänder im festen Abstand zum Rand, also in Fliessrichtung; dazu Schutt am Rand
   float mk=(1.0-sampledDiffuseColor.a)*2.0-1.004+(vn(vWP.xz*0.0012)-0.5)*0.020+(vn(vWP.xz*0.025)-0.5)*0.008,ms=max(0.012,fwidth(mk)*1.2),mo=(1.0-smoothstep(0.004,0.016+ms,abs(mk-0.165)))*0.80+(1.0-smoothstep(0.003,0.012+ms,abs(mk-0.345)))*0.70+(1.0-smoothstep(0.0,0.05,mk))*0.7;ic=mix(ic,vec3(0.17,0.16,0.148)*(0.8+0.4*n2),clamp(mo*(0.55+0.45*vn(vWP.xz*0.05)),0.0,0.88));}{float ax=dot(vWP.xz,vec2(0.62,0.78))+(vn(vWP.xz*0.0035)-0.5)*160.0,bx=dot(vWP.xz,vec2(-0.78,0.62)),cg=1.0-abs(gn(vec2(ax*0.021,bx*0.0042))*2.0-1.0);ic=mix(ic,ic*vec3(0.58,0.71,0.82),smoothstep(0.80,0.95,cg)*smoothstep(0.40,0.58,gn(vWP.xz*0.0028+5.0))*(1.0-smoothstep(9.0,28.0,mpp))*0.8);}/* 17.24: Spaltenfelder aus der Höhe */ic=mix(ic,vec3(0.80,0.85,0.91)*(0.92+0.10*n2),smoothstep(2620.0,2950.0,vWP.y+(n-0.5)*260.0));base=mix(base,ic,glF);}
 // Nordhänge halten den Schnee länger: Schneegrenze dort bis 300 m tiefer, Südhänge etwas höher
 float asp=clamp(-vWN.z/max(0.05,length(vWN.xz))*smoothstep(0.08,0.25,slope),-1.0,1.0);float sl0=orMo.x-(1.0-uWin)*(asp>0.0?300.0*asp:120.0*asp);float snow=smoothstep(sl0,sl0+(uWin>0.5?120.0:300.0),vWP.y+(n-0.5)*260.0)*(1.0-smoothstep(0.22+0.3*uWin,0.37+0.42*uWin,slope+(n2-0.5)*0.08));
 snow*=1.0-(1.0-uWin)*0.55*smoothstep(0.62,0.8,n)*smoothstep(0.16,0.3,slope);
 snow*=1.0-0.12*uWin*cl.b;
 if(uWin>0.5)snow*=mix(0.88+0.1*n,1.0,smoothstep(700.0,1100.0,vWP.y))*(1.0-mix(0.74,0.44,smoothstep(orMo.x+100.0,orMo.x+900.0,vWP.y))*cl.g);/* 17.35: dunkler, sonst sah man am Hang das Raster der einzelnen Bäume als schwarze Punkte auf Weiss */// Waldboden: knapp über der Schneegrenze noch dunkel, weiter oben geschlossene Schneedecke
 if(uWin>0.5){float lw=dot(base,vec3(0.3,0.6,0.1));base=mix(base,vec3(1.16,1.02,0.66)*lw,0.6*(1.0-rock));/* 17.35: Wiese im Winter fahl statt sattgrün */base=mix(base,vec3(0.088,0.084,0.074)*(0.75+0.5*n2),0.6*cl.g);}
 base=mix(base,vec3(0.82,0.86,0.92)*(0.9+0.12*n2)*(1.0-0.16*smoothstep(0.08,0.38,slope))*(1.0-0.14*uWin*(1.0-smoothstep(600.0,1200.0,vWP.y))),snow);
 /* 17.24: schmale Schnee- und Eisbänder in hohen Nordwänden (Eiger, Matterhorn) */{float sb=rock*(1.0-glF)*(1.0-snow)*smoothstep(2650.0,3300.0,vWP.y+(n-0.5)*300.0)*smoothstep(-0.2,0.8,asp)*smoothstep(0.56,0.70,gn(vec2(bw*0.017,vn(vWP.xz*0.006)*6.0+30.0))*0.6+gn(vec2(bw*0.06,vn(vWP.xz*0.02)*4.0))*0.4);base=mix(base,vec3(0.74,0.79,0.86),sb*0.75);}
 // Gletscher: flache Firn-/Eisflächen hoch oben leicht bläulich, mit Spaltenmustern
 {float gl=snow*smoothstep(2500.0,2900.0,vWP.y)*(1.0-smoothstep(0.12,0.22,slope))*(1.0-uWin*0.6);
  float crev=smoothstep(0.82,0.95,abs(sin(dot(vWP.xz,vec2(0.21,0.13))+vn(vWP.xz*0.02)*9.0)))*smoothstep(0.06,0.12,slope)*smoothstep(0.45,0.7,vn(vWP.xz*0.006));
  base=mix(base,base*vec3(0.88,0.96,1.05)*(1.0-0.18*crev*(1.0-smoothstep(500.0,1800.0,dCam))*(1.0-smoothstep(2.0,6.0,mpp))),gl);}
 // Relief betonen: Hänge zur Sonne heller, abgewandte dunkler (stärker im Schnee)
 {float ndl=clamp(dot(normalize(vWN),normalize(uSun)),0.0,1.0)*smoothstep(-0.05,0.25,uSun.y);base*=mix(mix(0.8,0.62,snow),1.04,ndl);}
 /* 17.36: neben Luftbildern (Ausland) ruhigerer Ton – sonst leuchtete der gemalte Boden gelbgrün hinter der Grenze */base=mix(base,mix(vec3(dot(base,vec3(0.3,0.59,0.11))),base,0.80)*vec3(0.80,0.84,0.95),stL[3].w*(1.0-uWin)*(1.0-smoothstep(0.25,0.5,base.b)));diffuseColor.rgb=base;}
${ORTHO_GLSL_BODY}
{float mp3=length(fwidth(vWP)),sl=1.0-vWN.y;fK=smoothstep(0.24,0.40,sl+0.11*rkF)*(1.0-glF)*smoothstep(560.0,900.0,vWP.y)*(1.0-0.9*cl.g*max(oM,1.0-smoothstep(0.36,0.5,sl)))/* 17.3: im Luftbild sieht man den Wald selbst – keine Felsflecken darüber */*(1.0-smoothstep(1100.0,3200.0,dCam))*(1.0-smoothstep(2.6,7.5,mp3))*(1.0-uEco);
 vec3 fdx=dFdx(vWP),fdy=dFdy(vWP);if(fK>0.01){float wz=smoothstep(0.3,0.7,vWN.z*vWN.z/max(1e-4,vWN.x*vWN.x+vWN.z*vWN.z));vec3 A=vec3(0.0),B=vec3(0.0);if(wz<0.99)A=felsT(vWP.zy,fdx.zy,fdy.zy);if(wz>0.01)B=felsT(vWP.xy,fdx.xy,fdy.xy);
  fRe=-(1.0-wz)*vec3(0.0,A.y,A.x)-wz*vec3(B.x,B.y,0.0);float ao=mix(A.z,B.z,wz);
  // 17.2: flachere Felsflächen von oben belegen – seitlich belegt zog sich das Bild dort zu langen Strichen
  float wy=smoothstep(0.60,0.84,vWN.y);if(wy>0.01){vec3 C=felsT(vWP.xz,fdx.xz,fdy.xz);fRe=mix(fRe,-vec3(C.x,0.0,C.y),wy);ao=mix(ao,C.z,wy);}
  // Farbe: Kalk hellgrau bis ocker, Gneis dunkler; Klüfte dunkel, Wasserstreifen, Flechten; Ton vom Luftbild (das an Wänden sonst in Streifen verschmiert)
  float ge=vn(vWP.xz*0.00035),oc=mix(gn(vec2(vWP.z*0.021,vWP.y*0.008)),gn(vec2(vWP.x*0.021,vWP.y*0.008)),wz),ws=mix(mix(gn(vec2(vWP.z*0.24,vWP.y*0.012)),gn(vec2(vWP.x*0.24,vWP.y*0.012)),wz),0.5,wy);vec3 rc=mix(vec3(0.255,0.248,0.232),vec3(0.150,0.143,0.136),smoothstep(0.35,0.65,ge));rc=mix(rc,vec3(0.30,0.235,0.155),smoothstep(0.58,0.80,oc)*0.55);rc*=0.44+0.80*ao;rc*=1.0-0.38*smoothstep(0.62,0.82,ws);
  float lp=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));rc*=mix(1.0,clamp(lp/0.17,0.55,1.7),0.55);float sn=smoothstep(0.42,0.62,lp)*smoothstep(1700.0,2300.0,vWP.y);diffuseColor.rgb=mix(diffuseColor.rgb,rc,fK*0.86*(1.0-0.85*sn));}
 // Gletscher: Spalten quer zum Fliessen, bläulich und dunkel, nur auf Eis über 2300 m
 {float lp=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));fSp=smoothstep(0.40,0.60,lp)*smoothstep(2250.0,2600.0,vWP.y)*(1.0-fK)*(1.0-smoothstep(700.0,2200.0,dCam))*(1.0-smoothstep(1.2,4.0,mp3))*(1.0-uEco)*glF*0.4;/* 17.3: im Luftbild sind echte Spalten schon da; ausserhalb der Gletscher gar keine (blaue Schlaufen im Schneehang) */fSp=max(fSp,glF*(1.0-oM)*(1.0-smoothstep(700.0,2200.0,dCam))*(1.0-smoothstep(1.2,4.0,mp3))*(1.0-uEco));
  fSp*=smoothstep(0.45,0.85,glF);/* 17.24: an Grenzen Fels/Wiese läuft die Kennung durch den Wert für Eis – dort keine Spalten */
  if(fSp>0.01){vec2 d=normalize(vWN.xz+vec2(1e-4)),t=vec2(-d.y,d.x);vec2 q=vWP.xz+vec2(gn(vWP.xz*0.011),gn(vWP.xz*0.011+8.0))*34.0;float a=dot(q,normalize(vec2(0.62,0.78))),c=1.0-abs(gn(vec2(a*0.055,dot(q,vec2(-0.78,0.62))*0.0105))*2.0-1.0),zo=smoothstep(0.30,0.52,gn(vWP.xz*0.0052+2.0)),w=smoothstep(0.90,0.965,c)*smoothstep(0.0015,0.008,sl)*(1.0-smoothstep(0.16,0.27,sl))*zo*smoothstep(0.34,0.52,gn(vWP.xz*0.024+5.0));
   // 17.24 (117): zweite Schar schräg dazu (Bruchzonen), feine Risse, helle Schneekante auf der Bergseite, Schmelzwasserrinnen in Fliessrichtung
   float a2=dot(q,normalize(vec2(-0.35,0.94))),c2=1.0-abs(gn(vec2(a2*0.083,dot(q,vec2(0.94,0.35))*0.017)+40.0)*2.0-1.0),c9=1.0-abs(gn(vec2((a+3.2)*0.055,dot(q,vec2(-0.78,0.62))*0.0105))*2.0-1.0);
   w=max(w,smoothstep(0.925,0.975,c2)*smoothstep(0.006,0.03,sl)*(1.0-smoothstep(0.20,0.30,sl))*smoothstep(0.50,0.66,gn(vWP.xz*0.0071+11.0)));float hk=smoothstep(0.90,0.965,c9)*zo*(1.0-w)*smoothstep(0.0015,0.008,sl)*(1.0-smoothstep(0.16,0.27,sl));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.66,0.72,0.78),hk*fSp*0.55);
   float ri=1.0-abs(gn(vec2(dot(q,t)*0.045,dot(q,d)*0.006)+60.0)*2.0-1.0);diffuseColor.rgb*=1.0-0.30*fSp*smoothstep(0.93,0.985,ri)*(1.0-smoothstep(0.05,0.12,sl))*(1.0-smoothstep(2600.0,2900.0,vWP.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.055,0.15,0.23),w*min(1.0,fSp*1.6)*0.9);diffuseColor.rgb*=1.0+fSp*0.10*(gn(vWP.xz*vec2(0.9,0.33))-0.5);}}}
// 15.39 (Punkt 26): Körnung von Gras und Boden nahe der Kamera – ein Luftbildpunkt ist 0,5 m gross und sah neben der Piste verschmiert aus
{float dn=1.0-smoothstep(70.0,300.0,dCam);if(dn>0.01){vec2 p=mod(vWP.xz,400.0);float mq=mpp*0.45,a=1.0-smoothstep(0.06,0.22,mq),b=1.0-smoothstep(0.2,0.8,mq);vec3 c0=diffuseColor.rgb;
 float veg=smoothstep(-0.02,0.14,(c0.g-c0.r)/max(c0.g,0.004));vec2 w=vec2(gn(p*0.37),gn(p*0.37+11.0))*3.0;// Gitter der Rauschfunktion brechen: gedreht und verzogen
 float k1=a>0.01?(gn(mat2(0.86,-0.51,0.51,0.86)*p*4.1+w*2.0)+gn(mat2(0.42,-0.91,0.91,0.42)*p*7.3-w))*0.5:0.5,k2=(gn(mat2(0.64,-0.77,0.77,0.64)*p*0.93+w)+gn(mat2(0.95,0.31,-0.31,0.95)*p*1.61+w.yx*1.4))*0.5,k3=gn(mat2(0.77,0.64,-0.64,0.77)*p*0.21+w*0.3);
// 17.27: feinste Stufe (2–6 cm) gleich vor der Kamera; unter den Halmen (gras.js) liegt der Boden im Schatten – vorher helle, glatte Flecken zwischen den Büscheln
 float a0=1.0-smoothstep(0.010,0.045,mq),k0=a0>0.01?(gn(mat2(0.80,-0.60,0.60,0.80)*p*17.0+w)+gn(mat2(0.28,-0.96,0.96,0.28)*p*39.0-w*2.0))*0.5:0.5;
 float g=(k1-0.5)*a*1.3+(k2-0.5)*b*0.9+(k3-0.5)*0.45+(k0-0.5)*a0*1.1;
 {float us=veg*uGrR.y*(1.0-smoothstep(uGrR.x*0.35,uGrR.x*0.95,dCam));diffuseColor.rgb*=mix(vec3(1.0),vec3(0.66,0.60,0.42),us);}
 float pv=0.0;
 // 16.34 (Punkt 64): Asphalt und Beton im Luftbild (Vorfeld Genf) aus der Nähe: ruhiger Farbton aus dem weichen Bild, darüber Körnung, Flicken, Ölflecken – statt hochgezogener Bildpunkte und Bodenmuster
 float nb=(1.0-smoothstep(140.0,300.0,dCam))*step(0.5,oM)*smoothstep(0.975,0.992,vWN.y)*(1.0-uWin);if(nb>0.01){vec3 wb=orWeich(vWP.xz);if(wb.r>=0.0){float mx=max(wb.r,max(wb.g,wb.b)),mn=min(wb.r,min(wb.g,wb.b)),wl=dot(wb,vec3(0.3,0.59,0.11));
   pv=nb*(1.0-smoothstep(0.20,0.34,(mx-mn)/max(mx,0.01)))*smoothstep(0.030,0.070,wl)*(1.0-smoothstep(0.42,0.60,wl));if(pv>0.01){vec3 ph=c0,pc=mix(wb,ph,0.16);float fp=1.0-smoothstep(0.02,0.10,mpp),mt=1.0-smoothstep(0.10,0.6,mpp);
    pc*=1.0+fp*0.20*(gh(floor(p*28.0))-0.5)+0.13*mt*(gn(p*0.9)-0.5)+0.12*(gn(p*0.11+7.0)-0.5);
    // 17.21 (Punkt 178): Betonplatten 7,5 × 7,5 m in Pistenrichtung mit vergossenen Fugen, je Platte ein eigener Ton, einzelne neue Platten, Schmutzbahnen, kleine Tropfen – statt grosser dunkler Flecken und Rechtecke
    vec2 q=mat2(uVf.x,-uVf.y,uVf.y,uVf.x)*(vWP.xz-uVf.zw),sc=floor(q/7.5),sq=q-sc*7.5;float bt=smoothstep(0.10,0.17,wl)*(1.0-smoothstep(2400.0,2900.0,length(vWP.xz-uVf.zw))),/* 17.24: Betonplatten nur am Flugplatz, Plätze in der Stadt sind asphaltiert */r1=gh(sc+19.0),r2=gh(sc.yx+57.0),m2=1.0-smoothstep(0.35,1.6,mpp);
    pc*=1.0+bt*m2*(0.085*(r1-0.5)+0.10*step(0.955,r2)-0.07*step(r2,0.05));vec2 fd=min(sq,7.5-sq);float fu=min(fd.x,fd.y),fb=0.020+0.012*gn(q*1.7);
    float fl=(1.0-smoothstep(fb,fb+max(mpp*0.7,0.012),fu))*clamp(fb*2.2/max(mpp,0.02),0.0,1.0),ra=1.0-smoothstep(0.02,0.30+0.35*gn(q*0.7+9.0),fu);pc*=1.0-bt*(0.46*fl*(1.0-smoothstep(0.20,0.75,mpp))+0.055*ra*m2);
    pc*=1.0-0.10*m2*smoothstep(0.50,0.86,gn(vec2(q.x*0.42,q.y*0.035)+3.0)*0.65+gn(q*0.23+21.0)*0.35);
    vec2 oc=floor(q/2.5),oq=q-(oc+0.2+0.6*vec2(gh(oc+11.0),gh(oc+23.0)))*2.5;float oz=gh(oc+41.0)*(0.55+0.45*gn(q*0.045+31.0));pc*=1.0-0.20*fp*step(0.68,oz)*(1.0-smoothstep(0.03,0.07+0.20*gh(oc+5.0),length(oq)+0.05*(gn(q*7.0)-0.5)));
    diffuseColor.rgb=mix(diffuseColor.rgb,pc,pv);}}}
 g*=1.0-pv;veg*=1.0-pv;gHo=(k0*a0*0.012+k1*a*0.05+k2*b*0.09+k3*0.10)*dn*(1.0-pv)*mix(0.5,1.0,veg);
 diffuseColor.rgb*=1.0+g*dn*mix(0.3,0.85,veg);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.2,1.06,0.74),dn*veg*b*smoothstep(0.5,0.75,k3*0.6+k2*0.4)*0.5);
 // 17.2 (Punkt 90): Stein und Geröll aus der Nähe – graue Flächen im Gebirge zeigen einzelne Steine und Blöcke statt eines weichen Flecks
 {vec3 c1=diffuseColor.rgb;float mx=max(c1.r,max(c1.g,c1.b)),mn=min(c1.r,min(c1.g,c1.b)),gr=(1.0-smoothstep(0.16,0.34,(mx-mn)/max(mx,0.004)))*smoothstep(1050.0,1350.0,vWP.y)*(1.0-smoothstep(0.34,0.55,dot(c1,vec3(0.33))))*(1.0-pv)*dn*(1.0-uEco);
  if(gr>0.02){float fl=smoothstep(0.30,0.62,gn(p*0.031)*0.6+gn(p*0.17)*0.4),s1=(1.0-smoothstep(0.10,0.42,mq))*(0.25+0.75*fl),s2=1.0-smoothstep(0.5,1.7,mq);vec2 A=s1>0.01?stein(p*1.45+w*0.2):vec2(0.5),B=stein(p*0.36+w*0.1+9.0);B.x*=step(0.45,B.y);
   float sh=mix(1.0,0.58+0.42*smoothstep(0.0,0.5,A.x)+0.34*(A.y-0.5),s1);sh*=mix(1.0,0.86+0.30*smoothstep(0.0,0.4,B.x)*(0.7+0.6*B.y),s2);diffuseColor.rgb=mix(c1,mix(c1,vec3(dot(c1,vec3(0.33)))*vec3(1.03,1.0,0.95),0.5)*sh*1.06,gr);gHo=mix(gHo,A.x*0.22*s1+B.x*0.65*s2,gr);}}
 }}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{/* 17.2 (Punkt 93): Schein der Strassenlampen über dem Ort */float st=smoothstep(0.10,0.75,cl.b);if(uNacht*st>0.001){float fl=vn(vWP.xz*0.028)*0.6+vn(vWP.xz*0.009+4.0)*0.4;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.0,0.63,0.33)*st*(0.10+0.42*smoothstep(0.42,0.74,fl))*0.72*uNacht;}}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
// 17.2: Halme, Schollen und Steine werfen Licht und Schatten (Höhe gHo in Metern)
if(gHo>0.0){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec2 dh=vec2(dFdx(gHo),dFdy(gHo));dh=clamp(dh,-0.35,0.35);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)*0.8);}
{float e=1.2;float s=(1.0-smoothstep(300.0,2500.0,dCam))*0.55*(1.0-oM*0.85)*(1.0-uEco);if(s>0.01){vec2 p=vWP.xz;float h0=detH(p),hx=detH(p+vec2(e,0.0)),hz=detH(p+vec2(0.0,e));
 vec3 dW=vec3(-(hx-h0)/e,0.0,-(hz-h0)/e)*6.0;normal=normalize(normal+(viewMatrix*vec4(dW,0.0)).xyz*s);}}
// 16.28: Relief der nahen Felswand
if(fK>0.01){vec3 dW=clamp(fRe,vec3(-2.6),vec3(2.6));normal=normalize(normal+(viewMatrix*vec4(dW*0.80*fK,0.0)).xyz);
 float up=(vec4(normal,0.0)*viewMatrix).y,sg=mix(2650.0,500.0,uWin),fl=gn(vWP.xz*0.021+vWP.y*0.017);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.80,0.84,0.90),fK*smoothstep(0.66,0.88,up+(fl-0.5)*0.5+0.13*smoothstep(2800.0,3600.0,vWP.y))*smoothstep(sg,sg+450.0,vWP.y));/* Schnee auf den Bändern */}
// Grat- und Rinnenrelief in Fels/Schnee: zerklüftete Berge auch aus der Ferne (nur Schattierung, keine Geometrie)
{float sl2=1.0-vWN.y;float k=smoothstep(0.05,0.2,sl2)*mix(0.35,1.0,smoothstep(1000.0,1700.0,vWP.y))*(1.0-oM*0.45)*(1.0-smoothstep(14000.0,30000.0,dCam))*(1.0-smoothstep(40.0,120.0,mpp))*(1.0-uEco);
 if(k>0.01){vec2 p=vWP.xz;float e=6.0;
  // Rinnen und Rippen: vier verzogene, gedrehte Lagen; feine nur, wo ein Bildpunkt sie noch zeigt
  vec2 wq=vec2(vn(p*0.0031),vn(p*0.0031+17.0))*2.4;float f3=1.0-smoothstep(5.0,14.0,mpp),f4=1.0-smoothstep(2.0,6.0,mpp);
  #define RR(q) (1.0-abs(vn(q)*2.0-1.0))
  #define RG(p) (RR((p)*0.0046+wq)*0.52+RR(mat2(0.8,-0.6,0.6,0.8)*(p)*0.0125+wq*1.7)*0.27+f3*RR(mat2(0.35,-0.94,0.94,0.35)*(p)*0.034+wq)*0.13+f4*RR(mat2(0.9,0.44,-0.44,0.9)*(p)*0.09)*0.06)
  float h0=RG(p),hx=RG(p+vec2(e,0.0)),hz=RG(p+vec2(0.0,e));
  vec3 dW=vec3(-(hx-h0)/e,0.0,-(hz-h0)/e)*55.0;normal=normalize(normal+(viewMatrix*vec4(dW,0.0)).xyz*k*0.9);}}`);
  };
  // Gelände in Kacheln mit Detailstufen (Version 13): Einheiten sind Feinknoten (CELL/4 ≈ 30 m).
  // Grosse Kachel = 512 Feinzellen (wie früher 128 Grundzellen). Nah an der Kamera wird sie in 4 bzw. 16 Teile geteilt,
  // damit die feinen Stufen (30 m, 60 m) nicht zu viele Dreiecke haben. Geomorphing (aM) und Schürzen wie bisher.
  const BIG=512,NCB=NF/BIG,IDX={},GC=new Map(),terrain=new THREE.Group();scene.add(terrain);W.terrain=terrain;
  const HASF=!!FINE.T,nodeH=S.nodeH;
  // Stufe s (Feinzellen je Masche) gilt bis LODT[s] m; danach 2s. Ohne Feindaten beginnt es bei 4 (= 120 m)
  const LODD=HASF?[[1,1800],[2,3600],[4,6500],[8,14000],[16,32000]]:LOWMEM?[[4,4500],[8,11000],[16,26000]]:[[4,6000],[8,14000],[16,32000]],LODT=Object.fromEntries(LODD);
  const SMIN=HASF?1:4,maxNode=s=>s<=1?64:s<=2?128:s<=4&&HASF?256:BIG;
  function idxFor(n){if(IDX[n])return IDX[n];const v=n+1,ix=[];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*v+i,b=a+1,c=a+v,d=c+1;ix.push(a,c,b,b,c,d);}
    const E=[[],[],[],[]];for(let k=0;k<v;k++){E[0].push(k);E[1].push(k*v+n);E[2].push(n*v+k);E[3].push(k*v);}
    E.forEach((e,ei)=>{for(let k=0;k<n;k++){const v0=e[k],v1=e[k+1],s0=v*v+ei*v+k,s1=s0+1;ix.push(v0,s0,v1,v1,s0,s1,v0,v1,s0,v1,s1,s0);}});
    return IDX[n]=new THREE.Uint32BufferAttribute(ix,1);}
  // Höhe am Feinknoten: Grundraster-Knoten direkt aus H (schnell), sonst Grundraster + Abweichung
  const Hn=(fi,fj)=>{fi=fi<0?0:fi>NF?NF:fi;fj=fj<0?0:fj>NF?NF:fj;return HASF?nodeH(fi,fj):H[(fj>>2)*N1+(fi>>2)];};
  // 17.4: Höhe, wie sie das gröbere Netz (Schritt s) an dieser Stelle zeichnet – gleiche Dreiecke wie idxFor
  const hGrob=(x,z,s)=>{const fi=(x+HALF)/CF,fj=(z+HALF)/CF,i=Math.floor(fi/s)*s,j=Math.floor(fj/s)*s,u=(fi-i)/s,v=(fj-j)/s,b=Hn(i+s,j),c=Hn(i,j+s);if(u+v<1){const a=Hn(i,j);return a+(b-a)*u+(c-a)*v;}const d=Hn(i+s,j+s);return d+(c-d)*(1-u)+(b-d)*(1-v);};
  let gcMax=220;
  function buildChunk(fi0,fj0,size,s){const key=fi0+','+fj0+','+size+','+s;let g=GC.get(key);if(g){GC.delete(key);GC.set(key,g);return g;}
    const n=size/s,v=n+1,NV=v*v+4*v,pos=new Float32Array(NV*3),nor=new Float32Array(NV*3),uv=new Float32Array(NV*2),am=new Float32Array(NV*2),tM=(LODT[s]||1e9);
    // Knotenhöhen einmal rechnen (mit Rand für die Normalen)
    const vv=v+2,HB=new Float32Array(vv*vv);for(let j=0;j<vv;j++)for(let i=0;i<vv;i++)HB[j*vv+i]=Hn(fi0+(i-1)*s,fj0+(j-1)*s);
    const hb=(i,j)=>HB[(j+1)*vv+i+1];
    // Höhe der nächstgröberen Stufe (Schritt 2s) an dieser Ecke – wie deren Dreiecke sie interpolieren (Diagonale b–c)
    const hC=(i,j)=>{if(s>=32)return hb(i,j);const oi=i&1,oj=j&1;
      if(!oi&&!oj)return hb(i,j);if(oi&&!oj)return (hb(i-1,j)+hb(i+1,j))/2;if(!oi&&oj)return (hb(i,j-1)+hb(i,j+1))/2;return (hb(i+1,j-1)+hb(i-1,j+1))/2;};
    const e2=2*s*CF;
    const put=(o,i,j,dy)=>{const h=hb(i,j);am[o*2]=hC(i,j)-dy;am[o*2+1]=tM;
      const nx=-(hb(i+1,j)-hb(i-1,j))/e2,nz=-(hb(i,j+1)-hb(i,j-1))/e2,l=Math.hypot(nx,1,nz);const fi=fi0+i*s,fj=fj0+j*s;
      pos[o*3]=-HALF+fi*CF;pos[o*3+1]=h-dy;pos[o*3+2]=-HALF+fj*CF;nor[o*3]=nx/l;nor[o*3+1]=1/l;nor[o*3+2]=nz/l;uv[o*2]=fi/NF;uv[o*2+1]=1-fj/NF;if(dy){pos[o*3]-=nor[o*3]*dy*0.45;pos[o*3+2]-=nor[o*3+2]*dy*0.45;}/* 16.28: Schürze in den Hang hinein – an Wänden lag sie sonst in der Fläche und flimmerte */};
    for(let j=0;j<v;j++)for(let i=0;i<v;i++)put(j*v+i,i,j,0);
    const D=25+9*s;for(let k=0;k<v;k++){put(v*v+k,k,0,D);put(v*v+v+k,n,k,D);put(v*v+2*v+k,k,n,D);put(v*v+3*v+k,0,k,D);}
    g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('aM',new THREE.BufferAttribute(am,2));
    g.setIndex(idxFor(n));g.computeBoundingSphere();g.computeBoundingBox();GC.set(key,g);
    // Zwischenspeicher begrenzen (nur ungenutzte Kacheln verwerfen)
    if(GC.size>gcMax){const used=new Set();for(const c of CK)for(const l of c.leaves)used.add(l.mesh.geometry);for(const [k2,g2] of GC){if(GC.size<=Math.max(170,used.size+60))break;/* 15.31: frisch gebaute, noch nicht gezeigte Teilkacheln behalten */if(!used.has(g2)){GC.delete(k2);g2.dispose();}}gcMax=Math.max(220,used.size+110);}
    return g;}
  // Mesh-Vorrat (Blätter werden zwischen Kacheln weitergegeben)
  const POOL=[];const getMesh=()=>{const m=POOL.pop()||new THREE.Mesh(undefined,tmat);m.layers.mask=1;/* 17.0: sicht.js kann es ausgeblendet haben */m.receiveShadow=true;m.renderOrder=-10;m.matrixAutoUpdate=false;m.visible=true;terrain.add(m);return m;};
  const putMesh=m=>{terrain.remove(m);POOL.push(m);};
  const CK=[];
  for(let cj=0;cj<NCB;cj++)for(let ci=0;ci<NCB;ci++){const fi0=ci*BIG,fj0=cj*BIG;
    let hm=-1e9;for(let j=fj0>>2;j<=(fj0+BIG)>>2;j+=4)for(let i=fi0>>2;i<=(fi0+BIG)>>2;i+=4)hm=Math.max(hm,H[Math.min(G,j)*N1+Math.min(G,i)]);
    const c={fi0,fj0,hm:hm+(HASF?80:0),leaves:[],sig:'',prev:new Map()};const m=getMesh();m.geometry=buildChunk(fi0,fj0,BIG,32);c.leaves=[{fi0,fj0,size:BIG,s:32,mesh:m}];c.sig=fi0+','+fj0+','+BIG+',32';CK.push(c);}
  // Abstand Kamera – Knoten (Rechteck, Höhe bis hm)
  const distN=(p,fi0,fj0,size,hm)=>{const x0=-HALF+fi0*CF,z0=-HALF+fj0*CF,w=size*CF;const dx=Math.max(0,x0-p.x,p.x-(x0+w)),dz=Math.max(0,z0-p.z,p.z-(z0+w)),dy=Math.max(0,p.y-hm);return Math.hypot(dx,dz,dy);};
  const lodFor=(d,prev)=>{for(const [s,t] of LODD)if(d<(prev!=null&&s<prev?t:t*1.12))return s;return 32;};
  // gewünschte Blätter einer grossen Kachel (Viertelbaum)
  function want(c,p,out){const rec=(fi0,fj0,size)=>{const d=distN(p,fi0,fj0,size,c.hm),key=fi0+','+fj0+','+size,s=Math.max(SMIN,lodFor(d,c.prev.get(key)));
      if(size>maxNode(s)&&size>64){const h=size/2;rec(fi0,fj0,h);rec(fi0+h,fj0,h);rec(fi0,fj0+h,h);rec(fi0+h,fj0+h,h);return;}
      out.push({fi0,fj0,size,s:Math.max(s,size/128)});};
    rec(c.fi0,c.fj0,BIG);return out;}
  const lastP=new THREE.Vector3(1e9,0,0);let pending=true;
  W.updateTerrain=(p,force)=>{
    // nur nach Bewegung (> 30 m) oder wenn noch Kacheln ausstehen – spart Rechenzeit und Speicherbereinigung
    if(!force&&!pending&&lastP.distanceToSquared(p)<900)return;lastP.copy(p);pending=false;{let b=null,m=1e12;for(const A of AIRPORTS){const d=(A.x-p.x)**2+(A.z-p.z)**2;if(d<m){m=d;b=A;}}if(b)W.uVf.value.set(Math.cos(b.a),Math.sin(b.a),b.x,b.z);}
    let built=0;
    // dringende Kacheln (nah) zuerst
    const order=CK.map(c=>[distN(p,c.fi0,c.fj0,BIG,c.hm),c]).sort((a,b)=>a[0]-b[0]);
    for(const [,c] of order){const ls=want(c,p,[]);const sig=ls.map(l=>l.fi0+','+l.fj0+','+l.size+','+l.s).join('|');if(sig===c.sig)continue;
      if(!force&&built>0&&FB.left()<1.5){pending=true;break;}
      // neue Blätter fertig bauen, dann auf einmal tauschen (keine Löcher)
      // 15.31: je Bild nur so viele Teilkacheln, wie Zeit bleibt; getauscht wird erst, wenn alle da sind
      if(!force){let miss=false;for(const l of ls){if(GC.has(l.fi0+','+l.fj0+','+l.size+','+l.s))continue;if(built>0&&FB.left()<1.5){miss=true;break;}buildChunk(l.fi0,l.fj0,l.size,l.s);built++;}if(miss){pending=true;break;}}
      const geos=ls.map(l=>buildChunk(l.fi0,l.fj0,l.size,l.s));
      for(const l of c.leaves)putMesh(l.mesh);
      c.leaves=ls.map((l,k)=>{const m=getMesh();m.geometry=geos[k];return{...l,mesh:m};});c.sig=sig;
      c.prev.clear();for(const l of ls)c.prev.set(l.fi0+','+l.fj0+','+l.size,l.s);built++;
      if(!force&&built>=6){pending=true;break;}}
    // 15.42: von vorne nach hinten zeichnen – was hinter einem Berg liegt, wird nicht mehr schattiert
    for(const c of CK)for(const l of c.leaves)l.mesh.renderOrder=-10+Math.min(0.9,distN(p,l.fi0,l.fj0,l.size,c.hm)/300000);};
  W.terrainInfo=()=>({leaves:CK.reduce((a,c)=>a+c.leaves.length,0),fine:HASF,cache:GC.size});
  progress(0.58,'Seen werden gefüllt');await tick();

  // ---------- Seen ----------
  const wn=document.createElement('canvas');wn.width=wn.height=256;{const c=wn.getContext('2d'),id=c.createImageData(256,256),wr=mulberry(31),WV=[];
    // kachelbare Wellen in vielen Richtungen (ganzzahlige Wellenvektoren), Amplitude fällt mit der Frequenz
    while(WV.length<44){const a=Math.round((wr()-0.5)*30),b=Math.round((wr()-0.5)*30),k=Math.hypot(a,b);if(k<1.5)continue;WV.push([a,b,0.9/Math.pow(k,1.15)*(0.6+wr()*0.8),wr()*6.283]);}
    const hf=new Float32Array(256*256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){let v=0;for(const [a,b,amp,ph] of WV)v+=amp*Math.sin(2*Math.PI*(a*x+b*y)/256+ph);hf[y*256+x]=v;}
    const H2=(x,y)=>hf[((y+256)%256)*256+((x+256)%256)];
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=H2(x+1,y)-H2(x-1,y),dy=H2(x,y+1)-H2(x,y-1);const n=new THREE.Vector3(-dx*2.2,-dy*2.2,1).normalize();const o=(y*256+x)*4;id.data[o]=(n.x*0.5+0.5)*255;id.data[o+1]=(n.y*0.5+0.5)*255;id.data[o+2]=(n.z*0.5+0.5)*255;id.data[o+3]=255;}c.putImageData(id,0,0);}
  const wnt=new THREE.CanvasTexture(wn);wnt.wrapS=wnt.wrapT=THREE.RepeatWrapping;
  // 15.37 (Punkt 21): Wasser in der Tiefe minim nach vorne ziehen (so viel, wie der Tiefenpuffer dort ungenau ist: 10 km ~ 18 m, 1 km ~ 0,2 m) – sonst kämpfen Seefläche und flacher Seegrund in der Ferne um jedes Pixel
  // 17.3 (Punkt 94): ab 1,3 km 1 % näher – das Gelände ist dort in groben Maschen gezeichnet und ragte als eckige grüne Zungen in den See; jetzt gilt das genaue Ufer des Seenetzes
  W.LAKEZ='{vec4 zq=projectionMatrix*vec4(mvPosition.xyz*(1.0-max(min(0.006,-mvPosition.z*1.8e-7),0.010*smoothstep(1300.0,2800.0,-mvPosition.z))),1.0);gl_Position.z=zq.z/zq.w*gl_Position.w;}';
  // 16.42 (Punkt 102): Seenetz mit genauem Ufer. Vorher kannte die Fläche die Wassertiefe nur alle 120 m und wurde am Ufer viel zu früh durchsichtig – man sah den Seegrund als dunkle Zacken.
  // Uferzellen sind jetzt so fein wie das Gelände (30 m), Teile ganz an Land fallen weg; tiefe Zellen werden zu Blöcken von 480 m zusammengefasst (weniger Punkte als früher).
  let LV=LOWMEM?null:new Uint8Array(N1*N1);/* Merkfeld, am Handy nur während des Rechnens da (9 MB) */
  W.seeNetz=liste=>{if(!LV){LV=new Uint8Array(N1*N1);setTimeout(()=>{frei(LV);LV=null;},0);}const P=new Reihe(Float32Array,liste?2048:400000),I=new Reihe(Uint32Array,liste?2048:400000),D=new Reihe(Float32Array,liste?1024:200000),Y=new Reihe(Uint8Array,liste?1024:200000),BL=new Set(),F=!!FINE.T,nh=S.nodeH,quad=(x,z,c,id,d)=>{const n=P.length/2;P.push(x,z,x+c,z,x,z+c,x+c,z+c);D.push(d[0],d[1],d[2],d[3]);Y.push(id,id,id,id);I.push(n,n+2,n+1,n+1,n+2,n+3);},ix=new Int32Array(25),zelle=(i,j)=>{const k=j*N1+i,id=LK[k]||LK[k+1]||LK[k+N1]||LK[k+N1+1];if(!id)return;const lv=LAKES[id-1].level,x=-HALF+i*CELL,z=-HALF+j*CELL,d=[];for(const q of[k,k+1,k+N1,k+N1+1])d.push(lv-(F?nh((q%N1)*FF,Math.floor(q/N1)*FF):H[q]));// 17.3: Tiefe nach dem Abstand zum Ufer – vorher sprang sie an den Zellgrenzen von 5 auf 20 m, der türkise Streifen war aussen gezackt
      let nah=false;for(let b=-2;b<=3&&!nah;b++)for(let a=-2;a<=3;a++){const u=i+a,w=j+b;if(u>=0&&w>=0&&u<N1&&w<N1&&!LK[w*N1+u]){nah=true;break;}}
      const tief=(fa,fb,t)=>{if(!nah||t<1.2)return t;let m=1e9;for(let b=-3;b<=4;b++)for(let a=-3;a<=4;a++){const u=i+a,w=j+b;if(u>=0&&w>=0&&u<N1&&w<N1&&!LK[w*N1+u]){const e=(a-fa)*(a-fa)+(b-fb)*(b-fb);if(e<m)m=e;}}return Math.min(t,1.2+.066*Math.max(0,Math.sqrt(m)*CELL-45));};
      if(!F&&id>27)for(let q=0;q<4;q++)if(d[q]>25&&!LK[k+[0,1,N1,N1+1][q]])return;/* 17.2: kein Wasser über dem Tal hinter einer Mauer */
      if(nah)for(let q=0;q<4;q++)d[q]=tief(q&1,q>>1,d[q]);
      let fein=false;if(F){fein=!(LK[k]&&LK[k+1]&&LK[k+N1]&&LK[k+N1+1]);for(let b=0;b<=FF&&!fein;b++)for(let a=0;a<=FF;a++)if(fineD(i*FF+a,j*FF+b)>.5){fein=true;break;}}
      if(!fein){if(!nah&&Math.min(...d)>14){LV[k]=id;BL.add((j>>2)*G+(i>>2));}else quad(x,z,CELL,id,d);return;}
      const T=[],TR=[];let tr=0;for(let b=0;b<=FF;b++)for(let a=0;a<=FF;a++){T.push(tief(a/FF,b/FF,lv-nh(i*FF+a,j*FF+b)));const t=id>27&&TROCKEN.has((j*FF+b)*(NF+1)+i*FF+a)?1:0;TR.push(t);tr+=t;}ix.fill(-1);const v=(a,b)=>{const q=b*(FF+1)+a;if(ix[q]<0){ix[q]=P.length/2;let px=x+a*CF,pz=z+b*CF;if(TR[q]){const e=amDamm(id,px,pz,75);if(e){px=e[0];pz=e[1];}}P.push(px,pz);D.push(TR[q]?Math.max(8,T[q]):T[q]);Y.push(id);}return ix[q];};
      for(let b=0;b<FF;b++)for(let a=0;a<FF;a++){const q=b*(FF+1)+a;if(Math.max(T[q],T[q+1],T[q+FF+1],T[q+FF+2])<-.4)continue;if(tr){const s=TR[q]+TR[q+1]+TR[q+FF+1]+TR[q+FF+2];if(s===4||s&&![0,1,FF+1,FF+2].some(e=>!TR[q+e]&&T[q+e]>.3))continue;}const n0=v(a,b),n1=v(a+1,b),n2=v(a,b+1),n3=v(a+1,b+1);I.push(n0,n2,n1,n1,n2,n3);}};
    if(liste)for(let o=0;o<liste.length;o+=2)zelle(liste[o],liste[o+1]);else for(let j=0;j<G;j++)for(let i=0;i<G;i++)zelle(i,j);
    const t=[20,20,20,20];for(const q of BL){const i=q%G*4,j=Math.floor(q/G)*4,id=LV[j*N1+i];let g=id>0&&i+4<=G&&j+4<=G;for(let b=0;b<4&&g;b++)for(let a=0;a<4;a++)if(LV[(j+b)*N1+i+a]!==id){g=false;break;}
      if(g)quad(-HALF+i*CELL,-HALF+j*CELL,CELL*4,id,t);for(let b=0;b<4;b++)for(let a=0;a<4;a++){const w=(j+b)*N1+i+a,e=LV[w];if(e&&!g)quad(-HALF+(i+a)*CELL,-HALF+(j+b)*CELL,CELL,e,t);LV[w]=0;}}
    return{P:P.ende(),I:I.ende(),D:D.ende(),Y:Y.ende()};};
  // fertige Geometrie: y = Höhe je See (oder 0)
  W.seeGeo=(liste,y0)=>{const N=W.seeNetz(liste),n=N.D.length,p=new Float32Array(n*3),u=new Float32Array(n*2),nn=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=N.P[i*2];p[i*3+1]=y0?LAKES[N.Y[i]-1].level+.05:0;p[i*3+2]=N.P[i*2+1];u[i*2]=p[i*3]/65;u[i*2+1]=p[i*3+2]/65;nn[i*3+1]=1;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('aD',new THREE.BufferAttribute(N.D,1));g.setIndex(new THREE.BufferAttribute(N.I,1));frei(N.P,N.Y);return g;};
  const wg=W.seeGeo(null,1);
  // Seefarbe nach Tiefe: türkis im Flachwasser, dunkel in der Tiefe, weicher Uferrand
  const wmat=new THREE.MeshStandardMaterial({color:0x174450,roughness:0.06,metalness:0.05,normalMap:wnt,normalScale:new THREE.Vector2(0.28,0.28),envMapIntensity:1.15,transparent:true,opacity:0.94});
  W.uWd={value:0};W.uWt={value:0};/* 15.46: Wind (0…1) und Zeit für Schaumkronen */
  wmat.onBeforeCompile=sh=>{sh.uniforms.uWd=W.uWd;sh.uniforms.uWt=W.uWt;sh.uniforms.uWn={value:wnt};sh.uniforms.uEis=W.eis;sh.vertexShader='uniform vec2 uEis;varying float vEis;attribute float aD;varying float vD;varying vec2 vWx;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;vWx=position.xz;vEis=uEis.x*step(uEis.y,(modelMatrix*vec4(position,1.0)).y);').replace('#include <project_vertex>','#include <project_vertex>\n'+W.LAKEZ);
    sh.fragmentShader='varying float vEis;varying float vD;varying vec2 vWx;uniform float uWd,uWt;uniform sampler2D uWn;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float sh=1.0-smoothstep(0.0,14.0,vD);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.07,0.2,0.19),sh*0.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.22,0.32,0.27),(1.0-smoothstep(0.0,3.0,vD))*0.6);
  /* 16.42: weicher Rand nur aus der Nähe – in der Ferne ist das Gelände gröber als die Tiefe im Netz */diffuseColor.a*=mix(smoothstep(-0.35,0.9,vD),1.0,smoothstep(1300.0,2600.0,length(vViewPosition)));
  if(vEis>0.5){/* 17.2: zugefroren – Schnee auf dem Eis, dazwischen freigewehte dunkle Stellen und Risse */vec2 e=vWx;float a=texture2D(uWn,e/310.0).x*0.6+texture2D(uWn,e/97.0+0.3).y*0.4,b=texture2D(uWn,e/41.0).x,fr=smoothstep(0.555,0.60,a+(b-0.5)*0.12),ri=smoothstep(0.012,0.0,abs(texture2D(uWn,e/170.0+0.7).x-0.5))*0.5;diffuseColor.rgb=mix(vec3(0.80,0.835,0.88)*(0.94+0.12*b),vec3(0.30,0.40,0.45),fr*0.75);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.62,0.72,0.78),ri*fr);diffuseColor.a=smoothstep(-0.35,0.2,vD);}}`);};
  // Schaumkronen ab etwa 6 m/s: wo mehrere Wellenzüge zusammentreffen
  const FOAM=`{float dw=length(vViewPosition);if(uWd>0.35&&dw<5000.0){vec2 p=vWx;vec2 w=texture2D(uWn,p/47.0+vec2(uWt*0.013,uWt*0.009)).xy+texture2D(uWn,mat2(0.6,-0.8,0.8,0.6)*p/113.0+vec2(uWt*0.008,-uWt*0.004)).yx-1.0;
 float br=texture2D(uWn,p/vec2(9.0,5.0)+uWt*0.02).x,cr=w.x*0.62+w.y*0.38+(br-0.5)*0.5,th=mix(0.80,0.17,uWd),fo=smoothstep(th,th+0.16,cr)*smoothstep(0.42,0.62,br)*(1.0-smoothstep(1500.0,5000.0,dw))*0.8;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.62,0.66,0.68),fo);roughnessFactor=mix(roughnessFactor,0.9,fo);normal=normalize(mix(normal,n0w,fo));}
 if(vEis>0.5){normal=n0w;roughnessFactor=0.82;metalnessFactor=0.0;}}`;
  // Wellen mit der Entfernung glätten: sonst funkeln einzelne Pixel im Gegenlicht
  {const o=wmat.onBeforeCompile;wmat.onBeforeCompile=(sh,r)=>{o(sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','vec3 n0w=normal;\n#include <normal_fragment_maps>\n{float dw=length(vViewPosition);normal=normalize(mix(normal,n0w,smoothstep(250.0,5000.0,dw)*0.9));\n/* 17.27 (147): kleine Wellen aus der Nähe – die Textur kannte nur Wellen ab 4 m Länge, dicht über dem See wirkte das Wasser wie Folie */{float fa=1.0-smoothstep(60.0,320.0,dw),fb=1.0-smoothstep(10.0,60.0,dw);if(fa>0.0){vec2 p=vWx-floor(cameraPosition.xz/1024.0)*1024.0;float st=0.6+0.9*uWd;vec2 q=(texture2D(uWn,p/11.3+vec2(uWt*0.05,uWt*0.034)).xy+texture2D(uWn,mat2(0.8,0.6,-0.6,0.8)*p/7.1+vec2(-uWt*0.045,uWt*0.06)).xy-1.0)*0.24*fa;if(fb>0.0)q+=(texture2D(uWn,mat2(0.6,-0.8,0.8,0.6)*p/2.9+vec2(uWt*0.11,-uWt*0.08)).xy+texture2D(uWn,p/1.7+vec2(-uWt*0.12,uWt*0.15)).xy-1.0)*0.30*fb;normal=normalize(normal+(viewMatrix*vec4(q.x*st,0.0,q.y*st,0.0)).xyz);}}\n// 15.46: Wellen, die nach unten spiegeln würden, gerade so weit aufrichten, dass sie den Horizont spiegeln – sie zeigten scharf umrandete dunkle Flecken\nvec3 up=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);for(int i=0;i<5;i++){float ry=dot(reflect(-normalize(vViewPosition),normal),up);normal=normalize(normal+up*max(0.0,0.06-ry)*0.9);}}\n'+FOAM).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.17,smoothstep(250.0,6000.0,length(vViewPosition)));');};}
  const water=new THREE.Mesh(wg,wmat);water.renderOrder=-1;
  if(THREE.ShaderChunk.__neu)spiegelung(wmat);W.sat=sat;
  scene.add(water);W.water=water;W.waterTex=wnt;

  // ---------- Häuser ----------
  progress(0.62,'Städte und Dörfer werden gebaut');await tick();
  const rnd=mulberry(5);const houses=[],towers=[],churches=[];
  function okSpot(x,z){if(S.isLake(x,z)||S.lakeId(x,z))return false;if(inOrtho(x,z,-200))return false;if(sample(SL,x,z)>0.32)return false;if(airportNear(x,z,200))return false;if(inReal(x,z)||inOsmHall(x,z,20)||inHouses(x,z))return false;if(rwObstacle(x-15,z-15,x+15,z+15,S.heightAt(x,z)+45))return false;return true;}// +45 m: auch Kirchtürme/Hochhäuser
  for(const Tn of TOWNS){
    const n=Math.round(Tn.r*Tn.r/(Tn.city?1500:2400)*Q.house*(Tn.name==='Zürich'?2.2:Tn.city?1.3:1));const ang=rnd()*Math.PI;
    for(let i=0;i<n;i++){const rr=Math.sqrt(rnd())*Tn.r*1.0,a=rnd()*Math.PI*2,x=Tn.x+Math.cos(a)*rr,z=Tn.z+Math.sin(a)*rr;
      if(!okSpot(x,z)||sample(TW,x,z)<0.06)continue;
      if(Tn.city&&rr<Tn.r*0.38&&rnd()<0.22)towers.push({x,z,a:ang+(rnd()<0.5?Math.PI/2:0),w:16+rnd()*20,d:18+rnd()*26,h:12+rnd()*rnd()*(Tn.name==='Zürich'?60:35)});
      else{const hy=S.heightAt(x,z),ch=hy>820&&rnd()<Math.min(0.85,(hy-820)/300);houses.push({x,z,a:ang+(rnd()<0.3?Math.PI/2:0),w:8+rnd()*9,d:10+rnd()*10,h:ch?5+rnd()*3:5+rnd()*6,ch});}}
    // Kirche(n): Schiff mit Satteldach, Turm mit Spitzhelm – die Wahrzeichen jedes Dorfs
    const nc=Tn.name==='Zürich'?6:Tn.city?3:1;
    for(let c=0;c<nc;c++){let x=Tn.x,z=Tn.z;for(let t=0;t<14;t++){const rr=(c?0.25+rnd()*0.4:rnd()*0.12)*Tn.r,a=rnd()*6.283;x=Tn.x+Math.cos(a)*rr;z=Tn.z+Math.sin(a)*rr;if(okSpot(x,z))break;}
      if(!okSpot(x,z))continue;const a=rnd()*Math.PI,big=Tn.city?1.35:1,w=(10+rnd()*3)*big,d=(22+rnd()*8)*big,th=(24+rnd()*10)*big*(Tn.name==='Zürich'?1.4:1),tw=5.5*big;
      houses.push({x,z,a,w,d,h:9*big,wc:0xf1eee6,rc:rnd()<0.5?0x7a3426:0x4b4b50});
      const tx=x+Math.sin(a)*(d/2+tw*0.4),tz=z+Math.cos(a)*(d/2+tw*0.4);churches.push({x:tx,z:tz,a,tw,th,sp:tw*(2+rnd()*0.8),sc:[0x5c7a66,0x3e3f44,0x7a3426,0x5c7a66][(rnd()*4)|0]});}
  }
  for(let i=0,NF=Math.round(Q.farms*Math.min(4,Math.pow(WORLD/88000,2)));i<NF;i++){const x=(rnd()-0.5)*(WORLD-8000),z=(rnd()-0.5)*(WORLD-8000);const h=S.heightAt(x,z);if(h>1400||!okSpot(x,z)||isForest(x,z,0)||sample(TW,x,z)>0.02)continue;
    const a=rnd()*Math.PI;houses.push({x,z,a,w:11,d:15,h:7});houses.push({x:x+Math.cos(a)*24,z:z+Math.sin(a)*24,a,w:15,d:26,h:8});}
  const wallG=new THREE.BoxGeometry(1,1,1);wallG.translate(0,0.5,0);
  const roofG=new THREE.BufferGeometry();{const v=[-0.55,0,-0.55, 0.55,0,-0.55, 0,0.5,-0.55, -0.55,0,0.55, 0.55,0,0.55, 0,0.5,0.55];
    const idx=[0,2,1, 3,4,5, 0,3,5, 0,5,2, 1,2,5, 1,5,4, 0,1,4, 0,4,3];roofG.setAttribute('position',new THREE.Float32BufferAttribute(v,3));roofG.setIndex(idx);}
  const roofGeo=roofG.toNonIndexed();roofGeo.computeVertexNormals();
  // Häuser in Kartenzellen (je eine Instanz-Gruppe), damit weit entfernte Zellen gar nicht erst gezeichnet werden
  const HC=Math.max(1,Math.round(WORLD/21000)),hcOf=(x,z)=>Math.min(HC-1,Math.max(0,Math.floor((z+HALF)/WORLD*HC)))*HC+Math.min(HC-1,Math.max(0,Math.floor((x+HALF)/WORLD*HC)));
  const cellH=Array.from({length:HC*HC},()=>({h:[],t:[]}));houses.forEach((hs,i)=>cellH[hcOf(hs.x,hs.z)].h.push(i));towers.forEach((t,k)=>cellH[hcOf(t.x,t.z)].t.push(k));
  const wallMat=distFade(windowShader(new THREE.MeshStandardMaterial({roughness:0.9}))),roofMat=distFade(winterRoofs(new THREE.MeshStandardMaterial({roughness:0.8,side:THREE.DoubleSide}),'genRoof'));/* 15.20: ferne Dörfer abtönen */
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),p=new THREE.Vector3(),col=new THREE.Color(),UP=new THREE.Vector3(0,1,0);
  const WALLS=[0xe9e2d4,0xf2ece0,0xd9cdb6,0xe6dccb,0xcfc6b8,0xf4f1ea,0xefe1b8,0xead2c4,0xdfe5e0,0xf6f4ee],ROOFS=[0x8c3b2a,0x7a3426,0x5a4a44,0x9a4a32,0x4b4b50,0x6e3a2c,0x8a4b35];
  const CHW=[0x9a6a42,0x8a5c38,0xa8784c,0x7e5634],CHR=[0x6b6660,0x5d5853,0x76706a,0x7a3c2c];
  const lightsPos=[],HCELLS=[],wallMs=[],roofMs=[];
  houses.forEach((hs,i)=>{if(i%2===0)lightsPos.push(hs.x+3,S.heightAt(hs.x,hs.z)+2.4,hs.z+3);});
  cellH.forEach((c,ci)=>{if(!c.h.length&&!c.t.length)return;
    const wallM=new THREE.InstancedMesh(wallG,wallMat,c.h.length+c.t.length),roofM=new THREE.InstancedMesh(roofGeo,roofMat,Math.max(1,c.h.length));roofM.count=c.h.length;
    c.h.forEach((i,n)=>{const hs=houses[i],y=S.heightAt(hs.x,hs.z)-0.6;q.setFromAxisAngle(UP,hs.a);
      m4.compose(p.set(hs.x,y,hs.z),q,sc.set(hs.w,hs.h+0.6,hs.d));wallM.setMatrixAt(n,m4);wallM.setColorAt(n,col.set(hs.wc??(hs.ch?CHW[i%4]:WALLS[(i*7)%WALLS.length])));
      m4.compose(p.set(hs.x,y+hs.h+0.6,hs.z),q,sc.set(hs.w*(hs.ch?1.12:1),hs.w*(hs.ch?0.5:hs.wc?1.0:0.9),hs.d*(hs.ch?1.1:1)));roofM.setMatrixAt(n,m4);roofM.setColorAt(n,col.set(hs.rc??(hs.ch?CHR[(i*3)%4]:ROOFS[(i*13)%ROOFS.length])));});
    c.t.forEach((k,m)=>{const t=towers[k],n=c.h.length+m,y=S.heightAt(t.x,t.z)-1;q.setFromAxisAngle(UP,t.a);m4.compose(p.set(t.x,y,t.z),q,sc.set(t.w,t.h,t.d));wallM.setMatrixAt(n,m4);
      wallM.setColorAt(n,col.setHSL(0.07+((k*13)%5)/100,0.12,0.45+((k*37)%25)/100));for(let f=6;f<t.h;f+=9)lightsPos.push(t.x+t.w*0.5,y+f,t.z);});
    wallM.castShadow=true;wallM.computeBoundingSphere();roofM.computeBoundingSphere();scene.add(wallM,roofM);wallMs.push(wallM);roofMs.push(roofM);
    const cx=-HALF+((ci%HC)+0.5)*WORLD/HC,cz=-HALF+(Math.floor(ci/HC)+0.5)*WORLD/HC;HCELLS.push({cx,cz,hw:WORLD/HC/2,ms:[wallM,roofM]});});
  if(churches.length){const spG=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4).translate(0,0.5,0);
    const twM=new THREE.InstancedMesh(wallG,new THREE.MeshStandardMaterial({roughness:0.85}),churches.length),spM=new THREE.InstancedMesh(spG,new THREE.MeshStandardMaterial({roughness:0.6,metalness:0.2}),churches.length);
    churches.forEach((c,n)=>{const y=S.heightAt(c.x,c.z)-0.8;q.setFromAxisAngle(UP,c.a);m4.compose(p.set(c.x,y,c.z),q,sc.set(c.tw,c.th+0.8,c.tw));twM.setMatrixAt(n,m4);twM.setColorAt(n,col.set(0xeeebe3));
      m4.compose(p.set(c.x,y+c.th+0.8,c.z),q,sc.set(c.tw*1.04,c.sp,c.tw*1.04));spM.setMatrixAt(n,m4);spM.setColorAt(n,col.set(c.sc));lightsPos.push(c.x,y+c.th*0.7,c.z);});
    twM.castShadow=spM.castShadow=true;twM.computeBoundingSphere();spM.computeBoundingSphere();scene.add(twM,spM);wallMs.push(twM);roofMs.push(spM);W.churches=churches;}
  // Zellen weiter als ~30 km ausblenden (Häuser wären dort kleiner als ein Pixel)
  W.updateHouses=(cp)=>{for(const c of HCELLS){const dx=Math.max(0,Math.abs(cp.x-c.cx)-c.hw),dz=Math.max(0,Math.abs(cp.z-c.cz)-c.hw),v=Math.hypot(dx,dz)<30000+Math.max(0,cp.y-1500)*4;for(const m of c.ms)m.visible=v;}};
  for(const R of ROADS){for(let i=0;i<R.pts.length-1;i++){const [x0,z0]=R.pts[i],[x1,z1]=R.pts[i+1];const n=Math.floor(Math.hypot(x1-x0,z1-z0)/100);
    for(let k=0;k<n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;if(S.isLake(x,z))continue;if(sample(TW,x,z)>0.02||rnd()<0.05)lightsPos.push(x,S.heightAt(x,z)+7,z);}}}
  // Echte Gebäude (swissBUILDINGS3D) in Zürich, Genf, Basel, Bern, Lugano, St. Gallen, Zofingen/Strengelbach
  let real=null;if(RC){progress(0.66,'Echte Gebäude werden aufgebaut');await tick();try{real=buildRealCity(scene,RC,S,lightsPos);W.realCount=real.count;}catch(e){console.warn('Echte Gebäude:',e);}}
  // Echte Gebäude (OpenStreetMap) überall sonst in der Schweiz: blockweise rund um die Kamera
  const S0=toXZ(46.52,8.36),S1=toXZ(46.52,9.28),SUED={x0:S0.x,x1:S1.x,z0:S0.z};/* Tessin und Misox */
  let osm=null;const mkOsm=(HD,L)=>{try{
    const apNear=(x0,z0,x1,z1)=>{for(const A of AIRPORTS){const r=A.len/2+4600;if(x1>A.x-r&&x0<A.x+r&&z1>A.z-r&&z0<A.z+r)return true;}
      for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)if(inReal(x0+(x1-x0)*i/4,z0+(z1-z0)*j/4))return true;return false;};
    // Flugplatz: ohne Grundrisse der Flughafenbauten (noch nicht gebaut) wie früher die ganze Fläche frei; danach nur Pisten-Streifen und eigene Bauten
    const apFootHit=(x,z,r)=>{const F=W.apFoot;for(let i=0;i<F.length;i+=4)if(x>F[i]-r-6&&x<F[i+2]+r+6&&z>F[i+1]-r-6&&z<F[i+3]+r+6)return true;return false;};
    const rwStrip=(x,z,r)=>{for(const A of AIRPORTS){const l=toLocal(A,x,z);if(Math.abs(l.across)<A.w/2+75+r&&Math.abs(l.along)<A.len/2+150+r)return true;}return false;};
    const apSkip=(x,z,r)=>{if(!airportNear(x,z,12+r))return false;if(!W.apFoot)return true;return rwStrip(x,z,r)||apFootHit(x,z,r);};
    osm=createHouses(scene,HD,{S,flug:(x,z,q=620)=>AIRPORTS.some(A=>{if(A.small&&A.len<900)return false;const l=toLocal(A,x,z);return Math.abs(l.across)<q&&Math.abs(l.along)<A.len/2+150;}),sued:(x,z)=>x>SUED.x0&&x<SUED.x1&&z>SUED.z0,wet:W.wetAt,radius:Q.houseR,near:apNear,skip:(x,z,r)=>inReal(x,z)||apSkip(x,z,r)||inOsmHall(x,z,4)||luzernFrei(x,z,r),
      obstacle:(x0,z0,x1,z1,top)=>!!rwObstacle(x0,z0,x1,z1,top,true)||inMauer((x0+x1)/2,(z0+z1)/2)});
    osm.lights(L,LOWMEM?40:10,(x,z)=>inReal(x,z)||!!airportNear(x,z,0));W.osmHouses=osm;}catch(e){console.warn('Gebäude (OSM):',e);}};if(HD)mkOsm(HD,lightsPos);
  // nach dem Start: zuerst die Häuser der ganzen Schweiz (bauen sich um die Kamera selbst auf), dann die Stadtgebäude in kleinen Schritten. Rückgabe: Nachtlichter
  W.late=!ST?null:async()=>{const L=[],fr=()=>new Promise(r=>{let d=false;const f=()=>{if(!d){d=true;r();}};requestAnimationFrame(f);setTimeout(f,120);});if(STUFE>1){W.realCount=0;return L;}dataStart(true);
    try{const D=await loadHouses();await fr();HD=D;W.treesDirty();/* 15.45: Bäume weichen den Häusern aus – neu setzen, sobald die Häuser da sind */mkOsm(D,L);if(LOWMEM){/* 17.29: am Handy bleiben nur die Häuser im Umkreis von 30 km im Speicher (36 → rund 5 MB); beim Weiterfliegen werden sie nachgeladen */if(W.lastCam)houseRegionNah(D,W.lastCam.x,W.lastCam.z);W.hausNach=(x,z)=>houseRegion(D,x,z);}if(osm&&W.lastCam)osm.update(W.lastCam,false);}catch(e){console.warn('Gebäude (OSM) nicht geladen:',e.message);}
    if(LOWMEM){W.realCount=0;return L;}
    try{const D=await loadRealCity(),api={};await fr();const g=realCityJob(scene,D,S,L,api);let r;for(;;){const t=performance.now();do r=g.next();while(!r.done&&performance.now()-t<5);if(api.update&&!real)real=api;if(r.done)break;await fr();}
      real=r.value;W.realCount=real.count;W.heavy.push(...real.meshes);}catch(e){console.warn('Echte Gebäude nicht geladen:',e.message);}
    return L;};
  W.grund=(...q)=>real&&real.grund?real.grund(...q):[];W.hitHaus=(x,z,y,r)=>!!(osm&&osm.hit(x,z,y,r));
  W.hitBuilding=(x,z,y,r)=>(osm&&osm.hit(x,z,y,r))||(real&&real.hit&&real.hit(x,z,y,r))||(W.extras&&W.extras.ships&&W.extras.ships.hit(x,z,y,r))||null;
  let lines=null;if(LD){try{lines=createLines(scene,LD,{S,radius:Math.max(4000,Math.min(9000,(Q.houseR||6000)*1.4)),photo:(x,z)=>inOrtho(x,z,-150)&&!airportNear(x,z,0),skip:(x,z)=>S.isLake(x,z)||!!airportNear(x,z,0),see:(x,z)=>S.isLake(x,z)&&!airportNear(x,z,0),
    // Stromleitungen am Flugplatz (Piste, Vorfeld, An- und Abflugbereich) weglassen – sie standen den Flugzeugen im Weg
    noPower:(x,z)=>{const A=airportNear(x,z,350);if(A)return true;for(const B of FLATS){const l=toLocal(B,x,z);if(Math.abs(l.across)<B.flatW+250&&Math.abs(l.along)<B.flatL+1500)return true;}return false;}});W.osmLines=lines;}catch(e){console.warn('Linien (OSM):',e);}}
  W.hitWire=(px,py,pz,qx,qy,qz,r)=>!!(lines&&lines.hit(px,py,pz,qx,qy,qz,r));W.lineT=0;W.lineNight=0;
  {const uh=W.updateHouses;W.updateHouses=(cp,force)=>{uh(cp);W.lastCam=cp;if(W.hausNach&&HD&&HD.mitte&&!HD.laedt){const w=Math.hypot(cp.x-HD.mitte[0],cp.z-HD.mitte[1]);if(w>15000&&!(HD.wart>performance.now()))W.hausNach(cp.x,cp.z).then(()=>{if(w>24000)W.treesDirty();});}if(real)real.update(cp);if(osm){try{osm.update(cp,force);}catch(e){console.warn('Gebäude (OSM) abgeschaltet:',e);osm=null;}}
    if(lines){try{lines.update(cp,force,W.lineT,W.lineNight);}catch(e){console.warn('Linien (OSM) abgeschaltet:',e);lines=null;}}};}
  W.cityLights=lightsPos;

  // ---------- Bäume (dynamisch um die Kamera) ----------
  const NI=g=>{const n=g.index?g.toNonIndexed():g;n.deleteAttribute('uv');return n;};
  // 15.21 (Arbeitsliste 19): Nadelbaum schlanker in drei Etagen, Laubbaum aus mehreren unregelmässigen Kronenteilen statt einer Kugel;
  // Helligkeit je Ecke (Krone unten dunkler, oben heller, Stamm braun-dunkel) – die Instanzfarbe bleibt die Grundfarbe
  const shade=(g,f)=>{const P=g.attributes.position,C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const v=f(P.getX(i),P.getY(i),P.getZ(i));C[i*3]=v[0];C[i*3+1]=v[1];C[i*3+2]=v[2];}g.setAttribute('color',new THREE.BufferAttribute(C,3));return g;};
  const crown=(y0,y1)=>(x,y)=>{const t=Math.min(1,Math.max(0,(y-y0)/(y1-y0))),k=0.62+0.48*t;return [k,k,k];},bark=()=>[0.42,0.3,0.24];
  const con=mergeGeometries([shade(NI(new THREE.ConeGeometry(2.3,6.2,8,1,true).translate(0,5.4,0)),crown(2,14)),shade(NI(new THREE.ConeGeometry(1.75,5.2,8,1,true).translate(0,8.6,0)),crown(2,14)),
    shade(NI(new THREE.ConeGeometry(1.1,4.2,7,1,true).translate(0,11.6,0)),crown(2,14)),shade(NI(new THREE.CylinderGeometry(0.2,0.3,3,5,1,true).translate(0,1.5,0)),bark)]);
  // 17.2 (Punkt 90): runde Normalen (Kugel statt Facetten) – zusammen mit dem Blattrauschen im Shader sieht die Krone auch auf 100–400 m nach Laub aus
  const lobe=(r,x,y,z,sy,rot)=>{const g=NI(new THREE.IcosahedronGeometry(r,0).rotateY(rot).scale(1,sy,1).translate(x,y,z)),P=g.attributes.position,N=g.attributes.normal,v=new THREE.Vector3(),w=new THREE.Vector3();for(let i=0;i<P.count;i++){v.set(P.getX(i)-x,(P.getY(i)-y)/sy,P.getZ(i)-z).normalize();w.fromBufferAttribute(N,i).lerp(v,.8).normalize();N.setXYZ(i,w.x,w.y,w.z);}return g;};
  const dec=mergeGeometries([shade(lobe(3.2,0,5.8,0,0.8,0),crown(3,9.5)),shade(lobe(2.6,1.7,6.9,0.7,0.85,0.7),crown(3,9.5)),shade(lobe(2.4,-1.5,6.6,-1.1,0.8,1.9),crown(3,9.5)),
    shade(NI(new THREE.CylinderGeometry(0.26,0.38,3.6,5,1,true).translate(0,1.8,0)),bark)]);
  const tmatT=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
  // 15.26 (28v): Detail nach Entfernung je Baum: uNr = Umkreis (m) um die Kamera uTc mit vollen Bäumen; das ferne Netz blendet dort aus, das nahe ausserhalb
  const uTr=W.uTr={value:1},uTc={value:new THREE.Vector2()},uNr={value:450},uCn={value:0};const tmatN=tmatT.clone();
  const treeSh=near=>sh=>{Object.assign(sh.uniforms,{uWin:W.uWin,uTr,uTc,uNr,uCn});sh.uniforms.orMo=ORU.orMo;sh.vertexShader='uniform vec4 orMo;uniform float uTr,uNr,uCn;uniform vec2 uTc;varying vec2 vSn;varying vec4 vLp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLp=vec4(position*vec3(1.0,1.15,1.0)+vec3(fract(instanceMatrix[3].x*0.137)*31.0,fract(instanceMatrix[3].z*0.171)*17.0,0.0),step(3.05,position.y));vSn=vec2(smoothstep(-0.25,0.95,normal.y),smoothstep(700.0,1500.0,instanceMatrix[3].y))*smoothstep(orMo.x-80.0,orMo.x+120.0,instanceMatrix[3].y);transformed*=uTr*'+(near?'smoothstep(uCn-14.0,uCn,distance(instanceMatrix[3].xz,uTc)+0.01)*step(distance(instanceMatrix[3].xz,uTc),uNr);':'step(uNr,distance(instanceMatrix[3].xz,uTc));'));sh.fragmentShader='uniform float uWin;varying vec2 vSn;varying vec4 vLp;\nvec3 bH(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}\nvec4 bLaub(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.0,s=0.0;vec3 g=vec3(0.0);for(int k=0;k<8;k++){vec3 o=vec3(float(k&1),float((k>>1)&1),float((k>>2)&1)),h=bH(i+o),r=o+h*0.7-0.35-f;float q=dot(r,r);if(q<d){d=q;g=-r;s=h.x;}}return vec4(g,s);}\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n{float bw=length(fwidth(vLp.xyz));bK=(1.0-smoothstep(0.35,1.1,bw))*vLp.w;if(bK>0.01){bL=bLaub(vLp.xyz*1.35);vec3 bn=(viewMatrix*vec4(bL.xyz,0.0)).xyz;float fr=abs(dot(normalize(vViewPosition),normal));if(fr<0.36*bK*bL.w+0.10*bK)discard;normal=normalize(normal+bn*1.5*bK);diffuseColor.rgb*=mix(1.0,0.60+0.80*bL.w,bK*0.75);}}').replace('void main() {','float bK=0.0;vec4 bL=vec4(0.0);\nvoid main() {').replace('#include <color_fragment>','#include <color_fragment>\n if(uWin>0.5&&vColor.r>vColor.g*1.03){/* 17.35: kahle Laubbäume sind durchsichtig – Geäst statt dunkler Kugeln */if(vLp.w>0.5){float bc=0.34*exp2(max(0.0,ceil(log2(max(1e-4,length(fwidth(vLp.xyz))*2.2)))));vec3 bz=bH(floor(vLp.xyz/vec3(bc,bc*1.9,bc))+7.0);if(bz.x<0.55)discard;diffuseColor.rgb=diffuseColor.rgb*0.55+vec3(0.100,0.100,0.088)*(0.6+0.8*bz.y);}}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.80,0.84,0.89),uWin*min(0.86,vSn.x*(0.42+0.42*vSn.y)+0.03+0.10*vSn.y));/* 15.45: Schnee liegt oben auf den Ästen, unten bleibt der Baum dunkel – vorher alles gleichmässig halb weiss (cremefarben) */');};
  // 15.36 (Punkt 19): Hangneigung je Baum in zwei freien Feldern der Instanzmatrix (Zeile 4): der Baum wird wie der Hang beleuchtet, auf dem er steht –
  // vorher leuchteten die Kronen auf Schattenhängen hell vor fast schwarzem Boden
  const slopeSh=(f,sk=0.62)=>sh=>{f(sh);sh.vertexShader=sh.vertexShader.replace('void main() {','mat4 imF;vec2 tSl;void loadIM(){imF=instanceMatrix;tSl=vec2(imF[0][3],imF[1][3]);vec2 ab=vec2(imF[2][3],imF[3][3]);imF[0][3]=0.0;imF[1][3]=0.0;imF[2][3]=0.0;imF[3][3]=1.0;/* 17.4: das ferne Gelände ist gröber und liegt an Graten tiefer – der Baum sinkt mit, statt zu schweben */float bd=distance(uTc,imF[3].xz);imF[3].y-=mix(ab.x*smoothstep(960.0,1700.0,bd),max(ab.x,ab.y),smoothstep(1900.0,3300.0,bd))+1.5*smoothstep(1600.0,2800.0,bd);}\n#define instanceMatrix imF\nvoid main() {loadIM();')
    .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n transformedNormal=normalize(mix(normalize(transformedNormal),normalize((viewMatrix*vec4(tSl.x,sqrt(max(0.05,1.0-dot(tSl,tSl))),tSl.y,0.0)).xyz),'+sk.toFixed(2)+'));');};
  tmatT.onBeforeCompile=slopeSh(treeSh(false));tmatT.customProgramCacheKey=()=>'baum-fern';tmatN.onBeforeCompile=slopeSh(treeSh(true));tmatN.customProgramCacheKey=()=>'baum-nah';
  // 15.25 (28o): vereinfachte Bäume für den Blick von oben (ab ~500 m über Grund: 10 bzw. 20 statt 56–70 Dreiecke); über 2600 m ganz weg
  const conL=shade(NI(new THREE.ConeGeometry(2.1,12,5,1,true).translate(0,8,0)),crown(2,14)),decL=shade(lobe(3.9,0,6.4,0,0.95,0.4),crown(2.5,9.5));
  // 15.26 (28v): Bäume in festen 900-m-Kacheln. Es entsteht immer nur die nächste fehlende Kachel (vorher alles neu, sobald man 1 km flog), was nicht im Bild
  // liegt, entfällt; ferne Kacheln zeigen einfache Formen und nur einen Teil der Bäume (der Waldboden darunter ist schon dunkel). Volle Bäume nur im Umkreis uNr.
  const SP=Q.treeSpacing,RAD=Q.treeRadius,TC=900,TG=new THREE.Group(),TKA=new Map();TG.name='baeume';scene.add(TG);
  const NCAP=Math.ceil(Math.PI*680*680/SP/SP*1.1),NEAR=[con,dec].map(g=>{const t=new THREE.InstancedMesh(g,tmatN,NCAP);t.count=0;t.userData.noAO=1;t.frustumCulled=false;t.setColorAt(0,col.set(0x335522));t.instanceMatrix.setUsage(THREE.DynamicDrawUsage);t.instanceColor.setUsage(THREE.DynamicDrawUsage);TG.add(t);return t;});
  // 16.26 (Punkt 27): ganz nah Bäume mit Zweigen und Blättern (baeume.js), je nach Grafikstufe bis 260 m
  MSCHNEE.uWin=W.uWin;MSCHNEE.orMo=ORU.orMo;
  const KR=Q.treeCards||0,KU={uWin:W.uWin,uCn,orMo:ORU.orMo};let KB=null;if(KR){try{const B=nahBaeume(uTr,uTc,KU),kc=Math.ceil(Math.PI*(KR+70)*(KR+70)/SP/SP*1.1);KB=B.geo.map((g,k)=>{const mt=B.mat[k],sh=mt.userData.sh;mt.onBeforeCompile=slopeSh(sh,0.30);mt.customProgramCacheKey=()=>'baum-karte'+k;const t=new THREE.InstancedMesh(g,mt,kc);t.count=0;t.userData.noAO=1;t.frustumCulled=false;t.setColorAt(0,col.set(0x335522));t.instanceMatrix.setUsage(THREE.DynamicDrawUsage);t.instanceColor.setUsage(THREE.DynamicDrawUsage);
      if(Q.shadows){t.castShadow=true;t.customDepthMaterial=B.tiefe[k];B.tiefe[k].onBeforeCompile=slopeSh(B.tiefe[k].userData.sh,0);}TG.add(t);return t;});}catch(e){console.warn('Nahe Bäume abgeschaltet:',e);KB=null;}}
  W.heavy=[TG,...wallMs,...roofMs,...(real?real.meshes:[])];W.blockers=[...wallMs,...roofMs];
  let gen=null,treeVer=0,nearDirty=true;const nearC=new THREE.Vector2(1e9,1e9),kartC=new THREE.Vector2(1e9,1e9);
  const rwFree=(x,z)=>!rwObstacle(x-6,z-6,x+6,z+6,S.heightAt(x,z)+30,true);// echte Bäume: wie echte Gebäude nur in der kurzen Schneise weg
  // 15.27 (28y): keine erfundenen Bäume mehr (Obstgärten, Einzelbäume, Gärten). Mit Luftbild entscheidet die Baumkrone im Bild, sonst die Walddaten;
  // je Rasterfeld bis zu drei Stellen versuchen, damit auch Hecken und Baumreihen getroffen werden
  let PH=false;// steht der Baum auf einem Luftbild? dann dunkler, passend zu den Kronen im Bild
  function crownKind(x,z){PH=true;const inC=CHM&&inCH(x,z);
    if(inOrtho(x,z,-150)){const c=orthoTree(x,z);if(c<0)return inC?lfi(x,z):0;return judge(c,x,z,inC,true);}
    const s=streamCrown(x,z);if(s>=0)return judge(s&7,x,z,inC,s<16);
    PH=false;return inC?lfi(x,z):isForest(x,z,0);}
  const lfi=(x,z)=>forestFrac(x,z)>0.5?10+forestKind(x,z):0;
  // Bild und Walddaten zusammen: im Wald steht ein Baum, ausser das Bild ist dort offen (Weg, Lichtung); ausserhalb nur bei klarer Krone im feinen Bild
  const judge=(c,x,z,inC,fine)=>{const t=c&3,w=inC?forestFrac(x,z):t?0.5:0;if(c&4)return 0;if(w>0.55)return 10+(t===2?1:forestKind(x,z));if(!t||!fine&&w<0.25)return 0;return t===2?11:13;};
  function treeAt(i,j,out,free){for(let a=0;a<3;a++){const x=(i+hash2(i+a*31,j*3+1))*SP,z=(j+hash2(i*5+2,j+a*17))*SP;if(Math.abs(x)>HALF||Math.abs(z)>HALF)return;
    if(!free(x,z))continue;const t=crownKind(x,z);if(!t)continue;if(militaerFrei(x,z)||W.gletscher(x,z)||S.isLake(x,z)||W.wetAt(x,z)/* 15.45: auch Flüsse – in Aare und Inn standen Bäume im Wasser */||airportNear(x,z,30)||W.standFrei&&W.standFrei(x,z)/* 17.35 */||!rwFree(x,z)||inOsmHall(x,z,8)||inOrtho(x,z,-150)&&rwNear(x,z,180))return;
    if(Math.hypot(S.heightAt(x+12,z)-S.heightAt(x-12,z),S.heightAt(x,z+12)-S.heightAt(x,z-12))>30)return;// Felswand (steiler als ~51°): kein Baum
    const hv=hash2(i+11,j-7),pc=t===2?0.85:t===1?0.35:t===11?0.93:t===12?0.5:0.08,wald=t<10||forestFrac(x,z)>0.4;
    const yb=S.heightAt(x,z)-0.3;if(yb>1700&&yb>baumGrenze(x,z)+hash2(i*7+1,j*3+2)*110)return;/* 17.2: über rund 1400 m keine Laubbäume mehr */out[hv<pc||yb>1200+hash2(i*3+1,j+5)*330?0:1].push([x,yb,z,(wald?0.8:0.6)+hash2(i-3,j+9)*(wald?0.65:0.45),hv,hash2(i*7+3,j*5-9),(PH?0.68:1)*(wald?0.62:0.8)/* Kronen im Ton des Waldbodens */,wald]);return;}}
  const LGRUEN=new THREE.Color(0.16,0.27,0.10),LE=toXZ(46.50,9.90),LW=toXZ(46.15,7.70),LT=toXZ(46.42,8.75);W.laerche=0;[[LE,52000,38000],[LW,62000,26000],[LT,30000,30000]].forEach(([P,rx,rz],i)=>ORU.orLa.value[i].set(P.x,P.z,1/rx,1/rz));
  const laerchen=(x,y,z)=>{const f=(P,rx,rz)=>Math.max(0,1-Math.hypot((x-P.x)/rx,(z-P.z)/rz));return Math.min(.78,1.5*Math.max(f(LE,52000,38000),f(LW,62000,26000),f(LT,30000,30000)*.8))*Math.min(1,(y-1250)/350);};
  // 17.3: Baumgrenze – Voralpen rund 1850 m, Wallis, Tessin und Engadin bis 2300 m. Vorher standen einzelne Tannen auf Viertausendern (Schatten im Bild als Krone gelesen)
  const baumGrenze=(x,z)=>{const f=(P,rx,rz)=>Math.max(0,1-Math.hypot((x-P.x)/rx,(z-P.z)/rz));return 1840+430*Math.min(1,1.9*Math.max(f(LE,60000,45000),f(LW,70000,34000),f(LT,36000,36000)));};
  const treeCol=(k,hv,a)=>{const sea=W.season;
    // 17.2: Lärchen – im Engadin, Wallis und Tessin oberhalb von 1300 m steht zwischen den Fichten viel Lärche: im Oktober golden, im Winter kahl
    if(k===0&&a&&a[1]>1250&&W.laerche>0){const g=laerchen(a[0],a[1],a[2]);if((hv*13.7)%1<g){const q=(hv*5.3)%1;if(W.laerche>1.5)return col.setRGB(0.20+q*0.04,0.155+q*0.03,0.115);return col.setRGB(0.70+q*0.12,0.46+q*0.12,0.06+q*0.03).lerp(LGRUEN,Math.max(0,1-W.laerche));}}
    if(k===0){col.setRGB(0.12+hv*0.05,0.2+hv*0.07,0.11);if(sea==='spring')col.setRGB(0.13+hv*0.05,0.23+hv*0.07,0.11);}
    else if(sea==='autumn'){const q=(hv*7.31)%1;if(q<0.3)col.setRGB(0.62,0.22+q*0.3,0.06);else if(q<0.62)col.setRGB(0.70,0.52,0.10);else if(q<0.85)col.setRGB(0.48,0.32,0.12);else col.setRGB(0.22,0.30,0.10);}
    else if(sea==='winter')col.setRGB(0.135+hv*0.05,0.118+hv*0.042,0.108+hv*0.03);// kahle Laubbäume (Schnee kommt im Shader dazu)
    else if(sea==='spring'){const q=(hv*5.17)%1;if(q<(a&&a[7]?0.035:0.16))col.setRGB(0.86,0.84,0.80);else col.setRGB(0.24+hv*0.08,0.36+hv*0.08,0.10);}// Obstblüten
    else col.setRGB(0.115+hv*0.07,0.2+hv*0.08,0.075+hv*0.03);return col;};
  const dropCell=c=>{for(const m of c.ms){TG.remove(m);m.dispose();}};
  function* cellGen(ci,cj){const out=[[],[]],n0=Math.ceil(ci*TC/SP),n1=Math.ceil((ci+1)*TC/SP),m0=Math.ceil(cj*TC/SP),m1=Math.ceil((cj+1)*TC/SP),v=treeVer,free=yield* freeMap(LD,HD,ci*TC-SP,cj*TC-SP,TC+3*SP);yield;const str=Q.dorf===false?null:yield* freeMap(LD,null,ci*TC-SP,cj*TC-SP,TC+3*SP);/* nur Strassen und Bahnen, für dorf.js */yield;
    for(let j=m0;j<m1;j++){for(let i=n0;i<n1;i++)treeAt(i,j,out,free);yield;}
    const c={ci,cj,v,x:(ci+0.5)*TC,z:(cj+0.5)*TC,ms:[],str};
    for(let k=0;k<2;k++){const L=out[k],N=L.length;if(!N)continue;yield;L.sort((a,b)=>a[5]-b[5]);yield;// zufällige Reihenfolge: count kürzen dünnt gleichmässig aus
      const M=new THREE.InstancedMesh(k?decL:conL,tmatT,N);let y0=1e9,y1=-1e9;
      for(let n=0;n<N;n++){if(n%250===249)yield;const a=L[n],s2=a[3];q.setFromAxisAngle(UP,a[4]*6.28);const br=a[7]?1.28:1;/* im Wald breitere Kronen: geschlossenes Dach statt einzelner Kugeln */m4.compose(p.set(a[0],a[1],a[2]),q,sc.set(s2*br,s2*(0.85+a[4]*0.4),s2*br));{const gx=(S.heightAt(a[0]+20,a[2])-S.heightAt(a[0]-20,a[2]))/40,gz=(S.heightAt(a[0],a[2]+20)-S.heightAt(a[0],a[2]-20))/40,l=Math.hypot(gx,1,gz);m4.elements[3]=-gx/l;m4.elements[7]=-gz/l;const hb=HASF?S.heightAt(a[0],a[2]):0;m4.elements[11]=HASF?Math.max(0,hb-hGrob(a[0],a[2],2)):0;m4.elements[15]=HASF?Math.max(0,hb-hGrob(a[0],a[2],4)):0;}M.setMatrixAt(n,m4);M.setColorAt(n,treeCol(k,a[4],a).multiplyScalar(a[6]));y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);}
      M.userData={k,n:N,noAO:1};M.boundingSphere=new THREE.Sphere(new THREE.Vector3(c.x,(y0+y1)/2+8,c.z),Math.hypot(TC*0.72,(y1-y0)/2+22));c.ms.push(M);}
    for(const M of c.ms)TG.add(M);const key=ci*4096+cj,o=TKA.get(key);if(o)dropCell(o);TKA.set(key,c);nearDirty=true;}
  // nächste fehlende oder veraltete Kachel; was weit hinter dem Umkreis liegt, fliegt raus
  // neue Luftbild-Kachel: betroffene Baumkacheln neu, aber erst, wenn 1,5 s lang nichts mehr nachkommt
  onCrowns(t=>{const at=performance.now()+1500;for(const c of TKA.values())if(c.x+TC/2>t.x0&&c.x-TC/2<t.x1&&c.z+TC/2>t.z0&&c.z-TC/2<t.z1)c.alt=at;});
  function nextCell(cp){const tn=performance.now();let b=null,bd=1e9;const c0=Math.floor((cp.x-RAD)/TC),c1=Math.floor((cp.x+RAD)/TC),d0=Math.floor((cp.z-RAD)/TC),d1=Math.floor((cp.z+RAD)/TC);
    for(let i=c0;i<=c1;i++)for(let j=d0;j<=d1;j++){const d=Math.hypot((i+0.5)*TC-cp.x,(j+0.5)*TC-cp.z);if(d>RAD||d>=bd)continue;const c=TKA.get(i*4096+j);if(c&&c.v===treeVer&&!(c.alt&&tn>c.alt))continue;b=[i,j];bd=d;}return b;}
  function nearFill(cp){nearC.set(cp.x,cp.z);nearDirty=false;const n=[0,0],R2=640*640;
    for(const c of TKA.values()){if(Math.max(Math.abs(c.x-cp.x),Math.abs(c.z-cp.z))>TC/2+660)continue;
      for(const m of c.ms){const k=m.userData.k,A=m.instanceMatrix.array,C=m.instanceColor.array,T=NEAR[k],TA=T.instanceMatrix.array,TK=T.instanceColor.array;
        for(let i=0;i<m.userData.n&&n[k]<NCAP;i++){const dx=A[i*16+12]-cp.x,dz=A[i*16+14]-cp.z;if(dx*dx+dz*dz>R2)continue;const o=n[k]++;for(let e=0;e<16;e++)TA[o*16+e]=A[i*16+e];TK[o*3]=C[i*3];TK[o*3+1]=C[i*3+1];TK[o*3+2]=C[i*3+2];}}}
    NEAR.forEach((T,k)=>{T.count=n[k];for(const [a,w] of [[T.instanceMatrix,16],[T.instanceColor,3]]){a.clearUpdateRanges();a.addUpdateRange(0,Math.max(1,n[k])*w);a.needsUpdate=true;}});}
  function kartFill(cp){kartC.set(cp.x,cp.z);const R2=(KR+60)*(KR+60);KB.forEach((T,k)=>{const N=NEAR[k],A=N.instanceMatrix.array,C=N.instanceColor.array,TA=T.instanceMatrix.array,TK=T.instanceColor.array,cap=T.instanceMatrix.count;let n=0;
    for(let i=0;i<N.count&&n<cap;i++){const dx=A[i*16+12]-cp.x,dz=A[i*16+14]-cp.z;if(dx*dx+dz*dz>R2)continue;for(let e=0;e<16;e++)TA[n*16+e]=A[i*16+e];for(let e=0;e<3;e++)TK[n*3+e]=C[i*3+e];n++;}
    T.count=n;for(const [a,w] of [[T.instanceMatrix,16],[T.instanceColor,3]]){a.clearUpdateRanges();a.addUpdateRange(0,Math.max(1,n)*w);a.needsUpdate=true;}});}
  W.treeLod=(agl,cp)=>{if(cp&&agl<1500){/* 17.2: am Hang zählt der Abstand zum nächsten Gelände, nicht die Höhe über dem Talboden – sonst standen dort grobe Kugelbäume direkt neben dem Flugzeug */for(let i=0;i<16;i++){const r=i<8?90:200,a=i*Math.PI/4,g=S.heightAt(cp.x+Math.cos(a)*r,cp.z+Math.sin(a)*r);agl=Math.min(agl,Math.hypot(r*.8,Math.max(0,cp.y-g)));}}uTr.value=Math.max(0,Math.min(1,(2600-agl)/700));TG.visible=uTr.value>0.01;uNr.value=agl<430?Math.sqrt(450*450-agl*agl):0;if(!cp||!TG.visible)return;uTc.value.set(cp.x,cp.z);
    const nr=uNr.value>0;NEAR.forEach(t=>t.visible=nr&&t.count>0);if(nr&&(nearDirty||Math.hypot(cp.x-nearC.x,cp.z-nearC.y)>180)){nearFill(cp);NEAR.forEach(t=>t.visible=t.count>0);kartC.x=1e9;}
    if(KB){const kr=KR*Math.min(1,FERN.k),an=nr&&agl<kr*0.8;uCn.value=an?Math.sqrt(kr*kr-agl*agl):0;if(an&&Math.hypot(cp.x-kartC.x,cp.z-kartC.y)>50)kartFill(cp);KB.forEach(t=>t.visible=an&&t.count>0);KU.uZ.value=performance.now()/1000%3600;KU.uWd.value=0.35+Math.min(3,(W.windS||0)/7);KU.uKahl.value=W.season==='winter'?1:0;}
    for(const c of TKA.values()){const d=Math.hypot(Math.max(0,Math.abs(c.x-cp.x)-TC/2),Math.max(0,Math.abs(c.z-cp.z)-TC/2),agl),f=(d<700?1:d<1500?0.55:d<2400?0.38:0.25)*(d<700?0.5+0.5*FERN.k:FERN.k);for(const m of c.ms)m.count=Math.ceil(m.userData.n*f);}};
  // 16.28 (Punkt 34): Einzelheiten an den Häusern in der Nähe (Balkone, Dachvorsprünge, Gärten, Autos)
  const dachC=new THREE.Color(),DORF=createDorf(scene,S,{dach:H=>dachC.setRGB(H[12],H[13],H[14]).clone(),frei:(x,z,r)=>{const c=TKA.get(Math.floor(x/TC)*4096+Math.floor(z/TC));return !(c&&c.str&&!c.str(x,z))&&!osm.hit(x,z,S.heightAt(x,z)+0.5,r)&&!S.isLake(x,z)&&!W.wetAt(x,z)&&!airportNear(x,z,0);}});W.dorf=DORF;W.strasseBei=(x,z)=>{const c=TKA.get(Math.floor(x/TC)*4096+Math.floor(z/TC));return !!(c&&c.str&&!c.str(x,z));};
  W.dorfTick=(agl,cp)=>{if(Q.dorf===false)return;DORF.tick(cp,agl,osm&&osm.nah,LOWMEM?160:330*Math.min(1,FERN.k+0.25),osm?osm.count:0);};
  W.treesDirty=()=>{treeVer++;gen=null;};W.treeStat=()=>({liste:[...TKA.values()].map(c=>[c.ci,c.cj,...c.ms.map(m=>m.userData.n)]),kacheln:TKA.size,nah:NEAR.map(t=>t.count),karten:KB?KB.map(t=>t.count):0,uCn:uCn.value});
  W.updateTrees=(camPos,force)=>{W.updateTerrain(camPos,force);W.updateHouses(camPos,force);if(force)crownStep();else if(FB.left()>0.5)crownStep(()=>FB.left()>1);if(CHM)do waldWindow(camPos,inCH,force?null:()=>FB.left()>1);while(force&&!WDU.foBB.value.w);
    if(!force&&uTr.value<0.01)return;// hoch oben: keine Bäume nachladen
    if(force){gen=null;let b;while((b=nextCell(camPos)))for(const _ of cellGen(b[0],b[1]));}
    else for(const t0=performance.now();performance.now()-t0<2.2&&FB.left()>0;){if(gen){if(gen.next().done)gen=null;}else{const b=nextCell(camPos);if(!b)break;gen=cellGen(b[0],b[1]);}}
    for(const [k,c] of TKA)if(Math.hypot(c.x-camPos.x,c.z-camPos.z)>RAD+TC*0.8){dropCell(c);TKA.delete(k);}
  };
  progress(0.68,'Wälder werden gepflanzt');await tick();
  await tick();kompakt();if(LOWMEM)waldFrei();
  for(const t of NL?[clsTex]:[clsTex,lkTex])t.onUpdate=()=>{t.onUpdate=null;const d=t.image.data;t.image.data=null;frei(d);};/* liegt jetzt auf der Grafikkarte (75 MB) */
  W.LK=LK;W.extras=buildExtras(scene,S,Q,W,airportNear);
  W.setWinter=on=>W.setSeason(on?'winter':'summer');
  // Jahreszeit: Gelände/Luftbild (ORU.orSea), Bäume werden neu eingefärbt
  // 17.2 (Punkt 87): Das Jahr als Kurven statt vier fester Bilder. Je Monat (Mitte): Schneegrenze m, Schnee bis ins Tal, Herbst, Frühling, Winterruhe, Blumen, Stoppeln, Lärchen (1 = golden, 2 = kahl)
  const JAHR=[[520,1,0,0,1,0,0,2],[560,1,0,0,1,0,0,2],[1050,0,0,.15,.75,0,0,2],[1550,0,0,.75,.25,.45,0,0],[2050,0,0,1,0,1,0,0],[2550,0,0,.35,0,.75,0,0],[2900,0,0,0,0,.25,.45,0],[3050,0,0,0,0,0,1,0],[2950,0,.18,0,0,0,.7,.25],[2550,0,1,0,.05,0,.25,1],[1500,0,.6,0,.65,0,0,1.3],[720,1,0,0,1,0,0,2]];
  // ohne Datum (Missionen, Schnellwahl): die bisherigen vier Bilder
  const FEST={summer:[2750,0,0,0,0,0,0,0],spring:[1850,0,0,1,0,.6,0,0],autumn:[2600,0,1,0,0,0,0,1],winter:[120,1,0,0,0,0,0,2]};
  W.season='summer';W.tag=null;
  W.schneeBei=y=>W.uWin.value>0&&y>ORU.orMo.value.x+40;
  W.setSeason=(s,tag=null)=>{let J;if(tag!=null){const m=((tag/30.44-.5)%12+12)%12,i=Math.floor(m)%12,f=m-Math.floor(m),a=JAHR[i],b=JAHR[(i+1)%12];J=a.map((v,k)=>k===1?(f<.5?a[1]:b[1]):v+(b[k]-v)*f);const mo=Math.floor(((tag%365.25)/30.44)%12);s=J[1]?'winter':J[2]>.3?'autumn':J[3]>.3?'spring':'summer';void mo;}else{s=s||'summer';J=FEST[s]||FEST.summer;}
    ORU.orSea.value.set(J[0]<2700?1:0,J[2],J[3],J[7]);if(tag==null&&s!=='winter')ORU.orSea.value.x=0;ORU.orMo.value.set(J[0],J[4],J[5],J[6]);W.uWin.value=J[1];
    // Bergseen über 1450 m sind von Januar bis April zugefroren und verschneit
    const eis=tag!=null?(tag<112||tag>358?1:0):s==='winter'?1:0;W.eis.value.set(eis,tag!=null&&tag>85?1750:1450);
    const lk=J[7]>1.6?2:Math.round(J[7]*4)/4,neu=W.season!==s||W.laerche!==lk;W.tag=tag;if(neu){W.season=s;W.laerche=lk;W.treesDirty();}};
  return W;
}
