import re,sys
t=open(sys.argv[1]).read().split('== ')
ok=[];bad=[]
for b in t[1:]:
    i=b.split('\n')[0];(ok if 'MISSION ERFÜLLT' in b else bad).append((i,b))
print(len(ok),'erfüllt',' '.join(x[0]+(re.search(r'★★★ (.) ',x[1]) or [0,'?'])[1] for x in ok))
for i,b in bad:print(i,'\n  ','\n   '.join(l[:420] for l in b.split('\n')[2:5]))
