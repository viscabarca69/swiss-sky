// Prüfsummen der grossen Kartendaten für den Browser-Zwischenspeicher: node tools/mkdata.mjs . [--check]
// Nach jeder Änderung an data/*.txt oder data/terrain_ch.png laufen lassen (schreibt js/dataver.js).
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const R=path.resolve(process.argv[2]||'.'),F=['terrain_ch.png','terrain_fine.txt','terrain_fine_2.txt','forest_fine.txt','buildings.txt','houses.txt','houses_2.txt','lines.txt'];
const V=Object.fromEntries(F.filter(f=>fs.existsSync(path.join(R,'data',f))).map(f=>{const b=fs.readFileSync(path.join(R,'data',f));return['data/'+f,[crypto.createHash('sha1').update(b).digest('hex').slice(0,10),b.length]];}));
const t='// erzeugt von tools/mkdata.mjs: Prüfsumme und Grösse der Kartendaten\nexport const DATAV='+JSON.stringify(V)+';\n',p=path.join(R,'js/dataver.js');
if(process.argv.includes('--check')){if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==t){console.error('js/dataver.js veraltet – node tools/mkdata.mjs . ausführen');process.exit(1);}console.log('dataver OK');}
else{fs.writeFileSync(p,t);console.log(t);}
