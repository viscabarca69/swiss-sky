// 3D-Cockpit der Linienflugzeuge: Instrumente (PFD/ND auf Canvas), Panels, Scheibenrahmen
// Ausgelagert aus main.js. Gemeinsamer Zustand kommt über ctx (Getter).
import * as THREE from 'three';
import {AIRLINER} from './aircraft.js';
export function createCockpit(ctx){
function buildCockpit(model,P){const {hud,$}=ctx;
  const body=model.children[0],eye=model.userData.parts.eye,g=new THREE.Group();g.position.copy(eye);body.add(g);
  const small=P.cls==='small'||P.heli,jet=P.cls==='jet',cx=-eye.x,hw=small?(P.id==='titlis'?0.72:0.62):P.cls==='regional'?0.95:1.18;
  const AL=AIRLINER[P.id],boe=!!(AL&&AL.hump),big=!!(AL&&(AL.ws==='a350'||AL.deck2));
  const add=(geo,mat,x,y,z,rx,ry,rz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m;};
  const cvT=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{c,t};};
  const dark=new THREE.MeshStandardMaterial({color:0x17191c,roughness:0.85}),metal=new THREE.MeshStandardMaterial({color:0x9097a0,roughness:0.35,metalness:0.7});
  const pfd=new THREE.CanvasTexture(hud.pfdCanvas);pfd.colorSpace=THREE.SRGBColorSpace;
  const nd=new THREE.CanvasTexture($('mini'));nd.colorSpace=THREE.SRGBColorSpace;
  const E=cvT(256,256),SD=cvT(256,256),FCU=cvT(1024,128),MC=cvT(256,320),OV=cvT(512,512);
  const scrs=[],scrM=tex=>{const m=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});scrs.push(m);return m;};// Bildschirme (beim Kaltstart dunkel bis Avionik EIN)
  const lev=(x,y,z,len,col)=>{const piv=new THREE.Group();piv.position.set(x,y,z);g.add(piv);const r=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,len,8),metal);r.position.y=len/2;piv.add(r);
    const k=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.035,0.04),new THREE.MeshStandardMaterial({color:col,roughness:0.5}));k.position.y=len;piv.add(k);return piv;};
  const ne=jet&&['l340','l346','l380','l747','foehn'].includes(P.id)?4:jet?2:1;const thr=[];let flapL,gearL=null;const sticks=[];let u_pan=[];
  if(jet&&AL){
    // ---- Airliner-Cockpit nach Airbus-Vorbild (6 Bildschirme, FCU im Blendschutz, Mittelkonsole mit MCDU, Sidesticks, Overhead) – 747: Boeing-Grau und Steuerhörner
    const panC=boe?0x5d6165:0x4d5b69,panHex=boe?'#5d6165':'#4d5b69',bez=new THREE.MeshStandardMaterial({color:0x0d0e10,roughness:0.5});
    const pz=-0.98,tilt=-0.18,W=hw*2;
    // Paneloberflächen mit Schaltern, Drehknöpfen, Beschriftung und Schrauben (Canvas), nachts leicht hinterleuchtet
    const lbl=['LOUD SPKR','TERR ON ND','GPWS','CHRONO','ND','PFD','BRK FAN','A/SKID','CONSOLE','FLOOD','INTEG LT','ATC','XPDR','RAD ALT','ADIRS','FUEL','APU','ENG','HYD','ELEC','BLEED','COND','PRESS','DOOR'];
    const panTex=(w,h,draw)=>{const T=cvT(w,h),c=T.c.getContext('2d');c.fillStyle=panHex;c.fillRect(0,0,w,h);
      // leichte Struktur und Kanten
      for(let i=0;i<w*h/900;i++){c.fillStyle=`rgba(${Math.random()<0.5?'255,255,255':'0,0,0'},0.025)`;c.fillRect(Math.random()*w,Math.random()*h,2,2);}
      c.strokeStyle='rgba(255,255,255,0.13)';c.lineWidth=2;c.strokeRect(2,2,w-4,h-4);c.strokeStyle='rgba(0,0,0,0.35)';c.strokeRect(5,5,w-10,h-10);
      const scr=(x,y)=>{c.fillStyle='#2a2f35';c.beginPath();c.arc(x,y,3,0,7);c.fill();c.strokeStyle='rgba(255,255,255,0.25)';c.beginPath();c.moveTo(x-2,y);c.lineTo(x+2,y);c.stroke();};
      scr(12,12);scr(w-12,12);scr(12,h-12);scr(w-12,h-12);
      const knob=(x,y,r)=>{c.fillStyle='#16181b';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#2c3036';c.beginPath();c.arc(x-r*0.2,y-r*0.2,r*0.72,0,7);c.fill();c.strokeStyle='#e8e8e8';c.lineWidth=Math.max(1,r*0.18);c.beginPath();c.moveTo(x,y);c.lineTo(x,y-r*0.8);c.stroke();};
      const sw=(x,y,on,amb)=>{c.fillStyle='#1a1d21';c.fillRect(x-11,y-10,22,20);c.fillStyle=on?'rgba(255,255,255,0.85)':'rgba(255,255,255,0.1)';c.fillRect(x-8,y-7,16,4);if(amb){c.fillStyle='#ffb000';c.fillRect(x-8,y+2,16,4);}};
      const txt=(t,x,y,sz)=>{c.fillStyle='rgba(255,255,255,0.78)';c.font=`600 ${sz||10}px Arial`;c.textAlign='center';c.fillText(t,x,y);};
      draw(c,w,h,{knob,sw,txt,scr});const t=T.t;t.needsUpdate=true;return t;};
    const mainT=panTex(1024,256,(c,w,h,{knob,sw,txt})=>{for(let i=0;i<9;i++){const x=40+i*(w-80)/8;knob(x,h-36,11);txt(lbl[i],x,h-12,9);}
      for(let i=0;i<6;i++){sw(w*0.44+i*26,30,i%3===0,i===4);}txt('TERR · GPWS · BRK',w*0.5,62,9);
      c.strokeStyle='rgba(0,0,0,0.4)';c.lineWidth=3;for(const u of [0.32,0.68]){c.beginPath();c.moveTo(w*u,10);c.lineTo(w*u,h-10);c.stroke();}});
    const pedT=panTex(256,512,(c,w,h,{knob,sw,txt})=>{for(let r=0;r<5;r++)for(let k=0;k<3;k++)sw(50+k*78,40+r*50,(r+k)%2===0,r===2&&k===1);
      txt('ENG 1',78,330,12);txt('ENG 2',178,330,12);for(const x of [78,178]){c.fillStyle='#b0161c';c.beginPath();c.arc(x,370,18,0,7);c.fill();c.fillStyle='#16181b';c.fillRect(x-6,352,12,36);}
      knob(128,440,20);txt('MODE  IGN · START',128,480,11);});
    const sideT=panTex(256,512,(c,w,h,{knob,sw,txt})=>{for(let r=0;r<3;r++)sw(60+r*70,60,r===0,false);txt('OXY · MASK',w/2,100,11);knob(w/2,300,26);txt('STEERING',w/2,348,12);
      c.fillStyle='rgba(0,0,0,0.3)';c.fillRect(20,400,w-40,80);txt('CHART HOLDER',w/2,446,11);});
    const panM=new THREE.MeshStandardMaterial({color:0xffffff,map:mainT,roughness:0.72,emissive:0x8899aa,emissiveMap:mainT,emissiveIntensity:0}),
      pedM=new THREE.MeshStandardMaterial({color:0xffffff,map:pedT,roughness:0.72,emissive:0x8899aa,emissiveMap:pedT,emissiveIntensity:0}),
      sideM=new THREE.MeshStandardMaterial({color:0xffffff,map:sideT,roughness:0.72,emissive:0x8899aa,emissiveMap:sideT,emissiveIntensity:0}),
      plainM=new THREE.MeshStandardMaterial({color:panC,roughness:0.78,emissive:panC,emissiveIntensity:0});
    add(new THREE.BoxGeometry(W,0.56,0.06),panM,cx,-0.56,pz,tilt);// Hauptinstrumentenbrett
    // Blendschutz mit runder Vorderkante (Polster) statt Kante
    add(new THREE.CylinderGeometry(0.038,0.038,W,16),dark,cx,-0.245,pz+0.235,0,0,Math.PI/2);
    add(new THREE.BoxGeometry(W,0.08,0.3),dark,cx,-0.24,pz+0.08);// Blendschutz (matt schwarz)
    // FCU / MCP vorne am Blendschutz (zum Piloten geneigt)
    add(new THREE.PlaneGeometry(0.78,0.075),scrM(FCU.t),cx,-0.25,pz+0.235,-0.3);
    for(const sd of [-1,1]){add(new THREE.BoxGeometry(0.24,0.075,0.02),new THREE.MeshStandardMaterial({color:0x2a2d31,roughness:0.6}),cx+sd*(0.39+0.15),-0.25,pz+0.228,-0.3);
      for(let k=0;k<4;k++)add(new THREE.CylinderGeometry(0.011,0.011,0.018,10),metal,cx+sd*(0.39+0.06+k*0.05),-0.25,pz+0.245,Math.PI/2-0.3);}
    // sechs Anzeigen: PFD, ND | E/WD über SD | ND, PFD
    const dw=big?0.25:0.21,dh=big?0.21:0.205,dy=-0.465,ang=big?0.22:0;
    const du=(tex,x,y,ry)=>{const b=add(new THREE.BoxGeometry(dw+0.03,dh+0.03,0.02),bez,x,y,pz+0.04,tilt,ry||0);const m=add(new THREE.PlaneGeometry(dw,dh),scrM(tex),x,y,pz+0.052,tilt,ry||0);return m;};
    du(pfd,-0.13,dy,ang);du(nd,0.13,dy,ang*0.4);du(E.t,cx,dy+0.02);du(SD.t,cx,dy-0.23);du(nd,2*cx-0.13,dy,-ang*0.4);du(pfd,2*cx+0.13,dy,-ang);
    // Fahrwerkshebel und Autobrake neben der Mitte
    gearL=(()=>{const piv=new THREE.Group();piv.position.set(cx+dw*0.5+0.1,-0.62,pz+0.06);g.add(piv);const r=new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.01,0.09,8),metal);r.rotation.x=Math.PI/2;r.position.z=0.045;piv.add(r);
      const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.026,0.026,0.022,16),new THREE.MeshStandardMaterial({color:0xdddddd}));wh.rotation.z=Math.PI/2;wh.position.z=0.095;piv.add(wh);return piv;})();
    // Mittelkonsole: Schräge mit zwei MCDU, flacher Teil mit Schubhebeln, Klappen- und Bremshebel
    add(new THREE.BoxGeometry(0.56,0.32,0.36),plainM,cx,-0.84,pz+0.12,-0.55);
    add(new THREE.BoxGeometry(0.56,0.2,0.62),pedM,cx,-0.86,-0.42);
    // Bremsklappenhebel, Parkbremse, Trimmrad-Andeutung
    lev(cx-0.21,-0.76,-0.36,0.09,0x9a9a9a);add(new THREE.CylinderGeometry(0.028,0.028,0.02,16),new THREE.MeshStandardMaterial({color:0x222222,roughness:0.5}),cx+0.2,-0.755,-0.24,0,0,Math.PI/2);
    for(const sd of [-1,1])add(new THREE.CylinderGeometry(0.075,0.075,0.03,24),new THREE.MeshStandardMaterial({color:0x2a2d31,roughness:0.55}),cx+sd*0.3,-0.82,-0.52,0,0,Math.PI/2);
    for(const sd of [-1,1]){add(new THREE.BoxGeometry(0.2,0.25,0.02),bez,cx+sd*0.135,-0.78,pz+0.27,-0.55-Math.PI/2+Math.PI/2);
      add(new THREE.PlaneGeometry(0.15,0.12),scrM(MC.t),cx+sd*0.135,-0.735,pz+0.295,-0.55);}
    for(let i=0;i<ne;i++)thr.push(lev(cx+(i-(ne-1)/2)*0.055,-0.76,-0.5,0.17,0x2a2a2a));
    flapL=lev(cx+0.2,-0.76,-0.42,0.12,0xe2e2e2);lev(cx-0.2,-0.76,-0.5,0.1,0xd8d8d8);
    // Seitenkonsolen mit Sidestick (Airbus) bzw. Steuerhörner (747)
    for(const sx of [-0.43,2*cx+0.43]){add(new THREE.BoxGeometry(0.22,0.2,0.9),sideM,sx,-0.72,-0.5);
      // Armlehne und Bugradsteuerung (Tiller) vorne an der Seitenkonsole
      add(new THREE.BoxGeometry(0.1,0.04,0.32),new THREE.MeshStandardMaterial({color:0x2b2e33,roughness:0.9}),sx+(sx<cx?0.03:-0.03),-0.6,-0.32);
      if(!boe){const tl=add(new THREE.TorusGeometry(0.045,0.01,8,20),dark,sx+(sx<cx?0.04:-0.04),-0.6,-0.78,Math.PI/2);tl.scale.set(1,1,1);}}
    // Boden (Teppich) und Kniebrett: verdecken den Rumpf darunter (sonst nachts vom Landescheinwerfer hell angestrahlt)
    {const carpet=new THREE.MeshStandardMaterial({color:0x1f2226,roughness:1});add(new THREE.BoxGeometry(W+0.3,0.04,1.5),carpet,cx,-1.0,-0.45);
     add(new THREE.BoxGeometry(W,0.2,0.05),plainM,cx,-0.92,pz+0.06);}
    u_pan=[panM,pedM,sideM,plainM];
    if(boe){for(const x of [0,2*cx]){const st=new THREE.Group();st.position.set(x,-0.5,-0.62);g.add(st);const col=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.035,0.45,10),dark);col.position.y=-0.22;st.add(col);
        const yk=new THREE.Mesh(new THREE.TorusGeometry(0.14,0.016,8,28,Math.PI*1.15),dark);yk.rotation.z=Math.PI*0.92;yk.position.y=0.03;st.add(yk);sticks.push(st);}}
    else for(const x of [-0.4,2*cx+0.4]){const st=new THREE.Group();st.position.set(x,-0.6,-0.38);g.add(st);const s1=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.024,0.12,10),dark);s1.position.y=0.06;st.add(s1);
      const s2=new THREE.Mesh(new THREE.CapsuleGeometry(0.026,0.06,4,10),dark);s2.position.y=0.14;s2.rotation.x=-0.25;st.add(s2);sticks.push(st);}
    // Overhead-Panel (Blick nach oben)
    add(new THREE.BoxGeometry(0.9,0.04,0.9),panM,cx,0.42,-0.42,0.35);add(new THREE.PlaneGeometry(0.86,0.86),new THREE.MeshStandardMaterial({map:OV.t,roughness:0.7,emissive:0xffffff,emissiveMap:OV.t,emissiveIntensity:0.08}),cx,0.398,-0.42,Math.PI/2+0.35);
    {const c=OV.c.getContext('2d');c.fillStyle=boe?'#5d6165':'#4d5b69';c.fillRect(0,0,512,512);c.strokeStyle='rgba(255,255,255,0.18)';
     for(let r=0;r<6;r++)for(let k=0;k<5;k++){const x0=12+k*100,y0=12+r*84;c.strokeRect(x0,y0,90,74);for(let b=0;b<6;b++){const bx=x0+8+(b%3)*27,by=y0+10+Math.floor(b/3)*32;c.fillStyle='#1f2328';c.fillRect(bx,by,22,24);
       const on=((r*7+k*3+b)%5===0);c.fillStyle=on?'#ffffff':'rgba(255,255,255,0.12)';c.fillRect(bx+3,by+3,16,4);if((r+k+b)%11===0){c.fillStyle='#ffb000';c.fillRect(bx+3,by+15,16,4);}}}OV.t.needsUpdate=true;}
  }else{
    // ---- Kleinflugzeuge, Segler, Helikopter: Instrumentenbrett mit Glascockpit (G1000-Art), Reserve-Rundinstrumenten,
    //      Steuerhorn (Flugzeuge) bzw. Knüppel (Segler, Heli-Cyclic) – Segler ohne Bildschirmpaar, mit Fahrtmesser/Variometer/Höhenmesser
    const gl=!!P.glider,he=!!P.heli,fi=!!P.fighter,single=gl||Math.abs(cx)<0.05,tl=-0.16,pz=-0.8,PW=single?0.62:hw*2,X0=single?0:cx,pH=0.5,pY=-0.42;
    const onP=(h,d)=>[pY+h*Math.cos(tl)-d*Math.sin(tl),pz+h*Math.sin(tl)+d*Math.cos(tl)];
    const panHex2=he?'#3a3d42':'#2b2e33',panelM=new THREE.MeshStandardMaterial({color:panHex2,roughness:0.75}),frameM=new THREE.MeshStandardMaterial({color:0x22252a,roughness:0.6});
    const panT=(()=>{const T=cvT(1024,512),c=T.c.getContext('2d');c.fillStyle=panHex2;c.fillRect(0,0,1024,512);
      for(let i=0;i<5000;i++){c.fillStyle=`rgba(${Math.random()<0.5?'255,255,255':'0,0,0'},0.03)`;c.fillRect(Math.random()*1024,Math.random()*512,2,2);}
      c.strokeStyle='rgba(255,255,255,0.1)';c.lineWidth=3;c.strokeRect(4,4,1016,504);
      for(const [x,y] of [[14,14],[1010,14],[14,498],[1010,498],[512,14],[512,498]]){c.fillStyle='#17191c';c.beginPath();c.arc(x,y,4,0,7);c.fill();}
      const nm=fi?['BATT','GEN L','GEN R','APU','FUEL','NAV','STROBE','O2']:gl?['FUNK','FLARM','VARIO','LOGGER']:he?['BATT','GEN 1','GEN 2','FUEL','AVIONIK','NVG','LANDE-LT','SUCH-LT']:['MASTER','AVIONIK','BCN','LANDE','TAXI','NAV','STROBE','PITOT'];
      c.font='600 15px Arial';c.textAlign='center';
      nm.forEach((n,k)=>{const x=60+k*70,y=448;c.fillStyle='#111316';c.fillRect(x-15,y-28,30,34);c.fillStyle=k%3===1?'#41454b':'#dde1e6';c.fillRect(x-10,y-22,20,13);c.fillStyle='rgba(255,255,255,0.8)';c.fillText(n,x,y+28);});
      if(!gl)for(let k=0;k<9;k++){const x=650+k*38,y=446;c.fillStyle='#0e0f11';c.beginPath();c.arc(x,y,11,0,7);c.fill();c.fillStyle='#c9ccd0';c.beginPath();c.arc(x,y,5,0,7);c.fill();}
      c.fillStyle='rgba(255,255,255,0.5)';c.font='700 18px Arial';c.textAlign='left';c.fillText(P.name.toUpperCase(),26,42);T.t.needsUpdate=true;return T.t;})();
    const panM=new THREE.MeshStandardMaterial({color:0xffffff,map:panT,roughness:0.75,emissive:0x8899aa,emissiveMap:panT,emissiveIntensity:0});u_pan=[panM];
    add(new THREE.BoxGeometry(PW,pH,0.04),panM,X0,pY,pz,tl);
    // Blendschutz mit Polsterkante
    add(new THREE.BoxGeometry(PW+0.04,0.05,0.3),dark,X0,pY+pH/2+0.01,pz+0.12);
    add(new THREE.CylinderGeometry(0.03,0.03,PW+0.04,14),dark,X0,pY+pH/2+0.005,pz+0.27,0,0,Math.PI/2);
    // Bildschirme mit Rahmen (Softkeys unten, Drehknöpfe seitlich)
    const BZ=cvT(256,192);{const c=BZ.c.getContext('2d');c.fillStyle='#141518';c.fillRect(0,0,256,192);for(let k=0;k<12;k++){c.fillStyle='#24272b';c.fillRect(22+k*18.5,176,14,10);}
      for(const x of [10,246])for(const y of [30,96,160]){c.fillStyle='#08090a';c.beginPath();c.arc(x,y,8,0,7);c.fill();c.fillStyle='#2d3035';c.beginPath();c.arc(x,y,5,0,7);c.fill();}BZ.t.needsUpdate=true;}
    const bzM=new THREE.MeshStandardMaterial({color:0xffffff,map:BZ.t,roughness:0.5});
    const scr=(tex,w,h,x,hh)=>{const a=onP(hh,0.026);add(new THREE.PlaneGeometry(w*1.16,h*1.24),bzM,x,a[0],a[1],tl);const b=onP(hh,0.03);return add(new THREE.PlaneGeometry(w,h),scrM(tex),x,b[0],b[1],tl);};
    // Rundinstrumente (Canvas, ~20 Hz nachgeführt)
    const gg=[];const gauge=(kind,x,hh,d)=>{const T=cvT(192,192);const a=onP(hh,0.028);add(new THREE.CylinderGeometry(d/2+0.008,d/2+0.008,0.02,28),bez0,x,a[0],a[1],tl+Math.PI/2);
      const b=onP(hh,0.04);add(new THREE.CircleGeometry(d/2,32),new THREE.MeshBasicMaterial({map:T.t,toneMapped:false}),x,b[0],b[1],tl);gg.push({...T,kind});};
    const bez0=new THREE.MeshStandardMaterial({color:0x0b0c0e,roughness:0.45});
    if(gl){gauge('asi',-0.17,0.05,0.1);gauge('vario',0,0.06,0.115);gauge('alt',0.17,0.05,0.1);scr(nd,0.16,0.11,0,-0.12);
      const cp=add(new THREE.CylinderGeometry(0.035,0.04,0.05,16),bez0,0,pY+pH/2+0.06,pz+0.1);cp.rotation.x=0.2;}
    else if(he){scr(pfd,0.18,0.18,0,0.04);scr(nd,0.18,0.18,0.215,0.04);scr(E.t,0.14,0.14,cx+0.02,0.04);scr(nd,0.18,0.18,2*cx-0.215,0.04);scr(pfd,0.18,0.18,2*cx,0.04);
      gauge('att',cx+0.02,-0.13,0.075);}
    else if(fi){// F/L-18D: drei Bildschirme (links Triebwerke, Mitte PFD, rechts Karte) und Head-up-Display über dem Brett
      scr(E.t,0.15,0.15,-0.2,0.0);scr(pfd,0.2,0.2,0,0.03);scr(nd,0.15,0.15,0.2,0.0);
      const hud=add(new THREE.PlaneGeometry(0.2,0.17),new THREE.MeshBasicMaterial({color:0x7dffb0,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide}),0,pY+pH/2+0.13,pz+0.06,-0.35);hud.renderOrder=3;
      add(new THREE.BoxGeometry(0.22,0.05,0.12),dark,0,pY+pH/2+0.025,pz+0.06);
      // Cockpitwanne bis zur Haubenkante: sonst sieht man durch die (einseitige) Rumpfhaut den Boden
      {const R=0.52,yc=-0.36,z0=pz-0.02,z1=0.75,n=18,pos=[],idx=[],tm=new THREE.MeshStandardMaterial({color:0x2b2e33,roughness:0.85,side:THREE.DoubleSide});
        for(let i=0;i<=n;i++){const a=(-115+230*i/n)*Math.PI/180,x=Math.sin(a)*R,y=yc-Math.cos(a)*R;pos.push(x,y,z0,x,y,z1);if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i);}
        const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));tg.setIndex(idx);tg.computeVertexNormals();g.add(new THREE.Mesh(tg,tm));
        const fr=new THREE.Mesh(new THREE.CircleGeometry(R,24,Math.PI*1.18,Math.PI*0.64+Math.PI*0.0),tm);fr.position.set(0,yc,z0+0.01);g.add(fr);
        const fb=new THREE.Mesh(new THREE.PlaneGeometry(2*R,0.6),tm);fb.position.set(0,yc-0.25,z0+0.005);g.add(fb);}}
    else{const sw=P.id==='titlis'?0.27:0.25,sh=sw*0.76,mx=cx+Math.max(0.13,sw/2+0.025)+0.02;
      scr(pfd,sw,sh,0,0.04);scr(nd,sw,sh,mx,0.04);
      const gx=(sw/2+0.03+mx-sw/2-0.03)/2,gd=Math.min(0.085,(mx-sw-0.07)*0.95);
      if(gd>0.05){gauge('att',gx,0.1,gd);gauge('asi',gx,0.0,gd);gauge('alt',gx,-0.1,gd);}
      if(mx+sw/2+0.17<cx+hw)scr(E.t,0.13,0.13,mx+sw/2+0.1,0.04);}
    // Fensterpfosten (nicht beim Segler mit einteiliger Haube)
    if(fi){}/* Kampfjet: Rundumsicht-Haube, keine Pfosten */
    else if(!gl){const post=(x,top)=>{const m=add(new THREE.BoxGeometry(0.028,0.6,0.03),frameM,x,0.08,-0.92,-0.55,0,0);if(top)m.rotation.z=top;return m;};
      if(!small||P.id==='titlis'||he)post(cx,0);
      for(const s2 of [-1,1]){const pl=post(cx+s2*hw*0.98,-s2*0.42);pl.rotation.x=-0.45;add(new THREE.BoxGeometry(0.03,0.45,0.03),frameM,cx+s2*hw*1.1,0.05,0.05);}
      add(new THREE.BoxGeometry(hw*2.1,0.04,0.3),frameM,cx,0.38,-0.62);}
    else{for(const s2 of [-1,1])add(new THREE.BoxGeometry(0.04,0.06,1.4),frameM,s2*0.34,-0.2,-0.4);}
    // Motorhaube vor der Scheibe (einmotorige Propellerflugzeuge)
    if(!gl&&!he&&!fi&&ne===1){const ti=P.id==='titlis',h=add(new THREE.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xeef0f2,roughness:0.35,metalness:0.1}),cx,-0.48,ti?-2.7:-2.15);// hinteres Ende hinter dem Instrumentenbrett (nicht in der Kabine)
      h.scale.set(ti?0.58:0.5,ti?0.31:0.3,ti?1.75:1.25);}
    if(!gl&&!he&&!fi){add(new THREE.BoxGeometry(small?0.18:0.34,0.18,0.5),panelM,cx,-0.66,-0.5);
      for(let i=0;i<ne;i++)thr.push(lev(cx+(i-(ne-1)/2)*0.05,-0.57,-0.55,0.15,0x2a2a2a));
      flapL=lev(cx+(small?0.07:0.14),-0.57,-0.55,0.1,0xdedede);
      if(!P.fixedGear){const piv=new THREE.Group();const a=onP(-0.17,0.03);piv.position.set(cx+0.09,a[0],a[1]);g.add(piv);const r=new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.01,0.08,8),metal);r.position.y=0.04;piv.add(r);
        const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,0.018,16),new THREE.MeshStandardMaterial({color:0xdddddd}));wh.rotation.z=Math.PI/2;wh.position.y=0.085;piv.add(wh);gearL=piv;}
      // Steuerhorn: Säule aus dem Brett, Querholm mit zwei Griffen (Pilot und – bei Zweisitzern – Copilot)
      const yoke=x=>{const st=new THREE.Group();st.position.set(x,pY-0.04,pz+0.24);st.userData.z0=pz+0.24;g.add(st);
        const col=new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.016,0.3,10),metal);col.rotation.x=Math.PI/2;col.position.z=-0.15;st.add(col);
        st.add(new THREE.Mesh(new THREE.BoxGeometry(0.08,0.05,0.045),dark));const bar=new THREE.Mesh(new THREE.BoxGeometry(0.27,0.026,0.03),dark);bar.position.y=-0.012;st.add(bar);
        for(const sd of [-1,1]){const gr=new THREE.Mesh(new THREE.CapsuleGeometry(0.017,0.075,4,10),dark);gr.position.set(sd*0.135,0.03,0);gr.rotation.z=sd*0.12;st.add(gr);}sticks.push(st);};
      yoke(0);if(!single)yoke(2*cx);}
    else{// Knüppel (Segler) bzw. Cyclic (Heli), beim Heli zusätzlich der Collective links
      const st=new THREE.Group();st.position.set(0,-0.8,-0.36);st.userData.tilt=1;g.add(st);const r=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.016,0.42,8),dark);r.position.y=0.21;st.add(r);
      const gr=new THREE.Mesh(new THREE.CapsuleGeometry(0.02,0.07,4,10),dark);gr.position.y=0.45;st.add(gr);sticks.push(st);
      if(he){const c=lev(-0.27,-0.72,-0.25,0.32,0x2a2a2a);c.rotation.x=-1.0;thr.push(c);}
      if(fi){for(const x of [-0.3,-0.26])thr.push(lev(x,-0.62,-0.3,0.13,0x2a2a2a));/* zwei Schubhebel links */
        for(const sd of [-1,1])add(new THREE.BoxGeometry(0.12,0.08,0.7),panelM,sd*0.3,-0.68,-0.25);}}
    g.userData.gg=gg;
  }

  // Fahrwerksanzeige neben dem Hebel: drei Lämpchen (grün = unten verriegelt, rot = unterwegs, aus = eingefahren)
  const gLights=[];if(gearL&&!P.fixedGear){const gp=gearL.position;for(let i=0;i<3;i++){const m=new THREE.MeshBasicMaterial({color:0x111111,toneMapped:false});
    const b=new THREE.Mesh(new THREE.BoxGeometry(0.018,0.012,0.006),m);b.position.set(gp.x+(small?-0.05:-0.075)+(i===0?0:(i===1?-0.012:0.012)),gp.y+(i===0?0.05:0.032),gp.z+0.002);g.add(b);gLights.push(m);}}
  g.visible=false;g.userData={gLights,scr:scrs,gg:g.userData.gg||[],tex:pfd,nd,E,SD,FCU,MC,thr,flapL,gearL,sticks,jet:jet&&!!AL,boe,small,pan:u_pan};return g;
}
function updateCockpit(F){const {G,DEG,env}=ctx;const u=G.cockpit.userData;{const on=!F.cold||F.cold.av;if(u.scrOn!==on){u.scrOn=on;for(const m of u.scr)m.color.setHex(on?0xffffff:0x040506);}}u.tex.needsUpdate=true;u.nd.needsUpdate=true;
  if(u.pan&&u.pan.length){const n=env?env.night||0:0;for(const m of u.pan)m.emissiveIntensity=0.08+0.62*n;}/* nachts Flutlicht/Hinterleuchtung – vorher fast schwarz */
  for(const l of u.thr)l.rotation.x=-0.5+F.thr*1.0;if(u.flapL)u.flapL.rotation.x=0.2-F.flaps*0.25;if(u.gearL)u.gearL.rotation.x=F.gear?0.5:-0.5;if(u.gLights&&u.gLights.length){const c=F.gearPos>0.98?0x22ff55:F.gearPos<0.02?0x111111:0xff3322;if(u.gCol!==c){u.gCol=c;for(const m of u.gLights)m.color.setHex(c);}}
  for(const s of u.sticks){if((u.jet&&!u.boe)||s.userData.tilt)s.rotation.set(-F.elev*0.25,0,-F.ail*0.3);else{s.rotation.set(0,0,-F.ail*0.35);s.position.z=(s.userData.z0??(u.jet?-0.62:-0.72))+F.elev*0.06;}}
  if(u.gg.length&&(G.t*20|0)!==u.lastG){u.lastG=G.t*20|0;for(const q of u.gg)drawGauge(q,F,DEG);}
  if((G.t*6|0)===u.lastE)return;u.lastE=G.t*6|0;
  const P=F.P,ne=u.thr.length;
  {const c=u.E.c.getContext('2d'),W=256;c.fillStyle='#05080c';c.fillRect(0,0,W,W);c.font='bold 18px Inter,Arial';c.fillStyle='#7fe0ff';c.textAlign='left';
    c.fillText(P.prop?'TRIEBWERK':'N1 %',12,24);
    for(let i=0;i<ne;i++){const r=ne>2?24:34,x0=ne>2?36+i*61:70+i*116,y0=78,v=F.eng;c.strokeStyle='#cfd8e3';c.lineWidth=3;c.beginPath();c.arc(x0,y0,r,Math.PI*0.75,Math.PI*2.25);c.stroke();
      c.strokeStyle=v>0.95?'#ffcf3a':'#3ddc6a';c.lineWidth=4;c.beginPath();c.moveTo(x0,y0);const a=Math.PI*0.75+v*Math.PI*1.5;c.lineTo(x0+Math.cos(a)*r,y0+Math.sin(a)*r);c.stroke();
      c.fillStyle='#3ddc6a';c.font='bold 15px Inter,Arial';c.textAlign='center';c.fillText((v*100).toFixed(1),x0,y0+r+18);}
    c.textAlign='left';c.fillStyle='#cfd8e3';c.font='bold 16px Inter,Arial';c.fillText('KLAPPEN',12,170);c.fillStyle='#3ddc6a';c.fillText(String(P.flapNames[F.flaps]),110,170);
    c.fillStyle='#cfd8e3';c.fillText('FAHRWERK',12,196);c.fillStyle=F.gearPos>0.98?'#3ddc6a':F.gearPos<0.02?'#cfd8e3':'#ff5a4a';c.fillText(P.fixedGear?'FEST':F.gearPos>0.98?'DOWN':F.gearPos<0.02?'UP':'TRANSIT',110,196);
    c.fillStyle='#cfd8e3';c.fillText('SPOILER',12,222);c.fillStyle=F.spoiler?'#ffcf3a':'#3ddc6a';c.fillText(F.spoiler?'AUSGEF.':'EIN',110,222);
    if(F.vel.y<-12&&!F.onGround){c.fillStyle='#ff5a4a';c.fillText('SINK RATE',12,248);}u.E.t.needsUpdate=true;}
  if(!u.jet)return;
  {const c=u.SD.c.getContext('2d'),W=256;c.fillStyle='#05080c';c.fillRect(0,0,W,W);c.fillStyle='#7fe0ff';c.font='bold 17px Inter,Arial';c.textAlign='center';c.fillText('F/CTL · RÄDER',W/2,24);
    // Räder: drei grüne Dreiecke wenn ausgefahren
    for(const [x,y] of [[128,70],[70,120],[186,120]]){c.fillStyle=F.gearPos>0.98?'#3ddc6a':F.gearPos<0.02?'#2b3036':'#ff5a4a';c.beginPath();c.moveTo(x-16,y+12);c.lineTo(x+16,y+12);c.lineTo(x,y-12);c.closePath();c.fill();}
    const ed=Math.atan2(F.vel.y,Math.hypot(F.vel.x,F.vel.z))/DEG;c.fillStyle='#cfd8e3';c.font='bold 15px Inter,Arial';c.textAlign='left';
    c.fillText('GS '+Math.round(Math.hypot(F.vel.x,F.vel.z)*1.944)+' kt',14,176);c.fillText('FPA '+ed.toFixed(1)+'°',140,176);
    c.fillText('QUER '+Math.round((F.bank||0)/DEG)+'°',14,204);c.fillText('V/S '+Math.round(F.vel.y*196.85),140,204);
    const tt=new Date();c.fillStyle='#3ddc6a';c.fillText('UTC '+String(tt.getUTCHours()).padStart(2,'0')+':'+String(tt.getUTCMinutes()).padStart(2,'0'),14,240);u.SD.t.needsUpdate=true;}
  {const c=u.FCU.c.getContext('2d');c.fillStyle='#16181b';c.fillRect(0,0,1024,128);const ap=G.ap,e=new THREE.Euler().setFromQuaternion(F.q,'YXZ');
    const box=(x,lbl,val)=>{c.fillStyle='#050505';c.fillRect(x,40,170,70);c.fillStyle='#e8e8e8';c.font='bold 22px Inter,Arial';c.textAlign='center';c.fillText(lbl,x+85,30);c.fillStyle='#ff9a2e';c.font='bold 44px "Courier New",monospace';c.fillText(val,x+85,92);};
    box(20,'SPD',ap?String(Math.round(ap.spd*1.944)):'---');box(270,'HDG',ap?String(Math.round(ap.hdg)%360).padStart(3,'0'):'---');
    box(560,'ALT',ap?String(Math.round(ap.alt*3.281/100)*100):String(Math.round(F.pos.y*3.281/100)*100));box(820,'V/S',ap?'----':(F.vel.y*196.85>=0?'+':'')+String(Math.round(F.vel.y*196.85/100)*100).replace('-','−'));
    c.fillStyle=ap?'#3ddc6a':'#3a3f45';c.fillRect(470,50,60,40);c.fillStyle='#111';c.font='bold 20px Inter,Arial';c.fillText('AP',500,78);u.FCU.t.needsUpdate=true;}
  {const c=u.MC.c.getContext('2d');c.fillStyle='#05080c';c.fillRect(0,0,256,320);c.textAlign='left';c.font='bold 20px "Courier New",monospace';
    const nx=G.obj&&G.obj[G.oi];c.fillStyle='#ffffff';c.fillText(' F-PLN',8,26);c.fillStyle='#3ddc6a';
    if(nx){const d=Math.hypot(nx.x-F.pos.x,nx.z-F.pos.z)/1852;c.fillText((nx.name||(nx.ap&&nx.ap.name)||(nx.type==='ring'?'RING':nx.type.toUpperCase())).slice(0,14).toUpperCase(),8,62);c.fillStyle='#ffffff';c.fillText(d.toFixed(1)+' NM',8,92);}
    else{c.fillText('FREIER FLUG',8,62);}
    c.fillStyle='#7fe0ff';c.fillText('ALT '+Math.round(F.pos.y*3.281)+' FT',8,140);c.fillText('SPD '+Math.round(F.vel.length()*1.944)+' KT',8,170);
    c.fillStyle='#bfc6cf';for(let r=0;r<3;r++)for(let k=0;k<6;k++){c.fillRect(8+k*41,214+r*34,34,26);}u.MC.t.needsUpdate=true;}}
// Rundinstrumente: Fahrtmesser (kt), Höhenmesser (ft, zwei Zeiger), Variometer (m/s), künstlicher Horizont
const _e=new THREE.Euler();
function drawGauge(q,F,DEG){const c=q.c.getContext('2d'),W=192,C=96,R=86;c.clearRect(0,0,W,W);c.fillStyle='#121316';c.beginPath();c.arc(C,C,R+5,0,7);c.fill();
  const tick=(a,r0,r1,w,col)=>{c.strokeStyle=col||'#e8e8e8';c.lineWidth=w;c.beginPath();c.moveTo(C+Math.cos(a)*r0,C+Math.sin(a)*r0);c.lineTo(C+Math.cos(a)*r1,C+Math.sin(a)*r1);c.stroke();};
  const num=(t,a,r,sz)=>{c.fillStyle='#f2f2f2';c.font=`700 ${sz||17}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,C+Math.cos(a)*r,C+Math.sin(a)*r);};
  const needle=(a,len,w)=>{c.save();c.translate(C,C);c.rotate(a);c.fillStyle='#f5f5f5';c.beginPath();c.moveTo(-10,-w);c.lineTo(len,0);c.lineTo(-10,w);c.closePath();c.fill();c.restore();c.fillStyle='#2a2c30';c.beginPath();c.arc(C,C,7,0,7);c.fill();};
  const k=q.kind;
  if(k==='asi'){const mx=F.P.glider?160:F.P.vmax?Math.min(300,Math.ceil(F.P.vmax*1.944*1.1/20)*20):200,v=Math.min(mx,F.vel.length()*1.944),A=t=>-Math.PI/2+t*Math.PI*1.75;
    c.lineWidth=9;for(const [a0,a1,col] of [[0.25,0.7,'#2fb84f'],[0.7,0.88,'#e7c32c'],[0.88,0.9,'#d8342c']]){c.strokeStyle=col;c.beginPath();c.arc(C,C,R-9,A(a0),A(a1));c.stroke();}
    for(let s=0;s<=mx;s+=10){tick(A(s/mx),R-(s%20?8:14),R-1,s%20?1.5:3);if(s%40===0&&s>0)num(String(s),A(s/mx),R-30,15);}
    c.fillStyle='#bbb';c.font='700 12px Arial';c.textAlign='center';c.fillText('KNOTS',C,C+34);needle(A(v/mx),R-12,4);}
  else if(k==='alt'){const ft=Math.max(0,F.pos.y*3.281),A=t=>-Math.PI/2+t*Math.PI*2;for(let n=0;n<50;n++){tick(A(n/50),R-(n%5?6:13),R-1,n%5?1.3:3);}for(let n=0;n<10;n++)num(String(n),A(n/10),R-27,18);
    c.fillStyle='#bbb';c.font='700 11px Arial';c.textAlign='center';c.fillText('ALT FT',C,C+30);c.fillStyle='#e9e9e9';c.font='700 13px Arial';c.fillText(String(Math.round(ft)),C,C-28);
    needle(A((ft%10000)/10000),R-40,6);needle(A((ft%1000)/1000),R-14,3.5);}
  else if(k==='vario'){const v=Math.max(-5,Math.min(5,F.vel.y)),A=t=>Math.PI+t*Math.PI*0.85;for(let n=-5;n<=5;n++){tick(A(n/5),R-14,R-1,3);if(n)num(String(Math.abs(n)),A(n/5),R-28,15);}
    for(let n=-10;n<=10;n++)if(n%2)tick(A(n/10),R-7,R-1,1.4);c.fillStyle='#bbb';c.font='700 12px Arial';c.textAlign='center';c.fillText('m/s',C+22,C+30);
    c.fillStyle='#2fb84f';c.fillText('STEIGEN',C-8,C-36);needle(A(v/5),R-12,4);}
  else if(k==='att'){_e.setFromQuaternion(F.q,'YXZ');const pit=_e.x,bk=_e.z;c.save();c.beginPath();c.arc(C,C,R,0,7);c.clip();c.translate(C,C);c.rotate(bk);const off=pit/DEG*3.2;
    c.fillStyle='#3d7fd6';c.fillRect(-200,-400+off,400,400);c.fillStyle='#8c5a2c';c.fillRect(-200,off,400,400);c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(-200,off);c.lineTo(200,off);c.stroke();
    c.lineWidth=1.5;for(let d=-20;d<=20;d+=5){if(!d)continue;const y=off-d*3.2,w=d%10?14:26;c.beginPath();c.moveTo(-w,y);c.lineTo(w,y);c.stroke();}
    for(const a of [-60,-45,-30,-20,-10,0,10,20,30,45,60]){const r=a*DEG-Math.PI/2;c.lineWidth=a%30?1.5:3;c.beginPath();c.moveTo(Math.cos(r)*(R-14),Math.sin(r)*(R-14));c.lineTo(Math.cos(r)*(R-2),Math.sin(r)*(R-2));c.stroke();}
    c.restore();c.strokeStyle='#ffcf3a';c.lineWidth=5;c.beginPath();c.moveTo(C-44,C);c.lineTo(C-16,C);c.lineTo(C-8,C+8);c.moveTo(C+44,C);c.lineTo(C+16,C);c.lineTo(C+8,C+8);c.stroke();
    c.fillStyle='#ffcf3a';c.beginPath();c.moveTo(C,C-R+16);c.lineTo(C-7,C-R+28);c.lineTo(C+7,C-R+28);c.fill();}
  c.strokeStyle='rgba(255,255,255,0.08)';c.lineWidth=3;c.beginPath();c.arc(C,C,R+2,0,7);c.stroke();q.t.needsUpdate=true;}
return {buildCockpit,updateCockpit};}
