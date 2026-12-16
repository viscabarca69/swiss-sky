import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from 'playwright';
const ROOT=path.resolve(process.argv[2]),PORT=8768;const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:800,height:500}});
pg.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));
await pg.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();if(u.includes('cdn.jsdelivr.net/npm/three@')){const f=path.join(process.env.THREE_DIR,u.split(/three@[^/]+\//)[1].split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort();}return r.abort();});
await pg.goto(`http://localhost:${PORT}/index.html?lite`,{timeout:180000});
await pg.waitForFunction('window.__af&&window.__af.state&&window.__af.state!=="load"',null,{timeout:600000});
await pg.evaluate(()=>{const d=document.getElementById('desk');if(d)d.style.display='none';window.__deskPlay&&window.__deskPlay();});
await pg.evaluate(c=>window.__af.startFlight({rev:false,hour:13,weather:'clear',...c}),{plane:'segler',ap:process.env.AP||'ZRH16',air:false,hold:true});
await pg.waitForTimeout(3000);
const SH=[3,8];for(let k=0;k<36;k++){const r=await pg.evaluate(()=>{const A=window.__af;A.__simStep(100,0.05);const G=A.G,F=G&&G.F,T=G&&G.tow;if(!F)return 'no G';return {t:G.t.toFixed(0),st:T&&T.state,att:T&&T.attached,gnd:F.onGround,v:F.vel.length().toFixed(1),agl:(F.pos.y-A.G.tow.elev0).toFixed(0),towAgl:T&&(T.pos.y-T.elev0).toFixed(0),f:F.extF?F.extF.length().toFixed(0):0,crash:F.crashed&&F.events.find(e=>e.type==='crash'),done:G.done,bank:(F.bank*57.3||0).toFixed(0)};});
  console.log(JSON.stringify(r));if(SH.includes(k)){await pg.waitForTimeout(2500);await pg.screenshot({path:'/tmp/winch_'+k+'.png'});}if(k===999)await pg.evaluate(()=>{const A=window.__af;A.G.tow&&A.G.tow.release();});if(r.crash||r.done)break;}
await b.close();srv.close();
