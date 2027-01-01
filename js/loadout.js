// Gewicht und Treibstoff (15.0): Beladung wählen, Verbrauch im Flug, Masse wirkt auf Flugmodell und V-Geschwindigkeiten.
// 17.38 (227): Tabelle je Flugzeug: [Treibstoff max kg, Zuladung max kg, Verbrauch bei Vollgas kg/h (Kampfjets: ohne Nachbrenner), Füllung bei «Normal», Höchstgewicht kg]. Werte nach öffentlichen Angaben
// der Vorbilder gerundet. Die Masse in PLANES (P.mass) ist die «Normal»-Beladung (35 % Treibstoff, Kampfjets mehr; 70 % Zuladung); leer = Masse minus beides, stimmt mit dem Vorbild überein.
export const FUEL={alpina:[145,330,38,0.35,1157],
  saentis:[250,450,55,0.35,1633],
  porter:[515,1000,150,0.35,2800],
  ju52:[1800,1700,330,0.35,10500],
  titlis:[1225,1030,260,0.35,4740],
  feuer:[4650,2000,1600,0.35,19890],
  foehn:[9360,11000,2700,0.35,46040],
  m24:[2700,1130,560,0.35,8300],
  l32n:[19000,20000,3000,0.35,79000],
  l320:[26000,25500,3600,0.35,97000],
  l330:[109200,45500,7500,0.35,251000],
  l340:[113000,52000,9000,0.35,276500],
  l346:[155000,66500,11500,0.35,368000],
  l350:[110500,53300,7800,0.35,283000],
  l747:[190000,75200,13500,0.35,447700],
  l777:[145500,69100,11200,0.35,351500],
  l787:[101500,52500,7600,0.35,259200],
  l380:[254000,84000,15500,0.35,575000],
  fl18:[6600,800,8100,0.67,23500],
  fl35:[8280,800,11300,0.56,31800]};
// Schalter «Treibstoffverbrauch» (Freiflug): aus = Tank bleibt voll, keine Anzeige, Masse fest
export const FUELCFG={on:true};
export const LOADS={l:{name:'Leicht',f:0.2,p:0.25},n:{name:'Normal',f:0.35,p:0.7},v:{name:'Voll',f:0.9,p:1}};
const NORM=LOADS.n;
// Kopie der Flugzeugdaten mit der gewählten Beladung (Masse, Vr, Vref skaliert mit √(m/m0))
export function loadP(P0,key){const T=FUEL[P0.id];if(!T||P0.heli||P0.glider)return P0;const L=LOADS[key]||NORM;
  const nf=T[3]||NORM.f,empty=P0.mass-nf*T[0]-NORM.p*T[1],pay=L.p*T[1],fuel=Math.min((L===NORM?nf:L===LOADS.l?nf*.57:L.f)*T[0],(T[4]||1e9)-empty-pay)/* nie über dem Höchstgewicht: voll beladen passt wie in echt nicht der ganze Tank */,m=empty+fuel+pay,s=Math.sqrt(m/P0.mass);
  return {...P0,base:P0,mass:m,Vr:P0.Vr*s,Vref:P0.Vref*s,load:{key:key in LOADS?key:'n',empty,pay,fuel0:fuel,fuelMax:T[0],ff:T[2]/3600}};}
// Verbrauch in kg/s. 17.38 (233): Kampfjets ohne Nachbrenner rund 8 bzw. 11 t pro Stunde, mit vollem Nachbrenner rund 28 bzw. 38 t – in dünner Luft weniger
const NB={fl18:28000,fl35:38000};
export function verbrauch(F,e=Math.max(0,F.eng||0)){const L=F.P.load,nb=NB[F.P.id];if(!L)return 0;if(!nb)return L.ff*(0.18+0.82*e);
  const trocken=L.ff*(0.08+0.92*Math.pow(Math.min(1,e/0.955),1.3));return(trocken+(nb/3600-L.ff)*Math.max(0,Math.min(1,(e-0.955)/0.045)))*Math.exp(-Math.max(0,F.pos?F.pos.y:0)/12000);}
// Treibstoff verbrauchen (dt in s); gibt true zurück, solange Treibstoff da ist
export function burnFuel(F,dt){const L=F.P.load;if(!L)return true;if(F.fuel==null)F.fuel=L.fuel0;if(!FUELCFG.on){F.m=L.empty+L.pay+F.fuel;return true;}
  if(F.fuel>0&&dt>0){F.fuel=Math.max(0,F.fuel-verbrauch(F)*dt);}
  F.m=L.empty+L.pay+F.fuel;return F.fuel>0;}
// V-Geschwindigkeiten der aktuellen Masse nachführen (Treibstoff wird leichter → kleineres Vref)
export function trimSpeeds(P,F){if(!P.load||!P.base)return;const s=Math.sqrt((F.m||P.mass)/P.base.mass);P.Vr=P.base.Vr*s;P.Vref=P.base.Vref*s;}
// Anzeige: am Boden «12,4 t · 63 %», im Flug «12,4 t · 2:35 h» (Restflugzeit beim aktuellen Schub)
export function fuelText(F){const L=F.P.load;if(!L||F.fuel==null)return '';const kg=F.fuel,pct=Math.round(kg/L.fuelMax*100),
  rate=verbrauch(F,Math.max(0.05,F.eng||0)),h=kg/rate/3600,hh=Math.floor(h),mm=Math.round((h-hh)*60);
  const t=kg>=1000?(kg/1000).toFixed(1).replace('.',',')+' t':Math.round(kg)+' kg';return F.onGround||F.eng<0.08?`${t} · ${pct} %`:`${t} · ${hh}:${String(Math.min(59,mm)).padStart(2,'0')} h`;}
