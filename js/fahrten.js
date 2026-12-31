// 16.41 (Punkt 77): Fahrzeuge der Abfertigung fahren wirklich heran und weg. Weg = Punkte in der Welt, vorwärts oder rückwärts; die Richtung ergibt sich aus Vorder- und Hinterachse, Anhänger folgen auf demselben Weg.
import {fahrzeug} from './fahrzeuge.js';
// 17.28 (199): Fahrzeuge achten aufeinander. Jedes schaut auf seiner Bahn voraus und hält, bis der Weg frei ist; stehen sich zwei gegenseitig im Weg, fährt das zuerst gestartete weiter. Alle Listen zusammen, auch der Schlepper (groundops.js).
const ALLE=new Set(),HALB={schlepper:[1.25,3.3],tanker:[1.3,5.2],zugmaschine:[.7,1.6],wagen:[.8,1.7],band:[1,3.9],catering:[1.3,4.4],treppe:[1.1,4],lader:[1.8,4.8],bus:[1.6,7],enteiser:[1.25,4.7],strom:[.8,1.4],transporter:[1,2.8]};let NR=0;
// rechts fahren: Weg um d Meter nach rechts versetzen, an beiden Enden (Garage, Abstellplatz) läuft der Versatz aus – so kommen sich Heimfahrt und Anfahrt nicht entgegen
export function spur(P,d=1.9,ein=14){if(P.length<3)return P;const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const G=s[s.length-1];return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=d*Math.min(1,ein?s[i]/ein:1,(G-s[i])/14);return[p[0]-(b[1]-a[1])/l*k,p[1]+(b[0]-a[0])/l*k];});}
export function createFahrten({scene,hoehe,frei}){const L=new Set();ALLE.add(L);
  // Bahn: runde Ecken, dichte Punkte mit Bogenlänge
  function bahn(P){let q=P.map(p=>[...p]);for(let n=0;n<3;n++){const r=[q[0]];for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];if(i)r.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<q.length-2)r.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}r.push(q[q.length-1]);q=r;}const s=[0];for(let i=1;i<q.length;i++)s.push(s[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return{q,s,L:s[s.length-1]};}
  const ort=(b,s)=>{if(s<=0){const[a,c]=[b.q[0],b.q[1]],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[a[0]+(c[0]-a[0])/d*s,a[1]+(c[1]-a[1])/d*s];}if(s>=b.L){const n=b.q.length,a=b.q[n-2],c=b.q[n-1],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[c[0]+(c[0]-a[0])/d*(s-b.L),c[1]+(c[1]-a[1])/d*(s-b.L)];}let i=1;while(b.s[i]<s)i++;const t=(s-b.s[i-1])/(b.s[i]-b.s[i-1]||1),a=b.q[i-1],c=b.q[i];return[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];};
  // wie weit ist der Weg frei (m)? Grundfläche als Kreis mit Radius r
  const freiBis=(P,r)=>{const b=bahn(P);for(let s=0;s<=b.L;s+=1.5){const[x,z]=ort(b,s);if(!frei(x,z,r))return s-1.5;}return b.L;};
  const laenge=P=>bahn(P).L;
  // Weg auf eine Länge kürzen (Punkte alle 4 m, die ersten zwei bleiben gerade)
  const kuerze=(P,l)=>{const b=bahn(P);if(l>=b.L)return P;const r=[],n=Math.max(2,Math.ceil(l/4));for(let i=0;i<=n;i++)r.push(ort(b,l*i/n));return r;};
  // Fahrzeug übernehmen: e = Eintrag des Fuhrparks oder {typ,x,y,z,ry,hub}
  function nimm(e){const m=fahrzeug(e.typ,e.hub);m.position.set(e.x,e.y,e.z);m.rotation.y=e.ry;scene.add(m);const f={typ:e.typ,m,x:e.x,z:e.z,ry:e.ry,T:[],s:0,v:0,nr:NR++,la:({bus:9.9,tanker:5.6,catering:5.6,treppe:4.8,band:3.6,lader:6.6,zugmaschine:1.6,wagen:2.4,strom:1.6})[e.typ]||3};L.add(f);return f;}
  // Fahrt anhängen: teile = [{P:[[x,z]…], rueck, v}], anh = [[Fahrzeug, Abstand]…] folgen auf derselben Bahn
  function fahr(f,teile,{warte=0,anh=[],dann}={}){for(const t of teile)f.T.push({b:bahn(t.P),r:!!t.rueck,v:t.v||3,a:t.a||.7,warte:t===teile[0]?warte:t.warte??.6});f.anh=anh;f.ign=null;for(const[q]of anh||[])q.zug=f;f.dann=dann;f.s=0;f.v=0;f.an=true;return f;}
  const stell=(f,b,s,r)=>{const h=f.la/2,a=ort(b,s-h),c=ort(b,s+h),dx=c[0]-a[0],dz=c[1]-a[1],w=Math.atan2(-dx,-dz)+(r?Math.PI:0);f.x=(a[0]+c[0])/2;f.z=(a[1]+c[1])/2;f.ry=w;f.m.position.set(f.x,hoehe(f.x,f.z),f.z);f.m.rotation.y=w;};
  // Abstand (m) bis zum nächsten Fahrzeug auf der Bahn voraus, 99 = frei
  function voraus(f,t,dt){if(f.geist>0){f.geist-=dt;return 99;}/* steht einer trotz allem 15 s fest, fährt er 5 s ohne Rücksicht weiter */const h=HALB[f.typ]||[1.2,3],re=t.b.L-f.s,W=Math.min(re+1.2,3+f.v*f.v/(2*t.a)+f.v*.5);let best=99,wer=null;for(const M of ALLE)for(const g of M){if(g===f||g.zug===f||f.ign&&f.ign.has(g))continue;const k=HALB[g.typ];if(!k||Math.hypot(g.x-f.x,g.z-f.z)>h[1]+k[1]+W+3)continue;const s=Math.sin(g.ry),c=Math.cos(g.ry),lu=g.an?.45:.12;
      for(let d=0;d<=W&&d<best;d+=.8){const[x,z]=ort(t.b,f.s+h[1]+d),dx=x-g.x,dz=z-g.z;if(Math.abs(dx*s+dz*c)<k[1]+.3&&Math.abs(dx*c-dz*s)<k[0]+h[0]+lu){best=d;wer=g;break;}}}
    if(!wer){f.wz=0;f.blk=null;return 99;}f.blk=wer;if(f.v<.15){f.wz=(f.wz||0)+dt;f.fest=(f.fest||0)+dt;if(f.fest>15){f.fest=0;f.geist=5;}}else if(f.v>1)f.fest=0;const gb=wer.zug||wer;if(f.wz>(wer.an||wer.zug?(gb.blk&&(gb.blk===f||gb.blk.zug===f)&&f.nr<gb.nr?1:20):wer.raus?12:6)){(f.ign||(f.ign=new Set())).add(wer);/* mehrere: standen drei im Kreis, sprang die Ausnahme hin und her und alle blieben stehen */f.wz=0;}return best;}
  function tick(dt){for(const f of L){if(!f.an)continue;const t=f.T[0];if(!t){f.an=false;const d=f.dann;f.dann=null;if(d)d(f);continue;}if(t.warte>0){t.warte-=dt;continue;}
      const re=t.b.L-f.s,vr=voraus(f,t,dt),vz=Math.min(t.v,Math.sqrt(2*t.a*Math.max(0,re))+.06,vr<99?Math.sqrt(2*t.a*Math.max(0,vr-1)):99);f.v=Math.min(vz,f.v+t.a*dt);f.s=Math.min(t.b.L,f.s+f.v*dt);stell(f,t.b,f.s,t.r);for(const[q,d]of f.anh||[])stell(q,t.b,f.s-d,t.r);if(re<.02){f.T.shift();f.s=0;f.v=0;}}}
  const weg=f=>{if(!L.delete(f))return;scene.remove(f.m);};// die Netze sind gemeinsam (fzGeo), nichts freizugeben
  return{nimm,fahr,tick,weg,freiBis,kuerze,laenge,leer(){for(const f of[...L])weg(f);},L};}
