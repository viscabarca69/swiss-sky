exec(open('/home/claude/tts/de2.py').read().split("if __name__=='__main__'")[0])
os.chdir('/home/claude/tts/neu');T=json.load(open('/tmp/fde.json'));X=np.frombuffer(wave.open('f.wav').readframes(10**9),np.int16).astype(np.float32)/32000;os.chdir('/home/claude/asr')
cut=lambda k:X[int(T[k][0]*sr0):int((T[k][0]+T[k][1])*sr0)]
def join(P,g=.02):
    n=sum(len(x) for x in P)+16000;o=np.zeros(n,np.float32);t=0
    for x in P:o[t:t+len(x)]+=x;t+=int(len(x)+(g-.0)*sr0)
    return o[:t+800]
CT={'bravo':[(['hotel','#','kilo'],'hotel bravo kilo'),(['information','#'],'information bravo')],'piste':[(['landung frei','#','eins','vier'],'landung frei piste eins vier'),(['start frei','#','zwo','acht'],'start frei piste zwo acht')],'turm':[(['zürich','#','luis','drei'],'zürich turm luis drei'),(['bern','#'],'bern turm')],'zwo':[(['luis','drei','#','null'],'luis drei zwo null'),(['wind','#','drei','null','grad'],'wind zwo drei null grad')],'null':[(['luis','drei','zwo','#'],'luis drei zwo null'),(['eins','#','fünf','grad'],'eins null fünf grad')],'komma':[(['eins','eins','acht','#','drei'],'eins eins acht komma drei')],'delta':[(['alpha','#','echo'],'alpha delta echo')],'wind':[(['luis','drei','#','zwo','acht'],'luis drei wind zwo acht')],'endanflug':[(['eins','#','vier'],'eins endanflug vier')]}
RAW={'bravo':['Bravo','Brawo','Brahwo'],'piste':['Piste','Piste,','Pißte'],'turm':['Turm','Turmm','Thurm'],'zwo':['zwo','zwoh'],'null':['null','Null','nulll'],'komma':['Komma','Komma,'],'delta':['Delta','Dälta'],'wind':['Wind','Windt'],'endanflug':['Endanflug','End-Anflug']}
import time;t0=time.time();buf=[];pos=len(X)
for who in 'tp':
    for a in CT:
        if who+a not in T or time.time()-t0>1500:continue
        def ev(x):
            s=0;h=[]
            for P,txt in CT[a]:
                L=[x if q=='#' else cut(who+q) if who+q in T else cut('t'+q) for q in P];r=hear(R,np.concatenate([PRE_,np.zeros(4000,np.float32),join(L)]));r=re.sub(r'^.*?laute\w*\W*','',r,flags=re.S);h.append(r);s+=sc(txt,r)
            return s/len(CT[a]),h
        global_pre=None
        if 'PRE_' not in globals():PRE_=syn('t','Achtung, der Funkspruch lautet:',1.05,.4)
        s0,h0=ev(cut(who+a));B=(s0,None,h0)
        for w in RAW[a]:
            for end,ls,ns in ((',',1.1,.4),('.',1.15,.5),(',',1.25,.6),('.',1.3,.67),('!',1.2,.5)):
                if B[0]>.985:break
                x=syn(who,w.rstrip(',')+end,ls,ns);s,h=ev(x)
                if s>B[0]+.01:B=(s,x,h)
        print(who,a,round(s0,2),h0,'→',round(B[0],2),B[2],flush=True)
        if B[1] is not None:T[who+a]=[pos/sr0,len(B[1])/sr0];buf+=[B[1],np.zeros(960,np.float32)];pos+=len(B[1])+960
Y=np.concatenate([X]+buf);os.chdir('/home/claude/tts/neu');w=wave.open('de3.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr0);w.writeframes((np.clip(Y,-1,1)*32000).astype(np.int16).tobytes());w.close();json.dump(T,open('tab3.json','w'),ensure_ascii=False);print('fertig',flush=True)
