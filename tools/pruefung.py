# Auswahl und Auswertung für tools/pruefung.sh (17.34, Punkt 223)
import sys,re,os,random,datetime,shutil
TYP='l320 l32n l330 l340 l346 l350 l747 l380 l777 l787 foehn m24 fl18 fl35 titlis porter ju52 feuer alpina saentis'.split()
GROSS=[('ZRH16','BSL','LFSB'),('GVA','ZRH14','LSZH'),('BSL','GVA','LSGG'),('ZRH14','GVA','LSGG')];KLEIN=[('EMM','SIO','LSGS'),('BUO','LUG','LSZA'),('SIO','MEI','LSMM'),('PAY','MEI','LSMM'),('GVA','SMV','LSZS')]
MIS='m1 m2 m3 m4 m5 m6 m7 m8 m9 m10 m11 m12 m13 m14 m15 m16 m17 m18 m19 m20 m21 m22 m23 m24 m25 m26 m27 b1 b2 b3 b4 b5 b6 b7 c1 c2 c3 c4 c5 c6 c7 c8 n1 n1b n1c n2 n3 n4 n5 j1 j2 p1 p2'.split()
LEK='l1 l2 l3 l4 l5 l6 l7 l8 l9 l10 l11 l12 l13 l14 lh'.split();WX='fair clear cloudy rain snow storm fog'.split();WI='calm light mid storm'.split()
def wahl(art):
    r=random.Random(datetime.date.today().toordinal());k=art!='voll'
    def flug(t):
        a=r.choice(KLEIN if t in('foehn','m24','fl18','fl35','titlis','porter','ju52','feuer','alpina','saentis') else GROSS);w=r.choice(WX);return ':'.join((t,)+a+(w,'mid' if w in('storm','fog') else r.choice(WI[:3]),str(r.choice([8,13,19,23]))))
    f=[flug(t) for t in (r.sample(TYP,4) if k else TYP)];print('FLUEGE="%s"'%' '.join(f));print('MISSIONEN="%s"'%' '.join(r.sample(MIS,6) if k else MIS));print('LEKTIONEN="%s"'%' '.join(r.sample(LEK,3) if k else LEK))
    print('LOECHER="%s"'%' '.join(x+':flug,boden,tuer' for x in (r.sample(TYP[:12],1) if k else TYP)));print('LECK="l320:ZRH16,alpina:SIO,l320:BSL,alpina:EMM,l320:LUG,alpina:BRN"');print('HANDY="l320:ZRH16 l777:GVA fl35:PAY%s"'%('' if k else ' alpina:SIO l380:ZRH14 rega:BUO l787:BSL ju52:EMM m24:SMV foehn:LUG'))
def three(q):
    shutil.copytree(q,'/tmp/three_l');p='/tmp/three_l/build/three.module.js';s=open(p).read()
    for k in('class Texture extends EventDispatcher {','class BufferGeometry extends EventDispatcher {'):
        i=s.index(k);j=s.index('super();',i)+8;s=s[:j]+"this.__st=new Error().stack;this.__f=globalThis.__FL||0;"+s[j:]
    i=s.index('class EventDispatcher {');k='addEventListener( type, listener ) {';j=s.index(k,i)+len(k);s=s[:j]+"if(type==='dispose'&&(this.isTexture||this.isBufferGeometry))(globalThis.__LV=globalThis.__LV||new Map()).set(this.id+(this.isTexture?'t':'g'),this);"+s[j:]
    k='dispatchEvent( event ) {';j=s.index(k,i)+len(k);s=s[:j]+"if(event.type==='dispose'&&globalThis.__LV)globalThis.__LV.delete(this.id+(this.isTexture?'t':'g'));"+s[j:];open(p,'w').write(s)
def lies(f):
    try:return open(f).read()
    except OSError:return ''
def auswerten():
    F=[];ok=lambda g,n,t:(print(('  ok   ' if g else '  FEHLER ')+n+': '+t),F.append(n) if not g else None)
    print('Ganze Flüge')
    for b in lies('/tmp/pr_flug.txt').split('== ')[1:]:
        n=b.split('\n')[0];m=re.search(r'"n":"(\w)"',b);u='übergibt' in b;ok(('ABSTURZ' not in b) and (u or m and m[1] in 'SAB'),n,'Note '+m[1] if m else 'übergibt im Endanflug' if u else (re.search(r'ABSTURZ.*',b) or ['nicht gelandet'])[0][:110])
    print('Missionen')
    for b in lies('/tmp/pr_mis.txt').split('== ')[1:]:
        n=b.split('\n')[0];ok('ERFÜLLT' in b,n,(re.search(r'★+ \w|ERFÜLLT',b) or [re.sub(r'\s+',' ',b)[:140]])[0])
    print('Lektionen')
    for l in re.findall(r'^(l(?:\d+|h)) (.*)$',lies('/tmp/pr_lek.txt'),re.M):ok(l[1].startswith('GESCHAFFT'),l[0],l[1][:90])
    print('Löcher (A = man schaut durch die Haut, über 900 cm² ausser an offenen Türen)')
    for f in sorted(os.listdir('/tmp/pr_lo') if os.path.isdir('/tmp/pr_lo') else []):
        if not f.endswith('.txt'):continue
        st='';g=[]
        for l in lies('/tmp/pr_lo/'+f).split('\n'):
            if l.startswith('##'):st=' '.join(l.split()[2:4])
            elif l.startswith('A ') and not st.startswith('tuer') and int(l.split()[1])>900 and not re.search('ckGlas|kabFenster|fgInner',l):g.append(st+' '+l[:60])
        ok(len(g)<1,f[:-4],'dicht' if not g else '; '.join(g[:3]))
    print('Lecksuche (Bilder auf der Grafikkarte nach Flug 3 und 6)')
    B=[int(x) for x in re.findall(r'Bilder (\d+) \(',lies('/tmp/pr_leck.txt'))]
    if B:ok(len(B)>5 and B[5]<=B[2]*1.05+2,'Bilder','%s'%B)
    print('Handy (WebKit, ohne Grafikteil)')
    S=[int(x) for x in re.findall(r'Start \d+ .*?Spitze (\d+)',lies('/tmp/pr_handy.txt'))]
    if S:ok(max(S)<1500,'Spitze','%d MB'%max(S))
    print('PRUEFUNG OK' if not F else 'PRUEFUNG FEHLER %d: %s'%(len(F),', '.join(F)))
{'wahl':lambda:wahl(sys.argv[2]),'three':lambda:three(sys.argv[2]),'auswerten':auswerten}[sys.argv[1]]()
