// 16.41 (Punkt 77): echte Türe – der Rumpf wird entlang der Türfuge wirklich aufgeschnitten. Das ausgeschnittene Stück ist der Türflügel (mit seiner Bemalung), dahinter liegt ein eingerichteter Vorraum.
// Alles in den Achsen des Modells (x rechts, y oben, −z vorn; Ursprung = F.pos). Ist die Türe wieder zu, kommen die ursprünglichen Netze zurück – im Flug kostet das nichts.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V3=THREE.Vector3,cl=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>{t=cl(t,0,1);return t*t*(3-2*t);};
// Umriss in (z, y) mit runden Ecken, gegen den Uhrzeiger
export function umriss(zM,y0,y1,b,r=.13){const P=[],n=4,E=[[zM+b/2-r,y0+r,-90],[zM+b/2-r,y1-r,0],[zM-b/2+r,y1-r,90],[zM-b/2+r,y0+r,180]];for(const [z,y,a]of E)for(let i=0;i<=n;i++){const w=(a+90*i/n)*Math.PI/180;P.push([z+Math.cos(w)*r,y+Math.sin(w)*r]);}return P;}
// Netz am Umriss teilen: aussen (bleibt) und innen (Türflügel). M = Netz → Modell, nur die Seite x < xm
function teilen(g,M,U,bb,xm){const pos=g.attributes.position,I=g.index?g.index.array:null,nT=(I?I.length:pos.count)/3,p=new V3(),X=new Float32Array(pos.count),Y=new Float32Array(pos.count),Z=new Float32Array(pos.count);for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i).applyMatrix4(M);X[i]=p.x;Y[i]=p.y;Z[i]=p.z;}
  const rest=[],neu=[],aus=[],inn=[];let ge=0;/* Ecke = [i0,i1,i2,w0,w1,w2] */
  for(let t=0;t<nT;t++){const a=I?I[t*3]:t*3,b=I?I[t*3+1]:t*3+1,c=I?I[t*3+2]:t*3+2;
    if(X[a]>xm&&X[b]>xm&&X[c]>xm||Z[a]<bb[0]&&Z[b]<bb[0]&&Z[c]<bb[0]||Z[a]>bb[1]&&Z[b]>bb[1]&&Z[c]>bb[1]||Y[a]<bb[2]&&Y[b]<bb[2]&&Y[c]<bb[2]||Y[a]>bb[3]&&Y[b]>bb[3]&&Y[c]>bb[3]){rest.push(a,b,c);continue;}
    let P=[[1,0,0],[0,1,0],[0,0,1]];const az=w=>w[0]*Z[a]+w[1]*Z[b]+w[2]*Z[c],ay=w=>w[0]*Y[a]+w[1]*Y[b]+w[2]*Y[c],O=[];
    for(let k=0;k<U.length&&P.length;k++){const q=U[k],r=U[(k+1)%U.length],d=w=>(r[0]-q[0])*(ay(w)-q[1])-(r[1]-q[1])*(az(w)-q[0]),A=[],B=[];let la=null;for(let i=0;i<P.length;i++){const u=P[i],v=P[(i+1)%P.length],du=la??d(u),dv=d(v);la=dv;(du>=0?A:B).push(u);if(du>=0!==dv>=0){const s=du/(du-dv),m=[u[0]+(v[0]-u[0])*s,u[1]+(v[1]-u[1])*s,u[2]+(v[2]-u[2])*s];A.push(m);B.push(m);}}if(B.length>2)O.push(B);P=A.length>2?A:[];}
    if(!P.length){rest.push(a,b,c);continue;}ge=1;for(const o of O)for(let i=1;i<o.length-1;i++)for(const w of[o[0],o[i],o[i+1]])aus.push([a,b,c,...w]);for(let i=1;i<P.length-1;i++)for(const w of[P[0],P[i],P[i+1]])inn.push([a,b,c,...w]);}
  if(!ge)return null;const K=Object.keys(g.attributes),n0=pos.count,n1=n0+aus.length,ho=new THREE.BufferGeometry(),hi=new THREE.BufferGeometry(),C=['getX','getY','getZ','getW'];
  for(const k of K){const A=g.attributes[k],s=A.itemSize,T=(A.isInterleavedBufferAttribute?A.data.array:A.array).constructor,o=new THREE.BufferAttribute(new T(n1*s),s,A.normalized),q=new THREE.BufferAttribute(new Float32Array(inn.length*s),s);if(!A.isInterleavedBufferAttribute)o.array.set(A.array.subarray(0,n0*s));else for(let i=0;i<n0;i++)for(let j=0;j<s;j++)o.setComponent(i,j,A[C[j]](i));
    const w=(L,Z2,off)=>L.forEach((e,i)=>{for(let j=0;j<s;j++){const f=C[j];Z2.setComponent(off+i,j,A[f](e[0])*e[3]+A[f](e[1])*e[4]+A[f](e[2])*e[5]);}});w(aus,o,n0);w(inn,q,0);ho.setAttribute(k,o);hi.setAttribute(k,q);}
  const ix=new(n1>65535?Uint32Array:Uint16Array)(rest.length+aus.length);ix.set(rest);for(let i=0;i<aus.length;i++)ix[rest.length+i]=n0+i;ho.setIndex(new THREE.BufferAttribute(ix,1));ho.boundingSphere=g.boundingSphere;ho.boundingBox=g.boundingBox;ho.morphAttributes={};void neu;return{ho,hi};}
// ---------- Vorraum und Kabine: ein Netz, Farben mit gemalter Beleuchtung ----------
function bauer(){const L=[],c=new THREE.Color();const add=(g,h,f=1,licht)=>{const p=g.attributes.position,n=g.attributes.normal,k=new Float32Array(p.count*3);c.set(h);for(let i=0;i<p.count;i++){const s=f*(licht?licht(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)):1);k.set([c.r*s,c.g*s,c.b*s],i*3);}g.setAttribute('color',new THREE.BufferAttribute(k,3));g.deleteAttribute('uv');g.deleteAttribute('normal');L.push(g.index?g.toNonIndexed():g);};
  return{add,box(w,h,d,x,y,z,f,s=1,l){const n=v=>Math.max(1,Math.min(6,Math.ceil(v/.45)));add(new THREE.BoxGeometry(w,h,d,n(w),n(h),n(d)).translate(x,y,z),f,s,l);},fertig(){const g=mergeGeometries(L,false);for(const q of L)q.dispose();return g;}};}
function vorraum(o){const {zM,y0,b,R,hoch,breit}=o,B=bauer(),H=hoch,yc=y0+H,zv=zM-b/2-.42,zh=zM+b/2+.55,[w0,w1]=o.breiten(y0+.02,yc+.04,[zv,zM,zh,zh+2.3,zh+4.7].slice(0,o.klein?3:5)),wm=Math.min(o.wand(y0+H*.5)*.94,Math.max(w0,w1)+.22)-.03;/* halbe Innenbreite am Boden und an der Decke */
  const li=(x,y,z,nx,ny)=>{const d=Math.min(1,(yc-y)/H);return(.98-.34*d)*(ny>.5?.8:ny<-.5?1.05:nx?.9:1);};
  if(o.klein){// Privatjet und Titlis: Teppich, helle Wände, Schrank, vier Ledersessel mit Nussbaumtisch
    const l=3.4,z1=zh+l;B.box(w0*1.9,.04,z1-zv,0,y0-.02,(zv+z1)/2,0x8a7f72,.9,li);for(const q of[-1,1])for(const[h0,h1,w]of[[0,.5,w0],[.46,1.0,wm],[.96,H,w1]]){if(q>0)B.box(.03,h1-h0,z1-zv,w-.02,y0+(h0+h1)/2,(zv+z1)/2,0xe9e4da,1,li);else B.box(.03,h1-h0,z1-zM-b/2-.04,-(w-.02),y0+(h0+h1)/2,(zM+b/2+.04+z1)/2,0xe9e4da,1,li);}
    B.box(w1*1.9,.04,z1-zv,0,yc,(zv+z1)/2,0xf2efe8,1,()=>1);B.box(.08,.02,z1-zv,0,yc-.03,(zv+z1)/2,0xfff3dc,1.5);B.box(w1*1.8,H*.95,.04,0,y0+H*.48,z1,0xd9d2c4,.9,li);B.box(.42,.95,.36,w0-.28,y0+.48,zv+.24,0x6b4427,1,li);B.box(.44,.03,.38,w0-.28,y0+.97,zv+.24,0x2a2522);
    for(const q of[-1,1])for(const[z,r]of[[zh+.35,1],[zh+1.55,-1],[zh+2.55,-1]]){const x=q*(w0-.32);B.box(.46,.16,.44,x,y0+.34,z,0xcfae86,1,li);B.box(.46,.62,.12,x,y0+.68,z-r*.25,0xcfae86,1,li);B.box(.3,.14,.1,x,y0+1.02,z-r*.26,0xd8bb95,1,li);B.box(.06,.12,.4,x-q*.24,y0+.48,z,0x6b4427,1,li);}
    for(const q of[-1,1])B.box(.4,.03,.5,q*(w0-.26),y0+.62,zh+.95,0x6b4427,1.1,li);return new THREE.Mesh(B.fertig(),new THREE.MeshBasicMaterial({vertexColors:true}));}
  B.box(w0*2,.05,zh-zv+5,0,y0-.03,(zv+zh+5)/2,0x59616b,.9,li);B.box(.62,.012,5.2,0,y0+.002,zh+2.6,0x3a4252,1,li);// Boden, Läufer im Gang
  const wand=(z,luecke)=>{const s=w1*.98+.06;for(const q of[-1,1])B.box(s-luecke/2,H,.05,q*(luecke/2+(s-luecke/2)/2),y0+H/2,z,0xe6e2da,1,li);if(luecke)B.box(luecke,.22,.05,0,yc-.11,z,0xdad6cd,1,li);};
  wand(zv,0);B.box(.74,1.92,.03,.12,y0+.97,zv+.03,0xc9ccd0,1,li);B.box(.08,.03,.05,.42,y0+1.0,zv+.06,0x6b7076);B.box(.3,.12,.02,.12,y0+1.62,zv+.05,0x3a3f45);// Cockpittüre
  wand(zh,.66);B.box(w1*2,.05,zh-zv,0,yc,(zv+zh)/2,0xf1eee7,1,()=>1.0);B.box(w1*1.1,.015,.1,0,yc-.03,zM-.22,0xfff6e4,1.5);B.box(w1*1.1,.015,.1,0,yc-.03,zM+.3,0xfff6e4,1.5);
  // gegenüber: die rechte Türe mit Fenster und Hebel, daneben Küche
  const xr=o.wand(y0+H*.45)-.05;B.box(.05,H,zh-zv,xr,y0+H/2,(zv+zh)/2,0xddd9d0,1,li);B.box(.05,1.82,b*.92,xr-.045,y0+.93,zM,0xf0efeb,1,li);B.box(.02,.24,.17,xr-.075,y0+1.42,zM,0x9fc4e8,1.25);B.box(.05,.05,.26,xr-.09,y0+1.02,zM+.1,0xb8362e);B.box(.16,.34,b*.86,xr-.13,y0+.2,zM,0xd6d3cb,1,li);
  for(const [a,b2]of[[zv,zM-b/2-.03],[zM+b/2+.03,zh]])for(const[h0,h1,w]of[[0,.75,w0],[.7,1.5,wm],[1.45,H,w1]])B.box(.04,h1-h0,b2-a,-(w-.02),y0+(h0+h1)/2,(a+b2)/2,0xe6e2da,1,li);
  // Seitenwände der Kabine: unten und in der Mitte getrennt, damit sie der Rumpfform folgen
  for(const q of[-1,1])for(const[h0,h1,w]of[[0,.75,w0],[.7,1.5,wm],[1.45,H,w1]])B.box(.04,h1-h0,4.7,q*(w-.02),y0+(h0+h1)/2,zh+2.35,0xe4e0d8,1,li);
  B.box(.5,H*.96,.42,-w1+.34,y0+H*.48,zv+.26,0xb9bdc2,1,li);for(let i=0;i<3;i++)B.box(.42,.34,.02,-w1+.34,y0+.42+i*.5,zv+.48,0x8f959c,1,li);// Küchenblock vorne links
  // Kabine hinter der Trennwand: Sitzreihen, Gepäckfächer, Leuchtband
  const zk=zh+.5,gr=breit?[[-w0+.55,2],[0,0],[w0-.55,2]]:[[-w0*.55,3],[w0*.55,3]];for(let r=0;r<5;r++)for(const[x,n]of gr)for(let i=0;i<n;i++){const xs=x+(i-(n-1)/2)*.47,z=zk+r*.8;B.box(.42,.62,.12,xs,y0+.82,z+.32,0x27406e,1,li);B.box(.3,.16,.1,xs,y0+1.2,z+.33,0xe9e6df,1,li);B.box(.42,.12,.44,xs,y0+.42,z+.08,0x27406e,.8,li);}
  for(const q of[-1,1]){B.box(.5,.32,4.3,q*(w1-.2),yc-.2,zh+2.2,0xeceae4,1,li);B.box(.03,.05,4.3,q*(w1-.47),yc-.34,zh+2.2,0xfff4dc,1.4);}B.box(w1*2,.05,4.6,0,yc+.02,zh+2.3,0xf1eee7,1,li);B.box(w0*2,H,.05,0,y0+H/2,zh+4.6,0xd8d4cb,.8,li);
  for(let i=0;i<6;i++)for(const q of[-1,1])B.box(.03,.3,.2,q*(o.wand(y0+1.15)-.07),y0+1.15,zh+.5+i*.7,0xbfdcf5,1.15);
  void R;return new THREE.Mesh(B.fertig(),new THREE.MeshBasicMaterial({vertexColors:true}));}
// ---------- Türe ----------
// o: {zM, y0, y1, b, art: 'gleit' | 'klapp', innen: true/false, hoch, breit}
export function createTuer(model,o){const U=umriss(o.zM,o.y0,o.y1,o.b,o.r||.13),bb=[o.zM-o.b/2,o.zM+o.b/2,o.y0,o.y1],T=new THREE.Group(),tausch=[],weg=[],inv=new THREE.Matrix4(),M=new THREE.Matrix4(),box=new THREE.Box3(),RC=new THREE.Raycaster();T.name='tuer';model.updateMatrixWorld(true);inv.copy(model.matrixWorld).invert();
  // Rumpfwand: x links bei Höhe y (Strahl von aussen), nur sichtbare feste Netze
  const N=[];model.traverseVisible(q=>{if(!q.isMesh||q.isInstancedMesh||q.isSkinnedMesh||!q.geometry||!q.geometry.attributes.position||Array.isArray(q.material)||!(q.layers.mask&1))return;M.multiplyMatrices(inv,q.matrixWorld);if(!q.geometry.boundingBox)q.geometry.computeBoundingBox();box.copy(q.geometry.boundingBox).applyMatrix4(M);if(box.min.x>-.3||box.min.z>bb[1]||box.max.z<bb[0]||box.min.y>bb[3]||box.max.y<bb[2])return;N.push(q);});
  const v1=new V3(),v2=new V3(),strahl=(y,z,alle)=>{RC.set(v1.set(-9,y,z).applyMatrix4(model.matrixWorld),v2.set(1,0,0).transformDirection(model.matrixWorld));RC.far=9;const h=RC.intersectObjects(N,false).filter(q=>!q.object.material.transparent);return alle?h:h[0]?-9+h[0].distance:null;};
  const m0=strahl((o.y0+o.y1)/2+.12,o.zM,1)[0];if(!m0)return null;
  const B={};{const n=8;let l=-(o.R||1);for(let i=0;i<=n;i++){const y=o.y0+(o.y1-o.y0)*i/n,x=strahl(y,o.zM);B[i]=x??l;l=B[i];}B.n=n;}const wx=y=>{const t=cl((y-o.y0)/(o.y1-o.y0),0,1)*B.n,i=Math.min(B.n-1,t|0);return B[i]+(B[i+1]-B[i])*(t-i);};
  // Haut aufschneiden; was höchstens 6 cm hinter der Haut liegt, gehört zum Türflügel, der Rest (Innenschale) fällt weg
  const fl=new THREE.Group();T.add(fl);const mitte=new V3(wx((o.y0+o.y1)/2),(o.y0+o.y1)/2,o.zM);let da=0;
  for(const q of N){M.multiplyMatrices(inv,q.matrixWorld);const r=teilen(q.geometry,M,U,bb,-.25);if(!r)continue;tausch.push([q,q.geometry,r.ho]);r.hi.applyMatrix4(M);const p=r.hi.attributes.position;let s=0;for(let i=0;i<p.count;i++)s+=p.getX(i)-wx(p.getY(i));s/=p.count;if(s>.06||q.material.transparent&&!q.material.map){r.hi.dispose();continue;}r.hi.translate(-mitte.x,-mitte.y,-mitte.z);const m=new THREE.Mesh(r.hi,q.material);m.castShadow=q.castShadow;m.receiveShadow=true;m.renderOrder=q.renderOrder;fl.add(m);da+=p.count;}
  if(!da){for(const[,,h]of tausch)h.dispose();return null;}
  const grau=new THREE.MeshStandardMaterial({color:0xd9dcdf,roughness:.7}),dunkel=new THREE.MeshStandardMaterial({color:0x6e757c,roughness:.55,metalness:.4});
  // Rand entlang des Umrisses: a, b = Abstand nach innen
  const rand=(a,b,mx,k=1)=>{const p=[],ix=[];U.forEach(([z,y],i)=>{const yy=(o.y0+o.y1)/2+(y-(o.y0+o.y1)/2)*k,zz=o.zM+(z-o.zM)*k,x=wx(yy);p.push(x+a-mx.x,yy-mx.y,zz-mx.z,x+b-mx.x,yy-mx.y,zz-mx.z);const j=(i+1)%U.length;ix.push(i*2,i*2+1,j*2+1,i*2,j*2+1,j*2);});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;};
  const null3=new V3(),netz=(g,m,e)=>{const q=new THREE.Mesh(g,m);q.castShadow=true;q.receiveShadow=true;e.add(q);return q;};dunkel.side=grau.side=THREE.DoubleSide;
  netz(rand(.0,.15,null3),dunkel,T);// Laibung im Rumpf
  netz(rand(.004,.11,mitte,.985),grau,fl);{// Innenseite des Flügels: Fläche und Wulst mit der Notrutsche
    const p=[],ix=[],n=8;for(let i=0;i<=n;i++){const y=o.y0+(o.y1-o.y0)*(.02+.96*i/n),x=wx(y)+.11;for(const z of[-1,1])p.push(x-mitte.x,y-mitte.y,z*o.b*.485);if(i<n){const k=i*2;ix.push(k,k+1,k+3,k,k+3,k+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();netz(g,grau,fl);
    if(o.art==='gleit'){const yb=o.y0+.3;netz(new THREE.BoxGeometry(.16,.36,o.b*.8).translate(wx(yb)+.19-mitte.x,yb-mitte.y,0),grau,fl);netz(new THREE.BoxGeometry(.05,.05,.3).translate(wx(mitte.y)+.15-mitte.x,.05,.05),dunkel,fl);}}
  let arm=null;if(o.art==='gleit'){arm=netz(new THREE.BoxGeometry(.07,.1,1).translate(0,0,.5),dunkel,T);}
  if(o.innen){const vr=vorraum({...o,wand:y=>-wx(y),breiten:(a,b,Z)=>[a,b].map(y=>{let m=9;for(const z of Z){const x=strahl(y,z);if(x!=null&&x<-.4)m=Math.min(m,-x);}return(m>8?-wx(y)*.9:m)-.13;})});vr.name='vorraum';T.add(vr);T.vr=vr;}
  model.add(T);
  // t = 0 zu … 1 offen
  const A=new V3(),E=new V3();function stell(t){T.t=t;T.visible=t>0;for(const[q,g,h]of tausch)q.geometry=t>0?h:g;if(t<=0)return;
    if(o.art==='gleit'){const s=weich((t-.1)/.9),aus=.05*Math.min(1,t/.1)+.40*Math.sin(Math.min(1,s*1.25)*Math.PI/2),vor=(o.b+.16)*s;fl.position.set(mitte.x-aus-.10*s,mitte.y+.02*Math.min(1,t/.1),mitte.z-vor);fl.rotation.y=.2*Math.sin(s*Math.PI)+(o.dreh||0)*s;
      A.set(wx(mitte.y)+.12,mitte.y+.1,o.zM-o.b/2+.05);E.copy(fl.position).add(v1.set(.12,.1,0));arm.position.copy(A);arm.scale.z=Math.max(.05,A.distanceTo(E));arm.lookAt(v2.copy(E).applyMatrix4(model.matrixWorld));}
    else{/* klappt unten auf: Drehung um die Schwelle */const w=weich(t)*(o.klapp||2.2),c=Math.cos(w),s=Math.sin(w),dx=mitte.x-wx(o.y0),dy=mitte.y-o.y0;fl.position.set(wx(o.y0)+dx*c-dy*s,o.y0+dx*s+dy*c,mitte.z);fl.rotation.z=w;}}
  stell(0);return{T,U,wx,stell,mitte,get t(){return T.t;},weg(){for(const[q,g,h]of tausch){if(q.geometry===h)q.geometry=g;h.dispose();}model.remove(T);T.traverse(q=>{if(q.isMesh)q.geometry.dispose();});grau.dispose();dunkel.dispose();if(T.vr)T.vr.material.dispose();void weg;}};}
