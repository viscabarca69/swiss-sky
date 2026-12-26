// 17.5 (Punkt 116): schlichte Flugzeugbilder für die Auswahl am Handy – Standard-Lackierung, schräg von vorne, freigestellt mit weichem Schatten.
// node tools/mkflugbilder.mjs <repo> <ordner für PNG> [id,id…]   danach: python3 tools/flugbilder_packen.py <ordner>
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from 'playwright';
const ROOT=path.resolve(process.argv[2]),OUT=process.argv[3],PORT=8783,W=1440,H=900;fs.mkdirSync(OUT,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const PAGE=`<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three';import * as AC from '/js/aircraft.js';
const W=${W},H=${H},r=new THREE.WebGLRenderer({antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});r.setSize(W,H,false);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=0.80;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
const es=new THREE.Scene();{const g=new THREE.SphereGeometry(900,32,24),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.max(0,p.getY(i)/900),k=new THREE.Color(0.80,0.86,0.95).lerp(new THREE.Color(0.30,0.44,0.72),Math.pow(t,0.6)).multiplyScalar(1.2);c.push(k.r,k.g,k.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const d=new THREE.Mesh(new THREE.CircleGeometry(880,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(0.20,0.22,0.25)}));d.position.y=-30;es.add(d);}
const sc=new THREE.Scene();sc.environment=new THREE.PMREMGenerator(r).fromScene(es,0,1,2000).texture;sc.add(new THREE.HemisphereLight(0xe6eeff,0x5a5e66,0.8));
const sun=new THREE.DirectionalLight(0xfff4e4,3.0);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const q=sun.shadow.camera;q.left=q.bottom=-45;q.right=q.top=45;q.near=1;q.far=300;sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.04;sun.position.set(-40,60,-30);sc.add(sun,sun.target);
const sh=document.createElement('canvas');sh.width=sh.height=128;{const y=sh.getContext('2d'),g=y.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.6,'rgba(0,0,0,.26)');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,128,128);}
const S=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sh),transparent:true,depthWrite:false}));S.rotation.x=-Math.PI/2;sc.add(S);
window.bau=id=>{const m=window.m=AC.buildModel(id,{});for(let i=0;i<60;i++)AC.animateModel(m,{onGround:true,gearPos:1,susp:0,flapPos:0,rpm:0,groundSpeed:0,ail:0,elev:0,rud:0,night:0},0,0.1);sc.add(m);m.updateMatrixWorld(true);return 1;};
window.schuss=id=>{const m=window.m,heli=!!AC.PLANES[id].heli;m.rotation.y=heli?.12:0;m.traverse(o=>{if(o.isPoints||o.isSprite||o.isLight||(o.material&&o.material.blending===THREE.AdditiveBlending))o.visible=false;});m.updateMatrixWorld(true);
 const pts=[],b=new THREE.Box3();m.traverseVisible(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;if(!a)return;const st=Math.max(1,Math.ceil(a.count/300));for(let i=0;i<a.count;i+=st){const v=new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);pts.push(v);b.expandByPoint(v);}});
 const c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());S.scale.set(z.x*(heli?.5:1.05),z.z*1.1,1);S.position.set(c.x,b.min.y+.02,c.z);
 const D=Math.PI/180,cam=new THREE.PerspectiveCamera(22,W/H,.3,3000),dir=new THREE.Vector3(-.74,.21,-.64).normalize(),ty=Math.tan(11*D),tx=ty*W/H,rt=new THREE.Vector3(),up=new THREE.Vector3(),tg=c.clone();let dist=Math.max(z.x,z.z)/tx;
 for(let k=0;k<8;k++){cam.position.copy(tg).addScaledVector(dir,dist);cam.lookAt(tg);cam.updateMatrixWorld();let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){const v=p.clone().project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);}
  rt.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);tg.addScaledVector(rt,(x0+x1)/2*dist*tx).addScaledVector(up,((y0+y1)/2-.01)*dist*ty);dist*=Math.max((x1-x0)/2/.97,(y1-y0)/2/.93);}
 cam.position.copy(tg).addScaledVector(dir,dist);cam.lookAt(tg);r.setClearColor(0,0);r.render(sc,cam);const u=r.domElement.toDataURL('image/png');sc.remove(m);return u;};window.IDS=Object.keys(AC.PLANES);window.ready=1;
</script>`;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/v'){r.writeHead(200,{'content-type':'text/html'});return r.end(PAGE);}
  const f=u.startsWith('/three/')?path.join(process.env.THREE_DIR,u.slice(7)):path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:800,height:500}});pg.on('pageerror',e=>console.log('ERR',String(e.stack||e).slice(0,400)));
await pg.goto(`http://localhost:${PORT}/v`);await pg.waitForFunction('window.ready',null,{timeout:60000});
const ids=process.argv[4]?process.argv[4].split(','):await pg.evaluate(()=>window.IDS);
for(const id of ids){await pg.evaluate(id=>bau(id),id);await pg.waitForTimeout(500);const u=await pg.evaluate(id=>schuss(id),id);fs.writeFileSync(path.join(OUT,id+'.png'),Buffer.from(u.split(',')[1],'base64'));console.log(id);}
await b.close();srv.close();
