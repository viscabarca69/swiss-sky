// 17.34 (205, 207): three.js lässt bei jedem neuen Stoff onBeforeCompile laufen, auch wenn das fertige Programm schon da ist. Unsere Stoffe setzen dort jedes Mal rund 100 KB Text neu zusammen –
// beim Losfliegen über 120 MB Abfall. Hier bekommt onBeforeCompile in diesem Fall leere Texte: Die Uniforms werden wie immer gesetzt, das Programm kommt aus dem Speicher von three.js.
// Die Erkennung ist vorsichtig: Nur wenn dieselben Einstellungen nachweislich genau dieses Programm ergeben haben und es noch lebt.
export function shaderKurz(THREE,renderer){
  const M=new Map(),K=new Map(),L=()=>renderer.info.programs||[];let offen=null;const Z={treffer:0,neu:0};
  const loese=()=>{if(offen){const P=L(),p=P[offen.n];if(P.length===offen.n+1&&p)M.set(offen.k,p);offen=null;}};
  THREE.Material.prototype.onBuild=function(o,p){loese();let s='';for(const k in p){if(k==='vertexShader'||k==='fragmentShader'||k==='uniforms')continue;const v=p[k];
      if(k==='customProgramCacheKey'){let i=K.get(v);if(i===undefined)K.set(v,i=K.size);s+='#'+i+',';}
      else if(k==='defines'){for(const n in v)s+=n+'='+v[n]+';';}
      else if(v===null||typeof v!=='object'&&typeof v!=='function')s+=v+',';}
    s+=renderer.outputColorSpace;const q=M.get(s);
    if(q){if(q.usedTimes>0&&L().includes(q)){p.vertexShader=p.fragmentShader='';Z.treffer++;return;}M.delete(s);}
    Z.neu++;offen={k:s,n:L().length};};
  return Z;}
