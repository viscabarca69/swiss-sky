// Geräteprofil: Telefone, Tablets und Geräte mit wenig Speicher bekommen den Sparmodus
// (halb so grosse Texturen, weniger abgestellte Flugzeuge, weniger scharfe Luftbild-Kacheln, niedrige Qualität).
// Ausserdem eine einfache Absturz-Erkennung: Beim Start wird ein Merker gesetzt und beim normalen Verlassen gelöscht.
// Steht er beim nächsten Start noch, ist die Seite abgestürzt (meist Speicher) – dann bleibt der Sparmodus eingeschaltet.
const ua=(typeof navigator!=='undefined'&&navigator.userAgent)||'';
const touchMac=/Macintosh/.test(ua)&&typeof navigator!=='undefined'&&navigator.maxTouchPoints>1;// iPad mit Desktop-Kennung
export const MOBILE=/iPhone|iPad|iPod|Android|Mobi/.test(ua)||touchMac;
const LS=(()=>{try{return typeof localStorage!=='undefined'?localStorage:null;}catch(e){return null;}})();
let st={};try{st=(LS&&JSON.parse(LS.getItem('alpenflug-ch1')||'{}')||{}).settings||{};}catch(e){}
// 16.35 (Punkt 71): am Handy merkt sich das Spiel die letzte Stelle. Beendet iOS die Seite (Speicher), steht sie beim nächsten Start auf dem Startbildschirm, und eine sparsamere Stufe geht an (höchstens 3, je Version neu)
let stelleT='',stelleH=null;export const LETZT={s:'',sek:0};
let crashed=false;const PCGROSS=!MOBILE&&(typeof navigator!=='undefined'&&navigator.deviceMemory||8)>=8;
// 16.22: Der Merker lebt (alle 5 s neue Zeit) und zählt. Vorher galt schon ein zweites offenes Fenster oder ein hart beendeter Browser als Absturz –
// danach lief das Spiel auf Dauer im Sparmodus mit halb so scharfen Texturen. Am Computer jetzt erst nach zwei Abstürzen kurz nacheinander.
try{if(LS){let m=null;try{m=JSON.parse(LS.getItem('swissSky-leben')||'null');}catch(e){/* alt */}const jetzt=Date.now(),anderes=m&&jetzt-m.t<9000,n=m&&!anderes&&jetzt-m.t<864e5?(m.n||0)+1:0;crashed=n>=(PCGROSS?2:1);if(n&&m.s){LETZT.s=m.s;LETZT.sek=Math.round((m.t-(m.a||m.t))/1000);}
  let k=n;const a0=Date.now(),h=()=>{try{LS.setItem('swissSky-leben',JSON.stringify({t:Date.now(),n:k,s:stelleT,a:a0}));}catch(e){/* voll */}};h();let u=setInterval(h,5000);setTimeout(()=>{k=0;},180000);stelleH=h;
  const weg=()=>{clearInterval(u);u=0;try{LS.removeItem('swissSky-leben');}catch(e){}};addEventListener('pagehide',weg);
  /* App in den Hintergrund: dort beendet iOS sie jederzeit – das ist kein Absturz */if(MOBILE)document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')weg();else if(!u){h();u=setInterval(h,5000);}});LS.removeItem('swissSky-alive');LS.removeItem('swissSky-lite');
  // 16.33 (Luis: «kannst du ausstecken, dass die Grafik immer schlecht wird»): am Computer schaltet sich der Sparmodus nie mehr von selbst ein – ein einziger Abbruch der Grafik (z. B. Standby) liess ihn bisher für immer an
  if(!MOBILE)LS.removeItem('swissSky-spar');else if(crashed&&(st.lite||'auto')==='auto')LS.setItem('swissSky-spar','1');}}catch(e){}
export function stelle(s){if(s===stelleT)return;stelleT=s;if(stelleH&&document.visibilityState!=='hidden')stelleH();}
const q=(()=>{try{return new URLSearchParams(location.search);}catch(e){return new URLSearchParams('');}})();
export const LITE_MODE=q.has('lite')?'on':q.has('full')?'off':(st.lite||'auto');
let sticky=false;try{sticky=!!(LS&&LS.getItem('swissSky-spar'));}catch(e){}
const weak=(typeof navigator!=='undefined'&&navigator.deviceMemory||8)<=4;
export const CRASHED=crashed;
// Sparstufe am Handy: 0 normal, 1 weniger rundherum, 2 ohne Häuser und abgestellte Flugzeuge, 3 nur Gelände
export const STUFE=(()=>{if(!MOBILE||!LS)return 0;const w=+(q.get('stufe')??NaN);if(w>=0&&w<=3)return w;const V=((document.querySelector('.ver')||{}).textContent||'').match(/Version ([\d.]+)/),v=V?V[1]:'';let o={};try{o=JSON.parse(LS.getItem('swissSky-stufe')||'{}')||{};}catch(e){}if(o.v!==v)o={v,s:0};else if(crashed)o.s=Math.min(3,(o.s||0)+1);try{LS.setItem('swissSky-stufe',JSON.stringify(o));}catch(e){}return o.s||0;})();
export const LOWMEM=LITE_MODE==='on'||(LITE_MODE==='auto'&&(MOBILE||weak||sticky));
// Grund für die Anzeige in den Einstellungen
export const LOWMEM_WHY=!LOWMEM?'':LITE_MODE==='on'?'eingeschaltet':MOBILE?'Telefon/Tablet erkannt':weak?'wenig Arbeitsspeicher':'nach einem Absturz';
export const TEXS=LOWMEM?0.5:1;// Massstab für selbst gezeichnete Texturen
export function setLite(v){try{if(v!=='auto'&&LS)LS.removeItem('swissSky-spar');}catch(e){}}
// Sichtweite von Kleinteilen (Bäume, ferne Häuser, abgestellte Flugzeuge): 1 = voll, wird bei wenigen Bildern pro Sekunde kleiner (leistung.js)
export const FERN={k:1,b:1};

// 15.31 (28ac): gemeinsames Zeitbudget je Bild für alles, was beim Fliegen nachgebaut wird (Gelände, Häuser, Strassen, Bäume, Luftbild). Vorher hatte jedes Teil
// sein eigenes (zusammen über 30 ms) – bei schnellem Flug fielen alle ins selbe Bild. left() = restliche ms, reset() zu Beginn jedes Bildes (main.js).
export const FB={t0:0,max:5,reset(raw){this.t0=performance.now();/* bei wenigen Bildern pro Sekunde mehr Zeit je Bild, sonst lädt die Welt zu langsam */this.max=raw>0.5?150:Math.min(10,Math.max(4,(raw||0)*200-1));},left(){return this.max-(performance.now()-this.t0);}};
// ---------- 15.49 (Punkt 15): als App installieren und offline spielen – nur dort, wo ein Service Worker möglich ist (GitHub-Link), nicht im Artefakt und nicht in der Offline-Datei ----------
const APP=typeof location!=='undefined'&&!window.__OFF&&'serviceWorker' in navigator&&(/\.github\.io$/.test(location.hostname)||/[?&]pwa/.test(location.search));let ask=null,appState='',appBox=null;
const setApp=t=>{appState=t;if(appBox)appSettings(appBox);};
if(APP){const L=(rel,href)=>{const l=document.createElement('link');l.rel=rel;l.href=href;document.head.append(l);};L('manifest','app/manifest.webmanifest');L('apple-touch-icon','app/icon-192.png');L('icon','app/icon-192.png');
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;setApp(appState);});addEventListener('appinstalled',()=>{ask=null;setApp(appState);});
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.t==='saved')setApp(e.data.ok?'Bereit: Das Spiel startet auch ohne Internet (Live-Luftbilder und Echtwetter fehlen dann).':'Offline-Speicher unvollständig: '+e.data.err);});}
// nach dem vollständigen Laden: alle Programmdateien auf einmal sichern (eine Version, nie gemischt)
export async function appReady(late){if(!APP)return;try{const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;await late;const own=new URL('./',location.href).href,U=new Set([own]);
    for(const e of performance.getEntriesByType('resource')){const u=e.name.split('#')[0];if(/\.(js|css|woff2)$/.test(u.split('?')[0])&&(u.startsWith(own)||/cdn\.jsdelivr\.net\/npm\/three@/.test(u))||u.startsWith(own+'data/')&&!/[?]v=|\.txt|terrain/.test(u))U.add(u);}
    for(const f of ['app/manifest.webmanifest','app/icon-192.png'])U.add(own+f);if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();(reg.active||navigator.serviceWorker.controller).postMessage({t:'save',urls:[...U]});}catch(e){setApp('Nicht möglich: '+e.message);}}
export function appSettings(box){appBox=box;if(!APP){box.innerHTML='';return;}const inst=matchMedia('(display-mode: standalone)').matches,ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  box.innerHTML='<h4>Als App</h4><div class="chips"></div><div class="tip"></div>';if(ask){const b=document.createElement('button');b.className='chip';b.textContent='Swiss Sky installieren';b.onclick=()=>{ask.prompt();ask=null;appSettings(box);};box.children[1].append(b);}
  box.children[2].textContent=(inst?'Swiss Sky läuft als App. ':ask?'':ios?'Installieren: in Safari auf «Teilen» und dann «Zum Home-Bildschirm» tippen. ':'Installieren: in Chrome oder Edge über das Symbol rechts in der Adresszeile. ')+(appState||'Offline-Speicher wird vorbereitet …');}

