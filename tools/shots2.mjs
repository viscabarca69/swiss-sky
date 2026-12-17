import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from 'playwright';
const ROOT=path.resolve(process.argv[2]||'.'),PORT=8767,OUT=process.argv[4]||'/tmp/shots';fs.mkdirSync(OUT,{recursive:true});
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1000,height:600}});
pg.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));
await pg.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();
  if(u.includes('cdn.jsdelivr.net/npm/three@')){const f=path.join(process.env.THREE_DIR,u.split(/three@[^/]+\//)[1].split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort();}return r.abort();});
await pg.goto(`http://localhost:${PORT}/index.html?lite`,{timeout:180000});
await pg.waitForFunction('window.__af&&window.__af.state&&window.__af.state!=="load"',null,{timeout:600000});
await pg.evaluate(()=>{const d=document.getElementById('desk');if(d)d.style.display='none';window.__deskPlay&&window.__deskPlay();});
const plane=process.argv[3]||'l32n';
// views: [name, air, gearUp, camera offset in model frame (x right,y up,z fwd=-z?), look target offset]
const views=JSON.parse(process.argv[5]||'[]');
let last=null;
for(const v of views){
  const key=v.air+'_'+v.hour;
  if(key!==last){await pg.evaluate(c=>window.__af.startFlight({rev:false,weather:'clear',...c}),{plane,ap:process.env.AP||'ZRH16',air:!!v.air,hour:v.hour||13});await pg.waitForTimeout(5000);last=key;}
  if(v.ck){await pg.keyboard.press('KeyC');await pg.waitForTimeout(1500);}
  const url=await pg.evaluate(v=>{const A=window.__af,THREE=A.THREE,F=A.G.F,m=A.G.model;if(v.gear!=null){F.gearPos=v.gear;F.gearCmd=v.gear>0.5;}
    A.animateModel(m,{onGround:!v.air,gearPos:v.gear??1,susp:0},0,0.016);m.updateMatrixWorld(true);
    const c=new THREE.PerspectiveCamera(v.fov||40,1000/600,0.05,20000);c.layers.enableAll();let p=new THREE.Vector3(...v.cam),t=new THREE.Vector3(...v.at);if(v.ck){A.G.cockpit&&(A.G.cockpit.visible=true);const b=m.children[0];p=m.userData.parts.eye.clone().add(b.position);p.y+=0.14;t=p.clone().add(new THREE.Vector3(v.ck[0]||0,v.ck[1]??-2.2,-10));}m.localToWorld(p);m.localToWorld(t);c.position.copy(p);c.up.set(0,1,0);c.lookAt(t);c.updateMatrixWorld();
    A.renderer.render(A.scene,c);return A.renderer.domElement.toDataURL('image/png');},v);
  fs.writeFileSync(path.join(OUT,v.n+'.png'),Buffer.from(url.split(',')[1],'base64'));console.log('shot',v.n);
}
await b.close();srv.close();
