// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"329b1958","L":{"alpina":[4,28310],"e160":[28314,29188],"feuer":[57502,37762],"fl18":[95264,24912],"foehn":[120176,23372],"ju52":[143548,33850],"l320":[177398,24810],"l32n":[202208,26036],"l330":[228244,21740],"l340":[249984,23088],"l346":[273072,23188],"l350":[296260,22002],"l380":[318262,24382],"l747":[342644,22574],"m24":[365218,25656],"porter":[390874,27730],"rega":[418604,33122],"saentis":[451726,28038],"segler":[479764,18550],"titlis":[498314,27902]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
