// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"357010e8","L":{"alpina":[4,28546],"e160":[28550,29188],"feuer":[57738,33108],"fl18":[90846,25428],"foehn":[116274,23584],"ju52":[139858,33850],"l320":[173708,24848],"l32n":[198556,26062],"l330":[224618,21718],"l340":[246336,23214],"l346":[269550,23144],"l350":[292694,22010],"l380":[314704,24330],"l747":[339034,22524],"m24":[361558,26122],"porter":[387680,27730],"rega":[415410,33122],"saentis":[448532,28134],"segler":[476666,18594],"titlis":[495260,27874]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
