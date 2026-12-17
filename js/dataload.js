// Kartendaten laden (15.25, Arbeitsliste 28m): alle grossen Dateien gleichzeitig statt nacheinander, und dauerhaft im Browser behalten.
// GitHub Pages vergibt bei jedem Update neue Zeitstempel – der normale Browser-Cache lud darum nach jeder neuen Version wieder ~105 MB.
// Hier entscheidet die Prüfsumme (js/dataver.js): gleiche Daten kommen sofort aus dem Zwischenspeicher, ohne Netz.
import {DATAV} from './dataver.js';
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
export function dataStart(){if(OFF||typeof fetch==='undefined')return;for(const f of Object.keys(DATAV))if(!P.has(f)){const p=load(f);p.catch(()=>{});P.set(f,p);}}
// Textdateien, die in Teile geteilt sind (name.txt, name_2.txt …)
export async function dtext(src){const part=k=>k<2?src:src.replace(/\.txt$/,'_'+k+'.txt'),known=DATAV[src];const n=[src];
  if(known){for(let k=2;DATAV[part(k)];k++)n.push(part(k));const T=await Promise.all(n.map(async f=>{const r=await dfetch(f);if(!r.ok)throw new Error(f+' fehlt ('+r.status+')');return (await r.text()).trim();}));return T.join('');}
  const r=await dfetch(src);if(!r.ok)throw new Error(src+' fehlt ('+r.status+')');let t=(await r.text()).trim();for(let k=2;k<9;k++){const q=await fetch(part(k));if(!q.ok)break;t+=(await q.text()).trim();}return t;}
