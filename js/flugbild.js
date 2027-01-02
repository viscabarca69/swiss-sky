// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"f0ed7651","L":{"alpina":[4,28688],"e160":[28692,29186],"feuer":[57878,37588],"fl18":[95466,24866],"foehn":[120332,23642],"ju52":[143974,34088],"l320":[178062,24964],"l32n":[203026,26472],"l330":[229498,21974],"l340":[251472,23288],"l346":[274760,23302],"l350":[298062,22412],"l380":[320474,24926],"l747":[345400,22946],"l777":[368346,22620],"l787":[390966,23096],"m24":[414062,25824],"porter":[439886,27920],"rega":[467806,33834],"saentis":[501640,28528],"segler":[530168,18758],"titlis":[548926,28534]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
