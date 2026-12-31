// Himmel, Sonne, Nebel, Wolken, Sterne, Leuchtpunkte
import * as THREE from 'three';
import {mulberry,sstep,clamp} from './noise.js';
import {GU,WKU,SPU} from './himmel3d.js';

// ---------- 15.40 (Punkt 27): Dunst mit Höhe ----------
// Ersetzt den Nebel-Baustein aller Materialien: zum bisherigen Dichtewert kommt eine Dunstschicht, die mit der Höhe dünner wird (Täler milchig, Gipfel klar),
// und Blau wird stärker gestreut als Rot – ferne Berge werden bläulich statt grau. Bei echtem Nebel (hohe Dichte) wie bisher.
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogW=mvPosition.xyz*mat3(viewMatrix);\n#endif';
THREE.ShaderChunk.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogW;
uniform vec4 uTn;uniform vec3 uSoD,uSoG,uSoS;// 16.1: Dunst zur Sonne hin (Werte aus himmel3d.js, sonst 0)
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;uniform float fogFar;
#endif
#endif`;
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
#ifdef FOG_EXP2
{float fq=fogDensity*vFogDepth,ya=max(cameraPosition.y-450.0,0.0)/1300.0,yb=max(cameraPosition.y+vFogW.y-450.0,0.0)/1300.0,dy=yb-ya;
float av=abs(dy)<0.02?exp(-ya):(exp(-ya)-exp(-yb))/dy;
float hz=(1.0-smoothstep(5e-5,1.1e-4,fogDensity))*fq*av*0.78;
vec3 fd=normalize(vFogW),fc=fogColor;
// 16.28 (Punkt 32): Talnebel am Morgen – dünne Schicht über dem Talboden, entlang des Blickstrahls exakt aufsummiert, mit Schwaden
float tn=0.0;if(uTn.z>0.0){float a2=max(cameraPosition.y-uTn.x,0.0)*uTn.y,b2=max(cameraPosition.y+vFogW.y-uTn.x,0.0)*uTn.y,d2=b2-a2;vec2 q=(cameraPosition.xz+vFogW.xz)*0.0009;float sw=0.62+0.38*sin(q.x+1.7*sin(q.y*1.3))*sin(q.y*0.8+1.3*sin(q.x*0.7));tn=uTn.z*vFogDepth*(abs(d2)<0.02?exp(-a2):(exp(-a2)-exp(-b2))/d2)*sw;}
#ifdef TONE_MAPPING
fc=mix(pow(fc*0.9478672986+0.0521327014,vec3(2.4)),fc*0.0773993808,vec3(lessThanEqual(fc,vec3(0.04045))));// three liefert die Nebelfarbe beim direkten Zeichnen schon als sRGB
#endif
fc=mix(fc,vec3(dot(fc,vec3(0.3333)))*vec3(1.02,1.03,1.08)+0.04,min(1.0,tn*0.6)*0.6);fc+=uSoG*pow(clamp(0.5+0.5*dot(normalize(fd.xz+1e-5),normalize(uSoD.xz+1e-5)),0.0,1.0),5.0)*exp(-max(fd.y,0.0)*7.0)+uSoS*pow(max(dot(fd,uSoD),0.0),12.0);

#ifdef TONE_MAPPING
fc=linearToOutputTexel(vec4(toneMapping(max(fc,vec3(0.0))),1.0)).rgb;// 16.1: ohne Nachbearbeitung kommt der Dunst nach der Tonwertkurve – vorher heller als der Himmel am Horizont
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,1.0-exp(-tn-(fq*fq+hz)*mix(vec3(1.0),vec3(0.74,1.0,1.3),clamp((fogColor.b-fogColor.r)/max(fogColor.b,1e-4)*3.2-0.35,0.0,1.0))));}// bei grauem Himmel kein Blaustich
#else
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,vFogDepth));
#endif
#endif`;

export const glowU={uI:{value:1},uScale:{value:500},uFogD:{value:0.00003},uCity:{value:0},uNah:{value:1}};
const glowVS=`attribute vec3 gcol;attribute float gsize;uniform float uScale;uniform float uFogD;uniform float uCity,uNah;varying vec3 vC;varying float vF,vD;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);float d=-mv.z,s=gsize*uScale/max(d,1.0);vC=gcol*mix(1.0,clamp(pow(s/2.2,0.6),0.15,1.0),uCity);/* 15.50: ferne Stadtlichter werden schwächer statt nur kleiner */if(uCity>0.5){if(s>4.0)s=4.0+(s-4.0)*0.07;vC*=mix(0.2,1.0,smoothstep(150.0,1400.0,d));}/* 17.2: aus der Nähe leuchten die Strassenlampen selbst, das Lichterfeld tritt zurück (vorher weisse Bälle über den Strassen) */if(uNah>0.5&&s>13.0)s=13.0+(s-13.0)*0.42;/* 17.7 (133): Lampen aus der Nähe kleiner … */gl_PointSize=clamp(s,2.2,90.0);vD=d;vF=exp(-uFogD*uFogD*d*d*0.45);gl_Position=projectionMatrix*mv;if(uNah>0.5){/* … und ihr Schein liegt über dem Boden, statt an ihm gerade abgeschnitten zu werden */float o=min(gl_PointSize*2.6/uScale,0.3)*d;vec4 n=projectionMatrix*vec4(mv.xyz*(1.0-o/d),1.0);gl_Position.z=n.z/n.w*gl_Position.w;}}`;
const glowFS=`uniform float uI;varying vec3 vC;varying float vF,vD;uniform sampler2D tWk,tWz;uniform vec3 uWa;
void main(){vec2 c=gl_PointCoord-0.5;float r2=dot(c,c)*4.0;float a=exp(-r2*5.0)*0.8+exp(-r2*40.0)*1.6;if(a<0.01)discard;
 if(uWa.z>0.5){vec2 u=gl_FragCoord.xy*uWa.xy;float k=texture2D(tWk,u).a;if(k>0.01){vec4 z=texture2D(tWz,u);if(vD>z.r/max(z.g,1e-3))a*=1.0-min(1.0,k*1.05);}}/* 16.1: hinter räumlichen Wolken */
 vec3 l=vC*a*uI*vF;gl_FragColor=vec4(l,min(1.0,max(l.r,max(l.g,l.b))/1.6));}/* 17.22: viele Lichter im gleichen Bildpunkt (Piste von weit weg) laufen auf einen Höchstwert zu, statt sich zu einem Scheinwerfer zu addieren */`;
export function makeGlow(pos,col,size,uniforms){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('gcol',new THREE.Float32BufferAttribute(col,3));g.setAttribute('gsize',new THREE.Float32BufferAttribute(size,1));
  const m=new THREE.ShaderMaterial({uniforms:Object.assign({},uniforms||glowU,WKU),vertexShader:glowVS,fragmentShader:glowFS,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});/* 16.28: Licht addiert nur Farbe, nicht Deckung (sonst schwarze Scheiben im Spiegelbild der nassen Piste) */
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=5;return p;
}

function cloudTex(seed){
  // Cumulus: Blumenkohl-Silhouette aus Ballen, flache Unterseite, von oben beleuchtet
  const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),r=mulberry(seed),P=[];
  const base=178,n=30;
  for(let i=0;i<n;i++){const dx=(r()-0.5)*2,px=128+dx*92,e=1-dx*dx,rad=16+r()*16+30*e*r(),py=base-rad*0.55-r()*e*92;P.push([px,py,rad]);}
  P.sort((a,b)=>b[1]-a[1]);
  for(const[px,py,rad]of P){const g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.62,'rgba(255,255,255,0.93)');g.addColorStop(0.86,'rgba(255,255,255,0.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,rad,0,7);x.fill();}
  // flache, weich auslaufende Unterseite
  x.globalCompositeOperation='destination-out';{const g=x.createLinearGradient(0,base-6,0,base+22);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,base-6,S,S);}
  // Schattierung: oben hell, unten grau, Relief pro Ballen
  x.globalCompositeOperation='source-atop';
  {const g=x.createLinearGradient(0,60,0,base+8);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.55,'rgba(200,208,222,0.32)');g.addColorStop(1,'rgba(118,128,148,0.78)');x.fillStyle=g;x.fillRect(0,0,S,S);}
  for(const[px,py,rad]of P){const g=x.createRadialGradient(px+rad*0.25,py+rad*0.35,rad*0.2,px+rad*0.25,py+rad*0.35,rad*1.05);g.addColorStop(0,'rgba(150,160,178,0.16)');g.addColorStop(1,'rgba(150,160,178,0)');x.fillStyle=g;x.fillRect(px-rad*1.5,py-rad*1.5,rad*3,rad*3);
    const h=x.createRadialGradient(px-rad*0.3,py-rad*0.4,0,px-rad*0.3,py-rad*0.4,rad*0.8);h.addColorStop(0,'rgba(255,255,252,0.42)');h.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=h;x.fillRect(px-rad*1.5,py-rad*1.5,rad*3,rad*3);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

export function createEnv(renderer,scene,Q){
  const E={};
  // Himmel (15.0): eigener Verlauf statt Preetham-Modell – Horizont = Nebelfarbe (Gelände geht nahtlos in den Dunst über),
  // tiefes Blau im Zenit, Sonnenscheibe mit Halo, Dämmerung mit Abendrot und Erdschattenbogen, Nacht dunkelblau statt bräunlich
  const U={uSun:{value:new THREE.Vector3(0,1,0)},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},
    uAnti:{value:new THREE.Color()},uSunI:{value:1},uBand:{value:4},uDisk:{value:1},uCir:{value:0},uCirC:{value:new THREE.Color(1,1,1)},uGrau:{value:0}};
  const skyMat=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 vD;void main(){vD=(modelMatrix*vec4(position,0.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position.z=gl_Position.w;}',
    fragmentShader:`uniform vec3 uSun,uZen,uHor,uSunC,uGlow,uAnti;uniform float uSunI,uBand,uDisk,uCir,uGrau;uniform vec3 uCirC;varying vec3 vD;
      float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1.0,0.0)),f.x),mix(hs(i+vec2(0.0,1.0)),hs(i+vec2(1.0,1.0)),f.x),f.y);}
      void main(){vec3 v=normalize(vD);float h=v.y,mu=dot(v,uSun);
        float t=pow(1.0-clamp(h,0.0,1.0),uBand);vec3 c=mix(uZen,uHor,t);
        // unter dem Horizont: Dunst leicht abdunkeln
        if(h<0.0)c=uHor*(1.0-0.25*clamp(-h*4.0,0.0,1.0));
        // Schleierwolken (Cirrus): dünne, vom Wind gekämmte Fäden hoch über allem
        if(uCir>0.01&&h>0.015){vec2 q=v.xz/(h+0.09)*1.15+40.0;q=mat2(0.88,-0.47,0.47,0.88)*q;float w=ns(q*0.55)*1.1;vec2 s=vec2(q.x*0.55+w*0.7,q.y*2.6+w*1.6);
          float a=ns(s*0.7)*0.5+ns(s*1.9+7.0)*0.27+ns(s*4.7+3.0)*0.15+ns(s*11.0)*0.08,g=smoothstep(0.34,0.78,ns(q*0.33+9.0));
          c=mix(c,uCirC,uCir*g*smoothstep(0.4,0.82,a)*smoothstep(0.015,0.16,h));}
        // Dämmerungsfarben: warm zur Sonne hin, rosa Gegendämmerung gegenüber, beides nur nahe am Horizont
        float hz=exp(-max(h,0.0)*7.0),toS=clamp(0.5+0.5*dot(normalize(v.xz+1e-5),normalize(uSun.xz+1e-5)),0.0,1.0);/* clamp: pow() mit leicht negativer Basis ergibt NaN – das schwärzte über die Umgebungskarte alle Objekte (Menü, Dämmerung) */
        c+=uGlow*hz*pow(toS,5.0)+uAnti*hz*pow(1.0-toS,2.0)*0.6;
        // Sonne: Halo (Mie) und Scheibe
        float m=max(mu,0.0);c+=uSunC*uSunI*(0.10*pow(m,12.0)+0.35*pow(m,160.0));
        c+=uSunC*uDisk*smoothstep(0.99985,0.99993,mu)*18.0;
        if(uGrau>0.0)c=mix(c,vec3(dot(c,vec3(0.30,0.59,0.11))),uGrau);
        gl_FragColor=vec4(c,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),skyMat);sky.scale.setScalar(140000);sky.frustumCulled=false;sky.renderOrder=90;scene.add(sky);/* 15.42: Himmel nach Gelände und Häusern – verdeckte Bildpunkte werden gar nicht erst berechnet */
  const envScene=new THREE.Scene(),sky2=new THREE.Mesh(sky.geometry,skyMat);sky2.scale.setScalar(900);envScene.add(sky2);
  // 15.21 (Arbeitsliste 25): Boden in der Umgebungsspiegelung – vorher war unter dem Horizont nur heller Dunst, Bäuche und Unterseiten der
  // Flugzeuge wurden von unten gleich hell beleuchtet wie von oben (wirkt flach). Jetzt: dunkle Landschaft unten, Himmel oben.
  const envGround=new THREE.Mesh(new THREE.CircleGeometry(880,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2a3020,fog:false}));envGround.position.y=-30;envScene.add(envGround);
  const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null;
  const sun=new THREE.DirectionalLight(0xffffff,3);scene.add(sun,sun.target);
  if(Q.shadows){sun.castShadow=true;const big=renderer.capabilities.maxTextureSize>=16384&&!/Mobi|Android|iPhone|iPad/.test(navigator.userAgent);const ms=Q.shadowMap||(big?4096:2048);sun.shadow.mapSize.set(ms,ms);// schärfere Schatten auf dem Desktop
    const c=sun.shadow.camera;c.left=c.bottom=-80;c.right=c.top=80;c.near=1;c.far=2000;sun.shadow.bias=-0.00002;sun.shadow.normalBias=0.12;}/* 16.24: vorher 1,2 m Versatz – tiefe Flügel, Räder und Kisten warfen gar keinen Schatten, am Übergang entstand ein körniger Rand */
  let shV=null;const _cl=new THREE.Color();function schattenLeer(){const h=sun.shadow;if(E.scharf!==false){h.autoUpdate=true;shV=null;return;}if(shV&&shV===h.map){h.autoUpdate=false;return;}if(!h.map){h.autoUpdate=true;return;}
    const r=renderer.getRenderTarget(),a=renderer.getClearAlpha();renderer.getClearColor(_cl);renderer.setRenderTarget(h.map);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.setClearColor(_cl,a);renderer.setRenderTarget(r);h.autoUpdate=false;shV=h.map;}
  const moon=new THREE.DirectionalLight(0x8fa8d8,0);moon.position.set(3000,6000,-2000);scene.add(moon);
  // 16.24: Himmelslicht im Schatten weniger blau (echter Schatten auf Beton ist nur leicht bläulich) – gilt für alle Materialien
  if(!THREE.ShaderChunk.lights_fragment_maps.includes('mix(vec3(dot(iblI')){const k='iblIrradiance += getIBLIrradiance( geometryNormal );';THREE.ShaderChunk.lights_fragment_maps=THREE.ShaderChunk.lights_fragment_maps.replace(k,k+'iblIrradiance=mix(vec3(dot(iblIrradiance,vec3(0.3,0.59,0.11))),iblIrradiance,0.55);');}
  const hemi=new THREE.HemisphereLight(0xbcd4ff,0x4b5a3a,0.6);scene.add(hemi);
  scene.fog=new THREE.FogExp2(0xbfd3e6,0.00003);
  E.sun=sun;E.hemi=hemi;E.sunDir=new THREE.Vector3(0,1,0);E.night=0;
  // Sterne
  {const r=mulberry(4),n=3500,p=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n);
    for(let i=0;i<n;i++){const u=r()*2*Math.PI,v=Math.acos(r()*0.98);p[i*3]=Math.sin(v)*Math.cos(u)*60000;p[i*3+1]=Math.cos(v)*60000;p[i*3+2]=Math.sin(v)*Math.sin(u)*60000;const b=0.3+r()*r()*1.2;c[i*3]=b;c[i*3+1]=b;c[i*3+2]=b*1.1;s[i]=1;}
    E.starU={uI:{value:0},uScale:{value:0},uFogD:{value:0}};E.stars=makeGlow(p,c,s,E.starU);E.stars.material.fog=false;E.stars.userData.stern=1;scene.add(E.stars);}
  // Wolken
  const ctex=[1,2,3,4,5,6].map(cloudTex);
  // Alle Wolken in EINEM Draw-Call: instanzierte Billboards mit Textur-Atlas (3×2), von hinten nach vorne sortiert
  const atlas=(()=>{const c=document.createElement('canvas');c.width=768;c.height=512;const x=c.getContext('2d');ctex.forEach((t,i)=>x.drawImage(t.image,(i%3)*256,Math.floor(i/3)*256));
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
  const CU={uCC:{value:new THREE.Color(1,1,1)},uCU:{value:new THREE.Color(0.8,0.8,0.8)},uCam:{value:new THREE.Vector3()},uP:{value:150000},uVis:{value:1}};
  const cmat=new THREE.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,fog:true});
  cmat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,CU);
    sh.vertexShader='uniform vec3 uCam;uniform float uP,uVis;attribute vec3 aOff;attribute vec2 aScl;attribute vec2 aTile;attribute float aLo;varying float vLo;\n'+sh.vertexShader
      .replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=(uv+aTile)*vec2(1.0/3.0,0.5);vLo=aLo;')
      .replace('#include <project_vertex>','vec3 wo=aOff;wo.xz=uCam.xz+mod(aOff.xz-uCam.xz+0.5*uP,uP)-0.5*uP;vec4 mvPosition=modelViewMatrix*vec4(wo,1.0);mvPosition.xy+=position.xy*aScl*uVis;gl_Position=projectionMatrix*mvPosition;');
    sh.fragmentShader='uniform vec3 uCC;uniform vec3 uCU;varying float vLo;\n'+sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( mix(uCC,uCU,vLo), opacity );');};
  cmat.customProgramCacheKey=()=>'cloudsInst';
  const CL={n:0,off:null,scl:null,tile:null,lo:null,mesh:null,last:new THREE.Vector3(1e9,0,0),t:0};
  const cloudGroup=new THREE.Group();scene.add(cloudGroup);E.clouds=cloudGroup;
  // Nebelmeer
  const fogT=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=mulberry(77);x.fillStyle='#ffffff';x.fillRect(0,0,512,512);
    for(let i=0;i<400;i++){const px=r()*512,py=r()*512,rad=20+r()*70,g=x.createRadialGradient(px,py,0,px,py,rad);const v=200+r()*40|0;g.addColorStop(0,`rgba(${v},${v+4},${v+10},0.35)`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px-rad,py-rad,rad*2,rad*2);}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(60,60);t.colorSpace=THREE.SRGBColorSpace;return t;})();
  const fogSheet=new THREE.Mesh(new THREE.PlaneGeometry(180000,180000).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:fogT,color:0xffffff,emissive:0x9a9ea6,transparent:true,opacity:0.96,depthWrite:false,side:THREE.DoubleSide}));
  fogSheet.position.y=980;fogSheet.visible=false;fogSheet.renderOrder=2;scene.add(fogSheet);E.fogSheet=fogSheet;
  // 15.48: im dichten Nebel (CAT III) verdeckt eine nebelfarbene Kugel Himmel, Sonne und Horizont
  const wall=new THREE.Mesh(new THREE.SphereGeometry(5000,24,12),new THREE.MeshBasicMaterial({side:THREE.BackSide}));wall.visible=false;wall.frustumCulled=false;scene.add(wall);
  // gegen Flackern (Tiefenpuffer zu ungenau, wo Hügel knapp an die Nebeldecke reichen): Decke minimal zur Kamera hin verschieben
  fogSheet.material.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n gl_Position.z-=5e-7*gl_Position.w;');};
  E.sheetA=0;E.sheetT=0;
  function buildClouds(weather,seed){
    cloudGroup.clear();if(CL.mesh){CL.mesh.geometry.dispose();CL.mesh=null;}const r=mulberry(seed||9);const L=[];
    // Wolkenfeld mit fester Kachelgrösse, das im Shader um die Kamera herum wiederholt wird (grosse Karte: nicht 50'000 Wolken)
    const PW=Math.min(Q.world||40000,150000);CU.uP.value=PW;const sc=(PW/40000)**2*0.6;const n=Math.round(({clear:6,cloudy:75,rain:95,fog:10,foehn:5,snow:90,storm:70}[weather]??32)*sc);
    const base=weather==='cloudy'?1700:weather==='rain'||weather==='snow'?1300:weather==='storm'?1250:weather==='fog'?1500:2300,tall=weather==='storm'?2600:0;
    for(let k=0;k<n;k++){const cx=(r()-0.5)*PW,cz=(r()-0.5)*PW,cy=base+r()*900;const m=8+Math.floor(r()*10);const scl=0.7+r()*0.9;
      for(let i=0;i<m;i++){const ti=(k+i)%3+(i<m*0.35?3:0);let sz=(380+r()*520)*scl;
        const lo=i<m*0.35;const px=cx+(r()-0.5)*1500*scl,py=cy+(lo?-r()*80:r()*(260*scl+tall)),pz=cz+(r()-0.5)*1000*scl;if(tall&&!lo)sz*=1.5;L.push([px,py,pz,sz*1.5,sz,ti%3,1-Math.floor(ti/3),lo?1:0]);}}
    const N=L.length;CL.n=N;CL.src=L;if(!N)return;
    const g=new THREE.InstancedBufferGeometry();const q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);g.setAttribute('normal',q.attributes.normal);
    CL.off=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);CL.scl=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);CL.tile=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);CL.lo=new THREE.InstancedBufferAttribute(new Float32Array(N),1);
    for(const a of [CL.off,CL.scl,CL.tile,CL.lo])a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aOff',CL.off);g.setAttribute('aScl',CL.scl);g.setAttribute('aTile',CL.tile);g.setAttribute('aLo',CL.lo);g.instanceCount=N;
    const mesh=new THREE.Mesh(g,cmat);mesh.frustumCulled=false;mesh.renderOrder=1;cloudGroup.add(mesh);CL.mesh=mesh;mesh.onBeforeRender=(r,s,c)=>{CU.uVis.value=E.h3&&E.h3.zeigt&&c===E.haupt?0:1;};CL.last.set(1e9,0,0);CL.ord=new Uint32Array(N).map((_,i)=>i);CL.d=new Float32Array(N);sortClouds(new THREE.Vector3());
  }
  function sortClouds(cp){const L=CL.src,n=CL.n,d=CL.d,o=CL.ord,P=CU.uP.value,wr=v=>v-Math.floor(v/P+0.5)*P;CU.uCam.value.copy(cp);for(let i=0;i<n;i++){const c=L[i];const dx=wr(c[0]-cp.x),dy=c[1]-cp.y,dz=wr(c[2]-cp.z);d[i]=dx*dx+dy*dy+dz*dz;}
    o.sort((a,b)=>d[b]-d[a]);const A=CL.off.array,B=CL.scl.array,T=CL.tile.array,Lo=CL.lo.array;
    for(let k=0;k<n;k++){const c=L[o[k]];A[k*3]=c[0];A[k*3+1]=c[1];A[k*3+2]=c[2];B[k*2]=c[3];B[k*2+1]=c[4];T[k*2]=c[5];T[k*2+1]=c[6];Lo[k]=c[7];}
    for(const a of [CL.off,CL.scl,CL.tile,CL.lo])a.needsUpdate=true;CL.last.copy(cp);}
  // 16.28: Quellwolken über der Thermik (Segelflug) – gleiche Haufen wie der übrige Himmel statt weisser Kugeln, ein Aufruf für alle
  const q2={...CU,uVis:{value:1}},cmat2=cmat.clone();cmat2.onBeforeCompile=sh=>{cmat.onBeforeCompile(sh);sh.uniforms.uVis=q2.uVis;};cmat2.customProgramCacheKey=cmat.customProgramCacheKey;
  E.quellwolken=L=>{const r=mulberry(41),P=[];for(const T of L){const n=9;for(let i=0;i<n;i++){const u=i<3,a=r()*6.283,d=Math.sqrt(r())*T.r*(u?1.3:1.0),sz=T.r*(u?1.5:1.35+r()*1.0);P.push([T.x+Math.cos(a)*d*1.3,T.top+90+(u?0:sz*.18+r()*T.r*.5),T.z+Math.sin(a)*d,sz*1.6,sz,Math.floor(r()*3),u?0:1,u?.55:0]);}}
    const n=P.length,g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1);g.index=b.index;for(const k of ['position','uv','normal'])g.setAttribute(k,b.attributes[k]);const M=[['aOff',3],['aScl',2],['aTile',2],['aLo',1]].map(([k,z])=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*z),z);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a;});g.instanceCount=n;
    const m=new THREE.Mesh(g,cmat2),lp=new THREE.Vector3(1e9,0,0);m.frustumCulled=false;m.renderOrder=2;m.userData.sortiere=cp=>{CU.uCam.value.copy(cp);if(lp.distanceToSquared(cp)<900)return;lp.copy(cp);const D=p=>(p[0]-cp.x)**2+(p[1]-cp.y)**2+(p[2]-cp.z)**2;P.sort((p,q)=>D(q)-D(p));P.forEach((c,i)=>{M[0].array.set(c.slice(0,3),i*3);M[1].array.set(c.slice(3,5),i*2);M[2].array.set(c.slice(5,7),i*2);M[3].array[i]=c[7];});for(const a of M)a.needsUpdate=true;};m.userData.sortiere(new THREE.Vector3());return m;};
  E.gy=430;const catDens=a=>{const h=a-(E.gy??430),k=h<=55?1:h>=190?0:1-(h-55)/135;return 0.0016+0.0042*k*k;};/* Bodensicht rund 300 m */
  E.setTime=(hour,weather,smooth)=>{const prevW=E.weather;E.cat3=weather==='cat3';if(E.cat3)weather='fog';/* 15.48: dichter Bodennebel, sonst wie Nebelmeer */
    let el=Math.sin(Math.PI*(hour-6)/14.5)*62,az=(90+180*(hour-6)/14.5)*Math.PI/180;
    // 17.2 (Punkt 87): mit Datum der echte Sonnenstand für die Schweiz (46,8° N, 8,2° O, Sommerzeit April–Oktober): kurze Wintertage, tiefe Wintersonne
    if(E.tag!=null){const D=Math.PI/180,g=2*Math.PI*(E.tag-1)/365.25,de=23.44*D*Math.sin(2*Math.PI*(E.tag-80.5)/365.25),zg=9.87*Math.sin(2*g-2.8)-7.53*Math.cos(g-.06)-1.5*Math.sin(g-.06),so=E.tag>88&&E.tag<300?2:1,h=(hour-so+8.2/15+zg/60-12)*15*D,la=46.8*D,s=Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(h);
      el=Math.asin(s)/D;az=Math.atan2(-Math.cos(de)*Math.sin(h),Math.sin(de)*Math.cos(la)-Math.cos(de)*Math.sin(la)*Math.cos(h));if(az<0)az+=2*Math.PI;}
    const er=el*Math.PI/180;
    const d=new THREE.Vector3(Math.sin(az)*Math.cos(er),Math.sin(er),-Math.cos(az)*Math.cos(er));E.sunDir.copy(d);E.elev=el;
    U.uSun.value.copy(d);if(E.onSun)E.onSun(d,el);
    const st=weather==='storm',sn=weather==='snow',cl=weather==='cloudy'||weather==='rain'||weather==='fog'||st||sn,wet=weather==='rain'||st,fog=weather==='fog',fo=weather==='foehn';E.weather=weather;E.sheetT=fog?1:0;if(!smooth){E.sheetA=E.sheetT;}fogSheet.visible=E.sheetA>0.002;
    const night=1-sstep(-7,2,el);E.night=night;fogSheet.material.emissive.setRGB(0.55,0.57,0.6).multiplyScalar(1-night);
    const sunI=3.4*sstep(-2,10,el)*(st?0.10:sn?0.22:wet?0.17:fog?0.55:cl?0.45:1);E.scharf=!!Q.shadows&&!(st||sn||wet)&&sunI>0.02;/* 16.26: unter geschlossener Regen- oder Schneewolke gibt es keine scharfen Schatten. 17.0 (Punkt 82): dafür wird die Schattenkarte einmal geleert (schattenLeer) – das Licht selbst bleibt gleich, sonst übersetzte die Grafikkarte beim Regen 33 Programme neu */
    const warm=sstep(2,30,el);sun.color.setRGB(1,0.55+0.42*warm,0.32+0.6*warm);sun.intensity=sunI;
    moon.intensity=0.35*night;
    const tDay=sstep(4,24,el),tDusk=sstep(-7,4,el);
    const fd=new THREE.Color(0.61,0.86,1.2),fs=new THREE.Color(1.0,0.66,0.46),fn=new THREE.Color(0.018,0.026,0.05);
    const fc=fn.clone().lerp(fs,tDusk).lerp(fd,tDay);if(cl)fc.lerp(new THREE.Color(0.62,0.66,0.7),0.6*tDusk);if(wet)fc.lerp(new THREE.Color(0.42,0.46,0.5),0.6*tDusk);if(fog)fc.lerp(new THREE.Color(0.78,0.8,0.82),0.75*tDusk);if(st)fc.lerp(new THREE.Color(0.24,0.27,0.31),0.8*tDusk);if(sn)fc.lerp(new THREE.Color(0.8,0.83,0.87),0.75*tDusk);
    E.fogColor=fc.clone().multiplyScalar(1+0.75*tDay*(st?0:wet?0.15:fog?0.3:cl?0.35:1));if(!smooth||!E.fcCur){scene.fog.color.copy(E.fogColor);E.fcCur=E.fogColor.clone();}
    E.fogBase=st?0.00009:sn?0.00012:wet?0.00007:fog?0.00026:fo?0.000011:(cl?0.00004:weather==='clear'?0.000017:0.000024);if(!smooth||E.fbCur==null){E.fbCur=E.fogBase;scene.fog.density=E.fogBase;glowU.uFogD.value=scene.fog.density;}
    {// Himmelsfarben: Zenit Tag/Dämmerung/Nacht, bei Bewölkung grau; Abendrot nur nahe Sonnenauf-/-untergang
      const zD=new THREE.Color(0.11,0.3,0.95),zU=new THREE.Color(0.06,0.11,0.34),zN=new THREE.Color(0.006,0.01,0.028);
      const z=zN.clone().lerp(zU,tDusk).lerp(zD,sstep(1,14,el));const ov=st?0.95:wet||sn?0.85:fog?0.8:cl?0.55:0;E.klar=fog&&!E.cat3?{z:z.clone().lerp(fd.clone().multiplyScalar(0.92),0.12),z0:null,s:(0.25+0.75*sstep(-4,8,el))*(1-night),d:sstep(-1.5,1,el),i:3.4*sstep(-2,10,el),f:fn.clone().lerp(fs,tDusk).lerp(fd,tDay).multiplyScalar(1+0.75*tDay),c:0.5*(1-0.85*night)}:null;z.lerp(fc.clone().multiplyScalar(0.92),ov);if(E.klar){E.klar.z0=z.clone();E.klar.s0=E.klar.s*(1-0.8*ov);E.klar.d0=E.klar.d*(1-0.92*ov);E.klar.i0=sunI;}U.uZen.value.copy(z);
      const tw=Math.exp(-Math.pow((el-1)/6.5,2))*(1-0.85*ov);U.uGlow.value.setRGB(1.0,0.48,0.12).multiplyScalar(1.7*tw);U.uAnti.value.setRGB(0.3,0.22,0.36).multiplyScalar(0.35*tw);
      U.uSunC.value.copy(sun.color);U.uSunI.value=(0.25+0.75*sstep(-4,8,el))*(1-0.8*ov)*(1-night);U.uDisk.value=sstep(-1.5,1,el)*(1-0.92*ov);U.uBand.value=2.6+1.6*tDay;E.cir=(cl?0:weather==='foehn'?0.75:weather==='clear'?0.4:0.6)*(1-0.85*night);U.uCirC.value.copy(fc).lerp(sun.color,0.55).multiplyScalar(0.25+0.95*tDusk);U.uHor.value.copy(E.fogColor);}
    hemi.color.copy(fc).lerp(new THREE.Color(0.75,0.85,1),0.3);hemi.color.lerp(new THREE.Color(0.50,0.54,0.74),0.62*Math.exp(-Math.pow((el-0.5)/4.5,2))*(cl?0.3:1));/* 16.28: in der Dämmerung kommt das Umgebungslicht vom blauen Himmel, nicht vom Abendrot */{const h=hemi.color,l=h.r*0.3+h.g*0.59+h.b*0.11;h.lerp(new THREE.Color(l,l,l),0.4);}E.boden=E.boden||new THREE.Color(0.42,0.43,0.36);E.bodenK=0.3+0.7*tDusk;hemi.groundColor.copy(E.boden).multiplyScalar(E.bodenK);/* 16.24: Boden wirft mehr Licht zurück – Unterseiten waren fast schwarz */
    hemi.intensity=(0.15+0.98*tDusk)*(st?1.12:sn||wet?1.22:1);/* weicheres Licht: Schattenhänge nicht mehr fast schwarz */E.hemiBase=hemi.intensity;
    renderer.toneMappingExposure=0.5+0.22*night+(el<10&&el>-2?0.08:0);
    glowU.uI.value=0.18+1.5*sstep(15,-3,el);
    E.starU.uI.value=night*1.2;
    const cc=new THREE.Color(1,1,1).lerp(new THREE.Color(1,0.8,0.7),1-sstep(3,22,el)).multiplyScalar(0.12+0.88*tDusk),cu=new THREE.Color(0.52,0.57,0.68).multiplyScalar(0.12+0.88*tDusk);
    if(cl)cc.multiplyScalar(st?0.32:sn?0.9:wet?0.55:0.8);cc.lerp(new THREE.Color(0.045,0.055,0.075),night);/* nachts dunkle, leicht bläuliche Wolken statt brauner Flecken */
    CU.uCC.value.copy(cc);CU.uCU.value.copy(cc).multiplyScalar(0.8).lerp(cu,0.35);cmat.opacity=(cl?0.95:0.9)*(E.cf??1);
    E.cOp=cl?0.95:0.9;if(smooth&&prevW!==weather&&CL.mesh){E.pendC={weather,seed:hour|0};}else{E.pendC=null;E.cf=1;buildClouds(weather,hour|0);}
    envGround.material.color.setRGB(0.3,0.31,0.25).multiplyScalar((0.06+0.94*tDay)*(st?0.4:wet||fog?0.6:cl?0.75:1)).lerp(fc.clone().multiplyScalar(0.5),0.25);
    E.umgebung();if(E.h3)E.h3.setTime(weather,smooth);
  };
  // 16.28 (Punkt 32): Alpenglühen – die Sonne ist im Tal schon weg, die Gipfel über dem Erdschatten leuchten orange bis rosa
  E.licht32=(hour,gy)=>{const el=E.elev,w=E.weather,kl=w==='clear'||w==='foehn'?1:w==='fair'?0.8:w==='cloudy'?0.12:0;const k=el>-3.4&&el<9?Math.exp(-Math.pow((el-0.6)/2.6,2))*kl:0,h=Math.max(300,1850-460*el),p=sstep(4,-1.5,el);
    GU.uAlp.value.set(2.9*k,(1.45-0.55*p)*k,(0.72+0.42*p)*k,h);
    const m=hour<12&&(w==='clear'||w==='fair')?Math.exp(-Math.pow((el-4)/(el>4?10:6),2)):0;if(gy!=null)E.talY=E.talY==null||Math.abs(gy-E.talY)>900?gy:E.talY+(gy-E.talY)*0.03;GU.uTn.value.set((E.talY??450)-4,1/62,m/(w==='clear'?1050:1500),0);};
  // 16.34 (Punkt 65): Lack und Metall spiegeln den Himmel gedämpft – sonst leuchteten Flügel und Klappen im Abendlicht blauviolett
  E.sky=sky;E.scheibe=v=>{const a=U.uDisk.value;U.uDisk.value=v;return a;};// für umspiegel.js: ohne Sonnenscheibe zeichnen
  E.umgebung=()=>{{const a=E.bodenAlb||[.07,.095,.035],k=.55*(sun.intensity*Math.max(0,E.sunDir?E.sunDir.y:.7)*.318+.26*(1-E.night)+.012);envGround.material.color.setRGB(a[0]*k,a[1]*k,a[2]*k);}/* 17.2: Boden in der Spiegelung in der Farbe des echten Bodens und so hell wie beleuchtet */if(envRT)envRT.dispose();U.uGrau.value=0.18+0.34*(1-sstep(5,18,E.elev??30))*(1-E.night);envRT=pmrem.fromScene(envScene,0,1,2000);U.uGrau.value=0;scene.environment=envRT.texture;};/* Spiegelbild des Himmels für alle Oberflächen */
  // Blitz: kurzes Aufhellen des Himmelslichts
  // 16.1: räumliche Wolken und Schatten vor dem Zeichnen vorbereiten (h3 = createHimmel aus himmel3d.js)
  E.zenit=()=>U.uZen.value;
  E.vorBild=(c,t)=>{E.haupt=c;if(!E.h3)return;if(E.h3.licht){const d=Math.exp(-Math.pow((E.elev-4)/8,2));GU.uSoG.value.copy(U.uGlow.value).multiplyScalar(1.5);GU.uSoS.value.copy(U.uSunC.value).multiplyScalar(U.uSunI.value*(0.18+0.75*d));GU.uSoD.value.copy(E.sunDir);SPU.uSpZ.value.copy(U.uZen.value);SPU.uSpH.value.copy(U.uHor.value);}E.h3.bildVor(c,t);};
  E.flash=k=>{E.fl=Math.max(E.fl||0,k);};
  E.update=(target,camera,size)=>{
    if(E.boden)hemi.groundColor.copy(E.boden).multiplyScalar(E.bodenK);// 17.2: Farbe des Bodens unter dem Flugzeug (bodenlicht.js)
    U.uCir.value=E.eco?0:(E.cir||0);// Schleierwolken entfallen im Sparmodus
    // Himmel und Nebeldecke wandern mit der Kamera (grosse Karte: sonst fehlt am Rand der Himmel)
    sky.position.copy(camera.position);U.uHor.value.copy(scene.fog.color);fogSheet.position.x=Math.round(camera.position.x/3000)*3000;fogSheet.position.z=Math.round(camera.position.z/3000)*3000;
    if(E.fl>0.01){hemi.intensity=E.hemiBase+E.fl*3;E.fl*=0.82;if(E.fl<=0.01)hemi.intensity=E.hemiBase;}else if(E.hemiBase!=null)hemi.intensity=E.hemiBase+(E.vorfeld||0)*0.95;if(E.stadt>.01&&E.night>.03){const k=E.stadt*E.night*.62/Math.max(.08,hemi.intensity);hemi.groundColor.r+=k;hemi.groundColor.g+=k*.66;hemi.groundColor.b+=k*.38;}/* 17.3: Schein der Stadt von unten *//* 16.31: nachts am beleuchteten Vorfeld */
    sun.target.position.copy(target);sun.position.copy(target).addScaledVector(E.sunDir.y>0.02?E.sunDir:new THREE.Vector3(0.3,1,0.2).normalize(),1000);
    // 15.21 (Arbeitsliste 18): kleinere Schattenkarte (Grafik automatisch angepasst) → Ausschnitt mitverkleinern, damit der Schatten des eigenen
    // Flugzeugs scharf bleibt (vorher 512 px auf 240 m = 47 cm je Pixel, treppig); fernere Schatten fallen dafür früher weg
    if(Q.shadows)schattenLeer();
    if(Q.shadows)size*=Math.min(1,Math.max(0.35,sun.shadow.mapSize.x/2048));
    if(Q.shadows){const c=sun.shadow.camera;if(c.right!==size){c.left=c.bottom=-size;c.right=c.top=size;c.updateProjectionMatrix();}sun.shadow.normalBias=2.8*size/sun.shadow.mapSize.x;/* 1,4 Bildpunkte der Schattenkarte */}
    E.stars.position.copy(camera.position);
    // Wolken öfter nach Abstand sortieren (vorher alle 250 m -> sichtbares Umspringen der Reihenfolge)
    {const z=E.h3&&E.h3.zeigt;cloudGroup.visible=!z||!!E.spiegelt;}
    if(CL.mesh&&cloudGroup.visible&&CL.last.distanceToSquared(camera.position)>35*35)sortClouds(camera.position);
    {const now=performance.now(),dt=Math.min(0.25,((now-(E.tU||now))/1000));E.tU=now;const k=1-Math.exp(-dt/2.5);
      // Wetterwechsel: Nebelfarbe/-dichte und Nebeldecke weich überblenden, Wolken aus- und mit neuem Wetter wieder einblenden
      if(E.fcCur){E.fcCur.lerp(E.fogColor,k);E.fbCur+=(E.fogBase-E.fbCur)*k;}
      E.sheetA+=(E.sheetT-E.sheetA)*k;fogSheet.visible=E.sheetA>0.002;fogSheet.material.opacity=0.96*E.sheetA;
      if(E.pendC){E.cf=Math.max(0,(E.cf??1)-dt/2.5);if(E.cf<=0){buildClouds(E.pendC.weather,E.pendC.seed);E.pendC=null;}}else if((E.cf??1)<1)E.cf=Math.min(1,E.cf+dt/2.5);
      cmat.opacity=(E.cOp??0.9)*(E.cf??1);}
    if(E.fogBase){const a=camera.position.y,FB=E.fbCur??E.fogBase;scene.fog.color.copy(E.fcCur||E.fogColor);if(E.weather==='fog'&&E.fogColor){const k=sstep(900,1250,a);scene.fog.color.copy(E.fcCur||E.fogColor);const q=E.klar;if(q){scene.fog.color.lerp(q.f,k);U.uZen.value.copy(q.z0).lerp(q.z,k);U.uSunI.value=q.s0+(q.s-q.s0)*k;U.uDisk.value=q.d0+(q.d-q.d0)*k;sun.intensity=q.i0+(q.i-q.i0)*k;if(!E.eco)U.uCir.value=q.c*k;if(E.h3&&Math.abs(k-(E.klK||0))>0.04){E.klK=k;E.h3.licht2&&E.h3.licht2();}}}scene.fog.density=E.weather==='fog'?(E.cat3?catDens(a):FB)*(1-0.88*sstep(850,1350,a)):FB*(1.35-0.6*sstep(500,4200,a));wall.visible=E.weather==='fog'&&!!E.cat3&&a<960;if(wall.visible){wall.position.copy(camera.position);wall.material.color.copy(scene.fog.color);}glowU.uFogD.value=scene.fog.density*(E.cat3?0.62:1);/* Pistenlichter sieht man im Nebel weiter als den Boden */}
    glowU.uScale.value=(E.hoehe?E.hoehe():renderer.domElement.height)/(2*Math.tan(camera.fov*Math.PI/360));
    E.starU.uScale.value=0;
  };
  return E;
}
