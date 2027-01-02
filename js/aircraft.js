// Flugzeuge: Daten + detaillierte 3D-Modelle
import {TEXS,LOWMEM} from './device.js';
const HANDY=typeof document!=='undefined'&&document.documentElement.classList.contains('handy');
import * as THREE from 'three';
import {makeGlow} from './env.js';
import {mergeGeometries,mergeVertices,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {GEARFG} from './fahrwerk.js';
import {A350FG} from './a350fg.js';
import {A343FG} from './a343fg.js';
import {B748FG} from './b748fg.js';
import {A380FG} from './a380fg.js';
import {B777FG} from './b777fg.js';
import {B789FG} from './b789fg.js';
import {A32NFG} from './a32nfg.js';
import {kanzel,kanzelGlas} from './kanzel.js';
import {kabine} from './kabine.js';
import {glas,glasZu,leiste,scheibe,stoffe,raender,schleifeN} from './glas.js';
import {flaeche,kappe,glatt,aufsetzen,kappeBis,hautTyp,ausschnitt,maske,scheibenBau} from './haut.js';
import {einlauf,unterLippe,twTyp,hinten,kegelM} from './triebwerk.js';
import {CL415FG} from './cl415fg.js';
import {feuervogel,schoepfTakt} from './fv515.js';
import {duesen,duesenTakt,lasten} from './jaeger.js';
import {baueF35,f35Takt} from './f35.js';
import {PC12FG,PC6FG,JU52FG} from './pc12fg.js';
import {F18DFG} from './f18dfg.js';
import {baueHeli} from './helis.js';
import {baueM24} from './m24.js';
import {FUGE} from './tuer.js';
import {vorbereiten} from './klapptuer.js';
import {jetTueren,jetTuerStoffe} from './jettuer.js';
import {frachtTueren} from './frachtraum.js';
import {kabFenster,hautNormalen} from './kabfenster.js';
import {nahhaut} from './nahhaut.js';
import {rund} from './rund.js';
import {leitungen} from './fwdetail.js';
import {feuerRaum} from './feuerraum.js';
import {bugT12,bugPorter,einlass,uebergang,bremsklappen,bremsenBewegen} from './bugteile.js';
import {feld,auflegen,vorfluegel,kanu,klappenLauf,aussen,innen,innenStoff,weich,wurzelLampe,zipfel,lippe,scharnierBlech,platte,streifen,ohneKlein,kanuform,seiten} from './linien.js';
import {haut,mitte,tuerGitter,tuerPunkt,rundPfad,fensterNetz,wurzel747,randSteil,beule,weicheNormalen} from './tueren.js';
import {fugen} from './fugen.js';
const LINIE=new Set(['a20n','a21n','a339','a343','a346','a350','b748','a380','b777','b789']);// 17.10: Flugzeuge mit Vorflügeln, Fowlerklappen und beweglichen Schienenverkleidungen aus linien.js

export const PLANES={
  alpina:{id:'alpina',name:'Alpina S-72',type:'Hochdecker · 4 Plätze',cls:'small',desc:'Der gutmütige Klassiker für Rundflüge. Reist mit rund 240 km/h.',
    mass:1050,S:16.2,CL0:0.3,CLa:5.0,alphaStall:15,asF:-4,flapCL:[0,0.28,0.5,0.7],flapCD:0.05,flapNames:['0°','10°','20°','30°'],CD0:0.03,K:0.055,gearCD:0,fixedGear:true,
    Tmax:2230,prop:true,Vprop:100,spool:3,Vr:28,Vref:33,gearH:1.32,bellyH:0.6,steer:0.7,rotRate:0.14,tailStrike:13,rollRate:0.95,yawAuth:1.3,kAlpha:10,dampP:5,qRef:900,
    brakeMu:0.7,reverse:0,maxBank:45,wingStrike:20,camDist:12.5,camH:3,shadow:20,ldgSink:2.6,engines:1,crates:4,wingTip:5.5},
  saentis:{id:'saentis',name:'Säntis S-22',type:'Schneller Tiefdecker · 4 Plätze',cls:'small',desc:'Moderner Reise-Einmot – ideal zum Erkunden, rund 320 km/h schnell.',
    mass:1430,S:13.31,CL0:0.25,CLa:5.2,alphaStall:15,flapCL:[0,0.43,0.75],flapCD:0.05,flapNames:['0','50 %','100 %'],CD0:0.026,K:0.05,gearCD:0,fixedGear:true,
    Tmax:3130,prop:true,Vprop:154,spool:3,Vr:36,Vref:40,gearH:1.25,bellyH:0.55,steer:0.7,rotRate:0.14,tailStrike:12,rollRate:1.1,yawAuth:1.2,kAlpha:9,dampP:4.6,qRef:1500,
    brakeMu:0.7,reverse:0,maxBank:45,wingStrike:18,camDist:12,camH:2.8,shadow:18,ldgSink:2.6,engines:1,crates:0,wingTip:5.85},
  // 15.52 (Punkte 8 und 9): Spornradflugzeuge – tail = Nickwinkel am Boden, solange der Sporn aufliegt
  porter:{id:'porter',name:'Porter P-6',type:'Buschflugzeug mit Turboprop · 10 Plätze',cls:'small',desc:'Schweizer Legende für kurze Pisten, Wiesen und Gletscher: hebt nach rund 200 m ab und landet noch kürzer. Der Propeller bremst im Leerlauf wie eine Luftbremse.',
    mass:2210,S:28.97,CL0:0.35,CLa:5.3,alphaStall:15.9,asF:-4,flapCL:[0,0.35,0.65,0.95],flapCD:0.07,flapNames:['0°','13°','25°','38°'],CD0:0.042,K:0.052,gearCD:0,fixedGear:true,tail:6.6,
    Tmax:7490,prop:true,Vprop:83,spool:2.2,Vr:23,Vref:28,gearH:1.55,bellyH:0.65,steer:0.7,rotRate:0.16,tailStrike:7,rollRate:0.8,yawAuth:1.3,kAlpha:8,dampP:4.6,qRef:700,
    brakeMu:0.7,reverse:0.55,maxBank:50,wingStrike:16,camDist:17,camH:4,shadow:26,ldgSink:4.2,engines:1,crates:4,wingTip:7.85},
  ju52:{id:'ju52',name:'Tante Ju J-52',type:'Oldtimer von 1939 · 3 Sternmotoren · 17 Plätze',cls:'regional',desc:'Wellblech, drei Neunzylinder und 180 km/h: der gemütlichste Weg über die Alpen. Lange in den Farben der Schweizer Luftwaffe unterwegs, heute für Rundflüge.',
    mass:8410,S:101,CL0:0.4,CLa:4.8,alphaStall:16,asF:-4.2,flapCL:[0,0.3,0.55,0.8],flapCD:0.06,flapNames:['0°','10°','25°','40°'],CD0:0.047,K:0.05,gearCD:0,fixedGear:true,tail:10.8,
    Tmax:20570,prop:true,Vprop:86,spool:2,Vr:29,Vref:34,gearH:3.13,bellyH:1.5,steer:0.45,rotRate:0.09,tailStrike:11.2,rollRate:0.42,yawAuth:0.8,kAlpha:5.5,dampP:3.6,qRef:900,
    brakeMu:0.45,reverse:0,maxBank:40,wingStrike:14,camDist:33,camH:8,shadow:46,ldgSink:3,engines:3,crates:0,wingTip:14.6},
  titlis:{id:'titlis',name:'Titlis T-12 NGX',type:'Einmotorige Turboprop · 9 Plätze',cls:'small',desc:'Robuster Alleskönner für Berge und kurze Pisten, neueste Ausführung mit Fünfblatt-Propeller. Schnell (≈500 km/h), kann Kisten abwerfen.',
    mass:4200,S:25.2,CL0:0.3,CLa:5.3,alphaStall:12,asF:1,flapCL:[0,0.35,0.6,0.85],flapCD:0.055,flapNames:['0°','15°','30°','40°'],CD0:0.024,K:0.045,gearCD:0.015,
    Tmax:9960,prop:true,Vprop:254,spool:2,Vr:40,Vref:45,gearH:1.7,bellyH:0.8,steer:0.55,rotRate:0.1,tailStrike:11,rollRate:0.8,yawAuth:0.9,kAlpha:7,dampP:4,qRef:3000,
    brakeMu:0.65,reverse:0.25,maxBank:45,wingStrike:16,camDist:20,camH:4.5,shadow:28,ldgSink:2.8,engines:1,crates:4,wingTip:8.1},
  foehn:{id:'foehn',name:'Föhn RJ-100',type:'Regionaljet · 4 Triebwerke · 100 Plätze',cls:'regional',desc:'Der «Jumbolino» wie früher bei Swiss: Schulterdecker mit vier leisen Triebwerken, T-Leitwerk und Luftbremse im Heck. Steile Anflüge und kurze Pisten (Lugano, London City) sind seine Spezialität.',
    mass:36600,S:74.45,CL0:0.3,CLa:5.4,alphaStall:14,flapCL:[0,0.78,1.08,1.36,1.5]/* 17.34: Jumbolino mit grossen Klappen – Abriss 50 m/s wie in echt (vorher 56, nur 11 % unter dem Anflugtempo), dafür steht die Nase im Anflug flach */,flapCD:0.062,flapNames:['0','18','24','30','33'],CD0:0.023,K:0.045,gearCD:0.02,
    Tmax:124000,prop:false,spool:0.55,Vr:58,Vref:62,gearH:2.4,bellyH:1.79,steer:0.35,rotRate:0.05,tailStrike:10,rollRate:0.45,yawAuth:0.55,kAlpha:4.8,dampP:3,qRef:6000,
    brakeMu:0.62,reverse:0,maxBank:35,wingStrike:9,camDist:44,camH:9,shadow:58,ldgSink:2.8,engines:4,crates:6,wingTip:13.2},
  feuer:{id:'feuer',name:'Feuervogel FV-515',type:'Amphibien-Löschflugzeug · 2 Motoren',cls:'regional',desc:'Landet auf Seen, schöpft im Gleiten 6000 Liter Wasser und löscht Waldbrände. Fahrwerk auf dem Wasser eingefahren lassen!',
    mass:15900,S:93.53,CL0:0.35,CLa:5.2,alphaStall:15,flapCL:[0,0.3,0.55,0.8],flapCD:0.05,flapNames:['0°','10°','15°','25°'],CD0:0.034,K:0.05,gearCD:0.015,
    Tmax:37220,prop:true,Vprop:143,spool:1.8,Vr:36,Vref:42,gearH:2.15,bellyH:1.68,waterH:1.12,steer:0.5,rotRate:0.08,tailStrike:10,rollRate:0.6,yawAuth:0.8,kAlpha:5.5,dampP:3.6,qRef:2600,
    brakeMu:0.6,reverse:0.2,maxBank:40,wingStrike:12,camDist:30,camH:7,shadow:40,ldgSink:3,engines:2,crates:0,wingTip:14.5,amphib:true},
  segler:{id:'segler',name:'Segler LS-18',type:'Segelflugzeug · 1 Platz',cls:'small',desc:'Einsitziger Rennsegler ohne Motor: 18 m Spannweite, aus 1 km Höhe gleitet er 48 km weit. Steig in der Thermik unter den Quellwolken und fahr das Rad ein.',
    mass:360,S:11.45,CL0:0.4,CLa:5.6,alphaStall:12.5,flapCL:[0],flapCD:0,flapNames:['–'],CD0:0.0092,K:0.0118,gearCD:0.0022,
    Tmax:0,prop:true,Vprop:100,spool:1,Vr:20,Vref:26,gearH:0.62,bellyH:0.35,steer:0.6,rotRate:0.14,tailStrike:12,rollRate:0.75,yawAuth:1.2,kAlpha:9,dampP:4.8,qRef:450,
    brakeMu:0.5,reverse:0,maxBank:50,wingStrike:7,camDist:14,camH:2.6,shadow:20,ldgSink:2.4,engines:0,crates:0,wingTip:9.1,glider:true},
  rega:{id:'rega',name:'Rega H145',type:'Rettungshelikopter · 2 Turbinen · 5 Rotorblätter',cls:'heli',heli:true,desc:'Der neue rot-weisse Rettungshelikopter (Airbus H145 D3): senkrecht starten, schweben, am Berg landen und Patienten ins Spital fliegen.',
    mass:3700,S:20,CL0:0,CLa:5,alphaStall:15,flapCL:[0,0,0,0],flapCD:0,flapNames:['–','–','–','–'],CD0:0.05,K:0.05,gearCD:0,fixedGear:true,rotorR:5.4,Vmax:79,
    Tmax:0,prop:true,Vprop:100,spool:2,Vr:0,Vref:22,gearH:1.32,bellyH:1.2,steer:0,rotRate:0,tailStrike:20,rollRate:1,yawAuth:1,kAlpha:5,dampP:4,qRef:1000,
    brakeMu:1,reverse:0,maxBank:35,wingStrike:20,camDist:20,camH:5,shadow:22,ldgSink:3,engines:2,crates:0,wingTip:6},
  e160:{id:'e160',name:'Edelweiss E-160',type:'VIP-Helikopter · 2 Turbinen · 5 geschwungene Blätter',cls:'heli',heli:true,desc:'Der edelste Weg über die Alpen: Lederkabine für sechs Gäste, einziehbares Fahrwerk, geneigter Heckrotor und leise, geschwungene Rotorblätter. 300 km/h schnell.',
    mass:5700,S:20,CL0:0,CLa:5,alphaStall:15,flapCL:[0,0,0,0],flapCD:0,flapNames:['–','–','–','–'],CD0:0.05,K:0.05,gearCD:0,rotorR:6.7,Vmax:88,drag:1.75,
    Tmax:0,prop:true,Vprop:100,spool:2,Vr:0,Vref:22,gearH:1.5,bellyH:1.1,steer:0,rotRate:0,tailStrike:20,rollRate:1,yawAuth:1,kAlpha:5,dampP:4,qRef:1000,
    brakeMu:1,reverse:0,maxBank:38,wingStrike:20,camDist:23,camH:5.6,shadow:25,ldgSink:3,engines:2,crates:0,wingTip:6.9},
  m24:{id:'m24',name:'Matterhorn M-24',type:'Privatjet · 2 Triebwerke · 8 Ledersitze',cls:'regional',desc:'Der Privatjet aus der Zentralschweiz: 815 km/h schnell, steigt auf 45 000 ft und landet trotzdem auf kurzen Pisten, Gras und Schotter. Platin, Mitternachtsblau und Gold, innen Leder und Holz.',
    mass:7050,S:31.12,CL0:0.18,CLa:5.4,alphaStall:15.2,asF:-1,flapCL:[0,0.344,0.619,0.964],flapCD:0.058,flapNames:['0°','8°','15°','33°'],CD0:0.0215,K:0.052,gearCD:0.018,
    Tmax:30400,prop:false,spool:0.75,Vr:47,Vref:49,gearH:1.85,bellyH:1.42,steer:0.5,rotRate:0.075,tailStrike:14,rollRate:0.62,yawAuth:0.7,kAlpha:6,dampP:3.6,qRef:4200,
    brakeMu:0.66,reverse:0,maxBank:42,wingStrike:13,camDist:27,camH:5.6,shadow:32,ldgSink:3.2,engines:2,crates:0,wingTip:8.5},
  l320:{id:'l320',name:'LUIS L-321neo',type:'Mittelstrecke lang · 220 Plätze',cls:'jet',desc:'Die lange Version mit neuen Triebwerken: 44,5 m, vier Türpaare, Sharklets. Mehr Plätze, braucht etwas mehr Piste.',
    mass:77000,S:124.2,CL0:0.2,CLa:5.6,alphaStall:14,asF:0,flapCL:[0,0.568,0.77,0.897,1.072],flapCD:0.066,flapNames:['0','1','2','3','FULL'],CD0:0.0205,K:0.04,gearCD:0.02,
    Tmax:286000,prop:false,spool:0.45,Vr:74,Vref:72,gearH:3.8,bellyH:1.9,steer:0.28,rotRate:0.045,tailStrike:9.7,rollRate:0.34,yawAuth:0.47,kAlpha:4.3,dampP:2.7,qRef:9100,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:11,camDist:62,camH:12,shadow:78,ldgSink:2.8,engines:2,crates:0,wingTip:17.9},
  l32n:{id:'l32n',name:'LUIS L-320neo',type:'Mittelstrecke · neue Triebwerke · 180 Plätze',cls:'jet',desc:'Die sparsame Neuauflage der L-320: grosse Triebwerke, Sharklets an den Flügelspitzen, mehr Schub.',
    mass:65000,S:120.7,CL0:0.2,CLa:5.6,alphaStall:13.5,asF:1,flapCL:[0,0.52,0.711,0.813,0.953],flapCD:0.065,flapNames:['0','1','2','3','FULL'],CD0:0.0205,K:0.04,gearCD:0.02,
    Tmax:241000,prop:false,spool:0.45,Vr:70,Vref:70,gearH:3.8,bellyH:1.9,steer:0.3,rotRate:0.05,tailStrike:11,rollRate:0.36,yawAuth:0.5,kAlpha:4.5,dampP:2.8,qRef:9000,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:11,camDist:54,camH:11,shadow:70,ldgSink:2.8,engines:2,crates:0,wingTip:17.9},
  l330:{id:'l330',name:'LUIS L-330neo',type:'Grossraum · 2 Triebwerke · 290 Plätze',cls:'jet',desc:'Der neue Grossraum-Zweistrahler: 64 m lang, 64 m Spannweite mit Sharklets und riesigen Trent-7000-Triebwerken.',
    mass:205100,S:399.4,CL0:0.22,CLa:5.6,alphaStall:12.5,asF:3.5,flapCL:[0,0.391,0.534,0.616,0.729],flapCD:0.06,flapNames:['0','1','2','3','FULL'],CD0:0.0195,K:0.037,gearCD:0.02,
    Tmax:650000,prop:false,spool:0.4,Vr:70,Vref:72,gearH:5.2,bellyH:2.8,steer:0.24,rotRate:0.042,tailStrike:10,rollRate:0.3,yawAuth:0.42,kAlpha:3.8,dampP:2.5,qRef:9500,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:9,camDist:88,camH:17,shadow:110,ldgSink:2.7,engines:2,crates:0,wingTip:32.0},
  l340:{id:'l340',name:'LUIS L-340',type:'Langstrecke · 4 Triebwerke · 280 Plätze',cls:'jet',desc:'Der klassische Vierstrahler wie bei Swiss: 64 m lang, vier schlanke Triebwerke.',
    mass:206000,S:338.6,CL0:0.22,CLa:5.6,alphaStall:12.9,asF:1.9,flapCL:[0,0.453,0.62,0.715,0.846],flapCD:0.06,flapNames:['0','1','2','3','FULL'],CD0:0.02,K:0.04,gearCD:0.02,
    Tmax:600000,prop:false,spool:0.38,Vr:73,Vref:76,gearH:5.2,bellyH:2.8,steer:0.22,rotRate:0.038,tailStrike:9,rollRate:0.27,yawAuth:0.4,kAlpha:3.6,dampP:2.4,qRef:9500,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:8,camDist:88,camH:17,shadow:120,ldgSink:2.6,engines:4,crates:0,wingTip:30.2},
  l346:{id:'l346',name:'LUIS L-340 Stretch',type:'Ultralangstrecke · 4 Triebwerke · 380 Plätze',cls:'jet',desc:'Die gestreckte L-340: 75 m lang, grosse Triebwerke – elegant und für die ganz weiten Strecken.',
    mass:277800,S:487.8,CL0:0.22,CLa:5.6,alphaStall:12.2,asF:3.3,flapCL:[0,0.417,0.57,0.657,0.778],flapCD:0.06,flapNames:['0','1','2','3','FULL'],CD0:0.02,K:0.04,gearCD:0.02,
    Tmax:1000000,prop:false,spool:0.38,Vr:74,Vref:76,gearH:5.2,bellyH:2.8,steer:0.22,rotRate:0.038,tailStrike:9,rollRate:0.27,yawAuth:0.4,kAlpha:3.6,dampP:2.4,qRef:9500,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:8,camDist:98,camH:18,shadow:120,ldgSink:2.6,engines:4,crates:0,wingTip:31.8},
  l350:{id:'l350',name:'LUIS L-350',type:'Moderne Langstrecke · 350 Plätze',cls:'jet',desc:'Der neueste Langstrecken-Jet der Flotte: leise, effizient, 67 m lang.',
    mass:218400,S:406.2,CL0:0.22,CLa:5.6,alphaStall:12.9,asF:3.7,flapCL:[0,0.378,0.512,0.591,0.7],flapCD:0.06,flapNames:['0','1','2','3','FULL'],CD0:0.0172,K:0.035,gearCD:0.02,
    Tmax:749000,prop:false,spool:0.4,Vr:72,Vref:74,gearH:5.6,bellyH:2.6,steer:0.22,rotRate:0.04,tailStrike:10.5,rollRate:0.27,yawAuth:0.4,kAlpha:3.6,dampP:2.4,qRef:9500,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:9,camDist:96,camH:19,shadow:120,ldgSink:2.6,engines:2,crates:0,wingTip:32.4},
  l747:{id:'l747',name:'LUIS L-747-8',type:'Jumbo · 4 Triebwerke · 465 Plätze',cls:'jet',desc:'Die neueste Königin der Lüfte: 76 m lang, längeres Oberdeck, GEnx-Triebwerke mit Zackendüsen und schräge Flügelspitzen.',
    mass:339200,S:522,CL0:0.22,CLa:5.6,alphaStall:11.6,asF:2.8,flapCL:[0,0.166,0.332,0.474,0.648,0.766,0.885],flapCD:0.062,flapNames:['0','1','5','10','20','25','30'],CD0:0.0205,K:0.039,gearCD:0.02,
    Tmax:1190000,prop:false,spool:0.36,Vr:78,Vref:78,gearH:5.4,bellyH:3.5,steer:0.2,rotRate:0.034,tailStrike:9.5,rollRate:0.23,yawAuth:0.35,kAlpha:3.2,dampP:2.3,qRef:9800,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:8,camDist:120,camH:24,shadow:150,ldgSink:2.6,engines:4,crates:0,wingTip:34.2},
  l777:{id:'l777',name:'LUIS L-777',type:'Grosse Langstrecke · 340 Plätze',cls:'jet',desc:'Das längste zweistrahlige Flugzeug der Flotte: 74 m, die stärksten Triebwerke und sechs Räder je Bein.',
    mass:267900,S:390.2,CL0:0.22,CLa:5.6,alphaStall:12.3,asF:3.3,flapCL:[0,0.205,0.41,0.505,0.56,0.663,0.765],flapCD:0.06,flapNames:['0','1','5','15','20','25','30'],CD0:0.0195,K:0.038,gearCD:0.02,
    Tmax:1026000,prop:false,spool:0.36,Vr:80,Vref:77,gearH:5.6,bellyH:2.7,steer:0.2,rotRate:0.036,tailStrike:9,rollRate:0.25,yawAuth:0.38,kAlpha:3.4,dampP:2.4,qRef:9700,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:8.5,camDist:104,camH:20,shadow:130,ldgSink:2.6,engines:2,crates:0,wingTip:32.4},
  l787:{id:'l787',name:'LUIS L-787',type:'Leichte Langstrecke · 290 Plätze',cls:'jet',desc:'Rumpf und Flügel aus Kohlefaser, die Flügel biegen sich im Flug weit nach oben. Leise Triebwerke mit gezackter Düse, grosse Fenster.',
    mass:201300,S:353,CL0:0.22,CLa:5.6,alphaStall:13,asF:3.1,flapCL:[0,0.205,0.41,0.463,0.508,0.53,0.542,0.56,0.663,0.765],flapCD:0.06,flapNames:['0','1','5','10','15','17','18','20','25','30'],CD0:0.0185,K:0.036,gearCD:0.02,
    Tmax:640000,prop:false,spool:0.42,Vr:74,Vref:73,gearH:5.35,bellyH:2.5,steer:0.22,rotRate:0.042,tailStrike:10,rollRate:0.29,yawAuth:0.42,kAlpha:3.7,dampP:2.4,qRef:9400,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:9.5,camDist:92,camH:18,shadow:115,ldgSink:2.6,engines:2,crates:0,wingTip:30.1},
  l380:{id:'l380',name:'LUIS L-380',type:'Doppelstöcker · 4 Triebwerke · 500 Plätze',cls:'jet',desc:'Der Riese: zwei volle Passagierdecks, 80 m Spannweite. Nur für lange Pisten wie Zürich.',
    mass:424700,S:854.5,CL0:0.24,CLa:5.6,alphaStall:12,asF:3.8,flapCL:[0,0.355,0.485,0.554,0.65],flapCD:0.06,flapNames:['0','1','2','3','FULL'],CD0:0.0185,K:0.037,gearCD:0.02,
    Tmax:1360000,prop:false,spool:0.35,Vr:71,Vref:74,gearH:6.3,bellyH:4.2,steer:0.2,rotRate:0.035,tailStrike:10,rollRate:0.22,yawAuth:0.35,kAlpha:3.2,dampP:2.2,qRef:10000,
    brakeMu:0.6,reverse:0.3,maxBank:30,wingStrike:8,camDist:120,camH:24,shadow:150,ldgSink:2.6,engines:4,crates:0,wingTip:39.9},
  // 15.14: Kampfjet nach F/A-18D Hornet (Doppelsitzer der Schweizer Luftwaffe). Schub 2 × 49 kN trocken, mit Nachbrenner 2 × 79 kN; über Mach 1 Wellenwiderstand (flight.js)
  fl18:{id:'fl18',name:'F/L-18D',type:'Kampfjet · 2 Triebwerke · 2 Plätze',cls:'fighter',desc:'Zweisitziger Kampfjet wie die Hornets der Luftwaffe: Nachbrenner (Vollschub), Überschall bis etwa Mach 1,8, sehr enge Kurven, Rollen und Loopings – fliegen ohne Grenzen. Keine Waffen.',
    mass:16500,S:37.2,CL0:0.08,CLa:4.3,alphaStall:25.5,asF:-2.5,flapCL:[0,0.55,0.82],flapCD:0.05,flapNames:['AUTO','HALF','FULL'],CD0:0.019,K:0.125,gearCD:0.035,
    Tmax:80000,prop:false,spool:1.2,Vr:68,Vref:68,gearH:1.78,bellyH:0.85,steer:0.4,rotRate:0.18,tailStrike:13,rollRate:3.4,yawAuth:0.6,kAlpha:18,dampP:7.4,qRef:12000,
    brakeMu:0.62,reverse:0,maxBank:400,wingStrike:10,camDist:24,camH:4.6,shadow:22,ldgSink:4,engines:2,crates:0,wingTip:6.2,fighter:true,ab:1.62,wave:0.045,Vjet:1e9},
  // 17.32 (224): Schweizer F-35A (Lieferung ab Mitte 2027). Leer 13,3 t, halb betankt rund 18,5 t; Triebwerk F135: 125 kN trocken, 191 kN mit Nachbrenner; Mach 1,6
  fl35:{id:'fl35',name:'F/L-35A',type:'Tarnkappenjet · 1 Triebwerk · 1 Platz',cls:'fighter',desc:'Der neue Kampfjet der Schweizer Luftwaffe, wie die F-35A ab 2027: ein Triebwerk mit gewaltigem Nachbrenner, ein einziger grosser Bildschirm im Cockpit, bis Mach 1,6. Keine Waffen.',
    mass:18500,S:42.7,CL0:0.06,CLa:3,alphaStall:29,asF:-3,flapCL:[0,0.5,0.75],flapCD:0.05,flapNames:['AUTO','HALF','FULL'],CD0:0.021,K:0.148,gearCD:0.035,
    Tmax:102000,prop:false,spool:1.4,Vr:74,Vref:72,gearH:2.01,bellyH:1.0,steer:0.4,rotRate:0.17,tailStrike:14,rollRate:3.6,yawAuth:0.6,kAlpha:18,dampP:7.4,qRef:12000,
    brakeMu:0.6,reverse:0,maxBank:400,wingStrike:10,camDist:24,camH:4.8,shadow:20,ldgSink:4.5,engines:1,crates:0,wingTip:5.35,fighter:true,ab:1.53,wave:0.052,Vjet:1e9}
};
function lerpProf(prof,t,key){const g=q=>key==='syT'?(q.syT??q.sy??1):key==='sxT'?(q.sxT??1):key==='seB'?(q.seB??q.se??1):(q[key]??(key==='r'?0:1));for(let i=0;i<prof.length-1;i++){const a=prof[i],b=prof[i+1];if(t<=b.t){const u=(t-a.t)/(b.t-a.t||1);return g(a)*(1-u)+g(b)*u;}}return g(prof[prof.length-1]);}
// Höhenfaktor oben/unten: die obere Rumpfhälfte kann höher sein (Buckel der L-747)
const syAt=(PR,t,ph)=>Math.cos(ph)>0?lerpProf(PR,t,'syT'):lerpProf(PR,t,'sy');
// Breitenfaktor der oberen Rumpfhälfte: schmaler oben (sxT) und beim Buckel kastenförmiger (steile Seitenwände wie beim 747-Oberdeck)
const sxF=(k,c)=>k>0.999?1:(1-(1-k)*c*c)*Math.pow(Math.max(1e-4,1-c*c),-0.22*Math.min(1,(1-k)/0.45));
// Cockpit-«Kabine» (A330/A350): obere Rumpfhälfte im Nasenbereich deutlich schmaler, nach Front- und Seitenfotos (Scheiben sitzen auf schmaler Kanzel)
const cabF=(k,c)=>{if(k>0.999)return 1;const t=Math.min(1,Math.max(0,(c+0.35)/0.95));return 1-(1-k)*t*t*(3-2*t);};
const sxW=(PR,t,c)=>sxF(lerpProf(PR,t,'sxT'),c)*cabF(lerpProf(PR,t,'sxC'),c);
// Eckiger Querschnitt (Superellipse |x|^n+|y|^n=1, n=2/se) in Polarform: Radiusfaktor zum Winkel (sin, cos)
const seP=(sn,cs,se)=>{if(Math.abs(se-1)<0.001)return 1;const n=2/se;return Math.pow(Math.pow(Math.abs(sn),n)+Math.pow(Math.abs(cs),n),-1/n);};
// Umkehrung: Polarwinkel zur normierten Höhe y/h
function seAng(yn,se,seB){yn=Math.max(-1,Math.min(1,yn));if(yn<0&&seB!=null)se=seB;if(Math.abs(se-1)<0.001)return Math.acos(yn);let a=0,b=Math.PI;for(let i=0;i<40;i++){const m=(a+b)/2;if(Math.cos(m)*seP(Math.sin(m),Math.cos(m),se)>yn)a=m;else b=m;}return(a+b)/2;}
function fuselageGeo(L,prof,segs){
  const ts=[];for(let k=0;k<64;k++)ts.push(0.2*Math.pow(k/64,1.6));for(let k=0;k<40;k++)ts.push(0.2+0.6*k/40);for(let k=0;k<=30;k++)ts.push(0.8+0.2*k/30);
  const pts=[];for(let i=ts.length-1;i>=0;i--){const t=ts[i];pts.push(new THREE.Vector2(Math.max(0.001,lerpProf(prof,t,'r')),L/2-t*L));}
  const g=new THREE.LatheGeometry(pts,segs||40);
  const p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k),t=(L/2-y)/L;
    {const z0=p.getZ(k),e=lerpProf(prof,t,z0<0?'seB':'se');if(e<0.999||e>1.001){const x0=p.getX(k),r0=Math.hypot(x0,z0)||1,f=seP(x0/r0,z0/r0,e);p.setX(k,x0*f);p.setZ(k,z0*f);}}
    const zz=p.getZ(k),rr=Math.hypot(p.getX(k),zz)||1;p.setX(k,p.getX(k)*lerpProf(prof,t,'sx')*(zz>0?sxW(prof,t,zz/rr):cabF(lerpProf(prof,t,'sxC'),zz/rr)));p.setZ(k,zz*lerpProf(prof,t,zz>0?'syT':'sy')+yOff(prof,t));}
  const uv=g.attributes.uv;for(let k=0;k<uv.count;k++){const u=uv.getX(k),y=p.getY(k);uv.setXY(k,(L/2-y)/L,u);}
  g.rotateX(-Math.PI/2);
  g.computeVertexNormals();return g;
}
function yOff(prof,t){for(let i=0;i<prof.length-1;i++){const a=prof[i],b=prof[i+1];if(t<=b.t){const u=(t-a.t)/(b.t-a.t||1);return(a.y||0)*(1-u)+(b.y||0)*u;}}return prof[prof.length-1].y||0;}
const AF=(()=>{const n=14,up=[],lo=[];for(let i=0;i<=n;i++){const b=i/n,x=(1-Math.cos(b*Math.PI))/2;const yt=5*(0.2969*Math.sqrt(x)-0.126*x-0.3516*x*x+0.2843*x*x*x-0.1036*x*x*x*x);up.push([x,yt+0.02*Math.sin(Math.PI*x)]);lo.push([x,-yt+0.02*Math.sin(Math.PI*x)]);}
  const loop=[];for(let i=n;i>=0;i--)loop.push(up[i]);for(let i=1;i<=n;i++)loop.push(lo[i]);return loop;})();
const AFS=(()=>{const n=14,up=[];for(let i=0;i<=n;i++){const x=(1-Math.cos(i/n*Math.PI))/2;up.push([x,5*(0.2969*Math.sqrt(x)-0.126*x-0.3516*x*x+0.2843*x*x*x-0.1036*x*x*x*x)]);}
  const loop=[];for(let i=n;i>=0;i--)loop.push(up[i]);for(let i=1;i<=n;i++)loop.push([up[i][0],-up[i][1]]);return loop;})();
// sections: [{x,y,z(LE),c,t,cf}] -> Loft (cf: Profil-Anteil der Sehne, für Ruder)
function loft(secs,loop){
  loop=loop||AF;const n=loop.length,pos=[],idx=[];
  secs.forEach(s=>{const ci=s.inc?Math.cos(s.inc):1,si=s.inc?Math.sin(s.inc):0;for(const [xc,yv] of loop){const dz=xc*s.c*(s.cf||1),dy=yv*s.t*s.c;pos.push(s.x,s.y+dy*ci-dz*si,s.z+dy*si+dz*ci);}});
  for(let k=0;k<secs.length-1;k++)for(let i=0;i<n-1;i++){const a=k*n+i,b=a+1,c=a+n,d=c+1;idx.push(a,c,b,b,c,d);}
  const last=(secs.length-1)*n;for(let i=1;i<n-2;i++)idx.push(last,last+i,last+i+1);
  for(let i=1;i<n-2;i++)idx.push(0,i+1,i);
  const uv=[];secs.forEach((s0,k)=>{for(let i=0;i<n;i++)uv.push(secs.length>1?k/(secs.length-1):0,i/(n-1));});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Loft mit eigenem Rahmen je Querschnitt: P (Vorderkante), N (Dickenrichtung), c (Sehne, nach hinten +z), t (Dicke/Sehne)
function loftFrames(secs,loop){loop=loop||AF;const n=loop.length,pos=[],idx=[];
  for(const S of secs)for(const [xc,yv] of loop)pos.push(S.p.x+S.n.x*yv*S.t*S.c,S.p.y+S.n.y*yv*S.t*S.c,S.p.z+xc*S.c);
  for(let k=0;k<secs.length-1;k++)for(let i=0;i<n-1;i++){const a=k*n+i,b=a+1,c=a+n,d=c+1;idx.push(a,c,b,b,c,d);}
  const last=(secs.length-1)*n;for(let i=1;i<n-2;i++)idx.push(last,last+i,last+i+1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  const uv=[];secs.forEach((S0,k)=>{for(let i=0;i<n;i++)uv.push(k/(secs.length-1),i/(n-1));});g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;}
// Zackenkranz (Chevrons): Ring mit n dreieckigen Zacken nach hinten, Spitzen leicht nach innen geneigt
function chevronGeo(r0,r1,h,n){const pos=[],idx=[],N=n*2;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,tip=i%2===0,r=tip?r1:r0*0.985,z=tip?h:h*0.12;
    pos.push(Math.cos(a)*r0,Math.sin(a)*r0,0,Math.cos(a)*r,Math.sin(a)*r,z);}
  for(let i=0;i<N;i++){const a=i*2,b=a+1,c=a+2,d=a+3;idx.push(a,b,c,c,b,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
let CHM=null;function chevMat(){return CHM||(CHM=new THREE.MeshStandardMaterial({color:0x6e7378,roughness:0.34,metalness:0.7,side:THREE.DoubleSide}));}
// Winglet als weich gebogene Fläche aus der Flügelspitze heraus (rechte Seite):
// h Höhe, cant Neigung nach aussen (Grad, 0 = senkrecht), rb Biegeradius, sw Vorderkanten-Pfeilung (Grad), c0/c1 Sehne Wurzel/Spitze, dn nach unten
function wingletGeo(tip,o){const n=14,thE=(90-o.cant)*Math.PI/180*(o.dn?-1:1),rb=o.rb,sgn=o.dn?-1:1;
  const arcV=rb*(1-Math.cos(Math.abs(thE))),Ls=Math.max(0.05,(o.h-arcV)/Math.sin(Math.abs(thE))),La=rb*Math.abs(thE),Lt=La+Ls,tw=Math.tan(o.sw*Math.PI/180),secs=[];
  for(let i=0;i<=n;i++){const u=i/n,d=u*Lt;let px,py,th;
    if(d<=La){th=thE*(d/(La||1));px=rb*Math.sin(Math.abs(th));py=sgn*rb*(1-Math.cos(th));}
    else{th=thE;const e=d-La;px=rb*Math.sin(Math.abs(thE))+e*Math.cos(thE);py=sgn*arcV+e*Math.sin(Math.abs(thE))*sgn;}
    const f=Math.pow(u,o.tp||1),c=o.c0+(o.c1-o.c0)*f;
    // Vorderkante läuft mit der Pfeilung nach hinten, die Hinterkante bleibt ruhiger (wie beim echten Sharklet)
    const zl=o.le!=null?tw*(d*o.le+(1-o.le)*Math.max(0,d-La)):d*tw*(0.35+0.65*u);// le: Sharklet – im engen Bogen wenig, im geraden Blatt volle Pfeilung
    secs.push({p:new THREE.Vector3(tip.x+px,tip.y+py,tip.z+zl),n:new THREE.Vector3(-Math.sin(th),Math.cos(th),0),c,t:o.t0+(o.t1-o.t0)*u});}
  return loftFrames(secs);}
const WEDGE=[[1,0],[0.5,0.5],[0,1],[0,0.6],[0,-0.6],[0,-1],[0.5,-0.5],[1,0]].map(([x,y])=>[x,y*0.5]);
// Flügelprofil geteilt in Hauptflügel (mit Abdeckung über der Klappennase) und Klappe (Rest desselben Profils mit runder Nase):
// eingefahren ergibt beides wieder genau ein Profil, ausgefahren gleitet die Klappe unter der Abdeckung nach hinten
const afU=x=>{const yt=5*(0.2969*Math.sqrt(x)-0.126*x-0.3516*x*x+0.2843*x*x*x-0.1036*x*x*x*x);return yt+0.02*Math.sin(Math.PI*x);};
const afL=x=>{const yt=5*(0.2969*Math.sqrt(x)-0.126*x-0.3516*x*x+0.2843*x*x*x-0.1036*x*x*x*x);return -yt+0.02*Math.sin(Math.PI*x);};
const SPLIT={};
// ov: wie weit die Ruder-/Klappennase unter der Abdeckung liegt (Klappen tief für Fowler-Weg, Querruder kurz)
function splitLoops(fc,ov){ov=ov||0.045;const k=fc.toFixed(3)+'_'+ov;if(SPLIT[k])return SPLIT[k];
  const n=22,x0=fc-ov,FU=0.86,SU=0.93,cx=x0+0.02;
  const fu=x=>x<fc?FU:FU+(1-FU)*Math.min(1,(x-fc)/0.08);
  const yU=afU(cx)*FU,yL=afL(cx),yc=(yU+yL)/2,rr=(yU-yL)/2;
  const main=[];for(let i=0;i<=n;i++){const b=i/n,x=fc*(1-Math.cos(b*Math.PI/2));main.push([x,afU(x)]);}main.reverse();
  // Bucht (Cove): Ellipse mit Abstand um die Klappennase, beginnt dort, wo sie die Unterseite schneidet
  const Rx=0.032,Ry=rr+0.03;let a0=Math.PI*1.5;
  for(let a=Math.PI*1.5;a>Math.PI;a-=0.01){const x=cx+Rx*Math.cos(a),y=yc+Ry*Math.sin(a);if(y>=afL(x)){a0=a;break;}}
  const xs=cx+Rx*Math.cos(a0);
  for(let i=1;i<=n;i++){const b=i/n,x=xs*(1-Math.cos(b*Math.PI/2));main.push([x,afL(x)]);}
  for(let i=1;i<=10;i++){const a=a0+(Math.PI/2-a0)*i/10;main.push([cx+Rx*Math.cos(a),yc+Ry*Math.sin(a)]);}
  {const yT=yc+Ry,d=yT-afU(cx)*SU;for(let i=1;i<=6;i++){const u=i/6,x=cx+(fc-cx)*u;main.push([x,afU(x)*SU+d*(1-u)]);}}
  main.push([...main[0]]);
  // Klappe: x0..1, runde Nase unter der Abdeckung; hinter der Abdeckung wieder volle Profildicke
  const fl=[],cw=1-x0,m=16;
  for(let i=m;i>=0;i--){const b=i/m,x=cx+(1-cx)*(1-Math.cos(b*Math.PI/2));fl.push([(x-x0)/cw,afU(x)*fu(x)]);}
  for(let i=1;i<10;i++){const a=Math.PI/2+Math.PI*i/10;fl.push([(0.02+Math.cos(a)*0.02)/cw,yc+Math.sin(a)*rr]);}
  for(let i=0;i<=m;i++){const b=i/m,x=cx+(1-cx)*(1-Math.cos(b*Math.PI/2));fl.push([(x-x0)/cw,afL(x)]);}
  // Fowler-Weg: Klappennase bleibt knapp unter der Abdeckungs-Hinterkante -> von oben keine Lücke
  return SPLIT[k]={main,flap:fl,x0,ext:Math.max(0,ov-0.016)/cw};}
function mirror(g){const m=g.clone();m.scale(-1,1,1);const i=m.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t;}m.index.needsUpdate=true;m.computeVertexNormals();return m;}
// Ruderfläche zwischen zwei Scharnierpunkten (A,B), Sehnen cA,cB, Dicke tA,tB
function surface(A,B,cA,cB,th,mat,parent,prof){
  const ax=B.clone().sub(A),len=ax.length();ax.normalize();
  const h=new THREE.Group();h.position.copy(A);
  // Achsen ohne Verdrehung: x = Scharnier, z = Sehne (nach hinten), y = Dicke
  const zA=new THREE.Vector3(0,0,1).addScaledVector(ax,-ax.z).normalize(),yA=new THREE.Vector3().crossVectors(zA,ax);
  h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax,yA,zA));
  const g=loft([{x:0,y:0,z:0,c:cA,t:th/Math.max(cA,0.01)},{x:len,y:0,z:0,c:cB,t:(prof&&prof.th1!=null?prof.th1:th)/Math.max(cB,0.01)}],prof?prof.loop:WEDGE);
  // Enden in Flugrichtung (wie die Aussparung im Flügel) statt senkrecht zur gepfeilten Scharnierlinie –
  // sonst ragt die innere Klappenecke in den Rumpf und kommt beim Ausfahren unter dem Bauch hervor
  if(Math.abs(ax.x)>0.7){const p=g.attributes.position;for(let k=0;k<p.count;k++)p.setX(k,p.getX(k)-(p.getY(k)*yA.x+p.getZ(k)*zA.x)/ax.x);g.computeVertexNormals();}
  const m=new THREE.Mesh(g,mat);m.castShadow=true;m.userData.ext=(cA+cB)/2*(prof&&prof.ext!=null?prof.ext:0);h.add(m);parent.add(h);return m;
}
// Flügel (rechte Hälfte) mit Ruderflächen
function wing(o,mat,smat,parent,parts,name){
  const {x0,span,root,tip,sweep,dih,y0,z0,tr,tt,split}=o;const tanD=Math.tan(dih);
  if(smat===mat&&mat.userData&&mat.userData.col!=null)smat=surfMat(mat);
  // Hinterkanten-Knick (Yehudi) wie bei echten Verkehrsflugzeugen: innen fast gerade Hinterkante, aussen normal zugespitzt
  const kS=o.kink||0,kC=kS?(o.kc!=null?o.kc:root+kS*span*0.035-kS*sweep):0;
  const PL=o.plan,pli=(s,k)=>{for(let i=0;i<PL.length-1;i++){const a=PL[i],b=PL[i+1];if(s<=b[0]+1e-9){const u=(s-a[0])/(b[0]-a[0]||1);return a[k]+(b[k]-a[k])*u;}}return PL[PL.length-1][k];};
  const chord=s=>PL?pli(s,2):!kS?root+(tip-root)*s:s<=kS?root+(kC-root)*s/kS:kC+(tip-kC)*(s-kS)/(1-kS);
  const zL=s=>PL?pli(s,1):o.zk==null||!kS?s*sweep:s<=kS?o.zk*s/kS:o.zk+(sweep-o.zk)*(s-kS)/(1-kS);
  const i0=o.inc||0,i1=o.incT??i0;
  const dyP=s=>PL&&PL[0].length>3?pli(s,3):0;
  const sec=s=>{const x=x0+s*span;return{x,y:y0+(x-x0)*tanD+dyP(s),z:z0+zL(s),c:chord(s),t:tr+(tt-tr)*s,inc:i0+(i1-i0)*s};};
  const fc=split||0.72;
  // Abschnitte: Lücken zwischen Rudern werden mit fester Hinterkante gefüllt
  const segs=(o.surfaces||[[0,1,null]]).slice().sort((p,q)=>p[0]-q[0]),full=[];let s=0;
  for(const g of segs){if(g[0]>s+1e-4)full.push([s,g[0],null]);full.push(g);s=Math.max(s,g[1]);}if(s<1-1e-4)full.push([s,1,null]);
  for(const q of [kS,...(PL||[]).map(e=>e[0])])if(q>1e-4&&q<1-1e-4){for(let i=0;i<full.length;i++){const [a,b,k]=full[i];if(a<q-1e-4&&b>q+1e-4){full.splice(i,1,[a,q,k],[q,b,k]);i++;}}}
  const gs=[];
  // Wurzelstummel: Profil der Flügelwurzel waagrecht bis in den Rumpf verlängern – sonst klafft bei Tiefdeckern unter der Rumpfmitte eine Lücke (Rumpf dort schmaler als x0)
  if(o.rootIn!=null&&o.rootIn<x0-0.01){const r0=sec(0);gs.push(loft([{...r0,x:o.rootIn,cf:1},{...r0,cf:1}],AF));}
  for(const [s0,s1,key] of full){
    const ov=!key?0:key.startsWith('flap')?0.12:0.045,SP=ov?splitLoops(fc,ov):null;
    gs.push(loft([s0,s1].map(q=>({...sec(q),cf:1})),SP?SP.main:AF));
    if(!SP)continue;
    const hp=q=>{const e=sec(q),d=e.c*SP.x0;return new THREE.Vector3(e.x,e.y-d*Math.sin(e.inc),e.z+d*Math.cos(e.inc));};
    const rc=q=>sec(q).c*(1-SP.x0),th=q=>sec(q).t*sec(q).c;
    const r=surface(hp(s0),hp(s1),rc(s0),rc(s1),th(s0),smat,parent,{loop:SP.flap,th1:th(s1),ext:key.startsWith('flap')?SP.ext:0});
    const a=hp(s1).multiply(new THREE.Vector3(-1,1,1)),b=hp(s0).multiply(new THREE.Vector3(-1,1,1));
    const l=surface(a,b,rc(s1),rc(s0),th(s1),smat,parent,{loop:SP.flap,th1:th(s0),ext:key.startsWith('flap')?SP.ext:0});
    if(i0||i1){const ia=(sec(s0).inc+sec(s1).inc)/2;r.parent.rotateX(ia);l.parent.rotateX(ia);}
    if(key.startsWith('flap')){(parts.flaps=parts.flaps||[]).push({s0,s1,R:r,L:l});if(!parts.flapR){parts.flapR=r;parts.flapL=l;}}
    else if(parts[key+'R'])(parts.surfX=parts.surfX||[]).push({key,R:r,L:l});else{parts[key+'R']=r;parts[key+'L']=l;}
  }
  const main=mergeGeometries(gs,false);main.computeVertexNormals();gs.forEach(g=>g.dispose());
  const R=new THREE.Mesh(toCreasedNormals(main,.8),mat),Lm=new THREE.Mesh(toCreasedNormals(mirror(main),.8),mat);/* 17.13: scharfe Kanten an den Klappenausschnitten – vorher dunkle Dreiecke auf dem Flügel */R.castShadow=Lm.castShadow=true;parent.add(R,Lm);
  return {sec,chord};
}
function canvasTex(w,h,draw){w=Math.max(32,Math.round(w*TEXS));h=Math.max(32,Math.round(h*TEXS));const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
// Lackierung: x = Länge (Nase->Heck), y: 0 oben,0.25H links,0.5H Bauch,0.75H rechts
const LIVC=new Map();
const hexA=(c,a)=>{const n=parseInt(c.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
function livery(L,R,cfg){
  const key=L+'|'+R+'|'+JSON.stringify(cfg);if(LIVC.has(key)){const t=LIVC.get(key);LIVC.delete(key);LIVC.set(key,t);return t;}
  const W=L>30?4096:2048,Hh=1024;/* 15.0: alle Verkehrsjets in 4096 px */const tex=canvasTex(W,Hh,(x,w,h)=>{
    const pa=w/L,pr=h/(2*Math.PI*R);
    x.fillStyle=cfg.base;x.fillRect(0,0,w,h);
    if(cfg.belly){const B=typeof cfg.belly==='string'?{col:cfg.belly,w:cfg.bellyW}:cfg.belly,x0=(B.x0||0)*w,fd=B.x0?0.05*w:0;
      if(B.sw){// Bauch mit scharfer, nach hinten oben gezogener Vorderkante (kein verwaschener Übergang)
        const sl=B.sw*w,yU=h*0.5-h*B.w,yD=h*0.5+h*B.w;x.fillStyle=B.col;x.beginPath();x.moveTo(x0,h*0.5);
        for(let i=1;i<=16;i++){const u=i/16;x.lineTo(x0+sl*Math.pow(u,0.6),h*0.5-(h*0.5-yU)*u);}x.lineTo(w,yU);x.lineTo(w,yD);
        for(let i=16;i>=1;i--){const u=i/16;x.lineTo(x0+sl*Math.pow(u,0.6),h*0.5+(yD-h*0.5)*u);}x.closePath();x.fill();}
      else{const gr=x.createLinearGradient(x0,0,x0+fd+1,0);gr.addColorStop(0,hexA(B.col,0));gr.addColorStop(1,hexA(B.col,1));x.fillStyle=B.x0?gr:B.col;x.fillRect(x0,h*0.5-h*B.w,w-x0,h*B.w*2);}}
    // Swoosh-Flächen: Ober-/Unterkante a(t)=a0+(a1-a0)*s^pw
    for(const S of cfg.sweeps||[]){x.fillStyle=S.col;for(const sd of [1,-1]){x.beginPath();const N=48,Y=a=>sd>0?h*a:h*(1-a),f=(e,u)=>e[0]+(e[1]-e[0])*Math.pow(u,S.pw);
      for(let i=0;i<=N;i++){const u=i/N;x.lineTo((S.t0+(S.t1-S.t0)*u)*w,Y(f(S.top,u)));}for(let i=N;i>=0;i--){const u=i/N;x.lineTo((S.t0+(S.t1-S.t0)*u)*w,Y(f(S.bot,u)));}x.closePath();x.fill();}}
    // Zierstreifen, vorne spitz auslaufend
    for(const s of cfg.stripes||[]){x.fillStyle=s.col;const x0=(s.x0??0.02)*w,x1=(s.x1??1)*w,tp=(s.tip||0)*pa,th=s.th*pr;
      // Streifen entlang einer Linie a(t) (in der Seitenansicht gerade statt Umfangs-Anteil konstant), vorne spitz
      if(s.af){const N=80;for(const sd of [1,-1]){const yA=(t,o)=>{const v=s.af(t);return sd>0?h*v+o:h*(1-v)-o;},pt=i=>{const xx=x0+(x1-x0)*i/N;return[xx,Math.min(1,(xx-x0)/(tp||1e-6))];};
        x.beginPath();for(let i=0;i<=N;i++){const [xx,k]=pt(i);x.lineTo(xx,yA(xx/w,-th/2+th*(1-k)));}for(let i=N;i>=0;i--){const [xx]=pt(i);x.lineTo(xx,yA(xx/w,th/2));}x.closePath();x.fill();}continue;}
      for(const sd of [1,-1]){const yc=sd>0?h*s.a:h*(1-s.a);x.beginPath();x.moveTo(x0,yc+(sd>0?th/2:-th/2));x.lineTo(x0+tp,yc-(sd>0?th/2:-th/2));x.lineTo(x1,yc-(sd>0?th/2:-th/2));x.lineTo(x1,yc+(sd>0?th/2:-th/2));x.closePath();x.fill();}}
    // Leitwerksfarbe läuft nach unten in den Rumpf (Vorderkante = verlängerte Leitwerks-Vorderkante, unten nach hinten auslaufend), schmaler Zierstreifen vorne
    if(cfg.finFlow){const F=cfg.finFlow,N=40,ph0=F.phMax,tz=z=>(z+L/2)/L*w,ay=ph=>ph/(2*Math.PI)*h,zF=ph=>F.zLE-F.slope*F.rv*(1-Math.cos(ph)),tA=tz(zF(ph0)),lowA=t=>ph0*(1-(ph0>3?0:0.5)*Math.pow(Math.min(1,Math.max(0,(t-tA)/(w-tA))),1.4));
      const shape=(dz)=>{const P=[];for(let i=0;i<=N;i++){const ph=ph0*i/N;P.push([tz(zF(ph)+dz),ay(ph)]);}for(let i=0;i<=N;i++){const t=tA+(w-tA)*i/N+dz*w/L;P.push([t,ay(lowA(t))]);}P.push([w,0]);return P;};
      for(const sd of [1,-1]){const Y=v=>sd>0?v:h-v;for(const [dz,col] of [[-F.acc,F.c2],[-F.acc*0.32,cfg.base],[-F.acc*0.2,F.c1]]){x.fillStyle=col;x.beginPath();for(const [a,b] of shape(dz))x.lineTo(a,Y(b));x.lineTo(w,Y(0));x.lineTo(tz(F.zLE+dz),Y(0));x.closePath();x.fill();}}}
    // Raster: Stamm des L (über den ganzen Umfang unter dem Leitwerk) und Fuss bis zum Heckkonus, Champagner-Quadrat in der Innenecke, schmale Bodenlinie nach vorn
    if(cfg.raster&&cfg.finGeo){const F=cfg.finGeo,tz=z=>(z+L/2)/L*w,xs0=tz(F.zs0),xs1=tz(F.zs1),aF=0.2,c1=cfg.raster.c1,c2=cfg.raster.c2,sq=(F.zs1-F.zs0)*0.34;
      x.fillStyle=c1;x.fillRect(xs0,0,xs1-xs0,h);for(const sd of [1,-1]){const Y=v=>sd>0?v*h:h-v*h;
        x.beginPath();x.moveTo(xs0,Y(aF));x.lineTo(w,Y(aF));x.lineTo(w,Y(0.5));x.lineTo(xs0,Y(0.5));x.closePath();x.fill();
        x.fillStyle=c2;const sa=sq/(2*Math.PI*R);x.fillRect(xs1,sd>0?Y(aF-sa):Y(aF),sq*pa,sa*h);x.fillStyle=c1;
        x.fillRect(0.04*w,sd>0?Y(0.5-0.024):Y(0.5),xs0-0.04*w,0.024*h);x.fillStyle=c2;x.fillRect(0.06*w,sd>0?Y(0.5-0.036):Y(0.5-0.03),xs0-0.06*w,0.006*h);x.fillStyle=c1;}}
    // Höhenlinien: um den Leitwerksfuss, nach vorn ausdünnend und ab Rumpfmitte offen auslaufend
    if(cfg.contour&&cfg.finGeo){const F=cfg.finGeo,c1=cfg.contour.c1,xc=(F.zc+L/2)/L*w,sp=Math.max(0.35,R*0.19),xCut=0.5*w,N=40,X0=x,oc=document.createElement('canvas');oc.width=w;oc.height=h;x=oc.getContext('2d');
      for(let k=2;k<=N;k++){const r0=sp*k*(1+k*0.012),ax=1.5+k*0.012;x.strokeStyle=c1;x.lineWidth=k%5===0?Math.max(3,0.075*pr):Math.max(2,0.04*pr);
        x.globalAlpha=(k%5===0?0.95:0.7)*Math.max(0,1-Math.pow(k/N,2.2));
        for(const sd of [1,-1]){x.beginPath();let pen=false;for(let i=0;i<=90;i++){const a=i/90*Math.PI,n=1+0.13*Math.sin(3*a+0.45*k)+0.07*Math.sin(5*a+1.3+0.25*k)+0.04*Math.sin(8*a+k);
            const px=xc+Math.cos(a)*r0*n*ax*pa,sArc=Math.sin(a)*r0*n,v=sArc/(2*Math.PI*R);if(px<xCut+(k/N)*0.08*w||v>0.5){pen=false;continue;}const py=sd>0?v*h:h-v*h;if(pen)x.lineTo(px,py);else x.moveTo(px,py);pen=true;}
          x.stroke();}}
      x.globalAlpha=1;
      /* 15.0.3: Fensterreihe und Türen frei lassen (Linien quer durch die Fenster wirkten unruhig – Rückmeldung Luis) */
      for(const wn of cfg.wins||[]){const hb=(wn.wh/2+0.14)*pr;for(const yc of [h*wn.a,h*(1-wn.a)])x.clearRect(0,yc-hb,w,2*hb);}
      /* 17.19 (196, Luis: «nimm die lackierung drüber»): Muster läuft über die Türen weiter */
      X0.drawImage(oc,0,0);x=X0;}
    if(cfg.facets&&cfg.finGeo){const F=cfg.finGeo,pal=facetPal(cfg.facets.c1,cfg.facets.c2),T=Math.max(0.55,R*0.42),C2=2*Math.PI*R,X0=x,oc=document.createElement('canvas');oc.width=w;oc.height=h;x=oc.getContext('2d');
      const zB=a=>F.zLE-F.slope*F.rv*(1-Math.cos(a/R)),hsh=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v);},tz=z=>(z+L/2)*pa;
      const da=(ga,gz,k)=>{const ca=ga+(k?0.66:0.33)*T,d=gz+(k?0.66:0.33)*T-zB(ca);return ca>=0&&ca<=C2/2&&d>=-T*0.2&&(d>=T*2.4||hsh(gz*3.1+k*3.1,ga*3.7)<=d/(T*2.4));};
      // 17.38 (226): Kennzeichen lesbar: mitten im Muster auf ruhigem dunklem Grund in Weiss, am Rand des Musters auf freiem weissem Lack – vorher dunkle Schrift mit weissem Schein über bunten Dreiecken
      const kz=(cfg.text||[]).map(t=>{const z=t.x*L-L/2,a=t.a*C2,bw=t.size*2.35,q={z0:z-bw-T*.6,z1:z+bw,a0:a-t.size*.62,a1:a+t.size*.62,voll:z-zB(a)>-T*.3};t.hell=q.voll&&cfg.facets.c1!=='nacht';return q;});
      for(let ga=-T;ga<C2/2+T;ga+=T)for(let gz=zB(Math.min(ga+T,C2/2))-T*3;gz<L/2+T;gz+=T)for(const k of [0,1]){
        const cz=gz+(k?0.66:0.33)*T,ca=ga+(k?0.66:0.33)*T;if(ca<0||ca>C2/2)continue;const dLE=cz-zB(ca),r=hsh(gz*3.1+k*3.1,ga*3.7);
        const KF=kz.find(q=>gz<q.z1&&gz+T>q.z0&&ga<q.a1&&ga+T>q.a0);if(KF){if(!KF.voll||!k&&gz<KF.z0&&!da(ga,gz,k))continue;/* vorne schräge Kante */}else{
        if(!da(ga,gz,k))continue;
        /* 17.38 (226): vorne kein einzelnes loses Viereck – ein Dreieck vor der Kante braucht hinter sich ein zweites */if(dLE<T*1.7&&!(da(ga,gz+T,0)||k&&da(ga,gz+T,1))&&!(k===0&&da(ga,gz,1)&&da(ga,gz+T,0)))continue;}
        const hv=ca/(C2/2),r2=hsh(ga*2.3+1.7,gz*1.9+k*5.3),ci=KF?r2<.5?0:1:r2<0.07?6:r2<0.11?7:Math.max(0,Math.min(5,Math.floor(hv*4.6+hsh(gz,ga+k)*1.8)));
        x.fillStyle=pal[ci];for(const sd of [1,-1]){const Y=a=>sd>0?a*pr:h-a*pr;x.beginPath();
          if(k){x.moveTo(tz(gz+T),Y(ga));x.lineTo(tz(gz+T),Y(ga+T));x.lineTo(tz(gz),Y(ga+T));}else{x.moveTo(tz(gz),Y(ga));x.lineTo(tz(gz+T),Y(ga));x.lineTo(tz(gz),Y(ga+T));}
          x.closePath();x.fill();x.strokeStyle=pal[ci];x.lineWidth=1;x.stroke();/* ohne Haarfugen */}}
      for(const wn of cfg.wins||[]){const hb=(wn.wh/2+0.14)*pr,xe=wn.x1?Math.min(w,(wn.x1*L+.35)*pa):w;/* 17.38: nur bis zum letzten Fenster – dahinter blieb ein weisser Streifen quer durch das Muster */for(const yc of [h*wn.a,h*(1-wn.a)])x.clearRect(0,yc-hb,xe,2*hb);}
      /* 17.19 (196, Luis: «nimm die lackierung drüber»): Muster läuft über die Türen weiter */
      X0.drawImage(oc,0,0);x=X0;}
    // A350-Maske um die Cockpitscheiben
    if(cfg.mask&&MASKF[cfg.mask]){const fn=MASKF[cfg.mask],X1=Math.ceil(fn.tMax*w),Y1=Math.ceil(0.3*h),im=x.getImageData(0,0,X1,h),D=im.data,mc=parseInt((cfg.maskCol||'#0a0b0d').slice(1),16);
      for(let py=0;py<h;py++){if(py>Y1&&py<h-Y1)continue;const a=py<h/2?py/h:1-py/h,ph=a*2*Math.PI;for(let px=0;px<X1;px++)if(fn((px+0.5)/w,ph)){const o=(py*X1+px)*4;D[o]=mc>>16&255;D[o+1]=mc>>8&255;D[o+2]=mc&255;}}
      x.putImageData(im,0,0);}
    // Blechstösse
    /* 15.1: senkrechte Blechstösse entfernt (Rückmeldung Luis) */
    // Verkehrsjets (15.0): Nietreihen beidseits der Blechstösse und entlang der Längsnähte, kleine Wartungsklappen und Aufschriften an den Türen
    if(false){x.fillStyle='rgba(30,35,45,0.13)';const dr=Math.max(4,0.13*pr);for(let xm=2;xm<L;xm+=2.6)for(const o of [-0.035,0.035])for(let yy=0.02*h;yy<0.98*h;yy+=dr)x.fillRect((xm+o)*pa-0.7,yy,1.5,1.5);
      for(const a of [0.09,0.36,0.44])for(const yy of [h*a,h*(1-a)])for(let xm=0.04*L;xm<0.97*L;xm+=0.15)x.fillRect(xm*pa,yy+2.5,1.4,1.4);
      x.font=`600 ${Math.max(9,0.07*pa)}px Arial`;x.fillStyle='rgba(40,44,52,0.55)';x.textAlign='center';
      if(false){let lastX=-1e9;for(const d0 of cfg.doors||[]){const dx=(typeof d0==='number'?d0:d0.x)*w;if(dx-lastX<2.6*pa)continue;lastX=dx;/* nahe Türen (Notausgänge über dem Flügel) nur einmal beschriften – vorher überlappten die Schriften */for(const sd of [1,-1]){const yy=sd>0?h*0.31:h*0.69;x.save();x.translate(dx,yy);if(sd<0)x.rotate(Math.PI);x.scale(1,pr/pa);x.fillText('EMERGENCY EXIT',0,0);x.fillText('PULL TO OPEN',0,0.09*pa);x.restore();}}}
      x.strokeStyle='rgba(20,25,35,0.12)';x.lineWidth=1.2;for(let xm=L*0.08;xm<L*0.9;xm+=L*0.07)for(const sd of [1,-1]){const yy=sd>0?h*0.4:h*0.6;x.strokeRect(xm*pa,yy-0.18*pr,0.32*pa,0.36*pr);}}
    // Kleinflugzeuge: dichtere Spantstösse (~1 m), Längsnähte und feine Nietreihen
    if(false){
      x.fillStyle='rgba(30,35,45,0.16)';const rv=Math.max(2,Math.round(0.06*pa));for(const a of [0.17,0.33,0.67,0.83]){const yy=h*a;x.fillRect(L*0.1*pa,yy-0.5,L*0.86*pa,1);for(let xm=L*0.1;xm<L*0.96;xm+=0.08)x.fillRect(xm*pa,yy-3,1.6,1.6);}
      for(let xm=L*0.12;xm<L*0.97;xm+=L>15?1.25:0.95)for(let a=0.04;a<0.96;a+=0.02)x.fillRect(xm*pa+3,h*a,1.5,1.5);void rv;}
    // Längsstösse (Überlappungen) und Wartungsklappen am Bauch
    x.strokeStyle='rgba(20,25,35,0.08)';for(const a of [0.09,0.36,0.44]){for(const yy of [h*a,h*(1-a)]){x.beginPath();x.moveTo(0.04*w,yy);x.lineTo(0.97*w,yy);x.stroke();}}
    if(L>12){x.strokeStyle='rgba(0,0,0,0.09)';for(let xm=L*0.12;xm<L*0.85;xm+=L*0.11)for(const sd of [1,-1]){const yy=sd>0?h*0.46:h*0.54;x.strokeRect(xm*pa,yy-0.25*pr,0.5*pa,0.5*pr);}}
    // leichte Schattierung: Oberseite hell, Bauch etwas dunkler (Verschmutzung)
    {const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0.08)');g.addColorStop(0.18,'rgba(255,255,255,0.02)');g.addColorStop(0.3,'rgba(0,0,0,0)');g.addColorStop(0.38,'rgba(40,50,65,0.07)');g.addColorStop(0.45,'rgba(40,45,50,0.13)');g.addColorStop(0.5,'rgba(45,42,38,0.17)');g.addColorStop(0.55,'rgba(40,45,50,0.13)');g.addColorStop(0.62,'rgba(40,50,65,0.07)');g.addColorStop(0.7,'rgba(0,0,0,0)');g.addColorStop(0.82,'rgba(255,255,255,0.02)');g.addColorStop(1,'rgba(255,255,255,0.08)');x.fillStyle=g;x.fillRect(0,0,w,h);
      // Umgebungsschatten am Flügelansatz (unten seitlich) und leichte Abgas-Spuren am Heck
      if(cfg.wingZ){const z0=cfg.wingZ[0]*w,z1=cfg.wingZ[1]*w;for(const [a0,a1] of [[0.3,0.48],[0.52,0.7]]){const gy=x.createLinearGradient(0,a0*h,0,a1*h),dn=a0<0.5;gy.addColorStop(dn?0:1,'rgba(30,35,45,0)');gy.addColorStop(dn?1:0,'rgba(30,35,45,0.16)');x.fillStyle=gy;
        const gx=x.createLinearGradient(z0-0.06*w,0,z1+0.08*w,0);void gx;/* 17.10: vorne und hinten weich auslaufen – vorher endete der Schatten in einer harten senkrechten Kante */const X0=z0-0.06*w,X1=z1+0.08*w,st=(X1-X0)/60;x.save();for(let i=0;i<60;i++){const t=(i+.5)/60,k=Math.min(1,t/.3,(1-t)/.3);x.globalAlpha=k*k*(3-2*k);x.fillRect(X0+i*st,a0*h,st+.6,(a1-a0)*h);}x.restore();}}
      if(cfg.wingZ&&cfg.fairing!==false&&!cfg.echt){const z0=(cfg.wingZ[0]-0.03)*w,z1=(cfg.wingZ[1]+0.05)*w,a0=0.43*h,a1=0.57*h,rr0=(a1-a0)*0.5;x.fillStyle='rgba(120,128,140,0.13)';x.beginPath();x.moveTo(z0+rr0,a0);x.lineTo(z1-rr0*1.6,a0);x.quadraticCurveTo(z1,a0,z1,(a0+a1)/2);x.quadraticCurveTo(z1,a1,z1-rr0*1.6,a1);x.lineTo(z0+rr0,a1);x.quadraticCurveTo(z0,a1,z0,(a0+a1)/2);x.quadraticCurveTo(z0,a0,z0+rr0,a0);x.fill();x.strokeStyle='rgba(30,35,45,0.22)';x.lineWidth=1.5;x.stroke();}
      {const ge=x.createLinearGradient(0.86*w,0,w,0);ge.addColorStop(0,'rgba(60,55,50,0)');ge.addColorStop(1,'rgba(60,55,50,0.12)');x.fillStyle=ge;x.fillRect(0.86*w,0.25*h,0.14*w,0.5*h);}}
    // 17.12 (174): feine Rumpfdetails der Verkehrsjets – Servicedeckel, statische Öffnungen, Auslassventil, kleine Beschriftung. Nur waagrechte Stösse, keine senkrechten Linien (Wunsch Luis)
    if(L>30&&cfg.doors)for(const sd of [1,-1])/* 17.20: Deckel, Öffnungen und Beschriftung sind echte Teile (jettuer.js) – hier nur noch zwei feine Längsstösse, oben Licht, unten Schatten */
      for(const a of [.115,.36]){const Y=sd>0?h*a:h*(1-a);x.fillStyle='rgba(30,36,48,.085)';x.fillRect(.09*w,Y,.8*w,1.1);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(.09*w,Y+sd*1.3,.8*w,1);}
    if(L>12){let sd=(L*7919)|0;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647);
      /* 17.10: die grauen Schlieren unter den Türen entfernt – sie sahen aus wie Striche, nicht wie Schmutz */
      // Abrieb am Bauch als feine Längsschlieren in Flugrichtung (vorher runde dunkle Flecken – wirkten wie schwarze Kleckse)
      for(let k=0;k<Math.round(L*1.5);k++){const xs=rnd()*w*0.95,ys=h*(0.42+rnd()*0.16),rx=(0.6+rnd()*2.2)*pa,ry=(0.008+rnd()*0.025)*pr;x.fillStyle=`rgba(90,86,80,${0.02+rnd()*0.025})`;x.beginPath();x.ellipse(xs,ys,rx,ry,0,0,7);x.fill();}
      // feine Russfahne am Heck (APU) und dunklere Nasenspitze (Insekten, Abrieb)
      {const ge=x.createLinearGradient(0.93*w,0,w,0);ge.addColorStop(0,'rgba(40,36,32,0)');ge.addColorStop(1,'rgba(40,36,32,0.18)');x.fillStyle=ge;x.fillRect(0.93*w,0.42*h,0.07*w,0.16*h);}
      {const gn=x.createLinearGradient(0,0,0.02*w,0);gn.addColorStop(0,'rgba(60,58,55,0.16)');gn.addColorStop(1,'rgba(60,58,55,0)');x.fillStyle=gn;x.fillRect(0,0,0.02*w,h);}}
    for(const ln of cfg.lines||[]){x.strokeStyle=ln.col||'rgba(40,46,56,0.5)';x.lineWidth=(ln.w||0.012)*pa;x.lineJoin='round';
      for(const sd of (ln.side==='L'?[1]:[1,-1])){x.beginPath();/* 17.1: Ecken 7 cm gerundet */const Q=ln.pts.map(([t,a])=>[t*w,sd>0?h*a:h*(1-a)]),zu=ln.closed!==false,n=Q.length,le=(p,q)=>Math.hypot((q[0]-p[0])/pa,(q[1]-p[1])/pr)||1e-6;
        for(let i=0;i<n;i++){const p=Q[i];if(!zu&&(i===0||i===n-1)){if(i)x.lineTo(p[0],p[1]);else x.moveTo(p[0],p[1]);continue;}const v=Q[(i+n-1)%n],z=Q[(i+1)%n],a=Math.min(.45,(ln.r||.07)/le(p,v)),b=Math.min(.45,(ln.r||.07)/le(p,z)),A=[p[0]+(v[0]-p[0])*a,p[1]+(v[1]-p[1])*a],B=[p[0]+(z[0]-p[0])*b,p[1]+(z[1]-p[1])*b];if(i)x.lineTo(A[0],A[1]);else x.moveTo(A[0],A[1]);x.quadraticCurveTo(p[0],p[1],B[0],B[1]);}
        if(zu)x.closePath();x.stroke();}}
    
    // Schriftzug wie bei echten Airlines: Signet (rotes Quadrat mit weissem Berg), Hauptwort kräftig und gerade, Nebenwort gesperrt daneben –
    // alles in einer Farbe, über der Fensterreihe
    if(cfg.title){const T=cfg.title,FF='Inter, Arial, sans-serif',fnt=(sz,wt)=>`${wt} ${sz*pa}px ${FF}`,LS=('letterSpacing' in x),ls=v=>{if(LS)x.letterSpacing=v+'px';};let k=1;
      const meas=()=>{const cap=T.size*k*0.727;if(T.sia){x.font=fnt(T.size*k,'800');ls(T.size*k*pa*0.07);const wm=x.measureText(T.main+(T.sub?' '+T.sub:'')).width;ls(0);const lg=T.logo===false?0:cap*1.0*pa;return{wm,ws:0,gp:0,lg,lgap:lg?cap*0.55*pa:0,cap};}
        x.font=fnt(T.size*k,T.big?'900':'800');ls(T.size*k*pa*0.02);const wm=x.measureText(T.main).width;let ws=0;
        if(T.sub){x.font=fnt(T.size*0.46*k,'700');ls(T.size*0.46*k*pa*0.2);ws=x.measureText(T.sub).width;}ls(0);
        const lg=T.logo===false?0:cap*1.18*pa;return{wm:wm+(T.big?cap*0.2*pa:0),ws:ws+(T.big?cap*1.0*pa:0),gp:T.sub?T.size*0.26*k*pa:0,lg,lgap:lg?cap*0.38*pa:0,cap};};
      let m=meas();const tw0=v=>v.lg+v.lgap+v.wm+v.gp+v.ws;if(tw0(m)>T.max*w){k=T.max*w/tw0(m);m=meas();}
      const tw=tw0(m);
      // Lage: nahe der Wunschstelle so verschieben, dass keine Tür durch den Schriftzug läuft
      let xc=T.x*w;{const mg=0.3*pa,iv=[];for(const d0 of cfg.doors||[]){const D=typeof d0==='number'?{x:d0,t:'S',a:0.235}:d0,dw=D.t==='S'?0.9:DOORT[D.t][0];if(Math.abs(D.a-T.a)<0.12)iv.push([D.x*w-dw/2*pa-mg,D.x*w+dw/2*pa+mg]);}
        const ov=(a0,b0)=>iv.reduce((t,[p0,p1])=>t+Math.max(0,Math.min(b0,p1)-Math.max(a0,p0)),0);let best=1e18;const x00=xc;
        // Schriftzug endet vor der Leitwerksfarbe im Rumpf (mind. 2 m Abstand)
        const FL=cfg.finFlow||(cfg.facets&&cfg.finGeo?{...cfg.finGeo,zLE:cfg.finGeo.zLE-3*Math.max(0.55,R*0.42)}:null)/* Facetten beginnen bis 3 Dreiecke vor der Linie */,xMax=FL?Math.min(0.82*w,((FL.zLE-FL.slope*FL.rv*(1-Math.cos(2*Math.PI*T.a))+L/2)/L)*w-2*pa):0.82*w;
        for(let c=x00-0.3*w;c<=x00+0.22*w;c+=0.2*pa){const a0=c-tw/2;if(a0<0.06*w||a0+tw>xMax)continue;const cost=ov(a0,a0+tw)*4+Math.abs(c-x00)*0.04;if(cost<best){best=cost;xc=c;}}if(xc+tw/2>xMax)xc=Math.max(0.06*w+tw/2,xMax-tw/2);}
      // Band-Schriftzug beginnt erst hinter der ersten Tür
      if((T.sia||T.big)&&cfg.doors&&cfg.doors.length){const d0=cfg.doors.map(d=>typeof d==='number'?d:d.x).sort((a,b)=>a-b)[0],mn=d0*w+0.9*pa;if(xc-tw/2<mn)xc=Math.min(mn+tw/2,Math.max(mn+tw/2,xc));}
      const capP=m.cap*pa;// Versalhöhe in Pixeln (in Längsrichtung gemessen)
      for(const sd of [1,-1]){const yc=sd>0?h*T.a:h*(1-T.a);x.save();x.translate(xc,yc);if(sd<0)x.rotate(Math.PI);x.translate(-tw/2,0);x.scale(1,pr/pa);// ab hier: x und y beide in Längs-Pixeln
        const base=capP/2;let cx=0;
        const drawLg=cx=>{const s0=m.lg,y0=base-s0*0.93;x.fillStyle=T.colSub;rr(x,cx,y0,s0,s0,s0*0.2);x.fill();
          // weisses Bergsignet: zwei Gipfel
          x.fillStyle='#ffffff';x.beginPath();x.moveTo(cx+s0*0.14,y0+s0*0.78);x.lineTo(cx+s0*0.42,y0+s0*0.3);x.lineTo(cx+s0*0.55,y0+s0*0.5);x.lineTo(cx+s0*0.66,y0+s0*0.38);x.lineTo(cx+s0*0.86,y0+s0*0.78);x.closePath();x.fill();
          x.fillStyle=T.colSub;x.beginPath();x.moveTo(cx+s0*0.33,y0+s0*0.45);x.lineTo(cx+s0*0.42,y0+s0*0.3);x.lineTo(cx+s0*0.5,y0+s0*0.43);x.lineTo(cx+s0*0.45,y0+s0*0.4);x.lineTo(cx+s0*0.41,y0+s0*0.47);x.lineTo(cx+s0*0.37,y0+s0*0.42);x.closePath();x.fill();
};
        if(m.lg&&!T.sia){drawLg(cx);cx+=m.lg+m.lgap;}
        if(T.sia){// gesperrte Grossbuchstaben, beide Wörter gleich gross, rotes Signet am Ende (statt am Anfang)
          x.font=fnt(T.size*k,'800');ls(T.size*k*pa*0.07);x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=T.colMain;x.fillText(T.main+(T.sub?' '+T.sub:''),cx,base);ls(0);if(m.lg)drawLg(cx+m.wm+m.lgap);}
        else if(T.big){// kursiv (Schräge 0,2), Farbverlauf von oben heller, feine helle Kontur; danach roter Tempo-Balken unter «AIRLINES»
          x.save();x.translate(cx,base);x.transform(1,0,-0.2,1,0,0);x.font=fnt(T.size*k,'900');ls(T.size*k*pa*0.01);x.textAlign='left';x.textBaseline='alphabetic';
          const gr=x.createLinearGradient(0,-capP,0,0);gr.addColorStop(0,mixC(T.colMain,'#ffffff',0.28));gr.addColorStop(0.55,T.colMain);gr.addColorStop(1,mixC(T.colMain,'#000000',0.18));
          x.lineJoin='round';x.strokeStyle='rgba(255,255,255,0.85)';x.lineWidth=capP*0.05;x.strokeText(T.main,0,0);x.fillStyle=gr;x.fillText(T.main,0,0);ls(0);x.restore();cx+=m.wm+m.gp;
          if(T.sub){x.font=fnt(T.size*0.46*k,'700');ls(T.size*0.46*k*pa*0.2);x.fillStyle=T.colMain;x.fillText(T.sub,cx,base-capP*0.6);ls(0);
            const bh=capP*0.09,by=base-capP*0.5,bl=m.ws*1.08;x.fillStyle=T.colAcc||'#d7263d';x.beginPath();x.moveTo(cx-capP*0.05,by);x.lineTo(cx+bl,by);x.lineTo(cx+bl-bh*0.6,by+bh);x.lineTo(cx-capP*0.05-bh*0.6,by+bh);x.closePath();x.fill();
            // auslaufende Speedlines
            for(let i=1;i<=3;i++){x.globalAlpha=0.55/i;x.fillRect(cx+bl+capP*0.12*i,by+bh*0.2,capP*0.5/i,bh*0.6);}x.globalAlpha=1;}}
        else{x.font=fnt(T.size*k,'800');ls(T.size*k*pa*0.02);x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=T.colMain;x.fillText(T.main,cx,base);ls(0);cx+=m.wm+m.gp;
        if(T.sub){x.font=fnt(T.size*0.46*k,'700');ls(T.size*0.46*k*pa*0.2);x.fillStyle=T.colMain;x.fillText(T.sub,cx,base);ls(0);}}
        x.restore();}}
    for(const wn of (cfg.wins||(cfg.win?[cfg.win]:[]))){const {x0,x1,pitch,ww,wh,a}=wn;
      for(let xm=x0*L;xm<x1*L;xm+=pitch){if(wn.skip&&wn.skip.some(([s0,s1])=>xm>s0*L&&xm<s1*L))continue;for(const s of [1,-1]){const yc=s>0?h*a:h*(1-a);
        // Spiegelung: zum Himmel hin (oben) heller, unten dunkel; feiner Glanz
        const y0=yc-wh*pr/2,y1=yc+wh*pr/2,gw=x.createLinearGradient(0,s>0?y0:y1,0,s>0?y1:y0);gw.addColorStop(0,'#5d7088');gw.addColorStop(0.45,'#26344a');gw.addColorStop(1,'#141b26');
        x.fillStyle=gw;rr(x,xm*pa-ww*pa/2,y0,ww*pa,wh*pr,Math.min(ww*pa,wh*pr)*0.45);x.fill();if(L>12){x.strokeStyle='rgba(222,226,232,0.9)';x.lineWidth=Math.max(1.2,0.022*pa);x.stroke();}
        if(L>12){x.fillStyle='rgba(235,242,255,0.55)';x.beginPath();x.ellipse(xm*pa-ww*pa*0.18,yc-s*wh*pr*0.24,ww*pa*0.1,wh*pr*0.07,0,0,7);x.fill();}}}}
    if(cfg.doors)for(const d0 of cfg.doors){const D=typeof d0==='number'?{x:d0,t:'S',a:0.235}:d0,[dw,dh]=D.t==='S'?[0.9,1.9]:DOORT[D.t],dx=D.x*L*pa;if(D.g)continue;/* 17.20: echte Türen */
      x.strokeStyle='rgba(60,60,70,0.7)';x.lineWidth=2;
      for(const s of [1,-1]){const yc=s>0?h*D.a:h*(1-D.a);
        x.save();if(D.s){x.translate(dx,yc);x.transform(1,s*D.s*pr/pa,0,1,0,0);x.translate(-dx,-yc);}/* 17.13: vordere Türe senkrecht und waagrecht statt entlang der Rumpfneigung */
        if(D.t==='III'){rr(x,dx-dw/2*pa,yc-dh/2*pr,dw*pa,dh*pr,dw*pa*0.3);x.stroke();x.fillStyle='rgba(215,38,61,0.75)';x.fillRect(dx-0.06*pa,yc+s*(dh/2-0.1)*pr-0.025*pr,0.12*pa,0.05*pr);x.restore();continue;}
        // Tür mit runden Ecken, Fenster oben in der Tür, Griffmulde
        rr(x,dx-dw/2*pa,yc-dh/2*pr,dw*pa,dh*pr,Math.min(dw*pa,dh*pr)*0.16);x.stroke();
        if(L>12){const wy=yc-s*0.42*pr;x.fillStyle='#b9bcc0';rr(x,dx-0.128*pa,wy-0.168*pr,0.256*pa,0.336*pr,Math.min(0.256*pa,0.336*pr)*0.45);x.fill();x.fillStyle='#17191c';rr(x,dx-0.112*pa,wy-0.150*pr,0.224*pa,0.30*pr,Math.min(0.224*pa,0.30*pr)*0.45);x.fill();
          x.fillStyle='rgba(60,60,70,0.6)';x.fillRect(dx+(dw/2-0.2)*pa,yc+s*0.15*pr,0.12*pa,0.05*pr);}x.restore();}}
    for(const t of cfg.text||[]){x.fillStyle=t.col;x.font=`${t.weight||'bold'} ${t.size*pa}px Arial`;x.textAlign='center';x.textBaseline='middle';
      for(const s of [1,-1]){x.save();x.translate(t.x*L*pa,s>0?h*t.a:h*(1-t.a));if(s<0)x.rotate(Math.PI);x.scale(1,pr/pa);if(t.hell)x.fillStyle='#fbfbf9';x.fillText(t.str,0,0);x.restore();}}
  });
  LIVC.set(key,tex);if(LIVC.size>8){const k0=LIVC.keys().next().value,t0=LIVC.get(k0);LIVC.delete(k0);t0.dispose();}
  return tex;
}
const MASKF={};
// Schrift für den Schriftzug früh laden (Canvas nimmt sonst Arial, und die Textur bleibt im Cache)
try{if(typeof document!=='undefined'&&document.fonts)for(const wt of [800,900])document.fonts.load(`${wt} 64px Inter`);}catch(e){/* egal */}
// ---------- Lackier-Vorlagen ----------
export const LIV_TPL=[['band','Fensterband'],['flow','Heckfarbe'],['raster','Raster'],['hoehen','Höhenlinien'],['schwarz','Nachtschwarz'],['clean','Clean'],['klassisch','Klassisch'],['retro','Retro'],['bauch','Farbbauch'],['voll','Vollfarbe'],['swoosh','Swoosh'],['schweiz','Schweizerkreuz'],['facetten','Facetten']];
export const LIV_COL=['#0b2545','#1d3a7a','#1d4ed8','#38a3e8','#0f766e','#1f8a5b','#0f4d36','#d7263d','#9b1c2c','#f26b1d','#e8b330','#6d28d9','#d9467a','#15171b','#8a939e'];
export const LIV_BASE=[['#f8f8f7','Weiss'],['#dfe3e8','Perlgrau'],['#efe6d2','Creme'],['#2a2e35','Anthrazit']];
export let FINFLOW=true;export function setFinFlow(v){FINFLOW=!!v;}
// 15.30 (28ab, Luis): Standard ist überall «Facetten»; nur Rega, Feuerwehr und Luftwaffe tragen ihre eigene Lackierung (LIV_FIX – «Auf alle übertragen» lässt sie in Ruhe)
const LUISL={tpl:'facetten',c1:'#0b2545',c2:'#d7263d',base:'#f3f5f8',name:'LUIS AIRLINES'},KL={...LUISL,name:''};
export const LIV_FIX=['rega','feuer','fl18','fl35','ju52','e160','m24'];
export const LIV_DEF={fl35:{tpl:'lw',c1:'#6f7175',c2:'#d52b1e',base:'#75767a',name:''},fl18:{tpl:'lw',c1:'#808890',c2:'#d52b1e',base:'#a3a9ae',name:''},rega:{tpl:'bauch',c1:'#e30613',c2:'#e30613',base:'#f8f8f7',name:'REGA'},e160:{tpl:'swoosh',c1:'#10151f',c2:'#c9a765',base:'#263a62',name:''},m24:{tpl:'swoosh',c1:'#101a33',c2:'#c9a668',base:'#d9dce1',name:''},
  feuer:{tpl:'bauch',c1:'#2b2c30',c2:'#ffa21f',base:'#d8401c',name:'LUIS FEUERWEHR'}/* 15.12 Luis: lavarot – Rumpf lavarot, Bootsrumpf dunkel wie erkaltete Lava, Zierlinie glühend orange */,
  alpina:KL,saentis:KL,segler:KL,porter:KL,ju52:{tpl:'swiss',c1:'#c8102e',c2:'#ffffff',base:'#c9cdd2',name:''}};
export const livSpec=(id,c)=>({...(LIV_DEF[id]||LUISL),...(c||{})});
function lum(c){const n=parseInt(c.slice(1),16),f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(n>>16&255)+0.7152*f(n>>8&255)+0.0722*f(n&255);}
const cRatio=(a,b)=>{const A=lum(a),B=lum(b);return(Math.max(A,B)+0.05)/(Math.min(A,B)+0.05);};
const onCol=(fg,bg)=>cRatio(fg,bg)>=2.2?fg:(lum(bg)>0.35?'#1a1f27':'#ffffff');
// G: Geometrie der Lackierung je Typ, S: gewählte Lackierung
function paint(G,S){const {c1,c2}=S,base=S.base||'#f8f8f7',am=m=>m/(2*Math.PI*G.R),st=G.st;
  const cfg={base,doors:G.doors,wins:G.wins,seam:G.seam,mask:G.mask};let belly=G.belly?{...G.belly,col:G.belly.col==='c1'?c1:G.belly.col}:null,
    nameC=onCol(c1,base),subC=onCol(c2,base),regC=onCol('#33384a',base),fin='stripe',stripes;
  const S1=(a,th,col,o)=>({a,th,col,x0:st.x0,x1:st.x1,tip:G.tip||0,...(G.af?{af:t=>G.af(t)+a-st.a}:{}),...o});
  switch(S.tpl){
    case 'retro':stripes=[S1(G.a0,G.wb,c1),S1(G.a0+am(G.wb*0.68),G.wb*0.16,c2)];fin='solid';break;
    case 'bauch':{const sa=G.a0+am(G.wb*0.8);belly={col:c1,w:0.5-sa,x0:G.belly&&G.belly.x0?Math.max(0.03,G.belly.x0*0.5):0.03,sw:0.12};stripes=[S1(sa,G.wb*0.18,c2)];break;}
    case 'voll':cfg.base=c1;belly={col:base,w:G.belly?Math.max(0.08,G.belly.w):0.08,x0:G.belly&&G.belly.x0};stripes=[S1(st.a,st.t2*1.5,c2)];nameC=onCol(base,c1);subC=onCol(c2,c1);regC=onCol(base,c1);fin='solid';break;
    case 'swoosh':{const t0=G.swT||0.36;cfg.sweeps=[{t0,t1:1,top:[0.5,0.03],bot:[0.5,0.5],pw:1.7,col:c1},{t0,t1:1,top:[0.47,0.0],bot:[0.488,0.018],pw:1.7,col:c2}];stripes=[];regC=onCol(base,c1);fin='swoosh';break;}
    case 'schweiz':stripes=[S1(st.a,st.t2*1.6,c1)];subC=nameC;fin='cross';break;
    case 'clean':stripes=[];break;// ganz weiss, nur Schriftzug und Leitwerk
    // Runde 4 (15.0): «Raster» – ein angeschnittenes L im Heck (Stamm im Leitwerk, Fuss bis zum Heckkonus), Champagner-Quadrat in der Innenecke
    case 'raster':stripes=[];cfg.raster={c1,c2};fin='raster';belly=null;break;
    // «Höhenlinien» – Höhenlinien des Matterhorns auf Leitwerk und hinterem Rumpf
    case 'hoehen':stripes=[];cfg.contour={c1,c2};fin='contour';belly=null;break;/* 15.0.1: die dunkle Bodenlinie wirkte von unten wie ein schwarzer Balken (Rückmeldung Luis) – entfernt */
    // «Nachtschwarz» (Inspiration Air New Zealand «All Black»): ganz schwarz, silberne Linie, Schrift und Edelweiss
    // 15.33 (Punkt 1, Luis: «weisse Schrift stört», «Facetten aus Schwarztönen»): dunkles Chrom auf Schwarz, Heck und Leitwerk als Mosaik aus Schwarz und Anthrazit
    case 'schwarz':cfg.base='#141518';belly=null;stripes=NACHT.line?[S1(st.a,st.t2*0.6,NACHT.line)]:[];cfg.facets={c1:'nacht',c2:NACHT.acc};nameC=NACHT.name;subC=NACHT.sub;regC=NACHT.sub;fin='facets';break;
    // «Band» (Vorbild Singapore A350): dunkles Fensterband von hinter dem Cockpit bis zum Heck, darunter feine rote und dunkle Zierlinie,
    // darüber ein grosser, gesperrter Schriftzug in gleicher Grösse für beide Wörter, Signet am Ende
    // «Heckfarbe»: Leitwerksfarbe läuft rundum in den Rumpf, Höhenleitwerk farbig, grosser kursiver Schriftzug über den Fenstern
    case 'flow':stripes=[];cfg.flowOn=1;break;
    // 15.16 «Facetten» (Vorbild Etihad, Entwurf «Facetten» der Lackierungs-Überholung): warmes Weiss, Dreiecksmosaik in Abstufungen der Hauptfarbe
    // auf dem Leitwerk und dem Rumpf hinter der verlängerten Leitwerks-Vorderkante, an der Kante ausgefranst, einzelne Splitter in der Akzentfarbe
    case 'facetten':stripes=[];cfg.facets={c1,c2};fin='facets';belly=null;subC=mixC('#8a6f5c',base,0.1);break;
    case 'band':{const B=G.bandAdj||{},ac=G.a0-am(G.wb*0.13)+am(B.dy||0),th=G.wb*0.9*(B.th||1),top=ac-am(th/2);stripes=[S1(ac,th,c1,{tip:G.R*1.6}),S1(ac-am(th/2+G.R*0.03),G.R*0.011,mixC(c2,'#ffffff',0.15),{tip:G.R*1.4}),S1(ac+am(th/2+G.R*0.045),G.R*0.04,c2,{tip:G.R*1.2}),S1(ac+am(th/2+G.R*0.115),G.R*0.016,c1,{tip:G.R*1.2})];/* 15.0: feine Zierlinie über dem Band, längere, weichere Spitzen vorne */
      cfg.bandTop=top;cfg.bandBot=ac+am(th/2+G.R*0.13);break;}
    default:stripes=[S1(st.a,st.t1,c2),S1(st.a+st.da,st.t2,c1,{x0:st.x0+0.01})];
  }
  if(G.finStyle&&S.tpl===G.finTpl)fin=G.finStyle;
  cfg.belly=belly;cfg.stripes=stripes;
  const nm=(S.name||'').trim().toUpperCase().slice(0,16);
  if(G.nm&&nm){const [w1,...r]=nm.split(/\s+/);cfg.title={main:w1,sub:r.join(' '),a:G.nm.a,x:G.nm.x,size:G.nm.size,max:G.nm.max,colMain:nameC,colSub:subC,colAcc:S.tpl==='schwarz'?NACHT.acc:c2,big:S.tpl==='flow'?G.nm.big:0};
    if(!(S.tpl==='flow'&&G.nm.big)&&G.nm.aStd!=null)Object.assign(cfg.title,{a:G.nm.aStd,size:G.nm.sizeStd,x:G.nm.xStd??G.nm.x});}
  if(cfg.title&&S.tpl==='band'){const B=G.bandAdj||{},cap=G.R*(G.R>1.5?0.5:0.4)*(B.cap||1),size=cap/0.727;const gp=Math.max(0.06,G.R*0.07),aT=B.over!=null?B.over-am((B.wh||0.4)/2+gp*1.5+cap/2):B.below?cfg.bandBot+am(gp*1.4+cap/2):cfg.bandTop-am(gp+cap/2);
    Object.assign(cfg.title,{sia:1,big:0,size,a:aT,max:G.nm.max||0.4,colMain:c1,colSub:c2,...(B.x?{x:B.x}:{})});}
  cfg.text=[{str:G.reg.str,a:G.reg.a,x:G.reg.x,size:G.reg.size,col:regC}];cfg.lines=G.lines;
  // Fensterband: Kennung nicht im Band, sondern knapp darunter
  if(S.tpl==='band'&&cfg.bandTop!=null){const t=cfg.text[0],hh=am(t.size*0.6);if(t.a+hh>cfg.bandTop&&t.a-hh<cfg.bandBot)t.a=cfg.bandBot+am(t.size*0.75);}
  if(S.tpl==='schwarz')return{cfg,fin:['facets','nacht',NACHT.acc,'','#141518']};
  return{cfg,fin:[fin,c1,c2,'',base]};// Version 13: kein Buchstabe mehr auf dem Seitenleitwerk
}
// Facetten-Palette aus der Hauptfarbe: dunkel (oben) bis hell (unten), dazu Splitter in der Akzentfarbe
// Nachtschwarz: alles, was am eigenen Bausatz sonst weiss bleibt (Flügel, Winglets, Pylone, Radverkleidungen, Propellerhaube), dunkel – Rumpf, Leitwerk und Gondeln haben ihre Textur
const NDK=new Map();
function nachtAll(body){body.traverse(o=>{if(!o.isMesh)return;const f=m=>{if(!m||!m.isMeshStandardMaterial||m.userData.leute||m.transparent||!m.color||m.color.getHSL({}).l<0.5||m.color.getHSL({}).s>0.35||(m.map&&!(m.userData&&m.userData.col!=null))||m.metalness>0.6||m.emissiveIntensity>0&&m.emissive&&m.emissive.getHex())return m;
    let d=NDK.get(m);if(!d){d=m.clone();d.onBeforeCompile=m.onBeforeCompile;d.customProgramCacheKey=m.customProgramCacheKey;d.color.set(0x24272c);NDK.set(m,d);}return d;};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material);});}
export const NACHT={name:'#7b838e',sub:'#565d67',line:'#3a3f47',acc:'#5b616a'};
function facetPal(c1,c2){if(c1==='nacht')return['#050506','#0b0c0e','#131518','#1d2024','#292d33','#373c44',c2,'#454b54'];const h={};new THREE.Color(c1).getHSL(h);const sat=Math.max(h.s,0.42),f=(l,s)=>'#'+new THREE.Color().setHSL(h.h,s,l).getHexString();/* gleicher Farbton, kräftige Sättigung (Mischen mit Weiss ergab Grau) */
  return[f(0.1,sat),f(0.18,sat),f(0.29,sat*0.9),f(0.45,sat*0.75),f(0.66,sat*0.6),f(0.86,sat*0.5),c2,mixC(c2,'#ffffff',0.45)];}
function mixC(a,b,t){const A=new THREE.Color(a),B=new THREE.Color(b);return '#'+A.lerp(B,t).getHexString();}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}

const M={};
function mats(){if(M.ok)return M;M.ok=1;
  M.white=new THREE.MeshStandardMaterial({color:0xf3f4f5,roughness:0.35,metalness:0.1});
  M.grey=new THREE.MeshStandardMaterial({color:0xb8bcc2,roughness:0.4,metalness:0.4});
  M.dark=new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:0.55,metalness:0.2});
  M.tire=new THREE.MeshStandardMaterial({color:0x151515,roughness:0.9});
  M.metal=new THREE.MeshStandardMaterial({color:0xc9ced4,roughness:0.25,metalness:0.85});
  M.glass=new THREE.MeshStandardMaterial({color:0x131415,roughness:0.06,metalness:0.12,envMapIntensity:0.95});
  M.disc=new THREE.MeshBasicMaterial({map:canvasTex(256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(30,30,30,0.45)');g.addColorStop(0.85,'rgba(40,40,40,0.25)');g.addColorStop(0.97,'rgba(240,240,240,0.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}),transparent:true,depthWrite:false,side:THREE.DoubleSide});
  M.inlet=new THREE.MeshStandardMaterial({color:0x4a4e54,roughness:0.75,metalness:0.2,side:THREE.BackSide,envMapIntensity:0.35});
  // Fan-Kanal von hinten: dunkle Innenwand und Rückseite des Fans (sonst sieht man durch die Gondel hindurch)
  M.duct=new THREE.MeshStandardMaterial({color:0x2b2e33,roughness:0.6,metalness:0.4,side:THREE.BackSide});
  M.fanBack=new THREE.MeshStandardMaterial({color:0x0c0d0f,roughness:0.8,metalness:0.2,envMapIntensity:0.3});
  M.blade=new THREE.MeshStandardMaterial({color:0x5b5f66,roughness:0.42,metalness:0.75,side:THREE.DoubleSide,vertexColors:true,envMapIntensity:0.45});/* 15.22 (28i): Fans liegen im Schatten des Einlaufs – dunkles Titan statt spiegelndem Silber */
  // 17.38 (226/232): Schubumkehr-Kaskaden – Felder mit gebogenen Leitblechen aus Metall, dazwischen dunkel (vorher ein aufgemaltes graues Gitter)
  M.cascade=new THREE.MeshStandardMaterial({map:canvasTex(1024,128,(x,w,h)=>{x.fillStyle='#0c0d0f';x.fillRect(0,0,w,h);const F=12,fw=w/F;for(let f=0;f<F;f++){for(let j=0;j<10;j++){const y=j*h/10,g=x.createLinearGradient(0,y,0,y+h/10);g.addColorStop(0,'#9da3a9');g.addColorStop(.22,'#767b82');g.addColorStop(.5,'#2b2e32');g.addColorStop(.75,'#0c0d0f');g.addColorStop(1,'#0c0d0f');x.fillStyle=g;x.fillRect(f*fw,y,fw,h/10);}x.fillStyle='#7d838a';x.fillRect(f*fw-2.5,0,5,h);}}),roughness:0.45,metalness:0.35,side:THREE.DoubleSide});M.cascade.map.wrapS=THREE.RepeatWrapping;
  M.revIn=new THREE.MeshStandardMaterial({color:0x1a1c1f,roughness:.8,metalness:.2,side:THREE.DoubleSide});
  M.hot=new THREE.MeshStandardMaterial({color:0x4d4f52,roughness:0.55,metalness:0.7,side:THREE.DoubleSide});
  M.spin=new THREE.MeshStandardMaterial({map:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#e9ebee';x.fillRect(0,0,w,h);x.fillStyle='#24272b';for(let yy=0;yy<h;yy++){const u=(1-yy/h)*0.85;x.fillRect(u*w,yy,w*0.08,1);x.fillRect(((u+0.5)%1)*w,yy,w*0.08,1);}}),roughness:0.3,metalness:0.3});
  // PW1100G (A320neo) nach Fotos: dunkle breite Fan-Schaufeln, schwarzer Spinner mit weissem Wirbel, Kernverkleidung metallisch, Abgaskegel bronze angelaufen
  M.bladeDk=new THREE.MeshStandardMaterial({color:0x474b51,roughness:0.38,metalness:0.75,side:THREE.DoubleSide,vertexColors:true,envMapIntensity:0.45});
  M.bladeRR=new THREE.MeshStandardMaterial({color:0x575b61,roughness:0.4,metalness:0.75,side:THREE.DoubleSide,vertexColors:true,envMapIntensity:0.45});/* Trent: dunkles Titan, Vorderkante heller (Fotos l350/4, l380/4) */
  // Spinner schwarz mit cremefarbenem Wirbel: eine kurze, zur Spitze enger werdende Spirale (u = Umfang, v = Spitze→Fuss)
  M.spinDk=new THREE.MeshStandardMaterial({map:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#101114';x.fillRect(0,0,w,h);x.fillStyle='#d9d3bf';for(let yy=Math.round(h*0.1);yy<h*0.62;yy++){const q=(yy/h-0.1)/0.52,u=(0.1+q*0.85)%1,bw=w*(0.16-0.09*q)*Math.min(1,(1-q)*5);x.fillRect(u*w,yy,bw,1.5);}}),roughness:0.4,metalness:0.1,envMapIntensity:0.5});
  M.inletGrey=new THREE.MeshStandardMaterial({map:canvasTex(256,64,(x,w,h)=>{x.fillStyle='#62676d';x.fillRect(0,0,w,h);x.fillStyle='rgba(30,34,38,0.35)';for(let i=0;i<w;i+=4)for(let j=(i/4%2)*2;j<h;j+=4)x.fillRect(i,j,2,2);}),roughness:0.75,metalness:0.2,side:THREE.BackSide,envMapIntensity:0.35});
  M.plugBlue=kegelM('dunkel');
  M.plugPurple=kegelM('braun');
  M.plugGold=kegelM('gold');
  M.nozBronze=new THREE.MeshStandardMaterial({color:0x9c8a70,roughness:0.35,metalness:0.85,side:THREE.DoubleSide});
  M.coreDk=new THREE.MeshStandardMaterial({color:0x4b4e52,roughness:0.55,metalness:0.35,side:THREE.DoubleSide});
  M.blackTE=new THREE.MeshStandardMaterial({color:0x121416,roughness:0.5,metalness:0.2,side:THREE.DoubleSide});
  M.metalIn=new THREE.MeshStandardMaterial({color:0xd3d7dc,roughness:0.18,metalness:0.9,side:THREE.BackSide});
  M.coreCowl=new THREE.MeshStandardMaterial({color:0xb7bcc2,roughness:0.28,metalness:0.75,side:THREE.DoubleSide});
  M.coreBeige=new THREE.MeshStandardMaterial({color:0xc4bda9,roughness:0.45,metalness:0.35,side:THREE.DoubleSide});
  M.coreMetal=new THREE.MeshStandardMaterial({color:0x9b958d,roughness:0.42,metalness:0.82,side:THREE.DoubleSide});
  M.plugSteel=new THREE.MeshStandardMaterial({color:0x8e867e,roughness:0.4,metalness:0.8});
  M.plug=kegelM('stahl');
  M.fan=new THREE.MeshStandardMaterial({map:canvasTex(256,256,(x)=>{x.fillStyle='#1a1c1f';x.fillRect(0,0,256,256);x.translate(128,128);x.strokeStyle='#5a5f66';x.lineWidth=7;for(let i=0;i<24;i++){x.rotate(Math.PI*2/24);x.beginPath();x.moveTo(18,0);x.quadraticCurveTo(70,22,124,6);x.stroke();}}),roughness:0.4,metalness:0.7});
  return M;}

// Glanzlack mit Klarlackschicht (spiegelt Himmel und Sonne)
function paintMat(o){return new THREE.MeshPhysicalMaterial({color:0xe2e5e9,...o,roughness:Math.max(0.22,o.roughness??0.3),metalness:o.metalness??0.08,clearcoat:1,clearcoatRoughness:0.05,envMapIntensity:0.95});}// Lack nie reinweiss (sonst überstrahlt er), dafür glänzender Klarlack
// Triebwerksgondel: Fan-Haube, Schubumkehr-Fuge, Scharnier oben, dunklerer hinterer Teil (UV: u = Länge)
const NMC={};function nacMat(band,pw,col){const G=pw&&pw.g,sm=G?G.seams:[0.12,0.47,0.72],rd=G?G.red:0.205,dk=!!col&&new THREE.Color(col).getHSL({}).l<0.2/* 15.16: Nachtschwarz – Gondeln schwarz */,k=(band||'-')+(pw?'p'+sm.join()+rd+(G?G.lip:''):'')+(dk?'dk':'');if(NMC[k])return NMC[k];
  if(pw){// wie Rumpf weiss, dünne rote Gefahrenlinie vor der Fan-Ebene, feine Fugen (Einlauf, Fan-Haube, Schubumkehr), Scharnierlinie oben
    const tex=canvasTex(1024,256,(x,w,h)=>{x.fillStyle=dk?'#16171a':'#fdfdfe';x.fillRect(0,0,w,h);if(G&&G.lip){const g2=x.createLinearGradient(0,0,G.lip*w,0);g2.addColorStop(0,'#c9cdd2');g2.addColorStop(0.85,'#d9dce0');g2.addColorStop(1,'#eceef0');x.fillStyle=g2;x.fillRect(0,0,G.lip*w,h);}const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.9,'rgba(0,0,0,0.02)');g.addColorStop(1,'rgba(40,40,40,0.1)');x.fillStyle=g;x.fillRect(0,0,w,h);
      x.strokeStyle=dk?'rgba(150,156,164,0.45)':'rgba(20,24,30,0.45)';x.lineWidth=Math.max(1,w*0.0016);for(const u of sm){x.beginPath();x.moveTo(u*w,0);x.lineTo(u*w,h);x.stroke();}
      x.strokeStyle='rgba(0,0,0,0.12)';for(const v of [0,0.5,1]){x.beginPath();x.moveTo(sm[0]*w,v*h);x.lineTo(0.97*w,v*h);x.stroke();}
      x.fillStyle=band||'#c8102e';for(const v0 of [0.15,0.65])x.fillRect(w*rd,h*v0,Math.max(2,w*0.006),h*0.2);
      x.fillStyle='rgba(0,0,0,0.25)';for(const v0 of [0.18,0.68]){x.fillRect(w*(rd-0.045),h*v0,w*0.012,h*0.03);}});
    return NMC[k]=paintMat({map:tex,roughness:0.3,metalness:0.12});}
  const tex=canvasTex(512,256,(x,w,h)=>{x.fillStyle=dk?'#1a1b1e':'#c3c7cc';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0.12)');g.addColorStop(0.5,'rgba(0,0,0,0)');g.addColorStop(0.85,'rgba(0,0,0,0.06)');g.addColorStop(1,'rgba(30,25,20,0.25)');x.fillStyle=g;x.fillRect(0,0,w,h);
    if(band){x.fillStyle=band;x.fillRect(w*0.15,0,w*0.07,h);}
    x.strokeStyle='rgba(0,0,0,0.25)';x.lineWidth=2;for(const u of [0.1,0.42,0.7]){x.beginPath();x.moveTo(u*w,0);x.lineTo(u*w,h);x.stroke();}
    x.strokeStyle='rgba(0,0,0,0.18)';for(const v of [0,0.5,1]){x.beginPath();x.moveTo(0.1*w,v*h);x.lineTo(0.95*w,v*h);x.stroke();}
    x.fillStyle='rgba(0,0,0,0.12)';for(let u=0.46;u<0.68;u+=0.045)x.fillRect(u*w,h*0.3,3,h*0.4);});
  return NMC[k]=paintMat({map:tex,roughness:0.34,metalness:0.2});}
// Flügel: Blechfelder, Rippen, metallische Nasenkante, dunklere Hinterkante (UV aus loft: u = Spannweite, v = um das Profil)
const WMC={};
function wingMat(col,opt){opt=opt||{};const key=col+'|'+JSON.stringify(opt);if(WMC[key])return WMC[key];const c=new THREE.Color(col);
  const tex=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#'+c.getHexString();x.fillRect(0,0,w,h);
    const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0.10)');g.addColorStop(0.06,'rgba(0,0,0,0)');g.addColorStop(0.44,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,0.22)');g.addColorStop(0.56,'rgba(255,255,255,0)');g.addColorStop(0.94,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0.12)');x.fillStyle=g;x.fillRect(0,0,w,h);
    if(opt.smooth)return;
    x.strokeStyle='rgba(0,0,0,0.13)';x.lineWidth=1.2;for(const v of [0.16,0.3,0.42,0.58,0.7,0.84]){x.beginPath();x.moveTo(0,v*h);x.lineTo(w,v*h);x.stroke();}
    x.strokeStyle='rgba(0,0,0,0.07)';for(let u=0;u<=1;u+=1/14){x.beginPath();x.moveTo(u*w,0.06*h);x.lineTo(u*w,0.94*h);x.stroke();}
    x.fillStyle='rgba(0,0,0,0.06)';for(let u=0.04;u<1;u+=1/28)for(const v of [0.23,0.36,0.64,0.77])x.fillRect(u*w,v*h,2,2);
    if(opt.walk){x.strokeStyle='rgba(30,30,30,0.35)';x.lineWidth=1.5;x.strokeRect(0.02*w,0.32*h,0.22*w,0.09*h);}});
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  const m=new THREE.MeshStandardMaterial({map:tex,roughness:opt.smooth?0.2:0.32,metalness:opt.smooth?0.06:0.38,side:THREE.DoubleSide,envMapIntensity:1.1});m.userData.col=col;m.userData.smooth=!!opt.smooth;return WMC[key]=m;}
const SMC={};function surfMat(m){const k=m.userData.col;if(SMC[k])return SMC[k];const c=new THREE.Color(k).multiplyScalar(0.94);return SMC[k]=new THREE.MeshStandardMaterial({color:c,roughness:m.userData.smooth?0.24:0.4,metalness:m.userData.smooth?0.05:0.3,side:THREE.DoubleSide});}
let SPINT=null;const spinTex=()=>SPINT||(SPINT=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#f2f3f4';x.fillRect(0,0,w,h);x.fillStyle='#1d1f22';for(let yy=0;yy<h;yy++){const u=((yy/h)*0.9)%1;x.fillRect(u*w,yy,w*0.07,1);}}));
// Entladungsstäbe an Hinterkanten
function wicks(parent,pts){const m=new THREE.MeshStandardMaterial({color:0x222428,roughness:0.6});for(const [x,y,z] of pts){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.02,0.32,5),m);c.rotation.x=Math.PI/2;c.position.set(x,y,z+0.16);parent.add(c);}}
// ---------- Fahrwerk (14.6): Reifen mit runder Flanke und Profilrillen, Felge mit Radbolzen, Federbein (Zylinder + Chromkolben), Drehmomentschere, Strebe, Drehgestell ----------
const TIREG={},HUBG={};let TIRET=null,HUBT=null;
// Schachtwand: grünlich-graue Grundierung mit Spanten, Nieten, Hydraulikleitungen und Kabelbündeln
let WELT2=null;function wellTex2(){if(WELT2)return WELT2;WELT2=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#8f968a';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle='#7a8176';x.fillRect(i*64,0,16,h);x.fillStyle='#a6ada0';x.fillRect(i*64+16,0,3,h);x.fillStyle='#5f655c';x.fillRect(i*64-2,0,3,h);}
    for(const y of [40,168]){x.fillStyle='#6d7369';x.fillRect(0,y,w,9);x.fillStyle='#a3a99d';x.fillRect(0,y,w,2);}
    for(const [y,c,d] of [[96,'#c9ced1',5],[106,'#b9a24a',4],[214,'#c9ced1',5],[226,'#3a3d40',7]]){x.fillStyle='#4b5049';x.fillRect(0,y+d,w,3);x.fillStyle=c;x.fillRect(0,y,w,d);for(let i=0;i<4;i++){x.fillStyle='#555b54';x.fillRect(i*64+5,y-2,5,d+4);}}
    x.fillStyle='#5b6158';for(let i=0;i<4;i++)for(let j=0;j<16;j++)x.fillRect(i*64+7,j*16+6,2,2);});WELT2.wrapS=WELT2.wrapT=THREE.RepeatWrapping;return WELT2;}
function gearMats(){if(M.chrome)return;
  TIRET=canvasTex(8,256,(x,w,h)=>{x.fillStyle='#1a1a1b';x.fillRect(0,0,w,h);const L=(a,b,c)=>{x.fillStyle=c;for(const s of[1,-1]){const y0=(1+s*a)/2*h,y1=(1+s*b)/2*h;x.fillRect(0,Math.min(y0,y1),w,Math.abs(y1-y0));}};
    L(0,.62,'#232324');/* Lauffläche: grau vom Belag */L(.62,.76,'#1d1d1e');for(const c of[.17,.50])L(c-.032,c+.032,'#070708');L(.955,.985,'#29292b');});
  // Felge: Lathe-UV u = Umfang, v = Profil von einer Seite zur anderen; ovale Kühllöcher mit Blick auf die Bremse, Schraubenkranz, dunkle Fuge am Felgenhorn
  HUBT=canvasTex(1024,256,(x,w,h)=>{x.fillStyle='#c9cdd1';x.fillRect(0,0,w,h);const gr=x.createLinearGradient(0,0,0,h);for(const[t,c]of[[0,'rgba(0,0,0,0)'],[.26,'rgba(0,0,0,.10)'],[.36,'rgba(0,0,0,.42)'],[.5,'rgba(0,0,0,.62)'],[.64,'rgba(0,0,0,.42)'],[.74,'rgba(0,0,0,.10)'],[1,'rgba(0,0,0,0)']])gr.addColorStop(t,c);x.fillStyle=gr;x.fillRect(0,0,w,h);
    for(const s of[0,1]){const V=v=>(s?1-v:v)*h;for(let i=0;i<10;i++){const cx=(i+.5)/10*w;x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(cx,V(.262),22,11,0,0,7);x.fill();x.fillStyle='#15171a';x.beginPath();x.ellipse(cx,V(.262),18,9,0,0,7);x.fill();x.fillStyle='#4a4038';x.fillRect(cx-9,V(.262)-2,18,3);/* Bremsscheiben dahinter */}
      for(let i=0;i<20;i++){const cx=(i+.25)/20*w;x.fillStyle='#73787e';x.beginPath();x.ellipse(cx,V(.325),7,3.6,0,0,7);x.fill();x.fillStyle='#e6e9ec';x.beginPath();x.ellipse(cx,V(.325)-.6,4.4,2.1,0,0,7);x.fill();}
      for(let i=0;i<8;i++){const cx=(i+.5)/8*w;x.fillStyle='#6d7278';x.beginPath();x.ellipse(cx,V(.105),13,3.4,0,0,7);x.fill();}
      x.fillStyle='rgba(20,22,25,.75)';x.fillRect(0,V(.402)-1.5,w,3);x.fillStyle='rgba(60,52,44,.16)';x.fillRect(0,Math.min(V(.2),V(.4)),w,.2*h);}});
  M.tire=new THREE.MeshStandardMaterial({map:TIRET,roughness:0.88,metalness:0,side:THREE.DoubleSide});
  M.hub=new THREE.MeshStandardMaterial({map:HUBT,roughness:0.38,metalness:0.65,side:THREE.DoubleSide});
  M.chrome=new THREE.MeshStandardMaterial({color:0xb4b8bb,roughness:0.3,metalness:.82,envMapIntensity:0.95});/* 16.34: vorher ein perfekter Spiegel – der Kolben zeigte nur Himmel und sah aus wie eine Lücke im Bein */
  M.gearPaint=new THREE.MeshStandardMaterial({color:0xb4bac0,roughness:0.48,metalness:0.25});
  M.wellDark=new THREE.MeshStandardMaterial({map:wellTex(),color:0xffffff,roughness:0.8,metalness:0.3,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});{const t=wellTex2();M.wellIn=new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.2,color:0xd5d8ce,roughness:0.85,metalness:0.1,side:THREE.DoubleSide,envMapIntensity:0.35});}
  {const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#9a9f98';x.fillRect(0,0,64,128);x.fillStyle='#7c817b';x.fillRect(0,0,64,6);x.fillRect(0,122,64,6);x.fillRect(0,60,64,5);x.fillStyle='#b4b9b1';x.fillRect(26,0,10,128);x.fillStyle='#666b66';x.fillRect(36,0,3,128);for(const y of [33,93]){x.fillStyle='#858a83';x.beginPath();x.arc(8,y,6,0,7);x.arc(54,y,6,0,7);x.fill();}
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;M.doorIn=new THREE.MeshStandardMaterial({map:t,roughness:0.65,metalness:0.2,side:THREE.BackSide});}/* 15.24: Innenseite mit Spanten */
  M.gearDark=new THREE.MeshStandardMaterial({color:0x6b7076,roughness:0.5,metalness:0.6});
  M.well=new THREE.MeshStandardMaterial({color:0xc8ccd0,roughness:0.6,metalness:0.2,side:THREE.DoubleSide});}
function tireGeo(r,w,rr=0.64){const k=r.toFixed(3)+'_'+w.toFixed(3)+'_'+rr.toFixed(3);if(TIREG[k])return TIREG[k];const ri=r*rr,h=w/2,s=f=>ri+(r-ri)*(f-0.64)/0.36;
  // 17.1: runder (52 Ecken), Schulter gewölbt, vier echte Längsrillen in der Lauffläche, Wulst und Zierring auf der Flanke
  const ti=Math.min(.012,(r-ri)*.045),H=[[ri,.80],[s(.70),.955],[s(.735),.985],[s(.755),.975],[s(.84),1],[s(.90),.955],[s(.945),.865],[s(.975),.745],[s(.992),.60]],RI=[.50,.17],hb=.035,M=[];for(const c of RI)M.push([r,c+hb],[r-ti,c+hb*.7],[r-ti,c-hb*.7],[r,c-hb]);
  const P=[...H.map(([a,b])=>[a,-b*h]),...M.map(([a,b])=>[a,-b*h]),...[...M].reverse().map(([a,b])=>[a,b*h]),...[...H].reverse().map(([a,b])=>[a,b*h])];
  const g=new THREE.LatheGeometry(P.map(([a,b])=>new THREE.Vector2(a,b)),52);{const p=g.attributes.position,U=g.attributes.uv;for(let i=0;i<p.count;i++)U.setXY(i,U.getX(i),(p.getY(i)/h+1)/2);}g.rotateZ(Math.PI/2);return TIREG[k]=g;}
function hubGeo(r,w,rr=0.64){const k=r.toFixed(3)+'_'+w.toFixed(3)+'_'+rr.toFixed(3);if(HUBG[k])return HUBG[k];const ri=r*rr*1.008,h=w/2,q=rr/0.64;
  const P=[[0.001,-h*0.62],[r*0.13*q,-h*0.62],[r*0.2*q,-h*0.5],[r*0.36*q,-h*0.46],[r*0.5*q,-h*0.56],[ri*0.97,-h*0.74],[ri,-h*0.82],[ri,h*0.82],[ri*0.97,h*0.74],[r*0.5,h*0.56],[r*0.36,h*0.46],[r*0.2,h*0.5],[r*0.13,h*0.62],[0.001,h*0.62]];
  const g=new THREE.LatheGeometry(P.map(([a,b])=>new THREE.Vector2(a,b)),40);g.rotateZ(Math.PI/2);return HUBG[k]=g;}
function wheel(r,w,parent,x,y,z,rr){gearMats();const g=new THREE.Group();g.add(new THREE.Mesh(tireGeo(r,w,rr),M.tire));g.add(new THREE.Mesh(hubGeo(r,w,rr),M.hub));
  g.position.set(x,y,z);g.userData.r=r;parent.add(g);return g;}
// Fahrwerksbein: g = Drehpunkt oben; Achse bei y=-len. o: len, ra (Zylinder), wr/ww (Rad), ax (Achsen), sp (Achsabstand), tw (halbe Spur), tl (Schere vorn -1/hinten 1),
// brace [x,y,z] (Ende der Strebe ab Drehpunkt), steer (lenkbar), cyl (Anteil Zylinder). Rückgabe {lo (federt), bg (Drehgestell), st (Lenkung)}
// Fahrwerksschacht von unten: dunkle Struktur mit Spanten, Längsträgern, Hydraulik- und Kabelleitungen (Tiefe durch Abdunkeln zum Rand)
let WELLT=null;function wellTex(){if(WELLT)return WELLT;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle='#24272b';x.fillRect(0,0,256,256);
  x.fillStyle='#34383d';for(let i=0;i<8;i++)x.fillRect(0,i*32+10,256,7);// Spanten (quer)
  x.fillStyle='#2e3236';for(const u of [48,128,208])x.fillRect(u-4,0,8,256);// Längsträger
  const pipe=(col,w,pts)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();};
  pipe('#9aa2aa',3,[[20,0],[24,90],[60,120],[66,256]]);pipe('#8b939b',2.5,[[30,0],[34,88],[70,118],[76,256]]);pipe('#b08a3a',2,[[180,0],[176,140],[150,170],[148,256]]);
  pipe('#7d858d',3,[[230,0],[226,256]]);pipe('#5f666d',4,[[100,0],[104,256]]);
  x.fillStyle='#6d747b';for(const [a,b] of [[60,40],[160,96],[90,200],[200,220]])x.fillRect(a,b,18,12);// Geräte/Aktuatoren
  const g=x.createRadialGradient(128,128,40,128,128,180);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0.65)');x.fillStyle=g;x.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return WELLT=t;}
// gewölbte Klappe, die der Rumpfunterseite folgt: Scharnier bei (hx,yh,zc), Breite in Richtung dir (±1), aussen weiss, innen grau
// gewölbtes Flächenstück knapp unter der Rumpfunterseite (Fahrwerksschacht von aussen)
function bellyPatch(body,x0,x1,z0,z1,botY,mat,off){const NX=8,NZ=3,pos=[],uv=[],idx=[];
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=z0+(z1-z0)*j/NZ;pos.push(x,botY(z,x)-off,z);uv.push(i/NX,j/NZ);}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);body.add(m);return m;}
// runde Radschacht-Öffnung im Bauch (A320-Familie: Räder liegen ohne Klappe im Schacht). Ausgefahren: dunkler Schacht;
// eingefahren: flach liegendes Rad (Reifenflanke + Felge), wie man es von unten am echten A320 sieht. Heller Dichtungsrand aussen.
let RIMM=null;const FACET={};function wheelFaceTex(k,rr){if(FACET[k])return FACET[k];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),C=128,R=C*k;
  x.fillStyle='#8e949b';x.fillRect(0,0,256,256);
  const g=x.createRadialGradient(C,C,R*rr,C,C,R);g.addColorStop(0,'#666b72');g.addColorStop(0.55,'#585d64');g.addColorStop(1,'#4b4f56');x.fillStyle=g;x.beginPath();x.arc(C,C,R,0,7);x.fill();
  x.strokeStyle='rgba(255,255,255,0.06)';x.lineWidth=2;for(const f of [0.78,0.9])if(f>rr){x.beginPath();x.arc(C,C,R*f,0,7);x.stroke();}
  const h=x.createRadialGradient(C-R*0.15,C-R*0.15,R*0.05,C,C,R*rr);h.addColorStop(0,'#dfe3e7');h.addColorStop(1,'#8e959c');x.fillStyle=h;x.beginPath();x.arc(C,C,R*rr,0,7);x.fill();
  x.strokeStyle='#6c737a';x.lineWidth=2;x.beginPath();x.arc(C,C,R*rr*0.72,0,7);x.stroke();
  x.fillStyle='#5d646b';for(let i=0;i<10;i++){const a=i/10*Math.PI*2;x.beginPath();x.arc(C+Math.cos(a)*R*rr*0.55,C+Math.sin(a)*R*rr*0.55,R*0.035,0,7);x.fill();}
  x.fillStyle='#c3c8cd';x.beginPath();x.arc(C,C,R*rr*0.3,0,7);x.fill();x.strokeStyle='#7b8289';x.stroke();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return FACET[k]=t;}
function wellDisc(body,cx,cz,r,wr,rr,botY,mat){const NA=36,NR=4,pos=[],uv=[],idx=[],rp=[],ri=[];
  pos.push(cx,botY(cz,cx)-0.014,cz);uv.push(0.5,0.5);
  for(let j=1;j<=NR;j++)for(let i=0;i<NA;i++){const a=i/NA*Math.PI*2,q=r*j/NR,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q;pos.push(x,botY(z,x)-0.014,z);uv.push(0.5+0.5*Math.cos(a)*j/NR,0.5+0.5*Math.sin(a)*j/NR);}
  for(let i=0;i<NA;i++)idx.push(0,1+i,1+(i+1)%NA);
  for(let j=1;j<NR;j++)for(let i=0;i<NA;i++){const a=1+(j-1)*NA+i,b=1+(j-1)*NA+(i+1)%NA,c=a+NA,d=b+NA;idx.push(a,c,b,b,c,d);}
  for(let i=0;i<NA;i++){const a=i/NA*Math.PI*2;for(const q of [r,r+0.05]){const x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q;rp.push(x,botY(z,x)-0.016,z);}}
  for(let i=0;i<NA;i++){const a=2*i,b=2*((i+1)%NA);ri.push(a,a+1,b,b,a+1,b+1);}
  const mk=(P,I,U)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(U)g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;};
  if(!RIMM)RIMM=new THREE.MeshStandardMaterial({color:0x6d7379,roughness:0.7,metalness:0.2,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const geo=mk(pos,idx,uv),k=Math.round(wr/r*50)/50,rk=Math.round(rr*50)/50;
  const fm=new THREE.MeshStandardMaterial({map:wheelFaceTex(k,rk),roughness:0.75,metalness:0.25,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const m=new THREE.Mesh(geo,mat),face=new THREE.Mesh(geo,fm),rim=new THREE.Mesh(mk(rp,ri),RIMM);body.add(m,face,rim);return {m,face,rim};}
// 15.16: Fahrwerksklappen in der Farbe des Rumpfbauchs (vorher immer weiss – bei «Nachtschwarz» und «Farbbauch» stachen sie heraus)
const DOORM={};function doorMat(){const L=LV||{},c=L.tpl==='schwarz'?'#141518':L.tpl==='bauch'?(L.c1||'#f8f8f7'):(L.base||'#f8f8f7');return DOORM[c]||(DOORM[c]=paintMat({color:new THREE.Color(c),roughness:0.3,metalness:0.08,side:THREE.DoubleSide}));}
// Fahrwerksschacht mit echter Tiefe: Decke + vier Wände, Unterkante folgt der Rumpfunterseite
function wellBox(body,x0,x1,z0,z1,botY,dep,mat,lo){const N=8,pos=[],uv=[],idx=[],zm=(z0+z1)/2,ya=botY(zm,x0),yb=botY(zm,x1),yT=lo?Math.max(Math.min(ya,yb)+dep,Math.max(ya,yb)+0.1):Math.max(ya,yb)+dep,/* lo: Tiefe ab der tiefsten Stelle – sonst ragt die Decke an der Flügelwurzel aus dem Rumpf */quad=(a,b,c,d,ua,ub)=>{const k=pos.length/3;pos.push(...a,...b,...c,...d);uv.push(ua,0,ub,0,ub,1,ua,1);idx.push(k,k+1,k+2,k,k+2,k+3);};
  const rx=lo>1?Math.sqrt(Math.max(0.5,lo*lo-yT*yT))-0.12:99,ct=x=>Math.max(-rx,Math.min(rx,x));/* oben innerhalb der Rumpfröhre bleiben */
  quad([ct(x0),yT,z0],[ct(x1),yT,z0],[ct(x1),yT,z1],[ct(x0),yT,z1],0,1);
  for(let i=0;i<N;i++){const u=i/N,v=(i+1)/N,xa=x0+(x1-x0)*u,xb=x0+(x1-x0)*v,za=z0+(z1-z0)*u,zb=z0+(z1-z0)*v,e=0.004;
    for(const z of [z0,z1])quad([xa,botY(z,xa)+e,z],[xb,botY(z,xb)+e,z],[ct(xb),yT,z],[ct(xa),yT,z],u,v);for(const x of [x0,x1])quad([x,botY(za,x)+e,za],[x,botY(zb,x)+e,zb],[ct(x),yT,zb],[ct(x),yT,za],u,v);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;body.add(m);return m;}
function bellyDoor(body,hx,zc,wid,len,dir,botY,mOut,mIn){const ZR=[0,0.06,0.14,0.26,0.42],RC=Math.min(0.45,wid*0.4,len*0.2),ZS=[...ZR.map(t=>t*RC/0.42),...[0.3,0.5,0.7].map(t=>t*len),...ZR.map(t=>len-t*RC/0.42).reverse()],NX=8,NZ=ZS.length-1,yh=botY(zc,hx),pos=[],pin=[],uvI=[],idx=[];
  // äussere Kante an beiden Enden gerundet (Radius RC)
  const wAt=q=>{const e=Math.min(q,len-q);return e>=RC?wid:wid-RC+Math.sqrt(Math.max(0,RC*RC-(RC-e)*(RC-e)));};
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=hx+dir*wAt(ZS[j])*i/NX,z=zc-len/2+ZS[j];uvI.push(ZS[j]/1.1,i/NX);const y=botY(z,x)-0.015;pos.push(x-hx,y-yh,z-zc);pin.push(x-hx,y-yh+0.03,z-zc);}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;if(dir>0)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);}
  const mk=P=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvI,2));g.setIndex(idx);g.computeVertexNormals();return g;};
  const hg=new THREE.Group();hg.position.set(hx,yh,zc);const o=new THREE.Mesh(mk(pos),mOut),n=new THREE.Mesh(mk(pin),mIn);o.castShadow=true;
  // Normalen nach unten (aussen): bei falscher Wicklung umdrehen
  const nz=o.geometry.attributes.normal;if(nz.getY(0)>0){for(const m of [o,n]){const I=m.geometry.index.array;for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t;}m.geometry.computeVertexNormals();}}
  // Randstreifen zwischen Aussen- und Innenhaut: Klappe hat sichtbare Dicke (3 cm) statt zwei loser Bleche
  {const ring=[];for(let i=0;i<=NX;i++)ring.push(i);for(let j=1;j<=NZ;j++)ring.push(j*(NX+1)+NX);for(let i=NX-1;i>=0;i--)ring.push(NZ*(NX+1)+i);for(let j=NZ-1;j>=1;j--)ring.push(j*(NX+1));
   const ep=[],ei=[];for(let k=0;k<ring.length;k++){const q=ring[k];ep.push(pos[q*3],pos[q*3+1],pos[q*3+2],pin[q*3],pin[q*3+1],pin[q*3+2]);}
   const n2=ring.length;for(let k=0;k<n2;k++){const a=2*k,b=2*((k+1)%n2);ei.push(a,a+1,b,b,a+1,b+1);}
   const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));eg.setIndex(ei);eg.computeVertexNormals();
   if(!M.doorEdge)M.doorEdge=new THREE.MeshStandardMaterial({color:0xc4c9cf,roughness:0.6,metalness:0.2,side:THREE.DoubleSide});hg.add(new THREE.Mesh(eg,M.doorEdge));}
  hg.add(o,n);body.add(hg);return hg;}
// Klappe am Hauptfahrwerksbein: Umriss im Seitenriss (z, y), 4 cm dick, leicht nach aussen gewölbt; aussen Rumpffarbe, innen Metall
function legDoor(w,yT,yB,sg,wide,mOut,mIn){const h=yT-yB,P=wide?[[-0.5,0],[-0.5,0.42],[-0.44,0.5],[-0.24,0.56],[-0.17,0.64],[-0.13,0.97],[-0.1,1],[0.2,1],[0.24,0.97],[0.36,0.6],[0.42,0.53],[0.5,0.48],[0.5,0]]:[[-0.5,0],[-0.5,0.62],[-0.44,0.72],[-0.28,0.96],[-0.22,1],[0.24,1],[0.3,0.96],[0.5,0.6],[0.5,0]];
  const ring=P.map(([z,y])=>[z*w,yT-y*h]),NY=8,rows=[];/* waagrechte Streifen zwischen linker und rechter Kante */
  const edge=(y,lf)=>{let best=lf?1e9:-1e9;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];if((a[1]-y)*(b[1]-y)>1e-9)continue;if(Math.abs(a[1]-b[1])<1e-6){best=lf?Math.min(best,a[0],b[0]):Math.max(best,a[0],b[0]);continue;}const z=a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]);best=lf?Math.min(best,z):Math.max(best,z);}return best;};
  const ys=[...new Set(ring.map(q=>+q[1].toFixed(4)))];for(let i=1;i<NY;i++)ys.push(yT-h*i/NY);ys.sort((a,b)=>b-a);for(const y of ys){const e=1e-4,yy=Math.min(yT-e,Math.max(yB+e,y));rows.push([y,edge(yy,true),edge(yy,false)]);}
  const K=6,mk=off=>{const pos=[],idx=[];for(const [y,a,b] of rows)for(let k=0;k<=K;k++){const z=a+(b-a)*k/K,q=2*z/w,v=(yT-y)/h;pos.push(sg*(off-0.05*q*q-0.1*v*v),y,z);}
    for(let j=0;j<rows.length-1;j++)for(let k=0;k<K;k++){const a=j*(K+1)+k,b=a+1,c=a+K+1,d=c+1;idx.push(a,c,b,b,c,d);}return [pos,idx];};
  const geo=(pos,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();return g;};
  const [po,io]=mk(0.02),[pi,ii]=mk(-0.02),G=new THREE.Group(),fl=I=>{const r=[];for(let i=0;i<I.length;i+=3)r.push(I[i],I[i+2],I[i+1]);return r;};
  const a=new THREE.Mesh(geo(po,sg>0?io:fl(io)),mOut),b=new THREE.Mesh(geo(pi,sg>0?fl(ii):ii),mIn);a.castShadow=true;a.receiveShadow=true;G.add(a,b);
  {const R2=[],m=rows.length;for(let j=0;j<m;j++)R2.push(j*(K+1));for(let k=1;k<=K;k++)R2.push((m-1)*(K+1)+k);for(let j=m-2;j>=0;j--)R2.push(j*(K+1)+K);for(let k=K-1;k>0;k--)R2.push(k);
   const ep=[],ei=[];for(const q of R2)ep.push(po[q*3],po[q*3+1],po[q*3+2],pi[q*3],pi[q*3+1],pi[q*3+2]);const n=R2.length;for(let k=0;k<n;k++){const a=2*k,b=2*((k+1)%n);ei.push(a,a+1,b,b,a+1,b+1);}G.add(new THREE.Mesh(geo(ep,ei),M.doorEdge||(M.doorEdge=new THREE.MeshStandardMaterial({color:0xc4c9cf,roughness:0.6,metalness:0.2,side:THREE.DoubleSide}))));}
  return G;}
function gearLeg(g,o,parts){gearMats();const {len,ra,wr,ww}=o,cyl=len*(o.cyl||0.56),ax=o.ax||1,tw=o.tw||wr*0.78,V=(a,b,c)=>new THREE.Vector3(a,b,c);
  const add=(par,geo,mat,px,py,pz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=true;par.add(m);return m;};
  add(g,new THREE.CylinderGeometry(ra,ra*1.06,cyl,16),M.gearPaint,0,-cyl/2,0);
  add(g,new THREE.CylinderGeometry(ra*1.16,ra*1.16,ra*0.55,16),M.gearPaint,0,-cyl+ra*0.28,0);
  add(g,new THREE.CylinderGeometry(ra*0.55,ra*0.55,ra*3.2,10).rotateZ(Math.PI/2),M.gearPaint,0,-ra*0.6,0);// Drehachse oben (Trunnion)
  const lo=new THREE.Group();g.add(lo);const st=o.steer?new THREE.Group():lo;if(o.steer)lo.add(st);
  const y1=-cyl+ra*1.3,pl=len-ra*0.2+y1;add(st,new THREE.CylinderGeometry(ra*0.7,ra*0.7,-pl+ra*0.2,14),M.chrome,0,(y1+(-len+ra*0.2))/2,0);
  // Drehmomentschere (zwei Lenker mit Knie)
  {const tl=o.tl||-1,A=V(0,-cyl+ra*0.6,tl*ra*1.05),K=V(0,(-cyl-len)/2+ra*0.4,tl*ra*2.5),B=V(0,-len+ra*(ax>1?0.9:1.6),tl*ra*0.95);
   strut(g,A,K,ra*0.2,M.gearDark);strut(st,K,B,ra*0.2,M.gearDark);add(st,new THREE.SphereGeometry(ra*0.28,8,6),M.gearDark,K.x,K.y,K.z);}
  if(o.brace){const A=V(0,-cyl*0.42,0),B=V(...o.brace),Kn=A.clone().lerp(B,0.52).add(V(0,-ra*0.6,0));strut(g,A,Kn,ra*0.34,M.gearPaint);strut(g,Kn,B,ra*0.34,M.gearPaint);
    add(g,new THREE.SphereGeometry(ra*0.42,10,8),M.gearDark,Kn.x,Kn.y,Kn.z);}
  let bg=null;const ws=[];
  if(ax>1){bg=new THREE.Group();bg.position.set(0,-len,0);st.add(bg);const sp=o.sp||wr*2.6,zs=[...Array(ax)].map((_,i)=>(i-(ax-1)/2)*sp);
    add(bg,new THREE.CylinderGeometry(ra*0.55,ra*0.55,sp*(ax-1)+ra*2.4,12).rotateX(Math.PI/2),M.gearPaint,0,0,0);
    add(bg,new THREE.SphereGeometry(ra*0.75,12,8),M.gearDark,0,0,0);
    for(const z of zs){add(bg,new THREE.CylinderGeometry(ra*0.42,ra*0.42,tw*2,10).rotateZ(Math.PI/2),M.gearDark,0,0,z);for(const x of [-tw,tw])ws.push(wheel(wr,ww,bg,x,0,z,o.rr));}}
  else{add(st,new THREE.CylinderGeometry(ra*0.42,ra*0.42,tw*2,10).rotateZ(Math.PI/2),M.gearDark,0,-len,0);for(const x of (o.single?[0]:[-tw,tw]))ws.push(wheel(wr,ww,st,x,-len,0,o.rr));}
  parts.wheels.push(...ws);return {lo,bg,st,ws};}
function strut(parent,a,b,r,mat){const d=b.clone().sub(a),len=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),mat||M.metal);m.position.copy(a).add(b).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());parent.add(m);return m;}
// Propellerblatt: verwundenes Profil, breiteste Stelle bei 35 %, runde Spitze, gelbe Warnspitze über die Textur
const BLG={};let BLM=null;
function bladeGeo(R){const k=R.toFixed(2);if(BLG[k])return BLG[k];const N=9,secs=[];
  for(let i=0;i<=N;i++){const f=0.14+0.86*i/N,ch=R*(0.075+0.09*Math.sin(Math.PI*Math.min(1,f*1.25))*(1-0.55*f))*(i===N?0.55:1);secs.push({x:f*R,y:0,z:-ch*0.35,c:ch,t:0.11-0.05*f});}
  const g=loft(secs);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const xr=p.getX(i)/R,b=(62-46*xr)*Math.PI/180,yy=p.getY(i),zz=p.getZ(i),a=Math.PI/2-b;p.setY(i,yy*Math.cos(a)-zz*Math.sin(a));p.setZ(i,yy*Math.sin(a)+zz*Math.cos(a));}
  g.rotateZ(Math.PI/2);g.computeVertexNormals();return BLG[k]=g;}
function bladeMat(){return BLM||(BLM=new THREE.MeshStandardMaterial({map:canvasTex(128,8,(x,w,h)=>{x.fillStyle='#202226';x.fillRect(0,0,w,h);x.fillStyle='#f2c200';x.fillRect(w*0.9,0,w*0.1,h);x.fillStyle='rgba(255,255,255,0.06)';x.fillRect(0,0,w,2);}),roughness:0.45,metalness:0.35,side:THREE.DoubleSide}));}
// 15.35 PC-12 NGX: dunkle Verbundblätter mit weisser Spitze und feinem rotem Ring
let BLW=null;function bladeMatW(){return BLW||(BLW=new THREE.MeshStandardMaterial({map:canvasTex(256,8,(x,w,h)=>{x.fillStyle='#1d1f23';x.fillRect(0,0,w,h);x.fillStyle='#b3202a';x.fillRect(w*0.9,0,w*0.02,h);x.fillStyle='#eceef0';x.fillRect(w*0.92,0,w*0.08,h);}),roughness:0.4,metalness:0.3,side:THREE.DoubleSide}));}
const chromSp=()=>M.chromeSp||(M.chromeSp=new THREE.MeshStandardMaterial({color:0xd6dade,roughness:0.2,metalness:0.6,envMapIntensity:1.3}));// polierter Spinner
function prop(parent,x,y,z,R,blades,col,spn){
  const g=new THREE.Group();g.position.set(x,y,z);const bl=new THREE.Group();
  for(let i=0;i<blades;i++){const b=new THREE.Mesh(bladeGeo(R),spn&&spn.tip?bladeMatW():bladeMat());b.rotation.z=i*Math.PI*2/blades;bl.add(b);}
  g.add(bl);const sm=col?col:paintMat({color:0xf3f4f5,roughness:0.3});
  // Spinner: Standard-Halbkugel oder vermessene Form (spn={r,f,b}: Radius, Länge vor und hinter der Blattebene)
  const spG=spn?(()=>{const pts=[];if(spn.og){/* 17.16: Spitzbogen mit runder Spitze (vorher kantiger Kegel, hinten in die Haube gesteckt) */for(let i=0;i<=30;i++){const q=(i/30)**1.8;pts.push(new THREE.Vector2(Math.max(.001,spn.r*Math.pow(1-(1-q)**1.75,.6)),-spn.f+(spn.f+spn.b)*q));}return new THREE.LatheGeometry(pts,48).rotateX(Math.PI/2);}for(let i=0;i<=16;i++){const u=i/16,zz=-spn.f+(spn.f+spn.b)*u,q=(zz+spn.f)/(spn.f+spn.b);pts.push(new THREE.Vector2(Math.max(0.001,spn.r*(i===0?0:(spn.r0||0)+(1-(spn.r0||0))*Math.pow(q,spn.p||0.62))),zz));}return new THREE.LatheGeometry(pts,24).rotateX(Math.PI/2);})():new THREE.SphereGeometry(R*0.16,20,12,0,Math.PI*2,0,Math.PI/2).scale(1,1.9,1).rotateX(-Math.PI/2);
  const sp=new THREE.Mesh(spG,sm);g.add(sp);
  const bp=new THREE.Mesh(new THREE.CylinderGeometry(spn?spn.r*1.01:R*0.162,spn?spn.r*1.03:R*0.17,spn&&spn.bp||R*0.05,spn&&spn.og?48:20).rotateX(Math.PI/2),M.metal);bp.position.z=spn?spn.b:R*0.02;g.add(bp);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(R*1.02,40),M.disc);disc.visible=false;g.add(disc);
  parent.add(g);return{g,bl,disc};
}
// einfache dunkle Scheiben für Verkehr und Abgestellte
function einlassAlt(body,V,x,X,Y,rx,ry){const dk=new THREE.MeshStandardMaterial({color:0x0c0d0f,roughness:0.85});for(const sd of [1,-1]){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,0.09,24).rotateX(Math.PI/2),dk);m.scale.set(rx,ry,1);m.position.copy(V(sd*x,X,Y));body.add(m);}}
export const lichtPos=n=>0.1+2.1*Math.min(1,Math.max(0,n)*1.5);
function navLights(parent,pts){
  const pu={uI:{value:2.2},uScale:{value:500},uFogD:{value:0.00003}};
  const pos=[],col=[],sz=[];pts.forEach(p=>{pos.push(...p.p);col.push(...p.c);sz.push((p.s||0.6)*0.6);});/* 17.7 (172): kleiner, am Tag kaum zu sehen */
  const P=makeGlow(pos,col,sz,pu);parent.add(P);return{P,u:pu,pts};
}

// ---------- Modelle ----------

// ---------- Airliner-Bausatz (LUIS-Flotte) ----------
const NAVY='#0b2545',RED='#d7263d';
// Rumpfprofil: Nase mit Ober-/Unterkante (halbe Rumpfhöhen) und eigener Breite (R) – nach Airbus-Seiten- und Draufsicht
// [s, oben, unten, halbe Breite]; s = Anteil der Nasenlänge
const NOSE={std:[[0,-0.35,-0.35,0],[0.004,-0.29,-0.41,0.055],[0.012,-0.25,-0.45,0.1],[0.03,-0.17,-0.5,0.17],[0.056,-0.09,-0.55,0.245],[0.11,0.04,-0.64,0.37],[0.22,0.2,-0.775,0.55],[0.33,0.3,-0.87,0.69],[0.44,0.39,-0.925,0.8],[0.54,0.6,-0.96,0.87],[0.64,0.79,-0.98,0.92],[0.8,0.935,-0.995,0.97],[0.9,0.985,-1,0.99],[1,1,-1,1]],
  // A320-Familie nach dem FG-Rumpfmodell (a320.fuselage.ac, Seite + Draufsicht vermessen): schlankere Nase, steile Frontscheibe, Spitze 0,3 H unter der Achse; Nasenlänge 6,2 m
  a320:[[0.0,-0.301,-0.301,0.0],[0.0048,-0.216,-0.373,0.082],[0.0129,-0.156,-0.433,0.145],[0.0242,-0.12,-0.481,0.183],[0.0403,-0.06,-0.529,0.234],[0.0645,-0.012,-0.577,0.297],[0.0968,0.06,-0.649,0.372],[0.1371,0.12,-0.709,0.436],[0.1774,0.168,-0.746,0.499],[0.2258,0.253,-0.782,0.574],[0.2823,0.433,-0.818,0.663],[0.3226,0.541,-0.854,0.726],[0.371,0.625,-0.866,0.764],[0.4194,0.709,-0.89,0.827],[0.4839,0.77,-0.905,0.865],[0.5645,0.842,-0.92,0.915],[0.6452,0.89,-0.932,0.928],[0.7419,0.938,-0.95,0.953],[0.8387,0.97,-0.97,0.968],[0.9194,0.99,-0.99,0.991],[1,1,-1,1]],
  a380:[[0.0,-0.38,-0.38,0],[0.0086,-0.24,-0.49,0.15],[0.0164,-0.195,-0.54,0.2],[0.0336,-0.145,-0.585,0.26],[0.05,-0.09,-0.625,0.31],[0.0836,-0.02,-0.695,0.375],[0.1336,0.1,-0.75,0.45],[0.1672,0.17,-0.785,0.495],[0.2095,0.265,-0.815,0.55],[0.2509,0.375,-0.84,0.61],[0.2931,0.47,-0.86,0.665],[0.3345,0.545,-0.885,0.715],[0.3767,0.625,-0.905,0.765],[0.4181,0.68,-0.925,0.8],[0.5026,0.77,-0.95,0.86],[0.5862,0.84,-0.97,0.905],[0.6698,0.9,-0.985,0.94],[0.7534,0.935,-0.995,0.965],[0.8371,0.97,-1,0.985],[0.9207,0.99,-1,0.995],[1.0,1,-1,1]],
  b747:[[0.0,-0.074,-0.074,0],[0.0179,0.055,-0.229,0.158],[0.0357,0.119,-0.302,0.264],[0.0714,0.22,-0.39,0.364],[0.1429,0.37,-0.512,0.455],[0.2143,0.5,-0.628,0.524],[0.2857,0.6,-0.7,0.636],[0.3571,0.78,-0.768,0.7],[0.4286,0.86,-0.824,0.76],[0.5714,0.94,-0.906,0.85],[0.7143,0.98,-0.955,0.915],[1.0,1,-1,1]],
  // A330/A340 nach Fotos: länger und spitzer als beim A320, Spitze tief, Oberkante zieht lang zur Cockpitscheibe hoch
  a330:[[0.0,-0.12,-0.12,0],[0.0084,-0.065,-0.2,0.075],[0.0157,-0.025,-0.23,0.1],[0.0241,0.0,-0.255,0.13],[0.0325,0.02,-0.275,0.15],[0.0482,0.055,-0.305,0.18],[0.0639,0.09,-0.34,0.215],[0.0807,0.125,-0.375,0.25],[0.1048,0.165,-0.42,0.295],[0.1289,0.205,-0.465,0.345],[0.1602,0.26,-0.515,0.4],[0.2012,0.375,-0.565,0.46],[0.241,0.485,-0.612,0.515],[0.2807,0.565,-0.655,0.57],[0.3217,0.635,-0.69,0.625],[0.3614,0.69,-0.73,0.675],[0.4012,0.735,-0.76,0.72],[0.4819,0.808,-0.83,0.79],[0.5627,0.86,-0.878,0.85],[0.6422,0.905,-0.91,0.9],[0.7229,0.945,-0.935,0.935],[0.8036,0.973,-0.958,0.965],[0.8831,0.99,-0.978,0.985],[1.0,1,-1,1]],
  // A350 nach Singapore-Seitenfoto ausgemessen (45 px/m, Spitze 1,26 m unter der Achse): Ober-/Unterkontur in H, Breite ~ halbe Höhe
  // L-350 (10.12., 3. Runde): aus dem FlightGear-A350XWB-900-3D-Modell (FGMEMBERS, Rumpf + Radom, nach Plänen gebaut) Station für Station ausgemessen –
  // Radom 0,8 m stumpf, volle Rumpfhöhe schon nach 9 m (vorher erst nach 11 m = zu lange, spitze Nase); Fenster und Türen bleiben an ihrem Ort
  // L-350 (10.12.) an der Airbus-Draufsicht nachgemessen: vordere Nase deutlich schmaler (vorher bis 0,13 R zu breit – wirkte von vorn knollig), Unterkante etwas flacher
  a350:[[0.0,-0.487,-0.487,0],[0.0027,-0.436,-0.522,0.039],[0.0091,-0.371,-0.571,0.092],[0.0373,-0.24,-0.668,0.194],[0.0737,-0.12,-0.735,0.285],[0.0828,-0.078,-0.75,0.309],[0.1191,0.013,-0.758,0.371],[0.1646,0.126,-0.776,0.438],[0.2283,0.36,-0.817,0.52],[0.2828,0.555,-0.844,0.593],[0.3465,0.67,-0.9,0.657],[0.4192,0.778,-0.965,0.725],[0.4738,0.835,-0.99,0.77],[0.5284,0.885,-1,0.814],[0.6093,0.94,-1,0.87],[0.6921,0.972,-1,0.92],[0.8194,1,-1,0.969],[0.9094,1,-1,0.99],[1.0,1,-1,1]]};
// monotone kubische Interpolation (kein Überschwingen)
function mono(xs,ys){const n=xs.length,d=[],m=new Array(n);for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(3*(xs[i+1]-xs[i-1]))/((2*xs[i+1]-xs[i]-xs[i-1])/d[i-1]+(xs[i+1]+xs[i]-2*xs[i-1])/d[i]);
  return x=>{let i=0;while(i<n-2&&x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*m[i+1];};}
const NOSEF={};
function noseFn(kind){if(NOSEF[kind])return NOSEF[kind];const T=NOSE[kind]||NOSE.std,xs=T.map(r=>r[0]);return NOSEF[kind]=[1,2,3].map(k=>mono(xs,T.map(r=>r[k])));}
function prof(R,nose,tailT,up,sy,kind,tp){sy=sy||1;const [fT,fB,fW]=noseFn(kind),st=[];
  const s1=(NOSE[kind]||NOSE.std)[1][0],c0=(fT(0)+fB(0))/2,c1=(fT(s1)+fB(s1))/2,h1=(fT(s1)-fB(s1))/2,w1=fW(s1);
  for(let k=0;k<=36;k++){const s=Math.pow(k/36,1.7),q=s<s1?Math.sqrt(s/s1):0,cc=c0+(c1-c0)*s/s1,top=s<s1?cc+h1*q:fT(s),bot=s<s1?cc-h1*q:fB(s),hh=Math.max(0.004,(top-bot)/2)*R*sy,r=Math.max(R*0.006,(s<s1?w1*q:fW(s))*R);
    const e={t:nose*s,r,y:(top+bot)/2*R*sy,sy:hh/r};
    // A330/A340: Cockpit-Kabine oben schmaler mit steilen Seitenwänden (von vorn sieht man die Seitenscheiben fast von der Kante)
    if(kind==='a330'||kind==='a350'){const pk=kind==='a350'?0.21:0.36,q=Math.max(0,1-Math.abs(s-pk)/(s<pk?pk:0.5));e.sxC=1-(kind==='a350'?0.05:0.15)*Math.pow(q,0.9);}
    st.push(e);}
  // eigenes Heck (Stationen in Metern ab Nase: [X, Oberkante, Unterkante, halbe Breite]); endet stumpf mit dem APU-Auslass
  if(tp){const L=tp.L,e=tp.pts.map(([X,top,bot,hw])=>({t:X/L,r:hw,y:(top+bot)/2,sy:(top-bot)/2/hw})),z=e[e.length-1];return[...st,...e,{t:z.t+0.0006,r:0.001,y:z.y,sy:1},{t:1,r:0.001,y:z.y,sy:1}];}
  return[...st,{t:tailT,r:R,sy},{t:tailT+(1-tailT)*0.3,r:R*0.86,y:R*0.14*up,sy},{t:tailT+(1-tailT)*0.65,r:R*0.52,y:R*0.4*up,sy},{t:0.985,r:R*0.2,y:R*0.58*up,sy},{t:1,r:R*0.12,y:R*0.6*up,sy}];}
// Verglasung als eigene, dem Rumpf folgende Fläche. Maske wird pro Pixel in (t, Winkel) berechnet.
const GC={};
function glassMat(tex,cabin){const m=new THREE.MeshStandardMaterial({map:tex,transparent:true,alphaTest:0.5,roughness:0.07,metalness:0.12,envMapIntensity:0.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  if(cabin){m.emissiveMap=cabin;m.emissive=new THREE.Color(1,0.78,0.5);m.emissiveIntensity=0;}return m;}
function patchGeo(L,PR,ta,tb,p0,p1,NT,NP,lift,swap){const pos=[],uv=[],idx=[];
  for(let j=0;j<=NT;j++){const t=ta+(tb-ta)*j/NT,r=lerpProf(PR,t,'r')+(lift||0.015),sx=lerpProf(PR,t,'sx'),yo=yOff(PR,t),q0=typeof p0==='function'?p0(t):p0,q1=typeof p1==='function'?p1(t):p1;
    const se=lerpProf(PR,t,'se'),seB=lerpProf(PR,t,'seB');
    for(let i=0;i<=NP;i++){const ph=q0+(q1-q0)*i/NP,cp=Math.cos(ph),f=seP(Math.sin(ph),cp,cp<0?seB:se);pos.push(r*sx*f*Math.sin(ph)*(cp>0?sxW(PR,t,cp):cabF(lerpProf(PR,t,'sxC'),cp)),r*syAt(PR,t,ph)*f*cp+yo,t*L-L/2);if(swap)uv.push(j/NT,i/NP);else uv.push(i/NP,1-j/NT);}}
  const inc=(typeof p1==='function'?p1(ta):p1)>(typeof p0==='function'?p0(ta):p0);for(let j=0;j<NT;j++)for(let i=0;i<NP;i++){const a=j*(NP+1)+i,b=a+1,c=a+NP+1,d=c+1;if(inc)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
function maskTex(W,H,fn,emis){W=Math.max(16,Math.round(W*TEXS));H=Math.max(16,Math.round(H*TEXS));const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),D=im.data;let e=null,E=null;if(emis){e=document.createElement('canvas');e.width=W;e.height=H;E=e.getContext('2d').createImageData(W,H);}
  for(let py=0;py<H;py++)for(let px=0;px<W;px++){const v=fn(px/W,py/H),o=(py*W+px)*4;if(!v){D[o+3]=0;continue;}D[o]=v[0];D[o+1]=v[1];D[o+2]=v[2];D[o+3]=E?255:v[3]??255;if(E&&v[3]){E.data[o]=255;E.data[o+1]=255;E.data[o+2]=255;E.data[o+3]=255;}}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;let te=null;if(e){e.getContext('2d').putImageData(E,0,0);te=new THREE.CanvasTexture(e);}return[t,te];}
// Cockpitscheiben: Band zwischen Höhe yl..yh, vorne ab t0, hinten bis back(Winkel), Pfosten bei posts (Grad)
function windshield(L,PR,R,o,key){
  const ta=o.ta,tb=o.tb,PA=(o.maxPd+4)*Math.PI/180,NT=40,NP=64;
  const g=patchGeo(L,PR,ta,tb,-PA,PA,NT,NP);
  if(!GC[key]){const fr=o.fr||0.035*R;
    GC[key]=maskTex(1024,512,(u,v)=>{const t=ta+(tb-ta)*v,ph=-PA+2*PA*u,pd=Math.abs(ph)*180/Math.PI,r=lerpProf(PR,t,'r'),sy=syAt(PR,t,ph),yo=yOff(PR,t),y=r*sy*Math.cos(ph)+yo;
      if(o.fn){const c=o.fn(t*L,y,Math.abs(ph)*r,pd);if(!c)return null;if(c===1)return[46,48,54];const k=Math.min(1,Math.max(0,(y-o.yl)/(o.yh-o.yl)));return[30+46*k,46+60*k,62+74*k];}
      const back=o.back(pd),yl=typeof o.yl==='function'?o.yl(t,pd):o.yl,yh=typeof o.yh==='function'?o.yh(t,pd):o.yh;if(!(y>yl&&y<yh&&t>o.t0&&t<back&&pd<o.maxPd))return null;
      const edge=Math.min(y-yl,yh-y)<fr||o.posts.some(q=>Math.abs(pd-q)<(o.pw||1.6))||(back-t)*L<fr*1.2||(t-o.t0)*L<fr;
      if(edge)return[46,48,54];const k=(y-yl)/(yh-yl);return[30+46*k,46+60*k,62+74*k];})[0];}
  const m=new THREE.Mesh(g,glassMat(GC[key]));m.castShadow=false;return m;
}
// ---------- Cockpitscheiben als echte Einzelscheiben ----------
// Frontscheiben werden in der Vorderansicht (x,y), Seitenscheiben in der Seitenansicht (u = Abstand zur Nasenspitze, y)
// als Vielecke mit runden Ecken beschrieben und pro Pixel auf die Rumpfoberfläche projiziert. Rahmen dunkel, Pfosten schmal.
function polyInset(P,d){const n=P.length;let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}const sg=A>0?1:-1,L=[];
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey)||1,nx=-ey/l*sg,ny=ex/l*sg;L.push([a[0]+nx*d,a[1]+ny*d,ex,ey]);}
  const out=[];for(let i=0;i<n;i++){const p=L[(i+n-1)%n],q=L[i],den=p[2]*q[3]-p[3]*q[2];if(Math.abs(den)<1e-9){out.push([q[0],q[1]]);continue;}const t=((q[0]-p[0])*q[3]-(q[1]-p[1])*q[2])/den;out.push([p[0]+p[2]*t,p[1]+p[3]*t]);}
  return out;}
function polySD(P,x,y){const n=P.length;let d=1e9;
  let inside=false;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ex=b[0]-a[0],ey=b[1]-a[1],wx=x-a[0],wy=y-a[1],t=Math.max(0,Math.min(1,(wx*ex+wy*ey)/(ex*ex+ey*ey||1)));
    d=Math.min(d,Math.hypot(wx-ex*t,wy-ey*t));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}/* 15.34: gilt auch für nicht ganz konvexe Scheiben – vorher blieb beim Föhn die Mitte der Scheiben weiss und nur ein schwarzer Ring stand da */
  return inside?-d:d;}
// 15.25 (28m): weit neben der Scheibe genügt der Abstand zum umschreibenden Rechteck (alle Schwellen liegen unter 0,25 m) – die Masken rechnen so
// rund fünfmal schneller; vorher brauchten sie beim Laden über 9 s
function roundPane(P,rc){const Q=polyInset(P,rc);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
  return (x,y)=>{const dx=x<x0?x0-x:x>x1?x-x1:0,dy=y<y0?y0-y:y>y1?y-y1:0;if(dx>0.25||dy>0.25)return dx>dy?dx:dy;return polySD(Q,x,y)-rc;};}
// Querschnitt: Halbbreite in Höhe y an der Stelle t
function halfW(PR,t,y){const r=lerpProf(PR,t,'r'),sx=lerpProf(PR,t,'sx'),yo=yOff(PR,t),hh=r*(y>yo?lerpProf(PR,t,'syT'):lerpProf(PR,t,'sy'));const c=(y-yo)/hh;if(Math.abs(c)>=1)return 0;const w=r*sx*Math.sqrt(1-c*c);return y>yo?w*sxW(PR,t,c):w*cabF(lerpProf(PR,t,'sxC'),c);}
function uAtWidth(PR,L,x,y,t0,t1){let a=t0,b=t1;if(halfW(PR,b,y)<x)return b*L;for(let k=0;k<40;k++){const m=(a+b)/2;if(halfW(PR,m,y)<x)a=m;else b=m;}return (a+b)/2*L;}
// Scheiben-Layout: Airbus (Unterkante waagrecht, hintere Seitenscheibe mit stark abfallender Oberkante) oder Boeing 747 (auf dem Oberdeck)
function paneLayout(C,PR,L,R,H){const k=1+(R/1.98-1)*0.3,nz=C.nose,F=[],S=[];
  if(C.panes)return{F:C.panes.F||[],S:C.panes.S,M:null,fr:0.03,rc:C.panes.rc||0.03,ta:C.panes.ta,tb:C.panes.tb,yg:C.panes.yg||[0,1],pil:{uB:-9,uT:-9,yob:0,yot:1,g:0}};
  // Frontscheiben in der Frontansicht (x = halbe Breite, y = Höhe), Seitenscheiben auf der Rumpfseite (u = Abstand ab Nase, y)
  // Seitenscheiben: vordere Kante folgt dem A-Pfosten, hintere Kanten nur leicht geneigt – keine verdrehten Vierecke
  // 747 nach Foto (Boeing, Seite): kleine, fast rechteckige Seitenscheiben (~0,45 m), Oberkante gerade, knapp unter der Buckel-Oberkante, helle Rahmen
  const a=C.hump?{yb:R*0.81,yt:R*0.95,xo:0.8,xt:0.66,w2m:0.47,w3m:0.42,drop:0.05,g:0.12,r0:0.02,r1:0.2,box:1,pilLean:0.45}
    :C.deck2?{yb:0.085*H,yt:0.22*H,xo:0.8*k,xt:0.74*k,w2:0.62,w3:0.46,drop:0.55,g:0.08,r0:0.003,r1:nz*1.6,ob:0,ot:0,uP:[2.68,2.97],
      // A380 nach Emirates-Seitenzeichnung: tief zwischen den Decks (0,08–0,22 H), Scheibe 2 vorne schräg, Scheibe 3 hinten schräg nach vorn geneigt
      sp:[[[2.68,0.085],[2.97,0.22],[3.15,0.22],[3.15,0.085]],[[3.28,0.08],[3.28,0.222],[3.46,0.222],[3.82,0.1],[3.8,0.08]]]}
    // A350 nach Fotos (Lufthansa Front, Singapore Seite): grosse Scheiben 0,17–0,46 H, Frontscheiben unten aussen tiefer (V in der Mitte),
    // Seitenscheibe 2 gerundet, Scheibe 3 klein mit runder Hinterkante, alles in dicker schwarzer «Waschbär»-Maske mit runder Hinterkante
    :C.ws==='a350'?{yb:0.15*H,yt:0.37*H,xo:0.4*R,xt:0.36*R,uP:[2.64,2.83],w2m:0.74,w3m:0.62,drop:0.3,g:0.08,r0:0.003,r1:nz*1.8,ob:0,ot:0,pst:0.035*R,vIn:0.1,round3:1}
    // A320-Familie nach Foto (Front, am Gate): grosse Frontscheiben, Unterkante zur Mitte hin abfallend («V»), Aussenkante fast senkrecht,
    // grosse erste Seitenscheibe, hintere Seitenscheibe oben stark abfallend; alles in einem schmalen schwarzen Rahmen
    // A330/A340 nach Fotos (SAS-Front, Swiss-Seite, Azul 3/4): Scheiben deutlich tiefer als beim A320 – Frontscheiben 0,18–0,37 H über der Rumpfachse,
    // Aussenkante bei 0,37 R; von vorn reicht die ganze Gruppe nur bis 0,63 R. Seitenscheibe 2 ~1,6× so lang wie hoch, Scheibe 3 länger mit runder Hinterkante
    :C.ws==='a330'?{yb:0.235*H,yt:0.43*H,xo:0.37*R,xt:0.352*R,w2m:0.198*H*1.05,w3m:0.198*H*1.0,drop:0.42,g:0.09,r0:0.003,r1:nz*1.8,ob:0,ot:0,pst:0.028*R,uP:[2.08,2.33],vIn:0.12,
      // A330-900/A340-300-Seitenzeichnung: Scheibe 1 (Front) schräg 1,39–2,19 m, Scheibe 2 vorne schräg/hinten senkrecht, Scheibe 3 hinten oben abgeschrägt, alle 0,235–0,43 H
      sp:[[[2.08,0.235],[2.33,0.43],[2.62,0.43],[2.62,0.235]],[[2.75,0.235],[2.75,0.43],[3.07,0.43],[3.34,0.33],[3.34,0.235]]],
      // neo: schwarze Maske wie gezeichnet – vorn spitz auf der Kontur, oben gerade, hinten rund, unten unter Scheibe 2/3 ausgebaucht
      mk:C.mask?[[1.36,0.228],[1.93,0.455],[2.5,0.475],[3.25,0.445],[3.43,0.33],[3.39,0.21],[3.1,0.172],[2.62,0.178],[2.1,0.2],[1.6,0.212]]:null}
    :C.ws==='a320'?{yb:0.27*H,yt:0.62*H,xo:0.99*k,xt:0.9*k,w2:0.9,w3:0.62,drop:0.45,g:0.07,r0:0.003,r1:nz*1.6,ob:0.06,ot:-0.03,vIn:0.08}
    :{yb:0.33*H,yt:0.575*H,xo:0.97*k,xt:0.82*k,w2:0.66,w3:0.5,drop:0.55,g:0.09,r0:0.003,r1:nz*1.6};
  const yb=a.yb,yt=a.yt,hgt=yt-yb,pst=a.pst??0.045*k,g=a.g*k,yob=yb+(a.ob??0.04)*hgt,yot=yt+(a.ot??-0.05)*hgt;// Aussenecken unten/oben
  let uB=uAtWidth(PR,L,a.xo,yob,a.r0,a.r1),uT=uAtWidth(PR,L,a.xt,yot,a.r0,a.r1),xo=a.xo;
  uT=Math.min(uT,uB+1.3*hgt);// A-Pfosten nicht flacher als ~37°
  if(a.pilLean!=null){uB=uT-(uT-uB)*a.pilLean;xo=halfW(PR,uB/L,yob)*0.995;}
  let xtt=a.xt;if(a.uP){uB=a.uP[0]-g;uT=a.uP[1]-g;xo=halfW(PR,uB/L,yob)*0.995;xtt=halfW(PR,uT/L,yot)*0.995;}// Stationen aus dem Seitenfoto (m ab Nasenspitze)
  F.push(a.vIn?[[pst,yb+a.vIn*hgt],[pst,yt-a.vIn*0.7*hgt],[xtt,yot],[xo,yob]]:[[pst,yb],[pst,yt],[xtt,yot],[xo,yob]]);
  const lean=0.12*hgt,w2=a.w2m??a.w2*k,w3=a.w3m??a.w3*k;
  // Scheibe 2: vorne am Pfosten, hinten fast senkrecht; oben mindestens 0,25 m breit
  let r2b=uB+g+w2;if(r2b+lean<uT+g+0.25*k)r2b=uT+g+0.25*k-lean;const r2t=r2b+lean;
  S.push([[uB+g,yob],[uT+g,yot],[r2t,yot-0.05*hgt],[r2b,yob-0.02*hgt]]);
  // Scheibe 3: kleiner, Oberkante fällt nach hinten ab, hintere Kante schräg
  const f3b=r2b+g,f3t=r2t+g,r3b=f3b+w3,r3t=Math.max(f3t+0.15*k,f3b+w3*0.55);
  S.push([[f3b,yob-0.02*hgt],[f3t,yot-0.07*hgt],[r3t,yt-a.drop*hgt],[r3b,yob-0.02*hgt]]);
  if(a.box){// 747: Scheibe 2 und 3 als Rechtecke (Hinterkanten senkrecht)
    S.length=0;let p2b=uB+g+w2;if(p2b<uT+g+0.25*k)p2b=uT+g+0.25*k;S.push([[uB+g,yob],[uT+g,yot],[p2b,yot],[p2b,yob]]);
    const f3=p2b+g;S.push([[f3,yob],[f3,yot-0.02*hgt],[f3+w3,yot-a.drop*hgt],[f3+w3,yob]]);
    return{F,S,fr:0.05*k,rc:0.035*k,ta:0.02,tb:Math.min(0.3,(f3+w3+0.5*k)/L),pil:{uB,uT,yob,yot,g}};}
  if(a.sp){// Seitenscheiben direkt aus der Seitenzeichnung (u in m ab Nasenspitze, y in H)
    S.length=0;for(const P of a.sp)S.push(P.map(([u,y])=>[u,y*H]));const ue=Math.max(...a.sp.flat().map(q=>q[0]));
    return{F,S,M:a.mk?a.mk.map(([u,y])=>[u,y*H]):null,fr:0.05*k,rc:0.045*k,ta:0.003,tb:Math.min(0.35,(ue+0.7*k)/L),pil:{uB,uT,yob,yot,g}};}
  if(C.ws==='a330'||C.ws==='a350'){// nach Azul-Foto: Scheibe 2 mit senkrechter Hinterkante, Scheibe 3 oben lange gerade, hinten grosser runder Bogen bis unten
    S.length=0;let p2b=uB+g+w2;if(p2b<uT+g+0.3*k)p2b=uT+g+0.3*k;
    S.push([[uB+g,yob],[uT+g,yot],[p2b+0.02*hgt,yot],[p2b,yob]]);
    const f3b=p2b+g,f3t=p2b+0.02*hgt+g,r3b=f3b+w3,cx=f3t+0.42*(r3b-f3t),cy=yob+0.08*hgt,ax=r3b-cx,by=yot-0.03*hgt-cy,P3=[[f3b,yob],[f3t,yot-0.01*hgt]];
    if(a.round3){// A350: Scheibe 3 als «D»: vordere Kante gerade, hinten Halbkreis
      P3.length=0;const cy3=(yob+yot)/2,ry=(yot-yob)/2*0.92,cx3=r3b-ry*0.9;P3.push([f3b,yob+0.04*hgt],[f3t,yot-0.04*hgt]);for(let i=0;i<=8;i++){const an=Math.PI/2-Math.PI*i/8;P3.push([cx3+ry*0.9*Math.cos(an),cy3+ry*Math.sin(an)]);}}
    else{for(let i=0;i<=6;i++){const an=Math.PI/2*(1-i/6);P3.push([cx+ax*Math.cos(an),cy+by*Math.sin(an)]);}P3.push([r3b-0.06*hgt,yob]);}S.push(P3);
    return{F,S,fr:0.05*k,rc:0.05*k,ta:0.003,tb:Math.min(nz*2.2,(r3b+0.5*k)/L),pil:{uB,uT,yob,yot,g}};}
  return{F,S,fr:0.05*k,rc:0.06*k,ta:C.hump?0.02:0.003,tb:Math.min(C.hump?0.3:nz*2.2,(r3b+0.5*k)/L),pil:{uB,uT,yob,yot,g}};}
function cockpitGlass(L,PR,R,C,key){const H=R*(C.sy||1),lay=paneLayout(C,PR,L,R,H),ta=lay.ta,tb=lay.tb,PA=(C.panes&&C.panes.pa||104)*Math.PI/180,k0=1+(R/1.98-1)*0.3;
  const g=patchGeo(L,PR,ta,tb,-PA,PA,C.panes?C.panes.nt||96:48,C.panes?128:96,C.panes?0.01:undefined);
  if(AI&&!GC[key])key+='|ai';/* Verkehr und abgestellte: halbe Auflösung genügt */
  if(C.offen)key+='|o';if(!GC[key]){const FP=lay.F.map(p=>roundPane(p,lay.rc)),SP=lay.S.map(p=>roundPane(p.p||p,lay.rc)),SS=lay.S.map(p=>p.side||0),PO=C.panes&&C.panes.post,MP=lay.M?roundPane(lay.M,0.16):null,FM=lay.M?(()=>{const f=lay.F[0],Hh=H;return roundPane([[0,f[0][1]-0.03*Hh],[0,f[1][1]+0.045*Hh],[f[2][0]+0.04,f[2][1]+0.045*Hh],[f[3][0]+0.04,f[3][1]-0.03*Hh]],0.06);})():null,fr=lay.fr,TW=AI?1024:2048,TH=AI?512:1024;
    const rows=[],st=(t)=>({r:lerpProf(PR,t,'r'),sx:lerpProf(PR,t,'sx'),sy:lerpProf(PR,t,'sy'),syT:lerpProf(PR,t,'syT'),sxT:lerpProf(PR,t,'sxT'),sxC:lerpProf(PR,t,'sxC'),se:lerpProf(PR,t,'se'),seB:lerpProf(PR,t,'seB'),yo:yOff(PR,t),z:t*L});
    const pos=(q,ph)=>{const c=Math.cos(ph),f=seP(Math.sin(ph),c,c<0?q.seB:q.se);return[q.r*q.sx*f*Math.sin(ph)*(c>0?sxF(q.sxT,c):1)*cabF(q.sxC,c),q.r*(c>0?q.syT:q.sy)*f*c+q.yo,q.z];};
    const yC=[0.05,0.065,0.07],yR=[0.13,0.16,0.17];// dunkel graugrün statt blau
    // 15.25 (28m): Blöcke von 16×16 Pixeln, deren Mitte mehr als 0,3 m neben jeder Scheibe liegt, ohne Rechnung durchsichtig lassen
    const rect=P=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}return[x0,x1,y0,y1];},rF=lay.F.map(rect),rS=[...lay.S.map(p=>rect(p.p||p)),...(lay.M?[rect(lay.M)]:[])],nrR=(Q,x,y)=>Q.some(q=>x>q[0]-0.3&&x<q[1]+0.3&&y>q[2]-0.3&&y<q[3]+0.3),BLK=new Map(),big=Math.hypot((tb-ta)*L/TH,2*PA*R/TW)*16>0.34;/* halbe Diagonale + 12 cm Rahmen < 30 cm */
    const nz=(P,Pp,Pt)=>{const ax=Pp[0]-P[0],ay=Pp[1]-P[1],az=Pp[2]-P[2],bx=Pt[0]-P[0],by=Pt[1]-P[1],bz=Pt[2]-P[2],nx=ay*bz-az*by,ny=az*bx-ax*bz,n2=ax*by-ay*bx,nl=Math.hypot(nx,ny,n2)||1;return(nx*P[0]<0?-n2:n2)/nl;},HD=Math.hypot((tb-ta)*L/TH,2*PA*R/TW)*11+0.012,RA=(C.ws==='a320'||C.ws==='a330'||C.ws==='a350'?0.125:C.mask?0.115:0.036)*Math.max(1,k0)+(C.panes&&C.panes.di||0);/* RA = breitester Rahmen */
    // Abstand zur nächsten Scheibe (negativ = im Glas). A-Pfosten als Trennlinie: davor nur Frontscheiben (Frontansicht), dahinter nur Seitenscheiben (Seitenansicht) – sonst laufen sie an der Ecke ineinander
    const abst=(P,nz2)=>{const ax=Math.abs(P[0]),uu=P[2],pl=lay.pil,uP=pl.uB+(pl.uT-pl.uB)*Math.min(1,Math.max(0,(P[1]-pl.yob)/(pl.yot-pl.yob||1)));let d=1e9;
      if(uu<uP+pl.g*0.5||(C.panes&&C.panes.fX!=null&&uu<C.panes.fX)){if(nz2<-0.05)for(const f of FP)d=Math.min(d,f(ax,P[1]));}
      if(uu>uP-pl.g*0.5){let ds=1e9;for(let i=0;i<SP.length;i++)if(!SS[i]||SS[i]*P[0]>0)ds=Math.min(ds,SP[i](uu,P[1]));d=Math.min(d,ds);}
      if(PO&&uu<PO[1]&&ax<PO[0]+0.012)d=Math.max(d,PO[0]>0.05?PO[0]-ax:ax<PO[0]?0.03:0.001);return d;};
    const blkFar=(u,v)=>{if(big)return false;const bi=Math.floor(u*TW/16),bj=Math.floor(v*TH/16),k=bi*1024+bj;let f=BLK.get(k);if(f===undefined){const P=pos(st(ta+(tb-ta)*(bj+0.5)*16/TH),-PA+2*PA*(bi+0.5)*16/TW);f=!nrR(rF,Math.abs(P[0]),P[1])&&!nrR(rS,P[2],P[1]);if(!f){/* 17.34: weit neben allen Rahmen oder tief in einer Scheibe braucht es keine genaue Rechnung – nur die Ränder zählen (Titlis und Alpina: 1,2 s beim ersten Losfliegen) */const ax=Math.abs(P[0]);let da=1e9;for(const g of FP)da=Math.min(da,g(ax,P[1]));for(const g of SP)da=Math.min(da,g(P[2],P[1]));if(MP)da=Math.min(da,MP(P[2],P[1]));if(FM)da=Math.min(da,FM(ax,P[1]));
      if(da>RA+HD)f=true;else{const t=ta+(tb-ta)*(bj+0.5)*16/TH,ph=-PA+2*PA*(bi+0.5)*16/TW;if(abst(P,nz(P,pos(st(t),ph+0.002),pos(st(t+(tb-ta)/TH),ph)))<-HD)f=C.offen?true:2;}}BLK.set(k,f);}return f;};
    const g0=lay.F[0]?lay.F[0][0][1]:lay.yg[0],g1=lay.F[0]?lay.F[0][1][1]:lay.yg[1],glas=y=>{const kk=Math.min(1,Math.max(0,(y-g0)/(g1-g0+1e-6)));return[yC[0]*255+kk*(yR[0]-yC[0])*255,yC[1]*255+kk*(yR[1]-yC[1])*255,yC[2]*255+kk*(yR[2]-yC[2])*255];};
    GC[key]=maskTex(TW,TH,(u,v)=>{const bf=blkFar(u,v);if(bf===true)return null;const t=ta+(tb-ta)*v,row=rows[Math.round(v*TH)]||(rows[Math.round(v*TH)]=[st(t),st(t+(tb-ta)/TH)]),ph=-PA+2*PA*u;
      const P=pos(row[0],ph);if(bf===2)return glas(P[1]);const Pp=pos(row[0],ph+0.002),Pt=pos(row[1],ph);
      const nz2=nz(P,Pp,Pt),ax=Math.abs(P[0]),uu=P[2],pl=lay.pil,uP=pl.uB+(pl.uT-pl.uB)*Math.min(1,Math.max(0,(P[1]-pl.yob)/(pl.yot-pl.yob||1))),d=abst(P,nz2);
      const di=C.panes&&C.panes.di||0;if(C.offen&&di){/* 17.22: Dichtung mit weichem Rand – sonst Treppen aus der Nähe */const e=Math.min(d+.011,di+.004-d)/.014;return e<-.5?null:[30,33,38,Math.round(255*Math.min(1,.5+e))];}if(d<(C.offen?-0.011:0)){if(C.offen)return null;/* 16.34: Glas liegt als eigene, durchsichtige Fläche darüber */return glas(P[1]);}
      // Rahmen in Rumpffarbe (durchsichtig -> Lack darunter), nur eine schmale dunkle Dichtung um jede Scheibe
      if(C.ws==='a320'||C.ws==='a330'||C.ws==='a350'){if(d<0.006*k0)return[24,27,31];if(d<0.019*k0)return[122,128,136];if(d<(C.ws==='a350'?0.075:C.mask&&!MP?0.12:0.05)*k0)return[13,15,18];if(MP&&MP(uu,P[1])<0)return[13,15,18];if(FM&&uu<uP+pl.g&&nz2<0.1&&FM(ax,P[1])<0)return[13,15,18];return null;}// schmaler schwarzer Rahmen, Pfosten schwarz, feine graue Linie an der Scheibe
      if(C.mask&&d<0.11*k0)return[20,22,26];if(C.hump){if(d<0.01*k0)return[46,48,52];if(d<0.032*k0)return[196,194,188];return null;}if(d<(di||0.022*k0))return[38,41,46];if(d<(di?di+0.005:0.034*k0))return[150,154,160];return null;})[0];}
  const m=new THREE.Mesh(g,cockpitGlassMat(GC[key]));m.castShadow=false;return m;}
// Innenverkleidung des Cockpits (nur von innen sichtbar): Wand mit Ausschnitten genau dort, wo aussen die Scheiben sitzen
function cockpitShell(L,PR,R,C,key){const H=R*(C.sy||1),lay=paneLayout(C,PR,L,R,H),PA=Math.PI,k0=1+(R/1.98-1)*0.3;
  // ganz vorne bis fast zur Nasenspitze und rundum geschlossen (vorher ab der ersten Scheibe und unten offen: man sah durch die Nase ins Freie)
  let ta=0.0015;while(ta<lay.ta&&lerpProf(PR,ta,'r')<0.16)ta+=0.0005;
  const te=(C.eye[2]+L/2)/L,tb=Math.min(0.4,te+2.6/L);
  const g=patchGeo(L,PR,ta,tb,-PA,PA,40,90,-0.05);
  if(!GC[key]){const FP=lay.F.map(p=>roundPane(p,lay.rc)),SP=lay.S.map(p=>roundPane(p.p||p,lay.rc)),TW=2048,TH=1024;
    const rows=[],st=(t)=>({r:lerpProf(PR,t,'r'),sx:lerpProf(PR,t,'sx'),sy:lerpProf(PR,t,'sy'),syT:lerpProf(PR,t,'syT'),sxT:lerpProf(PR,t,'sxT'),sxC:lerpProf(PR,t,'sxC'),se:lerpProf(PR,t,'se'),seB:lerpProf(PR,t,'seB'),yo:yOff(PR,t),z:t*L});
    const pos=(q,ph)=>{const c=Math.cos(ph),f=seP(Math.sin(ph),c,c<0?q.seB:q.se);return[q.r*q.sx*f*Math.sin(ph)*(c>0?sxF(q.sxT,c):1)*cabF(q.sxC,c),q.r*(c>0?q.syT:q.sy)*f*c+q.yo,q.z];};
    const boe=!!C.hump,wall=boe?[138,136,130]:[132,140,150],frm=boe?[70,70,68]:[62,68,76];
    GC[key]=softTex(TW,TH,(u,v)=>{const t=ta+(tb-ta)*v,row=rows[Math.round(v*TH)]||(rows[Math.round(v*TH)]=[st(t),st(t+(tb-ta)/TH)]),ph=-PA+2*PA*u;
      const P=pos(row[0],ph),Pp=pos(row[0],ph+0.002),Pt=pos(row[1],ph);
      const a1=[Pp[0]-P[0],Pp[1]-P[1],Pp[2]-P[2]],a2=[Pt[0]-P[0],Pt[1]-P[1],Pt[2]-P[2]];let nx=a1[1]*a2[2]-a1[2]*a2[1],nz2=a1[0]*a2[1]-a1[1]*a2[0];const nl=Math.hypot(nx,a1[2]*a2[0]-a1[0]*a2[2],nz2)||1;nx/=nl;nz2/=nl;
      if(nx*P[0]<0){nx=-nx;nz2=-nz2;}
      const ax=Math.abs(P[0]),uu=P[2];let d=1e9;
      const pl=lay.pil,uP=pl.uB+(pl.uT-pl.uB)*Math.min(1,Math.max(0,(P[1]-pl.yob)/(pl.yot-pl.yob||1)));
      if(uu<uP+pl.g*0.5||(C.panes&&C.panes.fX!=null&&uu<C.panes.fX)){if(nz2<-0.05)for(const f of FP)d=Math.min(d,f(ax,P[1]));}
      if(uu>uP-pl.g*0.5)for(const f of SP)d=Math.min(d,f(uu,P[1]));
      // weiche Kanten: Deckkraft steigt über 1 cm am Scheibenrand, Rahmen geht weich in die Verkleidung über
      const al=Math.min(1,Math.max(0,(d+0.004)/0.01));if(al<=0)return null;
      const fw=0.045*k0,q=Math.min(1,Math.max(0,(d-fw+0.005)/0.01));
      return[frm[0]+(wall[0]-frm[0])*q,frm[1]+(wall[1]-frm[1])*q,frm[2]+(wall[2]-frm[2])*q,al*255];});}
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:GC[key],transparent:false,alphaTest:0.5,side:THREE.BackSide,roughness:0.85,metalness:0.0}));m.castShadow=false;m.receiveShadow=false;m.name='cockpitShell';
  // Rückwand (Cockpittür) am hinteren Ende der Verkleidung: vorher offen, beim Blick nach hinten sah man durch den Rumpf ins Freie
  {const q={r:lerpProf(PR,tb,'r')-0.05,sx:lerpProf(PR,tb,'sx'),sy:lerpProf(PR,tb,'sy'),syT:lerpProf(PR,tb,'syT'),yo:yOff(PR,tb)},sh=new THREE.Shape();
   for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,c=Math.cos(a),x=q.r*q.sx*Math.sin(a),y=q.r*(c>0?q.syT:q.sy)*c+q.yo;if(i)sh.lineTo(x,y);else sh.moveTo(x,y);}
   if(!GC['ckDoor']){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),boe=!!C.hump;x.fillStyle=boe?'#8a8882':'#848c96';x.fillRect(0,0,256,256);
     x.fillStyle=boe?'#6e6c67':'#6a737d';x.fillRect(100,70,56,150);x.strokeStyle='rgba(0,0,0,0.35)';x.lineWidth=2;x.strokeRect(100,70,56,150);
     x.fillStyle='#1d2126';x.fillRect(121,98,14,10);x.fillStyle='#c8ccd1';x.fillRect(146,150,6,18);
     x.strokeStyle='rgba(0,0,0,0.18)';for(let k=0;k<4;k++){x.strokeRect(14,30+k*48,64,36);x.strokeRect(178,30+k*48,64,36);}
     const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;GC['ckDoor']=t;}
   const dg=new THREE.ShapeGeometry(sh);const pa=dg.attributes.position,uv=[];const w=q.r*q.sx,hT=q.r*q.syT,hB=q.r*q.sy;
   for(let i=0;i<pa.count;i++)uv.push(0.5+pa.getX(i)/(2*w),(pa.getY(i)-q.yo+hB)/(hT+hB));dg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));dg.translate(0,0,tb*L-L/2);
   const d=new THREE.Mesh(dg,new THREE.MeshStandardMaterial({map:GC['ckDoor'],side:THREE.DoubleSide,roughness:0.85}));d.name='cockpitDoor';m.add(d);}
  return m;}
// Textur mit weichem Alpha (v = [r,g,b,a] oder null)
function softTex(W,H,fn){W=Math.max(16,Math.round(W*TEXS));H=Math.max(16,Math.round(H*TEXS));const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),D=im.data;
  for(let py=0;py<H;py++)for(let px=0;px<W;px++){const v=fn(px/W,py/H),o=(py*W+px)*4;if(!v){D[o+3]=0;continue;}D[o]=v[0];D[o+1]=v[1];D[o+2]=v[2];D[o+3]=v[3]??255;}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
let CGM=new Map();function cockpitGlassMat(tex){if(CGM.has(tex))return CGM.get(tex);// dunkles, leicht grünlich-graues Glas mit mässiger Spiegelung (vorher zu blau und zu glänzend)
  const m=new THREE.MeshStandardMaterial({map:tex,color:0x9aa3a8,transparent:true,alphaTest:0.5,roughness:0.12,metalness:0.55,envMapIntensity:1.05,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});CGM.set(tex,m);return m;}
// Kabinenfenster einer Reihe (beide Seiten), echtes Glas mit Rahmen, nachts beleuchtet
function cabinGlass(L,PR,row,key,parts){
  if(row.list){row={...row,x0:Math.min(...row.list)/L,x1:Math.max(...row.list)/L};}
  const dph=row.dph||0.2,ta=Math.max(0.01,row.x0-0.8/L),tb=Math.min(0.99,row.x1+0.8/L);
  const PC=row.y!=null?(t=>{const r=lerpProf(PR,t,'r'),c=(row.y-yOff(PR,t))/(r*lerpProf(PR,t,'syT'));return Math.acos(Math.max(-1,Math.min(1,c)));}):(()=>row.a*2*Math.PI);
  if(!GC[key]){const W=Math.min(4096,Math.ceil((tb-ta)*L*(L<25?220:90))),H=L<25?192:128;/* 15.11: schärfere Fensterkanten (kleine Flugzeuge vorher 60 px/m → verschwommene Fenster) */
    GC[key]=maskTex(W,H,(u,v)=>{const tt=ta+(tb-ta)*u,phc=PC(tt),ph=phc-dph+2*dph*v;
      const r=lerpProf(PR,tt,'r'),sx=lerpProf(PR,tt,'sx'),sy=syAt(PR,tt,ph);
      const zl=tt*L,k=Math.round((zl-row.x0*L)/row.pitch);let xc=row.x0*L+k*row.pitch;
      const ex=row.list?row.list.reduce((b,z)=>Math.abs(zl-z)<Math.abs(zl-b)?z:b,1e9):row.extra&&row.extra.find(z=>Math.abs(zl-z)<row.pitch*0.5);
      if(ex!=null)xc=ex;else{if(xc<row.x0*L-0.01||xc>row.x1*L+0.01)return null;if(row.skip&&row.skip.some(([s0,s1])=>xc>s0*L&&xc<s1*L))return null;}
      const arc=(ph-phc)*r*(sx+sy)/2,dx=(zl-xc)/(row.ww/2),dy=arc/(row.wh/2),pw=row.pw||4,d=Math.pow(Math.pow(Math.abs(dx),pw)+Math.pow(Math.abs(dy),pw),1/pw);
      if(d<1){const k2=(1-dy)/2;if(row.dk)return[13+18*k2,14+19*k2,15+20*k2,1];return[24+34*k2,26+36*k2,28+38*k2,1];}if(d<(row.fr||1.22))return[196,201,208,0];return null;},true);}
  const [tex,em]=GC[key];
  for(const sd of (row.side?[row.side]:[1,-1])){const g=patchGeo(L,PR,ta,tb,t=>sd*(PC(t)+dph),t=>sd*(PC(t)-dph),Math.max(8,Math.ceil((tb-ta)*L/0.3)),8,0.015,true);
    const mat=glassMat(tex,em);const m=new THREE.Mesh(g,mat);m.castShadow=false;parts.body.add(m);{const xs=[];if(row.list)xs.push(...row.list);else{for(let k=0,n=Math.round((row.x1-row.x0)*L/row.pitch);k<=n;k++){const x=row.x0*L+k*row.pitch;if(!(row.skip&&row.skip.some(([a,b])=>x>a*L&&x<b*L))&&!(row.extra&&row.extra.some(z=>Math.abs(x-z)<row.pitch*.5)))xs.push(x);}if(row.extra)xs.push(...row.extra);}m.userData.fw={xs,ta,tb,L,NT:Math.max(8,Math.ceil((tb-ta)*L/0.3)),NP:8,ww:row.ww,wh:row.wh};}/* 17.1: kabfenster.js */(parts.cabin=parts.cabin||[]).push(mat);}
}
// Seitenleitwerk: UV aus der Seitenansicht, links und rechts lesbar
function finUV(g){const p=g.attributes.position;let z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){z0=Math.min(z0,p.getZ(i));z1=Math.max(z1,p.getZ(i));y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i));}
  const uv=[];for(let i=0;i<p.count;i++){const u=(p.getZ(i)-z0)/(z1-z0),v=(p.getY(i)-y0)/(y1-y0);uv.push(p.getX(i)>0?1-u:u,v);}
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const ix=g.index.array,R=[],Lf=[];for(let k=0;k<ix.length;k+=3){const cx=p.getX(ix[k])+p.getX(ix[k+1])+p.getX(ix[k+2]);(cx>=0?R:Lf).push(ix[k],ix[k+1],ix[k+2]);}
  g.setIndex([...R,...Lf]);g.clearGroups();g.addGroup(0,R.length,0);g.addGroup(R.length,Lf.length,1);}
const FINM={};
// ---------- L-350 mit der Aussenhaut des FlightGear-A350XWB-900 (GPL v2, siehe js/a350fg.js) ----------
// Rumpf (mit LUIS-Lackierung über eine eigene Abwicklung), Flügel, Leitwerk, Triebwerke; Ruder/Klappen/Spoiler beweglich.
const FGG={};
// 17.1: Türen und Frachttore der Vorlage sind kleiner als ihr Loch – in der Ritze sah man die schräge Laibung als graue Striche. Das Blech reicht jetzt 3 cm über den Rand und liegt 3 mm höher
function ueberdecken(g,D){const br=.03;g.computeBoundingBox();const b=g.boundingBox,cy=(b.min.y+b.max.y)/2,cz=(b.min.z+b.max.z)/2,hy=(b.max.y-b.min.y)/2,hz=(b.max.z-b.min.z)/2,p=g.attributes.position,n=g.attributes.normal;for(let v=0;v<p.count;v++){const nx=n.getX(v),ny=n.getY(v),nz=n.getZ(v),dy=(p.getY(v)-cy)/hy*br,dz=(p.getZ(v)-cz)/hz*br,d=dy*ny+dz*nz;p.setXYZ(v,p.getX(v)-d*nx+nx*.003,p.getY(v)+dy-d*ny+ny*.003,p.getZ(v)+dz-d*nz+nz*.003);}/* 17.14: Bemalung am neuen Ort neu ansetzen – sonst springt die Türlinie am Rand des Stücks um 3 cm */const yc=mitte(D),n0=D.nz??-D.L/2,uv=g.attributes.uv;for(let v=0;v<p.count;v++){const z=p.getZ(v),a=Math.atan2(p.getX(v),p.getY(v)-yc(z))/6.2831853;uv.setXY(v,(z-n0)/D.L,a<0?a+1:a);}
  /* 17.15: beim Vergrössern umgeklappte Dreiecke am Rand weglassen – bei der dritten Türe der L-330/L-340 lag eines als schwarzer Strich auf dem Rumpf */
  const I=[],J=g.index?g.index.array:null,N=J?J.length:p.count,V=THREE.Vector3,A=new V(),B=new V(),C=new V(),m=new V();for(let t=0;t<N;t+=3){const k=[0,1,2].map(e=>J?J[t+e]:t+e);A.fromBufferAttribute(p,k[0]);B.fromBufferAttribute(p,k[1]).sub(A);C.fromBufferAttribute(p,k[2]).sub(A);B.cross(C).normalize();m.set(0,0,0);for(const q of k)m.add(A.fromBufferAttribute(n,q));const rx=p.getX(k[0]),ry=p.getY(k[0])-yc(p.getZ(k[0]));if(B.dot(m)/3>.45&&(B.x*rx+B.y*ry)/Math.hypot(rx,ry)>.3/* Stirnflächen des Türblatts: dunkler Strich */)I.push(...k);}if(I.length<N)g.setIndex(I);}
// 17.10 (173): glatte Fläche der Flügelverkleidung, gemeinsam mit den Klappen des Hauptfahrwerks
const BAUCH={a339:0,a343:0,a346:0,a350:{b:'Cube.005',t:/^(Cube\.005|(left|right)\.main\.door\.3)$/,h:'Fuselage',ya:-1,sz:.7,st:9,nah:[.22,.5]},a380:{b:'bodyfairing',t:/^(bodyfairing|gear_cover_)/,h:'fuselage_',ya:-1.5,rm:6.5,sz:.4,nah:[.12,.34]},b777:{b:'Belly',t:/^(Belly|[LR]main\.geardoor)$/,h:'Fuselage',ya:-1.1,sz:.5,st:7,nah:[.12,.34]},b789:{b:'bodyfairing',t:/^(bodyfairing|[lr]hgearibdoor)$/,h:'fuselage#2',ya:-1.1,sz:.85,st:11,nah:[.2,.46]}};for(const k of ['a339','a343','a346'])BAUCH[k]={b:'Belly',t:/^(Belly|Gear[LR]Door|GearC)/,h:'Fuselage.001',ya:-.9,sz:.95,st:10.5};
const RAND320={a:1.975,b:2.066,oben:[[13.02,-1.5],[13.3,-1.08],[13.8,-.8],[14.5,-.6],[15.4,-.46],[16.4,-.41],[17.4,-.43],[18.4,-.51],[19.4,-.62],[20.4,-.74],[21.4,-.87],[22.4,-1.03],[23.4,-1.26],[24.6,-1.7]],unten:[[13.02,-2.07],[14.3,-2.07],[15.1,-1.75],[15.7,-1.1],[20,-1.1],[21.2,-1.35],[22.3,-1.75],[23.2,-2.07],[24.6,-2.07]]};
const istBauch=(D,n)=>/^(f\d:)?Belly/.test(n)||!!(D&&BAUCH[D.id]&&BAUCH[D.id].b===n),istBauchKlappe=(D,n)=>!!D&&(/^a2[01]n$/.test(D.id)?/^f\d:Gear[LR]Door$/.test(n):!!BAUCH[D.id]&&BAUCH[D.id].t.test(n)&&BAUCH[D.id].b!==n);
function bellyFeld(D,n){const B=BAUCH[D.id];if(B)return feld(D.id,D.parts.filter(q=>q.k==='skin'&&B.t.test(q.n)),{ya:B.ya,rm:B.rm||5,sz:B.sz||.34,st:(B.st||5.2)*Math.PI/180,rand:1.6+(B.sz||0),haut:D.parts.filter(q=>q.n===B.h),dz:D.X?D.X.part({k:'skin',n:B.b},[0,0,0],null)[0][2]:0});
  const v=n.split(':')[0]+':';const dz=D.X?D.X.part({k:'skin',n},[0,0,0],null)[0][2]:0,F=feld(D.id+v,D.parts.filter(q=>q.n===v+'Belly'||q.n===v+'GearLDoor'||q.n===v+'GearRDoor'),{a:1.975,b:2.066,ya:-.6,sz:.6,st:8*Math.PI/180,rand:2.2,dz:D.X?D.X.part({k:'skin',n},[0,0,0],null)[0][2]:0});if(!F.streif)F.streif=streifen(F,{...RAND320,dz});return F;}
function fgB64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint16Array(u.buffer);}
// 17.38 (236): Seitenleitwerk der Vorlagen war zu niedrig (L-787 16,15 statt 17,0 m, L-777 17,96 statt 18,5 m über Boden)
const FINH={b789:[2.2,1.095],b777:[2.7,1.056]};
function fgGeo(r,D,X){const key=(D?D.id:'')+'|'+r.n;if(FGG[key])return FGG[key];const q=fgB64(r.p),b=r.b;let pos=new Float32Array(q.length);for(let i=0;i<q.length;i++){const k=i%3;pos[i]=b[k]+q[i]/65535*(b[k+3]-b[k]);}
  let idx=fgB64(r.i),map=null,GL=null;/* 16.34: Haut der Verkehrsflugzeuge unterteilen und auf die weiche Fläche legen (haut.js) */{const F=D&&r.k==='skin'&&D.glatt&&!/[Gg]ear|door\.|LG_|bath|fairing|Belly/.test(r.n)?flaeche(D.glatt):null;if(F){const uq=r.u?Array.from(fgB64(r.u),v=>v/65535*1.5):null,ab=r.ao?atob(r.ao):null;GL=glatt(F,D.glatt,pos,idx,uq,ab?Float32Array.from({length:pos.length/3},(_,i)=>ab.charCodeAt(i)/255):null);pos=GL.pos;idx=GL.idx;}else if(D&&D.glatt&&(r.k==='win'||r.k==='grey')){const A=flaeche(D.glatt);if(A)pos=aufsetzen(A,pos,idx,r.k);}}
  if(D&&FINH[D.id]&&(r.k==='fin'||r.k==='rud')){const[y0,f]=FINH[D.id];for(let i=1;i<pos.length;i+=3)if(pos[i]>y0)pos[i]=y0+(pos[i]-y0)*f;}
  if(X)[pos,idx,map]=X.part(r,pos,idx);const n=pos.length/3,src=v=>map?map[v]:v;
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const uv=new Float32Array(n*2);
  if(GL&&GL.U){for(let v=0;v<n;v++){uv[2*v]=X?(pos[3*v+2]-(D.nz??-D.L/2))/D.L:GL.U[2*src(v)];uv[2*v+1]=GL.U[2*src(v)+1];}}else if(r.u){const uq=fgB64(r.u);for(let v=0;v<n;v++){uv[2*v]=X?(pos[3*v+2]-(D.nz??-D.L/2))/D.L:uq[2*src(v)]/65535*1.5;uv[2*v+1]=uq[2*src(v)+1]/65535*1.5;}}
  else if(r.tu){const uq=fgB64(r.tu);for(let v=0;v<n;v++){uv[2*v]=uq[2*src(v)]/65535;uv[2*v+1]=uq[2*src(v)+1]/65535;}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));/* immer gleiche Attribute für das Zusammenfassen (optimizeModel/bakeModel) */
  {const c=new Float32Array(n*3);if(GL&&GL.C){for(let v=0;v<n;v++)c[v*3]=c[v*3+1]=c[v*3+2]=GL.C[src(v)];}else if(r.ao){const b=atob(r.ao),hell=D&&D.id==='b748'?/^flap_compart/.test(r.n)?.86:/flap/.test(r.n)?.5:0:0;/* 17.14: Vorlage der L-747 hatte dunkelgraue Schienenverkleidungen und Klappen */for(let v=0;v<n;v++){const a=hell+(1-hell)*b.charCodeAt(src(v))/255;c[v*3]=c[v*3+1]=c[v*3+2]=a;}}else c.fill(1);g.setAttribute('color',new THREE.BufferAttribute(c,3));}/* vorberechnete Verdeckung (tools/fg_ao.mjs) */
  g.setIndex(new THREE.BufferAttribute(idx,1));if(GL){const w=new Float32Array(n*3);for(let v=0;v<n;v++)for(let e=0;e<3;e++)w[3*v+e]=GL.N[3*src(v)+e];g.setAttribute('wn',new THREE.BufferAttribute(w,3));}g=toCreasedNormals(g,Math.min(80,Math.max(r.cr,r.k==='skin'?D&&D.id==='cl415'?44/* scharfe Kimm */:75:['wing','stab','fin'].includes(r.k)?50:D&&D.id==='a350'&&r.k==='flap'?58/* 17.13: Schienenverkleidungen ohne Facetten */:0))*Math.PI/180);if(GL){const w=g.attributes.wn,q=g.attributes.normal;for(let i=0;i<q.count;i++)if(w.getX(i)*q.getX(i)+w.getY(i)*q.getY(i)+w.getZ(i)*q.getZ(i)>.72)q.setXYZ(i,w.getX(i),w.getY(i),w.getZ(i));g.deleteAttribute('wn');}/* 15.13: weiche Haut statt Facettenkanten («vercrackt») */;if(/^Fairing/.test(r.n)&&r.k==='wing'){g=toCreasedNormals(g,1.2);g=rund(g,3);}else if(r.k==='skin'&&istBauch(D,r.n)){if(D&&D.id==='a350')g=weich(rund(g,2),{n:14,farbe:1,min:.8});else if(D&&(LINIE.has(D.id)||BAUCH[D.id])){g=auflegen(rund(g,D.id==='a380'||D.id==='a350'?2:3),bellyFeld(D,r.n),{kragen:.16,nah:BAUCH[D.id]&&BAUCH[D.id].nah});if(D.id==='a380')randSteil(g,rumpfHaut(D),mitte(D));}else g=rund(g,2);}else if(r.k==='skin'&&D&&D.id!=='a350'&&istBauchKlappe(D,r.n))g=auflegen(rund(D.id[1]==='2'?g:aussen(g),D.id[1]==='2'?3:2),bellyFeld(D,r.n));else if(r.k==='skin'&&/^(f\d:)?(Door[LR]\d|Cargo\d)/.test(r.n))ueberdecken(g,D);/* 17.1: Verkleidungen der Klappenschienen und Pylone ohne Facetten */if(D&&D.id==='a380'&&r.n==='fuselage_')beule(g,-6,10);else if(D&&D.id==='b748'&&r.n==='fuselage_1')weicheNormalen(g,.6,7,-2.9,-.3);g.computeBoundingSphere();return FGG[key]=g;}
// L-340 Stretch = A340-600 aus dem A340-300-Modell: Rumpfeinsätze vor (12 Fensterteilungen) und hinter dem Flügel (10) – Flügel und Hauptfahrwerk wie beim Vorbild 32,9 m hinter dem Bugrad, Flügelwurzel-Einsatz (+1,575 m je Seite),
// grösseres Leitwerk; Schnitte zwischen zwei Fenstern, Fenster im Einsatz aus dem Nachbarstück kopiert
const S6={z1:-16.9,d1:6.36,z2:9.107,d2:5.3,wx:[3.2,4.8],wdx:1.575,wdy:0.15,wdz:1.0,fin:{y0:2.8,z0:17.7,sy:1.096,sz:1.06},stab:{z0:23.4,sx:1.093,sz:1.086}};
S6.s=(S6.d1-S6.d2)/2;
const s6z=z=>z+S6.s+(z<S6.z1?-S6.d1:z>S6.z2?S6.d2:0);
S6.part=(r,pos,idx)=>{const X=S6,k=r.k,n=pos.length/3;
  if(k==='skin'&&(r.n==='Fuselage.001'||r.n==='Belly')){for(let i=2;i<pos.length;i+=3)pos[i]=s6z(pos[i]);return [pos,idx,null];}
  if(k==='win'){const par=new Int32Array(n).map((_, i)=>i),f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a];}return a;};
    for(let t=0;t<idx.length;t+=3){par[f(idx[t+1])]=f(idx[t]);par[f(idx[t+2])]=f(idx[t]);}
    const lo=new Map(),hi=new Map();for(let v=0;v<n;v++){const c=f(v),z=pos[3*v+2];lo.set(c,Math.min(lo.get(c)??1e9,z));hi.set(c,Math.max(hi.get(c)??-1e9,z));}
    const zc=v=>{const c=f(v);return (lo.get(c)+hi.get(c))/2;},cp=v=>{const z=zc(v);return (z>=X.z1-X.d1&&z<X.z1)||(z>=X.z2&&z<X.z2+X.d2);};
    const P=[],M=[],nv=new Int32Array(n).fill(-1);for(let v=0;v<n;v++){const z=zc(v);P.push(pos[3*v],pos[3*v+1],pos[3*v+2]+s6z(z)-z);M.push(v);}
    const I=[...idx];for(let t=0;t<idx.length;t+=3){if(!cp(idx[t]))continue;for(let e=0;e<3;e++){const v=idx[t+e];if(nv[v]<0){nv[v]=M.length;P.push(pos[3*v],pos[3*v+1],pos[3*v+2]+X.s);M.push(v);}I.push(nv[v]);}}
    return [new Float32Array(P),new Uint16Array(I),M];}
  if(k==='wing'||k==='flap'||k==='ail'||k==='spoil'){for(let v=0;v<n;v++){const x=pos[3*v],t=Math.min(1,Math.max(0,(Math.abs(x)-X.wx[0])/(X.wx[1]-X.wx[0])));
    pos[3*v]+=Math.sign(x)*t*X.wdx;pos[3*v+1]+=t*X.wdy;pos[3*v+2]+=X.s+t*X.wdz;}return [pos,idx,null];}
  if(k==='fin'||k==='rud'){const F=X.fin;for(let v=0;v<n;v++){const y=pos[3*v+1];if(y>F.y0)pos[3*v+1]=F.y0+(y-F.y0)*F.sy;pos[3*v+2]=s6z(F.z0+(pos[3*v+2]-F.z0)*F.sz);}return [pos,idx,null];}
  if(k==='stab'||k==='elev'){const F=X.stab;for(let v=0;v<n;v++){pos[3*v]*=F.sx;pos[3*v+2]=s6z(F.z0+(pos[3*v+2]-F.z0)*F.sz);}return [pos,idx,null];}
  const z0=(r.b[2]+r.b[5])/2,dz=s6z(z0)-z0;for(let i=2;i<pos.length;i+=3)pos[i]+=dz;return [pos,idx,null];};/* Türen, Klappen, Schächte: als Ganzes */
// L-330neo = A330-900 aus dem A340-300-Modell (gleicher Rumpf und Flügel): Aussenflügel ab |x| 20 m gestreckt (Spannweite 64 m mit Sharklet),
// Winglet zum Sharklet umgeformt (3,7 m hoch, 12° nach aussen geneigt), kein Zentralfahrwerk
const N9={x0:20,k:1.196,tan:0.096,sw:0.55,yr:0.85,wh:1.7,sh:3.7,cant:0.208,ex:0.65};
N9.part=(r,pos,idx)=>{const X=N9,k=r.k,n=pos.length/3;
  if(k==='wing'||k==='flap'||k==='ail'||k==='spoil'){const wl=/^winglet/.test(r.n);
    for(let v=0;v<n;v++){const x=pos[3*v],ax=Math.abs(x),sg=Math.sign(x)||1;
      if(wl){const h=(pos[3*v+1]-X.yr)/X.wh,d=(28.77-X.x0)*(X.k-1),xr=28.77+d+(ax-28.77-h*1.2);/* Sharklet: höher, steiler, stärker gepfeilt */
        pos[3*v]=sg*(xr+h*X.sh*X.cant);pos[3*v+1]+=d*X.tan+h*(X.sh*0.978-X.wh);pos[3*v+2]+=d*X.sw+h*X.ex;continue;}
      if(ax>X.x0){const d=(ax-X.x0)*(X.k-1);pos[3*v]=sg*(ax+d);pos[3*v+1]+=d*X.tan;pos[3*v+2]+=d*X.sw;}}}
  return [pos,idx,null];};
// Modelle: L-350 (A350-900), L-340 (A340-300), L-340 Stretch (gestreckt), L-330neo (umgeformt)
const A350RIG={fin:'rudderfront',rud:'rudder',elev:['elevator.2','elevator.1'],ail:['aileron1','aileron2'],flaps:[['flap4','flap1'],['flap3','flap2'],['flap10','flap5'],['flap9','flap6'],['flap8','flap7']],spoil:Array.from({length:14},(_,i)=>'sb'+(i+1)),ndoorRe:'^lgdoor.*\\.2$'};
let FGD=null;
// 15.35: Randbogen des PC-12 NGX – die Flügelspitze wird weich nach oben und hinten gezogen (das FG-Modell zeigt den älteren, kurzen Bogen)
function pc12Tip(r,pos,idx){// 16.24: gerade Spitze der Vorlage ab x 7,50 weg – das Winglet entsteht als weich gebogene Fläche (fgSmall)
  if(r.n!=='ailes')return[pos,idx,null];const o=[];for(let t=0;t<idx.length;t+=3)if(Math.max(Math.abs(pos[3*idx[t]]),Math.abs(pos[3*idx[t+1]]),Math.abs(pos[3*idx[t+2]]))<7.505)o.push(idx[t],idx[t+1],idx[t+2]);return[pos,idx.constructor.from(o),null];}
function fgData(id){if(!FGD){FGD={a350:{...A350FG,id:'a350',rig:A350RIG,fillDoor:1},a343:{...A343FG,id:'a343'},b748:{...B748FG,id:'b748'},a380:{...A380FG,id:'a380'},b777:{...B777FG,id:'b777'},b789:{...B789FG,id:'b789'},cl415:{...CL415FG,id:'cl415'},pc12:{...PC12FG,id:'pc12',X:{part:pc12Tip}},f18d:{...F18DFG,id:'f18d'}};
    const L6=A343FG.L+S6.d1+S6.d2,inv=z=>{const s=S6.s;if(z<S6.z1-S6.d1+s)return z-s+S6.d1;if(z<S6.z1+s)return S6.z1;if(z<S6.z2+s)return z-s;if(z<S6.z2+S6.d2+s)return S6.z2;return z-s-S6.d2;};
    const yc3=z=>{const t=Math.min(A343FG.yc.length-1.001,Math.max(0,z+A343FG.L/2)),i=Math.floor(t);return A343FG.yc[i]+(A343FG.yc[i+1]-A343FG.yc[i])*(t-i);};
    // A320neo / A321neo: ein Modell, Rumpf je Variante (Präfix f0:/f1:), Leitwerk bei der A321 2,67 m weiter hinten
    for(const [id,pf,tdz] of [['a20n','f0:',0],['a21n','f1:',2.67]]){const V=A32NFG.variants[id],z0=V.nose+V.L/2,TAIL=new Set(['stab','fin','rud','elev']);
      FGD[id]={...A32NFG,id,L:V.L,yc:V.yc,parts:A32NFG.parts.filter(r=>!/^f\d:/.test(r.n)||r.n.startsWith(pf)),ck:A32NFG.ck.map(([d,y])=>[+(d-tdz*0.0262).toFixed(3),y]),kz:-tdz*0.0262,/* 16.25: Scheiben, Maske und Rahmenlinien nach Fotos: tools/pipeline/neo_front.py */rig:{...A32NFG.rig,ndoor:[pf+'GearNAftDoorL',pf+'GearNAftDoorR']},
        X:{part:(r,pos,idx)=>{const dz=-z0+(TAIL.has(r.k)?tdz:0);for(let i=2;i<pos.length;i+=3)pos[i]+=dz;return [pos,idx,null];}}};}
    FGD.a339={...A343FG,parts:A343FG.parts.filter(r=>!/^winglet/.test(r.n)),/* 15.34: eigene, weich gebogene Flügelspitze */id:'a339',X:N9,rig:{...A343FG.rig,ndoor:['GearNAftDoorL','GearNAftDoorR']},mask:[[1.525,0.715],[1.695,0.705],[1.857,0.692],[2.011,0.676],[2.156,0.656],[2.294,0.634],[2.442,0.617],[2.601,0.606],[2.770,0.600],[2.950,0.600],[3.098,0.604],[3.213,0.611],[3.295,0.623],[3.345,0.637],[3.386,0.660],[3.419,0.690],[3.442,0.727],[3.458,0.773],[3.466,0.821],[3.467,0.874],[3.461,0.930],[3.449,0.990],[3.429,1.049],[3.401,1.108],[3.366,1.166],[3.324,1.224],[3.269,1.269],[3.203,1.303],[3.125,1.325],[3.035,1.335],[2.936,1.342],[2.829,1.347],[2.712,1.348],[2.587,1.347],[2.475,1.343],[2.375,1.337],[2.288,1.328],[2.212,1.317],[2.133,1.308],[2.048,1.301],[1.958,1.296],[1.863,1.294],[1.763,1.264],[1.659,1.206],[1.551,1.121],[1.439,1.009],[1.354,0.917],[1.298,0.848],[1.270,0.799],[1.270,0.771],[1.312,0.748],[1.397,0.729]]};
    FGD.a346={...A343FG,id:'a346',nz:A343FG.nz+S6.s-S6.d1,/* 16.34: Nase 5,8 m weiter vorne – vorher sass die Lackierung (Türen, Schrift) um so viel zu weit hinten */L:L6,X:S6,yc:Array.from({length:Math.floor(L6)+6},(_,i)=>+yc3(inv(i-L6/2)).toFixed(3))};
    for(const k of ['a343','a339','a346','a350','a380','b748','b777','b789']){const D=FGD[k],t=hautTyp(k);if(!t)continue;D.glatt=t;D.ckN=ausschnitt(k);if(maske(k))D.mask=maske(k);D.parts=D.parts.filter(r=>!/^(CockpitWindows|Windshield|windscreen|Glass|Fuselage\.000)$/.test(r.n));}}
  return FGD[id];}
// Flügelschnitt der FG-Haut bei x = const: (z, unten, oben) aus den Dreiecken (ohne Verkleidungen, Klappenkanus, Winglets)
// 17.14: Rumpfhaut als Strahlziel, einmal je Modell; Höhe über der Mittelachse für einen Winkel der Lackierung
function rumpfHaut(D,li){const kk=li?'hautL':'hautS';if(D[kk])return D[kk];const L=D.parts.filter(r=>r.k==='skin'&&!/gear|cover|LG_|fairing|belly|bath/i.test(r.n)).map(r=>[fgGeo(r,D,D.X),0]);
  if(D.ckN){/* glatte Nase */const dz=D.id==='a346'?S6.s-S6.d1:0;L.push([kappe(D.glatt,(D.nz??-D.L/2)-dz,D.L),dz]);}/* 17.20: li = linke Seite (die Rümpfe von A330/A340 der Vorlage sind bis 12 cm unsymmetrisch) */if(li)for(const e of L){e[0]=e[0].clone();const p=e[0].attributes.position;for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));}return D[kk]=haut(L);}
function hoehe(D,a,z){const y=mitte(D)(z),d=rumpfHaut(D)(y,z,Math.sin(a*2*Math.PI),Math.cos(a*2*Math.PI));return y+(d||0)*Math.cos(a*2*Math.PI);}
const TUERG=new Map();
function tuerListe(id,C,D,L,alt){if(TUERG.has(id))return TUERG.get(id);ergaenzen(D);const n0=D.nz??-D.L/2,H=rumpfHaut(D),yc=mitte(D),y2=C.R<2.5?.19:hoehe(D,alt[1].a,n0+alt[1].x*L),nm=C.lay.doors.length,W=D.id==='a21n'?null:D.reihenY;const o=alt.map((d,i)=>{const z=n0+d.x*L,y=d.t==='III'?hoehe(D,d.a,z):D.id==='a350'?.685:W?W[i<nm?0:1]:y2,[b,h]=DOORT[d.t],yu=y-h/2,xu=H(yu,z,1,0)??H(yu,z+.3,1,0)??C.R*.9;void b;return{x:d.x,t:d.t,a:d.a,g:1,/* tiefster Winkel */au:Math.atan2(xu,yu-yc(z))/6.2831853,y:+y.toFixed(3)};});TUERG.set(id,o);tuerTeile(D,o,C,L,n0,H,yc);return o;}
// 17.20 (Punkte 139, 195): Türblätter, Notausstiege, Frachttüren, Deckel und Beschriftung als Teile auf der Haut (jettuer.js)
const DECKEL=[[1,.105,.405,.5,.36,2],[1,.148,.43,.34,.34],[1,.205,.39,.42,.3],[1,.262,.425,.62,.42,5],[1,.318,.4,.36,.3],[1,.612,.405,.44,.34],[1,.668,.43,.6,.4,4],[1,.762,.4,.38,.3],[1,.806,.37,.46,.34],[1,.872,.33,.36,.3],[-1,.112,.42,.42,.34,3],[-1,.172,.39,.34,.3],[-1,.232,.43,.5,.36,2],[-1,.33,.41,.4,.3],[-1,.602,.42,.5,.36],[-1,.66,.395,.36,.3],[-1,.772,.42,.62,.4,4],[-1,.84,.35,.4,.32],[-1,.89,.31,.32,.28]];
function tuerTeile(D,tl,C,L,n0,H,yc){const W0=[(C.wing.z0+L/2)/L,(C.wing.z0+C.wing.root+L/2)/L],R=C.R,cg=C.lay.cargo,frei=(t,a,b=0)=>!(t>W0[0]-.02-b/L&&t<W0[1]+.03+b/L&&a>.33),wf=(z,y)=>{let zs=0,ys=0,n=0,y0=9,y1=-9,z0=1e9,z1=-1e9;for(const r of D.parts.concat(D.neu||[]))if(r.k==='win'){const p=fgGeo(r,D,D.X).attributes.position;for(let i=0;i<p.count;i++){const a=p.getZ(i),b=p.getY(i);if(p.getX(i)<0||Math.abs(a-z)>.26||Math.abs(b-y)>.5)continue;zs+=a;ys+=b;n++;y0=Math.min(y0,b);y1=Math.max(y1,b);z0=Math.min(z0,a);z1=Math.max(z1,a);}}return n?{u:(z0+z1)/2-z,v:(y0+y1)/2-y,b:z1-z0,h:y1-y0}:null;};
  const tueren=tl.map(d=>{const[b,h]=DOORT[d.t],z=n0+d.x*L;if(d.t==='III'){/* um das Kabinenfenster herum */const w=wf(z,.6)||{u:0,v:0,b:.23,h:.33};return{z:z+w.u,y:.57+w.v,b,h,t:'III',fenster:{u:0,v:.03,b:w.b,h:w.h}};}return{z,y:d.y,b,h,t:d.t,r:d.t==='A35'?.17:.16};}),fracht=cg.map(([x,b,h])=>({z:n0+x,b,h,a:.385}));
  const deckel=DECKEL.filter(([s,t,a,b,hh])=>frei(t,a)&&!tl.some(d=>Math.abs(d.x-t)*L<(DOORT[d.t][0]+b)/2+.2&&a-hh/2/(2*Math.PI*R)<d.au+.012)&&!(s>0&&cg.some(([x,w])=>Math.abs(x/L-t)*L<(w+b)/2+.35))).map(([s,t,a,b,h,zeile])=>({s,z:n0+t*L,a,b,h,zeile}));
  D.fracht=()=>frachtTueren(H,yc,fracht,R>2.5);
  const T=jetTueren({H,HL:rumpfHaut(D,1),yc,n0,L,tueren,fracht,deckel,statik:[[.088,.335],[.7,.325]].filter(([t,a])=>frei(t,a)&&!tl.some(d=>Math.abs(d.x-t)*L<1.1&&d.t!=='III')).map(([t,a])=>({z:n0+t*L,a})),ventil:{z:n0+.722*L,a:.435}});for(const k in T)if(T[k]){FGG[D.id+'|tuer_'+k]=T[k];(D.neu=D.neu||[]).push({n:'tuer_'+k,k:'tuer',m:k});}}
// Fensterreihen und Flügelverkleidung, die dem Modell fehlen (L-747, L-380)
const REIHEN={b748:['l747',[0,2.66]],a380:['l380',null],b777:['l777',[.44]],b789:['l787',[.765]],a21n:['l320',[.58]]};
function ergaenzen(D){if(D.erg)return;D.erg=1;const Q=REIHEN[D.id];if(D.id==='a21n')fgFix(D);
  if(/^a2[01]n$/.test(D.id)){const n=D.parts.find(r=>/Belly$/.test(r.n)).n,yc=mitte(D),n0=-D.L/2;FGG[D.id+'|wurzel']=bellyFeld(D,n).streif((x,y,z)=>{const v=Math.atan2(x,y-yc(z))/6.2831853;return[(z-n0)/D.L,v<0?v+1:v];});D.neu=[{n:'wurzel',k:'skin'}];}
  if(!Q)return;const Lo=LAYOUT[Q[0]],n0=D.nz??-D.L/2,H=rumpfHaut(D),Y=D.reihenY=Q[1]||[hoehe(D,.253,-6),hoehe(D,.14,-6)];
  FGG[D.id+'|fenster']=fensterNetz(H,[{...Lo.win,y:Y[0],z:reihe(Lo.win,Lo.doors).map(z=>z+n0)},...(Lo.upper?[{...Lo.upper,y:Y[1],z:reihe(Lo.upper,Lo.upper.doors).map(z=>z+n0)}]:[])]);(D.neu=D.neu||[]).push({n:'fenster',k:'win'});D.ohneWin=1;
  if(D.id==='b748'){FGG['b748|wurzel']=wurzel747(H,D);D.neu.push({n:'wurzel',k:'skin'});}}
// ---------- 15.28 (28z): Fahrwerke und Klappen nach den FlightGear-Modellen ----------
// Klappen: Name im Modell, h = Scharnierkante (i innen, o aussen; wird aus dem Netz gelesen), d = Öffnungswinkel, k = Ablauf: D nur während der Bewegung offen, A bleibt bei ausgefahrenem
// Fahrwerk offen, L folgt dem Bein; leg = sitzt fest am Bein; p = hängt an einer anderen Klappe. well = Schacht [x0,x1,z0,z1 aus der Klappe + Rand, Tiefe]
// 17.30 (204): schmale Schlitze an der Unterseite der Vorlagen, gemessen mit tw/tief.js (Tiefenbild von unten). s = Stellen [z, x links, y, x rechts, y]; ein Streifen liegt 1 cm dahinter. zu = nur bei eingezogenem Fahrwerk
const SCHLITZ={a339:[{zu:1,s:[[-0.71,5.42,-1.792,5.58,-1.761],[-0.36,5.42,-1.761,5.62,-1.728],[-0.06,5.42,-1.73,5.6,-1.702],[0.29,5.42,-1.699,5.56,-1.669]]},{zu:1,s:[[0.51,5.34,-1.66,5.48,-1.649],[0.89,5.3,-1.634,5.46,-1.598]]},{zu:1,s:[[0.07,2.88,-2.425,3.08,-2.324],[0.46,2.92,-2.297,3.08,-2.28],[0.83,2.94,-2.264,3.08,-2.239]]},{s:[[1.65,2.88,-2.297,3.02,-2.116],[2.04,2.86,-2.276,3.02,-2.067],[2.33,2.84,-2.254,3.1,-2.001]]}],a346:[{zu:1,s:[[0.79,6.98,-1.644,7.12,-1.621],[1.16,6.98,-1.612,7.2,-1.578],[1.5,6.98,-1.578,7.18,-1.544],[1.87,6.98,-1.546,7.12,-1.52]]},{zu:1,s:[[2.05,6.9,-1.51,7.04,-1.501],[2.43,6.86,-1.484,7.02,-1.45]]},{zu:1,s:[[0.61,2.94,-2.262,3.08,-2.334],[0.98,2.92,-2.307,3.08,-2.289],[1.35,2.9,-2.345,3.08,-2.244]]},{s:[[2.17,2.88,-2.292,3.02,-2.121],[2.48,2.88,-2.233,3.02,-2.084],[2.74,2.86,-2.238,3,-2.051],[3.03,2.84,-2.244,3.34,-1.968]]}],a21n:[{s:[[-0.41,2,-1.275,2.14,-1.231],[-0.06,1.9,-1.668,2.14,-1.243],[0.22,1.9,-1.635,2.12,-1.241],[0.52,1.88,-1.634,2.12,-1.253],[0.75,1.86,-1.625,2.14,-1.262]]}],a20n:[{s:[[-1.15,1.92,-1.621,2.14,-1.233],[-0.82,1.9,-1.666,2.14,-1.243],[-0.52,1.9,-1.628,2.12,-1.24],[-0.24,1.88,-1.641,2.12,-1.252],[-0.01,1.86,-1.627,2.14,-1.261]]}],a350:[{zu:1,s:[[-1.41,5,-2.24,5.16,-2.223],[-1.02,5,-2.205,5.16,-2.177],[-0.68,5,-2.17,5.14,-2.142],[-0.34,5,-2.135,5.14,-2.104],[0,5,-2.1,5.14,-2.071],[0.34,5,-2.065,5.14,-2.04],[0.73,5,-2.03,5.14,-2.003]]},{s:[[-8.99,3.14,-2.564,3.28,-2.509],[-8.6,3.14,-2.583,3.28,-2.533],[-8.24,3.14,-2.614,3.28,-2.56],[-7.95,3.14,-2.645,3.28,-2.585]]}],b789:[{s:[[-7.87,3.05,-1.819,3.12,-1.648],[-7.48,3.05,-1.872,3.14,-1.728],[-7.16,3.05,-1.913,3.16,-1.801],[-6.82,3.05,-1.953,3.16,-1.849],[-6.48,3.07,-1.934,3.16,-1.897],[-6.16,3.05,-2.021,3.16,-1.942],[-5.82,3.07,-2.0,3.16,-1.973],[-5.5,3.07,-2.023,3.16,-1.99],[-5.16,3.07,-2.046,3.16,-2.008],[-4.82,3.07,-2.061,3.16,-2.024],[-4.5,3.09,-2.033,3.16,-2.007],[-4.21,3.09,-2.051,3.16,-1.986]]},{s:[[0.71,3.15,-2.025,3.22,-1.687],[1.08,3.15,-2.013,3.24,-1.675],[1.4,3.13,-2.068,3.22,-1.671],[1.74,3.13,-2.01,3.2,-1.671],[2.06,3.11,-2.034,3.2,-1.674],[2.33,3.07,-2.073,3.2,-1.677]]}]};SCHLITZ.a343=SCHLITZ.a339;
const FGKL=(()=>{const A32=pf=>({dz:0,doors:[{n:pf+'GearLDoor',h:'i',d:84,k:'D'},{n:pf+'GearRDoor',h:'i',d:84,k:'D'},{n:pf+'GearNFwdDoorL',h:'o',d:90,k:'D'},{n:pf+'GearNFwdDoorR',h:'o',d:90,k:'D'},{n:pf+'GearNAftDoorL',h:'o',d:80,k:'A'},{n:pf+'GearNAftDoorR',h:'o',d:80,k:'A'},{n:pf+'GearNDoorC',leg:'N'}],up:0.34,cut:{n:['Wings'],p:[[2.1,20.05],[2.1,20.5],[3.2,20.72],[4.12,20.72],[4.12,19.95],[3.2,19.95]]},well:[[pf+'GearLDoor',1.15],[pf+'GearRDoor',1.15]]});
  const A34=c=>({doors:[{n:'GearLDoor',h:'i',d:80,k:'D'},{n:'GearRDoor',h:'i',d:80,k:'D'},{n:'GearNFwdDoorL',h:'o',d:96,k:'D',toe:0.03},{n:'GearNFwdDoorR',h:'o',d:96,k:'D',toe:0.03},{n:'GearNAftDoorL',h:'o',d:80,k:'A'},{n:'GearNAftDoorR',h:'o',d:80,k:'A'},{n:'GearNDoorC',leg:'N'},
    ...(c?[{n:'GearCFwdDoorL',h:'o',d:90,k:'D'},{n:'GearCFwdDoorR',h:'o',d:90,k:'D'},{n:'GearCAftDoorL',h:'o',d:90,k:'A'},{n:'GearCAftDoorR',h:'o',d:90,k:'A'},{n:'GearCDoorC',leg:'C'}]:[])],well:c?[['GearCFwdDoorL+GearCFwdDoorR+GearCAftDoorL+GearCAftDoorR',1.45]]:[]});
  return{a20n:{g:'a32n',...A32('f0:')},a21n:{g:'a32n',nz:-4.27,...A32('f1:')},a339:{g:'a343',no:'C',ab:0.05,hub:0.16,...A34(0)},a343:{g:'a343',ab:0.05,hub:0.16,...A34(1)},a346:{g:'a343',ab:0.05,hub:0.2,...A34(1)},
    a350:{g:'a350',blm:0.75,doors:[{n:'left.main.door.3',h:'i',d:90,k:'D'},{n:'right.main.door.3',h:'i',d:90,k:'D'},{n:'left.main.door.2',k:'V'},{n:'right.main.door.2',k:'V'},{n:'lgdoor.left.front',h:'o',d:95,k:'D',toe:0.115},{n:'lgdoor.right.front',h:'o',d:95,k:'D',toe:0.115},{n:'lgdoor.left.front.2',h:'o',d:80,k:'A'},{n:'lgdoor.right.front.2',h:'o',d:80,k:'A'}],
      well:[['L',1.5,[-3.02,-0.85,-1.98,2.9]],['R',1.5,[0.85,3.02,-1.98,2.9]],['lgdoor.left.front+lgdoor.right.front',1.3,null,1.25],['lgdoor.left.front.2+lgdoor.right.front.2',1.2]]},
    b748:{g:'b748',blm:0.75,doors:[{n:'FLG_FL_in',h:'i',d:100,k:'D'},{n:'FLG_FL_out',h:'i',d:-155,k:'D',p:'FLG_FL_in'},{n:'FLG_FR_in',h:'i',d:100,k:'D'},{n:'FLG_FR_out',h:'i',d:-155,k:'D',p:'FLG_FR_in'},{n:'FLG_ML_out',h:'o',d:145,k:'D'},{n:'FLG_ML_in',h:'o',d:178,k:'D',p:'FLG_ML_out'},{n:'FLG_MR_out',h:'o',d:145,k:'D'},{n:'FLG_MR_in',h:'o',d:178,k:'D',p:'FLG_MR_out'},
        {n:'FLG_RL_in',h:'i',d:85,k:'A'},{n:'FLG_RL_out',h:'o',d:95,k:'A'},{n:'FLG_RR_in',h:'i',d:85,k:'A'},{n:'FLG_RR_out',h:'o',d:95,k:'A'},{n:'NLG_L_lg',h:'o',d:85,k:'D'},{n:'NLG_R_lg',h:'o',d:85,k:'D'},{n:'NLG_L_sm',h:'o',d:95,k:'A'},{n:'NLG_R_sm',h:'o',d:95,k:'A'}],cut:{n:['wing','wing#2','wing#3','wing_L','wing_R'],p:[[3.3,-2.85],[3.3,-1.65],[4.5,-1.6],[5.72,-1.75],[5.72,-2.75],[4.5,-2.9]]},
      well:[['FLG_FL_in+FLG_FL_out',1.6],['FLG_FR_in+FLG_FR_out',1.6],['FLG_ML_in+FLG_ML_out+FLG_RL_in+FLG_RL_out',1.6],['FLG_MR_in+FLG_MR_out+FLG_RR_in+FLG_RR_out',1.6],['NLG_L_lg+NLG_R_lg+NLG_L_sm+NLG_R_sm',1.5]]},
    a380:{g:'a380',blm:0.9,doors:[{n:'gear_cover_m_l',h:'i',d:104,k:'D',sl:[-0.3,0,-0.36]},{n:'gear_cover_m_r',h:'i',d:104,k:'D',sl:[-0.3,0,-0.36]},{n:'gear_cover_r_l1',h:'o',d:100,k:'D',fold:-150},{n:'gear_cover_r_l2',h:'o',d:80,k:'A',sl:[-0.1,0,0]},{n:'gear_cover_r_l3',h:'i',d:95,k:'D',fold:-150},{n:'gear_cover_r_r1',h:'o',d:100,k:'D',fold:-150},{n:'gear_cover_r_r2',h:'o',d:80,k:'A',sl:[-0.1,0,0]},{n:'gear_cover_r_r3',h:'i',d:95,k:'D',fold:-150},
        {n:'nosegrdoor_fl',h:'o',d:95,k:'D'},{n:'nosegrdoor_fr',h:'o',d:95,k:'D'},{n:'nosegrdoor_rl',h:'o',d:80,k:'A'},{n:'nosegrdoor_rr',h:'o',d:80,k:'A'},{n:'door1B',h:'o',d:65,k:'L'},{n:'door4B',h:'o',d:65,k:'L'},{n:'door2B',leg:'L'},{n:'door3B',leg:'R'}],
      well:[['gear_cover_m_l',1.9],['gear_cover_m_r',1.9],['gear_cover_r_l1+gear_cover_r_l3',2.6],['gear_cover_r_r1+gear_cover_r_r3',2.6],['nosegrdoor_fl+nosegrdoor_fr+nosegrdoor_rl+nosegrdoor_rr',1.7]]},
    b777:{g:'b777',blm:0.9,doors:[{n:'Lmain.geardoor',h:'i',d:75,k:'D'},{n:'Rmain.geardoor',h:'i',d:75,k:'D'},{n:'LFdoor',h:'o',d:90,k:'D'},{n:'RFdoor',h:'o',d:90,k:'D'},{n:'LRdoor',h:'o',d:85,k:'A'},{n:'RRdoor',h:'o',d:85,k:'A'},{n:'Lwing.geardoor',h:'o',d:88,k:'A'},{n:'Rwing.geardoor',h:'o',d:88,k:'A'},{n:'Lramdoor',h:'i',d:80,k:'A'},{n:'Rramdoor',h:'i',d:80,k:'A'}],
      well:[['Lmain.geardoor',1.7],['Rmain.geardoor',1.7],['LFdoor+RFdoor+LRdoor+RRdoor',1.6]],
      deckel:[[5.20,-1.83,.02],[4.52,-1.97,-.265],[4.01,-2.01,-.05],[3.27,-2.13,-.195],[3.0,-2.24,-.23],[3.0,-1.95,1.70],[3.27,-1.89,1.59],[3.27,-1.91,1.41],[4.52,-1.76,1.21],[5.20,-1.69,1.09]]},
    b789:{g:'b789',blm:0.85,doors:[{n:'lhgearibdoor',h:'i',d:88,k:'D'},{n:'rhgearibdoor',h:'i',d:88,k:'D'},{n:'lhfnosedoor',h:'o',d:85,k:'D'},{n:'rhfnosedoor',h:'o',d:85,k:'D'},{n:'lhnosedoor',h:'o',d:78,k:'A'},{n:'rhnosedoor',h:'o',d:78,k:'A'},{n:'lhibdoor',h:'o',d:80,k:'A'},{n:'rhibdoor',h:'o',d:80,k:'A'},{n:'lhobdoor',h:'o',d:80,k:'A'},{n:'rhobdoor',h:'o',d:80,k:'A'}],
      well:[['lhgearibdoor',1.6],['rhgearibdoor',1.6],['lhfnosedoor+rhfnosedoor+lhnosedoor+rhnosedoor',1.4]]},
    // PC-12: Räder liegen eingefahren sichtbar in den runden Schächten, nur das Bein hat eine Klappe. CL-415: Räder aussen in der Rumpfseite, Klappe unter dem Rad klappt nach aussen
    pc12:{g:'pc12',small:{m:[0.65,0.216,0.4],n:[0.445,0.159,0.36],dual:0,nd:0},doors:[{n:'porteG',hg:[[-2.36079,-0.5994,-1.35212],[-2.36079,-0.5849,-1.09829]],d:-85,k:'L'},{n:'porteD',hg:[[2.36079,-0.5994,-1.35212],[2.36079,-0.5849,-1.09829]],d:85,k:'L'},{n:'porteAG',h:'o',d:100,k:'A'},{n:'porteAD',h:'o',d:100,k:'A'}],well:[],bay:[[0.8,2.45,-1.8,-0.6],[-0.3,0.3,-4.9,-3.2]]},
    cl415:{g:'cl415',small:{m:[0.924,0.31,0.41],n:[0.486,0.2,0.36],dual:0,nd:0.24},doors:[{n:'trappeG',hg:[[-1.324,-1.192,0.747],[-1.324,-1.108,1.519]],d:160,k:'L'},{n:'trappeD',hg:[[1.324,-1.192,0.747],[1.324,-1.108,1.519]],d:-160,k:'L'},{n:'porteG',h:'o',d:100,k:'A'},{n:'porteD',h:'o',d:100,k:'A'}],well:[],bay:[[0.3,1.4,0,2.4],[-0.45,0.45,-6.6,-4.2]]}};})();
// Schacht-Innenflächen: Textur mit Spanten über die Weltlage (das Modell hat dort keine Abwicklung)
function fgWellGeo(g0){const key=g0.uuid+'|well';if(FGG[key])return FGG[key];const g=g0.index?g0.toNonIndexed():g0.clone();g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const a=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],x=p.getX(i),y=p.getY(i),z=p.getZ(i);uv[2*i]=(a[0]>a[1]&&a[0]>a[2]?z:a[1]>a[2]?z:x)/1.4;uv[2*i+1]=(a[1]>=a[0]&&a[1]>=a[2]?x:y)/1.4;}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return FGG[key]=g;}
// Platte aus einer Haut schneiden: Dreiecke mit Normale nach unten am konvexen Umriss [[x,z]…] teilen; g behält den Rest, Rückgabe = Platte
function cutSkin(g,poly,lim=-0.9){const q=g.index?g.toNonIndexed():g.clone(),K=Object.keys(q.attributes),A=K.map(k=>q.attributes[k]),ar=poly.reduce((s,a,i)=>{const b=poly[(i+1)%poly.length];return s+a[0]*b[1]-b[0]*a[1];},0),sg=ar>0?1:-1,Z=A.map(a=>a.itemSize),pi=K.indexOf('position'),ni=K.indexOf('normal');
  const rd=i=>A.map((a,k)=>Array.from(a.array.subarray(i*Z[k],(i+1)*Z[k]))),mixv=(u,v,t)=>u.map((x,k)=>x.map((y,e)=>y+(v[k][e]-y)*t)),rest=[],cut=[],xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]),bb=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  const fan=(P,O)=>{for(let i=1;i<P.length-1;i++)O.push(P[0],P[i],P[i+1]);};
  for(let t=0;t<A[0].count;t+=3){const T=[rd(t),rd(t+1),rd(t+2)],px=T.map(v=>v[pi][0]),pz=T.map(v=>v[pi][2]);if(T[0][ni][1]+T[1][ni][1]+T[2][ni][1]>lim||Math.max(...px)<bb[0]||Math.min(...px)>bb[1]||Math.max(...pz)<bb[2]||Math.min(...pz)>bb[3]){rest.push(...T);continue;}
    let P=T;for(let i=0;i<poly.length&&P.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],d=v=>sg*((b[0]-a[0])*(v[pi][2]-a[1])-(b[1]-a[1])*(v[pi][0]-a[0])),I=[],O=[];
      for(let e=0;e<P.length;e++){const u=P[e],w=P[(e+1)%P.length],du=d(u),dw=d(w);(du>=0?I:O).push(u);if(du>=0!==dw>=0){const m=mixv(u,w,du/(du-dw));I.push(m);O.push(m);}}
      if(O.length>2)fan(O,rest);P=I.length>2?I:[];}
    if(P.length>2)fan(P,cut);}
  const mk=V=>{const o=new THREE.BufferGeometry();K.forEach((k,j)=>{const f=new Float32Array(V.length*Z[j]);V.forEach((v,i)=>f.set(v[j],i*Z[j]));o.setAttribute(k,new THREE.BufferAttribute(f,Z[j]));});return o;};
  const r=mk(rest);g.setIndex([...Array(rest.length).keys()]);for(const k of K)g.setAttribute(k,r.attributes[k]);g.computeBoundingSphere();return cut.length?mk(cut):null;}
// Klappe innen: gleiche Form, 2,5 cm nach innen (entlang der Normalen) und am Rand gut 1 cm grösser (deckt die Fuge, gibt der Klappe Dicke)
function klBack(g){const key=g.uuid+'|kl';if(FGG[key])return FGG[key];const o=g.clone(),p=o.attributes.position,n=o.attributes.normal,c=[0,0,0],k=[0,0,0];g.computeBoundingBox();const b=g.boundingBox;['x','y','z'].forEach((e,i)=>{c[i]=(b.min[e]+b.max[e])/2;k[i]=1+0.024/Math.max(0.3,b.max[e]-b.min[e]);});
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=n.getX(i)*x+n.getY(i)*(y-1)>0?-0.032:0.032;p.setXYZ(i,c[0]+(x-c[0])*k[0]+n.getX(i)*d,c[1]+(y-c[1])*k[1]+n.getY(i)*d,c[2]+(z-c[2])*k[2]+n.getZ(i)*d);}
  p.needsUpdate=true;return FGG[key]=o;}
// Füllstücke und Beinklappen im Flügel: Verdeckung von der umliegenden Flügelunterseite übernehmen – sonst andere Farbe als der Flügel
function fgLikeWing(D,g,uv){const b=new THREE.Box3().setFromBufferAttribute(g.attributes.position).expandByScalar(1.1),S=[];for(const r of D.parts){if(r.k!=='wing'||/door|Gear|winglet|pylon|fairing|compart/i.test(r.n))continue;const q=fgGeo(r,D,D.X),p=q.attributes.position,n=q.attributes.normal,c=q.attributes.color;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(n.getY(i)>-0.75||x<b.min.x||x>b.max.x||z<b.min.z||z>b.max.z)continue;S.push([x,z,c.getX(i)]);}}
  if(S.length<4)return;const p=g.attributes.position,C=g.attributes.color,U=g.attributes.uv;for(let i=0;i<p.count;i++){let w=0,v=0;for(const q of S){const d=(q[0]-p.getX(i))**2+(q[1]-p.getZ(i))**2+0.05,e=1/(d*d);w+=e;v+=q[2]*e;}v/=w;if(C)C.setXYZ(i,v,v,v);}
  if(uv)for(let i=0;i<p.count;i++)U.setXY(i,uv[0],uv[1]);
  if(C)C.needsUpdate=true;U.needsUpdate=true;}
const KM={};
function fgGearMesh(m,mir,key){const k=key+(mir?'m':'');if(KM[k])return KM[k];const q=fgB64(m.p),b=m.b,pos=new Float32Array(q.length);for(let i=0;i<q.length;i++){const e=i%3;pos[i]=(b[e]+q[i]/65535*(b[e+3]-b[e]))*(mir&&e===0?-1:1);}
  const I=Array.from(fgB64(m.i));if(mir)for(let t=0;t<I.length;t+=3){const a=I[t+1];I[t+1]=I[t+2];I[t+2]=a;}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(I);g=toCreasedNormals(g,40*Math.PI/180);return KM[k]=g;}
// 16.24: Falttür (L-380): Die freie Hälfte klappt beim Schliessen nach oben weg – sonst fuhr die Klappe durch die schon ausgefahrenen Räder
function faltklappe(E,o,geo,H,q,F,inM){const p=geo.attributes.position;let x0=1e9,x1=-1e9;for(let i=0;i<p.count;i++){x0=Math.min(x0,p.getX(i));x1=Math.max(x1,p.getX(i));}const xm=(x0+x1)/2,frei=Math.abs(H.A.x-x0)<Math.abs(H.A.x-x1)?1:-1;
  const g1=geo.clone(),z=1e3,c=cutSkin(g1,frei>0?[[xm,-z],[x1+1,-z],[x1+1,z],[xm,z]]:[[x0-1,-z],[xm,-z],[xm,z],[x0-1,z]],9);if(!c)return;
  for(const m of [...E.g.children])if(m!==o)E.g.remove(m);o.geometry=g1;let y=0,n=0,yv=0,nv=0;const cp=c.attributes.position,zs=[1e9,-1e9];for(let i=0;i<cp.count;i++)if(Math.abs(cp.getX(i)-xm)<0.02){y+=cp.getY(i);n++;zs[0]=Math.min(zs[0],cp.getZ(i));zs[1]=Math.max(zs[1],cp.getZ(i));}y/=n||1;
  {let a=0,b=0,ka=0,kb=0;for(let i=0;i<cp.count;i++)if(Math.abs(cp.getX(i)-xm)<0.02){if(cp.getZ(i)<zs[0]+0.4){a+=cp.getY(i);ka++;}if(cp.getZ(i)>zs[1]-0.4){b+=cp.getY(i);kb++;}}yv=a/(ka||1);nv=b/(kb||1);}
  const A=new THREE.Vector3(xm,yv,zs[0]),B=new THREE.Vector3(xm,nv,zs[1]),h=new THREE.Group(),m=new THREE.Mesh(c,o.material);h.position.copy(A).sub(H.A);E.g.add(h);m.position.copy(A).negate();m.castShadow=true;h.add(m);
  const sm=[[],[]],KS=innenStoff();for(const [par,gg,at] of [[E.g,g1,H.A],[h,c,A]]){const g2=gg.index?gg.toNonIndexed():gg,bk=klBack(g2),I=innen(g2,bk);[[FGM.seam,bk,0],[KS.f,I.f,1],[KS.r,I.r,1]].forEach(([mt,ge,k])=>{const u=new THREE.Mesh(ge,mt);u.position.copy(at).negate();u.userData.nc=true;par.add(u);sm[k].push(u);});}
  const vis=k=>({set visible(v){for(const u of sm[k])u.visible=v;}});E.sm=[vis(0),vis(1)];F.doors.push({g:h,ax:B.sub(A).normalize(),d:-E.d/Math.abs(E.d)*q.fold*Math.PI/180,k:'F',r:E.r,sm:null});}
function fgGearBuild(D,body,parts,P,TR,botY,wellTop){gearMats();const K=FGKL[D.id],Q=GEARFG[K.g],SK=parts.fgSk||{},F=parts.fg={legs:[],doors:[]};
  const sz=D.X&&/^a2/.test(D.id)?()=>-(D.variants[D.id].nose+D.L/2):D.id==='a346'?z=>s6z(z)-z:()=>0,MAT={s:M.gearPaint,s0:M.gearPaint,c:M.chrome,d:M.gearDark,dl:M.gearDark,l:M.gearPaint,w:doorMat()},V=THREE.Vector3;
  const legs=[],zMain=sz(0);
  const mid=i=>i==='N'||i==='C';for(const L of Q.legs){if(K.no&&K.no.includes(L.id))continue;legs.push([L,false,L.id]);if(!mid(L.id))legs.push([L,true,L.id==='L'?'R':'B2']);}
  for(const [L,mir,id] of legs){const s=mir?-1:1,zA=L.ax.reduce((a,b)=>a+b[2],0)/L.ax.length,dz=sz(zA)+(id==='N'&&K.nz||0),uy=!mid(id)&&K.up||0,pt=q=>new V(q[0]*s,q[1]+uy,q[2]+dz),ax=q=>new V(q[0],q[1]*s,q[2]*s),c=pt(L.c);
    const g=new THREE.Group(),lo=new THREE.Group();g.position.copy(c);body.add(g);g.add(lo);
    const put=(i,par,at)=>{const m=Q.mesh[i],geo=fgGearMesh(m,mir,K.g+i),o=new THREE.Mesh(geo,MAT[m.m]||M.gearPaint);o.position.set(-at.x,uy-at.y,dz-at.z);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
    for(const i of L.up)put(i,g,c);for(const i of L.lo)put(i,lo,c);
    if(id==='N'&&K.g==='a343'){// 16.34 (Punkt 59): im Modell fehlt der Kolben des Bugrads (L-330neo, L-340, L-340 Stretch) – die Räder hingen ohne Verbindung unter dem Bein
      const b=new THREE.Box3(),u=new THREE.Box3(),q=new THREE.Box3();for(const o of lo.children){o.geometry.computeBoundingBox();b.union(q.copy(o.geometry.boundingBox).translate(o.position));}for(const o of g.children)if(o.isMesh){o.geometry.computeBoundingBox();u.union(q.copy(o.geometry.boundingBox).translate(o.position));}
      const zc=pt(L.ax[0]).z-c.z,y0=b.max.y-0.06,y1=u.min.y+0.75,m=new THREE.Mesh(new THREE.CylinderGeometry(0.088,0.088,y1-y0,18),M.chrome),n=new THREE.Mesh(new THREE.CylinderGeometry(0.128,0.128,0.16,18),M.gearPaint);m.position.set(0,(y0+y1)/2,zc);n.position.set(0,u.min.y+0.30,zc);for(const o of[m,n]){o.castShadow=o.receiveShadow=true;}lo.add(m);g.add(n);L.k343={y0,y1:u.min.y+0.30,zc};}
    const nose=id==='N',T=nose?TR.n:TR.m,r=T[0]/2,dual=nose?TR.nd:(id[0]==='B'||id==='C')&&TR.cdual||TR.dual;let bg=null,bc=c;
    if(L.bc){bc=pt(L.bc);bg=new THREE.Group();bg.position.copy(bc).sub(c);lo.add(bg);for(const i of L.bg)put(i,bg,bc);}
    for(const a of L.ax){const q=pt(a).sub(bc);if(bg&&!L.bz)q.y=0;const par=bg||lo;{const m=new THREE.Mesh(new THREE.CylinderGeometry(r*0.12,r*0.12,dual||T[1]*0.9,10).rotateZ(Math.PI/2),M.gearDark);m.position.copy(q);par.add(m);}for(const e of dual?[-1,1]:[0])parts.wheels.push(wheel(r,T[1],par,q.x+e*dual/2,q.y,q.z,T[2]));}
    const arms=[];for(const A of L.arms){const mm=Q.mesh[A.m].m;if(!A.ch.length){put(A.m,mm==='dl'?lo:g,c);continue;}let par=A.p==='w'?body:A.p==='b'?bg:g,at=A.p==='w'?new V():A.p==='b'?bc:c;const ch=[];for(const [cc,aa,d] of A.ch){const h=new THREE.Group(),pc=pt(cc);h.position.copy(pc).sub(at);par.add(h);ch.push({h,a:ax(aa).normalize(),d:d*Math.PI/180});par=h;at=pc;}put(A.m,par,at);arms.push(...ch);}
    const yb=(L.bc&&!L.bz?L.bc[1]:Math.min(...L.ax.map(a=>a[1])))+uy-r,base=-P.gearH-yb,bl=Math.max(-0.5,Math.min(K.blm||0.45,base));
    const G={id,g,lo,bg,c,zW:zA+dz,a:ax(L.a).normalize(),d:L.d*Math.PI/180,bt:(L.bt||0)*Math.PI/180,sl:L.sl?new V(L.sl[0]*s,L.sl[1],L.sl[2]):null,oa:L.oa?new V(L.oa[0]*s,L.oa[1],L.oa[2]).normalize():new V(0,1,0),arms,bl,dy:base-bl,oleo:r*(nose?0.45:0.5),bz:(L.bz||0)*s*Math.PI/180,stow:!!L.stow,ab:K.ab||0.005,hub:id==='N'&&K.hub||0,off:nose?0:id==='R'||id==='B2'?0.05:0.02,q:new THREE.Quaternion(),q0:new THREE.Quaternion().setFromAxisAngle(ax(L.a).normalize(),L.d*Math.PI/180).invert(),nose};
    if(L.k343){// Schere des Bugrads: obere und untere Hälfte treffen sich (die beiden Stücke im Modell zeigten aneinander vorbei)
      const {y0,y1,zc}=L.k343;for(const par of[g,lo])for(const o of [...par.children])if(o.isMesh&&o.material===M.gearDark&&o.geometry.boundingBox)par.remove(o);const ya=y0+0.02+G.bl*G.oa.y,ap=[zc+0.46,(y1-0.04+ya)/2],arm=(par,za,y,z2,y2)=>{const l=Math.hypot(z2-za,y2-y),o=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.055,l+0.05),M.gearDark);o.position.set(0,(y+y2)/2,(za+z2)/2);o.rotation.x=-Math.atan2(y2-y,z2-za);o.castShadow=true;par.add(o);};
      arm(g,zc+0.10,y1-0.04,ap[0],ap[1]);arm(lo,zc+0.10,y0+0.02,ap[0],ap[1]-G.bl*G.oa.y);}
    if(!AI)try{const zl=new V();for(const q of L.ax)zl.add(pt(q).sub(c));zl.divideScalar(L.ax.length);leitungen(g,zl,r,(dual||0)/2,nose,G.oa,L.ax.length>1);}catch(e){console.warn('Leitungen',e);}/* 17.1 */
    F.legs.push(G);}
  // Klappen
  const bx=new THREE.Box3(),GR={},inM=M.klIn||(M.klIn=new THREE.MeshStandardMaterial({color:0xb9beb4,roughness:0.7,metalness:0.15,side:THREE.BackSide}));
  const hinge=(geo,h)=>{const p=geo.attributes.position;let sx=0,e=h==='i'?1e9:-1e9;for(let i=0;i<p.count;i++)sx+=p.getX(i);sx=sx<0?-1:1;for(let i=0;i<p.count;i++){const a=p.getX(i)*sx;e=h==='i'?Math.min(e,a):Math.max(e,a);}
    const L=[];for(let w=0.05;w<0.6&&(L.length<2||Math.max(...L.map(q=>q[2]))-Math.min(...L.map(q=>q[2]))<0.3);w+=0.05){L.length=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)*sx-e)<w)L.push([p.getX(i),p.getY(i),p.getZ(i)]);}
    L.sort((a,b)=>a[2]-b[2]);const A=new V(...L[0]),B=new V(...L[L.length-1]);return{A,ax:B.sub(A).normalize(),sx,s:(h==='i'?-1:1)*sx};};
  const glatt=/^(a32n|a343|a350|b748|a380|b777|b789)$/.test(K.g),KL=innenStoff(),iG=(g,bk)=>{const k=g.uuid+'|kin';return FGG[k]||(FGG[k]=innen(g,bk));};
  for(const q of K.doors){const o=SK[q.n];if(!o)continue;if(glatt){const k=o.geometry.uuid+'|klg';o.geometry=FGG[k]||(FGG[k]=aussen(o.geometry));}let geo=o.geometry;if(!geo.userData.kl){geo.userData.kl=1;if(/^door\dB/.test(q.n))fgLikeWing(D,geo);
      if(D.id==='a350'&&/door\.3/.test(q.n)){const p=geo.attributes.position,n=geo.attributes.normal;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<1&&n.getY(i)<-0.3)n.setXYZ(i,0,-1,0);}}/* Fase an der Scharnierkante: hell glänzender Strich am Bauch */
    if(q.k==='V'){F.doors.push({m:o});continue;}/* kleines Deckblech über der Beinklappe: offen lag es als blaues Rechteck darauf */
    let dir=null;const add=(par,at)=>{par.add(o);o.position.copy(at).negate();const bk=klBack(geo),I=glatt?iG(geo,bk):null,n=I?new THREE.Group():new THREE.Mesh(bk,inM),u=new THREE.Mesh(bk,FGM.seam||(FGM.seam=new THREE.MeshBasicMaterial({color:0x54585d})));if(I)for(const [a,b] of [[I.f,KL.f],[I.r,KL.r]]){const q=new THREE.Mesh(a,b);q.userData.nc=true;q.receiveShadow=true;n.add(q);}for(const e of [n,u]){e.position.copy(o.position);e.userData.nc=true;par.add(e);}sm=[u,n];};let sm=null;
    if(q.leg){const G=F.legs.find(l=>l.id===q.leg);if(!G)continue;const g=new THREE.Group();g.position.copy(G.c);body.add(g);add(g,G.c);F.doors.push({g,leg:G,sm});GR[q.n]={g,A:G.c};continue;}
    const H=q.hg?{A:new V(...q.hg[0]),ax:new V(...q.hg[1]).sub(new V(...q.hg[0])).normalize(),sx:q.hg[0][0],s:1}:hinge(geo,q.h),g=new THREE.Group(),par=q.p?GR[q.p]:null;dir=H.s;if(glatt&&!par&&/^(a350|a380)$/.test(K.g)&&!/nose|door\.[34]/.test(q.n)){const k=geo.uuid+'|zip',Zp=k in FGG?FGG[k]:(FGG[k]=zipfel(geo,H.A,H.ax,K.g==='a350'?.88:.62));if(Zp){geo=o.geometry=Zp.k;const r=new THREE.Mesh(Zp.z,o.material);r.receiveShadow=true;body.add(r);F.doors.push({m:r});/* nur bei geschlossener Klappe sichtbar */}}if(glatt&&/^(a343|a350|a380)$/.test(K.g)){const k=geo.uuid+'|lip';o.geometry=FGG[k]||(FGG[k]=lippe(geo));if(q.h==='i'&&K.g==='a350'){const b=FGG[k+'b']||(FGG[k+'b']=scharnierBlech(geo));if(b){const r=new THREE.Mesh(b,o.material);r.receiveShadow=true;body.add(r);}}}g.position.copy(H.A);if(par)g.position.sub(par.A);(par?par.g:body).add(g);add(g,H.A);GR[q.n]={g,A:H.A};
    const E={g,ax:H.ax,d:q.d*Math.PI/180*dir,k:q.k,r:H.sx>0,sm};F.doors.push(E);
    if(q.toe){// 16.24: Gelenk mit Schwanenhals – die Klappe dreht sich beim Öffnen vorne etwas nach aussen und steht dann in Flugrichtung statt der schmaler werdenden Nase nach
      let B=-1e9;const p=geo.attributes.position;for(let i=0;i<p.count;i++)B=Math.max(B,p.getZ(i));E.toe=-Math.sign(H.sx)*q.toe;E.p0=g.position.clone();E.zB=B-H.A.z;}
    if(q.sl){E.p0=g.position.clone();E.sl=new V(q.sl[0]*Math.sign(H.A.x||1),q.sl[1],q.sl[2]);}/* Schwanenhals: rückt beim Öffnen zur Seite */
    if(q.fold)E.falt=1;if(q.fold)faltklappe(E,o,geo,H,q,F,inM);}
  if(parts.fgPatch){// Flügelöffnung: das Füllstück ist die Beinklappe – je Seite an der äusseren Kante angeschlagen
    const o=parts.fgPatch,g0=o.geometry;body.remove(o);const ix=g0.index.array,p=g0.attributes.position;
    for(const sd of [-1,1]){const I=[];for(let t=0;t<ix.length;t+=3)if(p.getX(ix[t])*sd>0)I.push(ix[t],ix[t+1],ix[t+2]);const g1=g0.clone();g1.setIndex(I);let gg=g1.toNonIndexed();
      if(D.id==='a346'||D.id==='a343'||D.id==='a339'){const xs=D.id==='a346'?4.5:3.75;// 15.43: Öffnung ist hier 3,3 m breit – als eine Klappe hing sie bis fast zum Boden vor den Rädern. Nur das äussere Stück hängt am Bein, das innere ist offen weg
        const c=cutSkin(gg,[[sd*xs,-30],[sd*9,-30],[sd*9,30],[sd*xs,30]],0.2);if(c){const r=new THREE.Mesh(gg,o.material);body.add(r);F.doors.push({m:r});gg=c;}}
      const H=hinge(gg,'o'),g=new THREE.Group();g.position.copy(H.A);body.add(g);if(K.g==='a343'){const k=g0.uuid+'|platte'+sd,pl=FGG[k]||(FGG[k]=platte(gg,H.A,H.ax)),bk=klBack(pl),Q=iG(pl,bk),zu=new THREE.Mesh(gg,o.material);zu.receiveShadow=true;body.add(zu);F.doors.push({m:zu});for(const [a,b] of [[pl,parts.fgWG],[Q.f,KL.f],[Q.r,KL.r]]){const m=new THREE.Mesh(a,b);m.position.copy(H.A).negate();m.castShadow=m.receiveShadow=true;g.add(m);}F.doors.push({g,ax:H.ax,d:(D.id==='a346'?92:84)*Math.PI/180*H.s,k:'L',r:sd>0,auf:1,p0:H.A.clone(),sl:new V(D.id==='a346'?0:sd*.38,-.03,0)});/* sl: Schwanenhals – der Zylinder am Bein stach bei L-330 und L-340 durch die Klappe */continue;}
      const m=new THREE.Mesh(gg,o.material);m.position.copy(H.A).negate();g.add(m);const n=new THREE.Mesh(gg,inM);n.position.copy(m.position);g.add(n);F.doors.push({g,ax:H.ax,d:92*Math.PI/180*H.s,k:'L',r:sd>0});}}
  if(K.cut){// Beinklappe aus der Flügelunterseite geschnitten (A320-Familie hat im Modell keine)
    const C=D.cutP||(D.cutP=[-1,1].map(sd=>{const L=[];for(const n of K.cut.n){const r=D.parts.find(q=>q.n===n);if(!r)continue;const c=cutSkin(fgGeo(r,D,D.X),K.cut.p.map(q=>[q[0]*sd,q[1]+(K.cut.abs?0:zMain)]));if(c)L.push(c);}return L.length>1?mergeGeometries(L):L[0]||null;}));
    C.forEach((geo,i)=>{if(!geo)return;const G=F.legs.find(l=>l.id===(i?'R':'L')),g=new THREE.Group();g.position.copy(G.c);body.add(g);const wm=parts.fgWG,m=new THREE.Mesh(geo,wm),n=new THREE.Mesh(geo,inM);m.castShadow=true;m.position.copy(G.c).negate();n.position.copy(m.position);n.position.y+=0.03;g.add(m,n);F.doors.push({g,leg:G});});}
  if(K.deckel){// 17.29 (202): L-777 – die Öffnung im Flügel über dem Bein deckt eine Platte am Bein selbst zu. Eingefahren wird das Bein aber nicht gezeichnet, und in beiden Flügeln blieb ein Loch: hier liegt dann ein Deckel in der Flügelfläche
    const k=D.id+'|deckel',g=FGG[k]||(FGG[k]=(()=>{const L=K.deckel,I=THREE.ShapeUtils.triangulateShape(L.map(q=>new THREE.Vector2(q[0],q[2])),[]),n=L.length,ps=[],ix=[];for(const sd of[1,-1])for(const q of L)ps.push(q[0]*sd,q[1]-.004,q[2]);
      for(const sd of[0,1])for(const t of I){const[a,b,c]=t,A=L[a],B=L[b],C=L[c],y=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);/* Normale nach unten */const um=(y>0)!==(sd===1);ix.push(a+sd*n,(um?c:b)+sd*n,(um?b:c)+sd*n);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(ps.length).fill(1),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(ps.length/3*2),2));g.computeVertexNormals();
      let uv=null,d0=1e9;for(const r of D.parts){if(r.k!=='wing'||r.n!=='Wings')continue;const q=fgGeo(r,D,D.X),p=q.attributes.position,U=q.attributes.uv;for(let i=0;U&&i<p.count;i++){const d=Math.hypot(p.getX(i)-L[2][0],p.getY(i)-L[2][1],p.getZ(i)-L[2][2]);if(d<d0){d0=d;uv=[U.getX(i),U.getY(i)];}}}fgLikeWing(D,g,uv);{const c=g.attributes.color;for(let i=0;i<c.count;i++){const v=Math.min(1,c.getX(i)*1.2);c.setXYZ(i,v,v,v);}}return g;})()),m=new THREE.Mesh(g,parts.fgWG);m.receiveShadow=true;body.add(m);F.doors.push({m});}
  (SCHLITZ[D.id]||[]).forEach((e,i)=>{const k=D.id+'|schlitz'+i,g=FGG[k]||(FGG[k]=(()=>{const ps=[],ix=[];for(const sd of[1,-1])for(const [z,xl,yl,xr,yr] of e.s)ps.push(xl*sd,yl+.01,z,xr*sd,yr+.01,z);const m=e.s.length;for(const o of[0,m*2])for(let q=0;q<m-1;q++){const a=o+q*2;ix.push(a,a+1,a+2,a+1,a+3,a+2,a,a+2,a+1,a+1,a+2,a+3);}/* beide Seiten: durch manche Schlitze sah man den Himmel */
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(ps.length).map((_,i)=>i%3===1?-1:0),3));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(ps.length).fill(1),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(ps.length/3*2).fill(.3),2));fgLikeWing(D,g);{const c=g.attributes.color;for(let q=0;q<c.count;q++){const v=Math.min(.72,c.getX(q));c.setXYZ(q,v,v,v);}}return g;})()),m=new THREE.Mesh(g,parts.fgWG);m.receiveShadow=true;body.add(m);if(e.zu)F.doors.push({m});});
  fgClip(D,body,F);
  for(const [n,dep,q,dz] of K.well){const bx=new THREE.Box3();if(q)bx.set(new V(q[0],-9,q[2]),new V(q[1],q[4]??-2.28,q[3]));for(const e of n.split('+')){const o=SK[e];if(!o)continue;o.geometry.computeBoundingBox();bx.union(o.geometry.boundingBox);}if(bx.isEmpty())continue;if(dz)bx.min.z+=dz;/* 15.33: L-350 – Schacht vorne kürzer, sonst ragt er seitlich aus der schmalen Nase */const m=wellBox(body,bx.min.x+0.01,bx.max.x-0.01,bx.min.z+0.01,bx.max.z-0.01,(z,x)=>Math.min(botY(z,x),bx.max.y+0.02),dep,M.wellIn,{a32n:1.975,a350:2.98,a380:3.5}[K.g]||1);m.visible=false;(F.wells||(F.wells=[])).push(m);}
  return F;}
// Föhn (28z): kein FG-Fahrwerk vorhanden – nach Fotos des RJ100 gebaut: Beine schwenken nach innen und teleskopieren dabei, die Zwillingsräder bleiben aufrecht und liegen
// nebeneinander im Bauch; je Seite eine grosse, um die Rumpfrundung gebogene Klappe, oben an der Rumpfseite angeschlagen: offen steht sie wie ein Kotflügel über den Rädern (ref/rj100/2_front.jpg). Klappen sind aus Rumpf und Bauchbeule geschnitten.
function foehnGear(K,F,S,body,parts,P,kf){gearMats();const V3=THREE.Vector3,Fg=parts.fg={legs:[],doors:[],wells:[]},fm=K._fus.m,inM=M.klIn||(M.klIn=new THREE.MeshStandardMaterial({color:0xb9beb4,roughness:0.7,metalness:0.15,side:THREE.BackSide})),seam=new THREE.MeshBasicMaterial({color:0x24272a});
  const cyl=(a,b,r,m,par)=>{const d=b.clone().sub(a),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),14),m);o.position.copy(a).add(b).multiplyScalar(0.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());o.castShadow=true;par.add(o);return o;};
  const leg=(id,c,ax,d,o)=>{const g=new THREE.Group(),lo=new THREE.Group();g.position.copy(c);body.add(g);g.add(lo);const base=-P.gearH-(c.y+ax.y-o.r),G={id,g,lo,bg:null,c,a:o.a,d:d*Math.PI/180,bt:0,bz:0,arms:[],bl:0,dy:base,oa:new V3(0,1,0),oleo:o.r*0.45,off:o.off||0,q:new THREE.Quaternion(),q0:new THREE.Quaternion().setFromAxisAngle(o.a,d*Math.PI/180).invert(),nose:!!o.nose,sl:null};Fg.legs.push(G);return G;};
  const door=(poly,d,k,wx)=>{const L=[];for(const m of [fm,...(wx?[kf]:[])]){const g=cutSkin(m.geometry,poly.map(([x,z])=>[x,z-m.position.z]),m===kf?9:wx?-0.05:-0.9);if(!g)continue;
      if(m===kf){const n=g.attributes.normal,I=[];for(let t=0;t<n.count;t+=3)if(n.getY(t)+n.getY(t+1)+n.getY(t+2)<0)I.push(t,t+1,t+2);g.setIndex(I);}/* obere Hälfte der Beule liegt im Schacht: weg */L.push([g.index?g.toNonIndexed():g,m]);}if(!L.length)return;const KL=innenStoff(),sd=poly.reduce((a,q)=>a+q[0],0)<0?-1:1,Q=[];
    for(const [g,m] of L){const p=g.attributes.position;for(let i=0;i<p.count;i++)Q.push(new V3(p.getX(i),p.getY(i),p.getZ(i)+m.position.z));}
    const xm=Math.max(...Q.map(q=>q.x*sd)),E=Q.filter(q=>q.x*sd>xm-0.03).sort((a,b)=>a.z-b.z),A=E[0],B=E[E.length-1],h=new THREE.Group();h.position.copy(A);body.add(h);const sm=[[],[]];
    for(const [g,m] of L){const o=new THREE.Mesh(g,m.material);o.castShadow=true;o.receiveShadow=false;/* 15.34: wie der Rumpf – sonst liegt der Flügelschatten nur auf der Klappe (grauer, eckiger Fleck) */o.position.set(0,0,m.position.z).sub(A);h.add(o);const bk=klBack(g),I=innen(g,bk);/* 17.16 (160): innen Spanten und Rand wie bei den Linienjets statt weisser Platte */for(const[ge,mt,k]of[[bk,seam,0],[I.f,KL.f,1],[I.r,KL.r,1]]){const u=new THREE.Mesh(ge,mt);u.position.copy(o.position);u.userData.nc=true;h.add(u);sm[k].push(u);}}
    const vis=k=>({set visible(v){for(const u of sm[k])u.visible=v;}});Fg.doors.push({g:h,ax:B.clone().sub(A).normalize(),d:d*Math.PI/180*sd,k,r:sd>0,sm:[vis(0),vis(1)]});return Q;};
  const well=(Q,x0,x1,z0,z1,dep)=>{const bot=(z,x)=>{let e=1e9,y=0;for(const q of Q){const k=(q.x-x)**2+(q.z-z)**2;if(k<e){e=k;y=q.y;}}return y+0.02;};const m=wellBox(body,x0,x1,z0,z1,bot,dep,M.wellIn);m.visible=false;Fg.wells.push(m);};
  for(const sd of [-1,1]){const c=F(sd*1.3,12.6,-2.5),ax=F(sd*2.04,12.71,-3.573).sub(c),r=0.495,G=leg(sd<0?'L':'R',c,ax,-sd*114,{r,a:new V3(0,0,1),off:sd>0?0.05:0.02}),n=ax.clone().normalize(),mid=n.clone().multiplyScalar(ax.length()*0.52);
    cyl(new V3(),mid,0.1,M.gearPaint,G.g);cyl(mid.clone().multiplyScalar(0.9),mid,0.12,M.gearDark,G.g);cyl(n.clone().multiplyScalar(0.12),new V3(0,0.02,-0.62),0.045,M.gearPaint,G.g);cyl(n.clone().multiplyScalar(0.12),new V3(0,0.02,0.5),0.045,M.gearPaint,G.g);
    cyl(mid.clone().multiplyScalar(0.7),ax,0.07,M.chrome,G.lo);const bg=new THREE.Group();bg.position.copy(ax);G.lo.add(bg);G.bg=bg;G.bz=sd*114*Math.PI/180;G.bs=n.clone().multiplyScalar(-0.5*S);
    cyl(new V3(-0.34*S,0,0),new V3(0.34*S,0,0),0.065,M.gearDark,bg);for(const o of [-0.34,0.34])parts.wheels.push(wheel(r,0.33,bg,o*S,0,0,0.41));/* 39x13-16 */
    const z0=F(0,11.72,0).z,z1=F(0,13.5,0).z,Q=door([[sd*0.03*S,z0],[sd*1.5*S,z0],[sd*1.5*S,z1],[sd*0.03*S,z1]],105,'L',1);if(Q)well(Q,Math.min(sd*0.03,sd*1.5)*S,Math.max(sd*0.03,sd*1.5)*S,z0,z1,0.35);}
  {const c=F(0,2.55,-3.0),ax=F(0,2.45,-3.712).sub(c),r=0.305,G=leg('N',c,ax,105,{r,a:new V3(1,0,0),nose:1});cyl(new V3(),ax.clone().multiplyScalar(0.6),0.075,M.gearPaint,G.g);cyl(ax.clone().multiplyScalar(0.5),ax,0.05,M.chrome,G.lo);cyl(new V3(0,-0.05,-0.42),ax.clone().multiplyScalar(0.42),0.035,M.gearPaint,G.g);
    cyl(ax.clone().add(new V3(-0.16*S,0,0)),ax.clone().add(new V3(0.16*S,0,0)),0.04,M.gearDark,G.lo);for(const o of [-0.15,0.15])parts.wheels.push(wheel(r,0.196,G.lo,o*S+ax.x,ax.y,ax.z,0.42));/* 24x7.7-10 */
    const z0=F(0,1.5,0).z,zt=F(0,2.24,0).z,z1=F(0,2.72,0).z,A=[];/* 17.16: die langen vorderen Klappen gehen bei ausgefahrenem Rad wieder zu, nur die kleinen am Bein bleiben offen (ref/rj100/3_oben_unten.jpg) */for(const sd of [-1,1])for(const[a,b,k]of[[z0,zt,'D'],[zt,z1,'A']]){const Q=door([[0,a],[sd*0.32*S,a],[sd*0.32*S,b],[0,b]],92,k,0);if(Q)A.push(...Q);}if(A.length)well(A,-0.31*S,0.31*S,z0+0.01,z1-0.01,0.85);}}
// 15.43 (Punkt 56): Fahrwerk an der Flügeloberseite begrenzen. Die Beine der Vorlagen passen eingefahren nicht ganz in den Flügel (L-320 0,35 m, L-330/340 bis 1 m zu hoch) und stachen oben heraus.
// Höhenfeld der Oberseite je Modell (Rumpfrahmen, |x| × z); 99 = kein Flügel darüber. Im Shader wird jeder Punkt darüber verworfen; abgestellte Flugzeuge (bakeModel) verlieren die Dreiecke ganz.
const CLIPN=[56,128];function fgTop(D,F){if(D.topF)return D.topF;let x1=0,z0=1e9,z1=-1e9;for(const L of F.legs){if(L.nose||Math.abs(L.c.x)<0.5)continue;x1=Math.max(x1,Math.abs(L.c.x)+1.6);z0=Math.min(z0,L.zW-4.2);z1=Math.max(z1,L.zW+4.8);}/* zW = Lage der Räder; der Drehpunkt c liegt bei L-330/340 mehrere Meter dahinter */if(!x1)return D.topF={t:null};
  // höchster Punkt der Aussenhaut (Flügel, Klappen, Rumpf, Bauchverkleidung) je Rasterfeld – ohne Fahrwerksklappen, Schächte und Pylone
  const [nx,nz]=CLIPN,A=new Float32Array(nx*nz).fill(-99),x0=0.4,fx=nx/(x1-x0),fz=nz/(z1-z0);for(const r of D.parts){if(!['wing','flap','ail','spoil','skin'].includes(r.k)||/pylon|winglet|gear|main\.door|lgdoor|cover|[FN]LG_|porte|trappe/i.test(r.n))continue;const g=fgGeo(r,D,D.X),p=g.attributes.position.array,ix=g.index?g.index.array:null,n=ix?ix.length:p.length/3;
    for(let t=0;t<n;t+=3){const [a,b,c]=[0,1,2].map(e=>{const k=(ix?ix[t+e]:t+e)*3;return[(p[k]-x0)*fx-0.5,(p[k+2]-z0)*fz-0.5,p[k+1]];}),i0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),i1=Math.min(nx-1,Math.floor(Math.max(a[0],b[0],c[0]))),j0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),j1=Math.min(nz-1,Math.floor(Math.max(a[1],b[1],c[1])));if(i0>i1||j0>j1)continue;
      const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-9)continue;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=((b[1]-c[1])*(i-c[0])+(c[0]-b[0])*(j-c[1]))/d,w=((c[1]-a[1])*(i-c[0])+(a[0]-c[0])*(j-c[1]))/d;if(u<-1e-4||w<-1e-4||u+w>1.0001)continue;const y=u*a[2]+w*b[2]+(1-u-w)*c[2]-0.015;if(y>A[j*nx+i])A[j*nx+i]=y;}}}
  // in x je ein Feld schrumpfen: an der senkrechten Rumpfwand bliebe sonst ein Streifen Übergang von Flügel- zu Rumpfhöhe offen
  {const B=A.slice();for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let v=99;for(let e=Math.max(0,i-1);e<=Math.min(nx-1,i+1);e++){const q=B[j*nx+e];if(q>-98)v=Math.min(v,q);}A[j*nx+i]=B[j*nx+i]<-98?99:v;}}
  const H=new Uint16Array(A.length);for(let i=0;i<A.length;i++)H[i]=THREE.DataUtils.toHalfFloat(A[i]);const t=new THREE.DataTexture(H,nx,nz,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  return D.topF={t,b:new THREE.Vector4(x0,z0,1/(x1-x0),1/(z1-z0)),at:(x,z)=>{const i=Math.floor((Math.abs(x)-x0)/(x1-x0)*nx),j=Math.floor((z-z0)/(z1-z0)*nz);return i<0||j<0||i>=nx||j>=nz?99:A[j*nx+i];}};}
function fgClip(D,body,F){const T=fgTop(D,F);if(!T.t)return;const V=new THREE.Matrix4(),V2=new THREE.Matrix4(),u={uCl:{value:V},uCt:{value:T.t},uCb:{value:T.b}},Mm=new Map();
  const cl=s=>{let c=Mm.get(s);if(c)return c;c=s.clone();Object.assign(c,{clipSrc:s,clipTop:T,clipBody:body});c.onBeforeCompile=(sh,r)=>{s.onBeforeCompile(sh,r);cp(sh,u);};
    c.customProgramCacheKey=()=>s.customProgramCacheKey()+'|fgclip';Mm.set(s,c);return c;},cp=(sh,u)=>{Object.assign(sh.uniforms,u);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uCl;varying vec3 vCl;').replace('#include <project_vertex>','#include <project_vertex>\nvCl=(uCl*mvPosition).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uCt;uniform vec4 uCb;varying vec3 vCl;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{vec2 q=(vec2(abs(vCl.x),vCl.z)-uCb.xy)*uCb.zw;if(q.x>0.0&&q.x<1.0&&q.y>0.0&&q.y<1.0&&vCl.y>texture2D(uCt,q).r)discard;}');};
  // auch der Schatten: sonst liegt oben auf dem Flügel der Schatten des unsichtbaren Teils
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.onBeforeCompile=sh=>cp(sh,{...u,uCl:{value:V2}});dm.customProgramCacheKey=()=>'fgclipD';
  const obr=(r,sc,cam)=>{V.multiplyMatrices(cam.matrixWorldInverse,body.matrixWorld).invert();};// Kamera- statt Weltraum: weit vom Kartenmittelpunkt genau genug
  const obs=(r,o,cam,sc)=>{V2.multiplyMatrices(sc.matrixWorldInverse,body.matrixWorld).invert();};
  for(const L of F.legs){if(L.nose)continue;for(const g of [L.g,...L.arms.map(a=>a.h),...F.doors.filter(d=>d.leg===L).map(d=>d.g)])g.traverse(o=>{if(!o.isMesh||o.material.clipSrc)return;o.material=cl(o.material);o.onBeforeRender=obr;o.onBeforeShadow=obs;o.customDepthMaterial=dm;});}}
const _fgY=new THREE.Vector3(0,1,0),_fgq=new THREE.Quaternion(),_fgX=new THREE.Vector3(1,0,0);
function fgGearAnimate(p,st,gp,SM,dt){const F=p.fg,dO=gp<=0.001||gp>=0.999?0:SM(Math.min(gp/0.17,(1-gp)/0.17)),aO=SM(gp/0.17),lk=o=>gp>=0.999?1:gp<=0.001?0:SM((gp-0.18-o)/0.6),on=st.h!=null&&gp>0.98;
  for(const L of F.legs){const k=lk(L.off),r=1-k;L.g.visible=gp>(L.ab||0.005)||L.stow;L.q.setFromAxisAngle(L.a,L.d*r);L.g.quaternion.copy(L.q);L.g.position.copy(L.c);L.g.position.y+=L.dy*k+(L.hub||0)*r*r;if(L.sl)L.g.position.addScaledVector(L.sl,r);
    if(on&&st.onGround!==false)L.ext=0;else L.ext=(L.ext||0)+((st.onGround===false?1:0)-(L.ext||0))*Math.min(1,dt*1.5);
    const y=L.ct!=null&&on?(st.onGround!==false?L.ct:L.ct||-Math.min((L.ext||0)*L.oleo,L.gap||0)):-(st.susp||0)-(L.ext||0)*L.oleo;
    L.lo.position.copy(L.oa).multiplyScalar((L.bl+y)*k);if(L.nose)L.lo.quaternion.setFromAxisAngle(L.oa,(st.nws||0)*0.9*k);if(L.bs)L.lo.position.addScaledVector(L.bs,r);if(L.bg){if(L.bz)L.bg.rotation.z=L.bz*r;else L.bg.rotation.x=(p.bogT||0)*k+L.bt*r;}
    for(const a of L.arms)a.h.quaternion.setFromAxisAngle(a.a,a.d*r);}
  const sv=(d,o)=>{if(d.sm){d.sm[0].visible=!o;d.sm[1].visible=o;}};// Fuge nur bei geschlossener, Innenblech nur bei offener Klappe
  for(const d of F.doors){if(d.m){d.m.visible=gp<=0.02;continue;}if(d.auf)d.g.visible=gp>.02;if(d.leg){sv(d,gp>0.005);d.g.quaternion.copy(d.leg.q).multiply(d.leg.q0);d.g.position.copy(d.leg.c);d.g.position.y+=d.leg.dy*lk(d.leg.off);continue;}
    const fu=Math.min(1,Math.max(0,(1-gp)/0.17)),o=d.falt&&gp>0.5?SM((fu-0.32)/0.68):d.k==='D'?dO:d.k==='F'?(gp>0.5?SM((1-fu)/0.28)*SM(fu/0.32):0):d.k==='A'?aO:SM((gp-0.16-(d.r?0.05:0.02))/0.5);sv(d,o>0.003);d.g.quaternion.setFromAxisAngle(d.ax,d.d*o);
    if(d.toe){const w=d.toe*o,s=Math.sin(w),c=Math.cos(w);d.g.quaternion.premultiply(_fgq.setFromAxisAngle(_fgY,w));/* um das hintere Ende drehen */d.g.position.set(d.p0.x-s*d.zB,d.p0.y,d.p0.z+(1-c)*d.zB);}if(d.sl)d.g.position.copy(d.p0).addScaledVector(d.sl,Math.min(1,o*2));}
  for(const w of F.wells||[])w.visible=gp>0.005;}
// Aussenhaut auf der Höhe y und der Länge z: grösstes x über die Dreiecke der Haut (0 = nichts getroffen)
function fgHautX(D,y,z){let X=0;for(const r of D.parts){if(r.k!=='skin'||!r.b||z<r.b[2]-0.1||z>r.b[5]+0.1||y<r.b[1]||y>r.b[4])continue;const g=fgGeo(r,D,D.X),p=g.attributes.position.array,ix=g.index?g.index.array:null,n=ix?ix.length:p.length/3;
  for(let t=0;t<n;t+=3){const a=(ix?ix[t]:t)*3,b=(ix?ix[t+1]:t+1)*3,c=(ix?ix[t+2]:t+2)*3,za=p[a+2],zb=p[b+2],zc=p[c+2];if(za<z&&zb<z&&zc<z||za>z&&zb>z&&zc>z)continue;const ya=p[a+1],yb=p[b+1],yc=p[c+1],d=(yb-yc)*(za-zc)+(zc-zb)*(ya-yc);if(Math.abs(d)<1e-12)continue;const u=((yb-yc)*(z-zc)+(zc-zb)*(y-yc))/d,v=((yc-ya)*(z-zc)+(za-zc)*(y-yc))/d;if(u<0||v<0||u+v>1)continue;X=Math.max(X,u*p[a]+v*p[b]+(1-u-v)*p[c]);}}return X;}
const FGWP={};function fgWingProf(D,x,mov){const key=D.id+'|'+x.toFixed(2)+(mov?'m':'');if(FGWP[key])return FGWP[key];const S=[];
  // Dreiecke einmal je Modell in 1-m-Streifen nach x einsortieren (nur rechte Seite gebraucht)
  if(!D.wtri){const T=D.wtri=new Map();for(const r of D.parts){if(!['wing','flap','ail','spoil'].includes(r.k)||/pylon|fairing|compart|ftf|winglet|door|wingbox/i.test(r.n))continue;const g=fgGeo(r,D,D.X),p=g.attributes.position.array,ix=g.index?g.index.array:null,n=ix?ix.length:p.length/3,mv=r.k==='flap'||r.k==='ail';
    for(let t=0;t<n;t+=3){const v=[0,1,2].map(e=>(ix?ix[t+e]:t+e)*3),x0=Math.min(p[v[0]],p[v[1]],p[v[2]]),x1=Math.max(p[v[0]],p[v[1]],p[v[2]]);if(x1<0)continue;const rec=[p,v[0],v[1],v[2],mv];for(let i=Math.max(0,Math.floor(x0));i<=Math.floor(x1);i++){let a=T.get(i);if(!a)T.set(i,a=[]);a.push(rec);}}}}
  for(const q0 of D.wtri.get(Math.floor(x))||[]){if(mov&&!q0[4])continue;const p=q0[0],q=[];for(let e=0;e<3;e++){const a=q0[1+e],b=q0[1+(e+1)%3];if((p[a]<x)!==(p[b]<x)){const u=(x-p[a])/(p[b]-p[a]);q.push([p[a+2]+u*(p[b+2]-p[a+2]),p[a+1]+u*(p[b+1]-p[a+1])]);}}if(q.length===2)S.push(q);}
  let zA=1e9,zB=-1e9;for(const s of S)for(const q of s){zA=Math.min(zA,q[0]);zB=Math.max(zB,q[0]);}
  const at=z=>{let lo=1e9,hi=-1e9;for(const [a,b] of S){if((a[0]<=z)===(b[0]<=z))continue;const y=a[1]+(z-a[0])/(b[0]-a[0])*(b[1]-a[1]);lo=Math.min(lo,y);hi=Math.max(hi,y);}return lo<1e8?[lo,hi]:null;};
  return FGWP[key]={zA,zB,at};}
function fgPylon(body,D,o){const {x,cy,z1,len,r}=o,W=fgWingProf(D,Math.abs(x)),c=W.zB-W.zA,zE=z1+len,yl=z=>(W.at(Math.max(W.zA+0.05,Math.min(W.zB-0.05,z)))||[0,0]),zs=z1+len*(o.s0||0.13),zT=Math.max(W.zA+c*0.62,zE+len*0.42),sm=(a,b,v)=>{const u=Math.min(1,Math.max(0,(v-a)/(b-a)));return u*u*(3-2*u);};
  const top=z=>cy+o.nt(Math.min(1,Math.max(0,(z-z1)/len))),zc=z1+len*(o.mixed?1.02:1.1),yh=cy+r*(o.mixed?0.6:0.56),wz=W.zA+0.35,wy=yl(wz),yw=(wy[0]+wy[1])/2+(wy[1]-wy[0])*0.2,N=34,pos=[],idx=[],hp=[],hi=[],wm=Math.max(0.17,r*0.15),K=10;
  for(let i=0;i<=N;i++){const z=zs+(zT-zs)*i/N,u=i/N;let yT,yB;
    if(z<wz){const k=(z-zs)/(wz-zs);yT=top(zs)-0.06+(yw-top(zs)+0.06)*(0.62*Math.sin(k*Math.PI/2)+0.38*k);}else{const q=yl(z);yT=(q[0]+q[1])/2;}/* Rücken: von der Gondel sanft in die Flügelnase */
    if(z<zE-0.25)yB=top(z)-0.35;else{const q=yl(Math.max(z,wz)),ye=z>W.zA?q[0]+0.04:yh,k=sm(zc,zT,z),y0=top(zE)-0.35,a=sm(zE-0.25,zE+0.05,z);yB=(y0+(yh-y0)*a)*(1-k)+Math.max(yh,yl(zT)[0]+0.04)*k;if(z>zT-0.01)yB=ye;}
    if(yB>yT-0.05)yB=yT-0.05;
    const hw=wm*Math.min(1,Math.sqrt(Math.max(0,u/0.22)))*(1-0.86*sm(0.62,1,u))+0.012,h=yT-yB,rd=Math.min(hw*0.95,h*0.45);
    // abgerundetes Rechteck (K Punkte)
    const P=[[-hw,yB+rd*0.4],[-hw,yB+h*0.5],[-hw,yT-rd],[-hw*0.72,yT-rd*0.3],[-hw*0.25,yT],[hw*0.25,yT],[hw*0.72,yT-rd*0.3],[hw,yT-rd],[hw,yB+h*0.5],[hw,yB+rd*0.4]];for(const q of P)pos.push(q[0],q[1],z);
    if(z>zE-0.4){const w2=hw*1.12+0.01,y1=yB+Math.min(0.16,h*0.3);hp.push(-w2,y1,z,-w2,yB-0.02,z,w2,yB-0.02,z,w2,y1,z);}}
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*K+k,b=i*K+(k+1)%K,c2=a+K,d=b+K;idx.push(a,c2,b,b,c2,d);}
  const nh=hp.length/12;for(let i=0;i<nh-1;i++)for(let k=0;k<3;k++){const a=i*4+k,b=a+1,c2=a+4,d=b+4;hi.push(a,c2,b,b,c2,d);}
  const mk=(P,I,cr)=>{let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);if(cr)g=mergeVertices(toCreasedNormals(g,cr));else g.computeVertexNormals();return g;};
  const m=new THREE.Mesh(mk(pos,idx),o.mat);m.position.x=x;m.castShadow=m.receiveShadow=true;body.add(m);
  if(nh>2){if(!M.heatSh)M.heatSh=new THREE.MeshStandardMaterial({color:0x8d9096,roughness:0.42,metalness:0.7,side:THREE.DoubleSide});const q=new THREE.Mesh(mk(hp,hi,0.6),M.heatSh);q.position.x=x;body.add(q);}}
// Scharnier aus der Geometrie: Vorderkante an beiden Enden (Flügelteile: innen/aussen, Seitenruder: unten/oben); Achse x = Scharnier, z = Sehne
function fgHinge(g,vert){const p=g.attributes.position,n=p.count,ax=vert?1:0;let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const v=p.getComponent(i,ax);lo=Math.min(lo,v);hi=Math.max(hi,v);}
  const end=(c)=>{let best=null;for(let i=0;i<n;i++){const v=p.getComponent(i,ax);if(Math.abs(v-c)>(hi-lo)*0.06)continue;if(!best||p.getZ(i)<best.z)best=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i));}return best;};
  return [end(lo),end(hi)];}
// 15.25 (28r): Scharnier einer Spoilerplatte = Vorderkante ihres Umrisses (x/z-Hülle, längste Kantenrichtung nach vorn). fgHinge nahm bei gepfeilten
// Platten je eine Ecke vorn und hinten – die Achse lag schräg über der Platte, darum kippte jede einzeln (Sägezahn), links sogar in den Flügel.
function fgSpHinge(g){const p=g.attributes.position,n=p.count,P=[];for(let i=0;i<n;i++)P.push([p.getX(i),p.getZ(i),p.getY(i)]);P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),H=[];for(const q of P){while(H.length>1&&cr(H[H.length-2],H[H.length-1],q)<=1e-9)H.pop();H.push(q);}// Hülle zur kleinen z-Seite (vorn)
  let w=null,wl=0;for(let i=0;i<H.length-1;i++)for(let j=i+1;j<H.length;j++){let len=Math.hypot(H[j][0]-H[i][0],H[j][1]-H[i][1]),dev=0;for(let k=i+1;k<j;k++)dev=Math.max(dev,Math.abs(cr(H[i],H[j],H[k]))/len);if(dev>0.05)break;if(len>wl){wl=len;w=[H[i],H[j]];}}
  const [a,b]=w,dx=(b[0]-a[0])/wl,dz=(b[1]-a[1])/wl,hi=[-1e9,-1e9];// Höhe: Oberseite an beiden Enden
  for(const q of P){const u=(q[0]-a[0])*dx+(q[1]-a[1])*dz,v=Math.abs(-(q[0]-a[0])*dz+(q[1]-a[1])*dx);if(v<0.06){if(u<wl*0.12)hi[0]=Math.max(hi[0],q[2]);if(u>wl*0.88)hi[1]=Math.max(hi[1],q[2]);}}
  return [new THREE.Vector3(a[0],hi[0],a[1]),new THREE.Vector3(b[0],hi[1],b[1])];}
function fgPivot(g,mat,parent,vert,ext){const [A,B]=fgHinge(g,vert),a=B.clone().sub(A).normalize(),zA=new THREE.Vector3(0,0,1).addScaledVector(a,-a.z).normalize(),yA=new THREE.Vector3().crossVectors(zA,a);
  const h=new THREE.Group();h.position.copy(A);h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,yA,zA));h.updateMatrix();
  const key=g.uuid+'|piv';let lg=FGG[key];if(!lg){lg=g.clone();lg.applyMatrix4(h.matrix.clone().invert());FGG[key]=lg;}
  const m=new THREE.Mesh(lg,mat);m.castShadow=m.receiveShadow=true;g.computeBoundingBox();m.userData.ext=ext||0;h.add(m);parent.add(h);return m;}
// 15.33 (Punkt 5): Klappennase. Die Klappen der FG-Modelle enden vorne an der Schnittkante; ausgefahren klaffte dort ein Loch bis zum Boden. Jetzt hat jede Klappe eine
// runde Nase, die eingefahren im Flügel steckt und ausgefahren unter der Flügelhinterkante bleibt – übrig bleibt ein schmaler Schlitz wie beim Vorbild.
// mittlere Tiefe einer Klappe quer zum Scharnier (ohne Pfeilung und ohne angebaute Schienenverkleidungen, die den Umriss verlängern)
function fgFlapCh(m){const g=m.geometry,key=g.uuid+'|ch';if(FGG[key])return FGG[key];const p=g.attributes.position,ix=g.index?g.index.array:null,n=ix?ix.length:p.count;g.computeBoundingBox();const x0=g.boundingBox.min.x,x1=g.boundingBox.max.x,C=[];
  for(let s=1;s<24;s++){const x=x0+(x1-x0)*s/24;let a=1e9,b=-1e9;for(let t=0;t<n;t+=3)for(let e=0;e<3;e++){const i=ix?ix[t+e]:t+e,j=ix?ix[t+(e+1)%3]:t+(e+1)%3,xa=p.getX(i),xb=p.getX(j);if((xa-x)*(xb-x)<0){const z=p.getZ(i)+(p.getZ(j)-p.getZ(i))*(x-xa)/(xb-xa);a=Math.min(a,z);b=Math.max(b,z);}}if(b>a)C.push(b-a);}
  C.sort((a,b)=>a-b);return FGG[key]=C.length?C[C.length>>1]:1;}
function fgFlapNose(m,L){const g=m.geometry,key=g.uuid+'|nose';let o=FGG[key];if(!o){const p=g.attributes.position,uv=g.attributes.uv,ix=g.index?g.index.array:null,n=ix?ix.length:p.count;g.computeBoundingBox();const x0=g.boundingBox.min.x,x1=g.boundingBox.max.x,N=Math.max(6,Math.round((x1-x0)/0.35)),S=[];
    for(let s=0;s<=N;s++){const x=x0+(x1-x0)*Math.min(0.995,Math.max(0.005,s/N)),sg=[];
      for(let t=0;t<n;t+=3){const q=[];for(let e=0;e<3;e++){const a=ix?ix[t+e]:t+e,b=ix?ix[t+(e+1)%3]:t+(e+1)%3,xa=p.getX(a),xb=p.getX(b);if((xa-x)*(xb-x)<0){const k=(x-xa)/(xb-xa);q.push([p.getZ(a)+(p.getZ(b)-p.getZ(a))*k,p.getY(a)+(p.getY(b)-p.getY(a))*k]);}}if(q.length===2)sg.push(q);}
      let zf=1e9;for(const [a,b] of sg)zf=Math.min(zf,a[0],b[0]);if(zf>1e8)continue;let lo=1e9,hi=-1e9;for(const d of [0.05,0.09]){const z=zf+d;for(const [a,b] of sg)if((a[0]-z)*(b[0]-z)<=0&&a[0]!==b[0]){const y=a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]);lo=Math.min(lo,y);hi=Math.max(hi,y);}}
      if(hi-lo<0.02){const c=(hi+lo)/2||0;lo=c-0.03;hi=c+0.03;}S.push([x,zf,lo,hi]);}
    const pos=[],col=[],U=[],id=[],K=9,uv0=uv?[uv.getX(0),uv.getY(0)]:[0,0];
    const ring=([x,zf,lo,hi])=>{const c=(lo+hi)/2,h=(hi-lo)/2-0.006;for(let k=0;k<=2*K;k++){const a=Math.PI*(k/(2*K)),sy=Math.cos(a),u=Math.sin(a);pos.push(x,c+h*Math.sign(sy)*Math.pow(Math.abs(sy),0.8),zf+0.05-(L+0.05)*u);const q=0.9-0.3*u;col.push(q,q,q);U.push(...uv0);}};
    S.forEach(ring);const W=2*K+1;for(let s=0;s<S.length-1;s++)for(let k=0;k<2*K;k++){const a=s*W+k;id.push(a,a+W,a+1,a+1,a+W,a+W+1);}
    for(const s of [0,S.length-1])for(let k=1;k<2*K;k++)id.push(s*W,s*W+k,s*W+k+1);
    o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));o.setAttribute('color',new THREE.Float32BufferAttribute(col,3));o.setIndex(id);o.computeVertexNormals();FGG[key]=o;}
  const q=new THREE.Mesh(o,m.material);q.castShadow=q.receiveShadow=true;m.add(q);return q;}
function fgFinUV(g,bb){const key=g.uuid+'|fin';if(FGG[key])return FGG[key];const h=g.index?g.toNonIndexed():g.clone(),p=h.attributes.position,uv=new Float32Array(p.count*2),R=[],Lf=[];
  /* 17.14: Seite je Dreieck statt je Ecke – Ecken nahe der Mittelebene bekamen sonst die Lage der anderen Seite (L-330/L-340 links: Muster am Seitenruder verzerrt) */
  for(let k=0;k<p.count;k+=3){const r=p.getX(k)+p.getX(k+1)+p.getX(k+2)>=0;for(let i=k;i<k+3;i++){const u=(p.getZ(i)-bb[0])/(bb[1]-bb[0]);uv[2*i]=r?1-u:u;uv[2*i+1]=(p.getY(i)-bb[2])/(bb[3]-bb[2]);}(r?R:Lf).push(k,k+1,k+2);}
  h.setAttribute('uv',new THREE.BufferAttribute(uv,2));h.setIndex([...R,...Lf]);h.clearGroups();h.addGroup(0,R.length,0);h.addGroup(R.length,Lf.length,1);return FGG[key]=h;}
// Lackierung auf der FG-Haut: Abwicklung pro Pixel (Länge, Winkel um die Rumpfmitte) statt über die groben Dreiecke – sonst zackige Kanten
// Cockpitmaske (L-330neo): Seitenriss-Vieleck (m ab Nase, Höhe) per Pixel schwarz – Kanten weich über 4 cm
function fgMaskGLSL(P,N){const viel=(P,q)=>{let c='';for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[i],[bx,by]=P[j];
    c+=`{vec2 a=vec2(${ax.toFixed(3)},${ay.toFixed(3)}),b=vec2(${bx.toFixed(3)},${by.toFixed(3)}),e=b-a,w=${q}-a;float t=clamp(dot(w,e)/dot(e,e),0.0,1.0);md=min(md,length(w-e*t));if(((a.y>${q}.y)!=(b.y>${q}.y))&&(${q}.x<(b.x-a.x)*(${q}.y-a.y)/(b.y-a.y)+a.x))mIn=1.0-mIn;}`;}return c;};
  // 16.34: vorne (|x| klein) zählt die Vorderansicht, an den Seiten der Seitenriss – sonst verschmiert der Rand über den Frontscheiben
  const V=N&&N.maskeV,h=[...P.map(q=>q[1]),...(V?V.p.map(q=>q[1]):[])];return `float mIn=0.0,md=1e3,mk=0.0;if(vFgP.y>${(Math.min(...h)-.1).toFixed(2)}&&vFgP.y<${(Math.max(...h)+.1).toFixed(2)}&&zz<${(Math.max(...P.map(q=>q[0]))+.1).toFixed(2)}){`+(V?`vec2 mv=vec2(abs(vFgP.x-(${N.xm[0].toFixed(4)}+zz*${N.xm[1].toFixed(5)})),vFgP.y);if(mv.x<${V.x.toFixed(3)}){${viel(V.p,'mv')}}else{vec2 mq=vec2(zz,vFgP.y);${viel(P,'mq')}}`:`vec2 mq=vec2(zz,vFgP.y);${viel(P,'mq')}`)+'mk=mIn>0.5?smoothstep(0.0,0.014,md):0.0;}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.018,0.02,0.024),mk);/* 15.12: schwarz wie beim Vorbild, Umriss eng um die Scheiben */';}
// 16.25: Haut unter den Cockpitscheiben ausschneiden (Seitenriss-Vieleck), damit man durch das Glas in den Innenraum sieht
function fgAusGLSL(PP,V=null){/* V: Vieleck in der Vorderansicht (|x|, y) statt im Seitenriss */const Q=PP.flat(),y0=Math.min(...Q.map(q=>q[1]))-.02,d1=Math.max(...Q.map(q=>q[0]))+.02;let c=V?`if(zz<${V.dmax.toFixed(2)}&&vFgP.y>${y0.toFixed(2)}){bool aus=false;vec2 mq=vec2(abs(vFgP.x-(${V.xm[0].toFixed(4)}+zz*${V.xm[1].toFixed(5)})),vFgP.y);`:`if(zz<${d1.toFixed(2)}&&vFgP.y>${y0.toFixed(2)}){bool aus=false;vec2 mq=vec2(zz,vFgP.y);`;for(const P of PP)for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[i],[bx,by]=P[j];if(ay===by)continue;c+=`if((${ay.toFixed(3)}>mq.y)!=(${by.toFixed(3)}>mq.y)&&mq.x<(mq.y-${ay.toFixed(3)})*${((bx-ax)/(by-ay)).toFixed(4)}+${ax.toFixed(3)})aus=!aus;`;}return c.replace(/--/g,'- -')+'if(aus)discard;}';}
const FGSK=new Map();
function fgSkinMat(base,D){const ck=D.id;if(!FGSK.has(ck))FGSK.set(ck,new Map());const SK=FGSK.get(ck);if(SK.has(base))return SK.get(base);const m=base.clone(),YC=new Float32Array(D.yc),L=D.L.toFixed(3),NY=D.yc.length;
  m.userData.well={r:{value:Array.from({length:6},()=>new THREE.Vector4(1,0,1,0))}};m.onBeforeCompile=function(sh){sh.uniforms.uYc={value:YC};sh.uniforms.uWl=this.userData&&this.userData.well?this.userData.well.r:{value:Array.from({length:6},()=>new THREE.Vector4(1,0,1,0))};/* 15.22: offene Fahrwerksschächte werden aus der Haut ausgeschnitten */
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFgP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFgP=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFgP;uniform float uYc['+NY+'];uniform vec4 uWl[6];').replace('#include <map_fragment>',
      `vec3 nWv=cross(dFdx(vFgP),dFdy(vFgP));float nWl=abs(nWv.y)/max(1e-12,length(nWv));for(int i=0;i<6;i++){vec4 w=uWl[i];if(w.y>w.x&&vFgP.x>w.x&&vFgP.x<w.y&&vFgP.z>w.z&&vFgP.z<w.w&&vFgP.y<-0.5&&nWl>0.42/* 17.1: die senkrechte Bauchwand bleibt, sonst entstand am Rand ein schwarzer Strich */)discard;}
      #ifdef USE_MAP
      float zz=vMapUv.x*${L};/* Länge aus der UV (gebackene Modelle sind in z verschoben), Winkel pro Pixel aus x/y */int i0=int(clamp(floor(zz),0.0,${(NY-2).toFixed(1)}));float yc=mix(uYc[i0],uYc[i0+1],clamp(zz-float(i0),0.0,1.0));
      float vv=fract(atan(vFgP.x,vFgP.y-yc)/6.2831853+1.0),v2=fract(vv+0.5)-0.5;vec2 uvL=vec2(vMapUv.x,vv);
      float ax=dFdx(vv),bx=dFdx(v2),ay=dFdy(vv),by=dFdy(v2);
      vec4 sampledDiffuseColor=textureGrad(map,uvL,vec2(dFdx(uvL.x),abs(ax)<abs(bx)?ax:bx),vec2(dFdy(uvL.x),abs(ay)<abs(by)?ay:by));
      diffuseColor*=sampledDiffuseColor;${D.mask?fgMaskGLSL(D.mask,D.ckN):''}${D.ck?fgAusGLSL([D.ck]):D.ckN?fgAusGLSL(D.ckN.seiten)+fgAusGLSL([D.ckN.vorn],D.ckN):''}
      #endif`);
    if(D.mask)sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n#ifdef USE_MAP\nroughnessFactor=mix(roughnessFactor,0.55,mk);\n#endif').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#if defined(USE_MAP)&&defined(USE_CLEARCOAT)\nmaterial.clearcoat*=1.0-0.85*mk;\n#endif');/* Maske matt, sonst spiegelt sie den Himmel grau */};
  m.vertexColors=true;m.customProgramCacheKey=()=>'fgskin'+D.id;SK.set(base,m);return m;}
const FGVC=new Map();function fgVC(m){if(Array.isArray(m))return m.map(fgVC);if(!FGVC.has(m)){const c=m.clone();c.vertexColors=true;FGVC.set(m,c);}return FGVC.get(m);}
// Fenster für Modelle ohne Fenster-Geometrie (L-380): eigene Fensterstreifen (cabinGlass) radial auf die FG-Haut projiziert, 2,5 cm darüber
function fgWindows(body,parts,rows,L,PR,D,key,dz=0){const tmp={body:new THREE.Group(),cabin:parts.cabin||(parts.cabin=[])};rows.forEach((w,i)=>cabinGlass(L,PR,w,key+'_'+i,tmp));
  fgProject(body,parts,[...tmp.body.children].map(m=>[m,new THREE.Matrix4().makeTranslation(0,0,dz)]),D,key);}
// Meshes radial (von der Mittellinie aus) auf die FG-Haut legen, 2,5 cm darüber; M: Lage im Rumpfrahmen
function fgProject(body,parts,list,D,key){const ycAt=z=>{const t=Math.min(D.yc.length-1.001,Math.max(0,z-(D.nz??-D.L/2))),i=Math.floor(t);return D.yc[i]+(D.yc[i+1]-D.yc[i])*(t-i);};
  let bins=null;const tri=[];
  const build=()=>{bins=new Map();for(const g of parts.fgSkinG||[]){const p=g.attributes.position.array,ix=g.index?g.index.array:null,n=ix?ix.length:p.length/3;
    for(let t=0;t<n;t+=3){const v=[0,1,2].map(e=>{const k=(ix?ix[t+e]:t+e)*3;return [p[k],p[k+1],p[k+2]];});const id=tri.length;tri.push(v);
      const z0=Math.floor(Math.min(v[0][2],v[1][2],v[2][2])),z1=Math.floor(Math.max(v[0][2],v[1][2],v[2][2]));for(let z=z0;z<=z1;z++){if(!bins.has(z))bins.set(z,[]);bins.get(z).push(id);}}}};
  const hit=(ox,oy,oz,dx,dy,dz)=>{let best=1e9;for(const id of bins.get(Math.floor(oz))||[]){const [a,b,c]=tri[id];
    const e1x=b[0]-a[0],e1y=b[1]-a[1],e1z=b[2]-a[2],e2x=c[0]-a[0],e2y=c[1]-a[1],e2z=c[2]-a[2],px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;
    if(Math.abs(det)<1e-9)continue;const inv=1/det,tx=ox-a[0],ty=oy-a[1],tz=oz-a[2],u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*inv;if(t>0&&t<best)best=t;}return best<1e9?best:null;};
  list.forEach(([m,M],i)=>{const gk=key+'|g'+i;let g=FGG[gk];if(!g){if(!bins)build();g=m.geometry.clone();g.applyMatrix4(M);const p=g.attributes.position;
      for(let v=0;v<p.count;v++){const x=p.getX(v),y=p.getY(v),z=p.getZ(v),yc=ycAt(z);let dx=x,dy=y-yc;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
        const t=hit(0,yc,z,dx,dy,0);if(t!=null)p.setXYZ(v,dx*(t+0.025),yc+dy*(t+0.025),z);}
      p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();FGG[gk]=g;}
    const n=new THREE.Mesh(g,m.material);n.castShadow=false;if(m.userData.fw)n.userData.fw={...m.userData.fw,hub:.025};body.add(n);});}
// ---------- F/L-18D: Kampfjet nach F/A-18D Hornet (FlightGear-Modell, GPL v2, siehe js/f18dfg.js) ----------
// Lackierung im Shader aus der Rumpflage (bpos/bnrm = Lage im Rumpfrahmen, auch auf beweglichen Rudern): Luftwaffengrau oder rot-weiss nach der F-5E der Patrouille Suisse,
// Schweizer Hoheitszeichen (rotes Quadrat mit weissem Kreuz) prozedural. Fahrwerk klappt ein, Ruder, Vorflügel, Luftbremse und Nachbrenner bewegen sich.
const FTM={};let FJNR=null;
function fjNumber(){if(FJNR)return FJNR;const c=document.createElement('canvas');c.width=512;c.height=118;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,118);x.fillStyle='#fff';x.font='bold 112px Arial, Helvetica, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('J-5232',256,64,490);FJNR=new THREE.CanvasTexture(c);FJNR.anisotropy=8;return FJNR;}
// 15.30 (28aa): Kennungen der Luftwaffe in der eckigen Schablonenschrift (Ecken gebrochen): oben J-5232 fürs Seitenleitwerk, unten 232 für die Nase
let FJCD=null;function fjCodes(){if(FJCD)return FJCD;const W=1024,H=384,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);x.strokeStyle='#fff';x.lineCap='butt';x.lineJoin='bevel';
  const b=0.14,G={'J':[[[1,0],[1,1-b],[1-b,1],[b,1],[0,1-b],[0,0.72]]],'-':[[[0.08,0.5],[0.92,0.5]]],'2':[[[0,0.24],[0,b],[b,0],[1-b,0],[1,b],[1,0.4],[0,0.86],[0,1],[1,1]]],'3':[[[0,0.2],[0,b],[b,0],[1-b,0],[1,b],[1,0.5-b],[1-b,0.48],[0.3,0.48]],[[1-b,0.48],[1,0.5+b],[1,1-b],[1-b,1],[b,1],[0,1-b],[0,0.8]]],'5':[[[1,0],[0.04,0],[0,0.46],[b,0.4],[1-b,0.4],[1,0.4+b],[1,1-b],[1-b,1],[b,1],[0,1-b],[0,0.8]]]};
  const txt=(t,y0,h)=>{const n=t.length,lw=h*0.15,p=W/n,w=p*0.66;x.lineWidth=lw;[...t].forEach((ch,i)=>{const X=i*p+(p-w)/2;for(const P of G[ch]){x.beginPath();P.forEach(([u,v],k)=>x[k?'lineTo':'moveTo'](X+lw/2+u*(w-lw),y0+lw/2+v*(h-lw)));x.stroke();}});};
  txt('J-5232',10,172);txt('232',202,172);FJCD=new THREE.CanvasTexture(c);FJCD.anisotropy=8;return FJCD;}
function fighterMat(tpl,pv){const key=tpl+(pv?'p':'');if(FTM[key])return FTM[key];const ps=tpl==='ps';
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:ps?0.32:0.55,metalness:ps?0.12:0.08,vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.uniforms.uNr={value:ps?fjNumber():fjCodes()};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+(pv?'attribute vec3 bpos;attribute vec3 bnrm;':'')+'varying vec3 vBp;varying vec3 vBn;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+(pv?'vBp=bpos;vBn=bnrm;':'vBp=position;vBn=normal;'));
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vBp;varying vec3 vBn;uniform sampler2D uNr;
// Schweizer Kreuz in einem Quadrat der Kantenlänge s (Flagge 32 Einheiten: Arme 6 breit, Kreuz 20 lang); r: 0 = aussen, 1 = rotes Feld, 2 = Kreuz
float swiss(vec2 p,vec2 c,float s){vec2 q=abs((p-c)/s*32.0);if(max(q.x,q.y)>16.0)return 0.0;return ((q.x<3.0&&q.y<10.0)||(q.y<3.0&&q.x<10.0))?2.0:1.0;}
vec3 mark(vec2 p,vec2 dx,vec2 dy,vec2 c,float s,vec3 b,vec3 r,vec3 w,float m){vec3 a=vec3(0.0);for(int i=0;i<3;i++)for(int j=0;j<3;j++){float v=swiss(p+dx*(float(i)-1.0)*0.333+dy*(float(j)-1.0)*0.333,c,s);a+=m<0.5?(v>1.5?w:v>0.5?r:b):(v>1.5?r:b);}return a/9.0;}
// Hoheitszeichen der Luftwaffe: rote Scheibe (Durchmesser d) mit weissem Kreuz, ohne Rand
vec3 disc(vec2 p,vec2 dx,vec2 dy,float d,vec3 b,vec3 r,vec3 w){if(dot(p,p)>d*d*0.36)return b;vec3 a=vec3(0.0);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 q=(p+dx*(float(i)-1.5)*0.25+dy*(float(j)-1.5)*0.25)/d;vec2 k=abs(q);a+=dot(q,q)>0.25?b:((k.x<0.125&&k.y<0.4)||(k.y<0.125&&k.x<0.4))?w:r;}return a/16.0;}
float box(vec2 p,vec2 h){vec2 e=max(fwidth(p),vec2(0.002)),d=smoothstep(h+e,h-e,abs(p));return d.x*d.y;}
float crossOnly(vec2 p,vec2 c,float s){vec2 q=abs((p-c)/s*32.0);return ((q.x<3.0&&q.y<10.0)||(q.y<3.0&&q.x<10.0))?1.0:0.0;}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 P=vBp,N=normalize(vBn),Dx=dFdx(vBp),Dy=dFdy(vBp);float sx=P.x<0.0?-1.0:1.0;float ax=abs(P.x);vec3 col;
${ps?`
 // 28t: nach der F-5E der Patrouille Suisse (ref/fl18): unten rot mit grossem weissem Kreuz, Rücken und Flügeloberseiten weiss, geschwungene Bänder von der Nase bis ins Seitenleitwerk
 vec3 R=vec3(0.80,0.035,0.05),Wt=vec3(0.95,0.95,0.94);float wy=max(fwidth(P.y),0.002),top=smoothstep(0.45,0.6,N.y);
 if(P.y>0.62&&ax>0.95&&P.z>3.4&&abs(N.x)>0.3){float u=(P.z-3.7)/2.75,v=(P.y-0.55)/2.2,u2=u*u*sign(u),w=max(fwidth(v-u2),0.002);
  float f1=smoothstep(-w,w,v-0.18-1.0*u2),f2=smoothstep(-w,w,v-0.17-0.74*u2),f3=smoothstep(-w,w,v-0.10-0.5*u2);
  col=mix(R,Wt,f3);col=mix(col,R,f2);col=mix(col,Wt,f1);col=mark(P.zy,Dx.zy,Dy.zy,vec2(5.72,1.12),0.92,col,Wt,Wt,1.0);}
 else{float z=P.z,y0=mix(-0.16,0.60,smoothstep(-8.4,-2.6,z))-0.14*smoothstep(3.0,7.0,z),d=P.y-y0,k=smoothstep(-7.6,-4.5,z);
  float w1=0.10*k+0.02,w2=0.11*k;col=mix(R,Wt,smoothstep(-wy,wy,d));col=mix(col,R,smoothstep(-wy,wy,d-w1)*step(0.001,w2));col=mix(col,Wt,smoothstep(-wy,wy,d-w1-w2));
  if(z>2.6&&ax<1.3&&P.y>0.25)col=mix(col,Wt,top);
  vec3 F=cross(Dx,Dy);float fy=F.y/max(length(F),1e-9);/* Flächennormale zum Betrachter: Ober-/Unterseite der dünnen Flügel stimmt auch bei verdrehten Netznormalen */
  bool wg=ax>1.5||(ax>1.05&&P.y>0.0&&z>1.2&&z<4.2&&abs(fy)>0.5);if((P.y<0.62||z<4.2&&z>2.6&&ax>1.0)&&ax>0.62)col=wg?(fy>-0.12?Wt:R):mix(col,Wt,top*smoothstep(0.62,0.7,ax));
  if(z<-6.5)col=mix(col,Wt,1.0-smoothstep(-6.54,-6.5,z));
  if(wg?fy<0.0:N.y<-0.45)col=mark(P.xz,Dx.xz,Dy.xz,vec2(0.0,2.3),5.9,z<-6.52?Wt:R,Wt,Wt,1.0);
  if(ax>3.2&&fy>0.0&&z<4.4){vec2 c=vec2(ax-4.75,z-2.9);float r=length(c),e=max(fwidth(r),0.002);vec3 q=mark(c,vec2(Dx.x*sx,Dx.z),vec2(Dy.x*sx,Dy.z),vec2(0.0),0.6,R,Wt,Wt,1.0);col=mix(q,col,smoothstep(0.3-e,0.3+e,r));}
  if(abs(N.x)>0.35&&z>3.9&&z<5.5&&ax>0.7){vec2 t=vec2((sx<0.0?z-4.2:5.2-z)/1.0,(P.y-0.1)/0.23);if(t.x>0.0&&t.x<1.0&&t.y>0.0&&t.y<1.0)col=mix(col,Wt,texture2D(uNr,t).r);}}
`:`
 // 28aa: Schweizer Luftwaffe nach Fotos der J-5232, J-5023, J-5004 (ref/fl18/5–9): Seiten und Unterseite hellgrau (FS 36375), Oberseiten dunkler (FS 36320), Radom bläulich mit heller Spitze,
 // runde Hoheitszeichen oben und unten auf den Aussenflügeln und aussen am Seitenleitwerk, Kennung in Schwarz, gelbgrüne Leuchtstreifen
 vec3 Hi=vec3(0.235,0.270,0.298),Lo=vec3(0.335,0.370,0.394),R=vec3(0.70,0.022,0.035),Wt=vec3(0.93,0.93,0.92),Bk=vec3(0.018,0.019,0.022),Ls=vec3(0.50,0.53,0.33);
 vec3 F=cross(Dx,Dy);F/=max(length(F),1e-9);/* zeigt zum Betrachter: innen/aussen und oben/unten stimmen auch bei verdrehten Netznormalen */
 bool fin=P.y>0.6&&ax>0.9&&P.z>3.4&&abs(N.x)>0.3,wg=ax>1.25&&P.y<0.7;
 col=mix(Lo,Hi,wg?step(0.0,F.y):fin?0.0:smoothstep(0.42,0.62,N.y)*smoothstep(-0.05,0.1,P.y));
 col*=0.985+0.022*sin(P.z*1.7+ax*2.1)*sin(P.y*2.6-P.z*0.9);/* 17.38: weiche Unterschiede statt Blechfeldern im Raster */
 if(P.z<-6.52&&ax<0.5)col=mix(vec3(0.40,0.43,0.49),vec3(0.62,0.60,0.53),smoothstep(-7.84,-7.88,P.z));
 if(wg&&ax>4.4)col=disc(vec2(ax-4.92,P.z-3.08),vec2(Dx.x*sx,Dx.z),vec2(Dy.x*sx,Dy.z),0.66,col,R,Wt);
 if(fin&&F.x*sx>0.0){col=disc(vec2(P.z-5.27,P.y-1.76),Dx.zy,Dy.zy,0.52,col,R,Wt);
  float u=(sx<0.0?P.z-4.035:5.325-P.z)/1.29,v=(P.y-0.725)/0.23;if(u>0.0&&u<1.0&&v>0.0&&v<1.0)col=mix(col,Bk,texture2D(uNr,vec2(u,0.5+v*0.5)).r);
  float q=clamp((P.y-1.07)/0.8,0.0,1.0);col=mix(col,Ls,box(vec2(P.z-mix(5.38,5.81,q),P.y-1.47),vec2(0.03,0.40)));}
 if(abs(N.x)>0.3&&ax<0.62&&P.z<-5.3){float u=(sx<0.0?P.z+6.04:-5.46-P.z)/0.58,v=(P.y-0.26)/0.2;if(u>0.0&&u<1.0&&v>0.0&&v<1.0)col=mix(col,Bk,texture2D(uNr,vec2(u,v*0.5)).r);
  }
 if(abs(F.x)>0.3&&ax<0.62&&P.z<-5.3)col=mix(col,Ls,box(vec2(P.z+5.928,P.y-0.216),vec2(0.405,0.034)));
 if(abs(F.x)>0.4&&P.z>4.3&&P.z<5.7&&ax>0.6&&P.y<0.2)col=mix(col,Ls,box(vec2(P.z-4.89,P.y-0.011),vec2(0.46,0.04)));
`}
 diffuseColor.rgb*=col;}`);};
  m.userData.bp=!!pv;m.customProgramCacheKey=()=>'fighter'+key;return FTM[key]=m;}
// Geometrie mit Rumpflage (bpos, bnrm) als Zusatzattribut: bleibt auch nach dem Umlegen auf ein Gelenk erhalten
function fgBodyAttr(g){if(g.attributes.bpos)return g;g.setAttribute('bpos',g.attributes.position.clone());g.setAttribute('bnrm',g.attributes.normal.clone());return g;}
// Netz nach zusammenhängenden Stücken aufteilen; pick(Box3) → 0, 1 oder 2
function fjSplit(g0,pick){const g=g0.index?g0.toNonIndexed():g0.clone(),P=g.attributes.position,n=P.count,id=new Map(),of=new Int32Array(n);for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);let v=id.get(k);if(v===undefined)id.set(k,v=id.size);of[i]=v;}
  const u=[...Array(id.size).keys()],f=a=>{while(u[a]!==a)a=u[a]=u[u[a]];return a;};for(let t=0;t<n;t+=3){const a=f(of[t]);u[f(of[t+1])]=a;u[f(of[t+2])]=f(a);}
  const B=new Map(),v=new THREE.Vector3();for(let i=0;i<n;i++){const c=f(of[i]);if(!B.has(c))B.set(c,new THREE.Box3());B.get(c).expandByPoint(v.fromBufferAttribute(P,i));}const w=new Map();for(const [c,b] of B)w.set(c,pick(b));
  return [0,1,2].map(q=>{const I=[];for(let t=0;t<n;t+=3)if(w.get(f(of[t]))===q)I.push(t,t+1,t+2);if(!I.length)return null;const o=new THREE.BufferGeometry();for(const k of Object.keys(g.attributes)){const a=g.attributes[k],z=a.itemSize,A=new Float32Array(I.length*z);I.forEach((s,d)=>{for(let e=0;e<z;e++)A[d*z+e]=a.array[s*z+e];});o.setAttribute(k,new THREE.BufferAttribute(A,z));}return o;});}
// Teil mit Gelenk an der Hinterkante (Vorflügel)
function fjRearPiv(g,mat,body){const m=g.clone(),p=m.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-p.getZ(i));const [A,B]=fgSpHinge(m);A.z*=-1;B.z*=-1;const h=new THREE.Group(),lg=g.clone();lg.translate(-A.x,-A.y,-A.z);h.position.copy(A);const o=new THREE.Mesh(lg,mat);o.castShadow=o.receiveShadow=true;h.add(o);body.add(h);return{g:h,ax:B.clone().sub(A).normalize()};}
// Fahrwerksklappen der F/L-18D: jede an ihrer Scharnierkante (Innen- und Aussenblech zusammen); [Teile, Scharnier x,y,z, Achse, Winkel offen]
function fjDoors(P,GB,body,parts,mat,white){const V=[
    [['FrontGearFlapInside','GearFlapOutside'],[-0.35,-0.3,0],'z',-1.92],[['FrontGearFlapInside#2','GearFlapOutside#2'],[0.35,-0.3,0],'z',1.92],
    [['FrontGearFlapInside#3','GearFlapOutside#3'],[0.18,-0.39,0],'z',1.5],[['FrontGearFlapInside#4','GearFlapOutside#4'],[0.17,-0.4,0],'z',1.5],
    [['LeftGearFlapInside','GearFlapOutside#5','LeftGearFlapInside#2','GearFlapOutside#7'],[-0.22,-0.73,0],'z',1.45],[['RightGearFlapInside','GearFlapOutside#6','RightGearFlapInside#2','GearFlapOutside#8'],[0.22,-0.73,0],'z',-1.45],
    [['LeftGearFlapInside#3','GearFlapOutside#10'],[0,-0.72,3.78],'x',-1.4],[['RightGearFlapInside#3','GearFlapOutside#9'],[0,-0.72,3.78],'x',-1.4]];
  parts.fjDoors=V.map(([N,h,ax,a])=>{const g=new THREE.Group();g.position.set(...h);body.add(g);for(const n of N){if(!P[n])continue;const q=GB(n).clone();q.translate(-h[0],-h[1],-h[2]);const I=/Inside/.test(n),m=new THREE.Mesh(I?innenUV(q):q,I?klInnen(white):mat);m.castShadow=true;g.add(m);}return{g,ax,a};});}
// 17.13: Innenseiten der Jagdflugzeug-Klappen mit Spanten und rotem Rand statt weisser Platten
const KLI=new Map();function klInnen(w){if(KLI.has(w))return KLI.get(w);const m=innenStoff().f.clone();m.side=THREE.FrontSide;m.vertexColors=false;KLI.set(w,m);return m;}
function innenUV(g){g.computeBoundingBox();const b=g.boundingBox,s=b.getSize(new THREE.Vector3()),p=g.attributes.position,q=s.y>s.x?'y':'x',u=new Float32Array(p.count*2),nz=Math.max(1,Math.round(s.z/.55)),nq=Math.max(1,Math.round(s[q]/.55));for(let i=0;i<p.count;i++){u[2*i]=(p.getZ(i)-b.min.z)/s.z*nz;u[2*i+1]=((q==='y'?p.getY(i):p.getX(i))-b.min[q])/s[q]*nq;}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g;}
const _fa=new THREE.Vector3(),_fq=new THREE.Quaternion(),_fi=new THREE.Quaternion();
const _ct=new THREE.Vector3();
function fjAnimate(p,st,gp,SM,fl,dt){
  const open=SM(gp/0.18);for(const d of p.fjDoors)d.g.rotation[d.ax]=d.a*open;// wie beim Vorbild: bei ausgefahrenem Fahrwerk bleiben die Klappen offen
  for(const L of p.fj.legs){const k=gp>=0.999?1:gp<=0.001?0:SM((gp-0.18-L.off)/0.7);L.g.visible=gp>0.02;if(L.y0==null)L.y0=L.g.position.y;L.g.position.y=L.y0+(gp>0.98?L.ct||0:0);L.g.quaternion.copy(L.q1).slerp(_fi.identity(),k);L.wp.quaternion.copy(L.w1).slerp(_fi.identity(),SM(k*1.25-0.1));
    if(L.br){const b=L.br;b.g.visible=gp>0.02;_fa.copy(b.at).applyQuaternion(L.g.quaternion).add(L.g.position).sub(b.g.position);const l=_fa.length();_fa.divideScalar(l);_fq.setFromUnitVectors(b.d0,_fa);b.g.quaternion.copy(_fq).multiply(b.q0);b.g.scale.set(1,1,l/b.len);}}
  for(const q of p.lef2)q.g.quaternion.setFromAxisAngle(q.ax,-fl*0.5);
  // Rollen: die Höhenleitwerke helfen gegensinnig mit; Querruder hängen mit den Klappen
  const a=st.ail||0;p.elevR.rotation.x+=a*0.14;p.elevL.rotation.x-=a*0.14;p.ailR.rotation.x+=fl*0.35;p.ailL.rotation.x+=fl*0.35;
  // Luftbremse: gleichmässig in rund 1,5 s auf 60°
  const t=st.airbrake||st.spoiler?1:0;p.abP=p.abP||0;p.abP+=Math.max(-dt*0.8,Math.min(dt*0.8,t-p.abP));const u=SM(p.abP),U=p.abUp;p.abrake.rotation.x=-u*1.05;U.well.visible=U.st.visible=p.abP>0.01;
  if(U.st.visible){_fa.copy(U.at).applyAxisAngle(_fi2,p.abrake.rotation.x).add(p.abrake.position).sub(U.st.position);const l=_fa.length();U.st.quaternion.setFromUnitVectors(_fz,_fa.divideScalar(l));U.ro.scale.z=l;}}
const _fi2=new THREE.Vector3(1,0,0),_fz=new THREE.Vector3(0,0,1);
// linke Hälfte (x < 0) behalten und rechts spiegeln
function mirHalf(g0){const key=g0.uuid+'|mir';if(FGG[key])return FGG[key].clone();const g=g0.toNonIndexed(),p=g.attributes.position,P=[],n=p.count;for(let t=0;t<n;t+=3){const T=[0,1,2].map(k=>[p.getX(t+k),p.getY(t+k),p.getZ(t+k)]);if(T[0][0]+T[1][0]+T[2][0]>0.02)continue;const S=T.map(v=>[Math.min(v[0],0),v[1],v[2]]);for(const v of S)P.push(...v);for(const v of [S[0],S[2],S[1]])P.push(-v[0],v[1],v[2]);}
  const h=new THREE.BufferGeometry(),c=P.length/3;h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(c*2),2));h.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(c*3).fill(1),3));h.computeVertexNormals();return FGG[key]=h;}
// Dampfkegel um Mach 1 (Prandtl-Glauert): durchsichtige Hülle um die Rumpfmitte
function dampf(body,parts){const g=new THREE.CylinderGeometry(0.5,4.2,6.5,40,1,true);g.rotateX(-Math.PI/2);const cv=document.createElement('canvas');cv.width=8;cv.height=128;const x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,0,128);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.55,'rgba(255,255,255,0.35)');gr.addColorStop(0.8,'rgba(255,255,255,0.7)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,8,128);
    const t=new THREE.CanvasTexture(cv);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:0}));m.position.set(0,0.4,1.6);m.visible=false;m.renderOrder=6;body.add(m);parts.vap=m;}
function buildFighter(body,parts,L){const D=fgData('f18d'),P={};for(const r of D.parts)P[r.n]=r;
  const tp=L&&L.tpl==='ps'?'ps':'lw',PM=fighterMat(tp),PMp=fighterMat(tp,1),G=n=>fgGeo(P[n],D,null),GB=n=>fgBodyAttr(G(n));
  const glass=AI?new THREE.MeshStandardMaterial({color:0x1a1814,roughness:0.06,metalness:0.2,envMapIntensity:1.0}):glas(.44,1.1,0x6b6046),/* 16.34: durchsichtige, leicht getönte Haube, darunter zwei Schleudersitze mit Besatzung */
    inner=new THREE.MeshStandardMaterial({color:0x2a2d31,roughness:0.85,vertexColors:true,side:THREE.DoubleSide}),dark=new THREE.MeshStandardMaterial({color:0x24272b,roughness:0.9,vertexColors:true}),
    metal=new THREE.MeshStandardMaterial({color:0x5e6064,roughness:0.42,metalness:0.8,vertexColors:true}),grey=new THREE.MeshStandardMaterial({color:0x9aa0a6,roughness:0.5,metalness:0.2,vertexColors:true}),
    gearM=new THREE.MeshStandardMaterial({color:0xd5d8db,roughness:0.45,metalness:0.25,vertexColors:true}),tyre=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.75,vertexColors:true});
  // 15.28 (28z): die Verdeckung wurde mit offenen Klappen gerechnet – am geschlossenen Bauch blieben dunkle Flecken neben den Schächten
  if(!D.aoBelly){D.aoBelly=1;for(const r of D.parts)if(r.k==='skin'||r.k==='door'){const g=G(r.n),p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z>-5&&z<4.4&&Math.abs(p.getX(i))<1.25&&p.getY(i)<-0.2&&(r.k==='door'||n.getY(i)<-0.35)&&c.getX(i)<0.93)c.setXYZ(i,0.93,0.93,0.93);}}}
  const add=(n,m)=>{const o=new THREE.Mesh(G(n),m);o.castShadow=o.receiveShadow=true;body.add(o);return o;};
  const piv=(n,vert)=>fgPivot(GB(n),PMp,body,vert);/* Ruder: Lackierung aus der Rumpflage vor dem Umlegen aufs Gelenk */
  for(const r of D.parts){const k=r.k;
    if(k==='skin')add(r.n,PM);else if(k==='glass'){const o=add(r.n,glass);o.castShadow=false;o.renderOrder=2;o.name='ckGlas';}else if(/GearBay$/.test(r.n)){gearMats();const o=new THREE.Mesh(fgWellGeo(G(r.n)),M.wellIn);o.receiveShadow=true;body.add(o);}else if(k==='inner')add(r.n,inner);else if(k==='dark'){const o=add(r.n,tp==='ps'?dark:PM),g=o.geometry=mirHalf(o.geometry);/* rechts fehlt im Modell ein Streifen: linke Hälfte spiegeln */if(tp!=='ps'){const q=g.attributes.position,X=(i,k)=>q.getComponent(i,k);for(let t=0;t<q.count;t+=3){const ny=(X(t+1,2)-X(t,2))*(X(t+2,0)-X(t,0))-(X(t+1,0)-X(t,0))*(X(t+2,2)-X(t,2));if(ny<0)for(let k=0;k<3;k++){const a=X(t+1,k);q.setComponent(t+1,k,X(t+2,k));q.setComponent(t+2,k,a);}}g.computeVertexNormals();g.attributes.color.array.fill(0.97);}}/* kein schwarzer Blendschutz vor der Scheibe bei der Luftwaffe */
    else if(k==='metal'){/* 15.22 (28l): eckige FG-Düsen durch runde eigene ersetzt */}else if(k==='grey')add(r.n,grey);}
  // 28aa: die Leuchtstreifen (Formationslichter) sind im Modell Löcher in der Haut – Streifen einsetzen (vorher sah man durch den Rumpf)
  for(const sd of [1,-1])for(const [x0,x1,x2,x3,y0,y1,z0,z1] of [[0.432,0.402,0.470,0.448,0.165,0.246,-6.36,-5.52],[1.102,1.102,1.102,1.102,-0.024,0.046,4.44,5.34]]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([sd*x0,y0,z0,sd*x1,y1,z0,sd*x2,y0,z1,sd*x3,y1,z1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(8),2));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(12).fill(1),3));g.setIndex(sd>0?[0,1,2,1,3,2]:[0,2,1,1,2,3]);g.computeVertexNormals();body.add(new THREE.Mesh(g,PM));}
  fjDoors(P,GB,body,parts,PMp,gearM);
  // Ruder: Stabilatoren (ganz beweglich), zwei Seitenruder, Querruder, Klappen, Vorflügel, Luftbremse
  parts.elevR=piv('stabR');parts.elevL=piv('stabL');parts.rud=piv('rudR',true);parts.rud2=piv('rudL',true);
  parts.ailR=piv('ailR');parts.ailL=piv('ailL');
  const fR=piv('flapR'),fL=piv('flapL');fR.userData.maxRot=fL.userData.maxRot=0.6;parts.flaps=[{s0:0,s1:1,R:fR,L:fL}];parts.flapR=fR;parts.flapL=fL;
  parts.lef2=['lefR','lefL'].map(n=>fjRearPiv(GB(n),PMp,body));/* 15.26: Gelenk an der Hinterkante, vorher kippte der Vorflügel um seine Vorderkante nach oben */
  // Luftbremse (28u): Platte auf dem Rücken zwischen den Seitenleitwerken, Scharnier vorn, öffnet nach OBEN; darunter Mulde und Hydraulikstrebe
  {const g=GB('abrake');g.computeBoundingBox();const bb=g.boundingBox,y0=bb.max.y,z0=bb.min.z,h=new THREE.Group();h.position.set(0,y0,z0);const lg=g.clone();lg.translate(0,-y0,-z0);const m=new THREE.Mesh(lg,PMp);m.castShadow=true;h.add(m);
    const wh=new THREE.MeshStandardMaterial({color:0xd9dcdd,roughness:0.6,side:THREE.DoubleSide}),in1=new THREE.Mesh(lg,wh);in1.scale.set(0.93,1,0.95);in1.position.set(0,-0.02,0.04);h.add(in1);
    const well=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({color:0x8f9396,roughness:0.85,side:THREE.DoubleSide}));well.position.set(0,y0-0.1,z0);well.visible=false;body.add(well);
    const st=new THREE.Group(),ro=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,1,12).translate(0,0.5,0).rotateX(Math.PI/2),gearM),cy=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.45,12).translate(0,0.225,0).rotateX(Math.PI/2),gearM);for(const q of [ro,cy]){q.material=new THREE.MeshStandardMaterial({color:0xc9cdd0,roughness:0.35,metalness:0.6});}
    st.add(ro,cy);st.position.set(0,0.42,5.15);st.visible=false;body.add(st);body.add(h);parts.abrake=h;parts.abUp={well,st,ro,at:new THREE.Vector3(0,-0.16,1.0)};}
  if(!AI)body.add(kabine('f18d',{x:0,y:1.25,z:-2.93,w:.40,vorn:-4.42,brett:.985,brettZ:-3.60,brettB:.30,brettV:.10,hinten:-.55,boden:.80,bodenV:-3.75,wand:false,knueppel:1,leute:[[0,-2.93,'helm'],[0,-1.46,'helm',.09]],sitzB:.40,c:0x2c2f2b,schirme:[-.5,.5],
    extra:(B,V)=>{B.box(.34,.22,.10,0,1.27,-2.62,0x24262a);B.box(.34,.24,.10,0,1.38,-1.15,0x24262a);B.box(.56,.10,.30,0,1.02,-2.18,0x17191c);B.box(.50,.26,.04,0,.92,-2.03,0x2b2f34);for(const s of[1,-1]){B.box(.012,.17,.012,s*.075,1.09,-3.66,0x33373b,1,-.35);B.box(.09,.05,2.75,s*.385,.86,-2.0,0x1d1f22);}void V;}}));
  parts.spoilers=[];
  // Fahrwerk (28s) nach Vorbild: Bugbein schwenkt nach vorn, die Strebe folgt ihm als Teleskop; Hauptbeine schwenken nach hinten und innen, die Räder legen sich
  // dabei flach in den Schacht. Beine und Streben sind im Modell ein Netz – nach zusammenhängenden Stücken getrennt.
  parts.fj={legs:[]};
  const leg=(gn,wn,o)=>{const [BR,FX,LG]=fjSplit(G(gn),o.pick),pv=new THREE.Vector3(...o.pv),gr=new THREE.Group();gr.position.copy(pv);body.add(gr);
    const mesh=(g,par,v)=>{if(!g)return null;g.translate(-v.x,-v.y,-v.z);const m=new THREE.Mesh(g,gearM);m.castShadow=true;par.add(m);return m;};mesh(LG,gr,pv);mesh(FX,body,new THREE.Vector3());
    const wg=G(wn).clone();wg.computeBoundingBox();const c=wg.boundingBox.getCenter(new THREE.Vector3()),r=(wg.boundingBox.max.y-wg.boundingBox.min.y)/2;wg.translate(-c.x,-c.y,-c.z);
    const wp=new THREE.Group(),w=new THREE.Group();wp.position.copy(c).sub(pv);gr.add(wp);wp.add(w);{const p=wg.attributes.position,q=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const l=Math.hypot(p.getY(i),p.getZ(i))<r*0.62?0.62:0.022;q[3*i]=q[3*i+1]=l;q[3*i+2]=l*1.04;}wg.setAttribute('color',new THREE.BufferAttribute(q,3));}/* Felgen weiss wie das Bein */const wm=new THREE.Mesh(wg,tyre);wm.castShadow=true;w.add(wm);w.userData.r=r;parts.wheels.push(w);
    const L={g:gr,wp,off:o.off,q1:new THREE.Quaternion(),w1:new THREE.Quaternion()};
    if(o.nose)L.q1.setFromAxisAngle(new THREE.Vector3(1,0,0),o.nose);
    else{const a=c.clone().sub(pv).normalize(),t=new THREE.Vector3(...o.to).sub(pv).normalize(),k=new THREE.Vector3(...o.knee).sub(pv);k.addScaledVector(a,-k.dot(a)).normalize();const kt=new THREE.Vector3(o.sg*-1,0.1,0);kt.addScaledVector(t,-kt.dot(t)).normalize();
      const M0=new THREE.Matrix4().makeBasis(a,k,a.clone().cross(k)),M1=new THREE.Matrix4().makeBasis(t,kt,t.clone().cross(kt));L.q1.setFromRotationMatrix(M1.multiply(M0.invert()));
      const X=new THREE.Vector3(1,0,0),up=new THREE.Vector3(0,1,0).applyQuaternion(L.q1.clone().invert());if(up.x<0)up.negate();L.w1.setFromUnitVectors(X,up);}
    if(BR){const b0=new THREE.Vector3(...o.b0),b1=new THREE.Vector3(...o.b1),bg=new THREE.Group();bg.position.copy(b0);body.add(bg);const iq=new THREE.Quaternion().setFromUnitVectors(b1.clone().sub(b0).normalize(),new THREE.Vector3(0,0,1));
      BR.translate(-b0.x,-b0.y,-b0.z);BR.applyQuaternion(iq);const m=new THREE.Mesh(BR,gearM);m.castShadow=true;bg.add(m);L.br={g:bg,at:b1.clone().sub(pv),len:b0.distanceTo(b1),q0:iq.clone().invert(),d0:b1.clone().sub(b0).normalize()};}
    parts.fj.legs.push(L);};
  leg('gearN','wheelN',{pv:[0,-0.3,-2.9],nose:1.74,off:0,b0:[0,-0.37,-1.56],b1:[0,-1.0,-2.62],pick:b=>b.max.z>-1.4?1:b.max.z>-1.7?0:b.min.z>-2.63&&b.max.y>-0.35?1:2});
  for(const [n,sg] of [['L',-1],['R',1]])leg('gear'+n,'wheel'+n,{pv:[sg*0.9,-0.55,1.72],sg,to:[sg*0.63,-0.47,3.14],knee:[sg*1.2,-1.35,1.85],off:0.05+(sg>0?0.03:0),b0:[sg*0.48,-0.5,1.805],b1:[sg*0.95,-1.02,1.8],
    pick:b=>Math.min(Math.abs(b.min.x),Math.abs(b.max.x))<0.6?0:2});
  // 17.13: Düsen mit beweglichen Lamellen, Nachbrenner, Träger und Tanks (jaeger.js)
  duesen(body,parts,{CT:canvasTex,AI});if(!AI&&tp!=='ps')lasten(body,{CT:canvasTex});
  dampf(body,parts);
  parts.lights=navLights(body,[{p:[-5.84,0.05,2.25],c:[1,0.05,0.05],s:0.7},{p:[5.84,0.05,2.25],c:[0.05,1,0.2],s:0.7},{p:[0,0.35,7.9],c:[1,1,1],s:0.6},
    {p:[-1.72,2.25,5.7],c:[1,1,1],strobe:1,s:0.5},{p:[1.72,2.25,5.7],c:[1,1,1],strobe:1,s:0.5}]);
  parts.eye=new THREE.Vector3(0,1.27,-2.95);parts.landing=new THREE.Vector3(0,-0.95,-3.05);parts.body=body;}
// 15.11: Feuerwehr und Titlis mit FlightGear-Aussenhaut (Luis: «Silhouette komplett falsch», «in echt viel eleganter»);
// Propeller, Fahrwerk und Lichter bleiben die eigenen, alles andere kommt aus dem Modell (gleicher Rahmen wie der eigene Bausatz)
const SMALLFG={feuer:'cl415',titlis:'pc12'};
function fgSmall(did,body,parts,PT,P0){const keep=new Set([...(parts.props||[]).map(p=>p.g),...(parts.gear||[]).map(g=>g.g),parts.lights&&parts.lights.P].filter(Boolean));
  let skin=null,best=0;body.traverse(o=>{if(o.isMesh&&o.material&&o.material.map&&!o.material.transparent){o.geometry.computeBoundingBox();const l=o.geometry.boundingBox.max.z-o.geometry.boundingBox.min.z;if(l>best){best=l;skin=o;}}});
  const CK=parts.fgCk;delete parts.fgCk;if(CK){body.updateMatrixWorld(true);}
  for(const c of [...body.children])if(!keep.has(c))body.remove(c);parts.cabin=[];
  const D=fgData(did);const nb=LV&&LV.tpl==='schwarz';fgModel(D,body,parts,skin.material,PT&&PT.fin,nb?'#141518':LV&&LV.base);
  if(did==='pc12'){bugT12(body);let wm=null;const g0=fgGeo(D.parts.find(r=>r.n==='ailes'),D,D.X);body.traverse(q=>{if(q.isMesh&&q.geometry===g0)wm=q.material;});
    const x0=7.475,WP=fgWingProf(D,7.43),c=WP.zB-WP.zA,hm=WP.at(WP.zA+c*0.3),t=(hm[1]-hm[0])/c*1.04;if(wm){const g=wingletGeo({x:x0,y:(hm[0]+hm[1])/2-0.012,z:WP.zA},{h:0.8,cant:20,rb:0.52,sw:47,c0:c,c1:c*0.34,t0:t,t1:0.09,tp:0.85,le:0.62});for(const gg of [g,mirror(g)]){const m=new THREE.Mesh(gg,wm);m.castShadow=true;body.add(m);}}}
  if(FGKL[did]){for(const g of parts.gear)body.remove(g.g);parts.gear=[];parts.wheels=[];fgGearBuild(D,body,parts,P0,FGKL[did].small,()=>0);}
  fgOpenGlass(D,body,parts);const W=null;if(W)fgWindows(body,parts,W.rows,W.L,W.PR,D,'fw'+did,W.dz);
  if(CK&&!FGWIN[did]){const inv=new THREE.Matrix4().copy(body.matrixWorld).invert(),L=[];CK.traverse(o=>{if(o.isMesh)L.push([o,new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)]);});fgProject(body,parts,L,D,'ck'+did);}delete parts.fgWinSpec;delete parts.fgSkinG;}
// 15.22 (28h, 28k): Aufbereitung je Modell, einmalig – kleine Löcher in Rumpf-/Flügelteilen schliessen und Normalen an den Teilegrenzen angleichen (sonst sichtbare Naht-Ringe)
function fgFix(D){if(D.fixed)return;D.fixed=true;/* 17.29: Schlüssel als Zahlen statt Texte – spart beim Losfliegen rund 150 MB Abfall (Handy) */const near=new Map(),cell=(x,y,z)=>((Math.round(x*2)+4096)*8192+Math.round(y*2)+4096)*8192+Math.round(z*2)+4096;
  for(const r of D.parts)if(r.k==='win'&&D.id!=='a21n'/* 17.15: L-321neo bekommt eine eigene, regelmässige Fensterreihe – alte Löcher schliessen */||r.k==='glass'||r.k==='mask'){const p=fgGeo(r,D,D.X).attributes.position;for(let i=0;i<p.count;i+=2)near.set(cell(p.getX(i),p.getY(i),p.getZ(i)),1);}
  const G=D.parts.filter(r=>r.k==='skin'||r.k==='wing'||r.k==='stab').map(r=>[r,fgGeo(r,D,D.X)]);
  for(const [r,g] of G){// Randschleifen: Kanten, die nur zu einem Dreieck gehören
    const p=g.attributes.position,n=p.count,id=new Map(),V=[],of=new Int32Array(n);for(let i=0;i<n;i++){const k=((Math.round(p.getX(i)*250)+32768)*65536+Math.round(p.getY(i)*250)+32768)*65536+Math.round(p.getZ(i)*250)+32768;let v=id.get(k);if(v===undefined){v=V.length;id.set(k,v);V.push(i);}of[i]=v;}
    const ix=g.index?g.index.array:Uint32Array.from({length:n},(_,i)=>i),E=new Map(),M9=V.length+1;for(let t=0;t<ix.length;t+=3)for(let e=0;e<3;e++){const a=of[ix[t+e]],b=of[ix[t+(e+1)%3]];if(a===b)continue;const k=a<b?a*M9+b:b*M9+a;E.set(k,E.has(k)?-1:a*M9+b);}
    const nx=new Map();for(const e of E.values())if(e>=0){const b=e%M9,a=(e-b)/M9;if(nx.has(b))nx.set(b,-1);else nx.set(b,a);}E.clear();/* Gegenrichtung = Umlauf des Füllstücks */
    const add=[],seen=new Set();for(const s0 of nx.keys()){if(seen.has(s0))continue;const L=[];let v=s0,ok=false;while(v!=null&&v>=0&&!seen.has(v)&&L.length<90){seen.add(v);L.push(v);v=nx.get(v);if(v===s0){ok=true;break;}}if(!ok||L.length<3)continue;
      let per=0,cx=0,cy=0,cz=0;const P=L.map(q=>[p.getX(V[q]),p.getY(V[q]),p.getZ(V[q])]);P.forEach((a,i)=>{const b=P[(i+1)%P.length];per+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);cx+=a[0];cy+=a[1];cz+=a[2];});cx/=P.length;cy/=P.length;cz/=P.length;
      if(D.id==='b748'&&r.k==='skin'&&per>1.2&&per<8&&cy>2&&cz<-28){(D.ckLoops=D.ckLoops||[]).push(P);continue;}/* 747-8: das Modell hat keine Cockpitscheiben, nur Öffnungen */
      if(D.ckN&&r.k==='skin'&&cz-(D.nz??-D.L/2)<kappeBis(D.glatt))continue;/* 16.34: vorne liegt die glatte Nase (haut.js) */if(per>(r.k==='skin'?1.9:6))continue;let w=false;for(const dx of [-0.25,0,0.25])for(const dy of [-0.25,0,0.25])for(const dz of [-0.25,0,0.25])if(near.has(cell(cx+dx,cy+dy,cz+dz)))w=true;if(w&&!(D.fillDoor&&r.n==='doors'))continue;
      if(r.k==='wing'){// 15.43: in sich gefaltete Schleife (L-330/340) – die Füllung lag zur Hälfte verkehrt herum auf der Haut (dunkle Splitter im Flügel)
        let A=[0,0,0],s=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length],e=[a[0]-cx,a[1]-cy,a[2]-cz],f=[b[0]-cx,b[1]-cy,b[2]-cz],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];s+=Math.hypot(...n);A=A.map((v,k)=>v+n[k]);});if(Math.hypot(...A)<s*0.5)continue;}
      add.push([L,[cx,cy,cz]]);}
    if(!add.length)continue;let zv=0,zi=0;for(const [L] of add){zv+=L.length+1;zi+=L.length*3;}const nA=g.attributes.normal.array,uA=g.attributes.uv.array,cA=g.attributes.color.array,gross=(q,k,z)=>{const o=new Float32Array(q.length+z*k);o.set(q);return o;},pos=gross(p.array,3,zv),nor=gross(nA,3,zv),uv=gross(uA,2,zv),col=gross(cA,3,zv),I=new(n+zv>65535?Uint32Array:Uint16Array)(ix.length+zi);I.set(ix);let vn=n,in_=ix.length;
    for(const [L,c] of add){const b=vn;let N=[0,0,0],u=0,v=0,a=0;for(const q of L){const i=V[q];for(let k=0;k<3;k++){pos[3*vn+k]=p.array[3*i+k];nor[3*vn+k]=nA[3*i+k];col[3*vn+k]=cA[3*i+k];N[k]+=nA[3*i+k];}uv[2*vn]=uA[2*i];uv[2*vn+1]=uA[2*i+1];vn++;u+=uA[2*i];v+=uA[2*i+1];a+=cA[3*i];}
      const l=Math.hypot(...N)||1,m=L.length;for(let k=0;k<3;k++){pos[3*vn+k]=c[k];nor[3*vn+k]=N[k]/l;col[3*vn+k]=a/m;}uv[2*vn]=u/m;uv[2*vn+1]=v/m;vn++;for(let k=0;k<m;k++){I[in_++]=b+k;I[in_++]=b+(k+1)%m;I[in_++]=b+m;}}
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(I,1));(D.filled=D.filled||[]).push(r.n+':'+add.length);}
  // Normalen und Verdeckung angleichen: Eckpunkte verschiedener Hautteile, die näher als 3 cm beieinander liegen und ähnlich schauen
  /* 17.14 (158): bei der L-380 auch die Flügelstücke – sonst sah man an der Wurzel die Stückgrenzen als Schattenkante */for(const S of [G.filter(([r])=>r.k==='skin'&&!/door|cargo|gear|port|_l(g|sm)|FLG|NLG|cube|bathtub/i.test(r.n)),D.id==='a380'?G.filter(([r])=>/^(wingseg|leading|trailing|bathtub)/.test(r.n)):[]]){if(!S.length)continue;const H=new Map(),ck=(x,y,z)=>x*73856093^y*19349663^z*83492791;S.forEach(([,g],gi)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=ck(Math.floor(p.getX(i)/0.05),Math.floor(p.getY(i)/0.05),Math.floor(p.getZ(i)/0.05));let a=H.get(k);if(!a)H.set(k,a=[]);a.push(gi,i);}});
  const out=[];S.forEach(([,g],gi)=>{const p=g.attributes.position,q=g.attributes.normal,c=g.attributes.color;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=q.getX(i),b=q.getY(i),d=q.getZ(i);let sx=a,sy=b,sz=d,sc=c.getX(i),m=1,hit=false;
    for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++)for(let oz=-1;oz<=1;oz++){const L=H.get(ck(Math.floor(x/0.05)+ox,Math.floor(y/0.05)+oy,Math.floor(z/0.05)+oz));if(!L)continue;for(let e=0;e<L.length;e+=2){if(L[e]===gi)continue;const h=S[L[e]][1],j=L[e+1],P=h.attributes.position;if(Math.hypot(P.getX(j)-x,P.getY(j)-y,P.getZ(j)-z)>0.03)continue;const N=h.attributes.normal,nx=N.getX(j),ny=N.getY(j),nz=N.getZ(j);if(nx*a+ny*b+nz*d<0.8)continue;sx+=nx;sy+=ny;sz+=nz;sc+=h.attributes.color.getX(j);m++;hit=true;}}
    if(hit){const l=Math.hypot(sx,sy,sz);out.push(g,i,sx/l,sy/l,sz/l,sc/m);}}});
  for(let k=0;k<out.length;k+=6){const g=out[k],i=out[k+1],c=out[k+5];g.attributes.normal.setXYZ(i,out[k+2],out[k+3],out[k+4]);g.attributes.color.setXYZ(i,c,c,c);}}
}
// Spalten im Flügel (zwischen Kasten, Klappen und Rudern sah man durch): Schnitte alle 0,4 m, Lücken mit einem dünnen Körper schliessen
// Scheiben aus den Öffnungen (747-8): jede Randschleife als Fächer, 1 cm nach innen
// 15.34 (Punkt 2): Titlis und Feuervogel – die Modelle haben echte Fensteröffnungen in der Haut. Diese werden verglast (vorher lagen gezeichnete Scheiben ungenau darüber:
// zackige Ränder, «zwei schwarze Blöcke»). ck/cab: welche Randschleifen Cockpit- bzw. Kabinenfenster sind (Umfang, Mitte x/y/z)
const FGWIN={pc12:{ck:(u,x,y,z)=>y>0.4&&z<-3.4&&z>-4.3&&u<2.7,cab:(u,x,y)=>u>0.9&&u<1.3&&y>0.4&&y<0.6},cl415:{ck:(u,x,y,z)=>y>0.9&&z<-4.5&&u<3.2,cab:(u,x,y)=>u>1&&u<1.35&&y>0.5&&y<0.8}};
function fgOpenGlass(D,body,parts){const W=FGWIN[D.id];if(!W)return;if(!D.owin){const O=[[],[]],seenC=[];
    for(const r of D.parts){if(r.k!=='skin')continue;const g=fgGeo(r,D,D.X),p=g.attributes.position,n=p.count,id=new Map(),V=[],of=new Int32Array(n);
      for(let i=0;i<n;i++){const k=Math.round(p.getX(i)*250)+','+Math.round(p.getY(i)*250)+','+Math.round(p.getZ(i)*250);let v=id.get(k);if(v===undefined){v=V.length;id.set(k,v);V.push([p.getX(i),p.getY(i),p.getZ(i)]);}of[i]=v;}
      const ix=g.index?g.index.array:[...Array(n).keys()],E=new Map(),nx=new Map();for(let t=0;t<ix.length;t+=3)for(let e=0;e<3;e++){const a=of[ix[t+e]],b=of[ix[t+(e+1)%3]];if(a===b)continue;const k=a<b?a+'_'+b:b+'_'+a;E.set(k,E.has(k)?null:[a,b]);}
      for(const e of E.values())if(e)nx.set(e[1],nx.has(e[1])?-1:e[0]);const seen=new Set();
      for(const s0 of nx.keys()){if(seen.has(s0))continue;const L=[];let v=s0,ok=false;while(v!=null&&v>=0&&!seen.has(v)&&L.length<90){seen.add(v);L.push(V[v]);v=nx.get(v);if(v===s0){ok=true;break;}}if(!ok||L.length<6)continue;
        let u=0;const c=[0,0,0];L.forEach((a,i)=>{const b=L[(i+1)%L.length];u+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);for(let k=0;k<3;k++)c[k]+=a[k]/L.length;});if(seenC.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2])<0.1))continue;
        const j=W.ck(u,...c)?0:W.cab(u,...c)?1:-1;if(j>=0){seenC.push(c);
          // PC-12 NGX: hohe Fenster mit runden Ecken statt der ovalen des älteren Modells; das Rechteck umschreibt die Öffnung, Wölbung aus ihrem Rand
          if(j===1&&D.id==='pc12'){let a=0,b=0;for(const q of L){a=Math.max(a,Math.abs(q[2]-c[2]));b=Math.max(b,Math.abs(q[1]-c[1]));}const sg=c[0]<0?-1:1,cv=L.map(q=>[q[1]-c[1],Math.abs(q[0])]).sort((x,y)=>x[0]-y[0]),X=y=>{let i=1;while(i<cv.length-1&&cv[i][0]<y)i++;const p=cv[i-1],q=cv[i],t=Math.min(1,Math.max(0,(y-p[0])/((q[0]-p[0])||1)));return p[1]+(q[1]-p[1])*t;},W2=[],pw=q=>Math.sign(q)*Math.pow(Math.abs(q),0.5),A0=(L[1][2]-c[2])*(L[0][1]-c[1])-(L[1][1]-c[1])*(L[0][2]-c[2])>0?-1:1;
            for(let k=0;k<32;k++){const t=k/32*Math.PI*2*A0,y=b*1.02*pw(Math.sin(t));W2.push([sg*(X(y)+0.004),c[1]+y,c[2]+a*0.97*pw(Math.cos(t))]);}O[j].push([W2,c]);}
          else O[j].push([L,c]);}}}
    // Scheibe: Dichtung (2,5 cm) am Rand, innen Glas, Mitte leicht nach aussen gewölbt
    D.owin=O.map(Q=>{const mk=()=>({p:[],i:[],n:[]}),S=mk(),G=mk();for(const [L,c] of Q){let N=[0,0,0];L.forEach((a,i)=>{const b=L[(i+1)%L.length],e=[a[0]-c[0],a[1]-c[1],a[2]-c[2]],f=[b[0]-c[0],b[1]-c[1],b[2]-c[2]];N[0]+=e[1]*f[2]-e[2]*f[1];N[1]+=e[2]*f[0]-e[0]*f[2];N[2]+=e[0]*f[1]-e[1]*f[0];});const l=Math.hypot(...N)||1;N=N.map(v=>v/l);
        const I=L.map(a=>{const d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=Math.hypot(...d)||1;return a.map((v,k)=>v+d[k]/m*0.022);}),m=L.length,s=S.p.length/3;for(const a of L)S.p.push(...a.map((v,k)=>v+N[k]*0.003));for(const a of I)S.p.push(...a.map((v,k)=>v+N[k]*0.004));for(let k=0;k<m;k++){const q=(k+1)%m;S.i.push(s+k,s+q,s+m+k,s+q,s+m+q,s+m+k);}
        const b=G.p.length/3,R=Math.min(...I.map(a=>Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])));for(const a of I)G.p.push(...a);G.p.push(...c.map((v,k)=>v+N[k]*R*0.035));for(let k=0;k<m;k++)G.i.push(b+k,b+(k+1)%m,b+m);}
      const geo=q=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.p.length/3*2),2));g.setIndex(q.i);g.computeVertexNormals();return g;};return[geo(S),geo(G)];});}
  if(!FGM.seal){FGM.seal=new THREE.MeshStandardMaterial({color:0x30343a,roughness:0.6})/* nur von aussen – sonst schweben die Rahmen in der Cockpitsicht */;FGM.ckW=new THREE.MeshStandardMaterial({color:0x101112,roughness:0.06,metalness:0.1,envMapIntensity:0.9});}
  const wm=new THREE.MeshStandardMaterial({color:0x121314,roughness:0.09,metalness:0.1,envMapIntensity:0.8,emissive:new THREE.Color(1,0.78,0.5),emissiveIntensity:0});(parts.cabin=parts.cabin||[]).push(wm);
  D.owin.forEach(([s,g],j)=>{const a=new THREE.Mesh(s,FGM.seal),b=new THREE.Mesh(g,j?wm:AI?FGM.ckW:FGM.glasK||(FGM.glasK=glas(.66)));if(!j&&!AI){b.renderOrder=2;b.name='ckGlas';}body.add(a,b);if(j&&!AI)b.userData.fw=1;});if(!AI)kabFenster(body,parts,'kf'+D.id,{r:D.id==='pc12'?.8:1.2,tief:D.id==='pc12'?1.45:2.3,k:.95,privat:D.id==='pc12'});
  // 16.34: Innenraum hinter den Cockpitscheiben
  if(!AI)body.add(D.id==='pc12'?kabine('pc12',{x:.36,y:.66,z:-3.33,w:.72,vorn:-4.24,brett:.485,brettZ:-3.88,brettB:.60,brettV:.36,hinten:-2.55,wandH:1.1,steuer:1,leute:[[-.36,-3.33,'pilot'],[.36,-3.33,'pilot']],c:0x4a4038}):kabine('cl415',{x:.5,y:1.17,z:-5.13,w:1.02,vorn:-6.10,brett:.965,brettZ:-5.72,brettB:.86,brettV:.70,hinten:-4.25,wandH:1.2,steuer:1,leute:[[-.5,-5.13,'jacke'],[.5,-5.13,'jacke']],c:0x33383d,schirme:[-.62,0,.62]}));}
function fgGlassFromLoops(D){if(!D.ckLoops)return null;if(D.ckGlass)return D.ckGlass;const pos=[],idx=[];for(const L of D.ckLoops){const b=pos.length/3,c=[0,1,2].map(k=>L.reduce((a,q)=>a+q[k],0)/L.length);for(const q of L)pos.push(...q);pos.push(...c);for(let k=0;k<L.length;k++)idx.push(b+k,b+(k+1)%L.length,b+L.length);}
  const g=new THREE.BufferGeometry(),n=pos.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2),2));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));g.setIndex(idx);g.computeVertexNormals();return D.ckGlass=g;}
function fgBridge(D){if(D.bridge!==undefined)return D.bridge;let hw=0;for(const r of D.parts)if(r.k==='wing'&&!/winglet/i.test(r.n)){const g=fgGeo(r,D,D.X);g.computeBoundingBox();hw=Math.max(hw,g.boundingBox.max.x);}
  const pos=[],idx=[],dx=0.4,M=0.1;let area=0;const col=[],q=(a,b,c,d,f=0.72)=>{const k=pos.length/3;for(let i=0;i<12;i++)col.push(f);pos.push(...a,...b,...c,...d);idx.push(k,k+1,k+2,k,k+2,k+3);};
  const bay=/^a3[3-5]/.test(D.id);for(let x=3;x<hw-1.2;x+=dx){const W=fgWingProf(D,x+dx/2);if(W.zB<-1e8)continue;let g0=null;for(let z=W.zA+0.1;z<W.zB-0.05;z+=0.04){const h=W.at(z);if(!h){if(g0==null)g0=z;}else if(g0!=null){const a=W.at(g0-0.06),b=h;if(a&&z-g0<3&&!(bay&&x<7.9&&z-g0>0.35&&g0>W.zA+1)){const za=g0-M,zb=z+M,L=[a[0]+0.015,b[0]+0.015],H=[a[1]-0.015,b[1]-0.015];area+=dx*(z-g0);
        for(const s of [1,-1]){const A=s*x,B=s*(x+dx+0.01),dy=0.0;q([A,L[0],za],[B,L[0]+dy,za],[B,L[1]+dy,zb],[A,L[1],zb]);q([A,H[0],za],[B,H[0],za],[B,H[1],zb],[A,H[1],zb]);}}g0=null;}}}
  // Schlitze vor Klappen und Querrudern (schräg durchsichtig): dünnes Blech in der Profilmitte; Kerben zwischen den Rudern in der Hinterkante füllen
  {let pv=null;for(let x=3;x<hw-1;x+=0.25){const m=fgWingProf(D,x,1),W=fgWingProf(D,x);if(m.zB<-1e8||W.zB<-1e8){pv=null;continue;}const z0=m.zA-0.4,z1=m.zA+Math.min(0.15,(m.zB-m.zA)*0.3),y=z=>{const h=W.at(z)||W.at(z-0.1)||W.at(z+0.1);return h?Math.min(h[0]+0.05,(h[0]+h[1])/2):null;},c=[z0,y(z0),z1,y(z1)];/* knapp über der Unterseite: Schlitz erscheint als dunkle Fuge */
      if(c[1]==null||c[3]==null){pv=null;continue;}if(pv&&Math.abs(pv[0]-c[0])<0.5)for(const s of [1,-1])q([s*(x-0.25),pv[1],pv[0]],[s*x,c[1],c[0]],[s*x,c[3],c[2]],[s*(x-0.25),pv[3],pv[2]],0.3);pv=c;}
   const T=[];for(let x=3;x<hw-1.2;x+=0.05)T.push([x,fgWingProf(D,x)]);for(let i=8;i<T.length-8;i++){const z=T[i][1].zB,A=T[i-7][1],B=T[i+7][1],t=Math.min(A.zB,B.zB);if(t-z<0.15||t-z>3)continue;const ha=A.at(t-0.35)||A.at(t-0.5),hb=B.at(t-0.35)||B.at(t-0.5),h0=T[i][1].at(z-0.08);if(!ha||!hb||!h0)continue;const x=T[i][0],lo=(ha[0]+hb[0])/2,hi=(ha[1]+hb[1])/2,te=(lo+hi)/2;
      for(const s of [1,-1])for(const [a,b] of [[h0[0],lo],[h0[1],hi]]){q([s*(x-0.03),a,z-0.1],[s*(x+0.03),a,z-0.1],[s*(x+0.03),b,t-0.35],[s*(x-0.03),b,t-0.35]);q([s*(x-0.03),b,t-0.35],[s*(x+0.03),b,t-0.35],[s*(x+0.03),te,t-0.02],[s*(x-0.03),te,t-0.02]);}}}
  // Fahrwerksöffnung in der Flügelunterseite (A330/A340/A350): Füllstück aus dem Umriss der Öffnung – bei A330/A340 ist es die Beinklappe (15.28, vorher mit Stufen am Rand)
  if(/^a3[3-5]/.test(D.id)){const wp=[],wi=[],un=[],CL=[];const X1=D.id==='a346'?6.35:99;
    for(let x=3.02;x<9;x+=0.06){const W=fgWingProf(D,x);let c=null;if(W.zB>-1e8){let pr=null,st=null;for(let z=W.zA+0.6;z<W.zB-0.4;z+=0.025){const h=W.at(z);if(!h){pr=null;st=null;continue;}if(st){if(h[0]<st[1]+0.1+(z-st[0])*0.12){if(z-st[0]<4&&z-st[0]>0.1)c=[st[0],st[1],z,h[0]];break;}}else if(pr!=null&&h[0]-pr>0.1)st=[z-0.025,pr];pr=h[0];}}
      CL.push([x,c]);}
    // Ausreisser (Spanten und Stege in der Öffnung) und Lücken durch Geraden zwischen den guten Schnitten ersetzen
    {const ok=CL.map((q,i)=>i).filter(i=>CL[i][1]);if(ok.length>8){const len=i=>CL[i][1][2]-CL[i][1][0],md=ok.map(len).sort((a,b)=>a-b)[ok.length>>1],g=ok.filter(i=>len(i)>md*0.45);
      const i0=g[0],i1=g[g.length-1];let e=0;for(let i=0;i<=i1;i++){while(e<g.length-1&&g[e+1]<=i)e++;if(i<=i0){CL[i][1]=CL[i0][1];continue;}if(g[e]===i||e+1>=g.length)continue;const A=CL[g[e]][1],B=CL[g[e+1]][1],t=(i-g[e])/(g[e+1]-g[e]);CL[i][1]=A.map((v,k)=>v+(B[k]-v)*t);}
      for(let i=1;i<=i1;i++){const x=CL[i][0],pv=CL[i-1][1],c=CL[i][1];for(const s of [1,-1]){const k=wp.length/3;wp.push(s*(x-0.06),pv[1]+0.004,pv[0]-0.012,s*x,c[1]+0.004,c[0]-0.012,s*x,c[3]+0.004,c[2]+0.012,s*(x-0.06),pv[3]+0.004,pv[2]+0.012);const I=x<X1?wi:un;if(s>0)I.push(k,k+1,k+2,k,k+2,k+3);else I.push(k,k+2,k+1,k,k+3,k+2);}}}}
   if(wi.length>60){const n=wp.length/3,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2).fill(0.3),2));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(0.9),3));g.setIndex([...wi,...un]);g.computeVertexNormals();g.setIndex(wi);fgLikeWing(D,g,D.id==='a350'&&[0.09,0.585])/* graues Feld der Beinklappe in der Flügeltextur */;D.wellPatch=g;if(un.length){const h=g.clone();h.setIndex(un);D.wellFix=h;}}}
  if(!idx.length)return D.bridge=null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.userData.area=area;return D.bridge=g;}
let FGM=null;
// 17.38 (226): Flügel und Höhenleitwerk der Verkehrsjets hellgrau wie in echt (vorher gleich weiss wie der Rumpf), Vorflügel aus blankerem Metall
const FLGRAU=0xa3a8ae;/* 17.39 (241): Ritzen zwischen Flügel, Klappe und Spoiler waren durch die eingerechnete Verdeckung fast schwarz */const hellSpalt=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#ifdef USE_COLOR\n diffuseColor.rgb*=max(vColor,vec3(0.66));\n#endif');};return m;};
function fgModel(D,body,parts,skinMat,FS,base){if(D.rig&&D.rig.flaps&&D.parts.some(r=>r.k==='win'||D.id==='a380'))fgFix(D);ergaenzen(D);if(D.neu){D.parts=D.parts.filter(r=>r.k!=='win'||!D.ohneWin).concat(D.neu);D.neu=null;}if(!AI&&D.fracht){const f=D.fracht();parts.tueren=f.tueren;parts.tuerRaum=f.raum;}const P={};for(const r of D.parts)P[r.n]=r;const G=n=>fgGeo(P[n],D,D.X),RG=D.rig,ndRe=RG.ndoorRe?new RegExp(RG.ndoorRe):null;
  if(!FGM){FGM={grey:new THREE.MeshStandardMaterial({color:0xb7bcc2,roughness:0.5,metalness:0.3,vertexColors:true}),
    mask:new THREE.MeshStandardMaterial({color:0x050607,roughness:0.5,metalness:0,vertexColors:true}),glass:new THREE.MeshStandardMaterial({color:0x17191b,roughness:0.06,metalness:0.15,envMapIntensity:1,vertexColors:true})/* 15.12: Scheiben heller als die schwarze Maske */};}
  // Flügel: L-350 mit Blechfeld-Textur aus dem Modell, sonst glatt (FG-A340 hat nur Materialfarben)
  const wk=D.wingTex?'wingT':D.id==='pc12'?'wingK':'wingP';if(!FGM[wk]){let t=null;if(D.wingTex){t=new THREE.TextureLoader().load(D.wingTex);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;}
    FGM[wk]=new THREE.MeshStandardMaterial({map:t,color:D.id==='pc12'?0xd7dbe0:t?0xbbbfc4:FLGRAU,roughness:t?0.42:0.44,metalness:0.16,vertexColors:true,side:THREE.DoubleSide});if(LINIE.has(D.id))hellSpalt(FGM[wk]);}
  const dk=new THREE.Color(base||'#ffffff').getHSL({}).l<0.2,WG=dk?(FGM[wk+'Dk']||(FGM[wk+'Dk']=Object.assign(FGM[wk].clone(),{color:new THREE.Color(0x2a2d33),roughness:0.32}))):FGM[wk];
  parts.fgWG=WG;const add=(n,m,sh=true)=>{const o=new THREE.Mesh(G(n),m);o.castShadow=sh;o.receiveShadow=true;body.add(o);return o;};/* Eigenschatten: Flügel/Triebwerk auf Rumpf */
  if(D.fixed&&RG.flaps.length){const bg=fgBridge(D);if(bg){const o=new THREE.Mesh(bg,FGM.wingP||(FGM.wingP=hellSpalt(new THREE.MeshStandardMaterial({color:FLGRAU,roughness:0.44,metalness:0.14,vertexColors:true,side:THREE.DoubleSide}))));if(dk)o.material=WG;o.receiveShadow=true;body.add(o);}if(D.wellPatch){const o=new THREE.Mesh(D.wellPatch,WG);body.add(o);if(D.wellFix){const u=new THREE.Mesh(D.wellFix,WG);body.add(u);}if(FGKL[D.id])parts.fgPatch=o;else (parts.fgNdoor=parts.fgNdoor||[]).push(o);}}
  if(D.ckN){const dz=D.id==='a346'?S6.s-S6.d1:0;scheibenBau(D.id,body,dz,fgSkinMat(skinMat,D),(D.nz??-D.L/2)-dz,D.L,AI);}
  {const gg=D.ckN?null:fgGlassFromLoops(D);if(gg){const o=new THREE.Mesh(gg,FGM.glass);body.add(o);}}
  const ndoor=new Set(RG.ndoor||[]);if(D.id==='a350'&&!AI)wurzelLampe(body,4.13,-1.72,-10.24);
  for(const r of D.parts){const k=r.k;if(/^door\dB#2$/.test(r.n)||r.n==='vitrebaie'||!AI&&/^[LR]slat1\.001$/.test(r.n)/* Innenblech des Vorflügels der L-777 */||D.id==='a350'&&/^Cube\.0(06|11)$/.test(r.n)/* scharfe Leiste hinten an der Flügelverkleidung */)continue;/* 15.28: im A380-Modell doppelt – flimmerte und blieb beim Öffnen stehen */
    if(k==='tuer'){const o=add(r.n,r.m==='haut'?fgSkinMat(skinMat,D):jetTuerStoffe()[r.m],false);if(r.m==='schrift')o.renderOrder=2;continue;}
    if(r.n==='bathtub')add(r.n,WG);/* 17.14: Flügelnase der L-380 an der Wurzel in Flügelfarbe statt als weisses Vieleck */else if(k==='skin'){const sm=fgSkinMat(skinMat,D),o=add(r.n,sm,r.n!=='wurzel');parts.wellU=sm.userData.well.r.value;(parts.fgSk=parts.fgSk||{})[r.n]=o;(parts.fgSkinG=parts.fgSkinG||[]).push(o.geometry);if(D.id==='a350'&&r.n==='doors'){/* 17.13 (157): schwarze Punkte am Türrand – Türblatt greift 5 cm unter die Haut */const k=o.geometry.uuid+'|lip';o.geometry=FGG[k]||(FGG[k]=lippe(o.geometry,.05,.01));}if(!AI&&/Belly|WellFrame/.test(r.n)){/* 17.1: zweite Lage 3 cm darunter – Ritzen zwischen den Teilen zeigen Rumpffarbe statt des dunklen Innern */const key=D.id+'|'+r.n+'|unter';let u=FGG[key];if(!u){u=o.geometry.clone();const p=u.attributes.position,q=u.attributes.normal;for(let v=0;v<p.count;v++)p.setXYZ(v,p.getX(v)-q.getX(v)*.03,p.getY(v)-q.getY(v)*.03,p.getZ(v)-q.getZ(v)*.03);FGG[key]=u;}const w=new THREE.Mesh(u,sm);w.name='unterhaut';body.add(w);}if(!FGKL[D.id]&&(ndoor.has(r.n)||(ndRe&&ndRe.test(r.n)))){(parts.fgNdoor=parts.fgNdoor||[]).push(o);/* hintere Fahrwerksklappen: offen bei ausgefahrenem Fahrwerk, dahinter dunkler Schacht */
      const key=D.id+'|'+r.n+'|well';let wg=FGG[key];if(!wg){wg=G(r.n).clone();wg.translate(0,0.35,0);FGG[key]=wg;}const w=new THREE.Mesh(wg,FGM.inner||(FGM.inner=new THREE.MeshBasicMaterial({color:0x14161a,side:THREE.DoubleSide})));body.add(w);}}else if(k==='mask')add(r.n,FGM.mask);else if(k==='glass'){if(r.n==='vitres'){/* 16.34: vorne liegen die neuen Scheiben (fgOpenGlass) mit Innenraum */const key=D.id+'|vitresH';let g=FGG[key];if(!g){g=G(r.n).clone();const p=g.attributes.position,I=[],J=g.index?g.index.array:null,n=J?J.length:p.count;for(let t=0;t<n;t+=3){const a=J?J[t]:t,b=J?J[t+1]:t+1,c=J?J[t+2]:t+2;if((p.getZ(a)+p.getZ(b)+p.getZ(c))/3>-4.2)I.push(a,b,c);}g.setIndex(I);FGG[key]=g;}const o=new THREE.Mesh(g,FGM.glass);o.receiveShadow=true;body.add(o);continue;}const kz=D.id==='a20n'||D.id==='a21n';add(r.n,kz?FGM.glasN||(FGM.glasN=kanzelGlas()):FGM.glass,false);if(kz)body.add(kanzel(-D.L/2+D.kz));}else if(k==='rand'||k==='rand1')add(r.n,FGM[k]||(FGM[k]=new THREE.MeshStandardMaterial({color:k==='rand'?0xe8e5de:0x9aa0a5,roughness:0.45,metalness:0.35,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),false);else if(k==='grey')add(r.n,r.n==='echappe'?FGM.exh||(FGM.exh=new THREE.MeshStandardMaterial({color:0x5a4a3c,roughness:0.36,metalness:0.8,side:THREE.DoubleSide})):FGM.grey,false);/* Auspuff: angelaufenes Metall */else if(k==='win'){const wm=new THREE.MeshStandardMaterial({color:0x1b1d1f,roughness:0.1,metalness:0.12,envMapIntensity:0.9,/* 15.11: bläuliches Glas wie bei den eigenen Fenstern (vorher fast schwarze Punkte) */emissive:new THREE.Color(1,0.78,0.5),emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});{const o=add(r.n,wm,false);if(o)o.userData.fw=1;}(parts.cabin=parts.cabin||[]).push(wm);}
    else if(!AI&&LINIE.has(D.id)&&k==='wing'&&/^(Slat[LR]\d|slat\d(\.part2)?$|slat_0\d_|slat0\d|[lr]h[io]bslat[abc]?$|[LR]slat1$)/.test(r.n))vorfluegel(body,G(r.n),dk||WG.map?WG:FGM.vfl||(FGM.vfl=Object.assign(WG.clone(),{color:new THREE.Color(0xa9aeb4),metalness:.2,roughness:.36})),parts,D.id==='a350'?{vor:.24,roh:true}:{});else if(!AI&&LINIE.has(D.id)&&k==='wing'&&/^(Fairing[LR]\d|FTF\/M|[lr]h(ib|m|ob)fairing$|flap_compart_[LR]B)/.test(r.n))kanu(body,G(r.n),WG,parts,D.id==='a380'?{teil:.04,k:.55}:D.id==='b748'?{teil:.04,k:.8,folgt:1}:D.id==='b789'?{k:.8,folgt:.6}:{});else if(!AI&&D.id==='b748'&&/^flap_compart_[LR]F/.test(r.n)){const o=add(r.n,WG),q=o.geometry.uuid+'|kf';o.geometry=FGG[q]||(FGG[q]=kanuform(o.geometry,false));}else if(!AI&&D.id==='b777'&&/^hinge\d$/.test(r.n)){const g=G(r.n),q=g.uuid+'|lr';for(const h of FGG[q]||(FGG[q]=seiten(g)))kanu(body,h,WG,parts,{k:.8,folgt:.6});}
    else if(k==='wing'||k==='stab'){const o=add(r.n,WG);if(!AI&&k==='wing'&&LINIE.has(D.id)){const q=o.geometry.uuid+'|stab';o.geometry=FGG[q]||(FGG[q]=ohneKlein(o.geometry,true));if(o.geometry.index&&!o.geometry.index.count)body.remove(o);}if(/door|Gear/i.test(r.n))(parts.fgSk=parts.fgSk||{})[r.n]=o;}
    else if(k==='nac')add(r.n,FGM['nac'+(base||'')]||(FGM['nac'+(base||'')]=fgVC(paintMat({color:new THREE.Color(base||'#f8f8f7'),roughness:0.3,metalness:0.08}))));/* Gondeln, Schwimmer: Grundfarbe */
    else if(k==='fincol')add(r.n,fgVC(solidMat(FS?FS[1]:'#0b2545',0.3)));/* Hilfsflossen in Leitwerksfarbe */else if(k==='inner'&&/Gear.*Well|gearbay/i.test(r.n)){const o=new THREE.Mesh(fgWellGeo(G(r.n)),(gearMats(),M.wellIn));o.receiveShadow=true;body.add(o);}else if(k==='inner'&&r.n==='trous'&&FGKL[D.id]){gearMats();const B=FGKL[D.id].bay,key=D.id+'|bay';let q=FGG[key];if(!q){const g=G(r.n).toNonIndexed(),p=g.attributes.position,a=[],b=[];for(let t=0;t<p.count;t+=3){const x=(p.getX(t)+p.getX(t+1)+p.getX(t+2))/3,z=(p.getZ(t)+p.getZ(t+1)+p.getZ(t+2))/3;if(D.id==='cl415'&&z<-4.2&&z>-6.6&&Math.abs(x)<1.45&&(p.getY(t)+p.getY(t+1)+p.getY(t+2))/3>.35)continue;/* 16.34: Cockpit bekommt einen eigenen Innenraum */(B.some(e=>(e[0]<0?x>e[0]:Math.abs(x)>e[0])&&Math.abs(x)<e[1]&&z>e[2]&&z<e[3])?a:b).push(t,t+1,t+2);}q=FGG[key]=[a,b].map(I=>{const h=g.clone();h.setIndex(I);return h;});q[0]=fgWellGeo(q[0]);}
      const o=new THREE.Mesh(q[0],M.wellIn);o.receiveShadow=true;body.add(o);if(D.id==='cl415'||D.id==='pc12'){// 15.33: Klappenkasten im Flügel hellgrau statt schwarz (nur im Rumpf bleibt es dunkel)
        const g=q[1],xr=D.id==='pc12'?0.95:1.45;if(!q[2]){const p=g.attributes.position,I=g.index.array,a=[],b=[];for(let t=0;t<I.length;t+=3)(Math.abs(p.getX(I[t])+p.getX(I[t+1])+p.getX(I[t+2]))/3>xr?a:b).push(I[t],I[t+1],I[t+2]);q[2]=g.clone();q[2].setIndex(a);q[2].computeVertexNormals();g.setIndex(b);}
        if(!FGM.kasten){FGM.kasten=new THREE.MeshStandardMaterial({color:0x8d9399,roughness:0.75,metalness:0.1,side:THREE.DoubleSide});FGM.kastenDk=FGM.kasten.clone();FGM.kastenDk.color.set(0x1b1d21);}const w=new THREE.Mesh(q[2],dk?FGM.kastenDk:FGM.kasten);w.receiveShadow=true;body.add(w);}
      const u=new THREE.Mesh(q[1],FGM.inner||(FGM.inner=new THREE.MeshBasicMaterial({color:0x14161a,side:THREE.DoubleSide})));u.name='fgInner';body.add(u);}
    else if(k==='inner')add(r.n,FGM.inner||(FGM.inner=new THREE.MeshBasicMaterial({color:0x14161a,side:THREE.DoubleSide})),false).name='fgInner';/* Kabinenhülle innen / Schächte */}/* FG-Gondeln, Pylone, Fans: nicht – eigene Triebwerke bleiben */
  // Seitenleitwerk + Ruder mit der Leitwerks-Lackierung (gemeinsame Abwicklung)
  const gf=G(RG.fin),gr=G(RG.rud);gf.computeBoundingBox();gr.computeBoundingBox();const fb=gf.boundingBox,rb=gr.boundingBox,bb=[Math.min(fb.min.z,rb.min.z),Math.max(fb.max.z,rb.max.z),Math.min(fb.min.y,rb.min.y),Math.max(fb.max.y,rb.max.y)],fm=fgVC(finMats(FS));
  {const o=new THREE.Mesh(fgFinUV(gf,bb),fm);o.castShadow=o.receiveShadow=true;body.add(o);}
  parts.rud=fgPivot(fgFinUV(gr,bb),fm,body,true);
  // Höhenruder, Querruder, Klappen, Spoiler
  parts.elevR=fgPivot(G(RG.elev[0]),WG,body);parts.elevL=fgPivot(G(RG.elev[1]),WG,body);
  parts.ailR=fgPivot(G(RG.ail[0]),WG,body);parts.ailL=fgPivot(G(RG.ail[1]),WG,body);
  parts.flaps=[];for(const [r,l] of RG.flaps){const g=G(r);g.computeBoundingBox();const ch=g.boundingBox.max.z-g.boundingBox.min.z;
    const R=fgPivot(g,WG,body,false,ch*0.18),Lm=fgPivot(G(l),WG,body,false,ch*0.18);R.userData.maxRot=Lm.userData.maxRot=0.42;for(const f of [R,Lm]){const c=fgFlapCh(f);f.userData.ext=Math.min(ch*0.18,c*0.26);if(LINIE.has(D.id)){const b=g.boundingBox,q=D.id==='b748'?RG.flaps.findIndex(e=>e[0]===r):0;f.userData.fow=1;if(b.max.x-b.min.x<.9){/* L-350: Schienenverkleidung als eigene Klappe */Object.assign(f.userData,{maxRot:.36,ext:.12,drop:.04});continue;}fgFlapNose(f,Math.min(.34,.12+c*.06));Object.assign(f.userData,q===1?{maxRot:.82,ext:c*.95,drop:c*.42}:{maxRot:q===0&&D.id==='b748'?.5:.6,ext:c*(D.id==='b748'?.34:.4),drop:Math.min(.24,.05+c*.07)});continue;}const L=f.userData.ext+0.12;fgFlapNose(f,L);f.userData.drop=L*Math.sin(0.42)+0.01;}parts.flaps.push({s0:0,s1:1,R,L:Lm});}
  parts.spoilers=[];for(const sn of RG.spoil){const g0=G(sn),[A,B]=fgSpHinge(g0),key=g0.uuid+'|sp';let g=FGG[key];if(!g){g=g0.clone();g.translate(-A.x,-A.y,-A.z);FGG[key]=g;}
    const m=new THREE.Mesh(g,WG);m.position.copy(A);m.receiveShadow=true;body.add(m);
    if(!M.spBay)M.spBay=new THREE.MeshStandardMaterial({color:0x4a4f54,roughness:0.85,side:THREE.DoubleSide});const t=new THREE.Mesh(g,M.spBay);t.position.copy(A);t.position.y-=0.07;t.visible=false;t.userData.fgKeepHidden=1;body.add(t);/* Boden unter der offenen Platte */
    parts.spoilers.push({m,t,ax:B.clone().sub(A).normalize(),sg:1,x:Math.abs(A.x+B.x)/2});}
  spRank(parts.spoilers);
  /* Fans/Umkehrer/Hitzeflimmern kommen von den eigenen Triebwerken */
  parts.surfX=null;parts.flapR=parts.flaps[0].R;parts.flapL=parts.flaps[0].L;}
// Platten je Seite von innen nach aussen ordnen: in der Luft (Luftbremse) fahren nur die mittleren, am Boden alle
// Spoiler auf der Oberseite eigener Flügel (wing()): N Platten zwischen sa und sb der Spannweite, von xa bis xb der Tiefe
function spoilerPlatten(WG,body,parts,{N,sa,sb,xa,xb,col=0xd5d9de}){parts.spoilers=[];const mt=new THREE.MeshStandardMaterial({color:col,roughness:0.55,metalness:0.2,side:THREE.DoubleSide});
  for(let i=0;i<N;i++){const s0=sa+(sb-sa)*i/N+0.004,s1=sa+(sb-sa)*(i+1)/N-0.004,e0=WG.sec(s0),e1=WG.sec(s1),up=(e,xc)=>new THREE.Vector3(e.x,e.y+afU(xc)*e.t*e.c+0.012-xc*e.c*Math.sin(e.inc||0),e.z+xc*e.c),A=up(e0,xa),B=up(e1,xa),C2=up(e1,xb),D2=up(e0,xb);
    for(const sg of [1,-1]){const m=v=>new THREE.Vector3(v.x*sg,v.y,v.z),a=m(A),b=m(B),c=m(C2),d=m(D2),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,b.x-a.x,b.y-a.y,b.z-a.z,c.x-a.x,c.y-a.y,c.z-a.z,d.x-a.x,d.y-a.y,d.z-a.z],3));
      g.setIndex(sg>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]);g.computeVertexNormals();const sp=new THREE.Mesh(g,mt);sp.position.copy(a);body.add(sp);parts.spoilers.push({m:sp,ax:b.clone().sub(a).normalize(),sg,x:Math.abs(a.x+b.x)/2});}}
  spRank(parts.spoilers);}
function spRank(S){for(const sd of [1,-1]){const L=S.filter(q=>(q.m.position.x<0?-1:1)===sd).sort((a,b)=>a.x-b.x);L.forEach((q,i)=>{q.air=L.length<4||(i>0&&i<L.length-1);});}}
function finMats(spec){const [style,c1,c2,letter,base]=spec||['stripe','#0b2545','#d7263d','','#f8f8f7'],key=spec?spec.join('|'):'d';if(FINM[key])return FINM[key];
  const lc=style==='swoosh'?onCol('#ffffff',c1):onCol('#ffffff',c1);
  const draw=flip=>(x,w,h)=>{x.save();if(flip){x.translate(w,0);x.scale(-1,1);}
    // u=0 vorne (links im Bild) für die linke Seite, oben = Spitze des Leitwerks
    if(style==='swoosh'){x.fillStyle=base;x.fillRect(0,0,w,h);const cv=u=>h*(1-0.97*Math.pow(u,1.45));
      x.fillStyle=c2;x.beginPath();x.moveTo(0,h);for(let i=0;i<=40;i++){const u=i/40;x.lineTo(u*w,cv(u)-h*0.075);}x.lineTo(w,h);x.closePath();x.fill();
      x.fillStyle=base;x.beginPath();x.moveTo(0,h);for(let i=0;i<=40;i++){const u=i/40;x.lineTo(u*w,cv(u)-h*0.04);}x.lineTo(w,h);x.closePath();x.fill();
      x.fillStyle=c1;x.beginPath();x.moveTo(0,h);for(let i=0;i<=40;i++){const u=i/40;x.lineTo(u*w,cv(u));}x.lineTo(w,h);x.closePath();x.fill();}
    else{x.fillStyle=c1;x.fillRect(0,0,w,h);
      if(style==='stripe'){x.save();x.translate(w*0.6,h*0.36);x.rotate(-0.62);x.fillStyle=c2;x.fillRect(-w,-h*0.07,2*w,h*0.11);x.fillStyle='#fff';x.fillRect(-w,h*0.055,2*w,h*0.025);x.restore();}
      if(style==='solid'){x.fillStyle=c2;x.beginPath();x.moveTo(0,h);x.lineTo(w*0.62,h);x.lineTo(0,h*0.42);x.closePath();x.fill();}
      if(style==='cross'){const S=Math.min(w,h)*0.44,a=S*0.3,b=S/2,cx=w*0.56,cy=h*0.5;x.fillStyle='#fff';x.fillRect(cx-a/2,cy-b,a,2*b);x.fillRect(cx-b,cy-a/2,2*b,a);}
      if(style==='raster'){x.fillStyle=base;x.fillRect(0,0,w,h);const u0=+spec[5]||0.4,u1=+spec[6]||0.7;/* spec ist bei raster immer gesetzt */x.fillStyle=c1;x.fillRect(u0*w,0,(u1-u0)*w,h);}
      if(style==='contour'){x.fillStyle=base;x.fillRect(0,0,w,h);const cx=w*0.6,cy=h*0.4,sp=h*0.052;
        for(let k=18;k>=1;k--){const r0=sp*k*(1+k*0.03),ax=1.05+k*0.05;x.beginPath();for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,n=1+0.16*Math.sin(3*a+0.45*k)+0.08*Math.sin(5*a+1.3+0.25*k)+0.05*Math.sin(8*a+k);x.lineTo(cx+Math.cos(a)*r0*n*ax,cy+Math.sin(a)*r0*n*0.9);}x.closePath();
          if(k===1){x.fillStyle=c1;x.fill();}x.strokeStyle=c1;x.globalAlpha=k%5===0?1:k<12?0.8:0.5;x.lineWidth=k%5===0?h*0.009:h*0.0045;x.stroke();x.globalAlpha=1;}}
      if(style==='black'){x.fillStyle='#141518';x.fillRect(0,0,w,h);}
      if(style==='facets'){x.fillStyle=base;x.fillRect(0,0,w,h);const pal=facetPal(c1,c2),T=h/14,hsh=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v);};
        for(let gy=-T;gy<h+T;gy+=T)for(let gx=-T;gx<w+T;gx+=T)for(const k of [0,1]){const cy=gy+(k?0.66:0.33)*T,hv=Math.max(0,cy/h),r2=hsh(gy*0.37+1.7,gx*0.29+k*5.3);
          const ci=r2<0.07?6:r2<0.11?7:Math.max(0,Math.min(5,Math.floor(hv*4.2+hsh(gx*0.31,gy*0.23+k)*2.0)));x.fillStyle=x.strokeStyle=pal[ci];x.lineWidth=1;x.beginPath();
          if(k){x.moveTo(gx+T,gy);x.lineTo(gx+T,gy+T);x.lineTo(gx,gy+T);}else{x.moveTo(gx,gy);x.lineTo(gx+T,gy);x.lineTo(gx,gy+T);}x.closePath();x.fill();x.stroke();}}}
    x.restore();
    const ux=u=>flip?w*(1-u):w*u;
    if(style==='raster'){const u1=+spec[6]||0.7,sq=w*((+spec[6]||0.7)-(+spec[5]||0.4))*0.34;x.fillStyle=c2;x.fillRect(flip?ux(u1)-sq:ux(u1),h-sq*1.05,sq,sq);}
    if(style==='contour'){const tri=h*0.05,cx=ux(0.6),cy=h*0.4;x.fillStyle=mixC(c2,'#ffffff',0.25);x.beginPath();x.moveTo(cx,cy-tri*0.75);x.lineTo(cx+tri*0.62,cy+tri*0.4);x.lineTo(cx-tri*0.62,cy+tri*0.4);x.closePath();x.fill();
      x.font=`700 ${h*0.05}px Inter,Arial`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=h*0.012;x.strokeStyle=base;x.strokeText('4478',ux(flip?0.38:0.38),cy-tri*1.2);x.fillStyle=c1;x.fillText('4478',ux(0.38),cy-tri*1.2);}
    if(style==='black'){// silbernes Edelweiss
      const cx=ux(0.58),cy=h*0.45,R=h*0.13;x.fillStyle='#c3c8ce';for(let i=0;i<7;i++){const a=i/7*Math.PI*2-Math.PI/2;x.save();x.translate(cx+Math.cos(a)*R*0.55,cy+Math.sin(a)*R*0.55);x.rotate(a+Math.PI/2);x.beginPath();x.ellipse(0,0,R*0.17,R*0.5,0,0,7);x.fill();x.restore();}
      x.fillStyle='#8e949b';for(let i=0;i<9;i++){const a=i/9*Math.PI*2;x.beginPath();x.arc(cx+Math.cos(a)*R*0.12,cy+Math.sin(a)*R*0.12,R*0.07,0,7);x.fill();}}
    if(letter&&style!=='cross'){x.fillStyle=lc;x.font=`900 ${h*0.3}px Arial`;x.textAlign='center';x.textBaseline='middle';
      const ux=style==='swoosh'?0.66:style==='solid'?0.56:0.38;x.fillText(letter,flip?w*(1-ux):w*ux,h*(style==='solid'?0.5:0.74));}};
  const mk=f=>{const t=canvasTex(512,512,draw(f));return new THREE.MeshStandardMaterial({map:t,roughness:0.28,side:THREE.DoubleSide});};
  return FINM[key]=[mk(true),mk(false)];}
let LV=null,FS=null;
const solidMat=(c,r)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c==='nacht'?'#1b1d21':c),roughness:r||0.3,side:THREE.DoubleSide});
// A330/A340-300-Flügel nach FG-Modell (Draufsicht vermessen): [s, Vorderkante ab Wurzel, Sehne]; Vorderkante ~0,9 m weiter hinten, Sehne grösser
// Heck A330/A340-300 nach FG-Rumpf (Seite + Draufsicht): [m ab Nase, Oberkante, Unterkante, halbe Breite]
const A33T=[[44,2.76,-2.76,2.82],[46,2.76,-2.6,2.72],[48,2.76,-2.24,2.58],[50,2.76,-1.88,2.4],[52,2.74,-1.38,2.1],[54,2.7,-0.92,1.85],[56,2.64,-0.3,1.5],[58,2.58,0.36,1.12],[59,2.54,0.72,0.9],[60,2.5,1.0,0.73],[61,2.45,1.28,0.6],[62,2.4,1.52,0.45],[62.8,2.35,1.74,0.3],[63.5,2.25,1.9,0.18]];
// A340-600: Flügel der -300 mit Wurzel-Einsatz (+1,575 m je Seite) und 4,96 m weiter hinten (Airbus: Einläufe 22,39/28,96 → 27,32/33,95 m)
const A346W=[[0,0,11.75],[0.0573,1.0,10.75],[0.2502,4.35,7.59],[0.3958,6.77,6.41],[0.687,11.69,4.5],[1,17.07,2.54]];
const A346T=[[55.7,2.76,-2.76,2.82],[57.7,2.76,-2.6,2.72],[59.7,2.76,-2.24,2.58],[61.7,2.76,-1.88,2.4],[63.7,2.74,-1.38,2.1],[65.7,2.7,-0.92,1.85],[67.7,2.64,-0.3,1.5],[69.7,2.58,0.36,1.12],[70.7,2.54,0.72,0.9],[71.7,2.5,1.0,0.73],[72.7,2.45,1.28,0.6],[73.7,2.4,1.52,0.45],[74.5,2.35,1.74,0.3],[75.2,2.25,1.9,0.18]];
// A350-1000: Flügel des A350-900 (FG-Modell vermessen) + 6 Spanten (3,81 m) weiter hinten, Hinterkante innen verlängert
const A35KW=[[0,0,14.36],[0.1762,3.5,10.87],[0.3262,6.33,8.23],[0.6627,12.83,5.34],[1,19.4,2.4]];
// A380-Heck nach FG-Rumpf (Oberkante bleibt hoch bis zum Seitenleitwerk), Kegel bis 72,7 m
const A380T=[[44,4.2,-4.2,3.57],[50,4.0,-3.5,3.35],[54,3.9,-2.9,3.09],[58,3.6,-2.1,2.69],[62,3.2,-1.2,2.2],[64,3.0,-0.7,1.85],[66,2.8,-0.2,1.5],[68,2.5,0.4,1.05],[70,2.2,0.95,0.72],[71.5,1.9,1.3,0.45],[72.5,1.65,1.4,0.25]];
// A380-Flügel nach FG wings.ac (Draufsicht vermessen, über das Flügelfahrwerk 33,58 m ausgerichtet); Triebwerke seitlich 14,59/25,97 m, Einläufe 22,23/29,94 m (Airbus AC)
const A380W=[[0,0,19.0],[0.1909,5.3,15.25],[0.3644,10.4,12.55],[0.538,15.1,10.45],[0.7115,19.6,8.65],[0.885,24.2,6.6],[1,27.3,4.45]];
const A33W=[[0,0,10.75],[0.2046,3.35,7.59],[0.3591,5.77,6.41],[0.668,10.69,4.5],[1,16.07,2.54]];
export const AIRLINER={
  // A321neo: A320 + 4,27 m vor und 2,67 m hinter dem Flügel (44,51 m), LEAP-1A, Sharklets, vier Türpaare
  // ab 15.7: Aussenhaut aus dem FlightGear-Modell A320-family (A321-Rumpf, fg:'a21n') + eigene Sharklets
  l320:{livF:{x:0.34},L:44.5,R:1.98,sy:1.05,nose:0.1393,tail:0.73,up:1,reg:'HB-LAA',ws:'a320',noseK:'a320',fg:'a21n',fgWl:{x:16.325},fgL:{wl:[16.2,0.33,2.3],tl:[0,1.0,22.15],bt:2.1,bb:[-2.65,-1]},panes:{F:[[[0.045,0.556],[0.114,0.508],[1.004,0.589],[0.698,0.958],[0.642,0.988],[0.079,0.989],[0.046,0.963]]],S:[[[2.026,0.589],[2.347,0.495],[2.55,0.497],[2.61,0.548],[2.61,0.951],[2.579,0.982],[2.157,0.988],[2.009,0.639]],[[2.702,0.532],[2.702,0.932],[2.758,0.983],[3.041,0.983],[3.206,0.833],[3.206,0.65],[3.119,0.519],[2.741,0.497]]],fX:2.2,yg:[0.5,1.0],ta:0.026,tb:0.077},
    wing:{x0:1.6,span:15.4,root:6.7,tip:1.55,sweep:7.6,dih:5.5,y0:-1.25,z0:-5.39,tr:0.14,tt:0.11,kink:0.34},winglet:'sharklet',
    eng:[{x:5.9,len:3.62,r:1.29,k:0.84,fwd:0.95,neo:1,a20n:1}],fin:{z:14.93,root:5.71,tip:2.13,h:6.3,sweep:5.0,y:1.7},stab:{x0:0.6,span:5.6,root:3.94,tip:1.42,sweep:3.77,dih:6,y:0.85,z:16.955,free:1},
    main:[{x:3.795,z:-0.18,ax:1}],ng:-17.08,eye:[-0.52,0.62,-20.0],cg:4.8,winX:[0.1,0.86],doors:[0.11,0.39,0.61,0.86],skip:[]},
  l32n:{livF:{x:0.37},L:37.6,R:1.98,sy:1.05,nose:0.1649,tail:0.68,up:1,reg:'HB-LNA',ws:'a320',noseK:'a320',fg:'a20n',fgWl:{x:16.325},fgL:{wl:[16.2,0.33,1.55],tl:[0,1.0,18.7],bt:2.1,bb:[-2.65,-1]},panes:{F:[[[0.045,0.556],[0.114,0.508],[1.004,0.589],[0.698,0.958],[0.642,0.988],[0.079,0.989],[0.046,0.963]]],S:[[[2.026,0.589],[2.347,0.495],[2.55,0.497],[2.61,0.548],[2.61,0.951],[2.579,0.982],[2.157,0.988],[2.009,0.639]],[[2.702,0.532],[2.702,0.932],[2.758,0.983],[3.041,0.983],[3.206,0.833],[3.206,0.65],[3.119,0.519],[2.741,0.497]]],fX:2.2,yg:[0.5,1.0],ta:0.031,tb:0.091},
    wing:{x0:1.6,span:15.4,root:6.7,tip:1.55,sweep:7.6,dih:5.5,y0:-1.25,z0:-6.205,tr:0.14,tt:0.11,kink:0.34},winglet:'sharklet',
    eng:[{x:5.9,len:3.62,r:1.29,k:0.84,fwd:0.95,neo:1,a20n:1}],fin:{z:11.475,root:5.71,tip:2.13,h:6.3,sweep:5.0,y:1.7},stab:{x0:0.6,span:5.6,root:3.94,tip:1.42,sweep:3.77,dih:6,y:0.85,z:13.5,free:1},
    main:[{x:3.795,z:-0.995,ax:1}],ng:-13.635,eye:[-0.52,0.62,-16.55],cg:3.6,winX:[0.12,0.86],doors:[0.12,0.41,0.84],skip:[[0.105,0.135],[0.39,0.43],[0.82,0.86]]},
  // A330-900neo: Rumpf wie A330-300, Trent 7000 (Fan 2,84 m), neue Flügelspitze mit Sharklet (64 m), schwarze Cockpitmaske
  // ab 15.6: A340-300-Modell zur A330-900neo umgeformt (fg:'a339', siehe N9)
  l330:{L:63.77,R:2.82,sy:0.98,nose:0.1304,tail:0.72,up:1,tailP:A33T,reg:'HB-LBA',mask:1,ws:'a330',noseK:'a330',fg:'a339',fgWl:{x:30.3,o:{h:2.75,cant:24,rb:1.75,sw:52,k1:0.2,tp:0.85,le:0.85}},fgL:{wl:[30.4,1.0,8.8],tl:[0,2.15,31.1],bt:2.95,bb:[-3.3,-1]},
    wing:{x0:2.7,span:27.4,root:10.35,tip:1.69,sweep:16.07,dih:5.5,y0:-1.75,z0:-8.39,tr:0.13,tt:0.1,kink:0.36,plan:A33W},winglet:'neo330',
    eng:[{x:9.37,len:5.6,r:1.65,k:0.8,zi:21.05,cy:-2.56,neo:1,t7k:1}],fin:{z:22.0,root:10,tip:4,h:9.4,sweep:8,y:2.4},stab:{x0:1.1,span:8.6,root:4.88,tip:1.98,sweep:5.7,dih:6,y:1.6,z:25.5},
    main:[{x:5.34,z:0.2,ax:2}],ng:-25.18,eye:[-0.55,0.95,-29.1],cg:5.0,winX:[0.1,0.87],doors:[0.1,0.3,0.6,0.85],skip:[]},
  // Version 13: Flügel + Hauptfahrwerk der Airbus-Typen 2–3 m nach vorn (Radstand wie im Airbus-Datenblatt: A340-300 25,6 m, A321 16,9 m …), Schwerpunkt mitverschoben
  // ab 15.3: Aussenhaut aus dem FlightGear-Modell A340-313X (fg:'a343'); Triebwerke unter den Pylonen des Modells
  l340:{L:63.7,R:2.82,sy:0.98,nose:0.1304,tail:0.72,up:1,tailP:A33T,reg:'HB-LCA',ws:'a330',noseK:'a330',fg:'a343',fgL:{wl:[29.0,0.95,8.0],tl:[0,2.15,31.1],bt:2.95,bb:[-3.3,-1]},
    wing:{x0:2.7,span:27.4,root:10.35,tip:1.69,sweep:16.07,dih:5.5,y0:-1.75,z0:-8.39,tr:0.13,tt:0.1,kink:0.36,plan:A33W},winglet:'tall',
    eng:[{x:9.37,len:5.6,r:1.1,k:1.23,zi:22.39,cy:-2.5,cfm:1,c5c:1},{x:19.55,len:5.6,r:1.1,k:1.12,zi:28.96,cfm:1,c5c:1}],fin:{z:22.0,root:10,tip:4,h:9.4,sweep:8,y:2.4},stab:{x0:1.1,span:8.6,root:4.88,tip:1.98,sweep:5.7,dih:6,y:1.6,z:25.5},
    main:[{x:5.345,z:0.2,ax:2},{x:0,z:1.19,ax:1,center:1}],ng:-25.4,eye:[-0.55,0.95,-29.1],cg:5.0,winX:[0.1,0.87],doors:[0.1,0.3,0.6,0.85],skip:[[0.09,0.115],[0.29,0.315],[0.59,0.615],[0.84,0.865]]},
  // ab 15.3: A340-300-Modell gestreckt (fg:'a346', siehe S6): 75,43 m
  l346:{L:75.43,R:2.82,sy:0.98,nose:0.11,tail:0.75,up:1,tailP:A346T,reg:'HB-LFA',ws:'a330',noseK:'a330',fg:'a346',fgL:{wl:[30.575,1.1,9.53],tl:[0,2.15,36.93],bt:2.95,bb:[-3.3,-0.47]},
    wing:{x0:2.7,span:29.1,root:11.75,tip:2.54,sweep:17.07,dih:5.5,y0:-1.75,z0:-9.77,tr:0.13,tt:0.1,kink:0.36,plan:A346W},winglet:'tall',
    eng:[{x:10.9,len:4.8,r:1.42,k:1.37,zi:30.2,cy:-2.62,t5:1},{x:21.13,len:4.8,r:1.42,k:1.23,zi:35.8,cy:-1.75,t5:1}]/* 15.11: Einläufe 5 m vor der Vorderkante des gestreckten FG-Flügels (vorher hingen die Triebwerke frei vor dem Flügel) */,fin:{z:27.6,root:10.6,tip:4.2,h:10.3,sweep:8.6,y:2.4},stab:{x0:1.1,span:9.4,root:5.3,tip:2.05,sweep:6.2,dih:6,y:1.6,z:31.6},
    main:[{x:5.34,z:1.76,ax:2},{x:0,z:2.51,ax:2,center:1}],ng:-31.12,eye:[-0.55,0.95,-34.95],cg:4.64,winX:[0.09,0.89],doors:[0.09,0.27,0.53,0.75,0.88],skip:[[0.08,0.1],[0.26,0.28],[0.52,0.54],[0.74,0.76],[0.87,0.89]]},
  // L-350 ab 15.1 = A350-900 mit der Aussenhaut aus dem FlightGear-Modell (fg:1): Masse, Türen, Fenster, Fahrwerk, Augenpunkt danach
  l350:{tuerS:.115,L:67.02,R:3.04,sy:1.0,nose:0.1641,tail:0.71,up:1,reg:'HB-LDA',noseK:'a350',ws:'a350',fg:1,winA:0.218,
    tailP:[[46.5,3.04,-3.04,3.04],[47.5,3.03,-2.94,3.03],[48.5,3.01,-2.76,3.03],[51.5,2.93,-2.38,2.85],[54.5,2.81,-1.83,2.49],[57.5,2.47,-0.91,1.65],[59.5,2.31,-0.39,1.2],[60.5,2.21,-0.15,1.08],[62.5,2.06,0.18,1.03],[63.5,1.87,0.47,0.86],[64.5,1.73,0.69,0.65],[65.38,1.58,0.91,0.27]],
    wing:{x0:3.0,span:29.4,root:14.0,tip:2.4,sweep:19.4,dih:6,y0:-1.9,z0:-11.4,tr:0.13,tt:0.1,kink:0.32,plan:A35KW},winglet:'curved',
    eng:[{x:10.37,len:6.4,r:1.75,k:1.0,zi:22.0,cy:-2.75,txwb:1}]/* Trent XWB nach Mass: Fan 3,00 m, Gondel ~3,65 m Ø und 6,4 m lang, Mitte 2,75 m unter Rumpfmitte (Frontfoto), Einlauf 21,97 m ab Nase (Airbus) */,fin:{z:21.2,root:9.0,tip:3.3,h:9.4,sweep:7.6,y:2.3},stab:{x0:0.6,span:9.0,root:6.2,tip:1.4,sweep:8.0,dih:5,y:1.0,z:24.2,free:1},
    main:[{x:5.395,z:-0.14,ax:2}],ng:-28.95,eye:[-0.55,0.85,-30.3],cg:5.54,winX:[0.128,0.76],doors:[0.1,0.28,0.566,0.783],skip:[[0.268,0.293],[0.553,0.58]],mask:0},
  // 747-8 Intercontinental: 747-400 + 4,1 m vor und 1,5 m hinter dem Flügel (76,3 m), Oberdeck 4,1 m länger,
  // GEnx-2B mit Zacken an Fan- und Kerndüse, neuer Flügel mit schräger Spitze (68,4 m)
  // ab 15.4: Aussenhaut aus dem FlightGear-Modell 747-8i (fg:'b748'), 76,5 m
  l747:{L:76.5,R:3.25,sy:1.11,nose:0.1835,tail:0.758,up:1,reg:'HB-LGA',noseK:'b747',fg:'b748',fgL:{wl:[34.0,1.45,16.0],tl:[0,2.4,36.15],bt:3.6,bb:[-3.8,-6.3]},
    wing:{x0:3.0,span:29.2,root:13.3,tip:3.75,sweep:24.9,dih:7,y0:-2.1,z0:-14.08,tr:0.13,tt:0.09,kink:0.34,kc:7.6},winglet:'raked',
    eng:[{x:11.9,len:5.6,r:1.65,k:1.17,fwd:0.89,neo:1,chev:1,gx:1},/* 16.28: nach Seitenriss ref/b748/0_dreiseiten.jpg 5,6 statt 6,4 m lang */{x:21.05,len:5.6,r:1.64,k:1.14,fwd:0.76,neo:1,chev:1,gx:1}],fin:{z:20.24,root:13.3,tip:3.95,h:11.2,sweep:14.1,y:2.9},stab:{x0:0.6,span:10.5,root:9.4,tip:2.66,sweep:9.63,dih:7.7,y:1.48,z:25.15},
    // Heck nach FG-747-8i: Unterseite steigt schon ab Tür 4 an, Heckkonus endet ~2 m vor der Seitenruder-Hinterkante
    tailP:[[48,3.6,-3.6,3.25],[51,3.6,-3.42,3.22],[54,3.59,-3.0,3.13],[57,3.6,-2.31,2.97],[60,3.63,-1.67,2.67],[63,3.66,-1.03,2.25],[66,3.69,-0.38,1.73],[69,3.72,0.26,1.2],[72,3.74,0.9,0.68],[73.3,3.5,1.35,0.45],[74.2,3.0,1.95,0.26]],
    main:[{x:5.5,z:-2.2,ax:2},{x:1.92,z:0.85,ax:2}],ng:-30.3,eye:[-0.55,2.8,-32.15],cg:2.35,winX:[0.1,0.9],doors:[],skip:[],
    hump:{top:0.25,tb:0.1835,tc:0.3498,td:0.4701,pts:[[0.0000,0],[0.0066,0.149],[0.0131,0.2265],[0.0197,0.288],[0.0262,0.3462],[0.0328,0.4041],[0.0393,0.4637],[0.0459,0.5259],[0.0524,0.5881],[0.0590,0.6593],[0.0655,0.7477],[0.0721,0.8221],[0.0786,0.883],[0.0852,0.9138],[0.0917,0.9275],[0.1048,0.9482],[0.1180,0.9651],[0.1311,0.9801],[0.1573,0.9925],[0.1835,1]]}},
  // 17.26 (Punkt 193): L-777 = 777-300ER (fg:'b777'), GE90-115B; L-787 = 787-9 (fg:'b789', Vorlage 787-8 gestreckt), Zackendüsen
  l777:{L:72.85,R:3.10,sy:1.0,nose:0.15,tail:0.755,up:1,reg:'HB-LHA',noseK:'std',fg:'b777',winA:0.2273,fgL:{wl:[31.06,1.64,9.72],tl:[0,1.3,36.5],bt:3.35,bb:[-3.55,-6]},
    tailP:[[55,3.10,-3.10,3.10],[57.5,3.10,-2.71,3.01],[60,3.03,-2.22,2.70],[62.5,2.94,-1.73,2.37],[65,2.72,-1.15,1.80],[67.5,2.49,-0.57,1.24],[70,2.26,-0.01,0.74],[72.5,2.02,0.56,0.25]],
    wing:{x0:3.0,span:29.4,root:13.4,tip:2.2,sweep:18.6,dih:6,y0:-2.0,z0:-9.75,tr:0.13,tt:0.1,kink:0.3},winglet:'raked',
    eng:[{x:9.75,len:5.45,r:2.02,k:1.0,zi:26.35,cy:-2.86,ge9:1}]/* GE90-115B nach Fotos: Gondel 4,0 m dick und nur 5,4 m lang, Kern und Kegel 1,9 m dahinter */,fin:{z:22.4,root:10.8,tip:3.6,h:9.8,sweep:8.9,y:2.6},stab:{x0:0.8,span:9.9,root:7.4,tip:2.2,sweep:8.0,dih:8,y:1.1,z:27.86,free:1},
    main:[{x:5.616,z:0.572,ax:3}],ng:-30.15,eye:[-0.53,0.9,-33.0],cg:3.0,winX:[0.1,0.82],doors:[],skip:[]},
  l787:{L:62.01,R:2.885,sy:1.028,nose:0.16,tail:0.745,up:1,reg:'HB-LIA',noseK:'std',fg:'b789',winA:0.2075,fgL:{wl:[27.2,2.03,7.86],tl:[0,0.75,31.1],bt:3.15,bb:[-3.35,-6]},
    tailP:[[46.1,2.96,-2.96,2.88],[48.1,2.88,-2.71,2.74],[50.1,2.79,-2.40,2.53],[52.1,2.67,-2.05,2.19],[54.1,2.49,-1.65,1.75],[56.1,2.15,-1.14,1.40],[58.1,1.82,-0.64,1.05],[60.1,1.49,-0.13,0.70],[61.9,1.0,0.5,0.24]],
    wing:{x0:2.8,span:27.0,root:11.0,tip:1.6,sweep:17.6,dih:7,y0:-1.7,z0:-9.77,tr:0.13,tt:0.1,kink:0.32},winglet:'raked',
    eng:[{x:9.73,len:5.6,r:1.86,k:1.0,zi:20.85,cy:-2.2,neo:1,chev:1,gx:1}],fin:{z:19.57,root:9.0,tip:3.0,h:8.7,sweep:8.4,y:2.1},stab:{x0:0.8,span:9.0,root:6.6,tip:1.9,sweep:7.6,dih:8,y:0.2,z:22.28,free:1},
    main:[{x:4.845,z:0.085,ax:2}],ng:-25.86,eye:[-0.53,0.75,-28.1],cg:3.0,winX:[0.1,0.82],doors:[],skip:[]},
  // ab 15.5: Aussenhaut aus dem FlightGear-Modell A380-omega (fg:'a380'), Fenster eigene, auf die Haut projiziert (fgWin)
  l380:{tuerS:.14,livB:{over:0.14,wh:0.5,cap:0.9},L:72.7,R:3.57,sy:1.178,nose:0.16,tail:0.72,up:0.8,tailP:A380T,reg:'HB-LEA',deck2:1,fg:'a380',fgWin:1,fgL:{wl:[39.6,1.1,13.6],tl:[0,1.85,34.15],bt:4.35,bb:[-5.0,-3.6]},
    wing:{x0:3.4,span:36.4,root:19.0,tip:4.45,sweep:27.3,dih:5.6,y0:-2.6,z0:-18.65,tr:0.14,tt:0.1,kink:0.31,plan:A380W},winglet:'split',
    eng:[{x:14.59,len:5.7,r:1.8,zi:22.23,t9:1},{x:25.97,len:5.6,r:1.78,zi:29.94,t9:1}],fin:{z:21.5,root:14,tip:5.5,h:14.3,sweep:10.5,y:3.6},stab:{x0:1.8,span:13.2,root:9,tip:3,sweep:8.5,dih:5,y:1.3,z:25.2},
    main:[{x:6.23,z:-2.77,ax:2},{x:2.63,z:0.5,ax:3}],ng:-31.38,eye:[-0.6,0.78,-33.05],cg:8.97,winX:[0.1,0.88],doors:[0.1,0.3,0.55,0.8],skip:[[0.09,0.115],[0.29,0.315],[0.54,0.565],[0.79,0.815]]}
};
// Türen, Fenster und Frachttore nach den Planungsunterlagen der Hersteller (Abstand ab Nasenspitze in Metern).
// Quellen: Airbus «Aircraft Characteristics – Airport and Maintenance Planning» (A330/A340-300, A340-600, A350-900);
// A320, 747-400 und A380 nach Massskizzen/Fotos geschätzt. Fenster: A320/A330/A340 22,9 × 31,2 cm Glas, Spantabstand 533 mm;
// A350 24,2 × 34,3 cm, Spantabstand 635 mm; 747 25,4 × 35,6 cm, 508 mm; A380 ~25 × 36 cm, 635 mm.
// Türtypen: A = Typ A (1,07 × 1,93 m), I = Typ I (0,81 × 1,85 m), III = Notausstieg über dem Flügel (0,51 × 0,92 m, mit eigenem Fenster)
const DOORT={A:[1.07,1.93],AW:[1.2,2.12],I:[0.81,1.85],III:[0.51,0.92],A35:[1.3,2.13]};
const AIRBUS_W={pitch:0.533,ww:0.229,wh:0.312},A350_W={pitch:0.635,ww:0.242,wh:0.343},B747_W={pitch:0.508,ww:0.254,wh:0.356},A380_W={pitch:0.635,ww:0.25,wh:0.36};
const LAYOUT={
  l32n:{doors:[[5.12,'A'],[14.47,'III'],[15.32,'III'],[29.66,'A']],cargo:[[8.2,1.82,1.24],[22.73,1.82,1.24],[26.31,0.95,0.77]],/* ab 15.7 wie im FG-Modell (Fensterlücken) */win:{...AIRBUS_W,z0:6.05,z1:30.6}},
  // A321neo (klassische Kabine): Tür 2 vor, Tür 3 hinter dem Flügel statt Notausstiegen
  l320:{doors:[[5.05,'A'],[13.92,'A'],[25.07,'I'],[36.53,'A']],cargo:[[8.13,1.82,1.24],[29.6,1.82,1.24],[33.18,0.95,0.77]],/* ab 15.7 wie im FG-Modell (Fensterlücken) */win:{...AIRBUS_W,ww:.308,wh:.46,z0:6.05,z1:35.6,seg:[[6.05,13.0],[14.85,24.2],[25.95,35.6]]}},
  l330:{doors:[[6.0,'AW'],[17.741,'AW'],[35.793,'I'],[50.956,'AW']],cargo:[[9.53,2.7,1.69],[44.36,2.7,1.69],[47.342,0.95,0.63]],win:{...AIRBUS_W,z0:7.6,z1:49.85}},
  l346:{doors:[[6.0,'AW'],[24.101,'AW'],[42.153,'I'],[62.616,'AW']],cargo:[[9.53,2.7,1.69],[56.02,2.7,1.69],[59.0,0.95,0.63]],/* Türen wie im gestreckten FG-Modell */win:{...AIRBUS_W,z0:7.6,z1:60.5}},
  // A350-1000: A350-900-Werte (6,85 / 18,85 / 37,93 / 52,55 m) plus 6 Spanten vor und 5 Spanten hinter dem Flügel
  l350:{/* 17.20: genau auf den Türen des Modells */doors:[[6.773,'A35'],[18.801,'A35'],[37.944,'A35'],[52.595,'A35']],cargo:[[11.2,2.7,1.69],[47.6,2.7,1.69],[50.3,0.95,0.63]],win:{...A350_W,z0:8.61,z1:50.91}},/* A350-900 (FlightGear-Modell) */
  l747:{/* 17.14: Türen und Fenster nach dem Seitenriss ref/b748/0_dreiseiten.jpg (vorher Türe 5 unter dem Höhenleitwerk) */doors:[[9.6,'A'],[22.85,'A'],[34.86,'A'],[46.25,'A'],[61.2,'A']],cargo:[[12.2,2.64,1.68],[52.6,2.64,1.68],[60.2,1.12,1.19]],win:{...B747_W,z0:2.0,z1:60.0,seg:[[2.0,8.1],[10.8,21.5],[24.1,33.3],[36.5,44.9],[47.6,59.9]]},
    upper:{...B747_W,z0:9.5,z1:26.2,seg:[[9.5,14.1],[16.3,23.6],[25.65,26.2]],doors:[[15.2,'I']]}},
  l777:{/* 17.26: aus den Fensterlücken und Türlinien der Vorlage */doors:[[6.75,'A'],[17.0,'A'],[33.15,'A'],[46.57,'A'],[60.3,'A']],cargo:[[11.4,2.7,1.70],[49.8,2.7,1.70],[53.4,1.14,0.91]],win:{pitch:0.533,ww:0.254,wh:0.381,z0:8.1,z1:58.4,seg:[[8.1,15.9],[18.2,32.0],[34.3,45.3],[47.8,58.4]]}},
  l787:{doors:[[6.26,'A'],[18.45,'A'],[35.65,'A'],[49.7,'A']],cargo:[[12.6,2.7,1.70],[42.3,2.7,1.70],[45.6,1.14,1.02]],win:{pitch:0.61,ww:0.273,wh:0.47,z0:7.7,z1:48.4,seg:[[7.7,17.2],[19.7,34.4],[36.9,48.4]]}},
  l380:{doors:[[7.0,'A'],[17.7,'A'],[35.1,'A'],[47.6,'A'],[57.0,'A']],cargo:[[12.0,2.7,1.7],[49.6,2.7,1.7],[53.0,1.43,1.45]],win:{...A380_W,z0:8.4,z1:62.6},
    upper:{...A380_W,z0:10.6,z1:59.5,doors:[[22.6,'A'],[43.4,'A'],[52.3,'A']]}}};
LAYOUT.l340=LAYOUT.l330;
// 17.14: Fensterreihen je Deck als Liste (Meter ab Bug); seg: Abschnitte zwischen den Türen, sonst durchgehend mit Lücken an den Türen
function reihe(W,doors){const o=[],n=(a,b)=>{const k=Math.max(1,Math.round((b-a)/W.pitch));for(let i=0;i<=k;i++)o.push(a+(b-a)*i/k);};if(W.seg)for(const[a,b]of W.seg)n(a,b);else{n(W.z0,W.z1);return o.filter(z=>!doors.some(([d,t])=>Math.abs(z-d)<DOORT[t][0]/2+.42));}return o;}
// Fenster dort weglassen, wo Türen sitzen (Typ A/I: ganze Tür + Rahmen; Typ III hat ein eigenes Fenster)
function winSkip(doors,L){return doors.map(([z,t])=>{const w=DOORT[t][0]/2+(t==='III'?0.2:0.32);return[(z-w)/L,(z+w)/L];});}
for(const [id,Lo] of Object.entries(LAYOUT)){const C=AIRLINER[id];if(!C)continue;const L=C.L;
  C.lay=Lo;C.doors=Lo.doors.filter(d=>d[1]!=='III').map(d=>d[0]/L);C.winX=[Lo.win.z0/L,Lo.win.z1/L];C.skip=winSkip(Lo.doors,L);
C.tuerY=(FUGE[id][4]+FUGE[id][5])/2;/* 16.42: gemessen, js/tuer.js *//* 16.39: Schwelle der vorderen Türe über der Rumpfmitte – für Treppe, Brücke, Catering (vorher bei den Grossraumjets 0,8 m zu tief) */}
// Bauchverkleidung: Rumpf unten im Flügelbereich weich ausbauchen statt einer aufgesetzten Kugel
function keelBulge(g,PRF,L,R,sy,zA,zB){
  const p=g.attributes.position,rA=R*2.2,rB=R*4.5,cl=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),sm=x=>x*x*(3-2*x);
  for(let i=0;i<p.count;i++){const z=p.getZ(i),w=sm(cl(zA-rA,zA,z))*(1-sm(cl(zB,zB+rB,z)));if(w<=0)continue;
    const t=(z+L/2)/L,yc=yOff(PRF,t),x=p.getX(i),y=p.getY(i)-yc;const ph=Math.atan2(Math.abs(x),y);const b=sm(cl(Math.PI*0.5,Math.PI*0.93,ph));if(b<=0)continue;
    const k=w*b;p.setX(i,x*(1+0.075*k*(1-0.6*b)));p.setY(i,yc+y-R*sy*0.11*k*b);}
  g.computeVertexNormals();}
// Fan-Schaufeln: n gedrehte, leicht gepfeilte Blätter (innen steil, aussen flach), Ebene xy, Achse z
function fanBlades(rh,rt,n,cd,swp=0.18){const pos=[],idx=[],col=[],M2=9,Q=4;
  for(let b=0;b<n;b++){const th0=b/n*Math.PI*2,base=pos.length/3;
    for(let j=0;j<=M2;j++){const u=j/M2,r=rh+(rt-rh)*u,pitch=(64-38*u)*Math.PI/180,c=cd*(0.78+0.5*Math.sin(Math.PI*Math.min(1,u*0.8))-0.12*u*u),th=th0+swp*(u*u*1.25-0.25*u);
      for(let q=0;q<=Q;q++){const w=q/Q-0.5,cam=c*0.09*(1-4*w*w),a=w*c*Math.cos(pitch)+cam*Math.sin(pitch),dz=w*c*Math.sin(pitch)-cam*Math.cos(pitch)-(u>0.6?(u-0.6)*c*0.25:0);/* gewölbtes Profil, Spitze leicht nach vorn gepfeilt */
        pos.push(r*Math.cos(th+a/r),r*Math.sin(th+a/r),dz);const g=(q===0?1.55:q===1?0.95:0.62-0.1*q)*(0.55+0.45*u);col.push(g,g,g);}}
    for(let j=0;j<M2;j++)for(let q=0;q<Q;q++){const a=base+j*(Q+1)+q,d=a+Q+1;idx.push(a,a+1,d+1,a,d+1,d);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;}
// Hitzeflimmern hinter dem Kerntriebwerk: offener Kegel mit wanderndem Rauschen, sehr durchsichtig (nur unter Schub sichtbar)
function heatGeo(r0,r1,len){const g=new THREE.CylinderGeometry(r1,r0,len,24,8,true);g.rotateX(Math.PI/2);return g;}
const HEAT_U={uT:{value:0},uA:{value:0}};
function heatMat(){return new THREE.ShaderMaterial({uniforms:HEAT_U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:'varying vec3 vP;varying vec3 vN;varying vec3 vV;void main(){vP=position;vec4 w=modelViewMatrix*vec4(position,1.0);vV=normalize(-w.xyz);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*w;}',
  fragmentShader:'uniform float uT,uA;varying vec3 vP;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
  'void main(){float a=atan(vP.y,vP.x);float z=vP.z;float q=n2(vec2(a*3.0,z*1.7-uT*9.0))*0.6+n2(vec2(a*7.0+uT,z*4.0-uT*15.0))*0.4;float edge=pow(abs(dot(vN,vV)),0.6);'+
  'float fade=smoothstep(-0.5,-0.3,z/8.0+0.5)*(1.0-smoothstep(0.2,0.5,z/8.0));gl_FragColor=vec4(vec3(0.85+0.3*q),uA*(q-0.35)*edge*fade);}'});}
// Räder nach Herstellerangaben (Airbus/Boeing «Aircraft Characteristics – Airport Planning», Reifentabelle Bridgestone):
// m/n = Haupt-/Bugrad [Aussendurchmesser m, Breite m, Felge/Aussen], dual = Radabstand auf der Achse (Mitte–Mitte), bog = Achsabstand im Drehgestell,
// c* = Rumpf-/Zentrumfahrwerk, nd = Bugrad-Abstand
const TIRES={
  l32n:{m:[1.168,0.432,0.435],n:[0.762,0.224,0.5],dual:0.927,nd:0.52},                 // A320neo: 46x17R20 / 30x8.8R15
  l320:{m:[1.27,0.455,0.44],n:[0.762,0.224,0.5],dual:0.927,nd:0.52},                   // A321neo: 1270x455R22 / 30x8.8R15
  l330:{m:[1.40,0.53,0.42],n:[1.05,0.395,0.39],dual:1.397,bog:1.981,nd:0.9},           // A330-900: 1400x530R23 / 1050x395R16
  l340:{m:[1.40,0.53,0.42],n:[1.05,0.395,0.39],dual:1.397,bog:1.981,cdual:1.07,nd:0.9}, // A340-300 (+ Zentrumfahrwerk 2 Räder)
  l346:{m:[1.40,0.53,0.42],n:[1.143,0.457,0.38],dual:1.397,bog:1.981,cdual:1.07,cbog:1.981,nd:0.98},// A340-600: Bug 45x18R17
  l350:{m:[1.40,0.53,0.42],n:[1.05,0.395,0.39],dual:1.5,bog:2.07,nd:0.9},               // A350-900: 4-Rad-Drehgestell (Achsabstand nach FlightGear-Modell)
  l747:{m:[1.321,0.533,0.42],n:[1.27,0.508,0.44],dual:1.118,bog:1.473,cdual:1.118,cbog:1.473,nd:1.0},// 747-8: 52x21R22 / 50x20R22
  l777:{m:[1.334,0.533,0.42],n:[1.092,0.432,0.40],dual:1.397,bog:1.49,nd:0.62},        // 777-300ER: 52x21R22 / 43x17.5R17, drei Achsen
  l787:{m:[1.372,0.533,0.42],n:[1.016,0.406,0.40],dual:1.27,bog:1.54,nd:0.72},         // 787-9: 54x21R23 / 40x16R16
  l380:{m:[1.40,0.53,0.42],n:[1.27,0.455,0.44],dual:1.535,bog:1.75,cdual:1.535,cbog:1.70,nd:1.0}};// A380: 1400x530R23 / 1270x455R22
// 17.38 (226/232): Schubumkehr als bewegtes Teil. huelse: der hintere Teil der Gondel fährt zurück und gibt die Kaskaden frei (Trent, PW1100G, GE90, GEnx, GP7200);
// tore: vier Klappen schwenken aus der Gondel (CFM56-5C der L-340)
function schubumkehr(body,parts,{nac,NP,E,x,cy,z1,art}){const nr=t=>{for(let i=1;i<NP.length;i++)if(t<=NP[i].t){const a=NP[i-1],b=NP[i];return a.r+(b.r-a.r)*(t-a.t)/(b.t-a.t);}return NP[NP.length-1].r;},L=E.len,mit=[];let R;
  const mk=(pts,mat,ph0,ph1,segs)=>{const g=new THREE.LatheGeometry(pts.map(([r,z])=>new THREE.Vector2(r,z)),segs,ph0,ph1);g.rotateX(Math.PI/2);return new THREE.Mesh(g,mat);};
  if(art==='huelse'){const g=nac.geometry,p=g.attributes.position,I=g.index.array,tS=.54,zs=tS*L-L/2;let zr=1e9;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(Math.abs(z-zs)<Math.abs(zr-zs))zr=z;}
    const vo=[],hi=[];for(let i=0;i<I.length;i+=3){const m=(p.getZ(I[i])+p.getZ(I[i+1])+p.getZ(I[i+2]))/3;(m<zr?vo:hi).push(I[i],I[i+1],I[i+2]);}
    const teil=ix=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(ix);return q;};
    const sl=new THREE.Mesh(teil(hi),nac.material);sl.position.copy(nac.position);sl.castShadow=true;body.add(sl);nac.geometry=teil(vo);mit.push([sl,sl.position.z]);
    const t0=(zr+L/2)/L,w=.125,kas=mk([[nr(t0)*.972,0],[nr(t0+w*.5)*.962,w*.5*L],[nr(t0+w)*.948,w*L]],M.cascade,0,Math.PI*2,64),ri=mk([[nr(t0)*.998,0],[nr(t0)*.965,.012*L]],M.revIn,0,Math.PI*2,56);
    {const u=kas.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2,u.getY(i));kas.geometry.attributes.uv.needsUpdate=true;}
    for(const o of[kas,ri]){o.position.set(x,cy,z1+t0*L);o.visible=false;body.add(o);}
    R={teile:[sl,kas,ri],stell(u,v){kas.visible=ri.visible=v;const e=u*u*(3-2*u);for(const[o,z]of mit)o.position.z=z+e*w*.96*L;}};}
  else{const T0=.56,T1=.80,tt=[];for(let i=0;i<4;i++){const ph=Math.PI/4+i*Math.PI/2,br=1.12,P0=[];for(let j=0;j<=8;j++){const t=T0+(T1-T0)*j/8;P0.push([nr(t)*1.011,t*L]);}
      const loch=mk(P0.map(([r,z])=>[r*.995,z]),M.revIn,-br/2,br,14);loch.position.set(x,cy,z1);loch.rotation.z=ph;loch.visible=false;body.add(loch);
      const pv=new THREE.Group(),tH=.72,rH=nr(tH);pv.rotation.z=ph;pv.position.set(x,cy,z1);const kl=new THREE.Group();kl.position.set(0,-rH*.97,tH*L);pv.add(kl);
      for(const[dr,m]of[[1,nac.material],[.975,M.revIn]]){const o=mk(P0.map(([r,z])=>[r*dr,z]),m,-br/2*.98,br*.98,14);/* Blattmitte nach unten (−y) */o.geometry.translate(0,rH*.97,-tH*L);{const u=o.geometry.attributes.uv;for(let q=0;q<u.count;q++)u.setXY(q,.69,.4);}o.castShadow=true;kl.add(o);}
      pv.visible=false;body.add(pv);tt.push([pv,kl,loch]);}
    R={teile:tt.map(q=>[q[0],q[2]]),stell(u,v){const e=u*u*(3-2*u);for(const[pv,kl,lo]of tt){pv.visible=lo.visible=v;kl.rotation.x=-e*.82;}}};}
  /* 17.39: teile = bewegte Stücke, damit optimizeModel sie nicht fest zusammenfasst (L-340: schwarze Vierecke an den Gondeln) */R.mit=o=>{mit.push([o,o.position.z]);R.teile.push(o);};(parts.revs=parts.revs||[]).push(R);return R;}
function buildAirliner(C,body,parts,root,P){
  const {L,R}=C;const sy=C.sy;
  // Fenster: Glas wie beim Vorbild, darum ein heller Dichtungsrahmen (fr)
  const LW=C.lay.win,winA=C.winA||(C.deck2?0.253:0.205),win=[{x0:C.winX[0],x1:C.winX[1],pitch:LW.pitch,ww:LW.ww,wh:LW.wh,a:winA,skip:C.skip,pw:C.hump?4:2.4,fr:C.hump?1.16:1.22,extra:C.lay.doors.filter(d=>d[1]==='III').map(d=>d[0])}];
  const UP=C.lay.upper;
  if(C.deck2)win.push({x0:UP.z0/L,x1:UP.z1/L,pitch:UP.pitch,ww:UP.ww,wh:UP.wh,a:0.14,skip:winSkip(UP.doors,L),pw:2.4,fr:1.22});
  if(C.hump){win[0].y=R*0.12;win.push({x0:UP.z0/L,x1:UP.z1/L,pitch:UP.pitch,ww:UP.ww,wh:UP.wh,y:R*0.85,skip:winSkip(UP.doors,L),pw:4,fr:1.16});}
  const nz=C.nose,PRF=prof(R,C.nose,C.tail,C.up,sy,C.noseK||(C.deck2?'a380':'std'),C.tailP&&{L:C.L,pts:C.tailP}),H=R*sy,cl=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
  // L-747: Oberdeck-Buckel – die obere Rumpfhälfte wird vorne höher (Stirn mit Cockpit, flacher Rücken, weicher Auslauf)
  if(C.hump){const Hm=C.hump,H1=R*sy+Hm.top*R,hTip=-0.15*R,sm=x=>x*x*(3-2*x);
    const ta=0.022,yA=lerpProf(PRF,ta,'r')*lerpProf(PRF,ta,'sy')+yOff(PRF,ta);
    const y0=yOff(PRF,0),pfM=Hm.pts?mono(Hm.pts.map(p=>p[0]),Hm.pts.map(p=>p[1])):null,pf=t=>t>=Hm.pts[Hm.pts.length-1][0]?1:Math.max(0,Math.min(1,pfM(t)));
    const hTop=Hm.pts?(t=>t<Hm.tb?y0+(H1-y0)*pf(t):t<Hm.tc?H1:t<Hm.td?H1-(H1-R*sy)*sm((t-Hm.tc)/(Hm.td-Hm.tc)):-1e9)
      :(t=>t<ta?-1e9:t<Hm.tb?yA+(H1-yA)*(1-Math.pow(1-(t-ta)/(Hm.tb-ta),1.9)):t<Hm.tc?H1:t<Hm.td?H1-(H1-R*sy)*sm((t-Hm.tc)/(Hm.td-Hm.tc)):-1e9);
    for(let t=Hm.pts?0.004:0.03;t<Hm.td+0.015;t+=Hm.pts&&t<0.05?0.003:0.006)if(!PRF.some(q=>Math.abs(q.t-t)<0.002))PRF.push({t,r:lerpProf(PRF,t,'r'),y:yOff(PRF,t),sy:lerpProf(PRF,t,'sy')});PRF.sort((a,b)=>a.t-b.t);
    // oben schmaler (Birnenform des Oberdecks)
    for(const q of PRF){const yy=q.y||0,top=q.r*q.sy+yy,ht=hTop(q.t);if(Hm.pts&&q.t<Hm.tb){const u=Math.min(1,Math.max(0,(q.t*L-0.8)/2.4));q.sxT=1-0.43*u*u*(3-2*u);if(ht>top)q.syT=(ht-yy)/q.r;continue;}
      if(ht>top){q.syT=(ht-yy)/q.r;q.sxT=1-0.45*Math.min(1,Math.max((ht-top)/(H1-R*sy),Hm.pts&&q.t<Hm.tb?0.85*Math.min(1,q.t/0.03):0));}}}
  // Cockpitfenster: Unterkante fast waagrecht, Oberkante der Seitenfenster fällt nach hinten ab
  // A380: Cockpit zwischen den Decks, tief über der runden Nase; A350: kleine Scheiben in schwarzer Maske mit Knick in der Mitte
  // nach Fotos: A380 Scheiben klein, tief unter der hohen Stirn (57–63 % der Rumpfhöhe), 747 oben auf dem Buckel, A350 hohe Scheiben in schmaler schwarzer Maske
  const WS=C.deck2?{ta:nz*0.12,tb:nz*0.44,t0:0,yl:t=>H*(0.15+0.01*cl(0.25,0.42,t/nz)),yh:t=>H*(0.28-0.02*cl(0.3,0.44,t/nz)),posts:[0,28,50,70],maxPd:80,pw:1.3,back:pd=>nz*(0.44-0.07*cl(55,80,pd)),fr:0.05}
    :C.hump?{ta:0.045,tb:0.106,t0:0,yl:t=>R*(1.05+0.07*cl(0.06,0.1,t)),yh:t=>R*(1.31+0.02*cl(0.08,0.1,t)),posts:[0,30,52,72],maxPd:80,pw:1.4,back:pd=>0.102-0.01*cl(62,80,pd),fr:0.04}
    :C.ws==='a350'?{ta:nz*0.26,tb:nz*0.82,t0:0,yl:(t,pd)=>H*(0.29+0.02*cl(0.4,0.75,t/nz)-0.04*Math.max(0,1-(pd||0)/24)),yh:(t,pd)=>H*(0.57-0.04*cl(0.5,0.78,t/nz)-0.02*Math.max(0,1-(pd||0)/24)),posts:[0,28,50,68],maxPd:78,pw:1.9,back:pd=>nz*(0.64-0.07*cl(60,78,pd)),fr:0.05}
    :{ta:nz*0.36,tb:nz*1.02,t0:0,yl:t=>H*(0.36+0.05*cl(0.5,0.95,t/nz)),yh:t=>H*(0.8-0.14*cl(0.6,0.95,t/nz)),posts:[0,33,57,74],maxPd:86,pw:1.5,back:pd=>nz*(0.97-0.06*cl(74,86,pd)),fr:0.045};
  if(false&&C.mask&&!MASKF['m'+C.L]){const m=0.04*H;MASKF['m'+C.L]=Object.assign((t,ph)=>{const pd=ph*180/Math.PI;if(pd>WS.maxPd+10)return false;
    const y=lerpProf(PRF,t,'r')*syAt(PRF,t,ph)*Math.cos(ph)+yOff(PRF,t),yl=WS.yl(t,pd)-m,yh=WS.yh(t,pd)+m*0.6;if(y<yl||y>yh)return false;
    const mid=(yl+yh)/2,hw=(yh-yl)/2;return t<WS.back(Math.min(pd,WS.maxPd))+nz*(0.012+0.03*Math.pow(Math.max(0,1-Math.abs(y-mid)/hw),1.5));},{tMax:nz*1.3});}
  const PT=paint({R:R*(1+sy)/2,a0:winA,st:{a:winA+0.05,t1:R*0.11,t2:R*0.05,da:0.018,x0:nz*0.9,x1:0.93},tip:R*1.1,wb:R*0.38,
    nm:(()=>{// grosser Schriftzug ganz über der Fensterreihe (Buchstaben überdecken keine Fenster)
      const Rp=R*(1+sy)/2,aW=C.deck2?0.14:C.hump?0.248:winA,wh=C.deck2?C.lay.upper.wh:LW.wh,size=R*(C.deck2?0.62:R<2.5?0.74:0.78),cap=size*0.727;
      const LF=C.livF||{};return{a:aW-(wh/2+Math.max(0.12,R*0.06)+cap*(LF.size||1)/2)/(2*Math.PI*Rp)+(LF.da||0),x:LF.x||C.nmX||(C.deck2?0.3:C.hump?0.52:R<2.5?0.33:0.29),size:size*(LF.size||1),max:R<2.5?0.4:0.42,big:1,
        aStd:C.deck2?0.088:winA-(LW.wh/2+0.32+0.21*R)/(2*Math.PI*R),sizeStd:R*(C.deck2?0.4:0.58),xStd:C.nmX||(C.deck2?0.3:C.hump?0.52:R<2.5?0.33:0.29)};})(),bandAdj:C.livB,reg:{str:C.reg,a:P.id==='l747'?.178:R<2.5?.192:0.2,x:C.fg&&!C.deck2?Math.min(0.89,C.lay.doors[C.lay.doors.length-1][0]/L+(P.id==='l747'?0.004:0.034)):0.89/* 17.26: hinter der letzten Türe, nicht hinter dem Höhenleitwerk */,size:R*0.22},belly:{col:'#e1e4e8',w:0.1,x0:nz*0.5},doors:(q=>C.fg?tuerListe(P.id,C,fgData(C.fg===1?'a350':C.fg),L,q):q)([...C.lay.doors.map(([z,t],i)=>({x:z/L,t,...(i===0&&C.tuerS?{s:C.tuerS}:0),a:t==='III'?winA:(!C.deck2&&!C.hump&&R>2.5)?winA+0.003:C.deck2?0.248:0.235})),...(C.lay.upper?C.lay.upper.doors.map(([z,t])=>({x:z/L,t,a:C.deck2?0.152:0.135})):[])]),wins:[],seam:nz*0.36,swT:0.38,mask:C.mask?'m'+C.L:null},LV);
  FS=PT.fin;PT.cfg.cargo=C.lay.cargo.map(([z,w,h])=>({x:z/L,w,h}));{const F0={...C.fin};{const ov=(F0.z+F0.sweep+F0.tip)-(L/2+0.004*L);if(ov>0)F0.z-=ov;}const zs0=F0.z+F0.sweep*0.5+F0.root*0.03,zs1=zs0+F0.root*0.26,z1=Math.max(F0.z+F0.root*0.7,F0.z+F0.sweep+F0.tip*0.7);PT.cfg.finGeo={zs0,zs1,zc:F0.z+F0.root*0.55,zLE:F0.z,slope:F0.sweep/F0.h,rv:lerpProf(PRF,(F0.z+L/2)/L,'r')*lerpProf(PRF,(F0.z+L/2)/L,'syT')};if(FS[0]==='raster')FS=[...FS.slice(0,5),((zs0-F0.z)/(z1-F0.z)).toFixed(3),((zs1-F0.z)/(z1-F0.z)).toFixed(3)];}if(FINFLOW&&PT.cfg.flowOn&&FS[0]!=='cross'){const F0={...C.fin};{const ov=(F0.z+F0.sweep+F0.tip)-(L/2+0.004*L);if(ov>0)F0.z-=ov;}const tq=(F0.z+L/2)/L;PT.cfg.finFlow={zLE:F0.z,slope:F0.sweep/F0.h,rv:lerpProf(PRF,tq,'r')*lerpProf(PRF,tq,'syT')*1.6,phMax:Math.PI,acc:0.32,c1:FS[1],c2:FS[2]};for(const tx of PT.cfg.text||[])if(tx.x>tq-0.03)tx.col=onCol('#ffffff',FS[1]);}PT.cfg.wingZ=[(C.wing.z0+L/2)/L,(C.wing.z0+C.wing.root+L/2)/L];const liv=livery(L,R*(1+sy)/2,PT.cfg);
  const fg=fuselageGeo(L,PRF,72);keelBulge(fg,PRF,L,R,sy,C.wing.z0-C.wing.root*0.12,C.wing.z0+C.wing.root*1.1);
  const fus=new THREE.Mesh(fg,paintMat({map:liv,roughness:0.24,metalness:0.1}));
  fus.castShadow=true;body.add(fus);
  {const PR=PRF;parts.body=body;
   if(!C.fg)body.add(cockpitGlass(L,PR,R,C,'cg'+C.L+(C.ws||'')+(C.hump?'h':'')));
   const nK=body.children.length;
   if(C.eye&&!AI&&!(C.fg&&HANDY)/* 17.29: am Handy ist diese Innenwand nie zu sehen (Rundbild), das Rechnen brauchte kurz 290 MB */){const cs=cockpitShell(L,PR,R,C,'cs'+C.L+(C.ws||'')+(C.hump?'h':''));if(C.fg)cs.traverse(o=>o.layers.set(1));body.add(cs);}/* 15.22 (28h): Innenwand nur auf der Cockpit-Ebene – von aussen stach sie als dunkler Ring durch die FG-Haut */
   if(!C.fg)win.forEach((w,i)=>cabinGlass(L,PR,w,'cw'+C.L+'_'+i,parts));
   if(C.fg)parts.fgKeep=body.children.slice(nK);}
  const dkL=new THREE.Color(PT.cfg.base||'#ffffff').getHSL({}).l<0.2,wm=wingMat(dkL?0x1c1e22:0xd8dce0,{walk:1});/* «Nachtschwarz»: auch Flügel und Leitwerk schwarz */
  // Spannweite wie beim Vorbild inkl. Winglets: Flügel um die seitliche Ausladung der Flügelspitze kürzen
  const SPAN_REAL={l320:35.8,l32n:35.8,l330:64.0,l340:60.3,l346:63.45,l350:64.75,l747:68.45,l380:79.75,l777:64.8,l787:60.12},WEXT={fence:0.15,sharklet:1.25,tall:1.55,curved:2.9,canted:1.25,neo330:2.19,raked:3.4,split:1.9};
  const W={...C.wing},D=W.dih*Math.PI/180;if(SPAN_REAL[P.id])W.span=SPAN_REAL[P.id]/2-(WEXT[C.winglet]||0)-W.x0;
  const kS=W.kink||0.34,WG=wing({...W,dih:D,rootIn:Math.min(W.x0,R*0.35),surfaces:[[0.0,kS,'flap'],[kS,0.74,'flap'],[0.76,0.94,'ail']]},wm,wm,body,parts);
  const yW=x=>W.y0+(x-W.x0)*Math.tan(D),zLE=x=>W.z0+(x-W.x0)/W.span*W.sweep,cW=x=>WG.chord(Math.max(0,Math.min(1,(x-W.x0)/W.span)));
  // Spoiler: 5 Platten je Flügel auf der Oberseite vor den Klappen; Drehachse an der Vorderkante, kippen beim Aufsetzen bis 45° hoch (in der Luft als Bremse 25°)
  spoilerPlatten(WG,body,parts,{N:5,sa:.1,sb:.72,xa:.56,xb:.69});
  // Klappenschienen-Verkleidungen (Kanus): hängen an den Klappen und kippen mit ihnen nach unten
  {const kk=Math.min(R,2.6),canoe=(prof)=>{const pts=prof.map(([z,r])=>new THREE.Vector2(Math.max(0.001,r),z));const g=new THREE.LatheGeometry(pts,14);g.rotateX(Math.PI/2);g.scale(0.05*kk,0.07*kk,1);g.translate(0,-0.045*kk,0);return g;};
   // vorne stumpf ansetzend, dann gleich dick; hinten schlank zur Spitze auslaufend – zusammen ein «Kanu»
   const ftF=canoe([[0,0],[0.06,0.55],[0.2,0.85],[0.45,0.98],[1,1]]),ftR=canoe([[0,1],[0.3,0.95],[0.6,0.74],[0.85,0.48],[1,0.22]]);body.updateMatrixWorld(true);// hinten stumpf auslaufend (keine Spiesse)
   for(const s of [kS*0.62,kS+(0.74-kS)*0.3,kS+(0.74-kS)*0.75]){const x=W.x0+s*W.span,c=cW(x),t=W.tr+(W.tt-W.tr)*s,yb=yW(x)-t*c*0.32;for(const sg of [1,-1]){
     // vorderer Teil fest am Flügel, hinterer Teil hängt an der Klappe und kippt mit
     const f=new THREE.Mesh(ftF,surfMat(wm));f.scale.set(1,1,c*0.36);f.position.set(sg*x,yb,zLE(x)+c*0.44);f.castShadow=true;body.add(f);
     const m=new THREE.Mesh(ftR,surfMat(wm));m.scale.set(1,1,c*0.3);m.position.set(sg*x,yb,zLE(x)+c*0.8);m.castShadow=true;body.add(m);
     const seg=(parts.flaps||[]).find(f=>s>=f.s0&&s<=f.s1),fl=seg&&(sg>0?seg.R:seg.L);if(fl){body.updateMatrixWorld(true);fl.attach(m);}}}}
  const tipx=W.x0+W.span,tipy=yW(tipx),tipz=zLE(tipx);
  // echte Flügelspitze (bei der schrägen 747-8-Spitze gut 3 m weiter aussen und 5 m weiter hinten)
  const rk=C.winglet==='raked',lx=tipx+(rk?3.35:0),ly=tipy+(rk?0.36:0),lz=tipz+(rk?4.4:0);
  const wlm=solidMat(FS[1],0.35);
  {const tc=W.tip,tt=W.tt,WT={// nach Vorbildern: A320 Sharklet 2,4 m, A320ceo Wingtip-Fence, A330/A340 Winglet 2,7 m (~27° nach aussen),
      // A350 stark gebogene Flügelspitze, 747-400 Winglet 1,8 m (29° nach aussen, 60° Pfeilung), A380 Wingtip-Fence
      sharklet:[{h:2.43,cant:11,rb:0.62,sw:36,c0:tc,c1:tc*0.38,t0:tt,t1:0.085,tp:0.9,le:0.5}],
      fence:[{h:C.deck2?1.35:0.86,cant:0,rb:0.08,sw:58,c0:tc*0.95,c1:tc*0.18,t0:0.09,t1:0.07,tp:0.8},{h:C.deck2?0.85:0.55,cant:0,rb:0.08,sw:58,c0:tc*0.8,c1:tc*0.15,t0:0.09,t1:0.07,dn:1,tp:0.8}],
      tall:[{h:2.74,cant:24,rb:0.45,sw:46,c0:tc,c1:tc*0.28,t0:tt,t1:0.085,tp:1.2}],
      curved:[{h:3.6,cant:12,rb:2.6,sw:52,c0:tc,c1:tc*0.16,t0:tt,t1:0.08,tp:1.6}],
      canted:[{h:1.83,cant:29,rb:0.35,sw:58,c0:tc*0.92,c1:tc*0.3,t0:tt,t1:0.085,tp:1.1}],
      // A330neo: Sharklet 3,7 m, weich aus dem Flügel gebogen; 747-8: schräge Flügelspitze (flach, stark gepfeilt);
      // A380 neueste Ausführung: geteiltes Winglet (oben gross, unten klein)
      neo330:[{h:3.7,cant:12,rb:1.7,sw:40,c0:tc,c1:tc*0.27,t0:tt,t1:0.085,tp:1.3}],
      raked:[{h:0.36,cant:84,rb:0.4,sw:58,c0:tc,c1:tc*0.22,t0:tt,t1:0.075,tp:0.9}],
      split:[{h:3.6,cant:16,rb:1.1,sw:46,c0:tc*0.95,c1:tc*0.26,t0:tt,t1:0.08,tp:1.2},{h:1.4,cant:28,rb:0.5,sw:52,c0:tc*0.62,c1:tc*0.22,t0:0.09,t1:0.075,dn:1,tp:1}]}[C.winglet]||[];
    for(const o of WT){const g=wingletGeo({x:tipx,y:tipy,z:tipz},o),gl=mirror(g);
      for(const gg of [g,gl]){const m=new THREE.Mesh(gg,wlm);m.castShadow=true;body.add(m);}}}
  // Leitwerk wie beim Vorbild: Seitenleitwerk endet oben etwa über dem Heckkonus, Höhenleitwerk vor dem Rumpfende
  const tm=solidMat(FS[0]==='raster'||FS[0]==='contour'?FS[4]:FS[1],0.28);const F={...C.fin},S0=C.stab;{const ov=(F.z+F.sweep+F.tip*1.0)-(L/2+0.004*L);if(ov>0)F.z-=ov;}
  const ST={...S0};if(!S0.free){const ov=(ST.z+ST.sweep+ST.tip)-(L/2-0.012*L);if(ov>0)ST.z-=ov;}
  const finG=loft([{x:0,y:0,z:F.z,c:F.root,t:0.1,cf:0.7},{x:F.h,y:0,z:F.z+F.sweep,c:F.tip,t:0.09,cf:0.7}]);finG.rotateZ(Math.PI/2);finG.translate(0,F.y,0);
  finUV(finG);const fin=new THREE.Mesh(finG,finMats(FS));fin.castShadow=true;body.add(fin);
  parts.rud=surface(new THREE.Vector3(0,F.y,F.z+F.root*0.7),new THREE.Vector3(0,F.y+F.h,F.z+F.sweep+F.tip*0.7),F.root*0.3,F.tip*0.3,F.root*0.03,tm,body);
  // Höhenleitwerk mit Rudern in der Leitwerksfarbe (wie die Farbe im Heck)
  const SMAT=FINFLOW&&PT.cfg.flowOn&&FS[0]!=='cross'?wingMat(FS[1],{smooth:1}):wm;
  const S=ST;wing({x0:S.x0,span:S.span,root:S.root,tip:S.tip,sweep:S.sweep,dih:S.dih*Math.PI/180,y0:S.y,z0:S.z,tr:0.1,tt:0.1,split:0.68,surfaces:[[0,1,'elev']]},SMAT,SMAT,body,parts);
  const TPe=C.tailP&&C.tailP[C.tailP.length-1],zT=TPe?TPe[0]-L/2:L/2,yT=TPe?(TPe[1]+TPe[2])/2:R*0.6*C.up;
  const apu=new THREE.Mesh(new THREE.CylinderGeometry(R*0.08,R*0.1,0.6,12),M.dark);apu.rotation.x=Math.PI/2;apu.position.set(0,yT,zT+0.1);body.add(apu);
  const nE0=body.children.length;
  for(const E of C.eng)for(const sg of [1,-1]){const x=sg*E.x,yw=yW(E.x),zl=zLE(E.x);const cy=E.cy!=null?E.cy:Math.max(yw-E.r*(E.k||1.15)-0.35,-P.gearH+E.r*1.06+(E.r>1.4?0.62:0.5)),z1=E.zi!=null?E.zi-L/2:zl-E.len*(E.fwd||0.55),zc=z1+E.len/2;// Gondel mindestens ~0,5 m über dem Boden
    // nach Fotos: PW1100G (A320neo), Trent 7000 (A330neo), CFM56-5C (A340-300), Trent 500 (A340-600), Trent XWB (A350)
    const PW=E.a20n?{n:20,cd:0.46,sw:0.34,lip:0.085,liner:M.inlet,k:1,pr:0.31,plug:M.plug}:E.t7k?{n:20,cd:0.46,sw:0.4,lip:0.095,liner:M.inletGrey,k:0.62,pr:0.31,plug:M.plug}
      :E.c5c?{n:36,cd:0.25,sw:0.14,lip:0.08,liner:M.inlet,mixed:1,pr:0.36,plug:M.plug}:E.t5?{n:26,cd:0.36,sw:0.3,lip:0.09,liner:M.inletGrey,k:1.12,pr:0.34,plug:M.plug}
      :E.txwb?{n:22,cd:0.5,sw:0.45,lip:0.1,liner:M.inlet,k:1.02,pr:0.32,plug:M.plugBlue,blackTE:1,noz:M.nozBronze}
      :E.t9?{n:24,cd:0.4,sw:0.38,lip:0.1,liner:M.inletGrey,k:0.8,pr:0.33,plug:M.plugPurple,blackTE:1,noz:M.metal}
      :E.ge9?{n:22,cd:0.46,sw:0.42,lip:0.095,liner:M.inletGrey,k:1,pr:0.33,plug:M.plug}:E.gx?{n:18,cd:0.52,sw:0.46,lip:0.095,liner:M.inlet,k:1.0,pr:0.3,plug:M.plugGold,noz:M.metal}:null;
    // Form nach Fotos (Einheiten: Radius E.r, Länge E.len): Gondelprofil np, Kernverkleidung cc, Kerndüse nz, Abgaskegel pl=[Basisradius, Start, Länge], Fugen und rote Linie
    if(PW)PW.g=E.txwb?{np:[[0,0.92],[0.025,0.972],[0.08,1.012],[0.2,1.045],[0.32,1.045],[0.46,1.025],[0.6,0.985],[0.74,0.92],[0.87,0.83],[1,0.735]],
        cc:[[0.6,0.8],[0.56,0.92],[0.51,0.98],[0.49,1.0]],ccM:M.coreBeige,nz:[[0.492,0.996],[0.46,1.02],[0.42,1.05],[0.385,1.078],[0.368,1.094],[0.352,1.099],[0.342,1.095]],nzM:M.nozBronze,pl:[0.31,1.09,0.215],lip:0.066,seams:[0.245,0.63],red:0.28}
      :E.t9?{np:[[0,0.92],[0.025,0.972],[0.09,1.012],[0.22,1.045],[0.36,1.045],[0.5,1.025],[0.64,0.985],[0.78,0.925],[0.9,0.845],[1,0.77]],
        cc:[[0.62,0.8],[0.6,0.92],[0.565,0.99],[0.54,1.02]],ccM:M.blackTE,nz:[[0.56,1.0],[0.545,1.026],[0.515,1.044],[0.49,1.04]],nzM:M.metal,pl:[0.41,1.035,0.3],seams:[0.3,0.62],red:0.33,lip:0.07}
      :E.t5?{np:[[0,0.92],[0.03,0.975],[0.1,1.015],[0.25,1.04],[0.4,1.035],[0.55,1.0],[0.7,0.95],[0.85,0.88],[1,0.8]],
        cc:[[0.64,0.8],[0.62,0.92],[0.585,0.99],[0.555,1.03],[0.515,1.12],[0.475,1.2],[0.445,1.255]],ccM:M.coreMetal,nz:[[0.452,1.248],[0.444,1.266],[0.428,1.274],[0.414,1.27]],nzM:M.metal,pl:[0.37,1.268,0.33],plM:M.plugSteel,seams:[0.22,0.55],red:0.25,lip:0.07}
      :E.t7k?{np:[[0,0.92],[0.03,0.978],[0.1,1.02],[0.26,1.045],[0.44,1.04],[0.6,1.0],[0.76,0.93],[0.9,0.85],[1,0.78]],
        cc:[[0.62,0.8],[0.6,0.92],[0.565,0.99],[0.525,1.03],[0.47,1.09],[0.43,1.12]],ccM:M.coreCowl,nz:[[0.435,1.114],[0.424,1.13],[0.408,1.136],[0.396,1.132]],nzM:M.metal,pl:[0.335,1.128,0.2],seams:[0.1,0.24,0.62],red:0.28,lip:0.09}
      /* 16.28: PW1100G nach reiner Seitenaufnahme (ref/l320/3_oben_unten.jpg, 47 px/m): Gondel 3,6 m lang und 2,56 m dick statt 4,9 m – vorher ein Rohr –, hinten auf 69 % verjüngt */
      :E.a20n?{np:[[0,0.9],[0.03,0.955],[0.08,0.982],[0.18,0.998],[0.3,1.0],[0.42,0.995],[0.55,0.972],[0.66,0.93],[0.77,0.87],[0.88,0.79],[1,0.69]],
        cc:[[0.6,0.8],[0.585,0.93],[0.545,1.02],[0.475,1.1],[0.44,1.13]],ccM:M.coreDk,nz:[[0.445,1.12],[0.4,1.165],[0.35,1.205],[0.325,1.224],[0.312,1.22]],nzM:M.coreMetal,pl:[0.235,1.205,0.19],seams:[0.15,0.57],red:0.245,lip:0.04}
      /* 17.26: GE90-115B (L-777) nach Fotos: dick und kurz, breite matte Lippe, hinten rund eingezogen; dahinter blanker Kern und Stahlkegel */
      :E.ge9?{np:[[0,0.885],[0.03,0.945],[0.08,0.978],[0.18,0.998],[0.3,1.0],[0.44,0.99],[0.57,0.962],[0.69,0.915],[0.8,0.85],[0.9,0.778],[1,0.695]],
        cc:[[0.61,0.8],[0.6,0.92],[0.57,1.0],[0.525,1.07],[0.475,1.13],[0.445,1.165]],ccM:M.coreMetal,nz:[[0.45,1.158],[0.44,1.18],[0.424,1.19],[0.41,1.186]],nzM:M.metal,pl:[0.335,1.18,0.19],plM:M.plugSteel,seams:[0.31,0.58],red:0.27,lip:0.045}:null;
    const kT=PW?twTyp(E):null;let NP=PW&&PW.g?PW.g.np.map(([t,r])=>({t,r:E.r*r})):PW&&PW.mixed?[{t:0,r:E.r*0.92},{t:0.025,r:E.r*0.985},{t:0.1,r:E.r*1.02},{t:0.32,r:E.r*1.035},{t:0.55,r:E.r*1.0},{t:0.75,r:E.r*0.9},{t:0.9,r:E.r*0.74},{t:1,r:E.r*0.62}]:E.gx?[[0,0.9],[0.03,0.955],[0.1,1.0],[0.24,1.04],[0.42,1.045],[0.6,1.01],[0.76,0.94],[0.9,0.86],[1,0.8]].map(([t,r])=>({t,r:E.r*r})):PW?[{t:0,r:E.r*0.92},{t:0.025,r:E.r*0.985},{t:0.09,r:E.r*1.02},{t:0.26,r:E.r*1.045},{t:0.46,r:E.r*1.045},{t:0.64,r:E.r*1.01},{t:0.8,r:E.r*0.95},{t:0.92,r:E.r*0.88},{t:1,r:E.r*0.83}]:E.cfm?[{t:0,r:E.r*0.9},{t:0.04,r:E.r*0.98},{t:0.3,r:E.r*1.02},{t:0.66,r:E.r*0.98},{t:0.9,r:E.r*0.8},{t:1,r:E.r*0.66}]:E.neo?[{t:0,r:E.r*0.92},{t:0.04,r:E.r*0.99},{t:0.3,r:E.r*1.04},{t:0.62,r:E.r*0.98},{t:0.86,r:E.r*0.8},{t:1,r:E.r*0.62}]:[{t:0,r:E.r*0.93},{t:0.05,r:E.r},{t:0.4,r:E.r*1.03},{t:0.82,r:E.r*0.84},{t:1,r:E.r*0.56}];
    if(kT)NP=unterLippe(NP,E.r,E.len,kT);
    const nac=new THREE.Mesh(fuselageGeo(E.len,NP,56),nacMat(FS[2],PW,FS[4]));nac.position.set(x,cy,zc);nac.castShadow=true;body.add(nac);
    const RV=!AI&&PW&&!(P.id==='l380'&&Math.abs(x)>20)?schubumkehr(body,parts,{nac,NP,E,x,cy,z1,art:PW.mixed?'tore':'huelse'}):null;/* L-380: nur die inneren zwei Triebwerke wie beim Vorbild */
    {
      const hz=new THREE.Mesh(heatGeo(E.r*0.36,E.r*1.3,E.len*1.6),heatMat());hz.position.set(x,cy,z1+E.len*1.2);hz.renderOrder=5;body.add(hz);(parts.heat=parts.heat||[]).push(hz);}
    {const rE=NP[NP.length-1].r*0.985,rM=E.r*0.95,dl=E.len*0.55;// Innenwand hintere Gondelhälfte + Fan-Rückseite (Blick von hinten)
      const duct=new THREE.Mesh(new THREE.CylinderGeometry(rE,rM,dl,40,1,true).rotateX(Math.PI/2)/* 16.28: lag verkehrt herum und stand hinten über die Gondel hinaus */,M.duct);duct.position.set(x,cy,z1+E.len-dl/2);body.add(duct);if(RV)RV.mit(duct);
      const fb=new THREE.Mesh(new THREE.CircleGeometry(rM,40),M.fanBack);fb.position.set(x,cy,z1+E.len-dl);body.add(fb);}
    if(kT)einlauf(body,parts,{E,k:kT,x,cy,z1,NP});else{
    const lip=new THREE.Mesh(new THREE.TorusGeometry(E.r*(PW&&PW.g?0.872:PW?0.91:0.93),E.r*(PW&&PW.g?0.078:PW?PW.lip:0.07),12,48),M.metal);lip.position.set(x,cy,z1);body.add(lip);
    const inl=new THREE.Mesh(new THREE.CylinderGeometry(E.r*0.92,E.r*0.9,E.r*0.42,40,1,true).rotateX(Math.PI/2),M.inlet);inl.position.set(x,cy,z1+E.r*0.2);body.add(inl);
    const fan=new THREE.Mesh(new THREE.CircleGeometry(E.r*0.9,40),M.fanBack);fan.position.set(x,cy,z1+E.r*0.48);fan.rotation.y=Math.PI;body.add(fan);
    const fb=new THREE.Mesh(fanBlades(E.r*0.29,E.r*0.89,E.blades||(E.r>1.5?22:20),E.r*0.34),M.blade);fb.position.set(x,cy,z1+E.r*0.4);body.add(fb);parts.fans.push(fb);
    const spn=new THREE.Mesh(new THREE.ConeGeometry(E.r*0.3,E.r*0.62,32).rotateX(-Math.PI/2),M.spin);spn.position.set(x,cy,z1+E.r*0.12);body.add(spn);parts.fans.push(spn);}
    // Schubdüse: Ring, Kernstrom-Düse, Abgaskegel
    if(PW){// PW1100G/Trent 7000 hinten: Gondel endet mit scharfer Kante, dahinter schlanke metallische Kernverkleidung, polierter Düsenring, langer bronzefarbener Abgaskegel
      const L=E.len,R0=E.r,kanal=t=>{const e=NP[NP.length-1].r*.985,m=E.r*.95;return(m+(e-m)*(t-.45)/.55)*.99;},rev=(pts,mat,segs)=>{const g=new THREE.LatheGeometry(pts.map(([r,t])=>new THREE.Vector2(r*R0,t*L)),segs||40);g.rotateX(Math.PI/2);const m=new THREE.Mesh(g,mat);m.position.set(x,cy,z1);m.castShadow=true;body.add(m);return m;};
      if(PW.mixed){// CFM56-5C: lange Gondel mit gemeinsamer Düse (Mischer), nur Düsenring und Abgaskegel schauen hinten heraus
        rev([[0.625,0.985],[0.615,1.0],[0.6,1.004]],M.metal,44);
        const pl=[];for(let j=0;j<=14;j++){const u=j/14;pl.push([Math.max(0.004,PW.pr*Math.pow(1-u,0.8)),0.93+0.24*u]);}rev(pl,PW.plug,32);/* 17.12: Mischer und Turbine im Innern */hinten(body,{x,cy,z1,ra:0,ri:0,rd:E.r*.69,rk:E.r*PW.pr*.97,zd:L*.94,t:E.r*.4});}
      else if(PW.g){const G=PW.g;rev(G.cc,G.ccM,44);rev(G.nz,G.nzM,44);
        const nzE=G.nz[G.nz.length-1],c0=G.cc[0][0];hinten(body,{x,cy,z1,ra:kanal(.68),ri:E.r*c0*.98,zf:L*.68,rd:E.r*nzE[0]*.985,rk:E.r*G.pl[0],zd:L*(nzE[1]-.004),t:E.r*.34});
        const pl=[];for(let j=0;j<=16;j++){const u=j/16;pl.push([Math.max(0.004,G.pl[0]*Math.pow(1-u,0.85)*(1-0.05*u)),G.pl[1]+G.pl[2]*u]);}rev(pl,G.plM||PW.plug,32);}
      else{// Trent 7000: kürzere Kernverkleidung und kürzerer Abgaskegel (lange Gondel), Trent 500/XWB: grosser, langer Kegel
        const k=PW.k,e=t=>1+(t-1)*k,pr=PW.pr/0.31;
        rev([[0.605,0.78],[0.595,0.9],[0.575,0.98],[0.55,e(1.03)],[0.5,e(1.09)],[0.45*Math.min(1.08,pr),e(1.145)],[0.425*Math.min(1.08,pr),e(1.175)]],M.coreCowl,44);
        rev([[0.427*Math.min(1.08,pr),e(1.165)],[0.418*Math.min(1.08,pr),e(1.19)],[0.405*Math.min(1.08,pr),e(1.205)],[0.395*Math.min(1.08,pr),e(1.2)]],PW.noz||M.metal,44);
        hinten(body,{x,cy,z1,ra:kanal(.68),ri:E.r*.59,zf:L*.68,rd:E.r*.392*Math.min(1.08,pr),rk:E.r*.31*pr,zd:L*e(1.196),t:E.r*.34});
        const pl=[];for(let j=0;j<=14;j++){const u=j/14;pl.push([Math.max(0.004,PW.pr*Math.pow(1-u,0.82)*(1-0.06*u)),e(1.16)+0.27*k*u]);}rev(pl,PW.plug,32);}
      // Trent XWB: hintere Kante der Gondel (Schubumkehr-Hülse) innen und am Rand schwarz
      if(PW.blackTE){const rT=NP[NP.length-1].r/R0,bt=rev([[rT*1.012,0.97],[rT*1.008,1.0],[rT*0.985,1.004],[rT*.965,.985]],M.blackTE,56);if(RV)RV.mit(bt);}}
    else{const noz=new THREE.Mesh(new THREE.CylinderGeometry(E.r*0.57,E.r*0.6,E.len*0.05,36,1,true).rotateX(Math.PI/2),M.metal);noz.position.set(x,cy,z1+E.len*1.0);body.add(noz);}
    // GEnx-2B (747-8): Zacken (Chevrons) an der Fan-Düse und an der Kerndüse
    if(E.chev&&PW){// GEnx-2B nach Foto: grosse Zacken an der Fan-Düse (dunkles Metall), kleinere an der Kerndüse
      const rT=NP[NP.length-1].r;const fc=new THREE.Mesh(chevronGeo(rT*0.995,rT*0.9,E.len*0.07,14),chevMat());fc.position.set(x,cy,z1+E.len*0.998);body.add(fc);if(RV)RV.mit(fc);
      const cc=new THREE.Mesh(chevronGeo(E.r*0.4,E.r*0.37,E.len*0.04,12),chevMat());cc.position.set(x,cy,z1+E.len*1.2);body.add(cc);}
    else if(E.chev){const fc=new THREE.Mesh(chevronGeo(E.r*0.62*0.995,E.r*0.585,E.len*0.045,14),chevMat());fc.position.set(x,cy,z1+E.len*0.998);body.add(fc);
      const cc=new THREE.Mesh(chevronGeo(E.r*0.47,E.r*0.445,E.len*0.035,12),M.hot);cc.position.set(x,cy,z1+E.len*1.195);body.add(cc);}
    const core=new THREE.Mesh(E.a20n?new THREE.CylinderGeometry(E.r*0.36,E.r*0.55,E.len*0.2,32,1,false).rotateX(-Math.PI/2):new THREE.CylinderGeometry(E.r*0.42,E.r*0.52,E.len*0.2,32,1,false).rotateX(-Math.PI/2),E.a20n?M.grey:M.hot);core.position.set(x,cy,z1+E.len*1.1);if(!E.cfm&&!PW)body.add(core);
    const ex=new THREE.Mesh(new THREE.ConeGeometry(E.r*(E.cfm?0.36:E.a20n?0.27:0.3),E.len*(E.cfm?0.16:E.a20n?0.17:0.24),24),M.hot);ex.rotation.x=Math.PI/2;ex.position.set(x,cy,z1+E.len*(E.cfm?1.07:E.a20n?1.285:1.3));if(!PW)body.add(ex);
    // A320neo: Strake (kleine Finne) innen oben an der Gondel, wie beim Vorbild – lenkt die Strömung über den Flügel
    if(PW){const sh2=new THREE.Shape();sh2.moveTo(0,0);sh2.lineTo(E.len*0.2,0);sh2.lineTo(E.len*0.11,E.r*0.24);sh2.lineTo(E.len*0.03,E.r*0.2);sh2.closePath();
      const sg2=new THREE.ExtrudeGeometry(sh2,{depth:0.035,bevelEnabled:false});sg2.translate(0,0,-0.0175);sg2.rotateY(-Math.PI/2);// Länge entlang z, Höhe y, Dicke x
      const ang=sg*0.85,st=new THREE.Mesh(sg2,nacMat(FS[2],true,FS[4]));st.rotation.z=ang;// innen (zur Rumpfseite) und oben
      st.position.set(x-Math.sin(ang)*E.r*1.0,cy+Math.cos(ang)*E.r*1.0,z1+E.len*0.2);body.add(st);}
    // 15.22 (28f): Pylon aus der echten Unter-/Oberseite des FG-Flügels – vorne auf der Gondel, oben in der Flügelnase, hinten unter dem Flügel auslaufend
    if(C.fg){fgPylon(body,fgData(C.fg===1?'a350':C.fg),{x,cy,z1,len:E.len,r:E.r,nt:t=>{for(let i=1;i<NP.length;i++)if(t<=NP[i].t){const a=NP[i-1],b=NP[i];return a.r+(b.r-a.r)*(t-a.t)/(b.t-a.t);}return NP[NP.length-1].r;},mixed:!!(PW&&PW.mixed),s0:E.a20n?0.36:0.13,mat:surfMat(wm)});continue;}
    // Pylon: schmale Finne, vorne flach auf der Gondel, steigt zum Flügel an, hinten Heckverkleidung unter dem Flügel
    const yb0=cy+E.r*0.82,Hp=Math.max(0.6,yw+0.3-yb0),Lp=E.len*1.02,wd=Math.max(0.16,E.r*0.2);
    const sh=new THREE.Shape(),pp=[[-0.5,0],[-0.49,0.18],[-0.42,0.4],[-0.2,0.78],[0,0.96],[0.15,1],[0.42,1],[0.5,0.72],[0.53,0.42],[0.45,0.2],[0.3,0.04],[0.1,0]];
    pp.forEach(([zz,yy],k)=>{const X=-(zz*Lp),Y=yy*Hp;if(k)sh.lineTo(X,Y);else sh.moveTo(X,Y);});sh.closePath();
    const pyG=new THREE.ExtrudeGeometry(sh,{depth:wd,bevelEnabled:true,bevelThickness:wd*0.35,bevelSize:wd*0.35,bevelSegments:2,curveSegments:4});pyG.translate(0,0,-wd/2);pyG.rotateY(Math.PI/2);pyG.computeVertexNormals();
    const py=new THREE.Mesh(pyG,surfMat(wm));py.position.set(x,yb0,zc+E.len*0.12);py.castShadow=true;body.add(py);
    if(PW){const hs=new THREE.Mesh(new THREE.BoxGeometry(wd*1.5,Hp*0.22,Lp*0.34),M.metal);hs.position.set(x,yb0+Hp*0.12,zc+E.len*0.12+Lp*0.33);body.add(hs);}}
  if(C.fg)parts.fgEng=body.children.slice(nE0);/* L-350: eigene Triebwerke behalten (Luis: sahen besser aus) */
  // L-350: alles Bisherige (eigener Rumpf, Flügel, Leitwerk, Triebwerke) durch die FlightGear-Aussenhaut ersetzen – Cockpitwände und Kabinenfenster bleiben
  if(C.fg){const keep=new Set([...(parts.fgKeep||[]),...(parts.fgEng||[])]);delete parts.fgEng;for(const c of [...body.children])if(!keep.has(c))body.remove(c);delete parts.fgKeep;fgModel(fgData(C.fg===1?'a350':C.fg),body,parts,fus.material,FS,PT.cfg.base);if(C.fgWl){
    /* Sharklet (das FG-Modell hat nur die alten Wingtip-Fences). 15.25 (28p): Ansatz aus dem echten Flügelschnitt (vorher 0,6 m daneben); Spannweite bleibt 35,8 m */
    const x0=C.fgWl.x,wo=C.fgWl.o||{},WP=fgWingProf(fgData(C.fg),x0-0.03),c=WP.zB-WP.zA,hm=WP.at(WP.zA+c*0.3),t=(hm[1]-hm[0])/c*1.05,o={h:2.43,cant:11,rb:1.22,sw:36,c0:c,c1:c*(wo.k1||0.38),t0:t,t1:0.085,tp:0.9,le:0.7,...wo},g=wingletGeo({x:x0,y:(hm[0]+hm[1])/2-0.016*t*c,z:WP.zA},o);
    for(const gg of [g,mirror(g)]){const m=new THREE.Mesh(gg,wlm);m.castShadow=true;body.add(m);}}if(C.fgWin&&!REIHEN[C.fg])fgWindows(body,parts,win,L,PRF,fgData(C.fg),'fw'+C.fg);if(!/^(b748|a380|a339|a343|a346|b777|b789)/.test(C.fg))hautNormalen(parts.fgSkinG||[],R);if(!AI)kabFenster(body,parts,'kf'+P.id,{r:R,tief:R*1.75,haut:parts.fgSkinG});delete parts.fgSkinG;}else if(!AI)kabFenster(body,parts,'kf'+P.id,{r:R,tief:R*1.75});/* 17.1: js/kabfenster.js */
  const gearTop=-R*sy*0.72,botY0=(z,x)=>{const t=(z+L/2)/L,r=lerpProf(PRF,t,'r'),yc=yOff(PRF,t),h=r*lerpProf(PRF,t,'sy');return yc-h*Math.sqrt(Math.max(0.05,1-Math.pow(Math.min(0.98,Math.abs(x||0)/r),2)));};
  // echte Rumpfunterseite (inkl. Bauchverkleidung) per Strahl von unten – die Profilformel liegt dort bis 0,3 m zu hoch
  const skinM=[];body.updateMatrixWorld(true);body.traverse(o=>{if(o.isMesh&&o.geometry&&!o.isInstancedMesh)skinM.push(o);});const BYC=new Map();
  // 15.25 (28m): tiefster Punkt der Haut über (x,z) aus einem Raster der nach unten zeigenden Dreiecke – vorher ein Strahl durch alle Netze je Punkt (6 s beim Laden)
  let LG=null,LT=null;const LC=0.4,lowY=(x,z)=>{if(!LG){LG=new Map();let nT=0,iT=0;for(const o of skinM)if(o.layers.mask&1)nT+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;LT=new Float32Array(Math.ceil(nT)*9);/* 17.29: ein Feld statt je Dreieck eines */const iv=new THREE.Matrix4().copy(body.matrixWorld).invert(),mm=new THREE.Matrix4(),e=new Float64Array(9),v=new THREE.Vector3();
      for(const o of skinM){if(!(o.layers.mask&1))continue;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count,mt=Array.isArray(o.material)?o.material[0]:o.material,ds=mt&&mt.side===THREE.DoubleSide,bs=mt&&mt.side===THREE.BackSide;mm.multiplyMatrices(iv,o.matrixWorld);const fl=(mm.determinant()<0)!==!!bs;
        for(let t=0;t<n;t+=3){for(let k=0;k<3;k++){v.fromBufferAttribute(P,I?I.getX(t+k):t+k).applyMatrix4(mm);e[k*3]=v.x;e[k*3+1]=v.y;e[k*3+2]=v.z;}
          const ar=(e[6]-e[0])*(e[5]-e[2])-(e[3]-e[0])*(e[8]-e[2]);if(Math.abs(ar)<1e-9||!ds&&(ar<0)===fl)continue;/* ar < 0: Normale zeigt nach unten */
          const T=iT++;LT.set(e,T*9);const i0=Math.floor(Math.min(e[0],e[3],e[6])/LC),i1=Math.floor(Math.max(e[0],e[3],e[6])/LC),j0=Math.floor(Math.min(e[2],e[5],e[8])/LC),j1=Math.floor(Math.max(e[2],e[5],e[8])/LC);
          for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i*4096+j;let l=LG.get(k);if(!l)LG.set(k,l=[]);l.push(T);}}}}
    let lo=1e9;const GL=LG.get(Math.floor(x/LC)*4096+Math.floor(z/LC));if(GL)for(let q=0;q<GL.length;q++){const o=GL[q]*9,T=LT,d=(T[o+5]-T[o+8])*(T[o]-T[o+6])+(T[o+6]-T[o+3])*(T[o+2]-T[o+8]),a=((T[o+5]-T[o+8])*(x-T[o+6])+(T[o+6]-T[o+3])*(z-T[o+8]))/d,b=((T[o+8]-T[o+2])*(x-T[o+6])+(T[o]-T[o+6])*(z-T[o+8]))/d,c=1-a-b;if(a<-1e-6||b<-1e-6||c<-1e-6)continue;lo=Math.min(lo,a*T[o+1]+b*T[o+4]+c*T[o+7]);}
    return lo;};
  const botY=(z,x)=>{const k=z.toFixed(2)+'_'+(x||0).toFixed(2);if(BYC.has(k))return BYC.get(k);const yb=botY0(z,x);
    const lo=lowY(x||0,z);let y=yb;if(lo<1e8&&Math.abs(lo-yb)<R*0.4)y=lo;BYC.set(k,y);return y;};
  // Hauptfahrwerk: Federbein mit Zylinder + Chromkolben, Seitenstrebe, Drehgestell (2/3 Achsen) oder Einzelachse; Airbus-Hauptfahrwerk klappt nach innen in den Rumpf,
  // Zentrum-/Rumpffahrwerk (A340, 747, A380) nach vorn. Schachtklappen öffnen nur während des Ein-/Ausfahrens.
  parts.mdoors=[];
  // Schacht: Ausschnitt in der Haut (Shader, siehe fgSkinMat) + Kasten mit Spanten dahinter; nur sichtbar, solange die Klappen offen sind
  const big0=R>2.5,wellU=parts.wellU;delete parts.wellU;let nWell=0;
  const addWell=(x0,x1,z0,z1,dep)=>{gearMats();const m=wellBox(body,x0,x1,z0,z1,botY,dep,M.wellIn);m.visible=false;(parts.mwells||(parts.mwells=[])).push({m,open:false,u:wellU&&nWell<6?wellU[nWell]:null,r:[x0,x1,z0,z1]});nWell++;};
  const TR=TIRES[P.id],fgD=C.fg?fgData(C.fg===1?'a350':C.fg):null,FGG2=fgD&&FGKL[fgD.id];if(FGG2)fgGearBuild(fgD,body,parts,P,TR,botY);
  if(!FGG2)for(const Mg of C.main){const ctr=Mg.x<R*0.8,wr=TR?TR.m[0]/2:R*0.24,ww=TR?TR.m[1]:wr*(R>2.5?0.78:0.66),fwd=!!Mg.center||Mg.x<R*0.8,big=R>2.5,tw=TR?((ctr&&TR.cdual)||TR.dual)/2:big?wr*1.02:wr*0.74,rr=TR?TR.m[2]:0.64,spB=TR?((ctr&&TR.cbog)||TR.bog):0;
    // Seitlich einfahrendes Hauptfahrwerk (Airbus/Boeing): Drehpunkt so bestimmen, dass das Rad ausgefahren auf dem Boden steht und eingefahren
    // flach im Radschacht im Rumpfbauch liegt (nicht im Flügel). Geometrie: |Drehpunkt−Achse| gleich in beiden Lagen.
    let yP=gearTop,len=P.gearH+gearTop-wr,amx=Math.PI/2,xs=Mg.x-len,tele=0;
    if(!fwd){const yG0=-P.gearH+wr,xsT=Math.max(tw+ww*0.7,R*(big?0.42:0.5)),dx=Mg.x-xsT,ySt=botY(Mg.z,xsT)+tw+ww*0.5+(big?0.2:0.14);/* 15.24: Räder liegen ganz über den geschlossenen Klappen */// A320-Familie: Räder liegen sichtbar im offenen Bauchschacht (Radflanke bündig)
      // Drehpunkt im Flügel (Mittelebene), nicht darüber; Länge folgt aus der Bodenhöhe, Endlage aus der Länge
      const yIdeal=(yG0*yG0-ySt*ySt-dx*dx)/(2*(yG0-ySt));yP=Math.max(gearTop-R*0.1,Math.min(yIdeal,yW(Mg.x)));len=yP-yG0;
      // Endlage fest unter dem Rumpfbauch (nicht am Flügelansatz); fehlende/überschüssige Länge gleicht der Kolben beim Einfahren aus
      const dv=yP-ySt;xs=xsT;const Ls=Math.hypot(Mg.x-xs,dv);tele=Ls-len;amx=Math.atan2(Mg.x-xs,dv);}
    for(const sg of (Mg.center?[0]:[1,-1])){const g=new THREE.Group();g.position.set(sg*Mg.x,yP,Mg.z);body.add(g);
      const ra=wr*(big?0.3:0.27);
      const lg=gearLeg(g,{len,ra,wr,ww,ax:Mg.ax,tw,sp:spB||wr*(Mg.ax===3?2.45:2.85),rr,tl:-1,cyl:0.55,brace:fwd?[0,0.15,len*0.5]:[-sg*Math.min(len*0.55,Mg.x*0.8),0.2,0]},parts);
      // A320-Familie: Endlage numerisch nachführen (Schwenkwinkel + Kolbenweg), bis das untere Rad bündig im Bauch liegt (Radflanke 4 cm unter der Haut)
      if(sg&&!fwd&&!big){const _v=new THREE.Vector3(),dr=-sg,tx=sg*xs,ty=botY(Mg.z,xs)+ww*0.5+0.14;
        const pose=(a,t)=>{g.rotation.z=a*dr;lg.lo.position.y=-t;g.updateMatrixWorld(true);let lo=null;for(const w of lg.ws){w.getWorldPosition(_v);body.worldToLocal(_v);if(!lo||_v.y<lo[1])lo=[_v.x,_v.y];}return lo;};
        // zuerst Bein so verschieben, dass das ausgefahrene Rad genau auf Bodenhöhe steht (sonst verschiebt die Nachkorrektur unten die Endlage)
        {pose(0,0);const bx=new THREE.Box3(),bb=new THREE.Box3();for(const w of lg.ws){bx.setFromObject(w,true);bb.union(bx);}const mn=new THREE.Vector3(bb.min.x,bb.min.y,bb.min.z);body.worldToLocal(mn);const d0=-P.gearH-mn.y;if(Math.abs(d0)<1.5)g.position.y+=d0;}
        let a=amx,t=tele;for(let it=0;it<6;it++){const p0=pose(a,t),pa=pose(a+0.01,t),pt=pose(a,t+0.01),ex=tx-p0[0],ey=ty-p0[1];if(Math.hypot(ex,ey)<0.01)break;
          const j11=(pa[0]-p0[0])/0.01,j12=(pt[0]-p0[0])/0.01,j21=(pa[1]-p0[1])/0.01,j22=(pt[1]-p0[1])/0.01,det=j11*j22-j12*j21;if(Math.abs(det)<1e-6)break;
          a+=Math.max(-0.3,Math.min(0.3,(j22*ex-j12*ey)/det));t+=Math.max(-0.5,Math.min(0.5,(-j21*ex+j11*ey)/det));}
        amx=a;tele=t;g.rotation.z=0;lg.lo.position.y=0;g.updateMatrixWorld(true);}
      // 15.22 (28j): Beinklappe nach den Fotos (l350/6, l340/6, l380/6, b748/6): oben bündig an der Flügelunterseite und breit, nach unten schräg schmaler, endet über den Rädern; leicht gewölbt
      if(sg&&!fwd){const dx=ra*(big?2.5:2.1)+(Mg.ax>1?0.12:0.05),WP=fgWingProf(fgData(C.fg===1?'a350':C.fg),Mg.x+dx).at(Mg.z),yT=(WP?WP[0]:yP)+0.06-g.position.y,yB=-len+wr*(Mg.ax>1?1.28:1.02),dw=Mg.ax>1?(TR?TR.bog:wr*2.85)+wr*1.0:wr*1.75,DM=doorMat();
        const d=legDoor(dw,yT,yB,sg,Mg.ax>1,DM,M.gearPaint);d.position.set(sg*dx,0,0);g.add(d);
        {const xm=Math.max(Mg.x-Math.abs(yT-yB)*0.5,0.5),wq=fgWingProf(fgData(C.fg===1?'a350':C.fg),xm).at(Mg.z),yl=xm<R*0.9||!wq?botY(Mg.z,xm):Math.max(wq[0],botY0(Mg.z,xm));(parts.legDoors||(parts.legDoors=[])).push({d,sg,dx,dr:Math.max(ra*1.35,g.position.y-yl-0.03),tilt:Math.PI/2,gi:parts.gear.length});}
        for(const k of [-0.28,0.22]){const y=(yT+yB)/2+k*(yT-yB);strut(g,new THREE.Vector3(0,y-ra*0.3,0),new THREE.Vector3(sg*dx,y,0),0.035,M.gearDark);}}
      parts.gear.push({g,axis:fwd?'x':'z',dir:fwd?1:-(sg||1),lo:lg.lo,bg:lg.bg,amax:fwd?Math.PI/2+Math.asin(Math.min(0.4,Math.max(0,(botY(Mg.z-len,Mg.x+tw+ww*0.5)+wr+0.12-yP)/len))):amx,tele,oleo:wr*0.45});// +: Bein schwenkt nach innen zum Rumpf
      // Schachtklappen am Bauch
      const zL=Mg.ax>1?wr*2.85*(Mg.ax-1)+wr*2.4:wr*2.6;
      if(fwd){const half=tw+ww/2+0.12;for(const sd of [1,-1]){const x0=sg*Mg.x+sd*half,hg=bellyDoor(body,x0,Mg.z-len*0.5,half,len+zL*0.6,-sd,botY,doorMat(),M.doorIn);hg.visible=false;parts.mdoors.push({g:hg,ax:'z',a:sd*1.5});}const zc=Mg.z-len*0.5,lW=(len+zL*0.6)*0.49;addWell(sg*Mg.x-half,sg*Mg.x+half,zc-lW,zc+lW,1.1);}
      else{const w0=wr+0.12,xi=Math.max(0.12,xs-w0),xo=xs+w0,hg=bellyDoor(body,sg*xi,Mg.z,xo-xi,zL,sg,botY,doorMat(),M.doorIn);hg.visible=false;parts.mdoors.push({g:hg,ax:'z',a:-sg*1.2});/* leicht nach aussen gespreizt statt senkrecht (sah aus wie eine Kiste) */
        // dunkler Fahrwerksschacht im Bauch (A320: Radschacht ohne Klappe, immer offen bei ausgefahrenem Fahrwerk)
        addWell(Math.min(sg*xi,sg*xo),Math.max(sg*xi,sg*xo),Mg.z-zL*0.49,Mg.z+zL*0.49,big?1.25:0.8);}}}
  // Bugfahrwerk: zwei Räder, lenkbar, klappt nach vorn; vordere Klappen nur beim Ein-/Ausfahren offen, hintere Klappen hängen am Bein
  if(FGG2){const N=parts.fg.legs.find(l=>l.nose);const lm=new THREE.MeshStandardMaterial({color:0xf4f6f8,emissive:0xfff4dd,emissiveIntensity:0,roughness:0.2,metalness:0.3});(parts.taxi||(parts.taxi=[])).push({material:lm});const ra=TR.n[0]*0.15;
    // 15.34: Scheinwerfer mit Gehäuse an einem Querträger am Federbein (vorher schwebten zwei weisse Scheiben daneben)
    {const y=-(P.gearH+N.c.y)*0.42,ho=(g,x,z)=>{const m=new THREE.Mesh(g,M.gearPaint);m.position.set(x,y,z);m.castShadow=true;N.g.add(m);};ho(new THREE.BoxGeometry(ra*3.2,ra*0.3,ra*0.3),0,-ra*1.15);ho(new THREE.BoxGeometry(ra*0.7,ra*0.5,ra*1.3),0,-ra*0.6);
     for(const x of [-ra*1.35,ra*1.35]){ho(new THREE.CylinderGeometry(ra*0.62,ra*0.4,ra*0.7,16).rotateX(-Math.PI/2),x,-ra*1.45);const lp=new THREE.Mesh(new THREE.CircleGeometry(ra*0.52,18).rotateY(Math.PI),lm);lp.position.set(x,y,-ra*1.81);N.g.add(lp);}}
    {const zc=N.c.z+R*1.9;parts.gcam={p:new THREE.Vector3(0,botY(zc,0)-0.42,zc)/* 17.39: die Nahgrenze der Kamera schnitt den Bauch auf */,t:new THREE.Vector3(0,-P.gearH*0.85,N.c.z-R*1.2)};}}
  else {const wr=TR?TR.n[0]/2:R*0.17,len=P.gearH+gearTop+0.2-wr,ww=TR?TR.n[1]:wr*0.72,ra=wr*0.3,rr=TR?TR.n[2]:0.64;const g=new THREE.Group();g.position.set(0,gearTop-0.2,C.ng);body.add(g);
    const lg=gearLeg(g,{len,ra,wr,ww,rr,ax:1,tw:TR?TR.nd/2:wr*0.62,tl:1,cyl:0.5,steer:1,brace:[0,0.1,-len*0.55]},parts);
    // Endlage im Schacht: Bein schwenkt so weit über 90° hinaus, dass die Räder ganz im Rumpf liegen (Grossraumjets standen sonst 0,3–0,4 m unten heraus)
    const hw=(TR?TR.nd/2:wr*0.62)+ww/2+0.07,zW=C.ng-len,yNeed=Math.max(botY(zW,0),botY(zW,hw))+0.06,lift=yNeed-(gearTop-0.2-wr),dA=lift>0?Math.asin(Math.min(0.5,lift/len)):0;
    parts.gear.push({g,axis:'x',dir:1,lo:lg.lo,steer:lg.st,oleo:wr*0.5,amax:Math.PI/2+dA});
    // Rollscheinwerfer vorn am Bugfahrwerk (leuchtet nur bei ausgefahrenem Fahrwerk)
    {const lm=new THREE.MeshStandardMaterial({color:0xf4f6f8,emissive:0xfff4dd,emissiveIntensity:0,roughness:0.2,metalness:0.3});(parts.taxi||(parts.taxi=[])).push({material:lm});
     for(const x of [-ra*1.6,ra*1.6]){const lp=new THREE.Mesh(new THREE.CylinderGeometry(ra*0.55,ra*0.65,ra*0.6,12).rotateX(Math.PI/2),lm);lp.position.set(x,-len*0.42,-ra*1.5);g.add(lp);}}
    // Fahrwerkskamera am Rumpfbauch hinter dem Bugfahrwerk, Blick nach vorn unten aufs Bugrad (wie Airbus TACS)
    {const zc=C.ng+R*1.9;parts.gcam={p:new THREE.Vector3(0,botY(zc,0)-0.42,zc)/* 17.39: die Nahgrenze der Kamera schnitt den Bauch auf */,t:new THREE.Vector3(0,-P.gearH*0.85,C.ng-R*1.2)};}
    for(const sd of [1,-1]){const d=legDoor(wr*2.1,0.1,-len*0.36,sd,false,doorMat(),M.gearPaint);d.position.set(sd*wr*1.15,0,wr*0.9);g.add(d);}/* 15.22: hintere Bugklappen mit abgeschrägter Unterkante */
    const zF=C.ng-len-wr-0.1,zA=C.ng+0.35,zM=(zF+zA)/2,lW=zA-zF;// Schacht deckt das eingefahrene Bein mit Rädern ganz ab (vorher 0,5 m zu kurz und zu schmal)
    parts.ndoors=[];for(const sd of [1,-1]){const hg=bellyDoor(body,sd*hw,zM,hw*0.98,lW,-sd,botY,doorMat(),M.doorIn);hg.visible=false;parts.ndoors.push({g:hg,sd});}
    // Bugfahrwerksschacht: nur beim Ein-/Ausfahren offen (vordere Klappen schliessen danach wie bei Airbus), so lang wie das eingefahrene Bein
    addWell(-hw,hw,zF+0.05,zA-0.05,big0?1.15:0.8);
    const lt=new THREE.Mesh(new THREE.CylinderGeometry(wr*0.22,wr*0.18,wr*0.3,10).rotateX(Math.PI/2),M.metal);lt.position.set(0,-len*0.55,-wr*0.5);g.add(lt);}
  {const ws=[];for(const s of [0.84,0.92,0.99]){const x=W.x0+s*W.span;for(const sg of [1,-1])ws.push([sg*x,yW(x),zLE(x)+cW(x)]);}
   if(C.fg){ws.length=0;const FD=fgData(C.fg===1?'a350':C.fg);let xt=45;while(xt>8&&fgWingProf(FD,xt).zB<-1e8)xt-=0.1;for(const s of [0.82,0.89,0.96]){const x=xt*s,WP=fgWingProf(FD,x),h=WP.at(WP.zB-0.04);if(h)for(const sg of [1,-1])ws.push([sg*x,(h[0]+h[1])/2,WP.zB-0.03]);}}/* 15.25: Hinterkante aus dem FG-Flügel, vorher schwebten die Stäbe */
   const sx=ST,sy2=sx.y+sx.span*Math.tan(sx.dih*Math.PI/180);let hr=null;if(C.fg){const FD=fgData(C.fg===1?'a350':C.fg);for(const q of FD.parts)if(q.k==='elev'&&q.b&&q.b[3]>0){let b=q.b;if(FD.X){/* L-320neo/L-321neo: Teile sind je Länge verschoben */const g=fgGeo(q,FD,FD.X);g.computeBoundingBox();b=[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()];}if(!hr||b[3]>hr[3])hr=b;}}/* 17.26: Spitze des echten Höhenruders */if(C.fg!=='b777')for(const sg of [1,-1])ws.push(hr?[sg*hr[3]*0.975,hr[4]-0.09,hr[5]-0.12]:[sg*(sx.x0+sx.span*0.97),sy2,sx.z+sx.sweep+sx.tip]);wicks(body,ws);}
  const yTopP=z=>{const t=(z+L/2)/L;return yOff(PRF,t)+lerpProf(PRF,t,'r')*lerpProf(PRF,t,'syT');},yBotP=z=>{const t=(z+L/2)/L;return yOff(PRF,t)-lerpProf(PRF,t,'r')*lerpProf(PRF,t,'sy');};
  // Antennen als gepfeilte Klingen in Rumpffarbe (vorher schwarze Quader – wirkten wie schwebende Balken)
  const blade=(h,c,dn)=>{const sh=new THREE.Shape();sh.moveTo(-c*0.5,0);sh.lineTo(c*0.5,0);sh.lineTo(c*0.5+h*0.55,h*0.92);sh.lineTo(c*0.05+h*0.55,h);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.035,bevelEnabled:false,curveSegments:1});g.translate(0,0,-0.0175);g.rotateY(-Math.PI/2);if(dn)g.scale(1,-1,1);return g;};
  if(!M.antM)M.antM=new THREE.MeshStandardMaterial({color:0xcfd4da,roughness:0.5,metalness:0.2});
  for(const z of [-L*0.2,L*0.1]){const a=new THREE.Mesh(blade(0.42,0.32),M.antM);a.position.set(0,yTopP(z)-0.02,z);body.add(a);}
  {const tP=C.nose*0.3,zP=tP*L-L/2,rP=lerpProf(PRF,tP,'r'),yP=yOff(PRF,tP),FD=C.fg?fgData(C.fg===1?'a350':C.fg):null;
   if(FD){/* 17.26: Staurohre auf der echten Haut (vorher schwebten sie daneben); Modelle mit eigenen Fühlern brauchen keine */if(!FD.parts.some(q=>q.k==='grey'&&/sensor|pilot_tube|pitot/i.test(q.n)))for(const dy of [0,-0.34]){const y=yP-0.1*R+dy,x=fgHautX(FD,y,zP);if(x)for(const sg of [1,-1]){const st=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.022,0.09),M.metal),ro=new THREE.Mesh(new THREE.CylinderGeometry(0.013,0.021,0.3,8).rotateX(-Math.PI/2),M.metal);st.position.set(sg*(x+0.05),y,zP);ro.position.set(sg*(x+0.125),y,zP-0.08);body.add(st,ro);}}}
   else for(const sg of [1,-1]){const pt=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.04,0.45,6),M.metal);pt.rotation.z=sg*Math.PI/2;pt.rotation.y=0.3*sg;pt.position.set(sg*(rP+0.15),yP-0.1*R,zP);body.add(pt);}
   for(const z of [-L*0.15,L*0.05,L*0.25]){const a=new THREE.Mesh(blade(0.28,0.3,1),M.antM);a.position.set(0,yBotP(z)+0.02,z);body.add(a);}
   }
  // Augenpunkt: auf Höhe der Frontscheibe (gut 40 % der Scheibenhöhe), etwa 0,9 m hinter der Scheiben-Unterkante
  {const lay=paneLayout(C,PRF,L,R,H),yb=lay.F[0][0][1],yt=lay.F[0][1][1],uB=uAtWidth(PRF,L,lay.F[0][3][0],lay.F[0][3][1],0.003,0.3);
   parts.eye=new THREE.Vector3(C.eye[0],yb+0.42*(yt-yb),Math.max(C.eye[2],uB-L/2+0.9));}
  parts.lights=navLights(body,[{p:[-lx,ly,lz+1.3],c:[1,0.05,0.05],s:1.4},{p:[lx,ly,lz+1.3],c:[0.05,1,0.2],s:1.4},{p:[0,yT,zT+0.3],c:[1,1,1],s:1.1},
    {p:[0,R*sy+0.1,L*0.05],c:[1,0.1,0.05],beacon:1,s:1.3},{p:[0,-R*sy-0.1,0],c:[1,0.1,0.05],beacon:1,s:1.3},{p:[-lx,ly,lz+1.7],c:[0,0,0],strobe:1,s:2.2},{p:[lx,ly,lz+1.7],c:[0,0,0],strobe:1,s:2.2},{p:[0,yT,zT+0.4],c:[0,0,0],strobe:1,s:1.8}]);
  if(C.fg){body.remove(parts.lights.P);const FL=C.fgL||{},wl=FL.wl||[30.7,1.77,9.15],tl=FL.tl||[0,1.25,31.95],bt=FL.bt||3.14,bb=FL.bb||[-3.9,-1];/* Lampen nach dem FlightGear-Modell: Flügelspitzen vor den Winglets, Heckkonus, Beacons oben/unter der Bauchverkleidung */
    parts.lights=navLights(body,[{p:[-wl[0],wl[1],wl[2]],c:[1,0.05,0.05],s:1.4},{p:[wl[0],wl[1],wl[2]],c:[0.05,1,0.2],s:1.4},{p:[tl[0],tl[1],tl[2]+0.3]/* 16.28: Hecklicht vor der Haut statt darin (leuchtete als Ring) */,c:[1,1,1],s:1.1},{p:[0,bt,L*0.05],c:[1,0.1,0.05],beacon:1,s:1.3},
      {p:[0,bb[0],bb[1]],c:[1,0.1,0.05],beacon:1,s:1.3},{p:[-wl[0],wl[1],wl[2]+0.4],c:[0,0,0],strobe:1,s:2.2},{p:[wl[0],wl[1],wl[2]+0.4],c:[0,0,0],strobe:1,s:2.2},{p:[tl[0],tl[1],tl[2]+0.35],c:[0,0,0],strobe:1,s:1.8}]);}
  // Landescheinwerfer in der Mitte: im Bug über dem Bugfahrwerk (leuchtet nach vorne unten, nicht auf den eigenen Rumpf)
  parts.landing=new THREE.Vector3(0,gearTop+0.35,C.ng-1.2);
  root.userData.cgShift=C.cg;body.position.z=C.cg;
}
// 17.22 (Punkt 195): Fugen von Türen, Klappen und Haube als Rillen in der Haut statt gemalter Linien (fugen.js)
const RILM=new THREE.MeshStandardMaterial({color:0x23262b,roughness:.95,envMapIntensity:.2,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
function rillen(body,m,K,L){const zc=m.position.z,sp=m.geometry.clone(),p=sp.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));const H=haut([[m.geometry,zc]]),HL=haut([[sp,zc]]);H.mitUV=HL.mitUV=true;let alt=[0,0];
  const T=fugen({H,HL,uv:(x,y,z,ym)=>{const h=x>0?H:HL,l=Math.hypot(x,y-ym)||1;h(ym,z,Math.abs(x)/l,(y-ym)/l);if(h.uv)alt=h.uv;return alt;},L:L.map(l=>{let u=9,o=-9;for(const q of l.P){const y=yOff(K.PR,K.tX(q[0]));u=Math.min(u,y);o=Math.max(o,y);}const b=(l.w||.012)*.33;return{P:l.P.map(([X,Y])=>[K.ZX(X),K.YY(Y)]),zu:l.closed!==false,s:l.side==='L'?[-1]:[1,-1],ym:(u+o)/2,b,k:b+.0045};})});sp.dispose();
  if(T.haut){T.haut.translate(0,0,-zc);const o=new THREE.Mesh(T.haut,m.material);o.position.z=zc;o.receiveShadow=true;body.add(o);}if(T.dunkel)body.add(new THREE.Mesh(T.dunkel,RILM));
  for(const l of L)if(l.griff)for(const s of l.side==='L'?[-1]:[1,-1]){/* Türgriff: Mulde und Hebel, geht mit der Türe auf */const[X,Y]=l.griff,z=K.ZX(X),y=K.YY(Y),x=H(y,z,1,0),x2=H(y+.03,z,1,0);if(x===null||x2===null)continue;const n=Math.atan2(x-x2,.03),q=new THREE.Group();for(const[b,h,t,m2,dz,dx]of[[.14,.044,.006,RILM,0,0],[.11,.02,.014,M.metal,-.004,.009]]){const e=new THREE.Mesh(new THREE.CapsuleGeometry(h/2,b-h,4,10).rotateX(Math.PI/2).scale(t/h,1,1),m2);e.position.set(s*(x+dx),y,z+dz);e.rotation.z=s*n;e.castShadow=false;q.add(e);}for(const e of[...q.children])body.add(e);}}
// ---------- Kleinflugzeug-Bausatz: alles in vermessenen Koordinaten X (ab Spinnerspitze nach hinten) und Y (Höhe), unser z = X-zo, y = Y+yo ----------
function kit(o){const {X0,X1,zo,yo}=o,ZX=X=>X-zo,YY=Y=>Y+yo,L=X1-X0,zc=ZX((X0+X1)/2),tX=X=>(X-X0)/L,V=(x,X,Y)=>new THREE.Vector3(x,YY(Y),ZX(X));
  // Rumpfzeilen [X, Oberkante, Unterkante, halbe Breite, Eckigkeit]
  const PR=o.rows.map(([X,T,B,W,se,seB,sxC])=>{const yc=(T+B)/2;return{t:tX(X),r:W,y:YY(yc),syT:(T-yc)/W,sy:(yc-B)/W,se,...(seB!=null?{seB}:{}),...(sxC!=null?{sxC}:{})};});
  // Seitenansicht (X,Y) -> Textur (t, Umfangsanteil ab oben)
  const aOf=(X,Y)=>{const t=tX(X),r=lerpProf(PR,t,'r'),yy=YY(Y)-yOff(PR,t),h=r*(yy>0?lerpProf(PR,t,'syT'):lerpProf(PR,t,'sy'));return[t,seAng(yy/h,lerpProf(PR,t,'se'),lerpProf(PR,t,'seB'))/(2*Math.PI)];};
  const K={ZX,YY,L,zc,tX,V,PR,aOf,
    ln:(pts,op)=>({pts:pts.map(([X,Y])=>aOf(X,Y)),P:pts,...op}),
    // Zierstreifen-Linie: Y(X) in der Seitenansicht
    af:yf=>t=>aOf(X0+t*L,yf(X0+t*L))[1],
    fus(body,G,LV,R,mo){const rl=!AI&&G.lines&&G.lines.length?G.lines:null;if(rl)G={...G,lines:[]};const PT=paint(G,LV),m=new THREE.Mesh(fuselageGeo(L,PR,48),paintMat({map:livery(L,R,PT.cfg),roughness:0.3,metalness:0.08,...(mo||{})}));m.position.z=zc;m.castShadow=true;body.add(m);K._fus={m,PT,R};if(rl)rillen(body,m,K,rl);return PT;},
    // Scheiben als Polygone der Seitenansicht (X,Y)
    glass(body,S,Xa,Xb,yg,key,op){const C={panes:{F:op&&op.F?op.F.map(q=>q.map(([x,Y])=>[x,YY(Y)])):[],fX:op&&op.fX!=null?op.fX-X0:null,post:op&&op.post?[op.post[0],op.post[1]-X0]:null,S:S.map(P=>{const q=op&&op.inset?polyInset(P.p||P,op.inset):P.p||P,m=q.map(([X,Y])=>[X-X0,YY(Y)]);return P.side?{p:m,side:P.side}:m;}),ta:tX(Xa),tb:tX(Xb),rc:op&&op.rc||0.035,di:op&&op.di,yg:[YY(yg[0]),YY(yg[1])],pa:op&&op.pa||118,nt:op&&op.nt||120}};
      const offen=!AI&&op&&op.innen&&K._fus;if(offen)C.offen=1;const g=cockpitGlass(L,PR,op&&op.R||0.6,C,key);g.position.z=zc;body.add(g);if(offen)K.offen(body,C,g,op,key);return g;},
    // 16.34 (Punkt 60): Haut unter den Scheiben im Shader ausschneiden, durchsichtiges Glas, dunkle Innenhaut und Innenraum
    offen(body,C,g,op,key){const F=K._fus.m,P=C.panes,rd=(Q,d)=>{const I=polyInset(Q,d+P.rc),o=[],n=I.length;let A=0;for(let i=0;i<n;i++){const a=I[i],b=I[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}const s=A>0?1:-1;for(let i=0;i<n;i++){const a=I[(i+n-1)%n],p=I[i],b=I[(i+1)%n],w0=Math.atan2(-(p[0]-a[0])*s,(p[1]-a[1])*s);let w1=Math.atan2(-(b[0]-p[0])*s,(b[1]-p[1])*s);while((w1-w0)*s<-1e-6)w1+=2*Math.PI*s;if(Math.abs(w1-w0)>Math.PI){o.push(p);continue;}for(let k=0;k<=4;k++){const w=w0+(w1-w0)*k/4;o.push([p[0]+Math.cos(w)*P.rc,p[1]+Math.sin(w)*P.rc]);}}return o;};
      const f=(Q,v)=>{let c='';for(let i=0,j=Q.length-1;i<Q.length;j=i++){const [ax,ay]=Q[i],[bx,by]=Q[j];if(Math.abs(ay-by)<1e-5)continue;c+=`if((${ay.toFixed(4)}>${v}.y)!=(${by.toFixed(4)}>${v}.y)&&${v}.x<(${v}.y-(${ay.toFixed(4)}))*(${((bx-ax)/(by-ay)).toFixed(4)})+(${ax.toFixed(4)}))in_=!in_;`;}return c;},fx=P.fX??9e3;
      const bau=dd=>{const S=P.S.map(q=>rd(q.p||q,dd)),V2=P.F.map(q=>rd(q,dd)),yy=[...S.flat(),...V2.flat()].map(q=>q[1]),xx=[...S.flat()].map(q=>q[0]);return `bool in_=false;if(vKp.y>${(Math.min(...yy)-.01).toFixed(3)}){vec2 ms=vec2(vKp.z+${(L/2).toFixed(4)},vKp.y);${S.length?`if(ms.x>${(Math.min(...xx)-.01).toFixed(3)}&&ms.x<${(Math.max(...xx)+.01).toFixed(3)}){${S.map(q=>f(q,'ms')).join('')}}`:''}${V2.length?`if(ms.x<${Math.min(fx,op.vBis??fx).toFixed(3)}){vec2 mv=vec2(abs(vKp.x),vKp.y);${V2.map(q=>f(q,'mv')).join('')}}`:''}${P.post?`if(ms.x<${P.post[1].toFixed(3)}&&abs(vKp.x)<${(P.post[0]+dd).toFixed(3)})in_=false;`:''}}`;},glH=bau(.007),glG=bau(-.008);
      const pat=(m,nr,bed,gl=glH)=>{m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vKp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKp=position;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vKp;').replace('#include <map_fragment>',gl+`if(${bed})discard;\n#include <map_fragment>`);};m.customProgramCacheKey=()=>'kit'+key+nr;return m;};
      pat(F.material,'h','in_');const in0=new THREE.MeshStandardMaterial({color:op.haut||0x55585c,roughness:.95,side:THREE.BackSide,envMapIntensity:.25}),ih=new THREE.Mesh(F.geometry,pat(in0,'i','in_'));ih.position.z=zc;ih.name='fgInner';ih.userData.innenraum=1;body.add(ih);
      const gm=pat(glas(op.deck||.58,1.25,op.farbe),'g','!in_',glG),gg=new THREE.Mesh(g.geometry,gm);gg.position.z=zc;gg.renderOrder=2;gg.name='ckGlas';body.add(gg);// Innenraum in den Rumpf einpassen: Ecken, die durch die Haut stechen würden, auf 95 % des Querschnitts zurücknehmen
      const o=op.innen(K);o.passen=p=>{const t=Math.min(.999,Math.max(.001,(p[2]-zc)/L+.5)),R_=lerpProf(PR,t,'r'),y0=yOff(PR,t),q=(ph)=>{const c=Math.cos(ph),f=seP(Math.sin(ph),c,c<0?lerpProf(PR,t,'seB'):lerpProf(PR,t,'se'));return[R_*lerpProf(PR,t,'sx')*f*Math.sin(ph)*(c>0?sxF(lerpProf(PR,t,'sxT'),c):1)*cabF(lerpProf(PR,t,'sxC'),c),R_*(c>0?lerpProf(PR,t,'syT'):lerpProf(PR,t,'sy'))*f*c];},vx=p[0],vy=p[1]-y0,w=Math.atan2(Math.abs(vx),vy);let a=0,b=Math.PI;for(let i=0;i<18;i++){const m=(a+b)/2,h=q(m);if(Math.atan2(h[0],h[1])<w)a=m;else b=m;}const h=q((a+b)/2),lh=Math.hypot(h[0],h[1])*.95-.012,l=Math.hypot(vx,vy);if(l>lh){p[0]=vx*lh/l;p[1]=y0+vy*lh/l;}};body.add(kabine(key,o));},
    // Verkleidung aus Schnitten [X, oben, unten, halbe Breite] (Radschuhe, Hutzen)
    pant(st,xc){/* 17.17: weiche Kurve durch die Schnitte statt gerader Stücke */const kn=[0];for(let i=1;i<st.length;i++)kn.push(kn[i-1]+Math.max(.004,st[i][0]-st[i-1][0]));const cr=(i,k,u)=>{const a=st[Math.max(0,i-1)],b=st[i],c=st[i+1],d=st[Math.min(st.length-1,i+2)],h=kn[i+1]-kn[i],m0=(c[k]-a[k])/((kn[i+1]-kn[Math.max(0,i-1)])||1)*h,m1=(d[k]-b[k])/((kn[Math.min(st.length-1,i+2)]-kn[i])||1)*h,l=3*Math.abs(c[k]-b[k]),f=v=>Math.max(-l,Math.min(l,v)),u2=u*u,u3=u2*u;return b[k]*(2*u3-3*u2+1)+f(m0)*(u3-2*u2+u)+c[k]*(3*u2-2*u3)+f(m1)*(u3-u2);};
      const R=[];for(let i=0;i<st.length-1;i++)for(let u=0;u<1;u+=1/4)R.push([0,1,2,3].map(k=>k?cr(i,k,u):st[i][0]+(st[i+1][0]-st[i][0])*u));R.push(st[st.length-1].slice(0,4));for(let i=1;i<R.length;i++)if(R[i][0]<=R[i-1][0])R[i][0]=R[i-1][0]+1e-4;{const a=R[0],b=R[R.length-1],m=q=>(q[1]+q[2])/2;R.unshift([a[0]-.0015,m(a),m(a),0]);R.push([b[0]+.004,m(b),m(b),0]);}
      const g=new THREE.LatheGeometry(R.slice().reverse().map(([X])=>new THREE.Vector2(1,-ZX(X))),28),p=g.attributes.position,n=R.length;
      for(let k=0;k<p.count;k++){const[X,T,B,W]=R[n-1-k%n],cx=p.getX(k),cz=p.getZ(k);p.setXYZ(k,cx*W+xc,YY((T+B)/2)+cz*(T-B)/2,ZX(X));}
      g.computeVertexNormals();return g;},
    // Stromlinien-Strebe von a nach b (Sehne in Flugrichtung)
    strutA(parent,a,b,ch,th,mat){const d=b.clone().sub(a),len=d.length(),yA=d.clone().normalize(),zA=new THREE.Vector3(0,0,1).addScaledVector(yA,-yA.z).normalize(),xA=new THREE.Vector3().crossVectors(yA,zA);
      const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,len,14),mat||M.white);m.geometry.scale(th/2,1,ch/2);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA,yA,zA));m.position.copy(a).add(b).multiplyScalar(0.5);m.castShadow=true;parent.add(m);return m;},
    // Seitenflosse aus waagrechten Schnitten [Y, Vorderkante, Dicke], hinten bis zur Ruderachse hX(Y)
    fin(body,spec,secs,hX){
      // Leitwerksfarbe in den Rumpf (wie bei den Jets): Vorderkante = verlängerte Flossen-Vorderkante ab der Rumpfoberkante
      if(FINFLOW&&K._fus&&K._fus.PT.cfg.flowOn&&spec&&spec[0]!=='cross'){const top=X=>{const t=tX(X);return yOff(PR,t)+lerpProf(PR,t,'r')*lerpProf(PR,t,'syT')-yo;},S2=[...secs].sort((a,b)=>a[0]-b[0]),tp=S2[S2.length-1],hT=tp[0]-top(tp[1]),rt=S2.find(q=>q[0]>=top(q[1])+0.2*hT)||S2[0];
        if(tp[0]>rt[0]){const sl=Math.min(1.0,Math.max(0.3,(tp[1]-rt[1])/(tp[0]-rt[0]))),X0f=rt[1]-sl*Math.max(0,rt[0]-top(rt[1])),tq=tX(X0f),F=K._fus,cfg=F.PT.cfg;cfg.finFlow={zLE:tq*L-L/2,slope:sl,rv:lerpProf(PR,tq,'r')*lerpProf(PR,tq,'syT')*1.6,phMax:Math.PI,acc:Math.max(0.06,L*0.008),c1:spec[1],c2:spec[2]};
          // Kennung vor die Farbkante schieben (Kante auf Höhe der Schrift), sonst weiss auf Farbe
          for(const tx of cfg.text||[]){const FF=cfg.finFlow,ze=(FF.zLE-FF.slope*FF.rv*(1-Math.cos(2*Math.PI*tx.a))+L/2)/L,hw=(tx.str||'').length*tx.size*0.33/L;
            if(tx.x+hw>ze-0.015){const nx=ze-0.02-hw;if(nx>0.45)tx.x=nx;else tx.col=onCol('#ffffff',spec[1]);}}
          F.m.material.map=livery(L,F.R,cfg);F.m.material.needsUpdate=true;}}
      const g=loft(secs.map(([Y,le,th])=>{const c=hX(Y)-le;return{x:YY(Y),y:0,z:ZX(le),c,t:th/c,cf:1};}),AFS);g.rotateZ(Math.PI/2);finUV(g);const m=new THREE.Mesh(g,finMats(spec));m.castShadow=true;body.add(m);K._fin=[m,spec];return m;},
    // Seitenruder: Drehachse A->B ([Y,X]), Form aus waagrechten Schnitten [Y, vorne, Hinterkante]
    rudder(body,mat,A,B,rs,th){const r=surface(V(0,A[1],A[0]),V(0,B[1],B[0]),0.5,0.5,0.07,mat,body),h=r.parent;h.updateMatrix();
      let g=loft(rs.map(([Y,f,te])=>({x:YY(Y),y:0,z:ZX(f),c:te-f,t:Math.min(0.5,(th||0.07)/(te-f)),cf:1})),WEDGE);g.rotateZ(Math.PI/2);
      // «Facetten»: Mosaik läuft über das Ruder weiter (gemeinsame Abwicklung von Flosse und Ruder)
      if(K._fin&&K._fin[1]&&K._fin[1][0]==='facets'){const f=K._fin[0],u=new THREE.Box3().setFromBufferAttribute(f.geometry.attributes.position).union(new THREE.Box3().setFromBufferAttribute(g.attributes.position)),bb=[u.min.z,u.max.z,u.min.y,u.max.y];f.geometry=fgFinUV(f.geometry,bb);g=fgFinUV(g,bb);r.material=finMats(K._fin[1]);}
      g.applyMatrix4(h.matrix.clone().invert());g.computeVertexNormals();r.geometry.dispose();r.geometry=g;r.castShadow=true;return r;}};
  return K;}
/* 15.25 (28m): ai = abgestellte Flugzeuge und Verkehr – ohne Cockpit-Innenwand (nur aus dem eigenen Cockpit sichtbar) */
let AI=false;
// ---------- 15.52: Porter P-6 und Tante Ju aus FlightGear-Netzen (PC6FG/JU52FG, tools/fg_oldtimer.py) ----------
const OLDG=new Map(),OLDT=new Map();
// 17.38 (236): Flügel des Porters auf die echte Spannweite von 15,87 m (Vorlage 16,83 m)
const pcB=x=>Math.sign(x)*(Math.abs(x)<.9?Math.abs(x):.9+(Math.abs(x)-.9)*.936);
function oldGeo(D,k,cr){const key=D.id+k;let g=OLDG.get(key);if(g)return g;const q=D.p[k],U=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint16Array(u.buffer);},v=U(q.v),t=U(q.u),I=U(q.i),pos=new Float32Array(v.length),uv=new Float32Array(t.length);
  for(let i=0;i<v.length;i++)pos[i]=q.o[i%3]+v[i]*q.s;if(D.id==='porter')for(let i=0;i<pos.length;i+=3)if(Math.abs(pos[i])>.9&&pos[i+2]<7.5)pos[i]=pcB(pos[i]);for(let i=0;i<t.length;i++)uv[i]=t[i]/65535*2-0.5;
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(I,1));g=mergeVertices(toCreasedNormals(g,cr*Math.PI/180),1e-4);OLDG.set(key,g);return g;}
// Lackierung des Porters auf die Abwicklung des Netzes (Feld 800 × 800: Seiten, Oberseite, Flügel)
function porterTex(L){const key=JSON.stringify([L.tpl,L.c1,L.c2,L.base,L.name]);let t=OLDT.get(key);if(t)return t;const nacht=L.tpl==='schwarz',base=nacht?'#141518':L.base,pal=facetPal(nacht?'nacht':L.c1,L.c2),N=2048;
  t=canvasTex(N,N,x=>{x.scale(N/800,N/800);x.fillStyle=base;x.fillRect(0,0,800,800);const r=mul32(91);
    // Facetten in einem Feld: x0…x1, vorne ausgefranst; f = +1 dunkel nach rechts
    const fac=(x0,y0,x1,y1,edge)=>{const s=15;for(let j=0,y=y0;y<y1;y+=s,j++)for(let a=x0-s;a<x1+s;a+=s)for(let k=0;k<2;k++){const o=(j%2)*s/2,P=k?[[a+o,y],[a+o+s,y],[a+o+s/2,y+s]]:[[a+o+s/2,y+s],[a+o+s*1.5,y+s],[a+o+s,y]],cx=(P[0][0]+P[1][0]+P[2][0])/3,cy=(P[0][1]+P[1][1]+P[2][1])/3,e=(cx-edge(cy))/40;if(e<0||e<1&&r()>e*0.9+0.12)continue;
        const q=Math.min(5,Math.max(0,Math.floor((cy-y0)/(y1-y0)*4+r()*2.4-0.5)));x.fillStyle=r()<0.07?pal[6]:pal[q];x.beginPath();x.moveTo(...P[0]);x.lineTo(...P[1]);x.lineTo(...P[2]);x.closePath();x.fill();x.strokeStyle=x.fillStyle;x.lineWidth=0.35;x.stroke();}};
    const wild=L.tpl!=='clean';
    for(const [y0,fy] of [[525,432],[693,599]]){if(wild){x.save();x.beginPath();x.rect(560,fy,240,y0+100-fy);x.clip();fac(560,fy,800,y0+98,y=>y>y0+20?640:665);x.restore();}
      // schwarze Blendschutzfläche vor der Scheibe und Zierlinie
      x.fillStyle=L.c2;x.fillRect(218,y0+66,330,2.6);}
    if(wild){x.save();x.beginPath();x.rect(560,280,240,84);x.clip();fac(640,280,800,362,()=>668);x.restore();x.save();x.beginPath();x.rect(560,366,240,84);x.clip();fac(640,366,800,448,()=>668);x.restore();}
    x.fillStyle='#17191c';x.fillRect(196,300,124,46);
    // Flügelspitzen
    for(const y of [0,94]){x.fillStyle=pal[2];x.fillRect(0,y,26,92);x.fillRect(774,y,26,92);x.fillStyle=L.c2;x.fillRect(29,y,4,92);x.fillRect(767,y,4,92);}
    const tx=(s,X,Y,sz,fl,col)=>{x.save();x.translate(X,Y);if(fl)x.scale(-1,1);x.font=`800 ${sz}px Inter, Arial, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(s,0,0);x.restore();};
    const nc=nacht?NACHT.sub:onCol(L.c1,base),nm=(L.name||'').trim().toUpperCase().slice(0,16);
    for(const [y0,fl] of [[525,PFLIP[0]],[693,PFLIP[1]]]){tx('HB-FPX',596,y0+48,12,fl,nacht?NACHT.sub:'#33384a');if(nm)tx(nm,452,y0+78,9,fl,nc);}
    tx('HB-FPX',200,46,30,0,nacht?NACHT.sub:'#33384a');tx('HB-FPX',600,140,30,0,nacht?NACHT.sub:'#33384a');});
  OLDT.set(key,t);return t;}
const PFLIP=[1,0];const mul32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// 16.34: Tante Ju – die Fensteröffnungen der Vorlage sind echte Löcher: Cockpit mit Glas, Rahmen und Innenraum, Kabine mit dunklem Glas, übrige Spalten mit Blech geschlossen (vorher ragten schwarze Kästen aus dem Rumpf)
let JUF=null;function juFenster(body,g,X,V){if(!JUF){const ck=[],cab=[],di=[],ra=[],bl=[],fz=[],m=V(0,5,-.1);for(const L of raender(g)){const {c,N}=schleifeN(L,V(0,c0(L),-.1));let u=0;L.forEach((a,i)=>{u+=a.distanceTo(L[(i+1)%L.length]);});if(Math.abs(c.x)>1.05||u>4||u<.3||c.z>12)continue;const NN=L.map(()=>N);
      if(c.y>.4&&c.z<3.3){ck.push(scheibe(L,NN,-.004,2));di.push(leiste(L,NN,[[-.012,-.006],[-.010,.004],[.004,.004]]));}
      else if(c.y>.15&&c.y<.75&&u<2.6){fz.push([c.x,c.y,c.z]);cab.push(scheibe(L,NN,-.010,1));di.push(leiste(L,NN,[[-.014,-.010],[-.012,.003],[.004,.003]]));ra.push(leiste(L,NN,[[.004,.002],[.006,.007],[.026,.007],[.028,.0]]));}
      else if(u<4)bl.push(scheibe(L,NN,-.002,1));}
    void m;const z=L=>L.length?mergeGeometries(L,false):null;JUF={ck:z(ck),cab:z(cab),di:z(di),ra:z(ra),bl:z(bl),fz};}
  const S=stoffe(),add=(g,m,n,o=0)=>{if(!g)return;const q=new THREE.Mesh(g,m);q.name=n;q.renderOrder=o;q.receiveShadow=true;body.add(q);};add(JUF.di,S.gummi,'ckDichtung');add(JUF.ra,X.alu,'ckRand');add(JUF.bl,X.bl||(X.bl=new THREE.MeshStandardMaterial({color:0x8d9299,roughness:.6,metalness:.4,side:THREE.DoubleSide})),'juBlech');add(JUF.cab,AI||LOWMEM?X.kab||(X.kab=glasZu()):X.kabG||(X.kabG=glas(.46)),'fensterGlas',AI||LOWMEM?0:2);add(JUF.ck,AI?X.gl:X.gk||(X.gk=glas(.58)),'ckGlas',2);if(AI)return;
  // 16.37: Kabine mit Einzelsitzen links und rechts, Fluggästen und Vorhängen an den Fenstern
  if(!LOWMEM){const R=[4.15,5.0,5.85,6.7,7.55,8.4],frei=[[1,3],[-1,1],[1,5]],S1=[];for(let i=0;i<R.length;i++)for(const s of[-1,1])S1.push([s*.50,R[i],'gast',s,i]);
    body.add(kabine('jukab',{x:.5,y:.53,z:4,w:.80,vorn:3.6,hinten:10.4,wandH:1.5,wandC:0x7c6a52,boden:-.62,sitzB:.44,c:0x6e2b28,leute:S1.filter(q=>!frei.some(f=>f[0]===q[3]&&f[1]===q[4])).map(q=>[q[0],q[1],'gast']),sitze:S1.map(q=>[q[0],q[1]]),
      extra:B=>{for(const [x,y,zz] of JUF.fz){const s=Math.sign(x);for(const e of[-.23,.23])for(let k=0;k<3;k++)B.box(.02,.40,.032,x-s*.06,y,zz+e*(1-k*.13),0xd8c9a6,k%2?.82:1);B.box(.02,.05,.54,x-s*.055,y+.19,zz,0xc9b88f);}B.box(1.5,.02,6.6,0,.98,7,0xcfc4ae,.9);}}));}
  body.add(kabine('ju52',{x:.36,y:.90,z:3.02,w:.70,vorn:2.16,brett:.66,brettZ:2.52,brettB:.60,brettV:.42,hinten:3.42,wandH:1.15,wandC:0x6a6d6a,steuer:1,leute:[[-.36,3.02,'pilot'],[.36,3.02,'pilot']],sitzB:.40,c:0x4a3527,schirme:[]}));}
const c0=L=>L.reduce((a,p)=>a+p.z,0)/L.length;
function buildOld(id,body,parts,root,L){const ju=id==='ju52',D=ju?JU52FG:PC6FG;D.id=id;const cg=ju?5.45:3.98,V=(x,X,Y)=>new THREE.Vector3(x,Y,X);
  let skin;if(ju){skin=OLDT.get('ju');if(!skin){const bi=(src,srgb)=>{const t=new THREE.Texture(),im=new Image();im.onload=()=>{if(LOWMEM){const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(im,0,0,1024,1024);t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1;};t.image=c;}else t.image=im;t.needsUpdate=true;};im.src=src;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
      // 16.37 (Punkt 72): Wellblech als Relief statt aufgemalter Streifen, blankes Dural spiegelt den Himmel
      skin=new THREE.MeshStandardMaterial({map:bi(D.tex,1),roughness:0.36,metalness:0.62,side:THREE.DoubleSide,envMapIntensity:1.15});if(!LOWMEM){skin.bumpMap=bi(D.bump);skin.bumpScale=5;}
      // Glas: die schwarzen Fensterfelder der Textur spiegeln
      OLDT.set('ju',skin);}}
  else{const k='m'+JSON.stringify(L);skin=OLDT.get(k);if(!skin){const t=porterTex(L);skin=new THREE.MeshPhysicalMaterial({map:t,roughness:0.32,metalness:0.08,clearcoat:0.8,clearcoatRoughness:0.1,side:THREE.DoubleSide,envMapIntensity:0.95});OLDT.set(k,skin);}}
  const X=OLDT.get('x')||{ex:new THREE.MeshStandardMaterial({color:0x5a4433,roughness:0.6,metalness:0.6,side:THREE.DoubleSide}),eng:new THREE.MeshStandardMaterial({color:0x34383f,roughness:0.5,metalness:0.55}),rub:new THREE.MeshStandardMaterial({color:0x1b1c1e,roughness:0.85}),gl:new THREE.MeshStandardMaterial({color:0x131415,roughness:0.06,metalness:0.12,envMapIntensity:0.95,side:THREE.DoubleSide}),alu:new THREE.MeshStandardMaterial({color:0xb4b9c0,roughness:0.38,metalness:0.55,side:THREE.DoubleSide}),in:new THREE.MeshStandardMaterial({color:0x14171b,roughness:0.9,side:THREE.DoubleSide})};OLDT.set('x',X);
  const add=(k,m,cr,p)=>{if(!D.p[k])return null;const o=new THREE.Mesh(oldGeo(D,k,cr),m);(p||body).add(o);return o;};
  {const f=skin.clone();f.side=THREE.FrontSide;f.map=skin.map;const o=add('skin',f,ju?38:32),b=new THREE.Mesh(o.geometry,skin);b.material=OLDT.get(id+'b')||(OLDT.set(id+'b',new THREE.MeshStandardMaterial({color:ju?0x9aa0a8:0x8f949b,roughness:0.7,side:THREE.BackSide})),OLDT.get(id+'b'));b.name='fgInner';b.userData.nc=1;body.add(b);}/* Rückseiten einzeln: im Cockpit ausgeblendet, sonst sieht man nur die Rumpfwand */add('metal',X.alu,40);add('ex',X.ex,50);add('eng',X.eng,35);add('rubber',X.rub,45);if(ju)juFenster(body,oldGeo(D,'skin',38),X,V);else{const g=add('glass',AI?X.gl:X.gk||(X.gk=glas(.58)),30);if(g){g.name='ckGlas';g.renderOrder=2;}
    // 16.34: Innenraum des Porters: zwei Piloten, dahinter drei Sitzreihen
    if(!AI)body.add(kabine('porter',{x:.29,y:.56,z:3.66,w:.50,vorn:3.06,brett:.33,brettZ:3.36,brettB:.46,brettV:.34,hinten:6.0,wandH:1.0,wandC:0x5a5d61,boden:-.52,steuer:0,knueppel:1,leute:[[-.29,3.66,'pilot'],[.29,3.66,'jacke']],sitze:[[-.29,3.66],[.29,3.66],[-.28,4.45],[.28,4.45],[-.28,5.2],[.28,5.2]],sitzB:.40,c:0x3c4048}));}
  // Ruder an ihrer Achse: Gruppe mit X entlang der Achse, Netz in deren Rahmen
  const hinge=(k,a,b)=>{const g=new THREE.Group(),ax=b.clone().sub(a).normalize(),z=new THREE.Vector3(0,0,1),y=new THREE.Vector3().crossVectors(z,ax).normalize();z.crossVectors(ax,y);const M4=new THREE.Matrix4().makeBasis(ax,y,z).setPosition(a);g.applyMatrix4(M4);body.add(g);const key=D.id+k+'h';let ge=OLDG.get(key);if(!ge){ge=oldGeo(D,k,40).clone().applyMatrix4(M4.clone().invert());OLDG.set(key,ge);}const m=new THREE.Mesh(ge,skin);g.add(m);return m;};
  const H=ju?{fl:[[1.603,7.55,-1.30],[6.387,7.48,-0.72]],ai:[[6.419,7.40,-0.72],[14.336,6.72,0.12]],el:[[0.27,16.79,0.86],[4.7,16.79,0.86]],ru:[[0,17.669,0.3],[0,17.669,3.2]]}:{fl:[[0.68,4.98,0.76],[pcB(4.0),4.98,0.77]],ai:[[pcB(4.0),4.93,0.86],[pcB(7.68),4.93,0.88]],el:[[0.11,10.16,0.5],[2.4,10.16,0.5]],ru:[[0,9.72,0.59],[0,9.72,2.57]]};
  const pr=(a)=>[V(a[0][0],a[0][1],a[0][2]),V(a[1][0],a[1][1],a[1][2])],mr=([a,b])=>[new THREE.Vector3(-b.x,b.y,b.z),new THREE.Vector3(-a.x,a.y,a.z)];
  const fR=hinge('flapR',...pr(H.fl)),fL=hinge('flapL',...mr(pr(H.fl)));for(const m of [fR,fL])Object.assign(m.userData,{maxRot:ju?0.7:0.66,ext:0});parts.flaps=[{R:fR,L:fL}];
  parts.ailR=hinge('ailR',...pr(H.ai));parts.ailL=hinge('ailL',...mr(pr(H.ai)));parts.elevR=hinge('elevR',...pr(H.el));parts.elevL=hinge('elevL',...mr(pr(H.el)));parts.rud=hinge('rud',...pr(H.ru));
  // Räder (fest)
  const gr=new THREE.Group();body.add(gr);if(ju){for(const sd of [1,-1])parts.wheels.push(wheel(0.54,0.44,gr,sd*2.0,-2.59,4.615,0.42));parts.wheels.push(wheel(0.285,0.17,gr,0,-0.345,17.675,0.4));}
  else{for(const sd of [1,-1])parts.wheels.push(wheel(0.37,0.27,gr,sd*1.495,-1.18,3.195,0.42));parts.wheels.push(wheel(0.17,0.13,gr,0,-0.33,10.75,0.4));
    // Schneekufen (nur auf Gletscherflügen sichtbar)
    const sk=new THREE.Group(),sm=new THREE.MeshStandardMaterial({color:0xd9dde2,roughness:0.35,metalness:0.5,side:THREE.DoubleSide});for(const [sx,z0,l,w,y] of [[1.495,3.05,2.4,0.55,-1.5],[-1.495,3.05,2.4,0.55,-1.5],[0,10.72,0.9,0.28,-0.47]]){const g=new THREE.BoxGeometry(w,0.035,l,1,1,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getZ(i)+l/2)/l;p.setY(i,p.getY(i)+(u<0.28?Math.pow((0.28-u)/0.28,2)*0.26:0));}g.computeVertexNormals();const m=new THREE.Mesh(g,sm);m.position.set(sx,y,z0);sk.add(m);
      if(sx)for(const q of [-0.12,0.12])strut(sk,new THREE.Vector3(sx+q*1.6,y,z0+0.1),new THREE.Vector3(sx+q*1.6,y+0.3,z0+0.14),0.025,M.metal);}
    sk.visible=false;gr.add(sk);parts.ski=sk;}
  parts.gear.push({g:gr,fixed:true});
  // Propeller
  if(ju)for(const [x,y,z] of [[0,0,0.12],[3.73,-0.80,2.18],[-3.73,-0.80,2.18]])parts.props.push(prop(body,x,y,z,1.45,2,M.metal,{r:0.13,f:0.16,b:0.16,p:0.7}));
  else parts.props.push(prop(body,0,0.005,0.30,1.28,4,chromSp(),{r:0.228,f:0.33,b:0.12,bp:0.02,og:1,tip:1}));if(!ju)bugPorter(body,L&&L.base);
  {/* 17.19 (139): Türen – Ju 52 links hinten, Porter zwei Cockpittüren und zwei Schiebetüren (Umriss in z, y des Rumpfs) */const haut=b=>b.children[0];
    if(ju)parts.tueren=[{s:-1,U:[[8.998,-.743],[9.905,-.743],[9.905,.682],[8.998,.682]],art:'schwenk',winkel:1.5,haut}];
    else parts.tueren=[-1,1].flatMap(s=>[{s,U:[[3.27,-.42],[3.80,-.42],[3.80,.715],[3.60,.715],[3.27,.44]],art:'schwenk',winkel:1.2,haut,xb:.9},{s,U:[[4.0,-.42],[5.56,-.42],[5.60,-.38],[5.60,.62],[5.54,.68],[4.03,.68],[3.99,.64],[3.99,-.38]],art:'schiebe',weg:1.5,haut,xb:.9}]);}
  parts.body=body;parts.eye=ju?V(-0.36,3.05,0.93):V(-0.3,3.62,0.55);
  const w=ju?[14.45,5.6,0.36,18.85,3.0]:[8.42,4.4,1.04,10.68,0.5];
  parts.lights=navLights(body,[{p:[-w[0],w[2],w[1]],c:[1,0.05,0.05],s:0.8},{p:[w[0],w[2],w[1]],c:[0.05,1,0.2],s:0.8},{p:[0,w[4],w[3]],c:[1,1,1],s:0.7},{p:ju?[0,1.45,8]:[0,1.02,4.3],c:[1,0.1,0.05],beacon:1,s:0.7},...(ju?[]:[{p:[-w[0],w[2],w[1]+0.1],c:[0,0,0],strobe:1,s:1.2},{p:[w[0],w[2],w[1]+0.1],c:[0,0,0],strobe:1,s:1.2}])]);
  parts.landing=ju?V(0,1.2,-0.8):V(6.7,4.2,0.85);root.userData.cgShift=-cg;body.position.z=-cg;}
export function buildModel(id,opts={}){AI=!!opts.ai;
  mats();const P=PLANES[id];const root=new THREE.Group(),body=new THREE.Group();root.add(body);LV=livSpec(id,opts.livery);let PT=null;
  const parts={props:[],fans:[],gear:[],wheels:[]};
  if(id==='porter'||id==='ju52')buildOld(id,body,parts,root,LV);
  if(id==='alpina'){
    // Cessna-172-Vorbild, 1:1 nach dem vermessenen FlightGear-c172p (geprüft gegen Dreiseitenriss/Typenblatt: Länge 8,24 m, Spannweite 11,0 m, Höhe 2,36 m).
    // Rumpf: [X, Oberkante, Unterkante, halbe Breite, Eckigkeit] – kastenförmige Kabine (flache Seiten, flaches Dach), rundere Haube und Heckkonus
    const RW=[[0.40,0.055,-0.20,0.15,0.9],[0.415,0.075,-0.25,0.25,0.85],[0.44,0.088,-0.31,0.31,0.8],[0.48,0.097,-0.42,0.365,0.78],[0.53,0.106,-0.53,0.415,0.76],[0.6,0.12,-0.585,0.452,0.74],
      [0.7,0.136,-0.625,0.484,0.72],[0.8,0.152,-0.655,0.505,0.7],[0.95,0.178,-0.716,0.516,0.68],[1.1,0.182,-0.756,0.524,0.66],[1.3,0.183,-0.772,0.53,0.64],[1.45,0.187,-0.779,0.533,0.62],
      [1.55,0.225,-0.788,0.535,0.61],[1.7,0.352,-0.798,0.535,0.6],[1.85,0.442,-0.816,0.535,0.6],[2.0,0.51,-0.833,0.536,0.6],[2.15,0.538,-0.838,0.536,0.6],[2.3,0.525,-0.84,0.536,0.6],
      [2.6,0.49,-0.848,0.535,0.6],[2.9,0.445,-0.86,0.527,0.6],[3.2,0.38,-0.85,0.515,0.62],[3.35,0.33,-0.84,0.5,0.63],[3.5,0.29,-0.83,0.488,0.64],[3.65,0.262,-0.826,0.481,0.65],
      [3.8,0.208,-0.818,0.47,0.66],[3.95,0.142,-0.808,0.463,0.67],[4.1,0.064,-0.798,0.451,0.68],[4.25,0.016,-0.786,0.435,0.69],[4.4,-0.014,-0.776,0.415,0.7],[4.7,-0.048,-0.75,0.383,0.72],
      [5.0,-0.078,-0.738,0.348,0.73],[5.3,-0.108,-0.727,0.316,0.74],[5.6,-0.138,-0.71,0.284,0.75],[5.9,-0.16,-0.698,0.249,0.76],[6.2,-0.19,-0.687,0.216,0.77],[6.5,-0.228,-0.668,0.183,0.78],
      [6.8,-0.274,-0.65,0.148,0.8],[6.95,-0.29,-0.64,0.118,0.82],[7.05,-0.302,-0.632,0.075,0.85],[7.12,-0.31,-0.625,0.03,0.9]];
    const K=kit({X0:0.40,X1:7.12,zo:4.15,yo:0.02,rows:RW}),{ZX,YY,V}=K;
    // Fugen: Türen links und rechts, Gepäckklappe links, Motorhaube
    const TU=[[2.03,-0.30],[2.09,-0.38],[2.62,-0.58],[2.70,-0.68],[2.87,-0.69],[2.95,-0.6],[2.99,-0.2],[3.02,0.22],[2.96,0.29],[2.27,0.36],[2.21,0.31]];/* 17.19: untere vordere Ecke schräg wie beim Vorbild – die Strebe sitzt davor */parts.tueren=[-1,1].map(s=>({s,U:TU.map(([X,Y])=>[ZX(X),YY(Y)]),art:'schwenk',winkel:1.25,haut:b=>b.children[0]}));
    const lines=[K.ln(TU,{griff:[2.80,-0.27]}),
      K.ln([[3.56,-0.72],[3.98,-0.72],[4.03,-0.21],[3.97,-0.17],[3.64,-0.14],[3.6,-0.18]],{side:'L'}),
      K.ln([[1.47,0.27],[1.47,0.19],[1.47,-0.2],[1.5,-0.78]],{closed:false,col:'rgba(40,46,56,0.35)'}),/* 17.31: Haubenteilung auf halber Höhe – vorher lag sie auf der Haube und lief vorn zu einem V zusammen */K.ln([[0.52,-0.13],[1.46,-0.16]],{closed:false,col:'rgba(40,46,56,0.28)',w:0.008})];
    PT=K.fus(body,{R:0.53,a0:0.27,st:{a:0.283,t1:0.075,t2:0.035,da:0.03,x0:0.03,x1:0.99},tip:0.5,wb:0.2,reg:{str:'HB-KLS',a:0.293,x:0.75,size:0.26},belly:{col:'#e3e4e6',w:0.09},swT:0.42,lines,
      af:K.af(X=>-0.215-0.13*Math.max(0,Math.min(1,(X-1.2)/5.6)))},LV,0.53,{roughness:0.32});parts.body=body;
    // Scheiben (Seitenansicht des Glases): Frontscheibe, Türfenster, hintere Seitenfenster, Rundum-Heckscheibe
    K.glass(body,[[[1.96,0.007],[1.77,0.037],[1.39,0.285],[1.55,0.52],[2.05,0.74],[2.37,0.645],[2.225,0.492],[2.045,0.062],[2.01,0.017]],/* 16.34: Ecken auf der Mittellinie über den Umriss hinaus verlängert – sonst liegt oben ein schwarzer Streifen */
        [[2.92,-0.105],[2.18,-0.04],[2.14,0.01],[2.21,0.3],[2.27,0.322],[2.96,0.245],[2.975,0.0]],
        [[3.29,-0.133],[3.07,-0.113],[3.035,-0.078],[3.025,-0.008],[3.07,0.217],[3.58,0.177],[3.655,0.132],[3.775,-0.018],[3.765,-0.078],[3.69,-0.113]],
        [[3.92,-0.063],[3.835,0.012],[3.62,0.375],[3.98,0.32],[4.27,0.137],[4.12,-0.013]]],1.45,4.25,[-0.1,0.55],'cgAlpina',{R:0.53,di:.008,innen:()=>({x:.27,y:.35,z:ZX(2.42),w:.50,vorn:ZX(1.66),brett:.175,brettZ:ZX(1.96),brettB:.47,brettV:.36,hinten:ZX(3.95),wandH:.5,wandC:0x4a4c50,boden:-.60,steuer:1,leute:[[-.27,ZX(2.42),'jacke'],[.27,ZX(2.46),'pilot']],sitze:[[-.27,ZX(2.42)],[.27,ZX(2.46)],[-.26,ZX(3.28)],[.26,ZX(3.28)]],sitzB:.40,c:0x4b4e55})});
    // Haube vorne: zwei Lufteinlässe neben dem Spinner, Auspuff rechts unten
    {if(AI)einlassAlt(body,V,.222,.47,-.035,.085,.068);else einlass(body,K._fus.m,[{x:.250,y:YY(-.045),rx:.086,ry:.068,n:2.6,tief:.09,zb:-3},{x:0,y:YY(-.335),rx:.088,ry:.042,n:5,tief:.05,filter:1,zb:-3}],M.white);{const d=new THREE.Mesh(new THREE.CircleGeometry(.17,40).rotateY(Math.PI),new THREE.MeshStandardMaterial({color:0x202226,roughness:.8}));d.scale.y=.78;d.position.copy(V(0,.43,-.085));body.add(d);}/* Haubenwand hinter dem Spinner */
      const ex=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.026,0.2,10),M.metal);ex.position.copy(V(0.27,0.84,-0.7));ex.rotation.x=0.25;body.add(ex);}
    const wm=wingMat(0xf4f4f2,{smooth:1,b:1});wm.userData.nahart='fluegel';wm.userData.nahopt={T:0,z0:ZX(1.996),mt:0,rs:.41,l1:.44,l2:1.04,tk:0};
    // Flügel: innen rechteckig (Sehne 1,64 m bis 2,6 m), aussen zugespitzt (1,12 m); Anstellung wie im Original, V-Form 1°
    wing({x0:0,span:5.5,root:1.64,tip:1.12,kink:2.6/5.5,kc:1.64,zk:0.004,sweep:0.135,dih:1.0*Math.PI/180,y0:YY(0.5),z0:ZX(1.996),tr:0.12,tt:0.12,inc:10*Math.PI/180,incT:9.6*Math.PI/180,split:0.8,
      surfaces:[[0.097,2.6/5.5,'flap'],[2.6/5.5,0.99,'ail']]},wm,wm,body,parts);
    // Randbögen (leicht hängend)
    for(const sd of [1,-1]){const tip=new THREE.Mesh(new THREE.SphereGeometry(1,16,8),wm);tip.scale.set(0.07,0.045,0.53);tip.position.set(sd*5.5,YY(0.594)-0.11,ZX(2.13)+0.56);tip.rotation.x=0.17;body.add(tip);}
    // Flügelstreben (Stromlinienprofil) mit Fussverkleidung
    for(const sd of [1,-1]){K.strutA(body,V(sd*0.5,2.43,-0.6),V(sd*2.34,2.3,0.47),0.13,0.038);
      const f=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),M.white);f.scale.set(0.05,0.07,0.15);f.position.copy(V(sd*0.52,2.44,-0.6));body.add(f);}
    // Höhenleitwerk: Vorderkante 6,56 m, Spannweite 3,54 m, abgerundete Enden; Ruder 60 % der Tiefe, innen Aussparung fürs Seitenruder
    {const sp=1.72,P=[[0.05,6.56,7.3],[0.3,6.6,7.84],[0.9,6.66,7.79],[1.4,6.75,7.73],[1.6,6.79,7.65],[1.7,6.84,7.61],[1.77,6.95,7.59]].map(([z,le,te])=>[(z-0.05)/sp,le-6.56,te-le]);
      wing({x0:0.05,span:sp,root:1,tip:1,plan:P,sweep:0,dih:0,y0:YY(-0.45),z0:ZX(6.56),tr:0.1,tt:0.09,split:0.4,surfaces:[[0.25/sp,1,'elev']]},wm,wm,body,parts);}
    // Seitenleitwerk mit langer Rückenflosse; Ruder mit Ausgleichshorn oben und gerundetem Fuss, Achse (7,08|-0,55)-(7,60|1,0)
    {const hX=Y=>7.08+(Y+0.55)*0.335;K.fin(body,PT.fin,[[-0.24,4.66,0.05],[-0.02,4.75,0.05],[0.04,5.45,0.06],[0.1,6.33,0.085],[0.16,6.64,0.1],[0.8,7.32,0.05]],hX);
      parts.rud=K.rudder(body,solidMat(PT.fin[1],0.35),[-0.55,7.08],[1.0,7.6],[[-0.6,7.13,7.33],[-0.55,7.08,7.56],[-0.48,7.1,7.67],[-0.3,7.16,7.72],[0,7.26,7.81],[0.4,7.39,7.98],[0.79,7.53,8.15],[0.81,7.34,8.16],[0.97,7.5,8.22],[1.03,7.58,7.97]],0.075);}
    // Fahrwerk (fest): Federstahl-Rohrbeine, vermessene Radverkleidungen [X, oben, unten, halbe Breite], Bugfahrwerk mit Federbein
    const gr=new THREE.Group();body.add(gr);
    {const MP=[[2.335,-1.06,-1.1,0.003],[2.36,-0.99,-1.17,0.09],[2.4,-0.965,-1.195,0.115],[2.47,-0.915,-1.21,0.133],[2.6,-0.872,-1.215,0.137],[2.75,-0.868,-1.215,0.13],[2.9,-0.895,-1.205,0.112],[3.05,-0.93,-1.185,0.082],[3.2,-0.975,-1.15,0.05],[3.34,-1.02,-1.11,0.022],[3.43,-1.05,-1.08,0.003]],
        NP=[[0.745,-1.14,-1.17,0.003],[0.765,-1.06,-1.245,0.1],[0.82,-1.035,-1.265,0.133],[0.92,-0.975,-1.26,0.137],[1.04,-0.955,-1.255,0.13],[1.18,-0.965,-1.25,0.11],[1.32,-1.0,-1.23,0.085],[1.46,-1.045,-1.195,0.052],[1.58,-1.085,-1.155,0.022],[1.66,-1.105,-1.135,0.003]];
      for(const sd of [1,-1]){strut(gr,V(sd*0.38,2.92,-0.68),V(sd*1.04,2.71,-1.155),0.032,M.white);
        parts.wheels.push(wheel(0.2225,0.16,gr,sd*1.135,YY(-1.1175),ZX(2.685),0.36));/* 6.00-6 */
        const sp=new THREE.Mesh(K.pant(MP,sd*1.14),M.white);sp.castShadow=true;gr.add(sp);}
      strut(gr,V(0,1.2,-0.66),V(0,1.08,-1.0),0.038);strut(gr,V(0,1.08,-0.98),V(0,1.05,-1.12),0.026,M.metal);
      parts.wheels.push(wheel(0.18,0.127,gr,0,YY(-1.16),ZX(1.04),0.37));/* 5.00-5 */
      const np=new THREE.Mesh(K.pant(NP,0),M.white);np.castShadow=true;gr.add(np);}
    parts.gear.push({g:gr,fixed:true});
    // Propeller (McCauley, 1,91 m) mit gestrecktem Spinner, Achse leicht nach unten geneigt
    {const pp=prop(body,0,YY(0.015),ZX(0.35),0.95,2,null,{r:0.124,f:0.35,b:0.045,bp:.02,og:1});pp.g.rotation.x=-0.13;parts.props.push(pp);}
    // Kleinteile: Antennen, Staurohr, Landescheinwerfer im linken Flügel, Rundumlicht auf der Flosse
    {const bk=new THREE.MeshStandardMaterial({color:0x1a1b1d,roughness:0.6});
      for(const sd of [1,-1])strut(body,V(sd*0.31,2.9,0.47),V(sd*0.31,3.36,0.84),0.006,bk);
      strut(body,V(0,2.55,-0.84),V(0,2.58,-0.95),0.007,bk);strut(body,V(-1.52,1.93,0.43),V(-1.52,2.12,0.43),0.008,M.metal);
      const ll=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.045,0.04),new THREE.MeshStandardMaterial({color:0xe8eef4,roughness:0.08,metalness:0.6,emissive:0x222222}));ll.position.copy(V(-2.86,2.0,0.505));body.add(ll);
      const bc=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.04,0.1,10),new THREE.MeshStandardMaterial({color:0xb81818,roughness:0.3,transparent:true,opacity:0.85}));bc.position.copy(V(0,7.62,1.08));body.add(bc);}
    parts.eye=V(-0.27,2.42,0.33);
    parts.lights=navLights(body,[{p:V(-5.56,2.36,0.56).toArray(),c:[1,0.05,0.05]},{p:V(5.56,2.36,0.56).toArray(),c:[0.05,1,0.2]},{p:V(0,8.25,0.86).toArray(),c:[1,1,1]},{p:V(0,7.62,1.12).toArray(),c:[1,0.1,0.05],beacon:1,s:0.5},
      {p:V(-5.57,2.5,0.56).toArray(),c:[0,0,0],strobe:1,s:1.1},{p:V(5.57,2.5,0.56).toArray(),c:[0,0,0],strobe:1,s:1.1}]);
    parts.landing=V(-2.86,1.9,0.5);
    root.userData.cgShift=-ZX(2.48);body.position.z=-ZX(2.48);
  }
  if(id==='foehn'){
    // Avro-RJ100-Vorbild («Jumbolino», wie bei Swiss bis 2017): vermessen am FlightGear-BAe-146 (aa830), auf die echten RJ100-Masse gebracht
    // (Länge 31,0 m, Spannweite 26,3 m, Höhe 8,6 m, Rumpf 3,56 m). Werte unten in Modell-Einheiten, Faktor S
    const S=1.1224,sc=r=>[r[0]*S,r[1]*S,r[2]*S,r[3]*S,r[4],null,sC(r[0])],
      /* 16.42: Bug über der Mitte schmaler (Fotos ref/rj100 2_front, 1_seiteb): die Frontscheiben stehen dicht nebeneinander, die Seitenscheiben schräg nach hinten */
      SC=[[0,1],[.9,1],[1.35,.92],[1.8,.80],[2.05,.74],[2.35,.71],[2.8,.73],[3.05,.80],[3.2,.82],[3.45,.86],[3.7,.88],[4.1,.95],[4.5,1],[99,1]],sC=X=>{for(let i=0;i<SC.length-1;i++)if(X<=SC[i+1][0])return SC[i][1]+(SC[i+1][1]-SC[i][1])*(X-SC[i][0])/(SC[i+1][0]-SC[i][0]);return 1;};
    const RW=[[0,-2.578,-2.580,0.001,1],[0.004,-2.549,-2.609,0.03,1],[0.04,-2.482,-2.676,0.094,1],[0.12,-2.412,-2.738,0.158,1],[0.25,-2.324,-2.804,0.225,1],[0.5,-2.159,-2.904,0.35,1],[0.75,-2.014,-2.984,0.46,1],[1.0,-1.889,-3.049,0.57,1],[1.25,-1.774,-3.075,0.67,1],[1.5,-1.655,-3.099,0.77,1],
      [1.75,-1.50,-3.154,0.86,1],[2.0,-1.285,-3.194,0.945,1],[2.25,-1.065,-3.229,1.015,1],[2.5,-0.875,-3.259,1.075,1],[2.75,-0.73,-3.3,1.135,1],[3.0,-0.62,-3.33,1.19,1],[3.25,-0.53,-3.36,1.24,1],
      [3.5,-0.462,-3.39,1.29,1],[3.75,-0.404,-3.415,1.34,1],[4.0,-0.359,-3.43,1.39,1],[4.25,-0.329,-3.44,1.435,1],[4.5,-0.309,-3.447,1.47,1],[4.75,-0.294,-3.449,1.5,1],[5.0,-0.284,-3.449,1.525,1],
      [5.5,-0.279,-3.449,1.54,1],[7.0,-0.269,-3.449,1.55,1],[7.5,-0.264,-3.449,1.555,1],[8.5,-0.264,-3.449,1.56,1],[11.5,-0.264,-3.444,1.56,1],[13.0,-0.264,-3.434,1.55,1],[14.0,-0.264,-3.424,1.54,1],
      [15.0,-0.269,-3.404,1.535,1],[16.0,-0.269,-3.384,1.525,1],[16.5,-0.274,-3.359,1.51,1],[17.0,-0.279,-3.329,1.495,1],[17.5,-0.284,-3.284,1.47,1],[18.0,-0.299,-3.204,1.425,1],[18.5,-0.314,-3.119,1.375,1],
      [19.0,-0.334,-3.009,1.31,1],[19.5,-0.349,-2.899,1.24,1],[20.0,-0.369,-2.789,1.17,1],[20.5,-0.389,-2.669,1.095,1],[21.0,-0.409,-2.554,1.015,1],[21.5,-0.429,-2.434,0.935,1],[22.0,-0.454,-2.304,0.84,1],
      [22.5,-0.474,-2.179,0.745,1],[23.0,-0.494,-2.044,0.64,1],[23.5,-0.519,-1.904,0.53,1],[23.85,-0.534,-1.83,0.47,1],[24.15,-0.56,-1.78,0.42,0.95],[24.6,-0.57,-1.66,0.33,0.95],[25.0,-0.585,-1.554,0.26,0.95],
      [25.4,-0.6,-1.473,0.215,0.95],[25.53,-0.66,-1.41,0.185,0.95],[25.58,-0.78,-1.29,0.11,1],[25.6,-0.96,-1.11,0.02,1]].map(sc);// Heck stumpf (geschlossene Luftbremse)
    const K=kit({X0:0,X1:25.58*S,zo:13.2,yo:2.083,rows:RW}),{ZX,YY}=K,F=(x,X,Y)=>K.V(x*S,X*S,Y*S),fl=P=>P.map(([X,Y])=>[X*S,Y*S]);
    // Fugen: Radom, Heckkonus mit Luftbremse
    const lines=[/* 16.42: Türfugen malt doors – hier standen sie ein zweites Mal, 45 cm tiefer; Notausstiege über dem Flügel hat der Jumbolino keine */
      K.ln(fl([[23.86,-0.53],[23.86,-1.0],[23.86,-1.83]]),{closed:false,col:'rgba(40,46,56,0.45)'}),K.ln(fl([[0.95,-1.85],[1.0,-2.6],[1.05,-3.03]]),{closed:false,col:'rgba(40,46,56,0.3)'})];
    PT=K.fus(body,{bandAdj:{x:0.22,cap:0.55},R:1.78,a0:0.22,st:{a:0.3,t1:0.3,t2:0.1,da:0.03,x0:0.06,x1:0.97},tip:1.2,wb:0.6,nm:{a:K.aOf(8*S,-0.84*S)[1],x:0.266,size:0.62,max:0.13}/* 17.16 (160): zwischen Türe und Flügel wie beim Vorbild – vorher halb unter dem Flügel */,reg:{str:'HB-IXS',a:0.205,x:0.86,size:0.36},
      belly:{col:'#e3e5e8',w:0.07,x0:0.05},swT:0.42,lines,af:K.af(()=>-2.05*S),doors:[{x:4.68/25.58,t:'I',a:0.25,g:1},{x:20.45/25.58,t:'I',a:0.25,g:1}]/* 16.42: Lage aus drei Seitenfotos (Anteil der Rumpflänge 0,183 und 0,80); vorher 0,6 und 1,0 m zu weit vorn */},LV,1.78,{roughness:0.28,metalness:0.12});parts.body=body;
    // Cockpit: zweiteilige Frontscheibe mit Mittelpfosten, zwei Seitenfenster
    // 15.34: vier einzelne Scheiben mit weissen Rahmen nach ref/rj100/2_front.jpg (vorher eine schwarze Brille mit weissen Löchern)
    /* 16.42 (Punkt 103): alle drei Scheiben je Seite neu vermessen – dicht nebeneinander mit schmalen weissen Stegen, hintere Scheibe hinten rund */K.glass(body,[fl([[1.62,-1.556],[2.352,-1.512],[2.61,-1.182],[2.06,-1.195]]),fl([[2.441,-1.547],[2.994,-1.659],[3.101,-1.155],[2.83,-1.165],[2.68,-1.24]]),fl([[3.109,-1.652],[3.402,-1.623],[3.449,-1.611],[3.491,-1.586],[3.524,-1.551],[3.546,-1.507],[3.555,-1.459],[3.558,-1.345],[3.551,-1.282],[3.523,-1.225],[3.480,-1.179],[3.424,-1.149],[3.362,-1.138],[3.172,-1.135]])],1.5*S,3.85*S,[-1.75*S,-1.06*S],'cgFoehn',{R:1.78,di:.014,pa:105,post:[0.058,2.75*S],rc:0.045,deck:.66,innen:()=>({x:.47,y:.60,z:ZX(3.02*S),w:1.08,vorn:ZX(1.86*S),brett:.375,brettZ:ZX(2.38*S),brettB:.66,brettV:.30,hinten:ZX(3.95*S),wandH:1.5,wandC:0x6b7076,steuer:1,leute:[[-.47,ZX(3.02*S),'pilot'],[.47,ZX(3.02*S),'pilot']],sitzB:.44,c:0x3c4854,schirme:[-.46,0,.46]})});
    // Kabinenfenster (29 je Seite, Abstand 56 cm nach Foto); nachts beleuchtet
    {const xs=[];for(let i=0;i<29;i++)xs.push(6.35+i*.5607);
      const n0=body.children.length;cabinGlass(K.L,K.PR,{list:xs,pitch:0.56,ww:0.235,wh:0.345,y:YY(-1.47*S),dph:0.3,pw:3,fr:1.15,dk:1},'cwFoehn',parts);/* 16.34: Fensterreihe sass 1,15 m zu weit vorn, das erste Fenster lag in der Tür */for(let i=n0;i<body.children.length;i++)body.children[i].position.z+=K.zc;if(!AI)kabFenster(body,parts,'kfFoehn',{r:1.6,tief:2.9});}
    const wm=wingMat(0xeef0f2,{smooth:1});wm.userData.nahart='fluegel';wm.userData.nahopt={T:.3413,z0:ZX(9.41*S),mt:.13};/* 17.16: Blechfelder, Nieten, Tankdeckel, blanke Vorderkante (nahhaut.js) */
    // Schulterflügel: Pfeilung 15°, Anhedral 3,9°, grosse Fowler-Klappen fast über die ganze Spannweite
    {const sp=13.17,kz=sp/(11.85*S),P=[[0,9.41,13.435],[11.6,13.33,14.95],[11.75,13.5,14.94],[11.85,13.85,14.88]].map(([z,le,te])=>[z*S*kz/sp,(le-9.41)*S,(te-le)*S]);
      const WF=wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:-3.9*Math.PI/180,y0:YY(-0.33*S),z0:ZX(9.41*S),tr:0.15,tt:0.13,inc:1.5*Math.PI/180,incT:0.5*Math.PI/180,split:0.72,
        surfaces:[[0.08,0.78,'flap'],[0.78,0.96,'ail']]},wm,wm,body,parts);spoilerPlatten(WF,body,parts,{N:4,sa:.13,sb:.74,xa:.57,xb:.70,col:0xdfe2e6});}
    // Klappenschienen-Verkleidungen (drei je Seite, wie auf den Fotos von unten): spitz vorne unter dem Flügel, ragen hinter die Hinterkante
    {const an=Math.tan(3.9*Math.PI/180),cg=new THREE.LatheGeometry([[0,0.002],[0.12,0.07],[0.45,0.14],[1.05,0.16],[1.6,0.13],[2.0,0.06],[2.15,0.004]].map(([d,r])=>new THREE.Vector2(r*S,d*S)),12).rotateX(Math.PI/2);
      for(const sd of [1,-1])for(const lat of [2.55,5.0,7.55]){const f=lat/11.6,le=9.41+(13.33-9.41)*f,te=13.435+(14.95-13.435)*f,c=te-le,X0=le+c*0.52,Yw=-0.33-lat*an-0.075*c;
        const m=new THREE.Mesh(cg,wm);m.position.copy(F(sd*lat,X0,Yw));m.scale.set(1,1,(c*0.48+0.55)/2.15);m.castShadow=true;body.add(m);}}
    // Flügel-Rumpf-Verkleidung auf dem Rumpfrücken, Fahrwerksbeulen unten seitlich
    let kf;{const fa=new THREE.Mesh(K.pant([[8.3,-0.28,-0.6,0.003],[8.8,-0.17,-0.9,0.6],[9.6,-0.06,-1.0,1.0],[10.5,0.0,-1.0,1.15],[12.5,0.0,-1.0,1.15],[13.6,-0.08,-1.0,1.05],[14.6,-0.2,-0.9,0.7],[15.7,-0.27,-0.6,0.003]].map(sc),0),wm);fa.castShadow=true;body.add(fa);
      kf=new THREE.Mesh(K.pant([[10.6,-3.2,-3.36,0.003],[11.2,-2.4,-3.48,0.95],[11.7,-2.17,-3.495,1.09],[13.2,-2.17,-3.495,1.09],[14.2,-2.4,-3.44,0.96],[14.7,-3.0,-3.3,0.003]].map(sc),0),M.white);kf.castShadow=true;body.add(kf);}
    // Vier Mantelstromtriebwerke (LF507) an langen Pylonen unter dem Flügel
    {const nac=(xl,X0n,Yc)=>{const g=new THREE.Group();g.position.copy(F(xl,X0n,Yc));body.add(g);
        // 16.28: Lippe, Kanal, 40 einzelne Schaufeln und Spinner wie bei den grossen Jets (js/triebwerk.js), Fan weit hinten (Fotos ref/rj100)
        const LE={r:0.679*S,len:1.64*S},NP=unterLippe([[0,0.55],[0.05,0.6],[0.28,0.65],[0.57,0.679],[1.41,0.679],[1.62,0.64],[1.64,0.6]].map(([d,r])=>({t:d/1.64,r:r*S})),LE.r,LE.len,'lf');
        const cw=new THREE.Mesh(new THREE.LatheGeometry(NP.map(q=>new THREE.Vector2(q.r,q.t*LE.len)),40).rotateX(Math.PI/2),M.white);cw.castShadow=true;g.add(cw);
        einlauf(g,parts,{E:LE,k:'lf',x:0,cy:0,z1:0,NP});
        const core=new THREE.Mesh(new THREE.LatheGeometry([[1.55,0.52],[1.75,0.47],[2.05,0.42],[2.3,0.36]].map(([d,r])=>new THREE.Vector2(r*S,d*S)),24).rotateX(Math.PI/2),M.grey);g.add(core);
        /* 17.33 (217): Nebenstromkanal geschlossen – von hinten sah man zwischen Gondel und Kern den Himmel */
        {const inn=new THREE.MeshStandardMaterial({color:0x54585d,roughness:.6,metalness:.4,side:THREE.DoubleSide}),k=(a,b,m)=>g.add(new THREE.Mesh(new THREE.LatheGeometry(a.map(([d,r])=>new THREE.Vector2(r*S,d*S)),40).rotateX(Math.PI/2),m));k([[1.05,.63],[1.4,.64],[1.625,.597]],inn);k([[1.05,.5],[1.3,.52],[1.56,.52]],inn);const ri=new THREE.Mesh(new THREE.RingGeometry(.48*S,.65*S,40),new THREE.MeshBasicMaterial({color:0x07080a,side:THREE.DoubleSide}));ri.position.z=1.06*S;g.add(ri);}
        hinten(g,{x:0,cy:0,z1:0,ra:.632*S,ri:.505*S,zf:1.16*S,rd:0,rk:1,zd:0,t:0});
        const ex=new THREE.Mesh(new THREE.CircleGeometry(0.36*S,24),M.dark);ex.position.z=2.3*S;g.add(ex);
        const pl=new THREE.Mesh(new THREE.LatheGeometry([[2.2,0.25],[2.6,0.2],[2.9,0.1],[3.05,0.01]].map(([d,r])=>new THREE.Vector2(r*S,d*S)),16).rotateX(Math.PI/2),M.hot);g.add(pl);
        return g;};
      const pyl=(P,xl)=>{const sh=new THREE.Shape(P.map(([X,Y])=>new THREE.Vector2(X*S,Y*S)));const g=new THREE.ExtrudeGeometry(sh,{depth:0.2*S,bevelEnabled:true,bevelThickness:0.04,bevelSize:0.04,bevelSegments:2,curveSegments:4});
        g.translate(0,0,-0.1*S);g.rotateY(-Math.PI/2);const m=new THREE.Mesh(g,wm);m.position.set(xl*S,YY(0),-K.ZX(0));m.position.z=ZX(0);m.castShadow=true;body.add(m);};
      // 15.8: Triebwerke 0,3 tiefer an längeren Pylonen (Frontfotos: deutlicher Spalt zwischen Flügel und Gondel)
      for(const sd of [1,-1]){nac(sd*3.761,8.49,-2.163);nac(sd*6.095,9.22,-2.271);
        pyl([[8.9,-1.55],[9.6,-1.15],[10.6,-0.62],[13.6,-0.62],[14.4,-0.78],[12.6,-1.2],[11.0,-1.55]],sd*3.761);
        pyl([[9.63,-1.66],[10.3,-1.27],[11.3,-0.78],[14.0,-0.78],[14.8,-0.93],[13.3,-1.32],[11.7,-1.66]],sd*6.095);}}
    // T-Leitwerk: Höhenleitwerk 11 m oben auf der Flosse, lange flache Rückenflosse ab dem Flügel
    {const sp=5.06*S,P=[[0,24.0,27.18],[4.8,26.33,27.59],[5.0,26.43,27.61],[5.06,26.62,27.6]].map(([z,le,te])=>[z*S/sp,(le-24.0)*S,(te-le)*S]);
      wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:0,y0:YY(3.27*S),z0:ZX(24.0*S),tr:0.095,tt:0.09,split:0.68,surfaces:[[0.06,1,'elev']]},wm,wm,body,parts);
      const hX=Y=>(Y<2.91*S?24.06*S+(Y+0.6*S)*0.5546:27.4*S+(Y-2.91*S)*0.25);
      // Rückenflosse in Rumpffarbe, die eigentliche Flosse in Leitwerksfarbe
      {const g=loft([[-0.45,11.25,0.22],[0.0,11.33,0.18]].map(([Y,le,th])=>({x:YY(Y*S),y:0,z:ZX(le*S),c:(21.2-le)*S,t:th/(21.2-le),cf:1})),AFS);g.rotateZ(Math.PI/2);const d=new THREE.Mesh(g,wm);d.castShadow=true;body.add(d);}
      K.fin(body,PT.fin,[[-0.45,20.25,0.3],[0.0,20.55,0.32],[0.25,20.94,0.33],[1.0,21.75,0.3],[2.75,23.39,0.22],[2.9,23.52,0.21],[2.92,23.53,0.21],[3.25,23.69,0.2],[3.5,23.9,0.19],[3.62,24.1,0.17]].map(([Y,le,th])=>[Y*S,le*S,th*S]),hX);
      parts.rud=K.rudder(body,solidMat(PT.fin[1],0.3),[-0.6*S,24.06*S],[2.88*S,25.99*S],[[-0.62,24.07,25.3],[-0.6,24.06,25.58],[0.2,24.5,25.92],[1.0,24.95,26.24],[1.8,25.4,26.8],[2.2,25.62,26.96],[2.86,25.98,27.22]].map(r=>r.map(v=>v*S)),0.13);}
    foehnGear(K,F,S,body,parts,P,kf);
    parts.eye=F(-0.5,2.95,-1.3);
    parts.lights=navLights(body,[{p:[-13.15,YY(-1.2*S),ZX(14.2*S)],c:[1,0.05,0.05],s:1.1},{p:[13.15,YY(-1.2*S),ZX(14.2*S)],c:[0.05,1,0.2],s:1.1},{p:F(0,25.6,-1.0).toArray(),c:[1,1,1],s:0.9},
      {p:F(0,26.3,3.45).toArray(),c:[1,0.1,0.05],beacon:1,s:0.9},{p:F(0,12.5,-3.47).toArray(),c:[1,0.1,0.05],beacon:1,s:0.9},{p:[-13.16,YY(-1.2*S),ZX(14.5*S)],c:[0,0,0],strobe:1,s:1.6},{p:[13.16,YY(-1.2*S),ZX(14.5*S)],c:[0,0,0],strobe:1,s:1.6}]);
    parts.landing=F(0,2.3,-3.3);root.userData.cgShift=0;body.position.z=0;
  }
  if(id==='saentis'){
    // Cirrus-SR22-Vorbild, 1:1 nach dem vermessenen FlightGear-SR22 (Länge 7,92 m, Spannweite 11,6 m, Höhe 2,71 m); X ab Spinnerspitze, Y wie FG
    const RW=[[0.44,0.035,-0.27,0.2,0.9],[0.45,0.064,-0.306,0.264,0.88],[0.5,0.075,-0.342,0.39,0.86],[0.55,0.089,-0.394,0.472,0.85],[0.6,0.095,-0.418,0.497,0.85],[0.7,0.108,-0.467,0.52,0.85],
      [0.8,0.128,-0.517,0.536,0.85],[0.9,0.138,-0.552,0.556,0.85],[1.0,0.153,-0.582,0.566,0.85],[1.1,0.168,-0.615,0.581,0.85],[1.2,0.183,-0.64,0.591,0.85],[1.3,0.193,-0.665,0.601,0.85],
      [1.4,0.208,-0.685,0.606,0.85],[1.5,0.218,-0.698,0.611,0.84],[1.6,0.24,-0.705,0.626,0.84],[1.7,0.293,-0.71,0.631,0.83],[1.8,0.373,-0.715,0.636,0.83],[1.9,0.438,-0.72,0.637,0.82],
      [2.0,0.488,-0.725,0.64,0.82],[2.2,0.578,-0.733,0.641,0.82],[2.4,0.648,-0.742,0.639,0.82],[2.6,0.688,-0.747,0.641,0.82],[2.8,0.712,-0.752,0.641,0.82],[3.0,0.72,-0.752,0.638,0.82],
      [3.2,0.695,-0.742,0.631,0.82],[3.4,0.668,-0.737,0.621,0.82],[3.6,0.64,-0.727,0.611,0.82],[3.8,0.62,-0.717,0.596,0.82],[4.0,0.575,-0.702,0.571,0.83],[4.2,0.528,-0.682,0.524,0.84],
      [4.4,0.488,-0.662,0.484,0.84],[4.6,0.448,-0.642,0.441,0.85],[4.8,0.403,-0.612,0.396,0.85],[5.0,0.358,-0.582,0.346,0.86],[5.2,0.313,-0.557,0.301,0.86],[5.4,0.274,-0.527,0.256,0.87],
      [5.6,0.262,-0.502,0.221,0.87],[5.8,0.255,-0.477,0.186,0.88],[6.0,0.247,-0.457,0.153,0.88],[6.2,0.237,-0.437,0.131,0.88],[6.4,0.225,-0.422,0.108,0.88],[6.6,0.21,-0.412,0.096,0.88],
      [6.8,0.192,-0.407,0.086,0.88],[7.0,0.172,-0.407,0.075,0.88],[7.15,0.155,-0.407,0.055,0.9],[7.22,0.145,-0.405,0.02,0.92]];
    const K=kit({X0:0.44,X1:7.22,zo:4.0,yo:0.109,rows:RW}),{ZX,YY,V}=K;
    // Fugen: Flügeltüren (vorn angeschlagen), Gepäckklappe links, Haube, Fallschirm-Abdeckung oben
    const TU=[[2.15,-0.06],[2.24,-0.2],[2.34,-0.25],[2.91,-0.27],[3.1,-0.22],[3.19,-0.09],[3.21,-0.02],[3.4,0.59],[3.37,0.64],[3.21,0.68],[2.97,0.7],[2.72,0.69],[2.60,0.60]];parts.tueren=[-1,1].map(s=>({s,U:TU.map(([X,Y])=>[ZX(X),YY(Y)]),art:'schwenk',winkel:1.15,achse:[0,.9,.44],haut:b=>b.children[0]}));/* 17.19: Achse nach hinten geneigt – die Türe geht nach aussen und oben */
    const lines=[K.ln(TU,{griff:[3.03,-0.02]}),
      K.ln([[4.02,-0.47],[4.11,-0.52],[4.43,-0.53],[4.58,-0.45],[4.61,-0.02],[4.51,0.08],[4.32,0.1],[4.14,0.06],[4.02,-0.03],[3.99,-0.31]],{side:'L'}),
      K.ln([[1.62,0.33],[1.62,0.24],[1.6,-0.1],[1.62,-0.7]],{closed:false,col:'rgba(40,46,56,0.32)'}),K.ln([[0.5,-0.13],[1.6,-0.17]],{closed:false,col:'rgba(40,46,56,0.26)',w:0.008})];
    PT=K.fus(body,{bandAdj:{below:1,cap:0.85,x:0.42},R:0.62,a0:0.25,st:{a:0.3,t1:0.07,t2:0.03,da:0.028,x0:0.04,x1:0.99},tip:0.6,wb:0.2,reg:{str:'HB-LUS',a:0.272,x:0.75,size:0.26},swT:0.38,lines,
      af:K.af(X=>-0.17-0.12*Math.max(0,Math.min(1,(X-1.0)/6.0)))},LV,0.62,{roughness:0.25,metalness:0.1});parts.body=body;
    // Scheiben: grosse Frontscheibe, Türfenster, hinteres Seitenfenster
    K.glass(body,[[[2.435,0.583],[2.295,0.62],[2.18,0.70],[1.78,0.60],[1.50,0.275],[1.77,0.238],[2.08,0.118],[2.175,0.128],[2.245,0.173],[2.305,0.258],[2.41,0.488]],
      [[3.235,0.558],[3.105,0.598],[2.685,0.588],[2.61,0.558],[2.53,0.453],[2.425,0.138],[2.475,0.093],[2.56,0.073],[3.04,0.078],[3.08,0.093],[3.13,0.143],[3.19,0.278],[3.25,0.518]],
      [[3.325,0.088],[3.355,0.073],[3.735,0.078],[3.885,0.103],[4.04,0.173],[4.125,0.288],[4.09,0.353],[3.945,0.433],[3.73,0.488],[3.45,0.523],[3.405,0.458],[3.315,0.188]]],1.6,4.2,[0.05,0.65],'cgSaentis',{R:0.62,di:.009,pa:112,innen:()=>({x:.30,y:.50,z:ZX(2.95),w:.58,vorn:ZX(1.78),brett:.30,brettZ:ZX(2.22),brettB:.54,brettV:.44,hinten:ZX(4.2),wandH:.6,wandC:0x3c3f44,boden:-.52,knueppel:1,leute:[[-.30,ZX(2.95),'pilot'],[.30,ZX(3.0),'jacke']],sitze:[[-.30,ZX(2.95)],[.30,ZX(3.0)],[-.29,ZX(3.78)],[.29,ZX(3.78)]],sitzB:.44,c:0x6d5a48,schirme:[-.5,.5]})});
    // Haube: zwei runde Lufteinlässe aussen neben dem Spinner, Landescheinwerfer unten im Einlass, Auspuff beidseits
    {if(AI)einlassAlt(body,V,.345,.53,-.135,.115,.08);else einlass(body,K._fus.m,[{x:.325,y:YY(-.125),rx:.118,ry:.074,n:2.15,tief:.12,blank:1,lippe:.008,zb:-2.9}],M.white);
      for(const sd of [1,-1]){
        const ex=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.03,0.3,10),M.metal);ex.position.copy(V(sd*0.37,1.495,-0.7));ex.rotation.x=-0.76;body.add(ex);}
      const ll=new THREE.Mesh(new THREE.SphereGeometry(1,14,8),new THREE.MeshStandardMaterial({color:0xe8eef4,roughness:0.05,metalness:0.6,emissive:0x333333}));ll.scale.set(0.08,0.05,0.12);ll.position.copy(V(0,0.74,-0.46));ll.rotation.x=-0.5;body.add(ll);}
    const wm=wingMat(0xf6f6f4,{smooth:1});
    // Flügel: gerade zugespitzt (Sehne 1,58 -> 0,78 m), V-Form 3,5°, gerundete Randbögen
    {const sp=5.79,P=[[0,2.34,3.92],[0.75,2.365,3.84],[5.4,2.525,3.315],[5.6,2.56,3.3],[5.72,2.7,3.3],[5.79,3.0,3.28]].map(([z,le,te])=>[z/sp,le-2.34,te-le]);
      const WF=wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:3.5*Math.PI/180,y0:YY(-0.495),z0:ZX(2.34),tr:0.165,tt:0.12,inc:0.8*Math.PI/180,incT:0,split:0.74,
        surfaces:[[0.8/sp,3.6/sp,'flap'],[3.6/sp,5.0/sp,'ail']]},wm,wm,body,parts);if(!AI)uebergang(body,K._fus.m,WF,afU,M.white,.13);}
    // Höhenleitwerk (3,92 m) mit Ausgleichshorn aussen
    {const sp=1.96,P=[[0,6.43,7.23],[0.25,6.445,7.215],[1.75,6.615,7.14],[1.9,6.66,7.12],[1.96,6.76,7.07]].map(([z,le,te])=>[z/sp,le-6.43,te-le]);
      wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:0,y0:YY(-0.105),z0:ZX(6.43),tr:0.12,tt:0.11,split:0.7,surfaces:[[0.1/sp,1,'elev']]},wm,wm,body,parts);}
    // Seitenleitwerk: Rückenflosse ab 5,9 m, gepfeilte Vorderkante; Ruder mit gepfeilter Achse (7,20|-0,40)-(7,66|1,10) und Horn oben
    {const hX=Y=>7.2+(Y+0.4)*0.3033;K.fin(body,PT.fin,[[0.0,6.0,0.12],[0.25,5.92,0.07],[0.3,6.25,0.09],[0.36,6.5,0.11],[0.45,6.74,0.12],[1.15,7.2,0.08]],hX);
      parts.rud=K.rudder(body,solidMat(PT.fin[1],0.3),[-0.4,7.2],[1.1,7.655],[[-0.41,7.2,7.3],[-0.3,7.235,7.515],[-0.2,7.265,7.595],[0,7.325,7.64],[0.5,7.475,7.74],[1.0,7.625,7.835],[1.14,7.67,7.86],[1.16,7.21,7.87],[1.3,7.36,7.9],[1.36,7.52,7.86]],0.07);}
    // Fahrwerk (fest): Federbeine aus Verbundwerkstoff, Radschuhe nach Mass, Bugbein schräg nach vorn
    const gr=new THREE.Group();body.add(gr);
    {const MP=[[2.64,-1.11,-1.13,0.003],[2.66,-1.06,-1.175,0.045],[2.7,-1.025,-1.21,0.075],[2.76,-0.985,-1.232,0.1],[2.85,-0.953,-1.244,0.116],[2.95,-0.931,-1.246,0.12],[3.06,-0.928,-1.247,0.12],[3.17,-0.931,-1.246,0.115],[3.3,-0.95,-1.235,0.095],[3.42,-0.985,-1.205,0.083],[3.55,-1.025,-1.17,0.056],[3.68,-1.062,-1.135,0.028],[3.78,-1.085,-1.11,0.003]],
        NP=[[0.45,-1.1,-1.14,0.003],[0.47,-1.024,-1.208,0.058],[0.56,-0.984,-1.249,0.086],[0.67,-0.969,-1.255,0.091],[0.8,-0.972,-1.258,0.091],[0.93,-0.99,-1.254,0.083],[1.1,-1.022,-1.222,0.066],[1.25,-1.046,-1.2,0.048],[1.36,-1.08,-1.17,0.02],[1.41,-1.1,-1.15,0.002]];
      for(const sd of [1,-1]){const lg=K.strutA(gr,V(sd*1.25,3.17,-0.52),V(sd*1.72,3.02,-1.08),0.11,0.035);lg.material=M.white;
        parts.wheels.push(wheel(0.19,0.152,gr,sd*1.8175,YY(-1.169),ZX(3.03),0.42));/* 15x6.00-6 */
        const sp=new THREE.Mesh(K.pant(MP,sd*1.8175),M.white);sp.castShadow=true;gr.add(sp);}
      strut(gr,V(0,1.06,-0.57),V(0,0.64,-1.0),0.035,M.metal);strut(gr,V(0,0.66,-0.98),V(0,0.78,-1.175),0.022,M.metal);
      parts.wheels.push(wheel(0.18,0.127,gr,0,YY(-1.177),ZX(0.7825),0.37));/* 5.00-5 */
      const np=new THREE.Mesh(K.pant(NP,0),M.white);np.castShadow=true;gr.add(np);
      // Trittstufen hinter dem Flügel
      for(const sd of [1,-1]){strut(gr,V(sd*0.6,3.7,-0.58),V(sd*0.62,3.92,-0.9),0.012,M.metal);const st=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.015,0.12),M.metal);st.position.copy(V(sd*0.62,3.96,-0.905));gr.add(st);}}
    parts.gear.push({g:gr,fixed:true});
    // Dreiblatt-Propeller (Hartzell, 1,98 m) mit rundem Spinner
    parts.props.push(prop(body,0,YY(-0.115),ZX(0.38),0.98,3,chromSp(),{r:0.171,f:0.40,b:0.045,bp:.02,og:1}));
    // Antennen auf dem Heckkonus, Rundumlicht auf der Flosse
    {const bk=new THREE.MeshStandardMaterial({color:0x1a1b1d,roughness:0.6});
      for(const X of [4.75,5.3]){const a=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.2,0.08),bk);a.position.copy(V(0,X,0.43-(X-4.75)*0.25));a.rotation.x=0.35;body.add(a);}
      strut(body,V(0,3.6,-0.73),V(0,3.75,-0.86),0.006,bk);}
    parts.eye=V(-0.3,2.95,0.3);
    parts.lights=navLights(body,[{p:V(-5.76,2.95,-0.12).toArray(),c:[1,0.05,0.05]},{p:V(5.76,2.95,-0.12).toArray(),c:[0.05,1,0.2]},{p:V(0,7.88,1.0).toArray(),c:[1,1,1]},
      {p:V(-5.78,3.15,-0.12).toArray(),c:[0,0,0],strobe:1,s:1.1},{p:V(5.78,3.15,-0.12).toArray(),c:[0,0,0],strobe:1,s:1.1},{p:V(0,7.6,1.37).toArray(),c:[1,0.1,0.05],beacon:1,s:0.5}]);
    parts.landing=V(0,0.7,-0.47);root.userData.cgShift=-ZX(2.8);body.position.z=-ZX(2.8);
  }
  if(id==='titlis'){
    // Pilatus-PC-12-NGX-Vorbild, 1:1 nach dem vermessenen FlightGear-PC-12 (Länge 14,4 m, Spannweite 16,2 m, Höhe 4,2 m); X ab Spinnerspitze, Y wie FG
    const RW=[[0.61,-0.15,-0.65,0.255,0.95],[0.7,-0.135,-0.72,0.336,0.92],[0.8,-0.115,-0.87,0.351,0.9],[0.9,-0.095,-0.925,0.366,0.9],[1.0,-0.08,-0.95,0.376,0.9],[1.2,-0.05,-0.995,0.406,0.9],
      [1.4,-0.025,-1.035,0.461,0.9],[1.6,0.0,-1.07,0.521,0.9],[1.8,0.015,-1.095,0.576,0.9],[2.0,0.035,-1.115,0.621,0.9],[2.2,0.05,-1.13,0.671,0.9],[2.4,0.065,-1.135,0.716,0.9],
      [2.6,0.09,-1.125,0.751,0.9],[2.8,0.15,-1.12,0.791,0.9],[3.0,0.265,-1.12,0.821,0.9],[3.2,0.38,-1.12,0.836,0.9],[3.4,0.49,-1.122,0.851,0.9],[3.6,0.58,-1.125,0.851,0.9],
      [3.8,0.64,-1.135,0.853,0.9],[4.0,0.675,-1.145,0.856,0.9],[4.2,0.685,-1.145,0.856,0.9],[8.0,0.685,-1.14,0.852,0.9],[8.4,0.686,-1.1,0.851,0.9],[8.8,0.688,-1.02,0.846,0.9],
      [9.0,0.689,-0.985,0.836,0.9],[9.5,0.685,-0.865,0.781,0.9],[10.0,0.67,-0.735,0.681,0.9],[10.5,0.645,-0.625,0.586,0.9],[11.0,0.61,-0.53,0.486,0.9],[11.5,0.55,-0.445,0.391,0.9],
      [12.0,0.46,-0.355,0.291,0.9],[12.3,0.38,-0.3,0.196,0.9],[12.48,0.3,-0.26,0.09,0.9],[12.55,0.26,-0.24,0.03,0.92]];
    const K=kit({X0:0.61,X1:12.55,zo:7.2,yo:0.413,rows:RW}),{ZX,YY,V}=K;
    // Fugen: Fluggasttür vorne links, Frachttür hinten links, Bugfahrwerksklappen, Motorhaube
    const lines=[/* 17.20: Türen als Teile (KTUER) */
      K.ln([[2.22,0.06],[2.24,-0.5],[2.26,-1.12]],{closed:false,col:'rgba(40,46,56,0.32)'}),K.ln([[0.75,-0.1],[2.2,0.04]],{closed:false,col:'rgba(40,46,56,0.24)',w:0.008})];
    PT=K.fus(body,{bandAdj:{below:1,cap:0.85},R:0.85,a0:0.2,st:{a:0.3,t1:0.2,t2:0.075,da:0.033,x0:0.12,x1:0.95},tip:0.8,wb:0.62,nm:{a:K.aOf(6.5,0.43)[1],x:0.5,size:0.3,max:0.42},reg:{str:'HB-FLU',a:0.2,x:0.8,size:0.3},belly:{col:'c1',w:0.07,x0:0.08},swT:0.3,lines,
      af:K.af(X=>-0.32+0.5*Math.max(0,Math.min(1,(X-8.5)/3.8)))},LV,0.85,{roughness:0.25,metalness:0.1});parts.body=body;
    // Cockpit: zweiteilige Frontscheibe mit Mittelpfosten, Seitenfenster (links mit kleinem Klappfenster)
    parts.fgCk=K.glass(body,[[[3.53,0.44],[3.475,0.47],[2.845,0.135],[2.93,0.095],[3.055,0.095]],
      /* 15.34: eine grosse, fliessende Seitenscheibe je Seite (vorher links zwei schwarze Blöcke) */
      [[3.905,0.335],[3.86,0.395],[3.79,0.435],[3.645,0.435],[3.56,0.4],[3.14,0.085],[3.12,0.04],[3.15,0.0],[3.805,0.0],[3.86,0.025],[3.905,0.1]]],2.7,4.1,[0.0,0.5],'cgTitlis2',{R:0.85,pa:100,post:[0.02,3.6],fX:3.56,F:[[[0.035,0.115],[0.035,0.44],[0.25,0.45],[0.42,0.425],[0.5,0.35],[0.54,0.24],[0.55,0.12],[0.45,0.1]]]});
    // Kabinenfenster (abgerundete Rechtecke 0,33 x 0,37 m), links und rechts verschieden; nachts beleuchtet
    // 15.10 nach Foto (PC-12 NGX, rechte Seite): fünf gleichmässig verteilte, hohe Fenster (etwa 0,29 x 0,45 m)
    // 15.11: mit FG-Haut werden dieselben Fenster auf die Haut projiziert (fgSmall)
    parts.fgWinSpec={L:K.L,PR:K.PR,dz:K.zc,rows:[]};
    for(const [sd,xs,k] of [[-1,[5.155,5.802,6.56,7.515],'L'],[1,[4.942,5.802,6.56,7.367,8.074],'R']]){const row={list:xs.map(X=>X-0.61),pitch:0.7,ww:0.27,wh:0.38,y:YY(0.085),dph:0.32,pw:3.6,fr:1.13,dk:1,side:sd};
      parts.fgWinSpec.rows.push(row);cabinGlass(K.L,K.PR,row,'cwTitlis2'+k,parts);}
    // Haube: Kinn-Einlass unter dem Spinner, zwei Öffnungen neben dem Spinner, Auspuffstutzen beidseits
    {const dk=new THREE.MeshStandardMaterial({color:0x0b0c0e,roughness:0.85});
      const ci=new THREE.Mesh(new THREE.CylinderGeometry(1,1,0.12,28).rotateX(Math.PI/2),dk);ci.scale.set(0.27,0.13,1);ci.position.copy(V(0,0.74,-0.72));body.add(ci);
      for(const sd of [1,-1]){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,0.1,20).rotateX(Math.PI/2),dk);m.scale.set(0.15,0.09,1);m.position.copy(V(sd*0.21,0.72,-0.364));body.add(m);
        // Auspuffstutzen: kurzes Rohr schräg nach aussen-hinten, Ende schwarz
        const e=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.105,0.46,18),M.hot);e.scale.set(1,1,0.85);e.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(sd*0.75,0.08,0.66).normalize());e.position.copy(V(sd*0.5,1.3,-0.364));body.add(e);
        const o=new THREE.Mesh(new THREE.CircleGeometry(0.088,16),dk);o.position.set(0,0.231,0);o.rotation.x=-Math.PI/2;e.add(o);}}
    const wm=wingMat(0xf2f3f4,{smooth:1});
    // Flügel: gerade zugespitzt, V-Form 5,9°, nach oben gezogene Randbögen; Fowler-Klappen und Querruder
    {const sp=8.11,TE=z=>7.154-0.1135*(z-0.92),P=[[0,5.065,7.258,0],[0.5,4.965,7.204,0],[0.92,4.927,7.154,0],[7.44,5.212,TE(7.44),0],[7.7,5.45,6.45,0.04],[7.95,5.95,6.5,0.12],[8.11,6.28,6.55,0.2]].map(([z,le,te,dy])=>[z/sp,le-5.065,te-le,dy]);
      wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:5.9*Math.PI/180,y0:YY(-1.104),z0:ZX(5.065),tr:0.15,tt:0.12,inc:2*Math.PI/180,incT:2*Math.PI/180,split:0.7,
        surfaces:[[0.92/sp,5.72/sp,'flap'],[5.72/sp,7.44/sp,'ail']]},wm,wm,body,parts);
      // Klappenschienen-Verkleidungen unter dem Flügel
      for(const sd of [1,-1])for(const z of [0.95,3.1,4.92]){const f=new THREE.Mesh(K.pant([[5.75,-0.9,-0.92,0.003],[5.85,-0.87,-1.0,0.04],[6.2,-0.87,-1.06,0.045],[6.55,-0.92,-1.06,0.03],[6.75,-0.98,-1.04,0.003]].map(([X,T,B,W])=>[X,T+(z-0.92)*0.1033,B+(z-0.92)*0.1033,W]),sd*z),wm);body.add(f);}}
    // T-Leitwerk: Höhenleitwerk 5,3 m auf der Flossenspitze, Rumpfkeule am Übergang
    {const sp=2.64,P=[[0,12.705,13.995],[0.25,12.73,13.995],[2.25,12.945,13.905],[2.45,13.0,13.89],[2.56,13.2,13.875],[2.64,13.45,13.85]].map(([z,le,te])=>[z/sp,le-12.705,te-le]);
      wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:0,y0:YY(1.95),z0:ZX(12.705),tr:0.135,tt:0.1,split:0.62,surfaces:[[0.12/sp,1,'elev']]},wm,wm,body,parts);
      const bl=new THREE.Mesh(K.pant([[11.95,1.955,1.945,0.003],[12.12,2.037,1.88,0.103],[12.45,2.075,1.842,0.152],[13.42,2.065,1.855,0.137],[13.74,2.064,1.894,0.108],[14.07,2.062,1.928,0.088],[14.37,2.06,1.95,0.07],[14.393,2.03,1.98,0.002]],0),solidMat(PT.fin[1],0.3));bl.castShadow=true;body.add(bl);}
    // Seitenleitwerk: lange Rückenflosse, gepfeilte Flosse; Ruderachse (12,455|-0,25)-(13,46|1,75)
    {const hX=Y=>12.455+(Y+0.25)*0.5025;K.fin(body,PT.fin,[[0.3,10.6,0.3],[0.62,9.2,0.2],[0.72,8.75,0.08],[0.8,9.55,0.12],[0.9,10.25,0.16],[1.0,11.08,0.2],[1.1,11.8,0.24],[1.2,12.0,0.25],[1.41,12.2,0.22],[1.65,12.4,0.2],[1.96,12.66,0.17]],hX);
      parts.rud=K.rudder(body,solidMat(PT.fin[1],0.3),[-0.25,12.455],[1.75,13.46],[[-0.3,12.48,12.6],[-0.25,12.455,12.7],[-0.15,12.51,13.105],[0.25,12.71,13.275],[0.75,12.96,13.48],[1.25,13.21,13.69],[1.75,13.46,13.9],[1.86,13.515,13.94]],0.11);}
    // Bauchflossen (zwei schräge Strakes unter dem Heck)
    {const sm=new THREE.MeshStandardMaterial({color:0xf2f3f4,roughness:0.35,side:THREE.DoubleSide});
      const R0=[[9.26,-0.715,0.53],[10.26,-0.422,0.414],[10.75,-0.285,0.37],[11.25,-0.184,0.337],[11.74,-0.085,0.307]],R1=[[9.26,-0.715,0.53],[10.26,-0.684,0.544],[10.75,-0.646,0.535],[11.25,-0.545,0.497],[11.74,-0.459,0.462]];
      for(const sd of [1,-1]){const pos=[],idx=[];for(let i=0;i<5;i++){pos.push(...V(sd*R0[i][2],R0[i][0],R0[i][1]).toArray(),...V(sd*R1[i][2],R1[i][0],R1[i][1]).toArray());if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i);}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();body.add(new THREE.Mesh(g,sm));}}
    // Fahrwerk (einziehbar): Hauptbeine senkrecht unter dem Flügel, Bugbein
    for(const sd of [1,-1]){const g=new THREE.Group();g.position.copy(V(sd*2.198,5.973,-0.914));body.add(g);strut(g,new THREE.Vector3(0,0,0),new THREE.Vector3(sd*0.0,-0.75,0),0.065);
      strut(g,new THREE.Vector3(0,-0.65,0.08),new THREE.Vector3(sd*0.05,-0.886,0.0),0.04,M.metal);
      parts.wheels.push(wheel(0.325,0.216,g,sd*0.05,-0.874,0,0.4));/* 8.50-10 */parts.gear.push({g,axis:'z',dir:-sd});}
    {const g=new THREE.Group();g.position.copy(V(0,2.63,-1.008));body.add(g);strut(g,new THREE.Vector3(0,0,0),new THREE.Vector3(0,-0.83,-0.135),0.055);
      parts.wheels.push(wheel(0.2225,0.159,g,0,-0.8825,-0.116,0.36));/* 17.5x6.25-6 */parts.gear.push({g,axis:'x',dir:1});}
    // Fünfblatt-Verbundpropeller (2,67 m), Spinner wie gemessen
    parts.props.push(prop(body,0,YY(-0.401),ZX(0.47),1.335,5,chromSp(),{r:0.24,f:0.49,b:0.105,bp:0.02,og:1,tip:1}));
    parts.eye=V(-0.38,3.85,0.25);
    parts.lights=navLights(body,[{p:V(-8.05,6.55,0.36).toArray(),c:[1,0.05,0.05],s:0.8},{p:V(8.05,6.55,0.36).toArray(),c:[0.05,1,0.2],s:0.8},{p:V(0,14.4,2.0).toArray(),c:[1,1,1],s:0.7},
      {p:V(0,13.3,2.1).toArray(),c:[1,0.1,0.05],beacon:1,s:0.7},{p:V(0,6.5,-1.2).toArray(),c:[1,0.1,0.05],beacon:1,s:0.7},{p:V(-8.08,6.75,0.36).toArray(),c:[0,0,0],strobe:1,s:1.3},{p:V(8.08,6.75,0.36).toArray(),c:[0,0,0],strobe:1,s:1.3}]);
    parts.landing=V(0,1.4,-0.95);root.userData.cgShift=-ZX(5.6);body.position.z=-ZX(5.6);
  }
  if(id==='feuer'){
    // Canadair CL-415 / DHC-515-Vorbild, 1:1 nach dem vermessenen FlightGear-Bombardier-415 (Länge 19,8 m, Spannweite 28,6 m, Höhe 8,9 m)
    // Bootsrumpf mit V-Boden und Stufe, gerader Rechteckflügel auf einem Sockel, Motoren über dem Flügel, Stützschwimmer, Kreuzleitwerk mit Hilfsflossen
    const RW=[[0,-2.156,-2.481,0.063,0.9,1.2],[0.25,-1.906,-3.041,0.483,0.85,1.25],[0.5,-1.746,-3.266,0.638,0.82,1.28],[0.75,-1.606,-3.421,0.778,0.8,1.3],[1.0,-1.491,-3.536,0.903,0.78,1.32],
      [1.25,-1.401,-3.6,1.008,0.76,1.33],[1.5,-1.221,-3.65,1.088,0.74,1.34],[1.75,-0.95,-3.7,1.153,0.72,1.35],[2.0,-0.71,-3.75,1.203,0.72,1.35],[2.25,-0.656,-3.8,1.238,0.72,1.35],[2.5,-0.646,-3.85,1.263,0.72,1.35],
      [2.75,-0.631,-3.9,1.288,0.72,1.35],[3.0,-0.631,-3.94,1.298,0.72,1.35],[3.4,-0.631,-3.986,1.33,0.72,1.35],[8.25,-0.631,-3.986,1.33,0.72,1.35],[8.42,-0.631,-3.72,1.333,0.72,1.25],
      [9.0,-0.631,-3.656,1.333,0.72,1.22],[9.5,-0.631,-3.611,1.328,0.72,1.2],[10.0,-0.631,-3.556,1.278,0.74,1.18],[11.0,-0.631,-3.431,1.143,0.76,1.15],[12.0,-0.631,-3.306,1.003,0.78,1.12],
      [13.0,-0.631,-3.186,0.873,0.8,1.1],[14.0,-0.631,-3.061,0.738,0.82,1.08],[15.0,-0.64,-2.941,0.603,0.84,1.05],[16.0,-0.65,-2.821,0.473,0.86,1.0],[17.0,-0.66,-2.701,0.343,0.88,1.0],
      [18.0,-0.68,-2.586,0.218,0.9,1.0],[19.0,-0.696,-2.491,0.108,0.92,1.0],[19.36,-0.8,-2.42,0.02,1,1]];
    const K=kit({X0:0,X1:19.36,zo:7.7,yo:2.31,rows:RW}),{ZX,YY,V}=K;
    // Fugen: Stufe, Kimmlinie, Einstiegstür links, Abwurfklappen am Boden
    const lines=[K.ln([[8.3,-3.98],[8.3,-3.4],[8.3,-2.8]],{closed:false,col:'rgba(30,30,30,0.5)'}),K.ln([[1.2,-3.0],[5,-3.25],[8.3,-3.3],[12,-2.95],[15,-2.65]],{closed:false,col:'rgba(30,30,30,0.3)',w:0.015}),
      K.ln([[4.35,-3.35],[5.15,-3.35],[5.15,-1.4],[4.35,-1.4]],{side:'L'}),K.ln([[5.6,-3.9],[7.9,-3.9],[7.9,-3.55],[5.6,-3.55]])];
    PT=K.fus(body,{R:1.3,a0:0.22,st:{a:0.3,t1:0.3,t2:0.12,da:0.035,x0:0.05,x1:0.97},tip:1.0,wb:0.75,nm:{a:K.aOf(9.5,-1.45)[1],x:0.5,size:0.62,max:0.4},reg:{str:'HB-FLV',a:0.19,x:0.86,size:0.42},
      belly:{col:'#c8202f',w:0.12},swT:0.4,lines,af:K.af(X=>-2.6+0.25*Math.max(0,Math.min(1,(X-9)/8)))},LV,1.3,{roughness:0.3,metalness:0.08});parts.body=body;
    // Cockpit: Frontscheibe und zwei Seitenfenster; Beobachtungsfenster in der Kabine
    K.glass(body,[[[2.05,-0.906],[1.725,-0.871],[1.44,-1.336],[1.665,-1.381],[1.715,-1.366]],[[2.645,-0.956],[2.185,-0.956],[1.905,-1.356],[1.91,-1.396],[2.355,-1.381]],
      [[3.02,-0.961],[2.99,-0.936],[2.715,-0.956],[2.42,-1.391],[3.05,-1.381],[3.115,-1.261]]],1.2,3.4,[-1.4,-0.86],'cgFeuer',{R:1.3,pa:110,post:[0.03,2.0]});
    cabinGlass(K.L,K.PR,{list:[3.9,6.5,10.47],pitch:1,ww:0.31,wh:0.3,y:YY(-1.72),dph:0.3,pw:2.4,fr:1.15},'cwFeuer',parts);
    const wm=wingMat(0xf4f4f2,{smooth:1});
    // Flügelsockel auf dem Rumpfrücken
    {const fa=new THREE.Mesh(K.pant([[6.35,-0.66,-1.2,0.003],[6.7,-0.36,-1.3,0.5],[7.25,-0.17,-1.3,0.58],[8.3,-0.156,-1.3,0.6],[9.5,-0.25,-1.3,0.55],[10.5,-0.49,-1.25,0.42],[11.2,-0.66,-1.1,0.003]],0),wm);fa.castShadow=true;body.add(fa);}
    // Rechteckflügel ohne V-Form (Sehne 3,57 m), Klappen innen, Querruder aussen
    {const sp=14.39,P=[[0,6.725,10.295],[13.8,6.725,10.295],[14.1,6.82,10.15],[14.3,7.05,9.95],[14.39,7.4,9.6]].map(([z,le,te])=>[z/sp,le-6.725,te-le]);
      wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:0,y0:YY(-0.42),z0:ZX(6.725),tr:0.16,tt:0.16,inc:2*Math.PI/180,incT:2*Math.PI/180,split:0.75,
        surfaces:[[1.28/sp,9.09/sp,'flap'],[9.09/sp,13.6/sp,'ail']]},wm,wm,body,parts);}
    // Motorgondeln (PW123AF) über dem Flügel, Vierblatt-Propeller; Stützschwimmer an Pylonen
    for(const sd of [1,-1]){const nc=new THREE.Mesh(K.pant([[4.74,0.5,-0.4,0.003],[4.8,0.736,-0.695,0.47],[5.8,0.797,-0.706,0.48],[7.3,0.797,-0.798,0.48],[8.3,0.721,-0.581,0.47],[8.8,0.587,-0.448,0.43],[9.3,0.4,-0.39,0.33],[9.8,0.159,-0.344,0.003]],sd*3.41),M.white);nc.castShadow=true;body.add(nc);
      const ci=new THREE.Mesh(new THREE.CylinderGeometry(1,1,0.12,20).rotateX(Math.PI/2),M.dark);ci.scale.set(0.28,0.17,1);ci.position.copy(V(sd*3.41,4.82,-0.35));body.add(ci);
      const ex=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.13,0.5,12),M.hot);ex.rotation.z=sd*1.1;ex.position.copy(V(sd*3.88,6.4,0.35));body.add(ex);
      parts.props.push(prop(body,sd*3.41,YY(0.262),ZX(4.6),1.99,4,null,{r:0.34,f:0.49,b:0.2,p:0.6,r0:0.15}));
      const fl=new THREE.Mesh(K.pant([[6.483,-1.9,-2.0,0.003],[6.6,-1.62,-2.2,0.27],[6.9,-1.59,-2.32,0.35],[7.3,-1.6,-2.44,0.41],[8.1,-1.7,-2.52,0.41],[8.5,-1.8,-2.514,0.37],[8.9,-1.88,-2.47,0.33],[9.3,-1.97,-2.43,0.29],[9.46,-2.1,-2.35,0.003]],sd*13.21),M.white);fl.castShadow=true;body.add(fl);
      K.strutA(body,V(sd*13.21,7.95,-1.75),V(sd*13.21,7.95,-0.62),1.15,0.12,wm);}
    // Kreuzleitwerk: Höhenleitwerk (10,7 m) auf halber Flossenhöhe, zwei Hilfsflossen
    {const sp=5.37,P=[[0,16.14,18.885],[4.8,16.14,18.885],[5.1,16.2,18.75],[5.37,16.5,18.5]].map(([z,le,te])=>[z/sp,le-16.14,te-le]);
      wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:0,y0:YY(1.02),z0:ZX(16.14),tr:0.15,tt:0.13,split:0.47,surfaces:[[0.04,1,'elev']]},wm,wm,body,parts);
      for(const sd of [1,-1]){const sh=new THREE.Shape([[15.74,0.98],[17.08,-0.32],[18.21,-0.3],[18.21,2.26],[17.08,2.27]].map(([X,Y])=>new THREE.Vector2(X,Y)));
        const g=new THREE.ExtrudeGeometry(sh,{depth:0.1,bevelEnabled:true,bevelThickness:0.04,bevelSize:0.04,bevelSegments:2});g.translate(0,0,-0.05);g.rotateY(-Math.PI/2);
        const m=new THREE.Mesh(g,solidMat(PT.fin[1],0.3));m.position.set(sd*2.13,YY(0),ZX(0));m.castShadow=true;body.add(m);}
      const hX=Y=>17.8+(Y+0.54)*0.24;K.fin(body,PT.fin,[[-0.6,14.86,0.26],[0.9,14.93,0.32],[1.1,14.96,0.33],[2.0,15.8,0.29],[3.0,16.75,0.25],[4.18,17.83,0.2],[4.33,18.1,0.17]],hX);
      parts.rud=K.rudder(body,solidMat(PT.fin[1],0.3),[-0.7,17.77],[4.33,18.97],[[-0.72,17.77,19.27],[-0.04,17.93,19.35],[0.96,18.16,19.455],[1.96,18.4,19.565],[2.96,18.64,19.67],[3.96,18.88,19.78],[4.33,18.97,19.6]],0.16);}
    // Fahrwerk: Hauptbeine schräg nach aussen (fahren in den Rumpf), Bugrad doppelt; Wasserschaufeln hinter der Stufe
    for(const sd of [1,-1]){const g=new THREE.Group();g.position.copy(V(sd*1.05,8.79,-1.65));body.add(g);strut(g,new THREE.Vector3(0,0,0),new THREE.Vector3(sd*1.33,-2.35,0),0.09);
      parts.wheels.push(wheel(0.462,0.31,g,sd*1.334,-2.348,0));parts.gear.push({g,axis:'z',dir:-sd,amax:21*Math.PI/180,lift:1.7,liftX:-sd*0.4});// CL-415: Bein fährt senkrecht nach oben in die Rumpfseite (Rad in der Verkleidung)
      const sp2=new THREE.Mesh(K.pant([[8.35,-2.75,-2.9,0.003],[8.5,-2.67,-3.55,0.35],[9.15,-2.67,-3.6,0.35],[9.25,-2.8,-3.3,0.003]],sd*1.5),wm);body.add(sp2);
      const sc=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.38,0.14),M.dark);sc.position.copy(V(sd*0.24,8.52,-3.8));body.add(sc);}
    {const g=new THREE.Group();g.position.copy(V(0,1.645,-3.1));body.add(g);strut(g,new THREE.Vector3(0,0,0),new THREE.Vector3(0,-1.12,0),0.07);
      for(const o of [-0.12,0.12])parts.wheels.push(wheel(0.243,0.2,g,o,-1.119,0));parts.gear.push({g,axis:'x',dir:1});}
    parts.eye=V(-0.5,2.55,-1.15);
    parts.lights=navLights(body,[{p:V(-14.35,8.4,-0.4).toArray(),c:[1,0.05,0.05],s:0.9},{p:V(14.35,8.4,-0.4).toArray(),c:[0.05,1,0.2],s:0.9},{p:V(0,19.36,-0.9).toArray(),c:[1,1,1],s:0.8},
      {p:V(0,18.3,4.4).toArray(),c:[1,0.1,0.05],beacon:1,s:0.8},{p:V(0,7.5,-4.0).toArray(),c:[1,0.1,0.05],beacon:1,s:0.8},{p:V(-14.36,8.7,-0.4).toArray(),c:[0,0,0],strobe:1,s:1.3},{p:V(14.36,8.7,-0.4).toArray(),c:[0,0,0],strobe:1,s:1.3}]);
    parts.landing=V(0,1.0,-3.0);root.userData.cgShift=0;body.position.z=0;
  }
  if(id==='segler'){
    // Schempp-Hirth/Rolladen LS8-18-Vorbild, 1:1 nach dem vermessenen FlightGear-LS8 (Länge 6,7 m, Spannweite 18 m mit Winglets); X ab Nasenspitze
    const RW=[[0,-0.132,-0.187,0.024,1],[0.1,-0.042,-0.247,0.079,1],[0.2,0.028,-0.282,0.119,1],[0.3,0.083,-0.302,0.149,1],[0.4,0.138,-0.327,0.179,1],[0.5,0.178,-0.337,0.199,1],[0.6,0.218,-0.347,0.219,1],
      [0.7,0.263,-0.362,0.239,1],[0.8,0.293,-0.372,0.254,1],[0.9,0.323,-0.377,0.269,1],[1.0,0.348,-0.382,0.279,1],[1.1,0.373,-0.387,0.292,1],[1.2,0.388,-0.389,0.299,1],[1.3,0.403,-0.392,0.304,1],
      [1.4,0.413,-0.392,0.309,1],[1.5,0.418,-0.387,0.309,1],[1.6,0.423,-0.377,0.306,1],[1.7,0.428,-0.364,0.304,1],[1.8,0.432,-0.342,0.299,1],[1.9,0.423,-0.322,0.294,1],[2.0,0.413,-0.307,0.289,1],
      [2.1,0.403,-0.293,0.284,1],[2.2,0.393,-0.283,0.279,1],[2.4,0.363,-0.267,0.259,1],[2.6,0.333,-0.237,0.234,1],[2.8,0.303,-0.212,0.214,1],[3.0,0.273,-0.192,0.199,1],[3.2,0.248,-0.172,0.184,1],
      [3.4,0.223,-0.152,0.169,1],[3.6,0.208,-0.137,0.159,1],[3.8,0.193,-0.127,0.149,1],[4.0,0.178,-0.117,0.139,1],[4.3,0.158,-0.107,0.124,1],[4.6,0.143,-0.097,0.114,1],[5.0,0.123,-0.087,0.104,1],
      [5.4,0.108,-0.072,0.089,1],[5.7,0.1,-0.067,0.079,1],[6.0,0.093,-0.062,0.06,1],[6.3,0.083,-0.052,0.04,1],[6.42,0.07,-0.04,0.015,1]];
    const K=kit({X0:0,X1:6.42,zo:2.15,yo:-0.024,rows:RW}),{ZX,YY,V}=K;
    PT=K.fus(body,{R:0.3,a0:0.2,st:{a:0.3,t1:0.05,t2:0.025,da:0.025,x0:0.08,x1:0.96},tip:0.3,wb:0.12,reg:{str:'HB-3418',a:0.235,x:0.68,size:0.2},swT:0.42,
      af:K.af(X=>-0.12+0.1*Math.max(0,Math.min(1,(X-1.5)/4.5)))},LV,0.3,{roughness:0.12,metalness:0.04});parts.body=body;
    // Einteilige Haube bis weit nach vorn; 17.19: vorne angeschlagen, klappt nach vorne oben
    parts.tueren=[{art:'haube',P:[ZX(.34),YY(.12)],winkel:-1.0,teile:b=>b.children.filter(m=>m.isMesh&&m.material.transparent&&(m.material.name==='ckGlas'||m.geometry.attributes.position.count>9000))}];
    K.glass(body,[[[2.02,0.56],[1.5,0.62],[0.9,0.52],[0.32,0.178],[0.485,-0.042],[0.515,-0.062],[1.73,0.068],[1.775,0.093]]],0.3,2.05,[0.0,0.43],'cgSegler',{R:0.3,di:.007,pa:125,rc:0.06,nt:90,deck:.50,haut:0x6b6f74,innen:()=>({x:0,y:.255,z:ZX(1.33),w:.26,vorn:ZX(.55),brett:.07,brettZ:ZX(.80),brettB:.17,brettV:.10,hinten:ZX(1.78),wandH:.42,wandC:0x70747a,knueppel:1,leute:[[0,ZX(1.33),'hut']],sitzB:.36,c:0x34373c,schirme:[0]})});
    const wm=wingMat(0xfbfbfa,{smooth:1});
    // Doppelt trapezförmiger Flügel, V-Form 3,4°, aufgebogene Winglets; Querruder aussen, Schempp-Hirth-Bremsklappen oben
    {const sp=8.97,P=[[0,1.92,2.67,0],[0.5,1.925,2.665,0],[4.5,1.975,2.575,0],[8.5,2.095,2.34,0],[8.66,2.103,2.328,0.03],[8.79,2.138,2.294,0.09],[8.9,2.24,2.33,0.17],[8.97,2.367,2.429,0.3]].map(([z,le,te,dy])=>[z/sp,le-1.92,te-le,dy]);
      const WF=wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:3.4*Math.PI/180,y0:YY(0.106),z0:ZX(1.92),tr:0.14,tt:0.12,inc:1*Math.PI/180,incT:0,split:0.8,surfaces:[[4.5/sp,8.5/sp,'ail']]},wm,wm,body,parts);
      if(!AI){uebergang(body,K._fus.m,WF,afU,M.white,.09);parts.sh=bremsklappen(body,WF,afU,{s0:3.05/sp,s1:4.42/sp,xc:.56,lack:M.white});/* 17.17: fahren jetzt wirklich aus */}}
    // T-Leitwerk: Pendelruder-Höhenleitwerk oben auf der gepfeilten Flosse
    {const sp=1.22,P=[[0,5.95,6.45],[0.5,6.01,6.45],[1.0,6.065,6.42],[1.15,6.1,6.39],[1.22,6.2,6.33]].map(([z,le,te])=>[z/sp,le-5.95,te-le]);
      wing({x0:0,span:sp,root:1,tip:1,plan:P,sweep:0,dih:0,y0:YY(1.2),z0:ZX(5.95),tr:0.1,tt:0.1,split:0.78,surfaces:[[0.05,1,'elev']]},wm,wm,body,parts);
      const hX=Y=>6.37+Y*0.03;K.fin(body,PT.fin,[[-0.03,5.4,0.06],[0.1,5.66,0.08],[0.3,5.73,0.08],[0.6,5.86,0.07],[1.0,6.02,0.06],[1.18,6.09,0.05]],hX);
      parts.rud=K.rudder(body,solidMat(PT.fin[1],0.3),[-0.06,6.37],[1.18,6.405],[[-0.07,6.37,6.6],[0.05,6.37,6.74],[0.6,6.39,6.73],[1.1,6.4,6.71],[1.18,6.405,6.6]],0.06);}
    // 17.39 (230): einziehbares Hauptrad mit zwei Klappen wie beim Vorbild (Lage aus dem LS8 von FlightGear), festes Spornrad
    const gr=new THREE.Group();body.add(gr);const rad=new THREE.Group();gr.add(rad);parts.wheels.push(wheel(0.18,0.127,rad,0,YY(-0.416),ZX(2.063),0.37));/* 5.00-5 */
    {const nx=6,nz=10,zA=ZX(1.79),zB=ZX(2.34),un=x=>{const X=x-ZX(0);let u=-.3;for(let i=1;i<RW.length;i++)if(X<=RW[i][0]){const p=RW[i-1],q=RW[i],f=(X-p[0])/(q[0]-p[0]);return[p[2]+(q[2]-p[2])*f,p[3]+(q[3]-p[3])*f,(p[1]+(q[1]-p[1])*f)];}return[u,.25,.4];},
      py=(x,z)=>{const[lo,b,hi]=un(z),m=(lo+hi)/2,h=(hi-lo)/2;return YY(m-h*Math.sqrt(Math.max(0,1-(x/b)*(x/b))));};
      const blatt=(x0,x1,d)=>{const p=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=zA+(zB-zA)*j/nz;p.push(x,py(x,z)-d,z);}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,c=a+nx+1;ix.push(a,a+1,c,a+1,c+1,c);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return g;};
      const weiss=new THREE.MeshStandardMaterial({color:0xf2f2f0,roughness:.3,side:THREE.DoubleSide}),dunkel=new THREE.MeshStandardMaterial({color:0x1b1c1f,roughness:.9,side:THREE.DoubleSide});
      const loch=new THREE.Mesh(blatt(-.088,.088,.0035),dunkel);loch.visible=false;gr.add(loch);const kl=[];
      for(const sd of[1,-1]){const hg=new THREE.Group(),hy=(py(sd*.088,zA)+py(sd*.088,zB))/2,g=blatt(0,sd*.088,.005);g.translate(-sd*.088,-hy,0);hg.position.set(sd*.088,hy,0);hg.add(new THREE.Mesh(g,weiss));hg.visible=false;gr.add(hg);kl.push([hg,sd]);}
      const bein=new THREE.Group();for(const sd of[1,-1]){const o=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.30,8).rotateX(.5),new THREE.MeshStandardMaterial({color:0x9aa0a6,roughness:.4,metalness:.6}));o.position.set(sd*.072,YY(-.33),ZX(2.0));bein.add(o);}rad.add(bein);
      parts.lsFw=p=>{const e=Math.max(0,Math.min(1,(p-.25)/.75)),o=Math.min(1,p/.25);rad.position.y=(1-e)*.315;rad.visible=p>.02;loch.visible=p>.01;for(const[h,sd]of kl){h.visible=p>.01;h.rotation.z=sd*o*1.5;}};parts.lsFw(1);}
    {const tw=wheel(0.1,0.05,gr,0,YY(-0.017),ZX(6.193),0.5);/* 200x50 */parts.wheels.push(tw);const tf=new THREE.Mesh(K.pant([[6.05,-0.06,-0.08,0.003],[6.12,-0.04,-0.1,0.03],[6.3,-0.04,-0.09,0.03],[6.33,-0.05,-0.07,0.003]],0),M.white);gr.add(tf);}
    parts.gear.push({g:gr,fixed:true});
    parts.eye=V(0,1.3,0.27);
    /* 17.7: Segelflugzeuge haben keine Lichter */
    parts.landing=V(0,0.3,-0.1);root.userData.cgShift=-ZX(2.15);body.position.z=-ZX(2.15);
  }
  if(id==='m24')baueM24({body,parts,LV,paintMat,canvasTex,navLights,wing,wheel,wellBox,bellyDoor,gearMats,M,ai:AI});
  if(P.heli)baueHeli(id,{body,parts,root,LV,P,paintMat,canvasTex,navLights,M});
  if(SMALLFG[id]&&!opts.noFG)fgSmall(SMALLFG[id],body,parts,PT,P);
  if(id==='feuer'&&!opts.noFG){const ART={skin:'skin',wing:'wing',flap:'wing',ail:'wing',stab:'stab',elev:'stab',nac:'nac'};feuervogel(body,parts,{AI,CT:canvasTex,teile:fgData('cl415').parts.filter(q=>ART[q.k]).map(q=>[q.n,ART[q.k],q.b])});}
  if(LV&&LV.tpl==='schwarz')nachtAll(body);
  delete parts.fgWinSpec;delete parts.fgCk;
  if(id==='fl18')buildFighter(body,parts,LV);if(id==='fl35'){baueF35({body,parts,AI,CT:canvasTex});dampf(body,parts);
    parts.lights=navLights(body,[{p:[-5.33,.28,1.05],c:[1,.05,.05],s:.7},{p:[5.33,.28,1.05],c:[.05,1,.2],s:.7},{p:[0,.9,5.6],c:[1,1,1],s:.5},{p:[-2.13,2.30,5.9],c:[1,1,1],strobe:1,s:.5},{p:[2.13,2.30,5.9],c:[1,1,1],strobe:1,s:.5}]);parts.eye=new THREE.Vector3(0,1.06,-5.47);parts.landing=new THREE.Vector3(0,-1.1,-4.8);parts.body=body;}
  if(id==='fl18')parts.tueren=[{art:'haube',P:[-.30,1.18],winkel:.62,teile:b=>{const q=new THREE.Box3();return b.children.filter(m=>{if(!m.isMesh||!m.visible)return false;m.geometry.computeBoundingBox();q.copy(m.geometry.boundingBox);return q.min.y>.8&&q.max.y>1.6&&q.min.z>-4;});}}];/* 17.19 (166): Haube hinten angeschlagen */
  if(id==='feuer'){const rund=(z,y,b,h,r)=>{const P=[];for(const[cx,cy,a0]of[[z+b-r,y+r,-90],[z+b-r,y+h-r,0],[z+r,y+h-r,90],[z+r,y+r,180]])for(let i=0;i<=5;i++){const a=(a0+i*18)*Math.PI/180;P.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}return P;},haut=b=>b.children.filter(m=>m.isMesh&&m.material.isMeshPhysicalMaterial&&m.material.map&&!m.material.transparent);
    parts.tueren=[{s:-1,U:rund(-4.14,-.34,1,1.33,.12),art:'schwenk',winkel:1.7,haut,futter:1},{s:-1,U:rund(3.66,-.06,.92,1.1,.1),art:'schwenk',winkel:1.6,haut,futter:1},{s:1,U:rund(3.66,-.06,.92,1.1,.1),art:'schwenk',winkel:1.6,haut,futter:1}];parts.tuerRaum=feuerRaum;}
  if(AIRLINER[id])buildAirliner(AIRLINER[id],body,parts,root,P);
  body.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.userData.nc)o.castShadow=true;});
  // Landescheinwerfer: KEIN eigenes Licht im Modell (jede Änderung der Lichterzahl übersetzt alle Shader neu = sekundenlanges Einfrieren).
  // Nur Markierungen; das eine echte Scheinwerferlicht der Szene folgt dem eigenen Flugzeug (main.js LAND).
  if(opts.landingLight){const a=new THREE.Object3D(),b=new THREE.Object3D();a.position.copy(parts.landing);b.position.copy(parts.landing).add(new THREE.Vector3(0,-2.4,-25));body.add(a,b);parts.spot={intensity:0,at:a,to:b};}
  if(parts.fg){for(const k of ['fgSk','fgPatch','fgWG','fgSkinG'])delete parts[k];/* nur beim Bauen gebraucht – sonst blieben alle Hautteile eigene Netze */fgGearAnimate(parts,{onGround:true},1,x=>Math.min(1,Math.max(0,x)),1);}for(const d of parts.fjDoors||[])d.g.rotation[d.ax]=d.a;// Grundstellung: ausgefahren, Klappen zu
  // Räder genau auf Bodenhöhe (gearH): Fahrwerksbeine entsprechend verschieben
  if(parts.wheels&&parts.wheels.length&&!P.heli){root.updateMatrixWorld(true);let wMin=1e9;const bx=new THREE.Box3();for(const w of parts.wheels){bx.setFromObject(w,true);wMin=Math.min(wMin,bx.min.y);}
    // je Fahrwerk einzeln (vorher gemeinsam: ein zu langes Bugfahrwerk hob alle Hauptfahrwerke an – Räder schwebten)
    const own=new Map();for(const gg of parts.gear||[])if(gg.g&&!gg.fixed){let m=1e9;gg.g.traverse(o=>{if(parts.wheels.includes(o)){bx.setFromObject(o,true);m=Math.min(m,bx.min.y);}});if(m<1e8)own.set(gg,m);}
    if(own.size){for(const [gg,m] of own){const d=-P.gearH-m;if(Math.abs(d)>0.01&&Math.abs(d)<1.5)gg.g.position.y+=d;}const d=-P.gearH-wMin;if(Math.abs(d)>0.01&&Math.abs(d)<1.5)for(const gg of parts.gear||[])if(gg.g&&!gg.fixed&&!own.has(gg))gg.g.position.y+=d;}
    else{const d=-P.gearH-wMin;if(Math.abs(d)>0.01&&Math.abs(d)<1.5)for(const gg of parts.gear||[])if(gg.g&&!gg.fixed)gg.g.position.y+=d;}}
  for(const gg of parts.gear||[])if(gg.g)gg.g.userData.y0=gg.g.position.y;
  // 15.27 (28x): Aufstandspunkte je Fahrwerksbein (Modellrahmen) – damit stellt flight.js das Flugzeug auf die Räder statt auf den Schwerpunkt
  if(parts.wheels&&parts.wheels.length&&!P.heli){root.updateMatrixWorld(true);const own=new Map(),bx=new THREE.Box3(),W3=[];
    const legs=[...(parts.gear||[]).filter(q=>q.g),...(parts.fj?parts.fj.legs:[]),...(parts.fg?parts.fg.legs:[])];
    for(const w of parts.wheels){let l=null;for(const q of legs){let o=w;while(o&&o!==q.g)o=o.parent;if(o){l=q;break;}}bx.setFromObject(w,true);if(bx.isEmpty())continue;const cz=(bx.min.z+bx.max.z)/2;if(l){if(l.cz0==null){l.cz0=cz;l.cz1=cz;}l.cz0=Math.min(l.cz0,cz);l.cz1=Math.max(l.cz1,cz);}W3.push([w,l,bx.clone()]);}
    for(let [w,l,bx] of W3){if(l&&l.cz1-l.cz0>1.2&&!l.bg)l=null;/* ein Teil mit allen Rädern (kleine Flugzeuge): je Rad ein eigener, starrer Punkt */const k=l||w;let c=own.get(k);if(!c)own.set(k,c={l,n:0,x:0,z:0,y:1e9});c.n++;c.x+=(bx.min.x+bx.max.x)/2;c.z+=(bx.min.z+bx.max.z)/2;c.y=Math.min(c.y,bx.min.y);}
    const C=[...own.values()].map(c=>({l:c.l,x:c.x/c.n,y:c.y,z:c.z/c.n,mv:!!(c.l&&!c.l.fixed),ol:c.l&&c.l.oleo||0}));const zm=Math.max(...C.map(c=>c.z)),zn=Math.min(...C.map(c=>c.z));
    for(const c of C)c.nose=zm-zn>1.2&&c.z<(zm+zn)/2;
    if(C.length&&C.some(c=>!c.nose))parts.contacts=C;}
  if(KTUER[id])kleinTueren(id,body);
  if(!AI)hautNah(id,body,P);
  root.userData.parts=parts;root.userData.spec=P;
  return root;
}
// 17.20 (Punkte 139, 195): echte Türen für Föhn, T-12 und M-24 (jettuer.js), Lage in den Achsen des Modells. Vordere Türe genau auf der Fuge, an der sie beim Einsteigen aufgeht (tuer.js)
const KTUER={foehn:[{z:-7.9465,y:-.02,b:.813,h:1.756,t:'I',r:.13},{z:9.754,y:.27,b:.813,h:1.7,t:'I',r:.13}],
  titlis:[{z:-2.680,y:.2615,b:.646,h:1.411,t:'K',r:.06,s:[-1],griff:[.12,.32],sch:-1},{z:.5788,y:.240,b:1.41,h:1.454,t:'L',r:.06,s:[-1],griff:[.38,-.45],sch:1,fenster:{u:-.261,v:.262,b:.37,h:.43}}],
  m24:[{z:-3.3995,y:.1215,b:.663,h:1.477,t:'K',r:.09,s:[-1],griff:[-.2,.02],sch:-1},{z:-.58,y:.375,b:.49,h:.7,t:'III',r:.12,s:[1],fenster:{u:0,v:.007,b:.35,h:.47}},{z:2.775,y:.13,b:1.25,h:1.3,t:'K',r:.09,s:[-1],griff:[0,-.45],sch:1}]};
function kleinTueren(id,body){const key='tuer|'+id;let m0=null,l=0;body.traverse(o=>{if(!o.isMesh||!o.material.isMeshPhysicalMaterial||!o.material.map)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,d=b.max.z-b.min.z;if(b.min.x<-.3&&b.max.x>.3&&d>l){l=d;m0=o;}});if(!m0)return;let T=FGG[key];
  if(!T){const dz=m0.position.z,G=body.children.filter(o=>o.isMesh&&o.material===m0.material&&o.geometry.attributes.uv).map(o=>[o.geometry,o.position.z]),H=haut(G),K=G.map(([g,z])=>{const k=g.clone(),p=k.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));return[k,z];}),HL=haut(K);H.mitUV=HL.mitUV=true;let alt=[0,0];
    /* Türen, die bis fast zum Scheitel reichen: Höhen in Winkel um die Rumpfmitte umrechnen */const ym=.05,ph=(y,z)=>Math.atan2(H(y,z,1,0)??.3,y-ym),tl=KTUER[id].map(t=>{if(id==='foehn')return t;const o=ph(t.y+t.h/2,t.z),u=ph(t.y-t.h/2,t.z),m=(o+u)/2,R0=H(ym,t.z,Math.sin(m),Math.cos(m)),f=t.fenster,v=y=>(m-ph(t.y+y,t.z))*R0;return{...t,a:m/6.2831853,h:(u-o)*R0,...(f?{fenster:{...f,v:v(f.v),h:v(f.v+f.h/2)-v(f.v-f.h/2)}}:0)};});
    T=FGG[key]=jetTueren({H,HL,yc:()=>ym,n0:0,L:1,tueren:tl,uv:(x,y,z)=>{const h=x>0?H:HL,l=Math.hypot(x,y)||1;h(0,z,Math.abs(x)/l,y/l);if(h.uv)alt=h.uv;return alt;}});for(const[k]of K)k.dispose();if(T.haut&&dz)T.haut.translate(0,0,-dz);}
  const S=jetTuerStoffe();for(const q in T)if(T[q]){const o=new THREE.Mesh(T[q],q==='haut'?m0.material:S[q]);if(q==='haut')o.position.copy(m0.position);if(q==='schrift')o.renderOrder=2;o.receiveShadow=true;body.add(o);}}
// 17.1 (Punkt 98): Bleche, Nieten und Wellen aus der Nähe (nahhaut.js) auf alle Lackflächen
const NAHART={fl18:'jagd',alpina:'blech',titlis:'blech',m24:'blech',porter:'blech',feuer:'blech',rega:'heli',e160:'heli',saentis:'glatt',segler:'glatt',ju52:'glatt'};
function hautNah(id,body,P){const C=AIRLINER[id],art=C||id==='foehn'?'linie':NAHART[id];if(!art)return;const R=C?C.R:id==='foehn'?1.78:1,M=new Set(),LW=new Set();body.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))if(m){M.add(m);if(art==='linie'&&Array.isArray(o.material)&&m.map)LW.add(m);}});
  for(const m of M){if(m.__nah||m.transparent&&m.opacity<1)continue;const k=typeof m.customProgramCacheKey==='function'?m.customProgramCacheKey():'';if(/^fighter/.test(k))nahhaut(m,'jagd',{pos:'vBp',nor:'vBn'});else if(LW.has(m)&&!(m.clearcoat>0))nahhaut(m,'fin',{R});else if(m.userData.nahart)nahhaut(m,m.userData.nahart,m.userData.nahopt||{R});else if(/^fgskin/.test(k)||m.isMeshPhysicalMaterial&&m.clearcoat>0||m.userData.lack)nahhaut(m,art,{R,loch:m.userData.loch,lochZ:m.userData.lochZ});}}

// Abgestellte Flugzeuge: alle starren Teile je Material zu einem Mesh zusammenfassen (viel weniger Draw-Calls)
// 15.0: eigenes Flugzeug – unbewegliche Teile gleicher Materialien zusammenfassen (vorher ~300 Zeichenaufrufe inkl. Schatten nur fürs eigene Flugzeug).
// Alles, was in parts steht (Fahrwerk, Klappen, Ruder, Fans, Lichter …), bleibt einzeln und beweglich. Kleine Teile werfen keinen Schatten mehr.
export function optimizeModel(root){const P=root.userData.parts||{},body=root.children[0];if(!body)return root;vorbereiten(root);const keep=new Set();
  const mark=(v,d)=>{if(!v||d>4)return;if(v.isObject3D){v.traverse(o=>keep.add(o));for(let q=v;q;q=q.parent)keep.add(q);return;}if(v.isMaterial||v.isTexture||typeof v!=='object')return;
    if(Array.isArray(v)){for(const e of v)mark(e,d+1);return;}for(const k of Object.keys(v))mark(v[k],d+1);};
  for(const k of Object.keys(P))if(k!=='body')mark(P[k],0);
  body.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(body.matrixWorld).invert(),groups=new Map(),drop=[];
  for(const o of body.children){if(keep.has(o)||!o.isMesh||!o.visible||o.isInstancedMesh||Array.isArray(o.material)||o.children.length||o.material.transparent||o.material.alphaTest>0||o.name)continue;
    if(!o.geometry.index&&!P.fj&&(!o.visible||Object.keys(o.userData).length||o.renderOrder||o.layers.mask!==1||o.geometry.drawRange.count!==Infinity||o.material.userData.bp))continue;/* 15.52: auch Netze ohne Index zusammenfassen (vorher einzeln: 45 Zeichenaufrufe mehr) */
    const g=o.geometry.clone();if(!g||!g.attributes.position||!g.attributes.normal)continue;
    if(!g.index){const n=g.attributes.position.count,ix=new (n>65535?Uint32Array:Uint16Array)(n);for(let i=0;i<n;i++)ix[i]=i;g.setIndex(new THREE.BufferAttribute(ix,1));}/* 15.26: F/L-18D – 60 Hautteile ohne Index zu einem Netz */
    const vc=o.material.vertexColors;for(const k of Object.keys(g.attributes))if(!(['position','normal','uv'].includes(k)||(vc&&k==='color')))g.deleteAttribute(k);/* 15.22: ohne color-Attribut wäre vertexColors schwarz (28e) */if(vc&&!g.attributes.color)g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.morphAttributes={};
    const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);g.applyMatrix4(m);if(m.determinant()<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t;}}
    const key=o.material.uuid+(o.castShadow?'s':'');if(!groups.has(key))groups.set(key,{mat:o.material,cs:o.castShadow,gs:[]});groups.get(key).gs.push(g);drop.push(o);}
  const done=new Set();for(const [key,{mat,cs,gs}] of groups){if(gs.length<2){gs.forEach(g=>g.dispose());continue;}const mg=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!mg)continue;const mm=new THREE.Mesh(mg,mat);mm.castShadow=cs;mm.receiveShadow=true;body.add(mm);done.add(key);}
  for(const o of drop){if(done.has(o.material.uuid+(o.castShadow?'s':'')))body.remove(o);}
  // 15.26 (28v): auch innerhalb beweglicher Gruppen (Fahrwerksbeine, Ruder) gleichfarbige Teile zusammenfassen – nur Teile, die niemand einzeln bewegt
  const ref=new Set(),col=(v,d)=>{if(!v||d>4||typeof v!=='object'||v.isMaterial||v.isTexture||v.isBufferGeometry)return;if(v.isObject3D){ref.add(v);return;}if(Array.isArray(v)){for(const e of v)col(e,d+1);return;}for(const k of Object.keys(v))col(v[k],d+1);};
  col(P,0);const par=[];body.traverse(o=>{if(o!==body&&o.children.length>2)par.push(o);});
  for(const pr of par){const G=new Map();for(const o of pr.children){if(ref.has(o)||!o.isMesh||o.isInstancedMesh||o.children.length||!o.visible||Array.isArray(o.material)||o.material.transparent||o.material.alphaTest>0||o.material.userData.bp||o.name||o.layers.mask!==1||Object.keys(o.userData).length||!o.geometry.index||!o.geometry.attributes.normal||o.renderOrder)continue;
      if(o.geometry.attributes.color||o.material.vertexColors||Object.keys(o.geometry.attributes).some(k=>!['position','normal','uv'].includes(k))||o.geometry.drawRange.count!==Infinity)continue;const k=o.material.uuid;if(!G.has(k))G.set(k,[]);G.get(k).push(o);}
    for(const L of G.values()){if(L.length<2)continue;const gs=L.map(o=>{o.updateMatrix();const g=o.geometry.clone();if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.morphAttributes={};g.applyMatrix4(o.matrix);if(o.matrix.determinant()<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t;}}return g;}),mg=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!mg)continue;
      const mm=new THREE.Mesh(mg,L[0].material);mm.castShadow=L.some(o=>o.castShadow);mm.receiveShadow=true;for(const o of L)pr.remove(o);pr.add(mm);}}
  root.traverse(o=>{if(o.isMesh&&o.castShadow){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<1.2)o.castShadow=false;}});
  return root;}
export function bakeModel(root){
  root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),drop=[];
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent||Array.isArray(o.material)||o.layers.mask===2)return;let v=true;for(let q=o;q&&q!==root;q=q.parent)if(!q.visible){v=false;break;}
    if(!v){drop.push(o);return;}
    const g=o.geometry.clone();const vc=o.material.vertexColors;for(const k of Object.keys(g.attributes))if(!(['position','normal','uv'].includes(k)||(vc&&k==='color')))g.deleteAttribute(k);/* 15.22: ohne color-Attribut wäre vertexColors schwarz (28e) */if(vc&&!g.attributes.color)g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));
    if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    if(!g.index){const n=g.attributes.position.count,ix=new (n>65535?Uint32Array:Uint16Array)(n);for(let i=0;i<n;i++)ix[i]=i;g.setIndex(new THREE.BufferAttribute(ix,1));}
    g.morphAttributes={};const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);g.applyMatrix4(m);if(o.material.userData.bp){g.setAttribute('bpos',g.attributes.position.clone());g.setAttribute('bnrm',g.attributes.normal.clone());}/* F/L-18D-Ruder */
    if(m.determinant()<0){const a=g.index.array;for(let k=0;k<a.length;k+=3){const t=a[k];a[k]=a[k+1];a[k+1]=t;}}
    const cs=o.material.clipSrc,mt=cs||o.material;if(cs){// 15.43: über der Flügeloberseite liegende Dreiecke weglassen
      const T=o.material.clipTop,bm=new THREE.Matrix4().copy(o.material.clipBody.matrixWorld).invert().multiply(root.matrixWorld),p=g.attributes.position,a=g.index.array,I=[],v=new THREE.Vector3(),up=new Uint8Array(p.count);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(bm);up[i]=v.y>T.at(v.x,v.z)?1:0;}
      for(let i=0;i<a.length;i+=3)if(!(up[a[i]]||up[a[i+1]]||up[a[i+2]]))I.push(a[i],a[i+1],a[i+2]);if(I.length<a.length){if(!I.length){drop.push(o);return;}g.setIndex(I);if(!(g.index.array instanceof Uint32Array)&&p.count>65535)g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));}}
    const k=mt.uuid;if(!groups.has(k))groups.set(k,{mat:mt,gs:[]});groups.get(k).gs.push(g);drop.push(o);});
  root.traverse(o=>{if(o.isMesh&&o.layers.mask===2&&!drop.includes(o))drop.push(o);});for(const o of drop)o.parent&&o.parent.remove(o);
  for(const {mat,gs} of groups.values()){const mg=mergeGeometries(gs,false);if(!mg)continue;const mm=new THREE.Mesh(mg,mat);mm.castShadow=true;root.add(mm);gs.forEach(g=>g.dispose());}
  root.userData.baked=true;return root;}

// Animation der Teile
export function animateModel(root,st,t,dt){
  const p=root.userData.parts,P=root.userData.spec;if(!p)return;
  const fl=(st.flapPos||0);if(p.schoepf)schoepfTakt(p,st.schoepf,dt||.016);
  if(p.flaps&&p.flaps.length&&p.flaps[0].R.userData.fow)klappenLauf(p,fl);else for(const f of (p.flaps||[]))for(const m of [f.R,f.L]){m.rotation.x=fl*(m.userData.maxRot||0.42);m.position.z=fl*(m.userData.ext||0);if(m.userData.drop)m.position.y=-fl*m.userData.drop;}// voll ≈ 24° (vorher 34°: Klappen und Kanus hingen bis zu den Rädern)
  if(p.ailR){p.ailR.rotation.x=(st.ail||0)*0.35;p.ailL.rotation.x=-(st.ail||0)*0.35;}
  if(p.elevR){p.elevR.rotation.x=-(st.elev||0)*0.4;p.elevL.rotation.x=-(st.elev||0)*0.4;}
  if(p.rud)p.rud.rotation.x=-(st.rud||0)*0.45;
  if(p.rud2)p.rud2.rotation.x=p.rud.rotation.x;if(p.lef)for(const m of p.lef)m.rotation.x=-fl*0.35;/* F/L-18D: zweites Seitenruder, Vorflügel hängen mit den Klappen */
  for(const e of p.surfX||[]){const m=p[e.key+'R'];if(m){e.R.rotation.x=m.rotation.x;e.L.rotation.x=p[e.key+'L'].rotation.x;}}
  const gp=st.gearPos??1,SM=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},gEi=o=>gp>=0.999?1:gp<=0.001?0:SM((gp-0.19-o)/0.54),gE=gEi(0.03),dO=SM(Math.min(gp/0.18,(1-gp)/0.18));
  /* 15.24 (28j): wie beim Vorbild – zuerst öffnen die Klappen ganz, dann schwenken die Beine leicht versetzt (Bug zuerst, dann links, rechts), danach schliessen die Klappen */
  // Drehgestell: in der Luft vorne hoch (~11°), am Boden flach
  p.bogT=(p.bogT??0)+(((st.onGround===false&&gp>0.5)?0.19:0)-(p.bogT??0))*Math.min(1,(dt||0.016)*3);
  // 28x: jedes Bein so weit ein- oder ausfedern, dass seine Räder genau auf dem Boden stehen (st.h = Höhe des Flugzeugs über Boden, st.q = Lage)
  if(p.contacts){const on=st.h!=null&&gp>0.98;for(const c of p.contacts){if(!c.l)continue;c.l.ct=0;if(!on)continue;_ct.set(c.x,c.y,c.z).applyQuaternion(st.q);const d=-_ct.y-st.h;// > 0: Rad steckt im Boden
      c.l.ct=st.onGround!==false?Math.max(-Math.max(c.ol,0.04)*1.1,Math.min(0.75,d)):Math.max(0,d);c.l.gap=Math.max(0,-d);}
    if(on){if(st.onGround!==false)p.bogT=-(st.pitch||0);else{let g0=9;for(const c of p.contacts)if(c.l&&!c.nose)g0=Math.min(g0,Math.max(0,(c.l.gap||0)-(c.l.ext||0)*c.ol));p.bogT=Math.min(p.bogT,g0*0.3-(st.pitch||0));}}}
  for(const g of p.gear){if(g.fixed)continue;g.g.visible=gp>0.02||!!g.stowVis;
    if(g.off==null)g.off=g.axis==='x'?(Math.abs(g.g.position.x)<0.1&&g.steer?0.08:0.05):g.g.position.x>0?0:0.06;const gE=gEi(g.off);
    // Federbein: in der Luft entlastet und ausgefedert (länger), beim Aufsetzen drückt es sich zusammen
    if(g.lo){g.ext=(g.ext||0)+((st.onGround===false?1:0)-(g.ext||0))*Math.min(1,dt*(st.onGround===false?1.5:12));
      const H=st.h!=null&&gp>0.98&&g.ct!=null;if(H&&st.onGround!==false)g.ext=0;
      g.lo.position.y=H?(st.onGround!==false?g.ct:g.ct||-Math.min((g.ext||0)*(g.oleo||0),g.gap||0)):-(st.susp||0)-(g.tele||0)*(1-gE)-(g.ext||0)*(g.oleo||0);const a=(1-gE)*(g.amax||Math.PI/2);if(g.axis==='x')g.g.rotation.x=a*g.dir;else g.g.rotation.z=a*g.dir;
      if(g.bg)g.bg.rotation.x=p.bogT*gE+Math.sin(Math.PI*(1-gE))*0.22;/* Drehgestell kippt beim Ein-/Ausfahren deutlich und liegt eingefahren gerade im Schacht */if(g.steer)g.steer.rotation.y=(st.nws||0)*0.9*gE;continue;}
    if(g.lift!=null&&g.yL==null)g.yL=g.g.position.y;
    if(g.g.userData.y0!=null)g.g.position.y=g.g.userData.y0+(st.h!=null&&gp>0.98&&g.ct!=null?g.ct:-(st.susp||0));else if(g.lift!=null)g.g.position.y=g.yL;
    if(g.lift!=null){g.g.position.y+=(1-gE)*g.lift;if(g.liftX){if(g.xL==null)g.xL=g.g.position.x;g.g.position.x=g.xL+(1-gE)*g.liftX;}}
    const a=(1-(g.lift!=null||g.seq?gE:gp))*(g.amax||Math.PI/2);if(g.axis==='x')g.g.rotation.x=a*g.dir;else g.g.rotation.z=a*g.dir;}
  for(const q of p.legDoors||[]){const G=p.gear[q.gi];if(!G)continue;const e=gEi(G.off||0),k=1-e;q.d.position.x=q.sg*(q.dx+(Math.min(q.dx*1.5,Math.max(0.05,q.dr))-q.dx)*k);q.d.rotation.z=-q.sg*((q.tilt-(G.amax||q.tilt))*k);}
  for(const d of p.mdoors||[]){const o=d.mit?SM(gp/0.18):dO;/* mit: bleibt offen, solange das Bein draussen ist */d.g.visible=o>0.01;d.g.rotation.z=d.a*o;}
  if(p.fg)fgGearAnimate(p,st,gp,SM,dt||0);
  if(p.f35)f35Takt(p,st,gp,SM,fl,dt||0);else if(p.fj)fjAnimate(p,st,gp,SM,fl,dt||0);
  if(p.fgNdoor)for(const o of p.fgNdoor)o.visible=gp<=0.02;for(const w of p.mwells||[]){if(w.face){/* 15.0.3: eingefahren ist der Bauch geschlossen – keine Radscheiben/Ringe mehr (Rückmeldung Luis) */w.face.visible=false;w.m.visible=gp>0.02;if(w.rim)w.rim.visible=gp>0.02;}else{w.m.visible=w.open||(gp>0.02&&(w.mit||dO>0.01));if(w.u){if(w.m.visible)w.u.set(...w.r);else w.u.set(1,0,1,0);}}}
  const rpm=st.rpm||0;
  if(p.rotor){const r=st.rpm||0;p.rotor.g.rotation.y+=(r*38)*dt;const fast=r>0.45;if(p.rotor.wisch){p.rotor.bl.visible=!fast;p.rotor.disc.visible=fast;/* 16.29: verwischte Scheibe, scheint langsam zu drehen */if(fast)p.rotor.disc.rotation.y=-p.rotor.g.rotation.y+(p.rotor.w=(p.rotor.w||0)+dt*2.6);if(p.fenW){p.fenW.ws.visible=fast;for(const b of p.fenW.bl)b.visible=!fast;}}else{p.rotor.bl.visible=!fast||Math.random()<0.15;p.rotor.disc.visible=fast;}}
  if(p.heliFw){const k=SM(gp);for(const q of p.heliFw){q.g.rotation[q.ax]=(1-k)*q.w;q.g.visible=gp>0.02;}}
  for(const pr of p.props){pr.g.rotation.z+=(rpm*95+2)*dt*(rpm>0.01?1:0);const fast=rpm>0.18;pr.bl.visible=!fast;pr.disc.visible=fast;}
  for(const f of p.fans)f.rotation.z+=rpm*80*dt;
  if(p.fanBlur){const k=Math.min(1,Math.max(0,(rpm-0.16)/0.3));for(const q of p.fanBlur){q.w.visible=k>0.01;q.w.material.opacity=0.82*k;}}/* 16.28: drehende Schaufeln verwischen */
  if(p.wheels&&st.groundSpeed!==undefined)for(const w of p.wheels)w.rotation.x-=st.groundSpeed*dt/(w.userData.r||0.4);
  if(p.cabin&&st.night!==undefined)for(const m of p.cabin)m.emissiveIntensity=st.night*1.1;
  if(p.lights&&st.night!==undefined)p.lights.u.uI.value=lichtPos(st.night);
  if(p.props&&st.night!==undefined)for(const pr of p.props)if(pr.disc){pr.disc.material.color.setScalar(Math.max(0.004,1-1.9*st.night));pr.disc.material.opacity=(1-0.55*Math.min(1,st.night*1.8))*(st.innen?0.38:1);/* 17.25: vom Pilotensitz aus ist die Scheibe kaum zu sehen */}/* 17.7 (120): die Propellerscheibe leuchtete nachts als heller Bogen */
  if(p.lights){const c=p.lights.P.geometry.attributes.gcol;p.lights.pts.forEach((q,k)=>{if(q.beacon){const on=(t%1.3)<0.12;c.setXYZ(k,on?1:0.05,on?0.12:0,on?0.05:0);}
      else if(q.strobe){const ph=t%1.2,on=ph<0.05||(ph>0.14&&ph<0.18);{const h=st.night<0.25?5:1.6;c.setXYZ(k,on?h:0,on?h:0,on?h*1.05:0);}}});c.needsUpdate=true;}
  if(p.spot)p.spot.intensity=st.landingLight?600:0;
  // Bremsen glühen nach harter Bremsung (eigene Materialkopie nur für dieses Flugzeug)
  if(st.brakeGlow!=null&&p.wheels){if(!p.hubM&&st.brakeGlow>0.01){p.hubM=M.hub.clone();p.hubM.emissive=new THREE.Color(0xff4a10);for(const w of p.wheels)w.traverse(o=>{if(!o.isMesh)return;if(o.material===M.hub)o.material=p.hubM;else if(o.material.clipSrc===M.hub){p.hubC=o.material;p.hubC.emissive=p.hubM.emissive;}});}
    if(p.hubM)p.hubM.emissiveIntensity=st.brakeGlow*2.2;if(p.hubC)p.hubC.emissiveIntensity=st.brakeGlow*2.2;}
  if(p.taxi)for(const m of p.taxi)m.material.emissiveIntensity=st.taxiLight?3:0;
  // 15.25 (28r): gleichmässige Stellgeschwindigkeit (Hydraulik, ganz offen in rund 1 s) mit weichem Anfang und Ende statt ruckartigem Anspringen
  if(p.spoilers)for(const q of p.spoilers){const tgt=!st.spoiler?0:st.airbrake?(q.air?1:0):1,v0=q.v||0,u0=q.u||0,d=tgt-u0,vm=Math.sign(d)*Math.min(st.spoiler?1.1:0.8,Math.sqrt(2*4*Math.abs(d)));
    let v=v0+Math.max(-4*dt,Math.min(4*dt,vm-v0)),u=u0+v*dt;if(Math.abs(tgt-u)<0.004||(tgt-u)*d<0){u=tgt;v=0;}q.u=u;q.v=v;if(st.spoiler)q.mx=st.airbrake?0.45:(q.mx||0)+((0.85)-(q.mx||0))*(q.mx?Math.min(1,dt*3):1);
    q.m.quaternion.setFromAxisAngle(q.ax,-q.sg*u*(q.mx||0));if(q.t)q.t.visible=u>0.02;}
  if(p.lsFw)p.lsFw(st.gearPos??1);
  if(p.revs){const tgt=st.rev?1:0;p.rvPos=(p.rvPos||0)+(tgt-(p.rvPos||0))*Math.min(1,dt*2.5);const v=p.rvPos>0.02;for(const c of p.revs)c.stell(p.rvPos,v);}
  if(p.sh)bremsenBewegen(p,st.airbrake||st.spoiler?1:0,dt||0.016);
  if(p.abrake&&!p.fj){p.abP=(p.abP||0)+(((st.airbrake||st.spoiler)?1:0)-(p.abP||0))*Math.min(1,(dt||0.016)*3);p.abrake.rotation.x=p.abP*0.85;}
  if(p.vap){const M=st.mach||0,k=Math.max(0,1-Math.abs(M-0.99)/0.05);p.vap.visible=k>0.01;p.vap.material.opacity=k*0.8;}
  if(p.duese)duesenTakt(p.duese,st,t,dt);
  if(p.heat){HEAT_U.uT.value=t;HEAT_U.uA.value=Math.max(0,(st.thr??rpm)-0.25)*0.22;for(const h of p.heat)h.visible=HEAT_U.uA.value>0.004;}
  if(p.ndoors)for(const d of p.ndoors){d.g.visible=p.mdoors?dO>0.01:true;d.g.rotation.z=d.sd*(p.mdoors?dO:gp)*1.45;}
}
// für Werkzeuge (tools/dev): Rumpfprofil und Scheiben-Layout nachrechnen
export const __acTest={fgWingProf,fgData,fgGeo,AIRLINER,prof,halfW,lerpProf,yOff,paneLayout};
