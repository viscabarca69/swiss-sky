// Funknavigation: echte VOR/DME-Stationen der Schweiz (+ Basel-Mulhouse), Daten: OurAirports (Public Domain)
import {toXZ} from './worldgen.js';
export const VORS=[
  ['ZUE','Zürich Ost','110.05',47.5922,8.8177],['KLO','Kloten','114.85',47.4571,8.5456],['HOC','Hochwald','113.20',47.4666,7.6654],
  ['WIL','Willisau','116.90',47.1783,7.9059],['FRI','Fribourg','110.85',46.7776,7.2235],['SIO','Sion','112.15',46.2155,7.2888],
  ['MOT','Montana','115.85',46.3134,7.5033],['SPR','St-Prex','113.90',46.4687,6.4481],['GVA','Genève','115.75',46.2539,6.1322],
  ['PAS','Passeiry','116.60',46.1637,5.9999],['BLM','Bâle-Mulhouse','117.45',47.6328,7.4995]
].map(([id,n,f,lat,lon])=>({id,n,f,...toXZ(lat,lon)}));
// Kurs von a nach b in Grad (0 = Nord), Spielkoordinaten: x Ost, z Süd
export const brg=(ax,az,bx,bz)=>((Math.atan2(bx-ax,-(bz-az))*180/Math.PI)+360)%360;
