from gen import *
SP={'en':(15,24),'de':(None,None)};TAB={}
for L in('en','de'):
    PH=phrases(L);AL=DIG[L]+NATO+['Luis','Q N H']+FAC[L]+NAMES[L]+PH;AL=list(dict.fromkeys(AL))
    pil=[a for a in AL if a in DIG[L]+NATO+['Luis']+NAMES[L]+[f for f in FAC[L] if f not in('welcome to','willkommen in')] or re.match(PILOT[L],a)]
    print(L,len(AL),len(pil),PH,flush=True);buf=[];pos=0;T={}
    for who,lst,sp in(('t',AL,SP[L][0]),('p',pil,SP[L][1])):
        xs=tts(VO[L][who][0],[SAY.get(a,a) for a in lst],sp,'0.92')
        for a,x in zip(lst,xs):
            T[who+a.lower()]=(round(pos/sr0,3),round(len(x)/sr0,3));buf+=[x,np.zeros(960)];pos+=len(x)+960
    X=np.concatenate(buf);w=wave.open(f'{L}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr0);w.writeframes((np.clip(X,-1,1)*32000).astype(np.int16).tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{L}.wav','-ac','1','-ar','16000','-c:a','libmp3lame','-b:a','32k',f'funk_{L}.mp3']);print(L,round(pos/sr0),'s',os.path.getsize(f'funk_{L}.mp3'),flush=True);TAB[L]=T
json.dump(TAB,open('tab.json','w'),ensure_ascii=False,separators=(',',':'))
