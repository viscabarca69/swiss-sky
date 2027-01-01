// Anflugplaner: Bahn vom Flugzeug bis zur Piste mit echten Kurvenradien, Höhenprofil und Sinkflug-Empfehlungen
import {fromLocal,toLocal,AIRPORTS} from './worldgen.js';
import {APT,wayPath} from './career.js';
import {schubFaktor,steigAnteil} from './flight.js';

const DEG=Math.PI/180,G=9.81;
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

// Pisten in der Nähe eines Kartenpunkts (für das Klick-Menü)
export function runwayAt(x,z,tol){let best=null,bd=Infinity;
  for(const A of AIRPORTS){const l=toLocal(A,x,z),ex=Math.max(0,Math.abs(l.along)-A.len/2),d=Math.hypot(ex,Math.max(0,Math.abs(l.across)-A.w/2));if(d<tol&&d<bd){bd=d;best=A;}}
  return best;}
// Anflugmöglichkeiten eines Flugplatzes: geländesichere Richtungen aus der Karriere-Tabelle, sonst beide Richtungen jeder Piste
export function approachOptions(icao){const out=[],seen=new Set();const T=APT[icao];
  if(T)for(const ap of T.app){const A=AIRPORTS.find(a=>a.id===ap[0]);if(!A)continue;const k=A.id+(ap[1]?'r':'f');if(seen.has(k))continue;seen.add(k);
    out.push({A,rev:ap[1],rwy:ap[1]?A.rwyB:A.rwyA,faf:ap[2][0],gs:ap[3]||0.0524,safe:true});}
  for(const A of AIRPORTS.filter(a=>a.icao===icao))for(const rev of [false,true]){const k=A.id+(rev?'r':'f');if(seen.has(k))continue;seen.add(k);
    out.push({A,rev,rwy:rev?A.rwyB:A.rwyA,faf:A.small?1800:A.len>3000?7000:4000,gs:A.small?0.06:0.0524,safe:!T});}
  return out;}

// Kürzeste Bahn mit Mindestradius R von (x0,z0,Kurs h0) nach (x1,z1,Kurs h1) – Dubins: Kurve·Gerade·Kurve oder drei Kurven.
// So kommt der Anflug immer genau auf der verlängerten Pistenachse und mit Pistenkurs an (vorher: bis 4 km daneben).
// Kurs h wie im Spiel: Richtung (sin h, cos h) in (x, z). Rückgabe: Punkte im Abstand ds (ohne Startpunkt).
const M2=a=>{a%=2*Math.PI;return a<0?a+2*Math.PI:a;};
export function dubins(x0,z0,h0,x1,z1,h1,R,ds){
  const t0=Math.PI/2-h0,t1=Math.PI/2-h1,dx=(x1-x0)/R,dy=(z1-z0)/R,d=Math.hypot(dx,dy),ph=Math.atan2(dy,dx),a=M2(t0-ph),b=M2(t1-ph);
  const sa=Math.sin(a),sb=Math.sin(b),ca=Math.cos(a),cb=Math.cos(b),cab=Math.cos(a-b),W=[];
  {const p2=2+d*d-2*cab+2*d*(sa-sb);if(p2>=0){const t1_=Math.atan2(cb-ca,d+sa-sb);W.push(['LSL',M2(-a+t1_),Math.sqrt(p2),M2(b-t1_)]);}}
  {const p2=2+d*d-2*cab+2*d*(sb-sa);if(p2>=0){const t1_=Math.atan2(ca-cb,d-sa+sb);W.push(['RSR',M2(a-t1_),Math.sqrt(p2),M2(-b+t1_)]);}}
  {const p2=-2+d*d+2*cab+2*d*(sa+sb);if(p2>=0){const p=Math.sqrt(p2),t2=Math.atan2(-ca-cb,d+sa+sb)-Math.atan2(-2,p);W.push(['LSR',M2(-a+t2),p,M2(-M2(b)+t2)]);}}
  {const p2=d*d-2+2*cab-2*d*(sa+sb);if(p2>=0){const p=Math.sqrt(p2),t2=Math.atan2(ca+cb,d-sa-sb)-Math.atan2(2,p);W.push(['RSL',M2(a-t2),p,M2(b-t2)]);}}
  {const tm=(6-d*d+2*cab+2*d*(sa-sb))/8;if(Math.abs(tm)<=1){const p=M2(2*Math.PI-Math.acos(tm)),t=M2(a-Math.atan2(ca-cb,d-sa+sb)+p/2);W.push(['RLR',t,p,M2(a-b-t+p)]);}}
  {const tm=(6-d*d+2*cab+2*d*(-sa+sb))/8;if(Math.abs(tm)<=1){const p=M2(2*Math.PI-Math.acos(tm)),t=M2(-a-Math.atan2(ca-cb,d+sa-sb)+p/2);W.push(['LRL',t,p,M2(M2(b)-a-t+p)]);}}
  if(!W.length)return null;W.sort((u,v)=>(u[1]+u[2]+u[3])-(v[1]+v[2]+v[3]));const [w,...L]=W[0];
  let X=x0,Y=z0,T=t0;const out=[];
  for(let k=0;k<3;k++){const ty=w[k],len=L[k]*R,n=Math.max(1,Math.ceil(len/ds));
    for(let i=1;i<=n;i++){const sl=len*i/n;let x,y;
      if(ty==='S'){x=X+Math.cos(T)*sl;y=Y+Math.sin(T)*sl;}
      else if(ty==='L'){x=X+R*(Math.sin(T+sl/R)-Math.sin(T));y=Y-R*(Math.cos(T+sl/R)-Math.cos(T));}
      else{x=X-R*(Math.sin(T-sl/R)-Math.sin(T));y=Y+R*(Math.cos(T-sl/R)-Math.cos(T));}
      out.push({x,z:y});}
    if(ty==='S'){X+=Math.cos(T)*len;Y+=Math.sin(T)*len;}
    else if(ty==='L'){X+=R*(Math.sin(T+len/R)-Math.sin(T));Y-=R*(Math.cos(T+len/R)-Math.cos(T));T+=len/R;}
    else{X-=R*(Math.sin(T-len/R)-Math.sin(T));Y+=R*(Math.cos(T-len/R)-Math.cos(T));T-=len/R;}}
  return out;}

// Bahn planen. F: Flugzustand, P: Flugzeugdaten, opt: Eintrag aus approachOptions
// Wie steil muss der Endanflug auf diese Piste sein? (gleiche Regel wie im Planer: Gleitpfad überall über dem Gelände)
// → {deg, D} mit dem flachsten möglichen Gleitwinkel; deg > 3.5 heisst: für Jets ein steiler Bergflugplatz-Anflug
export function finalSlope(A,rev,S,jet){const s=rev?-1:1,yTH=A.elev+15,at=d=>fromLocal(A,-s*(A.len/2+d),0);
  const ok=(D,g)=>{for(let d=600;d<=D;d+=100){const p=at(d);if(S.groundAt(p.x,p.z)+(d>D-300?60:25)>yTH+d*g)return false;}return true;};
  const D0=jet?6000:1800,Dmin=jet?1500:800;
  for(const g of [0.0524,0.06,0.07,0.085,0.1,0.12])for(let D=D0;D>=Dmin;D-=250)if(ok(D,g))return{deg:Math.atan(g)/Math.PI*180,D};
  return{deg:99,D:Dmin};}
// 15.25 (28q): Steigvermögen aus Schub, Masse und Widerstand bei 1,5·Vref in der Höhe y, mit Reserve – vorher fest 6,5 % bzw. 5 %, der L-320neo kann
// das Doppelte; aus Tälern galt darum jeder Grat als unüberwindbar und die Bahn wurde mitten durch den Berg gelegt
// 17.33: gleiche Schubformel wie im Flugmodell, beim Steigtempo des Autopiloten (1,4 bzw. 1,55·Vref), 20 % Reserve
export function climbGrad(F,P,y){if(!P.Tmax||P.heli)return 0.05;const rho=1.225*Math.exp(-y/8500),v=P.Vref*(P.prop?1.4:1.55)*Math.sqrt(1.225/rho),m=(F&&F.m)||P.mass,q=0.5*rho*v*v,CL=m*G/(q*P.S),CD=P.CD0+P.K*CL*CL;
  const T=(P.prop||P.fighter?1.22:1)*P.Tmax*schubFaktor(P,v,y)*(F&&(F.thrMul??1)<.9?Math.max(.05,F.thrMul):steigAnteil(P,y))*Math.pow(rho/1.225,0.75);return clamp((T/(m*G)-CD/CL)*0.8,0.008,P.fighter?0.35:0.105);}
export function planApproach(F,P,opt,S,fast){const TB=(fast?0.45:1)*(globalThis.__apprTB||1);// beim Neuberechnen im Flug halbe Rechenzeit (kein Ruckeln)
  const A=opt.A,s=opt.rev?-1:1,jet=!P.prop,t0=performance.now(),tLeft=()=>performance.now()-t0<450*TB;
  // steilstes Sinken: Jet mit Luftbremse 4,9°, schwere Propellermaschine 5,7°, leichte (Leerlauf, Klappen) 6,8°
  const GDX=P.fighter?0.14:jet?0.085:P.mass>8000?0.1:0.12,GDS=P.fighter?0.14:jet?0.112:GDX,SMX=P.fighter?0.14:jet?0.112:0.1;/* 15.23: nach dem Eindrehpunkt langsam mit Fahrwerk, Klappen und Luftbremse bis 6,4° (gemessen 6,2–9°) */
  const cx=s*A.sin,cz=-s*A.cos;// Landerichtung
  const TH=fromLocal(A,-s*A.len/2,0),yTH=A.elev+15;
  const at=d=>{const p=fromLocal(A,-s*(A.len/2+d),0);return{x:p.x,z:p.z};};
  const P0={x:F.pos.x,z:F.pos.z,y:F.pos.y};
  // Endanflug: Gleitpfad darf nirgends ins Gelände; sonst kürzer und steiler (bis 5,7° wie in Lugano oder Samedan)
  let Dfaf=opt.fafMin?opt.faf:Math.max(opt.faf,jet?6000:P.mass>8000?3500:1800),gs=opt.gs;
  const finOK=(D,g)=>{for(let d=600;d<=D;d+=100){const p=at(d);if(S.groundAt(p.x,p.z)+(d>D-300?60:25)>yTH+d*g)return false;}return true;};
  if(!finOK(Dfaf,gs)){let found=false;
    const Dmin=jet?1500:800,gmax=jet?[gs,0.07,0.085,0.1,0.11]:[gs,0.07,0.085,0.1,0.12];
    for(const g of gmax)for(let D=Dfaf;D>=Dmin&&!found;D-=100)if(finOK(D,g)){Dfaf=D;gs=g;found=true;}
    if(!found){Dfaf=Dmin;gs=gmax[gmax.length-1];}}
  const yF=yTH+Dfaf*gs;
  const FAF={...at(Dfaf),y:yF};
  const wv=F.wv||0,v0=(P.fighter?clamp(F.vel.length(),P.Vref*1.45,P.Vref*1.9):Math.max(F.vel.length(),P.Vref*1.45))+wv*0.4,vSlow=P.Vref*1.3+wv*0.6;
  // 17.34: Kreise und enge Kurven mit Wind und wirklichem Mindesttempo planen – im Sturm trug es den Föhn in Meiringen 500 m aus dem Kreis und in den Hang
  const n0=(P.flapCL||[0]).length-1,vMin=P.fighter||!P.Tmax?0:Math.sqrt(2*(F.m||P.mass)*G/(1.225*Math.exp(-(A.elev+600)/8500)*P.S*(P.CL0+P.flapCL[n0]+P.CLa*(P.alphaStall+(P.asF??-2))*DEG)))*1.25+wv*0.6;
  // Varianten wie ein Fluglehrer sie im Gebirge plant, der Reihe nach probiert – die erste sichere gewinnt:
  // normale Kurven bei Reisetempo, dann enge Kurven bei Anfluggeschwindigkeit; Eindrehpunkt nah (auf Gleitpfadhöhe) oder weit draussen (höher);
  // Basisteil links/rechts, Volte im Tal, schräger Zwischenanflug durch das Tal.
  const marg=jet?150:120;let best=null,tries=0;
  // Endanflug muss wirklich über die ganze Länge FAF→Schwelle geflogen werden (sonst kam die Bahn von der falschen Seite und hat IF/FAF übersprungen)
  const agl0=Math.max(25,P0.y-S.groundAt(P0.x,P0.z));/* 17.33: gleich nach dem Start ist man noch tief – der Mindestabstand wächst auf den ersten Kilometern mit */
  const judge=pl=>{let pre=1e9,fin=1e9;pl.pts.forEach((q,i)=>{const c=q.y-S.groundAt(q.x,q.z);if(i<pl.iFAF)pre=Math.min(pre,c+marg-Math.min(marg,30+(pl.sFAF-q.s)*0.055,agl0*0.75+q.s*0.02));/* 15.23: kurz vor dem FAF genügt der Abstand des Gleitpfads – sonst musste jeder kurze Bergendanflug zu hoch beginnen */else if(pl.L-q.s>600||Math.hypot(q.x-TH.x,q.z-TH.z)>600)fin=Math.min(fin,c);});
    const finLen=pl.L-pl.sFAF;if(finLen<Dfaf*0.8)fin=Math.min(fin,-200-(Dfaf*0.8-finLen));
    pl.pre=pre;pl.clear=Math.min(pre-marg,fin-20,(SMX-(pl.steep||0))*3000);pl.ok=pl.clear>=0;pl.vok=pl.vex<=40;
    // zu hoch am Eindrehpunkt kostet: 1 m Überhöhe (über 40 m) wiegt wie 250 m mehr Weg – so gewinnt eine längere Bahn, auf der man herunterkommt
    let ol=0;for(let i=1;i<pl.pts.length;i++)if(pl.pts[i].orb)ol+=pl.pts[i].s-pl.pts[i-1].s;pl.ol=ol;/* Kreise zählen dreifach: lieber ausholen als kreisen */
    pl.score=pl.ok?1e7-pl.L-ol*2-250*Math.max(0,pl.vex-40):pl.clear*1000;return pl;};
  const routes=new Map(),route=T=>{const k=Math.round(T.x)+','+Math.round(T.z);if(routes.has(k))return routes.get(k);let w=null;const yR=Math.max(P0.y,S.groundAt(P0.x,P0.z)+200);/* aus einem tiefen Tal kein Weg: mit mehr Anfangshöhe suchen (die fehlende Höhe holen die Steigkreise) */for(const up of P0.y-S.groundAt(P0.x,P0.z)<900?[0,500,1200,2200]:[0]){if(up>500&&!tLeft())break;try{w=wayPath({...P0,y:yR+up},{...T},S,jet);}catch(e){}if(w)break;}w=w||[];routes.set(k,w);return w;};
  let tOK=-1;
  const tryC=c=>{tries++;let pl;try{pl=fly(c);}catch(e){return false;}if(!pl)return false;pl.steep=c.steep;pl.ang=c.ang||0;judge(pl);pl.c=c;if(!best||pl.score>best.score)best=pl;if(pl.ok&&tOK<0)tOK=performance.now();return pl.ok&&(pl.vok||performance.now()-tOK>150)||performance.now()-t0>350*TB;};
  const mkIF=(R,th,len,lat)=>{const c=Math.cos(th*DEG),sn=Math.sin(th*DEG),bx=-(cx*c-(-cz)*sn),bz=-(cz*c-cx*sn);// Richtung vom FAF nach aussen
    let yI=yF+len*gs;for(let d=0;d<=len;d+=120){const x=FAF.x+bx*d,z=FAF.z+bz*d;let mx=0;for(const o of [-lat,0,lat])mx=Math.max(mx,S.groundAt(x+(-bz)*o,z+bx*o));yI=Math.max(yI,mx+(jet?260:170)+(len-d)*0.02-(d<300?60:0));}
    return{x:FAF.x+bx*len,z:FAF.z+bz*len,y:yI,th,len};};
  outer:for(const [v,bank] of [[v0,25],[vSlow,30]]){
    const R=clamp(v*v/(G*Math.tan(bank*DEG)),220,4200);
    // a) nah: so weit hinaus, wie das Gelände auf Gleitpfadhöhe erlaubt
    let Da=Dfaf;const want=Dfaf+clamp(v*(jet?28:22),1200,4000);
    for(let d=Dfaf+250;d<=want;d+=250){const p=at(d);let mx=0;for(const o of [-300,0,300])mx=Math.max(mx,S.groundAt(p.x+cz*o,p.z-cx*o));if(mx+(jet?260:180)>yF)break;Da=d;}
    const IFa={...at(Da),y:yF};
    // b) weit: genug Gerade vor dem FAF, dafür höher
    const Lb=clamp(1.8*R,1500,5000),IFb=mkIF(R,0,Lb,250),stb=(IFb.y-yF)/Lb;
    for(const [IF,Dif,steep] of [[IFa,Da,0],[{x:IFb.x,z:IFb.z,y:IFb.y},Dfaf+Lb,stb]]){if(steep>SMX)continue;const yIF=IF.y,mids=route(IF);
      const base=(back,lat,side)=>({x:IF.x-cx*back*R+(-cz)*side*lat*R,z:IF.z-cz*back*R+cx*side*lat*R,y:yIF});
      if(tryC({W:[P0,...mids,IF,FAF],R,v,Dif,IF,yIF,steep}))break outer;
      for(const side of [1,-1])for(const [b,l] of [[2.6,2.2],[1.6,1.3],[4,1.4]])if(tryC({W:[P0,...mids,base(b,l,side),IF,FAF],R,v,Dif,IF,yIF,steep}))break outer;
      // Volte im Tal: über die Piste, Gegenanflug parallel (Abstand 2R), dann 180°-Kurve auf den Endanflug
      for(const side of [1,-1]){const off=2.05*R,ab=(d,o)=>({x:TH.x-cx*d+(-cz)*side*o,z:TH.z-cz*d+cx*side*o,y:yIF});
        const D1=ab(-A.len,off),D2=ab(Dif+R*0.6,off);if(tryC({W:[P0,...route(D1),D1,D2,IF,FAF],R,v,Dif,IF,yIF,steep,volte:side}))break outer;}}
    // c) schräger Zwischenanflug: Fächer ±120° und drei Längen, die zwei tiefsten fliegbaren
    const fan=[];for(let th=-120;th<=120;th+=10)if(th)for(const f of [0.8,1.2,1.8]){const len=Math.max(R*f,700),I2=mkIF(R,th,len,150),st=(I2.y-yF)/len;if(st<=SMX&&Math.abs(th)*DEG*R*0.5<Dfaf+200)fan.push({I2,st,sc:I2.y+Math.abs(th)*0.4});}
    fan.sort((a,b)=>a.sc-b.sc);
    for(const f of fan.slice(0,2)){const I={x:f.I2.x,z:f.I2.z,y:f.I2.y};if(tryC({W:[P0,...route(I),I,FAF],R,v,Dif:Dfaf+f.I2.len,IF:I,yIF:I.y,steep:f.st,ang:f.I2.th}))break outer;}}
  // Zu hoch: zuerst den Eindrehpunkt weiter hinaus auf die verlängerte Pistenachse legen (längerer gerader Endanflugkurs, Gelände
  // dort wie bei mkIF geprüft), dann Abbaukreise
  if(best&&best.ok&&best.vex>120&&tLeft()){const c0=best.c,gdx=GDX,L0=Math.hypot(c0.IF.x-FAF.x,c0.IF.z-FAF.z);
    let len=L0;for(let it=0;it<3&&best.vex>120;it++){len=Math.min(60000,len+1.2*best.vex/gdx);const I=mkIF(c0.R,0,len,250);if((I.y-yF)/len>gdx)continue;
      const IFx={x:I.x,z:I.z,y:I.y};if(tryC({W:[P0,...route(IFx),IFx,FAF],R:c0.R,v:c0.v,Dif:Dfaf+len,IF:IFx,yIF:IFx.y,steep:(I.y-yF)/len})&&best.vex<=120)break;}}
  // 17.34: Talanflug – der Endanflugkurs endet am Berg, aber das Tal biegt ab (Meiringen: dem Brienzersee entlang). Langer schräger Zwischenanflug dort, wo unter der ganzen Strecke am wenigsten Gelände ist
  if(best&&best.vex>60&&jet&&!P.fighter&&performance.now()-t0<800*TB){const T=[],R=clamp(vSlow*vSlow/(G*Math.tan(30*DEG)),220,4200);for(let th=-80;th<=80;th+=8)if(th)for(const len of [3500,5500,8000,11000,14000]){if(Math.abs(th)*DEG*R*0.5>Dfaf+200)continue;const I=mkIF(R,th,len,350),st=(I.y-yF)/len;if(st<GDX)T.push({I,st,th,len,sc:st*len-len*GDX*.9+Math.abs(th)*2});}
    T.sort((a,b)=>a.sc-b.sc);let n=0;const ge=[];for(const q of T){if(n>=5||performance.now()-t0>800*TB)break;if(ge.some(e=>Math.abs(e.th-q.th)<20&&Math.abs(e.len-q.len)<3000))continue;ge.push(q);n++;const I={x:q.I.x,z:q.I.z,y:q.I.y};tryC({W:[P0,...route(I),I,FAF],R,v:vSlow,Dif:Dfaf+q.len,IF:I,yIF:I.y,steep:q.st,ang:q.th});if(best.ok&&best.vex<=40)break;}}
  // 15.25 (28q): weiter ausholen statt kreisen – ein Umweg über einen Punkt seitlich der Route, genau so lang, wie zum Absinken nötig ist;
  // die Punkte über dem tiefsten Gelände zuerst, beide Teilstücke geländesicher gesucht
  if(best&&best.ok&&best.vex>60&&!fast&&performance.now()-t0<700*TB){const c0=best.c,IF=c0.IF,dx=IF.x-P0.x,dz=IF.z-P0.z,D0=Math.hypot(dx,dz)||1,E=best.vex/GDX*1.15+1500;
    const V=[];for(const k of [1,1.35])for(let a=0;a<360;a+=20){// Punkte auf der Ellipse mit Umweg E um Flugzeug und Eindrehpunkt
      const A2=(D0+E*k)/2,c=D0/2,e=c/A2,r=A2*(1-e*e)/(1-e*Math.cos(a*DEG)),t=Math.atan2(dz,dx)+a*DEG,x=P0.x+Math.cos(t)*r,z=P0.z+Math.sin(t)*r;if(r<3*c0.R||Math.hypot(IF.x-x,IF.z-z)<3*c0.R)continue;
      let m=0;for(let q=0;q<8;q++)m=Math.max(m,S.groundAt(x+Math.sin(q*0.785)*2000,z+Math.cos(q*0.785)*2000));const y=Math.max(m+400,Math.min(P0.y,c0.yIF+0.045*Math.hypot(IF.x-x,IF.z-z)));
      const tu=Math.abs(wrap(Math.atan2(x-P0.x,z-P0.z)-Math.atan2(F.vel.x,F.vel.z)));// wenig Umkehren
      if(y<=P0.y+300)V.push({x,z,y,sc:m+tu*250});}
    V.sort((a,b)=>a.sc-b.sc);const tD=performance.now();
    for(const v of V.slice(0,7)){if(performance.now()-tD>320*TB)break;let w=null;try{w=wayPath(v,{...IF},S,jet);}catch(e){}if(!w)continue;tryC({...c0,W:[P0,...route(v),v,...w,IF,FAF]});if(best.ok&&best.vex<=60&&best.c.W.includes(v)){best.detour=true;break;}}}
  // Abbaukreise – n Vollkreise mit 25° Querlage für das Tempo beim Einflug (mind. 1,5 × Vref). Orte: neben dem IF, über dem Platz,
  // oder auf der Route dort, wo unter dem ganzen Kreis wenig Gelände ist (sonst verhindert das Gelände unten im Kreis den Abbau)
  if(best&&best.ok&&best.vex>60&&performance.now()-t0<650*TB){const c0=best.c,vO=Math.max(P.Vref*1.5,Math.min(F.vel.length(),P.Vref*2.1)),R2=clamp(vO*vO/(G*Math.tan(25*DEG)),220,4200),gdx=GDX,IF=c0.IF;
    const n=Math.min(24,Math.ceil(best.vex/gdx/(2*Math.PI*R2)+0.25)),iI=c0.W.indexOf(c0.IF),mids=c0.W.slice(1,iI<0?c0.W.length-2:iI);
    const mid=fromLocal(A,0,0),k0=best.score,bp=best.pts;
    const sOf=w=>{let bi=0,bd=1e18;for(let i=0;i<bp.length;i+=3){const d=(bp[i].x-w.x)**2+(bp[i].z-w.z)**2;if(d<bd){bd=d;bi=i;}}return bp[bi].s;};
    const circ=(x,z)=>{let m=-1e9;for(let k=0;k<12;k++){const t=k*Math.PI/6;m=Math.max(m,S.groundAt(x+Math.sin(t)*R2,z+Math.cos(t)*R2));}return m;};
    const W2=[];for(const [ax,az] of [[IF.x,IF.z],[mid.x,mid.z]])for(const side of [1,-1])
      W2.push([P0,...mids,{x:ax+(-cz)*side*R2*1.15,z:az+cx*side*R2*1.15,y:c0.yIF,orb:n,dir:-side,r:R2},c0.IF,FAF]);
    const cand=[];for(let q=best.sIF-3*R2;q>R2*2;q-=2.5*R2){let i=0;while(i<bp.length-1&&bp[i].s<q)i++;const u=bp[i],w=bp[Math.min(bp.length-1,i+1)],dx=w.x-u.x,dz=w.z-u.z,dl=Math.hypot(dx,dz)||1;
      for(const sd of [1,-1])cand.push({x:u.x,z:u.z,sd,q,m:circ(u.x-dz/dl*sd*R2,u.z+dx/dl*sd*R2)});}
    cand.sort((u,w)=>u.m-w.m||w.q-u.q);
    for(const c of cand.slice(0,1)){const ms=mids.map(w=>[w,sOf(w)]);for(const dir of [1,-1])
      W2.push([P0,...ms.filter(e=>e[1]<c.q).map(e=>e[0]),{x:c.x,z:c.z,y:c0.yIF,orb:n,dir,r:R2},...ms.filter(e=>e[1]>=c.q).map(e=>e[0]),c0.IF,FAF]);}
    for(const W of W2){if(best.vex<=60||performance.now()-t0>650*TB)break;tryC({...c0,W});}
    if(best.score>k0){best.orbits=n;best.orbR=R2;}}
  // Zu tief für das Gelände voraus (Steigleistung reicht nicht): zuerst Steigkreise hier, dann die Bahn
  /* 15.0: auch wenn die Bahn vor dem FAF zu nah am Gelände liegt (nicht nur bei Steigmangel), und unabhängig vom Zeitbudget (nur 2 Versuche) */
  const defc=best?Math.max(best.cdef||0,marg-(best.pre??1e9)):0;
  if(best&&!best.ok&&defc>40){const c0=best.c,gcA=climbGrad(F,P,P0.y+defc*0.5),gcS=climbGrad(F,P,P0.y+300),k0=best.score,vh=Math.hypot(F.vel.x,F.vel.z),hx=vh>5?F.vel.x/vh:0,hz=vh>5?F.vel.z/vh:1,C=[];
    // 15.25: Mittelpunkt dort, wo der ganze Kreis frei ist (Talboden suchen) – vorher blind vor dem Flugzeug
    for(const [vk,bk] of [[1.5,28],[1.3,28]]){const vO=Math.max(P.Vref*vk,vMin),R2=clamp(vO*vO/(G*Math.tan(bk*DEG)),220,4200);
      for(const f of [0.15,1,2,3.5,5,8,12,17])for(const a of f>5?[0,-20,20,-40,40,180]:[0,-40,40,-80,80]){if(f<1&&a)continue;const cs=Math.cos(a*DEG),sn=Math.sin(a*DEG),ux=hx*cs-hz*sn,uz=hx*sn+hz*cs,x=P0.x+ux*Math.max(300,R2*f),z=P0.z+uz*Math.max(300,R2*f);
        const dP=Math.hypot(x-P0.x,z-P0.z),yP=P0.y+gcS*dP;/* 17.33: auf dem Weg zum Kreis steigt man schon – tief im Tal zuerst talaus, dann kreisen */let leg=1e9;for(let k=1;k<=8;k++)leg=Math.min(leg,P0.y+gcS*dP*k/8-S.groundAt(P0.x+(x-P0.x)*k/8,P0.z+(z-P0.z)*k/8)+Math.max(0,60-k*20));if(leg<Math.min(100,P0.y-S.groundAt(P0.x,P0.z)))continue;
        for(const side of [1,-1]){let m=0;const ox=x+side*uz*R2,oz=z-side*ux*R2;for(let k=0;k<16;k++){const t=k*Math.PI/8;m=Math.max(m,S.groundAt(ox+Math.sin(t)*R2*1.08,oz+Math.cos(t)*R2*1.08));}
          C.push({x,z,side,R2,sc:Math.max(0,m+marg-yP)*10+f*150+Math.abs(a)});}}}
    C.sort((u,w)=>u.sc-w.sc);
    const DN=fast?[0,4]:[0,3,7];for(const c of C.slice(0,fast?2:5).flatMap((c,i)=>i<2?DN.map(dn=>({...c,dn})):[{...c,dn:2}])){const n=Math.min(22,Math.ceil(defc/gcA/(2*Math.PI*c.R2)+0.2)+c.dn);/* 17.33: auch mehr Kreise versuchen, oben steigt es langsamer */
      tryC({...c0,W:[P0,{x:c.x,z:c.z,y:P0.y,orb:n,dir:c.side,r:c.R2},...c0.W.slice(1)]});if(best.ok){best.orbits=n;best.orbR=c.R2;break;}if(best.score>k0&&best.c.W[1]&&best.c.W[1].orb){best.orbits=best.c.W[1].orb;best.orbR=best.c.W[1].r;}}
    if(best.score>k0)best.climbOrb=true;}
  // Immer noch zu hoch zwischen Eindrehpunkt und FAF (typisch für Bergflugplätze: der Eindrehpunkt muss hoch über dem Gelände liegen,
  // der Gleitpfad beginnt tief im Tal): grosse Abbauschlaufe auf dem Endanflugkurs dort, wo unter dem ganzen Kreis am wenigsten Gelände ist
  if(best&&best.vex>40&&performance.now()-t0<1100*TB){const c0=best.c,k0=best.score,vex0=best.vex,circ=(cx0,cz0,r)=>{let m=-1e9;for(let k=0;k<16;k++){const t=k*Math.PI/8;m=Math.max(m,S.groundAt(cx0+Math.sin(t)*r*1.12,cz0+Math.cos(t)*r*1.12));}return m;};
    const cand=[];
    for(const [vk,bk] of jet?[[1.4,24],[1.28,26],[1.2,28],[1.15,30]]:[[1.35,25],[1.25,27],[1.2,29]]){/* 17.14: Propeller bis 29°, der Autopilot fliegt höchstens 30° (vorher 35° geplant, das Flugzeug lief aus dem Kreis) *//* Jets: höchstens 30°, der Autopilot darf in Kreisen 34° */const vO=Math.max(P.Vref*vk,vMin),R2=clamp(vO*vO/(G*Math.tan(bk*DEG)),200,3000),n=Math.min(8,Math.ceil(vex0/(GDX*0.8*2*Math.PI*R2)+0.15));
      // a) am Beginn des Endanflugs (Eindrehpunkt auf der Achse)
      const J0=c0.W.find((p,i)=>i>0&&(()=>{const l=toLocal(A,p.x,p.z);return Math.abs(l.across)<5&&-s*l.along>A.len/2-1;})())||c0.IF;
      for(const dir of [1,-1])cand.push({fo:{atJ:1,n,dir,r:R2},m:circ(J0.x+dir*R2*cz,J0.z-dir*R2*cx,R2)});
      // b) unterwegs auf der Achse zwischen Eindrehpunkt und FAF
      const dMax=(c0.Dif||Dfaf)-150;for(let d=Dfaf+250;d<=dMax;d+=300){const p=at(d);for(const dir of [1,-1])cand.push({fo:{d,n,dir,r:R2},m:circ(p.x+dir*R2*cz,p.z-dir*R2*cx,R2)});}}
    cand.sort((a,b)=>a.m-b.m);
    for(const c of cand.slice(0,8)){if(performance.now()-t0>1100*TB)break;for(const dn of [0,1]){const fo={...c.fo,n:c.fo.n+dn};tryC({...c0,fo});if(best.c.fo&&best.vex<=40)break;}if(best.vex<=40)break;}
    if(best.score>k0&&best.c.fo){best.loop=best.c.fo;best.orbits=best.c.fo.n;best.orbR=best.c.fo.r;best.climbOrb=false;}}
  if(best){best.unsafe=!best.ok;best.tries=tries;}
  // 15.23: Bleibt der Grat vor dem Endanflug zu hoch (Buochs 24, Alpnach), den Endanflug kürzer ansetzen – dann ist hinter dem Grat Platz für Sinkflug und Abbaukreis
  if(best&&best.vex>120&&!opt.fafMin&&!fast)for(const f of jet?[3500,2200]:[1200]){if(f>=best.L-best.sFAF-300)continue;const q=planApproach(F,P,{...opt,faf:f,fafMin:1},S,true);if(q&&q.ok&&(q.vex<best.vex-30||!best.ok)){best=q;best.fafUsed=f;}if(best.vex<=60)break;}
  // 15.25: eine Bahn durchs Gelände nie anzeigen – echter Abstand vor dem Endanflug unter 45 m → abgelehnt, mit der nötigen Höhe als Hinweis
  if(best){let c=1e9;for(const p of best.pts){if(p.s>=best.sFAF)break;if(p.s>600)c=Math.min(c,p.y-S.groundAt(p.x,p.z));}best.clr=c;best.refused=!best.ok&&c<45;if(best.refused)best.needY=Math.ceil((P0.y+Math.max(best.cdef||0,60-c)+50)/50)*50;
    /* 17.34: bei starkem Wind reicht in engen Tälern der Platz für die Kreise eines Jets nicht, er käme viel zu hoch an – ablehnen statt es zu versuchen */else if(jet&&!P.fighter&&best.vex>(wv>7?110:180)&&best.L>12000){best.refused=true;best.wind=wv>7?1:2;best.needY=Math.ceil(Math.max(P0.y,A.elev+1500)/50)*50;}}
  return best;

  function fly({W:W0,R,v,Dif,IF,yIF,fo}){const IFc={x:IF.x,z:IF.z,y:IF.y},Difc=Dif;
  // Bahn abfliegen wie ein Flugmanagement-System: Kurven mit Radius R, Vorhalt beim Leg-Wechsel, Rückkehr auf die Linie –
  // bis zum letzten Punkt vor der Pistenachse; dann eine Dubins-Kurve, die genau auf der Achse mit Pistenkurs ankommt,
  // und ab dort exakt auf der verlängerten Mittellinie bis zur Schwelle.
    const onCL=p=>{const l=toLocal(A,p.x,p.z);return Math.abs(l.across)<5&&-s*l.along>A.len/2-1;};
    let jI=W0.findIndex((p,i)=>i>0&&onCL(p));if(jI<0)jI=W0.length-1;const J=W0[jI],W=W0.slice(0,jI);
    const crsF=Math.atan2(cx,cz),dTH=p=>Math.hypot(p.x-TH.x,p.z-TH.z);
    const ds=40,pts=[];let x=P0.x,z=P0.z,h=Math.atan2(F.vel.x,F.vel.z);if(F.vel.length()<5){h=Math.atan2(J.x-x,J.z-z);}
    let cur=1,sum=0,iIF=-1,iFAF=-1,orbL=0,orbD=1,orbR=R;pts.push({x,z,s:0});const done=new Set();
    for(let n=0;n<12000&&(cur<W.length||orbL>0);n++){if(orbL>0){h+=orbD*ds/orbR;x+=Math.sin(h)*ds;z+=Math.cos(h)*ds;sum+=ds;pts.push({x,z,s:sum,orb:1});orbL-=ds/orbR;continue;}
      const a=W[cur-1],b=W[cur],lx=b.x-a.x,lz=b.z-a.z,ll=Math.hypot(lx,lz)||1,ux=lx/ll,uz=lz/ll,crs=Math.atan2(ux,uz);
      const dtg=(b.x-x)*ux+(b.z-z)*uz,xt=(x-a.x)*uz-(z-a.z)*ux;
      const nx=cur<W.length-1?W[cur+1]:J,c2c=Math.atan2(nx.x-b.x,nx.z-b.z),dl=Math.abs(wrap(c2c-crs)),lead=Math.min(R*Math.tan(Math.min(dl,2.6)/2),Math.hypot(nx.x-b.x,nx.z-b.z)*0.9);
      // Wegpunkt erst abhaken, wenn man in seiner Nähe ist – sonst würde eine Bahn von der falschen Seite Punkte überspringen
      const dB=Math.hypot(b.x-x,b.z-z);if((dtg<=lead&&dB<lead+2.5*R)||dB<ds){if(W[cur]===IF)iIF=pts.length-1;if(b.orb&&!done.has(b)){done.add(b);orbL=b.orb*2*Math.PI;orbD=b.dir||1;orbR=b.r||R;}cur++;continue;}
      let des;if(cur===1||dtg<0||Math.abs(xt)>3*R)des=Math.atan2(b.x-x,b.z-z);else des=crs-clamp(xt/(R*0.9),-0.8,0.8);
      const e=wrap(des-h),mx=ds/R;h+=clamp(e,-mx,mx);x+=Math.sin(h)*ds;z+=Math.cos(h)*ds;sum+=ds;pts.push({x,z,s:sum});}
    // Eindrehen: Dubins bis J (auf der Achse, Pistenkurs)
    const dub=dubins(x,z,h,J.x,J.z,crsF,R,ds);if(!dub)return null;
    for(const q of dub){sum+=Math.hypot(q.x-x,q.z-z);x=q.x;z=q.z;pts.push({x,z,s:sum});}
    if(J===IF||iIF<0)iIF=pts.length-1;
    if(fo&&fo.atJ){let hh=crsF;const st=Math.max(8,Math.round(2*Math.PI*fo.r/ds)),sl=2*Math.PI*fo.r/st,dh=fo.dir*2*Math.PI/st;
      for(let k=1;k<=fo.n*st;k++){hh+=dh;x+=Math.sin(hh)*sl;z+=Math.cos(hh)*sl;sum+=sl;pts.push({x,z,s:sum,orb:1});}x=J.x;z=J.z;pts[pts.length-1].x=x;pts[pts.length-1].z=z;}
    if(J===FAF)iFAF=pts.length-1;
    // Endanflug: exakt auf der verlängerten Mittellinie (Abstände von der Schwelle)
    let foDone=!fo||fo.atJ||fo.d>=dTH(J)-ds;
    for(let d=dTH(J)-ds;d>0;d-=ds){const q=at(d);sum+=Math.hypot(q.x-x,q.z-z);x=q.x;z=q.z;if(iFAF<0&&d<=Dfaf+1e-6)iFAF=pts.length;pts.push({x,z,s:sum});
      // Abbauschlaufe auf dem Endanflugkurs: n Vollkreise, danach wieder genau hier auf der Achse weiter
      if(!foDone&&d<=fo.d){foDone=true;let hh=crsF;const st=Math.max(8,Math.round(2*Math.PI*fo.r/ds)),dh=fo.dir*2*Math.PI/st;
        const sl=2*Math.PI*fo.r/st;for(let k=1;k<fo.n*st;k++){hh+=dh;x+=Math.sin(hh)*sl;z+=Math.cos(hh)*sl;sum+=sl;pts.push({x,z,s:sum,orb:1});}}}
    sum+=Math.hypot(TH.x-x,TH.z-z);x=TH.x;z=TH.z;pts.push({x,z,s:sum});
    if(iIF<0)iIF=Math.max(0,pts.length-Math.ceil((Dif)/ds));if(iFAF<0)iFAF=Math.max(0,pts.length-Math.ceil(Dfaf/ds));
    const L=sum,sIF=pts[iIF].s,sFAF=pts[iFAF].s;
    // Höhenprofil wie ein Flugmanagement-System, aber fliegbar: steigen höchstens mit gc, sinken normal 3°, wenn man zu hoch ist
    // gleichmässig steiler bis gdx (Luftbremse) – keine Sprünge. Gelände mit Vorausschau (rechtzeitig steigen, nach dem Grat
    // höchstens mit gdx sinken), im Steigflug nie wieder runter, im Sinkflug nie wieder rauf. Was trotzdem zu hoch bleibt: pl.vex.
    const gd=0.0524,gc=climbGrad(F,P,Math.max(F.pos.y,yIF)+(jet?2000:900)),gdx=GDX,marg=300,y0=F.pos.y,nI=Math.max(1,iIF),nF=Math.max(1,Math.min(iFAF,pts.length-1));
    // Untergrenze: Gelände + Reserve; die letzten 3 km vor dem IF auf 60 % auslaufend (so hoch wie der IF selbst geplant ist)
    const lo=pts.map(p=>p.s<sFAF?S.groundAt(p.x,p.z)+Math.min(marg*(p.s>=sIF?0.6:Math.max(0.6,Math.min(1,(sIF-p.s)/3000))),38+(sFAF-p.s)*0.065,agl0*0.75+p.s*0.03):-1e9);
    const dist=sIF;let cr=jet?Math.min(9000,1800+0.026*dist):Math.min(P.mass>8000?6000:4200,900+0.014*dist);
    const fit=(0.7*dist+y0/gc+yIF/gd)/(1/gc+1/gd);cr=Math.min(cr,fit);
    cr=Math.max(cr,yIF+150,Math.min(y0,jet?11000:6000));cr=Math.ceil(cr/150)*150;
    // 17.33: Steigvermögen je Höhe (oben fehlt Schub) – erreichbare Höhe an jedem Bahnpunkt
    const gT=[];for(let h=0;h<=12500;h+=500)gT.push(climbGrad(F,P,h));const gcY=y=>{const q=clamp(y/500,0,24.99),i=q|0;return gT[i]+(gT[i+1]-gT[i])*(q-i);},up=[y0];for(let i=1;i<pts.length;i++)up.push(up[i-1]+gcY(up[i-1])*(pts[i].s-pts[i-1].s));
    // Sinkpfad zum IF: 3°, oder – von hier aus zu hoch – die nötige Neigung (höchstens gdx); IF→FAF gerade
    const gE=y0>yIF+gd*sIF?clamp((y0-yIF)/Math.max(1,sIF),gd,gdx):gd;
    const Dn=q=>q<sIF?yIF+(sIF-q)*gE:yIF+(yF-yIF)*(q-sIF)/Math.max(1,sFAF-sIF);
    // 15.25 (28q): zu hoch → die letzten Kilometer vor dem Eindrehpunkt langsam, mit Fahrwerk, Klappen und Luftbremse steiler (GDS, Jet bis 6,4°) statt Kreise
    let sS=sIF,ys,iTop=0;for(let pass=0;pass<2;pass++){const st=s=>s>sS?GDS:gdx,dr=s=>gdx*Math.min(s,sS)+GDS*Math.max(0,s-sS);
    ys=pts.map((p,i)=>p.s<sFAF?Math.max(Math.min(up[i],cr,Dn(p.s)),y0-dr(p.s)):yTH+(L-p.s)*gs);
    // rechtzeitig steigen: nötige Höhe hier, um später jedes Hindernis mit gc zu überfliegen
    {let r=-1e9;iTop=0;for(let i=nF-1;i>=0;i--){r=Math.max(r-gcY(r)*(pts[i+1].s-pts[i].s),lo[i]);if(ys[i]<r)ys[i]=r;}}
    for(let i=0;i<nI;i++)if(ys[i]>ys[iTop]+0.01)iTop=i;
    for(let i=1;i<=iTop;i++)ys[i]=Math.max(ys[i],ys[i-1]);
    for(let i=nF-1;i>iTop;i--)ys[i]=Math.max(ys[i],ys[i+1]);
    for(let i=iTop+1;i<nF;i++)ys[i]=Math.max(ys[i],ys[i-1]-st(pts[i].s)*(pts[i].s-pts[i-1].s));
    const ex=ys[nF-1]-(yF+GDS*(sFAF-pts[nF-1].s));if(pass||ex<30||GDS<=gdx)break;sS=Math.max(3000,sIF-Math.min(14000,ex*1.1/(GDS-gdx)));}
    // schneller steigen als möglich geht nicht (dann meldet judge zu wenig Abstand zum Gelände)
    for(let i=0;i<nF;i++)ys[i]=Math.min(ys[i],up[i]);
    // Überhöhe: am FAF (dort beginnt der Gleitpfad) zu hoch – über dem IF ist gut, solange man auf dem Endanflugkurs mit gdx herunterkommt
    const vex=Math.max(0,ys[nF-1]-(yF+GDS*(sFAF-pts[nF-1].s)));
    // fehlende Steigleistung: so viel liegt das Gelände (mit Reserve) über dem, was man mit gc erreicht
    let cdef=0;for(let i=0;i<nF;i++)cdef=Math.max(cdef,lo[i]-up[i]);
    pts.forEach((p,i)=>{p.y=ys[i];});
    let iTOD=-1;for(let i=iTop;i<iFAF;i++){if(pts[i].y<pts[iTop].y-5){iTOD=Math.max(0,i-1);break;}}
    let climb=false;for(let i=0;i<iIF;i++)if(pts[i].y>y0+60){climb=true;break;}
    // Kurven für die Anzeige (Richtung, Beginn)
    const turns=[];{let acc=0,st=-1;for(let i=2;i<pts.length;i++){const h1=Math.atan2(pts[i-1].x-pts[i-2].x,pts[i-1].z-pts[i-2].z),h2=Math.atan2(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z),d=wrap(h2-h1);
      if(Math.abs(d)>0.004){if(st<0){st=i-1;acc=0;}acc+=d;}else if(st>=0){if(Math.abs(acc)>12*DEG)turns.push({i:st,j:i-1,deg:acc/DEG});st=-1;}}if(st>=0&&Math.abs(acc)>12*DEG)turns.push({i:st,j:pts.length-1,deg:acc/DEG});}
    const name=A.name,rwy=opt.rwy;
    return{pts,L,sS,iIF,iFAF,iTOD,iTop,vex,cdef,gE,IFc,Difc,cr:pts[iTop].y,sIF,sFAF,yF,yIF,yTH,gs,R,v,A,rev:opt.rev,rwy,name,turns,climb,TH,hdgFinal:((Math.atan2(cx,-cz)/DEG)+360)%360,last:0,made:performance.now()};}
}

// Führung für den aktuellen Moment
export function approachGuide(pl,F,P){
  // nächster Bahnpunkt – zuerst nur knapp voraus (bei Abbau-/Steigkreisen liegt die nächste Runde am selben Ort, tiefer bzw. höher)
  const pts=pl.pts,n=pts.length;let bi=pl.last,bd=Infinity;
  let bc=Infinity;const near=(a,b)=>{for(let i=Math.max(0,a);i<=Math.min(n-1,b);i++){const d=Math.hypot(pts[i].x-F.pos.x,pts[i].z-F.pos.z),c=d+(i>pl.last?(i-pl.last)*2:(pl.last-i)*60)+Math.abs(pts[i].y-F.pos.y)*(pts[i].orb?0.35:0.2);/* 15.23: rückwärts nur ungern – im Abbaukreis rutschte der Bahnpunkt sonst bei seitlicher Ablage laufend zurück */if(c<bc){bc=c;bd=d;bi=i;}}};
  // 16.33: im Kreis höchstens einen Drittelkreis voraus suchen und die Höhe mitzählen – sonst übersprang der Autopilot ganze Runden und kam viel zu hoch im Endanflug an
  const pL=pts[pl.last],sw=pL&&pL.orb&&pts[pl.last+1]?Math.max(5,Math.min(40,Math.round(2.1*(pl.orbR||pl.R)/Math.max(5,pts[pl.last+1].s-pL.s)))):40;
  near(pl.last-5,pl.last+sw);if(bd>600){bc=Infinity;near(pl.last-30,pl.last+400);}
  if(bd>3000){bc=Infinity;for(let i=0;i<n;i+=4){const d=Math.hypot(pts[i].x-F.pos.x,pts[i].z-F.pos.z),c=d+Math.abs(i-pl.last)*0.5;if(c<bc){bc=c;bd=d;bi=i;}}}
  pl.last=bi;const p=pts[bi],q=pts[Math.min(n-1,bi+1)],hx=q.x-p.x,hz=q.z-p.z,hl=Math.hypot(hx,hz)||1;
  const xt=((F.pos.x-p.x)*hz-(F.pos.z-p.z)*hx)/hl;// >0: Flugzeug links der Bahn (Bahn liegt rechts)
  const toGo=pl.L-p.s,dy=F.pos.y-p.y,V=Math.max(30,Math.hypot(F.vel.x,F.vel.z));
  const lines=[];let phase;
  if(bi>=pl.iFAF)phase='final';else if(bi>=pl.iIF)phase='if';else phase='route';
  // Höhe / Sinkflug
  // Neigung der Bahn auf den nächsten ~1 km (positiv = sinken)
  const qa=pts[Math.min(n-1,bi+25)],ga=qa.s>p.s+1?(p.y-qa.y)/(qa.s-p.s):0;
  const vsRec=V*(phase==='final'?pl.gs:Math.max(0.0524,ga));
  if(phase==='route'&&bi<pl.iTop)lines.push(`Steigen auf Reiseflughöhe ${Math.round(pl.cr)} m${ga<-0.004?` · ca. ${(-ga*V).toFixed(1)} m/s`:''}`);
  else if(phase!=='final'&&pl.iTOD>bi){const d=pts[pl.iTOD].s-p.s;lines.push(d>400?`Reiseflughöhe ${Math.round(pl.cr)} m halten · Sinkflug in ${(d/1000).toFixed(d>20000?0:1)} km`:'Jetzt Sinkflug beginnen');}
  else if(phase==='route'&&qa.y<p.y-5)lines.push(`Sinken ca. ${vsRec.toFixed(1)} m/s${ga>0.062?' – steiler als 3°, Luftbremse (B)':''} · Ziel ${Math.round(pl.yIF)} m am Eindrehpunkt`);
  if(phase==='route'&&pl.vex>80&&bi<pl.iIF)lines.push(`Bahn kommt ${Math.round(pl.vex)} m zu hoch an – Kreis fliegen oder Anflug neu wählen`);
  if(phase==='final')lines.push(Math.abs(dy)<Math.min(25,7+toGo*.006)?'Auf dem Gleitpfad':dy>0?`${Math.round(dy)} m zu hoch – etwas mehr sinken`:`${Math.round(-dy)} m zu tief – flacher sinken`);
  else if(Math.abs(dy)>80)lines.push(dy>0?`${Math.round(dy)} m über der Bahn`:`${Math.round(-dy)} m unter der Bahn`);
  if(!p.orb){let k=bi;while(k<Math.min(n-1,pl.loop?pl.iFAF:pl.iIF)&&!pts[k].orb)k++;if(pts[k].orb&&pts[k].s-p.s<6000)lines.push(`${pl.climbOrb?'Steigkreise':'Abbaukreise'} in ${((pts[k].s-p.s)/1000).toFixed(1)} km (${pl.orbits||''} Vollkreise, um Höhe ${pl.climbOrb?'zu gewinnen':'abzubauen'})`);}
  if(p.orb){let k=bi;while(k<n-1&&pts[k+1].orb)k++;const left=(pts[k].s-p.s)/(2*Math.PI*(pl.orbR||pl.R));lines.push(pl.climbOrb?`Steigkreise: noch ${left<1?'knapp 1':'ca. '+Math.ceil(left)} – Höhe gewinnen, dann weiter`:`Abbaukreise: noch ${left<1?'knapp 1':'ca. '+Math.ceil(left)} – dann weiter zum Eindrehpunkt`);}
  // Kurven
  const nt=pl.turns.find(t=>t.j>bi&&!pts[t.i].orb&&!pts[Math.min(n-1,t.i+3)].orb);
  if(nt){if(nt.i<=bi)lines.push(`${nt.deg<0?'Linkskurve':'Rechtskurve'} · Querlage ca. ${Math.round(Math.min(30,Math.atan(V*V/(G*pl.R))/DEG))}°`);
    else{const d=pts[nt.i].s-p.s;if(d<350)lines.push(`Jetzt ${nt.deg<0?'Linkskurve':'Rechtskurve'} (${Math.round(Math.abs(nt.deg))}°)`);else if(d<6000)lines.push(`${nt.deg<0?'Linkskurve':'Rechtskurve'} in ${(d/1000).toFixed(1)} km (${Math.round(Math.abs(nt.deg))}°)`);}}
  if(Math.abs(xt)>250)lines.push(`Bahn ${Math.round(Math.abs(xt))} m ${xt>0?'rechts':'links'} von dir`);
  if(phase!=='route'&&!P.fixedGear&&F.gearPos<0.5)lines.push('Fahrwerk ausfahren (G)');
  if(phase!=='route'&&F.flaps<1)lines.push('Klappen setzen (F)');
  return{bi,xt,toGo,dy,phase,lines,vsRec,p};}
