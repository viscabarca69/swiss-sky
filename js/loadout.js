// Gewicht und Treibstoff (15.0): Beladung wählen, Verbrauch im Flug, Masse wirkt auf Flugmodell und V-Geschwindigkeiten.
// Tabelle je Flugzeug: [Treibstoff max kg, Zuladung max kg, Verbrauch bei Vollgas kg/h]. Werte nach öffentlichen Angaben
// der Vorbilder gerundet. Die Masse in PLANES (P.mass) ist die «Normal»-Beladung (35 % Treibstoff, 70 % Zuladung).
export const FUEL={alpina:[145,330,38],saentis:[230,400,55],titlis:[1200,1100,260],porter:[480,900,150],ju52:[1800,1700,330],foehn:[9300,11000,2700],m24:[2700,1130,560],feuer:[4600,2000,1600],
  l320:[26000,25000,3600],l32n:[19000,20000,3000],l330:[111000,45000,7500],l340:[114000,48000,9000],l346:[155000,60000,11500],
  l350:[110000,53000,7800],l747:[193000,76000,13500],l777:[145500,69800,11200],l787:[101500,52600,7600],l380:[254000,84000,15500],fl18:[4900,800,9000],fl35:[8300,800,13300]};
// Schalter «Treibstoffverbrauch» (Freiflug): aus = Tank bleibt voll, keine Anzeige, Masse fest
export const FUELCFG={on:true};
export const LOADS={l:{name:'Leicht',f:0.2,p:0.25},n:{name:'Normal',f:0.35,p:0.7},v:{name:'Voll',f:0.9,p:1}};
const NORM=LOADS.n;
// Kopie der Flugzeugdaten mit der gewählten Beladung (Masse, Vr, Vref skaliert mit √(m/m0))
export function loadP(P0,key){const T=FUEL[P0.id];if(!T||P0.heli||P0.glider)return P0;const L=LOADS[key]||NORM;
  const empty=P0.mass-NORM.f*T[0]-NORM.p*T[1],fuel=L.f*T[0],pay=L.p*T[1],m=empty+fuel+pay,s=Math.sqrt(m/P0.mass);
  return {...P0,base:P0,mass:m,Vr:P0.Vr*s,Vref:P0.Vref*s,load:{key:key in LOADS?key:'n',empty,pay,fuel0:fuel,fuelMax:T[0],ff:T[2]/3600}};}
// Treibstoff verbrauchen (dt in s); gibt true zurück, solange Treibstoff da ist
export function burnFuel(F,dt){const L=F.P.load;if(!L)return true;if(F.fuel==null)F.fuel=L.fuel0;if(!FUELCFG.on){F.m=L.empty+L.pay+F.fuel;return true;}
  if(F.fuel>0&&dt>0){F.fuel=Math.max(0,F.fuel-L.ff*(0.18+0.82*Math.max(0,F.eng))*dt);}
  F.m=L.empty+L.pay+F.fuel;return F.fuel>0;}
// V-Geschwindigkeiten der aktuellen Masse nachführen (Treibstoff wird leichter → kleineres Vref)
export function trimSpeeds(P,F){if(!P.load||!P.base)return;const s=Math.sqrt((F.m||P.mass)/P.base.mass);P.Vr=P.base.Vr*s;P.Vref=P.base.Vref*s;}
// Anzeige: am Boden «12,4 t · 63 %», im Flug «12,4 t · 2:35 h» (Restflugzeit beim aktuellen Schub)
export function fuelText(F){const L=F.P.load;if(!L||F.fuel==null)return '';const kg=F.fuel,pct=Math.round(kg/L.fuelMax*100),
  rate=L.ff*(0.18+0.82*Math.max(0.05,F.eng||0)),h=kg/rate/3600,hh=Math.floor(h),mm=Math.round((h-hh)*60);
  const t=kg>=1000?(kg/1000).toFixed(1).replace('.',',')+' t':Math.round(kg)+' kg';return F.onGround||F.eng<0.08?`${t} · ${pct} %`:`${t} · ${hh}:${String(Math.min(59,mm)).padStart(2,'0')} h`;}
