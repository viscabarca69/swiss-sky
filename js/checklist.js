// Checklisten und Kaltstart (Taste X): je nach Flugphase die passende Liste, Punkte haken sich ab, sobald sie erfüllt sind.
// Kaltstart (Freiflug-Option): Triebwerke aus, Batterie/Pumpen/Avionik aus – Schritte mit Klick oder Ziffer 1–9 ausführen.
import {startOk,autobrake} from './typen.js';
export function createChecklist(ctx){
  const {$}=ctx;let open=false,last='',phase='',t=0,items=[];
  const el=$('ckl');
  const kt=v=>v*1.944;
  function coldInit(F,P){const ne=Math.max(1,P.engines||1);F.cold={bat:false,pump:false,bcn:false,av:false,eng:new Array(ne).fill(0),k:-1,tk:0,spin:0,ok:false};F.thr=F.eng=0;}
  // Anlassen: ein Triebwerk nach dem anderen, Kolben ~4 s, Turboprop ~8 s, Jet ~14 s bis Leerlauf
  function stepCold(F,dt){const C=F.cold;if(!C||C.ok||c3())return;const P=F.P;
    if(C.k>=0){C.tk+=dt;const dur=P.prop?(P.id==='alpina'?4:P.id==='ju52'?6:8):14;C.spin=Math.min(0.06,0.06*C.tk/dur)*(C.k+1)/C.eng.length;
      if(C.tk>=dur){C.eng[C.k]=2;ctx.toast(`Triebwerk ${C.eng.length>1?C.k+1+' ':''}läuft ✓`,1800);ctx.audio.click();const nx=C.eng.indexOf(0);
        if(nx>=0){C.k=nx;C.eng[nx]=1;C.tk=0;}else{C.k=-1;C.ok=true;C.spin=0;}}}}
  function act(F,id){const k=c3();if(k){const i=items.find(q=>q.id===id);if(i&&i.q&&i.q.tun){ctx.audio.click();i.q.tun(ctx.G,F);k.zeig(i.q);last='';}return;}const C=F.cold;if(!C)return;ctx.audio.click();
    if(id==='bat')C.bat=!C.bat;else if(id==='pump'){if(!C.bat&&!C.zu){ctx.toast('Zuerst die Batterie einschalten');return;}C.pump=!C.pump;}
    else if(id==='bcn'){if(!C.bat){ctx.toast('Zuerst die Batterie einschalten');return;}C.bcn=!C.bcn;}
    else if(id==='av'){if(!C.bat){ctx.toast('Zuerst die Batterie einschalten');return;}C.av=!C.av;}
    else if(id==='start'){if(C.ok||C.k>=0)return;if(!C.bat||!C.pump){ctx.toast('Für den Start: Batterie und Treibstoffpumpe EIN');return;}
      if(F.thr>0.15){ctx.toast('Schubhebel zuerst auf Leerlauf (S)');return;}const nx=C.eng.indexOf(0);C.k=nx;C.eng[nx]=1;C.tk=0;ctx.toast('Anlasser … Triebwerk dreht hoch',2000);}
    last='';}
  const c3=()=>{const c=ctx.CK3;return c&&ctx.G&&c.aktiv(ctx.G)&&c.cur.A.liste?c:null;};/* 16.0: echtes Cockpit mit eigener Checkliste */
  function lists(F){const c=c3();if(c){const r=c.cur.A.liste(ctx.G,F);phase=r.n;return r.L;}const P=F.P,G=ctx.G,C=F.cold,agl=F.pos.y-ctx.groundAt(F.pos.x,F.pos.z),jet=P.cls==='jet',spd=F.vel.length(),L=[];
    const it=(txt,ok,id)=>L.push({txt,ok:!!ok,id});
    if(C&&!C.ok&&C.zu){phase='Abstellen';it('Parkbremse gesetzt',spd<.5);it('Triebwerke stehen',F.eng<.05);it('Rundumlicht AUS',!C.bcn,'bcn');it('Treibstoffpumpe AUS',!C.pump,'pump');it('Avionik AUS',!C.av,'av');it('Batterie AUS',!C.bat,'bat');}
    else if(C&&!C.ok){phase='Anlassen';const run=C.eng.filter(e=>e===2).length;
      it('Parkbremse gesetzt',spd<0.5);it('Batterie EIN',C.bat,'bat');it('Treibstoffpumpe'+(C.eng.length>1?'n':'')+' EIN',C.pump,'pump');it('Rundumlicht (Beacon) EIN',C.bcn,'bcn');
      it(C.k>=0?`Triebwerk ${C.eng.length>1?C.k+1+' ':''}läuft an …`:`Triebwerk${C.eng.length>1?'e':''} anlassen (${run}/${C.eng.length})`,false,'start');it('Avionik EIN',C.av,'av');}
    else if(F.onGround){phase=spd>20?'Start':'Vor dem Start';
      if(C)it('Avionik EIN',C.av,'av');
      it(jet?'Klappen auf Startstellung (F)':'Klappen 0 oder 1',jet?startOk(P,F.flaps|0):F.flaps<=1);it('Autopilot AUS',!G.ap);
      if(!P.fixedGear)it('Fahrwerk ausgefahren',F.gear);it('Bremse gelöst',!F.brake);it('Auf der Piste ausgerichtet',ctx.onRunway());
      if(jet)autobrake(P)&&it('Autobrake für Startabbruch (O)',F.autobrake>0);}
    else if(F.vel.y>-1.5&&agl<1800&&!(G.landing)){phase='Nach dem Start';
      if(!P.fixedGear)it('Fahrwerk EIN (G)',!F.gear);it('Steigflug',F.vel.y>1);it('Klappen EIN (V) ab 300 m über Grund',F.flaps===0||agl<300);
      it('Steigschub, Fahrt halten',kt(spd)>P.Vref*1.944*1.15);}
    else{phase='Anflug und Landung';const vr=P.Vref*1.944;
      if(!P.fixedGear)it('Fahrwerk AUS (G)',F.gear&&F.gearPos>0.98);it('Klappen voll (F)',F.flaps>=(P.flapCL.length-1));
      it(`Anfluggeschwindigkeit ≤ ${Math.round((vr+20)/(ctx.units()==='metric'?0.54:1))} ${ctx.units()==='metric'?'km/h':'kt'}`,kt(spd)<=vr+20);
      if(jet)autobrake(P)&&it('Autobrake (O)',F.autobrake>0);it('Autopilot AUS vor dem Aufsetzen',!G.ap||agl>300);if(!P.glider)it('Landelicht EIN',true);}
    return L;}
  function render(F){items=lists(F);const key=phase+'|'+items.map(i=>i.txt+i.ok).join('|');if(key===last)return;last=key;
    const done=items.filter(i=>i.ok).length;
    el.innerHTML=`<div class="ckh"><b>Checkliste · ${phase}</b><span>${done}/${items.length}</span></div>`+items.map((i,n)=>`<div class="cki ${i.ok?'ok':''} ${i.id?'act':''}" data-n="${n}"><i>${i.ok?'✓':n+1}</i>${i.txt}${i.q&&i.q.re&&!i.ok?`<button class="cke" data-e="${n}" title="Im Cockpit zeigen">zeigen</button>`:''}</div>`).join('')+
      `<div class="ckf">${c3()?'«zeigen» führt zum Schalter – selbst drücken, oder Zeile antippen: der Copilot macht es. X schliesst':F.cold&&!F.cold.ok?'Schritte anklicken oder Ziffer drücken':'X schliesst'}${c3()&&c3().cur.A.panne&&!ctx.G.mission&&!ctx.G.lesson&&!(F.cold&&!F.cold.ok)?' <button class="cke" id="ckPan">Panne üben</button>':''}</div>`;
    {const b=el.querySelector('#ckPan');if(b)b.onclick=e=>{e.stopPropagation();const k=c3();if(k)k.cur.A.panne();last='';};}
    el.querySelectorAll('.cke[data-e]').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=items[+b.dataset.e],k=c3();if(i&&k){ctx.audio.click();k.zeig(i.q);}});
    el.querySelectorAll('.cki.act').forEach(d=>d.onclick=()=>{const i=items[+d.dataset.n];if(i&&i.id)act(ctx.G.F,i.id);});}
  return{
    // 17.2: für den Copiloten – aktuelle Liste und «mach du»
    schritte(F){const L=lists(F);return{n:phase,items:L};},mach(F,i){const L=lists(F),q=L[i];if(!q)return;const k=c3();if(k){if(q.q&&q.q.tun){ctx.audio.click();q.q.tun(ctx.G,F);k.zeig(q.q);last='';}return;}if(q.id)act(F,q.id);},
    reset(cfg,F){open=false;last='';el.classList.add('hidden');const P=F.P;
      if(cfg&&cfg.cold&&F.onGround&&!P.glider){coldInit(F,P);/* 17.2: der Copilot führt; die ganze Liste zeigt X */setTimeout(()=>ctx.toast('Kaltstart: Der Copilot nennt dir Schritt für Schritt, was dran ist. Ganze Liste: X',4500),1200);}},
    toggle(){open=!open;last='';el.classList.toggle('hidden',!open);},
    get open(){return open;},auf(){open=true;last='';el.classList.remove('hidden');},
    key(F,n){if(!open)return false;const i=items[n-1];if(i&&i.id){act(F,i.id);return true;}return false;},
    update(F,dt){stepCold(F,dt);t+=dt;if(open&&t>0.25){t=0;render(F);}}};
}
