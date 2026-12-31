# FlightGear-Modell (AC3D) -> js/<name>fg.js für das Spiel (allgemeine Fassung von fg_a350.py)
# Aufruf: python3 tools/fg_model.py a343 <A340-313X.ac>
# Teile je Art: skin (Lackierung per Abwicklung), win, glass, mask, grey, inner, wing, stab, fin, rud, elev, ail, flap, spoil
import sys,json,base64,struct,math,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from fg_ac import parse
CFG={
 # Feuerwehr FV-515 = Canadair CL-415 aus FGMEMBERS/Bombardier-415 (GPL v2, Emmanuel Baranger); Rahmen wie das eigene Modell (kit: z = x+2,21, y = y+2,31)
 'cl415':{'var':'CL415FG','file':'cl415fg.js','src':'FlightGear Bombardier 415 (FGMEMBERS, Emmanuel Baranger), GPL v2','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':-2.21,'YC':-2.31,'L':19.36,'NOSEZ':-7.7,'skinCrease':45,
  'YCP':[(0,-0.01),(0.75,-0.2),(1.5,-0.13),(2.25,0.08),(3,0.03),(8.42,0.14),(10,0.22),(13,0.4),(16,0.57),(19.36,0.72)],
  'split':[('fuselage','finpart',lambda x,y,z:x>4.5 and y>1.3),('profondeur','elevG',lambda x,y,z:z>0)],
  'K':{'skin':['fuselage','porteA','porteB','porteC','porteD','porteG','trappeD','trappeG','trappeDE','trappeDI','trappeGE','trappeGI'],
       'glass':['vitres','vitreporteA','vitreporteB','vitreporteC'],'inner':['trous'],
       'nac':['moteurs','flotteurD','flotteurG'],'wing':['ailes','surailes'],'stab':['derive'],'fincol':['derive2'],
       'fin':['finpart'],'rud':['direction'],'elev':['profondeur','elevG'],'ail':['aileronD','aileronG'],'flap':['voletD','voletG']},
  'rig':{'fin':'finpart','rud':'direction','elev':['profondeur','elevG'],'ail':['aileronD','aileronG'],'flaps':[['voletD','voletG']],'spoil':[]}},
 # Titlis T-12 NGX = Pilatus PC-12 aus FGMEMBERS/PC-12 (GPL v2, Emmanuel Baranger); Rahmen wie das eigene Modell (z = x, y = y+0,413)
 'pc12':{'var':'PC12FG','file':'pc12fg.js','src':'FlightGear Pilatus PC-12 (FGMEMBERS, Emmanuel Baranger), GPL v2','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':0.0,'YC':-0.413,'L':11.94,'NOSEZ':-6.59,'skinCrease':45,
  'YCP':[(0,0.01),(0.29,-0.1),(0.79,-0.12),(1.39,-0.13),(1.99,-0.1),(2.59,0.04),(3.19,0.17),(7.39,0.19),(8.39,0.27),(9.89,0.42),(11.39,0.47),(11.94,0.42)],
  'split':[('vitres','vitresKabine',lambda x,y,z:x>-3.2),('fuselage','finpart',lambda x,y,z:x>3.6 and y>0.75),('profondeur','elevG',lambda x,y,z:z>0)],
  'K':{'skin':['fuselage','porte','baie','porteAD','porteAG','porteD','porteG'],'glass':['vitrebaie'],'inner':['trous'],  # Cockpitscheiben: eigene (nach Fotos), auf die Haut gelegt
      
       'nac':['ailes3','ajout'],'grey':['antennes','echappe'],'wing':['ailes','bosse'],'stab':['ailes2'],
       'fin':['finpart'],'rud':['direction'],'elev':['profondeur','elevG'],'ail':['aileronD','aileronG'],'flap':['voletD','voletG']},
  'rig':{'fin':'finpart','rud':'direction','elev':['profondeur','elevG'],'ail':['aileronD','aileronG'],'flaps':[['voletD','voletG']],'spoil':[]}},
 # F/L-18D = F/A-18D Hornet aus FGMEMBERS/F-18D (GPL v2, Mathias Froehlich, StuartC / FGUK); Rumpfmitte bei z = 0
 'f18d':{'var':'F18DFG','file':'f18dfg.js','src':'FlightGear F/A-18D Hornet (FGMEMBERS/FGUK, Mathias Froehlich, StuartC), GPL v2','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':-0.29,'YC':0.0,'L':16.5,'skinCrease':60,
  'YCP':[(0,-0.08),(1.5,0.0),(3.5,0.2),(8,0.25),(12,0.2),(16.5,0.12)],
  'drop':r'Light|Carrier|FuelHose|FuelFlap|FluelFlap|CarrierHook|Cap(#|$)|AirbrakeBay',
  'rest':'skin',
  'K':{'glass':['re:^CanopyGlas'],'inner':['re:^CanopyFrameInside','re:GearBay','Intake','APUOutlet','re:^TUBE-PAR'],'dark':['ANTIGLAR01'],
       'metal':['EndPipe','NozzleRing'],'grey':['LeftOuterWing_1','RightOuterWing_1'],
       'door':['re:GearFlap'],
       'gearN':[('gearN',['FrontGear','FrontAxleBar','re:^FrontGearRearSupp','MovableHydraulics','re:^HydraulicsFixed'])],'wheelN':[('wheelN',['FrontWheels'])],
       'gearL':[('gearL',['LeftLowerArm','re:^LeftShock','re:^LeftUpperArm','LiftArm3','Hydraulic2','Arm5','Shock3','Shock3A'])],'wheelL':[('wheelL',['LeftRearWheel'])],
       'gearR':[('gearR',['RightLowerArm','re:^RightShock','re:^RightUpperArm','LiftArm4','Hydraulic3','Arm4','Shock4','Shock3A1'])],'wheelR':[('wheelR',['RightRearWheel'])],
       'stab':[('stabR',['RightStabilizer']),('stabL',['LeftStabilizer'])],'rud':[('rudR',['RightRudder']),('rudL',['LeftRudder'])],
       'ail':[('ailR',['re:^RightAileron']),('ailL',['re:^LeftAileron'])],'flap':[('flapR',['re:^RightFlap']),('flapL',['re:^LeftFlap'])],
       'lef':[('lefR',['InnerRightLeadingEdgeFlap','RightLeadingEdgeFlap']),('lefL',['InnerLeftLeadingEdgeFlap','LeftLeadingEdgeFlap'])],'abrake':[('abrake',['Airbrake'])]},
  'rig':{}},
 # A320neo / A321neo aus FGMEMBERS/A320-family (GPL v2; fredb, curt, mfranz, Ryan Miller, Durk Talsma, janodesbois, F-JJTH, James Turner u. a.)
 # Eine Datei, zwei Rümpfe (Präfix f0: A320, f1: A321), Flügel (Versatz x 15,28 / y −1,06) und Leitwerk in A320-Lage; Varianten im Spiel (fgData)
 'a32n':{'var':'A32NFG','file':'a32nfg.js','src':'FlightGear A320-family (FGMEMBERS; fredb, curt, mfranz, Ryan Miller, Durk Talsma, janodesbois, F-JJTH, James Turner u. a.), GPL v2','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':0.0,'YC':-0.1,'L':37.6,'skinCrease':60,
  'files':[('a320.fuselage.ac',(0,0,0),'f0:'),('a321.fuselage.ac',(0,0,0),'f1:'),('Wings/a320.wings.ac',(15.28,-1.06,0),''),('a320.hstab.ac',(34.1512,0,0),''),('a320.vstab.ac',(32.2536,0,0),'')],
  'variants':{'a20n':{'L':37.6,'nose':2.5,'YCP':[(0,-0.6),(1,-0.6),(1.5,-0.52),(2,-0.32),(2.5,-0.18),(4,-0.04),(5,0),(26,0),(28,0.15),(30,0.35),(32,0.55),(34,0.75),(36,0.92),(37.6,1.03)]},
              'a21n':{'L':44.5,'nose':-1.7,'YCP':[(0,-0.6),(1,-0.6),(1.5,-0.52),(2,-0.32),(2.5,-0.18),(4,-0.04),(5,0),(32.94,0),(34.94,0.15),(36.94,0.35),(38.94,0.55),(40.94,0.75),(42.94,0.92),(44.5,1.03)]}},
  'YCP':[(0,0),(40,0)],
  'K':{'skin':[p+n for p in ('f0:','f1:') for n in ['Fuselage','Belly','Nose','Ports','Cargo1','Cargo2','Cargo3','GearLDoor','GearRDoor','GearNAftDoorL','GearNAftDoorR','GearNDoorC','GearNFwdDoorL','GearNFwdDoorR']+['Door%s%d'%(s,i) for s in 'LR' for i in range(1,5)]],
       'win':['f0:Windows','f1:Windows'],'glass':['f0:CockpitWindows','f1:CockpitWindows'],'mask':['f0:CockpitFrame','f1:CockpitFrame'],'inner':['f0:GearNWell','f1:GearNWell'],
       'wing':['Wings','Wingbox','FairingPylons','Flaps1']+['Slat%s%d'%(s,i) for s in 'LR' for i in range(1,6)]+['Fairing%s%d'%(s,i) for s in 'LR' for i in range(1,4)],
       'stab':['Hstabs','HstabFlapL','HstabFlapR'],'fin':['Vstab'],'rud':[('Rudder',['Rudder_0','Rudder_1'])],'elev':['ElevatorL','ElevatorR'],'ail':['AileronL','AileronR'],
       'flap':['FlapL1','FlapL2','FlapR1','FlapR2'],'spoil':['Spoiler%s%d'%(s,i) for s in 'LR' for i in range(1,6)]},
  'rig':{'fin':'Vstab','rud':'Rudder','elev':['ElevatorR','ElevatorL'],'ail':['AileronR','AileronL'],'flaps':[['FlapR1','FlapL1'],['FlapR2','FlapL2']],
         'spoil':['Spoiler%s%d'%(s,i) for s in 'RL' for i in range(1,6)]}},
 # A380-800 aus FGMEMBERS/A380-omega (GPL v2 seit 2015, Aussenmodell «Ampere.K, I.Cunningham, F.Dalvi, S.Hamilton»); x längs (Nase 7,3), +z = links, Mitte y 6,45
 # Fenster und Türen gibt es im Modell nur als Textur → Fenster kommen vom Spiel (auf die Haut projiziert, C.fgWin)
 'a380':{'var':'A380FG','file':'a380fg.js','src':'FlightGear A380-omega (FGMEMBERS, Ampere.K, I.Cunningham, F.Dalvi, S.Hamilton, N.Muraleedharan), GPL v2','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':43.65,'YC':6.45,'L':72.7,'skinCrease':60,
  'YCP':[(0,-1.73),(1,-1.58),(2,-1.28),(3,-0.95),(4,-0.78),(5,-0.54),(7,-0.1),(9,0),(46,0),(50,0.2),(56,0.64),(60,0.85),(64,1.08),(68,1.47),(70.5,1.7),(72.7,1.8)],
  'K':{'skin':['fuselage_','bodyfairing','bathtub','gear_cover_m_l','gear_cover_m_r']+['gear_cover_r_%s%d'%(s,i) for s in 'lr' for i in (1,2,3)]+['nosegrdoor_%s'%k for k in ('fl','fr','rl','rr')],
       'glass':['windscreen'],'inner':['gearbayL','gearbayR'],'grey':['extras'],
       'wgdoor':['door1B','door2B','door3B','door4B','door1B#2','door2B#2','door3B#2','door4B#2'],
       'wing':['Box01','tipL','tipR','winglet.l','winglet.r']+['%s%s.00%d'%(a,s,i) for a in ('wingseg','leading','trailing') for s in 'LR' for i in range(1,5)]+['slat0%d'%i for i in range(1,7)]+['FTF/M0%d'%i for i in range(1,10)]+['FTF/M010']+['FTF/S0%d'%i for i in range(1,7)],
       'stab':['stabilizer','leading','tips'],'fin':['vstab'],'rud':[('rudder',['lowerrudder','upperrudder'])],
       'elev':[('elevL',['elev1','elev2']),('elevR',['elev3','elev4'])],'ail':[('ailL',['aileron01','aileron02','aileron03']),('ailR',['aileron04','aileron05','aileron06'])],
       'flap':['flap0%d'%i for i in range(1,7)],'spoil':['spoiler%02d'%i for i in range(1,17)]},
  'rig':{'fin':'vstab','rud':'rudder','elev':['elevR','elevL'],'ail':['ailR','ailL'],'flaps':[['flap04','flap03'],['flap05','flap02'],['flap06','flap01']],
         'spoil':['spoiler%02d'%i for i in list(range(9,17))+list(range(1,9))],'ndoor':['nosegrdoor_rl','nosegrdoor_rr']}},
 # 747-8i aus FGMEMBERS/747-8i (GPL v2, «John Williams, Grupo FGBr»); x längs (Nase −33,9), +z = links, Hauptdeck-Mitte y 0,79
 'b748':{'var':'B748FG','file':'b748fg.js','src':'FlightGear 747-8i (FGMEMBERS, John Williams, Grupo FGBr), GPL v2','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':4.35,'YC':0.79,'L':76.5,'innerShrink':0.94,'skinCrease':60,
  'YCP':[(0,-0.4),(3,-0.36),(5,-0.2),(8,0),(46,0),(50,0.02),(53,0.2),(56,0.51),(59,0.78),(62,1.08),(66,1.5),(70,1.95),(74,2.44),(76.5,2.7)],
  'K':{'skin':['fuselage_1','fuselage_1#2','nosecone','cargodoor1']+['FLG_%s%s_%s'%(a,b,c) for a in 'FMR' for b in 'LR' for c in ('in','out')]+['NLG_%s_%s'%(a,b) for a in 'LR' for b in ('lg','sm')],
       'win':['cabinwindows'],'inner':['fuselage_in','fuselage_in#2','fuselage_in#3','fuselage_in#4'],
       'grey':['antenna2','antenna3','antenna_bot','VHFantenna','satcom','exhaust_apu'],
       'wing':['wing','wing#2','wing#3','wing_L','wing_R','slat','aileron_int_L','aileron_int_R']+['slat_0%d_%s'%(i,s) for i in (1,2,3) for s in 'LR']+['flap_compart_%s%s_%d'%(a,b,i) for a in 'LR' for b in 'BF' for i in range(1,5)],
       'stab':['hstab_L','hstab_R'],'fin':['vstab'],'rud':['rudder_1'],'elev':['elevator_left','elevator_right'],'ail':['aileron_L','aileron_R'],
       'flap':['doubleflaps_1_L','doubleflaps_1_R','doubleflaps_2_L','doubleflaps_2_R','external_flap_L','external_flap_R'],
       'spoil':['speedbrake_%d_%s'%(i,s) for i in range(1,7) for s in 'LR']},
  'rig':{'fin':'vstab','rud':'rudder_1','elev':['elevator_right','elevator_left'],'ail':['aileron_R','aileron_L'],
         'flaps':[['doubleflaps_1_R','doubleflaps_1_L'],['doubleflaps_2_R','doubleflaps_2_L'],['external_flap_R','external_flap_L']],
         'spoil':['speedbrake_%d_%s'%(i,s) for s in 'RL' for i in range(1,7)],'ndoor':['NLG_L_sm','NLG_R_sm']}},
 # L-777 = Boeing 777-300ER aus FGMEMBERS/777 (GPL v2+, Syd Adams, Justin Smithies, Karla u. a.); x längs (Nase -30,59), +z = links
 'b777':{'var':'B777FG','file':'b777fg.js','src':'FlightGear 777-300ER (FGMEMBERS/777, Syd Adams, Justin Smithies, Karla), GPL v2 oder später','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':5.835,'YC':0.0,'L':72.85,'skinCrease':60,
  'YCP':[(0,-0.62),(1,-0.5),(2.5,-0.365),(5,-0.17),(7.5,-0.075),(10,-0.02),(12.5,0),(55,0),(57.5,0.2),(60,0.407),(62.5,0.607),(65,0.786),(67.5,0.96),(70,1.126),(72.85,1.30)],
  # Antennen und Bauchverkleidung stecken im Rumpfnetz – eigene Teile, sonst wölbt die geglättete Haut (haut.py) sich darüber
  'splitP':[('Fuselage','Antennen',lambda P:-20<P[0][0]<26 and max(math.hypot(p[1],p[2]) for p in P)>3.115 and (min(p[1] for p in P)>2.9 or (max(p[1] for p in P)<-2.9 and not -7<P[0][0]<16))),
            ('Fuselage','Belly',lambda P:-7<P[0][0]<16 and max(p[1] for p in P)<0.05 and max(math.hypot(p[1],p[2]) for p in P)>3.115)],
  'K':{'skin':['Fuselage','Belly','Lmain.geardoor','Rmain.geardoor','LFdoor','RFdoor','LRdoor','RRdoor'],'glass':['Glass'],'grey':['Antennen'],'inner':['Fuselage.004','Wheelwell'],
       'wing':['Wings','Wings.002','Lslat1','Rslat1','Lslat1.001','Rslat1.001','hinge1','hinge2','hinge3'],
       'wgdoor':['Lwing.geardoor','Rwing.geardoor','Lramdoor','Rramdoor'],'stab':['LHstab','RHstab'],'fin':['Tail'],'rud':['Rudder'],'elev':['LHelevator','RHelevator'],'ail':['Laileron_1','Raileron_1'],
       'flap':['Lflap1','Rflap1','Lflap2','Rflap2','Lflap4','Rflap4','Lflaperon','Rflaperon'],'spoil':['Lbrake','Rbrake','Lbrake1','Rbrake1']},
  'rig':{'fin':'Tail','rud':'Rudder','elev':['RHelevator','LHelevator'],'ail':['Raileron_1','Laileron_1'],
         'flaps':[['Rflap1','Lflap1'],['Rflap2','Lflap2'],['Rflap4','Lflap4'],['Rflaperon','Lflaperon']],'spoil':['Rbrake','Lbrake','Rbrake1','Lbrake1']}},
 # L-787 = Boeing 787-8 aus FGMEMBERS/787-8 (GPL v2, Joshua Wilson, Omega95, Redneck u. a.), gestreckt zur 787-9: je 3,05 m vor und hinter dem Flügel
 'b789':{'var':'B789FG','file':'b789fg.js','src':'FlightGear 787-8 (FGMEMBERS/787-8, Joshua Wilson, Omega95, Redneck u. a.), GPL v2; für das Spiel zur 787-9 gestreckt','lic':'LICENSE-FLIGHTGEAR.txt',
  'XOFF':0.0,'ZOFF':2.045,'YC':1.38,'L':62.01,'skinCrease':60,'map':lambda x:x-3.05 if x<-13 else x-3.05*(-10-x)/3 if x<-10 else x if x<9.5 else x+3.05*(x-9.5)/3 if x<12.5 else x+3.05,
  'YCP':[(0,-0.98),(1,-0.86),(2,-0.758),(4,-0.245),(6,-0.157),(8,-0.03),(10,0),(46.1,0),(48.1,0.087),(50.1,0.192),(52.1,0.312),(54.1,0.421),(56.1,0.507),(58.1,0.593),(60.1,0.678),(62.01,0.75)],
  # der Heckkegel ab 28,4 m steckt im Chrom-Netz (blankes Metall an der APU)
  # 17.26: Flügel aussen nach dem Grundriss der 787-9 – das Netz wurde zur Spitze hin breiter und knickte dann scharf nach hinten
  'form':{'mess':['lwing','lwinga','lwingb','lwingc','lhobslata','lhobslatb','lhobslatc','lhobflapa','lhobflapb','lhobaileron'],'ab':12.0,'x1':29.77,'xn':30.06,'ueber':5.0,
          'soll':lambda x:(-5.65+0.687*(x-8)+(0.075*(x-25.2)**2 if x>25.2 else 0)+(0.5*(x-29)**2 if x>29 else 0),2.88+0.434*(x-10.5)+(0.065*(x-26)**2 if x>26 else 0))},
  'splitP':[('chrome','Heckkegel',lambda P:min(p[0] for p in P)>28.2)],
  'K':{'skin':['fuselage#2','fuselage.002','Heckkegel','bodyfairing','lhgearibdoor','rhgearibdoor','lhfnosedoor','rhfnosedoor','lhnosedoor','rhnosedoor'],'inner':['APU_Inlet'],'grey':['antennae','pilot_tubes'],
       'wing':[q+n for q in 'lr' for n in ('wing','winga','wingb','wingc','hibslat','hobslata','hobslatb','hobslatc','hibfairing','hmfairing','hobfairing','hibdoor','hobdoor','hfdoor')],
       'stab':['lstab','rstab'],'fin':['fin'],'rud':['rudder'],'elev':['lhelevator','rhelevator'],'ail':['lhobaileron','rhobaileron'],
       'flap':[q+n for q in 'lr' for n in ('hibflap','hibflapa','hobflapa','hobflapb','hibaileron')],'spoil':[q+n for q in 'lr' for n in ('hibspoilera','hibspoilera#2','hspoilera','hobspoilera','hobspoilerb')]},
  'rig':{'fin':'fin','rud':'rudder','elev':['rhelevator','lhelevator'],'ail':['rhobaileron','lhobaileron'],
         'flaps':[['rhibflap','lhibflap'],['rhibflapa','lhibflapa'],['rhobflapa','lhobflapa'],['rhobflapb','lhobflapb'],['rhibaileron','lhibaileron']],
         'spoil':[q+n for n in ('hibspoilera','hibspoilera#2','hspoilera','hobspoilera','hobspoilerb') for q in 'rl']}},
 # A340-300 aus FGMEMBERS/A340-313X (GPL v2, Autoren «Liam Gathercole, Andino»); x längs (Nase -32,42), +z = links
 'a343':{'var':'A343FG','file':'a343fg.js','src':'FlightGear A340-313X (FGMEMBERS, Liam Gathercole, Andino), GPL v2',
  'XOFF':0.12,'ZOFF':-0.535,'YC':0.0,'L':63.77,'skinCrease':75,
  'YCP':[(0,-0.36),(1,-0.3),(1.6,-0.12),(2.6,0),(44,0),(46,0.08),(48,0.26),(50,0.44),(52,0.68),(54,0.89),(56,1.17),(58,1.47),(60,1.75),(62,1.96),(63.8,2.1)],
  'K':{'skin':['Fuselage.001','Belly','Cargo1','Cargo2','Cargo3']+['Door%s%d'%(s,i) for s in 'LR' for i in range(1,5)]+
           ['GearCAftDoorL','GearCAftDoorR','GearCDoorC','GearCFwdDoorL','GearCFwdDoorR','GearLDoor','GearRDoor','GearMainWellFrame',
            'GearNAftDoorL','GearNAftDoorR','GearNDoorC','GearNFwdDoorL','GearNFwdDoorR'],
       'win':['Windows'],'glass':['CockpitWindows'],'inner':['GearMainWell','GearNWell'],
       'wing':['Wings.001','Wingbox','wingletl','wingletr','FairingPylons']+['Slat%s%d'%(s,i) for s in 'LR' for i in range(1,8)]+['Fairing%s%d'%(s,i) for s in 'LR' for i in range(1,5)],
       'stab':['Hstabs','HstabEdges'],'fin':['Vstab.001'],'rud':['Rudder'],'elev':['ElevatorL','ElevatorR'],
       'ail':[('AileronL',['AileronL1','AileronL2']),('AileronR',['AileronR1','AileronR2'])],
       'flap':['FlapL1','FlapL2','FlapR1','FlapR2'],'spoil':['Spoiler%s%d'%(s,i) for s in 'LR' for i in range(1,7)]},
  # Bewegliche Teile: R = +x (rechte Seite im Spiel)
  'rig':{'fin':'Vstab.001','rud':'Rudder','elev':['ElevatorR','ElevatorL'],'ail':['AileronR','AileronL'],'flaps':[['FlapR1','FlapL1'],['FlapR2','FlapL2']],
         'spoil':['Spoiler%s%d'%(s,i) for s in 'RL' for i in range(1,7)],'ndoor':['GearNAftDoorL','GearNAftDoorR','GearCAftDoorL','GearCAftDoorR']}},
}
name=sys.argv[1];C=CFG[name];D={}
SRC=[(f,off,pre) for f,off,pre in C['files']] if 'files' in C else [('',(0,0,0),'')]
for f,off,pre in SRC:  # mehrere Dateien (Aufruf dann mit dem Models-Ordner): Versatz (x, y, z) und Namens-Präfix je Datei
    O,_=parse(os.path.join(sys.argv[2],f) if f else sys.argv[2])
    for o in O:  # doppelte Namen (z. B. mehrere «wing») als name#2, name#3 …
        if not o['tri']:continue
        o['v']=[[v[0]+off[0],v[1]+off[1],v[2]+off[2]] for v in o['v']]
        n=pre+o['name'];k=2
        while n in D:n='%s%s#%d'%(pre,o['name'],k);k+=1
        D[n]=o
L=C['L']
# Teile aufteilen (z. B. Seitenflosse aus dem Rumpf, Höhenruder links/rechts): (Quelle, neuer Name, Bedingung auf den Dreiecks-Schwerpunkt im FG-Rahmen)
# wie 'split', aber mit den Eckpunkten des Dreiecks: cond([(x,y,z)…])
for src,new,cond in C.get('splitP',[]):
    o=D[src];a=[t for t in o['tri'] if cond([o['v'][r[0]] for r in t[:3]])];D[new]={**o,'tri':a};o['tri']=[t for t in o['tri'] if t not in a]
for src,new,cond in C.get('split',[]):
    o=D[src];keep=[];out_=[]
    for t in o['tri']:
        cx,cy,cz=[sum(o['v'][r[0]][k] for r in t[:3])/3 for k in range(3)]
        (out_ if cond(cx,cy,cz) else keep).append(t)
    o['tri']=keep;D[new]={**o,'tri':out_,'name':new}
# Flügelgrundriss aussen neu (L-787): Vorder- und Hinterkante je Spannweite aus dem Netz messen, dann auf die Soll-Kanten umlegen; Dicke im gleichen Verhältnis
def flform(C,D,gx0):
    F=C['form'];S=[]
    for n in F['mess']:
        o=D[n]
        for t in o['tri']:S.append([(abs(q[0]),q[1],q[2]) for q in (gx0(o['v'][r[0]]) for r in t[:3])])
    xs=[F['ab']+i*0.1 for i in range(int((F['x1']-F['ab'])/0.1)+1)];K=[]
    for x in xs:
        q=[]
        for T in S:
            for e in range(3):
                p,r=T[e],T[(e+1)%3]
                if (p[0]<x)!=(r[0]<x):u=(x-p[0])/(r[0]-p[0]);q.append((p[2]+u*(r[2]-p[2]),p[1]+u*(r[1]-p[1])))
        if q:K.append((x,min(a for a,_ in q),max(a for a,_ in q),(min(b for _,b in q)+max(b for _,b in q))/2))
    def an(x):
        x=min(max(x,K[0][0]),K[-1][0])
        for a,b in zip(K,K[1:]):
            if x<=b[0]:t=(x-a[0])/(b[0]-a[0]);return [a[k]+(b[k]-a[k])*t for k in (1,2,3)]
        return K[-1][1:]
    def f(p):
        x,y,z=p;ax=abs(x)
        if ax<F['ab']:return p
        vk,hk,ym=an(ax);sv,sh=F['soll'](min(ax,F['x1']));w=min(1,(ax-F['ab'])/F['ueber']);w=w*w*(3-2*w);sv,sh=vk+(sv-vk)*w,hk+(sh-hk)*w;c=(sh-sv)/max(0.05,hk-vk)
        nx=ax if ax<F['x1']-4 else F['x1']-4+(ax-F['x1']+4)*(F['xn']-F['x1']+4)/4
        return(math.copysign(nx,x),ym+(y-ym)*min(1,max(0.25,c)),sv+(z-vk)*c)
    return f
ZM=C.get('map',lambda x:x)
def gx(v):x,y,z=v;return(-z-C['XOFF'],y-C['YC'],ZM(x)-C['ZOFF'])
FF=flform(C,D,gx) if 'form' in C else None
YCP=C['YCP']
NZ=C.get('NOSEZ',-L/2)  # Nase im Spielrahmen (Kleinflugzeuge: nicht mittig)
def yc(z):
    d=z-NZ
    if d<=YCP[0][0]:return YCP[0][1]
    for (a,ya),(b,yb) in zip(YCP,YCP[1:]):
        if d<=b:t=(d-a)/(b-a);return ya*(1-t)+yb*t
    return YCP[-1][1]
NY=int(L)+6
out={'yc':[round(yc(i+NZ),3) for i in range(NY)],'L':L,'nz':round(NZ,3),'src':C['src'],'rig':C['rig'],'parts':[]}
def ytab(P,Lv):
    def f(d):
        if d<=P[0][0]:return P[0][1]
        for (a,ya),(b,yb) in zip(P,P[1:]):
            if d<=b:t=(d-a)/(b-a);return ya*(1-t)+yb*t
        return P[-1][1]
    return [round(f(i),3) for i in range(int(Lv)+6)]
if 'variants' in C:out['variants']={k:{'L':v['L'],'nose':v['nose'],'yc':ytab(v['YCP'],v['L'])} for k,v in C['variants'].items()}
# 're:<Muster>' in K steht für alle Teile, deren Name passt; 'rest': übrige Teile (ausser 'drop') bekommen diese Art
import re as _re
def _ex(lst):
    out=[]
    for e in lst:
        if isinstance(e,tuple):out.append((e[0],[m for q in e[1] for m in (sorted(n for n in D if _re.search(q[3:],n)) if q.startswith('re:') else [q])]))
        elif e.startswith('re:'):out+=sorted(n for n in D if _re.search(e[3:],n))
        else:out.append(e)
    return out
C['K']={k:_ex(v) for k,v in C['K'].items()}
if 'rest' in C:
    used=set()
    for v in C['K'].values():
        for e in v:used|=set(e[1]) if isinstance(e,tuple) else {e}
    dr=_re.compile(C.get('drop','^$'))
    C['K'].setdefault(C['rest'],[]);C['K'][C['rest']]+=[n for n in D if n not in used and not dr.search(n)]
for kind,names in C['K'].items():
    if kind=='wgdoor':kind='wing'  # Flügelfahrwerks-Klappen (im Modell «doorNB»): wie Flügel
    for ent in names:
        nm,srcs=(ent if isinstance(ent,tuple) else (ent,[ent]))
        vmap={};P=[];U=[];I=[];cr=30
        for sn in srcs:
            o=D[sn];cr=o['crease']
            for tri in o['tri']:
                pts=[gx(o['v'][r[0]]) for r in tri[:3]]
                if FF and kind in('wing','flap','ail','spoil'):pts=[FF(p) for p in pts]
                if kind=='inner' and C.get('innerShrink'):f=C['innerShrink'];pts=[(x*f,yc(z)+(y-yc(z))*f,z) for (x,y,z) in pts]  # Innenhülle liegt sonst auf der Haut (Flimmern)
                if kind=='skin':
                    uv=[[(z-NZ)/L,(math.atan2(x,y-yc(z))/(2*math.pi))%1.0] for (x,y,z) in pts]
                else:uv=[[0,0]]*3
                for p,q in zip(pts,uv):
                    key=(round(p[0],3),round(p[1],3),round(p[2],3)) if kind=='skin' else (round(p[0],4),round(p[1],4),round(p[2],4))
                    if key not in vmap:vmap[key]=len(P);P.append(p);U.append(q)
                    I.append(vmap[key])
        mn=[min(p[k] for p in P) for k in range(3)];mx=[max(p[k] for p in P) for k in range(3)]
        q=[(c-a)/((b-a) or 1)*65535 for p in P for c,a,b in zip(p,mn,mx)]
        rec={'n':nm,'k':kind,'b':[round(c,4) for c in mn+mx],'p':base64.b64encode(struct.pack('<%dH'%len(q),*[int(round(c)) for c in q])).decode(),
             'i':base64.b64encode(struct.pack('<%dH'%len(I),*I)).decode(),'cr':(C.get('skinCrease',cr) if kind=='skin' else cr)}
        if kind=='skin':rec['u']=base64.b64encode(struct.pack('<%dH'%(2*len(U)),*[int(round(min(1.5,max(0,c))/1.5*65535)) for uv in U for c in uv])).decode()
        out['parts'].append(rec)
s=json.dumps(out,separators=(',',':'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js',C['file']),'w').write(
  '// Aussenhaut aus dem FlightGear-Modell: %s – siehe %s.\n// Umgerechnet mit tools/fg_model.py %s (Spielkoordinaten, Positionen 16 Bit je Teil).\nexport const %s=%s;\n'%(C['src'],C.get('lic','LICENSE-FLIGHTGEAR.txt'),name,C['var'],s))
print('Teile',len(out['parts']),'kB',len(s)//1000)
