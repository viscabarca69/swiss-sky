import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from 'playwright';
const ROOT=path.resolve(process.argv[2]),PORT=8769;const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:800,height:500}});
pg.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));
await pg.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();if(u.includes('cdn.jsdelivr.net/npm/three@')){const f=path.join(process.env.THREE_DIR,u.split(/three@[^/]+\//)[1].split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort();}return r.abort();});
await pg.goto(`http://localhost:${PORT}/index.html?lite`,{timeout:180000});
await pg.waitForFunction('window.__af&&window.__af.state&&window.__af.state!=="load"',null,{timeout:600000});
await pg.evaluate(()=>{const d=document.getElementById('desk');if(d)d.style.display='none';window.__deskPlay&&window.__deskPlay();});
const mode=process.argv[3]||'ground';await pg.evaluate(n=>{window.__NS=n;window.__ALT=+(n>0?0:0)||undefined;},+(process.env.NS||40));
await pg.evaluate(c=>window.__af.startFlight({rev:false,hour:13,weather:'clear',wind:'calm',...c}),process.env.MIS?{mission:process.env.MIS}:{plane:process.env.PLANE||'fl18',ap:process.env.AP||'PAY',air:mode!=='ground'});
await pg.waitForTimeout(3000);
await pg.evaluate(m=>{const F=window.__af.G.F;F.thr=1;if(m==='high'){F.pos.y=+(window.__ALT||11000);F.gear=false;F.gearPos=0;F.flaps=0;F.flapPos=0;F.gammaT=0;}if(m==='low'){F.gear=false;F.gearPos=0;F.flaps=0;F.flapPos=0;F.gammaT=0;}},mode);
const NK=+(process.env.NK||30),NS=+(process.env.NS||40);for(let k=0;k<NK;k++){const r=await pg.evaluate(m=>{const A=window.__af;const G=A.G,F=G.F;F.thr=1;if(m==='ground'&&!window.__fl){window.__fl=1;F.flaps=+(window.__FL||1);}if(m==='ground'&&F.vel.length()>72&&!window.__rk){window.__rk=1;window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowDown'}));}if(window.__rk===1&&!F.onGround&&F.pos.y>460){window.__rk=2;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowDown'}));}if(!F.onGround&&m==='ground'){F.gear=false;}
    A.__simStep(window.__NS||40,0.05);return {fl:F.flaps,fp:+(F.flapPos||0).toFixed(2),pit:+(Math.asin(new window.__af.THREE.Vector3(0,0,-1).applyQuaternion(F.q).y)*57.3).toFixed(1),vs:+F.vel.y.toFixed(1),mis:G.mission&&G.mission.id,obj:G.obj&&G.obj.length,x:Math.round(F.pos.x),t:+G.t.toFixed(0),gnd:F.onGround,v:+F.vel.length().toFixed(0),kmh:Math.round(F.vel.length()*3.6),M:+(F.mach||0).toFixed(2),alt:Math.round(F.pos.y),eng:+F.eng.toFixed(2),T:Math.round(F.thrust),crash:F.crashed,ev:F.events.slice(-1)[0]&&F.events.slice(-1)[0].type};},mode);
  console.log(JSON.stringify(r));if(r.crash)break;}
await b.close();srv.close();
