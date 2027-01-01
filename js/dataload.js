// Kartendaten laden (15.25, Arbeitsliste 28m): alle grossen Dateien gleichzeitig statt nacheinander, und dauerhaft im Browser behalten.
// GitHub Pages vergibt bei jedem Update neue Zeitstempel – der normale Browser-Cache lud darum nach jeder neuen Version wieder ~105 MB.
// Hier entscheidet die Prüfsumme (js/dataver.js): gleiche Daten kommen sofort aus dem Zwischenspeicher, ohne Netz.
import {DATAV,START} from './dataver.js';
import {LOWMEM} from './device.js';
import {frei} from './speicher.js';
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
// Dateien früherer Versionen (andere Namen) aus dem Zwischenspeicher nehmen
async function putzen(){const c=await open();if(!c)return;try{const da=new Set(Object.keys(DATAV).map(f=>new URL(f,document.baseURI).href));for(const q of await c.keys())if(!da.has(q.url.split('?')[0]))await c.delete(q);}catch(e){/* egal */}}
// alle Dateien sofort anfordern, während der Rest noch rechnet
// 15.44 (Punkt 13): Häuser und Gebäude (33 MB) erst nach dem Start holen – spät = LATE-Dateien
const LATE=/data\/(houses|buildings)/;
export function dataStart(late,all){if(OFF||typeof fetch==='undefined')return;if(!late)putzen();for(const f of Object.keys(DATAV))if(!P.has(f)&&!f.startsWith('data/ck/')&&(all||!LOWMEM||!/terrain_fine|buildings/.test(f))/* 16.34: das Handy braucht sie nicht – 35 MB weniger zu laden */&&(all||LATE.test(f)===!!late)){const p=load(f);p.catch(()=>{});P.set(f,p);}}
// Dateien, die in Teile geteilt sind (name.bin, name_2.bin …) → Bytes am Stück. 16.26: echte Binärdateien statt Base64-Text (22 MB weniger zu laden, kein Umrechnen)
export async function dbytes(src){const part=k=>k<2?src:src.replace(/\.bin$/,'_'+k+'.bin'),n=[src];for(let k=2;DATAV[part(k)];k++)n.push(part(k));
  const T=await Promise.all(n.map(async f=>{const r=await dfetch(f);if(!r.ok)throw new Error(f+' fehlt ('+r.status+')');return new Uint8Array(await r.arrayBuffer());}));if(T.length<2)return T[0];
  const u=new Uint8Array(T.reduce((a,t)=>a+t.length,0));let o=0;for(const t of T){u.set(t,o);o+=t.length;frei(t);}return u;}
// Base64 (nur in der Offline-Datei) → Bytes
export function b64bytes(t){const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
// Quelle (Datei oder data:-Adresse) → Bytes, gzip ausgepackt
export async function bytesOf(src,roh){if(src.startsWith('data:')){const u=b64bytes(src.slice(src.indexOf(',')+1));return roh?u:gunzip(u);}
  if(!roh){const u=await strom(src);if(u)return u;}
  const u=await dbytes(src);return roh?u:gunzip(u);}
// 16.34 (Punkt 66): gzip-Datei Stück für Stück direkt in ein Feld der richtigen Grösse auspacken (steht in den letzten 4 Bytes). Vorher lagen kurz fünf Kopien im Speicher (Häuser: 170 statt 40 MB)
async function strom(src){if(typeof DecompressionStream==='undefined')return null;const part=k=>k<2?src:src.replace(/\.bin$/,'_'+k+'.bin'),n=[src];for(let k=2;DATAV[part(k)];k++)n.push(part(k));
  const B=new Blob(await Promise.all(n.map(async f=>{const r=await dfetch(f);if(!r.ok)throw new Error(f+' fehlt ('+r.status+')');return r.blob();}))),k=new Uint8Array(await B.slice(0,2).arrayBuffer());
  if(k[0]!==31||k[1]!==139)return new Uint8Array(await B.arrayBuffer());
  const N=new DataView(await B.slice(B.size-4).arrayBuffer()).getUint32(0,true),u=new Uint8Array(N),R=B.stream().pipeThrough(new DecompressionStream('gzip')).getReader();let o=0;
  for(;;){const{done,value}=await R.read();if(done)break;u.set(value,o);o+=value.length;frei(value);}if(o!==N)throw new Error(src+' unvollständig');return u;}
// 17.29: gzip-Datei Stück für Stück durchlaufen (für Ausschnitte), ohne sie ganz im Speicher zu haben
export async function durchlauf(src,f){const part=k=>k<2?src:src.replace(/\.bin$/,'_'+k+'.bin'),n=[src];if(!src.startsWith('data:'))for(let k=2;DATAV[part(k)];k++)n.push(part(k));
  const B=new Blob(await Promise.all(n.map(async q=>{const r=await dfetch(q);if(!r.ok)throw new Error(q+' fehlt ('+r.status+')');return r.blob();}))),k=new Uint8Array(await B.slice(0,2).arrayBuffer()),R=(k[0]===31&&k[1]===139?B.stream().pipeThrough(new DecompressionStream('gzip')):B.stream()).getReader();
  for(;;){const{done,value}=await R.read();if(done)break;f(value);frei(value);}}
export async function gunzip(u){if(u[0]!==31||u[1]!==139)return u;if(typeof DecompressionStream==='undefined')throw new Error('Browser kann gzip nicht entpacken');return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
// Vorgerechnetes zum Starten ohne Hausdaten (tools/mkstart.mjs): Abdeckung echter Gebäude und angepasste Ufer. null, wenn es nicht zu den Daten passt
export async function startData(){if(!START||!START.b)return null;for(const f in START.src)if(!DATAV[f]||DATAV[f][0]!==START.src[f])return null;try{const u=await gunzip(b64bytes(START.b)),dv=new DataView(u.buffer,u.byteOffset),n=dv.getUint32(0,true);
    const H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n)));let o=4+n;const cov=u.subarray(o,o+H.cov.n*H.cov.n);o+=cov.length;const q=new Float64Array(H.ns),lv=new Float32Array(H.ns);let p=0;
    for(let i=0;i<H.ns;i++){let v=0,m=1,b;do{b=u[o++];v+=(b&127)*m;m*=128;}while(b&128);p+=v;q[i]=p;}for(let i=0;i<H.ns;i++)lv[i]=H.lv[u[o++]];return{H,cov,q,lv};}catch(e){console.warn('Startdaten:',e.message);return null;}}
