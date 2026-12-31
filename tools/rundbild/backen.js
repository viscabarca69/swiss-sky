// Rundbild eines Cockpits backen (läuft in der Seite, Spiel auf dem Computer mit geladenem 3D-Cockpit, G.cam = 1). Gibt {png,scr,fov,pit,yaw,k} zurück.
// Bild: abstandstreue Zylinderkarte, Gier +150° … −150° (links nach rechts), Nick +58° … −67°, linear /S kodiert als sRGB; Fenster und lebende Bildschirme durchsichtig.
window.__DRAW=1;await new Promise(r=>{let n=0;const h=()=>++n>4?r():requestAnimationFrame(h);requestAnimationFrame(h);});
const THREE=await import('three'),G=A.G,C=A.CK3.cur,K=C.K,R=A.renderer,W0=par.w||4096,JAW=150,HO=58,HU=67,H0=Math.round(W0*(HO+HU)/(2*JAW)),S=par.S||1.6,N=2048;
const root=K.root,elt=root.parent,pos=root.position.clone(),e=C.A.auge;const sc=new THREE.Scene();elt.remove(root);root.position.set(-e[0],-e[1],-e[2]);sc.add(root);const lay=[];root.traverse(o=>{lay.push([o,o.layers.mask]);o.layers.set(0);});const matr=()=>{sc.traverse(o=>{o.updateMatrix();if(o.parent)o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);else o.matrixWorld.copy(o.matrix);});};matr();/* tempo.js rechnet Matrizen nur noch für die Spielszene */
// lebende Bildschirme als Loch
const loch=new THREE.ShaderMaterial({vertexShader:C.K.meshes[0].material.vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.0);}',side:THREE.DoubleSide,blending:THREE.NoBlending}),alt=[],scr=[];
for(const m of K.meshes){const k=m.name.startsWith('scr:')?m.name.slice(4):null;if(!k)continue;if(/^hud/.test(k)){alt.push([m,m.material,m.visible]);m.visible=false;continue;}
  const art=/^pfdnd/.test(k)?'pn':/^(pfd|fnd)/.test(k)?'pfd':/^(nd|nav|mfd|gps|karte|efb|dmap)/.test(k)?'nd':null;if(!art||par.fest&&par.fest.includes(k))continue;
  // Ecken: kleinste Quadrate aus Ort und Texturlage
  const g=m.geometry,P=g.attributes.aP.array,U=g.attributes.aU.array,q=m.material.uniforms.uUV.value,n=g.attributes.aP.count,mn=K.mn,ex=K.ex;let s=[0,0,0,0,0,0],r=[[0,0,0],[0,0,0],[0,0,0]];
  for(let i=0;i<n;i++){const u=U[i*2]/65535*q.z+q.x,v=U[i*2+1]/65535*q.w+q.y,p=[0,1,2].map(j=>P[i*4+j]/65535*ex+mn[j]-e[j]);s[0]+=u*u;s[1]+=u*v;s[2]+=u;s[3]+=v*v;s[4]+=v;s[5]++;for(let j=0;j<3;j++){r[j][0]+=u*p[j];r[j][1]+=v*p[j];r[j][2]+=p[j];}}
  const M=new THREE.Matrix3().set(s[0],s[1],s[2],s[1],s[3],s[4],s[2],s[4],s[5]);if(Math.abs(M.determinant())<1e-12)continue;M.invert();const co=r.map(z=>new THREE.Vector3(...z).applyMatrix3(M)),E=(u,v)=>co.map(c=>+(c.x*u+c.y*v+c.z).toFixed(4));
  scr.push([k,art,[...E(0,0),...E(1,0),...E(1,1),...E(0,1)]]);alt.push([m,m.material,m.visible]);const lm=loch.clone();lm.uniforms=m.material.uniforms;m.material=lm;}
if(par.weg)K.J.obj.forEach((o,i)=>{if(o&&par.weg.includes(o.n))K.SD[i*20+15]=0;});K.tS.needsUpdate=true;
const bg=R.getClearColor(new THREE.Color()),ba=R.getClearAlpha(),au=R.autoClear,rt0=R.getRenderTarget(),sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.autoClear=true;R.setClearColor(0,0);
const F6=[[1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,1,0],[0,0,-1,0,1,0]],cam=new THREE.PerspectiveCamera(90,1,0.03,12),rt=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType,samples:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
const mat=new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},m:{value:new THREE.Matrix4()},J:{value:new THREE.Vector3(JAW,HO,HU)},S:{value:S}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
 fragmentShader:`uniform sampler2D t;uniform mat4 m;uniform vec3 J;uniform float S;varying vec2 u;
 void main(){float a=radians(mix(J.x,-J.x,u.x)),b=radians(mix(-J.z,J.y,u.y));vec3 d=vec3(-sin(a)*cos(b),sin(b),-cos(a)*cos(b));vec4 p=m*vec4(d,1.0);vec2 q=p.xy/p.w;if(p.w<=0.0||max(abs(q.x),abs(q.y))>1.0001)discard;vec4 c=texture2D(t,q*0.5+0.5);
 vec3 r=c.a>0.002?c.rgb/c.a:vec3(0.0);r=clamp(r/S,0.0,1.0);r=mix(r*12.92,1.055*pow(r,vec3(1.0/2.4))-0.055,step(0.0031308,r));gl_FragColor=vec4(r,c.a);}`,depthTest:false,depthWrite:false,blending:THREE.NoBlending});
const qs=new THREE.Scene(),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);qm.frustumCulled=false;qs.add(qm);const out=new THREE.WebGLRenderTarget(W0,H0);R.setRenderTarget(out);R.clear();{/* neue Programme werden im Spiel erst gezeichnet, wenn sie fertig übersetzt sind: warten */const ar=R.info.autoReset;R.info.autoReset=false;for(let i=0;i<200;i++){for(const [z,c]of[[sc,cam],[qs,cam]]){R.setRenderTarget(rt);R.info.reset();R.render(z,c);if(!R.info.render.calls)break;if(z===qs)i=999;}await new Promise(r=>setTimeout(r,60));}R.info.autoReset=ar;R.setRenderTarget(out);R.clear();}
for(const f of F6){cam.position.set(0,0,0);cam.up.set(f[3],f[4],f[5]);cam.lookAt(f[0],f[1],f[2]);cam.updateMatrix();cam.matrixWorld.copy(cam.matrix);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();matr();R.autoClear=true;R.setRenderTarget(rt);R.clear();R.render(sc,cam);mat.uniforms.m.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);R.autoClear=false;R.setRenderTarget(out);R.render(qs,cam);}
const px=new Uint8Array(W0*H0*4);R.readRenderTargetPixels(out,0,0,W0,H0,px);
R.setRenderTarget(rt0);R.setClearColor(bg,ba);R.autoClear=au;R.shadowMap.autoUpdate=sh;for(const [m,mt,v]of alt){m.material=mt;m.visible=v;}for(const[o,l]of lay)o.layers.mask=l;sc.remove(root);root.position.copy(pos);elt.add(root);rt.dispose();out.dispose();
window.__DRAW=0;
// Rohdaten gepackt bereitlegen, backen.py holt sie stückweise
const gz=new Uint8Array(await new Response(new Blob([px]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());window.__rb=gz;
const bl=C.A.blicke.find(q=>q.k==='flug')||C.A.blicke[0],t=bl.t,E0=bl.e||e,dx=t[0]-E0[0],dy=t[1]-E0[1],dz=t[2]-E0[2];return JSON.stringify({w:W0,h:H0,S,scr,alle:Object.keys(K.scrM),pit:+Math.atan2(dy,Math.hypot(dx,dz)).toFixed(4),yaw:+Math.atan2(-dx,-dz).toFixed(4),fov:bl.f||62,n:gz.length});
