// 16.30 (Punkt 38): Unerwartete Lagen – im freien Flug und bei Aufträgen passiert ab und zu etwas. Eine Checkliste am Rand führt Schritt für Schritt durch, was die Crew wirklich tut; jeder Punkt hakt sich selbst ab.
const cl=(v,a,b)=>v<a?a:v>b?b:v,D=57.2958;
export function createLagen(X){// X: {S,toast,say,audio,pad,save,geld,award,AIRPORTS,runwayAt,zone,pax}
  let L=null,plan=null;const el=()=>document.getElementById('lage');const A={};
  const naechster=(F,ohne)=>{let b=null,bd=1e9;for(const a of X.AIRPORTS){if(ohne&&a.icao===ohne)continue;const d=Math.hypot(a.x-F.pos.x,a.z-F.pos.z);if(d<bd){bd=d;b=a;}}return b;};
  const agl=F=>F.pos.y-X.S.groundAt(F.pos.x,F.pos.z)-(F.P.gearH||0),vs=F=>F.vel.y,ba=F=>Math.abs(F.bank||0)*D,halt=(f,s)=>{let t=0;return(F,dt)=>(t=f(F)?t+dt:0)>=s;};
  const gross=P=>P.cls==='jet'||P.cls==='regional',mehr=P=>(P.engines||1)>1;
  const ziel=G=>!!(G.appr||G.wp||G.obj&&G.obj.some(o=>o.type==='land'));
  const landen={t:'Landen',ok:(F,dt,G)=>F.onGround&&!!X.runwayAt(F.pos.x,F.pos.z)};
  const wahl=n=>({t:`Flugplatz wählen (Anflug ins Navi)${n?' – am nächsten: '+n:''}`,ok:(F,dt,G)=>ziel(G)||F.onGround});
  const ART={
    vogel:{titel:'Vogelschlag',gew:3,wann:(F,G)=>!F.P.heli&&!F.P.glider&&!F.onGround&&F.airTime>9&&F.airTime<150&&agl(F)>40&&agl(F)<900&&F.vel.length()>35,
      start(F,G){X.audio.ein&&X.audio.ein('auf',1.3,.8);X.pad.rumble(.8,.8,500);G.shake=Math.max(G.shake||0,.5);const m=mehr(F.P);L.vib=.045;if(m){const s=Math.random()<.5?-1:1;const n=F.P.engines||2;F.thrMul=(n-1)/n+.05;F.asym=s;/* 17.33: ein Triebwerk von n – die Ju 52 behält zwei von drei Motoren, der Jumbo drei von vier */G.deadProp=s<0?0:1;L.txt=`Ein Schwarm Vögel ist ins ${s<0?'linke':'rechte'} Triebwerk geraten. Es liefert kaum noch Schub.`;}else{F.thrMul=.8;L.txt='Ein Vogel hat den Propeller getroffen. Der Motor läuft rau und zieht schlechter.';}},
      schritte:(F,G)=>[...(mehr(F.P)?[{t:'Gerade halten: Querlage unter 12°, 4 Sekunden',ok:halt(q=>ba(q)<12,4)},{t:'Vollen Schub auf dem guten Triebwerk',ok:q=>q.thr>.9}]:[{t:'Leistung nachschieben',ok:q=>q.thr>.75}]),...(F.P.fixedGear?[]:[{t:'Positive Steigrate – Fahrwerk ein',ok:q=>vs(q)>.8&&!q.gear||agl(q)>700}]),{t:'Auf 300 m über Grund steigen',ok:q=>agl(q)>300},wahl(naechster(F)?.name),landen]},
    motor:{titel:'Triebwerke ausgefallen',gew:2,wann:(F,G)=>F.P.heli&&!F.onGround&&!F.engAus&&F.airTime>70&&agl(F)>220&&F.vel.length()>25&&(!G.mission||!!G.mission.contract),
      start(F){F.engAus=true;X.audio.ein&&X.audio.ein('quH',.7,.6);X.pad.rumble(.6,.6,500);L.txt='Beide Triebwerke stehen still. Keine Panik: Der Fahrtwind hält den Rotor in Schwung (Autorotation). Du sinkst jetzt mit rund 9 m/s.';},
      weg(F){F.engAus=false;},
      schritte:()=>[{t:'Vorwärts bleiben: 90–160 km/h',ok:halt(q=>{const v=Math.hypot(q.vel.x,q.vel.z);return v>25&&v<45;},2)},{t:'Freie Wiese suchen und geradeaus gleiten',ok:q=>agl(q)<70},{t:'Unter 40 m die Nase hochziehen (↓) und bremsen',ok:q=>agl(q)<40&&Math.hypot(q.vel.x,q.vel.z)<15||q.onGround},{t:'Nase flach und weich aufsetzen',ok:q=>q.onGround&&!q.crashed}]},
    krank:{titel:'Medizinischer Notfall',gew:2,wann:(F,G)=>!F.onGround&&!F.P.glider&&!F.P.fighter&&F.airTime>80&&agl(F)>500&&(gross(F.P)||G.mission&&G.mission.comfort),
      start(F,G){const n=naechster(F),d=Math.hypot(n.x-F.pos.x,n.z-F.pos.z);L.frist=G.t+Math.max(240,d/(F.P.Vref*1.25)+210);L.txt='Ein Passagier hat starke Schmerzen in der Brust. An Bord ist eine Ärztin, sie rät zur sofortigen Landung.';},
      schritte:(F,G)=>[wahl(naechster(F)?.name),{t:'Zügig hin: Tempo über Anfluggeschwindigkeit halten',ok:q=>q.vel.length()>q.P.Vref*1.3},{t:'Landen, bevor die Zeit abläuft',ok:landen.ok},{t:'Anhalten – die Ambulanz wartet',ok:q=>q.onGround&&q.vel.length()<2}]},
    piste:{titel:'Fahrzeug auf der Piste',gew:3,wann:(F,G)=>{if(F.onGround||F.P.heli||F.P.glider||vs(F)>-.5||!F.gear&&!F.P.fixedGear)return false;const h=agl(F);if(h<70||h>190)return false;const a=naechster(F);if(!a)return false;const dx=F.pos.x-a.x,dz=F.pos.z-a.z,al=Math.abs(dx*a.sin-dz*a.cos),ac=Math.abs(dx*a.cos+dz*a.sin);return ac<120&&al>a.len/2+300&&al<a.len/2+4200;},
      start(F,G){X.say('Go around, go around, vehicle on the runway','en-US',1.1,1,true);if(G.ap&&!G.ap.al)G.ap.gaN=0;if(X.pax)X.pax.merke('ga');L.txt='Der Tower: «Durchstarten! Ein Fahrzeug steht auf der Piste.»';L.y0=F.pos.y;if(X.fahrzeug)X.fahrzeug(naechster(F),F);},
      weg(){if(X.fahrzeug)X.fahrzeug(null);},
      schritte:(F,G)=>[{t:'Vollen Schub geben',ok:q=>q.thr>.92||q.onGround},{t:'Steigen, mindestens 3 m/s',ok:q=>vs(q)>3},...(F.P.fixedGear?[]:[{t:'Fahrwerk ein (G)',ok:q=>!q.gear}]),...((F.P.flapCL||[]).length>2?[{t:'Klappen eine Stufe ein (V)',ok:q=>q.flaps<(L.fl??(L.fl=q.flaps))||q.flaps===0}]:[]),{t:'300 m über dem Platz',ok:q=>{if(agl(q)<=300)return false;if(X.fahrzeug)X.fahrzeug(null);return true;}},{t:'Neuer Anflug und landen',ok:(q,dt,g)=>g.t-L.t0>45&&landen.ok(q)}],
      bruch:(F,G)=>F.onGround&&G.t-L.t0<40?'Du bist trotz des Fahrzeugs gelandet. Das gibt ein Verfahren und eine Busse.':''},
    druck:{titel:'Druckverlust in der Kabine',gew:2,wann:(F,G)=>gross(F.P)&&!F.onGround&&F.pos.y>3700,
      start(F,G){X.audio.ein&&X.audio.ein('quH',.5,.5);G.shake=Math.max(G.shake||0,.3);if(X.pax)X.pax.merke('lage');L.txt='Die Sauerstoffmasken sind gefallen. Runter auf eine Höhe, in der man atmen kann.';L.frist=G.t+260;},
      schritte:()=>[{t:'Schub auf Leerlauf',ok:q=>q.thr<.12},{t:'Luftbremse ausfahren (B)',ok:q=>q.airbrake||q.spoiler||q.brake},{t:'Sinken mit mehr als 12 m/s',ok:q=>vs(q)<-12||q.pos.y<3050},{t:'Unter 3000 m über Meer (Berge beachten!)',ok:q=>q.pos.y<3000||agl(q)<450},{t:'Abfangen und ruhig weiterfliegen',ok:halt(q=>vs(q)>-4&&ba(q)<15,5)}]},
    hydr:{titel:'Fahrwerk klemmt',gew:2,wann:(F,G)=>!F.P.fixedGear&&!F.P.heli&&!F.P.fighter&&!F.onGround&&!F.gear&&F.gearPos<.02&&vs(F)<-1&&agl(F)<900&&agl(F)>250,
      start(F,G){G.gearStuck=true;G.pump=0;L.txt='Die Hydraulik hat Druck verloren, das Fahrwerk fährt nicht von selbst aus.';},
      schritte:()=>[{t:'Handpumpe: Taste G sechsmal drücken',ok:(q,dt,g)=>!g.gearStuck&&q.gear},{t:'Warten, bis es verriegelt ist',ok:q=>q.gearPos>.98},landen]},
    wetter:{titel:'Flugplatz geschlossen',gew:2,wann:(F,G)=>!G.mission&&!F.onGround&&!F.P.heli&&!F.P.glider&&G.appr&&agl(F)>300&&F.airTime>60&&Math.hypot(G.appr.A.x-F.pos.x,G.appr.A.z-F.pos.z)>9000,
      start(F,G){L.zu=G.appr.A.icao;const n=naechster(F,L.zu);L.txt=`${G.appr.A.name} hat wegen eines Gewitters geschlossen. Ausweichen, zum Beispiel nach ${n?n.name:'einem anderen Platz'}.`;},
      schritte:()=>[{t:'Anderen Flugplatz als Ziel wählen',ok:(q,dt,g)=>g.appr&&g.appr.A.icao!==L.zu||q.onGround},{t:'Dort landen',ok:q=>{const r=q.onGround&&X.runwayAt(q.pos.x,q.pos.z);return!!r&&r.icao!==L.zu;}}],
      bruch:F=>{const r=F.onGround&&X.runwayAt(F.pos.x,F.pos.z);return r&&r.icao===L.zu?'Du bist auf dem geschlossenen Flugplatz gelandet. Das gibt eine Busse.':'';}}
  };
  A.ART=ART;
  A.neu=(G,frei)=>{A.weg();const m=X.save.settings.lagen||'selten';plan=null;if(!frei||m==='aus')return;const p={selten:.22,oft:.75,immer:1}[m]??.22;if(Math.random()<p)plan={ab:25+Math.random()*200,art:null};};
  A.wuensche=art=>{plan={ab:0,art};};
  A.weg=()=>{if(el())el().className='';L=null;if(X.fahrzeug)X.fahrzeug(null);};A.an=()=>!!L;
  const zeig=()=>{const e=el();if(!e||!L)return;const f=L.S.findIndex(s=>!s.fertig);e.innerHTML=`<b>${L.titel}<i>${f<0?L.S.length:f+1}/${L.S.length}</i></b><p>${L.txt}</p><ol>${L.S.map((s,i)=>i<f-1||i>(f<0?99:f+2)?'':`<li class="${s.fertig?'ok':i===f?'jetzt':''}">${s.t}</li>`).join('')}</ol><div id="lagez"></div>`;e.className='on';};
  function beginn(k,F,G){const T=ART[k];L={k,titel:T.titel,t0:G.t,txt:'',S:[]};T.start(F,G);L.S=T.schritte(F,G).map(s=>({...s}));X.audio.alarm();if(X.pax&&k!=='piste'&&k!=='druck')X.pax.merke('lage');zeig();plan=null;}
  const ende=(gut,txt)=>{const G0=L;if(X.fahrzeug)X.fahrzeug(null);const geld=gut?1200+G0.S.length*300:-1500;X.geld(geld);X.toast(gut?`${G0.titel} gemeistert – ruhig und richtig gehandelt. +${geld} Fr.`:txt+` ${geld} Fr.`,6500);if(gut){X.audio.chime();const s=X.stat();s[G0.k]=(s[G0.k]||0)+1;if(Object.values(s).reduce((a,b)=>a+b,0)>=5)X.award('lage');}const e=el();if(e){e.classList.add(gut?'gut':'schlecht');setTimeout(()=>{if(!L)e.className='';},3500);}L=null;};
  A.tick=(F,G,dt)=>{if(F.crashed||G.done){if(L)A.weg();return;}
    if(!L){if(!plan||G.t<plan.ab||G.emOn)return;if((plan.w=(plan.w||0)+dt)<.7)return;plan.w=0;const M=Object.entries(ART).filter(([k,a])=>(!plan.art||plan.art===k)&&a.wann(F,G));if(!M.length)return;
      // seltene Gelegenheiten (Anflug, Reiseflug) nicht immer vom Vogelschlag gleich nach dem Start wegschnappen lassen
      let s=M.reduce((a,[,v])=>a+v.gew,0);if(!plan.art&&Math.random()>.35)return;s*=Math.random();for(const [k,v] of M)if((s-=v.gew)<=0){beginn(k,F,G);break;}return;}
    if(L.vib&&!F.onGround)G.shake=Math.max(G.shake||0,L.vib*F.eng);
    const T=ART[L.k],br=T.bruch&&T.bruch(F,G);if(br){ende(false,br);return;}
    if(L.frist){const r=L.frist-G.t,z=document.getElementById('lagez');if(z)z.textContent=r>0?`Noch ${Math.floor(r/60)}:${String(Math.floor(r%60)).padStart(2,'0')}`:'';if(r<=0){ende(false,'Zu spät –');return;}}
    let neu=false;const i=L.S.findIndex(s=>!s.fertig);if(i<0){ende(true);if(T.weg)T.weg(F);return;}const s=L.S[i];if(s.ok(F,dt,G)){s.fertig=true;neu=true;X.audio.click();}if(neu)zeig();};
  return A;}
