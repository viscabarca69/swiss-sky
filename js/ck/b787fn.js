// erzeugt mit tools/cockpit/mkfn.mjs aus den Klick-Skripten der FlightGear-Vorlage (GPL v2, siehe LICENSE-FLIGHTGEAR.txt)
/* eslint-disable no-unused-vars, no-undef */
export const FN=E=>{const{getprop,setprop,screen,b787}=E;return[
()=>{if (getprop("controls/electric/external-power") == 0) { if (getprop("/services/ext-pwr/enable") == 1) setprop("controls/electric/external-power", 1); else screen.log.write("Please Hook the external power cable up first...", 1, 0, 0); } else { setprop("controls/electric/external-power", 0); }},
()=>{setprop("/controls/pneumatic/pack1", 1); setprop("/controls/pneumatic/pack2", 1); setprop("/controls/pneumatic/e1-bleed", 1); setprop("/controls/pneumatic/e2-bleed", 1); setprop("/controls/pneumatic/apu-bleed", 0); setprop("/controls/pneumatic/triml", 0); setprop("/controls/pneumatic/trimr", 0);},
()=>{if (getprop("/velocities/airspeed-kt") > 180) { if (getprop("/controls/engines/engine[0]/starter") == 1) { setprop("/controls/engines/engine[0]/starter", 0); } else { setprop("/controls/engines/engine[0]/starter", 1); } } if ((getprop("/controls/engines/eec1") == 1) && (getprop("/controls/engines/engine[0]/starter") == 0)) { setprop("/controls/engines/engine[0]/starter", 1); } else { setprop("/controls/engines/engine[0]/starter", 0); }},
()=>{if (getprop("/velocities/airspeed-kt") > 180) { if (getprop("/controls/engines/engine[1]/starter") == 1) { setprop("/controls/engines/engine[1]/starter", 0); } else { setprop("/controls/engines/engine[1]/starter", 1); } } if ((getprop("/controls/engines/eec1") == 1) && (getprop("/controls/engines/engine[1]/starter") == 0)) { setprop("/controls/engines/engine[1]/starter", 1); } else { setprop("/controls/engines/engine[1]/starter", 0); }},
()=>{b787.cdu.init(); b787.cdu1.init();},
()=>{b787.efb.init();},
()=>{b787.nd.init(); b787.nav.init();},
()=>{b787.fbw.init();},
()=>{setprop("/autopilot/settings/target-altitude-ft", getprop("/instrumentation/altimeter/indicated-altitude-ft")); setprop("/autopilot/panel/alt", "alt");},
()=>{setprop("/autopilot/settings/vertical-speed-fpm", getprop("/velocities/vertical-speed-fps") * 60); setprop("/autopilot/panel/alt", "vs");}];};
