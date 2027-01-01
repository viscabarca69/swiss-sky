// 17.38 (227): Leer- und Startgewicht jedes Flugzeugs gegen das Vorbild – node tools/gewichte.mjs
import fs from 'fs';
const L=await import(new URL('../js/loadout.js',import.meta.url));
const src=fs.readFileSync(new URL('../js/aircraft.js',import.meta.url),'utf8').split('\n').slice(0,140);
let id=null;const M={};for(const z of src){const a=z.match(/\bid:'(\w+)'/);if(a)id=a[1];const b=z.match(/^\s*mass:(\d+)/);if(b&&id&&!M[id])M[id]=+b[1];}
// echt: [leer t, MTOW t]
const E={alpina:[.767,1.157],saentis:[1.03,1.633],porter:[1.325,2.8],ju52:[6.59,10.5],titlis:[3.05,4.74],feuer:[12.88,19.89],foehn:[25.6,46.04],m24:[5.3,8.3],l32n:[44.3,79],l320:[50.1,97],l330:[135,251],l340:[130,276.5],l346:[177,368],l350:[142.4,283],l747:[220.1,447.7],l777:[168.6,351.5],l787:[129,259.2],l380:[277,575],fl18:[11.5,23.5],fl35:[13.3,31.8]};
const p=(a,b)=>{const v=(a/b-1)*100;return(v>0?'+':'')+v.toFixed(1)};
for(const k in E){const T=L.FUEL[k],P0={id:k,mass:M[k],Vr:1,Vref:1},e=L.loadP(P0,'n').load.empty/1e3,v=L.loadP(P0,'v').mass/1e3;console.log(k.padEnd(8),'normal',M[k],'leer',e.toFixed(2),'/',E[k][0],p(e,E[k][0]),' voll',v.toFixed(2),'/',E[k][1],p(v,E[k][1]),T?'':'?');}
