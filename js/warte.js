// Warteschlange für die Grafikkarte (17.0, Punkte 81 und 82). Ohne sie hält ein Bild an, sobald etwas zum ersten Mal ins Bild kommt:
// das Grafikprogramm wird übersetzt (je 20–300 ms) und das Netz hochgeladen. Hier wird Neues im Flug zuerst im Hintergrund vorbereitet
// (KHR_parallel_shader_compile) und erscheint ein paar Bilder später – das Bild läuft dabei weiter.
// Nur für Stoffe, die noch nie übersetzt wurden; das eigene Flugzeug, Schatten und Spezialdurchgänge laufen immer sofort.
import * as THREE from 'three';
export function createWarte({renderer,vor}){
  const P=renderer.properties,W={an:false,eigen:null,neu:0,offen:0,gewartet:0},Q=new Map(),fertig=new WeakSet(),frist=new WeakMap();let bild=0;
  const gehoert=o=>{for(let p=o;p;p=p.parent)if(p===W.eigen)return true;return false;};
  // true = noch nicht zeichnen
  W.halt=(m,o)=>{if(!W.an)return false;if(m!==o.material&&!(Array.isArray(o.material)&&o.material.includes(m)))return false;
    const p=P.get(m).currentProgram;if(p===undefined){if(gehoert(o)||o.isSky)return false;if(!Q.has(m)){Q.set(m,o);frist.set(m,bild);W.neu++;}else if(bild-frist.get(m)>90)return false;/* nie für immer unsichtbar */W.gewartet++;return true;}
    if(fertig.has(p))return false;if(p.isReady()){fertig.add(p);return false;}if(gehoert(o)||bild-(frist.get(m)??bild)>240)return false;if(!frist.has(m))frist.set(m,bild);W.gewartet++;return true;};
  const alt=renderer.renderBufferDirect;renderer.renderBufferDirect=(cam,sc,g,m,o,gr)=>{if(W.halt(m,o))return;alt(cam,sc,g,m,o,gr);};
  // nach dem Bild: höchstens ein bis zwei Programme in Auftrag geben
  const leer=new THREE.Object3D();
  W.nach=()=>{bild++;W.offen=Q.size;if(!Q.size)return;const t0=performance.now();for(const[m,o]of Q){Q.delete(m);if(P.get(m).currentProgram!==undefined)continue;/* nur dieses eine Ding übersetzen, nicht seine Kinder */
      const c=o.children,mo=o.material,tausch=!Array.isArray(mo)&&mo!==m;o.children=leer.children;if(tausch)o.material=m;/* 17.6: Flächen wie die der Wolken (himmel3d.js) wechseln ihren Stoff mehrmals je Bild. Übersetzt wurde der gerade eingesetzte statt des gewünschten – wer losflog, bevor die Wolken geladen waren, hatte den ganzen Flug keine */try{vor(o);}catch(e){console.warn('Warteschlange',e);}finally{o.children=c;if(tausch)o.material=mo;}if(performance.now()-t0>3)break;}};
  // eigenes Flugzeug auch für den Cockpit-Durchgang (direkt auf den Bildschirm, andere Farbausgabe) – sonst hält der erste Wechsel ins Cockpit an
  const S=[];W.schirm=obj=>{const da=new Set();obj.traverse(o=>{for(const m of[].concat(o.material||[]))if(m&&!da.has(m)){da.add(m);S.push(o);}});};
  W.ruhig=()=>{const t0=performance.now();while(S.length&&!Q.size&&performance.now()-t0<2){const o=S.shift(),c=o.children;o.children=leer.children;try{vor(o,true);}catch(e){console.warn('Warteschlange',e);}finally{o.children=c;}break;}return S.length;};
  W.leeren=()=>{Q.clear();S.length=0;};
  // Neues schon vorher in Auftrag geben (z. B. Dinge, die erst später sichtbar werden): je Bild ein Teil
  W.vorbereiten=obj=>{obj.traverse(o=>{for(const m of[].concat(o.material||[]))if(m&&!Q.has(m)&&P.get(m).currentProgram===undefined){Q.set(m,o);frist.set(m,bild);}});};
  return W;}
