// Fertig gerechnete Flugzeuge für Standplätze und Verkehr → data/ck/flug.bin (16.25)
//   node tools/mkflug.mjs <repo> [typ,typ]   (im Ordner mit node_modules/playwright, meshoptimizer 1.x (MIT) und three; Umgebung: CHROME, THREE_DIR)
// Jedes Modell wird im Spiel gebaut (tools/flugbake.js), aus sechs Richtungen fotografiert (Farben ohne Licht), vereinfacht (3 Stufen) und als ein Netz mit einer Textur gespeichert.
// Nach jeder Änderung an einem Flugzeugmodell oder der LUIS-Lackierung laufen lassen, danach tools/mkdata.mjs.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const rq=createRequire(path.join(process.cwd(),'x.js')),{chromium}=await import(pathToFileURL(rq.resolve('playwright')).href.replace(/index\.js$/,'index.mjs')),{MeshoptSimplifier:MS}=await import(pathToFileURL(path.join(process.cwd(),'node_modules/meshoptimizer/index.js')).href);await MS.ready;
const ROOT=path.resolve(process.argv[2]||'.'),MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.txt':'text/plain','.woff2':'font/woff2'},TMP='/tmp/flug';fs.mkdirSync(TMP,{recursive:true});
const TYP=['l320','l32n','l330','l340','l346','l350','l747','l380','foehn','titlis','m24','alpina','saentis','segler'],NUR=process.argv[3]?process.argv[3].split(','):TYP;
if(NUR[0]!=='-'){const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(u.endsWith('flug.bin')||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':MT[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8992);
  const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:320,height:200}});p.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));p.on('console',m=>{if(m.type()==='error')console.log('K',m.text().slice(0,300));});
  await p.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();if(u.includes('three@')){const f=path.join(process.env.THREE_DIR,u.split(/three@[^/]+\//)[1].split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort();}return r.abort();});
  await p.addInitScript(()=>{localStorage.setItem('alpenflug-ch1',JSON.stringify({settings:{quality:'low',atc:false,wolk3:'off'}}));window.__noPerf=1;});
  await p.goto('http://localhost:8992/index.html?debug',{timeout:180000});await p.waitForFunction('window.__af&&window.__af.state&&window.__af.state!=="load"',null,{timeout:600000});
  await p.evaluate(()=>{const B=window.__af.BILD;B.zeichne=()=>{};});await p.addScriptTag({content:fs.readFileSync(path.join(ROOT,'tools/flugbake.js'),'utf8')});
  for(const id of NUR){const t=Date.now(),r=await p.evaluate(([id,W])=>window.backe(window.__af,id,W),[id,/^l(3[3-9]|7|380)/.test(id)?2048:/^l3|foehn/.test(id)?2048:1024]);fs.writeFileSync(`${TMP}/${id}.json`,JSON.stringify(r));fs.writeFileSync(`${TMP}/${id}.webp`,Buffer.from(r.tex,'base64'));console.log(id,'gebacken',r.W+'×'+r.H,((Date.now()-t)/1000).toFixed(0)+' s');}
  await b.close();srv.close();}
// ---------- vereinfachen und packen ----------
const F=t=>{const u=Buffer.from(t,'base64');return new Float32Array(u.buffer.slice(u.byteOffset,u.byteOffset+u.length));},U=t=>{const u=Buffer.from(t,'base64');return new Uint32Array(u.buffer.slice(u.byteOffset,u.byteOffset+u.length));};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],J={},BL=[];let off=0;const put=(buf)=>{const o=off;BL.push(buf);off+=buf.length;const p=(4-off%4)%4;if(p){BL.push(Buffer.alloc(p));off+=p;}return[o,buf.length];};
const STU=[[0.013,34000],[0.08,6500],[0.4,1300]];
for(const id of TYP){if(!fs.existsSync(`${TMP}/${id}.json`)){console.log('fehlt',id);continue;}const R=JSON.parse(fs.readFileSync(`${TMP}/${id}.json`)),P=F(R.pos),N=F(R.nor),C=F(R.col),M=F(R.mat),IX=R.ix.map(U),nv=P.length/3,H=new Map(),re=new Uint32Array(nv),klein=/alpina|saentis|titlis|segler/.test(id);
  for(let i=0;i<nv;i++){const r=(a,k)=>Math.round(a*k),k=[r(P[i*3],2e3),r(P[i*3+1],2e3),r(P[i*3+2],2e3),r(N[i*3],10),r(N[i*3+1],10),r(N[i*3+2],10),r(C[i*3],24),r(C[i*3+1],24),r(C[i*3+2],24)].join();let q=H.get(k);if(q===undefined)H.set(k,q=i);re[i]=q;}
  const A=new Float32Array(nv*6);for(let i=0;i<nv;i++)for(let e=0;e<3;e++){A[i*6+e]=N[i*3+e];A[i*6+3+e]=C[i*3+e];}
  for(const v of R.V)v.Z=F(v.z);
  const pro=(p,v)=>{const q=[p[0]-R.c[0],p[1]-R.c[1],p[2]-R.c[2]];return[(dot(q,v.r)+v.bw/2)*v.k,(v.bh/2-dot(q,v.u))*v.k,R.far/2-dot(q,v.d)];};
  const bx=R.box,sc=Math.max(bx[3]-bx[0],bx[4]-bx[1],bx[5]-bx[2])/65535,G=[],st=[];
  STU.forEach(([err,ziel],l)=>{const e0=err*(klein?0.5:1),pos=[],nor=[],uv=[],col=[],rm=[],ix=[],cnt=[];let solid=0,tri=0,weg=0;
    for(const g of [3,0,1,2]){let I=IX[g].map(i=>re[i]);const W=[];for(let i=0;i<I.length;i+=3)if(I[i]!==I[i+1]&&I[i+1]!==I[i+2]&&I[i]!==I[i+2])W.push(I[i],I[i+1],I[i+2]);I=Uint32Array.from(W);const ges=IX.reduce((a,b)=>a+b.length,0);
      if(l===2&&g===2)I=new Uint32Array(0);
      if(I.length){const goal=Math.max(60,Math.floor(ziel*I.length/ges)*3);if(I.length>goal*0.7){[I]=MS.simplifyWithAttributes(I,P,3,A,6,[0.35,0.35,0.35,0.6,0.6,0.6].map(q=>q*(l?0.5:1)),null,l===0?Math.min(goal,I.length):goal,e0,l?['ErrorAbsolute','Permissive','Prune']:['ErrorAbsolute','Permissive']);}}
      const K=new Map(),n0=ix.length;
      for(let t=0;t<I.length;t+=3){const T=[I[t],I[t+1],I[t+2]],p=T.map(i=>[P[i*3],P[i*3+1],P[i*3+2]]),a=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],b=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]];let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const L=Math.hypot(...n);if(L<1e-9)continue;n=n.map(x=>x/L);/* Umlauf nach den Normalen richten (beidseitige Flächen sind oft verkehrt herum) */if(T.reduce((s,i)=>s+n[0]*N[i*3]+n[1]*N[i*3+1]+n[2]*N[i*3+2],0)<0){n=n.map(x=>-x);T.reverse();}
        const c=[0,1,2].map(e=>(p[0][e]+p[1][e]+p[2][e])/3),S=[c,...p.map(q=>q.map((x,e)=>x*0.82+c[e]*0.18))];let V=-1;
        if(g!==2){const cand=R.V.map((v,i)=>[dot(n,v.d)+(i<2?0.06:0),i]).filter(q=>q[0]>0.22).sort((x,y)=>y[0]-x[0]);
          for(const [w,i] of cand){const v=R.V[i],tol=0.035+e0*1.6+1.3/v.k*Math.sqrt(Math.max(0,1/Math.max(0.05,w*w)-1));let ok=0;for(const q of S){const [x,y,z]=pro(q,v),px=Math.floor(x),py=Math.floor(y);let zz=1e9;if(px>=0&&py>=0&&px<v.w&&py<v.h)zz=v.Z[py*v.w+px];if(zz<1e8&&z<zz+tol&&z>zz-0.25-e0*3)ok++;}if(ok>=4){V=i;break;}}}
        if(V<0){// ganz innen liegende Teile (Triebwerksinneres, Hohlräume): aus keiner Richtung weniger als einen halben Meter verdeckt → weglassen
          let tief=1e9;if(g!==3&&g!==2)for(const v of R.V){const [x,y,z]=pro(c,v),px=Math.floor(x),py=Math.floor(y);const zz=px>=0&&py>=0&&px<v.w&&py<v.h?v.Z[py*v.w+px]:1e9;tief=Math.min(tief,zz>1e8?0:z-zz);}else tief=0;if(tief>(klein?0.16:0.45)){weg++;continue;}solid++;}tri++;
        for(const i of T){const k=i+'|'+V;let q=K.get(k);if(q===undefined){q=pos.length/3;K.set(k,q);for(let e=0;e<3;e++){pos.push(Math.max(0,Math.min(65535,Math.round((P[i*3+e]-bx[e])/sc))));}
            {let x=N[i*3],y=N[i*3+1],z=N[i*3+2];nor.push(Math.round(x*127),Math.round(y*127),Math.round(z*127),0);}
            if(V>=0){const v=R.V[V],[x,y]=pro([P[i*3],P[i*3+1],P[i*3+2]],v);uv.push(Math.round((v.X+x)/R.W*65535),Math.round((v.Y+y)/R.H*65535));col.push(255,255,255,255);}else{uv.push(Math.round(4/R.W*65535),Math.round(4/R.H*65535));const li=x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4;col.push(...[0,1,2].map(e=>Math.round(li(Math.min(1,C[i*3+e]))*255)),255);}
            rm.push(Math.round(M[i*2]*255),Math.round(Math.min(1,M[i*2+1])*255),0,0);}ix.push(q);}}
      cnt.push(ix.length-n0);}
    const n=pos.length/3,by=n>65535?4:2;st.push(`${tri} Dreiecke, ${n} Ecken, ${(solid/tri*100).toFixed(0)} % einfarbig, ${weg} innen weg`);
    G.push({n,c:cnt,by,p:put(Buffer.from(Uint16Array.from(pos).buffer)),o:put(Buffer.from(Int8Array.from(nor).buffer)),u:put(Buffer.from(Uint16Array.from(uv).buffer)),f:put(Buffer.from(Uint8Array.from(col).buffer)),m:put(Buffer.from(Uint8Array.from(rm).buffer)),i:put(Buffer.from((by===4?Uint32Array:Uint16Array).from(ix).buffer))});});
  J[id]={box:bx,s:sc,W:R.W,H:R.H,em:R.em.map(x=>+x.toFixed(6)),li:R.li,pr:R.props,G};console.log(id.padEnd(8),st.join(' | '));}
// Aufbau: u32 Länge Kopf · Kopf (JSON) · gzip(Netze) · Bilder
const net=zlib.gzipSync(Buffer.concat(BL),{level:9}),img=[];let io=0;for(const id in J){const b=fs.readFileSync(`${TMP}/${id}.webp`);J[id].t=[io,b.length];img.push(b);io+=b.length;}
const h=Buffer.from(JSON.stringify({v:1,net:net.length,typ:J})),l=Buffer.alloc(4);l.writeUInt32LE(h.length,0);fs.writeFileSync(path.join(ROOT,'data/ck/flug.bin'),Buffer.concat([l,h,net,...img]));
console.log('data/ck/flug.bin',((4+h.length+net.length+io)/1e6).toFixed(2),'MB (Netze',(net.length/1e6).toFixed(2),'· Bilder',(io/1e6).toFixed(2)+')');
