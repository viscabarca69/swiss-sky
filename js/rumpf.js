// 16.29: Rumpf aus Spanten – eine geschlossene Haut aus Seitenriss, Breite und Querschnittsform, dazu ein Bild, auf das sich Fenster, Türfugen,
// Schrift und Lackierung in echten Metern malen lassen. Längsachse z (Nase klein, Heck gross), y oben, x > 0 rechts.
// Umlauf a: 0 = oben Mitte, ±1 = unten Mitte (rechts positiv), gleichmässig nach Bogenlänge. Bild: x = Länge, y = 0 (a = 1) … Höhe (a = −1).
import * as THREE from 'three';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// monotone Kurve durch [[z, Wert], …] ohne Überschwingen
export function kurve(P){const n=P.length;if(n===1)return()=>P[0][1];const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=X[i+1]-X[i];d[i]=(Y[i+1]-Y[i])/h[i];}
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++){const a=d[i-1],b=d[i];m[i]=a*b<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/a+(h[i]+2*h[i-1])/b);}
  return x=>{if(x<=X[0])return Y[0];if(x>=X[n-1])return Y[n-1];let i=0;while(x>X[i+1])i++;const t=(x-X[i])/h[i],t2=t*t,t3=t2*t;return Y[i]*(2*t3-3*t2+1)+m[i]*h[i]*(t3-2*t2+t)+Y[i+1]*(3*t2-2*t3)+m[i+1]*h[i]*(t3-t2);};}
// Vieleck mit runden Ecken: pts [[u,v,r?],…], r = Eckradius (sonst r0)
export function runde(pts,r0=0,zu=true){const n=pts.length,o=[];for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],r=p[2]??r0;if(!r||!zu&&(i===0||i===n-1)){o.push([p[0],p[1]]);continue;}
    const la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),k=Math.min(r,la*.49,lb*.49),A=[p[0]+(a[0]-p[0])*k/la,p[1]+(a[1]-p[1])*k/la],B=[p[0]+(b[0]-p[0])*k/lb,p[1]+(b[1]-p[1])*k/lb];
    for(let q=0;q<=6;q++){const t=q/6,s=1-t;o.push([s*s*A[0]+2*s*t*p[0]+t*t*B[0],s*s*A[1]+2*s*t*p[1]+t*t*B[1]]);}}return o;}
const dicht=(pts,zu,ds)=>{const o=[],n=pts.length;for(let i=0;i<(zu?n:n-1);i++){const a=pts[i],b=pts[(i+1)%n],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/ds));for(let q=0;q<k;q++)o.push([a[0]+(b[0]-a[0])*q/k,a[1]+(b[1]-a[1])*q/k]);}if(!zu)o.push(pts[n-1]);return o;};
export class Rumpf{
  constructor(o){this.spitz=o.spitz!==false;const k=v=>typeof v==='number'?()=>v:kurve(v);this.z0=o.z0;this.z1=o.z1;this.L=o.z1-o.z0;this.oben=k(o.oben);this.unten=k(o.unten);this.breit=k(o.breit);this.mitte=k(o.mitte);this.eo=k(o.eo??2);this.eu=k(o.eu??2);this.C=new Map();}
  // halbes Profil bei z: Punkte von oben nach unten mit Bogenlänge 0…1
  sp(z){const key=Math.round(z*2000);let s=this.C.get(key);if(s)return s;const yt=this.oben(z),yb=this.unten(z),w=Math.max(1e-3,this.breit(z)),ym=clamp(this.mitte(z),yb+1e-3,yt-1e-3),eo=2/this.eo(z),eu=2/this.eu(z),K=72,X=[],Y=[],S=[0];
    for(let i=0;i<=K;i++){const th=i/K*Math.PI,c=Math.cos(th),n=Math.sin(th),e=c>=0?eo:eu;X.push(w*Math.pow(Math.max(0,n),e));Y.push(c>=0?ym+(yt-ym)*Math.pow(c,e):ym-(ym-yb)*Math.pow(-c,e));if(i)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]));}
    s={X,Y,S,len:S[K]};this.C.set(key,s);return s;}
  xy(z,a){const s=this.sp(z),t=Math.min(1,Math.abs(a))*s.len,S=s.S;let l=0,h=S.length-1;while(h-l>1){const m=l+h>>1;if(S[m]<=t)l=m;else h=m;}const f=clamp((t-S[l])/Math.max(1e-9,S[h]-S[l]),0,1);return[(s.X[l]+(s.X[h]-s.X[l])*f)*(a<0?-1:1),s.Y[l]+(s.Y[h]-s.Y[l])*f];}
  aVon(z,y){const s=this.sp(z),Y=s.Y;if(y>=Y[0])return 0;for(let i=1;i<Y.length;i++)if(y>=Y[i]){const f=(Y[i-1]-y)/Math.max(1e-9,Y[i-1]-Y[i]);return(s.S[i-1]+(s.S[i]-s.S[i-1])*f)/s.len;}return 1;}
  xVon(z,y){return Math.abs(this.xy(z,this.aVon(z,y))[0]);}
  punkt(z,a,off=0){const [x,y]=this.xy(z,a);if(!off)return new THREE.Vector3(x,y,z);const n=this.normale(z,a);return new THREE.Vector3(x+n.x*off,y+n.y*off,z+n.z*off);}
  normale(z,a){const e=.006,za=Math.max(this.z0,z-e),zb=Math.min(this.z1,z+e),p=this.xy(za,a),q=this.xy(zb,a),a0=clamp(a-.006,-1,1),a1=clamp(a+.006,-1,1),r=this.xy(z,a0),s=this.xy(z,a1);
    const u=new THREE.Vector3(q[0]-p[0],q[1]-p[1],zb-za),v=new THREE.Vector3(s[0]-r[0],s[1]-r[1],0),n=v.cross(u);if(n.lengthSq()<1e-16)return new THREE.Vector3(0,0,z<(this.z0+this.z1)/2?-1:1);n.normalize();const [x,y]=this.xy(z,a),m=(this.oben(z)+this.unten(z))/2;if(n.x*x+n.y*(y-m)<0&&Math.abs(n.z)<.98)n.negate();if(this.spitz&&z<this.z0+.035){const t=(z-this.z0)/.035;n.multiplyScalar(t*t*(3-2*t));n.z-=1-t*t*(3-2*t);n.normalize();}return n;}
  // Netz über [zA,zB] × [aA,aB]; Zs = feste Stationen (sonst gleichmässig), off = Versatz nach aussen
  netz({zA=this.z0,zB=this.z1,aA=-1,aB=1,nz=120,na=72,off=0,dicht:D=null}={}){const pos=[],nor=[],uv=[],ix=[];
    for(let j=0;j<=nz;j++){let t=j/nz;if(D)t=D(t);const z=zA+(zB-zA)*t;for(let i=0;i<=na;i++){const a=aA+(aB-aA)*i/na,p=this.punkt(z,a),n=this.normale(z,a);pos.push(p.x+n.x*off,p.y+n.y*off,p.z+n.z*off);nor.push(n.x,n.y,n.z);uv.push((z-this.z0)/this.L,(a+1)/2);}}
    const w=na+1;for(let j=0;j<nz;j++)for(let i=0;i<na;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;ix.push(a,b,c,b,d,c);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
    // Wicklung prüfen (Mitte)
    {const q=Math.floor(nz/2)*w+Math.floor(na*.3),V=k=>new THREE.Vector3(pos[k*3],pos[k*3+1],pos[k*3+2]),n=V(q+1).sub(V(q)).cross(V(q+w).sub(V(q)));if(n.dot(new THREE.Vector3(nor[q*3],nor[q*3+1],nor[q*3+2]))<0)for(let k=0;k<ix.length;k+=3){const t=ix[k+1];ix[k+1]=ix[k+2];ix[k+2]=t;}g.setIndex(ix);}
    return g;}
  // Bodenplatte auf Höhe y zwischen zA und zB, folgt der Rumpfbreite (Rand r innen)
  // Querwand bei z, dem Querschnitt nach zugeschnitten (off = Abstand zur Haut nach innen)
  wand(z,off=.07,yMin=-1e9){const pp=[0,(this.oben(z)+Math.max(yMin,this.unten(z)))/2,z],ii=[];for(let i=0;i<=48;i++){const p=this.punkt(z,-1+i/24,-off);pp.push(p.x,Math.max(yMin,p.y),z);if(i)ii.push(0,i,i+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setIndex(ii);g.computeVertexNormals();return g;}
  platte(y,zA,zB,r=.05,n=24){const sh=new THREE.Shape(),L=[];for(let i=0;i<=n;i++){const z=zA+(zB-zA)*i/n;L.push([z,this.unten(z)<y-.01?Math.max(.02,this.xVon(z,y)-r):.02]);}L.forEach(([z,x],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));for(let i=L.length-1;i>=0;i--)sh.lineTo(-L[i][1],L[i][0]);const g=new THREE.ShapeGeometry(sh);g.rotateX(Math.PI/2);g.translate(0,y,0);return g;}
  maler(x,W,H){return new Maler(this,x,W,H);}}
// Malen auf dem Rumpfbild in Metern
export class Maler{constructor(R,x,W,H){Object.assign(this,{R,x,W,H});this.pm=W/R.L;}
  px(z,a){return[(z-this.R.z0)*this.pm,(1-(a+1)/2)*this.H];}
  qm(z){return this.H/2/this.R.sp(z).len;}// Bildpunkte je Meter quer
  // Seitenriss [[z,y],…] auf einer Seite (s = 1 rechts, −1 links)
  pfad(P,s,zu=true){const x=this.x;x.beginPath();dicht(P,zu,.012).forEach(([z,y],i)=>{const q=this.px(z,s*this.R.aVon(z,y));if(i)x.lineTo(...q);else x.moveTo(...q);});if(zu)x.closePath();return this;}
  // Abwicklung [[z,a],…]
  pfadA(P,zu=true){const x=this.x;x.beginPath();dicht(P,zu,.012).forEach(([z,a],i)=>{const q=this.px(z,a);if(i)x.lineTo(...q);else x.moveTo(...q);});if(zu)x.closePath();return this;}
  fuell(c){this.x.fillStyle=c;this.x.fill();return this;}
  strich(c,m){this.x.strokeStyle=c;this.x.lineWidth=m*this.pm;this.x.lineJoin='round';this.x.stroke();return this;}
  loch(){const x=this.x;x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.fill();x.restore();return this;}
  fuge(P,s,zu=true,m=.006){this.pfad(P,s,zu).strich('rgba(0,0,0,.55)',m);const x=this.x;x.save();x.translate(0,m*this.pm*.8);this.pfad(P,s,zu).strich('rgba(255,255,255,.16)',m*.7);x.restore();return this;}
  // Fenster: schwarzer Dichtrahmen und Loch
  fenster(P,s,rand=.035,farbe='#0b0c0e'){this.pfad(P,s).strich(farbe,rand*2);this.pfad(P,s).loch();return this;}
  // Schrift auf der Seite: Mitte (z, y), Höhe h in m; liest sich auf beiden Seiten richtig
  schrift(t,z,y,h,s,{farbe='#fff',font='800 {h}px Inter,Arial,sans-serif',eng=1,dreh=0,anker='center'}={}){const x=this.x,a=s*this.R.aVon(z,y),[u,v]=this.px(z,a),q=this.qm(z);x.save();x.translate(u,v);x.scale(1,q/this.pm);if(s<0){/* links: Nase links, oben im Bild = oben am Rumpf? */}
    if(s>0){x.rotate(Math.PI);}x.rotate(dreh);x.scale(eng,1);x.font=font.replace('{h}',h*this.pm*1.38);x.textAlign=anker;x.textBaseline='middle';x.fillStyle=farbe;x.fillText(t,0,0);x.restore();return this;}
  rechteck(z,y,b,h,s,c){return this.pfad([[z-b/2,y-h/2],[z+b/2,y-h/2],[z+b/2,y+h/2],[z-b/2,y+h/2]],s).fuell(c);}
  punkte(P,s,abst=.05,r=.004,c='rgba(0,0,0,.28)'){const x=this.x;x.fillStyle=c;for(const [z,y] of dicht(P,false,abst)){const q=this.px(z,s*this.R.aVon(z,y));x.beginPath();x.arc(q[0],q[1],r*this.pm,0,7);x.fill();}return this;}}
