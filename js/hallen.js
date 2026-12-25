// 16.30 (Punkt 55): Flugzeughallen der kleineren Plätze – Wellblechwände, Satteldach mit Überstand, Schiebetore mit Lichtband, Fensterreihe, Sockel, Fallrohre
import * as THREE from 'three';
const cv=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
let MT=null;const mat=()=>{if(MT)return MT;const H=(x,w)=>{const u=(x/w*5)%1;return u<.14?u/.14:u<.46?1:u<.6?1-(u-.46)/.14:0;};
  const well=cv(160,256,(x,w,h)=>{for(let i=0;i<w;i++){const a=H(i,w),b=H((i+3)%w,w),v=216+a*12-(a-b)*50;x.fillStyle=`rgb(${v|0},${v|0},${v|0})`;x.fillRect(i,0,1,h);}let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const px=r()*w,l=30+r()*150,g=x.createLinearGradient(0,0,0,l);g.addColorStop(0,`rgba(90,82,72,${.05+r()*.1})`);g.addColorStop(1,'rgba(90,82,72,0)');x.fillStyle=g;x.fillRect(px,0,1.5+r()*3,l);}x.fillStyle='rgba(60,60,60,.25)';x.fillRect(0,0,w,2);}),
    nrm=cv(160,4,(x,w,h)=>{for(let i=0;i<w;i++){const d=(H((i+1)%w,w)-H((i-1+w)%w,w))*.5;x.fillStyle=`rgb(${128-d*200|0},128,236)`;x.fillRect(i,0,1,h);}},false),
    glas=cv(128,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a9bcc8');g.addColorStop(1,'#6b7f8b');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#d5d9db';x.fillRect(0,0,w,5);x.fillRect(0,h-5,w,5);x.fillRect(0,0,5,h);x.fillRect(61,0,5,h);});
  const S=o=>new THREE.MeshStandardMaterial(o),w=c=>S({map:well,normalMap:nrm,color:c,roughness:.5,metalness:.22});
  return MT={hell:w(0xe9ebea),beige:w(0xd9d2c0),grau:w(0xb4bbc0),gruen:w(0x8d9a86),dach:w(0x8f969b),dachRot:w(0x9a5242),tor:w(0xc9cfd3),glas:S({map:glas,roughness:.08,metalness:.7,envMapIntensity:1.2}),beton:S({color:0x9b9a95,roughness:.92}),stahl:S({color:0x7f868c,roughness:.45,metalness:.55}),dunkel:S({color:0x1b1e21,roughness:.9}),akz:[S({color:0x1d4e89,roughness:.5}),S({color:0xb3261e,roughness:.5}),S({color:0x2f6b4a,roughness:.5}),S({color:0xd99a1c,roughness:.5})]};};
// w quer (Richtung Vorfeld), d längs, h Traufhöhe; seite = Vorzeichen der x-Richtung, in die die Tore zeigen
export function halle(w,d,h,seite,{wand='hell',dach='dach',akz=0,logo}={}){const M=mat(),g=new THREE.Group(),W=M[wand]||M.hell,A=M.akz[akz%4],hg=d/2*Math.tan(.15);
  const K=(a,b,c,m,x,y,z,ku=1,kv=4)=>{const q=new THREE.BoxGeometry(a,b,c),u=q.attributes.uv,D=[[c,b],[c,b],[a,c],[a,c],[a,b],[a,b]];for(let i=0;i<24;i++){const [p,s]=D[i>>2];u.setXY(i,u.getX(i)*p/ku,u.getY(i)*s/kv);}const o=new THREE.Mesh(q,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  const s=seite<0?-1:1,x1=s*w/2,tb=d*.84,th=Math.min(h*.86,h-.9);
  K(w,h,.2,W,0,h/2,d/2);K(w,h,.2,W,0,h/2,-d/2);K(.2,h,d,W,-x1,h/2,0);
  // Torseite: Pfeiler links und rechts, Sturz
  const pf=(d-tb)/2;for(const q of[-1,1])K(.24,h,pf,W,x1,h/2,q*(tb+pf)/2);K(.24,h-th,tb,W,x1,h-(h-th)/2,0);
  // Giebeldreiecke
  for(const x of[x1,-x1]){const b=new THREE.BufferGeometry(),p=[x,h,-d/2,x,h,d/2,x,h+hg,0];b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));b.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,d,0,d/2,hg/4],2));b.setIndex(x>0?[0,2,1]:[0,1,2]);b.computeVertexNormals();const o=new THREE.Mesh(b,W);o.castShadow=true;g.add(o);}
  const L=Math.hypot(d/2,hg)+.75,an=Math.atan2(hg,d/2);for(const q of[-1,1]){const o=K(w+1.3,.16,L,M[dach]||M.dach,0,h+hg/2-.06,q*(d/4+.24),1,4);o.rotation.x=q*an;const r=K(w+1.3,.16,.16,M.stahl,0,h-.28,q*(d/2+.72));r.castShadow=false;for(const e of[-1,1])K(.1,h-.4,.1,M.stahl,e*(w/2-.3),(h-.4)/2,q*(d/2+.2));}
  K(w+1.3,.2,.5,M.stahl,0,h+hg+.1,0);
  // Schiebetore: vier bis sechs Flügel auf zwei Schienen, mit Lichtband
  const n=Math.max(4,Math.min(8,Math.round(tb/4.6))),b=tb/n;K(.1,th,tb,M.dunkel,x1-s*.1,th/2,0);for(let i=0;i<n;i++){const z=-tb/2+b*(i+.5),o=s*(i%2?.10:.24);K(.09,th*.66,b+.08,M.tor,x1+o,th*.33,z,1,4);K(.07,th*.18,b+.06,M.glas,x1+o,th*.75,z,b/2,th*.18);K(.09,th*.16,b+.08,M.tor,x1+o,th*.92,z,1,4);K(.13,.14,b+.1,A,x1+o,th*.655,z);K(.12,th,.09,M.stahl,x1+o,th/2,z-b/2);K(.13,.3,b+.1,M.stahl,x1+o,.15,z);}
  K(.5,.32,tb+1.2,A,x1+s*.22,th+.12,0);for(const q of[-.3,0,.3])K(.5,.16,.3,M.beton,x1+s*.6,th+.55,q*tb);
  // Fensterreihe, Türe und Sockel an den Längsseiten
  for(const q of[-1,1]){const m=Math.max(2,Math.floor(w/5));for(let i=0;i<m;i++)K(2.2,.95,.1,M.glas,-w/2+w*(i+.5)/m,h*.68,q*(d/2+.09),2.2,.95);K(w+.1,.5,.34,M.beton,0,.22,q*d/2);K(1.05,2.1,.12,A,-x1*.72,1.05+.1,q*(d/2+.1));}
  K(.34,.5,d,M.beton,-x1,.22,0);if(logo){const o=new THREE.Mesh(new THREE.PlaneGeometry(d*.42,d*.105),logo);o.position.set(x1+s*.16,h+hg*.32,0);o.rotation.y=s*Math.PI/2;g.add(o);}
  return g;}
