# backen.py <flugzeug,…> – Rundbilder über die Prüfumgebung (tw/repl.mjs, volle Grafik) backen → /home/claude/rb/<id>.png + <id>.json
import sys,json,base64,gzip,urllib.request,os
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/ecken.js').read()+open(D+'/backen.js').read()
def js(c,t=280):return urllib.request.urlopen(urllib.request.Request('http://localhost:8996/',data=c.encode()),timeout=t).read().decode()
ST=1500000;WEG={'alpina':['leftwindow','leftwindow_interior','rightwindow','rightwindow_interior']};FEST={'e160':[],'fl18':[]};ART={'fl35':{'pl':'pfd','pr':'nd'}}
for id in sys.argv[1].split(','):
    print(id,js("document.getElementById('desk').style.display='none';window.__DRAW=0;window.__dbgCam=null;A.startFlight({rev:false,weather:'clear',wind:'light',hour:12.5,plane:'%s',ap:'ZRH16',air:true,season:'summer'});for(let i=0;i<400&&A.state!=='fly';i++)await new Promise(r=>setTimeout(r,250));A.G.cam=1;for(let i=0;i<900&&!(A.CK3.cur&&A.CK3.cur.ok);i++)await new Promise(r=>setTimeout(r,250));await new Promise(r=>setTimeout(r,6000));return A.state+' '+!!(A.CK3.cur&&A.CK3.cur.ok)"%id).strip()[:200],flush=True)
    r=js("const par=%s;"%json.dumps({'w':4096,'fest':FEST.get(id,[]),'weg':WEG.get(id,[]),'art':ART.get(id,{})})+JS)
    r=r.strip()
    if r.startswith('"'):r=json.loads(r)
    try:q=json.loads(r)
    except Exception as e:print('FEHLER',r[:600]);continue
    g=b''.join(base64.b64decode(js("const u=window.__rb.subarray(%d,%d);let b='';for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(b)"%(o,o+ST)).strip().strip('"')) for o in range(0,q.pop('n'),ST))
    a=np.frombuffer(gzip.decompress(g),np.uint8).reshape(q['h'],q['w'],4)[::-1];Image.fromarray(a,'RGBA').save(f'/home/claude/rb/{id}.png',compress_level=1);json.dump(q,open(f'/home/claude/rb/{id}.json','w'));print(id,q['w'],q['h'],[s[:2] for s in q['scr']],q['alle'],round(q['pit'],2),q['fov'],flush=True)
