// 16.39 (Punkt 74): Fusswege auf dem Vorfeld – kürzester Weg um Fahrzeuge, Kegel und Leute herum. Koordinaten im Flugzeugrahmen: f = nach vorn, l = nach links, in Metern.
// Sperren: {f,l,a,b,w} = Rechteck mit halber Breite a, halber Länge b, Drehung w (0 = Längsachse nach vorn)
export const frei=(H,f,l,m)=>{for(const h of H){const c=Math.cos(h.w),s=Math.sin(h.w),x=f-h.f,y=l-h.l;if(Math.abs(x*c+y*s)<h.b+m&&Math.abs(y*c-x*s)<h.a+m)return false;}return true;};
export function fussweg(H,von,nach,m=.55){const G=.5,f0=Math.min(von[0],nach[0])-9,l0=Math.min(von[1],nach[1])-3,N=Math.ceil((Math.max(von[0],nach[0])+9-f0)/G),K=Math.ceil((Math.max(von[1],nach[1])+7-l0)/G);
  const zu=new Uint8Array(N*K),D=new Float32Array(N*K).fill(1e9),V=new Int32Array(N*K).fill(-1),i=(p)=>Math.round((p[1]-l0)/G)*N+Math.round((p[0]-f0)/G),P=k=>[f0+(k%N)*G,l0+Math.floor(k/N)*G];
  for(let k=0;k<N*K;k++){const p=P(k);if(!frei(H,p[0],p[1],m))zu[k]=1;}
  const a=i(von),z=i(nach);for(const q of[von,nach])for(let k=0;k<N*K;k++){const p=P(k);if(Math.hypot(p[0]-q[0],p[1]-q[1])<1.1&&frei(H,p[0],p[1],.12))zu[k]=0;}zu[a]=zu[z]=0;/* Anfang (Bustür) und Ende (Treppenfuss) liegen dicht am Fahrzeug */
  D[a]=0;const Q=[a];while(Q.length){let bi=0;for(let j=1;j<Q.length;j++)if(D[Q[j]]<D[Q[bi]])bi=j;const k=Q[bi];Q[bi]=Q[Q.length-1];Q.pop();if(k===z)break;const x=k%N,y=Math.floor(k/N);
    for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const u=x+dx,v=y+dy;if(u<0||v<0||u>=N||v>=K)continue;const q=v*N+u;if(zu[q])continue;const d=D[k]+Math.hypot(dx,dy);if(d<D[q]-1e-6){if(D[q]>1e8)Q.push(q);D[q]=d;V[q]=k;}}}
  if(D[z]>1e8)return null;const W=[];for(let k=z;k>=0;k=V[k])W.push(P(k));W.reverse();W[0]=von;W[W.length-1]=nach;
  // Ecken abkürzen, solange die Gerade frei ist
  const los=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(d/.2);for(let j=1;j<n;j++){const u=j/n,f=p[0]+(q[0]-p[0])*u,l=p[1]+(q[1]-p[1])*u;const r=Math.min(Math.hypot(f-von[0],l-von[1]),Math.hypot(f-nach[0],l-nach[1]));if(!frei(H,f,l,r<1.1?.12:m*.92))return false;}return true;};
  const R=[W[0]];let k=0;while(k<W.length-1){let j=W.length-1;while(j>k+1&&!los(W[k],W[j]))j--;R.push(W[j]);k=j;}return R;}
