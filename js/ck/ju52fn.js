// erzeugt mit tools/cockpit/mkfn.mjs aus den Klick-Skripten der FlightGear-Vorlage (GPL v2, siehe LICENSE-FLIGHTGEAR.txt)
/* eslint-disable no-unused-vars, no-undef */
export const FN=E=>{const{engine0,engine1,engine2,ju52,walk}=E;return[
()=>{engine0.starter(1)},
()=>{engine0.starter(0)},
()=>{engine1.starter(1)},
()=>{engine1.starter(0)},
()=>{engine2.starter(1)},
()=>{engine2.starter(0)},
()=>{ju52.leftdoor.toggle();},
()=>{ju52.rightdoor.toggle();},
()=>{walk.get_in(9.5,-0.4, -0.73);}];};
