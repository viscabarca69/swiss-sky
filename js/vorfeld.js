// 16.28 (Punkte 28, 29): Bodenmannschaft rund um die abgestellten Flugzeuge. Läuft einmal, wenn die echten Gebäude da sind und alle Flugzeuge ihren endgültigen Platz haben
// (parkiert.js entwirren). Vorher standen dort Quader (airports3d.js groundCrew). Koordinaten: f = nach vorn, l = nach links vom Flugzeug, in Metern.
import * as THREE from 'three';
import {createFuhrpark} from './fahrzeuge.js';
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// Halbe Grundfläche je Fahrzeug (Breite, Länge) für die Prüfung gegen Gebäude
const GR={schlepper:[1.4,3.4],tanker:[1.3,5.2],zugmaschine:[.7,1.6],wagen:[.8,1.6],band:[1,3.9],catering:[1.3,4.4],treppe:[1.1,4],lader:[1.8,4.8],bus:[1.6,7],folge:[1,2.6],feuerwehr:[1.6,6],enteiser:[1.3,4.6],strom:[.8,1.4],transporter:[1,2.8],mann:[.3,.3],winker:[.4,.3],kegel:[.2,.2],klotz:[.5,.25]};
// 16.39 (Punkt 74): Fahrzeuge stehen nie ineinander. Was nicht an einer Türe hängt, rückt ein Stück, bis es passt
const SCHIEB={fest:[[0,0]],mann:[[0,0],[1,0],[-1,0],[0,1],[1,1],[-1,1],[2,0],[-2,0],[0,2],[2.5,1],[-2.5,1]],tanker:[[0,0],[0,1],[0,2],[2,1],[-2,1],[3,2],[-3,2],[0,3],[5,3]],transporter:[[0,0],[1,1],[-1,1],[0,2],[2,2],[-2,2],[0,4]],strom:[[0,0],[.6,0],[-.6,0],[0,.6],[1,.6]],kegel:[[0,0],[.6,0],[0,.6],[-.6,0]]};
const ueber=(p,q)=>{const d=[q.f-p.f,q.l-p.l];for(const w of[p.w,p.w+Math.PI/2,q.w,q.w+Math.PI/2]){const x=Math.cos(w),y=Math.sin(w),r=h=>h.b*Math.abs(x*Math.cos(h.w)+y*Math.sin(h.w))+h.a*Math.abs(-x*Math.sin(h.w)+y*Math.cos(h.w));if(Math.abs(d[0]*x+d[1]*y)>r(p)+r(q))return false;}return true;};
// Frachttore: Meter ab Nase [vorn, hinten, lose Ladung]
export const FRACHT={l320:[8.13,29.6,33.2],l32n:[8.2,22.7,26.3],l330:[9.53,44.4,47.3],l340:[9.53,44.4,47.3],l346:[9.53,56,59],l350:[11.2,47.6,50.3],l747:[12.2,52.6,60.2],l777:[11.4,49.8,53.4],l787:[12.6,42.3,45.6],l380:[12,49.6,53]};
// 17.21: Schwelle der Frachttüren über dem Boden [vorn, hinten, lose Ladung] – Lader und Bänder enden genau dort (vorher mitten vor der Türe)
export const SCHW={l320:[1.92,1.92,2.13],l32n:[1.92,1.91,2.12],l330:[2.67,2.64,3.16],l340:[2.67,2.64,3.16],l346:[2.67,2.64,3.16],l350:[2.85,2.9,3.46],l747:[2.05,2.34,3.86],l777:[2.75,2.95,3.5],l787:[2.6,2.75,3.3],l380:[2.76,2.87,3.46]};
export function createVorfeld({scene,PLANES,AIRLINER}){const FP=createFuhrpark(scene);let D=null;
  // Rahmen am Flugzeug: Ort und Kurs → Weltpunkte
  const rahmen=(x,z,ry)=>{const s=Math.sin(ry),c=Math.cos(ry);return{ry,p:(f,l)=>[x-s*f-c*l,z-c*f+s*l]};};
  // stelle ein Fahrzeug hin, wenn dort Platz ist; dr = Drehung gegenüber dem Flugzeug (0 = gleiche Richtung, π/2 = Nase zum Rumpf von rechts)
  const legen=(R,typ,f,l,dr,o={})=>{const [x,z]=R.p(f,l),ry=R.ry+dr,[a,b]=GR[typ],s=Math.sin(ry),c=Math.cos(ry);if(D&&R.bel&&!o.frei&&typ!=='kegel'&&typ!=='klotz'&&typ!=='mann'&&!D.belag(x,z))return null;/* 17.35: Fahrzeuge nicht in die Wiese */if(D&&!o.frei)for(const u of[-1,0,1])for(const v of[-1,0,1])if(D.haus(x+c*u*a+s*v*b,z-s*u*a+c*v*b))return null;
    const y=D?D.S.heightAt(x,z):o.y||0;/* 17.15: Vorfeld ist nicht überall eben – Plattform auf Türhöhe des Flugzeugs, nicht auf Höhe über dem eigenen Boden (Leute schwebten bis 40 cm über der Treppe) */return FP.stell(typ,x,y,z,ry,{...o,...(o.hub&&R.y0!=null?{hub:Math.max(1,o.hub+Math.max(-1,Math.min(1,R.y0-y)))}:0),id:R.id});};
  const passt=(R,typ,f,l,dr)=>{if(typ==='klotz')return true;const s=Math.sin(R.ry),c=Math.cos(R.ry),[x,z]=R.p(f,l),[x0,z0]=R.p(0,0),h={f,l,a:GR[typ][0]+.12,b:GR[typ][1]+.12,w:dr};for(const e of FP.liste){if(e.weg||e.typ==='klotz'||Math.abs(e.x-x)>14||Math.abs(e.z-z)>14)continue;const dx=e.x-x0,dz=e.z-z0,g=GR[e.typ];if(ueber(h,{f:-(s*dx+c*dz),l:-c*dx+s*dz,a:g[0],b:g[1],w:e.ry-R.ry}))return false;}return true;};
  // Mannschaft an einem Standplatz. bruecke: Fluggastbrücke links vorn; dichte 0–1
  function mannschaft(id,x,z,ry,{bruecke,saat=1,dichte=1,spieler}={}){const P=PLANES[id],C=AIRLINER[id],cg=C?C.cg:0,R=Object.assign(rahmen(x+Math.sin(ry)*cg,z+Math.cos(ry)*cg,ry),D?{y0:D.S.heightAt(x,z),bel:!!D.belag&&D.belag(x,z)}:0)/* 16.39 (Punkt 73): der Bezugspunkt des Modells ist der Schwerpunkt, die Rumpfmitte liegt cg Meter dahinter – vorher stand alles 3,6 bis 5,5 m zu weit vorn */,r=mul(saat),L=[],H=Math.PI/2,st=(typ,f,l,dr,o)=>{for(const [df,dl]of SCHIEB[typ]||SCHIEB.fest){const f1=f+df,l1=l+(l<0?-dl:dl);if(!passt(R,typ,f1,l1,dr))continue;const e=legen(R,typ,f1,l1,dr,o);if(e){L.push(e);return e;}if(SCHIEB[typ])break;}return null;};
    if(!C){// Föhn, Titlis und kleine Maschinen
      if(id==='foehn'){st('strom',8.6,-2.6,0);st('zugmaschine',3.2,-6.6,Math.PI);st('wagen',.3+6.2,-6.6,Math.PI);st('kegel',14.6,0,0);st('mann',5.0,-5.0,1.2);st('tanker',2.5,-15.5,0);if(r()<.6)st('bus',9,9.5,Math.PI);st('kegel',2.4,13.8,0);st('kegel',2.4,-13.8,0);}
      else if(id==='titlis'){st('klotz',-1.4,2.3,0);if(r()<.5)st('strom',3.9,-3.5,0);/* 17.35: stand im Propellerkreis */st('kegel',-1.2,8.9,0);st('kegel',-1.2,-8.9,0);if(r()<.4)st('transporter',5,-6.5,2.6);}
      else if(id==='m24'){st('klotz',-1.1,1.45,0);st('strom',7.0,-2.7,0);for(const s of[-1,1])st('kegel',-2.6,s*9.2,0);st('kegel',9.0,0,0);if(r()<.6)st('transporter',5.5,-7.5,2.7);}
      else{const hs=P.wingTip||5.5;/* 16.34 (Punkt 63): Abstand nach der wirklichen Spannweite – vorher steckte der Servicewagen im Flügel des M-24 */st('kegel',.6,hs+.6,0);st('kegel',.6,-hs-.6,0);if(r()<.25)st('transporter',3,hs+3.4,1.1);}
      return L;}
    const hl=C.L/2,Rb=C.R,gross=C.L>50,ng=-C.ng,W=C.wing,le=l=>-(W.z0+(l-W.x0)/W.span*W.sweep),e1=C.eng[0],FT=FRACHT[id]||[.27*C.L,.74*C.L,.74*C.L],bf=hl-FT[0];/* 17.11: Lader und Bänder an den wirklichen Frachttoren (LAYOUT in aircraft.js) – beim L-380 stand der Lader im Flügel */
    st('klotz',ng+.75,0,0);st('klotz',ng-.75,0,0);if(!spieler&&r()<.8)st('schlepper',ng+7.6,0,Math.PI);
    st('strom',ng+2.6,-2.5,0);st('kegel',hl+1.4,0,0);for(const s of[-1,1]){st('kegel',le(W.x0+W.span)+1.2,s*(W.x0+W.span+1),0);st('kegel',le(e1.x)+e1.len*.8,s*(e1.x+.2),0);}
    if(r()<.94*dichte){const h=SCHW[id]||[2.2,2.2,2.6];if(gross){st('lader',bf,-(Rb+3.75),H,{hub:h[0]+.03});st('band',hl-FT[2],-(Rb+3.3),H,{hub:h[2]});}else{st('band',bf,-(Rb+3.4),H,{hub:h[0]});if(r()<.55){const tl=hl-C.doors[C.doors.length-1]*C.L,b2=hl-FT[1];st('band',Math.abs(b2-tl)<2.7?tl+2.7:b2,-(Rb+3.4),H,{hub:h[1]});}}
      st('mann',bf+1.6,-(Rb+6.2),H+.4);if(r()<.6)st('mann',bf-1.9,-(Rb+7.6),1.9);
      const n=2+Math.floor(r()*3),lg=-(Rb+(gross?10.8:8.7)),f0=bf-1.5;st('zugmaschine',f0+3.2,lg,0);for(let k=0;k<n;k++)st('wagen',f0-.2-k*3.68,lg,0);}
    const dl=C.doors[C.doors.length-1],sill=P.gearH+C.tuerY;if(r()<.65*dichte)st('catering',hl-dl*C.L,-(Rb+4.7),H,{hub:sill});if(gross&&r()<.5*dichte)st('catering',hl-C.doors[0]*C.L,-(Rb+4.9),H,{hub:sill});
    if(r()<.6*dichte){const l=Math.max(Rb+(gross?13.6:11.6),e1.x+e1.r+2.9);st('tanker',le(l)+6.4,-l,0);st('mann',le(l)+3.2,-(l-2.2),1.2);}
    if(!bruecke){st('treppe',hl-C.doors[0]*C.L,Rb+4.1,-H,{hub:sill});if(!gross&&!spieler&&r()<.6)st('treppe',hl-dl*C.L,Rb+4.1,-H,{hub:sill});{const rb=r()<.7;if(rb||spieler)st('bus',hl-C.doors[0]*C.L-9,Rb+12.6,Math.PI);}st('mann',hl-C.doors[0]*C.L+2.4,Rb+6.5,.4);}
    else if(r()<.5)st('transporter',hl+1.5,Rb+3.2,2.2);
    if(r()<.3)st('mann',hl-3,-(Rb+2.6),2.4);return L;}
  const X={FP,GR,mannschaft,rahmen,legen,
    // W = Welt (Gebäude). Nach dem Aufstellen aller Flugzeuge aufrufen
    async aufstellen(PARKED,S,W,wait,knapp){let tri=[];const haus=(px,pz)=>{for(let q=0;q<tri.length;q+=6){const ax=tri[q],az=tri[q+1],bx=tri[q+2],bz=tri[q+3],cx=tri[q+4],cz=tri[q+5],d1=(px-bx)*(az-bz)-(ax-bx)*(pz-bz),d2=(px-cx)*(bz-cz)-(bx-cx)*(pz-cz),d3=(px-ax)*(cz-az)-(cx-ax)*(pz-az);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))return true;}return W.hitHaus(px,pz,S.heightAt(px,pz)+1.5,.6);};D={S,haus,belag:W.aufBelag};/* 16.41: Gebäudeprüfung rund um einen Ort, für fahrende Fahrzeuge */X.dreiecke=(x,z,r)=>W.grund(x-r,z-r,x+r,z+r);X.gebaeude=(x,z,r)=>{const t=W.grund(x-r,z-r,x+r,z+r);return(px,pz,m=0)=>{tri=t;if(!m)return haus(px,pz);for(const[u,v]of[[0,0],[m,0],[-m,0],[0,m],[0,-m]])if(haus(px+u,pz+v))return true;return false;};};FP.entferne(()=>true);let n=0;for(const p of PARKED){if(p.weg||!p.m.visible)continue;const m=p.m;m.updateWorldMatrix(true,false);const e=new THREE.Vector3().setFromMatrixPosition(m.matrixWorld),q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(m.matrixWorld),'YXZ');
        tri=W.grund(e.x-75,e.z-75,e.x+75,e.z+75);p.crew=mannschaft(p.id,e.x,e.z,q.y,{bruecke:!!p.fest,saat:(Math.round(e.x)*7349+Math.round(e.z)*31)|0,dichte:knapp?.4:1});if(++n%6===0&&wait)await wait();}X.fertig=true;return FP.liste.length;},
    tick(cam){FP.tick(cam);}};
  return X;}
