// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"dd8c5d7d","L":{"alpina":[4,28412],"e160":[28416,29188],"feuer":[57604,37920],"fl18":[95524,24894],"foehn":[120418,23470],"ju52":[143888,33850],"l320":[177738,24824],"l32n":[202562,26020],"l330":[228582,21758],"l340":[250340,23204],"l346":[273544,23268],"l350":[296812,22004],"l380":[318816,24332],"l747":[343148,22518],"m24":[365666,25718],"porter":[391384,27730],"rega":[419114,33122],"saentis":[452236,28054],"segler":[480290,18504],"titlis":[498794,27874]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
