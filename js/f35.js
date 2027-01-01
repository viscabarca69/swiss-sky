// 17.32 (224): F/L-35 – Schweizer F-35A. Aussenmodell aus dem FlightGear-Modell F-35A (GPL v2; VooDoo, FGUK Development Dream Team, P. Jedvaj, D. Faber, F-GTUX, P. Amoroso),
// vereinfacht mit tools/f35/bau.mjs, Hautbild mit tools/f35/bild.py. Drehachsen aus F-35A.xml. x rechts, y oben, z nach hinten; Nullpunkt 1 m hinter dem der Vorlage
import * as THREE from 'three';
import {F35} from './f35dat.js';
import {flammen} from './jaeger.js';
import {glas} from './glas.js';
import {kabine} from './kabine.js';
import {LOWMEM as HANDY,einmal} from './device.js';
const DZ=-1,G_={},Q={},merk=(k,f)=>Q[k]||(Q[k]=f()),V=(x,y,z)=>new THREE.Vector3(x,y,z),S=THREE.MeshStandardMaterial,DEG=Math.PI/180;
let roh=null;
// Netz aus den gepackten Daten; sp = an der Mittelebene gespiegelt (rechte Klappen, Tore, Beine)
function netz(n,sp){const k=n+(sp?'|sp':'');if(G_[k])return G_[k];if(!roh){const s=atob(F35.b);roh=new Uint8Array(s.length);for(let i=0;i<s.length;i++)roh[i]=s.charCodeAt(i);}
  const q=F35.g.find(o=>o.n===n),P=new Uint16Array(roh.buffer,q.p,q.v*3),N=new Int8Array(roh.buffer,q.nn,q.v*3),U=new Uint16Array(roh.buffer,q.u,q.v*2),X=new Uint16Array(roh.buffer,q.x,q.i),p=new Float32Array(q.v*3),nn=new Float32Array(q.v*3),u=new Float32Array(q.v*2),sx=sp?-1:1;
  for(let i=0;i<q.v;i++){for(let j=0;j<3;j++){p[i*3+j]=(q.lo[j]+P[i*3+j]/65535*q.ex+(j===2?DZ:0))*(j?1:sx);nn[i*3+j]=N[i*3+j]/127*(j?1:sx);}u[i*2]=U[i*2]/65535;u[i*2+1]=1-U[i*2+1]/65535;}
  const ix=new Uint16Array(X);if(sp)for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(ix,1));
  {const c=new Float32Array(q.v*3).fill(1);if(q.c!=null)for(let i=0;i<q.v;i++)c[i*3]=c[i*3+1]=c[i*3+2]=roh[q.c+i]/255;g.setAttribute('color',new THREE.BufferAttribute(c,3));}/* Verdeckung: Einlauf und Schächte sind innen dunkel */return G_[k]=g;}
// Hautbild: wird einmal geladen; bis dahin gleichmässiges Grau
let HT=null;function hautbild(){if(HT)return HT;const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#75767a';x.fillRect(0,0,4,4);HT=new THREE.Texture(c);HT.colorSpace=THREE.SRGBColorSpace;HT.anisotropy=8;HT.needsUpdate=true;
  const im=new Image(),off=typeof window!=='undefined'&&window.__OFF&&window.__OFF.bild&&window.__OFF.bild('f35');im.onload=()=>{let q=im;if(HANDY){q=document.createElement('canvas');q.width=1024;q.height=1280;q.getContext('2d').drawImage(im,0,0,1024,1280);}HT.dispose();HT.image=q;HT.needsUpdate=true;if(HANDY)einmal(HT);for(const f of WARTE)f();WARTE.length=0;};im.src=off?'data:image/webp;base64,'+off:'bilder/f35.webp';return HT;}
const WARTE=[];export const f35Bild=()=>new Promise(r=>{hautbild();if(HT.image&&HT.image.width>4)r();else WARTE.push(r);});
// Gelenk: Drehung um die Achse a→b (Koordinaten der Vorlage: x hinten, y rechts, z oben)
const X=(x,y,z)=>V(y,z,x+DZ);
function gelenk(par,a,b,teile){const g=new THREE.Group(),o=X(...a),ax=X(...b).sub(o).normalize();g.position.copy(o);for(const m of teile){m.position.copy(o).negate();g.add(m);}par.add(g);return{g,ax,dreh(w){g.quaternion.setFromAxisAngle(ax,w);}};}
const N=15,NZ=5.02,NL=1.16,NY=.19;// Düse: 15 Lamellen mit gezackter Hinterkante
function ring(rE,aus){const p=[],uv=[],nz=9,nu=6,A=Math.PI*2/N;for(let k=0;k<N;k++)for(const zw of [0,1]){const b=A*(zw?.55:.80),m=k*A+(zw?A/2:0),tief=(aus?1:-1)*(zw?-.012:.006);
    const P=(u,s)=>{const d=(u-.5)*b,z0=aus?s:s,r=(aus?.615+(rE-.615)*Math.pow(z0,1.35):.585+(rE-.03-.585)*Math.pow(z0,1.1))+tief,zk=(zw?-.07:0)+(zw?0:.085*(.5-Math.abs(u-.5))*2-.045)*s;return[r*Math.cos(m+d),r*Math.sin(m+d)+NY,NZ+(NL-(aus?0:.02))*s+zk*s];};
    for(let j=0;j<nz;j++)for(let i=0;i<nu;i++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]];if(!aus)q.reverse();for(const [a,c] of q){p.push(...P(a/nu,c/nz));uv.push(a/nu*.48+(zw?.5:.01),1-c/nz);}}}
  return[p,uv];}
const ringNetz=aus=>merk('ring'+aus,()=>{const [a,uv]=ring(.535,aus),[b]=ring(.425,aus),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(b,3));h.computeVertexNormals();g.morphAttributes.position=[h.attributes.position];g.morphAttributes.normal=[h.attributes.normal];return g;});
export function baueF35({body,parts,AI,CT}){
  const haut=merk('haut',()=>new S({map:hautbild(),vertexColors:true,roughness:.60,metalness:.10,envMapIntensity:.85})),innen=merk('innen',()=>{const m=haut.clone();m.map=haut.map;m.side=THREE.DoubleSide;m.roughness=.7;m.metalness=.05;m.envMapIntensity=.6;return m;}),
    beinM=merk('bein',()=>new S({map:haut.map,vertexColors:true,roughness:.5,metalness:.25})),reifen=merk('reifen',()=>new S({map:haut.map,vertexColors:true,roughness:.85,metalness:0})),schacht=merk('schacht',()=>new S({map:haut.map,vertexColors:true,roughness:.8,side:THREE.DoubleSide,envMapIntensity:.35,color:0x9a9d9c})),
    hg=AI?merk('hgAI',()=>new S({color:0x231d12,roughness:.08,metalness:.35,envMapIntensity:1.1})):glas(.40,1.15,0x7a6640);
  const f=(n,m,sp)=>{const o=new THREE.Mesh(netz(n,sp),m);o.castShadow=o.receiveShadow=true;return o;},fest=(n,m,sp)=>{const o=f(n,m,sp);body.add(o);return o;};
  fest('rumpf',haut);fest('sensor',merk('sensor',()=>new S({color:0x3a2a14,roughness:.08,metalness:.6,envMapIntensity:1.2})));fest('schacht',schacht);fest('motor',innen);fest('tank',innen);
  const T=parts.f35={k:[],an:0};
  // Haube: vorn angeschlagen, öffnet nach vorn oben (35°)
  {const g=f('hglas',hg);g.castShadow=false;g.renderOrder=2;g.name='ckGlas';T.haube=gelenk(body,[-5.9,0,.9],[-5.9,-1,.9],[f('haube',haut),g]);}
  const paar=(n,m,a,b,w)=>{T[n]=[gelenk(body,a,b,[f(n+'L',m)]),gelenk(body,[a[0],-a[1],a[2]],[b[0],-b[1],b[2]],[f(n+'L',m,true)])];T[n].w=w;};
  paar('klappe',haut,[3.865,-1.901,.250],[3.170,-4.697,.258]);paar('fluegelk',haut,[2.70,-5.41,.52],[.76,-2.46,.51]);paar('hoehe',haut,[6.18,-.87,.32],[6.18,-1.87,.32]);
  T.seite=[gelenk(body,[5.633,-1.447,.55],[6.805,-2.103,2.26],[f('seiteL',haut)]),gelenk(body,[5.633,1.447,.55],[6.805,2.103,2.26],[f('seiteR',haut)])];
  paar('torB',innen,[-5.816,-.442,-.288],[-3.442,-.442,-.538]);paar('torV',innen,[.388,-2.209,.066],[1.717,-2.047,-.174]);paar('torH',innen,[2.723,-2.083,-.110],[1.913,-2.212,-.125]);
  // Fahrwerk: Bugbein schwenkt nach vorn (100°), Hauptbeine nach vorn (88°), die Räder drehen dabei flach
  parts.fj={legs:[]};const rad=(o,n,m,sp)=>{const g0=netz(n,sp);g0.computeBoundingBox();const c=g0.boundingBox.getCenter(V(0,0,0)),r=(g0.boundingBox.max.y-g0.boundingBox.min.y)/2,g=merk('rad'+n+(sp||''),()=>g0.clone().translate(-c.x,-c.y,-c.z)),w=new THREE.Group(),me=new THREE.Mesh(g,m);me.castShadow=true;w.add(me);w.position.copy(c).sub(o);w.userData.r=r;parts.wheels.push(w);return w;};
  const bein=(piv,sp,teile,dreh,rn,sg)=>{const o=X(...piv),g=new THREE.Group();g.position.copy(o);body.add(g);const l=new THREE.Group();g.add(l);for(const n of teile){const m=f(n,beinM,sp);m.position.copy(o).negate();l.add(m);}const tw=new THREE.Group();l.add(tw);tw.add(rad(o,rn,reifen,sp));if(!sg)T.lenk={tw,o};else{const m=f('fedL',beinM,sp);m.position.copy(o).negate();tw.add(m);}
    const L={g,q1:null,wp:tw,off:0,dreh,sg};parts.fj.legs.push(L);return L;};
  const B=bein([-3.74,0,.07],false,['bug','bugU'],100*DEG,'radB',0);{const m=f('bugA',beinM),o=X(-3.80,0,-.72);T.akt=new THREE.Group();T.akt.position.copy(o).sub(B.g.position);m.position.copy(o).negate();T.akt.add(m);B.g.children[0].add(T.akt);}
  bein([2.533,-1.964,.05],false,['beinL'],88*DEG,'radL',-1);bein([2.533,1.964,.05],true,['beinL'],88*DEG,'radL',1);
  // Düse und Nachbrenner
  const aussen=merk('aussen',()=>new S({map:CT(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[['#5c5b5d',0],['#6d6863',.2],['#7a6d60',.5],['#5d5450',.78],['#2f2b29',1]].forEach(([c,t])=>g.addColorStop(t,c));x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(16,14,13,.5)';x.fillRect(w*.5,0,w*.5,h);
      for(let i=0;i<420;i++){x.fillStyle=Math.random()<.5?'rgba(255,240,220,.05)':'rgba(15,10,8,.08)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,10+Math.random()*60);}for(const v of [.16,.36,.58]){x.fillStyle='rgba(12,10,9,.55)';x.fillRect(0,h*v,w*.5,3);x.fillStyle='rgba(255,245,230,.14)';x.fillRect(0,h*v+3,w*.5,2);}}),roughness:.5,metalness:.62,envMapIntensity:.8})),
    drin=merk('drin',()=>new S({map:CT(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[['#5a4c41',0],['#9d8f7d',.3],['#b9ad9a',.7],['#4b413a',1]].forEach(([c,t])=>g.addColorStop(t,c));x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<160;i++){x.fillStyle='rgba(30,20,14,.10)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*4,20+Math.random()*90);}}),roughness:.8,metalness:.1,envMapIntensity:.4,emissive:0xff7a2c,emissiveIntensity:0})),
    rohr=merk('rohr',()=>new S({color:0x4a3f37,roughness:.8,metalness:.25,side:THREE.DoubleSide,envMapIntensity:.35,emissive:0xff6a1e,emissiveIntensity:0})),halter=merk('halter',()=>new S({color:0x5b4d42,roughness:.6,metalness:.5,envMapIntensity:.5,emissive:0xff8a3c,emissiveIntensity:0})),turb=merk('turb',()=>new S({color:0x2a221d,roughness:.7,metalness:.3,envMapIntensity:.4,emissive:0xff6a1e,emissiveIntensity:0}));
  const D=parts.duese={ringe:[],glut:[drin,rohr,halter,turb],flam:[],zu:0,an:0},ad=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;body.add(o);return o;};D.ringe.push(ad(ringNetz(true),aussen),ad(ringNetz(false),drin));
  ad(merk('kragen',()=>{const g=new THREE.CylinderGeometry(.617,.675,.62,60,1,true);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.45+.02,.995);return g.rotateX(Math.PI/2).translate(0,NY,NZ-.27);}),aussen);
  ad(merk('rohrg',()=>new THREE.CylinderGeometry(.60,.60,1.5,40,1,true).rotateX(Math.PI/2).translate(0,NY,NZ-.70)),rohr);{const o=ad(merk('turbg',()=>new THREE.CircleGeometry(.6,40).translate(0,NY,NZ-1.4)),turb);o.castShadow=false;}
  if(!AI){for(const r of [.2,.42])ad(merk('fh'+r,()=>new THREE.TorusGeometry(r,.022,5,40).translate(0,NY,NZ-.75)),halter);for(let i=0;i<12;i++){const o=ad(merk('arm',()=>new THREE.BoxGeometry(.42,.018,.05).translate(.38,0,0)),halter);o.position.set(0,NY,NZ-.78);o.rotation.z=i*Math.PI/6;}}
  flammen(D,(g,m)=>{const o=ad(g,m);o.position.set(0,NY,NZ+NL-8.1);o.scale.set(1.36,1.36,1);return o;},[0]);
  if(!AI)body.add(kabine('f35',{x:0,y:1.06,z:-5.42,w:.42,vorn:-6.45,brett:.80,brettZ:-6.02,brettB:.34,brettV:.12,hinten:-4.45,boden:.10,bodenV:-6.3,wandC:0x1b1d1f,wandH:.8,knueppel:1,leute:[[0,-5.42,'helm']],sitzB:.42,c:0x26282a,schirme:[-.5,.5]}));
  parts.tueren=[{art:'haube',P:[-6.9,.9],winkel:-.61,teile:()=>T.haube.g.children.slice()}];f35Takt(parts,{onGround:true},1,x=>x,0,0);}
export function f35Takt(p,st,gp,SM,fl,dt){const T=p.f35,k=x=>Math.min(1,Math.max(0,x)),e=st.elev||0,a=st.ail||0,r=st.rud||0,t=st.airbrake||st.spoiler?1:0;
  p.abP=(p.abP||0)+Math.max(-dt*1.1,Math.min(dt*1.1,t-(p.abP||0)));const br=p.abP*p.abP*(3-2*p.abP);
  // Klappen wirken auch als Querruder; Vorflügel hängen mit den Klappen und mit viel Anstellwinkel
  const kl=T.klappe,kf=fl*32*DEG;kl[0].dreh(-(kf-a*18*DEG)*1);kl[1].dreh(kf+a*18*DEG);const v=(fl*14+Math.max(0,Math.min(20,(st.alpha||0)*57.3-6)))*DEG;T.fluegelk[0].dreh(-v*.9);T.fluegelk[1].dreh(v*.9);
  T.hoehe[0].dreh(e*22*DEG+a*7*DEG);T.hoehe[1].dreh(-e*22*DEG+a*7*DEG);
  // Luftbremse: beide Seitenruder schlagen gegensinnig aus (wie beim Vorbild, eine eigene Klappe gibt es nicht)
  T.seite[0].dreh(-r*28*DEG-br*30*DEG);T.seite[1].dreh(-r*28*DEG+br*30*DEG);
  const tb=SM(k(gp/.35)),tv=SM(k(gp/.12))*(1-SM(k((gp-.9)/.1))),th=SM(k(gp/.35));T.torB[0].dreh(-75*DEG*tb);T.torB[1].dreh(75*DEG*tb);T.torV[0].dreh(-80*DEG*tv);T.torV[1].dreh(80*DEG*tv);T.torH[0].dreh(90*DEG*th);T.torH[1].dreh(-90*DEG*th);
  for(const L of p.fj.legs){const q=1-(gp>=.999?1:gp<=.001?0:SM(k((gp-.16-(L.sg>0?.03:0))/.7)));L.g.visible=gp>.02;if(L.y0==null)L.y0=L.g.position.y;L.g.position.y=L.y0+(gp>.98?L.ct||0:0);
    L.g.children[0].rotation.x=L.dreh*q*(L.sg?1:1);if(L.sg)L.wp.rotation.y=L.sg*88*DEG*q;else{L.wp.rotation.y=0;T.akt.rotation.x=-110*DEG*q;}}
  if(T.auf!=null)T.haube.dreh(T.auf*35*DEG);}
