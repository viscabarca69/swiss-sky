// Tempo (16.22): spart Rechenzeit je Bild, ohne dass man etwas davon sieht.
// three.js rechnet bei jedem render() die Lage aller Objekte neu – bei Spiegelung und Cockpit also zwei- bis dreimal je Bild für über 5000 Objekte,
// auch für ausgeblendete. Hier: einmal je Bild, unsichtbare Teilbäume erst beim Wiedererscheinen, unveränderte Objekte ohne Matrizenrechnung.
import * as THREE from 'three';
const O3=THREE.Object3D.prototype,OP=O3.updateMatrixWorld,ADD=O3.add;
// neu eingehängt = Lage in der Welt unbekannt (das Elternteil kann sich inzwischen bewegt haben)
O3.add=function(...L){for(const o of L)if(o&&o.isObject3D)o.__mz=1;return ADD.apply(this,L);};
function neu(o){// Ortsmatrix nur rechnen, wenn sich Lage, Drehung oder Grösse geändert haben
  let c=o.__c;const p=o.position,q=o.quaternion,s=o.scale;
  if(c){if(c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q._x&&c[4]===q._y&&c[5]===q._z&&c[6]===q._w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z)return false;}else c=o.__c=new Float64Array(10);
  c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;o.matrix.compose(p,q,s);return true;}
function lauf(o,f){
  if(!o.visible){o.__mz=1;return;}if(o.__mz){o.__mz=0;f=true;}
  if(o.updateMatrixWorld!==OP){o.updateMatrixWorld(f);return;}/* Kameras und andere mit eigener Regel */
  if(o.matrixAutoUpdate&&neu(o))f=true;
  if(f||o.matrixWorldNeedsUpdate){if(o.parent===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;f=true;}
  const L=o.children;for(let i=0;i<L.length;i++){const k=L[i];if(k.matrixWorldAutoUpdate===true||f)lauf(k,f);}}
let frisch=false;
export function tempo(scene){scene.updateMatrixWorld=function(f){if(frisch&&f!==true)return;lauf2(scene,f===true);};
  const lauf2=(s,f)=>{if(s.matrixAutoUpdate&&neu(s))f=true;if(f){s.matrixWorld.copy(s.matrix);}for(const k of s.children)lauf(k,f);frisch=imBild;};}
let imBild=false;
// Beginn des Bildes / fertig bewegt: ab hier wird nur noch gezeichnet (Spiegelung, Welt, Cockpit), die Lage aller Objekte steht
export const bildNeu=()=>{imBild=false;frisch=false;};export const bildZeichnen=()=>{imBild=true;frisch=false;};
// Zweiter Durchgang nur für Cockpit und eigenes Flugzeug: nicht nochmals die ganze Welt durchsuchen
export function nur(scene,model,fn){const A=scene.children;if(!model)return fn();scene.children=A.filter(o=>o.isLight||o===model);try{return fn();}finally{scene.children=A;}}

// 16.28: Instanzierte Netze (Baumkacheln, Häuserteile, Fahrzeuge) teilen sich Geometrien. three.js merkt sich die Zuordnung der Eckdaten je Geometrie und
// baut sie darum bei jedem Wechsel neu auf (über 200 Aufrufe je Bild). Hier bekommt jedes Netz seine eigene Hülle um die gemeinsame Geometrie.
export function huellen(renderer){const alt=renderer.renderBufferDirect,FREI=new Map();
  const hol=g=>{const F=FREI.get(g.id);if(F&&F.length)return F.pop();const h=Object.create(g);Object.defineProperty(h,'id',{value:new THREE.BufferGeometry().id});return h;};
  const los=e=>{const o=e.target,h=o.__hu;if(!h)return;o.__hu=null;const k=o.__hg.id;let F=FREI.get(k);if(!F)FREI.set(k,F=[]);if(F.length<400)F.push(h);};
  renderer.renderBufferDirect=(cam,sc,g,m,o,gr)=>{if(o.isInstancedMesh&&!g.isInstancedBufferGeometry){if(o.__hg!==g||!o.__hu){if(!o.__hl){o.__hl=true;o.addEventListener('dispose',los);}else if(o.__hu)los({target:o});o.__hg=g;o.__hu=hol(g);}g=o.__hu;}alt(cam,sc,g,m,o,gr);};}
