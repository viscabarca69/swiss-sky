// Automatischer Rauchtest (GitHub Actions): Seite im Headless-Chromium laden (Software-WebGL), ein paar Flüge starten,
// Fehler im Browser sammeln. Internet ist gesperrt (Luftbild-Stream fällt sauber aus), es zählt nur, dass nichts abstürzt.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from 'playwright';
const ROOT=path.resolve(process.argv[2]||'.'),PORT=8765;
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.txt':'text/plain','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const errs=[];const t0=Date.now();
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});
pg.on('pageerror',e=>errs.push('pageerror: '+String(e.stack||e).slice(0,600)));
pg.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource|net::/.test(m.text()))errs.push('console: '+m.text().slice(0,400));});
// three.js kommt vom CDN (im CI erlaubt; lokal optional aus THREE_DIR), alles andere von aussen gesperrt
await pg.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();
  if(u.includes('cdn.jsdelivr.net/npm/three@')){if(process.env.THREE_DIR){const f=path.join(process.env.THREE_DIR,u.split(/three@[^/]+\//)[1].split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort();}return r.continue();}
  return r.abort();});
await pg.goto(`http://localhost:${PORT}/index.html?lite`,{timeout:180000});
await pg.waitForFunction('window.__af&&window.__af.state&&window.__af.state!=="load"',null,{timeout:600000});
console.log('geladen nach',((Date.now()-t0)/1000).toFixed(0),'s');
await pg.evaluate(()=>{const d=document.getElementById('desk');if(d)d.style.display='none';window.__deskPlay&&window.__deskPlay();});
const flights=[{plane:'l320',ap:'ZRH16',air:false},{plane:'alpina',ap:'GRE',air:true},{plane:'rega',ap:'BRN',air:false},{plane:'segler',ap:'ZRH16',air:true},{plane:'titlis',ap:'EMM',air:false,cold:true},{plane:'fl18',ap:'PAY',air:false},{plane:'feuer',ap:'BUO',air:true}];
for(const f of flights){
  await pg.evaluate(c=>window.__af.startFlight({rev:false,hour:13,weather:'clear',...c}),f);
  await pg.waitForTimeout(6000);
  const st=await pg.evaluate(()=>{const A=window.__af,F=A.G&&A.G.F;return{state:A.state,pos:F?[F.pos.x|0,F.pos.y|0,F.pos.z|0]:null,crashed:F&&F.crashed,oops:window.__OOPS||null};});
  console.log(f.plane,f.ap,JSON.stringify(st));if(st.oops)errs.push(`${f.plane}: ${JSON.stringify(st.oops)}`);if(!st.pos||st.pos.some(v=>!Number.isFinite(v)))errs.push(`${f.plane}: keine gültige Position`);
}
// 15.44: Häuser kommen erst nach dem Start – warten, damit auch Fehler beim Nachladen auffallen
await pg.waitForFunction('window.__lateDone||!("late" in window.__af)',null,{timeout:300000}).catch(()=>errs.push('Nachladen der Häuser nicht fertig'));
await pg.waitForTimeout(2000);console.log('Stadtgebäude',await pg.evaluate(()=>window.__af.world.realCount));
// WebGL garantiert nur 16 Texturen je Shader (Mac, viele Handys) – der Testbrowser erlaubt 32 und merkt es nicht (15.27: Boden bei Luis unsichtbar)
{const T=await pg.evaluate(()=>{const r=window.__af.renderer,gl=r.getContext(),o=[];for(const p of r.info.programs){const P=p.program,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);let c=0;const L=[];for(let i=0;i<n;i++){const u=gl.getActiveUniform(P,i);if(u.type===gl.SAMPLER_2D||u.type===gl.SAMPLER_CUBE||u.type===gl.SAMPLER_2D_SHADOW||u.type===gl.SAMPLER_2D_ARRAY||u.type===gl.SAMPLER_3D){c+=u.size;L.push(u.name);}}o.push([c,L.join(' ')]);}return o.sort((a,b)=>b[0]-a[0]);});
 console.log('Texturen je Shader: höchstens',T[0][0]);for(const [c,l] of T)if(c>16)errs.push(`Shader mit ${c} Texturen (erlaubt 16): ${l}`);}
await b.close();srv.close();
if(errs.length){console.error('FEHLER:\n'+errs.join('\n'));process.exit(1);}
console.log('OK – keine Fehler,',((Date.now()-t0)/1000).toFixed(0),'s');
