// 16.30 (Punkt 37): Passagiere mit Meinung – Pünktlichkeit, Ruhe in der Luft, Landung und Aussicht ergeben eine Bewertung, Kommentare nach dem Flug und Trinkgeld.
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const N=['Regula M.','Hans-Peter S.','Chiara B.','Luca F.','Yannick R.','Priya N.','Marco T.','Sandrine D.','Ueli K.','Nora W.','Familie Brunner','Beat Z.','Amélie C.','Kevin O.','Ruth A.','Matteo G.','Lea und Jan','Dr. Hofstetter','Elif Y.','Thomas H.','Grosi Trudi','Finn, 8 Jahre','Sven L.','Aline P.','Reisegruppe Muotathal','Noé V.'];
// [Bedingung, Sterne, Texte] – die am besten passenden kommen dran
const T=[
[q=>q.sink<0.9,5,['Ich habe erst gemerkt, dass wir gelandet sind, als alle aufgestanden sind.','So sanft bin ich noch nie gelandet. Applaus!','Der Kaffee stand nach der Landung noch genau gleich voll im Becher.']],
[q=>q.sink>=0.9&&q.sink<1.8,4,['Schöne, saubere Landung.','Kurzer Rumpler, dann waren wir unten. Alles gut.']],
[q=>q.sink>=2.6&&q.sink<3.6,2,['Die Landung habe ich im Rücken gespürt.','Beim Aufsetzen sind zwei Gepäckfächer aufgegangen.']],
[q=>q.sink>=3.6,1,['War das eine Landung oder ein Aufprall?','Meine Brille liegt irgendwo bei Reihe 12.']],
[q=>q.ko>=95&&q.min>2,5,['Ich habe den ganzen Flug geschlafen. Besser geht es nicht.','Ruhiger als mein Zug nach Bern.']],
[q=>q.bank>38,2,['In der Kurve sah ich nur noch Wiese. Durch das falsche Fenster!','Mein Sitznachbar wurde in der Kurve ganz grün im Gesicht.']],
[q=>q.bank>30&&q.bank<=38,3,['Ziemlich sportliche Kurven für einen Linienflug.']],
[q=>q.ko<70,2,['Es hat so geschaukelt, dass ich die Tüte in der Sitztasche genau studiert habe.','Achterbahn war im Ticket nicht erwähnt.']],
[q=>q.spaet>150,2,['Wir waren deutlich zu spät, mein Anschluss ist weg.','Ankunft irgendwann. Immerhin.']],
[q=>q.spaet>60&&q.spaet<=150,3,['Ein paar Minuten Verspätung, sonst in Ordnung.']],
[q=>q.spaet<-30,5,['Früher da als geplant, das gibt es sonst nie!','So pünktlich, dass mein Mann mich noch gar nicht abgeholt hat.']],
[q=>q.berge&&q.klar,5,['Die Berge aus dem Fenster – ich habe 200 Fotos gemacht.','Danke für die Aussicht! Der Pilot weiss, wo es schön ist.']],
[q=>q.see&&q.klar,4,['Der See lag unter uns wie ein Spiegel.']],
[q=>q.nacht,4,['Die Lichter der Dörfer bei Nacht, das war wunderschön.']],
[q=>q.sturm&&q.ko>=70,5,['Bei dem Wetter so ruhig zu fliegen: Hut ab vor dem Cockpit.','Draussen Gewitter, drinnen Tomatensaft. Souverän.']],
[q=>q.sturm&&q.ko<70,3,['Das Wetter war schlimm, aber wir sind heil angekommen.']],
[q=>q.ga>0,4,['Beim ersten Versuch sind wir wieder gestiegen. Lieber so, als etwas erzwingen.','Das Durchstarten war aufregend, die Erklärung danach hat geholfen.']],
[q=>q.lage>0,5,['Als es ernst wurde, blieb die Stimme aus dem Cockpit ganz ruhig. Danke!','Profis. Mehr muss man nicht sagen.']],
[q=>q.klein,4,['In so einem kleinen Flugzeug fühlt man sich wie im eigenen.','Ich durfte den Funk mithören. Bester Tag!']],
[q=>q.jet&&q.sink<2.2,4,['Bequem, ruhig, das Gipfeli war frisch.','Gerne wieder mit euch.']],
[()=>true,3,['Von A nach B, wie bestellt.','Kann man machen.','Der Orangensaft war gut.']]];
export function createPassagiere(){let Q=null;const A={};
  A.start=G=>{const P=G.P;Q={t0:G.t,bank:0,berge:0,see:0,nacht:false,ga:0,lage:0,lt:0,soll:0};
    let L=0;if(G.path&&G.path.length>4)for(let i=1;i<G.path.length;i++)L+=Math.hypot(G.path[i].x-G.path[i-1].x,G.path[i].z-G.path[i-1].z);else{let x=G.F.pos.x,z=G.F.pos.z;for(const o of G.obj){L+=Math.hypot(o.x-x,o.z-z);x=o.x;z=o.z;}}
    Q.soll=L/(P.Vref*(P.prop?1.7:1.75))+75;};
  A.tick=(G,F,S,dt,nacht)=>{if(!Q)return;if((Q.lt+=dt)<.5)return;Q.lt=0;if(F.onGround)return;Q.bank=Math.max(Q.bank,Math.abs(F.bank||0)*57.3);Q.nacht=nacht>.6;const y=F.pos.y;let hi=0;for(let a=0;a<6;a++)hi=Math.max(hi,S.groundAt(F.pos.x+Math.sin(a*1.05)*6000,F.pos.z+Math.cos(a*1.05)*6000));if(hi>1500&&hi>y-900)Q.berge+=.5;if(S.isLake(F.pos.x,F.pos.z))Q.see+=.5;};
  A.merke=k=>{if(Q)Q[k]=(Q[k]||0)+1;};A.an=()=>!!Q;A.aus=()=>{Q=null;};
  A.schluss=(G,wetter)=>{if(!Q)return null;const P=G.P,t=G.t-Q.t0,sink=G.lastTouch&&G.lastTouch.sink!=null?G.lastTouch.sink:1.6,q={...Q,sink,ko:G.comfort,spaet:t-Q.soll*1.12,min:t/60,klar:wetter==='clear'||wetter==='fair',sturm:wetter==='storm'||wetter==='rain',berge:Q.berge>12,see:Q.see>6,klein:P.cls==='small',jet:P.cls==='jet'};
    const pu=cl(100-Math.max(0,q.spaet)*.28,20,100),la=cl(112-sink*24,5,100),wert=Math.round(cl(q.ko*.42+la*.34+pu*.24+(q.berge&&q.klar?3:0)+(q.lage?6:0),0,100)),sterne=cl(Math.round(wert/20*2)/2,1,5);
    const L=[],nr=[];for(const [f,s,tx] of T)if(f(q))L.push([Math.abs(s-sterne)+(s===3?.6:0)+Math.random()*.9,s,tx[Math.floor(Math.random()*tx.length)]]);L.sort((a,b)=>a[0]-b[0]);const namen=N.slice().sort(()=>Math.random()-.5);
    for(let i=0;i<Math.min(3,L.length);i++)nr.push({n:namen[i],s:L[i][1],t:L[i][2]});Q=null;return{wert,sterne,pu:Math.round(pu),spaet:Math.round(q.spaet),K:nr,trink:wert>=90?.12:wert>=80?.06:wert>=70?.02:0};};
  A.html=(r,esc)=>{const st=s=>'★★★★★'.slice(0,Math.floor(s))+(s%1?'½':'');return`<div class="paxk"><div class="paxh"><b>Das sagen deine Passagiere</b><span>${st(r.sterne)} <i>${r.sterne.toFixed(1).replace('.',',')} von 5</i> · ${r.spaet>60?`${Math.round(r.spaet/60)||1} min zu spät`:r.spaet<-30?'zu früh da':'pünktlich'}</span></div>${r.K.map(k=>`<div class="paxc"><span>${st(k.s)}</span>«${esc(k.t)}»<small>${esc(k.n)}</small></div>`).join('')}</div>`;};
  return A;}
