// Offline-Datei «Swiss Sky.html»: alles in einer HTML-Datei (Doppelklick, file://, ohne Internet spielbar).
// three.js und alle Module gebündelt (esbuild); Höhenmodell, Gebäude und Luftbilder als Text-Blöcke (window.__OFF liest sie bei Bedarf), Schrift im CSS.
// Aufruf aus einem Ordner mit node_modules/esbuild und node_modules/three (0.160):
//   node tools/build_offline.mjs <repo> <ziel.html>
import fs from 'fs';import path from 'path';
const repo=path.resolve(process.argv[2]||'.'),dst=path.resolve(process.argv[3]||'Swiss Sky.html');
const esbuild=(await import(path.join(process.cwd(),'node_modules/esbuild/lib/main.js'))).default;
const THREE=path.join(process.cwd(),'node_modules/three');
const b64=f=>fs.readFileSync(f).toString('base64');
// 1) Module bündeln (desk.js vor main.js, wie im HTML)
const entry=path.join(repo,'js','__offline_entry.js');fs.writeFileSync(entry,"import './desk.js';\nimport './main.js';\n");
let bundle;
try{const r=await esbuild.build({entryPoints:[entry],bundle:true,format:'esm',minify:true,write:false,target:'es2022',legalComments:'none',
  plugins:[{name:'three',setup(b){b.onResolve({filter:/^three(\/addons\/.*)?$/},a=>({path:a.path==='three'?path.join(THREE,'build/three.module.js'):path.join(THREE,'examples/jsm',a.path.slice('three/addons/'.length))}));}}]});
  bundle=r.outputFiles[0].text;}finally{fs.unlinkSync(entry);}
// 2) Daten: nicht als JS-Objekt (120 MB JavaScript zu parsen lässt den Browser lange hängen), sondern als reine Text-Blöcke
//    <script type="text/plain" id="off-…">base64</script>, die erst beim Gebrauch gelesen werden (window.__OFF mit Gettern)
const blocks=[];const blk=(id,b)=>blocks.push(`<script type="text/plain" id="off-${id}">${b}</script>`);
for(const l of ['en','de'])blk('funk_'+l,b64(path.join(repo,`data/funk_${l}.mp3`)));
blk('ton',b64(path.join(repo,'data/ton.bin')));
blk('terrain',b64(path.join(repo,'data/terrain_ch.webp')));
blk('shore',b64(path.join(repo,'data/shore.bin')));
blk('land',b64(path.join(repo,'data/land.bin')));
// Teile (name.bin, name_2.bin …) zusammensetzen
const ganz=f=>{const T=[];for(let k=1;k<9;k++){const q=path.join(repo,'data',f+(k>1?'_'+k:'')+'.bin');if(!fs.existsSync(q))break;T.push(fs.readFileSync(q));}return T.length?Buffer.concat(T).toString('base64'):null;};
for(const [id,f] of [['buildings','buildings'],['houses','houses'],['tfine','terrain_fine'],['ffine','forest_fine'],['lines','lines']]){const t=ganz(f);if(t)blk(id,t);}
// echte Cockpits (16.0)
if(fs.existsSync(path.join(repo,'data/ck')))for(const f of fs.readdirSync(path.join(repo,'data/ck')))if(f.endsWith('.bin'))blk('ck-'+f.slice(0,-4),b64(path.join(repo,'data/ck',f)));
for(const o of['bilder','bilder/mehr'])if(fs.existsSync(path.join(repo,o)))for(const f of fs.readdirSync(path.join(repo,o)))if(/\.(jpg|webp)$/.test(f))blk('b-'+f.replace(/\.\w+$/,''),b64(path.join(repo,o,f)));// 16.21: Bilder für den Desktop
if(fs.existsSync(path.join(repo,'bilder/flug.bin')))blk('flug',b64(path.join(repo,'bilder/flug.bin')));// 17.5: Flugzeugauswahl am Handy
let nOrtho=0;for(const f of fs.readdirSync(path.join(repo,'data/ortho')))if(/\.(webp|avif|bin)$/.test(f)){blk('o-'+f.replace(/\.\w+$/,''),b64(path.join(repo,'data/ortho',f)));nOrtho++;}
let nLuft=0;if(fs.existsSync(path.join(repo,'data/luft')))for(const f of fs.readdirSync(path.join(repo,'data/luft')))if(f.endsWith('.avif')){blk('l-'+f.slice(0,-5),b64(path.join(repo,'data/luft',f)));nLuft++;}// 17.36: Luftbilder ausserhalb der Flughäfen
const offJs="(function(){var T=function(id){var e=document.getElementById(id);return e?e.textContent:null;};window.__OFF={ck:function(k){return T('off-ck-'+k);},luft:function(k){return T('off-l-'+k);},bild:function(k){return T('off-b-'+k);},get ton(){return T('off-ton');},get flug(){return T('off-flug');},get funk_en(){return T('off-funk_en');},get funk_de(){return T('off-funk_de');},get terrain(){return 'data:image/webp;base64,'+T('off-terrain');},get shore(){var t=T('off-shore');return t?'data:application/gzip;base64,'+t:null;},get land(){var t=T('off-land');return t?'data:application/gzip;base64,'+t:null;},get buildings(){return 'data:application/gzip;base64,'+T('off-buildings');},get houses(){var t=T('off-houses');return t?'data:application/gzip;base64,'+t:null;},get lines(){var t=T('off-lines');return t?'data:application/gzip;base64,'+t:null;},get tfine(){var t=T('off-tfine');return t?'data:application/octet-stream;base64,'+t:null;},get ffine(){var t=T('off-ffine');return t?'data:application/octet-stream;base64,'+t:null;},ortho:new Proxy({},{get:function(o,k){var t=T('off-o-'+String(k));return t?(String(k)[0]==='p'?t:'data:image/avif;base64,'+t):undefined;}})};})();";
// 3) CSS mit Schriften
let css=fs.readFileSync(path.join(repo,'css/style.css'),'utf8').replace(/url\((fonts\/[^)]+\.woff2)\)/g,(m,f)=>`url(data:font/woff2;base64,${b64(path.join(repo,'css',f))})`);
// 4) HTML zusammensetzen
let html=fs.readFileSync(path.join(repo,'index.html'),'utf8');
html=html.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/,'');
html=html.replace('<link rel="stylesheet" href="css/style.css">',()=>'<style>'+css+'</style>');
const safe=s=>s.replace(/<\/script/gi,'<\\/script');
html=html.replace(/<script type="module" src="js\/desk\.js"><\/script>\s*<script type="module" src="js\/main\.js"><\/script>/,
  ()=>'<script>'+offJs+'</script>\n<script type="module">'+safe(bundle)+'</script>');
{const i=html.lastIndexOf('</body>');html=html.slice(0,i)+blocks.join('\n')+'\n'+html.slice(i);}// das letzte </body>: ein früheres kann in einem Skript stehen
if(html.includes('src="js/main.js"'))throw new Error('Skript-Tags nicht ersetzt');
if(html.slice(0,900).indexOf('<meta charset="utf-8">')<0)throw new Error('Zeichensatz-Angabe steht zu weit hinten – ohne Server würden alle Umlaute kaputt gehen');
fs.writeFileSync(dst,html);
console.log('geschrieben',dst,(fs.statSync(dst).size/1e6).toFixed(1),'MB · Bündel',(bundle.length/1e6).toFixed(2),'MB · Luftbilder',nOrtho,nLuft);
