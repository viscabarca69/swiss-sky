// 16.41 (Punkt 77): Fahrzeuge der Abfertigung fahren wirklich heran und weg. Weg = Punkte in der Welt, vorwärts oder rückwärts; die Richtung ergibt sich aus Vorder- und Hinterachse, Anhänger folgen auf demselben Weg.
import {fahrzeug} from './fahrzeuge.js';
export function createFahrten({scene,hoehe,frei}){const L=new Set();
  // Bahn: runde Ecken, dichte Punkte mit Bogenlänge
  function bahn(P){let q=P.map(p=>[...p]);for(let n=0;n<3;n++){const r=[q[0]];for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];if(i)r.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<q.length-2)r.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}r.push(q[q.length-1]);q=r;}const s=[0];for(let i=1;i<q.length;i++)s.push(s[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return{q,s,L:s[s.length-1]};}
  const ort=(b,s)=>{if(s<=0){const[a,c]=[b.q[0],b.q[1]],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[a[0]+(c[0]-a[0])/d*s,a[1]+(c[1]-a[1])/d*s];}if(s>=b.L){const n=b.q.length,a=b.q[n-2],c=b.q[n-1],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[c[0]+(c[0]-a[0])/d*(s-b.L),c[1]+(c[1]-a[1])/d*(s-b.L)];}let i=1;while(b.s[i]<s)i++;const t=(s-b.s[i-1])/(b.s[i]-b.s[i-1]||1),a=b.q[i-1],c=b.q[i];return[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];};
  // wie weit ist der Weg frei (m)? Grundfläche als Kreis mit Radius r
  const freiBis=(P,r)=>{const b=bahn(P);for(let s=0;s<=b.L;s+=1.5){const[x,z]=ort(b,s);if(!frei(x,z,r))return s-1.5;}return b.L;};
  // Weg auf eine Länge kürzen (Punkte alle 4 m, die ersten zwei bleiben gerade)
  const kuerze=(P,l)=>{const b=bahn(P);if(l>=b.L)return P;const r=[],n=Math.max(2,Math.ceil(l/4));for(let i=0;i<=n;i++)r.push(ort(b,l*i/n));return r;};
  // Fahrzeug übernehmen: e = Eintrag des Fuhrparks oder {typ,x,y,z,ry,hub}
  function nimm(e){const m=fahrzeug(e.typ,e.hub);m.position.set(e.x,e.y,e.z);m.rotation.y=e.ry;scene.add(m);const f={typ:e.typ,m,x:e.x,z:e.z,ry:e.ry,T:[],s:0,v:0,la:({bus:9.9,tanker:5.6,catering:5.6,treppe:4.8,band:3.6,lader:6.6,zugmaschine:1.6,wagen:2.4,strom:1.6})[e.typ]||3};L.add(f);return f;}
  // Fahrt anhängen: teile = [{P:[[x,z]…], rueck, v}], anh = [[Fahrzeug, Abstand]…] folgen auf derselben Bahn
  function fahr(f,teile,{warte=0,anh=[],dann}={}){for(const t of teile)f.T.push({b:bahn(t.P),r:!!t.rueck,v:t.v||3,a:t.a||.7,warte:t===teile[0]?warte:t.warte??.6});f.anh=anh;f.dann=dann;f.s=0;f.v=0;f.an=true;return f;}
  const stell=(f,b,s,r)=>{const h=f.la/2,a=ort(b,s-h),c=ort(b,s+h),dx=c[0]-a[0],dz=c[1]-a[1],w=Math.atan2(-dx,-dz)+(r?Math.PI:0);f.x=(a[0]+c[0])/2;f.z=(a[1]+c[1])/2;f.ry=w;f.m.position.set(f.x,hoehe(f.x,f.z),f.z);f.m.rotation.y=w;};
  function tick(dt){for(const f of L){if(!f.an)continue;const t=f.T[0];if(!t){f.an=false;const d=f.dann;f.dann=null;if(d)d(f);continue;}if(t.warte>0){t.warte-=dt;continue;}
      const re=t.b.L-f.s,vz=Math.min(t.v,Math.sqrt(2*t.a*Math.max(0,re))+.06);f.v=Math.min(vz,f.v+t.a*dt);f.s=Math.min(t.b.L,f.s+f.v*dt);stell(f,t.b,f.s,t.r);for(const[q,d]of f.anh||[])stell(q,t.b,f.s-d,t.r);if(re<.02){f.T.shift();f.s=0;f.v=0;}}}
  const weg=f=>{if(!L.delete(f))return;scene.remove(f.m);};// die Netze sind gemeinsam (fzGeo), nichts freizugeben
  return{nimm,fahr,tick,weg,freiBis,kuerze,leer(){for(const f of[...L])weg(f);},L};}
