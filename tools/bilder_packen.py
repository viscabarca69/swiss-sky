# bilder_packen.py – 16.42: bilder/mehr/*.jpg zu bilder/mehr.bin bündeln (Kennung «SSBP» davor, sonst lehnt das Artifact die Datei ab), Lage und Liste der einzelnen Bilder in js/bilder.js
import glob,os,sys,json,hashlib,re
R=os.path.dirname(os.path.abspath(__file__))+'/../';b=b'SSBP';L={}
for f in sorted(glob.glob(R+'bilder/mehr/*.jpg')):
    w=(sys.argv[1]+'/'+os.path.basename(f)[:-4]+'.webp') if len(sys.argv)>1 else '';d=open(w if w and os.path.exists(w) else f,'rb').read();# 17.3: Ordner mit WebP-Fassungen (ein Drittel kleiner)
    L[os.path.basename(f)[:-4]]=[len(b),len(d)];b+=d
open(R+'bilder/mehr.bin','wb').write(b);v=hashlib.sha256(b).hexdigest()[:8]
fest=[os.path.basename(f)[:-4] for f in sorted(glob.glob(R+'bilder/*.jpg'))];J=R+'js/bilder.js';t=open(J).read()
t=re.sub(r"const MEHR=.*?;/\*DATEN\*/",lambda m:'const MEHR='+json.dumps({'v':v,'L':L},separators=(',',':'))+',FEST='+json.dumps(fest,separators=(',',':'))+';/*DATEN*/',t);open(J,'w').write(t);print(len(L),'im Bündel',round(len(b)/1e6,2),'MB,',len(fest),'einzeln')
