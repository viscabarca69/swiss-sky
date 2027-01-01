// Ecken der lebenden Bildschirme (Kapitän, Copilot und Mitte teilen sich oft ein Netz mit derselben Textur): nach Ort in Gruppen teilen, je Gruppe kleinste Quadrate. Gibt [[name,art,[12 Zahlen]],…] zurück.
// Wird von backen.js benutzt und läuft auch allein (Flugzeug im Cockpit, 3D-Cockpit geladen), um js/rb_daten.js ohne neues Backen zu berichtigen.
const ecken=(THREE,K,e,par)=>{const out=[];for(const m of K.meshes){const k=m.name.startsWith('scr:')?m.name.slice(4):null;if(!k||/^hud/.test(k))continue;
  const art=par.art&&par.art[k]?par.art[k]:/^pfdnd/.test(k)?'pn':/^(pfd|fnd)/.test(k)?'pfd':/^(nd|nav|mfd|gps|karte|efb|dmap)/.test(k)?'nd':null;if(!art||par.fest&&par.fest.includes(k))continue;
  const g=m.geometry,P=g.attributes.aP.array,U=g.attributes.aU.array,q=m.material.uniforms.uUV.value,n=g.attributes.aP.count,I=g.index.array,mn=K.mn,ex=K.ex,V=[];for(let i=0;i<n;i++)V.push({u:U[i*2]/65535*q.z+q.x,v:U[i*2+1]/65535*q.w+q.y,p:[0,1,2].map(j=>P[i*4+j]/65535*ex+mn[j]-e[j])});
  // zusammenhängende Stücke: über Dreiecke und über gleiche Orte (4 mm)
  const r=V.map((_,i)=>i),f=i=>{while(r[i]!==i)i=r[i]=r[r[i]];return i;},M=new Map();for(let i=0;i<I.length;i+=3){r[f(I[i])]=f(I[i+1]);r[f(I[i+1])]=f(I[i+2]);}V.forEach((w,i)=>{const s=w.p.map(x=>Math.round(x/0.004)).join();if(M.has(s))r[f(i)]=f(M.get(s));else M.set(s,i);});
  const G=new Map();V.forEach((w,i)=>{const s=f(i);if(!G.has(s))G.set(s,[]);G.get(s).push(w);});
  // Stücke, deren Mitten näher als 6 cm liegen, gehören zum selben Schirm
  const mi=L=>[0,1,2].map(j=>L.reduce((a,w)=>a+w.p[j],0)/L.length);let S=[...G.values()];for(let a=0;a<S.length;a++)for(let b=S.length-1;b>a;b--){const x=mi(S[a]),y=mi(S[b]);if(Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])<0.06){S[a]=S[a].concat(S[b]);S.splice(b,1);}}
  for(const L of S){let s=[0,0,0,0,0,0],R=[[0,0,0],[0,0,0],[0,0,0]];for(const w of L){const{u,v,p}=w;s[0]+=u*u;s[1]+=u*v;s[2]+=u;s[3]+=v*v;s[4]+=v;s[5]++;for(let j=0;j<3;j++){R[j][0]+=u*p[j];R[j][1]+=v*p[j];R[j][2]+=p[j];}}
    const A=new THREE.Matrix3().set(s[0],s[1],s[2],s[1],s[3],s[4],s[2],s[4],s[5]);if(Math.abs(A.determinant())<1e-12)continue;A.invert();const co=R.map(z=>new THREE.Vector3(...z).applyMatrix3(A)),E=(u,v)=>co.map(c=>+(c.x*u+c.y*v+c.z).toFixed(4));
    let er=0;for(const w of L){const t=E(w.u,w.v);er=Math.max(er,Math.hypot(t[0]-w.p[0],t[1]-w.p[1],t[2]-w.p[2]));}out.push([k,art,[...E(0,0),...E(1,0),...E(1,1),...E(0,1)],+er.toFixed(4)]);}}
  return out;};
