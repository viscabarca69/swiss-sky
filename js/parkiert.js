// Abgestellte Flugzeuge (aus main.js herausgelöst, 16.22): je Typ ein Vorbild in drei Feinheiten, gezeichnet als InstancedMesh.
// 16.22: Bisher zeichnete jede Gruppe bis 700 m das volle Netz (bis 75 000 Dreiecke je Flugzeug, zusammen 1–2 Millionen je Bild) und danach nur mit weniger
// Zeichenaufrufen, nicht mit weniger Dreiecken. Auf Laptop-Grafik war das der grösste Bremser. Jetzt entscheidet jedes Flugzeug einzeln nach Distanz:
// nah = volles Netz, mittel = rund 10 000, fern = rund 2000 Dreiecke. Die vereinfachten Netze sind vorgerechnet (data/ck/lod.bin aus tools/mklod.mjs):
// nur Eckpunkt-Nummern, die Ecken selbst stammen vom Modell. Passt eine Liste nicht mehr zum Modell, wird es grob gerastert vereinfacht.
import {hinstellen} from './standlage.js';
import * as THREE from 'three';
import {dfetch} from './dataload.js';
import {FERN,LOWMEM,MOBILE} from './device.js';
import {fromLocal} from './worldgen.js';
const DEG=Math.PI/180,OFF=typeof window!=='undefined'&&window.__OFF||null;
export function createParkiert(ctx){const {scene,PLANES,buildModel,bakeModel}=ctx;
const PTPL=new Map(),PARKED=[],TYP=new Map();
// Drehkörper (Triebwerke, Reifen, Spinner) für abgestellte Flugzeuge gröber: jeder zweite Profilpunkt, höchstens 24 Segmente.
// Nur wenn die Geometrie nachweislich ein unveränderter Drehkörper ist (gleiche Punkte bei voller Auflösung, Drehung wiedergefunden) –
// der Rumpf ist zwar auch ein Drehkörper, wird danach aber verformt und bleibt deshalb unangetastet.
function lowLathe(root){const C=new Map();let n0=0,n1=0;const ROT=[null,'x','z','-x','-z'],rot=(n,r)=>{if(r==='x')n.rotateX(Math.PI/2);else if(r==='z')n.rotateZ(Math.PI/2);else if(r==='-x')n.rotateX(-Math.PI/2);else if(r==='-z')n.rotateZ(-Math.PI/2);return n;};
  root.traverse(o=>{if(!o.isMesh||!o.geometry||o.geometry.type!=='LatheGeometry')return;const g=o.geometry,pa=g.parameters;if(!pa||!pa.points)return;
    if(!C.has(g)){let best=null;const P=pa.points,A=g.attributes.position.array;
      if(P.length>=12||pa.segments>24)for(const r of ROT){const f=rot(new THREE.LatheGeometry(P,pa.segments,pa.phiStart,pa.phiLength),r),B=f.attributes.position.array;let same=B.length===A.length;
        for(let i=0;same&&i<A.length;i+=7)if(Math.abs(A[i]-B[i])>1e-4)same=false;f.dispose();
        if(same){best=rot(new THREE.LatheGeometry(P.filter((q,i)=>i%2===0||i===P.length-1),Math.min(pa.segments,24),pa.phiStart,pa.phiLength),r);break;}}
      C.set(g,best);}
    const n=C.get(g);n0+=g.index?g.index.count:0;if(n)o.geometry=n;n1+=o.geometry.index?o.geometry.index.count:0;});
  window.__lowLathe=(window.__lowLathe||0)+(n0-n1)/3;return root;}
function parkTemplate(id){let t=PTPL.get(id);if(t)return t;const m=bakeModel(lowLathe(buildModel(id,{ai:true}))),pr=m.userData.parts;if(pr&&pr.lights)pr.lights.P.visible=false;m.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(m),parts=[];
  // abgestellte Flugzeuge sparsamer: Lack ohne Klarlack-Schicht (MeshStandard statt Physical), Kleinteile (< 10 cm) weg,
  // Schatten nur von grossen Teilen – spart an grossen Flughäfen viel Grafikleistung
  const SM=new Map(),std=mt=>{if(!mt||!mt.isMeshPhysicalMaterial)return mt;if(SM.has(mt))return SM.get(mt);const n=new THREE.MeshStandardMaterial();
    for(const k of ['color','map','roughness','metalness','envMapIntensity','normalMap','normalScale','roughnessMap','metalnessMap','emissive','emissiveMap','emissiveIntensity','transparent','opacity','alphaTest','side','vertexColors','polygonOffset','polygonOffsetFactor','polygonOffsetUnits'])if(mt[k]!==undefined)n[k]=mt[k]&&mt[k].clone&&!mt[k].isTexture?mt[k].clone():mt[k];
    if(Object.prototype.hasOwnProperty.call(mt,'onBeforeCompile')){n.onBeforeCompile=mt.onBeforeCompile;n.customProgramCacheKey=()=>mt.customProgramCacheKey()+'|park';}/* 15.22 (28e): Lackierung der FG-Haut steckt im Shader */
    SM.set(mt,n);return n;};
  m.traverse(o=>{if(!o.isMesh)return;for(let q=o;q;q=q.parent)if(!q.visible)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const sc=o.matrixWorld.getMaxScaleOnAxis(),r=g.boundingSphere.radius*sc;
    if(r<0.1)return;o.material=Array.isArray(o.material)?o.material.map(std):std(o.material);const q0=[].concat(o.material)[0];if(r<1.5||q0.side===THREE.BackSide||q0.isMeshBasicMaterial||q0.emissive&&q0.emissive.getHex()&&r<12)o.castShadow=false;/* 15.53: Innenflächen und Lampenbänder liegen im Schatten der Hülle */parts.push(o);});
  // 15.52 (Punkt 12): einfarbige Teile ohne Textur zu einem Netz mit Farbe je Ecke – vorher ein Zeichenaufruf je Material und Flugzeuggruppe
  {const one=new Map(),rest=[];for(const o of parts){const q=o.material;if(Array.isArray(q)||!q.isMeshStandardMaterial||q.map||q.normalMap||q.roughnessMap||q.transparent||q.alphaTest>0||q.vertexColors||(q.emissive&&q.emissive.getHex()&&q.emissiveIntensity>0)||q.polygonOffset||Object.prototype.hasOwnProperty.call(q,'onBeforeCompile')||o.renderOrder){rest.push(o);continue;}
      const k=(q.metalness>0.55?'m':'p')+(o.castShadow?'s':'')+(q.side===THREE.BackSide?'b':'');if(!one.has(k))one.set(k,[]);one.get(k).push(o);}
    for(const [k,L] of one){if(L.length<2){rest.push(...L);continue;}const pos=[],nor=[],col=[],ix=[];let r=0,mt=0,w=0,dbl=false;const v=new THREE.Vector3(),n3=new THREE.Matrix3();for(const o of L){const g=o.geometry,p=g.attributes.position,nn=g.attributes.normal,b=pos.length/3,c=o.material.color;n3.getNormalMatrix(o.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(nn,i).applyMatrix3(n3).normalize();nor.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);}
        const I=g.index,fl=o.matrixWorld.determinant()<0,nI=I?I.count:p.count;for(let i=0;i<nI;i+=3){const a=b+(I?I.getX(i):i),e=b+(I?I.getX(i+1):i+1),f=b+(I?I.getX(i+2):i+2);if(fl)ix.push(e,a,f);else ix.push(a,e,f);}r+=o.material.roughness*p.count;mt+=o.material.metalness*p.count;w+=p.count;if(o.material.side===THREE.DoubleSide)dbl=true;}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeBoundingSphere();
      const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:r/w,metalness:mt/w,side:k.endsWith('b')?THREE.BackSide:dbl?THREE.DoubleSide:THREE.FrontSide}));mm.castShadow=L[0].castShadow;mm.updateMatrixWorld(true);rest.push(mm);}
    parts.length=0;parts.push(...rest);}
  // 15.53: Seitenflosse und Seitenruder (je zwei Bildseiten, gleiche Bilder) zu einem Netz: 2 statt 4 Zeichenaufrufe, im Schatten ebenso
  {const by=new Map();for(const o of parts){if(!Array.isArray(o.material)||o.material.length!==2)continue;const k=o.material.map(q=>(q.map?q.map.uuid:'')+q.color.getHexString()+q.side+q.vertexColors+q.roughness+Object.prototype.hasOwnProperty.call(q,'onBeforeCompile')).join()+Object.keys(o.geometry.attributes).sort()+o.renderOrder;if(!by.has(k))by.set(k,[]);by.get(k).push(o);}
    for(const L of by.values()){if(L.length<2||L.some(o=>o.matrixWorld.determinant()<0||Object.prototype.hasOwnProperty.call(o.material[0],'onBeforeCompile')))continue;const A={},ix=[[],[]];let n=0;for(const o of L){const g=o.geometry.clone().applyMatrix4(o.matrixWorld),I=g.index;for(const a in g.attributes){const at=g.attributes[a],q=A[a]||(A[a]={s:at.itemSize,v:[]});for(let i=0;i<at.count;i++)for(let c=0;c<at.itemSize;c++)q.v.push(at.getComponent(i,c));}
        for(const G of g.groups){const T=ix[G.materialIndex];for(let i=G.start;i<Math.min(G.start+G.count,I?I.count:g.attributes.position.count);i++)T.push(n+(I?I.getX(i):i));}n+=g.attributes.position.count;g.dispose();}
      const g=new THREE.BufferGeometry();for(const a in A)g.setAttribute(a,new THREE.Float32BufferAttribute(A[a].v,A[a].s));g.setIndex([...ix[0],...ix[1]]);g.addGroup(0,ix[0].length,0);g.addGroup(ix[0].length,ix[1].length,1);g.computeBoundingSphere();
      const q=new THREE.Mesh(g,L[0].material);q.castShadow=L.some(o=>o.castShadow);q.renderOrder=L[0].renderOrder;q.updateMatrixWorld(true);parts.splice(0,parts.length,...parts.filter(o=>!L.includes(o)),q);}}
  t={m,parts,box};PTPL.set(id,t);return t;}
// 15.53 (Punkt 12): Fernmodell für abgestellte Flugzeuge ab 700 m. Rumpf, Fenster und Beschriftung (grosse Texturen, eigener Shader) bleiben, alle Kleinteile
// werden ein einziges Netz mit Farbe je Ecke (Textur → Durchschnittsfarbe); Lampen und drehende Fans entfallen. Rund 22 → 4 Zeichenaufrufe je Typ.
const TEXC=new Map();function texAvg(t){let c=TEXC.get(t);if(c)return c;c=new THREE.Color(1,1,1);try{const q=document.createElement('canvas');q.width=q.height=8;const x=q.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0,8,8);
    const d=x.getImageData(0,0,8,8).data;let r=0,g=0,b=0,a=0;for(let i=0;i<256;i+=4){const w=d[i+3];r+=d[i]*w;g+=d[i+1]*w;b+=d[i+2]*w;a+=w;}if(a)c.setRGB(r/a/255,g/a/255,b/a/255,THREE.SRGBColorSpace);}catch(e){/* ohne Bild: weiss */}TEXC.set(t,c);return c;}
function parkFern(parts,rMin=0.5){const keep=new Set(),mix=[];for(const o of parts){const M=[].concat(o.material),q=M[0],g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis();
    if(!q.isMeshStandardMaterial&&!q.isMeshBasicMaterial){if(q.isShaderMaterial)continue;keep.add(o);continue;}const at=q.transparent||q.alphaTest>0;if(r<(at?2.5:rMin))continue;const w=q.map&&q.map.image?q.map.image.width:0;
    if(at||w>1024||o.material.length||Object.prototype.hasOwnProperty.call(q,'onBeforeCompile')){keep.add(o);continue;}mix.push(o);}
  if(mix.length<2)return{keep:new Set(parts),mesh:null};const pos=[],nor=[],col=[],ix=[],v=new THREE.Vector3(),n3=new THREE.Matrix3(),c=new THREE.Color();
  for(const o of mix){const g=o.geometry,p=g.attributes.position,nn=g.attributes.normal,vc=g.attributes.color,b=pos.length/3,M=[].concat(o.material),q=M[0],back=q.side===THREE.BackSide,fl=(o.matrixWorld.determinant()<0)!==back;n3.getNormalMatrix(o.matrixWorld);
    const C=q.color.clone();if(q.map&&q.map.image)C.multiply(texAvg(q.map));
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y,v.z);if(nn)v.fromBufferAttribute(nn,i).applyMatrix3(n3).normalize();else v.set(0,1,0);if(back)v.negate();nor.push(v.x,v.y,v.z);c.copy(C);if(vc&&q.vertexColors){c.r*=vc.getX(i);c.g*=vc.getY(i);c.b*=vc.getZ(i);}col.push(c.r,c.g,c.b);}
    const I=g.index,nI=I?I.count:p.count;for(let i=0;i<nI;i+=3){const a=b+(I?I.getX(i):i),e=b+(I?I.getX(i+1):i+1),f=b+(I?I.getX(i+2):i+2);if(fl)ix.push(e,a,f);else ix.push(a,e,f);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.5,metalness:0.2,side:THREE.DoubleSide}));mesh.castShadow=true;mesh.updateMatrixWorld(true);return{keep,mesh};}
// 15.44: Abstand Drehpunkt–Nase je Typ (m), damit die Standplätze ohne fertiges Modell stimmen; die Modelle selbst entstehen nach dem Start (parkLate prüft die Werte)
const NOSE={l380:27.36,l350:27.97,l340:26.88,l747:35.91,l777:33.42,l787:28.0,l330:26.88,l320:17.48,l32n:15.16,titlis:5.6,m24:8.05,foehn:13.2,alpina:2.48,saentis:2.8};
// 17.39 (239): Räder je Typ [Bug z, Haupt z, halbe Spurweite] – auch abgestellte Flugzeuge stehen auf geneigtem Boden mit allen Rädern auf
const RAD={l320:[-12.5,4.5,3.8],l32n:[-10.1,2.6,3.8],l330:[-20.7,4.5,5.7],l340:[-20.7,4.5,5.7],l346:[-26.9,4.7,5.7],l350:[-23.4,5.4,5.4],l747:[-28.1,1.8,5.5],l380:[-22.3,7.2,5.5],l777:[-27.1,3.6,5.6],l787:[-22.9,3.1,4.8],foehn:[-10.5,1.1,2.3],m24:[-6.4,.5,1.4],titlis:[-3.1,.4,2.2],alpina:[-1.4,.2,1.1],saentis:[-2,.2,1.8],porter:[-.8,6.8,1.5],ju52:[-.8,12.2,2],feuer:[-6,1.1,2.4],fl18:[-2.8,2.6,1.6],fl35:[-4.7,1.4,2.1],segler:[-.1,4,0]};
const steh=(m,id)=>{const q=RAD[id];if(!q)return;hinstellen(m,ctx.S,q[1]>6&&q[2]<=2?[{nose:1,x:-q[2],z:q[0]},{nose:1,x:q[2],z:q[0]},{x:0,z:q[1]}]:[{nose:1,x:0,z:q[0]},{x:-q[2],z:q[1]},{x:q[2],z:q[1]}],PLANES[id].gearH);};
function addParked(id,A,along,across,rot,nose,abs){const m=new THREE.Object3D();m.userData.parkId=id;let info=null;
  // echte Standplätze (Weltkoordinaten + Kurs in Grad)
  if(abs){m.position.set(abs.x,ctx.S.heightAt(abs.x,abs.z)+PLANES[id].gearH,abs.z);m.rotation.y=-abs.h*DEG;steh(m,id);scene.add(m);PARKED.push({id,m,A,along:2000,rot:0,abs:true,h:0,fest:!abs.frei});return{m};}if(nose){const nf=NOSE[id]??-parkTemplate(id).box.min.z;across=Math.sign(nose)*(Math.abs(nose)-nf);info={nf,across};}const p=fromLocal(A,along,across);m.position.set(p.x,A.elev+PLANES[id].gearH,p.z);m.rotation.y=-A.a+rot;steh(m,id);
  scene.add(m);PARKED.push({id,m,A,along,rot});return Object.assign(info||{},{m});}
// ---------- vereinfachte Netze ----------
let LOD=null,lodP=null;const lodStart=()=>lodP||(lodP=(async()=>{try{let b;const B=OFF&&OFF.ck&&OFF.ck('lod');if(B){const s=atob(B),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);b=u.buffer;}else{const r=await dfetch('data/ck/lod.bin');if(!r.ok)throw new Error('lod.bin '+r.status);b=await r.arrayBuffer();}
    b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));LOD={J,b,o:Math.ceil((4+n)/4)*4};}catch(e){console.warn('Fernmodelle:',e.message);}})());
// Notlösung: Ecken auf ein Raster ziehen, entartete Dreiecke weglassen
function raster(g,z){const p=g.attributes.position,I=g.index,n=I?I.count:p.count,C=new Map(),out=[],rep=i=>{const k=Math.round(p.getX(i)/z)+','+Math.round(p.getY(i)/z)+','+Math.round(p.getZ(i)/z);let r=C.get(k);if(r===undefined)C.set(k,r=i);return r;};
  for(let i=0;i<n;i+=3){const a=rep(I?I.getX(i):i),b=rep(I?I.getX(i+1):i+1),c=rep(I?I.getX(i+2):i+2);if(a!==b&&b!==c&&a!==c)out.push(a,b,c);}return Uint32Array.from(out);}
// Schlüssel: Typ, Stufe, laufende Nummer, Zahl der Ecken und Dreiecke (ändert sich das Modell, passt er nicht mehr)
const lodKey=(id,l,i,g)=>`${id}|${l}|${i}|${g.attributes.position.count}|${g.index?g.index.count:0}`;
function einfach(id,l,i,o){const g=o.geometry,k=lodKey(id,l,i,g),e=LOD&&LOD.J[k];let ix;if(e)ix=e[2]===4?new Uint32Array(LOD.b,LOD.o+e[0],e[1]):new Uint16Array(LOD.b,LOD.o+e[0],e[1]);
  else{if(Array.isArray(o.material)||(g.index?g.index.count:g.attributes.position.count)<900)return g;if(LOD)console.warn('Fernmodell fehlt:',k,'– node tools/mklod.mjs');ix=raster(g,(l===1?0.12:0.4)/Math.max(1e-3,o.matrixWorld.getMaxScaleOnAxis()));}
  const q=new THREE.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(new THREE.BufferAttribute(ix,1));q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;return q;}
// Teile je Stufe: 0 = alles, 1/2 = grosse bemalte Teile + ein Netz aus allem anderen
function stufen(id){const T=parkTemplate(id);if(T.st)return T.st;const st=[T.parts.map(o=>({g:o.geometry,m:o.material,w:o.matrixWorld,s:o.castShadow,ro:o.renderOrder}))];
  for(const [l,r] of [[1,0.25],[2,0.6]]){const F=parkFern(T.parts,r),L=[...F.keep];if(F.mesh)L.push(F.mesh);st.push(L.map((o,i)=>({g:einfach(id,l,i,o),m:o.material,w:o.matrixWorld,s:o.castShadow&&l===1,ro:o.renderOrder,q:o})));}
  return T.st=st;}
// ---------- Zeichnen ----------
const D0=170,D1=750,D2=13000,_I=new THREE.Matrix4();
async function finalize(wait,mehr=[]){const FL=ctx.FLUG;if(!(FL&&FL.da))await lodStart();const by=new Map(mehr.map(id=>[id,[]]));for(const p of PARKED){if(!by.has(p.id))by.set(p.id,[]);by.get(p.id).push(p);}
  for(const [id,L] of by){if(TYP.has(id))continue;/* 17.29: am Handy nur Typen mit fertig gerechnetem Bild – F/L-18, Wasserflugzeug und Tante Ju aus dem vollen Modell brauchten rund 60 MB */if(LOWMEM&&MOBILE&&FL&&FL.da&&!FL.hat(id)){for(const p of L){p.weg=true;p.m.visible=false;}continue;}const fertig=FL&&FL.hat(id),T=fertig?{box:FL.T.get(id).box}:parkTemplate(id);if(fertig)PTPL.set(id,T);{const nf=-T.box.min.z;if(NOSE[id]!=null&&Math.abs(NOSE[id]-nf)>0.05)console.warn('NOSE veraltet:',id,nf.toFixed(2));}if(wait&&!fertig)await wait();
    const st=fertig?FL.T.get(id).L.map((g,l)=>[{g:g.alles,m:FL.T.get(id).m,w:_I,s:l<2,ro:0}]):stufen(id);if(wait)await wait();const N=L.length,ims=st.map((S,l)=>S.map(e=>{const im=new THREE.InstancedMesh(e.g,e.m,N);im.castShadow=e.s;im.receiveShadow=l<2;im.renderOrder=e.ro;im.frustumCulled=false;im.matrixAutoUpdate=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.count=0;im.visible=false;im.name='parkiert';im.userData.w=e.w;im.userData.fest=1;scene.add(im);return im;}));
    if(fertig){// weicher Schatten als vierte Schicht
      const im=FL.schatten(id,N);im.frustumCulled=false;im.matrixAutoUpdate=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.count=0;im.visible=false;im.userData.w=new THREE.Matrix4().makeTranslation(0,0.1-PLANES[id].gearH,0);im.userData.fest=1;scene.add(im);T.sch=im;}
    for(const p of L){p.m.updateWorldMatrix(true,false);p.c=new THREE.Vector3().setFromMatrixPosition(p.m.matrixWorld);p.l=-1;}
    const hx=T.box.max.x-T.box.min.x,hz=T.box.max.z-T.box.min.z;TYP.set(id,{id,L,ims,sch:T.sch,ks:'',r:Math.hypot(hx,hz)/2,key:['','','']});}}
const _f=new THREE.Frustum(),_pm=new THREE.Matrix4(),_s=new THREE.Sphere(),_M=new THREE.Matrix4();let zoom=1;
let grossNah=false;function tick(cam){let gn=1e9;const cp=cam.position,z=zoom=Math.max(1,0.577/Math.tan(cam.fov*DEG/2))*FERN.k;cam.updateMatrixWorld();_f.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const T of TYP.values()){const J=[[],[],[]];for(let i=0;i<T.L.length;i++){const p=T.L[i];if(!p.m.visible)continue;const d=p.c.distanceTo(cp)-T.r;if(T.r>14&&d<gn)gn=d;if(ctx.FLUG)ctx.FLUG.nah(T.id,d);if(d>D2*z)continue;
      _s.center.copy(p.c);_s.radius=d<900?T.r*3+60:T.r+8;/* nah: Schatten kann ins Bild fallen, auch wenn das Flugzeug daneben steht */if(!_f.intersectsSphere(_s))continue;
      const h=p.l===0?1.08:1,h1=p.l===1?1.08:1;p.l=d<D0*z*h?0:d<D1*z*h1?1:2;J[p.l].push(i);}
    for(let l=0;l<3;l++){const k=J[l].join();if(k===T.key[l])continue;T.key[l]=k;for(const im of T.ims[l]){J[l].forEach((i,n)=>im.setMatrixAt(n,_M.multiplyMatrices(T.L[i].m.matrixWorld,im.userData.w)));im.count=J[l].length;im.visible=im.count>0;im.instanceMatrix.needsUpdate=true;}}
    if(T.sch){const A=[...J[0],...J[1]],k=A.join();if(k!==T.ks){T.ks=k;const im=T.sch;A.forEach((i,n)=>im.setMatrixAt(n,_M.multiplyMatrices(T.L[i].m.matrixWorld,im.userData.w)));im.count=A.length;im.visible=im.count>0;im.instanceMatrix.needsUpdate=true;}}}grossNah=gn<(grossNah?70:35);}
// Fernmodell als gewöhnliche Netze (für den Verkehr)
function fern(id,l){if(!TYP.has(id)||ctx.FLUG&&ctx.FLUG.hat(id))return null;const g=new THREE.Group();for(const e of stufen(id)[l]){const q=new THREE.Mesh(e.g,e.m);q.castShadow=false;q.renderOrder=e.ro;q.matrixAutoUpdate=false;q.matrix.copy(e.w);g.add(q);}return g;}
function vis(p,v){p.m.visible=v&&!p.weg;}
// 16.24: Die echten Gebäude kommen erst nach dem Start dazu. Flugzeuge, die dann in einem stecken, auf einen freien Platz daneben stellen – oder weglassen
async function entwirren(W,paved,wait){let um=0,weg=0;
  for(const p of PARKED){const T=PTPL.get(p.id);if(!T)continue;const B=T.box,M=p.m,x=M.position.x,z=M.position.z,ry=M.rotation.y,R=Math.max(B.max.x,B.max.z,-B.min.z),weit=p.fest?0:Math.min(170,R*4+20),e=R+weit+6,tri=W.grund(x-e,z-e,x+e,z+e);
    const Q=[];for(let i=0;i<=8;i++)Q.push([0,B.min.z+(B.max.z-B.min.z)*i/8]);for(const s of [-1,-0.66,-0.33,0.33,0.66,1])Q.push([B.max.x*s,B.max.z*0.08],[B.max.x*s*0.35,B.max.z*0.93]);
    const drin=(px,pz)=>{for(let q=0;q<tri.length;q+=6){const ax=tri[q],az=tri[q+1],bx=tri[q+2],bz=tri[q+3],cx=tri[q+4],cz=tri[q+5],d1=(px-bx)*(az-bz)-(ax-bx)*(pz-bz),d2=(px-cx)*(bz-cz)-(bx-cx)*(pz-cz),d3=(px-ax)*(cz-az)-(cx-ax)*(pz-az);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))return true;}
      return W.hitHaus(px,pz,ctx.S.heightAt(px,pz)+2.5,0.5);};
    const steckt=(ox,oz,r,rand)=>{const c=Math.cos(r),s=Math.sin(r),f=1+rand/R;for(const [a,b] of Q){const px=ox+(a*c+b*s)*f,pz=oz+(-a*s+b*c)*f;if(drin(px,pz)||rand&&!paved(p.A.icao,px,pz,-1))return true;}return false;};
    if(!steckt(x,z,ry,0))continue;let neu=null;
    for(let d=6;d<=weit&&!neu;d+=6)for(let k=0;k<16&&!neu;k++){const a=ry+Math.PI*2*((k+1)>>1)*(k&1?1:-1)/16,nx=x+Math.sin(a)*d,nz=z+Math.cos(a)*d;/* zuerst rückwärts vom Gebäude weg */
      if(PARKED.some(q=>{if(q===p||q.weg)return false;const t=PTPL.get(q.id),r=t?Math.max(t.box.max.x,t.box.max.z):20;return Math.hypot(q.m.position.x-nx,q.m.position.z-nz)<(r+R)*0.95+4;}))continue;if(!steckt(nx,nz,ry,4))neu=[nx,nz];}
    if(neu){M.position.set(neu[0],ctx.S.heightAt(neu[0],neu[1])+PLANES[p.id].gearH,neu[1]);steh(M,p.id);M.updateWorldMatrix(true,false);if(p.c)p.c.setFromMatrixPosition(M.matrixWorld);um++;}else{p.weg=true;M.visible=false;weg++;}
    const Y=TYP.get(p.id);if(Y){Y.key=['','',''];Y.ks='';}if(wait)await wait();}
  return{um,weg};}
return{/* 17.11: grosses Flugzeug daneben – Schattenkarte weiter fassen */get grossNah(){return grossNah;},PARKED,addParked,entwirren,finalize,tick,vis,fern,stufen,lodKey,template:parkTemplate,PTPL,TYP,get zoom(){return zoom;}};}
