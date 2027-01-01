// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"179f5b39","L":{"alpina":[4,28688],"e160":[28692,29186],"feuer":[57878,37600],"fl18":[95478,24832],"foehn":[120310,23668],"ju52":[143978,34088],"l320":[178066,24988],"l32n":[203054,26542],"l330":[229596,21876],"l340":[251472,23232],"l346":[274704,23406],"l350":[298110,22400],"l380":[320510,24834],"l747":[345344,22884],"l777":[368228,22402],"l787":[390630,22980],"m24":[413610,25942],"porter":[439552,27920],"rega":[467472,33834],"saentis":[501306,28528],"segler":[529834,18758],"titlis":[548592,28534]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
