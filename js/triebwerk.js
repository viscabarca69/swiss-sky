// 16.28 (Punkt 45, Luis 24.12.: «sehen die Triebwerke ein bisschen komisch aus?»): Einlauf der Strahltriebwerke nach Fotos (ref/*/4_triebwerk*).
// Breite, blank polierte Lippe aus einem Stück, Einlaufkanal mit Lochblech und Einlaufring, Fan tief im Kanal, einzelne S-förmige Schaufeln mit
// heller Vorderkante, stumpfer Spinner mit Wirbel, dahinter die Leitschaufeln; bei Drehzahl verwischen die Schaufeln zur Scheibe.
import * as THREE from 'three';
import {einmal} from './device.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return einmal(t);};
const S=THREE.MeshStandardMaterial,C={},merk=(k,f)=>C[k]||(C[k]=f());
// je Triebwerk (Einheit: Gondelradius): rh Vorderkante, th engster Querschnitt, la/li Lippe aussen/innen (Länge), fd Fan-Ebene, n Schaufeln, cd Sehne, sw Pfeilung, sp Spinner [Radius, Länge], ring Farbe des Einlaufrings
export const TW={
  pw:{rh:0.9,th:0.795,la:0.2,li:0.24,fd:0.86,n:20,cd:0.3,sw:0.3,sp:[0.27,0.42],ring:'#6fb49c',lin:'#33373b',bl:0x6d7278,wirbel:1},// PW1100G: grüner Ring vor dem Fan (Swiss)
  t7k:{rh:0.905,th:0.8,la:0.2,li:0.24,fd:0.98,n:20,cd:0.3,sw:0.34,sp:[0.25,0.42],ring:'#565b60',lin:'#3c4044',bl:0x565b61,wirbel:2},
  txwb:{rh:0.905,th:0.8,la:0.17,li:0.22,fd:0.98,n:22,cd:0.29,sw:0.36,sp:[0.25,0.44],ring:'#6b7075',lin:'#5a5f64',bl:0x5d6268,wirbel:2},
  t9:{rh:0.9,th:0.79,la:0.16,li:0.22,fd:0.92,n:24,cd:0.27,sw:0.34,sp:[0.27,0.42],ring:'#62676c',lin:'#4a4f55',bl:0x5d6268,wirbel:2},
  t5:{rh:0.9,th:0.8,la:0.16,li:0.2,fd:0.82,n:26,cd:0.25,sw:0.2,sp:[0.27,0.42],ring:'#5a5f64',lin:'#4a4f54',bl:0x5d6268,wirbel:2},
  cfm:{rh:0.9,th:0.805,la:0.15,li:0.2,fd:0.72,n:36,cd:0.17,sw:0.1,sp:[0.3,0.5],ring:'#5a5f64',lin:'#4a4e53',bl:0x70757b,wirbel:1},
  gx:{rh:0.9,th:0.79,la:0.16,li:0.22,fd:0.78,n:18,cd:0.33,sw:0.42,sp:[0.27,0.4],ring:'#6d6250',lin:'#4a4e52',bl:0x5a5f65,wirbel:3},
  ge9:{rh:0.885,th:0.775,la:0.21,li:0.27,fd:0.98,n:22,cd:0.31,sw:0.52,sp:[0.21,0.31],ring:'#2f3338',lin:'#868b91',bl:0x33373c,wirbel:3}};// GE90-115B: helles Lochblech, 22 schwarze, stark geschwungene Schaufeln
TW.lf={rh:0.81,th:0.725,la:0.18,li:0.2,fd:1.2,n:40,cd:0.13,sw:0.08,sp:[0.21,0.3],ring:'#54595e',lin:'#3c4044',bl:0x6d7278,wirbel:0};// LF507 (Föhn)
export const twTyp=E=>E.a20n?'pw':E.t7k?'t7k':E.txwb?'txwb':E.t9?'t9':E.t5?'t5':E.c5c?'cfm':E.gx?'gx':E.ge9?'ge9':null;
const dreh=(p,s)=>{const g=new THREE.LatheGeometry(p.map(([r,z])=>new THREE.Vector2(Math.max(0.0005,r),z)),s||56);g.rotateX(Math.PI/2);return g;};
// Schaufeln: innen fast axial, aussen flach gestellt; Vorderkante läuft S-förmig (innen zurück, Spitze wieder vor), Farbe je Ecke: Vorderkante hell, Druckseite dunkler, Wurzel dunkel
export function schaufeln(rh,rt,n,cd,sw){const pos=[],idx=[],col=[],J=12,Q=6;
  for(let b=0;b<n;b++){const t0=b/n*Math.PI*2,B=pos.length/3;
    for(let j=0;j<=J;j++){const u=j/J,r=rh*0.97+(rt-rh*0.97)*u,st=(70-41*Math.pow(u,0.8))*Math.PI/180,s=2*Math.PI*r/n,c=Math.min(cd*(0.8+0.55*Math.sin(Math.PI*Math.min(1,0.12+u*0.72))-0.1*u*u),s*(1.5-0.55*u)/Math.max(0.25,Math.cos(st))),th=t0+sw*(0.95*u*u-0.62*u*u*u*u-0.2*u)/(0.5+0.5*u);
      for(let q=0;q<=Q;q++){const w=q/Q-0.5,cam=c*0.13*(1-4*w*w),a=w*c*Math.cos(st)+cam*Math.sin(st),dz=w*c*Math.sin(st)-cam*Math.cos(st)+(u<0.6?0:-(u-0.6)*c*0.5)+Math.sin(Math.PI*u)*c*0.12,t=th+a/r;
        pos.push(r*Math.cos(t),r*Math.sin(t),dz);const e=q===0?1.9:q===1?1.15:q===Q?0.5:0.86-0.07*q,g=e*(0.42+0.58*Math.min(1,u*1.6));col.push(g,g,g);}}
    for(let j=0;j<J;j++)for(let q=0;q<Q;q++){const a=B+j*(Q+1)+q,d=a+Q+1;idx.push(a,a+1,d+1,a,d+1,d);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;}
const lippeM=()=>merk('lip',()=>new S({map:cv(512,64,(x,w,h)=>{x.fillStyle='#e6e9ec';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){x.fillStyle=Math.random()<0.5?'rgba(255,255,255,0.05)':'rgba(60,66,74,0.05)';x.fillRect(Math.random()*w,Math.random()*h,30+Math.random()*90,1);}/* rundum gebürstet */
    x.fillStyle='rgba(40,46,54,0.5)';for(const u of [0.125,0.625])x.fillRect(u*w,0,1,h);x.fillStyle='rgba(50,56,62,0.35)';x.fillRect(0,0,w,1.4);x.fillRect(0,h-1.4,w,1.4);}),roughness:0.3,metalness:0.55,envMapIntensity:1.3}));
const kanalM=(k,t)=>merk('kan'+k,()=>{const m=new S({map:cv(1024,256,(x,w,h)=>{x.fillStyle=t.lin;x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,0.3)';for(let i=0;i<w;i+=4)for(let j=(i/4%2)*2;j<h;j+=4)x.fillRect(i,j,1.6,1.6);/* Lochblech */
    // v = 0 (unten im Bild) ist die Fan-Ebene: Einlaufring, davor feine Fuge
    const g=x.createLinearGradient(0,h*0.56,0,h);g.addColorStop(0,t.ring);g.addColorStop(1,'#1c2022');x.fillStyle=t.ring;x.fillRect(0,h*0.62,w,h*0.38);x.globalAlpha=0.35;x.fillStyle=g;x.fillRect(0,h*0.8,w,h*0.2);x.globalAlpha=1;
    x.fillStyle='rgba(10,12,14,0.75)';x.fillRect(0,h*0.615,w,2.5);x.fillRect(0,h*0.93,w,h*0.07);
    x.fillStyle='rgba(15,18,20,0.5)';for(const u of [0.03,0.36,0.7])x.fillRect(u*w,0,2,h*0.62);
    const o=x.createLinearGradient(0,0,0,h);o.addColorStop(0,'rgba(0,0,0,0)');o.addColorStop(1,'rgba(0,0,0,0.28)');x.fillStyle=o;x.fillRect(0,0,w,h);}),roughness:0.6,metalness:0.1,envMapIntensity:0.75});return m;});
// Hinter dem Fan: Leitschaufeln und Kernhaube, im Schatten
const leitM=()=>merk('leit',()=>new S({map:cv(512,512,(x,w)=>{const c=w/2;x.fillStyle='#07080a';x.fillRect(0,0,w,w);x.translate(c,c);for(let i=0;i<44;i++){x.save();x.rotate(i/44*Math.PI*2);const g=x.createLinearGradient(c*0.42,0,c,0);g.addColorStop(0,'#1a1d20');g.addColorStop(0.5,'#3c4146');g.addColorStop(1,'#2a2e32');x.fillStyle=g;x.beginPath();x.moveTo(c*0.42,-c*0.006);x.quadraticCurveTo(c*0.7,c*0.03,c,-c*0.012);x.lineTo(c,c*0.012);x.quadraticCurveTo(c*0.7,c*0.05,c*0.42,c*0.008);x.fill();x.restore();}
    x.fillStyle='#16191c';x.beginPath();x.arc(0,0,c*0.44,0,7);x.fill();x.strokeStyle='#4a4f55';x.lineWidth=3;x.stroke();}),roughness:0.6,metalness:0.4,envMapIntensity:0.5}));
const blattM=(k,t)=>merk('bl'+k,()=>new S({color:t.bl,roughness:0.36,metalness:0.72,side:THREE.DoubleSide,vertexColors:true,envMapIntensity:0.8}));
const spinnerM=k=>merk('spi'+k,()=>{const t=cv(512,256,(x,w,h)=>{// u = Umfang, oben im Bild die Spitze
    x.fillStyle='#17191c';x.fillRect(0,0,w,h);x.fillStyle='#e9e6da';if(k===1)for(let y=0;y<h*0.5;y++){const q=y/(h*0.5),u=(0.15+q*0.55)%1,b=w*(0.2-0.12*q)*Math.min(1,(1-q)*6);x.fillRect(u*w,y,b,1.4);if(u*w+b>w)x.fillRect(0,y,u*w+b-w,1.4);}
    if(k===2)for(let y=0;y<h*0.72;y++){const q=y/(h*0.72),u=(0.1+q*1.25)%1,b=w*(0.24-0.17*q)*Math.min(1,(1-q)*6);x.fillRect(u*w,y,b,1.4);if(u*w+b>w)x.fillRect(0,y,u*w+b-w,1.4);}/* Rolls-Royce-Form: lange, enger werdende Spirale */
    if(k===3)for(let y=0;y<h*0.5;y++){const q=y/(h*0.5),u=(0.1+q*0.95)%1,b=w*(0.34*Math.pow(1-q,1.4)+0.03)*Math.min(1,(1-q)*8);x.fillRect(u*w,y,b,1.4);if(u*w+b>w)x.fillRect(0,y,u*w+b-w,1.4);}/* General Electric: kurzes weisses Komma */
    if(k===2){x.fillStyle='#8d9298';x.fillRect(0,h*0.93,w,h*0.07);}x.fillStyle='rgba(120,126,132,0.5)';for(let i=0;i<20;i++)x.fillRect((i+0.5)/20*w,h*0.88,2,2);});t.flipY=false;return new S({map:t,roughness:0.38,metalness:0.25,envMapIntensity:0.7});});
// verwischte Schaufeln bei Drehzahl: matte Scheibe mit weichen Bögen, Deckung steigt mit der Drehzahl
const wischT=()=>merk('wisch',()=>{const t=cv(512,512,(x,w)=>{const c=w/2,g=x.createRadialGradient(c,c,c*0.3,c,c,c);g.addColorStop(0,'rgba(34,37,40,0.95)');g.addColorStop(0.35,'rgba(74,79,85,0.9)');g.addColorStop(0.75,'rgba(104,110,117,0.86)');g.addColorStop(0.96,'rgba(126,132,139,0.88)');g.addColorStop(1,'rgba(60,64,69,0.9)');x.fillStyle=g;x.beginPath();x.arc(c,c,c,0,7);x.fill();
    x.translate(c,c);for(let i=0;i<9;i++){x.save();x.rotate(i/9*Math.PI*2+0.13*(i%3));const q=x.createRadialGradient(c*0.62,0,0,c*0.62,0,c*0.42);q.addColorStop(0,i%2?'rgba(190,197,204,0.16)':'rgba(14,16,18,0.2)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.scale(1,0.5);x.beginPath();x.arc(c*0.62,0,c*0.42,0,7);x.fill();x.restore();}});return t;});
const wischM=()=>merk('wm',()=>new S({map:wischT(),transparent:true,opacity:0,depthWrite:false,roughness:0.45,metalness:0.55,envMapIntensity:0.7}));
// Gondelradius bei t (0–1) aus dem Profil
const nr=(NP,t)=>{for(let i=1;i<NP.length;i++)if(t<=NP[i].t){const a=NP[i-1],b=NP[i];return a.r+(b.r-a.r)*(t-a.t)/(b.t-a.t);}return NP[NP.length-1].r;};
// Gondelprofil vorne unter die Lippe ducken (sonst flimmern beide Flächen)
export function unterLippe(NP,R,len,k){const T=TW[k],tl=T.la*R/len,r1=nr(NP,tl),o=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;o.push({t:tl*(1-Math.cos(a)),r:(T.rh*R+(r1-T.rh*R)*Math.sin(a))*(i<8?0.982:1)});}
  return[...o,...NP.filter(p=>p.t>tl+0.004)];}
export function einlauf(body,parts,{E,k,x,cy,z1,NP}){const T=TW[k],R=E.r,G=(g,m,sch)=>{const o=new THREE.Mesh(g,m);o.position.set(x,cy,z1);if(sch)o.castShadow=true;body.add(o);return o;};
  const la=T.la*R,Ro=nr(NP,la/E.len)*1.002,Rh=T.rh*R,Rt=T.th*R,li=T.li*R,fd=T.fd*R,Rf=R*(T.th+0.028),P=[];
  for(let i=10;i>=0;i--){const a=i/10*Math.PI/2;P.push([Rh-(Rh-Rt)*Math.sin(a),li*(1-Math.cos(a))]);}for(let i=1;i<=10;i++){const a=i/10*Math.PI/2;P.push([Rh+(Ro-Rh)*Math.sin(a),la*(1-Math.cos(a))]);}
  G(dreh(P,72),lippeM(),1);
  const D=[];for(let i=0;i<=10;i++){const u=i/10,s=u*u*(3-2*u);D.push([Rf+(Rt-Rf)*s,fd+(li-fd)*u]);}G(dreh(D,64),kanalM(k,T));/* Kanal: vom Fan nach vorn, damit die Innenseite zeigt */
  G(dreh([[Rf,fd+0.34*R],[Rf,fd]],48),merk('hint',()=>new S({color:0x141618,roughness:0.8,metalness:0.2,envMapIntensity:0.2})));
  const lt=new THREE.CircleGeometry(Rf,48).rotateY(Math.PI);G(lt,leitM()).position.z=z1+fd+0.3*R;
  const b=G(schaufeln(T.sp[0]*R,Rf*0.985,T.n,T.cd*R,T.sw),blattM(k,T));b.position.z=z1+fd+0.06*R;parts.fans.push(b);
  // Spinner: Ellipse, vorne stumpf
  const Q=[],[rs,ls]=T.sp;for(let i=0;i<=14;i++){const u=1-i/14;Q.push([rs*R*Math.pow(1-Math.pow(u,k==='cfm'?1.25:1.7),0.72),ls*R*(1-u)]);}
  const s=G(dreh(Q,40),spinnerM(T.wirbel));s.position.z=z1+fd+0.06*R-ls*R*0.88;s.userData.spinner=1;parts.fans.push(s);
  const w=G(new THREE.CircleGeometry(Rf*0.985,48).rotateY(Math.PI),wischM().clone());w.position.z=z1+fd-0.02*R;w.visible=false;w.renderOrder=1;(parts.fanBlur=parts.fanBlur||[]).push({w,b});}

// ---------- 17.12 (177, Luis' Liste: «gezackter schwarzer Rand, violette Kegel, kein Blick ins Innere»): Triebwerke von hinten ----------
// Abgaskegel: angelaufener Stahl statt violett und blau, mit Schweissnähten, Blechstössen und Schrauben. art = Grundton
const TON={stahl:['#a19b93','#8f877d','#7d7369','#665e57'],dunkel:['#8f9297','#7b7e83','#696b70','#53555a'],braun:['#a0978c','#91826f','#7b6a58','#5f5348'],gold:['#a59a86','#a38d63','#8b744b','#63543c']};
export const kegelM=art=>merk('kegel'+art,()=>new S({map:cv(512,256,(x,w,h)=>{const T=TON[art],g=x.createLinearGradient(0,0,0,h);T.forEach((c,i)=>g.addColorStop(i/3,c));x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?'rgba(255,250,240,.035)':'rgba(40,30,25,.05)';x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*40,1);}
    for(const v of [.3,.72,.93]){x.fillStyle='rgba(45,36,30,.5)';x.fillRect(0,v*h,w,1.4);x.fillStyle='rgba(255,240,215,.28)';x.fillRect(0,v*h+1.6,w,1.2);const q=x.createLinearGradient(0,v*h-14,0,v*h+14);q.addColorStop(0,'rgba(90,80,120,0)');q.addColorStop(.5,'rgba(110,84,60,.22)');q.addColorStop(1,'rgba(90,80,120,0)');x.fillStyle=q;x.fillRect(0,v*h-14,w,28);}
    x.fillStyle='rgba(40,32,28,.45)';for(let i=0;i<6;i++)x.fillRect(i/6*w+9,h*.3,1.3,h*.7);for(let i=0;i<48;i++){x.beginPath();x.arc((i+.5)/48*w,h*.965,1.5,0,7);x.fill();}}),roughness:.44,metalness:.72,side:THREE.DoubleSide,envMapIntensity:.85}));
const tief=()=>merk('tief',()=>new S({color:0x6c7278,roughness:.55,metalness:.45,side:THREE.DoubleSide,envMapIntensity:.55})),heiss=()=>merk('heiss',()=>new S({color:0x7d6d5e,roughness:.5,metalness:.7,side:THREE.DoubleSide,envMapIntensity:.6}));
const turbM=()=>merk('turb',()=>new S({map:cv(512,512,(x,w)=>{const c=w/2;x.fillStyle='#0c0a09';x.fillRect(0,0,w,w);x.translate(c,c);for(let i=0;i<72;i++){x.save();x.rotate(i/72*Math.PI*2);const g=x.createLinearGradient(c*.5,0,c,0);g.addColorStop(0,'#2a221c');g.addColorStop(.6,'#5b4a3c');g.addColorStop(1,'#3a2f27');x.fillStyle=g;x.beginPath();x.moveTo(c*.4,-c*.004);x.lineTo(c,-c*.02);x.lineTo(c,c*.008);x.lineTo(c*.4,c*.004);x.fill();x.restore();}}),roughness:.6,metalness:.4,envMapIntensity:.4}));
// n Leitschaufeln zwischen ri und ra, Mitte bei z, Sehne c, Anstellung st, Dicke d
const kranz=(n,ri,ra,z,c,st,d)=>{const pos=[],nor=[],idx=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2,C=Math.cos(t),Q=Math.sin(t),b=pos.length/3,ux=-Q,uy=C,cs=Math.cos(st),sn=Math.sin(st);for(const [e,f] of [[-1,-1],[-1,1],[1,-1],[1,1]]){const r=e<0?ri:ra,q=f*c/2;for(const h of [-d/2,d/2]){const a=q*sn+h*cs,zz=z+q*cs-h*sn;pos.push(C*r+ux*a,Q*r+uy*a,zz);nor.push(ux*cs*Math.sign(h),uy*cs*Math.sign(h),-sn*Math.sign(h));}}
    const v=(e,f,h)=>b+(e*2+f)*2+h;for(const h of [0,1])idx.push(...(h?[v(0,0,h),v(1,0,h),v(1,1,h),v(0,0,h),v(1,1,h),v(0,1,h)]:[v(0,0,h),v(1,1,h),v(1,0,h),v(0,0,h),v(0,1,h),v(1,1,h)]));for(const f of [0,1])idx.push(v(0,f,0),v(1,f,0),v(1,f,1),v(0,f,0),v(1,f,1),v(0,f,1));}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g;};
// Blick hinein: Leitschaufeln im Nebenstrom, Streben und letzte Turbinenstufe in der Kerndüse. Masse in Metern, z ab Gondelvorderkante z1
export function hinten(body,{x,cy,z1,ra,ri,zf,rd,rk,zd,t}){const add=(g,m,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,cy,z1+z);body.add(o);return o;},T=t;
  if(ra>ri)add(kranz(44,ri,ra,0,ra*.2,.22,ra*.012),tief(),zf);
  if(rd>rk){add(kranz(14,rk*.98,rd*1.02,0,T*.55,.12,rd*.03),heiss(),zd-T*.45);add(new THREE.RingGeometry(rk*.9,rd*1.06,48),turbM(),zd-T);add(new THREE.CylinderGeometry(rd,rd*1.05,T,44,1,true).rotateX(Math.PI/2),heiss(),zd-T/2);add(new THREE.CylinderGeometry(rk,rk,T,36,1,true).rotateX(Math.PI/2),heiss(),zd-T/2);}}
