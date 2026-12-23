import subprocess,json,re,os,wave,io,sys,numpy as np
C=json.load(open('corp.json'))
NAMES={'en':['Zurich','Emmen','Buochs','Alpnach','Birrfeld','Hausen','Hausen am Albis','Bern','Bern-Belp','Interlaken','Meiringen','Reichenbach','Raron','Sion','Zofingen','Zofingen-Strengelbach','Grenchen','Geneva','Basel','Basel-Mulhouse','Lugano','Altenrhein','St. Gallen-Altenrhein','St. Gallen','Samedan','Payerne'],
 'de':['Zürich','Emmen','Buochs','Alpnach','Birrfeld','Hausen','Hausen am Albis','Bern','Bern-Belp','Interlaken','Meiringen','Reichenbach','Raron','Sion','Zofingen','Zofingen-Strengelbach','Grenchen','Genf','Genève','Basel','Basel-Mulhouse','Lugano','Altenrhein','St. Gallen-Altenrhein','St. Gallen','Samedan','Payerne']}
DIG={'en':['zero','one','two','tree','four','fife','six','seven','eight','niner','decimal','hundred','thousand','minus'],'de':['null','eins','zwo','drei','vier','fünf','sechs','sieben','acht','neun','Komma','hundert','tausend','minus']}
NATO='Alpha Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-Ray Yankee Zulu'.split()
FAC={'en':['Information','Ground','Tower','Departure','welcome to'],'de':['Information','Info','Rollkontrolle','Turm','Tour','Torre','Abflug','willkommen in']}
def phrases(L):
    nm=sorted(NAMES[L]+['Zürich','Genf'],key=len,reverse=True);vs={w.lower() for w in DIG[L]+NATO+['Luis','Q','N','H']};P={}
    for s in C[L]:
        me=0
        for n in nm: s=re.sub(r'(?<!\w)'+re.escape(n)+r'(?!\w)','|',s)
        for f in FAC[L]: s=re.sub(r'(?<!\w)'+re.escape(f)+r'(?!\w)','|',s) if f not in('Information',) else s
        for seg in re.split(r'[|,.!:;]+\s*',s):
            r=[]
            for w in seg.split()+['0']:
                if w.lower() in vs or re.match(r'^-?\d+$',w):
                    if r: P[' '.join(r)]=1
                    r=[]
                else: r.append(w)
    return [p for p in P if p.lower() not in('information',)]
PILOT={'en':r'^(request taxi|information|ready for departure|runway|airborne|passing|feet|miles out|for landing runway)$','de':r'^(rollbereit|Information|bereit zum|Piste|in der Luft|steigend durch|Meter|Fuss|Kilometer vor dem Platz|für Landung Piste)$'}
SAY={'fife':'five','tree':'three','niner':'niner','Q N H':'Q N H','Buochs':'Buochs'}
sr0=16000
def tts(model,texts,spk=None,ls='1.0'):
    d='/tmp/pw';subprocess.run(['rm','-rf',d]);os.makedirs(d);out=[]
    exe='piper_amd64/piper/piper'
    for i,t in enumerate(texts):
        a=[exe,'--model',model,'--output_file',f'{d}/{i}.wav','--length_scale',ls]
        if spk is not None:a+=['--speaker',str(spk)]
        r=subprocess.run(a,input=(t+'.\n').encode(),capture_output=True)
        if not os.path.exists(f'{d}/{i}.wav'):print(r.stderr[-300:]);sys.exit(1)
        w=wave.open(f'{d}/{i}.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
        if sr!=sr0: x=np.interp(np.arange(0,len(x),sr/sr0),np.arange(len(x)),x)
        e=np.sqrt(np.convolve(x*x,np.ones(160)/160,'same'));ix=np.where(e>max(0.006,e.max()*0.03))[0];x=x[max(0,ix[0]-240):ix[-1]+480]
        x=x*(0.12/np.sqrt((x*x).mean()+1e-9));x=np.tanh(x*1.1)/1.1;n=80;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);out.append(x)
    return out
VO={'en':{'t':('voice-en-us-libritts-high/en-us-libritts-high.onnx',None),'p':('voice-en-us-libritts-high/en-us-libritts-high.onnx',None)},
    'de':{'t':('voice-de-thorsten-low/de-thorsten-low.onnx',None),'p':('voice-de-kerstin-low/de-kerstin-low.onnx',None)}}
def pitch(x):
    f=[]
    for i in range(0,len(x)-1024,512):
        s=x[i:i+1024];s=s-s.mean();a=np.correlate(s,s,'full')[1023:]
        if a[0]<1: continue
        k=a[sr0//330:sr0//70];j=k.argmax()
        if k[j]>.45*a[0]:f.append(sr0/(j+sr0//330))
    return np.median(f) if f else 0
if __name__=='__main__':
    if sys.argv[1]=='wahl':
        T=['cleared to land runway one four wind two three zero degrees one zero knots']
        for s in range(0,60,3):
            x=tts(VO['en']['t'][0],T,s,'0.95')[0];X=np.abs(np.fft.rfft(x));fr=np.fft.rfftfreq(len(x),1/sr0);print(s,'Tonhöhe',round(pitch(x)),'Dauer',round(len(x)/sr0,1),'Anteil 2-4 kHz',round(float((X[(fr>2000)&(fr<4000)]**2).sum()/(X**2).sum()),3),flush=True)
