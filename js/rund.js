// Grobe Teile der Vorlagen rund machen (17.1, Punkt 98): jedes Dreieck wird zur gewölbten Fläche (PN-Dreiecke) – Umriss und Glanz ohne sichtbare Ecken.
// g: Netz mit Normalen (harte Kanten bleiben hart), n: Unterteilung je Kante
import * as THREE from 'three';
export function rund(g0,n=3){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position.array,q=g.attributes.normal.array,T=p.length/9,X=Object.keys(g.attributes).filter(k=>k!=='position'&&k!=='normal'),P=[],N=[],O=Object.fromEntries(X.map(k=>[k,[]]));
  const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lin=(L)=>{const o=[0,0,0];for(const[v,s]of L)for(let e=0;e<3;e++)o[e]+=v[e]*s;return o;};
  for(let t=0;t<T;t++){const V=[0,1,2].map(k=>[p[t*9+k*3],p[t*9+k*3+1],p[t*9+k*3+2]]),M=[0,1,2].map(k=>[q[t*9+k*3],q[t*9+k*3+1],q[t*9+k*3+2]]);
    const b=(i,j)=>{const w=d(lin([[V[j],1],[V[i],-1]]),M[i]);return lin([[V[i],2/3],[V[j],1/3],[M[i],-w/3]]);};
    const b210=b(0,1),b120=b(1,0),b021=b(1,2),b012=b(2,1),b102=b(2,0),b201=b(0,2),E=lin([b210,b120,b021,b012,b102,b201].map(v=>[v,1/6])),C=lin(V.map(v=>[v,1/3])),b111=lin([[E,1.5],[C,-.5]]);
    const S=(u,v)=>{const w=1-u-v;return{w,u,v,p:lin([[V[0],w*w*w],[V[1],u*u*u],[V[2],v*v*v],[b210,3*w*w*u],[b120,3*w*u*u],[b201,3*w*w*v],[b102,3*w*v*v],[b021,3*u*u*v],[b012,3*u*v*v],[b111,6*u*v*w]]),n:lin([[M[0],w],[M[1],u],[M[2],v]])};};
    const put=s=>{P.push(...s.p);const l=Math.hypot(...s.n)||1;N.push(s.n[0]/l,s.n[1]/l,s.n[2]/l);for(const k of X){const a=g.attributes[k],z=a.itemSize;for(let e=0;e<z;e++)O[k].push(a.array[(t*3)*z+e]*s.w+a.array[(t*3+1)*z+e]*s.u+a.array[(t*3+2)*z+e]*s.v);}};
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const a=S(i/n,j/n),c=S((i+1)/n,j/n),e=S(i/n,(j+1)/n);put(a);put(c);put(e);if(i+j<n-1){const f=S((i+1)/n,(j+1)/n);put(c);put(f);put(e);}}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));for(const k of X)o.setAttribute(k,new THREE.Float32BufferAttribute(O[k],g.attributes[k].itemSize));o.computeBoundingSphere();return o;}
