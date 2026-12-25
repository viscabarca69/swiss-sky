// 16.33 (Punkt 33): Wächten – überhängende Schneegrate. Entlang scharfer Grate über der Schneegrenze wächst auf der Leeseite ein Überhang: Grate im Höhenmodell suchen (Raster 16 m, 1,2 km um die Kamera),
// zu Linien verbinden, auf den genauen Grat schieben und ein gewölbtes Schneeprofil mit dunkler Unterseite daran entlangziehen. Rechnet in kleinen Stücken, neu gebaut wird alle 350 m Flugweg.
import * as THREE from 'three';
const cl=(v,a,b)=>v<a?a:v>b?b:v,G=16,N=150,GRENZE={summer:3050,autumn:2900,spring:2150,winter:1650};
const rausch=(x,z)=>{const f=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);},i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,p=u*u*(3-2*u),q=v*v*(3-2*v);return(f(i,j)*(1-p)+f(i+1,j)*p)*(1-q)+(f(i,j+1)*(1-p)+f(i+1,j+1)*p)*q;};
export function createWaechten({scene,terrain,saison,frei}){let S=null,mesh=null,mitte=null,lauf=null,tot=0,sais='';
  const korn=()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),o=(u,v,k)=>{const f=(i,j)=>{const s=Math.sin(((i%k+k)%k)*127.1+((j%k+k)%k)*311.7+k)*43758.5453;return s-Math.floor(s);},X=u*k,Y=v*k,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,p=a*a*(3-2*a),q=b*b*(3-2*b);return(f(i,j)*(1-p)+f(i+1,j)*p)*(1-q)+(f(i,j+1)*(1-p)+f(i+1,j+1)*p)*q;};
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,h=o(u,v,5)*.34+o(u,v,13)*.26+o(u,v,34)*.22+o(u,v,90)*.18,k=cl((h-.28)*2.3,0,1),q=(j*n+i)*4;im.data[q]=184+68*k;im.data[q+1]=202+51*k;im.data[q+2]=226+28*k;im.data[q+3]=255;}
    x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;};let tex=null;
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,metalness:0,side:THREE.DoubleSide,envMapIntensity:.8});const stoff=()=>{if(!tex){tex=korn();mat.map=tex;mat.bumpMap=tex;mat.bumpScale=2.2;mat.needsUpdate=true;}return mat;};
  // Querschnitt: [Abstand in Leerichtung · w, Höhe über dem Grat · w, Helligkeit]; die ersten zwei liegen auf dem Hang
  const PR=[[.0,.50,1],[.62,.56,1],[1.10,.50,1.02],[1.40,.33,1.02],[1.56,.10,.98],[1.50,-.10,.82],[1.16,-.30,.62],[.62,-.72,.52],[.05,-2.1,.50]];
  function* bauen(cx,cz){const lim=GRENZE[sais]||3050,x0=Math.round(cx/G)*G-N*G/2,z0=Math.round(cz/G)*G-N*G/2,H=new Float32Array(N*N);{let mx=-1e9;for(let j=0;j<N;j+=10)for(let i=0;i<N;i+=10)mx=Math.max(mx,S.heightAt(x0+i*G,z0+j*G));if(mx<lim-250)return null;}yield;
    for(let j=0;j<N;j++){for(let i=0;i<N;i++)H[j*N+i]=S.heightAt(x0+i*G,z0+j*G);yield;}
    const K=[],belegt=new Uint8Array(N*N);
    for(const quer of[0,1]){let offen=[];const at=(a,b)=>quer?H[a*N+b]:H[b*N+a];// a = Suchrichtung, b = entlang des Grats
      for(let b=0;b<N;b++){const neu=[];for(let a=3;a<N-3;a++){const h=at(a,b);if(h<lim||h<at(a-1,b)||h<=at(a+1,b))continue;if(quer&&(belegt[a*N+b]))continue;const l=h-at(a-2,b),r=h-at(a+2,b);if(l<2.5||r<2.5||Math.max(l,r)<15)continue;const s=(quer?r*1.1>l:r*1.5>l)?1:-1;neu.push([a,s]);}
        const L2=[];for(const [a,s] of neu){let k=offen.find(o=>!o.u&&Math.abs(o.a-a)<=1&&o.s===s);if(!k){k={P:[],s,quer};K.push(k);}k.u=1;k.a=a;k.P.push([x0+(quer?b:a)*G,z0+(quer?a:b)*G]);if(!quer)for(let q=-1;q<=1;q++)belegt[b*N+a+q]=1;L2.push(k);}for(const k of L2)k.u=0;offen=L2;}yield;}
    const pos=[],col=[],idx=[],uv=[],V=[];let nK=0;
    for(const k of K){if(k.P.length<4)continue;let P=k.P;for(let q=0;q<2;q++)P=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+2*p[0]+P[i+1][0])/4,(P[i-1][1]+2*p[1]+P[i+1][1])/4]:p);
      const F=[];for(let i=0;i<P.length-1;i++)for(let q=0;q<6;q++)F.push([P[i][0]+(P[i+1][0]-P[i][0])*q/6,P[i][1]+(P[i+1][1]-P[i][1])*q/6]);const n=F.length;V.length=0;
      const D=F.map((p,i)=>{const a=F[Math.max(0,i-6)],b=F[Math.min(n-1,i+6)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;let nx=-tz,nz=tx;if((k.quer?nz:nx)*k.s<0){nx=-nx;nz=-nz;}let bo=0,bh=-1e9;for(let o=-13;o<=13;o+=2){const h=S.heightAt(p[0]+nx*o,p[1]+nz*o)-Math.abs(o)*.02;if(h>bh){bh=h;bo=o;}}return{nx,nz,o:bo};});
      const O=D.map((d,i)=>{let s=0,w=0;for(let q=-4;q<=4;q++){const e=D[i+q];if(e){s+=e.o*(5-Math.abs(q));w+=5-Math.abs(q);}}return s/w;});let lz=null,sl=0,lx=0,lzz=0;
      for(let i=0;i<n;i++){const {nx,nz}=D[i],x=F[i][0]+nx*O[i],z=F[i][1]+nz*O[i],h=S.heightAt(x,z),ab=h-S.heightAt(x+nx*12,z+nz*12),r=rausch(x*.021,z*.021),r2=rausch(x*.09+7,z*.09),en=Math.min(1,i/12,(n-1-i)/12),r3=rausch(x*.30+3,z*.30),r4=rausch(x*.9+31,z*.9),w=cl((ab-3.5)/7,0,1)*cl((h-lim+(r2-.5)*160)/220,0,1)*(.7+2.4*r*r+.5*r2)*(.80+.40*r3)*en*cl((.92-(h-S.heightAt(x-nx*12,z-nz*12))/12)/.28,0,1)*(sais==='winter'?1.15:sais==='spring'?1.05:.85);
        if(i)sl+=Math.hypot(x-lx,z-lzz);lx=x;lzz=z;if(w<.3||frei&&!frei(x,z)){lz=null;continue;}const b0=pos.length/3;let qu=0;const setz=(o,y,c)=>{uv.push(sl/14,(o+9)/14+(qu++)*.02);pos.push(x+nx*o-cx,y,z+nz*o-cz);col.push(.90*c,.925*Math.pow(c,.93),.965*Math.pow(c,.8));};
        for(const [o,k] of[[-14,0],[-9,.07],[-5.2,.20],[-2.4,.37]])setz(o,S.heightAt(x+nx*o,z+nz*o)+(k?k*w:-.15),1);for(let q=0;q<PR.length;q++){const [o,y,c]=PR[q],un=q>1&&q<6?(r4-.5)*.22+(r3-.5)*.18:0;setz((o+un)*w,h+(y-Math.abs(un)*.25)*w,c);}const m=PR.length+4;if(lz!=null)for(let q=0;q<m-1;q++)idx.push(lz+q,b0+q,lz+q+1,lz+q+1,b0+q,b0+q+1);lz=b0;}
      if(++nK%4===0)yield;}
    if(!idx.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return{g,n:idx.length/3};}
  const weg=()=>{if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null;}};
  const X={get n(){return mesh?mesh.geometry.index.count/3:0;},get mesh(){return mesh;},weg(){weg();mitte=null;lauf=null;},
    tick(cam,budget=1.2){const T=terrain();if(!T)return;S=T;const q=saison();if(q!==sais){sais=q;weg();mitte=null;lauf=null;}const p=cam.position;
      if(!lauf){if(mitte&&Math.hypot(p.x-mitte[0],p.z-mitte[1])<350)return;if(p.y<(GRENZE[sais]||3050)-1500){weg();mitte=null;return;}const now=performance.now();if(now<tot)return;lauf={c:[p.x,p.z],g:bauen(p.x,p.z)};}
      const t0=performance.now();let r;do{r=lauf.g.next();}while(!r.done&&performance.now()-t0<budget);if(!r.done)return;mitte=lauf.c;lauf=null;tot=performance.now()+500;weg();if(r.value){mesh=new THREE.Mesh(r.value.g,stoff());mesh.position.set(mitte[0],0,mitte[1]);mesh.receiveShadow=true;mesh.castShadow=true;mesh.userData.keinSpiegel=1;scene.add(mesh);}}};
  return X;}
