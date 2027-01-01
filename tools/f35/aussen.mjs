// aussen.mjs: Oberseite des eigenen Rumpfs für die Sicht aus dem Cockpit → /home/claude/ck/f35_aussen.json (Lage wie in der Vorlage: ohne Versatz)
import fs from 'node:fs';const {F35}=await import(process.argv[2]);const roh=Buffer.from(F35.b,'base64');const A=roh.buffer.slice(roh.byteOffset,roh.byteOffset+roh.length);const V=[],T=[];
for(const [n,sp] of [['rumpf',0],['fluegelkL',0],['fluegelkL',1],['klappeL',0],['klappeL',1]]){const q=F35.g.find(o=>o.n===n),P=new Uint16Array(A,q.p,q.v*3),N=new Int8Array(A,q.nn,q.v*3),U=new Uint16Array(A,q.u,q.v*2),X=new Uint16Array(A,q.x,q.i),b=V.length,s=sp?-1:1;
  const W=[];for(let i=0;i<q.v;i++){const p=[0,1,2].map(j=>q.lo[j]+P[i*3+j]/65535*q.ex);W.push([p[0]*s,p[1],p[2],N[i*3]/127*s,N[i*3+1]/127,N[i*3+2]/127,U[i*2]/65535,1-U[i*2+1]/65535]);}
  const M=new Map(),id=i=>{let d=M.get(i);if(d==null){d=V.length;M.set(i,d);V.push(W[i].map(x=>+x.toFixed(4)));}return d;};void b;
  for(let i=0;i<q.i;i+=3){const a=[X[i],X[i+1],X[i+2]];if(sp)a.reverse();const c=[0,1,2].map(k=>(W[a[0]][k]+W[a[1]][k]+W[a[2]][k])/3),ny=(W[a[0]][4]+W[a[1]][4]+W[a[2]][4])/3;if(ny<.12||c[1]<-.1||c[2]>4.2||(Math.abs(c[0])<.5&&c[2]>-3.4))continue;T.push(a.map(id));}}
fs.writeFileSync('/home/claude/ck/f35_aussen.json',JSON.stringify({V,T}));console.log(V.length,T.length);
