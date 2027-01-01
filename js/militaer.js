// 17.23 (Punkt 190): Militärflugplätze – Flugzeugunterstände mit Erdaufschüttung, Kavernentore im Fels, Durchfahrtsdächer, Fanganlagen an der Piste, abgestellte F/L-18, Fahnenmast.
// Lage je Platz in Pistenkoordinaten (längs, quer) nach den Rollwegenden der Karte; r = Richtung, in die das Tor zeigt (längs, quer).
import * as THREE from 'three';
import {einmal,LOWMEM} from './device.js';
import {fromLocal,AIRPORTS,FINE,CF,NF,HALF,makeSampler,flatCells} from './worldgen.js';
import {taxiNet} from './taxinet.js';
import {grasTex} from './damm.js';
const ORT={
  PAY:{bunker:[[579,612,0,1,1],[513,612,0,1],[546,724,0,-1],[1086,511,0,1,1],[374,-376,-.87,-.5],[-1443,-470,0,1],[-1242,208,0,-1,1],[-916,165,-1,0],[-353,216,0,-1],[523,-180,0,1],[-202,464,0,-1]],jets:[[-35,236,.1,-1],[-62,238,.1,-1],[-89,240,.1,-1,'fl35'],[-116,242,.1,-1,'fl35'],[1560,-146,0,1],[1590,-146,0,1],[1620,-146,0,1]],mast:[-250,300]},
  MEI:{bunker:[[306,213,-.58,-.8,1],[-976,174,0,-1],[1192,200,-1,0,1]],kaverne:[[1052,706,-.35,-.93],[826,816,0,-1]],dach:[[926,151,30,20]],jets:[[790,200,0,-1],[818,200,0,-1],[1040,206,0,-1]],mast:[760,240]},
  EMM:{jets:[[-240,-226,0,1],[-210,-226,0,1],[-60,-218,0,1]],mast:[-330,-300]},
  ALP:{bunker:[[772,168,0,-1,1],[965,106,-1,0],[706,105,1,0]],dach:[[860,141,42,21]],jets:[[640,232,0,-1],[612,232,0,-1]],mast:[540,175]},
  DUB:{jets:[[-330,66,0,-1],[-360,66,0,-1],[-390,66,0,-1],[-462,64,0,-1,'ju52']],mast:[-540,150]},
  LOC:{jets:[[-80,-66,0,1,'titlis'],[-108,-66,0,1,'titlis'],[-200,-64,0,1,'alpina'],[-218,-64,0,1,'alpina'],[-236,-64,0,1,'saentis']],mast:[-290,-120]},
  SIO:{jets:[[690,-94,0,1],[716,-94,0,1]],mast:[770,-118]}};
// Plätze ebnen, bevor das Gelände gebaut wird: Vorfelder ausserhalb des flachen Platzes, Boden und Vorplatz der Unterstände, Zufahrt der Kavernen (Feinraster 30 m)
export function militaerEben(H,LK){const T=FINE.T;if(!T)return 0;const S=makeSampler(H,LK);let n=0;
  const setz=(i,j,h)=>{const b=S.baseAt(-HALF+i*CF,-HALF+j*CF),ti=(j>>8)*T.NT+(i>>8);let t=T.tiles[ti];if(!t){t=T.tiles[ti]=new Uint8Array(65536);if(T.zero)t.fill(T.zero);}t[((j&255)<<8)|(i&255)]=T.enc(h-b);n++;};
  // ab(x,z) = Abstand ausserhalb der Fläche (0 innen)
  const eben=(cx,cz,R,ab,h,bl)=>{const L=[];for(let j=Math.floor((cz-R+HALF)/CF);j<=(cz+R+HALF)/CF;j++)for(let i=Math.floor((cx-R+HALF)/CF);i<=(cx+R+HALF)/CF;i++){if(i<0||j<0||i>NF||j>NF)continue;const d=ab(-HALF+i*CF,-HALF+j*CF);if(d>=bl)continue;const q=d<=0?1:1-d/bl,m=q*q*(3-2*q);L.push([i,j,S.nodeH(i,j)*(1-m)+h*m]);}for(const e of L)setz(...e);};
  for(const A of AIRPORTS){const O=ORT[A.id];if(!O)continue;const net=taxiNet(A.icao);
    for(const P of net?net.aprons:[]){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,h=0;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);h+=S.heightAt(x,z);}const cx=(x0+x1)/2,cz=(z0+z1)/2;if(Math.max(x1-x0,z1-z0)>260||flatCells(cx,cz,0).some(F=>F.icao===A.icao&&Math.hypot(F.x-cx,F.z-cz)<F.flatW))continue;h/=P.length;
      eben(cx,cz,Math.hypot(x1-x0,z1-z0)/2+70,(x,z)=>{let c=false,d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,zi]=P[i],[xj,zj]=P[j],dx=xj-xi,dz=zj-zi;if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;const t=Math.max(0,Math.min(1,((x-xi)*dx+(z-zi)*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(xi+dx*t-x,zi+dz*t-z));}return c?0:d-24;},h,40);}
    const tor=(k,w,vor,tief)=>{const l=Math.hypot(k[2],k[3]),p=fromLocal(A,k[0],k[1]),q=fromLocal(A,k[0]+k[2]/l,k[1]+k[3]/l),fx=q.x-p.x,fz=q.z-p.z,y=S.heightAt(p.x+fx*14,p.z+fz*14);let e=0;if(tief>40)while(e<72&&S.heightAt(p.x-fx*(e+8),p.z-fz*(e+8))<y+7)e+=3;k.e=e;k.y=y;const mz=(vor-tief-e)/2,hz=(vor+tief+e)/2;
      eben(p.x,p.z,w+vor+tief+e+60,(x,z)=>{const u=(x-p.x)*fz-(z-p.z)*fx,v=(x-p.x)*fx+(z-p.z)*fz;return Math.max(Math.abs(u)-w,Math.abs(v-mz)-hz);},y,28);};
    for(const b of O.bunker||[])tor(b,30,30,40);for(const k of O.kaverne||[])tor(k,36,70,42);}
  return n;}
// keine Bäume vor den Toren und auf den Dächern
let FREI=null;export function militaerFrei(x,z){if(!FREI){FREI=[];for(const A of AIRPORTS){const O=ORT[A.id];if(!O)continue;const f=(al,ac,r)=>{const p=fromLocal(A,al,ac);FREI.push([p.x,p.z,r*r]);};for(const k of[...(O.bunker||[]),...(O.kaverne||[])]){const l=Math.hypot(k[2],k[3]),a=k[2]/l,b=k[3]/l,e=k.e||0;for(let q=-e-14;q<=42;q+=14)f(k[0]+a*q,k[1]+b*q,q<0?17:20);}for(const j of O.jets||[])f(j[0],j[1],16);for(const d of O.dach||[])f(d[0],d[1],d[2]*.7+6);}}for(const c of FREI)if((c[0]-x)**2+(c[1]-z)**2<c[2])return true;return false;}
const bild=(w,h,f)=>{const c=document.createElement('canvas'),k=LOWMEM&&w>=512?.5:1;c.width=w*k;c.height=h*k;let s=23;const g=c.getContext('2d');g.scale(k,k);f(g,()=>(s=(s*16807)%2147483647)/2147483647);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return einmal(t);};
let ST=null;const stoffe=()=>{if(ST)return ST;const S=o=>new THREE.MeshStandardMaterial(o);
  const beton=bild(512,512,(g,q)=>{g.fillStyle='#8f8d84';g.fillRect(0,0,512,512);for(let i=0;i<1500;i++){g.fillStyle=q()<.5?'rgba(60,58,52,.06)':'rgba(226,224,214,.06)';g.fillRect(q()*512,q()*512,3+q()*26,2+q()*6);}for(let i=0;i<60;i++){const x=q()*512,l=60+q()*300,k=g.createLinearGradient(0,0,0,l);k.addColorStop(0,'rgba(44,44,36,.30)');k.addColorStop(1,'rgba(44,44,36,0)');g.fillStyle=k;g.fillRect(x,0,3+q()*12,l);}g.fillStyle='rgba(40,40,36,.4)';for(let x=0;x<512;x+=128)g.fillRect(x,0,1.6,512);for(let y=0;y<512;y+=128)g.fillRect(0,y,512,1.6);g.fillStyle='rgba(70,86,48,.18)';for(let i=0;i<40;i++){g.beginPath();g.arc(q()*512,q()*512,6+q()*26,0,7);g.fill();}});
  const tarn=bild(512,512,(g,q)=>{g.fillStyle='#5d6349';g.fillRect(0,0,512,512);for(const[c,n,r]of[['#474f37',16,95],['#5f4d39',12,80],['#34392c',10,62],['#7c7d6b',8,54]])for(let i=0;i<n;i++){const x=q()*512,y=q()*512,m=7+(q()*4|0),p=[];for(let k=0;k<m;k++){const a=k/m*6.283,e=r*(.45+.75*q());p.push([Math.cos(a)*e*1.35,Math.sin(a)*e*.8]);}g.fillStyle=c;for(const u of[-512,0,512])for(const v of[-512,0,512]){g.beginPath();for(let k=0;k<m;k++){const a=p[k],b=p[(k+1)%m];g.quadraticCurveTo(x+u+a[0],y+v+a[1],x+u+(a[0]+b[0])/2,y+v+(a[1]+b[1])/2);}g.closePath();g.fill();}}for(let i=0;i<2600;i++){g.fillStyle=q()<.5?'rgba(20,22,16,.08)':'rgba(206,206,188,.05)';g.fillRect(q()*512,q()*512,2+q()*7,1+q()*3);}});
  const fahne=bild(128,128,g=>{g.fillStyle='#d8232a';g.fillRect(0,0,128,128);g.fillStyle='#fff';g.fillRect(52,24,24,80);g.fillRect(24,52,80,24);});
  return ST={beton:S({map:beton,roughness:.94,side:THREE.DoubleSide}),gras:S({map:grasTex(),roughness:1}),tarn:S({map:tarn,roughness:.72,metalness:.12}),stahl:S({color:0x4b4f49,roughness:.55,metalness:.5}),belag:S({map:bild(256,256,(g,q)=>{g.fillStyle='#4b4d51';g.fillRect(0,0,256,256);for(let i=0;i<6000;i++){const c=50+q()*66|0;g.fillStyle=`rgba(${c},${c},${c+2},.25)`;g.fillRect(q()*256,q()*256,1+q()*2,1+q()*2);}}),roughness:.93,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),linie:S({color:0xd9a520,roughness:.8,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),dunkel:S({color:0x15171a,roughness:1,side:THREE.DoubleSide}),gelb:S({color:0xf0c419,roughness:.6}),schwarz:S({color:0x141516,roughness:.85}),weiss:S({color:0xdcdcd8,roughness:.7}),lampe:new THREE.MeshBasicMaterial({color:0xfff0c8}),fahne:S({map:fahne,roughness:.85,side:THREE.DoubleSide})};};
export function militaer({A,S,grp,addParked,wenig}){const O=ORT[A.id];if(!O)return null;const M=stoffe(),N={},W={n:0,jets:0};
  // Netze je Stoff sammeln: Punkte in Weltlage relativ zum Platz
  const netz=k=>N[k]||(N[k]={p:[],u:[],n:[],i:[]});let T=null;const _v=new THREE.Vector3();
  const setz=(al,ac,dl,dc,y)=>{const p=fromLocal(A,al,ac),l=Math.hypot(dl,dc)||1,q=fromLocal(A,al+dl/l,ac+dc/l);T={x:p.x,z:p.z,y,fx:q.x-p.x,fz:q.z-p.z};/* lokal: +z = Torrichtung, +x = rechts davon, +y oben */};
  const pkt=(x,y,z)=>_v.set(T.x+T.fx*z+T.fz*x,T.y+y,T.z+T.fz*z-T.fx*x);
  const box=(k,w,h,d,x,y,z,m=8)=>{const G=netz(k),X=[x-w/2,x+w/2],Y=[y,y+h],Z=[z-d/2,z+d/2];for(const[ax,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const b=G.p.length/3,q=s>0?1:0;const E=ax===0?[[q,0,0],[q,0,1],[q,1,1],[q,1,0]]:ax===1?[[0,q,0],[1,q,0],[1,q,1],[0,q,1]]:[[0,0,q],[1,0,q],[1,1,q],[0,1,q]];
      for(const e of E){const P=[X[e[0]],Y[e[1]],Z[e[2]]];pkt(...P);G.p.push(_v.x,_v.y,_v.z);const n=[ax===0?s:0,ax===1?s:0,ax===2?s:0];G.n.push(T.fx*n[2]+T.fz*n[0],n[1],T.fz*n[2]-T.fx*n[0]);G.u.push((ax===0?P[2]:P[0])/m,(ax===1?P[2]:P[1])/m);}
      /* Umlauf: lokales System ist links-/rechtshändig je nach Drehung gleich (Drehung + Spiegelung x) */const f=ax===1?s>0:s<0;if(ax===0?!f:f)G.i.push(b,b+1,b+2,b,b+2,b+3);else G.i.push(b,b+2,b+1,b,b+3,b+2);}};
  const flaeche=(k,nu,nv,f,m=9)=>{const G=netz(k),b=G.p.length/3,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const at=(i,j)=>P[Math.max(0,Math.min(nv,j))*(nu+1)+Math.max(0,Math.min(nu,i))];const a=new THREE.Vector3(),c=new THREE.Vector3();
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=at(i,j),l=at(i-1,j),r=at(i+1,j),o=at(i,j-1),u=at(i,j+1);a.set(r[0]-l[0],r[1]-l[1],r[2]-l[2]);c.set(u[0]-o[0],u[1]-o[1],u[2]-o[2]);a.cross(c).normalize();if(a.y<0)a.negate();pkt(...p);G.p.push(_v.x,_v.y,_v.z);G.n.push(T.fx*a.z+T.fz*a.x,a.y,T.fz*a.z-T.fx*a.x);G.u.push(p[0]/m,p[2]/m+p[1]/m*.6);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=b+j*(nu+1)+i;G.i.push(q,q+nu+1,q+1,q+1,q+nu+1,q+nu+2);}};
  // Torblatt: Blech in Tarnfarben mit Rippen
  const blatt=(w,h,x,y,z)=>{box('tarn',w,h,.22,x,y,z,14);const n=Math.max(3,Math.round(w/1.5));for(let i=0;i<=n;i++)box('tarn',.12,h,.16,x-w/2+.06+(w-.12)*i/n,y,z+.17,14);for(const f of[.04,.35,.66,.96])box('tarn',w,.16,.2,x,y+h*f-.08,z+.17,14);};
  const boden=(al,ac)=>{const p=fromLocal(A,al,ac);return S.heightAt(p.x,p.z);};
  const halle=(al,ac,dl,dc,offen,{w=15.6,h=5.7,t=26,gras=1.0,W=24,Hh=8.6,ruck=0,y:y1,vor=31}={})=>{const y=(y1??Math.max(boden(al,ac),boden(al+dl*8,ac+dc*8)))+.05;setz(al,ac,dl,dc,y);
    // Betonfront: zwei Pfeiler, Sturz, Stützmauern schräg zur Seite
    const pf=2.2;for(const s of[-1,1]){box('beton',pf,h+1.7,1.4,s*(w/2+pf/2),-.6,-.7);/* Flügelmauern */const n=6;for(let i=0;i<n;i++){const f=(i+.5)/n;box('beton',(W-w/2-pf+3)/n+.05,(Hh-.6)*(1-f)+.9,.7,s*(w/2+pf+(W-w/2-pf+3)*f),-.6,-.5);}}
    box('beton',w+2*pf,2.0,1.6,0,h,-.7);box('beton',w+2*pf+1.2,.35,2.1,0,h+2.0,-.7);
    // Innenraum
    if(offen){flaeche('dunkel',1,1,(u,v)=>[(u-.5)*w,.02,-v*t]);for(const s of[-1,1])box('beton',.3,h,t,s*w/2,0,-t/2);box('dunkel',w,h,.3,0,0,-t);box('beton',w,.3,t,0,h,-t/2);for(let i=0;i<4;i++)box('lampe',1.6,.08,.3,(i%2?1:-1)*w*.3,h-.12,-4-i*5);
      for(const s of[-1,1])blatt(w/2,h+.2,s*(w*.75+.1),0,.34);}
    else for(const s of[-1,1])blatt(w/2-.02,h,s*w/4,0,s*.13-.3);
    // Laufschiene und Vorplatz
    flaeche('belag',1,1,(u,v)=>[(u-.5)*(w+5+v*3),.03,v*vor],14);flaeche('linie',1,1,(u,v)=>[(u-.5)*.22,.05,(offen?-t+2:.5)+v*(vor+(offen?t-2:-.5))]);
    box('stahl',w*2.05,.12,.3,0,-.06,.35);box('stahl',w*2.05,.35,.5,0,h+.25,.42);
    // Aufschüttung mit Gras
    flaeche('gras',18,12,(u,v)=>{const a=u*Math.PI,e=Math.max(0,(v-.62)/.38),q=Math.sqrt(Math.max(0,1-e*e)),b=(W+4)*(.25+.75*q),H=(Hh+.5)*(v<.02?.995:1)*Math.pow(q,.8)*gras;return[-Math.cos(a)*b,-1.4+(H+1.4)*Math.pow(Math.sin(a),.72),-1.35-v*(t+12+ruck)];},26);
    box('lampe',.5,.25,.2,0,h+1.2,.2);};
  const jet=(al,ac,dl,dc,typ='fl18',drin)=>{if(!addParked||wenig&&W.jets>1)return;const o=addParked(typ,A,al,ac,-Math.atan2(dc,dl));if(o&&o.m){const p=o.m.position;p.y=S.heightAt(p.x,p.z)+(p.y-A.elev);if(drin)o.m.userData.bunker=1;}W.jets++;};
  for(const b of O.bunker||[]){halle(b[0],b[1],b[2],b[3],!!b[4]);W.n++;if(b[4]){const l=Math.hypot(b[2],b[3]);jet(b[0]-b[2]/l*11.5,b[1]-b[3]/l*11.5,b[2],b[3],'fl18',1);}}
  // Kaverne: grosses Tor im Berg – so weit zurück, bis der Hang höher ist als das Tor
  for(const k of O.kaverne||[]){const l=Math.hypot(k[2],k[3]),dl=k[2]/l,dc=k[3]/l,e=k.e||0;halle(k[0]-dl*e,k[1]-dc*e,dl,dc,false,{w:21,h:8.4,t:30,W:30,Hh:12.5,ruck:10,y:k.y,vor:e+34});W.n++;}
  for(const d of O.dach||[]){setz(d[0],d[1],0,1,A.elev+.03);const h=6.6;for(const s of[-1,1])box('beton',.8,h,d[3],s*(d[2]/2-.4),-.5,0);const n=Math.max(1,Math.round(d[2]/16));for(let i=1;i<n;i++)for(const z of[-1,0,1])box('beton',.7,h,.7,-d[2]/2+d[2]*i/n,-.5,z*(d[3]/2-1));box('beton',d[2]+1.6,.5,d[3]+2,0,h-.5,0);box('gras',d[2]+.6,.25,d[3]+1,0,h,0,26);box('tarn',d[2]+1.6,1.0,.25,0,h-.9,d[3]/2+1);box('tarn',d[2]+1.6,1.0,.25,0,h-.9,-d[3]/2-1);for(let i=0;i<n*2;i++)box('lampe',1.4,.08,.3,-d[2]/2+d[2]*(i+.5)/(n*2),h-.6,0);}
  for(const j of O.jets||[])jet(...j);
  // Fanganlagen (Seil quer über die Piste) an beiden Enden: Seil auf Gummischeiben, Bremsen in Betonkästen, Tafeln mit gelbem Kreis
  for(const s of[-1,1]){const al=s*(A.len/2-420),hw=A.w/2;setz(al,0,1,0,A.elev);const n=Math.round(A.w/2.4);box('schwarz',A.w+16,.03,.03,0,.075,0);for(let i=0;i<=n;i++)box('schwarz',.16,.09,.16,-hw+A.w*i/n,.02,0);for(const q of[-1,1]){box('beton',3.4,1.3,2.6,q*(hw+11),-.2,0);box('tarn',2.6,.9,2.0,q*(hw+11),1.1,0,14);box('stahl',.3,.5,.3,q*(hw+7.6),0,0);box('schwarz',1.5,1.5,.1,q*(hw+5),.55,.0);for(const z of[-.08,.08]){const G=netz('gelb'),b=G.p.length/3,m=20;pkt(q*(hw+5),1.3,z);G.p.push(_v.x,_v.y,_v.z);const nz=Math.sign(z),nx=T.fx*nz,nn=T.fz*nz;G.n.push(nx,0,nn);G.u.push(0,0);for(let i=0;i<=m;i++){const a=i/m*6.2832;pkt(q*(hw+5)+Math.cos(a)*.55,1.3+Math.sin(a)*.55,z);G.p.push(_v.x,_v.y,_v.z);G.n.push(nx,0,nn);G.u.push(0,0);if(i)if(z<0)G.i.push(b,b+i,b+i+1);else G.i.push(b,b+i+1,b+i);}}for(const f of[-.55,.55])box('stahl',.08,.6,.08,q*(hw+5)+f,0,0);}}
  if(O.mast){setz(O.mast[0],O.mast[1],0,A.side>0?-1:1,boden(...O.mast));box('weiss',.16,13,.16,0,0,0);box('beton',1.2,.5,1.2,0,-.2,0);flaeche('fahne',10,1,(u,v)=>[.1+u*2.9,12.7-v*2.9,Math.sin(u*5.5)*.22*u],1);const G=N.fahne,b=G.u.length-44;for(let j=0;j<=1;j++)for(let i=0;i<=10;i++){G.u[b+(j*11+i)*2]=i/10;G.u[b+(j*11+i)*2+1]=1-j;}}
  for(const k in N){const G=N[k],g=new THREE.BufferGeometry();const c=[A.x,A.elev,A.z];for(let i=0;i<G.p.length;i++)G.p[i]-=c[i%3];g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));g.setIndex(G.i);const m=new THREE.Mesh(g,M[k]);m.position.set(...c);m.castShadow=!['lampe','dunkel','gelb','belag','linie'].includes(k);m.receiveShadow=k!=='lampe';m.name='militaer';m.matrixAutoUpdate=false;m.updateMatrix();grp.add(m);}
  return W;}
