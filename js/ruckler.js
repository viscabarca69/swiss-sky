// 16.33 (Punkt 10): Fahrtenschreiber für Ruckler. Merkt sich im Flug jedes Bild über 90 ms samt grösstem Rechenteil, Ort und Ladezustand und zählt die Bildrate mit.
// Der Bericht des letzten Flugs bleibt gespeichert (Einstellungen → Leistung → «Bericht vom letzten Flug») und lässt sich kopieren.
const KEY='swissSky-ruckler';
export function createRuckler({ort,kopf,kamera}){const P={T:new Map(),js:0,K:new Map(),L:[],n:0,s:0,lang:0,gms:0,gn:0,h:new Uint32Array(8)};let nm='',mx=0,sum=0,ruhe=2,alt=0,flug=null,ts=0;
  const X={// Rechenteil fertig: nur der grösste je Bild zählt
    teil(t,d){sum+=d;P.T.set(t,(P.T.get(t)||0)+d);if(d>mx){mx=d;nm=t;}},
    pause(s){ruhe=Math.max(ruhe,s);},
    neu(name){X.merk();P.L.length=0;P.n=P.s=P.lang=P.gms=P.gn=P.js=0;P.T.clear();P.K.clear();P.h.fill(0);flug=name;ruhe=3;},
    bild(raw,fliegt,g,laedt,t){const n0=nm,m0=mx,s0=sum;nm='';mx=0;sum=0;if(!fliegt||document.hidden||!flug){alt=0;return;}if(ruhe>0||!alt){ruhe-=raw;alt=1;return;}
      if(raw>4)return;P.n++;P.s+=raw;P.js+=s0;/* 17.28: Rechenzeit des Prozessors und Bildrate je Kamera, damit ein Bericht zeigt, wer bremst */{const k=kamera?kamera():0,q=P.K.get(k)||[0,0];q[0]++;q[1]+=raw;P.K.set(k,q);}if(g){P.gms+=g;P.gn++;}const f=1/raw;P.h[f>=55?0:f>=40?1:f>=30?2:f>=24?3:f>=18?4:f>=12?5:f>=7?6:7]++;
      if(raw>.09&&raw>2.2*P.s/P.n){P.lang++;P.L.push({t:Math.round(t),ms:Math.round(raw*1000),w:n0,w2:Math.round(m0),js:Math.round(s0),o:ort(),l:laedt?1:0});if(P.L.length>120)P.L.sort((a,b)=>b.ms-a.ms).length=80;}
      if((ts+=raw)>25){ts=0;X.merk();}},
    merk(){if(P.n<200)return;try{localStorage.setItem(KEY,X.text());}catch(e){/* gesperrt */}},
    text(){const p=k=>Math.round(P.h[k]/Math.max(1,P.n)*100),W=new Map();for(const e of P.L){const k=e.w2>e.ms*.35?e.w:'Grafik/Browser',v=W.get(k)||[0,0];v[0]++;v[1]+=e.ms;W.set(k,v);}const S=[...P.L].sort((a,b)=>b.ms-a.ms).slice(0,14);
      return[`Swiss Sky Flugbericht ${new Date().toLocaleString('de-CH')} · ${flug||''}`,...kopf(),`Bilder/s im Mittel ${(P.n/Math.max(.1,P.s)).toFixed(1)}${P.gn?` · Grafikkarte ${(P.gms/P.gn).toFixed(1)} ms`:''} · Prozessor ${(P.js/Math.max(1,P.n)).toFixed(1)} ms · ${Math.round(P.s)} s geflogen`,`Verteilung: ab 55: ${p(0)} % · 40–55: ${p(1)} % · 30–40: ${p(2)} % · 24–30: ${p(3)} % · 18–24: ${p(4)} % · 12–18: ${p(5)} % · 7–12: ${p(6)} % · unter 7: ${p(7)} %`,`Prozessor je Bild: ${[...P.T].sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>`${k} ${(v/Math.max(1,P.n)).toFixed(1)}`).join(' · ')} ms`,`Bilder/s je Kamera: ${[...P.K].sort((a,b)=>b[1][1]-a[1][1]).slice(0,5).map(([k,v])=>`${k}: ${(v[0]/Math.max(.1,v[1])).toFixed(1)} (${Math.round(v[1])} s)`).join(' · ')}`,`Ruckler: ${P.lang}${P.s>30?` (${(P.lang/P.s*60).toFixed(1)} je Minute)`:''}`,...[...W].sort((a,b)=>b[1][1]-a[1][1]).slice(0,6).map(([k,v])=>`  ${k}: ${v[0]}-mal, zusammen ${v[1]} ms`),S.length?'Die längsten:':'',...S.map(e=>`  ${e.t} s · ${e.ms} ms · ${e.w} ${e.w2} ms, alles ${e.js} ms · ${e.o}${e.l?' · lädt noch':''}`)].filter(Boolean).join('\n');},
    letzter(){if(P.n>=200)return X.text();try{return localStorage.getItem(KEY)||'';}catch(e){return'';}},zahl:P};
  addEventListener('pagehide',()=>X.merk());return X;}
