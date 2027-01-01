# ortho_packen.py – Luftbilder packen (17.32, Punkt 221): 424 Einzeldateien → 10 Übersichtsbilder + 106 Doppelkacheln
#   ein:  python3 tools/ortho_packen.py ein <ordner mit E_N_l.webp / E_N_h.webp>
#   aus:  python3 tools/ortho_packen.py aus <zielordner>      (scharfe Kacheln wieder einzeln, unverändert; dazu l-Bilder 512²)
# Übersicht: data/ortho/u_<id>.webp – ganzes Gebiet, T Pixel je km (Zürich/Strengelbach 512, sonst 256), Norden oben
# Kacheln:   data/ortho/p_<E>_<N0>.bin – uint32 Länge der ersten, dann beide WebP (N0 und N0+1) hintereinander, unverändert
import sys,os,re,struct
from PIL import Image
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');D=os.path.join(W,'data/ortho')
R=[(m[1],*map(int,m.groups()[1:])) for m in re.finditer(r"\{id:'(\w+)',name:'[^']*',e0:(\d+),e1:(\d+),n0:(\d+),n1:(\d+),T:(\d+)",open(os.path.join(W,'js/ortho.js')).read())]
def ein(q):
    n=0
    for id,e0,e1,n0,n1,T in R:
        A=Image.new('RGB',((e1-e0)*T,(n1-n0)*T))
        for e in range(e0,e1):
            for m in range(n0,n1):
                im=Image.open(f'{q}/{e}_{m}_l.webp').convert('RGB')
                if im.size!=(T,T):im=im.resize((T,T),Image.BOX if im.size[0]==2*T else Image.LANCZOS)
                A.paste(im,((e-e0)*T,(n1-1-m)*T))
            for m in range(n0,n1,2):
                a=open(f'{q}/{e}_{m}_h.webp','rb').read();b=open(f'{q}/{e}_{m+1}_h.webp','rb').read() if m+1<n1 else b''
                p=f'{D}/p_{e}_{m}.bin';open(p,'wb').write(struct.pack('<I',len(a))+a+b);n+=os.path.getsize(p)
        p=f'{D}/u_{id}.webp';A.save(p,quality=92,method=6);n+=os.path.getsize(p);print(id,A.size,os.path.getsize(p))
    print('zusammen',round(n/1e6,1),'MB')
def aus(z):
    os.makedirs(z,exist_ok=True)
    for id,e0,e1,n0,n1,T in R:
        A=Image.open(f'{D}/u_{id}.webp')
        for e in range(e0,e1):
            for m in range(n0,n1):A.crop(((e-e0)*T,(n1-1-m)*T,(e-e0+1)*T,(n1-m)*T)).resize((512,512),Image.LANCZOS).save(f'{z}/{e}_{m}_l.webp',quality=95)
            for m in range(n0,n1,2):
                b=open(f'{D}/p_{e}_{m}.bin','rb').read();k=struct.unpack('<I',b[:4])[0];open(f'{z}/{e}_{m}_h.webp','wb').write(b[4:4+k])
                if m+1<n1:open(f'{z}/{e}_{m+1}_h.webp','wb').write(b[4+k:])
{'ein':ein,'aus':aus}[sys.argv[1]](sys.argv[2])
