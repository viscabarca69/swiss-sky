// Swiss Sky – Licht vom Boden (17.2, Punkt 91): Schnee, Wasser, Wald oder Beton unter dem Flugzeug färben das Licht, das von unten kommt (Unterseiten von Flügeln, Rumpf und Wolken).
const ART={gras:[.42,.43,.36],wald:[.24,.30,.20],wasser:[.20,.29,.36],beton:[.52,.52,.50],schnee:[.98,1.02,1.10],stadt:[.46,.44,.42]};
export const ALBEDO={gras:[.07,.095,.035],wald:[.03,.045,.02],wasser:[.02,.05,.07],beton:[.17,.17,.165],schnee:[.75,.80,.88],stadt:[.15,.14,.13]};
export function bodenArt(S,W,x,z,flug){const y=S.heightAt(x,z);if(S.isLake(x,z))return W.eis&&W.eis.value.x>.5&&y>W.eis.value.y?'schnee':'wasser';if(W.gletscher&&W.gletscher(x,z))return'schnee';if(W.schneeBei&&W.schneeBei(y))return W.isForest&&W.isForest(x,z)?'gras':'schnee';if(flug)return'beton';if(W.isForest&&W.isForest(x,z))return'wald';if(W.inHouses&&W.inHouses(x,z))return'stadt';return'gras';}
// 17.3: Wie viel Stadt liegt ringsum (0…1)? Nachts färbt ihr Schein die Unterseite des Flugzeugs
export function stadtRings(W,x,z,h){if(!W.inHouses)return 0;let n=0;for(let i=0;i<16;i++){const r=i<6?250:1000,a=i*2.4;if(W.inHouses(x+Math.cos(a)*r,z+Math.sin(a)*r))n++;}const q=Math.max(0,h)/800;return Math.min(1,n/9)/(1+q*q);}
// h = Höhe über Grund: in der Luft leuchten Land und Dunst von weit herum auf die Unterseite – sie war dort fast schwarz (17.39)
export function bodenLicht(env,art,dt,h=0){const E=env.boden,z=ART[art]||ART.gras,k=Math.min(1,dt*1.4),f=1+.75*Math.min(1,Math.max(0,(h-40)/400));if(!E)return;E.r+=(z[0]*f-E.r)*k;E.g+=(z[1]*f-E.g)*k;E.b+=(z[2]*f-E.b)*k;}
