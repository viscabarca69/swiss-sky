// Klang (WebAudio): seit 16.29 echte Aufnahmen über ton.js; was hier synthetisch ist, dient als Ersatz, solange data/ton.bin noch lädt, und für kurze Töne
import {tonwerk,ansage} from './ton.js';
// data/ton.bin laden (offline aus dem Textblock)
function ladeTon(){const O=typeof window!=='undefined'&&window.__OFF;if(O){const t=O.ton;return Promise.resolve(t?Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer:null);}return fetch('data/ton.bin?v=2').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();});}
export function createAudio(){
  const A={on:false,vol:0.7,muted:false};let ctx=null,master,eng={},wind,windF,stallO,stallG,noiseBuf,mess=null;
  function noise(){const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+0.02*w)/1.02;d[i]=w*0.6+l*3;}return b;}
  A.init=()=>{
    if(ctx){if(ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(()=>{});/* auch «interrupted» (iPhone nach Anruf oder anderer App) */return;}
    try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
    master=ctx.createGain();master.gain.value=A.muted?0:A.vol;{const c=ctx.createDynamicsCompressor();c.threshold.value=-9;c.knee.value=8;c.ratio.value=6;c.attack.value=0.004;c.release.value=0.2;master.connect(c);c.connect(ctx.destination);mess=ctx.createAnalyser();mess.fftSize=256;c.connect(mess);}/* Nachbrenner und viele Quellen zusammen übersteuern nicht */noiseBuf=noise();
    // 15.47: Triebwerk → Bus → Dämpfung (Kabine, Entfernung) → Ausgang; die Stimmen selbst baut voice() je Flugzeugtyp
    eng.bus=ctx.createGain();eng.lp=ctx.createBiquadFilter();eng.lp.type='lowpass';eng.lp.frequency.value=16000;eng.lp.Q.value=0.4;eng.out=ctx.createGain();eng.out.gain.value=0;eng.bus.connect(eng.lp);eng.lp.connect(eng.out);eng.out.connect(master);
    // Wind
    wind=ctx.createBufferSource();wind.buffer=noiseBuf;wind.loop=true;windF=ctx.createBiquadFilter();windF.type='lowpass';windF.frequency.value=500;
    const wg=ctx.createGain();wg.gain.value=0;wind.connect(windF);windF.connect(wg);wg.connect(master);wind.start();A.wg=wg;
    // Überziehwarnung
    stallO=ctx.createOscillator();stallO.type='square';stallO.frequency.value=780;stallG=ctx.createGain();stallG.gain.value=0;stallO.connect(stallG);stallG.connect(master);stallO.start();
    A.on=true;try{A.T=tonwerk(ctx,master,ladeTon);}catch(e){console.warn('Klänge:',e);}
  };
  // 17.11 (Luis: «der Sound ist im Spiel generell ausgeschaltet»): Wächter. Der Browser kann den Ton abwürgen (anderer Kopfhörer, Ruhezustand, Anruf, kaputter Zahlenwert im Filter) – dann neu aufbauen
  const WA={t:0,ct:-1,steh:0,still:0,neu:0};
  A.neu=grund=>{if(!ctx)return;const alt=ctx;console.info('Ton neu gestartet:',grund);WA.neu++;WA.steh=WA.still=0;WA.ct=-1;A.on=false;ctx=null;mess=null;eng={};A.wg=A.rol=A.rolF=A.hyd=A.rum=null;A.T=null;rainG=null;fch=null;for(const k in FB)delete FB[k];FS.live=[];FS.end=0;try{alt.close().catch(()=>{});}catch(e){/* schon zu */}A.init();if(A.regen)A.setRain(A.regen);};
  const wache=s=>{const n=performance.now()/1000;if(n-WA.t<1)return;const luecke=n-WA.t>4;WA.t=n;if(document.hidden||luecke){WA.ct=-1;WA.steh=WA.still=0;return;}
    if(ctx.state==='closed')return A.neu('geschlossen');if(ctx.state!=='running'){ctx.resume().catch(()=>{});return;}
    if(ctx.currentTime===WA.ct){if(++WA.steh>=3&&WA.neu<6)return A.neu('Uhr steht');}else WA.steh=0;WA.ct=ctx.currentTime;
    if(!mess)return;const b=new Float32Array(256);mess.getFloatTimeDomainData(b);let m=0,x=false;for(const v of b){if(v!==v)x=true;else m=Math.max(m,Math.abs(v));}if(x&&WA.neu<6)return A.neu('ungültiger Wert');
    // Motor läuft, aber es kommt nichts heraus
    if(m<1e-6&&!s.silent&&!A.muted&&A.vol>0.02&&s.kind!=='none'&&s.rpm>0.2&&A.T&&A.T.da){if(++WA.still>=8&&WA.neu<3)return A.neu('kein Signal');}else WA.still=0;};
  if(typeof navigator!=='undefined'&&navigator.mediaDevices&&navigator.mediaDevices.addEventListener){let z=0;navigator.mediaDevices.addEventListener('devicechange',()=>{clearTimeout(z);z=setTimeout(()=>{if(ctx&&WA.neu<20)A.neu('anderes Ausgabegerät');},900);});}
  if(typeof document!=='undefined'){const auf=()=>{if(ctx&&ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(()=>{});};document.addEventListener('visibilitychange',()=>{if(!document.hidden)auf();});for(const e of ['keydown','pointerdown'])document.addEventListener(e,auf,{capture:true,passive:true});}
  A.aus=()=>A.muted||A.vol<0.02;
  const E=(n,v,q,o)=>!!(A.T&&A.T.da&&A.T.ein(n,v,q,o)),zuf=(a,b)=>a+(b-a)*Math.random();
  A.stimme=x=>A.on&&!!A.T&&ansage(A.T,x);A.ein=(n,v,q,o)=>E(n,v,q,o);
  A.ctx=()=>ctx;A.bus=()=>master;
  A.setVolume=v=>{A.vol=v;if(master)master.gain.value=A.muted?0:v;};
  A.toggleMute=()=>{A.muted=!A.muted;if(master)master.gain.value=A.muted?0:A.vol;return A.muted;};
  A.update=s=>{
    if(!A.on)return;wache(s);if(!A.on)return;const t=ctx.currentTime,k=0.08;
    if(A.T&&A.T.da&&A.T.update(s)){if(eng.v){eng.v.stop(t);eng.v=null;eng.id=null;eng.out.gain.setTargetAtTime(0,t,0.05);A.wg.gain.setTargetAtTime(0,t,k);if(A.rol)A.rol.gain.setTargetAtTime(0,t,k);if(A.hyd){A.hyd.gain.setTargetAtTime(0,t,k);A.rum.gain.setTargetAtTime(0,t,k);}}
      if(s.gearMove&&!A.gmv&&!s.silent)E(s.heavy?'fw':'fwR',s.inside?0.55:0.35,1);A.gmv=!!s.gearMove;stallG.gain.setTargetAtTime(!s.silent&&s.stall&&(t%0.5<0.3)?0.05:0,t,0.01);return;}
    if(s.silent){if(A.hyd){A.hyd.gain.setTargetAtTime(0,t,k);A.rum.gain.setTargetAtTime(0,t,k);}eng.out.gain.setTargetAtTime(0,t,k);if(A.rol)A.rol.gain.setTargetAtTime(0,t,k);A.wg.gain.setTargetAtTime(0,t,k);stallG.gain.setTargetAtTime(0,t,0.02);return;}
    const r=s.rpm;if(eng.id!==s.id||!eng.v){if(eng.v)eng.v.stop(t);eng.id=s.id;eng.v=voice(s.id,s.kind);}
    const on=s.kind==='none'?0:1;if(eng.v)eng.v.set(r,t,s);const D=s.dist||0,q=1/(1+Math.max(0,D-60)/110);eng.out.gain.setTargetAtTime(on*(s.inside?0.6:1)*q,t,0.1);eng.lp.frequency.setTargetAtTime(s.inside?850+r*500:Math.max(500,16000/(1+Math.max(0,D-80)/160)),t,0.15);
    // Rollen: dumpfes Rauschen der Räder und alle rund 7 m die Fuge der Betonplatten
    if(!A.rol){const n=ctx.createBufferSource();n.buffer=noiseBuf;n.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=190;f.Q.value=0.6;A.rolF=f;A.rol=ctx.createGain();A.rol.gain.value=0;n.connect(f);f.connect(A.rol);A.rol.connect(master);n.start();}
    {const g=s.roll?Math.min(1,s.roll/70):0;A.rol.gain.setTargetAtTime(g*0.30*(s.inside?1:0.6),t,0.12);A.rolF.frequency.setTargetAtTime(120+g*260,t,0.15);}
    const sp=Math.min(1,s.speed/120);A.wg.gain.setTargetAtTime(sp*sp*0.22*(s.inside?0.6:1),t,0.2);windF.frequency.setTargetAtTime(250+sp*1600,t,0.2);
    stallG.gain.setTargetAtTime(s.stall&&(t%0.5<0.3)?0.05:0,t,0.01);
    // Fahrwerk: Hydraulik-Surren beim Ein-/Ausfahren, tiefes Rumpeln im Fahrtwind solange es draussen ist
    if(!A.hyd){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=380;const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=7;lg.gain.value=14;lfo.connect(lg);lg.connect(o.frequency);
      const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=2.5;A.hyd=ctx.createGain();A.hyd.gain.value=0;o.connect(f);f.connect(A.hyd);A.hyd.connect(master);o.start();lfo.start();
      const r=ctx.createBufferSource();r.buffer=noiseBuf;r.loop=true;const rf=ctx.createBiquadFilter();rf.type='lowpass';rf.frequency.value=160;A.rum=ctx.createGain();A.rum.gain.value=0;r.connect(rf);rf.connect(A.rum);A.rum.connect(master);r.start();}
    A.hyd.gain.setTargetAtTime((s.gearMove?0.035:0)*(s.inside?1:0.6),t,0.15);
    A.rum.gain.setTargetAtTime((s.gearDrag||0)*sp*sp*0.35*(s.inside?1:0.5),t,0.3);
  };
  function thud(v){const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(48,t+0.07);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.09);o.connect(g);g.connect(master);o.start(t);o.stop(t+0.1);}
  // ---------- 15.47 (Punkt 7): Triebwerksstimmen. Frequenzen aus echten Drehzahlen: Bläserton = Umdrehungen/s × Schaufeln, Propeller = U/s × Blätter, Kolbenmotor = Zündungen/s ----------
  // Jets: n = Umdrehungen/s des Bläsers bei Volllast, b = Schaufeln, roar = Strahlrauschen, w = Pfeifen, buzz = Kreissägen-Ton bei Startleistung, c = Kernton (Hz), e = Triebwerke
  const JET={m24:{n:205,b:18,roar:0.62,w:1.05,buzz:0.18,c:4300,e:2},l320:{n:49,b:20,roar:0.75,w:0.8,buzz:0.55,c:3300,e:2},l32n:{n:51,b:18,roar:0.75,w:0.7,buzz:0.75,c:3600,e:2},l330:{n:45,b:20,roar:1.0,w:0.75,buzz:0.8,c:2700,e:2},l340:{n:80,b:36,roar:0.95,w:1.15,buzz:0.35,c:3900,e:4},
    l346:{n:65,b:26,roar:1.1,w:0.95,buzz:0.7,c:3000,e:4},l350:{n:45,b:22,roar:0.85,w:0.6,buzz:0.75,c:2500,e:2},l777:{n:39,b:22,roar:1.15,w:0.6,buzz:0.95,c:2300,e:2},l787:{n:43,b:18,roar:0.8,w:0.6,buzz:0.55,c:2500,e:2},l747:{n:43,b:18,roar:1.15,w:0.75,buzz:0.85,c:2600,e:4},l380:{n:48,b:24,roar:1.1,w:0.65,buzz:0.7,c:2400,e:4},
    foehn:{n:98,b:40,roar:0.6,w:1.3,buzz:0.15,c:4300,e:4,heul:1},fl18:{n:210,b:28,roar:1.5,w:0.7,buzz:0.2,c:5200,e:2,rau:1},fl35:{n:150,b:28,roar:1.9,w:0.6,buzz:0.2,c:4300,e:1,rau:1}};
  // Propeller: f = Blattfrequenz bei Reisedrehzahl (Hz), e = Motoren, t = Turbinenton (Hz, 0 = Kolbenmotor), z = Zündungen/s
  const PROP={alpina:{f:80,e:1,t:0,z:80,rau:1},saentis:{f:128,e:1,t:0,z:128,rau:0.75},titlis:{f:142,e:1,t:4600,z:0},porter:{f:133,e:1,t:4300,z:0},ju52:{f:66,e:3,t:0,z:145,rau:1.15},feuer:{f:80,e:2,t:3800,z:0}};
  function voice(id,kind){const V={},nodes=[],b=eng.bus,osc=(type,f)=>{const o=ctx.createOscillator();if(typeof type==='string')o.type=type;else o.setPeriodicWave(type);o.frequency.value=f;o.start();nodes.push(o);return o;},gn=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to||b);return g;},
      nz=(type,f,q,to)=>{const n=ctx.createBufferSource();n.buffer=noiseBuf;n.loop=true;n.playbackRate.value=0.93+0.14*Math.random();const F=ctx.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const g=gn(0,to);n.connect(F);F.connect(g);n.start(0,Math.random());nodes.push(n);return{f:F.frequency,g:g.gain};},
      wave=(n,k)=>{const re=new Float32Array(n+1),im=new Float32Array(n+1);for(let i=1;i<=n;i++){const a=k(i),p=(i*i*1.7)%6.28;re[i]=a*Math.cos(p);im[i]=a*Math.sin(p);}return ctx.createPeriodicWave(re,im);},S=(p,v,t,k)=>p.setTargetAtTime(v,t,k||0.15);
    V.stop=t=>{for(const o of nodes)try{o.stop(t+0.05);}catch(e){/* schon aus */}setTimeout(()=>{for(const o of nodes)o.disconnect();},200);};
    if(kind==='heli'){// H145: 5 Blätter × 6,4 U/s = 32 Schläge/s, Fenestron 10 Blätter × 60 U/s
      const am=gn(0),n=nz('lowpass',420,0.7,am),th=osc(wave(10,i=>1/(1+i*0.55)),32),tg=gn(0);th.connect(tg);const lf=osc(wave(6,i=>1/i),32),lg=gn(0,am.gain);lf.connect(lg);const fe=osc(wave(4,i=>1/i**1.6),600),fg=gn(0);fe.connect(fg);const tu=osc('sine',6100),ug=gn(0);tu.connect(ug);const hi=nz('bandpass',2600,0.8);
      V.set=(r,t,s)=>{const d=s.dop||1,f=32*Math.min(1,r*1.05)*d;S(th.frequency,Math.max(2,f),t);S(lf.frequency,Math.max(2,f),t);S(tg.gain,r*0.13,t);S(am.gain,r*0.16,t);S(lg.gain,r*0.22,t);S(n.f,260+r*420,t);S(n.g,1.3,t);S(fe.frequency,600*r*d,t);S(fg.gain,r*r*0.022,t);S(tu.frequency,(3600+r*2600)*d,t);S(ug.gain,0.004+r*0.005,t);S(hi.g,r*0.03,t);};return V;}
    if(PROP[id]){const C=PROP[id],P=[];for(let e=0;e<C.e;e++){const o=osc(C.z?wave(24,i=>(i%2?1:0.8)/i**0.85):wave(18,i=>1/i**1.05),C.f),f=ctx.createBiquadFilter(),g=gn(0);f.type='lowpass';f.Q.value=0.8;o.connect(f);f.connect(g);P.push({o,f,g,d:1+e*0.011});}
      const am=gn(0),n=nz('bandpass',700,0.5,am),lf=osc('sawtooth',C.f),lg=gn(0,am.gain);lf.connect(lg);const sub=osc('triangle',C.f/2),sg=gn(0);sub.connect(sg);const tu=osc('sine',C.t||100),ug=gn(0);tu.connect(ug);const tn=nz('bandpass',C.t||900,3);
      // unrunder Leerlauf des Kolbenmotors
      const jit=osc('sine',5.3),jg=gn(0,P[0].o.frequency);jit.connect(jg);
      V.set=(r,t,s)=>{const d=s.dop||1,k=C.z?0.32+0.68*r:0.62+0.38*Math.min(1,r*1.15),f=C.f*k*d;for(const p of P){S(p.o.frequency,f*p.d,t);S(p.f.frequency,(C.z?420:520)+r*(C.z?1500:900),t);S(p.g.gain,(0.05+r*0.13)/Math.sqrt(C.e),t);}
        S(lf.frequency,f,t);S(am.gain,0.05+r*0.10,t);S(lg.gain,0.03+r*0.07,t);S(n.f,500+r*900,t);S(n.g,C.z?0.75*C.rau:0.55,t);S(sub.frequency,f/2,t);S(sg.gain,C.z?0.03+r*0.05:0,t);S(jg.gain,C.z?Math.max(0,0.5-r)*7:0,t);
        if(C.t){S(tu.frequency,(C.t*0.62+C.t*0.38*r)*d,t,0.4);S(ug.gain,0.009+r*0.006,t);S(tn.f,(C.t*0.62+C.t*0.38*r)*d,t,0.4);S(tn.g,0.05+r*0.03,t);}};return V;}
    const C=JET[id]||JET.l320,F=[];for(let e=0;e<2;e++){const o=osc(wave(5,i=>1/i**1.5),1000),g=gn(0);o.connect(g);F.push({o,g,d:1+e*0.0065});}
    // Kreissägen-Ton: Vielfache der Wellendrehzahl, unregelmässig stark, bei Startleistung (Schaufelspitzen über Schall)
    const bz=osc(wave(48,i=>i<5?0.1:(0.3+0.7*((i*7919)%13)/13)/Math.sqrt(i)),C.n),bf=ctx.createBiquadFilter(),bg=gn(0);bf.type='bandpass';bf.frequency.value=C.n*14;bf.Q.value=0.8;bz.connect(bf);bf.connect(bg);
    const ro=nz('lowpass',200,0.5),mi=nz('bandpass',620,0.6),hs=nz('bandpass',2600,0.7),cr=osc('sine',C.c),cg=gn(0);cr.connect(cg);const he=C.heul?osc(wave(3,i=>1/i**1.4),480):null,hg=he?gn(0):null;if(he)he.connect(hg);const am=C.rau?osc('sawtooth',23):null,ag=am?gn(0,ro.g):null;if(am)am.connect(ag);
    V.set=(r,t,s)=>{const d=s.dop||1,x=Math.max(0,(r-0.25)/0.75),n1=0.21+0.79*Math.pow(x,0.62),k=0.35,L=0.9+0.1*Math.sqrt(C.e/2),ab=s.ab?1:0,rv=s.rev?1:0,bp=C.n*C.b*n1*d;
      for(const f of F){S(f.o.frequency,bp*f.d,t,k);S(f.g.gain,C.w*(0.016+0.034*n1*(1-0.35*x)),t,k);}S(bz.frequency,C.n*n1*d,t,k);S(bf.frequency,C.n*(9+9*x)*n1,t,k);S(bg.gain,C.buzz*0.22*Math.max(0,(x-0.62)/0.38)**1.4,t,k);
      S(ro.f,110+x*x*520+ab*260,t,k);S(ro.g,L*C.roar*(0.12+0.95*x**1.7+ab*0.75+rv*0.55),t,k);S(mi.f,420+x*600,t,k);S(mi.g,L*C.roar*(0.02+0.16*x*x+ab*0.18+rv*0.22),t,k);S(hs.f,1900+n1*2200,t,k);S(hs.g,0.035+0.06*n1+ab*0.05,t,k);
      S(cr.frequency,C.c*(0.55+0.45*n1)*d,t,0.5);S(cg.gain,C.w*(0.010-0.004*x),t,k);if(ag)S(ag.gain,(x>0.7?0.35:0)*(1+ab),t);if(he){const h=s.flapMove?1:0;S(hg.gain,h*0.035,t,0.5);S(he.frequency,h?620:480,t,1.6);}};return V;}
  function blip(f0,f1,dur,type,vol){if(!A.on)return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(vol||0.15,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05);}
  function burst(dur,freq,vol){if(!A.on)return;const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=freq;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur);}
  // ---------- 15.52 (Punkt 42): Funkstimmen – Bausteine aneinander, durch einen Funkkanal (300–3000 Hz, leicht übersteuert, Rauschen, Klick beim Drücken und Loslassen der Taste) ----------
  const FB={},FS={end:0,live:[]};let fch=null;
  A.funkLoad=l=>{if(!A.on||FB[l])return;FB[l]='lädt';const O=typeof window!=='undefined'&&window.__OFF,src=O?O['funk_'+l]:`data/funk_${l}.mp3`;if(!src){FB[l]=null;return;}
    (O?Promise.resolve(Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer):fetch(src).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();})).then(b=>ctx.decodeAudioData(b)).then(b=>{FB[l]=b;}).catch(e=>{console.warn('Funkstimmen:',e.message);FB[l]='fehlt';});};
  A.funkStop=()=>{for(const s of FS.live)try{s.stop();}catch(e){/* schon aus */}FS.live=[];FS.end=0;};
  // gibt false zurück, wenn die Aufnahmen (noch) nicht da sind
  A.funk=(l,U,me)=>{if(!A.on||!U)return false;const B=FB[l];if(!B)A.funkLoad(l);if(!B||typeof B==='string')return false;
    if(!fch){const i=ctx.createGain(),h=ctx.createBiquadFilter(),t=ctx.createBiquadFilter(),m=ctx.createBiquadFilter(),w=ctx.createWaveShaper(),o=ctx.createGain(),c=new Float32Array(257);for(let k=0;k<257;k++){const x=(k-128)/128;c[k]=Math.tanh(x*2.6)/Math.tanh(2.6);}w.curve=c;h.type='highpass';h.frequency.value=380;t.type='lowpass';t.frequency.value=3000;m.type='peaking';m.frequency.value=1700;m.gain.value=5;m.Q.value=0.8;i.gain.value=1.5;o.gain.value=0.5;i.connect(h);h.connect(m);m.connect(w);w.connect(t);t.connect(o);o.connect(master);fch=i;}
    const t0=Math.max(ctx.currentTime+0.12,FS.end+0.35),g=ctx.createGain();g.gain.value=me?0.8:1;g.connect(fch);let t=t0+0.12;FS.live=FS.live.filter(s=>!s.aus);
    const keep=s=>{s.onended=()=>{s.aus=true;};FS.live.push(s);};for(const [o,d,p] of U){const s=ctx.createBufferSource();s.buffer=B;s.connect(g);s.start(t,o,d);keep(s);t+=d+0.02+p;/* 15.53: kleine Lücke, sonst verschmelzen «zwo null» und «drei» */}
    t+=0.1;const n=ctx.createBufferSource(),ng=ctx.createGain();n.buffer=noiseBuf;n.loop=true;ng.gain.setValueAtTime(0,t0);ng.gain.setValueAtTime(0.10,t0+0.005);ng.gain.setTargetAtTime(0.022,t0+0.02,0.02);ng.gain.setValueAtTime(0.022,t);ng.gain.linearRampToValueAtTime(0.13,t+0.02);ng.gain.linearRampToValueAtTime(0,t+0.11);n.connect(ng);ng.connect(g);n.start(t0);n.stop(t+0.13);keep(n);FS.end=t+0.12;return true;};
  A.radio=()=>{if(!A.on)return;const s2=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;s2.buffer=noiseBuf;f.type='bandpass';f.frequency.value=2200;f.Q.value=1.2;
    g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.18);s2.connect(f);f.connect(g);g.connect(master);s2.start(t);s2.stop(t+0.2);blip(1450,1450,0.06,'sine',0.05);};
  let rainG=null;A.setRain=v=>{A.regen=v;if(!A.on)return;if(A.T)A.T.nass=v;if(A.T&&A.T.da){if(rainG)rainG.gain.setTargetAtTime(0,ctx.currentTime,0.5);return;}if(!rainG){const r=ctx.createBufferSource();r.buffer=noiseBuf;r.loop=true;const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=1800;rainG=ctx.createGain();rainG.gain.value=0;r.connect(f);f.connect(rainG);rainG.connect(master);r.start();}
    rainG.gain.setTargetAtTime(v*0.06,ctx.currentTime,0.5);};
  A.chime=()=>{if(E('gong',0.55,1.35))return;blip(880,880,0.25,'sine',0.12);setTimeout(()=>blip(1320,1320,0.4,'sine',0.1),120);};
  // Aufsetzen: kurzes Reifenquietschen (Räder werden schlagartig auf Tempo gebracht) und dumpfer Federbein-Schlag, je nach Sinkrate
  A.touch=v=>{const k=Math.min(1,0.25+v*0.22);if(E('auf',k*1.25,zuf(0.92,1.05))){E('quietsch',Math.min(0.5,0.14+v*0.10),zuf(0.95,1.1),{d:0.55+v*0.1});if(v>1.6)E('ruettel',Math.min(0.9,v*0.2),1,{t:0.06});return;}burst(0.25,1800,Math.min(0.5,0.04+v*0.14));blip(1250,650,0.13,'sawtooth',Math.min(0.05,0.012+v*0.012));blip(85,48,0.24,'sine',Math.min(0.5,0.12+v*0.12));};
  A.nose=v=>{if(E('auf',0.35+Math.min(0.5,(v||0)*4),1.35)){E('quV',0.10,1.1);return;}blip(110,60,0.18,'sine',0.16+Math.min(0.25,(v||0)*2.5));burst(0.07,500,0.07);};/* Bugrad setzt auf */
  A.crash=()=>{burst(2.2,500,0.9);burst(1.2,3000,0.4);};
  A.click=()=>E(['schalter','druck','knopf'][Math.floor(Math.random()*3)],0.5,zuf(0.94,1.08))||blip(1200,900,0.05,'square',0.05);
  A.alarm=()=>{if(E('crc',0.55,1)){for(let i=1;i<3;i++)E('crc',0.55,1,{t:i*0.98});return;}for(let i=0;i<3;i++)setTimeout(()=>blip(1000,1000,0.16,'square',0.07),i*260);setTimeout(()=>blip(700,700,0.3,'square',0.06),820);};
  A.pieps=(f,v)=>{blip(f,f*0.995,0.055,'square',v*0.55);blip(f*2,f*2,0.04,'sine',v*0.35);};
  A.warn=()=>{E('chime',0.8,1)||blip(1000,1000,0.25,'square',0.05);};A.apAus=()=>{E('apAus',0.6,1);};A.dreiKlick=()=>{E('dreiKlick',0.7,1);};A.raste=()=>{E('raste',0.6,zuf(0.95,1.05));};
  A.vario=vs=>{if(vs>0.3)blip(500+vs*130,520+vs*140,Math.max(0.05,0.14-vs*0.012),'sine',0.05);else if(vs<-2.5)blip(220,200,0.25,'sine',0.02);};
  A.thunder=d=>{const k=Math.max(0.15,1-d/9000);if(E(d<3500?'don1':'don2',1.7*k,zuf(0.85,1.05),{t:Math.min(8,d/343),lp:350+6500*k*k,pan:zuf(-0.6,0.6)}))return;setTimeout(()=>{burst(2.6,180+300*k,0.5*k);burst(0.6,900,0.25*k);},Math.min(8000,d/343*1000));};
  A.dingdong=()=>{if(E('gong',0.8,1))return;blip(784,784,0.9,'sine',0.11);setTimeout(()=>blip(622,622,1.2,'sine',0.1),420);};
  A.splash=v=>{burst(0.9,1100,Math.min(0.45,0.12+v*0.05));};
  A.gear=()=>{if(E('raste',0.7,0.8))return;burst(0.35,300,0.1);};
  A.squeal=()=>{if(E('quH',0.22,zuf(0.9,1.15)))return;blip(1650,1500,0.22,'sawtooth',0.025);burst(0.2,2600,0.06);};/* rutschende Reifen auf der Bremse */
  A.boom=()=>{if(E('fKnall',1.8,1,{raum:0.5}))return;burst(0.45,320,0.85);blip(60,30,0.5,'sine',0.5);setTimeout(()=>{burst(0.6,240,0.7);blip(55,28,0.5,'sine',0.4);},140);};/* Überschallknall (doppelt: Bug- und Heckstoss) */
  A.fuge=(v,V)=>{burst(0.05+0.05*Math.min(1,20/Math.max(8,V)),150,0.16*v);blip(62,44,0.07,'sine',0.13*v);};/* 16.27: Fuge oder Mittellinienlicht unter den Rädern */
  A.clunk=v=>{if(E('auf',0.5*(v||1),0.62)){E('raste',0.5,0.6,{t:0.05});return;}burst(0.22,240,0.45*(v||1));blip(95,55,0.22,'sine',0.3*(v||1));setTimeout(()=>burst(0.08,1200,0.12),60);};
  return A;
}
