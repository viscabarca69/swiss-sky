// 16.29 (Punkte 46, 47, 49): Helikopter von Grund auf – H145 (Rega) nach Fotos in ref/h145, Masse aus dem Seitenriss abgenommen (131 Bildpunkte = 1 m)
// Ursprung = Rotormast, Kufenunterkante y = −1,32 m, Nase bei −z.
import * as THREE from 'three';
import {Rumpf,runde} from './rumpf.js';
import {leut} from './insassen.js';// 17.5 (Punkt 115)
import {e160} from './e160.js';// 17.5 (Punkt 109)
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hsh=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v);};
const mix=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
// ---------- Rotorblatt: Profil mit Schränkung, gepfeilte Spitze ----------
export function blattGeo(S,n=9){// S: [{r,c,d (Dicke),tw (rad),v (Vorversatz der Nase),h}] – Blatt zeigt nach −z? nein: nach +x, Nase nach −z
  const pos=[],uv=[],ix=[],m=n*2;S.forEach((s,k)=>{for(let i=0;i<m;i++){const up=i<=n?1:-1,t=i<=n?i/n:(m-i)/n,u=(1-Math.cos(Math.PI*t))/2,y=up*5*s.d*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u*u*u-.1015*u*u*u*u),x=u-.25,c=Math.cos(s.tw),q=Math.sin(s.tw);const X=x*s.c+(s.v||0),Yy=y*s.c;pos.push(s.r,(s.h||0)+Yy*c-X*q,X*c+Yy*q);uv.push(s.r/S[S.length-1].r,u);}if(k)for(let i=0;i<m;i++){const a=(k-1)*m+i,b=(k-1)*m+(i+1)%m,c=a+m,d=b+m;ix.push(a,c,b,b,c,d);}});
  for(const k of [0,S.length-1]){const o=pos.length/3,b=k*m;let x=0,y=0,z=0;for(let i=0;i<m;i++){x+=pos[(b+i)*3];y+=pos[(b+i)*3+1];z+=pos[(b+i)*3+2];}pos.push(x/m,y/m,z/m);uv.push(k?1:0,.5);for(let i=0;i<m;i++)k?ix.push(o,b+(i+1)%m,b+i):ix.push(o,b+i,b+(i+1)%m);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
// ---------- drehende Rotorscheibe: verwischte Blätter, Farbring an der Spitze ----------
export function wischScheibe(r0,r1,n,farbe='#2a2d31',ring='#d9a520',dicht=.34){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),I=x.createImageData(512,512),D=I.data,A=new THREE.Color(farbe),B=new THREE.Color(ring);const s=v=>Math.round(Math.pow(v,1/2.2)*255);
  for(let j=0;j<512;j++)for(let i=0;i<512;i++){const u=(i-255.5)/255.5,v=(j-255.5)/255.5,r=Math.hypot(u,v),k=(j*512+i)*4;if(r>1||r<r0/r1){D[k+3]=0;continue;}const a=Math.atan2(v,u),t=((a/TAU*n)%1+1)%1,w=.35+.65*Math.pow(Math.max(0,1-Math.abs(t-.35)/.65),2.2),q=r>.91&&r<.975?1:0,f=q?B:A;
    let al=dicht*w*(.55+.45*(r0/r1/r>1?1:.3+.35/Math.max(.35,r)))*Math.min(1,(1-r)*70)*Math.min(1,(r-r0/r1)*14);if(q)al*=1.15;D[k]=s(f.r);D[k+1]=s(f.g);D[k+2]=s(f.b);D[k+3]=clamp(al,0,1)*255;}
  x.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.CircleGeometry(r1,72).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=3;m.userData.noAO=1;return m;}
const rohr=(P,r,m,seg=36,n=10)=>{const g=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,false,'centripetal'),seg,r,n),m);g.castShadow=true;return g;};
const box=(w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.set(rx,ry,rz);return b;};
const zyl=(r0,r1,h,m,x,y,z,ax='y',n=20)=>{const g=new THREE.CylinderGeometry(r0,r1,h,n);if(ax==='z')g.rotateX(Math.PI/2);if(ax==='x')g.rotateZ(Math.PI/2);const b=new THREE.Mesh(g,m);b.position.set(x,y,z);return b;};
// ---------- ummantelter Heckrotor: Haut von der Bohrung zum Umriss (Strahlen), dick um die Bohrung, dünn an der Finne ----------
function mantel({cz,cy,rh,R,dick,kante,ringe=12,N=144}){const poly=R,ray=a=>{const dx=Math.cos(a),dy=Math.sin(a);let best=rh*1.02;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],ex=q[0]-p[0],ey=q[1]-p[1],det=dx*ey-dy*ex;if(Math.abs(det)<1e-9)continue;const px=p[0]-cz,py=p[1]-cy,t=(px*ey-py*ex)/det,s=(px*dy-py*dx)/det;if(t>0&&s>=-1e-6&&s<=1+1e-6&&t>best)best=t;}return best;};
  const pos=[],uv=[],ix=[];let z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;for(const p of poly){z0=Math.min(z0,p[0]);z1=Math.max(z1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
  const W=ringe+1;for(const sd of [1,-1])for(let i=0;i<=N;i++){const a=i/N*TAU,ro=ray(a);for(let k=0;k<=ringe;k++){const s=k/ringe,t=s*s*(3-2*s)*.5+s*.5,r=rh+(ro-rh)*t,z=cz+Math.cos(a)*r,y=cy+Math.sin(a)*r,d=ro-r,K=kante(a,z,y),e=Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,d/K),2))),l=Math.min(1,(r-rh)/.07),lip=.72+.28*Math.sqrt(Math.max(0,1-(1-l)*(1-l)));pos.push(sd*Math.max(.004,dick(z,y)*e*lip),y,z);uv.push((z-z0)/(z1-z0),(y-y0)/(y1-y0));}}
  const M=(N+1)*W;for(let s=0;s<2;s++)for(let i=0;i<N;i++)for(let k=0;k<ringe;k++){const a=s*M+i*W+k,b=a+1,c=a+W,d=c+1;s?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  // Naht bei a = 0 glätten
  const n=g.attributes.normal;for(let s=0;s<2;s++)for(let k=0;k<W;k++){const a=s*M+k,b=s*M+N*W+k,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);}
  return{g,box:[z0,z1,y0,y1]};}
function fenestron(body,parts,{cz,cy,rh,halb,n=10,hub=.14,mD,mB,mF,strebe=-1}){// Kanal, ungleich verteilte Blätter, Leitschaufeln, Getriebestrebe
  const kan=new THREE.Mesh(new THREE.CylinderGeometry(rh,rh,halb*2,56,1,true).rotateZ(Math.PI/2),mD);kan.material=mD.clone();kan.material.side=THREE.BackSide;kan.position.set(0,cy,cz);body.add(kan);
  for(const sd of [1,-1]){const l=new THREE.Mesh(new THREE.TorusGeometry(rh+.012,.016,8,64).rotateY(Math.PI/2),mD);l.position.set(sd*halb*.98,cy,cz);body.add(l);}
  const tr=new THREE.Group();tr.position.set(.03,cy,cz);tr.rotation.y=Math.PI/2;const W=[0,29,68,108,146,180,209,248,288,326],bg=blattGeo([{r:hub*.8,c:.05,d:.3,tw:.75},{r:hub*1.5,c:.085,d:.14,tw:.62},{r:rh*.6,c:.092,d:.1,tw:.45},{r:rh*.975,c:.092,d:.09,tw:.3}],6);
  for(let i=0;i<n;i++){const b=new THREE.Mesh(bg,mB),p=new THREE.Group();b.rotation.x=Math.PI/2;p.rotation.z=(n===10?W[i]:i/n*360)*Math.PI/180;p.add(b);tr.add(p);}
  tr.add(new THREE.Mesh(new THREE.CylinderGeometry(hub*.95,hub*1.05,.10,24).rotateX(Math.PI/2),mB));const kp=new THREE.Mesh(new THREE.SphereGeometry(hub*.9,20,10,0,TAU,0,Math.PI/2).rotateX(Math.PI/2),mB);kp.scale.z=.45;kp.position.z=.05;tr.add(kp);body.add(tr);parts.fans.push(tr);
  const ws=wischScheibe(hub*1.2,rh*.975,n,'#34373c','#34373c',.5);ws.geometry=ws.geometry.clone().rotateX(Math.PI/2);ws.visible=false;tr.add(ws);parts.fenW={ws,bl:tr.children.slice(0,n)};
  const lg=new THREE.BoxGeometry(.012,rh-hub,.075).translate(0,(rh+hub)/2,0);for(let i=0;i<10;i++){const a=i/10*TAU+.17,l=new THREE.Mesh(lg,mF);l.position.set(strebe*.12,cy,cz);l.rotation.x=a;l.rotation.order='XYZ';body.add(l);}
  const g=new THREE.Mesh(new THREE.SphereGeometry(hub*1.18,24,14),mF);g.scale.x=.85;g.position.set(strebe*.13,cy,cz);body.add(g);body.add(zyl(.052,.062,rh,mF,strebe*.13,cy,cz-rh*.5,'z',16));}
// ---------- Kopf des lagerlosen Rotors ----------
function kopf(rot,n,{lack,metall,dunkel,r=.62,haube=.3,hh=.13}){rot.add(zyl(.13,.17,.26,metall,0,-.10,0));rot.add(zyl(.22,.22,.05,metall,0,-.02,0,'y',28));const d=new THREE.Mesh(new THREE.SphereGeometry(haube,32,12,0,TAU,0,Math.PI/2),lack);d.scale.y=hh/haube;d.position.y=.055;rot.add(d);rot.add(zyl(haube,haube*.93,.035,lack,0,.04,0,'y',32));
  for(let i=0;i<n;i++){const a=i/n*TAU,g=new THREE.Group();g.rotation.y=a;g.add(box(r*.62,.055,.12,metall,r*.55,0,0));g.add(zyl(.055,.06,.2,dunkel,r*.72,0,0,'x',14));const s=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),metall);s.position.set(r*.62,-.055,.10);g.add(s);const s2=s.clone();s2.position.set(r*.62,-.055,-.10);g.add(s2);g.add(box(.05,.05,.05,dunkel,r*.95,.03,0));
    const pl=zyl(.012,.012,.26,metall,.24,-.14,.13,'y',8);pl.rotation.x=.12;g.add(pl);g.add(box(.2,.025,.03,metall,.33,-.03,.11,0,0,0));rot.add(g);}}
// ---------- Sitz, Insassen ----------
function sitz(m1,m2){const g=new THREE.Group();g.add(box(.46,.12,.46,m1,0,0,0));const l=box(.46,.72,.11,m1,0,.38,.24,-.16);g.add(l);g.add(box(.26,.18,.09,m1,0,.86,.32,-.1));g.add(box(.06,.62,.02,m2,-.12,.38,.165,-.16));g.add(box(.06,.62,.02,m2,.12,.38,.165,-.16));g.add(box(.34,.22,.36,m2,0,-.17,.02));return g;}
function pilot(anzug,helm){const g=new THREE.Group(),k=new THREE.CapsuleGeometry(.17,.34,4,12);const t=new THREE.Mesh(k,anzug);t.scale.set(1.12,1,.78);t.position.set(0,.36,.09);t.rotation.x=-.1;g.add(t);const h=new THREE.Mesh(new THREE.SphereGeometry(.135,18,14),helm);h.scale.set(1,1.08,1.1);h.position.set(0,.80,.06);g.add(h);const v=new THREE.Mesh(new THREE.SphereGeometry(.128,18,10,Math.PI*1.12,Math.PI*.76,Math.PI*.34,Math.PI*.3),leut(new THREE.MeshStandardMaterial({color:0x15181c,roughness:.12,metalness:.4})));v.scale.set(1.06,1.08,1.14);v.position.set(0,.80,.055);g.add(v);
  for(const s of [1,-1]){const b=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.36,3,8),anzug);b.rotation.x=Math.PI/2;b.position.set(s*.10,.09,-.14);g.add(b);const a=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.34,3,8),anzug);a.rotation.set(1.0,0,s*.2);a.position.set(s*.22,.34,-.07);g.add(a);}return g;}
// ---------- Lackierung ----------
function dreiecke(m,z0,z1,pal,g=.34,voll=null){const {x,R,W,H,pm}=m,T=g*pm,X0=(z0-R.z0)*pm,X1=(z1-R.z0)*pm,ny=Math.ceil(H/T)+1;for(let i=-1;i*T<W+T;i++)for(let j=-1;j<ny;j++)for(let k=0;k<2;k++){const ox=(j%2)*T*.5,a=[i*T+ox,j*T],b=[i*T+T+ox,j*T],c=[i*T+T*.5+ox,j*T+T],d=[i*T+T*1.5+ox,j*T+T],P=k?[b,d,c]:[a,b,c],cx=(P[0][0]+P[1][0]+P[2][0])/3,t=clamp((cx-X0)/Math.max(1,X1-X0),0,1);if(!voll&&hsh(i*7+k*3,j*13+5)>t*1.15)continue;x.fillStyle=pal[Math.floor(hsh(i*3+k,j*5+1)*pal.length)%pal.length];x.beginPath();x.moveTo(...P[0]);x.lineTo(...P[1]);x.lineTo(...P[2]);x.closePath();x.fill();}}
function grund(m,LV,teil,Zs){const {x,W,H}=m,b=LV.base||'#f3f5f8',c1=LV.c1||'#0b2545',c2=LV.c2||'#d7263d',t=LV.tpl;
  if(t==='schwarz'){x.fillStyle='#121316';x.fillRect(0,0,W,H);dreiecke(m,Zs[0],Zs[1],['#17181c','#1c1e23','#0e0f11','#22252a','#141519'],.34,1);return;}
  if(t==='voll'){x.fillStyle=c1;x.fillRect(0,0,W,H);return;}
  x.fillStyle=b;x.fillRect(0,0,W,H);
  if(t==='facetten'||t==='raster'){dreiecke(m,Zs[0]+(Zs[1]-Zs[0])*.35,Zs[1],[c1,mix(c1,'#ffffff',.14),mix(c1,'#000000',.25),mix(c1,'#ffffff',.28),c2]);return;}
  if(t==='clean')return;
  // übrige Vorlagen: Bauch in Hauptfarbe, geschwungen nach hinten hochgezogen, feine Linie in Zweitfarbe
  const R=m.R,ys=z=>{const q=(z-Zs[0])/(Zs[1]-Zs[0]);return Zs[2]+Zs[3]*(Math.pow(clamp(q,0,1),2.4))-.10*Math.sin(clamp(q*2.2,0,1)*Math.PI);};
  for(const s of [1,-1]){const L=[];for(let i=0;i<=80;i++){const z=R.z0+R.L*i/80;L.push([z,s*R.aVon(z,ys(z))]);}m.pfadA([...L,[R.z1,s],[R.z0,s]]).fuell(c1);m.pfadA(L,false).strich(c2,.045);}}
const GL=()=>new THREE.MeshPhysicalMaterial({color:0x0c1216,roughness:.045,metalness:.1,transparent:true,opacity:.46,envMapIntensity:1.5,clearcoat:1,clearcoatRoughness:.02,depthWrite:false});

// ======================================================================= H145 (Rega)
function h145(C){const {body,parts,LV,paintMat,canvasTex,navLights,M}=C,px=p=>(p-730)/131,py=p=>(838-p)/131-1.317,P=L=>L.map(([a,b,r])=>[px(a),py(b),r]),Pz=L=>L.map(([a,b])=>[px(a),b]),Pr=L=>L.map(([a,b])=>[px(a),py(b)]);
  const rega=LV.tpl==='bauch',rot=rega&&LV.c1==='#e30613'?'#d81e12':LV.c1||'#d81e12',weiss=LV.base||'#f7f7f5';
  const K=new Rumpf({z0:px(223),z1:px(1066),oben:Pr([[223,654],[225,644],[231,634],[245,624.5],[262,618.5],[283,615.5],[292,607],[300,598],[320,584],[350,567],[380,553],[400,545],[435,536],[480,532],[560,530.5],[650,531],[700,536],[750,541],[800,546],[850,557],[900,572],[950,588],[1000,596],[1066,600]]),
    unten:Pr([[223,656],[225,666],[231,676],[245,685],[265,689.5],[285,692],[300,700],[320,711],[340,721],[360,730],[380,738.5],[400,746],[430,754],[480,762],[540,768],[620,772],[750,774],[830,774],[870,770],[900,762],[930,749],[960,731],[990,707],[1015,679],[1040,643],[1058,612],[1066,602]]),
    breit:Pz([[223,.012],[225,.095],[231,.17],[245,.235],[262,.278],[283,.31],[291,.365],[300,.43],[320,.545],[345,.645],[380,.735],[420,.80],[470,.845],[530,.868],[860,.868],[910,.845],[960,.77],[1000,.665],[1035,.53],[1066,.38]]),
    mitte:Pr([[223,655],[285,655],[350,658],[450,662],[600,668],[850,668],[920,655],[980,635],[1030,612],[1066,601]]),eo:Pz([[223,2],[285,2.05],[340,2.25],[420,2.6],[520,3.1],[860,3.1],[960,2.6],[1066,2.2]]),eu:Pz([[223,2],[285,2.1],[350,2.4],[450,2.9],[850,2.9],[950,2.5],[1066,2.1]])});
  const Hb=new Rumpf({z0:px(430),z1:px(1072),oben:Pr([[430,539],[436,533],[445,528],[460,520.5],[480,512],[500,505],[530,496],[560,487.5],[600,478],[634,471.5],[650,463],[665,459.5],[700,457.5],[800,459],[838,456.5],[862,457.5],[882,462.5],[925,474.5],[975,488.5],[1010,505],[1050,525],[1072,534]]),
    unten:Pr([[430,541],[460,548],[560,556],[700,566],[860,590],[920,601],[1000,603],[1072,601]]),breit:Pz([[430,.02],[436,.09],[445,.15],[480,.32],[540,.49],[600,.575],[640,.61],[655,.66],[750,.70],[890,.725],[950,.715],[1000,.62],[1040,.47],[1072,.30]]),
    mitte:Pr([[430,540],[460,540],[560,545],[700,552],[860,572],[920,585],[1000,588],[1072,575]]),eo:Pz([[430,2],[500,2.2],[640,2.35],[665,2.9],[900,2.8],[1000,2.4],[1072,2.2]]),eu:2.2});
  const A=new Rumpf({z0:px(1040),z1:px(1505),oben:Pr([[1040,533],[1075,534.5],[1150,538],[1300,546],[1400,550.5],[1505,557]]),unten:Pr([[1040,602],[1100,601],[1200,604.5],[1300,609.5],[1400,614],[1450,619],[1480,631],[1505,647]]),breit:Pz([[1040,.262],[1075,.245],[1200,.215],[1400,.19],[1505,.175]]),mitte:Pr([[1040,570],[1400,583],[1505,600]]),eo:2.3,eu:2.4});
  // Fenster (Seitenriss in Bildpunkten des Fotos)
  const TF=runde(P([[401,650],[414,629],[434,599],[453,580],[474,568],[494,562],[504,563.5],[506,574],[505,610],[502,643],[497,648],[470,649.5]]),.02),SF=runde(P([[520,561],[590,563],[655,573],[652,641],[646,646],[516,649],[514,640]]),.055),F3=runde(P([[697,576],[779,581],[782,590],[780,641],[695,641],[694,632]]),.05),F4=runde(P([[819,586],[868,594],[846,642],[818,643]]),.05),HF=runde(P([[1014,630],[1037,632],[1034,644],[1000,694],[971,688]]),.03),
    KF=runde(P([[285,667],[362,665],[364,669],[343,702],[333,701],[304,693],[289,681]]),.02);
  const scheibe=s=>{const a=(z,y)=>s*K.aVon(px(z),py(y)),q=.034;return[[px(427),s*q/K.sp(px(427)).len],[px(438),s*.12],[px(462),s*.26],[px(494),a(494,534.5)],[px(506),a(506,540)],[px(506),a(506,547)],[px(482),a(482,551)],[px(456),a(456,560)],[px(431),a(431,577)],[px(411),a(411,601)],[px(396),a(396,624)],[px(385),a(385,641)],[px(375),a(375,651)],[px(360),a(360,655)],[px(330),a(330,657.5)],[px(303),a(303,660)],[px(290),a(290,656)],[px(285),a(285,645)],[px(286),a(286,630)],[px(291),a(291,617)],[px(296),s*q/K.sp(px(296)).len]];};
  const tex=canvasTex(4096,2048,(x,W,H)=>{const m=K.maler(x,W,H),zs=[px(285),px(1066),py(700),.62];
    if(rega){x.fillStyle=rot;x.fillRect(0,0,W,H);for(const s of [1,-1]){// weisse Felder wie bei der Rega: Kabine unten hinten, darüber versetzt das Heck
        m.pfad([[px(742),py(662)],[px(885),py(662)],[px(885),py(800)],[px(722),py(800)]],s).fuell(weiss);m.pfad([[px(885),py(560)],[px(1070),py(560)],[px(1070),py(700)],[px(885),py(700)]],s).fuell(weiss);
        m.pfadA([[px(722),s*K.aVon(px(722),py(760))],[px(885),s*K.aVon(px(885),py(760))],[px(885),s],[px(722),s]]).fuell(weiss);
        m.schrift('Rega 1414',px(452),py(690),.105,s);m.schrift('rega',px(805),py(700),.20,s,{farbe:'#111417',font:'800 {h}px Inter,Arial,sans-serif'});
        for(const [i,j] of [[0,0],[1,1],[0,2],[-1,1]])m.rechteck(px(862)+i*.062,py(709)+j*.062,.06,.06,s,rot);}}
    else{grund(m,LV,'kabine',zs);const f=LV.tpl==='schwarz'?'#8f949b':LV.tpl==='voll'?'#fff':'#1a1d22';for(const s of [1,-1])if(LV.name)m.schrift(LV.name,px(800),py(690),.17,s,{farbe:LV.tpl==='clean'||LV.tpl==='facetten'||LV.tpl==='raster'?f:'#fff'});}
    x.fillStyle='rgba(0,0,0,.10)';m.pfadA([[px(300),.9],[px(1000),.9],[px(1000),1],[px(300),1]]).fuell('rgba(0,0,0,.13)');m.pfadA([[px(300),-.9],[px(1000),-.9],[px(1000),-1],[px(300),-1]]).fuell('rgba(0,0,0,.13)');
    for(const s of [1,-1]){
      m.fuge(runde(P([[385,655],[402,628],[424,597],[447,571],[470,557],[492,550.5],[513,550.5],[513,700],[505,715],[398,702],[382,697],[375,688],[374,674]]),.03),s);// Cockpittür
      m.fuge(runde(P([[513,551],[655,559],[668,572],[667,590],[661,702],[652,716],[513,716]]),.05),s);// Schiebetür
      m.pfad(Pr([[664,661],[850,676]]),s,false).strich('rgba(0,0,0,.42)',.026);m.pfad(Pr([[664,661],[850,676]]),s,false).strich('rgba(150,155,160,.6)',.008);
      m.fuge(Pr([[668,533],[668,560]]),s,false);m.fuge(Pr([[956,608],[942,609],[930,616],[880,682],[872,700],[869,730],[874,738],[905,743]]),s,false,.007);m.fuge(Pr([[956,608],[1060,616]]),s,false,.007);// Heckklappen
      m.fuge(runde(P([[695,672],[714,672],[714,702],[695,702]]),.02),s,true,.004);m.fuge(runde(P([[807,680],[847,680],[847,699],[807,697]]),.02),s,true,.004);m.fuge(runde(P([[675,598],[683,598],[683,615],[675,615]]),.015),s,true,.004);m.fuge(runde(P([[863,631],[871,631],[871,648],[863,648]]),.012),s,true,.004);
      m.punkte(Pr([[520,534],[660,537],[750,547],[850,563],[925,588]]),s,.07);m.punkte(Pr([[430,752],[560,765],[750,771],[870,768]]),s,.055);
      m.rechteck(px(918),py(714),.075,.085,s,'#0a7a3c');m.rechteck(px(918),py(714),.045,.014,s,'#fff');m.rechteck(px(918),py(714),.014,.045,s,'#fff');
      x.beginPath();{const [u,v]=m.px(px(865),s*K.aVon(px(865),py(657)));x.arc(u,v,.022*m.pm,0,7);}x.fillStyle='#9aa0a6';x.fill();
      for(const F of [TF,SF,F3,F4,HF])m.fenster(F,s,F===HF?.03:.034);m.fenster(KF,s,.022);m.pfadA(scheibe(s)).strich('#0a0b0d',.075);m.pfadA(scheibe(s)).loch();
      // Sonnenschutz oben in der Frontscheibe
      }});
  const lack=paintMat({map:tex,roughness:.27,metalness:.06});lack.alphaTest=.5;
  const haut=new THREE.Mesh(K.netz({nz:150,na:112,dicht:t=>t<.12?t*t/.12*.55+t*.45:t}),lack);haut.castShadow=true;body.add(haut);parts.body=body;
  const innen=new THREE.Mesh(K.netz({zA:px(292),zB:px(1050),nz:70,na:60,off:-.022}),new THREE.MeshStandardMaterial({map:tex,color:0x1b1d20,roughness:.9,side:THREE.BackSide,alphaTest:.5}));body.add(innen);
  const glas=new THREE.Mesh(K.netz({zA:px(281),zB:px(1048),nz:90,na:80,off:-.008}),GL());glas.renderOrder=2;body.add(glas);parts.heliGlas=glas;
  // Haube
  const hT=canvasTex(2048,1024,(x,W,H)=>{const m=Hb.maler(x,W,H);if(rega){x.fillStyle=rot;x.fillRect(0,0,W,H);m.pfadA([[px(812),-1],[px(1000),-1],[px(985),-.35],[px(975),0],[px(985),.35],[px(1000),1],[px(812),1],[px(826),0]]).fuell(weiss);m.pfadA([[px(985),-1],[px(1072),-1],[px(1072),1],[px(985),1],[px(975),0]]).fuell(rot);}
    else{grund(m,LV,'haube',[px(430),px(1072),py(620),.5]);if(!['facetten','raster','schwarz','voll','clean'].includes(LV.tpl)){x.fillStyle=LV.base||'#f3f5f8';x.fillRect(0,0,W,H);}}
    for(const s of [1,-1]){m.fuge(Pr([[804,459],[783,542]]),s,false);m.fuge(Pr([[921,474],[915,578]]),s,false);m.fuge(Pr([[636,472],[655,500],[655,533]]),s,false);
      for(let i=0;i<9;i++)m.pfad(Pr([[758+i*3,487],[758+i*3,517]]),s,false).strich('rgba(0,0,0,.5)',.007);
      for(const [a,b] of [[707,531],[770,536],[802,538],[891,566]]){m.rechteck(px(a),py(b),.085,.12,s,'rgba(0,0,0,.28)');m.rechteck(px(a),py(b+2),.05,.085,s,'#15171a');}
      m.punkte(Pr([[500,527],[660,531]]),s,.07);m.punkte(Pr([[922,478],[916,575]]),s,.05);}
    x.fillStyle='rgba(0,0,0,.5)';for(const s of [1,-1])m.pfadA([[px(545),s*.12],[px(600),s*.10],[px(600),s*.32],[px(550),s*.34]]).fuell('#111316');});
  const haube=new THREE.Mesh(Hb.netz({nz:88,na:64}),paintMat({map:hT,roughness:.27,metalness:.06}));haube.castShadow=true;body.add(haube);
  const mRot=paintMat({color:new THREE.Color(LV.tpl==='schwarz'?'#17181c':rega?rot:LV.tpl==='voll'||LV.tpl==='facetten'||LV.tpl==='raster'?LV.c1:LV.base),roughness:.27,metalness:.06}),mW=paintMat({color:new THREE.Color(weiss),roughness:.3}),dk=new THREE.MeshStandardMaterial({color:0x14161a,roughness:.55,metalness:.2}),alu=new THREE.MeshStandardMaterial({color:0x9aa0a6,roughness:.36,metalness:.75}),gum=new THREE.MeshStandardMaterial({color:0x0c0d0f,roughness:.85}),bronze=new THREE.MeshStandardMaterial({color:0x5c4637,roughness:.38,metalness:.85,side:THREE.DoubleSide}),heiss=new THREE.MeshStandardMaterial({color:0x050505,roughness:1});
  // Lufteinlässe vorne in der Haubenschulter
  for(const s of [1,-1]){const e=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),gum);e.scale.set(.15,.085,.10);e.position.set(s*.40,py(481),px(640));body.add(e);
    // Auspuff: Rohr schräg nach hinten aussen
    const g=new THREE.Group();g.position.set(s*.545,py(506),px(978));g.rotation.set(.10,s*.42,0);const o=new THREE.Mesh(new THREE.CylinderGeometry(.158,.15,.34,32,1,true).rotateX(Math.PI/2),bronze);g.add(o);const r=new THREE.Mesh(new THREE.TorusGeometry(.158,.010,8,36),bronze);r.position.z=.17;g.add(r);const i=new THREE.Mesh(new THREE.CircleGeometry(.15,28),heiss);i.position.z=-.03;g.add(i);body.add(g);}
  // Heckausleger
  const aT=canvasTex(2048,512,(x,W,H)=>{const m=A.maler(x,W,H);if(rega){x.fillStyle=rot;x.fillRect(0,0,W,H);}else if(['facetten','raster','schwarz','voll','clean'].includes(LV.tpl))grund(m,LV,'ausleger',LV.tpl==='schwarz'?[px(1040),px(1500),0,0]:[px(800),px(1200),0,0]);else{x.fillStyle=LV.base||'#f3f5f8';x.fillRect(0,0,W,H);m.pfadA([[px(1040),-1],[px(1505),-1],[px(1505),-.62],[px(1040),-.72]]).fuell(LV.c1);m.pfadA([[px(1040),1],[px(1505),1],[px(1505),.62],[px(1040),.72]]).fuell(LV.c1);}
    const fb=rega||['facetten','raster','voll','schwarz'].includes(LV.tpl)?'#fff':'#1a1d22';for(const s of [1,-1]){m.schrift('HB-ZRL',px(1262),py(580),.15,s,{farbe:LV.tpl==='schwarz'?'#a9adb3':fb});m.fuge(Pr([[1078,533],[1078,602]]),s,false);m.fuge(Pr([[1078,563],[1460,581]]),s,false,.005);m.punkte(Pr([[1078,559],[1450,577]]),s,.09);m.fuge(runde(P([[1178,576],[1204,577],[1204,581],[1178,580]]),.01),s,true,.004);m.fuge(Pr([[1467,556],[1478,570],[1480,600],[1474,632]]),s,false);}});
  const ausl=new THREE.Mesh(A.netz({nz:46,na:40}),paintMat({map:aT,roughness:.27,metalness:.06}));ausl.castShadow=true;body.add(ausl);
  // Fenestron mit Finne
  const cz=px(1612),cy=py(580),rh=.572,U=runde(P([[1450,556,0],[1467,555,.10],[1500,512,.06],[1532,474,.06],[1590,399],[1611,364,.05],[1662,364],[1745,372.5,.02],[1727,417],[1705,468,.16],[1706,503,.18],[1753,577,.12],[1753,611,.14],[1700,649,.25],[1662,674,.5],[1610,687,.6],[1555,679,.6],[1505,652,.5],[1478,632,.12],[1450,618,0]]),0);
  const D={dick:(z,y)=>{const r=Math.hypot(z-cz,y-cy),h=clamp((y-py(500))/(py(365)-py(500)),0,1),hi=clamp((z-cz)/1.0,0,1);return(.205-.055*clamp((r-.62)/.5,0,1))*(1-.62*h)*(1-.28*hi*(1-h));},kante:(a,z,y)=>{const h=y>py(505);return z>cz+.12?(h?.62:.34):h?.17:.22;}};
  const MA=mantel({cz,cy,rh,R:U,...D}),fT=canvasTex(1024,1024,(x,W,H)=>{const [z0,z1,y0,y1]=MA.box,ux=z=>(z-z0)/(z1-z0)*W,uy=y=>(1-(y-y0)/(y1-y0))*H,sx=W/(z1-z0),sy=H/(y1-y0),t=LV.tpl;x.fillStyle=t==='schwarz'?'#141519':rega||t==='voll'?rot:t==='clean'?weiss:LV.c1;x.fillRect(0,0,W,H);
    if(t==='schwarz'||t==='facetten'||t==='raster'){const pal=t==='schwarz'?['#17181c','#1c1e23','#0e0f11','#23262c']:[LV.c1,mix(LV.c1,'#ffffff',.14),mix(LV.c1,'#000000',.25),mix(LV.c1,'#ffffff',.28),LV.c2],T=.34;for(let i=-1;i<9;i++)for(let j=-1;j<11;j++)for(let k=0;k<2;k++){const o=(j%2)*T/2,a=[z0+i*T+o,y0+j*T],b=[a[0]+T,a[1]],c=[a[0]+T/2,a[1]+T],d=[a[0]+T*1.5,a[1]+T];x.fillStyle=pal[Math.floor(hsh(i*3+k+20,j*5+9)*pal.length)];x.beginPath();(k?[b,d,c]:[a,b,c]).forEach((p,q)=>q?x.lineTo(ux(p[0]),uy(p[1])):x.moveTo(ux(p[0]),uy(p[1])));x.fill();}}
    const cr=(z,y,s,c)=>{x.fillStyle=c;const b=s*.3125;x.fillRect(ux(z-b/2),uy(y+s/2),b*sx,s*sy);x.fillRect(ux(z-s/2),uy(y+b/2),s*sx,b*sy);};if(t!=='clean'||rega)cr(px(1668),py(418),.44,t==='schwarz'?'#c9ccd1':'#fff');else cr(px(1668),py(418),.44,'#d52b1e');
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.007*sx;x.beginPath();x.moveTo(ux(px(1600)),uy(py(374)));x.lineTo(ux(px(1748)),uy(py(378)));x.moveTo(ux(px(1530)),uy(py(474)));x.lineTo(ux(px(1704)),uy(py(476)));x.stroke();});
  const mF=paintMat({map:fT,roughness:.27,metalness:.06}),fe=new THREE.Mesh(MA.g,mF);fe.castShadow=true;body.add(fe);
  {const Sf=runde(P([[1500,640,0],[1546,724,.05],[1560,726.5,.05],[1673,708,.03],[1684,700,.03],[1696,652,0]]),0),sh=new THREE.Shape(Sf.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.022,bevelSize:.03,bevelOffset:-.03,bevelSegments:3});g.translate(0,0,-.025);g.rotateY(-Math.PI/2);const f=new THREE.Mesh(g,mRot);f.castShadow=true;body.add(f);}
  fenestron(body,parts,{cz,cy,rh,halb:.178,mD:rega?mRot:dk,mB:new THREE.MeshStandardMaterial({color:0x3b3f45,roughness:.42,metalness:.55,side:THREE.DoubleSide}),mF:rega?mRot:alu});
  // Höhenleitwerk: gerade Fläche, vorne am Ausleger
  {const g=blattGeo([-1.55,-.8,0,.8,1.55].map(r=>({r,c:.46,d:.12,tw:.03})),12);const h=new THREE.Mesh(g,mRot);h.position.set(0,py(591),px(1398)+.115);h.castShadow=true;body.add(h);for(const s of [1,-1])body.add(box(.012,.07,.47,mRot,s*1.55,py(591),px(1418)));}
  const pf=new THREE.Mesh(new THREE.SphereGeometry(.07,14,10),mRot);pf.scale.set(.8,.75,1.3);pf.position.set(0,py(630),px(1469));body.add(pf);
  // Kufen: zwei Bogenrohre, Kufenrohre mit aufgebogener Spitze, lange Trittstufe
  {const yk=py(838)+.047,xk=1.2,mL=rega?mRot:alu;for(const z of [px(545),px(775)]){const b=[];for(const s of [-1,1]){const L=[V(s*xk,yk,z),V(s*(xk-.015),yk+.16,z),V(s*1.10,yk+.36,z),V(s*.93,yk+.50,z),V(s*.72,yk+.545,z)];b.push(...(s<0?L:L.reverse()));}body.add(rohr(b,.046,mL,60,12));for(const s of [1,-1]){body.add(box(.10,.16,.14,dk,s*.70,yk+.54,z));body.add(zyl(.062,.062,.16,dk,s*xk,yk,z,'z',14));}}
    for(const s of [1,-1]){body.add(rohr([V(s*xk,yk+.40,px(448)),V(s*xk,yk+.24,px(466)),V(s*xk,yk+.075,px(488)),V(s*xk,yk,px(515)),V(s*xk,yk,px(640)),V(s*xk,yk,px(850)),V(s*xk,yk,px(985))],.045,dk,70,12));const e=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),dk);e.position.set(s*xk,yk+.40,px(448));body.add(e);body.add(box(.075,.018,2.6,alu,s*xk,yk-.043,px(735)));
      const st=box(.17,.028,px(824)-px(438),dk,s*1.06,py(768),(px(824)+px(438))/2);st.castShadow=true;body.add(st);for(const z of [470,600,740,805])body.add(box(.22,.03,.05,dk,s*.94,py(771),px(z)));}}
  // Rotor
  const mst=zyl(.085,.11,.34,alu,0,py(438),0);body.add(mst);body.add(zyl(.30,.34,.05,mRot,0,py(457),0,'y',30));body.add(zyl(.21,.21,.045,alu,0,py(441),0,'y',26));
  const ro=new THREE.Group();ro.position.set(0,py(415),0);kopf(ro,5,{lack:mRot,metall:alu,dunkel:dk,r:.66,haube:.31,hh:.14});
  const bT=canvasTex(1024,64,(x,W,H)=>{x.fillStyle='#2f3237';x.fillRect(0,0,W,H);x.fillStyle='#d89a1e';x.fillRect(W*.915,0,W*.06,H);x.fillStyle='#e7e7e4';x.fillRect(W*.62,0,W*.012,H);x.fillStyle='rgba(150,155,160,.75)';x.fillRect(W*.3,0,W*.7,H*.05);x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<16;i++)x.fillRect(W*(.16+i*.052),0,1.5,H);}),bM=new THREE.MeshStandardMaterial({map:bT,roughness:.42,metalness:.12,side:THREE.DoubleSide}),bG=blattGeo([{r:.60,c:.13,d:.42,tw:.16},{r:.86,c:.17,d:.30,tw:.16},{r:1.10,c:.30,d:.16,tw:.15},{r:1.35,c:.325,d:.12,tw:.145},{r:3.2,c:.325,d:.12,tw:.07},{r:4.85,c:.325,d:.115,tw:.0},{r:5.10,c:.30,d:.11,tw:-.01,v:.02},{r:5.28,c:.24,d:.10,tw:-.015,v:.065},{r:5.40,c:.13,d:.09,tw:-.02,v:.13}].map(s=>({...s,h:-.0075*s.r*s.r*.6})));
  const bl=new THREE.Group();for(let i=0;i<5;i++){const b=new THREE.Mesh(bG,bM),a=i/5*TAU;b.rotation.y=a;b.castShadow=true;bl.add(b);}ro.add(bl);const di=wischScheibe(.7,5.4,5);di.visible=false;di.position.y=.02;ro.add(di);body.add(ro);parts.rotor={g:ro,bl,disc:di,wisch:true};
  // Innenraum
  {const st=new THREE.MeshStandardMaterial({color:0x23262b,roughness:.85}),hell=new THREE.MeshStandardMaterial({color:0x6d7278,roughness:.8}),gurt=new THREE.MeshStandardMaterial({color:rega?0xb01822:0x3b3f46,roughness:.7});{const fl=new THREE.Mesh(K.platte(py(728),px(345),px(940)),st);fl.material=st.clone();fl.material.side=THREE.DoubleSide;body.add(fl);}
    for(const s of [1,-1]){const q=sitz(st,gurt);q.position.set(s*.38,py(698),px(470));body.add(q);const p=pilot(leut(new THREE.MeshStandardMaterial({color:rega?0xc21a22:0x2a2f38,roughness:.8})),leut(new THREE.MeshStandardMaterial({color:rega?0xf2f2ee:0x202329,roughness:.25})));p.position.set(s*.38,py(690),px(468));body.add(p);}
    const pn=box(1.12,.30,.16,st,0,py(655),px(352),.42);body.add(pn);body.add(box(1.16,.035,.34,st,0,py(633),px(350),.08));body.add(box(.24,.42,.62,st,0,py(700),px(398)));
    for(const [x,z] of [[-.52,560],[.52,560],[.52,690],[.0,690]]){const q=sitz(hell,gurt);q.position.set(x,py(700),px(z));if(z===560)q.rotation.y=Math.PI;body.add(q);}
    body.add(box(.5,.09,1.7,new THREE.MeshStandardMaterial({color:rega?0xe7a417:0x30343a,roughness:.7}),-.48,py(690),px(740)));body.add(box(.52,.3,1.72,st,-.48,py(712),px(740)));body.add(box(1.2,.95,.05,st,0,py(652),px(905)));}
  // Anbauten: Drahtschneider oben und unten, Pitotrohre, Wischer, Antennen, Griffe, Scheinwerfer, Winde
  {const sh=(Pp,m,d=.02)=>{const s=new THREE.Shape(P(Pp).map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);g.rotateY(-Math.PI/2);const b=new THREE.Mesh(g,m);body.add(b);return b;};
    sh([[434,473],[438,474],[470,498],[500,503],[498,512],[470,514]],mRot,.03);sh([[266,752],[270,751],[312,713],[332,706],[330,716],[300,731]],mRot,.03);body.add(rohr([V(0,py(733),px(302)),V(0,py(724),px(362))],.009,mRot,4,6));
    body.add(rohr([V(0,py(505),px(491)),V(0,py(463),px(494))],.007,alu,4,6));body.add(box(.02,.10,.12,mRot,0,py(493),px(521)));
    for(const s of [1,-1]){const w=rohr([V(s*.07,py(606)+.0,px(296)),V(s*.12,py(585)+.01,px(322)),V(s*.17,py(566)+.012,px(352))],.008,gum,10,6);body.add(w);body.add(rohr([V(s*.30,py(662),px(285)),V(s*.33,py(664),px(262))],.012,alu,4,8));
      for(const [z,y] of [[498,654],[652,650]]){const p=K.punkt(px(z),s*K.aVon(px(z),py(y)),.018);const h=box(.02,.028,.15,alu,p.x,p.y,p.z);body.add(h);}
      body.add(box(.018,.10,.05,alu,s*.05,py(618),px(1235)));}
    body.add(rohr([V(0,py(543),px(1212)),V(0,py(508),px(1196))],.006,alu,4,6));body.add(rohr([V(0,py(530),px(1722)),V(0,py(487),px(1746))],.006,dk,4,6));body.add(zyl(.028,.032,.07,dk,0,py(357),px(1653)));
    body.add(box(.10,.05,.22,mRot,0,py(616),px(1190)));for(const z of [640,820])body.add(box(.03,.16,.12,gum,0,py(785),px(z),.2));
    const sw=zyl(.115,.09,.16,dk,.34,py(782),px(500),'z',20);sw.rotation.x=.25;body.add(sw);const gl=new THREE.Mesh(new THREE.CircleGeometry(.1,20),new THREE.MeshStandardMaterial({color:0xfff6e0,emissive:0x887a60,emissiveIntensity:.35,roughness:.1}));gl.position.set(.34,py(785),px(500)-.085);gl.rotation.set(-.25,Math.PI,0);body.add(gl);
    for(const s of [1,-1]){const l=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),new THREE.MeshStandardMaterial({color:s<0?0xff2a20:0x25d060,emissive:s<0?0x661008:0x0a5020,roughness:.2}));l.position.set(s*1.56,py(590),px(1400));body.add(l);}
    if(rega||LV.tpl==='bauch'){// Rettungswinde links über der Schiebetür
      const y0=py(520),z0=px(640),hm=new THREE.MeshStandardMaterial({color:0x1b1d20,roughness:.45,metalness:.35});body.add(rohr([V(-.55,py(520),px(690)),V(-.95,py(512),px(676)),V(-1.12,py(515),px(655))],.035,mRot,16,10));body.add(rohr([V(-.60,py(548),px(612)),V(-.92,py(530),px(622)),V(-1.12,py(518),px(638))],.028,mRot,16,10));
      const t=zyl(.135,.135,.40,hm,-1.14,y0+.02,z0,'z',24);body.add(t);for(const k of [-.19,.19])body.add(zyl(.15,.15,.035,hm,-1.14,y0+.02,z0+k,'z',24));body.add(box(.16,.14,.18,hm,-1.14,y0+.02,z0-.29));body.add(zyl(.007,.007,.34,alu,-1.14,y0-.28,z0,'y',6));const hk=new THREE.Mesh(new THREE.TorusGeometry(.045,.012,8,16,Math.PI*1.5),alu);hk.position.set(-1.14,y0-.50,z0);body.add(hk);body.add(zyl(.028,.018,.09,gum,-1.14,y0-.42,z0));parts.winde=V(-1.14,y0-.16,z0);}}
  parts.gear.push({g:new THREE.Group(),fixed:true});
  parts.eye=V(-.4,.4,-1.73);
  parts.lights=navLights(body,[{p:[-1.58,py(590),px(1400)],c:[1,.05,.05],s:.6},{p:[1.58,py(590),px(1400)],c:[.05,1,.2],s:.6},{p:[0,py(560),px(1760)],c:[1,1,1],s:.6},{p:[0,py(345),px(1653)],c:[1,.1,.05],beacon:1,s:.8},{p:[0,py(792),px(860)],c:[1,.1,.05],beacon:1,s:.6},{p:[0,py(345),px(1650)],c:[0,0,0],strobe:1,s:1.1}]);
  parts.landing=V(.34,py(790),px(495));}
// ======================================================================= Edelweiss E-160 (Vorbild Airbus ACH160): VIP-Helikopter, Seitenriss nach Foto (95,6 Bildpunkte = 1 m)
export {zyl,box,rohr,fenestron,mantel,dreiecke,mix,hsh,GL};
const HB={rega:h145,e160};
export function baueHeli(id,C){(HB[id]||h145)(C);}
