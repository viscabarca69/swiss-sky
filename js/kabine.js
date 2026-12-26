// 16.34 (Punkt 60): Innenraum der kleinen Flugzeuge, von aussen durch die Scheiben gesehen: Sitze, Instrumentenbrett mit Blendschutz, Steuer, Leute mit Kopfhörern oder Helm. Ein Netz je Bauart, Farben in den Eckpunkten.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {leut} from './insassen.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);let mat=null,matL=null;const GEO=new Map();
function baukasten(){const L=[],col=new THREE.Color();const add=(g,c,k=1)=>{if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}g.deleteAttribute('uv');col.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i]=col.r*k;a[3*i+1]=col.g*k;a[3*i+2]=col.b*k;}g.setAttribute('color',new THREE.BufferAttribute(a,3));L.push(g);return g;};
  const B={add,box:(w,h,d,x,y,z,c,k=1,rx=0,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);add(g,c,k);},
    ell:(rx,ry,rz,x,y,z,c,k=1,n=14,m=10,t0=0,t1=Math.PI)=>{const g=new THREE.SphereGeometry(1,n,m,0,Math.PI*2,t0,t1);g.scale(rx,ry,rz);g.translate(x,y,z);g.computeVertexNormals();add(g,c,k);},
    rohr:(a,b,r0,r1,c,k=1,n=9)=>{const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n);g.translate(0,l/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);add(g,c,k);},
    bogen:(r,t,x,y,z,a,c,k=1,ry=0)=>{const g=new THREE.TorusGeometry(r,t,6,18,a);if(ry)g.rotateY(ry);g.translate(x,y,z);add(g,c,k);},
    fertig:()=>{const g=mergeGeometries(L,false);for(const q of L)q.dispose();g.computeBoundingSphere();return g;}};return B;}
// Mensch: Auge bei (x, y, z), Blick nach vorne (−z). art: pilot (Hemd), jacke, helm (Jet), hut (Segelflug); hand = Punkt, an dem beide Hände liegen
function mensch(B,x,y,z,art,hand,neig=.12){const gast=art==='gast',gi=Math.abs(Math.round(x*7+z*13)),haut=gast?[0xd2a282,0xc08d6c,0xa8765a,0xdcb294][gi%4]:x<0?0xc08d6c:0xd2a282,stoff=gast?[0x7d2f35,0x2f4a6b,0xc9b79c,0x4d6350,0x8b8f96,0xb0764a][gi%6]:art==='helm'?0x4d5338:art==='hut'?0xb9c4cf:art==='jacke'?0x26303e:0xc9ced3,yS=y-.235,zS=z+.085;
  B.ell(.205,.27,.125,x,yS-.21,zS+.02+neig*.4,stoff);B.ell(.215,.09,.115,x,yS-.02,zS+.02,stoff);B.rohr(V(x,yS+.02,zS),V(x,yS+.13,zS-.02),.052,.048,haut,.9);
  if(art==='pilot'){B.box(.035,.24,.012,x,yS-.17,zS-.115,0x14171d);for(const s of[1,-1])B.box(.05,.012,.09,x+s*.15,yS+.062,zS+.02,0x15181d);}
  if(hand)for(const s of[1,-1]){const a=V(x+s*.20,yS-.04,zS+.02),e=V(x+s*.245,yS-.27,zS-.10),h=V(hand[0]+s*hand[3],hand[1],hand[2]);B.rohr(a,e,.052,.043,stoff);B.ell(.045,.045,.045,e.x,e.y,e.z,stoff,1,8,6);B.rohr(e,h,.040,.028,stoff);B.ell(.036,.03,.045,h.x,h.y,h.z,haut,1,8,6);}
  if(art==='helm'){B.ell(.125,.135,.145,x,y+.03,z+.055,0xd9dbd6);B.ell(.110,.066,.10,x,y+.012,z-.032,0x0c0e12,1,14,8);B.ell(.055,.055,.07,x,y-.085,z-.045,0x3a3e40,1,10,7);B.rohr(V(x,y-.12,z-.08),V(x+.10,y-.36,z+.0),.017,.017,0x33373a);return;}
  B.ell(.078,.112,.096,x,y,z+.045,haut);B.ell(.084,.098,.104,x,y+.034,z+.060,gast?[0x2b211a,0x6a4e34,0x9a7a4c,0x1a1614,0xb9b6b0][gi%5]:x<0?0x2b211a:0x6a4e34,1,14,8,0,1.75);if(gast)return;/* Fluggäste ohne Kopfhörer */B.box(.142,.030,.018,x,y+.006,z-.047,0x0f1114);
  if(art==='hut'){B.ell(.092,.07,.11,x,y+.075,z+.045,0xe9e4d4,1,14,8,0,1.6);const g=new THREE.CylinderGeometry(.155,.165,.012,20);g.translate(x,y+.078,z+.04);B.add(g,0xe2dcca);return;}
  B.bogen(.098,.0105,x,y+.018,z+.048,Math.PI,0x16181b);for(const s of[1,-1])B.ell(.026,.042,.036,x+s*.092,y-.002,z+.045,0x1b1d21,1,10,8);B.rohr(V(x-.09,y-.03,z+.02),V(x-.035,y-.072,z-.058),.005,.005,0x16181b);}
function sitz(B,x,y,z,b,c,kopf=true){B.box(b,.60,.10,x,y-.47,z+.225,c,1,-.10);if(kopf)B.box(b*.52,.17,.075,x,y-.075,z+.215,c,1,-.06);B.box(b,.11,.46,x,y-.79,z+.02,c);}
// o: x Sitzabstand von der Mitte, y/z Auge des Piloten, w halbe Innenbreite, vorn z der Scheibe unten, brett Höhe des Blendschutzes, hinten z der Rückwand, leute [[x,z,art],…], c Polster
export function kabine(key,o){let g=GEO.get(key);if(!g){const B=baukasten(),BL=baukasten(),{y,z}=o,zB=o.brettZ??z-.62,yB=o.brett,b=o.brettB||o.w*.92;
    // Blendschutz bis zur Scheibe, Brett darunter mit zwei dunklen Bildschirmen, Rand
    if(yB!=null){{const bv=o.brettV??b*.6,g=new THREE.BoxGeometry(1,.03,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const h=p.getZ(i)>0;p.setXYZ(i,p.getX(i)*2*(h?b:bv),p.getY(i)+yB,h?zB:o.vorn);}g.computeVertexNormals();B.add(g,0x17191c);}B.box(b*1.94,.36,.05,0,yB-.19,zB-.03,0x2b2f34);B.bogen(.02,.02,b*.96,yB,zB,Math.PI*2,0x17191c);for(const s of o.schirme||[-.5,.5])B.box(b*.52,.17,.012,s*b,yB-.13,zB+.0,0x0d2233,1.6);}
    if(o.boden!=null){const v=o.bodenV??o.vorn,g=new THREE.PlaneGeometry(o.w*(o.passen?2.2:1.9),o.hinten-v,8,10);g.rotateX(-Math.PI/2);g.translate(0,o.boden,(v+o.hinten)/2);B.add(g,0x2a2c2f);}
    if(o.wand!==false){const g=new THREE.PlaneGeometry(o.w*(o.passen?2.4:1.85),(o.wandH||.9)*(o.passen?1.4:1),10,8);g.rotateY(Math.PI);g.translate(0,y-.35,o.hinten);B.add(g,o.wandC||0x5d6166);}
    for(const [x,zz,art,dy=0] of o.leute){const h=o.steuer&&zz===z?[x,y-.44,zB+.17,.12]:o.knueppel?[x,y-.62,zz-.24,.03]:null;mensch(BL,x,y+dy,zz,art,h);if(o.steuer&&zz===z){B.bogen(.135,.011,x,y-.45,zB+.15,Math.PI*2,0x15171a);B.rohr(V(x,y-.45,zB+.15),V(x,y-.47,zB),.016,.016,0x2a2d31);}}
    for(const [x,zz,,dy=0] of o.sitze||o.leute)sitz(B,x,y+dy,zz,o.sitzB||.42,o.c||0x3a3431,o.kopfst!==false);
    if(o.extra)o.extra(B,V);g=[B.fertig(),o.leute.length?BL.fertig():null];/* Raum und Leute getrennt (17.5: abschaltbar) */if(o.passen)for(const e of g){if(!e)continue;const p=e.attributes.position,q=[0,0,0];for(let i=0;i<p.count;i++){q[0]=p.getX(i);q[1]=p.getY(i);q[2]=p.getZ(i);o.passen(q);p.setXYZ(i,...q);}}GEO.set(key,g);}
  if(!mat){mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,envMapIntensity:.35});matL=leut(mat.clone());}
  const m=new THREE.Mesh(g[0],mat);m.name='fgInner';m.userData.innenraum=1;m.receiveShadow=true;if(g[1]){const l=new THREE.Mesh(g[1],matL);l.name='fgInner';l.userData.innenraum=1;l.receiveShadow=true;m.add(l);}return m;}
