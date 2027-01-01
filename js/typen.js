// 17.38 (227–234): Betriebsdaten der Vorbilder – Klappenstufen mit Höchsttempo, Steigschub, Dienstgipfelhöhe, Autobrake und Autoland.
// ks: Stellung der Klappen je Stufe (0 = ein, 1 = ganz aus) · vfe: höchste angezeigte Fahrt je Stufe in Knoten · kS: Stufe für den Start
// st: Anteil des Startschubs beim Steigen auf Meereshöhe · gh: Dienstgipfelhöhe in Metern · ab: Autobrake ('a' Airbus, 'b' Boeing) · al: landet automatisch · idl: Widerstand des Propellers im Leerlauf
export const TYP={
  alpina:{gh:4270,idl:.025},saentis:{ks:[0,.5,1],vfe:[0,150,110],gh:5330,idl:.0195},porter:{gh:7620,idl:.0245},ju52:{gh:5500,idl:.0085},
  titlis:{gh:9140},feuer:{ks:[0,.4,.6,1],gh:4480},segler:{gh:12000},
  foehn:{ks:[0,.55,.73,.91,1],vfe:[0,220,180,170,155],gh:10670,al:1},m24:{gh:13720},
  l32n:{ks:[0,.28,.43,.57,1],vfe:[0,215,200,185,177],gh:12130,ab:'a',al:1,st:0.71},
  l320:{ks:[0,.28,.43,.6,1],vfe:[0,225,215,195,186],gh:12130,ab:'a',al:1,st:0.622},
  l330:{ks:[0,.27,.44,.69,1],vfe:[0,215,196,186,180],gh:12630,ab:'a',al:1,st:0.68},
  l340:{ks:[0,.45,.62,.8,1],vfe:[0,215,196,186,180],gh:12630,ab:'a',al:1,st:0.65},
  l346:{ks:[0,.45,.62,.85,1],vfe:[0,233,222,211,207],gh:12630,ab:'a',al:1,st:0.558},
  l350:{ks:[0,.3,.45,.65,1],vfe:[0,220,212,195,186],gh:13140,ab:'a',al:1,st:0.767},
  l380:{ks:[0,.25,.52,.79,1],vfe:[0,222,220,196,182],gh:13110,ab:'a',al:1,st:0.631},
  l747:{ks:[0,.07,.2,.36,.67,.84,1],vfe:[0,285,265,245,235,210,185],kS:3,gh:13140,ab:'b',al:1,st:0.627},
  l777:{ks:[0,.07,.2,.5,.67,.84,1],vfe:[0,265,245,230,225,200,180],kS:2,gh:13140,ab:'b',al:1,st:0.698},
  l787:{ks:[0,.07,.2,.34,.5,.57,.6,.67,.84,1],vfe:[0,260,240,240,235,230,225,225,205,180],kS:2,gh:13140,ab:'b',al:1,st:0.749},
  fl18:{gh:15240},fl35:{gh:15240}};
const D=P=>TYP[P.id]||{};
export const klapMax=P=>Math.max(0,(P.flapCL||[0]).length-1);
export function klapPos(P,k){const n=klapMax(P),s=D(P).ks;if(!n)return 0;const i=Math.max(0,Math.min(n,k|0));return s&&s.length===n+1?s[i]:i/n;}
// Auftrieb der Klappen bei der Stellung p (0–1)
export function klapCL(P,p){const A=P.flapCL||[0],n=A.length-1;if(n<1)return 0;let i=0;while(i<n-1&&p>klapPos(P,i+1))i++;const a=klapPos(P,i),b=klapPos(P,i+1),f=Math.max(0,Math.min(1,(p-a)/(b-a)));return A[i]*(1-f)+A[i+1]*f;}
// höchste angezeigte Fahrt (m/s) mit Klappenstufe k
export function vfeVon(P,k){const n=klapMax(P);if(k<1||!n)return Infinity;const v=D(P).vfe;return v&&v.length===n+1?v[k]/1.944:P.Vref*(1.75-.45*klapPos(P,k));}
export const startStufe=P=>Math.min(klapMax(P),D(P).kS||1);
// taugt diese Stufe für den Start?
export const startOk=(P,k)=>{const p=klapPos(P,k);return !klapMax(P)||p>.15&&p<.78;};
const AB={a:{n:['AUS','LO','MED','MAX'],d:[0,1.7,3,6]},b:{n:['AUS','1','2','3','4','MAX'],d:[0,1.25,1.6,2.2,2.9,6]}};
export const autobrake=P=>AB[D(P).ab]||null;
export const abName=(P,i)=>(autobrake(P)||AB.a).n[i|0]||'';
export const abMax=P=>{const a=autobrake(P);return a?a.n.length-1:0;};
export const landetSelbst=P=>!!D(P).al;
export const gipfel=P=>D(P).gh||1e5;
export const steigSchub=P=>D(P).st;
export const leerlaufWiderstand=P=>D(P).idl??.03;
