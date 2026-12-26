// Eigene Reifenspuren (16.34, Punkt 69): beim Aufsetzen bleibt je Hauptfahrwerk eine schwarze Spur auf der Piste liegen, bei blockierter Bremse eine lange dünne. Ein Zeichenaufruf für alle.
import * as THREE from 'three';
const N=72;
function bild(){const W=32,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),d=x.createImageData(W,H);let s=99;const r=()=>(s=(s*16807)%2147483647)/2147483647,sp=Array.from({length:W},()=>0.65+0.35*r());
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=Math.abs(i/(W-1)-0.5)*2,v=j/(H-1)/* 0 = Aufsetzpunkt */,k=Math.min(1,v/0.03)*Math.pow(1-v,0.8)*(1-Math.pow(u,6))*sp[i]*(0.8+0.2*r())*(Math.abs(u-0.36)<0.06?0.55:1),o=(j*W+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=Math.max(0,Math.min(1,k))*255;}
  x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.flipY=false;return t;}
export function createSpuren({scene,hoehe}){let im=null,i=0;const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);
  const netz=()=>{const g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,-0.5);/* z 0 → −1 in Fahrtrichtung */const p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)+0.5,-p.getZ(k));
    im=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0x0a0a0b,map:bild(),transparent:true,opacity:0.86,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-130}),N);im.frustumCulled=false;im.renderOrder=-3;im.count=0;im.userData.noAO=1;scene.add(im);};
  const leg=(x,z,a,l,b)=>{if(!im)netz();P.set(x,hoehe(x,z)+0.055,z);Q.setFromAxisAngle(Y,a);S.set(b,1,l);im.setMatrixAt(i%N,M.compose(P,Q,S));i++;im.count=Math.min(N,i);im.instanceMatrix.needsUpdate=true;};
  return{get zahl(){return Math.min(N,i);},
    // beim Aufsetzen: F = Flugzustand, C = Bodenpunkte der Räder (Rumpfrahmen)
    aufsetzen(F,C,sink=1){const v=Math.hypot(F.vel.x,F.vel.z);if(v<14)return;const a=Math.atan2(-F.vel.x,-F.vel.z),L=Math.min(46,v*(0.22+0.10*Math.min(3,sink)));
      const R=(C&&C.length?C.filter(c=>!c.nose):[{x:F.P.gearTrack||1.4,z:.4},{x:-(F.P.gearTrack||1.4),z:.4}]);const da=new Set();for(const c of R){const xk=Math.round(c.x*4);if(da.has(xk)||da.size>=12)continue;da.add(xk);const m=F.P.mass||1000,o=m>15e4?.72:m>25e3?.44:m>9e3?.22:0;/* Zwillingsräder: zwei Spuren je Bein */for(const e of o?[-o,o]:[0]){P.set(c.x+e,c.y||0,c.z).applyQuaternion(F.q).add(F.pos);const x=P.x,z=P.z;leg(x,z,a,L*(0.8+0.4*((Math.abs((c.x+e)*7.3)%1))),Math.min(0.42,0.15+m/7e5));}}}};}
