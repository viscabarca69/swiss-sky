// Programm für das Artefakt bündeln (höchstens 512 Dateien erlaubt): aus einem Ordner mit node_modules/esbuild
//   node tools/build_artifact.mjs <repo> <ziel>   → <ziel>/js/main.js (alles), js/desk.js (leer), js/ck/<name>.js (je Cockpit, wird erst bei Bedarf geladen)
import fs from 'fs';import path from 'path';
const repo=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'dist');const esbuild=(await import(path.join(process.cwd(),'node_modules/esbuild/lib/main.js'))).default;
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'js/ck'),{recursive:true});
const ext={name:'x',setup(b){b.onResolve({filter:/^three(\/addons\/.*)?$/},a=>({path:a.path,external:true}));b.onResolve({filter:/^\.\/ck\//},a=>({path:a.path,external:true}));}};
const o={bundle:true,format:'esm',minify:true,target:'es2022',legalComments:'none',logLevel:'error'};
const entry=path.join(repo,'js','__a_entry.js');fs.writeFileSync(entry,"import './desk.js';\nimport './main.js';\n");
// 17.36: Luftbilder ausserhalb der Flughäfen nach Gegend (rund 50 × 50 km) gebündelt → dist/data/luft_<n>.bin; Verzeichnis steht am Anfang von main.js
const LP={},LD=path.join(repo,'data/luft');if(fs.existsSync(LD)){const G={};for(const f of fs.readdirSync(LD)){const k=f.replace('.avif',''),[z,x,y]=k.split('_').map(Number),d=z-13,g=((x>>d)>>1)+'_'+((y>>d)>>1);(G[g]=G[g]||[]).push(k);}
  fs.mkdirSync(path.join(out,'data'),{recursive:true});Object.keys(G).sort().forEach((g,i)=>{const T=[Buffer.from('SSLUFTBILDER____')/* sonst hält das Artifact die Datei für ein Bild */];let n=16;for(const k of G[g]){const b=fs.readFileSync(path.join(LD,k+'.avif'));LP[k]=[i,n,b.length];T.push(b);n+=b.length;}fs.writeFileSync(path.join(out,`data/luft_${i}.bin`),Buffer.concat(T));});}
try{await esbuild.build({...o,entryPoints:[entry],outfile:path.join(out,'js/main.js'),plugins:[ext],banner:{js:'globalThis.__LUFTPAK='+JSON.stringify(LP)+';'+'/* Swiss Sky – gebündelt aus github.com/viscabarca69/swiss-sky (Quelltext dort) */'}});}finally{fs.unlinkSync(entry);}
fs.writeFileSync(path.join(out,'js/desk.js'),'// im Artefakt Teil von main.js\n');
for(const f of fs.readdirSync(path.join(repo,'js/ck')))if(!/(code|fn)\.js$/.test(f))await esbuild.build({...o,entryPoints:[path.join(repo,'js/ck',f)],outfile:path.join(out,'js/ck',f),banner:{js:'/* Cockpit-Systeme, Herkunft und Lizenz (GPL v2): LICENSE-FLIGHTGEAR.txt */'}});
for(const f of ['js/main.js',...fs.readdirSync(path.join(out,'js/ck')).map(f=>'js/ck/'+f)])console.log(f,(fs.statSync(path.join(out,f)).size/1e6).toFixed(2),'MB');
