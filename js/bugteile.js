// 17.16 (162, 163): Kleinteile am Bug der Turboprops – blanke Lippen und Netze der Lufteinlässe, glatter Ring hinter dem Spinner, dunkle Wellendurchführung
import * as THREE from 'three';
let ST=null;
function stoff(){if(ST)return ST;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#0b0c0e';x.fillRect(0,0,128,128);x.strokeStyle='#6b7077';x.lineWidth=4;
  for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,128);x.moveTo(0,i*16);x.lineTo(128,i*16);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return ST={netz:new THREE.MeshStandardMaterial({map:t,roughness:.6,metalness:.4,side:THREE.DoubleSide}),
    blank:new THREE.MeshStandardMaterial({color:0xd0d4d9,roughness:.24,metalness:.65,envMapIntensity:1.2,side:THREE.DoubleSide}),
    dunkel:new THREE.MeshStandardMaterial({color:0x17181b,roughness:.75,metalness:.3,side:THREE.DoubleSide})};}
const V=q=>new THREE.Vector3(...q),spiegeln=(H,zu)=>[...H,...(zu?H.slice(1,-1):H.slice(0,-1)).reverse().map(q=>[-q[0],q[1],q[2]])];
const mesh=(body,g,m,sch)=>{const o=new THREE.Mesh(g,m);if(sch)o.castShadow=o.receiveShadow=true;body.add(o);return o;};
const rohr=(body,P,r,zu,n)=>mesh(body,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(V),zu,'centripetal'),n,r,10,zu),stoff().blank,1);
const netz=(body,P,z)=>{const o=mesh(body,new THREE.ShapeGeometry(new THREE.Shape(P.map(q=>new THREE.Vector2(q[0],q[1])))),stoff().netz);o.position.z=z;return o;};
// T-12 (PC-12): Kinn-Einlass mit blanker, geheizter Lippe; Spalt hinter dem Spinner zeigt die Getriebewand statt den Himmel
export function bugT12(body){const S=stoff(),H=[[0,-.252,-6.527],[.05,-.244,-6.527],[.10,-.23,-6.526],[.14,-.205,-6.525],[.175,-.178,-6.524],[.205,-.168,-6.519],[.25,-.19,-6.512],[.28,-.22,-6.504],[.292,-.255,-6.497],[.28,-.30,-6.486],[.25,-.335,-6.480],[.21,-.365,-6.473],[.17,-.392,-6.467],[.12,-.413,-6.462],[.06,-.428,-6.46],[0,-.433,-6.458]],P=spiegeln(H,true);
  rohr(body,P,.011,true,120);netz(body,P.map(([x,y])=>[x*.985,-.31+(y+.31)*.985]),-6.35);
  const w=mesh(body,new THREE.CylinderGeometry(.17,.19,.16,32).rotateX(Math.PI/2),S.dunkel);w.position.set(0,.01,-6.58);const d=mesh(body,new THREE.CircleGeometry(.236,40).rotateY(Math.PI),S.dunkel);d.position.set(0,.01,-6.565);}
// Porter (PC-6): kastenförmiger Einlass unter der Haube mit Blechlippe und Netz; runder Haubenring (der gemessene hat nur 16 Ecken)
export function bugPorter(body,farbe){const S=stoff(),H=[[.216,-.132,.744],[.226,-.205,.771],[.240,-.30,.808],[.2545,-.398,.844],[.2515,-.418,.849],[.236,-.433,.853],[.207,-.439,.855],[.10,-.439,.855],[0,-.439,.855]];
  rohr(body,spiegeln(H,false),.0085,false,110);netz(body,[[-.222,-.13],[-.262,-.44],[.262,-.44],[.222,-.13]],.95);
  const pr=[[.222,.030],[.227,.004],[.234,-.008],[.243,-.012],[.252,-.008],[.2585,.004],[.262,.018],[.2632,.036],[.2615,.056],[.252,.075]].map(([r,z])=>new THREE.Vector2(r,z)),lack=new THREE.MeshPhysicalMaterial({color:farbe||0xf2f3f4,roughness:.32,metalness:.08,clearcoat:.8,clearcoatRoughness:.1,side:THREE.DoubleSide,envMapIntensity:.95}),r=mesh(body,new THREE.LatheGeometry(pr,64).rotateX(Math.PI/2),lack,1);
  r.position.set(0,.009,.452);r.rotation.x=.083;r.scale.set(.99,1,1);
  const d=mesh(body,new THREE.CircleGeometry(.23,40).rotateY(Math.PI),S.dunkel);d.position.set(0,.009,.445);}
// ---- 17.17 (167–169): Lufteinlässe, Flügelübergang und Bremsklappen der Kleinflugzeuge ----
let KL=null;
function klein(){if(KL)return KL;const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle='#15171a';x.fillRect(0,0,128,128);
  for(let i=0;i<16;i++){const g=x.createLinearGradient(0,i*8,0,i*8+8);g.addColorStop(0,'#5a5e64');g.addColorStop(.35,'#7b8087');g.addColorStop(.5,'#1b1d20');g.addColorStop(1,'#0d0e10');x.fillStyle=g;x.fillRect(0,i*8,128,8);}
  x.fillStyle='rgba(20,22,25,.75)';x.fillRect(0,0,14,128);x.fillRect(114,0,14,128);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,6);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const d=document.createElement('canvas');d.width=256;d.height=64;const y=d.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,256,64);y.fillStyle='#000';for(let i=0;i<22;i++)for(let k=0;k<2;k++){y.beginPath();y.arc(7+i*11.6,20+k*22,4.6,0,7);y.fill();}
  const a=new THREE.CanvasTexture(d);a.anisotropy=8;
  return KL={rippen:new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.5,side:THREE.DoubleSide}),kanal:new THREE.MeshStandardMaterial({color:0x2b2d31,roughness:.7,metalness:.2,side:THREE.DoubleSide}),
    brems:new THREE.MeshStandardMaterial({color:0xdfe3e7,alphaMap:a,alphaTest:.5,roughness:.4,metalness:.3,side:THREE.DoubleSide})};}
const eck=(w,n)=>{const c=Math.cos(w),s=Math.sin(w),k=2/n;return[Math.sign(c)*Math.pow(Math.abs(c),k),Math.sign(s)*Math.pow(Math.abs(s),k)];};
// Strahl auf die Rumpfhaut (nur Verschiebung entlang z, wie bei kit().fus)
function strahl(rumpf){const m=new THREE.Mesh(rumpf.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.position.copy(rumpf.position);m.updateMatrixWorld(true);const r=new THREE.Raycaster();return(o,d)=>{r.set(new THREE.Vector3(...o),new THREE.Vector3(...d));const h=r.intersectObject(m,false)[0];return h?h.point:null;};}
// Runde Lufteinlässe in der Haube: Öffnung wird im Shader ausgeschnitten (nahhaut loch), dazu Lippe, Kanal und Zylinderrippen oder Filternetz. L: {x,y,rx,ry,n,tief,filter,blank}
export function einlass(body,rumpf,L,lack){const S=stoff(),k=klein(),z=strahl(rumpf),loch=[];
  for(const o of L){for(const sd of o.x?[1,-1]:[1]){const N=56,R=[];for(let i=0;i<N;i++){const[c,s]=eck(i/N*Math.PI*2,o.n||2.2),p=z([sd*(o.x+c*o.rx),o.y+s*o.ry,-60],[0,0,1]);R.push(p||null);}
      {const zz=R.filter(Boolean).map(p=>p.z).sort((a,b)=>a-b),m=zz[zz.length>>1];R.forEach((p,i)=>{if(p&&Math.abs(p.z-m)>.35)R[i]=null;});}/* Strahl durch die offene Nase */
      for(let i=0;i<N;i++)if(!R[i]){const q=R.find(Boolean);const[c,s]=eck(i/N*Math.PI*2,o.n||2.2);R[i]=new THREE.Vector3(sd*(o.x+c*o.rx),o.y+s*o.ry,q?q.z:0);}
      mesh(body,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(R,true),140,o.lippe||.007,8,true),o.blank?S.blank:lack,1);
      const zh=Math.max(...R.map(p=>p.z))+(o.tief||.10),P=[],I=[],Q=[[0,1],[.12,.95],[.45,.88],[1,.84]];
      Q.forEach(([u,f])=>R.forEach(p=>P.push(sd*o.x+(p.x-sd*o.x)*f,o.y+(p.y-o.y)*f,p.z+(zh-p.z)*u)));
      for(let a=0;a<Q.length-1;a++)for(let i=0;i<N;i++){const j=(i+1)%N,A=a*N+i,B=a*N+j;I.push(A,B,A+N,B,B+N,A+N);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();mesh(body,g,k.kanal);
      const b=mesh(body,new THREE.ShapeGeometry(new THREE.Shape(R.map(p=>new THREE.Vector2(sd*o.x+(p.x-sd*o.x)*.86,o.y+(p.y-o.y)*.86)))),o.filter?S.netz:k.rippen);b.position.z=zh-.004;}
    loch.push([o.x,o.y,o.rx,o.ry,o.n||2.2]);}
  rumpf.material.userData.loch=loch;rumpf.material.userData.lochZ=Math.max(...L.map(o=>o.zb||0))||null;}
// Weicher Übergang Flügel – Rumpf auf der Oberseite: WG = Ergebnis von wing(), afU = Profiloberseite, r = Radius
export function uebergang(body,rumpf,WG,afU,lack,r=.12){const z=strahl(rumpf),NU=36,NV=9;for(const sd of [1,-1]){const P=[],I=[];let ok=true;
    for(let i=0;i<=NU;i++){const u=.004+.985*Math.pow(i/NU,1.5),R=Math.max(.012,r*Math.min(1,u/.10)*Math.min(1,(1-u)/.12+.12));let e=WG.sec(0),c=null;const ob=(x)=>{const s=(x-e0.x)/(e1.x-e0.x);e=WG.sec(Math.max(0,s));return[e.y+afU(u)*e.t*e.c-u*e.c*Math.sin(e.inc||0),e.z+u*e.c];},e0=WG.sec(0),e1=WG.sec(1);
      let x=.5;for(let k=0;k<4;k++){const[y,zz]=ob(x);c=z([3,y,zz],[-1,0,0]);if(!c)break;x=c.x;}if(!c){ok=false;break;}
      const C=c;C.y+=.004;const[wy,wz]=ob(x+R),W=new THREE.Vector3(x+R,wy+.004,wz),f=z([3,C.y+R,C.z],[-1,0,0])||C,F=new THREE.Vector3(f.x+.0015,C.y+R,C.z);
      for(let j=0;j<=NV;j++){const t=j/NV,a=(1-t)*(1-t),b=2*t*(1-t),d=t*t;P.push(sd*(F.x*a+C.x*b+W.x*d),F.y*a+C.y*b+W.y*d,F.z*a+C.z*b+W.z*d);}}
    if(!ok)continue;for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;if(sd>0)I.push(a,b,a+1,b,b+1,a+1);else I.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();mesh(body,g,lack,1);}}
// Schempp-Hirth-Bremsklappen: Deckleiste bündig im Flügel, darunter gelochtes Blech, das senkrecht ausfährt. Rückgabe für parts.sh
export function bremsklappen(body,WG,afU,{s0,s1,xc,b=.045,h=.17,lack}){const k=klein(),S=stoff(),L=[];const a=WG.sec(s0),e=WG.sec(s1),pt=q=>new THREE.Vector3(q.x,q.y+afU(xc)*q.t*q.c-xc*q.c*Math.sin(q.inc||0),q.z+xc*q.c),A=pt(a),B=pt(e),len=A.distanceTo(B);
  for(const sd of [1,-1]){const g=new THREE.Group(),m=v=>new THREE.Vector3(v.x*sd,v.y,v.z),p=m(A),q=m(B),X=q.clone().sub(p).normalize().multiplyScalar(sd),Z=new THREE.Vector3(0,0,1),Y=new THREE.Vector3().crossVectors(Z,X).normalize();Z.crossVectors(X,Y);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));g.position.copy(p).add(q).multiplyScalar(.5);body.add(g);
    const fuge=new THREE.Mesh(new THREE.BoxGeometry(len+.012,.0016,b+.012),S.dunkel);g.add(fuge);const kap=new THREE.Mesh(new THREE.BoxGeometry(len,.004,b),lack);kap.position.y=.0008;g.add(kap);
    const pg=new THREE.PlaneGeometry(len*.985,1);pg.translate(0,-.5,0);const uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*3);k.brems.alphaMap.wrapS=THREE.RepeatWrapping;const pl=new THREE.Mesh(pg,k.brems);pl.visible=false;pl.scale.y=.001;pl.castShadow=true;g.add(pl);L.push({kap,pl,h});}
  return L;}
export function bremsenBewegen(p,ziel,dt){p.shP=(p.shP||0)+Math.max(-dt*1.6,Math.min(dt*1.6,ziel-(p.shP||0)));const u=p.shP*p.shP*(3-2*p.shP);for(const q of p.sh){q.kap.position.y=.0008+u*q.h;q.pl.visible=u>.01;q.pl.position.y=q.kap.position.y;q.pl.scale.y=Math.max(.001,u*q.h);}}
