from pocketsphinx import Decoder,Config
import json,wave,numpy as np,re
T=json.load(open('tab.json'))['en'];X=np.frombuffer(wave.open('en.wav').readframes(10**9),np.int16)
fix={'tree':'three','fife':'five','niner':'nine','take-off':'takeoff','x-ray':'x. ray','juliett':'juliet','whiskey':'whiskey'}
d0=Decoder(Config(lm=None,samprate=16000,loglevel='FATAL'))
W={}
for k in T:
    p=k[1:];t=' '.join(fix.get(w,w) for w in p.replace('-',' ' if 'x-ray' not in p and 'take-off' not in p else '-').split()).replace('q n h','q. n. h.')
    if all(d0.lookup_word(w) for w in t.split()): W[t]=1
g='#JSGF V1.0;grammar a;public <u>='+'|'.join(W)+';';d0.add_jsgf_string('u',g);d0.activate_search('u')

import subprocess,os
from gen import tts,VO,SAY,sr0
def hear(x):
    y=np.concatenate([np.zeros(4000,np.int16),(np.clip(x,-1,1)*32000).astype(np.int16),np.zeros(4000,np.int16)]);d0.start_utt();d0.process_raw(y.tobytes(),full_utt=True);d0.end_utt();h=d0.hyp();return h.hypstr if h else ''
X=X.astype(np.float32)/32000;P={}
for k,sp in (('tzero',15),('tsix',15),('techo',15),('tpapa',15),('tquebec',15),('pfife',24),('phausen',None)):
    if sp is None: continue
    w=k[1:];t=fix.get(w,w);best=None
    for v in range(10):
        say=SAY.get(w,w.capitalize());x=tts(VO['en']['t'][0],[say if v%2 else say+'!'],sp,['0.95','1.05','1.15'][v%3])[0]
        if hear(x)==t: best=x;break
    print(k,'ok nach',v+1 if best is not None else None)
    if best is not None:P[k]=best
new=[X]+[];pos=len(X)
for k,x in P.items(): T[k]=(round(pos/sr0,3),round(len(x)/sr0,3));new+=[x,np.zeros(960,np.float32)];pos+=len(x)+960
Y=np.concatenate(new);w=wave.open('en.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr0);w.writeframes((np.clip(Y,-1,1)*32000).astype(np.int16).tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','en.wav','-ac','1','-ar','16000','-c:a','libmp3lame','-b:a','32k','funk_en.mp3']);A=json.load(open('tab.json'));A['en']=T;json.dump(A,open('tab.json','w'),ensure_ascii=False,separators=(',',':'))
