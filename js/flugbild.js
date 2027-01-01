// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"b6ba11c5","L":{"alpina":[4,28708],"e160":[28712,29188],"feuer":[57900,37584],"fl18":[95484,24912],"fl35":[120396,23498],"foehn":[143894,23668],"ju52":[167562,34088],"l320":[201650,20624],"l32n":[222274,20758],"l330":[243032,21856],"l340":[264888,23284],"l346":[288172,23356],"l350":[311528,22330],"l380":[333858,24686],"l747":[358544,22810],"l777":[381354,22272],"l787":[403626,22626],"m24":[426252,25966],"porter":[452218,27868],"rega":[480086,33842],"saentis":[513928,28506],"segler":[542434,18704],"titlis":[561138,28512]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
