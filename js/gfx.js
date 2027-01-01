// Grafik-Extras: Strassen/Flüsse in 3D, Kirchtürme, Fensterfassaden, Seespiegelung, Boote, Alpenpanorama
import {frei,Reihe} from './speicher.js';
import {FERN} from './device.js';
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {reussImSee} from './luzern_geo.js';
import {toXZ,HALF,WORLD,G,N1,CELL,ROADS,RIVERS,LAKES,TOWNS,FLATS,toLocal,AIRPORTS,rwObstacle} from './worldgen.js';
import {taxiNet,nearestEdge} from './taxinet.js';
import {ORU,ORTHO_GLSL_HEAD} from './ortho.js';
import {makeSimplex,mulberry,clamp,sstep} from './noise.js';

export const nightU={value:0};
// Anteil beleuchteter Fenster nach Uhrzeit (abends viele, nach Mitternacht wenige, früh morgens wieder einige)
export const litU={value:0.5};
export function litFrac(h){h=((h%24)+24)%24;return h<5?0.08+0.04*Math.cos(h/5*Math.PI):h<6.5?0.08+(h-5)/1.5*0.32:h<9?0.4-(h-6.5)/2.5*0.15:h<16?0.25:h<19?0.25+(h-16)/3*0.45:h<22?0.7:h<24?0.7-(h-22)/2*0.5:0.2;}

// ---------- Catmull-Rom-Glättung ----------
export function smoothPts(pts,step){
  const out=[];const P=i=>pts[Math.max(0,Math.min(pts.length-1,i))];
  for(let i=0;i<pts.length-1;i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);const L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);const n=Math.max(1,Math.ceil(L/step));
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}
  out.push(pts[pts.length-1]);return out;
}
function roadTex(){
  const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');
  x.fillStyle='#4a4a4c';x.fillRect(0,0,64,256);
  for(let i=0;i<900;i++){const v=60+Math.random()*40|0;x.fillStyle=`rgba(${v},${v},${v+2},0.5)`;x.fillRect(Math.random()*64,Math.random()*256,1.5,1.5);}
  x.fillStyle='#e8e8e0';x.fillRect(3,0,2,256);x.fillRect(59,0,2,256);
  x.fillStyle='#f0f0e6';x.fillRect(31,0,2,110);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
// Flussläufe einmalig in die Talsohle legen: quer zur Fliessrichtung den tiefsten Punkt suchen
// (gleicht Ungenauigkeiten der Daten und das grobe Gelände aus – sonst liegen Flüsse am Hang)
// Flüsse, die in echt vor der (im Spiel verlängerten) Piste durchfliessen: Lauf um den Platz herum, längs/quer zur Piste in Metern
const UMWEG={REI:[['Kander',[[-1640,-125],[-1500,-60],[-1420,60],[-1310,150],[-1150,225],[-900,285],[-560,312],[-60,306],[180,270],[480,215],[800,190],[1120,185],[1330,140],[1430,40],[1500,-60],[1640,-110]]]],
  INT:[['Lütschine',[[475,324],[711,190],[960,140],[1220,135],[1370,80],[1450,-40],[1490,-170],[1500,-300]]]]};
function umweg(R){for(const id in UMWEG)for(const [n,U] of UMWEG[id]){if(R.n!==n)continue;const A=AIRPORTS.find(a=>a.id===id);if(!A)continue;
    const P=U.map(([al,ac])=>[A.x+A.sin*al+A.cos*ac,A.z-A.cos*al+A.sin*ac]),nah=q=>{let b=1e18,k=0;R.pts.forEach(([x,z],i)=>{const d=(x-q[0])**2+(z-q[1])**2;if(d<b){b=d;k=i;}});return k;};
    let i=nah(P[0]),j=nah(P[P.length-1]);if(Math.hypot(R.pts[i][0]-P[0][0],R.pts[i][1]-P[0][1])>900)continue;if(i>j){[i,j]=[j,i];P.reverse();}
    R.pts=[...R.pts.slice(0,i),...P,...R.pts.slice(j+1)];}}
export function snapRivers(S){for(const R of RIVERS){if(R.snapped)continue;R.snapped=true;umweg(R);
  if(R.osm){R.pts=smoothPts(R.pts,60).map(([x,z])=>[Math.round(x),Math.round(z)]);keepOffAirports(R);continue;}/* OSM-Linien liegen schon genau im Tal */
  const pts=smoothPts(R.pts,120);
  const off=pts.map(([x,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;const nx=-dz/l,nz=dx/l;
    let best=0,bh=S.heightAt(x,z)-4;for(let o=-1400;o<=1400;o+=100){const h=S.heightAt(x+nx*o,z+nz*o)+Math.abs(o)*0.004;if(h<bh){bh=h;best=o;}}return[best,nx,nz];});
  const sm=off.map((_,i)=>{let s2=0,n=0;for(let k=Math.max(0,i-3);k<=Math.min(off.length-1,i+3);k++){s2+=off[k][0];n++;}return s2/n;});
  R.pts=pts.map(([x,z],i)=>[Math.round(x+off[i][1]*sm[i]),Math.round(z+off[i][2]*sm[i])]);
  keepOffAirports(R);}}
// Flüsse nicht über echte Rollwege/Vorfelder/Pisten (OSM) legen: betroffene Punkte quer zur Fliessrichtung wegschieben
const NETS=[...new Set(AIRPORTS.map(a=>a.icao))].map(ic=>taxiNet(ic)).filter(Boolean);
function pavedNear(x,z,m){for(const net of NETS){const R0=net.rws[0];if(Math.hypot(x-R0.x,z-R0.z)>R0.len/2+2500)continue;
    if(net.rws.some(R=>{const l=toLocal(R,x,z);return Math.abs(l.across)<R.w/2+m+15&&Math.abs(l.along)<R.len/2+m+60;}))return true;
    if(nearestEdge(net,x,z,m+12))return true;
    for(const P of net.aprons){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}if(c)return true;}}
  return false;}
function keepOffAirports(R){if(!NETS.length)return;const pts=smoothPts(R.pts,40),n=pts.length,N=[],bad=new Uint8Array(n),mg=Math.max(18,R.w/2)+20;
  for(let i=0;i<n;i++){const [x,z]=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;N.push([-dz/l,dx/l]);bad[i]=pavedNear(x,z,mg)?1:0;}
  if(!bad.some(v=>v))return;const sh=new Float64Array(n);
  // zusammenhängende betroffene Abschnitte: beide Seiten prüfen, die mit dem kleineren Höchstversatz nehmen (kein Zickzack)
  for(let i=0;i<n;){if(!bad[i]){i++;continue;}let j=i;while(j<n&&bad[j])j++;let best=null;
    for(const sg of [1,-1]){const o=[];let mx=0,ok=true;for(let k=i;k<j;k++){let d=0;for(let q=30;q<=1500;q+=30)if(!pavedNear(pts[k][0]+N[k][0]*q*sg,pts[k][1]+N[k][1]*q*sg,mg)){d=q;break;}if(!d){ok=false;break;}o.push(d*sg);mx=Math.max(mx,d);}
      if(ok&&(!best||mx<best.mx))best={mx,o};}
    if(best)for(let k=i;k<j;k++)sh[k]=best.o[k-i];i=j;}
  // weich verlaufen lassen: Nachbarn mitziehen (grösster Betrag im Fenster, abklingend)
  const out=pts.map(([x,z],i)=>{let v=0;for(let k=Math.max(0,i-8);k<=Math.min(n-1,i+8);k++){const w=1-Math.abs(k-i)/9;if(Math.abs(sh[k]*w)>Math.abs(v))v=sh[k]*w;}return[Math.round(x+N[i][0]*v),Math.round(z+N[i][1]*v)];});
  R.pts=out;}
function ribbon(list,S,widthOf,yOff,skip,water){
  const P=new Reihe(Float32Array,300000),UV=new Reihe(Float32Array,200000),I=new Reihe(Uint32Array,300000),hh=water?(x,z)=>S.isLake(x,z)?S.waterLevel(x,z):S.heightAt(x,z):S.heightAt;// 17.9: im See zählt der Spiegel, nicht der Grund – sonst lag der Fluss nach jedem Seeauslauf metertief im Boden
  for(const R of list){let pts=smoothPts(R.pts,30);const w0=widthOf(R);let run=false,v=0;
    // Wasser: fliesst immer bergab (Pegel nie höher als flussaufwärts), liegt am tiefsten Punkt des Querschnitts,
    // und steile Abschnitte (Wildbäche) sind schmal statt als breite Wassertreppe am Hang
    let lev=null;if(water){
      if(hh(pts[0][0],pts[0][1])<hh(pts[pts.length-1][0],pts[pts.length-1][1]))pts=pts.slice().reverse();
      lev=[];let m=1e9;for(const [x,z] of pts){m=Math.min(m,hh(x,z));lev.push(m);}}
    for(let i=0;i<pts.length;i++){const [x,z]=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
      let w=w0;if(water){const j=Math.min(pts.length-1,i+3),k=Math.max(0,i-3),d=Math.hypot(pts[j][0]-pts[k][0],pts[j][1]-pts[k][1])||1,gr=Math.abs(lev[k]-lev[j])/d;w=gr>0.06?Math.min(w0,9):gr>0.03?Math.min(w0,w0*0.5+6):w0;}
      let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const nx=-dz*w/2,nz=dx*w/2;
      const imSee=skip(x,z);if(imSee&&(!water||skip(a[0],a[1])&&skip(b[0],b[1]))/* der Fluss reicht ein Stück in den See, sonst bleibt eine Lücke */||Math.abs(x)>HALF-300||Math.abs(z)>HALF-300){run=false;continue;}
      if(i>0)v+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]);
      const y=water?imSee?S.waterLevel(x,z)+.03:Math.min(lev[i],hh(x+nx,z+nz),hh(x-nx,z-nz))+yOff:Math.max(S.heightAt(x+nx,z+nz),S.heightAt(x-nx,z-nz),S.heightAt(x,z))+yOff;
      const n=P.length/3;P.push(x+nx,y,z+nz,x-nx,y,z-nz);UV.push(0,v/w/4,1,v/w/4);
      if(run)I.push(n-2,n,n-1,n-1,n,n+1);run=true;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P.ende(),3));g.setAttribute('uv',new THREE.BufferAttribute(UV.ende(),2));g.setIndex(new THREE.BufferAttribute(I.ende(),1));
  const nr=new Float32Array(g.attributes.position.count*3);for(let i=1;i<nr.length;i+=3)nr[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(nr,3));return g;
}

// 15.25 (28o): Netze über die ganze Schweiz (Strassen, Flüsse, Seen: zusammen 1,2 Mio Dreiecke) in 24-km-Kacheln teilen, damit nur gezeichnet wird,
// was im Bild liegt. Die Ecken bleiben gemeinsam, nur die Indizes werden aufgeteilt; das alte Netz bleibt als unsichtbarer Träger (visible/material).
const TILES=[];/* Strassen und Flüsse sind ab 26 km nur noch Flimmern: weglassen (Seen weiter, 90 km) */
export function tileVis(p){for(const t of TILES){const b=t.geometry.boundingSphere;t.visible=Math.hypot(b.center.x-p.x,b.center.z-p.z)-b.radius<t.userData.far;}}
// 16.35 (Punkt 71): am Handy Normalen als 8 statt 32 Bit je Zahl und Farben als Bytes – spart rund 30 MB im Arbeitsspeicher und nochmals so viel auf der Grafikkarte
export function schlank(scene){const G=new Set(),ALT=[];let n=0;scene.traverse(o=>{const g=o.geometry;if(g&&!G.has(g)){G.add(g);const N=g.attributes.normal;if(N&&N.isBufferAttribute&&!N.isInstancedBufferAttribute&&N.array instanceof Float32Array&&N.itemSize===3&&N.count>200){let q=N.klein;if(!q){const a=N.array,b=new Int8Array(N.count*4);for(let i=0;i<N.count;i++)for(let k=0;k<3;k++)b[i*4+k]=Math.max(-127,Math.min(127,Math.round(a[i*3+k]*127)));q=N.klein=new THREE.BufferAttribute(b,4,true);n+=a.byteLength-b.byteLength;ALT.push(a);}g.setAttribute('normal',q);}}});frei(...ALT);return n;}
export function tileBig(scene,cell=24000,nurGpu=false){let n=0;/* nurGpu: am Handy behält nur die Grafikkarte diese Netze (rund 50 MB) */for(const m of [...scene.children]){if(!m.isMesh||m.isInstancedMesh||!m.geometry.index||Array.isArray(m.material)||m.frustumCulled===false)continue;const g=m.geometry,I=g.index.array,P=g.attributes.position;
    if(I.length<45000)continue;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius<30000)continue;
    const T=new Map();for(let i=0;i<I.length;i+=3){const a=I[i],k=Math.floor(P.getX(a)/cell)*1000+Math.floor(P.getZ(a)/cell);let l=T.get(k);if(!l)T.set(k,l=new Reihe(Uint32Array,6000));l.push(a,I[i+1],I[i+2]);}
    const bb=new THREE.Box3(),v=new THREE.Vector3();for(const r of T.values()){const l=r.ende(),q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(l,1));
      bb.makeEmpty();for(const i of l)bb.expandByPoint(v.fromBufferAttribute(P,i));q.boundingBox=bb.clone();q.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());
      const t=new THREE.Mesh(q,m.material);t.renderOrder=m.renderOrder;t.castShadow=m.castShadow;t.receiveShadow=m.receiveShadow;t.name='kachel';t.userData.far=m.userData.far||26000;m.add(t);TILES.push(t);n++;if(nurGpu){const I=q.index;I.onUpload(function(){const a=this.array;this.array=null;frei(a);});}}
    if(nurGpu)for(const k in g.attributes)g.attributes[k].onUpload(function(){const a=this.array;this.array=null;frei(a);});
    m.layers.disableAll();if(nurGpu)frei(I);g.setIndex(null);g.setDrawRange(0,0);}
  return n;}
// 15.26 (28v): alle 0,4 s ausblenden, was man nicht sehen kann: Kleinteile unter rund 2 Pixeln (Windsäcke, Schilder, Schranken), Pistenlampen ab 40 km und
// Gelände, das der Dunst ganz verschluckt. Über die Ebenen (layers) statt visible – andere Stellen im Spiel schalten visible selbst.
export function lampCull(scene){for(const o of scene.children)if(o.isPoints&&o.renderOrder===5&&!o.frustumCulled){o.geometry.computeBoundingSphere();o.frustumCulled=true;o.userData.far=40000;}}
const _tc=new THREE.Vector3();let _tn=0;
export function tinyCull(scene,cam,terrain,own,h){const now=performance.now();if(now-_tn<400)return;_tn=now;const p=cam.position,px=1.1/(h||900)*2/FERN.k,fogD=2.15/Math.max(1e-6,scene.fog?scene.fog.density:1e-6);
  const set=(o,off)=>{const u=o.userData;if(off){if(u.lm===undefined&&o.layers.mask){u.lm=o.layers.mask;o.layers.mask=0;}}else if(u.lm!==undefined){o.layers.mask=u.lm;u.lm=undefined;}};
  const chk=o=>{if(!o.visible||o.userData.lz>0||o.userData.fest)return;if((o.isMesh||o.isPoints||o.isLine)&&o.frustumCulled&&!o.isInstancedMesh&&o.geometry.boundingSphere&&o.name!=='kachel'){const b=o.geometry.boundingSphere,d=_tc.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(p)-b.radius;
      set(o,o.isPoints?(o.userData.far||1e9)<d:d>700&&(b.radius*Math.abs(o.matrixWorld.elements[0]||1)<40&&b.radius/d<px||d>9000&&(o.geometry.type==='PlaneGeometry'||o.geometry.type==='CircleGeometry')&&Math.abs(o.matrixWorld.elements[1])+Math.abs(o.matrixWorld.elements[9])<0.02&&b.radius*Math.abs(p.y-_tc.y)/(d*d)<px));}/* 15.53: Pisten und Vorfelder am Horizont sind flach gesehen dünner als ein Pixel */
    for(const c of o.children)chk(c);};
  for(const o of scene.children){if(o===own)continue;if(o===terrain){for(const m of o.children){const b=m.geometry.boundingSphere;if(b)m.visible=_tc.copy(b.center).distanceTo(p)-b.radius<fogD;}continue;}chk(o);}}
export function buildExtras(scene,S,Q,W,airportNear){
  const X={};
  // ---------- Strassen & Flüsse ----------
  const rt=roadTex();
  const rm=new THREE.MeshStandardMaterial({map:rt,roughness:0.85,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  // wo das gestreamte Luftbild liegt, zeigt es Strassen und Flüsse am echten Ort: die gezeichneten Bänder dort weglassen
  // unter Luftbildern (mitgeliefert oder Stream) verschwinden erfundene Strassen und Flüsse – das Bild zeigt die echten
  const hideUnderPhoto=m=>{m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,ORU);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPs;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWPs=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPs;\n'+ORTHO_GLSL_HEAD).replace('void main() {','void main() {\n{vec2 hq=floor(vWPs.xz*0.7);float hn=fract(sin(dot(hq,vec2(12.9898,78.233)))*43758.5453);if(orthoAt(vWPs.xz).a>0.4+0.35*hn)discard;}');};};
  hideUnderPhoto(rm);
  const road=new THREE.Mesh(ribbon(ROADS,S,R=>R.w>2?22:12,0.8,(x,z)=>S.isLake(x,z)||!!airportNear(x,z,0)||!!(W.hasLines&&W.inCH&&W.inCH(x,z))),rm);// mit OSM-Linien: in der Schweiz die echten Strassenroad.receiveShadow=true;scene.add(road);
  const rvm=new THREE.MeshStandardMaterial({color:0x1d4148,roughness:0.12,metalness:0.1,envMapIntensity:1.0,normalMap:W.waterTex,normalScale:new THREE.Vector2(0.25,0.25),polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  hideUnderPhoto(rvm);
  const river=new THREE.Mesh(ribbon(RIVERS,S,R=>R.osm?R.w:Math.max(18,R.w),0.9,(x,z)=>S.isLake(x,z)||reussImSee(x,z),true),rvm);scene.add(river);

  // ---------- Kirchtürme ----------
  const rnd=mulberry(77);const spots=[];
  for(const T of TOWNS){const n=T.city?(T.name==='Zürich'?6:3):1;
    for(let k=0;k<n;k++){for(let tr=0;tr<12;tr++){const a=rnd()*6.28,r=(k===0?0.05:0.35)*T.r*rnd(),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
      if(S.isLake(x,z)||S.lakeId(x,z)||S.slopeAt(x,z)>0.25||airportNear(x,z,150)||(W.inReal&&W.inReal(x,z))||(W.inHouses&&W.inHouses(x,z))||(W.inOrtho&&W.inOrtho(x,z,-100))||rwObstacle(x-20,z-20,x+20,z+20,S.heightAt(x,z)+60))continue;spots.push({x,z,h:24+rnd()*22+(T.city?10:0),a:rnd()*3});break;}}}
  {const shaft=new THREE.BoxGeometry(1,1,1).translate(0,0.5,0);const spire=new THREE.ConeGeometry(0.75,1,4).rotateY(Math.PI/4).translate(0,0.5,0);
    const nave=new THREE.BoxGeometry(1,1,1).translate(0,0.5,0);
    const sm=new THREE.InstancedMesh(shaft,new THREE.MeshStandardMaterial({color:0xece6d8,roughness:0.9}),spots.length*2);
    const pm=new THREE.InstancedMesh(spire,new THREE.MeshStandardMaterial({color:0x4f7a68,roughness:0.6,metalness:0.3}),spots.length*2);
    const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0);let i=0,j=0;
    for(const s of spots){const y=S.heightAt(s.x,s.z)-1;q.setFromAxisAngle(UP,s.a);
      m4.compose(new THREE.Vector3(s.x,y,s.z),q,new THREE.Vector3(7,s.h,7));sm.setMatrixAt(i++,m4);
      m4.compose(new THREE.Vector3(s.x,y+s.h,s.z),q,new THREE.Vector3(8.4,s.h*0.55,8.4));pm.setMatrixAt(j++,m4);
      const o=new THREE.Vector3(0,0,-17).applyQuaternion(q);m4.compose(new THREE.Vector3(s.x+o.x,y,s.z+o.z),q,new THREE.Vector3(13,13,26));sm.setMatrixAt(i++,m4);
      m4.compose(new THREE.Vector3(s.x+o.x,y+13,s.z+o.z),q,new THREE.Vector3(12.3,7,24.5));pm.setMatrixAt(j++,m4);}
    sm.count=i;pm.count=j;sm.castShadow=pm.castShadow=true;scene.add(sm,pm);}

  // ---------- Seen: Spiegelung ----------
  X.lakeMeshes=[];X.reflector=null;
  if(Q.reflect){
    const lakeGeo={},bb={},kl={},geb={},pr6={},geoVon=id=>lakeGeo[id]||(lakeGeo[id]=W.seeGeo(kl[id],0).rotateX(Math.PI/2));
    {const per={};const LK=W.LK;
      for(let j=0;j<G;j++)for(let i=0;i<G;i++){const k=j*N1+i;const id=LK[k]||LK[k+1]||LK[k+N1]||LK[k+N1+1];if(!id)continue;
        (per[id]=per[id]||[]).push(i,j);}
      for(const id in per){const a=per[id];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
        for(let o=0;o<a.length;o+=2){const x=-HALF+a[o]*CELL,z=-HALF+a[o+1]*CELL;x0=Math.min(x0,x);x1=Math.max(x1,x+CELL);z0=Math.min(z0,z);z1=Math.max(z1,z+CELL);}
        bb[id]=[x0,x1,z0,z1,(x1-x0)*(z1-z0)];{const P=pr6[id]=[],n=Math.min(200,a.length/2);for(let q=0;q<n;q++){const o=Math.floor((q+.5)*a.length/2/n)*2;P.push(-HALF+(a[o]+.5)*CELL,-HALF+(a[o+1]+.5)*CELL);}}if(id>27){/* 17.2: die vielen kleineren Seen erst rechnen, wenn sie sich spiegeln; gezeichnet werden sie gebietsweise zusammen */kl[id]=a;const q=Math.floor((x0+x1)/92500+8)*20+Math.floor((z0+z1)/92500+8);(geb[q]=geb[q]||[]).push(...a);continue;}const g=W.seeGeo(a,0);g.rotateX(Math.PI/2);lakeGeo[id]=g;}}
    const shader={uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{color:{value:new THREE.Color(0x0a2328)},tDiffuse:{value:null},textureMatrix:{value:null},tNormal:{value:W.waterTex},uTime:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(1,1,1)},uSky:{value:new THREE.Color(0.5,0.6,0.7)},uK:{value:0},uWd:{value:0},uEis:{value:new THREE.Vector2(0,9000)}}]),
      vertexShader:`uniform mat4 textureMatrix;attribute float aD;varying float vD;varying vec4 vUv;varying vec3 vWP;
#include <fog_pars_vertex>
void main(){vD=aD;vUv=textureMatrix*vec4(position,1.0);vWP=(modelMatrix*vec4(position,1.0)).xyz;vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mvPosition;
${W.LAKEZ.replace('1.8e-7','2.4e-7').replace('0.006','0.008').replace('0.010','0.0115')}
#include <fog_vertex>
}`,
      fragmentShader:`uniform vec2 uEis;uniform float uK,uWd;varying float vD;uniform vec3 color;uniform sampler2D tDiffuse;uniform sampler2D tNormal;uniform float uTime;uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uSky;varying vec4 vUv;varying vec3 vWP;
#include <fog_pars_fragment>
void main(){if(uEis.x>0.5&&vWP.y>uEis.y)discard;/* 17.2: zugefroren – keine Spiegelung */vec2 p=vWP.xz;vec3 n1=texture2D(tNormal,p/65.0+vec2(uTime*0.006,uTime*0.004)).xyz*2.0-1.0;vec3 n2=texture2D(tNormal,p/23.0-vec2(uTime*0.011,-uTime*0.007)).xyz*2.0-1.0;
 vec3 n3=texture2D(tNormal,mat2(0.8,-0.6,0.6,0.8)*p/210.0+vec2(uTime*0.002,-uTime*0.003)).xyz*2.0-1.0;vec3 nt=normalize(n1+n2*0.55+n3*0.7);float d=length(cameraPosition-vWP);
 /* 17.27 (147): kleine Wellen aus der Nähe – die kürzeste war 4 m lang, dicht über dem See wirkte das Wasser wie Folie */{float fa=1.0-smoothstep(80.0,420.0,d),fb=1.0-smoothstep(12.0,70.0,d);if(fa>0.0){vec2 q=(texture2D(tNormal,p/11.3+vec2(uTime*0.05,uTime*0.034)).xy+texture2D(tNormal,mat2(0.8,0.6,-0.6,0.8)*p/7.1+vec2(-uTime*0.045,uTime*0.06)).xy-1.0)*fa;if(fb>0.0)q+=(texture2D(tNormal,mat2(0.6,-0.8,0.8,0.6)*p/2.9+vec2(uTime*0.11,-uTime*0.08)).xy+texture2D(tNormal,p/1.7+vec2(-uTime*0.12,uTime*0.15)).xy-1.0)*fb*1.5;nt.xy+=q*(0.7+0.6*uWd);}}
 float sl=mix(0.07,0.30,uWd);vec3 N=normalize(vec3(nt.x*sl,1.0,nt.y*sl));// 15.46: Wellen nach Windstärke
 vec3 V=normalize(cameraPosition-vWP);
 vec4 uv=vUv;vec2 vz=nt.xy*vec2(0.022,0.044)*(1.0-smoothstep(200.0,6000.0,d))+nt.xy*0.004;vz.y=min(vz.y,0.5*V.y);/* nie über den Horizont hinaus: dort liegt nur Dunst */uv.xy+=vz*uv.w;
 vec4 hv=vec4(0.0,-(0.006+0.012*uWd)*uv.w,0.0,0.0);/* Wellen ziehen Spiegelbilder senkrecht in die Länge */vec3 refl=texture2DProj(tDiffuse,uv).rgb*0.4+texture2DProj(tDiffuse,uv+hv).rgb*0.35+texture2DProj(tDiffuse,uv+hv*2.0).rgb*0.25;
 float ndv=max(dot(N,V),0.05+V.y*0.6);/* 15.46: von der Kamera weg geneigte Wellen spiegelten zu 100 % – scharf umrandete Flecken */float fr=0.04+0.96*pow(1.0-ndv,5.0);fr=clamp(fr*1.3+0.12,0.0,1.0);
 vec3 col=mix(color,refl,fr);
 vec3 R=reflect(-V,N);float sp=pow(max(dot(R,uSun),0.0),600.0)*6.0+pow(max(dot(R,uSun),0.0),60.0)*0.25;col+=uSunC*sp;
 // Schaumkronen ab etwa 6 m/s: wo mehrere Wellenzüge zusammentreffen
 if(uWd>0.35&&d<5000.0){vec2 w=texture2D(tNormal,p/47.0+vec2(uTime*0.013,uTime*0.009)).xy+texture2D(tNormal,mat2(0.6,-0.8,0.8,0.6)*p/113.0+vec2(uTime*0.008,-uTime*0.004)).yx-1.0;float br=texture2D(tNormal,p/vec2(9.0,5.0)+uTime*0.02).x,cr=w.x*0.62+w.y*0.38+n2.x*0.16+(br-0.5)*0.5,th=mix(0.80,0.17,uWd);float fo=smoothstep(th,th+0.16,cr)*smoothstep(0.42,0.62,br);col=mix(col,vec3(dot(refl,vec3(0.33))*1.5+0.10*dot(uSunC,vec3(0.33))+0.01),fo*(1.0-smoothstep(1500.0,5000.0,d))*0.85);}
 gl_FragColor=vec4(col,0.97*uK*smoothstep(-0.5,5.0,vD));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`};
    const pr=Math.min(window.devicePixelRatio||1,1.25);
    const ref=new Reflector(lakeGeo[Object.keys(lakeGeo)[0]],{shader,textureWidth:Math.round(innerWidth*pr*0.5),textureHeight:Math.round(innerHeight*pr*0.5),clipBias:0,/* 0,5 war ein Vielfaches des Üblichen: der Schnitt am Wasserspiegel griff nicht, dunkle Balken (Ränder der Geländekacheln unter Wasser) lagen auf dem See */multisample:0});
    ref.material.fog=true;ref.material.transparent=true;ref.material.uniforms.uEis=W.eis;
    {const ob=ref.onBeforeRender;let nr=0;/* 16.22: jedes zweite Bild, ohne Instanzen (Häuser, Bäume, Abgestelltes) und Lampen – im gekräuselten Wasser nicht zu sehen */const voll=/[?&]voll=1/.test(location.search)?1:.5,mass=()=>{/* 17.3: nach Vollbild oder Fensterwechsel in passender Schärfe */const t=ref.getRenderTarget(),w=Math.round(innerWidth*pr*voll),h=Math.round(innerHeight*pr*voll);if(w>64&&(Math.abs(t.width-w)>w*.12||Math.abs(t.height-h)>h*.12))t.setSize(w,h);};/* 17.28 (10): Die Spiegelung zeichnet die Landschaft ein zweites Mal – bisher auch dann, wenn vom See gar nichts zu sehen ist (am Boden in Genf liegt er hinter dem Gelände). Die Grafikkarte zählt jetzt, ob Bildpunkte des Sees sichtbar waren (Verdeckungsabfrage); nach vier Bildern ohne einen einzigen ruht die Spiegelung */
      const QF={q:null,offen:false,an:false,leer:0,sicht:true};X.seeSicht=QF;const fragen=r=>{const gl=r.getContext();if(!gl.createQuery)return;if(!QF.q||!gl.isQuery(QF.q)&&!QF.offen)QF.q=QF.q||gl.createQuery();if(QF.offen&&gl.getQueryParameter(QF.q,gl.QUERY_RESULT_AVAILABLE)){const n=gl.getQueryParameter(QF.q,gl.QUERY_RESULT);QF.offen=false;if(n){QF.leer=0;QF.sicht=true;}else if(++QF.leer>3)QF.sicht=false;}if(!QF.offen){gl.beginQuery(gl.ANY_SAMPLES_PASSED,QF.q);QF.an=true;}};
      ref.onAfterRender=r=>{if(QF.an){r.getContext().endQuery(r.getContext().ANY_SAMPLES_PASSED);QF.an=false;QF.offen=true;}};
      ref.onBeforeRender=(r,sc,c,...a)=>{if(X.hauptCam&&c!==X.hauptCam)return;if(X.seeLinie&&!X.seeLinie.frei)return;if(!QF.sicht){fragen(r);return;}spiegeln(r,sc,c,...a);fragen(r);};const spiegeln=(r,sc,c,...a)=>{if(nr%6===0)mass();if(nr++%(X.seeLinie&&X.seeLinie.d>2500?4:2)&&ref.userData.da)return;/* weit weg reicht jedes vierte Bild */ref.userData.da=1;const A=sc.children,H=new Set(W.heavy||[]);sc.children=A.filter(o=>o.visible&&!H.has(o)&&!o.isInstancedMesh&&!o.isLineSegments&&o.material!==W.water.material&&!o.userData.stern/* 17.3: Sterne spiegelten sich als weisse Flecken */);try{ob.call(ref,r,sc,c,...a);}finally{sc.children=A;}};}ref.rotation.x=-Math.PI/2;ref.renderOrder=-0.5;/* vor den Wolken – mit gleicher Reihenfolge verschwanden sie über dem See */scene.add(ref);X.reflector=ref;
    // pro See eigenes Standard-Mesh, damit der aktuelle See ersetzt werden kann
    W.water.visible=false;W.water.material.depthWrite=false;/* die Spiegelung liegt genau auf der normalen Fläche: ohne eigene Tiefe kämpfen die beiden nicht */const stdM={};
    for(const id in lakeGeo){const g=lakeGeo[id].clone();g.rotateX(-Math.PI/2);
      const m=new THREE.Mesh(g,W.water.material);m.position.y=LAKES[id-1].level+0.05;m.renderOrder=-1;scene.add(m);stdM[id]=m;}
    for(const q in geb){const g=W.seeGeo(geb[q],1);if(!g.index.count)continue;const m=new THREE.Mesh(g,W.water.material);m.renderOrder=-1;scene.add(m);}
    let cur=null,k=0,tL=0;
    X.disableReflect=()=>{ref.visible=false;scene.remove(ref);X.updateWater=null;};
    /* 17.28 (10): Liegt der See hinter dem Gelände? 200 Stellen je See, je Bild 12 Sichtlinien. Erst wenn eine ganze Runde keine freie findet, ruht die Spiegelung; eine einzige freie weckt sie sofort. Näher als 900 m wird nicht gefragt */
    const LS={id:null,i:0,leer:0,frei:true,d:0};X.seeLinie=LS;const linie=(cam,d)=>{const P=pr6[cur];LS.d=d;if(!P||d<900){LS.frei=true;LS.leer=0;return;}if(LS.id!==cur){LS.id=cur;LS.i=0;LS.leer=0;LS.frei=true;}const c=cam.position,n=P.length/2,y=LAKES[cur-1].level;
      for(let q=0;q<Math.min(12,n);q++){const o=LS.i*2,dx=P[o]-c.x,dz=P[o+1]-c.z,L=Math.hypot(dx,dz);let zu=false;for(let s=60;s<L-CELL*1.5;s+=Math.max(70,s*.045)){const t=s/L;if(S.heightAt(c.x+dx*t,c.z+dz*t)-2.5>c.y+(y-c.y)*t){zu=true;break;}}
        LS.i=(LS.i+1)%n;if(!zu){LS.frei=true;LS.leer=0;return;}if(++LS.leer>=n)LS.frei=false;}};
    X.updateWater=(cam,T,env)=>{X.hauptCam=cam;
      let best=null,bd=1e18;for(const id in bb){const b=bb[id];const dx=Math.max(b[0]-cam.position.x,0,cam.position.x-b[1]),dz=Math.max(b[2]-cam.position.z,0,cam.position.z-b[3]);const d=Math.hypot(dx,dz)-Math.sqrt(b[4])*0.15-(id===cur?600:0);if(d<bd){bd=d;best=id;}}
      // weich ein- und ausblenden (15.37): vorher sprang die Seefarbe beim Wechsel des nächsten Sees, und über 9000 m verschwand der See ganz
      const dt=Math.min(0.2,Math.max(0,T-tL));tL=T;const h=cam.position.y-ref.position.y,goal=best===cur?Math.max(0,Math.min(1,(5200-h)/1700)):0;k+=Math.max(-dt/1.2,Math.min(dt/1.2,goal-k));
      if(best!==cur&&(k<=0||!cur)){k=0;cur=best;ref.geometry=geoVon(cur);ref.position.y=LAKES[cur-1].level+0.06;}
      const u=ref.material.uniforms;u.uTime.value=T;u.uWd.value=X.wind||0;u.uK.value=k*k*(3-2*k);if(env){u.uSun.value.copy(env.sunDir);u.uSunC.value.copy(env.sun.color).multiplyScalar(env.sun.intensity/3.4);u.color.value.setRGB(0.012,0.04,0.045).multiplyScalar(0.25+0.75*(1-env.night));}
      ref.visible=k>0.004;if(ref.visible){const b=bb[cur],c=cam.position;linie(cam,Math.hypot(Math.max(b[0]-c.x,0,c.x-b[1]),Math.max(b[2]-c.z,0,c.z-b[3])));}
    };
  }

  // ---------- Boote ----------
  {const r=mulberry(31),boats=[];
    const PREF=['Thunersee','Brienzersee','Zürichsee','Vierwaldstättersee','Zugersee','Hallwilersee','Sempachersee','Greifensee','Ägerisee','Sarnersee','Baldeggersee','Lauerzersee','Pfäffikersee','Türlersee','Walensee'];
    const lakesIdx=LAKES.map((L,i)=>i+1);
    for(let t=0;t<6000&&boats.length<90;t++){const x=(r()-0.5)*WORLD*0.95,z=(r()-0.5)*WORLD*0.95;const id=S.lakeId(x,z);if(!id||!S.isLake(x,z))continue;
      if(!S.isLake(x+70,z)||!S.isLake(x-70,z)||!S.isLake(x,z+70)||!S.isLake(x,z-70))continue;
      const L=LAKES[id-1];if(PREF.indexOf(L.name)<0&&(L.level>800||r()<0.7))continue;/* auf Bergseen fahren keine Boote */
      const kind=r()<0.52?1:0;boats.push({x,z,y:L.level,h:r()*6.28,v:kind===2?6:kind===1?3.5:8+r()*5,kind,id});}
    // Rumpf
    const hull=(L,B,H)=>{const s=new THREE.Shape();s.moveTo(0,-L/2);s.quadraticCurveTo(B/2,-L/4,B/2,L/2);s.lineTo(-B/2,L/2);s.quadraticCurveTo(-B/2,-L/4,0,-L/2);
      return new THREE.ExtrudeGeometry(s,{depth:H,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,H,0);};
    const NI=g=>{const n=g.index?g.toNonIndexed():g;n.deleteAttribute('uv');if(n.attributes.normal)n.deleteAttribute('normal');return n;};
    const sail=new THREE.BufferGeometry();sail.setAttribute('position',new THREE.Float32BufferAttribute([0,1.2,-1.5, 0,11,-0.6, 0,1.2,2.6],3));
    const geos=[mergeGeometries([hull(7,2.4,1),sail.clone()].map(NI)),mergeGeometries([hull(9,3,1.2),new THREE.BoxGeometry(2.2,1.5,3).translate(0,1.9,0.8)].map(NI)),
      mergeGeometries([hull(48,8.5,2.6),new THREE.BoxGeometry(6.8,2.6,30).translate(0,3.8,2),new THREE.BoxGeometry(5.4,2.2,18).translate(0,6.2,4),new THREE.CylinderGeometry(1,1,4.5,10).translate(0,8.5,4)].map(NI))];
    geos.forEach(g=>g.computeVertexNormals());
    const bm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.5,side:THREE.DoubleSide});
    const meshes=geos.map((g,k)=>{const m=new THREE.InstancedMesh(g,bm,boats.length);m.count=0;m.castShadow=true;scene.add(m);return m;});
    const wakeTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,0.75)');g.addColorStop(1,'rgba(255,255,255,0)');
      x.fillStyle=g;x.beginPath();x.moveTo(30,0);x.lineTo(34,0);x.lineTo(64,256);x.lineTo(0,256);x.fill();x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,0.6)';x.beginPath();x.moveTo(32,10);x.lineTo(54,256);x.lineTo(10,256);x.fill();return new THREE.CanvasTexture(c);})();
    const wake=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,0.5),new THREE.MeshBasicMaterial({map:wakeTex,transparent:true,depthWrite:false,opacity:0.8}),boats.length);scene.add(wake);
    const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color();
    const SH=X.ships=buildShips(scene,S,W);
    X.updateBoats=(dt,T,cp,wind)=>{X.wind=Math.max(0,Math.min(1,((wind||0)-1)/13));W.water.material.normalScale.setScalar(0.14+0.28*X.wind);W.uWd.value=X.wind;W.uWt.value=T%4000;SH.update(dt,T,cp,wind);const cnt=[0,0,0];
      for(let i=0;i<boats.length;i++){const b=boats[i];const nx=b.x+Math.sin(b.h)*b.v*dt,nz=b.z-Math.cos(b.h)*b.v*dt;
        const ax=b.x+Math.sin(b.h)*60,az=b.z-Math.cos(b.h)*60;if(S.lakeId(ax,az)!==b.id||!S.isLake(ax,az))b.h+=dt*0.6;else{b.x=nx;b.z=nz;}
        q.setFromAxisAngle(UP,-b.h+Math.PI);const bob=Math.sin(T*1.3+i)*0.08;m4.compose(p.set(b.x,b.y-0.35+bob,b.z),q,sc.set(1,1,1));const M=meshes[b.kind];M.setMatrixAt(cnt[b.kind],m4);
        M.setColorAt(cnt[b.kind],col.set(b.kind===2?0xf4f4f0:(i%3===0?0x1d3557:0xf8f8f4)));cnt[b.kind]++;
        const L=b.kind===2?160:50,Wd=b.kind===2?40:14;m4.compose(p.set(b.x-Math.sin(b.h)*(b.kind===2?22:3),b.y+0.12,b.z+Math.cos(b.h)*(b.kind===2?22:3)),q,sc.set(Wd,1,L));wake.setMatrixAt(i,m4);}
      meshes.forEach((M,k)=>{M.count=cnt[k];M.instanceMatrix.needsUpdate=true;if(M.instanceColor)M.instanceColor.needsUpdate=true;});wake.count=boats.length;wake.instanceMatrix.needsUpdate=true;};
    X.updateBoats(0,0);X.nBoats=boats.length;}

  // ---------- Alpenpanorama ausserhalb der Karte ----------
  {const SN=makeSimplex(123),rid=(x,z,o)=>{let s=0,a=1,f=1,n=0;for(let i=0;i<o;i++){s+=a*(1-Math.abs(SN(x*f,z*f)));n+=a;a*=0.5;f*=2.03;}return s/n;};
    const R=150000,STEP=1500,N=Math.round(2*R/STEP),P=[],C=[],I=[];const edge=(v)=>clamp(v,-HALF+40,HALF-40);
    const snowC=new THREE.Color(0.9,0.92,0.96),rockC=new THREE.Color(0.36,0.35,0.34),grassC=new THREE.Color(0.2,0.27,0.13),forC=new THREE.Color(0.1,0.16,0.08),c=new THREE.Color();
    const ht=(x,z)=>{
      const d=Math.max(Math.abs(x)-HALF,Math.abs(z)-HALF,0);const he=S.heightAt(edge(x),edge(z));if(d<=0)return he-4;
      const s=z/R,e=x/R;
      const alps=sstep(0.25,0.55,s)*(1200+2600*Math.pow(rid(x/16000,z/16000,5),2.2))+sstep(0.15,0.6,e)*sstep(-0.3,0.2,s)*(900+1600*Math.pow(rid(x/14000+5,z/14000,5),2));
      const jura=sstep(0.2,0.5,-e)*sstep(0.35,-0.1,s)*(700+600*Math.pow(rid((x*0.5+z*0.86)/9000,(x*0.86-z*0.5)/30000,3),1.5));
      const sw=sstep(0.3,0.6,-s)*(650+500*rid(x/12000+9,z/12000,4));
      let h=Math.max(alps,jura,sw,480+250*rid(x/9000,z/9000,3));
      const w=sstep(0,9000,d);return he*(1-w)+h*w-4*(1-w);};
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=-R+i*STEP,z=-R+j*STEP;const h=ht(x,z);P.push(x,h,z);
      const hn=h+300*(SN(x/3000,z/3000));
      if(hn>2500)c.copy(snowC);else if(hn>1900)c.copy(rockC).lerp(snowC,sstep(2200,2500,hn));else if(hn>1200)c.copy(forC).lerp(rockC,sstep(1500,1900,hn));else c.copy(grassC).lerp(forC,0.4+0.4*SN(x/5000,z/5000));
      C.push(c.r,c.g,c.b);}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x0=-R+i*STEP,z0=-R+j*STEP;if(x0>-HALF+STEP&&x0+STEP<HALF-STEP&&z0>-HALF+STEP&&z0+STEP<HALF-STEP)continue;const a=j*(N+1)+i;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
    const m=new THREE.MeshLambertMaterial({vertexColors:true});
    m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\nfloat fogFactor=1.0-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*0.42);vec3 fc=fogColor;\n#ifdef TONE_MAPPING\nfc=linearToOutputTexel(vec4(toneMapping(mix(pow(fc*0.9478672986+0.0521327014,vec3(2.4)),fc*0.0773993808,vec3(lessThanEqual(fc,vec3(0.04045))))),1.0)).rgb;\n#endif\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fc,fogFactor);\n#endif');};
    const pano=new THREE.Mesh(g,m);scene.add(pano);X.pano=pano;}
  return X;
}

// ---------- Fassaden mit Fenstern (für InstancedMesh-Würfel) ----------
export function windowShader(mat){
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uNight=nightU;sh.uniforms.uLit=litU;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL;varying vec3 vNo;varying vec3 vSz;varying vec2 vSeed;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvSz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vSeed=instanceMatrix[3].xz;\n#else\nvSz=vec3(1.0);vSeed=vec2(0.0);\n#endif\nvL=position*vSz;vNo=normal;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight;uniform float uLit;varying vec3 vL;varying vec3 vNo;varying vec3 vSz;varying vec2 vSeed;\nfloat wh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nfloat winMask;float winLit;float winTon;')
      .replace('#include <map_fragment>',`#include <map_fragment>
winMask=0.0;winLit=0.0;winTon=0.35;
if(abs(vNo.y)<0.5){float u=abs(vNo.x)>0.5?vL.z:vL.x;float tall=step(16.0,vSz.y);float fh=tall>0.5?3.3:2.7;float cw=tall>0.5?2.6:3.4;
 vec2 g=vec2(u/cw,(vL.y-0.9)/fh);vec2 f=fract(g);vec2 id=floor(g);
 float aa=fwidth(g.x)+fwidth(g.y);float fade=1.0-smoothstep(0.25,0.9,aa);
 float inW=step(0.2,f.x)*step(f.x,tall>0.5?0.86:0.72)*step(0.28,f.y)*step(f.y,0.86)*step(0.0,vL.y-0.9)*step(vL.y,vSz.y-(tall>0.5?1.0:0.6));
 if(tall<0.5&&vSz.y>9.0)inW*=1.0;winMask=inW*fade;
 float r=wh(id+vSeed*0.37+vNo.xz*3.1);{float oc=clamp(uLit*(0.15+1.7*pow(wh(vSeed*0.731),1.5)),0.0,0.92),hb=wh(id*1.7+vSeed);winLit=winMask*step(1.0-oc,r)*(0.12+1.2*hb*hb*hb+0.25*hb);}/* 17.4: Belegung je Haus, wenige Fenster hell */
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.035,0.05,0.07)+vec3(0.06,0.08,0.1)*tall,winMask*0.82);}
else if(vNo.y>0.5&&vSz.y>16.0){diffuseColor.rgb*=0.55;}`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=(winTon<0.55?vec3(1.0,0.68,0.36):winTon<0.80?vec3(1.0,0.82,0.58):winTon<0.94?vec3(0.95,0.95,0.90):vec3(0.45,0.62,1.0))*winLit*uNight*1.6*(0.55+0.75*wh(floor(vSeed*0.1)+floor(vL.y*0.35)));\n/* 17.2 (Punkt 93): Strassenlampen hellen die unteren Geschosse auf */totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.0,0.64,0.34)*exp(-max(vL.y,0.0)/7.5)*0.13*uNight;')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.12,winMask);');
  };
  return mat;
}

// ---------- Kursschiffe (15.46, Punkt 31): auf den grossen Seen von Anlegestelle zu Anlegestelle ----------
// Anlegestellen (Breite, Länge) ungefähr; jede wird auf den nächsten Punkt mit genug Wasser gelegt. d = Dampfschiff (Schaufelräder, Kamin) dabei
const LINES=[
  {l:'Vierwaldstättersee',n:3,d:1,s:[[47.0510,8.3125],[47.0318,8.4335],[47.0096,8.4838],[46.9670,8.4765],[46.9915,8.5255],[46.9927,8.6035],[46.9690,8.5945],[46.9035,8.6225]]},
  {l:'Lac Léman',n:3,d:1,s:[[46.2115,6.1560],[46.3805,6.2420],[46.5055,6.4990],[46.5045,6.6265],[46.4025,6.5900],[46.4585,6.8440],[46.4325,6.9080],[46.3995,6.9210]]},
  {l:'Zürichsee',n:2,d:1,s:[[47.3640,8.5415],[47.3170,8.5770],[47.2960,8.5710],[47.2620,8.6000],[47.2690,8.6400],[47.2320,8.6760],[47.2250,8.8100]]},
  {l:'Zürichsee',n:2,f:1,s:[[47.2620,8.6000],[47.2690,8.6400]]},
  {l:'Thunersee',n:2,d:1,s:[[46.7440,7.6440],[46.7295,7.6685],[46.6905,7.6890],[46.6965,7.7370],[46.6865,7.7560],[46.6780,7.8130]]},
  {l:'Brienzersee',n:1,d:1,s:[[46.6910,7.8960],[46.7120,7.9640],[46.7370,8.0200],[46.7530,8.0370]]},
  {l:'Lago di Lugano',n:2,s:[[46.0025,8.9525],[46.0060,9.0030],[45.9690,8.9690],[45.9225,8.9160]]},
  {l:'Lago Maggiore',n:1,s:[[46.1650,8.8010],[46.1530,8.7730],[46.1185,8.7140]]},
  {l:'Zugersee',n:1,s:[[47.1665,8.5110],[47.1780,8.4620],[47.0660,8.5220]]},
  {l:'Bodensee',n:2,s:[[47.5670,9.3840],[47.6490,9.4780],[47.4800,9.4910],[47.6530,9.1880]]},
  {l:'Lac de Neuch',n:1,s:[[46.9880,6.9340],[46.8590,6.8460],[46.7900,6.6510]]},
  {l:'Bielersee',n:1,s:[[47.1300,7.2320],[47.0470,7.1010]]},{l:'Walensee',n:1,s:[[47.1320,9.0980],[47.1290,9.2160],[47.1230,9.3050]]}];
const cBox=(w,h,d,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,d).toNonIndexed().translate(x,y,z);return tint(g,c);};
const tint=(g,c)=>{if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i]=k.r;a[3*i+1]=k.g;a[3*i+2]=k.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
// Rumpf aus Spantquerschnitten: Bug bei −z, spitz und hochgezogen, Heck rund
function shipHull(L,B,H,low,up){const N=16,pos=[],col=[],c0=new THREE.Color(low),c1=new THREE.Color(up),S=[];for(let i=0;i<=N;i++){const t=i/N,z=(t-0.5)*L,f=t<0.3?Math.sin(t/0.3*Math.PI/2)**0.8:t>0.88?Math.sqrt(Math.max(0,1-((t-0.88)/0.12)**2))*0.55+0.45:1,h=H+(t<0.3?(1-t/0.3)**2*H*0.45:0);S.push([[0.35*f*B/2+0.02,-0.9,z+(t<0.3?(1-t/0.3)*1.6:0)],[f*B/2*0.93+0.02,0.35,z],[f*B/2+0.02,h,z-(t<0.3?(1-t/0.3)*1.2:0)]]);}
  const q=(a,b,c,d,k)=>{for(const v of [a,b,c,a,c,d]){pos.push(...v);col.push(k.r,k.g,k.b);}},mx=v=>[-v[0],v[1],v[2]];
  for(let i=0;i<N;i++){const a=S[i],b=S[i+1];for(let r=0;r<2;r++){const k=r?c1:c0;q(a[r],a[r+1],b[r+1],b[r],k);q(mx(b[r]),mx(b[r+1]),mx(a[r+1]),mx(a[r]),k);}const dk=new THREE.Color(0xb59a78);q(a[2],mx(a[2]),mx(b[2]),b[2],dk);}
  {const e=S[N];q(e[1],e[2],mx(e[2]),mx(e[1]),c1);q(e[0],e[1],mx(e[1]),mx(e[0]),c0);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;}
// k: 0 Motorschiff (60 m), 1 Raddampfer (62 m), 2 Autofähre (56 m). Rückgabe [Körper, Fenster]
function shipGeo(k){const W0=0xf4f4f0,G=[],F=[],win=(w,h,d,x,y,z)=>{const n=Math.max(1,Math.round(d/2.1)),s=d/n;for(let i=0;i<n;i++)F.push(cBox(w,h,s*0.8,x,y,z-d/2+s*(i+0.5),0xffffff));if(d<6)F.push(cBox(w-0.5,h,d+0.12,x,y,z,0xffffff));};// einzelne Scheiben mit Stegen
  if(k===2){G.push(shipHull(56,13,2.2,0x1f4f86,0xf2f2ee));G.push(cBox(12.6,0.3,50,0,2.35,0,0x6b6f72));for(const s of [1,-1])G.push(cBox(0.5,2.6,44,s*6.1,3.6,0,W0));G.push(cBox(11,2.4,16,0,7.6,0,W0));win(11.1,1.1,15,0,7.8,0);for(const s of [1,-1])for(const z of [-8,0,8])G.push(cBox(0.5,4,0.6,s*5.2,4.6,z,W0));
    G.push(cBox(5,2.2,4,0,10,0,W0));win(5.1,1,4.1,0,10.2,0);G.push(cBox(5.6,0.2,4.6,0,11.2,0,0xd9dbdc));let i=0;for(const z of [-20,-14,-8,-2,4,10,16])for(const x of [-3.6,0,3.6]){if((i++*7)%5===0)continue;G.push(cBox(1.8,1.4,4.2,x,3.3,z,[0x9a1f1f,0x2a3a55,0xb8bcc0,0x30343a,0xe6e6e2][i%5]));}}
  else{const d=k===1,L=d?62:60;G.push(shipHull(L,d?7.2:10.5,2.5,d?0x23262b:0x1d4d80,W0));
    const dk=(y,h,l,w,z)=>{G.push(cBox(w,h,l,0,y+h/2,z,W0));win(w+0.12,h*0.5,l*0.95,0,y+h*0.56,z);};
    if(d){dk(2.6,2.3,40,6.4,3);dk(5.2,2.2,22,5.4,2);G.push(cBox(8.2,0.16,46,0,4.98,2,0xcfc6b4));G.push(cBox(7.4,0.14,34,0,7.75,1,0xf6f3ea));G.push(cBox(3.6,2.1,3.2,0,8.6,-9,0x7a5230));win(3.7,0.9,3.3,0,8.9,-9);
      G.push(tint(new THREE.CylinderGeometry(0.85,0.95,7,14).translate(0,10.6,-3),0xd8a928));G.push(tint(new THREE.CylinderGeometry(0.88,0.88,1.6,14).translate(0,14.2,-3),0x17181a));
      for(const s of [1,-1]){G.push(tint(new THREE.CylinderGeometry(3.1,3.1,2.5,20,1,false,-Math.PI/2,Math.PI).rotateZ(Math.PI/2).rotateX(-Math.PI/2).translate(s*4.8,1.9,0.5),W0));G.push(cBox(2.4,2.2,6,s*4.8,1.2,0.5,W0));G.push(tint(new THREE.CylinderGeometry(1.5,1.5,0.1,16,1,false,0,Math.PI*2).rotateZ(Math.PI/2).translate(s*6.08,2.4,0.5),0xc9a23a));}}
    else{dk(2.6,2.5,44,9.4,3);dk(5.3,2.4,34,8.2,3);G.push(cBox(9.8,0.18,48,0,5.2,3,0xdfe3e6));G.push(cBox(8.8,0.18,37,0,7.8,3,0xdfe3e6));G.push(cBox(5.4,2.3,4.6,0,9,-9.5,W0));win(5.5,1.1,4.7,0,9.3,-9.5);G.push(cBox(6,0.16,5.4,0,10.2,-9.5,0xdfe3e6));G.push(cBox(2.6,2.6,3.4,0,9.2,8,0x1d4d80));}
    G.push(cBox(0.16,7,0.16,0,9.5,d?-20:-13,0xe8e4da));G.push(cBox(0.12,3,0.12,0,4.4,L/2-1.2,0xe8e4da));G.push(cBox(0.06,1.5,1.9,0,5.2,L/2-0.2,0xd31f26));G.push(cBox(0.08,0.9,0.28,0,5.2,L/2-0.2,0xffffff));G.push(cBox(0.08,0.28,0.9,0,5.2,L/2-0.2,0xffffff));}
  const j=A=>{const a=A.map(g=>{if(!g.attributes.normal)g.computeVertexNormals();for(const n of Object.keys(g.attributes))if(!['position','normal','color'].includes(n))g.deleteAttribute(n);return g;});return mergeGeometries(a);};return[j(G),j(F)];}
// Weg über das Wasser: A* auf dem 120-m-Raster, Ufernähe kostet mehr; danach Knicke glätten
function shipPath(S,W,id,A,B){const LK=W.LK,ix=(x,z)=>[Math.round((x+HALF)/CELL),Math.round((z+HALF)/CELL)],[ai,aj]=ix(A.x,A.z),[bi,bj]=ix(B.x,B.z);
  // 17.34: Zahlenfelder über den Ausschnitt statt Maps und kleiner Listen (36 MB Abfall beim Losfliegen)
  const RD=90,i0=Math.max(2,Math.min(ai,bi)-RD),j0=Math.max(2,Math.min(aj,bj)-RD),w=Math.min(N1-3,Math.max(ai,bi)+RD)-i0+1,h=Math.min(N1-3,Math.max(aj,bj)+RD)-j0+1,C=new Float32Array(w*h).fill(-1),D=new Float32Array(w*h).fill(1e9),P=new Int32Array(w*h).fill(-1),done=new Uint8Array(w*h);
  const wet=(i,j)=>LK[j*N1+i]===id&&S.isLake(-HALF+i*CELL,-HALF+j*CELL),cost=(i,j)=>{const a=i-i0,b=j-j0;if(a<0||b<0||a>=w||b>=h)return 0;const k=b*w+a;let c=C[k];if(c>=0)return c;c=0;if(wet(i,j)){let n=0;for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(wet(i+u,j+v))n++;c=1+(25-n)*0.22;}C[k]=c;return C[k];};
  const s=(aj-j0)*w+ai-i0,g=(bj-j0)*w+bi-i0,HF=[0],HK=[s],tausch=(a,b)=>{const f=HF[a],k=HK[a];HF[a]=HF[b];HK[a]=HK[b];HF[b]=f;HK[b]=k;},push=(f,k)=>{let i=HF.length;HF.push(f);HK.push(k);while(i>0){const p=(i-1)>>1;if(HF[p]<=HF[i])break;tausch(p,i);i=p;}},pop=()=>{const t=HK[0],f=HF.pop(),k=HK.pop(),n=HF.length;if(n){HF[0]=f;HK[0]=k;let i=0;for(;;){let m=i;const a=2*i+1,b=a+1;if(a<n&&HF[a]<HF[m])m=a;if(b<n&&HF[b]<HF[m])m=b;if(m===i)break;tausch(m,i);i=m;}}return t;};D[s]=0;
  while(HF.length){const k=pop();if(done[k])continue;done[k]=1;if(k===g)break;const i=k%w+i0,j=(k/w|0)+j0,d=D[k];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const c=cost(i+a,j+b);if(!c)continue;const n=(j+b-j0)*w+i+a-i0;if(done[n])continue;const e=d+c*(a&&b?Math.SQRT2:1);if(e<D[n]-1e-4){D[n]=e;P[n]=k;push(e+Math.hypot(i+a-bi,j+b-bj),n);}}}
  if(!done[g])return null;const R=[];for(let k=g;k>=0;k=P[k])R.push([-HALF+(k%w+i0)*CELL,-HALF+((k/w|0)+j0)*CELL]);R.reverse();
  const cl=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/60);for(let i=1;i<n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[1]+(q[1]-p[1])*i/n;if(cost(...ix(x,z))===0||cost(...ix(x,z))>2.9)return false;}return true;};
  const O=[R[0]];let i=0;while(i<R.length-1){let j=Math.min(R.length-1,i+60);while(j>i+1&&!cl(R[i],R[j]))j--;O.push(R[j]);i=j;}
  let Q=O;for(let r=0;r<3;r++){const n=[Q[0]];for(let k=0;k<Q.length-1;k++){const a=Q[k],b=Q[k+1];n.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25],[a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75]);}n.push(Q[Q.length-1]);Q=n;}return Q;}
function buildShips(scene,S,W){const V=7,DWELL=75,ships=[],jobs=[];
  const pier=(id,la,lo)=>{const p=toXZ(la,lo),i0=Math.round((p.x+HALF)/CELL),j0=Math.round((p.z+HALF)/CELL);let b=null,bd=1e9;for(let a=-12;a<=12;a++)for(let c=-12;c<=12;c++){const i=i0+a,j=j0+c,x=-HALF+i*CELL,z=-HALF+j*CELL;if(W.LK[j*N1+i]!==id||!S.isLake(x,z))continue;let n=0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])if(S.isLake(x+u*CELL*0.6,z+v*CELL*0.6))n++;const d=Math.hypot(a,c)+(n<3?6:0);if(d<bd){bd=d;b={x,z};}}return b;};
  for(const R of LINES){const id=LAKES.findIndex(L=>L.name.startsWith(R.l))+1;if(!id)continue;const st=R.s.map(q=>pier(id,...q)).filter(Boolean).filter((p,i,a)=>!i||Math.hypot(p.x-a[i-1].x,p.z-a[i-1].z)>300);if(st.length>1)jobs.push({R,id,st,k:0,legs:[]});}
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.55,side:THREE.DoubleSide}),wm=new THREE.MeshStandardMaterial({color:0x26323c,roughness:0.12,metalness:0.4,emissive:0xffd9a0,emissiveIntensity:0});
  const N=LINES.reduce((a,r)=>a+r.n,0),M=[0,1,2].map(k=>shipGeo(k).map((g,e)=>{const m=new THREE.InstancedMesh(g,e?wm:mat,N);m.count=0;m.frustumCulled=false;m.castShadow=!e;m.receiveShadow=!e;scene.add(m);return m;}));
  // Kielwasser: Schaumspur hinter dem Heck und zwei auseinanderlaufende Bugwellen
  const tex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d'),r=mulberry(5);for(let i=0;i<5200;i++){const t=r()**1.5,y=t*512,a=(1-t)**1.3,s=r();let u;if(s<0.42)u=64+(r()-0.5)*(12+t*16);else{const e=s<0.71?-1:1;u=64+e*(7+t*52)+(r()-0.5)*(3+t*8);}x.fillStyle=`rgba(255,255,255,${(0.1+0.45*r())*a})`;x.fillRect(u,y,1+r()*2,1.5+r()*4);}const T=new THREE.CanvasTexture(c);T.anisotropy=4;return T;})();
  const wake=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,0.5),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:0.8}),N);wake.count=0;wake.frustumCulled=false;wake.setColorAt(0,new THREE.Color(1,1,1));scene.add(wake);
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),p=new THREE.Vector3(),s1=new THREE.Vector3(1,1,1),sc=new THREE.Vector3(),col=new THREE.Color();let live=[];
  const step=()=>{const J=jobs[0];if(!J)return;const a=J.st[J.k],b=J.st[J.k+1],Q=shipPath(S,W,J.id,a,b);J.k++;if(Q){const D=[0];for(let i=1;i<Q.length;i++)D.push(D[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));J.legs.push({Q,D,L:D[D.length-1]});}else J.legs=[];
    if(J.k<J.st.length-1)return;jobs.shift();if(!J.legs.length)return;const legs=[...J.legs,...J.legs.slice().reverse().map(l=>{const Q=l.Q.slice().reverse(),D=l.D.map(d=>l.L-d).reverse();return{Q,D,L:l.L};})],tot=legs.reduce((a,l)=>a+l.L/V+DWELL,0);
    for(let i=0;i<J.R.n;i++)ships.push({legs,tot,off:tot*(i+0.23)/J.R.n,k:J.R.f?2:J.R.d&&i%2===0?1:0,y:LAKES[J.id-1].level,id:J.id,a:null});};
  // Ort zur Zeit T: im Fahrplan stehen Fahrt und Halt fest, darum braucht es keinen Zustand
  const at=(h,T,o)=>{let t=(T+h.off)%h.tot;for(const l of h.legs){const f=l.L/V;if(t<f+DWELL){const u=Math.min(1,t/f),v=u*u*(3-2*u)*0.12+u*0.88,d=v*l.L;let i=1,a=0,b=l.D.length-1;while(b-a>1){const m=(a+b)>>1;if(l.D[m]<=d)a=m;else b=m;}i=a;const w=(d-l.D[i])/Math.max(1e-6,l.D[i+1]-l.D[i]);o.x=l.Q[i][0]+(l.Q[i+1][0]-l.Q[i][0])*w;o.z=l.Q[i][1]+(l.Q[i+1][1]-l.Q[i][1])*w;const j=Math.min(l.Q.length-2,i+1),x0=l.Q[i+1][0]-l.Q[i][0],z0=l.Q[i+1][1]-l.Q[i][1],x1=l.Q[j+1][0]-l.Q[j][0],z1=l.Q[j+1][1]-l.Q[j][1];o.h=Math.atan2(x0*(1-w)+x1*w,-(z0*(1-w)+z1*w));o.v=t<f?Math.min(1,Math.min(t,f-t)/25+0.12):0;return o;}t-=f+DWELL;}return o;};
  const update=(dt,T,cp,wind)=>{if(jobs.length)step();wm.emissiveIntensity=nightU.value*1.6;const n=[0,0,0];let nw=0;live=[];const o={};
    for(const h of ships){at(h,T,o);if(cp&&Math.hypot(o.x-cp.x,o.z-cp.z)>22000)continue;if(h.a==null)h.a=o.h;else{let d=o.h-h.a;d=Math.atan2(Math.sin(d),Math.cos(d));h.a+=Math.abs(d)>2.5&&o.v<0.2?d*Math.min(1,dt*0.08):Math.max(-dt*0.12,Math.min(dt*0.12,d));}
      const r=(wind||0)*0.0018;q.setFromEuler(E.set(Math.sin(T*0.7+h.off)*r,-h.a,Math.sin(T*0.9+h.off)*r*1.4,'YXZ'));m4.compose(p.set(o.x,h.y+0.05,o.z),q,s1);for(const m of M[h.k])m.setMatrixAt(n[h.k],m4);n[h.k]++;live.push([o.x,o.z,h.a,h.y,h.k]);
      if(o.v>0.13){q.setFromAxisAngle(UPV,-h.a);const L=230*o.v;m4.compose(p.set(o.x-Math.sin(h.a)*-14,h.y+0.14,o.z+Math.cos(h.a)*-14),q,sc.set(76*o.v+14,1,L));wake.setMatrixAt(nw,m4);wake.setColorAt(nw,col.setScalar((0.25+0.75*o.v)*(1-0.95*nightU.value)));nw++;}}
    M.forEach((A,k)=>{for(const m of A){m.count=n[k];m.visible=n[k]>0;m.instanceMatrix.needsUpdate=true;}});wake.count=nw;wake.visible=nw>0;wake.instanceMatrix.needsUpdate=true;if(wake.instanceColor)wake.instanceColor.needsUpdate=true;};
  return{update,ships,live:()=>live,at,left:()=>jobs.length,hit:(x,z,y,r)=>{for(const [sx,sz,a,lv,k] of live){const dx=x-sx,dz=z-sz;if(Math.abs(dx)+Math.abs(dz)>120||y>lv+(k===1?15:11.5))continue;const u=dx*Math.cos(a)+dz*Math.sin(a),w=dx*Math.sin(a)-dz*Math.cos(a);if(Math.abs(u)<5.5+r&&Math.abs(w)<31+r)return true;}return false;}};}
const UPV=new THREE.Vector3(0,1,0);
// 17.34 (205): am Handy Netze und Karten gleich nach dem Bauen auf die Grafikkarte laden (1 Bildpunkt, einfacher Stoff), damit der Hauptspeicher frei wird, bevor das Flugzeug gebaut wird
export function ladeHoch(renderer,tex){for(const t of tex)if(t)renderer.initTexture(t);
  const sc=new THREE.Scene(),m=new THREE.MeshBasicMaterial(),c=new THREE.OrthographicCamera(-1,1,1,-1,0,1),rt=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false}),alt=renderer.getRenderTarget(),sh=renderer.shadowMap.enabled;
  for(const t of TILES){const o=new THREE.Mesh(t.geometry,m);o.frustumCulled=false;o.matrixAutoUpdate=false;sc.add(o);}
  sc.matrixWorldAutoUpdate=false;renderer.setRenderTarget(rt);renderer.render(sc,c);renderer.setRenderTarget(alt);renderer.shadowMap.enabled=sh;rt.dispose();m.dispose();}
