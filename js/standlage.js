// 17.39 (Punkt 239): Flugzeuge stehen und rollen auf geneigtem Boden mit allen Rädern auf dem Belag.
// Die Flugphysik rechnet am Boden mit einer waagrechten Ebene unter dem Schwerpunkt. In Genf ist das Vorfeld unter dem Bugrad bis 45 cm höher oder tiefer – das Rad steckte im Boden oder schwebte.
// neigung() legt eine Ebene durch den Boden unter Bug- und Hauptfahrwerk; createLage() dreht das fertig gerechnete Flugzeug auf diese Ebene und nimmt es vor dem nächsten Rechenschritt wieder zurück.
import * as THREE from 'three';
const GR=8*Math.PI/180,cl=(v,a,b)=>v<a?a:v>b?b:v;
// C: Aufstandspunkte in Flugzeugachsen (x rechts, z nach hinten). Ergebnis: Nicken, Rollen, Höhe der Ebene unter dem Ursprung
export function neigung(S,x,z,yaw,C){const s=Math.sin(yaw),c=Math.cos(yaw),h=(bx,bz)=>S.heightAt(x+c*bx+s*bz,z-s*bx+c*bz);let N=C.filter(q=>q.nose),M=C.filter(q=>!q.nose);
  if(!N.length){const a=Math.min(...M.map(q=>q.z)),b=Math.max(...M.map(q=>q.z));if(b-a>1.5){const m=(a+b)/2;N=M.filter(q=>q.z<m);M=M.filter(q=>q.z>=m);}else N=null;}/* Spornrad */
  const P=L=>{let w=0,zs=0,hs=0,l=0,r=0,nl=0,nr=0;for(const q of L){const v=h(q.x,q.z);zs+=q.z;hs+=v;w=Math.max(w,Math.abs(q.x));if(q.x<-.3){l+=v;nl++;}else if(q.x>.3){r+=v;nr++;}}return{z:zs/L.length,h:hs/L.length,w,q:nl&&nr?r/nr-l/nl:0};};
  const m=P(M),n=N&&P(N),b=n&&n.w>m.w?n:m,gp=n?cl((n.h-m.h)/Math.max(1,m.z-n.z),-GR,GR):0,gr=b.w>.3?cl(b.q/(2*b.w),-GR,GR):0;return{gp:Math.atan(gp),gr:Math.atan(gr),h:m.h+gp*m.z};}
// abgestellte Flugzeuge: einmal hinstellen (m.rotation.y ist die Richtung, gearH die Höhe über Boden)
export function hinstellen(m,S,C,gearH){const n=neigung(S,m.position.x,m.position.z,m.rotation.y,C);m.rotation.order='YXZ';m.rotation.x=n.gp;m.rotation.z=n.gr;m.position.y=n.h+gearH;}
export function createLage(){
  const fp=new THREE.Vector3(),fq=new THREE.Quaternion(),tp=new THREE.Vector3(),tq=new THREE.Quaternion(),e=new THREE.Euler(),qy=new THREE.Quaternion(),qt=new THREE.Quaternion(),v=new THREE.Vector3();let F0=null,an=false,p=0,r=0,d=0,k=0;
  // zurück zur waagrechten Rechenlage; wurde das Flugzeug inzwischen versetzt, gilt die neue Lage
  const aus=F=>{if(an&&F===F0){if(F.pos.equals(tp))F.pos.copy(fp);if(F.q.equals(tq))F.q.copy(fq);}an=false;};
  // dreht ein Modell (oder F) um den Punkt am Boden unter dem Ursprung
  const dreh=(pos,q,S,yaw)=>{qy.setFromEuler(e.set(0,yaw,0,'YXZ'));qt.setFromEuler(e.set(p*k,0,r*k,'YXZ'));qt.premultiply(qy).multiply(qy.conjugate());const g=S.heightAt(pos.x,pos.z);v.set(0,pos.y-g,0).applyQuaternion(qt);pos.x+=v.x;pos.y=g+d*k+v.y;pos.z+=v.z;q.premultiply(qt);};
  const messen=(F,S,C,ok,dt,pos,q)=>{const neu=F!==F0;F0=F;if(neu)k=ok?1:0;k=neu?k:cl(k+(ok?dt/.35:-dt/.9),0,1);if(k<=0)return null;const yaw=e.setFromQuaternion(q,'YXZ').y,n=neigung(S,pos.x,pos.z,yaw,C),g=S.heightAt(pos.x,pos.z),a=neu||F.vel.lengthSq()<.01?1:Math.min(1,dt*9);p+=(n.gp-p)*a;r+=(n.gr-r)*a;d+=(n.h-g-d)*a;return yaw;};
  return{aus,get k(){return an?k:0;},get y0(){return fp.y;},
    an(F,S,dt){aus(F);const C=F.ct,ok=!!(C&&C.length&&F.onGround&&!F.water&&!F.crashed&&!F.P.heli);if(!C||!C.length||F.P.heli||F.water||F.crashed){k=0;F0=F;return false;}const yaw=messen(F,S,C,ok,dt,F.pos,F.q);if(yaw==null||Math.abs(p)+Math.abs(r)<2e-4&&Math.abs(d)<.004)return false;
      fp.copy(F.pos);fq.copy(F.q);dreh(F.pos,F.q,S,yaw);tp.copy(F.pos);tq.copy(F.q);an=true;return true;},
    // Wiederholung: nur das Modell drehen
    modell(m,S,C,amBoden){const k0=k,p0=p,r0=r,d0=d;if(amBoden&&C&&C.length){const yaw=e.setFromQuaternion(m.quaternion,'YXZ').y,n=neigung(S,m.position.x,m.position.z,yaw,C);k=1;p=n.gp;r=n.gr;d=n.h-S.heightAt(m.position.x,m.position.z);dreh(m.position,m.quaternion,S,yaw);}k=k0;p=p0;r=r0;d=d0;}};}
