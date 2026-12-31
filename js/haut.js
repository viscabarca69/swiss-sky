// 16.34 (Punkt 60): weiche Aussenhaut und Cockpitscheiben für die FlightGear-Rümpfe (L-330neo, L-340, L-340 Stretch, L-350, L-380, L-747).
// Die Vorlagen sind grob: Der Umriss der Nase war eckig, der Rumpf glänzte wellig, die Scheiben waren flache dunkle Flecken. Hier werden die Dreiecke der Haut unterteilt und auf die weiche Fläche
// aus js/hautdat.js gelegt, die Normalen kommen aus der Fläche. Die Scheiben liegen auf derselben Fläche: Glas mit Innenraum, Dichtung, Rahmen, Fugen, Scheibenwischer.
import * as THREE from 'three';
import {HAUT} from './hautdat.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {glas,glasZu,stoffe,leiste} from './glas.js';
import {kanzel} from './kanzel.js';
const FL=new Map(),b64=s=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new Uint16Array(u.buffer);};
const wv=d=>d<9?3*Math.sqrt(Math.max(0,d)):9+(d-9)*.5;
export function flaeche(t){if(FL.has(t))return FL.get(t);const H=HAUT[t];if(!H){FL.set(t,null);return null;}const G=b64(H.r),n=H.n,m=H.m,W=new Float32Array(m),k0=60;for(let j=0;j<m;j++)W[j]=j<k0?j*.15:9+(j-k0)*.35;const wE=W[m-1];
  // kubisch in beiden Richtungen (Catmull-Rom), damit auch die Normalen weich sind
  const kub=(a,b,c,d,f)=>b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))),g=(i,j)=>{i=i<0?-i:i>n-1?2*(n-1)-i:i;j=j<0?0:j>m-1?m-1:j;return G[i*m+j]/8000;};
  const R=(ph,d)=>{const a=Math.abs(ph)/Math.PI*(n-1),i=Math.min(n-2,a|0),fi=a-i,w=Math.min(wE,wv(d)),j=Math.min(m-2,w<9?w/.15|0:k0+((w-9)/.35|0)),fj=(w-W[j])/(W[j+1]-W[j]),z=q=>kub(g(q,j-1),g(q,j),g(q,j+1),g(q,j+2),fj);return Math.max(0,kub(z(i-1),z(i),z(i+1),z(i+2),fi));};
  const ach=d=>H.y0+(H.ym-H.y0)*(1-Math.exp(-d/2.2)),dE=Math.min(t==='b748'?15.5:1e3,9+(wE-9)*2);/* L-747: hinter dem Bug war die berechnete Fläche wellig und verschluckte Fenster – dort bleibt die Vorlage */
  const F={R,ach,z0:H.z0,dE,xm:d=>H.x0+H.x1*d,punkt(ph,d){const r=R(ph,d);return new THREE.Vector3(F.xm(d)+r*Math.sin(ph),ach(d)+r*Math.cos(ph),H.z0+d);},
    normale(ph,d){const e=.012,h=d<.05?.004:.02,d0=Math.max(.0004,d-h),d1=d+h,a=F.punkt(ph+e,d).sub(F.punkt(ph-e,d)),b=F.punkt(ph,d1).sub(F.punkt(ph,d0)),v=a.cross(b);if(v.lengthSq()<1e-14)return new THREE.Vector3(0,0,-1);v.normalize();const p=F.punkt(ph,d);if(v.x*(p.x-F.xm(d))+v.y*(p.y-ach(d))+v.z*-.02<0)v.negate();return v;},
    // Lage eines Punkts zur Fläche: [Winkel, Abstand Nase, Höhe über der Fläche]
    lage(x,y,z){const d=z-H.z0;if(d<0||d>dE)return null;x-=F.xm(d);const v=y-ach(d),r=Math.hypot(x,v),ph=Math.atan2(x,v);return[ph,d,r-R(ph,d)];},
    // Seitenriss (d, y) bzw. Vorderansicht (x, y) → Winkel und Abstand
    seite(d,y,s){let a=0,b=Math.PI;for(let i=0;i<40;i++){const c=(a+b)/2;if(ach(d)+R(c,d)*Math.cos(c)>y)a=c;else b=c;}return[s*(a+b)/2,d];},
    vorn(x,y){let a=.02,b=7;for(let i=0;i<40;i++){const d=(a+b)/2,v=y-ach(d);if(Math.hypot(x,v)>R(Math.atan2(x,v),d))a=d;else b=d;}const d=(a+b)/2;return[Math.atan2(x,y-ach(d)),d];}};
  FL.set(t,F);return F;}
// Nase als eigenes, gleichmässiges Netz: d0 = bis hier rundum, d1 = bis hier nur oberhalb von ph1 (unten bleiben die Klappen des Bugfahrwerks der Vorlage). Dreiecke der Vorlage in diesem Bereich entfallen.
const KAPPE={a343:{d0:3.55,d1:7.3,ph:1.9},a350:{d0:.80,d1:4.2,ph:1.9},a380:{d0:1.55,d1:4.3,ph:1.9},b748:{d0:3.35,d1:7.1,ph:1.9},b777:{d0:2.5,d1:4.3,ph:1.9},b789:{d0:2.2,d1:4.4,ph:1.9}};
const inKappe=(K,ph,d)=>d<K.d0||d<K.d1&&Math.abs(ph)<K.ph;
const KG=new Map();export function kappe(t,nz,L){const key=t+nz+'|'+L;if(KG.has(key))return KG.get(key);const F=flaeche(t),K=KAPPE[t],pos=[],nor=[],uv=[],ix=[],feld=(a0,a1,da,db,na,nd,q)=>{const b=pos.length/3,w0=Math.sqrt(da),w1=Math.sqrt(db);for(let j=0;j<=nd;j++){const w=w0+(w1-w0)*j/nd,d=w*w;for(let i=0;i<=na;i++){const a=a0+(a1-a0)*i/na,v=d<1e-4?new THREE.Vector3(0,0,-1):F.normale(a,d),p=F.punkt(a,d);pos.push(p.x-v.x*q,p.y-v.y*q,p.z-v.z*q);nor.push(v.x,v.y,v.z);uv.push((F.z0+d-nz)/L,(a/6.2831853+1)%1);}}
    const n=na+1;for(let j=0;j<nd;j++)for(let i=0;i<na;i++){const a=b+j*n+i;ix.push(a,a+n,a+1,a+1,a+n,a+n+1);}};
  feld(-Math.PI,Math.PI,0,K.d0+.06,96,Math.round(16+K.d0*7),.0015);feld(-K.ph-.03,K.ph+.03,K.d0,K.d1+.08,64,Math.round((K.d1-K.d0)*8)+2,.002);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(1),3));
  {const V=i=>new THREE.Vector3().fromArray(pos,i*3),q=ix.length/2-ix.length/2%3,n=V(ix[q+1]).sub(V(ix[q])).cross(V(ix[q+2]).sub(V(ix[q]))),v=new THREE.Vector3().fromArray(nor,ix[q]*3);if(n.dot(v)<0)for(let i=0;i<ix.length;i+=3){const s=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=s;}}g.setIndex(ix);KG.set(key,g);return g;}
// Haut unterteilen und auf die Fläche legen. pos/idx wie im Netz, U = [u,v] je Ecke, C = Helligkeit je Ecke; Rückgabe gleich, dazu N (Normalen; 0,0,0 = nicht auf der Fläche)
export function glatt(F,t,pos,idx,U,C){const P=Array.from(pos),u=U?Array.from(U):null,c=C?Array.from(C):null,n0=pos.length/3,auf=[];
  // Zu grosse Abweichung (Innenteile, Schächte): bleibt, wie sie ist; bei den Scheiben darf die Vorlage bis 18 cm danebenliegen
  const setz=i=>{const q=F.lage(P[3*i],P[3*i+1],P[3*i+2]);if(!q||q[1]>F.dE-.5)return auf[i]=0;const lim=q[1]<3.6&&Math.abs(q[0])<1.35?.18:q[1]<.6?.10:.05;if(Math.abs(q[2])>lim)return auf[i]=0;const p=F.punkt(q[0],q[1]);P[3*i]=p.x;P[3*i+1]=p.y;P[3*i+2]=p.z;return auf[i]=1;};
  const K=KAPPE[t],W=[];for(let i=0;i<n0;i++){W[i]=0;const q=F.lage(P[3*i],P[3*i+1],P[3*i+2]);if(q&&inKappe(K,q[0],q[1])&&Math.abs(q[2])<.25)W[i]=1;setz(i);}let T=[];for(let i=0;i<idx.length;i+=3)if(!(W[idx[i]]&&W[idx[i+1]]&&W[idx[i+2]]))T.push(idx[i],idx[i+1],idx[i+2]);
  for(let lauf=0;lauf<5;lauf++){const M=new Map(),neu=[],mitte=(a,b)=>{const k=a<b?a*1e6+b:b*1e6+a;let m=M.get(k);if(m!==undefined)return m;m=-1;if(auf[a]&&auf[b]){const x=(P[3*a]+P[3*b])/2,y=(P[3*a+1]+P[3*b+1])/2,z=(P[3*a+2]+P[3*b+2])/2,q=F.lage(x,y,z),L=Math.hypot(P[3*a]-P[3*b],P[3*a+1]-P[3*b+1],P[3*a+2]-P[3*b+2]);
        if(q&&q[2]<.02&&(Math.abs(q[2])>.0035||L>(q[1]<3.6?.34:1.3)&&q[1]<9)&&L>.05){m=P.length/3;P.push(x,y,z);if(u)u.push((u[2*a]+u[2*b])/2,(u[2*a+1]+u[2*b+1])/2);if(c)c.push((c[a]+c[b])/2);const h=F.punkt(q[0],q[1]);P[3*m]=h.x;P[3*m+1]=h.y;P[3*m+2]=h.z;auf[m]=1;}}M.set(k,m);return m;};
    let geteilt=0;for(let t=0;t<T.length;t+=3){const a=T[t],b=T[t+1],d=T[t+2],x=mitte(a,b),y=mitte(b,d),z=mitte(d,a),n=(x>=0)+(y>=0)+(z>=0);if(!n){neu.push(a,b,d);continue;}geteilt++;
      if(n===3)neu.push(a,x,z,x,b,y,z,y,d,x,y,z);else if(n===1){if(x>=0)neu.push(a,x,d,x,b,d);else if(y>=0)neu.push(a,b,y,a,y,d);else neu.push(a,b,z,z,b,d);}else if(x<0)neu.push(d,z,y,z,a,b,z,b,y);else if(y<0)neu.push(a,x,z,x,b,d,x,d,z);else neu.push(b,y,x,x,y,d,x,d,a);}
    T=neu;if(!geteilt)break;}
  const n=P.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++)if(auf[i]){const q=F.lage(P[3*i],P[3*i+1],P[3*i+2]);if(!q)continue;const v=F.normale(q[0],q[1]);N[3*i]=v.x;N[3*i+1]=v.y;N[3*i+2]=v.z;}
  return{pos:new Float32Array(P),idx:n>65535?new Uint32Array(T):new Uint16Array(T),U:u,C:c,N};}
// ---------- Cockpitscheiben ----------
// vorn: Vorderansicht (x, y), seiten: Seitenriss (Abstand von der Nase, y); dritte Zahl = Eckradius. Masse aus den Netzen der Vorlagen, Formen nach den Fotos in ref/ geprüft.
const A34={vorn:[[.045,.785],[.865,.825],[.795,1.195],[.045,1.20]],seiten:[[[1.99,.79],[2.555,.682],[2.635,.690],[2.635,1.268],[2.405,1.268],[2.195,1.16],[1.99,.935]],[[2.688,.70],[3.30,.70],[3.30,1.05],[3.09,1.256],[2.688,1.256]]],r:.028,k:[.02,.31,.98]};
const SPEZ={a343:{t:'a343',...A34,stil:'weiss'},a346:{t:'a343',...A34,stil:'weiss'},a339:{t:'a343',...A34,stil:'maske',maskeV:{x:1.05,p:[[-.3,.70],[.5,.705],[.86,.72],[1.05,.660],[1.4,.62],[1.4,1.39],[1.05,1.356],[.86,1.285],[.4,1.288],[-.3,1.30]]}},
  a350:{t:'a350',stil:'maske',r:.06,vorn:[[.08,.43,.14],[.98,.50,.08],[.80,1.06,.06],[.08,1.005,.10]],seiten:[[[2.415,.475,.06],[3.04,.375,.06],[3.055,1.095,.07],[2.73,1.08,.10]],[[3.14,.385,.04],[3.26,.372,.10],[3.45,.45,.15],[3.575,.56,.10],[3.603,.70,.10],[3.55,.87,.15],[3.41,1.025,.15],[3.25,1.112,.06],[3.155,1.07,.04]]],k:[.40,.08,1.08],
    maskeV:{x:1.0,p:[[-.3,.345],[.45,.36],[.8,.405],[1.0,.445],[1.3,.44],[1.3,1.18],[1.0,1.155],[.5,1.10],[-.3,1.07]]},
    maske:[[1.60,.345],[2.3,.465],[2.5,.39],[2.77,.33],[3.0,.293],[3.24,.293],[3.42,.34],[3.53,.45],[3.62,.56],[3.665,.68],[3.62,.90],[3.53,1.05],[3.40,1.15],[3.2,1.172],[2.9,1.14],[2.6,1.08],[2.2,1.005],[1.60,.70]]},
  a380:{t:'a380',stil:'weiss',r:.04,vorn:[[.06,.30,.05],[.33,.285,.2],[.65,.33,.2],[.935,.43,.04],[.72,.825,.05],[.06,.75,.05]],seiten:[[[2.49,.245,.04],[2.97,.13,.05],[3.10,.17,.08],[3.10,.83,.05],[2.79,.83,.05],[2.49,.41,.04]],[[3.215,.13,.05],[3.55,.145,.2],[3.87,.20,.06],[3.905,.30,.06],[3.58,.80,.08],[3.47,.845,.08],[3.26,.845,.05]]],k:[.46,-.18,1.12]},
  // 17.26: L-777 und L-787 – Umrisse aus den Scheiben der Vorlagen gemessen
  b777:{t:'b777',stil:'weiss',r:.05,vorn:[[.055,.52],[1.05,.55],[.90,1.025],[.055,.99]],seiten:[[[1.99,.55],[2.54,.40],[2.73,1.02],[2.30,1.03]],[[2.64,.40],[3.15,.51,.10],[3.15,.99,.10],[2.84,1.02]]],k:[0,.08,1]},
  b789:{t:'b789',stil:'weiss',r:.07,vorn:[[.055,.44],[.96,.465],[.95,1.0],[.055,1.0]],seiten:[[[2.16,.47],[2.94,.39,.14],[3.44,.53,.12],[3.26,.92,.14],[2.68,1.0]]],k:[.16,.0,1]},
  b748:{t:'b748',stil:'weiss',r:.028,vorn:[[.05,2.655],[.45,2.60,.15],[.97,2.735],[.79,3.28],[.05,3.28]],seiten:[[[5.34,2.74],[6.02,2.66],[6.02,3.28],[5.83,3.28]],[[6.15,2.65],[6.63,2.59],[6.63,3.28],[6.15,3.28]]],k:[3.50,2.27,.92]}};
export const hautTyp=id=>SPEZ[id]&&flaeche(SPEZ[id].t)?SPEZ[id].t:null;
const RD=(pts,r0)=>{const n=pts.length,o=[];for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],r=p[2]??r0,la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),k=Math.min(r,la*.49,lb*.49),A=[p[0]+(a[0]-p[0])*k/la,p[1]+(a[1]-p[1])*k/la],B=[p[0]+(b[0]-p[0])*k/lb,p[1]+(b[1]-p[1])*k/lb];for(let q=0;q<=5;q++){const t=q/5,s=1-t;o.push([s*s*A[0]+2*s*t*p[0]+t*t*B[0],s*s*A[1]+2*s*t*p[1]+t*t*B[1]]);}}
  const e=[];for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],m=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.07));for(let q=0;q<m;q++)e.push([a[0]+(b[0]-a[0])*q/m,a[1]+(b[1]-a[1])*q/m]);}return e.filter((p,i)=>{const q=e[(i+1)%e.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-4;});};
// Umrisse als Winkel/Abstand für eine Seite (s = 1 rechts, −1 links)
const OV=new Map();function umrisse(id){if(OV.has(id))return OV.get(id);const S=SPEZ[id],F=flaeche(S.t),L=[RD(S.vorn,S.r).map(([x,y])=>F.vorn(x,y)),...S.seiten.map(P=>RD(P,S.r).map(([d,y])=>F.seite(d,y,1)))];OV.set(id,L);return L;}
// Ausschnitt der Haut unter den Scheiben, im Seitenriss (Shader): je Scheibe ein Vieleck [[d,y],…], 6 mm grösser als das Glas, damit der Rand unter der Dichtung liegt
export function ausschnitt(id){const S=SPEZ[id],F=flaeche(S.t),H=HAUT[S.t],U=umrisse(id),duenn=P=>{const o=[];let l=null;P.forEach((p,i)=>{if(!l||i===0||Math.hypot(p[0]-l[0],p[1]-l[1])>.03){o.push([+p[0].toFixed(3),+p[1].toFixed(3)]);l=p;}});return o;};
  return{seiten:U.slice(1).map(L=>duenn(L.map(([a,d])=>[d,F.punkt(a,d).y]))),vorn:duenn(RD(S.vorn,S.r)),dmax:Math.max(...U[0].map(q=>q[1]))+.12,maskeV:S.maskeV,xm:[H.x0,H.x1]};}
export const kappeBis=t=>KAPPE[t].d1+.1;
// Fenster, Fühler und andere Teile auf der Haut: um so viel versetzen, wie sich die Fläche darunter verschoben hat. Fenster 5 mm über die Haut, Fühler je Stück
export function aufsetzen(F,pos,idx,k){const n=pos.length/3,o=new Float32Array(pos),lg=i=>F.lage(pos[3*i],pos[3*i+1],pos[3*i+2]),setz=(i,q,h)=>{const p=F.punkt(q[0],q[1]),v=F.normale(q[0],q[1]);o[3*i]=p.x+v.x*h;o[3*i+1]=p.y+v.y*h;o[3*i+2]=p.z+v.z*h;};
  if(k==='win'){for(let i=0;i<n;i++){const q=lg(i);if(q&&q[1]<F.dE-.5&&Math.abs(q[2])<.12)setz(i,q,.005);}return o;}
  const par=new Int32Array(n).map((_,i)=>i),f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a];}return a;},ecke=new Map();for(let i=0;i<n;i++){const s=[0,1,2].map(e=>Math.round(pos[3*i+e]*400)).join();if(ecke.has(s))par[f(i)]=f(ecke.get(s));else ecke.set(s,i);}for(let t=0;t<idx.length;t+=3){par[f(idx[t+1])]=f(idx[t]);par[f(idx[t+2])]=f(idx[t]);}
  const m=new Map();for(let i=0;i<n;i++){const q=lg(i),c=f(i);if(!q||q[1]>8||Math.abs(q[2])>.6){m.set(c,null);continue;}const e=m.get(c);if(e===null)continue;if(!e||q[2]<e)m.set(c,q[2]);}
  for(let i=0;i<n;i++){const e=m.get(f(i)),q=lg(i);if(e==null||Math.abs(e)>.2)continue;const p=F.punkt(q[0],q[1]),dr=-e-.012,a=q[0];o[3*i]=pos[3*i]+Math.sin(a)*dr;o[3*i+1]=pos[3*i+1]+Math.cos(a)*dr;void p;}return o;}
export const maske=id=>SPEZ[id].maske;
const WM={},GEO=new Map();function wmat(){if(WM.fuge)return WM;const z=(c,r,m,f)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f});return Object.assign(WM,{glas:glas(.70),dicht:z(0x17191c,.7,0,-2),rand:z(0x9aa0a5,.45,.45,-3),hell:z(0xd9d8d2,.45,.35,-3),fuge:z(0x9ba1a7,.7,.05,-1),arm:new THREE.MeshStandardMaterial({color:0x8d9297,roughness:.45,metalness:.7}),blatt:new THREE.MeshStandardMaterial({color:0x101113,roughness:.8})});}
export function scheibenBau(id,body,dz=0,haut=null,nz=0,L=1,ai=false){/* ai: abgestellt oder im Verkehr – dunkles, undurchsichtiges Glas knapp über der Haut, kein Innenraum */const S=SPEZ[id],F=flaeche(S.t),W=wmat(),M=stoffe(),ge=id+(ai?'|ai':''),tief=ai?-.0025:.010;let G=GEO.get(ge);
  if(!G){const gl=[],di=[],ra=[],fu=[],la=[],ar=[],bl=[],weiss=S.stil==='weiss';
    for(const s of [1,-1]){umrisse(id).forEach((L0,k)=>{const L=L0.map(([a,d])=>[s*a,d]),nah=j=>{const A=umrisse(id).filter((_,i)=>i!==j).flat().map(([a,d])=>F.punkt(s*a,d));return p=>A.every(q=>q.distanceTo(p)>.115);},P=L.map(([a,d])=>F.punkt(a,d)),N=L.map(([a,d])=>F.normale(a,d));
        // Glas folgt der Haut, 1 cm tiefer
        let ca=0,cd=0;for(const [a,d] of L){ca+=a/L.length;cd+=d/L.length;}const ri=6,n=L.length,pos=[],nor=[],ix=[];for(let r=0;r<=ri;r++){const t=r/ri;for(let i=0;i<n;i++){const a=L[i][0]+(ca-L[i][0])*t,d=L[i][1]+(cd-L[i][1])*t,p=F.punkt(a,d),v=F.normale(a,d);pos.push(p.x-v.x*tief,p.y-v.y*tief,p.z-v.z*tief);nor.push(v.x,v.y,v.z);if(r===ri)break;}}
        for(let r=0;r<ri-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}for(let i=0;i<n;i++)ix.push((ri-1)*n+i,(ri-1)*n+(i+1)%n,ri*n);
        {const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),q=(v,i)=>v.fromArray(pos,i*3);q(A,ix[0]);q(B,ix[1]);q(C,ix[2]);if(B.sub(A).cross(C.sub(A)).dot(new THREE.Vector3(nor[0],nor[1],nor[2]))<0)for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t;}}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(ix);gl.push(g);
        la.push(leiste(P,N,[[.004,.002],[-.002,-.03]]));di.push(leiste(P,N,[[-.010,-.009],[-.003,.003],[.016,.0038],[.020,.001]]));ra.push(leiste(P,N,[[.0185,.0012],[.020,.0042],[weiss?.0255:.030,.0042],[weiss?.028:.033,.0008]]));if(weiss)fu.push(leiste(P,N,[[.056,.0007],[.060,.0007]],nah(k)));});
      // Scheibenwischer: Achse unter der Scheibe, Arm schräg nach aussen, Blatt liegt am unteren Rand
      {const Q=S.vorn,b=Q[0][1],o=Q[Q.length-3],pk=(x,y,h)=>{const [a,d]=F.vorn(s*x,y);return F.punkt(a,d).addScaledVector(F.normale(a,d),h);},stab=(A,B,r0,r1,L)=>{const d=B.clone().sub(A),l=d.length(),z=new THREE.CylinderGeometry(r1,r0,l,8);z.translate(0,l/2,0);z.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));z.translate(A.x,A.y,A.z);L.push(z);},xa=o[0]*.36,A=pk(xa,b-.055,.0),B=pk(xa+.02,b-.045,.040),kn=t=>{const x=o[0]*(.22+.70*t),y=b+.030+.105*t;return[x,y];},Pb=[],Ph=[];for(let i=0;i<=9;i++){const q=kn(i/9);Pb.push(pk(q[0],q[1],-.001));Ph.push(pk(q[0],q[1],.012));}
        const m0=kn(.5),C1=pk((xa+m0[0])/2+.03,(b-.045+m0[1])/2,.040),C=pk(m0[0],m0[1],.018);stab(A,B,.020,.016,ar);stab(B,C1,.010,.008,ar);stab(C1,C,.008,.006,ar);for(let i=0;i<9;i++){stab(Pb[i],Pb[i+1],.007,.007,bl);stab(Ph[i],Ph[i+1],.004,.004,ar);}}}
    const m=L=>{const g=L.length?mergeGeometries(L,false):null;for(const q of L)q.dispose();return g;};G={gl:m(gl),di:m(di),ra:m(ra),fu:m(fu),la:m(la),ar:m(ar),bl:m(bl)};GEO.set(ge,G);}
  if(haut){const q=new THREE.Mesh(kappe(S.t,nz,L),haut);q.position.z=dz;q.castShadow=q.receiveShadow=true;body.add(q);}
  const add=(g,m,n,o=0)=>{if(!g)return null;const q=new THREE.Mesh(g,m);q.position.z=dz;q.receiveShadow=true;q.renderOrder=o;q.name=n;body.add(q);return q;};
  if(!ai)add(G.la,M.laibung,'ckLaibung');add(G.di,W.dicht,'ckDichtung');add(G.ra,S.stil==='weiss'?W.rand:W.hell,'ckRand');add(G.fu,W.fuge,'ckFuge');add(G.ar,W.arm,'ckWischer').castShadow=true;add(G.bl,W.blatt,'ckWischerblatt');if(ai){add(G.gl,W.zu||(W.zu=glasZu()),'ckGlas');return G;}add(G.gl,W.glas,'ckGlas',2);
  const K=kanzel(0);K.position.set(F.xm(2),S.k[1],F.z0+S.k[0]+dz);K.scale.set(S.k[2],1,1);body.add(K);return G;}
