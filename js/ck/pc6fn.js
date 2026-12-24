// erzeugt mit tools/cockpit/mkfn.mjs aus den Klick-Skripten der FlightGear-Vorlage (GPL v2, siehe LICENSE-FLIGHTGEAR.txt)
/* eslint-disable no-unused-vars, no-undef */
export const FN=E=>{const{pc6,systems}=E;return[
()=>{pc6.annunciators_test();},
()=>{systems.Gps.lh_menu(-1)},
()=>{systems.Gps.lh_menu(1)},
()=>{systems.Gps.lh_page(-1)},
()=>{systems.Gps.lh_page(1)},
()=>{systems.Gps.rh_menu(-1)},
()=>{systems.Gps.rh_menu(1)},
()=>{systems.Gps.rh_page(-1)},
()=>{systems.Gps.rh_page(1)},
()=>{systems.Gps.direct_to();},
()=>{pc6.reset_fuel_used()},
()=>{pc6.mouseHandler.set( "/controls/engines/engine[0]/throttle", 0.01 );},
()=>{pc6.mouseHandler.set()},
()=>{pc6.toggle_pilotdoor()},
()=>{pc6.toggle_copilotdoor()},
()=>{pc6.toggle_fswingdoor()},
()=>{pc6.toggle_rswingdoor()},
()=>{pc6.toggle_slidedoor()},
()=>{pc6.toggle_rearhatch()},
()=>{pc6.registrationDialog.toggle();}];};
