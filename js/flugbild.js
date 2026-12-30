// 17.5 (Punkt 116, Luis: «die Flugzeugauswahl sollte nicht mit den Werbebildern sein, sondern einfach normale Bilder»): freigestellte Bilder aller Flugzeuge für die Auswahl am Handy.
// Ein Bündel bilder/flug.bin (tools/mkflugbilder.mjs, tools/flugbilder_packen.py); die Lage steht hier.
const D={"v":"df832ad9","L":{"alpina":[4,28296],"e160":[28300,29188],"feuer":[57488,37734],"fl18":[95222,24902],"foehn":[120124,23434],"ju52":[143558,33850],"l320":[177408,24640],"l32n":[202048,26178],"l330":[228226,21692],"l340":[249918,23082],"l346":[273000,23222],"l350":[296222,22056],"l380":[318278,24378],"l747":[342656,22574],"m24":[365230,25714],"porter":[390944,27838],"rega":[418782,33122],"saentis":[451904,28038],"segler":[479942,18550],"titlis":[498492,28010]}};/*DATEN*/
const U={};let P=null;
const laden=()=>P||(P=(async()=>{const o=typeof window!=='undefined'&&window.__OFF&&window.__OFF.flug;let b;if(o){const s=atob(o);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}else{const r=await fetch('bilder/flug.bin?v='+D.v);if(!r.ok)throw new Error('flug.bin '+r.status);b=new Uint8Array(await r.arrayBuffer());}
  for(const n in D.L){const[a,l]=D.L[n];U[n]=URL.createObjectURL(new Blob([b.subarray(a,a+l)],{type:'image/webp'}));}})().catch(e=>{P=null;throw e;}));
export const daFlug=n=>n in D.L;
// f(Adresse) sofort oder sobald das Bündel da ist
export function flugBild(n,f){if(U[n])return f(U[n]);laden().then(()=>f(U[n])).catch(e=>console.warn('Flugzeugbild',n,e.message));}
