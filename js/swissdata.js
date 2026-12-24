// Eine durchgehende Karte: die ganze Schweiz mit Grenzgebieten
import * as CH from './area_ch.js';
export const AREA_ID='ch';
export const AREA_NAME='Ganze Schweiz';
// Offline-Datei (tools/build_offline.mjs): Daten liegen als Data-URLs in window.__OFF
const OFF=typeof window!=='undefined'&&window.__OFF||null;
export const TERRAIN=OFF&&OFF.terrain||'data/terrain_ch.webp';
export const BUILDINGS=OFF&&OFF.buildings||'data/buildings.bin';
export const GEO=CH.GEO,LAKES=CH.LAKES,AIRPORTS_RAW=CH.AIRPORTS_RAW,TOWNS=CH.TOWNS,PEAKS=CH.PEAKS,ROADS=CH.ROADS,RIVERS=CH.RIVERS.map(unpackRiver),BORDER=CH.BORDER||[];

// OSM-Flüsse (15.0) liegen als Delta-Liste «p» vor: [x0,z0,dx,dz,…] → pts
function unpackRiver(r){if(!r.p)return r;const pts=[];let x=0,z=0;for(let i=0;i<r.p.length;i+=2){x+=r.p[i];z+=r.p[i+1];pts.push([x,z]);}return {n:r.n,w:r.w,osm:true,pts};}
