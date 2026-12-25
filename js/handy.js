// Handy-Oberfläche (16.36, Punkt 71): eigenes Menü statt des verkleinerten Computer-Menüs. Links (quer) bzw. unten (hochkant) die Bereiche, daneben ganzer Bildschirm.
// Freier Flug: Flugzeug gross mit Bild, wischen oder Pfeile zum Wechseln; rechts Flughafen, Piste, Zeit, Wetter als Zeilen, die ein Blatt öffnen, darunter immer sichtbar «Abflug».
// Die Auswahlknöpfe selbst baut weiter menus.js (renderFree) – hier werden ihre Behälter nur in die Blätter gehängt.
import {mitBild,daBild} from './bilder.js';
export const HANDY=document.documentElement.classList.contains('handy');
const BILD={l380:'l380-abend',ju52:'tante-ju-urnersee',m24:'m24-engadin',e160:'e160-buergenstock',l320:'l321-zuerich',l32n:'genf-einsteigen',alpina:'alpina-lavaux',saentis:'saentis-walensee',l346:'l346-aletsch',foehn:'foehn-lugano',l340:'l340-wallis',fl18:'fl18-matterhorn',l747:'l747-zuerich-nacht',feuer:'feuerwehr-thunersee',l350:'l350-nebelmeer',titlis:'titlis-grindelwald',rega:'rega-grindelwald',porter:'porter-jungfraujoch',segler:'segler-saentis',l330:'l330-gewitter'};
const svg=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I={tFree:'<path d="M21 15.500v-1.800L13.500 9V4a1.500 1.500 0 0 0-3 0v5L3 13.700v1.800l7.500-2.300v4.600L8.500 19.300V21l3.500-1 3.500 1v-1.700l-2-1.500v-4.600z"/>',tCareer:'<path d="M12 3l2.700 5.600 6.100.8-4.500 4.300 1.100 6.100L12 16.900l-5.400 2.900 1.100-6.100L3.200 9.400l6.100-.8z"/>',tSchool:'<path d="M12 5L2 9.500 12 14l10-4.500zM6 11.500V16c0 1.500 2.700 2.800 6 2.800s6-1.300 6-2.800v-4.500"/>',tKeys:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3"/>',tSet:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  zurueck:'<path d="M15 5l-7 7 7 7"/>',weiter:'<path d="M9 5l7 7-7 7"/>',zu:'<path d="M6 6l12 12M18 6L6 18"/>',alle:'<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>'};
const NAME={tFree:'Fliegen',tCareer:'Karriere',tSchool:'Schule',tKeys:'Hilfe',tSet:'Optionen'};
export function createHandy({$,save,PLANES,persist,renderFree,thumbImg,desktop,ap}){
  if(!HANDY)return{nach(){},flug(){},tick(){}};
  const D=document,L=Object.values(PLANES),bild=(id,f)=>{const n=BILD[id];if(!n||!daBild(n))return false;mitBild(n,f);return true;};
  // ---------- Bereiche als Leiste mit Symbolen ----------
  const tabs=D.querySelector('#menu .tabs'),B={};for(const b of tabs.querySelectorAll('button')){const t=b.dataset.t;B[t]=b;b.innerHTML=svg(I[t])+`<span>${NAME[t]}</span>`;}
  for(const t of['tFree','tCareer','tSchool','tSet','tKeys'])tabs.append(B[t]);
  const z=D.createElement('button');z.id='hzur';z.innerHTML=svg(I.zurueck)+'<span>Start</span>';z.onclick=e=>{e.stopPropagation();desktop();};tabs.prepend(z);
  // ---------- Freier Flug ----------
  const F=$('tFree'),h=D.createElement('div');h.id='hf';
  h.innerHTML=`<div class="hfl"><div class="hfb"></div><button class="hfp l">${svg(I.zurueck)}</button><button class="hfp r">${svg(I.weiter)}</button><button class="hfa">${svg(I.alle)}<span></span></button><div class="hft"><b></b><span></span></div></div>
   <div class="hfr"><div class="hfz"></div><button id="hfGo">Abflug</button></div>`;F.prepend(h);
  const Z=[['ap','Flughafen',['fAP'],1],['rw','Piste und Start',['fRwy']],['zeit','Tageszeit',['fTime','=Jahreszeit','fSeason']],['wx','Wetter',['fWx','fLive','=Wind','fWind']],['mehr','Lackierung und Beladung',['fLivQ','fLivD','=Beladung','fLoad','fLoadI','fFuelW','ewInfo']]];
  const det=F.querySelector('details.fliv');det.id='fLivD';const zl=h.querySelector('.hfz');zl.innerHTML=Z.map(([k,n])=>`<button data-z="${k}"><small>${n}</small><b></b>${svg(I.weiter)}</button>`).join('');
  // ---------- Blatt ----------
  const bl=D.createElement('div');bl.id='hbl';bl.innerHTML=`<div class="hbk"><b></b><button>${svg(I.zu)}</button></div><div class="hbi"></div>`;const gr=D.createElement('div');gr.id='hgr';F.append(gr,bl);let offen=null;
  const zu=()=>{offen=null;bl.classList.remove('an');gr.classList.remove('an');};gr.onclick=zu;bl.querySelector('.hbk button').onclick=zu;
  function auf(k){const q=k==='alle'?['alle','Flugzeug wählen',['fPlanes'],1]:Z.find(e=>e[0]===k),n=bl.querySelector('.hbi');for(const c of[...n.children])if(c.id)F.append(c);else c.remove();
    bl.querySelector('.hbk b').textContent=q[1];for(const id of q[2]){if(id[0]==='='){if(id==='=Beladung'&&$('fLoad').style.display==='none')continue;const t=D.createElement('h4');t.textContent=id.slice(1);n.append(t);}else if($(id))n.append($(id));}n.scrollTop=0;offen=q;bl.classList.toggle('voll',k==='alle');bl.classList.add('an');gr.classList.add('an');
    const s=n.querySelector('.sel');if(s&&k!=='rw')s.scrollIntoView({block:'center'});}
  for(const b of zl.children)b.onclick=()=>auf(b.dataset.z);h.querySelector('.hfa').onclick=()=>auf('alle');
  // eine Auswahl genügt: Flughafen- und Flugzeugblatt schliessen sich danach
  bl.addEventListener('click',e=>{if(offen&&offen[3]&&e.target.closest('.chip,.pc'))setTimeout(zu,140);});
  const wahl=d=>{const i=L.findIndex(p=>p.id===save.free.plane);save.free.plane=L[(i+d+L.length)%L.length].id;persist();renderFree();nach(d);};
  h.querySelector('.hfp.l').onclick=()=>wahl(-1);h.querySelector('.hfp.r').onclick=()=>wahl(1);
  {const l=h.querySelector('.hfl');let x0=null,y0=0;l.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});l.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)wahl(dx<0?1:-1);},{passive:true});}
  $('hfGo').onclick=()=>$('fGo').click();
  const txt=(id,q='.sel')=>{const e=$(id)&&$(id).querySelector(q);if(!e)return'';for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim())return n.textContent.trim();return e.textContent.trim();};
  let zuletzt='';
  // nach jedem renderFree(): Zeilen und Bild nachführen
  function nach(d=0){const f=save.free,P=PLANES[f.plane],i=L.indexOf(P);if(!P)return;
    if(zuletzt!==f.plane){zuletzt=f.plane;const b=h.querySelector('.hfb'),u=!!BILD[f.plane]&&daBild(BILD[f.plane]);bild(f.plane,a=>{if(zuletzt===P.id)b.style.backgroundImage=`url("${a}")`;});b.className='hfb'+(u?' foto':'')+(d>0?' vr':d<0?' vl':'');if(!u)b.style.backgroundImage='';b.innerHTML=u?'':thumbImg(f.plane);void b.offsetWidth;b.classList.add('da');
      h.querySelector('.hft b').textContent=P.name;h.querySelector('.hft span').textContent=P.type;}
    h.querySelector('.hfa span').textContent=`${i+1} / ${L.length}`;
    const V={ap:txt('fAP'),rw:[...$('fRwy').querySelectorAll('button.chip.sel')].map(e=>e.childNodes[0].textContent.trim()).slice(0,2).join(' · ')||txt('fRwy'),zeit:txt('fTime')+' · '+txt('fSeason'),wx:(f.live?'Echtwetter':txt('fWx').replace('Schönwetterwolken','Schönwetter').replace(/ \(.*/,''))+' · Wind '+txt('fWind').toLowerCase(),mehr:[txt('fLivQ')||'Feste Lackierung',$('fLoad').style.display==='none'?'':txt('fLoad')].filter(Boolean).join(' · ')};
    for(const b of zl.children)b.querySelector('b').textContent=V[b.dataset.z];}
  // ---------- Hilfe: Bedienung am Handy statt Tastenliste ----------
  const K=D.createElement('div');K.id='hhi';$('tKeys').prepend(K);K.innerHTML=`<h3>So fliegst du am Handy</h3>${[['Knüppel links','Daumen irgendwo unten links aufsetzen. Nach links und rechts: Kurve, je weiter, desto steiler. Loslassen: Das Flugzeug fliegt wieder gerade. Nach unten ziehen: steigen, nach oben: sinken. Am Boden lenkst du damit.'],['Schub rechts','Hochschieben gibt Gas, ganz unten ist Leerlauf.'],['Starten','Schub ganz hoch, bei genug Tempo den Knüppel sanft nach unten ziehen, danach das Fahrwerk einfahren.'],['Klappen','Zum Starten eine Stufe, zum Landen ganz ausfahren. Damit fliegst du langsamer, ohne abzusinken.'],['Autopilot','AP oben links antippen: Er hält Kurs und Höhe. «Ziel» öffnet die Karte, «Landen» fliegt den Anflug. Den Knüppel bewegen schaltet ihn aus.'],['Bremse','Am Boden Radbremse, in der Luft Luftbremse. Gedrückt halten.'],['Karte','Tippe auf die kleine Karte oben rechts, dann auf ein Ziel: Der Weg dorthin wird angezeigt.'],['Kamera','Wechselt zwischen Aussensicht, Cockpit und Vorbeiflug.'],['Gelber Knopf','Zeigt immer den nächsten Schritt, zum Beispiel die Startfreigabe anfordern.']].map(([a,b])=>`<p><b>${a}</b>${b}</p>`).join('')}`;
  new MutationObserver(()=>nach()).observe($('fWind'),{childList:true});// letzter Teil von renderFree()
  // ---------- Knöpfe im Flug: Pause und Kamera oben links, rechts beim Schub nur, was man wirklich braucht, mit Symbol und Zustand ----------
  const FK={KeyV:['Klappen ein','<path d="M3 9h10l7 3"/><path d="M12 19v-5M9.500 16.500L12 14l2.500 2.500"/>'],KeyF:['Klappen aus','<path d="M3 9h9l7 6"/><path d="M8 14v5M5.500 16.500L8 19l2.500-2.500"/>'],KeyG:['Fahrwerk','<path d="M12 4v8M8 12h8"/><circle cx="8" cy="16.500" r="2.800"/><circle cx="16" cy="16.500" r="2.800"/>'],KeyB:['Bremse','<circle cx="12" cy="12" r="5"/><path d="M5 6.500a8.500 8.500 0 0 0 0 11M19 6.500a8.500 8.500 0 0 1 0 11"/>'],Space:['Abwurf','<path d="M12 4v11M7.500 11L12 15.500 16.500 11M5 20h14"/>'],
    KeyP:['','<path d="M9 6v12M15 6v12" stroke-width="2.600"/>'],KeyC:['','<path d="M4 8h3l1.500-2h7L17 8h3v10H4z"/><circle cx="12" cy="13" r="3.200"/>']};
  let K2={};$('pDesk').lastChild.textContent=' Zum Startbildschirm';
  function flug(){const t=$('touch'),b=$('tBtns'),o=D.createElement('div');o.id='tTop';t.append(o);for(const e of[...b.querySelectorAll('button[data-k]')]){const k=e.dataset.k,q=FK[k];if(!q){e.remove();continue;}e.innerHTML=svg(q[1])+(q[0]?`<span>${q[0]}</span>`:'');K2[k]=e;}
    for(const e of b.querySelectorAll('[data-voll]'))e.remove();for(const k of['KeyV','KeyF','KeyG','KeyB','Space'])b.append(K2[k]);o.append(K2.KeyP,K2.KeyC);apBau(t,o);K2.KeyP.setAttribute('aria-label','Pause');K2.KeyC.setAttribute('aria-label','Kamera wechseln');
    const r=$('tRud').children;r[0].innerHTML=svg(I.zurueck);r[1].innerHTML=svg(I.weiter);r[0].setAttribute('aria-label','Seitenruder links');r[1].setAttribute('aria-label','Seitenruder rechts');}
  // ---------- Autopilot (17.0, Punkt 108): Knopf oben links; ein Tipp schaltet ein und öffnet das Feld ----------
  let aK=null,aB=null,aT=0,aS='',aL=false,aZ=false;const auf2=()=>{aB.classList.remove('hidden');D.body.classList.add('apauf');aT=performance.now();aS='';},zu2=()=>{aB.classList.add('hidden');D.body.classList.remove('apauf');aL=false;};
  function apBau(t,o){aK=D.createElement('button');aK.id='apK';aK.setAttribute('aria-label','Autopilot');aK.innerHTML=svg('<path d="M12 3.500l2.200 5.300 5.300 2.200-5.300 2.200L12 18.500l-2.200-5.300L4.500 11l5.300-2.200z"/>')+'<span>AP</span>';o.append(aK);
    aB=D.createElement('div');aB.id='apBl';aB.className='hidden';t.append(aB);
    aK.addEventListener('pointerdown',e=>{e.preventDefault();if(!aB.classList.contains('hidden')){zu2();return;}if(ap.an()||ap.ein())auf2();});
    aB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();aT=performance.now();const b=e.target.closest('button');if(!b)return;const k=b.dataset.a;
      if(k==='aus'){ap.aus();zu2();}else if(k==='ziel'){aZ=true;/* erst beim Loslassen, sonst schliesst derselbe Tipp die Karte wieder */}else if(k==='land'){aL=true;aS='';}else if(k==='zurueck'){aL=false;aS='';}else if(k==='platz'){aL=false;aS='';ap.lande(b.dataset.i);}else if(k)ap.dreh(k,+b.dataset.d);aS='';});
    aB.addEventListener('pointerup',()=>{if(aZ){aZ=false;zu2();setTimeout(()=>ap.ziel(),90);}});}
  function apTick(){const an=ap.an();aK.classList.toggle('an',an);if(aB.classList.contains('hidden'))return;if(!an||performance.now()-aT>(aL?20000:9000)){zu2();return;}
    const s=ap.stand(),q=JSON.stringify(s)+aL;if(q===aS)return;aS=q;const z=(k,n,w)=>w?`<div class="z"><button data-a="${k}" data-d="-1">−</button><p><small>${n}</small><b>${w}</b></p><button data-a="${k}" data-d="1">+</button></div>`:'';
    aB.innerHTML=aL?`<h5>Wo landen?</h5>${ap.plaetze().map(p=>`<button class="pl" data-a="platz" data-i="${p.icao}"><b>${p.name}</b><span>${p.km} km</span></button>`).join('')||'<p>Kein Flugplatz in der Nähe</p>'}<button class="pl gh" data-a="zurueck">Zurück</button>`
      :`<h5>Autopilot <em>${s.txt}</em></h5><div class="r">${s.land?'<button data-a="land">Landen</button>':''}<button data-a="ziel">Ziel</button><button data-a="aus" class="aus">Aus</button></div>${s.anflug?'':z('h','Höhe',s.hoehe)+z('k','Kurs',s.kurs)}${s.anflug?'':z('v','Tempo',s.tempo)}`;}
  let tz='',ft='',fz=0;const rad=$('radio'),rudr=$('tRud');
  function tick(G){apTick();/* 16.42: der letzte Funkspruch verschwindet nach acht Sekunden (vorher blieb er stehen, bis der nächste kam) */{const t=rad.textContent,n=performance.now();if(t!==ft){ft=t;fz=n;rad.classList.remove('weg');}else if(fz&&n-fz>8000){fz=0;rad.classList.add('weg');}}
    const F=G.F,P=G.P,o=G.obj&&G.obj[G.oi],ab=!!(P.amphib||o&&o.type==='drop'||G.crates>0&&G.mission),z=[F.flaps|0,F.gear?1:0,ab?1:0,P.heli||P.glider?1:0,P.id].join();if(z===tz)return;tz=z;K2.KeyG.classList.toggle('hidden',!!P.fixedGear);rudr.classList.toggle('hidden',!P.heli);/* 16.42: am Boden lenkt der Knüppel, in der Luft koordiniert die Flughilfe – Pedale braucht nur der Helikopter */
    K2.KeyF.querySelector('span').textContent=F.flaps?`Klappen ${F.flaps}`:'Klappen aus';K2.KeyF.classList.toggle('an',!!F.flaps);K2.KeyG.classList.toggle('an',!!F.gear);K2.Space.classList.toggle('hidden',!ab);for(const k of['KeyV','KeyF'])K2[k].classList.toggle('hidden',!!P.heli);}
  return{nach,zu,flug,tick};
}
