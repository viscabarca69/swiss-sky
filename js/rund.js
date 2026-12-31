// Grobe Teile der Vorlagen rund machen (17.1, Punkt 98): jedes Dreieck wird zur gewölbten Fläche (PN-Dreiecke) – Umriss und Glanz ohne sichtbare Ecken.
// g: Netz mit Normalen (harte Kanten bleiben hart), n: Unterteilung je Kante
import * as THREE from 'three';
// 17.29: ohne kleine Listen je Punkt – vorher rund 70 MB Abfall beim Losfliegen
const CP=new Float64Array(30),BI=[[0,1],[1,0],[1,2],[2,1],[2,0],[0,2]];
export function rund(g0,n=3){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position.array,q=g.attributes.normal.array,T=p.length/9,X=Object.keys(g.attributes).filter(k=>k!=='position'&&k!=='normal'),nv=T*n*n*3,P=new Float32Array(nv*3),N=new Float32Array(nv*3),AI=X.map(k=>g.attributes[k].array),AZ=X.map(k=>g.attributes[k].itemSize),O=AZ.map(z=>new Float32Array(nv*z));let o=0,t=0;
  // Kontrollpunkte: 0–2 Ecken, 3 b210, 4 b120, 5 b021, 6 b012, 7 b102, 8 b201, 9 Mitte
  const put=(u,v)=>{const w=1-u-v,b=t*9,B0=w*w*w,B1=u*u*u,B2=v*v*v,B3=3*w*w*u,B4=3*w*u*u,B5=3*u*u*v,B6=3*u*v*v,B7=3*w*v*v,B8=3*w*w*v,B9=6*u*v*w;let l=0;
    for(let e=0;e<3;e++){P[o*3+e]=CP[e]*B0+CP[3+e]*B1+CP[6+e]*B2+CP[9+e]*B3+CP[12+e]*B4+CP[15+e]*B5+CP[18+e]*B6+CP[21+e]*B7+CP[24+e]*B8+CP[27+e]*B9;const m=q[b+e]*w+q[b+3+e]*u+q[b+6+e]*v;N[o*3+e]=m;l+=m*m;}l=Math.sqrt(l)||1;N[o*3]/=l;N[o*3+1]/=l;N[o*3+2]/=l;
    for(let k=0;k<AI.length;k++){const a=AI[k],z=AZ[k],r=O[k];for(let e=0;e<z;e++)r[o*z+e]=a[(t*3)*z+e]*w+a[(t*3+1)*z+e]*u+a[(t*3+2)*z+e]*v;}o++;};
  for(;t<T;t++){const b=t*9;for(let e=0;e<9;e++)CP[e]=p[b+e];
    for(let k=0;k<6;k++){const i=BI[k][0]*3,j=BI[k][1]*3;let w=0;for(let e=0;e<3;e++)w+=(CP[j+e]-CP[i+e])*q[b+i+e];for(let e=0;e<3;e++)CP[9+k*3+e]=CP[i+e]*2/3+CP[j+e]/3-q[b+i+e]*w/3;}
    for(let e=0;e<3;e++)CP[27+e]=(CP[9+e]+CP[12+e]+CP[15+e]+CP[18+e]+CP[21+e]+CP[24+e])/4-(CP[e]+CP[3+e]+CP[6+e])/6;
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){put(i/n,j/n);put((i+1)/n,j/n);put(i/n,(j+1)/n);if(i+j<n-1){put((i+1)/n,j/n);put((i+1)/n,(j+1)/n);put(i/n,(j+1)/n);}}}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));X.forEach((k,i)=>r.setAttribute(k,new THREE.BufferAttribute(O[i],AZ[i])));r.computeBoundingSphere();return r;}
