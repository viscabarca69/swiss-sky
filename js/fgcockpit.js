// Echte 3D-Cockpits (16.0): lädt ein gepacktes FlightGear-Cockpit (tools/ckpack.py), bewegt Schalter, Hebel, Zeiger und Lampen nach dessen Animationen
// und führt Klicks aus. Alles Bewegliche liegt in wenigen Netzen; Lage, Sichtbarkeit und Leuchten je Teil stehen in einer Zustandstextur.
import * as THREE from 'three';
import {sprintf} from './nasalrt.js';
const V3=THREE.Vector3,D=Math.PI/180;
export async function gunzip(buf){const s=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(s).arrayBuffer();}
// Spaltenweise Differenzen, Bytes getrennt (siehe planes() in ckpack.py)
/* 17.34: nach 7 ms kurz Pause – sonst ruckelte es beim Laden eines grossen Cockpits bis 0,2 s */let planT=0;async function plan(u8,off,len,n,c,w){const A=w===1?Uint8Array:w===2?Uint16Array:Uint32Array,o=new A(n*c),T=n*c;for(let k=0;k<c;k++){if(performance.now()-planT>7){await new Promise(r=>setTimeout(r,0));planT=performance.now();}let s=0;for(let i=0;i<n;i++){const j=off+k*n+i;let v=u8[j];if(w>1)v|=u8[j+T]<<8;if(w>2)v|=u8[j+2*T]<<16|u8[j+3*T]<<24;s=(s+v)|0;o[i*c+k]=s;}}return o;}
export const LIGHT_VS=`
attribute vec4 aP;attribute vec4 aN;attribute vec4 aC;attribute vec4 aL;attribute vec2 aU;
uniform sampler2D tS;uniform vec3 uMin;uniform float uExt;uniform vec4 uUV;uniform float uHov;uniform float uGuide;
varying vec3 vP;varying vec3 vN;varying vec2 vU;varying vec4 vC;varying vec4 vL;varying vec4 vE;varying float vR;varying vec3 vV;
void main(){int id=int(aP.w*65535.0+0.5);vec3 p=aP.xyz*uExt+uMin,n=normalize(aN.xyz);vE=vec4(0.0);
 vec4 r0=texelFetch(tS,ivec2(0,id),0),r1=texelFetch(tS,ivec2(1,id),0),r2=texelFetch(tS,ivec2(2,id),0),e=texelFetch(tS,ivec2(3,id),0);
 if(e.w<0.5){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
 vec4 q=vec4(p,1.0);p=vec3(dot(r0,q),dot(r1,q),dot(r2,q));n=normalize(vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n)));
 float fi=float(id);vE=vec4(e.xyz,id>0?(abs(fi-uHov)<0.5?1.0:0.0)+(abs(fi-uGuide)<0.5?2.0:0.0):0.0);
 vP=p;vN=n;vec4 tx=texelFetch(tS,ivec2(4,id),0);vU=aU*uUV.zw+uUV.xy;if(tx.z!=0.0){float cs=cos(tx.z),sn=sin(tx.z);vec2 q2=vU-0.5;vU=vec2(cs*q2.x-sn*q2.y,sn*q2.x+cs*q2.y)+0.5;}vU+=tx.xy;vC=aC;vL=aL;vR=aN.w;vec4 mv=modelViewMatrix*vec4(p,1.0);vV=-mv.xyz*mat3(modelViewMatrix);gl_Position=projectionMatrix*mv;}`;
export const LIGHT_FS=`
uniform sampler2D tM;uniform float uMap;uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uSky;uniform vec3 uGnd;uniform vec3 uAmb;uniform float uT;uniform float uTr;
uniform highp sampler2DShadow tD;uniform mat4 uSM;uniform float uSh;uniform vec4 uLp[6];uniform vec4 uLd[6];uniform vec3 uLc[6];uniform float uBack;uniform float uFlat,uBel,uSchr;uniform mediump sampler3D tK;
varying vec3 vP;varying vec3 vN;varying vec2 vU;varying vec4 vC;varying vec4 vL;varying vec4 vE;varying float vR;varying vec3 vV;
float schatten(vec3 p,vec3 n){if(uSh<0.5)return 1.0;float g=1.0-max(dot(n,uSun),0.0);vec4 s=uSM*vec4(p+n*(0.0025+0.007*g),1.0);vec3 c=s.xyz*0.5+0.5;if(c.x<0.0||c.x>1.0||c.y<0.0||c.y>1.0)return 1.0;c.z-=0.0006+0.0008*g;
 // Vogel-Spirale mit gedrehtem Rauschen, Halbschatten rund 5 mm
 float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))*6.2832,o=0.0,R=0.0018;vec2 w=vec2(cos(a),sin(a))*R;
 // 17.22 (Punkt 129): zuerst vier Proben am Rand; sind sich alle einig, steht der Schatten fest (fast überall)
 o=texture(tD,vec3(c.xy+w,c.z))+texture(tD,vec3(c.xy-w,c.z))+texture(tD,vec3(c.xy+vec2(-w.y,w.x),c.z))+texture(tD,vec3(c.xy+vec2(w.y,-w.x),c.z));if(o<0.001)return 0.0;if(o>3.999)return 1.0;
 o=0.0;for(int i=0;i<10;i++){float f=float(i)+0.5,r=sqrt(f*0.1)*R,t=f*2.39996+a;o+=texture(tD,vec3(c.xy+vec2(cos(t),sin(t))*r,c.z));}return o*0.1;}
/* 17.39 (247): Beschriftete Tafeln mit vier Proben je Bildpunkt aus der nächstfeineren Stufe – scharf ohne zerfranste Buchstaben. Stoffe und Lacke (immer 512×512) brauchen das nicht. */
vec4 tafel(vec2 u){vec2 a=dFdx(u),b=dFdy(u);
#ifdef FEIN
 vec2 t=vec2(textureSize(tM,0)),p=a*t,q=b*t;if(t.x*t.y!=262144.0&&max(dot(p,p),dot(q,q))>1.0){vec2 v=a*0.125+b*0.375,w=a*0.375-b*0.125;a*=0.5;b*=0.5;return 0.25*(textureGrad(tM,u+v,a,b)+textureGrad(tM,u-v,a,b)+textureGrad(tM,u+w,a,b)+textureGrad(tM,u-w,a,b));}
#endif
 return textureGrad(tM,u,a*0.65,b*0.65);}
void main(){vec4 m=uMap>0.5?tafel(vU):vec4(1.0);vec3 al=m.rgb*pow(vC.rgb,vec3(2.2));float a=m.a*vC.a;if(a<0.03)discard;
 vec3 n=normalize(gl_FrontFacing?vN:-vN),v=normalize(vV);float ao=vL.x,sk=vL.y*vL.y,gr=vL.z*vL.z,gl=clamp(vR*2.0,0.0,1.0),ru=mix(0.82,0.32,gl);
 // 16.26 (Punkt 14): Oberfläche – feine Körnung, Flecken und Abrieb aus einer kleinen Rausch-Textur im Raum; Schmutz sammelt sich in den Ecken
 vec4 k1=texture(tK,vP*34.0)*2.0-1.0,k2=texture(tK,vP*3.1+0.37);float mt=1.0-0.75*gl;
 n=normalize(n+(k1.xyz-n*dot(k1.xyz,n))*0.075*mt);al*=(0.95+0.10*k2.a)*(1.0+0.05*k1.a*mt)*mix(0.84,1.0,smoothstep(0.08,0.55,ao));ru=clamp(ru+0.20*(k2.a-0.5),0.18,0.95);
 // Himmel und Boden durch die Scheiben, dazu Streulicht im Raum (mit Verdeckung)
 vec3 L=uSky*sk+uGnd*gr+uAmb*(0.35+0.65*ao)*ao;
 vec3 S=vec3(0.0);float nl=dot(n,uSun);if(nl>0.0&&uSunC.g>0.004){float sh=schatten(vP,n);if(sh>0.0){L+=uSunC*nl*sh;
 vec3 h=normalize(uSun+v);float nh=max(dot(n,h),0.0),k=ru*ru,dd=nh*nh*(k*k-1.0)+1.0,sp=k*k/(3.14159*dd*dd)*0.04*(1.0+5.0*gl);S=uSunC*nl*sh*min(sp,6.0);}}
 // Spiegelung des Himmels in glatten Teilen
 vec3 r=reflect(-v,n);float f5=1.0-max(dot(n,v),0.0),f2=f5*f5,fr=0.03+0.25*f2*f2*f5;S+=mix(uGnd,uSky,smoothstep(-0.2,0.5,r.y))*fr*(0.25+gl)*ao*max(sk*1.6,0.08);
 for(int i=0;i<6;i++){vec3 lc=uLc[i];if(lc.r+lc.g<0.001)break;/* nach Helligkeit sortiert */vec3 d=uLp[i].xyz-vP;float l2=dot(d,d);d*=inversesqrt(l2);float w=dot(n,d)*0.8+0.2;if(w<=0.0)continue;w/=0.25+l2*uLp[i].w;if(uLd[i].w>0.0)w*=smoothstep(uLd[i].w,mix(uLd[i].w,1.0,0.5),dot(-d,uLd[i].xyz));if(w*lc.r<0.0006)continue;L+=lc*w*ao;
  if(gl>0.02){float q=max(dot(n,normalize(d+v)),0.0);q*=q;q*=q;q*=q;S+=lc*(w*q*q*q*0.25*gl);}}
 vec3 c=al*L+S*(1.0-uFlat)+al*vE.rgb+al*vL.w*0.6;
 if(uSchr*uBel>0.001)c+=vec3(1.0,0.90,0.72)*uSchr*uBel*smoothstep(0.34,0.72,min(m.r,min(m.g,m.b)))*(0.55+0.45*m.rgb);/* 16.26 (Punkt 18): durchleuchtete Beschriftung bei Nacht */
 float f=vE.w;if(f>0.5)c+=vec3(1.0,0.78,0.25)*(f>1.5?0.28+0.28*sin(uT*7.0):0.10)*(0.4+al);
 gl_FragColor=vec4(c,uTr>0.5?a:1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const SCR_FS=`uniform sampler2D tM;uniform float uB;uniform vec3 uRef;uniform mediump sampler3D tK;varying vec3 vP;varying vec2 vU;varying vec3 vN;varying vec3 vV;
void main(){vec3 c=texture2D(tM,vU,-0.6).rgb*uB;vec3 v=normalize(vV),n=normalize(vN);float f=0.015+0.35*pow(1.0-max(dot(n,v),0.0),4.0);/* Himmel im Glas: oben heller; Fingerspuren und Staub */vec3 r=reflect(-v,n);float w=texture(tK,vP*7.0).a,st=smoothstep(0.62,0.9,texture(tK,vP*41.0).a);c+=uRef*(f*(0.55+0.9*smoothstep(-0.25,0.65,r.y))*(0.75+0.5*w)+0.004+0.010*st*smoothstep(0.45,0.8,w));gl_FragColor=vec4(c,1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// Rausch-Textur 32³ (nahtlos): rgb = Neigung, a = Höhe
let TK=null;function rausch(){if(TK)return TK;const n=32,h=new Float32Array(n*n*n);let sd=7;const zu=()=>((sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff);
  for(const [z,g] of [[4,.30],[8,.30],[16,.25],[32,.15]]){const L=new Float32Array(z*z*z).map(zu),f=z/n,A=(i,j,k)=>L[((i%z)*z+(j%z))*z+k%z];for(let i=0,q=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++,q++){const x=i*f,y=j*f,w=k*f,a=x|0,b=y|0,c=w|0,s=t=>t*t*(3-2*t),u=s(x-a),v=s(y-b),t=s(w-c),m=(p,r,e)=>p+(r-p)*e;h[q]+=g*m(m(m(A(a,b,c),A(a,b,c+1),t),m(A(a,b+1,c),A(a,b+1,c+1),t),v),m(m(A(a+1,b,c),A(a+1,b,c+1),t),m(A(a+1,b+1,c),A(a+1,b+1,c+1),t),v),u);}}
  const H=(i,j,k)=>h[(((i+n)%n)*n+(j+n)%n)*n+(k+n)%n],d=new Uint8Array(n*n*n*4),c=v=>Math.max(0,Math.min(255,Math.round(v)));for(let i=0,q=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++,q+=4){d[q]=c(127.5+(H(i,j,k-1)-H(i,j,k+1))*520);d[q+1]=c(127.5+(H(i,j-1,k)-H(i,j+1,k))*520);d[q+2]=c(127.5+(H(i-1,j,k)-H(i+1,j,k))*520);d[q+3]=c(127.5+(H(i,j,k)-.5)*430);}
  TK=new THREE.Data3DTexture(d,n,n,n);TK.format=THREE.RGBAFormat;TK.type=THREE.UnsignedByteType;TK.wrapS=TK.wrapT=TK.wrapR=THREE.RepeatWrapping;TK.minFilter=THREE.LinearMipmapLinearFilter;TK.magFilter=THREE.LinearFilter;TK.generateMipmaps=true;TK.needsUpdate=true;return TK;}
export async function loadCockpit(raw,o={}){// raw: ArrayBuffer (entpackt); o: {screens:{name:canvas}, low}
  const dv=new DataView(raw),jl=dv.getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,jl))),base=4+jl,u8=new Uint8Array(raw),blob=q=>new Uint8Array(raw,base+q[0],q[1]);
  const pause=()=>new Promise(r=>setTimeout(r,0));
  const NO=J.obj.length,root=new THREE.Group(),SD=new Float32Array(NO*20),tS=new THREE.DataTexture(SD,5,NO,THREE.RGBAFormat,THREE.FloatType);tS.magFilter=tS.minFilter=THREE.NearestFilter;
  for(let i=0;i<NO;i++){SD[i*20]=SD[i*20+5]=SD[i*20+10]=1;SD[i*20+15]=1;}
  const U={uBel:{value:0},tS:{value:tS},tK:{value:rausch()},uMin:{value:new V3(...J.min)},uExt:{value:J.ext},uHov:{value:-1},uGuide:{value:-1},uSun:{value:new V3(0,1,0)},uSunC:{value:new THREE.Color(1,1,1)},uSky:{value:new THREE.Color()},uGnd:{value:new THREE.Color()},uAmb:{value:new THREE.Color()},uT:{value:0},tD:{value:null},uSM:{value:new THREE.Matrix4()},uSh:{value:0},uBack:{value:0},uFlat:{value:0},
    uLp:{value:Array.from({length:6},()=>new THREE.Vector4())},uLd:{value:Array.from({length:6},()=>new THREE.Vector4(0,-1,0,0))},uLc:{value:Array.from({length:6},()=>new V3())},uRef:{value:new THREE.Color()}};
  // Texturen
  const TX={},lad=async([k,q])=>{const b=new Blob([blob(q)],{type:'image/webp'});let im;const mx=o.low?512:4096;try{im=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',...(Math.max(q[2],q[3])>mx?{resizeWidth:Math.round(q[2]*mx/Math.max(q[2],q[3])),resizeHeight:Math.round(q[3]*mx/Math.max(q[2],q[3])),resizeQuality:'high'}:{})});}catch(e){im=await new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=URL.createObjectURL(b);});}
    const t=new THREE.Texture(im);t.flipY=!(typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=o.low?4:16;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;if(o.low&&im.close)t.onUpdate=()=>{t.onUpdate=null;im.close();};t.needsUpdate=true;TX[k]=t;};
  // 16.35: am Handy eine Textur nach der anderen – alle gleichzeitig auspacken brauchte bis 240 MB auf einen Schlag
  if(o.low)for(const e of Object.entries(J.tex))await lad(e);else await Promise.all(Object.entries(J.tex).map(lad));
  if(typeof FontFace!=='undefined')await Promise.all(Object.entries(J.fonts).map(async([k,q])=>{try{const f=new FontFace('ck'+k,blob(q).slice().buffer);await f.load();document.fonts.add(f);}catch(e){console.warn('Schrift',k,e.message);}}));
  // Netze
  const PK=[],meshes=[],scrM={},blank=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);blank.needsUpdate=true;
  const shadowGeo=[];
  for(const g of J.g){const p=await plan(u8,base+g.p[0][0],g.p[0][1],g.n,4,2),uv=await plan(u8,base+g.p[1][0],g.p[1][1],g.n,2,2),c=await plan(u8,base+g.p[2][0],g.p[2][1],g.n,12,1),ix=await plan(u8,base+g.p[3][0],g.p[3][1],g.i,1,4);await pause();
    const N=new Int8Array(g.n*4),C=new Uint8Array(g.n*4),L=new Uint8Array(g.n*4);for(let i=0;i<g.n;i++)for(let k=0;k<4;k++){N[i*4+k]=c[i*12+k];C[i*4+k]=c[i*12+4+k];L[i*4+k]=c[i*12+8+k];}
    const geo=new THREE.BufferGeometry();geo.setAttribute('aP',new THREE.BufferAttribute(p,4,true));geo.setAttribute('aN',new THREE.BufferAttribute(N,4,true));geo.setAttribute('aC',new THREE.BufferAttribute(C,4,true));geo.setAttribute('aL',new THREE.BufferAttribute(L,4,true));geo.setAttribute('aU',new THREE.BufferAttribute(uv,2,true));geo.setIndex(new THREE.BufferAttribute(g.n<65536?new Uint16Array(ix):ix,1));
    const scr=g.t.startsWith('scr:')?g.t.slice(4):null,un={...U,uUV:{value:new THREE.Vector4(...g.u)},tM:{value:TX[g.t]||blank},uMap:{value:TX[g.t]?1:0},uTr:{value:g.a},uSchr:{value:g.b?1:0}};
    let mat;if(scr){un.uB={value:0};mat=new THREE.ShaderMaterial({uniforms:un,vertexShader:LIGHT_VS,fragmentShader:SCR_FS,side:THREE.DoubleSide,...(/^hud/.test(scr)?{transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}:{})});scrM[scr]=mat;}
    else mat=new THREE.ShaderMaterial({uniforms:un,vertexShader:LIGHT_VS,fragmentShader:LIGHT_FS,defines:o.low?{}:{FEIN:1},transparent:!!g.a,depthWrite:!g.a,side:g.d||g.a?THREE.DoubleSide:THREE.FrontSide,polygonOffset:!!g.a,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;m.name=g.t;m.renderOrder=g.a?2:0;root.add(m);meshes.push(m);if(!g.a&&!scr)shadowGeo.push(m);
    for(const[id,f,n]of g.r)(PK[id]||(PK[id]=[])).push({p,ix,f,n,a:!!g.a});}
  const mn=J.min,ex=J.ext;
  // Texte (Ziffernanzeigen): ein gemeinsames Bild, je Text ein Feld
  const TXT={n:J.texts.length,last:[],cv:null,tex:null};
  if(TXT.n&&typeof document!=='undefined'){const cols=4,rows=Math.ceil(TXT.n/cols),cw=256,ch=48,cv=TXT.cv=document.createElement('canvas');cv.width=1024;cv.height=Math.max(64,Math.pow(2,Math.ceil(Math.log2(rows*ch))));const t=TXT.tex=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;
    const pos=[],uv=[],idx=[],col=TXT.col=new Float32Array(TXT.n*12);J.texts.forEach((q,i)=>{const h=q.s*1.25,w=h*cw/ch,[ax,ay]=q.al.split('-'),x0=ax==='left'?0:ax==='right'?-w:-w/2,y0=ay==='top'?-h:ay==='bottom'||ay==='baseline'?-h*0.1:-h/2,m=q.m,cx=i%cols*cw,cy=Math.floor(i/cols)*ch;
      for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){const X=x0+a*w,Y=y0+b*h;/* Text liegt in FG-Ebene x-y → Spielachsen (y,z,x) */const fx=X,fy=Y;pos.push(m[2]*fx+m[0]*fy+m[3],m[6]*fx+m[4]*fy+m[7],m[10]*fx+m[8]*fy+m[11]);uv.push((cx+a*cw)/cv.width,1-(cy+(1-b)*ch)/cv.height);}idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.frustumCulled=false;m.renderOrder=3;root.add(m);TXT.m=m;TXT.geo=g;TXT.cols=cols;TXT.cw=cw;TXT.ch=ch;}
  return{J,root,U,SD,tS,PK,meshes,scrM,TXT,TX,mn,ex,blob,shadowGeo,NO,extra:k=>J.extra[k]?new TextDecoder().decode(blob(J.extra[k])):null};
}
// ---------- Betrieb: Animationen, Klicks ----------
export function runCockpit(K,P,fns,o={}){const J=K.J,NODE=J.props.map(p=>P.node(p)),num=v=>typeof v==='number'?v:v===true||v==='true'?1:v?+v||0:0;
  const truth=v=>v===true||typeof v==='number'&&v!==0||typeof v==='string'&&v!==''&&v!=='0'&&v!=='false';
  const val=e=>Array.isArray(e)&&e[0]==='p'?NODE[e[1]].v:e;
  const cond=c=>{if(c===null||c===undefined)return true;if(typeof c==='boolean')return c;switch(c[0]){case'p':return truth(NODE[c[1]].v);case'not':return!cond(c[1]);case'and':for(let i=1;i<c.length;i++)if(!cond(c[i]))return false;return true;case'or':for(let i=1;i<c.length;i++)if(cond(c[i]))return true;return false;
    default:{let a=val(c[1]),b=val(c[2]);if(typeof a!=='string'||typeof b!=='string'){a=num(a);b=num(b);}switch(c[0]){case'==':return a===b;case'!=':return a!==b;case'>':return a>b;case'<':return a<b;case'>=':return a>=b;case'<=':return a<=b;}return false;}}};
  const ip=(T,x)=>{const n=T.length;if(!n)return 0;if(x<=T[0][0])return T[0][1];if(x>=T[n-1][0])return T[n-1][1];let i=1;while(T[i][0]<x)i++;const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1);};
  // je Objekt die Liste seiner Bewegungen (Reihenfolge = aussen nach innen) und Sichtbarkeiten
  const MV=Array.from({length:K.NO},()=>null),SEL=Array.from({length:K.NO},()=>null),MAT=Array.from({length:K.NO},()=>null),TXA=[],PICK=new Map(),anim=[],TSEL=[];
  for(const a of J.ani){const t=a.t,mv=(t==='rotate'||t==='knob'||t==='translate'||t==='slider'||t==='spin'||t==='scale')&&a.a;if(mv){const e={a,w:t==='translate'||t==='slider'?1:t==='scale'?2:0,v:NaN,m:null,c:a.if!==undefined};anim.push(e);for(const i of a.o)if(i>0)(MV[i]||(MV[i]=[])).push(e);}
    if(t==='textranslate'||t==='texrotate'||t==='texmultiple')TXA.push({a,v:[],d:t==='texmultiple'?a.tm:[a]});
    if(t==='select')for(const i of a.o){if(i>0)(SEL[i]||(SEL[i]=[])).push(a.if??true);else(TSEL[-1-i]||(TSEL[-1-i]=[])).push(a.if??true);}
    if(t==='material'&&a.e)for(const i of a.o)if(i>0)(MAT[i]||(MAT[i]=[])).push(a);
    if(a.act||a.inc||a.dec)for(const i of a.o)if(i>0){if(!PICK.has(i))PICK.set(i,[]);PICK.get(i).push(a);}}
  // eigene Bedienung je Teil (Name oder Gruppe): ersetzt die der Vorlage
  if(o.knopf)J.obj.forEach((q,i)=>{if(!i)return;let k=o.knopf[q.n];if(!k)for(const g of q.g||[])if(o.knopf[g]){k=o.knopf[g];break;}if(k)PICK.set(i,[{t:'js',k,l:k.tipp,act:[]}]);});
  if(o.ohne)J.obj.forEach((q,i)=>{if(i&&o.ohne(q.n,q.g||[]))PICK.delete(i);});
  const M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),ax=new V3(),SD=K.SD;const OM=Array.from({length:K.NO},()=>null);
  let spT=0,spD=0;function mat(e){const a=e.a;let v=a.p!==undefined?num(NODE[a.p].v):0;if(a.t==='spin'){e.sp=((e.sp||0)+v*(a.f??1)*6*spD)%360;v=e.sp/(a.f||1);}if(e.c&&!cond(a.if))v=0;else if(a.i)v=ip(a.i,v);else{v=v*(a.f??1)+(e.w?a.om??0:a.od??0);if(a.mn!==undefined&&v<a.mn)v=a.mn;if(a.mx!==undefined&&v>a.mx)v=a.mx;}
    if(v===e.v)return false;e.v=v;const m=e.m||(e.m=new THREE.Matrix4());if(e.w===1)m.makeTranslation(a.a[0]*v,a.a[1]*v,a.a[2]*v);else if(e.w===2)m.identity();else{ax.set(...a.a);m.makeRotationAxis(ax,v*D);const c=a.c;M2.makeTranslation(-c[0],-c[1],-c[2]);m.multiply(M2);M2.makeTranslation(c[0],c[1],c[2]);m.premultiply(M2);}return true;}
  let first=true;
  // Trommeln und Laufbänder: Verschiebung bzw. Drehung der Textur (FlightGear textranslate/texrotate, auch gestuft und mit «scroll»)
  const stufe=(v,a)=>{if(a.st){const q=Math.floor(v/a.st),m=v-q*a.st;v=q*a.st;if(a.sc&&m>a.st-a.sc)v+=(m-(a.st-a.sc))/a.sc*a.st;}return v;};
  function texAnim(){let ch=false;for(const T of TXA){let u=0,w=0,r=0;for(const a of T.d){let v=a.p!==undefined?num(NODE[a.p].v):0;if(T.a.if!==undefined&&!cond(T.a.if))v=0;if(a.bias)v+=a.bias;v=stufe(v,a);if(a.i)v=ip(a.i,v);else{v=v*(a.f??1)+(a.o0??0);if(a.mn!==undefined&&v<a.mn)v=a.mn;if(a.mx!==undefined&&v>a.mx)v=a.mx;}if(a.r)r+=v*D;else{u+=v*a.ax[0];w+=v*a.ax[1];}}
      if(T.v[0]!==u||T.v[1]!==w||T.v[2]!==r){T.v=[u,w,r];for(const i of T.a.o)if(i>0){const b=i*20+16;SD[b]=u%1;SD[b+1]=w%1;SD[b+2]=r;}ch=true;}}return ch;}
  function update(){let ch=first;{const t=performance.now()/1000;spD=Math.min(0.1,t-spT);spT=t;}if(TXA.length&&texAnim())ch=true;for(const e of anim)e.d=mat(e);
    for(let i=1;i<K.NO;i++){const L=MV[i],b=i*20;if(L){let d=first;for(const e of L)if(e.d)d=true;if(d){M.copy(L[0].m);for(let k=1;k<L.length;k++)M.multiply(L[k].m);const e=M.elements;SD[b]=e[0];SD[b+1]=e[4];SD[b+2]=e[8];SD[b+3]=e[12];SD[b+4]=e[1];SD[b+5]=e[5];SD[b+6]=e[9];SD[b+7]=e[13];SD[b+8]=e[2];SD[b+9]=e[6];SD[b+10]=e[10];SD[b+11]=e[14];OM[i]=(OM[i]||new THREE.Matrix4()).copy(M);ch=true;}}
      const S=SEL[i];if(S){let v=1;for(const c of S)if(!cond(c)){v=0;break;}if(SD[b+15]!==v){SD[b+15]=v;ch=true;}}
      const E=MAT[i];if(E&&SD[b+15]){let r=0,g=0,l=0;for(const a of E){if(a.if!==undefined&&!cond(a.if))continue;const f=a.p!==undefined?num(NODE[a.p].v):1,k=a.e[3]*f;const q=a.ep;r=(q&&q.r!==undefined?num(NODE[q.r].v)*(a.e[0]||1):a.e[0])*k;g=(q&&q.g!==undefined?num(NODE[q.g].v)*(a.e[1]||1):a.e[1])*k;l=(q&&q.b!==undefined?num(NODE[q.b].v)*(a.e[2]||1):a.e[2])*k;}
        r*=EM;g*=EM;l*=EM;if(SD[b+12]!==r||SD[b+13]!==g||SD[b+14]!==l){SD[b+12]=r;SD[b+13]=g;SD[b+14]=l;ch=true;}}}
    if(ch)K.tS.needsUpdate=true;first=false;texte();}
  const EM=o.em??1.6;
  function texte(){const T=K.TXT;if(!T.cv)return;let ch=false,cc=false;const x=T.ctx||(T.ctx=T.cv.getContext('2d'));
    J.texts.forEach((q,i)=>{let on=q.if===undefined||cond(q.if);if(on&&q.ifs)for(const c of q.ifs)if(!cond(c)){on=false;break;}if(on&&TSEL[i])for(const c of TSEL[i])if(!cond(c)){on=false;break;}
      let s='';if(on){if(q.t==='literal')s=q.x||'';else{let v=q.p!==undefined?NODE[q.p].v:'';if(q.t==='number-value'){v=num(v)*(q.scale??1)+(q.offset??0);s=sprintf(q.f||'%f',v);}else s=v===undefined?'':q.f?sprintf(q.f,v):String(v);}}
      const e=q.e||[1,1,1],k=on?(q.ep!==undefined?num(NODE[q.ep].v):1):0,c=T.col,b=i*12;if(c[b]!==e[0]*k||c[b+1]!==e[1]*k||c[b+2]!==e[2]*k){for(let j=0;j<4;j++){c[b+j*3]=e[0]*k;c[b+j*3+1]=e[1]*k;c[b+j*3+2]=e[2]*k;}cc=true;}
      if(T.last[i]===s)return;T.last[i]=s;ch=true;const X=i%T.cols*T.cw,Y=Math.floor(i/T.cols)*T.ch;x.clearRect(X,Y,T.cw,T.ch);if(!s)return;x.fillStyle='#fff';const f=/7Seg|DSEG/.test(q.font)?'ckSeg7':/RMP/.test(q.font)?'ckRMP':'Arial';x.font=`${T.ch*0.8}px ${f}`;const h=q.al.split('-')[0];x.textAlign=h==='left'?'left':h==='right'?'right':'center';x.textBaseline='middle';x.fillText(s,X+(h==='left'?2:h==='right'?T.cw-2:T.cw/2),Y+T.ch/2);});
    if(ch)T.tex.needsUpdate=true;if(cc)T.geo.attributes.color.needsUpdate=true;}
  // ---------- Bedienung ----------
  const warn=(b,e)=>{if(o.dbg)console.warn('Taste',J.ani.indexOf(b),e);};
  function exec(b,dir,a){if(b.if!==undefined&&!cond(b.if))return;const n=b.p!==undefined?NODE[b.p]:null;const V=b.v;
    switch(b.c){case'nasal':try{if(o.setarg)o.setarg(dir);fns[b.f]();}catch(e){warn(a,e);}break;
      case'property-toggle':n.set(!truth(n.v));break;
      case'property-assign':n.set(V?val(V[0]):b.p2!==undefined?NODE[b.p2].v:0);break;
      case'property-swap':{const t=n.v;n.set(NODE[b.p2].v);NODE[b.p2].set(t);break;}
      case'property-adjust':{let s=b.step!==undefined?b.step:(b.factor??1)*dir;if(b.step!==undefined&&dir<0&&a.act&&!a.inc)s=-s;let v=num(n.v)+s;const lo=b.min??-1e30,hi=b.max??1e30;if(b.w&&b.max!==undefined){const r=hi-lo;while(v>=hi)v-=r;while(v<lo)v+=r;}else v=Math.min(hi,Math.max(lo,v));n.set(Math.abs(v)<1e-9?0:+v.toFixed(6));break;}
      case'property-cycle':{const L=(V||[0,1]).map(x=>x==='true'?true:x==='false'?false:x),cur=n.v;let i=L.findIndex(x=>typeof x==='boolean'?truth(cur)===x:typeof x==='number'?Math.abs(num(val(x))-num(cur))<1e-4:val(x)===cur);const m=L.length;if(i<0)i=dir>0?-1:0;i+=dir>0?1:-1;const wr=a.t==='pick'||b.w;i=wr?(i+m)%m:Math.max(0,Math.min(m-1,i));n.set(val(L[i]));break;}
      case'property-multiply':n.set(num(n.v)*(b.factor??1));break;default:break;}
    if(o.nach)o.nach(b.p!==undefined?J.props[b.p]:null,n?n.v:null);}
  const run=(L,dir,a)=>{for(const b of L||[])exec(b,dir,a);};
  const act={// ein Klick bzw. eine Raste
    down(id){for(const a of PICK.get(id)||[])if(a.k){if(a.k.klick)a.k.klick();else if(a.k.rast)a.k.rast(1);}for(const a of PICK.get(id)||[])if(a.t==='pick')for(const x of a.act||[])if(!x.b.length||x.b.includes(0))run(x.d,1,a);},
    up(id){for(const a of PICK.get(id)||[])if(a.k&&a.k.los)a.k.los();for(const a of PICK.get(id)||[])if(a.t==='pick')for(const x of a.act||[])if(!x.b.length||x.b.includes(0))run(x.u,1,a);},
    rechts(id){return(PICK.get(id)||[]).some(a=>a.k?a.k.zieh:a.t==='pick'&&(a.act||[]).some(x=>x.b.includes(1))||a.sact);},rechtsDown(id){let ok=false;for(const a of PICK.get(id)||[]){if(a.k){if(a.k.zieh){a.k.zieh();ok=true;}continue;}for(const x of a.act||[])if(x.b&&x.b.includes(1)){run(x.d,1,a);ok=true;}if(a.sact){run(a.sact,1,a);ok=true;}}return ok;},rechtsUp(id){for(const a of PICK.get(id)||[])for(const x of a.act||[])if(x.b&&x.b.includes(1))run(x.u,1,a);},
    rast(id,dir){let ok=false;for(const a of PICK.get(id)||[]){if(a.k){if(a.k.rast){a.k.rast(dir);ok=true;}continue;}if(a.t==='pick'){const w=(a.act||[]).filter(x=>x.b.includes(dir>0?3:4));if(w.length){for(const x of w){run(x.d,dir,a);run(x.u,dir,a);}ok=true;}continue;}const L=dir>0?a.inc||a.cw:a.dec||a.ccw;if(L){run(L,dir,a);ok=true;}else if(a.act)for(const x of a.act){run(x.d,dir,a);ok=true;}if(a.rel)run(a.rel,dir,a);}return ok;},
    wechsel(id){const w=()=>(PICK.get(id)||[]).map(a=>[...(a.act||[]).flatMap(x=>x.d||[]),...(a.inc||[]),...(a.dec||[])].map(b=>b.p!==undefined?NODE[b.p].v:'').join()).join('|')+JSON.stringify(o.stand?o.stand():0),r=act.ri||(act.ri=new Map()),d=r.get(id)||1,v=w();act.rast(id,d);if(w()===v){r.set(id,-d);act.rast(id,-d);}},
    shift(id,dir){for(const a of PICK.get(id)||[]){const L=dir>0?a.incs:a.decs;if(L)run(L,dir,a);else if(a.sact)run(a.sact,dir,a);}},
    hebel(id){return(PICK.get(id)||[]).some(a=>a.k&&a.k.hebel);},
    dreh(id){return(PICK.get(id)||[]).some(a=>a.k?a.k.rast:a.t!=='pick'&&(a.act||a.inc||a.dec)||(a.act||[]).some(x=>x.b.includes(3)));},klick(id){return(PICK.get(id)||[]).some(a=>a.k?a.k.klick:a.t==='pick'&&(a.act||[]).some(x=>!x.b.length||x.b.includes(0)));},wdh(id){return(PICK.get(id)||[]).some(a=>a.t==='pick'&&(a.act||[]).some(x=>x.r));},
    name(id){for(const a of PICK.get(id)||[])if(a.l)return typeof a.l==='function'?a.l():a.l;if(o.tipp){const ps=[];for(const a of PICK.get(id)||[])for(const b of [...(a.act||[]).flatMap(x=>x.d||[]),...(a.inc||[]),...(a.dec||[])])if(b.p!==undefined&&!/sim\/sound|translate|click$/.test(J.props[b.p]))ps.push(J.props[b.p]);return o.tipp(id,J.obj[id],ps);}return null;},ids:n=>{const r=[];J.obj.forEach((q,i)=>{if(q.n===n)r.push(i);});return r;}};
  // Strahl (Cockpit-Koordinaten) gegen die bedienbaren Teile: erst Kiste, dann Dreiecke
  const box=new THREE.Box3(),ray=new THREE.Ray(),lr=new THREE.Ray(),inv=new THREE.Matrix4(),hit=new V3(),A=new V3(),B=new V3(),C=new V3(),mn=K.mn,sc=K.ex/65535;
  function pick(or,dir,max=2.4){let best=null,bd=max;ray.set(or,dir);for(const id of PICK.keys()){if(SD[id*20+15]<0.5)continue;const b=J.obj[id].b;if(!b||!K.PK[id])continue;let r=ray;if(OM[id]){inv.copy(OM[id]).invert();lr.copy(ray).applyMatrix4(inv);r=lr;}box.min.set(b[0]-0.002,b[1]-0.002,b[2]-0.002);box.max.set(b[3]+0.002,b[4]+0.002,b[5]+0.002);if(!r.intersectBox(box,hit)||hit.distanceTo(r.origin)>bd)continue;
      for(const q of K.PK[id])for(let t=q.f*3,e=(q.f+q.n)*3;t<e;t+=3){const p=q.p;let i=q.ix[t]*4;A.set(p[i]*sc+mn[0],p[i+1]*sc+mn[1],p[i+2]*sc+mn[2]);i=q.ix[t+1]*4;B.set(p[i]*sc+mn[0],p[i+1]*sc+mn[1],p[i+2]*sc+mn[2]);i=q.ix[t+2]*4;C.set(p[i]*sc+mn[0],p[i+1]*sc+mn[1],p[i+2]*sc+mn[2]);if(r.intersectTriangle(A,B,C,false,hit)){const d=hit.distanceTo(r.origin);if(d<bd){bd=d;best=id;}}}}
    // kleine Teile sind schwer zu treffen: Kiste allein zählt, wenn kein Dreieck getroffen wurde
    if(best===null){bd=max;for(const id of PICK.keys()){if(SD[id*20+15]<0.5)continue;const b=J.obj[id].b;if(!b||!K.PK[id])continue;const g=Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2]);if(g>0.05)continue;let r=ray;if(OM[id]){inv.copy(OM[id]).invert();lr.copy(ray).applyMatrix4(inv);r=lr;}box.min.set(b[0]-0.003,b[1]-0.003,b[2]-0.003);box.max.set(b[3]+0.003,b[4]+0.003,b[5]+0.003);if(r.intersectBox(box,hit)){const d=hit.distanceTo(r.origin);if(d<bd){bd=d;best=id;}}}}
    return best===null?null:{id:best,d:bd};}
  // 16.26 (Punkt 12): was liegt unter dem Strahl? Alle sichtbaren Flächen, auch Bildschirme; bei Bildschirmen dazu die Ecken der getroffenen Fläche
  function treffer(or,dir){let best=null,bd=3;ray.set(or,dir);const q=new V3(),n=new V3();for(const m of K.root.children){const g=m.geometry;if(!m.isMesh||!g||!g.attributes.aP||m.material.depthWrite===false)continue;const P=g.attributes.aP.array,I=g.index.array,u=v=>v.set(P[_i]*sc+mn[0],P[_i+1]*sc+mn[1],P[_i+2]*sc+mn[2]);let _i=0;for(let t=0;t<I.length;t+=3){_i=I[t]*4;const id=P[_i+3];if(id&&(OM[id]||SD[id*20+15]<0.5))continue;u(A);_i=I[t+1]*4;u(B);_i=I[t+2]*4;u(C);if(ray.intersectTriangle(A,B,C,false,q)){const d=q.distanceTo(or);if(d<bd&&d>0.05){bd=d;n.copy(B).sub(A).cross(C.clone().sub(A)).normalize();if(n.dot(dir)>0)n.negate();best={p:q.clone(),n:n.clone(),d,t,m,s:K.scrM[m.name.slice(4)]&&m.name.startsWith('scr:')?m.name.slice(4):null,e:null};}}}}
    if(best&&best.s){const P=best.m.geometry.attributes.aP.array,I=best.m.geometry.index.array,o=Math.floor(I[best.t]/4)*4,b=new THREE.Box3();for(let j=0;j<4&&(o+j)*4<P.length;j++)b.expandByPoint(q.set(P[(o+j)*4]*sc+mn[0],P[(o+j)*4+1]*sc+mn[1],P[(o+j)*4+2]*sc+mn[2]));best.e=b;}return best;}
  // Punkte auf einem Teil und freie Sicht darauf (für «zeigen» in der Checkliste): undurchsichtige Teile dazwischen verdecken
  function punkte(id,n=24){const o=[];let m=0;for(const q of K.PK[id]||[])m+=q.n;const s=Math.max(1,Math.floor(m/n));for(const q of K.PK[id]||[])for(let t=q.f;t<q.f+q.n;t+=s){const v=new V3();for(let j=0;j<3;j++){const i=q.ix[t*3+j]*4;v.x+=q.p[i];v.y+=q.p[i+1];v.z+=q.p[i+2];}v.multiplyScalar(sc/3);v.x+=mn[0];v.y+=mn[1];v.z+=mn[2];if(OM[id])v.applyMatrix4(OM[id]);o.push(v);}return o;}
  function frei(or,pt,id){const d0=pt.distanceTo(or)-0.006,dir=pt.clone().sub(or).normalize();ray.set(or,dir);for(let j=0;j<K.NO;j++){if(j===id||!K.PK[j]||j&&SD[j*20+15]<0.5)continue;const b=j&&J.obj[j].b;let r=ray;if(j&&OM[j]){inv.copy(OM[j]).invert();lr.copy(ray).applyMatrix4(inv);r=lr;}if(b){box.min.set(b[0]-0.002,b[1]-0.002,b[2]-0.002);box.max.set(b[3]+0.002,b[4]+0.002,b[5]+0.002);if(!r.intersectBox(box,hit))continue;}
      for(const q of K.PK[j]){if(q.a)continue;for(let t=q.f*3,e=(q.f+q.n)*3;t<e;t+=3){const p=q.p;let i=q.ix[t]*4;A.set(p[i]*sc+mn[0],p[i+1]*sc+mn[1],p[i+2]*sc+mn[2]);i=q.ix[t+1]*4;B.set(p[i]*sc+mn[0],p[i+1]*sc+mn[1],p[i+2]*sc+mn[2]);i=q.ix[t+2]*4;C.set(p[i]*sc+mn[0],p[i+1]*sc+mn[1],p[i+2]*sc+mn[2]);if(r.intersectTriangle(A,B,C,false,hit)&&hit.distanceTo(r.origin)<d0)return j||-1;}}}return 0;}
  return{update,act,pick,cond,NODE,PICK,OM,MV,punkte,frei,treffer};
}
