#!/usr/bin/env python3
# ton.py <ordner-mit-repos>: baut data/ton.bin (16.29) aus echten Aufnahmen freier FlightGear-Repos (GPL v2 / CC0, siehe LICENSE-FLIGHTGEAR.txt, Abschnitt Klänge).
# Aufbau: uint32 Länge des Kopfs, Kopf JSON {name:[offset,länge,schleifenanfang s,schleifenlänge s, Pegel im Original]}, danach MP3-Stücke. Schleifen: mit Überblendung nahtlos gemacht und
# mit Vor- und Nachlauf kodiert, damit die Naht nie am MP3-Rand liegt. RMS je Stück angeglichen (die Pegel stehen dann in js/ton.js).
import sys,subprocess,json,struct,os,numpy as np
Q=sys.argv[1].rstrip('/')+'/';R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
S=Q+'legoboyvdlp_A320-family/Sounds/SASA/';A=Q+'legoboyvdlp_A320-family/Sounds/';X=S+'CFM56B/external/cfm-';C=S+'CFM56B/cockpit/cfm-';W=S+'CFM56B/wingaft/cfm-';V=S+'V2500/external/v2500-'
G=Q+'FGMEMBERS_A330-200/Sounds/res/';E=Q+'FGMEMBERS_ec135/Sounds/';E5=Q+'FGMEMBERS_ec145/Sounds/';F=Q+'FGMEMBERS_F-18D/Sounds/';J=Q+'FGMEMBERS_ju52/Sounds/';K=Q+'c172p-team_c172p/Sounds/';H=Q+'FGMEMBERS_ask21/Sounds/';D=Q+'FGMEMBERS_dhc6/Sounds/';CR=Q+'FGMEMBERS_CRJ700-family/Sounds/';B=Q+'FGMEMBERS_747-8i/Sounds/'
# name: (datei, art, rate, kbit/s, anfang s, länge s)  art: s = Schleife, e = einmal
T={
'xIdle':(X+'idle.wav','s',22050,48,.2,4),'xIdleC':(X+'idleClose.wav','s',32000,56,.5,3.5),'xIdleR':(X+'idleRear.wav','s',22050,40,.2,4),'xIdleD':(X+'idleDist.wav','s',22050,40,3,6),'xIdleS':(X+'idleDistSide.wav','s',22050,40,1,5),
'xSpool':(X+'spool.wav','s',32000,48,.2,3.2),'xSpoolC':(X+'spoolClose.wav','s',32000,56,1,4),'xSpoolR':(X+'spoolCloseRear.wav','s',22050,40,1,4),'xLow':(X+'lowspool.wav','s',22050,40,.3,4),'xRum':(X+'rumble.wav','s',22050,56,.2,6),'xRumS':(X+'rumbleSide.wav','s',22050,56,.2,6),'xRumD':(X+'rumbleDist.wav','s',22050,40,.2,8),
'xBuzz':(X+'buzz.wav','s',22050,48,.1,2.4),'xBuzzD':(X+'buzzDist.wav','s',22050,40,.2,3.4),'xRev':(X+'reverse.wav','s',22050,48,.3,5),'xStart':(X+'starter.wav','s',32000,48,6,5),
'cIdle':(C+'idle.wav','s',22050,48,1,5),'cIdle2':(C+'idle2.wav','s',22050,40,1,5),'cSpool':(C+'spool.wav','s',22050,48,1,5),'cHum':(C+'hum.wav','s',16000,32,1,5),'cLow':(C+'lowspool.wav','s',22050,40,1,5),'cComb':(C+'comb.wav','s',22050,40,1,5),'cCombF':(C+'comb-full.wav','s',22050,40,1,6),'cBuzz':(C+'buzz.wav','s',22050,40,1,5),'cRev':(C+'reverse.wav','s',22050,40,1,5),
'wHum':(W+'humfull.wav','s',16000,32,.5,5),'wComb':(W+'comb-full.wav','s',22050,40,1,6),
'vIdle':(V+'idle.wav','s',32000,56,5,6),'vIdleC':(V+'idleClose.wav','s',32000,56,.1,2.6),'vBuzz':(V+'buzz.wav','s',22050,56,.3,5.5),'vBuzzD':(V+'buzzDist.wav','s',22050,40,.3,5),'vSpool':(V+'spool.wav','s',22050,48,.2,3.8),
'gJet':(G+'GE/ojet_NL2.wav','s',22050,48,.1,2.1),'gTurb':(G+'GE/oturbine_NL3.wav','s',22050,48,.1,2.9),'gWhine':(G+'GE/owhine_NL2.wav','s',22050,48,.05,1.9),'gIn':(G+'GE/inside.wav','s',22050,40,.2,4.4),
'rJet':(G+'RR/jet.wav','s',22050,40,.1,2.1),'rTurb':(G+'RR/turbine_NL1.wav','s',22050,48,.1,3.1),'rWhine':(G+'RR/whine_NL1.wav','s',32000,48,.05,1.9),
'pt6':(D+'fullpower.wav','s',22050,56,.2,4.4),'pt6In':(D+'fullpower-int.wav','s',22050,48,.2,4.4),'pt6Idle':(D+'dhc6-engine-starter.wav','s',32000,56,70,6),
'jIdle':(J+'ngine_idle.wav','s',22050,56,.2,6.4),'jRun':(J+'engine_running.wav','s',22050,56,.1,3.6),'jStart':(J+'start.wav','e',11025,32,0,7.6),
'kIdle':(K+'engine-idle.wav','s',22050,48,1,8),'kRun':(K+'engine.wav','s',22050,56,1,7),'kCrank':(K+'engine-crank.wav','e',22050,48,0,.4),'kCut':(K+'engine-cut.wav','e',22050,40,0,3.7),'kStart':(K+'engine-start.wav','e',22050,48,0,.8),
'hIn':(E+'ec_rotor_in.wav','s',22050,56,.1,5),'hInB':(E+'ec_rotor_in_bass.wav','s',22050,48,.1,5),'hOut':(E+'ec_rotor_out.wav','s',32000,64,.1,5.2),'hOutB':(E+'ec_rotor_out_bass.wav','s',22050,48,.1,5.2),'hFen':(E+'fenestron_ec135.wav','s',32000,56,.02,.8),'hBvi':(E+'BladeVortex.wav','s',22050,56,.05,2),'hTi':(E+'turbine_idle_in_R.wav','s',22050,48,.3,5),'hTo':(E+'turbine_idle_out_L.wav','s',32000,56,.3,5.5),
'fExh':(F+'engine-exhaust.wav','s',24000,56,.2,5),'fIn':(F+'f16-engine-int.wav','s',22050,48,.3,7),'fBlast':(F+'jet-blast.wav','s',24000,56,.2,5.4),'fAB':(F+'reheat.wav','s',24000,56,.1,2.8),'fRum':(F+'rumble.wav','s',22050,40,.1,3.2),'fStart':(F+'turbine_start_in.wav','e',22050,48,0,11),'fStop':(F+'shutdown.wav','e',22050,48,0,9),'fZuend':(F+'reheat-ignite.wav','e',11025,32,0,2.4),'fKnall':(F+'sonicboom.wav','e',24000,48,1.2,5),
'sWind':(H+'whoosh-loop.wav','s',22050,48,.1,2.1),'sBr':(H+'airbrakesL.wav','s',22050,40,1,5),'winde':(H+'winch_tow.wav','s',22050,40,.1,3.2),
'windC':(S+'wind_cockpit.wav','s',22050,48,.1,2.5),'windK':(S+'wind_cabin.wav','s',22050,48,.3,8),'kabine':(S+'A320_cabin.wav','s',22050,40,.1,4.2),'klima':(S+'A320_aircond.wav','s',16000,32,.1,3.6),'rollC':(S+'Cockpit_Roll.wav','s',16000,40,.1,3.9),'rollX':(S+'Roll.wav','s',22050,48,.3,6.6),
'windX':(CR+'wind.wav','s',22050,40,.05,2.4),
'auf':(S+'Touch-Main.wav','e',32000,56,0,1.2),'quietsch':(K+'tires-screech-asphalt.wav','e',22050,48,.6,1.9),'quV':(CR+'squeaking-front.wav','e',22050,48,0,.7),'quH':(CR+'squeaking-main.wav','e',22050,48,0,1.4),'ruettel':(CR+'touchdown-vibrations.wav','e',22050,40,0,.9),'kies':(K+'tires-rolling-gravel.wav','s',22050,48,.2,4.4),
'fw':(S+'A320_gear.wav','e',22050,48,0,12.5),'fwR':(CR+'gear.wav','e',22050,48,0,9.2),'fwV':(S+'../Hydraulic/airbus_ptu_on.wav','e',22050,40,0,3),'klM':(S+'A320_flapmotor.wav','s',22050,40,.2,4.4),'klH':(S+'A320_flaplever.wav','e',22050,48,0,.5),'klK':(K+'flaps-motor.wav','s',22050,40,.1,1.5),
'ptu':(S+'../Hydraulic/airbus_ptu.wav','e',22050,48,0,4),'apu':(S+'x320_apu.wav','s',32000,48,.1,3),
'regen':(A+'Effects/rain-windshield.wav','s',22050,48,.3,5),'regenX':(A+'Effects/rain.wav','s',22050,48,.3,5),'don1':(A+'Effects/thunder1.wav','e',22050,40,0,9),'don2':(A+'Effects/thunder3.wav','e',22050,40,0,9),
'knopf':(A+'Cockpit/button.wav','e',22050,48,0,.6),'schalter':(A+'Cockpit/switch.wav','e',22050,48,0,.6),'dreh':(A+'Cockpit/knob.wav','e',22050,48,0,.6),'druck':(A+'Cockpit/pushbutton.wav','e',22050,48,0,.6),'raste':(A+'Cockpit/detenta.wav','e',22050,48,0,.6),
'chime':(A+'Cockpit/chime.wav','e',22050,48,0,1.6),'gong':(A+'Cockpit/cabin-chime.wav','e',22050,48,0,3),'crc':(A+'Cockpit/crc.wav','s',22050,48,0,None),'cAkkord':(A+'Cockpit/c-chord.wav','e',22050,48,0,2),'apAus':(A+'Cockpit/cavalry-charge-once.wav','e',22050,48,0,2.5),'dreiKlick':(A+'Cockpit/tripleBelt.wav','e',22050,48,0,1.5),'grille':(A+'Cockpit/cricket.wav','s',22050,48,0,None),
}
for n in ('2500','1000','500','400','300','200','100','50','40','30','20','10','5'):T['a'+n]=(A+f'GPWS/{n}.wav','e',22050,40,0,2.4)
for n,f in (('aRetard','retard'),('aMin','minimum'),('aSink','sink-rate'),('aPull','pull-up'),('aTerr','terrain'),('aGear','too-low-gear'),('aFlap','too-low-flaps'),('aLowT','too-low-terrain'),('aGs','glideslope'),('aBank','bank-angle'),('aDont','dont-sink')):T[n]=(A+f'GPWS/{f}.wav','e',22050,40,0,2.4)
T['aStall']=(A+'Cockpit/stall_voice.wav','e',22050,40,0,2)
T['aV1']=(A+'Cockpit/V1.wav','e',22050,40,0,1.6)
def lies(f,sr):
    p=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-af','aresample=resampler=soxr' if False else 'anull','-f','f32le','-'],capture_output=True);return np.frombuffer(p.stdout,np.float32).copy()
def schleife(x,sr):# Überblendung mit gleicher Leistung; Versatz so gewählt, dass die Wellen an der Naht am besten passen
    n=len(x);f=int(min(.35,n/sr*.18)*sr);best=(-9,0);m=int(.12*sr);k=x[:f]
    for o in range(0,min(m,n-2*f),1 if sr<=16000 else 2):
        e=x[n-f-o:n-o];c=float((e*k).sum()/np.sqrt((e**2).sum()*(k**2).sum()+1e-12))
        if c>best[0]:best=(c,o)
    c,o=best;x=x[:n-o];n=len(x);t=np.linspace(0,1,f,dtype=np.float32);c=max(0,c)
    a,b=np.cos(t*np.pi/2),np.sin(t*np.pi/2);nrm=np.sqrt(a*a+b*b+2*a*b*c);y=x[:n-f].copy();y[:f]=(x[n-f:]*a+x[:f]*b)/nrm;return y,c
kopf={};teile=[];off=0;os.makedirs('/tmp/ton',exist_ok=True)
for n,(f,art,sr,kb,t0,L) in T.items():
    if not os.path.exists(f):print('FEHLT',n,f);continue
    x=lies(f,sr);ganz=art=='s' and len(x)/sr<=8.5
    if not ganz:x=x[int(t0*sr):int((t0+L)*sr) if L else None]/1.0
    if len(x)<200:print('leer',n);continue
    if art=='s':x=x-x.mean()
    r=float(np.sqrt((x**2).mean())) if art=='s' else float(np.sqrt(np.sort((x.reshape(-1)**2))[-len(x)//3:].mean()))
    x=x*(.16/max(r,1e-5));pk=float(np.abs(x).max())
    if pk>.97:x=np.tanh(x/.97*1.0)*.97 if pk<2 else np.clip(x*(.97/pk)*1.5,-.97,.97)
    if art=='s':
        y,c=(x,-1) if ganz else schleife(x,sr);# kurze Aufnahmen sind schon als nahtlose Schleifen geschnitten
        v=int(.12*sr);z=np.concatenate([y[-v:] if len(y)>v else y,y,y[:int(.2*sr)]]);ls,ll=v/sr,len(y)/sr
    else:
        k=np.where(np.abs(x)>.006)[0];x=x[:min(len(x),k[-1]+int(.05*sr))] if len(k) else x;fa=min(len(x)//3,int(.03*sr));x[-fa:]*=np.linspace(1,0,fa);z=x;ls,ll,c=0,0,1
    p=f'/tmp/ton/{n}';z.astype(np.float32).tofile(p+'.raw');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i',p+'.raw','-c:a','libmp3lame','-b:a',f'{kb}k','-write_xing','0',p+'.mp3'],check=True)
    b=open(p+'.mp3','rb').read();kopf[n]=[off,len(b),round(ls,5),round(ll,6)]+([round(min(r,.7),3)] if art=='s' else []);teile.append(b);off+=len(b)
    if '-v' in sys.argv:print(n.ljust(9),art,sr,f'{len(b)/1e3:.1f} kB','Naht %.2f'%c,'Spitze %.2f'%pk,f'{len(z)/sr:.1f}s')
h=json.dumps(kopf,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4);open(R+'/data/ton.bin','wb').write(struct.pack('<I',len(h))+h+b''.join(teile))
print(len(kopf),'Klänge',round((off+len(h))/1e6,2),'MB')
