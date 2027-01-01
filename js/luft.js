// 17.36 (222): mitgelieferte Luftbilder ausserhalb der Flughäfen – für das Artifact und die Offline-Datei, wo swisstopo nicht erreichbar ist.
// Ganze Schweiz mit 13 m je Bildpunkt (Zoom 13), die schönsten und meistgeflogenen Gegenden mit 6,5 m (Zoom 14). Blöcke von 8 × 8 Kacheln als AVIF (tools/luft_packen.py).
// stream.js holt daraus dieselben Web-Mercator-Kacheln wie sonst von swisstopo; gröbere Stufen entstehen durch Verkleinern.
import {LUFT} from './luft_daten.js';
import {LOWMEM} from './device.js';
const OFF=typeof window!=='undefined'&&window.__OFF&&window.__OFF.luft||null,PAK=typeof globalThis!=='undefined'&&globalThis.__LUFTPAK||null,BL=new Map(),NB=LOWMEM?1:3;
// Bild auspacken; kann der Browser es nicht direkt (ältere Safari-Fassungen), über ein <img>
export async function bildAus(b,o){const f=q=>o?createImageBitmap(q,o):createImageBitmap(q);try{return await f(b);}catch(e){const u=URL.createObjectURL(b),i=new Image();try{i.src=u;await i.decode();return await f(i);}finally{URL.revokeObjectURL(u);}}}
// gibt es diese Kachel (Zoom 13 oder 14)?
export function hat(z,x,y){const m=LUFT[z]&&LUFT[z][(x>>3)+'_'+(y>>3)];if(!m)return false;const b=(y&7)*8+(x&7),q=m.length-1-(b>>2);return q>=0&&(parseInt(m[q],16)>>(b&3)&1)>0;}
// Block, aus dem eine Kachel kommt: [Zoom, bx, by] oder null
function quelle(z,X,Y){if(z>=14){const d=z-14,x=X>>d,y=Y>>d;if(hat(14,x,y))return[14,x>>3,y>>3];}if(z>=13){const d=z-13,x=X>>d,y=Y>>d;return hat(13,x,y)?[13,x>>3,y>>3]:null;}const n=1<<(13-z);return[13,X*n>>3,Y*n>>3];}
export const blockVon=(z,X,Y)=>{const q=quelle(z,X,Y);return q?q.join('_'):'';};
// Höchstens ein Block wird gleichzeitig ausgepackt (je 16 MB), wenige bleiben offen; verdrängte schliessen, sobald niemand mehr daraus schneidet
let kette=Promise.resolve(),ruhe=0;const zu=e=>{if(e.weg&&!e.n&&e.bm){e.bm.close();e.bm=null;}},raus=k=>{const e=BL.get(k);if(!e)return;BL.delete(k);e.weg=true;zu(e);};
function block([z,bx,by]){const k=`${z}_${bx}_${by}`;let e=BL.get(k);if(e){BL.delete(k);BL.set(k,e);return e;}
  e={n:0,bm:null,weg:false,p:null};e.p=kette.then(async()=>{let b;if(OFF){const s=OFF(k);if(!s)throw new Error('fehlt '+k);b=new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))],{type:'image/avif'});}
    else if(PAK&&PAK[k]){const[i,o,l]=PAK[k];b=(await teil(i)).slice(o,o+l,'image/avif');}
    else{const r=await fetch('data/luft/'+k+'.avif');if(!r.ok)throw new Error(r.status);b=await r.blob();}e.bm=await bildAus(b);return e.bm;});
  kette=e.p.catch(()=>{});BL.set(k,e);e.p.catch(()=>setTimeout(()=>{if(BL.get(k)===e)BL.delete(k);},15000));/* fehlt ein Block, erst nach 15 s wieder fragen */
  while(BL.size>NB)raus(BL.keys().next().value);return e;}
// Artifact: die 234 Blöcke liegen nach Gegend gebündelt in wenigen Dateien (tools/build_artifact.mjs)
const TL=new Map();function teil(i){let p=TL.get(i);if(p)TL.delete(i);else p=fetch('data/luft_'+i+'.bin').then(r=>{if(!r.ok)throw new Error(r.status);return r.blob();});TL.set(i,p);p.catch(()=>TL.delete(i));while(TL.size>5)TL.delete(TL.keys().next().value);return p;}
// Kachel als Bitmap w × h; null = keine Bilder dort
export async function luftKachel(z,X,Y,w,h){const q=quelle(z,X,Y);if(!q)return null;const d=13-z,n=d>0?1<<d:1,x0=X*n,y0=Y*n;let k=0;
  if(d>0){for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(hat(13,x0+i,y0+j))k++;if(!k)return null;}
  const e=block(q);e.n++;clearTimeout(ruhe);ruhe=setTimeout(()=>{for(const b of [...BL.keys()])raus(b);},8000);/* längere Zeit nichts gebraucht: Speicher frei */
  try{const B=await e.p,o={resizeWidth:w,resizeHeight:h,resizeQuality:'medium'};
    if(d<=0){const f=z-q[0],s=256>>f,x=X>>f,y=Y>>f,r=(1<<f)-1;return await createImageBitmap(B,(x&7)*256+(X&r)*s,(y&7)*256+(Y&r)*s,s,s,o);}
    const sx=(x0&7)*256,sy=(y0&7)*256;if(k===n*n)return await createImageBitmap(B,sx,sy,256*n,256*n,o);
    // am Rand: nur die vorhandenen Kacheln, der Rest bleibt durchsichtig
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(hat(13,x0+i,y0+j)){const a=Math.floor(i*w/n),b=Math.floor(j*h/n);g.drawImage(B,sx+i*256,sy+j*256,256,256,a,b,Math.ceil((i+1)*w/n)-a,Math.ceil((j+1)*h/n)-b);}
    return await createImageBitmap(c);
  }finally{e.n--;zu(e);}}
// feine Bilder (für die Baumkronen) nur, wo Zoom 14 vorliegt
export const fein=(z,X,Y)=>z>=14&&hat(14,X>>(z-14),Y>>(z-14));
