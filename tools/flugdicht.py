# flugdicht.py – Netzteil von data/ck/flug.bin mit libdeflate Stufe 12 neu packen (rund 0,5 MB kleiner, normales gzip). Nach jedem mkflug.mjs. Braucht: pip install deflate
import struct,json,gzip,deflate,os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../data/ck/flug.bin');b=open(p,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);a=4+n;net=b[a:a+h['net']];rest=b[a+h['net']:]
q=deflate.gzip_compress(gzip.decompress(net),12)
if len(q)<len(net):
    h['net']=len(q);k=json.dumps(h,separators=(',',':'),ensure_ascii=False).encode();open(p,'wb').write(struct.pack('<I',len(k))+k+q+rest)
print(len(b),'→',os.path.getsize(p))
