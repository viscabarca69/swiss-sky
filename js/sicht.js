// Verdecktes weglassen (17.0, Punkt 83): Was hinter einem Berg liegt, sieht man nicht – die Grafikkarte musste es bisher trotzdem rechnen.
// Rund um die Kamera wird der Horizont gerechnet: 192 Richtungen, je 46 Abstände (120 m bis 40 km), je Bild nur ein Achtel davon. Baumfelder, Häuserkacheln, Dörfer und Geländeteile,
// die ganz unter dieser Linie liegen, bekommen keine Ebene mehr (layers.mask = 0) und fallen aus dem Bild. Vorsichtig gerechnet: im Zweifel wird gezeichnet.
const NA=192,ND=46,D0=120,FK=1.135,RAND=16;
export function createSicht({scene,S,half,cell,n1,H}){
  const DI=new Float32Array(ND);for(let k=0;k<ND;k++)DI[k]=D0*Math.pow(FK,k);
  const T=new Float32Array(NA*ND).fill(-9),SI=new Float32Array(NA*3),CO=new Float32Array(NA*3);for(let a=0;a<NA;a++)for(let q=0;q<3;q++){const w=(a+(q-1)*.5+.5)/NA*2*Math.PI;SI[a*3+q]=Math.sin(w);CO[a*3+q]=Math.cos(w);}
  const W={an:true,weg:0,alle:0,dreiecke:0};let a0=0,voll=false,L=[],suche=0,zaehl=0;const p={x:0,y:0,z:0};
  const hoch=(x,z)=>{const i=((x+half)/cell+.5)|0,j=((z+half)/cell+.5)|0;return i<0||j<0||i>=n1||j>=n1?-1e4:H[j*n1+i];};
  // Horizont eines Achtels der Richtungen: tiefste Stelle über die Breite des Sektors, abzüglich Rand (das gezeichnete Gelände ist in der Ferne gröber als die Höhendaten)
  function horizont(cp,von,bis){for(let a=von;a<bis;a++){let m=-9;const o=a*3,b=a*ND;for(let k=0;k<ND;k++){const d=DI[k];let h=1e9;for(let q=0;q<3;q++){const x=cp.x+SI[o+q]*d,z=cp.z+CO[o+q]*d,v=Math.min(hoch(x,z),hoch(x+cell,z),hoch(x,z+cell));if(v<h)h=v;}
        const t=(h-RAND-d*.006-cp.y)/d;if(t>m)m=t;T[b+k]=m;}}}
  const TAU=2*Math.PI,LF=1/Math.log(FK);
  // Kreis (x,z,r) mit Oberkante oben: liegt er in allen Richtungen unter dem Horizont davor?
  W.verdeckt=(cp,x,z,r,oben)=>{const dx=x-cp.x,dz=z-cp.z,d=Math.hypot(dx,dz),nah=d-r;if(nah<400)return false;const k=Math.min(ND-1,Math.floor(Math.log((nah-60)/D0)*LF));if(k<2)return false;const t=(oben-cp.y)/(oben>cp.y?nah:d+r),w=Math.atan2(dx,dz),e=Math.asin(Math.min(1,r/d));
    let i=Math.floor((w-e)/TAU*NA)-1,j=Math.ceil((w+e)/TAU*NA)+1;if(j-i>=NA)return false;for(;i<=j;i++)if(T[((i%NA+NA)%NA)*ND+k]<=t)return false;return true;};
  const gross=(x,z,r)=>{let m=-1e4;const s=Math.max(cell,r/12);for(let a=-r;a<=r;a+=s)for(let b=-r;b<=r;b+=s)if(a*a+b*b<=(r+s)*(r+s))m=Math.max(m,hoch(x+a,z+b));return m;};
  // Liste der ruhenden grossen Netze: alle paar Sekunden neu suchen, Masse nur einmal je Netz
  let frei=0;const nimm=o=>{let q=o.__si;const g=o.geometry;if(q&&q.g===g&&q.n===(o.count|0))return q;if(frei--<=0)return null;/* je Durchgang nur wenige neu vermessen */const b=o.isInstancedMesh?o.boundingSphere:g.boundingSphere;if(!b||!(b.radius>0)||b.radius>6000)return null;const e=o.matrixWorld.elements,x=b.center.x*e[0]+b.center.z*e[8]+b.center.y*e[4]+e[12],z=b.center.x*e[2]+b.center.y*e[6]+b.center.z*e[10]+e[14];
    q=o.__si={g,n:o.count|0,x,z,r:b.radius+5,oben:g.boundingBox&&!o.isInstancedMesh?g.boundingBox.max.y+e[13]+2:gross(x,z,b.radius+80)+110};return q;};
  W.sammeln=()=>{const A=[];const tief=(o,t)=>{if(o.isMesh&&o.frustumCulled&&!o.userData.immer&&(!o.matrixAutoUpdate||o.isInstancedMesh&&o.instanceMatrix.usage!==35048)){const b=o.isInstancedMesh?o.boundingSphere:o.geometry&&o.geometry.boundingSphere;if(b&&b.radius>60)A.push(o);}if(t<2)for(const c of o.children)tief(c,t+1);};for(const o of scene.children)if(!o.isLight&&!o.isCamera)tief(o,0);L=A;return A.length;};
  const zeig=o=>{if(o.layers.mask===0)o.layers.mask=1;};
  W.alles=()=>{for(const o of L)zeig(o);W.weg=0;};
  W.tick=(cp,neu)=>{if(!W.an||cp.y>4600){if(voll){W.alles();voll=false;}return;}
    if(neu||!voll||Math.hypot(cp.x-p.x,cp.z-p.z)>400){horizont(cp,0,NA);voll=true;suche=0;}else{horizont(cp,a0,a0+NA/8);a0=(a0+NA/8)%NA;}p.x=cp.x;p.y=cp.y;p.z=cp.z;
    if(suche--<=0){const alt=L;W.sammeln();for(const o of alt)if(!o.parent)zeig(o);suche=50;}else if(++zaehl%4)return;
    let n=0;frei=60;for(const o of L){const q=nimm(o);if(q&&W.verdeckt(cp,q.x,q.z,q.r,q.oben)){o.layers.mask=0;n++;}else zeig(o);}W.weg=n;W.alle=L.length;};
  W.liste=()=>L;
  return W;}
