// 17.16 (162, 163): Kleinteile am Bug der Turboprops – blanke Lippen und Netze der Lufteinlässe, glatter Ring hinter dem Spinner, dunkle Wellendurchführung
import * as THREE from 'three';
let ST=null;
function stoff(){if(ST)return ST;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#0b0c0e';x.fillRect(0,0,128,128);x.strokeStyle='#6b7077';x.lineWidth=4;
  for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,128);x.moveTo(0,i*16);x.lineTo(128,i*16);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return ST={netz:new THREE.MeshStandardMaterial({map:t,roughness:.6,metalness:.4,side:THREE.DoubleSide}),
    blank:new THREE.MeshStandardMaterial({color:0xc3c8ce,roughness:.2,metalness:.9,envMapIntensity:1.2,side:THREE.DoubleSide}),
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
