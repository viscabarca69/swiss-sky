// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"8debc38e","L":{"alpina":[4,28708],"e160":[28712,29188],"feuer":[57900,37584],"fl18":[95484,24912],"foehn":[120396,23566],"ju52":[143962,34088],"l320":[178050,20624],"l32n":[198674,20758],"l330":[219432,21856],"l340":[241288,23284],"l346":[264572,23356],"l350":[287928,22330],"l380":[310258,24686],"l747":[334944,22810],"l777":[357754,22272],"l787":[380026,22626],"m24":[402652,25958],"porter":[428610,27868],"rega":[456478,33842],"saentis":[490320,28506],"segler":[518826,18704],"titlis":[537530,28512]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
