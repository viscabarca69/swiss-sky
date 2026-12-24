// Leistung (16.22): misst laufend Bildrate, Grafikkarte und Prozessor und passt die Grafik schnell und in der richtigen Reihenfolge an.
// Vorher: eine Stufe alle 3–4 Sekunden, bei 1 Bild pro Sekunde also minutenlang unspielbar; ausserdem sank meist zuerst die Auflösung, auch wenn gar nicht
// die Bildpunkte bremsten. Jetzt zählt der Median (einzelne Hänger beim Laden stören nicht), bei sehr wenigen Bildern springt es gleich mehrere Stufen,
// und die gefundene Stufe gilt beim nächsten Start sofort.
export function createLeistung(ctx){// ctx: BILD, world(), env(), Q, save(), toast, state(), renderer, FERN, LOWMEM, gpu, prBase()
  const {BILD,FERN,renderer,LOWMEM}=ctx,P={stufe:0,halt:3,F:[],G:[],C:[],an:true,gms:0,cms:0,noRes:0,pr0:0,hoch:0,gesagt:false,probe:null,t:0,fps:60};
  const KEY='swissSky-stufe',merk=()=>{try{localStorage.setItem(KEY,JSON.stringify({q:ctx.save().settings.quality,g:ctx.gpu.slice(0,60),s:P.stufe,p:BILD.pr,t:Date.now(),v:1}));}catch(e){/* gesperrt */}};
  const S=()=>ctx.save().settings;
  // Stufen: [Name, Wirkung auf (g = Grafikkarte, c = Prozessor), Funktion → true, wenn sich etwas geändert hat]
  const auf=p=>()=>{const z=Math.min(ctx.prBase(),p);if(P.noRes>P.t||BILD.pr<=z+0.03)return false;P.probe={pr:BILD.pr,g:P.gms,f:P.fps};BILD.setPr(z);return true;};
  const schatten=n=>()=>{const e=ctx.env(),sh=e&&e.sun&&e.sun.shadow;if(!renderer.shadowMap.enabled||!sh||sh.mapSize.x<=n)return false;sh.mapSize.set(n,n);if(sh.map){sh.map.dispose();sh.map=null;}return true;};
  const weit=k=>()=>{if(FERN.k<=k)return false;FERN.k=k;return true;};
  const ST=[
    ['Spiegelung','gc',()=>{const X=ctx.world()&&ctx.world().extras;if(X&&X.disableReflect&&X.reflector&&X.updateWater){X.disableReflect();return true;}return false;}],
    ['Wolken gröber','g',()=>{const h=ctx.env()&&ctx.env().h3;if(!h||!h.wolken||h.skala<=0.25)return false;h.skala=0.25;h.schritte=44;h.takt=3;h.neu();return true;}],
    ['Sichtweite Kleinteile','gc',weit(0.6)],
    ['Auflösung 1','g',auf(1)],
    ['Leuchten','g',()=>{if(!BILD.bloom||!BILD.bloom.enabled)return false;BILD.bloom.enabled=false;return true;}],
    ['Schatten 1024','g',schatten(1024)],
    ['Wolken einfach','g',()=>{const h=ctx.env()&&ctx.env().h3;if(!h||!h.wolken||S().wolk3==='on')return false;h.setzeWolken(false);return true;}],
    ['Sichtweite Kleinteile 2','gc',weit(0.42)],
    ['Gelände ohne Feinzeichnung','g',()=>{const w=ctx.world();if(!w||!w.uEco||w.uEco.value)return false;w.uEco.value=1;return true;}],
    ['Auflösung 0.85','g',auf(0.85)],
    ['Schatten 512','g',schatten(512)],
    ['Auflösung 0.7','g',auf(0.7)]];
  P.neu=()=>{P.stufe=0;P.halt=2;P.noRes=0;P.probe=null;P.hoch=0;FERN.k=FERN.b;P.F.length=0;const w=ctx.world();if(w&&w.uEco)w.uEco.value=0;try{localStorage.removeItem(KEY);}catch(e){/* gesperrt */}};
  // beim Start: gefundene Stufe von letztes Mal (gleiche Qualität und Grafikkarte, höchstens 14 Tage alt), eine Stufe höher als damals
  P.start=()=>{if(LOWMEM||window.__noPerf)return;try{const m=JSON.parse(localStorage.getItem(KEY)||'null');if(!m||m.v!==1||m.q!==S().quality||m.g!==ctx.gpu.slice(0,60)||Date.now()-m.t>12096e5)return;const z=Math.min(ST.length,m.s-1);while(P.stufe<z)ST[P.stufe++][2]();P.probe=null;}catch(e){/* leer */}};
  P.pause=s=>{P.halt=Math.max(P.halt,s);};
  const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]||0;};
  // je Bild: raw = Sekunden seit dem letzten Bild, g/c = gemessene Millisekunden (0 = unbekannt)
  P.bild=(raw,g,c)=>{P.t+=Math.min(raw,1);if(g)P.gms=P.gms?P.gms*0.8+g*0.2:g;P.cms=P.cms?P.cms*0.8+c*0.2:c;
    if(window.__noPerf||document.hidden)return;if(P.halt>0){P.halt-=Math.min(raw,0.4);P.F.length=0;P.s=0;return;}
    P.F.push(raw);P.s=(P.s||0)+raw;const n=P.F.length,lahm=n>=4&&P.F.slice(-4).every(x=>x>0.14);
    if(!lahm&&(n<8||P.s<0.8))return;const f=P.fps=1/med(P.F.slice(lahm?-4:0));P.F.length=0;P.s=0;
    if(P.probe){const q=P.probe;P.probe=null;if(!q.hoch&&f<q.f*1.05&&(!q.g||P.gms>q.g*0.94)){P.noRes=P.t+90;BILD.setPr(q.pr);P.halt=0.6;return;}if(q.hoch&&f<42){P.hoch=9;BILD.setPr(q.pr);P.halt=0.6;return;}}
    // genug Luft: Auflösung langsam zurück (höchstens viermal, damit sie nicht pendelt)
    if(f>54){if(P.hoch<4&&BILD.pr<ctx.prBase()-0.02&&++P.gut>=6){P.gut=0;P.hoch++;P.probe={pr:BILD.pr,hoch:1,f};BILD.setPr(Math.min(ctx.prBase(),BILD.pr*1.15));P.halt=0.6;}return;}
    P.gut=0;if(f>=34)return;
    const cpu=P.gms>0&&P.cms>P.gms*1.25&&P.cms>18,will=f<9?6:f<15?4:f<23?2:1;let da=0;
    // bremst der Prozessor, zuerst nur die Stufen, die ihn entlasten
    if(cpu)for(const s of ST)if(s[1].includes('c')&&da<will&&s[2]())da++;
    while(!da||(!cpu&&da<will)){if(P.stufe>=ST.length)break;const s=ST[P.stufe++];if(s[2]()){da++;if(P.probe&&f>=15)break;}}
    if(da){P.halt=f<9?0.3:0.7;merk();if(!P.gesagt&&ctx.state()!=='menu'&&ctx.state()!=='load'){P.gesagt=true;ctx.toast('Grafik automatisch angepasst, damit es flüssig läuft',3500);}}};
  P.liste=()=>ST.slice(0,P.stufe).map(s=>s[0]);
  return P;}
// Läuft die 3D-Grafik ohne Grafikkarte? Dann hilft keine Stufe – nur die Einstellung im Browser
export const OHNE_GPU=n=>/SwiftShader|llvmpipe|Basic Render|softpipe/i.test(n);
// Zweites Fenster mit dem Spiel offen: beide teilen sich die Grafikkarte
export function zweitesFenster(da){try{const c=new BroadcastChannel('swiss-sky');c.onmessage=e=>{if(e.data==='neu'&&!document.hidden)c.postMessage('da');else if(e.data==='da')da();};c.postMessage('neu');return c;}catch(e){return null;}}
