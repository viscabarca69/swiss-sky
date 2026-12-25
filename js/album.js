// 16.30 (Punkt 42): Entdecker-Album – 48 Orte in vier Kapiteln (Gipfel, Schlösser, Stauseen, Pässe). Wer nahe vorbeifliegt, klebt ein eigenes Foto ein und erfährt etwas über den Ort.
import {toXZ} from './worldgen.js';
const G='Gipfel',B='Schlösser und Burgen',D='Stauseen',P='Pässe';export const KAPITEL=[[G,'⛰️'],[B,'🏰'],[D,'💧'],[P,'🛣️']];
// Kapitel, Name, Breite, Länge, Höhe ü. M., Text
export const ORTE=[
[G,'Matterhorn',45.9763,7.6586,4478,'Die Erstbesteigung am 14. Juli 1865 gelang, doch vier der sieben Männer stürzten beim Abstieg ab.'],
[G,'Dufourspitze',45.9369,7.8668,4634,'Höchster Punkt der Schweiz, benannt nach General Dufour, unter dem die erste genaue Landeskarte entstand.'],
[G,'Eiger',46.5775,8.0053,3967,'Die Nordwand wurde 1938 zum ersten Mal durchstiegen. Mitten im Berg hält die Jungfraubahn.'],
[G,'Jungfrau',46.5367,7.9626,4158,'1811 standen die Brüder Meyer aus Aarau als Erste oben.'],
[G,'Finsteraarhorn',46.5372,8.1261,4274,'Höchster Berg der Berner Alpen, weit weg von jeder Strasse.'],
[G,'Piz Bernina',46.3823,9.9081,4048,'Einziger Viertausender der Ostalpen. Sein Firngrat heisst Biancograt.'],
[G,'Säntis',47.2494,9.3433,2502,'Seit 1882 wird hier oben das Wetter gemessen. Vom Gipfel sieht man in sechs Länder.'],
[G,'Titlis',46.772,8.4378,3238,'Die Gondel der Seilbahn Rotair dreht sich auf der Fahrt einmal um sich selbst.'],
[G,'Pilatus',46.979,8.2545,2128,'Von Alpnachstad fährt die steilste Zahnradbahn der Welt hinauf, mit bis zu 48 % Steigung.'],
[G,'Rigi',47.0567,8.4853,1797,'1871 fuhr hier die erste Bergbahn Europas.'],
[G,'Grosser Mythen',47.0294,8.6881,1898,'Der Weg auf den Gipfel hat 47 nummerierte Kehren.'],
[G,'Tödi',46.8114,8.9147,3613,'Höchster Berg der Glarner Alpen.'],
[B,'Schloss Chillon',46.4142,6.9275,380,'Wasserburg auf einem Felsen im Genfersee. Lord Byron machte sie mit einem Gedicht berühmt.'],
[B,'Schloss Thun',46.7593,7.63,600,'Der Rittersaal stammt aus der Zeit der Herzöge von Zähringen, um 1190.'],
[B,'Schloss Oberhofen',46.7306,7.6683,570,'Ein Türmchen steht direkt im Thunersee.'],
[B,'Schloss Spiez',46.6893,7.683,590,'Schloss, Kirche und Rebberg über der Spiezer Bucht.'],
[B,'Schloss Hallwyl',47.3239,8.1936,452,'Wasserschloss auf zwei Inseln im Aabach, wenige Meter vom Hallwilersee.'],
[B,'Schloss Lenzburg',47.3872,8.1852,508,'Eine der ältesten Höhenburgen der Schweiz.'],
[B,'Castelgrande',46.1926,9.0221,280,'Eine der drei Burgen von Bellinzona, seit 2000 UNESCO-Welterbe.'],
[B,'Schloss Tarasp',46.7792,10.2611,1499,'Thront über dem Unterengadin und gehört seit 2016 dem Künstler Not Vital.'],
[B,'Schloss Greyerz',46.5843,7.0842,810,'Sitz der Grafen von Greyerz, heute Museum über dem Städtchen.'],
[B,'Habsburg',47.4627,8.1811,505,'Von dieser kleinen Burg im Aargau stammt der Name eines Kaisergeschlechts.'],
[B,'Schloss Grandson',46.8094,6.6461,450,'Hier schlugen die Eidgenossen 1476 Karl den Kühnen.'],
[B,'Schloss Rapperswil',47.2275,8.8161,425,'Steht auf dem Hügel über Altstadt und Seedamm.'],
[D,'Grande Dixence',46.0806,7.404,2365,'Mit 285 Metern die höchste Gewichtsstaumauer der Welt.'],
[D,'Verzasca',46.1967,8.8478,470,'Von der 220 Meter hohen Mauer sprang 1995 der Stuntman von James Bond in «GoldenEye».'],
[D,'Mauvoisin',46.001,7.348,1976,'Bogenmauer von 250 Metern Höhe, zuhinterst im Val de Bagnes.'],
[D,'Emosson',46.0672,6.9317,1931,'Oberhalb des Sees sind Saurierspuren im Fels, über 200 Millionen Jahre alt.'],
[D,'Grimselsee',46.572,8.329,1909,'Das Hospiz steht auf einem Felskopf zwischen zwei Staumauern.'],
[D,'Oberaarsee',46.548,8.257,2303,'Gespeist vom Oberaargletscher, erreichbar über eine schmale Panoramastrasse.'],
[D,'Göscheneralpsee',46.647,8.485,1797,'Der Damm besteht nicht aus Beton, sondern aus geschüttetem Fels und Erde.'],
[D,'Zervreilasee',46.576,9.096,1862,'Auf dem Grund liegt das alte Dorf Zervreila. Dahinter steht das Zervreilahorn.'],
[D,'Lago di Luzzone',46.564,8.965,1606,'An der Mauer führt eine der längsten künstlichen Kletterrouten der Welt nach oben: 165 Meter.'],
[D,'Punt dal Gall',46.631,10.193,1805,'Mitten über die Mauer verläuft die Grenze zwischen der Schweiz und Italien.'],
[D,'Sihlsee',47.127,8.785,889,'Der flächenmässig grösste Stausee der Schweiz, seit 1937.'],
[D,'Lai da Marmorera',46.499,9.633,1680,'1954 versank hier das alte Dorf Marmorera im Stausee.'],
[P,'Gotthardpass',46.559,8.561,2106,'Auf der Südseite windet sich die gepflasterte Tremola mit 24 Kehren ins Tal.'],
[P,'Furkapass',46.5725,8.415,2429,'1964 jagte hier James Bond in «Goldfinger» mit dem Aston Martin den Berg hinunter.'],
[P,'Grimselpass',46.561,8.338,2164,'Verbindet das Haslital mit dem Goms, oben liegt der Totesee.'],
[P,'Sustenpass',46.729,8.447,2224,'Erst 1946 eröffnet und von Anfang an fürs Auto gebaut.'],
[P,'Klausenpass',46.868,8.855,1948,'Von 1922 bis 1934 fuhren hier die Rennwagen am Klausenrennen.'],
[P,'Nufenenpass',46.478,8.387,2478,'Höchster Strassenpass, der ganz auf Schweizer Boden liegt.'],
[P,'Grosser St. Bernhard',45.869,7.17,2469,'Im Hospiz züchteten die Chorherren die Bernhardinerhunde. 1800 zog Napoleon mit seiner Armee vorbei.'],
[P,'Simplonpass',46.251,8.033,2005,'Die erste Fahrstrasse liess Napoleon bauen. Oben wacht ein neun Meter hoher Steinadler.'],
[P,'Julierpass',46.472,9.728,2284,'Zwei Säulenstümpfe aus römischer Zeit stehen neben der Strasse.'],
[P,'Berninapass',46.411,10.022,2328,'Die Berninabahn fährt offen über den Pass, die höchste Bahnlinie über die Alpen.'],
[P,'Oberalppass',46.659,8.671,2044,'Hier steht ein Leuchtturm: der kleine Bruder dessen, der an der Rheinmündung steht.'],
[P,'Flüelapass',46.75,9.948,2383,'Verbindet Davos mit dem Engadin, vorbei an zwei Bergseen.']];
const KEY='swissSky-album';
export function createAlbum({S,award,geld,toast,klang,foto,pos}){
  const A={O:ORTE.map(([k,n,la,lo,h,t],i)=>{const p=toXZ(la,lo);return{i,k,n,x:p.x,z:p.z,h,t};})};let T=0,chk=0,hinweis={};
  try{A.F=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){A.F={};}
  const speichern=()=>{for(let v=0;v<6;v++)try{localStorage.setItem(KEY,JSON.stringify(A.F));return;}catch(e){const l=Object.values(A.F).filter(f=>f.b);if(!l.length)return;for(const f of l.slice(0,8))delete f.b;}/* Speicher voll: älteste Bilder opfern, die Entdeckung bleibt */};
  A.zahl=k=>A.O.filter(o=>(!k||o.k===k)&&A.F[o.n]).length;
  A.neu=()=>{hinweis={};};
  A.tick=(F,dt)=>{T+=dt;if((chk+=dt)<.5)return;chk=0;if(F.onGround||F.crashed)return;const x=F.pos.x,z=F.pos.z,y=F.pos.y,V=F.vel;
    for(const o of A.O){if(A.F[o.n])continue;const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d>9000)continue;const g=Math.max(o.h,S.groundAt(o.x,o.z));
      if(d<1500&&Math.abs(y-g)<1000){gefunden(o);return;}
      if(d<8500&&d>2200&&!hinweis[o.n]&&T>(hinweis.t||0)){const s=Math.hypot(V.x,V.z)||1,a=Math.atan2(V.x*dz-V.z*dx,V.x*dx+V.z*dz);if(Math.abs(a)>1.9||V.length()<8&&s<8)continue;hinweis[o.n]=1;hinweis.t=T+45;toast(`Entdecker-Album: ${o.n} liegt ${(d/1000).toFixed(1).replace('.',',')} km ${Math.abs(a)<.35?'voraus':a>0?'rechts':'links'} – nahe heranfliegen`,4200);return;}}};
  function gefunden(o){A.F[o.n]={d:Date.now()};geld(300);klang();const k=A.zahl(o.k),n=A.O.filter(q=>q.k===o.k).length,a=A.zahl();toast(`Ins Album geklebt: ${o.n} · ${o.h} m ü. M. · ${o.t} (${a} von ${A.O.length})`,8500);
    foto(b=>{if(b){A.F[o.n].b=b;speichern();}});speichern();if(k===n){geld(5000);award('album_'+[G,B,D,P].indexOf(o.k));}if(a===A.O.length){geld(50000);award('album');}}
  A.html=esc=>{const a=A.zahl();let H=`<p class="hint">Flieg nahe an einem Ort vorbei (unter 1,5 km), dann klebt das Spiel dein eigenes Foto ein. Ein volles Kapitel bringt CHF 5'000, das ganze Album CHF 50'000. ${a} von ${A.O.length} gefunden.</p>`;
    for(const [k,ic] of KAPITEL){const L=A.O.filter(o=>o.k===k);H+=`<h4 class="alk">${ic} ${k} <small>${A.zahl(k)} / ${L.length}</small></h4><div class="alg">`+L.map(o=>{const f=A.F[o.n];return`<div class="alb ${f?'on':''}" data-n="${o.i}"><div class="ali"${f&&f.b?` style="background-image:url(${f.b})"`:''}>${f?f.b?'':ic:'?'}</div><b>${esc(o.n)}</b><small>${f?o.h+' m · '+new Date(f.d).toLocaleDateString('de-CH'):gegend(o)}</small>${f?`<span>${esc(o.t)}</span>`:''}</div>`;}).join('')+'</div>';}
    return H;};
  const gegend=o=>{const c=[['Genfersee',46.4,6.5],['Wallis',46.1,7.5],['Oberwallis',46.35,8.1],['Berner Oberland',46.62,7.9],['Mittelland',47.35,8.0],['Zentralschweiz',46.95,8.4],['Gotthard',46.6,8.55],['Tessin',46.25,8.9],['Ostschweiz',47.2,9.2],['Mittelbünden',46.6,9.4],['Engadin',46.6,10.0],['Freiburg',46.65,7.1],['Jura',46.9,6.7]];let b='',bd=1e18;for(const [n,la,lo] of c){const p=toXZ(la,lo),d=Math.hypot(p.x-o.x,p.z-o.z);if(d<bd){bd=d;b=n;}}return b;};
  return A;}
