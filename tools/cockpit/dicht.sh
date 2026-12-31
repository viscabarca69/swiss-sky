# dicht.sh <name …> – data/ck/<name>.bin dichter packen (ckdicht.mjs, libdeflate 12); Bild bleibt gleich
. ~/env.sh; cd /home/claude/tw; for n in "$@"; do node /home/claude/dev/tools/cockpit/ckdicht.mjs /home/claude/dev/data/ck/$n.bin /tmp/$n.roh && python3 - $n <<'P'
import deflate,os,sys,struct,json,io
from PIL import Image
n=sys.argv[1];d=open(f'/tmp/{n}.roh','rb').read();KL={'a339':{'carpet.png':1024},'a343':{'carpet.png':1024}}.get(n,{})
if KL:
    L=struct.unpack('<I',d[:4])[0];J=json.loads(d[4:4+L]);b=d[4+L:];T=[];o=0
    def put(x):
        global o;r=[o,len(x)];T.append(x);o+=len(x);return r
    for g in J['g']:g['p']=[put(b[a:a+c]) for a,c in g['p']]
    for k,t in J['tex'].items():
        x=b[t[0]:t[0]+t[1]]
        if k in KL and max(t[2:4])>KL[k]:
            i=Image.open(io.BytesIO(x));f=KL[k]/max(i.size);i=i.resize((int(i.width*f),int(i.height*f)),Image.LANCZOS);q=io.BytesIO();i.save(q,'WEBP',quality=80,method=6);x=q.getvalue();t[2],t[3]=i.size
        t[0],t[1]=put(x)
    for q in('fonts','extra'):
        for k,t in J.get(q,{}).items():t[0],t[1]=put(b[t[0]:t[0]+t[1]])
    h=json.dumps(J,separators=(',',':'),ensure_ascii=False).encode();d=struct.pack('<I',len(h))+h+b''.join(T)
z=deflate.gzip_compress(d,12);p=f'/home/claude/dev/data/ck/{n}.bin';a=os.path.getsize(p)
if len(z)<a:open(p,'wb').write(z)
print(n,a,len(z))
P
done
