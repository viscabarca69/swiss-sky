// 16.30 (Punkt 35): Karriere mit Geschichte – neun Kapitel vom Segelflieger zum Captain der L-380. Jedes Kapitel: Geschichte, zwei Vorbereitungen (aus dem Logbuch gezählt), dann ein Prüfungsflug mit verlangter Note.
import {logGet} from './logbook.js';
const ORD='SABCD',gut=(e,n)=>e.g&&ORD.indexOf(e.g)>=0&&ORD.indexOf(e.g)<=ORD.indexOf(n)&&!e.crash;
const V='Vreni Amstutz, Fluglehrerin',Z='Reto Zumbrunn, Captain und Prüfer';
const land=(p,n,note,t)=>({n,t,f:L=>L.filter(e=>(!p||p.includes(e.p))&&gut(e,note)).length});
export const KAP=[
{titel:'Ohne Motor',wer:V,lohn:3000,note:'C',
 text:'Dein Grossvater hat dir einen Flugschein geschenkt, für einen einzigen Platz im Segelflugzeug. Auf dem Flugplatz Buochs wartet Vreni: 61, früher Rettungspilotin, heute die strengste Fluglehrerin der Innerschweiz. «Wer ohne Motor landen kann», sagt sie, «dem macht später nichts mehr Angst.»',
 vor:[land(['segler'],1,'D','Eine Landung mit dem Segler')],
 m:{name:'Prüfung 1: Allein im Segler',plane:'segler',air:{lat:47.035,lon:8.435,alt:1750,hdg:235},hour:13.2,weather:'fair',wind:'calm',thermals:true,brief:'Vreni ist ausgestiegen und hat die Haube zugemacht. Zum ersten Mal bist du allein. Gleite von der Rigi über den See und lande in Buochs. Es gibt nur einen Versuch, denn einen Motor hast du nicht.',tip:'Rund 95 km/h halten. Zu hoch vor der Piste? Bremsklappen mit B.',obj:({L})=>[L('BUO')]},
 ende:'Als du aussteigst, steht dein Grossvater am Zaun und tut so, als hätte er etwas im Auge. Vreni drückt dir ein zerlesenes Lehrbuch in die Hand. «Motorflug. Morgen um sieben.»'},
{titel:'Die Platzrunde',wer:V,lohn:4000,note:'B',
 text:'Um sieben ist Vreni schon seit einer Stunde da. Die Alpina ist älter als du, riecht nach Benzin und verzeiht fast alles. «Dreissig Landungen», sagt Vreni. «Dann reden wir weiter.» Nach der zweiten holt sie zum ersten Mal Kaffee für beide.',
 vor:[land(['alpina'],2,'C','Zwei Landungen mit der Alpina, Note C oder besser')],
 m:{name:'Prüfung 2: Platzrunde in Birrfeld',plane:'alpina',start:['BIR',false],hour:9.4,weather:'fair',wind:'light',brief:'Eine ganze Platzrunde auf einem fremden Platz: starten, links hinauf, Gegenanflug, zwei Kurven, landen. Der Experte sitzt daneben und schreibt mit. Verlangt ist Note B.',tip:'Vor der Landung Klappen Stufe für Stufe, Tempo um 120 km/h.',obj:({RL,F,L})=>[RL('BIR',1900,0,230),RL('BIR',2500,-1500,300),RL('BIR',-200,-1700,300),RL('BIR',-2600,-1300,290),...F('BIR',false,[1300,600]),L('BIR')]},
 ende:'Der Experte klappt sein Heft zu. «Bestanden.» Mehr sagt er nicht. Vreni sagt dafür umso mehr, aber erst am Abend, in der Beiz.'},
{titel:'Weiter weg',wer:V,lohn:5000,note:'B',
 text:'Mit dem Schein in der Tasche wird die Schweiz plötzlich klein. Vreni schickt dich allein auf die Reise. «Von Grenchen über den Weissenstein, dem Bielersee entlang und nach Bern. Und melde dich, wenn du dich verfliegst.»',
 vor:[land(['alpina','saentis'],3,'B','Drei Landungen mit Note B oder besser (Alpina oder Säntis)'),{n:3,t:'Auf drei verschiedenen Flugplätzen gelandet',f:(L,C)=>Object.keys(C.visited||{}).length}],
 m:{name:'Prüfung 3: Reise nach Bern',plane:'saentis',start:['GRE',false],hour:15.5,weather:'fair',wind:'mid',brief:'Der erste richtige Reiseflug: von Grenchen über den Weissenstein und den Bielersee nach Bern-Belp. Der Wind ist kräftig genug, dass du vorhalten musst.',tip:'Karte mit M. Im Endanflug mit dem Seitenruder ausrichten.',obj:({R,F,L})=>[R(47.252,7.509,260),R(47.183,7.33,420),R(47.09,7.17,520),R(47.01,7.32,380),...F('BRN',false,[5500,3500,1800,800]),L('BRN')]},
 ende:'In Bern bezahlst du die erste Landegebühr deines Lebens selbst. Du hebst die Quittung auf.'},
{titel:'Am Berg',wer:V,lohn:8000,note:'C',
 text:'«Jetzt zeige ich dir, warum ich nie weggezogen bin.» Vreni stellt dir den Porter hin, mit Rädern so dick wie Lastwagenreifen. Auf dem Gletscher gibt es keinen Tower, keine Linie und keinen zweiten Versuch, wenn der Nebel kommt.',
 vor:[land(['porter'],2,'C','Zwei Landungen mit dem Porter, Note C oder besser')],
 m:{name:'Prüfung 4: Gletscherlandung',plane:'porter',air:{lat:46.42,lon:8.10,alt:3150,hdg:338},hour:10.3,weather:'clear',wind:'light',brief:'Zwei Bergsteiger warten auf dem Konkordiaplatz, mitten im Aletschgletscher. Lande dort auf dem Eis, nimm sie mit und bring sie hinunter nach Raron.',tip:'Gletscher auf 2700 m: die Luft ist dünn, du brauchst mehr Tempo und mehr Platz. Zum Start wenden und den Gletscher hinunter nach Süden abheben.',obj:({ZL,R,L})=>[ZL(46.504,8.045,'Konkordiaplatz',4,150,'Die beiden steigen ein und geben dir ein Stück Schokolade.','Auf dem flachen Gletscher aufsetzen und im orangen Kreis anhalten'),R(46.452,8.073,380),L('RAR')]},
 ende:'Beim Abschied nimmt Vreni dich zur Seite. «Mehr kann ich dir nicht beibringen. Den Rest lernst du bei Leuten mit Krawatte.» Dann dreht sie sich um, damit du ihr Gesicht nicht siehst.'},
{titel:'Nachts nach Zahlen',wer:Z,lohn:10000,note:'B',
 text:'Die Leute mit Krawatte heissen Reto Zumbrunn. Er spricht wenig, trägt eine Uhr, die nie falsch geht, und fliegt seit 34 Jahren. «Draussen siehst du nachts nichts», sagt er. «Also schau nach drinnen.»',
 vor:[land(['titlis','m24'],2,'B','Zwei Landungen mit Titlis oder Matterhorn, Note B oder besser'),{n:1,t:'Ein Flug von mindestens 40 km',f:L=>L.filter(e=>e.km>=40&&!e.crash).length}],
 m:{name:'Prüfung 5: Instrumente bei Nacht',plane:'titlis',start:['EMM',false],hour:21.6,weather:'rain',wind:'light',brief:'Regen, Nacht und tiefe Wolken zwischen Emmen und Bern. Folge den Ringen und dem Gleitpfad, vertraue den Instrumenten. Zumbrunn sitzt rechts und sagt kein Wort.',tip:'Künstlicher Horizont, Tempo, Höhe, Kurs: immer im Kreis schauen.',obj:({RL,R,F,L})=>[RL('EMM',3500,0,450),R(47.13,8.02,900),R(47.06,7.82,900),...F('BRN',false,[9000,6000,3500,1800,800]),L('BRN')]},
 ende:'Auf dem Vorfeld in Bern hält Zumbrunn dir die Tür auf. «Sie haben zweimal auf die Uhr geschaut. Gut.» Am nächsten Tag liegt ein Vertrag im Briefkasten.'},
{titel:'Die ersten Passagiere',wer:Z,lohn:15000,note:'B',komfort:75,
 text:'97 Sitze, zwei Gepäckfächer, die klemmen, und eine Kabinenchefin namens Sibylle, die alles merkt. «Hinten sitzen Menschen», sagt sie. «Nicht Fracht.» Und dann geht es ausgerechnet nach Lugano, wo der Anflug doppelt so steil ist wie überall sonst.',
 vor:[land(['foehn'],2,'B','Zwei Landungen mit dem Föhn, Note B oder besser'),{n:2,t:'Zwei Aufträge erledigt',f:(L,C)=>(C.done||0)}],
 m:{name:'Prüfung 6: Linienflug nach Lugano',plane:'foehn',air:{lat:46.12,lon:8.985,alt:1900,hdg:185},hour:12.2,weather:'fair',wind:'light',comfort:true,brief:'Der letzte Teil des Flugs von Zürich nach Lugano mit 97 Passagieren. Der Anflug ist steil, links und rechts stehen Berge. Verlangt sind Note B und mindestens 75 % zufriedene Passagiere.',tip:'Früh langsam werden: Fahrwerk und Klappen vor dem Sinkflug, Luftbremse mit B.',obj:({R,F,L})=>[...F('LUG',false,[5200,3000,1500,600],.07),L('LUG')]},
 ende:'Sibylle stellt dir einen Espresso hin, ungefragt. In der Kabinensprache heisst das: Du gehörst jetzt dazu.'},
{titel:'Zwei Triebwerke minus eins',wer:Z,lohn:22000,note:'C',
 text:'Alle sechs Monate geht es in den Simulator, und dort geht immer alles kaputt. Zumbrunn bestellt Kaffee und eine Panne. Drei Wochen später, an einem ganz normalen Dienstag in Genf, merkst du, wozu das gut war.',
 vor:[land(['l320','l32n'],3,'B','Drei Landungen mit L-320neo oder L-321neo, Note B oder besser')],
 m:{name:'Prüfung 7: Ein ganz normaler Dienstag',plane:'l320',start:['GVA',false],hour:7.8,weather:'cloudy',wind:'light',emerg:{type:'engine2',ring:1},brief:'Start in Genf mit 168 Passagieren. Kurz nach dem Abheben knallt es rechts. Bleib ruhig, halte das Flugzeug gerade, fliege die Platzrunde und bring alle zurück.',tip:'Seitenruder gegen das Gieren (Q), Vollgas, flache Kurven über den See.',obj:({RL,F,L})=>[RL('GVA',4200,0,380),RL('GVA',8500,1500,650),RL('GVA',7000,6500,800),RL('GVA',-6000,6500,850),RL('GVA',-11500,3200,800),...F('GVA',false,[9000,6000,3500,1500,700]),L('GVA')]},
 ende:'168 Menschen steigen aus und wissen nicht recht, ob sie klatschen dürfen. Zumbrunn ruft an. Er sagt nur: «Vier Streifen.»'},
{titel:'Vier Streifen',wer:Z,lohn:35000,note:'B',
 text:'Der linke Sitz ist genau gleich weich wie der rechte, aber er fühlt sich anders an. Wenn es windet, schauen jetzt alle dich an. Und heute windet es.',
 vor:[land(['l330','l340','l346','l350'],2,'B','Zwei Landungen mit einem Langstreckenflugzeug, Note B oder besser'),{n:8,t:'Auf acht verschiedenen Flugplätzen gelandet',f:(L,C)=>Object.keys(C.visited||{}).length}],
 m:{name:'Prüfung 8: Sturm über Basel',plane:'l350',start:['BSL',false,{dist:17000,agl:1100}],hour:17.4,weather:'storm',wind:'storm',brief:'Gewitter über dem Rheinknie, Böen quer zur Piste und eine L-350 voller Leute, die nach Hause wollen. Lande sie auf Piste 15. Oder starte durch und versuche es nochmals, das entscheidet der Captain. Also du.',tip:'Mit dem Seitenruder kurz vor dem Aufsetzen gerade stellen. Tempo rund 10 km/h über normal.',obj:({F,L})=>[...F('BSL',false,[14000,10000,7000,4500,2500,1000]),L('BSL')]},
 ende:'Am Abend rufst du in Buochs an. Vreni nimmt nach dem ersten Klingeln ab. «Ich habe es im Radar gesehen», sagt sie. «Die Kurve war etwas weit.»'},
{titel:'Der grosse Vogel',wer:V,lohn:100000,note:'A',
 text:'Vier Triebwerke, zwei Stockwerke, 575 Tonnen. Dein Name steht auf dem Flugplan der L-380 nach Zürich. In der Passagierliste, Sitz 1A, findest du noch einen anderen: Amstutz, Verena. Sie ist noch nie mit etwas Grösserem geflogen als mit einem Porter.',
 vor:[land(['l747','l380'],2,'B','Zwei Landungen mit L-747 oder L-380, Note B oder besser'),{n:25,t:'25 Flüge im Logbuch',f:L=>L.length}],
 m:{name:'Prüfung 9: Winternacht in Zürich',plane:'l380',start:['ZRH14',false,{dist:20000,agl:1300}],hour:18.9,weather:'snow',wind:'light',season:'winter',comfort:true,brief:'Schneefall über Zürich, die Piste ist geräumt, hinten schlafen 500 Leute und vorne in 1A sitzt Vreni. Lande die L-380 auf Piste 14 so, wie sie es dir beigebracht hat. Verlangt ist Note A.',tip:'Früh konfigurieren, Tempo stabil halten, in 15 Metern Höhe weich abfangen.',obj:({F,L})=>[...F('ZRH14',false,[16000,12000,8500,5500,3000,1200]),L('ZRH14')]},
 ende:'Als die Letzten ausgestiegen sind, steht Vreni in der Cockpittür. Sie schaut lange auf die Schalter, die Hebel und dich. «Weisst du noch, der Segler?», fragt sie. «Du hast das Tempo damals genau gleich gut gehalten.» Dann setzt sie sich auf den Klappsitz und will alles erklärt haben. Jeden einzelnen Knopf.'}];
export function createGeschichte({career,persist,geld,award}){const st=()=>career.C.gesch||(career.C.gesch={k:0,n:[]});const A={};
  A.nr=()=>st().k;A.fertig=()=>st().k>=KAP.length;
  A.stand=i=>{const L=logGet().filter(e=>e.d>=(st().seit||0)-864e7);return KAP[i].vor.map(v=>({t:v.t,n:v.n,h:Math.min(v.n,v.f(L,career.C))}));};
  A.bereit=()=>!A.fertig()&&A.stand(st().k).every(s=>s.h>=s.n);
  A.mission=i=>({...KAP[i].m,id:'gesch'+i,dyn:true,gesch:i,note:KAP[i].note,komfort:KAP[i].komfort});
  // nach dem Flug: bestanden? → {ok, text, lohn}
  A.pruefe=(m,letter,comfort)=>{const i=m.gesch,K=KAP[i],s=st(),okN=ORD.indexOf(letter)<=ORD.indexOf(K.note),okK=!K.komfort||comfort>=K.komfort;if(!okN||!okK)return{ok:false,text:`Noch nicht bestanden: verlangt ist Note ${K.note}${K.komfort?` und ${K.komfort} % Komfort`:''}. ${K.wer.split(',')[0]} sagt: «Nochmal.»`};
    const neu=i===s.k;if(neu){s.k++;s.n[i]=letter;s.seit=Date.now();geld(K.lohn);if(s.k===1)award('gesch1');if(s.k===KAP.length)award('gesch9');persist();}else if(ORD.indexOf(letter)<ORD.indexOf(s.n[i]||'D')){s.n[i]=letter;persist();}
    return{ok:true,text:K.ende,lohn:neu?K.lohn:0,weiter:neu&&s.k<KAP.length};};
  A.html=(esc,fmt,PL)=>{const s=st();let H=`<div class="gek"><div class="gep"><i style="width:${s.k/KAP.length*100}%"></i></div><small>Kapitel ${Math.min(s.k+1,KAP.length)} von ${KAP.length}</small></div>`;
    KAP.forEach((K,i)=>{const da=i<s.k,jetzt=i===s.k;if(jetzt){const v=A.stand(i),b=v.every(q=>q.h>=q.n);H+=`<div class="gec jetzt"><small>KAPITEL ${i+1} · ${esc(K.wer)}</small><h3>${esc(K.titel)}</h3><p>${esc(K.text)}</p><ul>${v.map(q=>`<li class="${q.h>=q.n?'ok':''}">${esc(q.t)} <b>${q.h} / ${q.n}</b></li>`).join('')}</ul><div class="gef"><span>${esc(K.m.name)} · ${esc(PL[K.m.plane].name)} · Note ${K.note} · ${fmt(K.lohn)}</span><button class="small" data-g="${i}" ${b?'':'disabled'}>${b?'Zur Prüfung':'Zuerst vorbereiten'}</button></div></div>`;}
      else H+=`<div class="gec ${da?'da':'zu'}"><small>KAPITEL ${i+1}${da?' · bestanden mit '+(s.n[i]||'C'):''}</small><h3>${da?esc(K.titel):'?'}</h3>${da?`<p>${esc(K.ende)}</p><button class="ghost small" data-g="${i}">Nochmal fliegen</button>`:''}</div>`;});
    if(A.fertig())H+='<p class="hint">Alle neun Kapitel geschafft. Vreni hat inzwischen gefragt, ob sie auch einmal die L-747 sehen darf.</p>';return H;};
  return A;}
