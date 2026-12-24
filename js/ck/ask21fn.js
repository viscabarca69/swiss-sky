// erzeugt mit tools/cockpit/mkfn.mjs aus den Klick-Skripten der FlightGear-Vorlage (GPL v2, siehe LICENSE-FLIGHTGEAR.txt)
/* eslint-disable no-unused-vars, no-undef */
export const FN=E=>{const{canvas_ar6201,doors}=E;return[
()=>{canvas_ar6201.modepressed();},
()=>{canvas_ar6201.swapscanpressed();},
()=>{canvas_ar6201.sqlicpressed();},
()=>{canvas_ar6201.applySelectedFrequency();},
()=>{canvas_ar6201.saveFrequency();},
()=>{doors.canopyF.toggle();},
()=>{doors.canopyFJ.toggle();},
()=>{doors.canopyB.toggle();}];};
