// Service Worker (15.49): Swiss Sky als App, auch ohne Internet. Mit Netz kommt immer die neuste Version; ohne Netz die letzte vollständig gesicherte.
// Die grossen Kartendaten verwaltet js/dataload.js selbst (Cache «swiss-sky-daten», nach Prüfsumme).
const APP='swiss-sky-app',NEU='swiss-sky-app-neu',BILD='swiss-sky-bilder',ohne=new Set();
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const root=()=>new URL('./',self.location.href).href;
const saved=async q=>(await caches.open(APP)).match(q,{ignoreVary:true});
async function nav(e){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);const r=await fetch(e.request.url,{signal:c.signal,cache:'no-cache'});clearTimeout(t);if(r.ok||r.type==='opaqueredirect')return r;throw new Error(r.status);}
  catch(x){const r=await saved(root());if(!r)throw x;ohne.add(e.resultingClientId);return r;}}
async function code(e){if(ohne.has(e.clientId)){const r=await saved(e.request);if(r)return r;}try{return await fetch(e.request);}catch(x){const r=await saved(e.request);if(r)return r;throw x;}}
// Luftbilder: sofort aus dem Speicher, im Hintergrund nachfragen, ob es ein neueres gibt (304 kostet fast nichts)
async function bild(e){const c=await caches.open(BILD),h=await c.match(e.request);const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone()).catch(()=>{});return r;});if(h){e.waitUntil(net.catch(()=>{}));return h;}return net;}
self.addEventListener('fetch',e=>{const q=e.request,u=q.url;if(q.method!=='GET')return;if(q.mode==='navigate'){if(u.split(/[?#]/)[0].replace(/index\.html$/,'')===root())e.respondWith(nav(e));return;}
  if((u.startsWith(root()+'data/ortho/')||u.startsWith(root()+'data/luft/'))&&/\.(webp|avif|jpg|png|bin)/.test(u)){e.respondWith(bild(e));return;}
  if(u.startsWith(root())&&!/[?]v=/.test(u)||/^https:\/\/cdn\.jsdelivr\.net\/npm\/three@/.test(u))e.respondWith(code(e));});
self.addEventListener('message',e=>{const d=e.data;if(!d||d.t!=='save')return;e.waitUntil((async()=>{let ok=true,err='';
  if(e.source&&ohne.has(e.source.id)){e.source.postMessage({t:'saved',ok});return;}// ohne Netz gestartet: nichts Neues zu sichern
  try{await caches.delete(NEU);const n=await caches.open(NEU);for(let i=0;i<d.urls.length;i+=8)await Promise.all(d.urls.slice(i,i+8).map(async u=>{const r=await fetch(u,{mode:'cors',cache:'default'});if(!r.ok)throw new Error(r.status+' '+u.split('/').pop());await n.put(u,r);}));
    await caches.delete(APP);const a=await caches.open(APP);for(const k of await n.keys())await a.put(k,await n.match(k));await caches.delete(NEU);}catch(x){ok=false;err=x.message;}
  if(e.source)e.source.postMessage({t:'saved',ok,err});})());});
