// 16.29 (Punkt 51, Luis: «der Sound des Spiels soll nochmals deutlich besser werden»): echte Aufnahmen statt Oszillatoren.
// data/ton.bin (tools/ton.py) enthält Schleifen und Einzelklänge aus freien FlightGear-Repos (GPL v2 / CC0, siehe LICENSE-FLIGHTGEAR.txt, Abschnitt Klänge). Jedes Triebwerk besteht aus Schichten
// (Leerlauf, Kompressorpfeifen, Kreissäge, Strahlgrollen …), deren Lautstärke und Tonhöhe der Drehzahl folgen – Kurven wie im A320-Projekt von Octal450.
// Aussen mischt die Blickrichtung (vorne Bläser, hinten Strahl), die Entfernung (Pfeifen verschwindet, Grollen bleibt) und ein Echo aus dem Tal. Fehlt die Datei, klingt audio.js wie bisher.
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const K=s=>{const p=s.split(' ').map(q=>q.split('>').map(Number));return x=>{if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return p[p.length-1][1];};};
const N2=K('0>0 18.9>59.4 104>100');
// Schicht: [Klang, Lautstärke(n), Tonhöhe(n), Welle 1/2, Seite: v vorne, h hinten, q quer, f fern, n nah, a alles]
const AUS=[['xIdle',K('12>0 14>0.01 18.9>0.9 41.7>0.31 70>0.018 99.8>0'),K('18.9>1 42.5>1.5'),1,'v'],['xIdleC',K('12>0 14>0.01 18.9>1 41.7>0.41 70>0.018 99.8>0'),K('18.9>1 42.5>1.5'),1,'n'],
  ['xIdleR',K('12>0 14>0.01 18.9>1 41.7>0.41 55>0.24 57.2>0.1 70>0.018 99.8>0'),K('18.9>1 42.5>1.5'),1,'h'],['xIdleS',K('12>0 14>0.01 18.9>1 41.7>0.6 70>0.03 99.8>0'),K('18.9>1 42.5>1.5'),1,'q'],['xIdleD',K('12>0 18.9>1 41.7>0.7 80>0.2'),K('18.9>1 42.5>1.4'),1,'f'],
  ['xSpool',K('31>0 60>0.6 76>0.63 91>0.55 95>0.42'),K('31>0.63 95>2'),1,'v'],['xSpoolC',K('31>0 60>0.6 76>0.63 91>0.5 95>0.4'),K('31>0.63 95>2'),1,'n'],['xSpoolR',K('31>0 60>0.6 76>0.63 91>0.5 95>0.35'),K('31>0.63 95>2'),1,'h'],['xLow',K('26>0 45>0.5 69>0.3 88>0.12 95>0.08'),K('31>0.63 95>2'),1,'v'],
  ['xRum',K('60>0 90>0.25 100>0.83'),K('60>0.5 100>1'),2,'h'],['xRumS',K('60>0 90>0.22 100>0.75'),K('60>0.5 100>1'),2,'q'],['xRumD',K('62>0 74>0.05 88>0.55 90>0.8 94>0.83 99>0.85'),K('62>0.8 99>1'),1,'f'],
  ['xBuzz',K('75>0 82>0.6 87>0.8 90>0.83 95>0.85'),K('31>0.315 95>1'),1,'v','buzz'],['xBuzzD',K('75>0 82>0.5 90>0.8 95>0.85'),K('31>0.315 95>1'),1,'f','buzz'],['xRev',K('30>0 70>0.8 100>0.995'),K('60>0.3 90>1'),2,'a','rev'],['xStart',K('0>0 2>0.5 14>0.6 19>0.15 24>0'),K('0>0.4 20>1.15'),1,'a']];
const INN=[['cIdle',K('12>0 18.9>0.9 41.7>0.673 55>0.297 57.2>0.042 70>0'),K('18.9>1.1 42.5>1.65'),1],['cIdle2',K('12>0 18.9>0 41.7>0.62 55>0.964 57.2>1 83>0.18'),K('58>1 82.5>1.5'),2],['cSpool',K('31>0 50>0.07 69>0.98 76.4>0.886 88>0.3 100>0.2'),K('31>0.63 95>2'),1],
  ['cHum',K('20>0 41.7>0.005 55>0.02 57.2>0.09 65>0.8 75>0'),K('58>1 82>1.5'),2],['cLow',K('31>0 50>0.464 69>0.24 76.4>0.205 88>0.043'),K('31>0.63 95>2'),1],['cComb',K('59>0 62>0.4 74>0.128 78>0.056 84>0.056 94.4>0.04'),K('60>1 100>2'),2],['cCombF',K('62>0 74>0.013 78>0.4025 84>0.98 94.4>1'),K('60>0.5 100>1'),2],
  ['cBuzz',K('75>0 80>0.7 87>0.9 89>0.95 95>0.936'),K('31>0.315 95>1'),1,'a','buzz'],['cRev',K('30>0 70>0.8 100>0.995'),K('60>0.3 90>1'),2,'a','rev']];
const FEN=[...INN.map(l=>l[0]==='cCombF'?['wComb',l[1],l[2],2]:l),['wHum',K('31>0 50>0.42 82>0.45 87>0.4 95>0.35'),K('31>0.63 95>1'),1]];
// Triebwerke: p Tonhöhe (grosse Bläser drehen langsamer), buzz Kreissäge, rum Strahl, pf Pfeifen, e Anzahl, z zusätzliche Schichten aussen
const JET={l320:{p:1,buzz:.8,rum:1,pf:1,e:2},l32n:{p:.94,buzz:.22,rum:.78,pf:.8,e:2,v:1},l330:{p:.80,buzz:.75,rum:.95,pf:.8,e:2,g:'r'},l340:{p:1.05,buzz:.6,rum:1.05,pf:1.1,e:4},l346:{p:.86,buzz:.9,rum:1.1,pf:.95,e:4,g:'r'},l350:{p:.76,buzz:.7,rum:.85,pf:.7,e:2,g:'r'},
  l747:{p:.78,buzz:.6,rum:1.05,pf:.75,e:4,g:'g'},l380:{p:.73,buzz:.75,rum:1.05,pf:.72,e:4,g:'r'},foehn:{p:1.42,buzz:.12,rum:.62,pf:1.15,e:4},m24:{p:1.58,buzz:.12,rum:.6,pf:.95,e:2}};
const PROP={titlis:{a:'pt6',i:'pt6In',l:'pt6Idle',e:1,p:1.06},porter:{a:'pt6',i:'pt6In',l:'pt6Idle',e:1,p:.97},feuer:{a:'pt6',i:'pt6In',l:'pt6Idle',e:2,p:.84,v:1.15},ju52:{a:'jRun',i:'jRun',l:'jIdle',e:3,p:.94,k:1,v:1.2},alpina:{a:'kRun',i:'kRun',l:'kIdle',e:1,p:1,k:1},saentis:{a:'kRun',i:'kRun',l:'kIdle',e:1,p:1.42,k:1}};
// Die Triebwerkskurven rechnen mit den Pegeln der Originalaufnahmen, alles andere mit angeglichenen
const PEG=new Set([...AUS,...INN,...FEN].map(l=>l[0]).concat('vIdle','vIdleC','vBuzz','vBuzzD','vSpool'));
// 17.4: Pegel je Flugzeug angeglichen, gemessen im Spiel (LUFS, tw/klang2.sh): [Cockpit, draussen, Kabine] in dB. Vorher war der Jet draussen leiser als in der Kabine, der Kampfjet leiser als die Cessna, und die Turboprops kaum zu hören
const PGL={l320:[0,3.6,-2.7],l32n:[0,3.2,-2.7],l330:[0,5,-2.4],l340:[0,4.6,-2.8],l346:[0,5.4,-2.4],l350:[0,4.8,-2.8],l380:[0,6.3,-2.3],l747:[0,6.7,-2.3],foehn:[-1,3,-2.3],m24:[-1,3,-2],alpina:[3,1.5,3],porter:[7,6.5,7],titlis:[5.5,6,5],saentis:[2.5,.5,2.5],feuer:[8,9,7],ju52:[3.5,1.5,3.5],fl18:[2.5,9,2],rega:[-.5,0,-.5],e160:[0,0,-.5],segler:[0,2,-2]},DB=v=>Math.pow(10,v/20);
const GL=['l320','l32n','l330','l340','l346','l350','l747','l380'];
export function tonwerk(ctx,ziel,lade){
  const W={da:false},B={},FE={};const NY=ctx.sampleRate*.48;let D=null,H=null,bus,innB,lp,hp,ausG,ech,echG,raum=null,tN=0,akt='',L={},L2={},gl={};
  lade().then(b=>{if(!b)return;const n=new DataView(b).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));D=b.slice(4+n);bau();W.da=true;for(const k of ['auf','quietsch','knopf','schalter','dreh','druck','raste','gong','chime','windC','windX','rollX','rollC'])buf(k);}).catch(e=>console.warn('Klänge:',e.message));
  function buf(n){const b=B[n];if(b)return b===1?null:b;const q=H&&H[n];if(!q)return null;B[n]=1;ctx.decodeAudioData(D.slice(q[0],q[0]+q[1])).then(a=>{B[n]=a;}).catch(e=>{/* 17.11: später nochmals versuchen, vorher blieb der Klang für immer weg */FE[n]=(FE[n]||0)+1;if(FE[n]<4)setTimeout(()=>{B[n]=0;},1500*FE[n]);else console.warn('Klang',n,e&&e.message);});return null;}
  W.lade=l=>{if(H)for(const n of l)buf(n);};
  const gn=(v,to)=>{const g=ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g;},bq=(t,f,q,to)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b;};
  function bau(){bus=gn(1,ziel);innB=gn(1,bus);lp=bq('lowpass',NY,.5,bus);ausG=gn(1,lp);hp=bq('highpass',18,.5,ausG);
    // Echo: Berge und Häuser werfen den Strahl zurück – spätes, dumpfes Nachrollen (künstlicher Raum, 2,8 s)
    if(!(typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches)){const n=Math.floor(ctx.sampleRate*2.8),ir=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/ctx.sampleRate,e=(t<.05?0:1)*Math.exp(-t*2.1)*(1+1.6*Math.exp(-(((t-.42-c*.07)/.06)**2))+1.1*Math.exp(-(((t-.95+c*.09)/.1)**2)));l+=((Math.random()*2-1)-l)*mix(.5,.08,Math.min(1,t/1.4));d[i]=l*e;}}
      ech=ctx.createConvolver();ech.buffer=ir;echG=gn(0,ech);ech.connect(gn(.55,bus));lp.connect(echG);}
    // 17.2 (Punkt 97): Talwände werfen den Schall einzeln zurück – links und rechts nach ihrer wirklichen Entfernung (2 × Abstand / 340 m/s)
    for(let i=0;i<2;i++){const d=ctx.createDelay(9),f=bq('lowpass',1300,.4),g=gn(0),p=ctx.createStereoPanner?ctx.createStereoPanner():gn(1);if(p.pan)p.pan.value=i?.7:-.7;d.delayTime.value=2;lp.connect(g);g.connect(d);d.connect(f);f.connect(p);p.connect(bus);const fb=gn(.22);f.connect(fb);fb.connect(d);TAL.push({d,f,g});}}
  const TAL=[];W.tal=(i,m,k)=>{const q=TAL[i];if(!q)return;const t=ctx.currentTime;q.g.gain.setTargetAtTime(k,t,.35);if(k>.001){q.d.delayTime.setTargetAtTime(cl(2*m/340,.08,8.5),t,.8);q.f.frequency.setTargetAtTime(cl(2600-m*1.1,500,2600),t,.5);}};
  // Schleife mit Regler; startet erst, wenn man sie hört, und endet von selbst
  function lage(n,to,pan){const g=gn(0),P=pan&&ctx.createStereoPanner?ctx.createStereoPanner():null;if(P){P.pan.value=pan;g.connect(P);P.connect(to);}else g.connect(to);let s=null,leer=0;const q=H[n],r0=q&&PEG.has(n)?q[4]/.16:1;
    return{n,set(v,rate,t,k=.09){v*=r0;if(v<.0012){if(s&&++leer>40){const o=s;s=null;try{o.stop(t+.3);}catch(e){/* schon aus */}setTimeout(()=>o.disconnect(),600);}if(s)g.gain.setTargetAtTime(0,t,k);return;}leer=0;
        if(!s){const b=buf(n);if(!b)return;s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=q[2];s.loopEnd=q[2]+q[3];s.playbackRate.value=rate;s.connect(g);s.start(0,q[2]+Math.random()*q[3]);}
        g.gain.setTargetAtTime(v,t,k);s.playbackRate.setTargetAtTime(cl(rate,.08,4),t,.08);},aus(t){if(s){const o=s;s=null;g.gain.setTargetAtTime(0,t,.08);try{o.stop(t+.6);}catch(e){/* schon aus */}}setTimeout(()=>g.disconnect(),900);}};}
  // Einzelklang: v Lautstärke, r Tonhöhe, o {t: Verzögerung s, lp: Tiefpass Hz, pan, laut}
  W.ein=(n,v=1,r=1,o={})=>{if(!W.da)return false;const b=buf(n);if(!b){if(!o.nach){const t0=ctx.currentTime;setTimeout(()=>{if(B[n]&&B[n]!==1&&ctx.currentTime-t0<1.2)W.ein(n,v,r,{...o,nach:1});},120);}return!!(H&&H[n]);}
    const s=ctx.createBufferSource(),g=gn(v),t=ctx.currentTime+(o.t||0);s.buffer=b;s.playbackRate.value=r;let z=g;if(o.pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=o.pan;g.connect(p);z=p;}z.connect(o.raum&&echG?(()=>{const m=gn(1,bus);m.connect(gn(o.raum,ech));return m;})():bus);
    if(o.lp){const f=bq('lowpass',o.lp,.5,g);s.connect(f);}else s.connect(g);s.start(t);if(o.d)s.stop(t+o.d);s.onended=()=>{try{g.disconnect();}catch(e){/* egal */}};return s;};
  const alle=(o,t)=>{for(const k in o)for(const l of o[k])l.aus(t);};
  function typ(id){const t=ctx.currentTime;alle(L,t);L={};akt=id;const add=(k,n,to,p)=>(L[k]||(L[k]=[])).push(lage(n,to,p));
    if(JET[id]){const C=JET[id];for(const q of [-1,1]){for(const s of AUS)add('a'+s[0],C.v&&(s[0]==='xIdle'||s[0]==='xIdleC'||s[0]==='xBuzz'||s[0]==='xBuzzD'||s[0]==='xSpool')?s[0].replace('x','v'):s[0],hp,q*.32);for(const s of INN)add('i'+s[0],s[0],innB,q*.45);for(const s of FEN)add('f'+s[0],s[0],innB,q*.3);}
      if(C.e===4)for(const n of ['xIdle','xSpool','xIdleR'])add('z'+n,n,hp,0);if(C.g){add('gw',C.g+'Whine',hp,.1);add('gt',C.g+'Turb',hp,-.1);add('gi','gIn',innB,0);}}
    else if(PROP[id]){const C=PROP[id];for(let e=0;e<C.e;e++){const p=C.e===1?0:(e-(C.e-1)/2)*.6;add('pa',C.a,hp,p);add('pl',C.l,hp,p);add('pi',C.i,innB,p*.8);add('pj',C.l,innB,p*.8);}add('pw','cLow',hp,0);}
    else if(id==='fl18'){for(const n of ['fExh','fBlast','fAB','fRum','xRumD','xIdle','xSpool'])add(n,n,hp,0);for(const n of ['fIn','cSpool','cCombF','fRum'])add('i'+n,n,innB,0);}
    else if(id==='rega'||id==='e160'){for(const n of ['hOut','hOutB','hFen','hBvi','hTo'])add(n,n,hp,0);for(const n of ['hIn','hInB','hTi'])add('i'+n,n,innB,0);}
    else if(id==='segler'){add('sBr','sBr',innB,0);}
    if(!L.windC)for(const [k,n,to] of [['windC','windC',innB],['windK','windK',innB],['windX','windX',lp],['sWind','sWind',innB],['rollC','rollC',innB],['rollX','rollX',lp],['kies','kies',bus],['klima','klima',innB],['kabine','kabine',innB],['klM','klM',innB],['klK','klK',innB],['regen','regen',innB],['regenX','regenX',lp],['apu','apu',hp],['winde','winde',innB]])add(k,n,to,0);}
  const S=(k,v,r,t,q)=>{const a=L[k];if(a)for(let i=0;i<a.length;i++)a[i].set(v,r*(i?1.0045+.0021*i:1)*(1+.0011*Math.sin(t*(.31+i*.17)+i*2.1)),t,q);};
  W.typ=()=>akt;
  W.update=s=>{if(!W.da)return false;const t=ctx.currentTime;if(t<tN)return true;tN=t+.045;if(s.silent){if(!gl.still){gl.still=true;bus.gain.setTargetAtTime(0,t,.08);}if(akt&&t-(gl.t||t)>20)typ('');return true;}
    if(gl.still!==false){gl.still=false;bus.gain.setTargetAtTime(1,t,.12);}gl.t=t;if(s.id!==akt)typ(s.id);
    {const p=PGL[akt]||[0,0,0],i=s.fenster?2:0;if(gl.pg!==akt+i){gl.pg=akt+i;innB.gain.setTargetAtTime(DB(p[i]),t,.15);ausG.gain.setTargetAtTime(DB(p[1]),t,.15);}}
    const inn=!!s.inside,D=s.dist||0,dop=s.dop||1,F=s.fenster,big=GL.includes(akt),V=s.speed||0,sp=Math.min(1,V/(big?150:akt==='segler'?45:95)),on=s.kind==='none'?0:1;
    // Entfernung: Pegel und Luftdämpfung (Pfeifen verschwindet zuerst)
    const e=Math.max(0,D-40),att=1/(1+e/190),fern=cl((D-120)/700,0,1),nah=cl(1-(D-25)/60,0,1);lp.frequency.setTargetAtTime(inn?NY:cl(19000/(1+e/420),380,NY),t,.12);
    if(echG)echG.gain.setTargetAtTime(inn?0:.16*cl(1.2-(s.agl??0)/1500,0.15,1)*(1+fern),t,.3);
    const c=s.vorn??-.6,v=cl(.5+.62*c,.06,1),h=cl(.5-.62*c,.06,1),q=Math.sqrt(Math.max(0,1-c*c)),R={v:v*(1-fern*.7),h:h*(1-fern*.8),q:q*(1-fern*.6)*.8,f:fern,n:nah*.55,a:1};
    if(JET[akt]){const C=JET[akt],r=s.rpm,x=cl((r-.25)/.75,0,1),n1=r<.25?19*r/.25:19+82*Math.pow(x,.62),n2=N2(n1),p=C.p*dop,dy=cl((n1-22)/68,0,1),G=on*.42*att*(.36+.95*dy),rv=s.rev?1:0,kl=l=>(l[4]==='v'||l[4]==='n')?C.pf:l[5]==='buzz'?C.buzz:1;
      for(const l of AUS){const n=l[3]===2?n2:n1,b=l[5]==='rev'?rv:l[5]==='buzz'?C.buzz:l[0].startsWith('xRum')?C.rum:kl(l);S('a'+l[0],inn?0:G*l[1](n)*b*R[l[4]]*1.25,l[2](n)*p,t);}
      const I=on*(F?0:.62)*(.55+.62*dy),J=on*(F?.34:0)*(.5+.7*dy);for(const l of INN){const n=l[3]===2?n2:n1,b=l[5]==='rev'?rv:l[5]==='buzz'?C.buzz:1;S('i'+l[0],inn?I*l[1](n)*b*(big?.8:1):0,l[2](n)*Math.pow(C.p,.7),t);}
      for(const l of FEN){const n=l[3]===2?n2:n1,b=l[5]==='rev'?rv:l[5]==='buzz'?C.buzz*(F>0?1:.35):1;S('f'+l[0],inn?J*l[1](n)*b:0,l[2](n)*Math.pow(C.p,.7),t);}
      if(C.e===4&&!inn){S('zxIdle',G*.5*AUS[0][1](n1)*R.v,AUS[0][2](n1)*p*.985,t);S('zxSpool',G*.6*AUS[5][1](n1)*R.v*C.pf,AUS[5][2](n1)*p*.988,t);S('zxIdleR',G*.5*AUS[2][1](n1)*R.h,AUS[2][2](n1)*p*.983,t);}
      if(C.g){const w=cl((n1-20)/60,0,1);S('gw',inn?0:G*.28*w*(1-.45*x)*R.v,(.55+.55*w)*(C.g==='r'?.82:.9)*dop,t);S('gt',inn?0:G*.3*w*R.q,(.5+.5*w)*dop,t);S('gi',inn?on*.12*w:0,.6+.4*w,t);}}
    else if(PROP[akt]){const C=PROP[akt],r=cl(s.rpm,0,1.05),k=C.k;if(k){if((W.pr??1)<.03&&r>=.03){if(akt==='ju52')W.ein('jStart',.6,1);else{for(let i=0;i<4;i++)W.ein('kCrank',.7,.95+i*.03,{t:i*.36});W.ein('kStart',.8,1,{t:1.4});}}if((W.pr||0)>.22&&r<.1&&!W.aus){W.aus=1;W.ein('kCut',.6,1);}if(r>.3)W.aus=0;W.pr=r;}const x=cl((r-.25)/.75,0,1),lv=(C.v||1)*on*att/Math.sqrt(C.e),d=k?.36+.64*r:.60+.40*Math.min(1,r*1.12),st=r<.25?r/.25:1;
      const la=k?cl((r-.34)/.3,0,1):cl(x*1.4,0,1),lb=1-la*.92;S('pa',inn?0:lv*(.10+.42*la)*la*(k?1.5:1.05)*(1+.25*Math.abs(c)),d*C.p*(k?1:1)*dop,t);S('pl',inn?0:lv*lb*st*(k?.62:.3),(k?.75+1.1*r:.7+.5*r)*dop*(k?C.p**.5:1),t);
      S('pi',inn?lv*(.08+.42*la)*la*(k?1.05:.85):0,d*C.p,t);S('pj',inn?lv*lb*st*(k?.45:.2):0,(k?.75+1.1*r:.7+.5*r)*(k?C.p**.5:1),t);S('pw',0,1,t);}
    else if(akt==='fl18'){const r=s.rpm,x=cl((r-.25)/.75,0,1),st=r<.25?r/.25:1,ab=s.ab?1:0,n1=20+80*Math.pow(x,.6),G=on*.9*att;S('fExh',inn?0:G*(.22+.30*x)*(.35+.65*v)*st*(1-fern*.7),(.62+.5*x)*dop,t);S('fBlast',inn?0:G*(.26+1.0*x**1.6)*(.4+.6*h)*st,(.6+.45*x)*dop,t);S('fAB',inn?0:G*ab*.95*(.5+.5*h),dop,t,.18);S('fRum',inn?0:G*(.2*x+ab*.5),(.8+.3*x)*dop,t);
      S('xRumD',inn?0:G*(.3*x+ab*.7)*(.3+fern),.8*dop,t);S('xIdle',inn?0:G*.5*v*st*(1-x*.7),(1.3+.6*x)*dop,t);S('xSpool',inn?0:G*.35*v*x,(.9+1.2*x)*dop,t);S('ifIn',inn?on*(.34+.5*x)*st:0,.72+.5*x,t);S('icSpool',inn?on*.5*(.2+.6*x)*st:0,1.3+1.1*x,t);S('icCombF',inn?on*(.35*x+ab*.6):0,.85+.2*x,t);S('ifRum',inn?on*(.12*x+ab*.55):0,.9,t);}
    else if(akt==='rega'||akt==='e160'){const r=s.rot??s.rpm,m=s.last??.5,g=akt==='e160'?.885:1,G=on*att,z=cl((r-.12)/.5,0,1),f=Math.max(.1,r)*g*dop;S('hOut',inn?0:G*z*(.42+.42*m),f,t);S('hOutB',inn?0:G*z*(.45+.85*m)*(1+fern),f,t);S('hFen',inn?0:G*z*r*.30*(1-fern*.8)*(.4+.6*h),r*(g*.96)*dop,t);S('hTo',inn?0:G*cl(r*3,0,1)*.55*(1-fern)*(.45+.55*h),(.55+.45*r)*dop,t);
      const bv=cl(s.bvi||0,0,1);S('hBvi',inn?bv*.12*on:G*bv*.55,f,t);S('ihIn',inn?on*z*(.45+.45*m):0,Math.max(.1,r)*g,t);S('ihInB',inn?on*z*(.30+.45*m):0,Math.max(.1,r)*g,t);S('ihTi',inn?on*cl(r*3,0,1)*.34:0,.55+.45*r,t);}
    // Wind, Kabine, Rollen, Klappen, Regen
    const w2=sp*sp,gl2=akt==='segler';S('windC',inn&&!F?w2*(big?.5:gl2?.12:.42)*(1+(s.fw||0)*.35):0,.75+sp*.45,t,.2);S('windK',F?w2*.62:0,.8+sp*.35,t,.2);S('windX',inn?0:w2*.20*(D<200?1:.2),.8+sp*.5,t,.2);S('sWind',gl2?(inn?1:.6)*(.02+w2*.55):0,.62+sp*.62,t,.2);
    /* 17.7 (128): keine Aufnahme mit Leuten mehr («kabine» = A320 mit Passagieren), nur Lüftung und Wind */S('klima',inn&&big&&on?.42:0,1,t,.6);S('sBr',gl2&&s.brems?w2*.7:0,.8+sp*.3,t,.2);
    const ro=s.roll?Math.min(1,s.roll/65):0,rs=ro**.75;S('rollC',inn?rs*(s.gras?.5:.62):0,.55+ro*.75,t,.12);S('rollX',inn?0:rs*.4*(D<150?1:.15),.55+ro*.7,t,.12);S('kies',s.gras&&ro>.01?rs*(inn?.9:2.2):0,.7+ro*.5,t,.12);
    S('klM',inn&&s.flapMove&&(big||akt==='foehn'||akt==='m24')?(F?.42:.13):0,1,t,.12);S('klK',inn&&s.flapMove&&!big&&akt!=='foehn'&&akt!=='m24'?.5:0,1,t,.06);S('regen',inn?W.nass*1.2*(.5+.5*sp):0,.9+.25*sp,t,.4);S('regenX',inn?0:W.nass*.8,1,t,.4);S('apu',!inn&&s.apu?.45*att:0,1,t,.5);S('winde',inn&&s.schlepp?.5:0,1,t,.3);return true;};
  // 16.31: Vorbeiflug fremder Flugzeuge – zwei Plätze, je Pfeifen und Strahl (Jet) oder Propeller, mit Doppler, Richtung und Luftdämpfung
  const FR=[];W.fremd=L=>{if(!W.da||gl.still&&!FR.length)return;const t=ctx.currentTime;if(t<(W.tF||0))return;W.tF=t+.05;
    for(let i=0;i<2;i++){let s=FR[i];const a=L[i]&&!gl.still?L[i]:null;if(s&&(!a||s.key!==a.key)){for(const k in s.l)s.l[k].aus(t);const o=s;setTimeout(()=>{try{o.f.disconnect();}catch(e){/* schon weg */}},1000);FR[i]=s=null;}if(!a)continue;
      if(!s){const p=ctx.createStereoPanner?ctx.createStereoPanner():null,f=bq('lowpass',12000,.4,p||hp);if(p)p.connect(hp);const J=JET[a.id],P=PROP[a.id];s=FR[i]={key:a.key,f,p,J,P,l:J?{w:lage('xSpool',f),i:lage('xIdleD',f),r:lage('xRumD',f)}:{p:lage(P?P.a:'kRun',f),l:lage(P?P.l:'kIdle',f)}};}
      const dop=cl(340/(340+a.vr),.78,1.28),n=a.n,k=50/(50+a.d),k2=130/(130+a.d);if(s.p)s.p.pan.setTargetAtTime(cl(a.pan,-1,1)*.85,t,.12);s.f.frequency.setTargetAtTime(cl(15000/(1+a.d/220),420,NY),t,.1);
      if(s.J){const q=s.J.p;s.l.w.set(.5*k*(.35+.65*n)*s.J.pf,(.75+.85*n)*q*dop,t);s.l.i.set(.8*k*(1-n),1.15*q*dop,t);s.l.r.set(.95*k2*n*n*s.J.rum,(.72+.28*n)*(.6+.4*q)*dop,t);}
      else{const q=s.P?s.P.p:1;s.l.p.set(.85*k2*(.25+.75*n),(.78+.22*n)*q*dop,t);s.l.l.set(.5*k*(1-n),q*dop,t);}}};
  W.nass=0;return W;}
const AN={'twenty five hundred':'a2500','one thousand':'a1000','five hundred':'a500','four hundred':'a400','three hundred':'a300','two hundred':'a200','one hundred':'a100',fifty:'a50',forty:'a40',thirty:'a30',twenty:'a20',ten:'a10',five:'a5',retard:'aRetard',minimums:'aMin',minimum:'aMin','sink rate':'aSink','pull up, pull up':'aPull','pull up':'aPull','terrain, terrain':'aTerr',terrain:'aTerr','too low, gear':'aGear','too low gear':'aGear','too low, flaps':'aFlap','too low flaps':'aFlap','too low, terrain':'aLowT','glideslope':'aGs','glide slope':'aGs','bank angle, bank angle':'aBank',"don't sink":'aDont','stall, stall':'aStall',stall:'aStall','v one':'aV1'};
export const ansage=(W,x)=>{const n=AN[String(x).toLowerCase().trim()];return n&&W.da?!!W.ein(n,1.5):false;};
