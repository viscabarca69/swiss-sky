// Cockpit-Netz vereinfachen (meshoptimizer) – node cksimp.mjs id [Ziel-Dreiecke der grössten Gruppe] [Fehler in m]
import fs from 'fs';import {createRequire} from 'module';const rq=createRequire('/home/claude/tw/');const {MeshoptSimplifier:MS,MeshoptEncoder:ME}=rq('meshoptimizer');await MS.ready;await ME.ready;
const [,,id,maxT='260000',err='0.0004']=process.argv,D='/home/claude/ck/',H=JSON.parse(fs.readFileSync(D+id+'.raw.json')),B=fs.readFileSync(D+id+'.raw.bin'),st=H.stride;
const buf=B.buffer.slice(B.byteOffset,B.byteOffset+B.byteLength),tot=H.groups.reduce((s,g)=>s+g.ni/3,0),k=Math.min(1,+maxT/tot),out=[];let off=0,t1=0;const NG=[];
for(const g of H.groups){let V=new Float32Array(buf,g.o,g.nv*st),I=new Uint32Array(buf,g.o+g.nv*st*4,g.ni);let ix=I;
  if(g.ni>6000&&k<1){const pos=new Float32Array(g.nv*3),at=new Float32Array(g.nv*5);for(let i=0;i<g.nv;i++){for(let c=0;c<3;c++){pos[i*3+c]=V[i*st+c];at[i*5+c]=V[i*st+3+c];}at[i*5+3]=V[i*st+6];at[i*5+4]=V[i*st+7];}
    const [r]=MS.simplifyWithAttributes(I,pos,3,at,5,[0.02,0.02,0.02,0.3,0.3],null,Math.floor(g.ni*k/3)*3,+err,['ErrorAbsolute','LockBorder']);ix=r;}
  // unbenutzte Ecken weg, je Objekt zusammenhängend lassen
  const o=new Float64Array(g.nv).fill(-1);let n=0;const map=new Int32Array(g.nv).fill(-1),oid=t=>V[ix[t*3]*st+16];const T=ix.length/3,ord=Array.from({length:T},(q,i)=>i).sort((a,b)=>oid(a)-oid(b)||a-b);
  const J=new Uint32Array(T*3);const W=[];ord.forEach((t,j)=>{for(let c=0;c<3;c++){const v=ix[t*3+c];if(map[v]<0){map[v]=n++;W.push(v);}J[j*3+c]=map[v];}});
  const X=new Float32Array(n*st);W.forEach((v,i)=>X.set(V.subarray(v*st,(v+1)*st),i*st));const r=[];let cur=-1;ord.forEach((t,j)=>{const q=oid(t);if(q!==cur){cur=q;r.push([q,j,0]);}r[r.length-1][2]++;});
  NG.push({...g,nv:n,ni:J.length,o:off,r:r.filter(q=>q[0]>0)});out.push(Buffer.from(X.buffer),Buffer.from(J.buffer));off+=X.byteLength+J.byteLength;t1+=T;}
fs.writeFileSync(D+id+'.sim.bin',Buffer.concat(out));fs.writeFileSync(D+id+'.sim.json',JSON.stringify({...H,groups:NG}));console.log(id,'Dreiecke',tot,'→',t1,'Ecken',NG.reduce((s,g)=>s+g.nv,0));
