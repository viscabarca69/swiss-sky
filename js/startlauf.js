// 16.38 (Punkt 75): Anzeige beim Startlauf – ab welchem Tempo das Flugzeug abhebt, Balken bis dahin und «Jetzt abheben». Gilt für Handy, Computer und Controller, in allen Ansichten.
export function createStartlauf({$,save,TOUCH,pad}){const e=document.createElement('div');e.id='lauf';e.className='glass hidden';e.innerHTML='<b></b><span></span><i><u></u></i>';$('hud').appendChild(e);
  const b=e.querySelector('b'),s=e.querySelector('span'),u=e.querySelector('u');let st='',vor='';
  const setze=(n,t,z)=>{const k=n+t+z;if(k===vor)return;vor=k;if(n!==st){st=n;e.className='glass '+(n||'hidden');$('hud').classList.toggle('lauf',!!n);}b.textContent=t;s.textContent=z;};
  const v=x=>save.settings.units==='aviation'?Math.round(x*1.944)+' kt':Math.round(x*3.6)+' km/h';
  // V = angezeigtes Tempo in m/s, agl = Höhe der Räder über Grund
  return{weg(){setze('','','');},tick(G,V,agl){const F=G.F,P=G.P;if(P.heli||P.glider||G.lesson||F.crashed||G.push||!P.Vr){setze('','','');return;}const L=G.lauf||(G.lauf={});
    if(F.onGround){L.ab=0;if(F.thr>.55&&V>4)L.an=1;else if(F.thr<.35||V<2)L.an=0;if(!L.an){setze('','','');return;}
      const q=V/P.Vr;if(q>=.985)setze('jetzt','Jetzt abheben',TOUCH.on&&!pad.connected?document.documentElement.classList.contains('handy')?'Knüppel ziehen':'Knüppel nach unten ziehen':pad.connected?'Stick nach hinten ziehen':'Pfeiltaste ↓ halten');else setze('roll','Abheben ab '+v(P.Vr),q<.5?'Startlauf':q<.85?'Tempo steigt':'Gleich so weit');u.style.width=Math.min(100,q*100).toFixed(1)+'%';return;}
    if(!L.an){setze('','','');return;}/* gerade abgehoben: noch kurz sagen, was als Nächstes kommt */L.ab+=G.dtL||1/60;if(L.ab>7||agl>250){L.an=0;setze('','','');return;}
    if(!P.fixedGear&&F.gear){if(agl>12&&F.vel.y>1)setze('ab','Fahrwerk einfahren',TOUCH.on&&!pad.connected?document.documentElement.classList.contains('handy')?'Knopf rechts':'Knopf «Fahrwerk» antippen':pad.connected?'Kreis-Taste':'Taste G');else setze('ab','Abgehoben','Weiter steigen');}else if(L.ab<3)setze('ab','Abgehoben','Weiter steigen');else{L.an=0;setze('','','');}u.style.width='100%';}};}
