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
ok=[0,0];bad=[]
for k,(o,l) in T.items():
    p=k[1:];t=' '.join(fix.get(w,w) for w in p.replace('-',' ' if 'x-ray' not in p and 'take-off' not in p else '-').split()).replace('q n h','q. n. h.')
    if t not in W: continue
    x=np.concatenate([np.zeros(4000,np.int16),X[int(o*16000):int((o+l)*16000)],np.zeros(4000,np.int16)]);d0.start_utt();d0.process_raw(x.tobytes(),full_utt=True);d0.end_utt();h=d0.hyp();h=h.hypstr if h else ''
    ok[h==t]+=1
    if h!=t: bad.append(k+'→'+h)
print('erkannt',ok[1],'von',sum(ok));print(' | '.join(bad))
