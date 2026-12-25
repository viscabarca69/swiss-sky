// node tools/preload.mjs <ordner> – Liste aller Module, die main.js und desk.js fest einbinden, in index.html schreiben (zwischen den Marken PRELOAD). Der Browser holt sie so alle auf einmal statt Stufe um Stufe.
import fs from 'node:fs';import path from 'node:path';
const R=path.resolve(process.argv[2]||'.'),seen=new Set(),add=new Set(),q=['main.js','desk.js'];
while(q.length){const f=q.pop();if(seen.has(f))continue;seen.add(f);const t=fs.readFileSync(path.join(R,'js',f),'utf8');
  for(const m of t.matchAll(/(?:^|\n|;)\s*(?:import|export)\b[^'"`;(]*?from\s*['"]([^'"]+)['"]/g)){if(m[1].startsWith('./'))q.push(m[1].slice(2));else if(m[1].startsWith('three/addons/'))add.add(m[1].slice(13));}}
const L=[...seen].sort().map(f=>f.replace(/\.js$/,'')),A=[...add].sort();
const s=`<script>/*PRELOAD*/if(/github\\.io|localhost/.test(location.host)){const T='https://cdn.jsdelivr.net/npm/three@0.160.0/',L=[T+'build/three.module.js',...'${A.join(' ')}'.split(' ').map(f=>T+'examples/jsm/'+f),...'${L.join(' ')}'.split(' ').map(f=>'js/'+f+'.js')];for(const h of L){const l=document.createElement('link');l.rel='modulepreload';l.href=h;document.head.appendChild(l);}}/*ENDE*/</script>`;
const p=path.join(R,'index.html');let h=fs.readFileSync(p,'utf8');const i=h.indexOf('<script>/*PRELOAD*/');if(i>=0){const j=h.indexOf('</script>',i)+9;h=h.slice(0,i)+s+h.slice(j);}else{const a='"three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>',k=h.indexOf(a);if(k<0)throw new Error('importmap nicht gefunden');h=h.slice(0,k+a.length)+'\n'+s+h.slice(k+a.length);}
fs.writeFileSync(p,h);console.log(L.length,'Module,',A.length,'von three');
