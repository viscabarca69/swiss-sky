# schwache Bausteine mit anderen Schreibweisen nachbessern, Ergebnis an neu/de.wav anhängen
exec(open('de2.py').read().split("if __name__=='__main__'")[0])
os.chdir('/home/claude/tts/neu');T=json.load(open('tab.json'));X=np.frombuffer(wave.open('de.wav').readframes(10**9),np.int16).astype(np.float32)/32000;os.chdir('/home/claude/asr')
W={'t':'fünf,Juliett,Mike,Papa,Quebec,X-Ray,Q N H,Turm,Emmen,Buochs,Birrfeld,Raron,Genève,Payerne,Piste,via,Altenrhein,Grenchen','p':'sechs,neun,hundert,Juliett,Romeo,X-Ray,Turm,Torre,Emmen,Birrfeld,Raron,Genève,Payerne,Piste,bereit zum,Fuss,Altenrhein,Grenchen'}
S={'Turm':['Turm','Turrm','der Turm'],'Piste':['Piste','Pisste','Pißte','Pisten'],'Fuss':['Fuß','Fuus'],'Emmen':['Emmen','Ämmen','Emmenn'],'Q N H':['Kuh Enn Ha','Q, N, H','Kuh-Enn-Hah'],'fünf':['fünf','fünnf','fünef'],'Mike':['Maik','Meik'],'Papa':['Papa','Papah'],'Juliett':['Juliett','Dschuliett','Julijett'],'Quebec':['Kwebeck','Kebeck'],'X-Ray':['Ex Rey','Ex-Räi','Iksrey'],'Buochs':['Buochs','Buoks','Buochs'],'Birrfeld':['Birrfeld','Birfeld','Birr-Feld'],'Raron':['Raron','Rarohn','Raronn'],'Genève':['Schenäv','Schönäff','Genf'],'Payerne':['Pajern','Päjern','Pajärn'],'via':['via','wia','wieja'],'Altenrhein':['Altenrhein','Alten-Rhein','Altenrein'],'Grenchen':['Grenchen','Gränchen'],'sechs':['sechs','sex','seks'],'neun':['neun','noin'],'hundert':['hundert','hunndert'],'Romeo':['Romeo','Rohmeo'],'Torre':['Torre','Torreh'],'bereit zum':['bereit zum','bereit, zum']}
ZI={'Mike':'mike maik meik mikey','Genève':'genève geneve genev genf schenäf','Q N H':'qnh kuenha','X-Ray':'xray exray ex-ray','Quebec':'quebec quebeck quebek','Fuss':'fuss fuß','Payerne':'payerne pajern payern','via':'via wia','Buochs':'buochs buox buoks','Torre':'torre tore','Juliett':'juliett juliet juliette','sechs':'sechs 6 sex'}
buf=[];pos=len(X)
for who in W:
    for a in W[who].split(','):
        z=ZI.get(a,a).split() if a in ZI else [a];alt=None;B=(-1,None,'','')
        def r(x):
            h=hoer(who,x);return max(sc(q,h.replace(' ','') if a in ZI else h) for q in z),h
        o,l=T[who+a.lower()];x0=X[int(o*sr0):int((o+l)*sr0)];s0,h0=r(x0);B=(s0,None,h0,'alt')
        for say in S[a]:
            if say in('der Turm','Pisten'):continue
            for end,ls,ns in ((',',1.1,.4),('.',1.1,.5),('.',1.25,.6),('!',1.15,.6),(',',1.25,.67),('.',1.35,.4)):
                if B[0]>.99:break
                x=syn(who,say+end,ls,ns);s,h=r(x)
                if s>B[0]+.01:B=(s,x,h,say+end)
        print(who,a,round(s0,2),h0,'→',round(B[0],2),B[2],B[3],flush=True)
        if B[1] is not None:T[who+a.lower()]=[round(pos/sr0,3),round(len(B[1])/sr0,3)];buf+=[B[1],np.zeros(960,np.float32)];pos+=len(B[1])+960
X=np.concatenate([X]+buf);os.chdir('/home/claude/tts/neu');w=wave.open('de3.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr0);w.writeframes((np.clip(X,-1,1)*32000).astype(np.int16).tobytes());w.close();json.dump(T,open('tab3.json','w'),ensure_ascii=False,separators=(',',':'))
