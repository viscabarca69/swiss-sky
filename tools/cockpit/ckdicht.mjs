// Cockpit-Dateien dichter packen, ohne etwas am Bild zu ändern (17.26): Dreiecke je Teil und Ecken in der Reihenfolge des Gebrauchs ordnen (meshoptimizer), dann packt gzip viel besser.
// Aufruf aus tw/: node ckdicht.mjs <ein.bin> <aus.roh>   (danach mit libdeflate 12 packen)
import fs from 'fs';import zlib from 'zlib';import {createRequire} from 'module';const rq=createRequire('/home/claude/tw/');const {MeshoptEncoder:ME}=rq('meshoptimizer');await ME.ready;
const [,,EIN,AUS]=process.argv,d=zlib.gunzipSync(fs.readFileSync(EIN)),L=d.readUInt32LE(0),J=JSON.parse(d.subarray(4,4+L).toString()),b=d.subarray(4+L);
const auf=([o,n],w,c)=>{const N=n/w/c,R=w===1?new Uint8Array(N*c):w===2?new Uint16Array(N*c):new Uint32Array(N*c),T=N*c,mk=w===4?0xffffffff:(1<<(8*w))-1;for(let k=0;k<c;k++){let s=0;for(let i=0;i<N;i++){const q=k*N+i;let v=0;for(let e=0;e<w;e++)v+=b[o+e*T+q]*2**(8*e);s=w===4?(s+v)>>>0:(s+v)&mk;R[i*c+k]=s;}}return R;};
const zu=(R,w,c)=>{const N=R.length/c,T=N*c,o=Buffer.alloc(T*w),mk=w===4?0xffffffff:(1<<(8*w))-1;for(let k=0;k<c;k++){let p=0;for(let i=0;i<N;i++){const v=R[i*c+k];let q=w===4?(v-p)>>>0:(v-p)&mk;p=v;for(let e=0;e<w;e++){o[e*T+k*N+i]=q&255;q=Math.floor(q/256);}}}return o;};
const teile=[];let off=0;const put=x=>{const r=[off,x.length];teile.push(x);off+=x.length;return r;};
for(const g of J.g){const n=g.n,P=auf(g.p[0],2,4),U=auf(g.p[1],2,2),cc=g.p[2][1]/n,C=auf(g.p[2],1,cc),I=auf(g.p[3],4,1),T=I.length/3;
  // Bereiche mit gleichem Teil (r = [Teil, Anfang, Anzahl]); durchsichtige Gruppen behalten ihre Reihenfolge
  if(!g.a){const st=new Set([0,T]);for(const r of g.r||[]){st.add(r[1]);st.add(r[1]+r[2]);}const S=[...st].sort((a,b)=>a-b);
    for(let s=0;s+1<S.length;s++){const a=S[s]*3,e=S[s+1]*3;if(e-a<9)continue;const m=new Map(),lo=new Uint32Array(e-a),rev=[];for(let i=a;i<e;i++){let q=m.get(I[i]);if(q===undefined){q=rev.length;m.set(I[i],q);rev.push(I[i]);}lo[i-a]=q;}const [re]=ME.reorderMesh(lo,true,true);const inv=new Uint32Array(rev.length);for(let q=0;q<rev.length;q++)inv[re[q]]=rev[q];for(let i=a;i<e;i++)I[i]=inv[lo[i-a]];}}
  const map=new Int32Array(n).fill(-1),W=[];for(let i=0;i<I.length;i++){const v=I[i];if(map[v]<0){map[v]=W.length;W.push(v);}I[i]=map[v];}
  const N=W.length,P2=new Uint16Array(N*4),U2=new Uint16Array(N*2),C2=new Uint8Array(N*cc);W.forEach((v,i)=>{P2.set(P.subarray(v*4,v*4+4),i*4);U2.set(U.subarray(v*2,v*2+2),i*2);C2.set(C.subarray(v*cc,v*cc+cc),i*cc);});
  g.n=N;g.p=[put(zu(P2,2,4)),put(zu(U2,2,2)),put(zu(C2,1,cc)),put(zu(I,4,1))];}
for(const k in J.tex){const t=J.tex[k];const r=put(b.subarray(t[0],t[0]+t[1]));t[0]=r[0];}for(const q of ['fonts','extra'])for(const k in J[q]||{}){const t=J[q][k];const r=put(b.subarray(t[0],t[0]+t[1]));t[0]=r[0];}
const h=Buffer.from(JSON.stringify(J)),l=Buffer.alloc(4);l.writeUInt32LE(h.length);fs.writeFileSync(AUS,Buffer.concat([l,h,...teile]));
