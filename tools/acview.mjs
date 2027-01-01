// Schnelle Modellbilder ohne Welt: node tools/acview.mjs <repo> <ausgabe> '<jobs-json>'
// Job: {n:Name, id:Flugzeug, cam:[x,y,z], at:[x,y,z] (Rumpfrahmen des Modells, Bug bei −z), fov, st:{gearPos,onGround,flapPos,thr…}, liv, bake (wie abgestellt), hide/only (Regex auf Materialart), W,H, js}
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from 'playwright';
const ROOT=path.resolve(process.argv[2]),PORT=+(process.env.PORT||8781),OUT=process.argv[3];fs.mkdirSync(OUT,{recursive:true});
const raw=process.argv[4],jobs=JSON.parse(fs.existsSync(raw)?fs.readFileSync(raw,'utf8'):raw);
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const PAGE=`<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three';import * as AC from '/js/aircraft.js';import * as KT from '/js/klapptuer.js';window.KT=KT;
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=0.62;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(r.domElement);
const es=new THREE.Scene();{const g=new THREE.SphereGeometry(900,32,24),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.max(0,p.getY(i)/900),k=new THREE.Color(0.62,0.74,0.9).lerp(new THREE.Color(0.16,0.34,0.72),Math.pow(t,0.6)).multiplyScalar(1.25);c.push(k.r,k.g,k.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const d=new THREE.Mesh(new THREE.CircleGeometry(880,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(0.22,0.24,0.18)}));d.position.y=-30;es.add(d);}
const env=new THREE.PMREMGenerator(r).fromScene(es,0,1,2000).texture;
const sc=new THREE.Scene();sc.background=new THREE.Color(0x9fb8d4);sc.environment=env;sc.add(new THREE.HemisphereLight(0xdde8ff,0x6b7060,0.8));const sun=new THREE.DirectionalLight(0xfff4e4,3.2);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const q=sun.shadow.camera;q.left=q.bottom=-45;q.right=q.top=45;q.near=1;q.far=300;sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.04;sc.add(sun,sun.target);
let cur=null,key='';window.AC=AC;window.THREE=THREE;window.sc=sc;window.rend=r;
window.model=j=>{const k=[j.id,JSON.stringify(j.liv||0),!!j.bake].join();if(k!==key){if(cur)sc.remove(cur);cur=AC.buildModel(j.id,{livery:j.liv});if(j.bake)AC.bakeModel(cur);sc.add(cur);key=k;}if(!j.bake){const s={onGround:true,gearPos:1,susp:0,...(j.st||{})};for(let i=0;i<60;i++)AC.animateModel(cur,s,0,0.1);}cur.updateMatrixWorld(true);return cur;};
window.shot=j=>{const m=model(j),b=m.children[0],dz=j.bake||j.root?0:b.position.z;if(j.js)new Function('m','THREE','j',j.js)(m,THREE,j);const W=j.W||1000,H=j.H||600;r.setPixelRatio(1);r.setSize(W,H,false);const s=j.sun||[-30,60,-35];sun.position.set(...s);const c=new THREE.PerspectiveCamera(j.fov||30,W/H,0.2,3000);c.position.set(j.cam[0],j.cam[1],j.cam[2]+dz);c.lookAt(j.at[0],j.at[1],j.at[2]+dz);r.render(sc,c);return r.domElement.toDataURL('image/png');};window.ready=1;
</script>`;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/v'){r.writeHead(200,{'content-type':'text/html'});return r.end(PAGE);}
  const f=u.startsWith('/three/')?path.join(process.env.THREE_DIR,u.slice(7)):path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1000,height:600}});pg.on('pageerror',e=>console.log('ERR',String(e.stack||e).slice(0,500)));pg.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/404/.test(t)||m.type()==='log')console.log(t.slice(0,4000));});
await pg.goto(`http://localhost:${PORT}/v`);await pg.waitForFunction('window.ready',null,{timeout:60000});
for(const j of jobs){if(j.eval){console.log(await pg.evaluate(j.eval));continue;}await pg.evaluate(j=>{model(j);},j);if(j.id==='l350'||j.id==='fl35')await pg.waitForTimeout(900);const u=await pg.evaluate(j=>shot(j),j);fs.writeFileSync(path.join(OUT,j.n+'.png'),Buffer.from(u.split(',')[1],'base64'));}
await b.close();srv.close();
