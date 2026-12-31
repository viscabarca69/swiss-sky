// Leistung (16.22, neu in 16.23): misst laufend Bildrate, Grafikkarte und Prozessor und passt die Grafik in beide Richtungen an.
// 16.23: Vorher ging es nur abwärts – das Nachladen am Anfang zählte als «zu langsam», danach blieb das Bild auf der schlechtesten Stufe stehen, obwohl die
// Grafikkarte nur 13 ms brauchte (Rückmeldung Luis). Jetzt: Bremst die Grafikkarte nicht, wird das Bild auch nicht schlechter; hat sie Luft, geht jede
// Stufe wieder zurück. Bildpunkte und Effekte richten sich nach der Grafikkarte, Sichtweiten nach dem Prozessor, Nachladen zählt nicht.
export function createLeistung(ctx){// ctx: BILD, world(), env(), Q, save(), toast, state(), renderer, FERN, LOWMEM, gpu, prBase(), laedt()
  const {BILD,FERN,renderer,LOWMEM}=ctx,P={halt:3,F:[],gms:0,cms:0,t:0,fps:60,stapel:[],sperre:0,versuch:null,fehl:0,gesagt:false,s:0,ruhe:0};
  const KEY='swissSky-stufe3',S=()=>ctx.save().settings;try{localStorage.removeItem('swissSky-stufe');localStorage.removeItem('swissSky-stufe2');}catch(e){/* gesperrt */}
  const merk=()=>{try{localStorage.setItem(KEY,JSON.stringify({q:S().quality,g:ctx.gpu.slice(0,60),s:P.stapel.map(e=>e.n),t:Date.now()}));}catch(e){/* gesperrt */}};
  // Stufen: n Name, g wirkt auf die Grafikkarte, c auf den Prozessor; an() → Funktion zum Zurücknehmen oder null, wenn nichts zu tun war
  const auf=p=>()=>{const v=BILD.pr,z=Math.min(ctx.prBase(),p);if(v<=z+0.03)return null;BILD.setPr(z);return()=>BILD.setPr(Math.min(ctx.prBase(),v));};
  const schatten=n=>()=>{const e=ctx.env(),sh=e&&e.sun&&e.sun.shadow;if(!renderer.shadowMap.enabled||!sh||sh.mapSize.x<=n)return null;const v=sh.mapSize.x,set=k=>{sh.mapSize.set(k,k);if(sh.map){sh.map.dispose();sh.map=null;}};set(n);return()=>set(v);};
  const weit=k=>()=>{const v=FERN.k,z=FERN.b*k;if(v<=z+0.01)return null;FERN.k=z;return()=>{FERN.k=v;};};
  const h3=()=>ctx.env()&&ctx.env().h3;
  const ST=[
    {n:'Spiegelung',g:1,c:1,an:()=>{const X=ctx.world()&&ctx.world().extras;if(X&&X.disableReflect&&X.reflector&&X.updateWater){X.disableReflect();return()=>{};}return null;}},
    {n:'Sichtweite 1',c:1,an:weit(0.75)},
    {n:'Wolken gröber',g:1,an:()=>{const h=h3();if(!h||!h.wolken||h.skala<=0.25)return null;const v=[h.skala,h.schritte,h.takt];h.skala=0.25;h.schritte=48;h.takt=2;h.neu();return()=>{[h.skala,h.schritte,h.takt]=v;h.neu();};}},
    {n:'Auflösung 1.1',g:1,an:auf(1.1)},
    {n:'Leuchten',g:1,an:()=>{const b=BILD.bloom;if(!b||!b.enabled)return null;b.enabled=false;return()=>{b.enabled=true;};}},
    {n:'Schatten 1024',g:1,an:schatten(1024)},
    {n:'Auflösung 1',g:1,an:auf(1)},
    {n:'Sichtweite 2',c:1,g:1,an:weit(0.55)},
    {n:'Bildschirm 1.25',g:1,not:1,an:()=>{/* 17.22 (129): das Cockpit wird in voller Schärfe des Bildschirms gezeichnet und kostet nachts am meisten */const v=BILD.k;if(!BILD.composer||!(v>1.3))return null;BILD.k=1.25;BILD.groesse();return()=>{BILD.k=v;BILD.groesse();};}},
    {n:'Wolken einfach',g:1,not:1,an:()=>{const h=h3();if(!h||!h.wolken||S().wolk3==='on')return null;h.setzeWolken(false);return()=>h.setzeWolken(true);}},
    {n:'Gelände einfach',g:1,not:1,an:()=>{const w=ctx.world();if(!w||!w.uEco||w.uEco.value)return null;w.uEco.value=1;return()=>{w.uEco.value=0;};}},
    {n:'Auflösung 0.85',g:1,not:1,an:auf(0.85)},
    {n:'Schatten 512',g:1,not:1,an:schatten(512)},
    {n:'Auflösung 0.7',g:1,not:2,an:auf(0.7)}];
  Object.defineProperty(P,'stufe',{get:()=>P.stapel.length});
  const drin=n=>P.stapel.some(e=>e.n===n);
  // 16.28 (Luis: «die Grafik stellt sich automatisch immer auf schlecht»): Stufen, die man deutlich sieht (not), nur wenn es wirklich ruckelt – 1 unter 20, 2 unter 13 Bildern pro Sekunde
  const darf=(s,f)=>!s.not||f<(s.not>1?13:20);
  const runter=(art,f=0)=>{for(const s of ST){if(!s[art]||drin(s.n)||!darf(s,f))continue;const u=s.an();if(u){P.stapel.push({n:s.n,s,u});return s.n;}}return null;};
  // zurück: die zuletzt gesetzte passende Stufe (Spiegelung bleibt aus: sie käme nur mit neu gebautem See zurück)
  const hoch=art=>{for(let i=P.stapel.length-1;i>=0;i--){const e=P.stapel[i];if(!e.s[art]||e.n==='Spiegelung')continue;if(art==='g'&&e.s.c&&P.cms>16)continue;P.stapel.splice(i,1);e.u();return e.n;}return null;};
  P.ganzHoch=()=>{for(let i=P.stapel.length-1;i>=0;i--){const e=P.stapel[i];if(e.n==='Spiegelung')continue;P.stapel.splice(i,1);e.u();}merk();};
  P.neu=()=>{P.stapel.length=0;P.halt=2;P.sperre=0;P.versuch=null;P.fehl=0;FERN.k=FERN.b;P.F.length=0;const w=ctx.world();if(w&&w.uEco)w.uEco.value=0;try{localStorage.removeItem(KEY);}catch(e){/* gesperrt */}};
  // beim Start: Stufen vom letzten Mal (gleiche Qualität und Grafikkarte, höchstens 14 Tage alt); die letzte davon weglassen
  P.start=()=>{if(LOWMEM||window.__noPerf||S().autog!=='an')return;try{const m=JSON.parse(localStorage.getItem(KEY)||'null');if(!m||m.q!==S().quality||m.g!==ctx.gpu.slice(0,60)||Date.now()-m.t>12096e5)return;for(const n of m.s.slice(0,Math.min(8,m.s.length-1))){const s=ST.find(q=>q.n===n);if(!s||s.not)continue;/* sichtbare Abstriche nicht ins nächste Spiel mitnehmen */const u=s.an();if(u)P.stapel.push({n,s,u});}}catch(e){/* leer */}};
  P.pause=s=>{P.halt=Math.max(P.halt,s);};P.liste=()=>P.stapel.map(e=>e.n);
  const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]||0;};
  // 16.34 (Punkt 62): «fein» – nichts wird ausgeschaltet, nur die Schärfe der Landschaft gleitet in kleinen Schritten zwischen Voll und rund drei Vierteln (nie unter 1,0); Schrift, Cockpit und Effekte bleiben immer gleich
  let fz=0,fn=0,fw=0;const fein=raw=>{if(LOWMEM||ctx.state()!=='fly'){fz=fn=0;return;}if(P.halt>0){P.halt-=Math.min(raw,0.4);fz=fn=0;return;}fz+=raw;fn++;if(fz<1.6||fn<8)return;const f=fn/fz,b=ctx.prBase(),lo=ctx.zeit&&ctx.zeit()?b*0.74:Math.min(b,Math.max(1,b*0.72)),v=BILD.pr,g=P.gms;P.fps=f;fz=fn=0;if(ctx.laedt&&ctx.laedt()&&f>12)return;
    let z=v;if(g>0){if(g>25)z=v*Math.max(0.86,Math.sqrt(22/g));else if(g<17&&g*1.17<21)z=v*1.08;}else if(f<27&&P.cms<22)z=v*0.9;else if(f>50)z=v*1.08;z=Math.min(b,Math.max(lo,Math.round(z*50)/50));
    if(Math.abs(z-v)<0.03){fw=0;return;}if(z>v&&++fw<3)return;/* erst nach fünf ruhigen Sekunden wieder schärfer */fw=0;BILD.setPr(z);P.gms=0;P.halt=1.2;};
  // 16.42: Handy – nur die Schärfe passt sich an, in wenigen festen Schritten (jede Änderung legt die Bildfläche neu an): hinauf bei stabil über 54 Bildern pro Sekunde, hinunter unter 36
  /* 17.4: im Stromsparmodus zeigt das iPhone höchstens 30 Bilder pro Sekunde – vorher sank darum die Auflösung ganz hinunter, obwohl die Grafik Luft hatte. Bringt weniger Auflösung nichts, gilt 30 als Ziel */let hz=0,hn=0,hw=0,hc=0,k30=false,fv=0;const handy=raw=>{if(ctx.state()!=='fly'){hz=hn=0;return;}if(P.halt>0){P.halt-=Math.min(raw,0.4);hz=hn=0;return;}hz+=raw;hn++;if(hz<2.5)return;const f=hn/hz,b=ctx.prBase(),v=BILD.pr;P.fps=f;hz=hn=0;if(ctx.laedt&&ctx.laedt())return;
    let z=v;if(k30&&f>40){k30=false;hc=0;}if(!k30&&fv&&f>27.5&&f<32&&Math.abs(f-fv)<1.6){k30=true;hw=hc=0;z=Math.min(b,v+0.2);fv=0;}else if(f<(k30?26:36)){hw=0;fv=f;if(v>1.02){z=Math.max(1,v-0.2);hc+=2;}}else if(f>(k30?28.5:54)&&hc<6){if(++hw>=2){hw=0;z=Math.min(b,v+0.2);if(z>v+.02)hc++;}}else hw=0;if(Math.abs(z-v)>0.02){BILD.setPr(z);P.halt=1.5;}};
  // je Bild: raw = Sekunden seit dem letzten Bild, g/c = gemessene Millisekunden (0 = unbekannt)
  P.bild=(raw,g,c)=>{P.t+=Math.min(raw,1);if(g&&g<400)P.gms=P.gms?P.gms*0.8+g*0.2:g;if(c&&c<400)P.cms=P.cms?P.cms*0.85+c*0.15:c;
    if(window.__noPerf||document.hidden)return;if(ctx.HANDY&&LOWMEM){handy(raw);return;}if(S().autog==='fein'){if(P.stapel.length)P.ganzHoch();fein(raw);return;}if(S().autog!=='an'){if(P.stapel.length)P.ganzHoch();return;}if(P.halt>0){P.halt-=Math.min(raw,0.4);P.F.length=0;P.s=0;return;}
    P.F.push(raw);P.s+=raw;const n=P.F.length,lahm=n>=4&&P.F.slice(-4).every(x=>x>0.14);
    if(!lahm&&(n<10||P.s<1))return;const f=P.fps=1/med(P.F.slice(lahm?-4:0));P.F.length=0;P.s=0;const laedt=ctx.laedt&&ctx.laedt(),uhr=P.gms>0;
    // letzte Verbesserung zu teuer? zurück, und länger warten bis zum nächsten Versuch
    if(P.versuch){const v=P.versuch;P.versuch=null;if(f<25||f<v.f*0.72&&f<40||uhr&&P.gms>30){runter(v.art);P.fehl++;P.sperre=P.t+Math.min(180,15*2**P.fehl);P.halt=0.5;return;}P.fehl=Math.max(0,P.fehl-1);}
    if(f<26){const will=f<10?4:f<17?2:1,gBremst=!uhr||P.gms>20,cBremst=P.cms>18||!gBremst;
      if(laedt&&(f>=16||P.stapel.length>=5))return;/* Häuser und Modelle kommen noch: kurz langsam ist normal */
      let da=0;for(let i=0;i<will;i++){const a=(gBremst&&(!uhr||P.gms>=P.cms||!cBremst)?runter('g',f):null)||(cBremst?runter('c',f):null)||(gBremst?runter('g',f):null);if(!a)break;da++;}
      if(da){P.ruhe=0;P.sperre=Math.max(P.sperre,P.t+8);P.halt=f<10?0.3:0.7;if(!laedt)merk();if(!P.gesagt&&!laedt&&ctx.state()==='fly'){P.gesagt=true;ctx.toast('Grafik automatisch angepasst, damit es flüssig läuft',3500);}}
      return;}
    // Luft nach oben: eine Stufe zurück, die Grafikkarte darf bis rund 24 ms brauchen
    if(!P.stapel.length||P.t<P.sperre)return;const gLuft=uhr?P.gms<21&&f>=28:f>50,cLuft=P.cms<17&&f>28&&(uhr?P.gms<26:f>42);
    if(!gLuft&&!cLuft){P.ruhe=0;return;}if(++P.ruhe<2)return;P.ruhe=0;const art=gLuft&&P.stapel.some(e=>e.s.g&&e.n!=='Spiegelung')?'g':cLuft?'c':null;if(!art)return;const h=hoch(art);
    if(h){P.versuch={art,f,n:h};P.halt=0.8;P.sperre=P.t+2;if(!laedt)merk();}};
  return P;}
// Läuft die 3D-Grafik ohne Grafikkarte? Dann hilft keine Stufe – nur die Einstellung im Browser
export const OHNE_GPU=n=>/SwiftShader|llvmpipe|Basic Render|softpipe/i.test(n);
// Zweites Fenster mit dem Spiel offen: beide teilen sich die Grafikkarte
export function zweitesFenster(da){try{const c=new BroadcastChannel('swiss-sky');c.onmessage=e=>{if(e.data==='neu'&&!document.hidden)c.postMessage('da');else if(e.data==='da')da();};c.postMessage('neu');return c;}catch(e){return null;}}
