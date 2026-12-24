# Deutsche Funkbausteine (Version 2): je Baustein mehrere Aufnahmen erzeugen, die Spracherkennung wählt die deutlichste.
# Aufruf im Ordner mit corp.json; braucht piper-tts, sherpa-onnx, ../asr/pk (Parakeet v3) und die Stimmen thorsten-high und kerstin-low
import sys,json,re,wave,subprocess,os,unicodedata,warnings,logging;warnings.filterwarnings('ignore');logging.disable(50)
os.chdir('/home/claude/tts');from gen import phrases,DIG,NATO,FAC,NAMES,PILOT,sr0,np
from piper import PiperVoice,SynthesisConfig
os.chdir('/home/claude/asr');sys.path.insert(0,'.');from lib import rec,hear,n
import difflib;from scipy.signal import resample_poly
R=rec();VO={'t':PiperVoice.load('v/thorsten-high/de_DE-thorsten-high.onnx'),}
VO['p']=VO['t'] # Pilot: gleiche Stimme, ein Fünftel höher und etwas schneller (kerstin-low verschluckt bei kurzen Wörtern den Anfang)
def hoch(x):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','16000','-ac','1','-i','-','-af','apad=pad_dur=0.1,rubberband=pitch=1.2:tempo=1.05','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True);return np.frombuffer(r.stdout,np.float32).copy()
SAY={'q n h':'Ku En Ha','luis':'Luis','genève':'Schenäf','buochs':'Buochs','qnh':'Ku En Ha'}
def syn(who,t,ls,ns):
    v=VO[who];x=np.concatenate([c.audio_float_array for c in v.synthesize(t,SynthesisConfig(noise_scale=ns,noise_w_scale=ns,length_scale=ls))]);sr=v.config.sample_rate
    if sr!=sr0:x=resample_poly(x,320,441)
    if who=='p':x=hoch(x)
    e=np.sqrt(np.convolve(x*x,np.ones(160)/160,'same'));ix=np.where(e>max(0.003,e.max()*0.02))[0];x=x[max(0,ix[0]-480):ix[-1]+640]
    x=x*(0.12/np.sqrt((x*x).mean()+1e-9));x=np.tanh(x*1.1)/1.1;k=100;x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);return x.astype(np.float32)
def sc(a,b):
    A,B=''.join(n(a)),''.join(n(b));return difflib.SequenceMatcher(None,A,B,False).ratio()
PRE=None
def hoer(who,x):
    global PRE
    if PRE is None:PRE=syn('t','Achtung, das nächste Wort lautet:',1.05,.4)
    h=hear(R,np.concatenate([PRE,np.zeros(5600,np.float32),x]));m=re.search(r'laute\w*\W*(.*)$',h,re.S);return m[1] if m else h
def best(who,a):
    k=a.lower();say=SAY.get(k,a);T=[]
    for end,ls,ns in ((',',1.05,.4),('.',1.05,.4),(',',1.18,.4),('.',1.18,.6),(',',1.05,.67),('.',1.0,.3),(',',1.3,.5),('!',1.15,.5)):
        x=syn(who,say+end,ls,ns);h=hoer(who,x);s=sc(a.replace('Q N H','QNH'),h.replace(' ','') if k=='q n h' else h);T.append((s,-len(T),x,h))
        if s>.99:break
    T.sort(key=lambda q:q[:2]);return T[-1]
if __name__=='__main__':
    L='de';PH=phrases(L);AL=list(dict.fromkeys(DIG[L]+NATO+['Luis','Q N H']+FAC[L]+NAMES[L]+PH));pil=[a for a in AL if a in DIG[L]+NATO+['Luis']+NAMES[L]+[f for f in FAC[L] if f!='willkommen in'] or re.match(PILOT[L],a)]
    T={};buf=[];pos=0;low=[]
    for who,lst in(('t',AL),('p',pil)):
        for a in lst:
            s,_,x,h=best(who,a);T[who+a.lower()]=(round(pos/sr0,3),round(len(x)/sr0,3));buf+=[x,np.zeros(960,np.float32)];pos+=len(x)+960
            if s<.9:low.append(f'{who} {a} → {h} {s:.2f}')
    X=np.concatenate(buf);os.chdir('/home/claude/tts/neu');w=wave.open('de.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr0);w.writeframes((np.clip(X,-1,1)*32000).astype(np.int16).tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i','de.wav','-ac','1','-ar','16000','-c:a','libmp3lame','-b:a','32k','funk_de.mp3']);json.dump(T,open('tab.json','w'),ensure_ascii=False,separators=(',',':'))
    print(len(T),'Bausteine',round(pos/sr0),'s',os.path.getsize('funk_de.mp3'),'unsicher',len(low));print('\n'.join(low))
