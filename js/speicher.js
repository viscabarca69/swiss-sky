// 17.34 (205): Speicher sofort zurückgeben statt auf die Speicherbereinigung zu warten. Safari räumt erst spät auf; am iPhone zählt aber auch der Abfall.
// frei(a, b, …): Puffer von Zahlenfeldern abgeben – danach dürfen sie NICHT mehr benutzt werden (Länge 0). Nie auf Felder anwenden, die sich den Puffer mit etwas Lebendem teilen.
const weg=b=>{if(!(b instanceof ArrayBuffer)||!b.byteLength)return;if(b.transfer)b.transfer(0);else{const c=new MessageChannel();c.port1.postMessage(0,[b]);c.port1.close();c.port2.close();}};
export function frei(...L){for(const a of L)if(a)try{weg(a.buffer||a);}catch(e){/* egal: dann räumt der Browser auf */}}
// Wachsendes Zahlenfeld mit push() – ersetzt lange JS-Listen, deren alte Fassungen beim Wachsen liegen bleiben
export class Reihe{
  constructor(T,n=4096){this.a=new T(n);this.length=0;}
  platz(k){const a=this.a;if(this.length+k<=a.length)return;const n=Math.max(this.length+k,Math.ceil(a.length*1.6)),b=new a.constructor(n);b.set(a);this.a=b;frei(a);}
  push(a,b,c,d,e,f){const k=arguments.length;this.platz(k);const A=this.a;let n=this.length;A[n++]=a;if(k>1)A[n++]=b;if(k>2)A[n++]=c;if(k>3)A[n++]=d;if(k>4)A[n++]=e;if(k>5)A[n++]=f;if(k>6)for(let i=6;i<k;i++){A[n++]=arguments[i];}this.length=n;return n;}
  // fertiges Feld in der richtigen Länge; die Reihe ist danach leer
  ende(){const a=this.a,r=this.length===a.length?a:a.slice(0,this.length);if(r!==a)frei(a);this.a=null;this.length=0;return r;}
}
