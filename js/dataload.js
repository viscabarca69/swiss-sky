// Kartendaten laden (15.25, Arbeitsliste 28m): alle grossen Dateien gleichzeitig statt nacheinander, und dauerhaft im Browser behalten.
// GitHub Pages vergibt bei jedem Update neue Zeitstempel – der normale Browser-Cache lud darum nach jeder neuen Version wieder ~105 MB.
// Hier entscheidet die Prüfsumme (js/dataver.js): gleiche Daten kommen sofort aus dem Zwischenspeicher, ohne Netz.
import {DATAV,START} from './dataver.js';
const NAME='swiss-sky-daten',OFF=typeof window!=='undefined'&&window.__OFF,P=new Map();
let store;// Promise auf den Cache oder null (gesperrt, z. B. im Artefakt oder im privaten Modus)
const open=()=>store||(store=(async()=>{try{return typeof caches==='undefined'?null:await caches.open(NAME);}catch(e){return null;}})());
// ?v= nur dort, wo der Server Abfragen ignoriert – so liefert das CDN nie alte Daten zum neuen Programm
const VQ=typeof location!=='undefined'&&/(\.github\.io|^localhost)$/.test(location.hostname);
const abs=(src,v)=>new URL(src+'?v='+v,document.baseURI).href;
async function load(src){const m=DATAV[src],c=m&&await open();let r;
  if(c){try{r=await c.match(abs(src,m[0]));}catch(e){r=null;}if(r)return r;}
  r=await fetch(m&&VQ?src+'?v='+m[0]:src);if(!r.ok)return r;
  if(c){const b=await r.blob();if(b.size===m[1]){try{const k=new URL(src,document.baseURI).href;for(const q of await c.keys())if(q.url.split('?')[0]===k)await c.delete(q);
      await c.put(abs(src,m[0]),new Response(b,{headers:{'content-type':b.type||'application/octet-stream'}}));}catch(e){/* Speicher voll: ohne Zwischenspeicher weiter */}}
    return new Response(b);}
  return r;}
// wie fetch(), aber jede Datei nur einmal (dataStart hat sie vielleicht schon angefordert)
export function dfetch(src){const p=P.get(src)||load(src);P.delete(src);return p;}
// alle Dateien sofort anfordern, während der Rest noch rechnet
// 15.44 (Punkt 13): Häuser und Gebäude (33 MB) erst nach dem Start holen – spät = LATE-Dateien
const LATE=/data\/(houses|buildings)/;
export function dataStart(late,all){if(OFF||typeof fetch==='undefined')return;for(const f of Object.keys(DATAV))if(!P.has(f)&&!f.startsWith('data/ck/')&&(all||LATE.test(f)===!!late)){const p=load(f);p.catch(()=>{});P.set(f,p);}}
// Textdateien, die in Teile geteilt sind (name.txt, name_2.txt …)
export async function dtext(src){const part=k=>k<2?src:src.replace(/\.txt$/,'_'+k+'.txt'),known=DATAV[src];const n=[src];
  if(known){for(let k=2;DATAV[part(k)];k++)n.push(part(k));const T=await Promise.all(n.map(async f=>{const r=await dfetch(f);if(!r.ok)throw new Error(f+' fehlt ('+r.status+')');return (await r.text()).trim();}));return T.join('');}
  const r=await dfetch(src);if(!r.ok)throw new Error(src+' fehlt ('+r.status+')');let t=(await r.text()).trim();for(let k=2;k<9;k++){const q=await fetch(part(k));if(!q.ok)break;t+=(await q.text()).trim();}return t;}

// Base64 + gzip → Bytes, möglichst in einem Hintergrund-Thread (sonst steht das Bild bei 28 MB Text fast eine Sekunde still)
const WK=`onmessage=async e=>{try{const s=atob(e.data),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);let r=u;if(u[0]===31&&u[1]===139)r=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());postMessage(r,[r.buffer]);}catch(x){postMessage(null);}}`;
async function unpackHere(t){const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);if(u[0]!==31||u[1]!==139)return u;if(typeof DecompressionStream==='undefined')throw new Error('Browser kann gzip nicht entpacken');
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
export async function unpack(t){let w=null,url=null;try{url=URL.createObjectURL(new Blob([WK],{type:'text/javascript'}));w=new Worker(url);const r=await new Promise((ok,no)=>{w.onmessage=e=>ok(e.data);w.onerror=e=>{e.preventDefault&&e.preventDefault();no(new Error('Worker'));};w.postMessage(t);});if(r)return r;}catch(e){/* Worker gesperrt: hier rechnen */}finally{if(w)w.terminate();if(url)URL.revokeObjectURL(url);}return unpackHere(t);}
// Vorgerechnetes zum Starten ohne Hausdaten (tools/mkstart.mjs): Abdeckung echter Gebäude und angepasste Ufer. null, wenn es nicht zu den Daten passt
export async function startData(){if(!START||!START.b)return null;for(const f in START.src)if(!DATAV[f]||DATAV[f][0]!==START.src[f])return null;try{const u=await unpackHere(START.b),dv=new DataView(u.buffer,u.byteOffset),n=dv.getUint32(0,true);
    const H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n)));let o=4+n;const cov=u.subarray(o,o+H.cov.n*H.cov.n);o+=cov.length;const q=new Float64Array(H.ns),lv=new Float32Array(H.ns);let p=0;
    for(let i=0;i<H.ns;i++){let v=0,m=1,b;do{b=u[o++];v+=(b&127)*m;m*=128;}while(b&128);p+=v;q[i]=p;}for(let i=0;i<H.ns;i++)lv[i]=H.lv[u[o++]];return{H,cov,q,lv};}catch(e){console.warn('Startdaten:',e.message);return null;}}
