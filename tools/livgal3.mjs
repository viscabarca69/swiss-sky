import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from 'playwright';
const ROOT=path.resolve(process.argv[2]),PORT=8774,OUT=process.argv[3];fs.mkdirSync(OUT,{recursive:true});
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1000,height:600}});pg.on('pageerror',e=>console.log('ERR',String(e).slice(0,400)));pg.on('console',m=>{if(m.type()==='error')console.log('CE',m.text().slice(0,300));});
await pg.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();
  if(u.includes('cdn.jsdelivr.net/npm/three@')){const f=path.join(process.env.THREE_DIR,u.split(/three@[^/]+\//)[1].split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort();}return r.abort();});
await pg.goto(`http://localhost:${PORT}/index.html?lite`,{timeout:180000});
await pg.waitForFunction('window.__af&&window.__af.buildModel&&window.__af.renderer',null,{timeout:600000});
const jobs=JSON.parse(process.argv[4]);
await pg.evaluate(()=>{const A=window.__af;A.buildModel('l350',{});});await pg.waitForTimeout(3000);
for(const j of jobs){const url=await pg.evaluate(j=>{const A=window.__af,T=A.THREE;const sc=new T.Scene();sc.background=new T.Color(j.bg??0xd6e0ea);sc.environment=A.scene.environment;
  sc.add(new T.HemisphereLight(0xdde8ff,0x6b7060,1.2));const d=new T.DirectionalLight(0xffffff,2.6);d.position.set(30,60,-20);sc.add(d);
  const m=A.buildModel(j.id,{livery:j.liv});if(j.st)A.animateModel(m,j.st,0,0.016);sc.add(m);m.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(m),ctr=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()),R=Math.max(sz.x,sz.z)*0.5;const c=new T.PerspectiveCamera(j.fov||26,(j.W||1000)/(j.H||600),0.5,5000);const D=R/Math.tan((j.fov||26)*Math.PI/360)*(j.k||0.68);if(j.cam){c.position.set(...j.cam);c.lookAt(...j.at);}else{c.position.set(ctr.x+j.dir[0]*D,ctr.y+j.dir[1]*D,ctr.z+j.dir[2]*D);c.lookAt(ctr);}
  A.renderer.setRenderTarget(null);const s=new T.Vector2();A.renderer.getSize(s);A.renderer.setSize(j.W||1000,j.H||600,false);A.renderer.render(sc,c);const u=A.renderer.domElement.toDataURL('image/png');A.renderer.setSize(s.x,s.y,false);return u;},j);
  fs.writeFileSync(path.join(OUT,j.n+'.png'),Buffer.from(url.split(',')[1],'base64'));console.log('shot',j.n);}
await b.close();srv.close();
