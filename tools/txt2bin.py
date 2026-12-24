# Die Werkzeuge in tools/pipeline schreiben Base64-Text (name.txt, name_2.txt …). Das Spiel lädt seit 16.26 Binärdateien:  python3 tools/txt2bin.py data/houses.txt  → data/houses.bin (Teile bis 16 MB)
import base64,os,sys
for f in sys.argv[1:]:
    n=f[:-4];T=[f]+[f'{n}_{k}.txt' for k in range(2,9)];T=[t for t in T if os.path.exists(t)];b=base64.b64decode(''.join(open(t).read().strip() for t in T));N=-(-len(b)//16000000);g=-(-len(b)//N)
    for i in range(N):open(n+('' if i<1 else f'_{i+1}')+'.bin','wb').write(b[i*g:(i+1)*g])
    print(n,N,len(b));[os.remove(t) for t in T]
