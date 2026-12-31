// Angebot «flüssiger einstellen» (17.28, Punkt 10): Läuft ein Flug längere Zeit mit wenigen Bildern pro Sekunde und bremst die Grafikkarte,
// weil die teure Kantenglättung oder die feste Schärfe eingestellt ist, fragt das Spiel einmal nach – es stellt nichts von selbst um.
// Stufe 1: Kanten «Auto» und Automatik «Fein» (sieht gleich aus). Stufe 2, falls das nicht reicht: Automatik «Voll».
export function createTempo({st,persist,neu,toast,laeuft,laedt,voll}){let s=0,n=0,g=0,an=false,el=null,alt=null,ruhe=20;
  const stufe=()=>{const t=st();return t.kante==='msaa'||t.autog==='aus'?1:t.autog==='fein'?2:0;};
  const weg=()=>{an=false;if(el)el.classList.remove('on');};
  function zeig(k,f,ms){if(!el){el=document.createElement('div');el.id='tempo';el.setAttribute('role','dialog');document.body.appendChild(el);}an=true;
    el.innerHTML=`<b>Nur ${f} Bilder pro Sekunde</b><p>Deine Grafikkarte braucht ${ms} ms für ein Bild. ${k===1?'Mit der schnelleren Kantenglättung und gleitender Schärfe läuft es flüssiger und sieht fast gleich aus.':'Die volle Automatik nimmt Spiegelungen, Schatten und Fernsicht zurück, solange es ruckelt.'}</p><div><button class="ja">Flüssiger stellen</button><button class="nein">So lassen</button></div><small>Zurück geht es jederzeit: Einstellungen → Leistung</small>`;
    el.querySelector('.ja').onclick=()=>{const t=st();alt={kante:t.kante,autog:t.autog};if(k===1){t.kante='auto';t.autog='fein';}else t.autog='an';persist();weg();neu();ruhe=45;s=n=g=0;toast('Flüssiger eingestellt – zurück unter Einstellungen → Leistung',4500);};
    el.querySelector('.nein').onclick=()=>{const t=st();t.tempoNein=Math.max(t.tempoNein||0,k);persist();weg();};requestAnimationFrame(()=>el.classList.add('on'));}
  return{// je Bild: Dauer (s), Zeit der Grafikkarte (ms, 0 = unbekannt), Rechenzeit (ms)
    bild(raw,gms,cms){if(!laeuft()){if(an)weg();return;}if(an||laedt()||document.hidden||raw>1)return;if(ruhe>0){ruhe-=raw;return;}
      s+=raw;n++;g+=gms||0;if(s<25)return;const f=n/s,ms=g/n;s=n=g=0;const k=stufe();if(!k||f>=(k===1?24:19)||(ms>0?ms<28:cms>25)||(st().tempoNein||0)>=k||voll())return;zeig(k,Math.round(f),Math.round(ms||1000/f));},
    neu(){ruhe=20;s=n=g=0;weg();},zeig,get an(){return an;},get alt(){return alt;}};}
