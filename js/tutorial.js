// Flugschule: Lektionen mit Fluglehrer – jede Lektion besteht aus Schritten mit Prüfbedingung
import {AREA_ID} from './worldgen.js';
const DEG=Math.PI/180;
const kmh=v=>Math.round(v*3.6);
// Lage für den Kunstflug: up = 1 aufrecht … −1 Rücken, nose = 1 senkrecht hoch … −1 senkrecht runter
const att=c=>{const q=c.F.q;return{up:1-2*(q.x*q.x+q.z*q.z),nose:2*(q.w*q.x-q.y*q.z)};};
// c: {F,P,G,V,agl,hdg,bank,vs,glide,dH,s}  s = Schritt-Zustand (frei beschreibbar)
const LESSONS_ZS=[
 {id:'l1',name:'Rollen am Boden',plane:'alpina',ap:'BIR',rev:false,air:false,hour:10,weather:'clear',
  brief:'Hier lernst du Schub, Seitenruder und Bremsen kennen – noch ohne abzuheben.',
  steps:[
   {t:'Willkommen in der Alpina S-72! Gib mit W Vollgas. Der Balken unten rechts zeigt den Schub.',ok:c=>c.F.thr>0.95,info:c=>`Schub ${Math.round(c.F.thr*100)} %`},
   {t:'Halte die gelbe Mittellinie mit Q und E (Seitenruder/Bugrad). Beschleunige auf 60 km/h – noch nicht ziehen!',ok:c=>c.V>16.7,info:c=>`${kmh(c.V)} / 60 km/h`},
   {t:'Schub weg mit S und bremse mit B bis zum Stillstand.',ok:c=>c.F.onGround&&c.V<1,info:c=>`${kmh(c.V)} km/h`},
   {t:'Sehr gut! Mit G fährst du bei grossen Flugzeugen das Fahrwerk ein und aus – die Alpina hat ein festes Fahrwerk. Drücke C, um die Kameraansicht zu wechseln.',ok:c=>c.s.KeyC},
 ]},
 {id:'l2',name:'Der erste Start',plane:'alpina',ap:'BIR',rev:false,air:false,hour:9,weather:'fair',
  brief:'Vom Startlauf bis zum Steigflug: Vollgas, rotieren, steigen, Schub reduzieren.',
  steps:[
   {t:'Setze die Klappen auf Stufe 1 mit F – sie erzeugen mehr Auftrieb, damit du früher abheben kannst.',ok:c=>c.F.flaps>=1},
   {t:'Vollgas mit W und Mittellinie halten (Q/E).',ok:c=>c.F.thr>0.95},
   {t:'Bei ca. 100 km/h (blaue R-Marke auf dem Tacho) die Nase mit ↓ sanft anheben.',ok:c=>!c.F.onGround&&c.agl>5,info:c=>`${kmh(c.V)} km/h`},
   {t:'Abgehoben! Steige auf 300 m über Grund. Halte die Nase ca. 8° über dem Horizont.',ok:c=>c.agl>300,info:c=>`Höhe über Grund ${Math.round(c.agl)} / 300 m`},
   {t:'Klappen einfahren mit V und Schub mit S auf ca. 75 % reduzieren.',ok:c=>c.F.flaps===0&&c.F.thr<0.8,info:c=>`Klappen ${c.F.flaps} · Schub ${Math.round(c.F.thr*100)} %`},
 ]},
 {id:'l3',name:'Horizontalflug & Autopilot',plane:'alpina',ap:'BIR',rev:false,air:true,airAt:[2500,550],hour:12,weather:'fair',
  brief:'Höhe halten, steigen und sinken – und den Autopiloten kennenlernen.',
  steps:[
   {t:'Lass alle Tasten los. Die Flughilfe hält die Fluglage. Fliege 5 Sekunden ruhig geradeaus.',hold:5,ok:c=>Math.abs(c.vs)<2.5&&Math.abs(c.bank)<5*DEG,info:c=>`Steigrate ${c.vs.toFixed(1)} m/s`},
   {t:'Steige mit ↓ (Nase hoch) um 150 m.',ok:c=>c.dH>150,info:c=>`+${Math.round(Math.max(0,c.dH))} / 150 m`},
   {t:'Sinke mit ↑ (Nase runter) zurück auf die Ausgangshöhe (± 30 m).',ok:c=>Math.abs(c.dH)<30,info:c=>`${c.dH>0?'+':''}${Math.round(c.dH)} m`},
   {t:'Beschleunige mit W auf 200 km/h.',ok:c=>c.V>55.5,info:c=>`${kmh(c.V)} / 200 km/h`},
   {t:'Schalte den Autopiloten mit U ein. Er hält Kurs, Höhe und Tempo.',ok:c=>!!c.G.ap},
   {t:'Mit Q/E änderst du den Kurs des Autopiloten, mit W/S das Tempo. Drehe den Kurs um 30°.',ok:c=>Math.abs(c.dHdg)>28,info:c=>`${Math.round(Math.abs(c.dHdg))} / 30°`},
   {t:'Jede Steuereingabe (Pfeiltasten, A/D) schaltet den Autopiloten aus. Übernimm wieder selbst.',ok:c=>!c.G.ap},
 ]},
 {id:'l4',name:'Kurven fliegen',plane:'alpina',ap:'BIR',rev:false,air:true,airAt:[2500,600],hour:15,weather:'fair',
  brief:'Querneigung, Kurvenflug und wieder Ausleiten – ohne Höhe zu verlieren.',
  steps:[
   {t:'Neige das Flugzeug mit A nach links, bis ca. 25° Querneigung erreicht sind.',ok:c=>Math.abs(c.bank)>20*DEG,info:c=>`Querneigung ${Math.round(Math.abs(c.bank)/DEG)}°`},
   {t:'Halte die Kurve (A antippen), bis du 90° gedreht hast. Die Höhe wird automatisch gehalten.',ok:c=>Math.abs(c.dHdg)>85,info:c=>`${Math.round(Math.abs(c.dHdg))} / 90°`},
   {t:'Lass A los – die Flügel richten sich wieder auf. Fliege 3 s geradeaus.',hold:3,ok:c=>Math.abs(c.bank)<6*DEG,info:c=>`Querneigung ${Math.round(Math.abs(c.bank)/DEG)}°`},
   {t:'Jetzt eine Rechtskurve mit D um 180°.',ok:c=>Math.abs(c.dHdg)>170,info:c=>`${Math.round(Math.abs(c.dHdg))} / 180°`},
   {t:'Ausleiten und geradeaus fliegen. Prüfe: Hast du Höhe verloren? (Ziel: ± 60 m)',hold:2,ok:c=>Math.abs(c.bank)<6*DEG,info:c=>`Höhenabweichung ${Math.round(c.dH0)} m`},
 ]},
 {id:'l5',name:'Klappen & Langsamflug',plane:'alpina',ap:'BIR',rev:false,air:true,airAt:[2500,650],hour:17,weather:'clear',
  brief:'Wozu Klappen? Sie wölben den Flügel: mehr Auftrieb bei kleinem Tempo, aber mehr Widerstand. Start: Stufe 1. Landung: voll.',
  steps:[
   {t:'Reduziere den Schub mit S auf ca. 30 %.',ok:c=>c.F.thr<0.35,info:c=>`Schub ${Math.round(c.F.thr*100)} %`},
   {t:'Fahre die Klappen mit F auf Stufe 1. Du kannst jetzt langsamer fliegen, ohne zu überziehen.',ok:c=>c.F.flaps>=1},
   {t:'Klappen voll ausfahren (F mehrmals). Spürst du den Widerstand? Ideal für steile, langsame Anflüge.',ok:c=>c.F.flaps>=3},
   {t:'Fliege 8 Sekunden stabil langsamer als 140 km/h.',hold:8,ok:c=>c.V<38.9&&!c.F.stalled,info:c=>`${kmh(c.V)} km/h`},
   {t:'Durchstarten üben: Vollgas (W) und Klappen schrittweise einfahren (V).',ok:c=>c.F.flaps===0&&c.F.thr>0.9,info:c=>`Klappen ${c.F.flaps} · Schub ${Math.round(c.F.thr*100)} %`},
 ]},
 {id:'l6',name:'Überziehen erkennen',plane:'alpina',ap:'BIR',rev:false,air:true,airAt:[2500,900],hour:11,weather:'clear',noAssist:true,
  brief:'Die Flughilfe ist in dieser Lektion aus. Du lernst, wie ein Strömungsabriss entsteht und wie du ihn beendest.',
  steps:[
   {t:'Flughilfe ist AUS. Nimm den Schub ganz weg (S).',ok:c=>c.F.thr<0.05},
   {t:'Ziehe die Nase mit ↓ langsam hoch und halte sie oben, bis die Überziehwarnung erscheint.',ok:c=>c.F.stalled||c.V<c.vst*1.05,info:c=>`${kmh(c.V)} km/h · Überziehen bei ${kmh(c.vst)} km/h`},
   {t:'ERHOLEN: Nase runter (↑), Vollgas (W)! Dann sanft abfangen.',ok:c=>c.V>c.vst*1.45&&c.F.thr>0.9&&c.vs>-1,info:c=>`${kmh(c.V)} km/h · ${c.vs.toFixed(1)} m/s`},
 ]},
 {id:'l7',name:'Anflug und Landung',plane:'alpina',ap:'BIR',rev:false,air:true,hour:18.5,weather:'fair',
  brief:'Du startest im Endanflug auf Birrfeld. Klappen, Gleitpfad, Mittellinie – und sanft aufsetzen.',
  steps:[
   {t:'Setze die Klappen (F) und reduziere den Schub auf ca. 40 %.',ok:c=>c.F.flaps>=1&&c.F.thr<0.5},
   {t:'Folge dem Gleitpfad-Hinweis (oben): «zu hoch» → Nase runter/Schub weg, «zu tief» → Schub. Halte ihn 6 Sekunden.',hold:6,ok:c=>c.glide&&c.glide.ok,info:c=>c.glide?c.glide.txt:'Piste voraus suchen'},
   {t:'Richte dich mit A/D auf die Mittellinie aus (weniger als 25 m daneben).',hold:2,ok:c=>c.glide&&Math.abs(c.glide.across)<25,info:c=>c.glide?`${Math.round(Math.abs(c.glide.across))} m daneben`:''},
   {t:'Klappen voll (F). Tempo ca. 120 km/h halten.',ok:c=>c.F.flaps>=3,info:c=>`${kmh(c.V)} km/h`},
   {t:'Über der Schwelle: Schub weg (S) und mit ↓ sanft abfangen. Aufsetzen und bremsen (B).',land:true,ok:c=>c.F.onGround&&c.V<2.5&&c.G.lastTouch,info:c=>c.glide?c.glide.txt:`${kmh(c.V)} km/h`},
 ]},
 {id:'l8',name:'Airliner-Landung Zürich',plane:'l320',ap:'ZRH14',rev:false,air:true,hour:16,weather:'fair',
  brief:'Grosse Flugzeuge reagieren träge: früh stabilisieren, Fahrwerk und Klappen rechtzeitig, maximal ca. 25° Querneigung.',
  steps:[
   {t:'Du fliegst die LUIS L-321neo. Fahrwerk ausfahren (G).',ok:c=>c.F.gear},
   {t:'Klappen auf Stufe 3 (F) – Stufe für Stufe, Tempo unter 300 km/h halten.',ok:c=>c.F.flaps>=3,info:c=>`${kmh(c.V)} km/h · Klappen ${c.F.flaps}`},
   {t:'Stabil auf dem Gleitpfad bleiben (6 s). Tipp: Autopilot U hilft beim Ausrichten – vor der Landung ausschalten!',hold:6,ok:c=>c.glide&&c.glide.ok,info:c=>c.glide?c.glide.txt:''},
   {t:'Lande auf Piste 14. Bremse mit B – grosse Jets nutzen dabei Schubumkehr.',land:true,ok:c=>c.F.onGround&&c.V<2.5&&c.G.lastTouch,info:c=>c.glide?c.glide.txt:`${kmh(c.V)} km/h`},
 ]},
 {id:'l10',name:'Notlandung im Feld',plane:'alpina',ap:'BIR',rev:false,air:true,airAt:[9000,520],hour:14,weather:'fair',engFail:true,
  brief:'Motorausfall! Der Platz ist zu weit weg. Du lernst, im Gleitflug ein Feld auszuwählen und sicher darauf zu landen – ohne Häuser, Wald, Wasser oder steilen Hang.',
  steps:[
   {t:'MOTORAUSFALL. Halte die beste Gleitgeschwindigkeit: ca. 115 km/h (Nase leicht runter).',hold:5,ok:c=>Math.abs(c.V*3.6-115)<15,info:c=>`${kmh(c.V)} km/h · Sinken ${(-c.vs).toFixed(1)} m/s`},
   {t:'Such dir eine grosse Wiese oder ein Feld – möglichst eben, ohne Häuser, Wald und Leitungen. Fliege darauf zu (unter 250 m über Grund).',ok:c=>c.agl<250,info:c=>`${Math.round(c.agl)} m über Grund`},
   {t:'Klappen (F), Fahrt halten, gegen den Wind ausrichten. Kurz vor dem Boden mit ↓ sanft abfangen.',ok:c=>c.agl<40||c.F.onGround,info:c=>`${Math.round(c.agl)} m · ${kmh(c.V)} km/h`},
   {t:'Aufsetzen und ausrollen lassen (B bremst). Bewertet werden Sinkrate, Tempo, Querlage und Gelände.',land:true,ok:c=>c.F.onGround&&c.V<2.5&&c.G.lastTouch&&c.G.lastTouch.out,info:c=>`${kmh(c.V)} km/h`},
 ]},
 {id:'l11',name:'Wasser schöpfen mit dem Feuervogel',plane:'feuer',ap:'EMM',rev:false,air:true,airAt:[6100,190],pos:{lat:47.172,lon:8.478,alt:640,hdg:178},hour:14,weather:'clear',
  brief:'Der Feuervogel holt sein Löschwasser im Flug: Er gleitet über den See und füllt in drei Sekunden 6000 Liter in den Tank. Du bist über dem Zugersee.',
  steps:[
   {t:'Das Fahrwerk ist eingefahren und muss es bleiben: Mit Rädern draussen überschlägt sich das Flugzeug auf dem Wasser. Nimm jetzt den Schub weg (S), setze Klappen 2 (F) und werde langsamer als 190 km/h.',ok:c=>c.F.flaps>=2&&c.V<53,info:c=>`${kmh(c.V)} km/h · Klappen ${c.F.flaps}`},
   {t:'Sinke flach auf den See zu, höchstens 3 m/s, Flügel waagrecht. Setze sanft auf dem Wasser auf.',ok:c=>c.F.water||c.G.tank,info:c=>`${Math.max(0,Math.round(c.agl))} m · ${c.vs.toFixed(1)} m/s`},
   {t:'Jetzt Schub geben (W) und übers Wasser gleiten, bis der Tank voll ist.',ok:c=>!!c.G.tank,info:c=>`Tank ${Math.round(Math.min(1,(c.G.scoopT||0)/3)*100)} % · ${kmh(c.V)} km/h`},
   {t:'Tank voll! Vollgas und mit ↓ abheben. Steige auf 80 m.',ok:c=>!c.F.onGround&&c.agl>80,info:c=>`${Math.max(0,Math.round(c.agl))} / 80 m`},
   {t:'Wirf das Wasser mit der Leertaste ab. Bei einem echten Feuer: höchstens 150 m über Grund und kurz davor auslösen.',ok:c=>!c.G.tank,info:c=>`${Math.max(0,Math.round(c.agl))} m über Grund`},
 ]},
 {id:'l12',name:'Bergflug im Lauterbrunnental',plane:'titlis',ap:'INT',rev:false,air:true,pos:{lat:46.672,lon:7.866,alt:1450,hdg:158},hour:10.5,weather:'clear',
  brief:'Im Gebirge gelten eigene Regeln: an der Talseite fliegen, immer umkehren können und Grate schräg und mit Reserve überqueren.',
  steps:[
   {t:'Flieg ins Tal hinein, aber an der rechten Talseite statt in der Mitte – so bleibt dir die ganze Talbreite zum Umkehren. Halte 10 Sekunden mindestens 150 m Abstand zum Boden.',hold:10,ok:c=>c.agl>150,info:c=>`${Math.round(c.agl)} m über Grund`},
   {t:'Steige mit viel Schub auf 2300 m ü. M. – Höhe gewinnst du im Gebirge früh, nicht erst vor dem Hang.',ok:c=>c.F.pos.y>2300,info:c=>`${Math.round(c.F.pos.y)} / 2300 m ü. M.`},
   {t:'Umkehrkurve: Tempo unter 280 km/h, 40 bis 50° Querneigung, 180° drehen. Langsam und steil gibt einen kleinen Radius.',ok:c=>Math.abs(c.dHdg)>165,info:c=>`${Math.round(Math.abs(c.dHdg))} / 180° · ${kmh(c.V)} km/h · Radius ${Math.abs(c.bank)>5*DEG?Math.round(c.V*c.V/9.81/Math.tan(Math.min(1.3,Math.abs(c.bank)))):'–'} m`},
   {t:'Steige auf 2700 m und überquere den Grat im Osten (Männlichen) schräg im Winkel von etwa 45°: So kannst du bei Abwind einfach wegdrehen. Mindestens 300 m über dem Grat!',ok:c=>c.F.pos.y-c.agl>1950&&c.agl>300,info:c=>`${Math.round(c.F.pos.y)} m ü. M. · ${Math.round(c.agl)} m über Grund`},
   {t:'Geschafft! Hinter dem Grat kann die Luft absinken: Tempo halten, nicht ziehen. Fliege 5 Sekunden ruhig geradeaus.',hold:5,ok:c=>Math.abs(c.bank)<12*DEG&&Math.abs(c.vs)<5&&c.agl>200,info:c=>`${c.vs.toFixed(1)} m/s`},
 ]},
 {id:'l13',name:'Instrumentenflug: Landung im Nebel',plane:'titlis',ap:'ZRH14',rev:false,air:true,airAt:[9000,600],hour:8.5,weather:'cat3',
  brief:'Unter der Nebeldecke siehst du nichts – nur die Instrumente zählen. Unten links zeigt der künstliche Horizont die Lage, die Rauten rechts und unten daneben Gleitpfad und Landekurs.',
  steps:[
   {t:'Vertraue nicht deinem Gefühl: Halte mit dem künstlichen Horizont 8 Sekunden die Flügel gerade.',hold:8,ok:c=>Math.abs(c.bank)<6*DEG&&Math.abs(c.vs)<7,info:c=>`Querneigung ${Math.round(Math.abs(c.bank)/DEG)}° · ${c.vs.toFixed(1)} m/s`},
   {t:'Fahrwerk (G) und Klappen 1 (F). Alles früh erledigen, damit du dich nachher nur noch um den Anflug kümmern musst.',ok:c=>c.F.gear&&c.F.flaps>=1,info:c=>`Klappen ${c.F.flaps}`},
   {t:'Landekurs: Bleib weniger als 40 m neben der Mittellinie (kleine Korrekturen, 5 bis 10° Querneigung).',hold:5,ok:c=>c.glide&&Math.abs(c.glide.across)<40,info:c=>c.glide?`${Math.round(Math.abs(c.glide.across))} m daneben`:'Piste voraus suchen'},
   {t:'Gleitpfad: 6 Sekunden darauf bleiben. Höhe mit der Nase, Tempo mit dem Schub.',hold:6,ok:c=>c.glide&&c.glide.ok,info:c=>c.glide?c.glide.txt:''},
   {t:'Die Lichter tauchen erst kurz vor dem Boden auf. Siehst du bei 60 m nichts: Vollgas und durchstarten. Sonst sanft abfangen und bremsen (B).',land:true,ok:c=>c.F.onGround&&c.V<2.5&&c.G.lastTouch,info:c=>c.glide?c.glide.txt:`${Math.round(c.agl)} m über Grund · ${kmh(c.V)} km/h`},
 ]},
 {id:'l14',name:'Kunstflug mit der F/L-18',plane:'fl18',ap:'PAY',rev:false,air:true,pos:{lat:46.86,lon:6.95,alt:2600,hdg:50},hour:14,weather:'fair',noAssist:true,
  brief:'Rolle, Looping und Rückenflug über Payerne. Die Flughilfe ist aus. Goldene Regel: Bleib immer über 800 m über Grund.',
  steps:[
   {t:'Schwung holen: Vollgas (W) und auf 750 km/h beschleunigen.',ok:c=>c.V>208,info:c=>`${kmh(c.V)} / 750 km/h`},
   {t:'Rolle: Nase leicht über den Horizont, dann D gedrückt halten, bis du einmal ganz herum bist.',ok:c=>{const a=att(c);if(a.up<-0.6)c.s.r=1;return c.s.r&&a.up>0.9;},info:c=>`${c.s.r?'Weiter bis die Flügel gerade sind':'Drehen …'} · ${Math.round(c.agl)} m über Grund`},
   {t:'Rückenflug: Dreh dich auf den Rücken und bleib 3 Sekunden so. Drück leicht (↑), sonst sinkt die Nase.',hold:3,ok:c=>att(c).up<-0.8,info:c=>`${Math.round(c.agl)} m über Grund`},
   {t:'Dreh dich zurück und hol wieder Schwung: 800 km/h und mindestens 1200 m über Grund.',ok:c=>att(c).up>0.9&&c.V>222&&c.agl>1200,info:c=>`${kmh(c.V)} km/h · ${Math.round(c.agl)} m über Grund`},
   {t:'Looping: Vollgas und ↓ ganz durchziehen, bis du wieder geradeaus fliegst. Er braucht rund 1300 m Höhe nach oben und 20 Sekunden.',ok:c=>{const a=att(c),s=c.s;if(a.nose>0.8)s.a=1;if(s.a&&a.up<-0.7)s.b=1;if(s.b&&a.nose<-0.6)s.c=1;return s.c&&a.up>0.85&&a.nose>-0.3;},info:c=>`${c.s.c?'Abfangen':c.s.b?'Über den Rücken':c.s.a?'Steil hoch':'Ziehen'} · ${kmh(c.V)} km/h · ${Math.round(c.agl)} m`},
   {t:'Sauber! Flieg 4 Sekunden gerade aus – Aufgabe erfüllt.',hold:4,ok:c=>Math.abs(c.bank)<10*DEG&&c.agl>400,info:c=>`Querneigung ${Math.round(Math.abs(c.bank)/DEG)}°`},
 ]},
 {id:'lh',name:'Helikopter fliegen',plane:'rega',ap:'BIR',rev:false,air:false,hour:11,weather:'clear',
  brief:'Abheben, schweben, drehen, losfliegen, Kurven, anhalten und landen. Merke dir nur eines: Alles loslassen heisst ruhig stehen bleiben.',
  steps:[
   {t:'Halte W, bis der Helikopter abhebt, und steige auf 15 m. Lässt du W los, bleibt er auf dieser Höhe.',ok:c=>!c.F.onGround&&c.agl>14,info:c=>`${Math.round(c.agl)} / 15 m`},
   {t:'Lass alle Tasten los. Er hält Ort, Höhe und Richtung von selbst. Schwebe 4 Sekunden.',hold:4,ok:c=>c.V<1.2&&Math.abs(c.bank)<4*DEG&&!c.F.onGround,info:c=>`${kmh(c.V)} km/h`},
   {t:'Drehe dich mit Q oder E um 90°. Dabei bleibt er am Ort.',ok:c=>Math.abs(c.dHdg)>85,info:c=>`${Math.round(Math.abs(c.dHdg))} / 90°`},
   {t:'Halte A oder D kurz: Er neigt sich und gleitet zur Seite. Loslassen – er bremst und steht wieder.',ok:c=>{if(Math.abs(c.bank)>7*DEG)c.s.a=1;return c.s.a&&c.V<1&&Math.abs(c.bank)<4*DEG;},info:c=>c.s.a?'Loslassen und warten':`Querneigung ${Math.round(Math.abs(c.bank)/DEG)}°`},
   {t:'Steige mit W auf 60 m, damit du über alle Bäume kommst.',ok:c=>c.agl>58,info:c=>`${Math.round(c.agl)} / 60 m`},
   {t:'Nase vor mit ↑: Der Helikopter wird schneller. Beschleunige auf 120 km/h. Danach hält er das Tempo.',ok:c=>c.V>33,info:c=>`${kmh(c.V)} / 120 km/h`},
   {t:'Im Vorwärtsflug machst du mit A und D Kurven wie im Flugzeug. Drehe um 90°, dann loslassen.',ok:c=>Math.abs(c.dHdg)>85&&Math.abs(c.bank)<8*DEG,info:c=>`${Math.round(Math.abs(c.dHdg))} / 90°`},
   {t:'Anhalten: Halte ↓, bis er fast steht, dann alles loslassen.',hold:2,ok:c=>c.V<2,info:c=>`${kmh(c.V)} km/h`},
   {t:'Sinke mit S. Kurz über dem Boden bremst die Flughilfe. Setze auf einer flachen Wiese auf.',ok:c=>c.F.onGround,info:c=>`Höhe ${c.agl.toFixed(c.agl<20?1:0)} m · ${c.vs.toFixed(1)} m/s`},
 ]},
 {id:'l9',name:'Prüfungsflug: Platzrunde',plane:'alpina',ap:'BIR',rev:false,air:false,hour:19.6,weather:'fair',exam:true,
  brief:'Die praktische Prüfung: Start, Platzrunde und Landung ohne Hilfe der Ringe. Mindestnote C.',
  steps:[
   {t:'Starte von Piste 08 (Klappen 1, Vollgas, bei R ziehen).',ok:c=>!c.F.onGround&&c.agl>30},
   {t:'Steige auf 300 m über Grund.',ok:c=>c.agl>280,info:c=>`${Math.round(c.agl)} / 300 m`},
   {t:'Fliege eine Kurve um 180° (Gegenanflug), Klappen ein.',ok:c=>Math.abs(c.dHdg)>165,info:c=>`${Math.round(Math.abs(c.dHdg))} / 180°`},
   {t:'Fliege im Gegenanflug mindestens 2 km parallel zur Piste.',ok:c=>c.distAP>2200,info:c=>`${(c.distAP/1000).toFixed(1)} km vom Platz`},
   {t:'Drehe zurück in den Endanflug und lande auf Piste 08 oder 26. Gleitpfad-Hinweis beachten!',land:true,ok:c=>c.F.onGround&&c.V<2.5&&c.G.lastTouch,info:c=>c.glide?c.glide.txt:`${(c.distAP/1000).toFixed(1)} km vom Platz`},
 ]},
];
// Im Berner Oberland findet die Flugschule in Bern-Belp statt (gleiche Lektionen, angepasste Orte)
const BO_TXT=[['Birrfeld','Bern-Belp'],['Airliner-Landung Zürich','Airliner-Landung Bern'],['Piste 08 oder 26','Piste 14 oder 32'],['Piste 08','Piste 14']];
const boL=L=>({...L,ap:{BIR:'BRN',ZRH14:'BRN'}[L.ap]||L.ap,name:BO_TXT.reduce((t,[a,b])=>t.split(a).join(b),L.name),brief:BO_TXT.reduce((t,[a,b])=>t.split(a).join(b),L.brief),
  steps:L.steps.map(st=>({...st,t:BO_TXT.reduce((t,[a,b])=>t.split(a).join(b),st.t)}))});
export const LESSONS=AREA_ID==='bo'?LESSONS_ZS.map(boL):LESSONS_ZS;

// Ein Simulationsschritt der Lektion. Liefert {done, stepDone}
export function tutorTick(L,st,c,dt){
  const S=L.steps[st.k];if(!S)return{done:true};
  if(!st.s){st.s={};st.h0=c.hdg;st.alt0=c.F.pos.y;st.hold=0;}
  c.s=st.s;st.c=c;let d=((c.hdg-st.h0+540)%360)-180;st.acc=(st.acc||0)+(d-(st.lastD||0));st.lastD=d;c.dHdg=st.acc;c.dH=c.F.pos.y-st.alt0;c.dH0=c.F.pos.y-(st.alt00??st.alt0);
  let ok=false;try{ok=!!S.ok(c);}catch(e){ok=false;}
  if(S.hold){st.hold=ok?st.hold+dt:0;ok=st.hold>=S.hold;}
  if(ok){st.k++;st.s=null;st.acc=0;st.lastD=0;return{stepDone:true,done:st.k>=L.steps.length};}
  return{};
}

// 17.7 (Punkt 141, Luis: «man kommt nicht raus, wie man fliegen kann»): im Freiflug führt ein kurzer Text durch die ersten Handgriffe am Helikopter, bis jeder einmal gemacht ist
const HH=[
 {t:['Halte W zum Abheben. Loslassen = Höhe halten','Hebel rechts nach oben zum Abheben. Loslassen = Höhe halten'],ok:(F,a)=>!F.onGround&&a>6},
 {t:['↑ vorwärts, ↓ bremsen. Alles loslassen = stehen bleiben','Steuerknopf nach vorne = vorwärts, zurück = bremsen. Loslassen = stehen bleiben'],ok:F=>Math.hypot(F.vel.x,F.vel.z)>6},
 {t:['A/D: im Schweben zur Seite, im Vorwärtsflug Kurve','Steuerknopf zur Seite: im Schweben seitwärts, im Vorwärtsflug Kurve'],ok:F=>Math.abs(F.bank)>0.12},
 {t:['Q/E: am Ort drehen','Drehtasten unten: am Ort drehen'],ok:F=>Math.abs(F.w.y)>0.35&&Math.abs(F.bank)<0.3},
 {t:['Landen: anhalten, dann S halten bis zum Boden','Landen: anhalten, dann Hebel rechts nach unten bis zum Boden'],ok:F=>F.onGround}];
export function heliHilfe(st,F,agl,touch){if(st.hh>=HH.length)return null;const S=HH[st.hh|0];if(S.ok(F,agl)){st.hh=(st.hh|0)+1;st.neu=1;if(st.hh>=HH.length)return null;}
  const k=st.hh|0;return{titel:`HELIKOPTER · SO FLIEGST DU ${k+1}/${HH.length}`,txt:HH[k].t[touch?1:0]};}
export const TASTEN_HELI='W/S Steigen/Sinken · ↑↓ Vor/Bremsen · A/D Seite/Kurve · Q/E Drehen · G Fahrwerk · C Kamera · M Karte · H Flughilfe · U Autopilot · P Pause';
