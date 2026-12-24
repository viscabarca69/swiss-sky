// CPU-Profil der Hauptschleife: node prof.mjs '<JSON Flug|null>' [Sekunden] ; Zeichnen wird ausgeführt (JS-Kosten), GPU-Zeit zählt nicht
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from '/home/claude/tw/node_modules/playwright/index.mjs';
const ROOT=process.env.RT||'/home/claude/swiss-sky',T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.txt':'text/plain','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(f)]||'x/y'});fs.createReadStream(f).pipe(r);}).listen(8994);
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),ctx=await b.newContext({viewport:{width:640,height:360}}),p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',String(e.stack||e).slice(0,400)));
await p.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();if(u.includes('three@')){const f=path.join(process.env.THREE_DIR,u.split(/three@[^/]+\//)[1].split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort();}return r.abort();});
await p.addInitScript(s=>{localStorage.setItem('alpenflug-ch1',JSON.stringify({settings:s}));},{quality:'ultra',atc:true,guide:false,...JSON.parse(process.env.SET||'{}')});
await p.addInitScript(()=>{for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear'])WebGL2RenderingContext.prototype[k]=()=>{};});
await p.goto('http://localhost:8994/index.html',{timeout:180000});await p.waitForFunction('window.__af&&window.__af.state&&window.__af.state!=="load"',null,{timeout:600000});
await p.evaluate(()=>{window.__deskPlay&&window.__deskPlay();window.__noPerf=1;});await p.waitForFunction('window.__lateDone',null,{timeout:400000}).catch(()=>console.log('late?'));
const cdp=await ctx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:400});
for(const s of JSON.parse(process.argv[2])){
 if(s.f){await p.evaluate(f=>window.__af.startFlight({rev:false,weather:'fair',wind:'light',hour:13,...f}),s.f);await p.waitForTimeout(6000);}
 if(s.js)await p.evaluate(s.js);
 await p.waitForTimeout(2000);
 // GL-Aufrufe leer machen, damit nur JS zählt: Zeichenaufrufe ins Leere
 await p.evaluate(()=>{const gl=window.__af.renderer.getContext();if(!gl.__d){gl.__d=1;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear'])gl[k]=()=>{};}window.__prof=1;for(const k in window.__PF)delete window.__PF[k];const PF=window.__PF;window.__n0=window.__af.renderer.info.render.frame;});
 await cdp.send('Profiler.start');await p.waitForTimeout(+(process.argv[3]||8)*1000);const {profile:P}=await cdp.send('Profiler.stop');
 const o=await p.evaluate(()=>{const A=window.__af,F={};for(const k in window.__PF)F[k]=[window.__PF[k].n,window.__PF[k].s];return{F,I:{...A.renderer.info.render},st:A.state};});
 const n=o.F['Rendern'].n||o.F['Rendern'][0],dt=P.timeDeltas,N=new Map(P.nodes.map(n=>[n.id,n])),par=new Map();P.nodes.forEach(n=>(n.children||[]).forEach(c=>par.set(c,n.id)));
 const nm=x=>{const c=N.get(x).callFrame;return (c.functionName||'(anon)')+' '+c.url.split('/').pop()+':'+(c.lineNumber+1);},slf=new Map(),tot=new Map();
 P.samples.forEach((id,i)=>{const t=dt[i]/1000;slf.set(nm(id),(slf.get(nm(id))||0)+t);let q=id;const seen=new Set();while(q){const k=nm(q);if(!seen.has(k)){seen.add(k);tot.set(k,(tot.get(k)||0)+t);}q=par.get(q);}});
 console.log('=====',s.n,'Bilder',n,'state',o.st,'calls',o.I.calls,'tri',Math.round(o.I.triangles/1000)+'k');
 console.log('Bereiche ms/Bild:',Object.entries(o.F).sort((a,b)=>b[1][1]-a[1][1]).slice(0,14).map(([k,v])=>k+' '+(v[1]/n).toFixed(2)).join(' · '));
 const T=(m,k)=>[...m].sort((a,b)=>b[1]-a[1]).filter(([q])=>!/^\((program|idle|root)/.test(q)).slice(0,k).map(([q,t])=>(t/n).toFixed(2)+' '+q).join('\n  ');
 console.log(' selbst:\n  '+T(slf,32));console.log(' gesamt:\n  '+T(tot,45));}
await b.close();srv.close();
