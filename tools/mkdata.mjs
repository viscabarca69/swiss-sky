// Prüfsummen der grossen Kartendaten für den Browser-Zwischenspeicher: node tools/mkdata.mjs . [--check]
// Nach jeder Änderung an data/*.bin oder data/terrain_ch.webp laufen lassen (schreibt js/dataver.js), danach tools/mkstart.mjs (Startdaten).
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const R=path.resolve(process.argv[2]||'.'),F=['terrain_ch.webp','terrain_fine.bin','terrain_fine_2.bin','forest_fine.bin','shore.bin','land.bin','lines.bin','buildings.bin','houses.bin','houses_2.bin',...(fs.existsSync(path.join(R,'data/ck'))?fs.readdirSync(path.join(R,'data/ck')).filter(f=>f.endsWith('.bin')).map(f=>'ck/'+f):[])];
const V=Object.fromEntries(F.filter(f=>fs.existsSync(path.join(R,'data',f))).map(f=>{const b=fs.readFileSync(path.join(R,'data',f));return['data/'+f,[crypto.createHash('sha1').update(b).digest('hex').slice(0,10),b.length]];}));
const p=path.join(R,'js/dataver.js'),old=fs.existsSync(p)?fs.readFileSync(p,'utf8'):'',st=(old.match(/export const START=.*/)||['export const START=null;'])[0];
const t='// erzeugt von tools/mkdata.mjs: Prüfsumme und Grösse der Kartendaten; START von tools/mkstart.mjs\nexport const DATAV='+JSON.stringify(V)+';\n'+st+'\n';
if(process.argv.includes('--check')){const m=st.match(/"src":(\{[^}]*\})/),s=m?JSON.parse(m[1]):{};
  if(old!==t){console.error('js/dataver.js veraltet – node tools/mkdata.mjs . ausführen');process.exit(1);}if(!m||Object.keys(s).some(f=>!V[f]||V[f][0]!==s[f])){console.error('Startdaten veraltet – node tools/mkstart.mjs . ausführen (das Spiel läuft, lädt aber wieder alles vor dem Start)');process.exit(1);}console.log('dataver OK');}
else{fs.writeFileSync(p,t);console.log(JSON.stringify(V));}
