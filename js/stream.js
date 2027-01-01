// Luftbilder für die ganze Schweiz, live von swisstopo (SWISSIMAGE, WMTS in Web-Mercator).
// Vier mitwandernde Texturringe um die Kamera (0,5 / 2 / 8 / 32 m pro Pixel). Jede Ebene ist «toroidal»:
// eine Weltposition hat immer dieselbe Stelle in der Textur (uv = fract(x / Ausdehnung)). Wandert das Fenster,
// werden nur die neu sichtbaren Streifen geleert und mit Kacheln gefüllt – Teil-Uploads statt ganzer Texturen.
// Ohne Internet oder wenn der Server gesperrt ist (Artefakt), bleibt der generierte Boden.
import * as THREE from 'three';
import {GEO,BORDER} from './worldgen.js';
import {LOWMEM,FB} from './device.js';
import {crownTile} from './wald.js';
import {luftKachel,blockVon,fein} from './luft.js';
const URL=(z,x,y)=>`https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/${z}/${x}/${y}.jpeg`;
// Frankreich (Basel-Mulhouse, Genf, Jura): IGN BD ORTHO über die Géoplateforme (Licence Ouverte Etalab 2.0), gleiche Web-Mercator-Kacheln
const URL_FR=(z,x,y)=>`https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX=${z}&TILEROW=${y}&TILECOL=${x}&FORMAT=image/jpeg`;
function inCH(x,z){let c=false;for(const r of BORDER){for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const xi=r[i],zi=r[i+1],xj=r[j],zj=r[j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}}return c;}
// grob: westlich des Rheins (Elsass), Jura-Seite und Savoyen/Ain bis zur italienischen Grenze
function inFR(lat,lon){if(lat>=47.45){const rh=lat<47.6?7.585:lat<47.8?7.515:lat<48.1?7.555:7.555+(lat-48.1)*0.48;return lon<rh-0.01;}return lon<6.95&&!(lat<45.93&&lon>6.78);}
// Kacheln, durch die die Landesgrenze läuft: Raster 1 km mit allen Zellen, die ein Grenzstück berührt
const BCELL=1000,BGRID=new Set();for(const r of BORDER)for(let i=0;i<r.length;i+=2){const j=(i+2)%r.length,ax=r[i],az=r[i+1],bx=r[j],bz=r[j+1],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/250));
  for(let k=0;k<=n;k++)BGRID.add(Math.floor((ax+(bx-ax)*k/n)/BCELL)+','+Math.floor((az+(bz-az)*k/n)/BCELL));}
function crossesBorder(x0,z0,x1,z1){const a=Math.floor(Math.min(x0,x1)/BCELL),b=Math.floor(Math.max(x0,x1)/BCELL),c=Math.floor(Math.min(z0,z1)/BCELL),d=Math.floor(Math.max(z0,z1)/BCELL);
  for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)if(BGRID.has(i+','+j))return true;return false;}
// Grenzkachel zusammensetzen: Frankreich-Teil aus dem IGN-Bild, Schweizer Teil aus SWISSIMAGE (sonst zeigt swisstopo jenseits der Grenze ein grelles Fremdbild)
function compose(bfr,bch,t,w,h,rand){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});/* im Hauptspeicher: crownTile liest das Bild gleich danach – von der Grafikkarte zurückzuholen, hielt das Spiel 200–300 ms an */
  if(bfr)x.drawImage(bfr,0,0,w,h);if(bch){if(bfr||rand){x.save();x.beginPath();const sx=w/(t.x1-t.x0),sz=h/(t.z1-t.z0);
      /* 17.28 (Ruckler in Genf, bis 300 ms je Kachel): von der ganzen Landesgrenze braucht es nur das Stück an der Kachel. Punkte, die mit ihren Nachbarn auf derselben Aussenseite liegen, fallen weg – das Innere bleibt gleich */
      for(const r of BORDER){const n=r.length,cd=i=>{const X=(r[i]-t.x0)*sx,Z=(r[i+1]-t.z0)*sz;return(X<-8?1:0)|(X>w+8?2:0)|(Z<-8?4:0)|(Z>h+8?8:0);};let a=0,b=cd(0),z=0;for(let i=0;i<n;i+=2){const c=cd((i+2)%n);/* 17.36: a = gemeinsame Aussenseiten seit dem letzten behaltenen Punkt – vorher fielen auch Eckpunkte weg, und die Fläche kippte (Grenzkacheln am Rhein und am Genfersee) */if(a&b&c)a&=b;else{const X=(r[i]-t.x0)*sx,Z=(r[i+1]-t.z0)*sz;if(z++)x.lineTo(X,Z);else x.moveTo(X,Z);a=b;}b=c;}if(z)x.closePath();}x.clip('evenodd');}
    x.drawImage(bch,0,0,w,h);if(bfr||rand)x.restore();}
  bfr&&bfr.close&&bfr.close();bch&&bch.close&&bch.close();return c;}
const blank=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1);blank.needsUpdate=true;
// Uniforms für den Geländeshader: Texturen + je Ebene (Mitte x, Mitte z, Ausdehnung, an)
export const STU={stT0:{value:blank},stT1:{value:blank},stT2:{value:blank},stT3:{value:blank},stL:{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,1,0))},stP:{value:0}/* 17.36: 1 = mitgelieferte, gröbere Bilder statt swisstopo live */};
export const STREAM_GLSL=`uniform sampler2D stT0,stT1,stT2,stT3;uniform vec4 stL[4];uniform float stP;float orPk=0.0;vec2 orW=vec2(0.0);
vec4 stLvl(sampler2D T,vec4 L,vec2 wp){if(L.w<0.01)return vec4(0.0);vec2 d=abs(wp-L.xy);float h=L.z*0.5,ed=min(h-d.x,h-d.y);if(ed<=0.0)return vec4(0.0);
 vec2 u=wp/L.z;vec4 c=textureGrad(T,fract(u),dFdx(u),dFdy(u));c.a*=smoothstep(0.0,L.z*0.07,ed)*L.w;return c;}
// Luftbild aus dem Stream: grobe Ebene zuerst, feinere darüber (wo geladen)
// 15.42 (Punkt 11): feinste Ebene zuerst, Schluss sobald sie deckt – vorher las jeder Bildpunkt alle vier Bilder (je bis 8 Proben)
vec4 streamAt(vec2 wp){vec4 c=stLvl(stT0,stL[0],wp);if(c.a>0.996)return c;vec4 r=vec4(c.rgb*c.a,c.a);float w=1.0-c.a;
 c=stLvl(stT1,stL[1],wp);r.rgb+=c.rgb*c.a*w;w*=1.0-c.a;r.a=max(r.a,c.a);if(c.a<0.996){
 c=stLvl(stT2,stL[2],wp);r.rgb+=c.rgb*c.a*w;w*=1.0-c.a;r.a=max(r.a,c.a);if(c.a<0.996){
 c=stLvl(stT3,stL[3],wp);r.rgb+=c.rgb*w;r.a=max(r.a,c.a);}}return r;}
// 17.36: mitgelieferte Bilder (6,5–13 m je Bildpunkt) weichgezeichnet – daraus schärft world3d.js den Boden in der Nähe nach
vec4 stWeich(vec2 wp){vec2 d=abs(wp-stL[1].xy);if(stL[1].w>0.99&&max(d.x,d.y)<stL[1].z*0.46){vec4 c=textureLod(stT1,fract(wp/stL[1].z),2.6);if(c.a>0.98)return c;}
 d=abs(wp-stL[2].xy);if(stL[2].w>0.99&&max(d.x,d.y)<stL[2].z*0.46){vec4 c=textureLod(stT2,fract(wp/stL[2].z),2.2);if(c.a>0.98)return c;}return vec4(0.0);}`;
// Spiel (x,z) <-> Länge/Breite <-> Web-Mercator-Kachel
const lonOf=x=>GEO.lon0+x/GEO.kx,latOf=z=>GEO.lat0-z/GEO.kz;
const tx=(lon,n)=>(lon+180)/360*n,ty=(lat,n)=>{const r=lat*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n;};
const lonT=(x,n)=>x/n*360-180,latT=(y,n)=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI;
export function initStream(renderer,opt={}){
  const S=LOWMEM?1024:2048,aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy()),st0={};
  const mkTex=n=>{/* FramebufferTexture: Speicher nur auf der Grafikkarte anlegen (leer), kein Hochladen von 16–64 MB Nullen */const tex=new THREE.FramebufferTexture(n,n);tex.format=THREE.RGBAFormat;tex.type=THREE.UnsignedByteType;tex.colorSpace=THREE.SRGBColorSpace;tex.flipY=false;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=aniso;tex.needsUpdate=true;return tex;};
  // Ausdehnung (m) und Zoomstufe je Ebene; Zoom so, dass eine Kachel etwas feiner ist als die Ebene
  const LV=[[1024,18,1500],[4096,16,7000],[16384,14,1e9],[65536,12,1e9]].map(([E,z,maxAgl],i)=>{const zz=LOWMEM?z-1:z;
    return{i,E,S,z:zz,maxAgl,tex:mkTex(S),c:null,tiles:new Map(),on:false,w:0};});
  // 15.41 (Punkte 28/29): Über Zofingen und den Stadtzentren reicht die feinste Ebene (0,5 m je Bildpunkt) doppelt so weit: 2 × 2 km statt 1 × 1 km, Textur 4096².
  // Vorher war schon ab 500 m Entfernung nur noch das Bild mit 2 m je Punkt zu sehen. Nur auf Geräten mit genug Grafikspeicher und nicht im Sparmodus.
  const canFine=!LOWMEM&&renderer.capabilities.maxTextureSize>=8192&&!!opt.focus,L0=LV[0];L0.fine=false;st0.canFine=canFine;
  function focusTick(cx,cz,agl){if(!canFine||st.pack)return;const f=agl<(L0.fine?1500:1200)&&!(opt.eco&&opt.eco())&&opt.focus(cx,cz,L0.fine?800:0);
    if(f===L0.fine){L0.swap=false;return;}L0.swap=true;L0.on=false;// ausblenden, dann tauschen
    if(L0.w>0)return;const E=f?2048:1024,n=f?4096:S,old=L0.tex;L0.gen=(L0.gen||0)+1;L0.tex=mkTex(n);L0.S=n;L0.E=E;L0.fine=f;L0.swap=false;L0.init=false;L0.c=null;L0.N=null;L0.tiles.clear();L0.dirty=L0.urgent=false;
    if(L0.fb){gl.deleteFramebuffer(L0.fb);L0.fb=null;L0.fbTex=null;}STU.stT0.value=L0.tex;old.dispose();}
  const st={ok:0,fail:0,dead:false,inflight:0,queue:[],frBad:new Set(),enabled:opt.enabled!==false,onDead:opt.onDead||null,loaded:0,bytes:0};st.info=st0;
  const MAXQ=LOWMEM?4:8,px=(L,v)=>v/L.E*L.S;// Meter -> Texel
  // Ruckeln vermeiden: Leeren direkt auf der Grafikkarte (Framebuffer + Scissor statt Nullen hochladen),
  // Kacheln im Hintergrund dekodieren und auf Texelgrösse skalieren (createImageBitmap), danach je Bild nur wenige kleine Uploads
  const gl=renderer.getContext();
  function ready(L){if(L.init)return;renderer.initTexture(L.tex);L.tex.generateMipmaps=false;L.init=true;}
  function mips(L){if(!L.dirty&&!L.urgent)return;L.dirty=false;L.urgent=false;const p=renderer.properties.get(L.tex);if(!p.__webglTexture)return;
    renderer.state.bindTexture(gl.TEXTURE_2D,p.__webglTexture);gl.generateMipmap(gl.TEXTURE_2D);renderer.state.unbindTexture();}
  // Rechteck in Texeln (X0,Z0, Breite w, Höhe h) in bis zu vier Stücke am Texturrand teilen: [Ziel x, Ziel z, Versatz x, Versatz z, Breite, Höhe]
  function pieces(X0,Z0,w,h,S){if(w<1||h<1)return[];const mx=((X0%S)+S)%S,mz=((Z0%S)+S)%S;
    const xs=mx+w>S?[[mx,0,S-mx],[0,S-mx,w-(S-mx)]]:[[mx,0,w]],zs=mz+h>S?[[mz,0,S-mz],[0,S-mz,h-(S-mz)]]:[[mz,0,h]],out=[];
    for(const [dx,ox,ww] of xs)for(const [dz,oz,hh] of zs)if(ww>=1&&hh>=1)out.push([dx,dz,ox,oz,ww,hh]);return out;}
  let stateDirty=false;
  function fbOf(L){const p=renderer.properties.get(L.tex);if(!p.__webglTexture)return false;
    if(!L.fb||L.fbTex!==p.__webglTexture){L.fb=gl.createFramebuffer();L.fbTex=p.__webglTexture;gl.bindFramebuffer(gl.FRAMEBUFFER,L.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,L.fbTex,0);L.fbOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;}
    else gl.bindFramebuffer(gl.FRAMEBUFFER,L.fb);return L.fbOK;}
  function clear(L,x0,z0,x1,z1){ready(L);L.dirty=true;const X0=Math.round(px(L,x0)),Z0=Math.round(px(L,z0)),P=pieces(X0,Z0,Math.round(px(L,x1))-X0,Math.round(px(L,z1))-Z0,L.S);if(!P.length)return;
    stateDirty=true;
    if(fbOf(L)){gl.disable(gl.DITHER);gl.enable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.clearColor(0,0,0,0);
      for(const [dx,dz,,,ww,hh] of P){gl.scissor(dx,dz,ww,hh);gl.clear(gl.COLOR_BUFFER_BIT);}
      gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return;}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);// Rückfall: Nullen hochladen
    for(const [dx,dz,,,ww,hh] of P){const t=new THREE.DataTexture(new Uint8Array(ww*hh*4),ww,hh,THREE.RGBAFormat);renderer.copyTextureToTexture(new THREE.Vector2(dx,dz),t,L.tex);}}
  // fertig skalierte Kachel (Bitmap = ganze Kachel in Texeln ab X0,Z0) hochladen – nur der Teil im aktuellen Fenster
  function upload(u){const {L,t,bm,X0,Z0}=u,w=bm.width,h=bm.height,[N0,N1,N2,N3]=L.N;
    const a0=Math.max(X0,Math.round(px(L,N0))),a1=Math.min(X0+w,Math.round(px(L,N2))),b0=Math.max(Z0,Math.round(px(L,N1))),b1=Math.min(Z0+h,Math.round(px(L,N3)));
    if(a1<=a0||b1<=b0)return;ready(L);const p=renderer.properties.get(L.tex);if(!p.__webglTexture)return;
    renderer.state.bindTexture(gl.TEXTURE_2D,p.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);
    for(const [dx,dz,ox,oz,ww,hh] of pieces(a0,b0,a1-a0,b1-b0,L.S)){gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,a0-X0+ox);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,b0-Z0+oz);
      gl.texSubImage2D(gl.TEXTURE_2D,0,dx,dz,ww,hh,gl.RGBA,gl.UNSIGNED_BYTE,bm);}
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);renderer.state.unbindTexture();L.dirty=true;}
  // Fenster um die Kamera (auf ein Viertel der Ausdehnung gerastert); neu sichtbare Streifen leeren
  function recenter(L,cx,cz){const g=L.E/4,nx=Math.round(cx/g)*g,nz=Math.round(cz/g)*g;if(L.c&&L.c[0]===nx&&L.c[1]===nz)return false;const h=L.E/2;
    const N=[nx-h,nz-h,nx+h,nz+h];
    if(!L.c||Math.abs(L.c[0]-nx)>=L.E||Math.abs(L.c[1]-nz)>=L.E){if(L.i===3)st.neu=performance.now();clear(L,N[0],N[1],N[2],N[3]);L.tiles.clear();}
    else{const O=[L.c[0]-h,L.c[1]-h,L.c[0]+h,L.c[1]+h];
      // Streifen: Teil des neuen Fensters ausserhalb des alten
      if(N[0]<O[0])clear(L,N[0],N[1],O[0],N[3]);if(N[2]>O[2])clear(L,O[2],N[1],N[2],N[3]);
      const xa=Math.max(N[0],O[0]),xb=Math.min(N[2],O[2]);if(xb>xa){if(N[1]<O[1])clear(L,xa,N[1],xb,O[1]);if(N[3]>O[3])clear(L,xa,O[3],xb,N[3]);}
      // Kacheln, die in die geleerten Streifen reichen, neu zeichnen
      for(const [k,t] of L.tiles){const inO=t.x0>=O[0]&&t.x1<=O[2]&&t.z0>=O[1]&&t.z1<=O[3];if(!inO)L.tiles.delete(k);}}
    L.c=[nx,nz];L.N=N;L.urgent=true;return true;}
  function want(L,cx,cz){const n=2**L.z,[x0,z0,x1,z1]=L.N;const a=Math.floor(tx(lonOf(x0),n)),b=Math.floor(tx(lonOf(x1),n)),c=Math.floor(ty(latOf(z0),n)),d=Math.floor(ty(latOf(z1),n));
    const list=[],pk=st.pack;for(let X=a;X<=b;X++)for(let Y=c;Y<=d;Y++){const k=X+'_'+Y;if(L.tiles.has(k))continue;
      const wx0=(lonT(X,n)-GEO.lon0)*GEO.kx,wx1=(lonT(X+1,n)-GEO.lon0)*GEO.kx,wz0=-(latT(Y,n)-GEO.lat0)*GEO.kz,wz1=-(latT(Y+1,n)-GEO.lat0)*GEO.kz;
      // Quelle: ganz in Frankreich → IGN; Grenze läuft durch und ein Teil liegt in Frankreich → beide, zusammengesetzt; sonst SWISSIMAGE
      let fr=false,mix=false;if(pk){const sk=L.z+'_'+k;let q=SRC.get(sk);if(q===undefined){q=crossesBorder(wx0,wz0,wx1,wz1)?2:inCH((wx0+wx1)/2,(wz0+wz1)/2)?0:3;if(SRC.size>20000)SRC.clear();SRC.set(sk,q);}if(q===3)continue;/* ganz im Ausland: keine Bilder */mix=q===2;list.push({L,k,X,Y,fr,mix,x0:wx0,x1:wx1,z0:wz0,z1:wz1,d:Math.hypot((wx0+wx1)/2-cx,(wz0+wz1)/2-cz)});continue;}const sk=L.z+'_'+k,sv=st.frDead||st.frBad.has(sk)?0:SRC.get(sk);if(sv!==undefined){fr=sv===1;mix=sv===2;}else if(BORDER.length&&!st.frDead&&!st.frBad.has(sk)){const Q=[[wx0,wz0],[wx1,wz0],[wx0,wz1],[wx1,wz1],[(wx0+wx1)/2,(wz0+wz1)/2]],ch=Q.map(([qx,qz])=>inCH(qx,qz)),f=Q.map(([qx,qz])=>inFR(latOf(qz),lonOf(qx)));
        const cross=crossesBorder(wx0,wz0,wx1,wz1);
        if(!cross&&ch.every(v=>!v)&&f.slice(0,4).every(v=>v))fr=true;
        else if(cross&&Q.some((_,i)=>!ch[i]&&f[i]))mix=true;if(SRC.size>20000)SRC.clear();SRC.set(sk,fr?1:mix?2:0);}
      list.push({L,k,X,Y,fr,mix,x0:wx0,x1:wx1,z0:wz0,z1:wz1,d:Math.hypot((wx0+wx1)/2-cx,(wz0+wz1)/2-cz)});}
    return list;}
  // 17.36 (222): swisstopo nicht erreichbar (im Artifact gesperrt, Offline-Datei ohne Internet) → mitgelieferte Bilder. Die 0,5-m-Ebene entfällt, die zweite zeigt dafür 8 × 8 km mit 6,5 m je Bildpunkt
  function paket(){st.pack=true;SRC.clear();st.fail=0;st.ok=0;st.queue.length=0;UP.length=0;STU.stP.value=1;const L1=LV[1];L1.E=8192;L1.z=14;L1.maxAgl=1e9;if(LOWMEM)LV[2].z=13;
    for(const L of LV){L.gen=(L.gen||0)+1;L.tiles.clear();L.c=null;L.N=null;L.w=0;L.on=false;STU.stL.value[L.i].w=0;}}
  const SRC=new Map();// Quelle je Kachel (0 swisstopo, 1 IGN, 2 beide) – die Grenzprüfung ist teuer
  const UP=[];// fertig dekodierte Kacheln, warten auf den Upload
  function pump(){if(LOWMEM&&st.pack&&performance.now()-(st.neu||0)<9000)return;/* am Handy erst nach dem Losfliegen: dann ist die Speicherspitze vorbei */while(!st.dead&&st.inflight<MAXQ&&st.queue.length){let t=st.queue[0],q=0;if(st.pack){/* Kacheln aus demselben Block hintereinander: sonst würde derselbe Block mehrmals ausgepackt */q=st.queue.findIndex(u=>(u.b??(u.b=blockVon(u.L.z,u.X,u.Y)))===st.blk);if(q<0)q=0;t=st.queue[q];st.blk=t.b;}st.queue.splice(q,1);const L=t.L;if(L.tiles.has(t.k)||!L.on)continue;L.tiles.set(t.k,{...t,pending:true});st.inflight++;const g=L.gen||0;
      const X0=Math.round(px(L,t.x0)),Z0=Math.round(px(L,t.z0)),w=Math.max(1,Math.round(px(L,t.x1))-X0),h=Math.max(1,Math.round(px(L,t.z1))-Z0);
      if(st.pack){luftKachel(L.z,t.X,t.Y,w,h).then(bm=>{if(!bm){if(g===(L.gen||0)&&L.tiles.has(t.k))L.tiles.set(t.k,t);return;}st.ok++;st.loaded++;UP.push({L,t,bm:t.mix?compose(null,bm,t,w,h,true):bm,X0,Z0,w,h,g});})
        .catch(()=>{if(g===(L.gen||0))L.tiles.delete(t.k);st.fail++;if(st.ok===0&&st.fail>=6){st.dead=true;st.queue.length=0;STU.stP.value=0;LV.forEach(l=>{l.on=false;STU.stL.value[l.i].w=0;});if(st.onDead)st.onDead();}}).finally(()=>{st.inflight--;});continue;}
      const get=u=>fetch(u,{mode:'cors'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.blob();})
        .then(b=>{st.bytes+=b.size;return createImageBitmap(b,{resizeWidth:w,resizeHeight:h,resizeQuality:'medium'}).catch(()=>createImageBitmap(b));});
      const fail=()=>{if(st.pack)return;/* Nachzügler nach dem Wechsel auf die mitgelieferten Bilder */if(g===(L.gen||0))L.tiles.delete(t.k);st.fail++;if(st.ok===0&&st.fail>=6&&!st.dead){if(!st.pack){paket();return;}st.dead=true;st.queue.length=0;LV.forEach(l=>{l.on=false;STU.stL.value[l.i].w=0;});if(st.onDead)st.onDead();}};
      const frFail=()=>{st.frFail=(st.frFail||0)+1;st.frBad.add(L.z+'_'+t.k);if(!st.frOk&&st.frFail>=4)st.frDead=true;};
      if(t.mix){// Grenzkachel: beide Quellen, IGN aussen, SWISSIMAGE innen
        Promise.all([get(URL_FR(L.z,t.X,t.Y)).then(b=>{st.frOk=(st.frOk||0)+1;return b;},()=>{frFail();return null;}),get(URL(L.z,t.X,t.Y)).then(b=>{st.ok++;return b;},()=>null)])
          .then(([bf,bc])=>{if(!bf&&!bc){fail();return;}st.loaded++;UP.push({L,t,bm:compose(bf,bc,t,w,h),X0,Z0,w,h,g});})
          .finally(()=>{st.inflight--;});continue;}
      get((t.fr?URL_FR:URL)(L.z,t.X,t.Y))
        .then(bm=>{if(t.fr)st.frOk=(st.frOk||0)+1;else st.ok++;st.loaded++;UP.push({L,t,bm,X0,Z0,w,h,g});})
        .catch(()=>{if(t.fr){if(g===(L.gen||0))L.tiles.delete(t.k);frFail();return;}fail();})// IGN-Lücke: beim nächsten Mal SWISSIMAGE
        .finally(()=>{st.inflight--;});}}
  // je Bild höchstens ~3 ms Uploads
  function flush(){const t0=performance.now();let n=0;
    while(UP.length&&n<3&&performance.now()-t0<Math.max(1,Math.min(2,FB.left()))){const u=UP.shift(),L=u.L;if(u.g!==(L.gen||0)){u.bm.close&&u.bm.close();continue;}const cur=L.tiles.get(u.t.k);
      if(cur&&cur.pending&&L.on&&L.N){
        if(u.bm.width!==u.w||u.bm.height!==u.h){// Browser ohne Skalier-Option: auf Leinwand skalieren
          const c=document.createElement('canvas');c.width=u.w;c.height=u.h;c.getContext('2d').drawImage(u.bm,0,0,u.w,u.h);u.bm.close&&u.bm.close();u.bm=c;}
        L.tiles.set(u.t.k,u.t);upload(u);if(!st.pack||L.i===2&&fein(L.z,u.t.X,u.t.Y))crownTile(L.i,u.t.X,u.t.Y,u.t.x0,u.t.z0,u.t.x1,u.t.z1,u.bm);n++;}
      else if(cur&&cur.pending)L.tiles.delete(u.t.k);
      u.bm.close&&u.bm.close();}}
  let last=0,firstTex=false,aglS=null,lastF=0;
  // Gegen «wechselnde Bilder»: Ebenen weich ein- und ausblenden statt hart umschalten, Höhe über Grund geglättet (Berge!), beim Ausblenden nichts löschen
  // Mipmaps (2048² neu rechnen ist teuer): sofort nur nach dem Leeren von Streifen (sonst blitzt Bild einer anderen Stelle auf),
  // für neu gezeichnete Kacheln höchstens eine Ebene je 120 ms im Wechsel
  let mipT=0,mipI=0;
  function update(cam,agl){if(st.dead||!st.enabled)return;const now=performance.now(),dt=Math.min(0.2,(now-(lastF||now))/1000);lastF=now;pump();flush();
    for(const L of LV)if(L.urgent){mips(L);break;}/* 15.31: höchstens eine Ebene je Bild */
    if(now-mipT>120){mipT=now;for(let k=0;k<4;k++){const L=LV[(mipI+k)%4];if(L.dirty&&!(L.fine&&now-(L.mT||0)<450)){L.mT=now;mips(L);mipI=(mipI+k+1)%4;break;}}}// 4096²: seltener, rund 1–2 ms
    for(const L of LV){const v=STU.stL.value[L.i];L.w+=((L.on&&L.c?1:0)-L.w)*Math.min(1,dt*1.5);if(L.w<0.003)L.w=0;v.w=L.w;}
    aglS=aglS===null?agl:aglS+(agl-aglS)*Math.min(1,dt*0.25);
    if(now-last<250)return;last=now;
    focusTick(cam.x,cam.z,aglS);if(!firstTex){LV.forEach(L=>{STU['stT'+L.i].value=L.tex;});firstTex=true;}
    const cx=cam.x,cz=cam.z,q=[];
    for(const L of LV){const on=!L.swap&&!(st.pack&&L.i===0)&&(L.on?aglS<L.maxAgl*1.6:aglS<L.maxAgl);L.on=on;
      if(!on){if(L.w===0&&L.c&&Math.hypot(L.c[0]-cx,L.c[1]-cz)>L.E)L.c=null;continue;}
      recenter(L,cx,cz);const v=STU.stL.value[L.i];v.x=L.c[0];v.y=L.c[1];v.z=L.E;
      for(const t of want(L,cx,cz))q.push(t);}
    // nahe zuerst, feine Ebenen bevorzugt; nicht mehr gebrauchte Aufträge fallen weg
    if(stateDirty){stateDirty=false;renderer.resetState();}// eigene GL-Aufrufe: Zustands-Cache von three.js neu aufbauen
    q.sort((a,b)=>(a.d/a.L.E+a.L.i*0.15)-(b.d/b.L.E+b.L.i*0.15));st.queue=q.slice(0,400);}
  function setEnabled(v){st.enabled=v;if(!v)LV.forEach(L=>{L.on=false;L.c=null;L.w=0;L.tiles.clear();STU.stL.value[L.i].w=0;});}
  return{update,setEnabled,state:st,levels:LV,paket};}
// für Tests (tools/dev): Grenzkacheln wie im Spiel einteilen und zusammensetzen
export const __streamTest={crossesBorder,compose,inCH,inFR,lonOf,latOf,lonT,latT};
