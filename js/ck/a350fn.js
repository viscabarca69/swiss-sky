// erzeugt mit tools/cockpit/mkfn.mjs aus den Klick-Skripten der FlightGear-Vorlage (GPL v2, siehe LICENSE-FLIGHTGEAR.txt)
/* eslint-disable no-unused-vars, no-undef */
export const FN=E=>{const{A350XWB,controls}=E;return[
()=>{A350XWB.showNd();},
()=>{A350XWB.showNd("fo");},
()=>{controls.flapsDown(1);},
()=>{controls.flapsDown(-1);}];};
