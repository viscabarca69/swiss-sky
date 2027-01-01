# WebKit-Prüfung (wie Safari/Ecosia auf dem iPhone): python3 wk.py <repo> [breite hoehe] – startet Xvfb + WebKitWebDriver, lädt das Spiel mit iPhone-Kennung, tippt sich durch, Bilder /tmp/wk_*.png
import sys,os,json,time,base64,subprocess,threading,urllib.request,http.server,mimetypes
ROOT=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390
THREE=os.environ['THREE_DIR'];UA=os.environ.get('UA','Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1 (Ecosia ios@11.4.0.2)')
for k in list(os.environ):
    if k.lower().endswith('_proxy'):del os.environ[k]
INJ='<script>'+os.environ.get('VORJS','')+'</script><script>/*HSCR MMQ*/{const m=window.matchMedia.bind(window);window.matchMedia=q=>/pointer: ?coarse|hover: ?none/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:m(q);}for(const [k,v] of [["width",390],["height",844],["availWidth",390],["availHeight",844]])Object.defineProperty(screen,k,{get:()=>v});for(const [k,v] of [["innerWidth",844],["innerHeight",390],["devicePixelRatio",3]])Object.defineProperty(window,k,{get:()=>v});Object.defineProperty(navigator,"userAgent",{get:()=>%s});Object.defineProperty(navigator,"maxTouchPoints",{get:()=>5});window.__ERR=[];addEventListener("error",e=>__ERR.push("E "+(e.message||(e.target&&(e.target.src||e.target.href)))+" "+(e.filename||"").split("/").pop()+":"+e.lineno+" "+String(e.error&&e.error.stack||"").slice(0,400)),true);addEventListener("unhandledrejection",e=>__ERR.push("P "+String(e.reason&&e.reason.stack||e.reason).slice(0,500)));for(const k of["error","warn"]){const f=console[k];console[k]=(...a)=>{__ERR.push(k+" "+a.map(String).join(" ").slice(0,400));f.apply(console,a);};}</script>'%json.dumps(UA)
def webp(f,d):
    """17.36: dieses WebKit kann kein AVIF (Safari ab iOS 16 schon) – für die Prüfung unterwegs in WebP umwandeln, gleiche Bildgrösse und damit gleicher Speicher"""
    from PIL import Image;import io,struct
    z='/tmp/wkcache/'+os.path.basename(f);os.makedirs('/tmp/wkcache',exist_ok=True)
    if os.path.exists(z) and os.path.getmtime(z)>=os.path.getmtime(f):return open(z,'rb').read()
    def w(b):
        o=io.BytesIO();Image.open(io.BytesIO(b)).save(o,'WEBP',quality=80,method=0);return o.getvalue()
    if f.endswith('.avif'):r=w(d)
    else:
        l=struct.unpack('<I',d[:4])[0];a=w(d[4:4+l]);r=struct.pack('<I',len(a))+a+(w(d[4+l:]) if len(d)>4+l else b'')
    open(z+'.t%d'%threading.get_ident(),'wb').write(r);os.replace(z+'.t%d'%threading.get_ident(),z);return r
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(self):
        u=self.path.split('?')[0]
        f=os.path.join(THREE,u[7:]) if u.startswith('/three/') else os.path.join(ROOT,'index.html' if u=='/' else u[1:])
        if not os.path.isfile(f):self.send_error(404);return
        d=open(f,'rb').read()
        if f.endswith('.avif') or '/ortho/p_' in f:d=webp(f,d)
        if f.endswith('index.html'):d=d.decode().replace('https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/').replace('<head>','<head>'+INJ,1).encode()
        self.send_response(200);t={'.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}.get(os.path.splitext(f)[1]) or mimetypes.guess_type(f)[0] or 'application/octet-stream'
        self.send_header('content-type',t);self.send_header('content-length',str(len(d)));self.end_headers()
        try:self.wfile.write(d)
        except Exception:pass
http.server.ThreadingHTTPServer.allow_reuse_address=True
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8791),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
os.environ.update(DISPLAY=':77',LIBGL_ALWAYS_SOFTWARE='1',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',GALLIUM_DRIVER='llvmpipe',JSC_forceRAMSize=os.environ.get('RAMB','3000000000'))
os.system('rm -f /tmp/.X77-lock /tmp/.X11-unix/X77')
P=[subprocess.Popen(['Xvfb',':77','-screen','0','1280x1000x24'],stderr=subprocess.DEVNULL),None];time.sleep(1.5)
P[1]=subprocess.Popen(['WebKitWebDriver','--port=4455','--host=127.0.0.1'],stderr=open('/tmp/wkd.txt','w'));time.sleep(1.5)
def R(m,p,b=None,to=300):
    q=urllib.request.Request('http://127.0.0.1:4455'+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'content-type':'application/json'})
    try:return json.load(urllib.request.urlopen(q,timeout=to))['value']
    except urllib.error.HTTPError as e:raise RuntimeError(e.read().decode()[:600])
def ram():
    o=[]
    for p in os.listdir('/proc'):
        if p.isdigit():
            try:
                if 'WebKitWebProc' in open('/proc/%s/comm'%p).read():
                    t=open('/proc/%s/status'%p).read();o.append('/'.join(str(int(x.split()[1])//1024) for x in t.split('\n') if x.startswith(('VmRSS','VmHWM'))))
            except Exception:pass
    return 'Speicher (Spitze/jetzt MB) '+' '.join(o)
RS=[];RG={}
def pid():
    for p in os.listdir('/proc'):
        if p.isdigit():
            try:
                if 'WebKitWebProc' in open('/proc/%s/comm'%p).read():return p
            except Exception:pass
def mess():
    p=None
    while True:
        try:
            if not p:p=pid()
            if p:
                r=int(open('/proc/%s/statm'%p).read().split()[1])*4//1024;h=0
                if os.environ.get('NETTO'):
                    f=open('/proc/%s/smaps'%p)
                    for l in f:
                        if l.rstrip().endswith('[heap]'):
                            for l2 in f:
                                if l2.startswith('Rss:'):h=int(l2.split()[1])//1024;break
                            break
                    f.close()
                RS.append((time.time()*1000,r-h))
                if os.environ.get('GROSS'):
                    tt=time.time()*1000
                    for l in open('/proc/%s/maps'%p):
                        q=l.split()
                        if len(q)==5 and q[1].startswith('rw'):
                            a,b=q[0].split('-');z=(int(b,16)-int(a,16))/1048576
                            if 9<=z<130:
                                k=(a,round(z,1));RG.setdefault(k,[tt,tt])[1]=tt
        except Exception:p=None
        time.sleep(.05)
threading.Thread(target=mess,daemon=True).start()
def marken():
    M=J('return window.__M||[]');M.append([time.time()*1000,'ENDE'])
    for i in range(len(M)-1):
        a,b=M[i][0],M[i+1][0];q=[r for t,r in RS if a<=t<=b] or [0]
        if b-a>60:print('%7.1fs %-22s Anfang %5d Spitze %5d Ende %5d'%((b-a)/1000,M[i][1],q[0],max(q),q[-1]),flush=True)
def grosse():
    M=[m for m in J('return window.__M||[]')]
    def wo(t):
        r='vor'
        for m in M:
            if m[0]<=t:r=m[1]
        return r
    for (a,z),(t1,t2) in sorted(RG.items(),key=lambda q:q[1][0]):
        if t2-t1>150:print('  G %6.1f MB ab %6.1fs (%s) bis %6.1fs (%s)'%(z,(t1-T00)/1000,wo(t1),(t2-T00)/1000,wo(t2)),flush=True)
def karte(n):
    import re,collections
    p=pid();G=collections.Counter();N=collections.Counter();big=[];cur=None
    for l in open('/proc/%s/smaps'%p):
        m=re.match(r'([0-9a-f]+)-([0-9a-f]+) (\S+) \S+ \S+ (\d+)\s*(.*)',l)
        if m:cur=(int(m[2],16)-int(m[1],16),m[3],m[5].strip() or 'anon');continue
        if l.startswith('Rss:'):
            r=int(l.split()[1])/1024
            if r<=0:continue
            k=cur[2] if cur[2]!='anon' else 'anon '+cur[1]+' '+('<1' if cur[0]<1<<20 else '1-8' if cur[0]<8<<20 else '8-64' if cur[0]<64<<20 else '>64')+' MB'
            k=re.sub(r'.*/','',k);G[k]+=r;N[k]+=1
            if cur[2]=='anon' and r>4:big.append((round(r),round(cur[0]/1048576,1),cur[1]))
    print('== Karte',n,round(sum(G.values())),flush=True)
    for k,v in G.most_common(14):print('   %6.0f MB %4dx %s'%(v,N[k],k))
    big.sort(reverse=True);print('   gross:',' '.join('%d/%.1f'%(a,b) for a,b,c in big[:60]),flush=True)
t0=time.time();T00=t0*1000;L=lambda *a:print('%ds'%(time.time()-t0),*a,flush=True)
try:
    s=R('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation','--geometry=%dx%d'%(W,H+90)]+(['--features='+os.environ['FEAT']] if os.environ.get('FEAT') else [])},'timeouts':{'script':200000,'pageLoad':280000}}}});S='/session/'+s['sessionId'];L('Sitzung',s['capabilities'].get('browserVersion'))
    J=lambda c,*a:R('POST',S+'/execute/sync',{'script':c,'args':list(a)})
    def bild(n):
        open('/tmp/wk_%s.png'%n,'wb').write(base64.b64decode(R('GET',S+'/screenshot')))
    def err():
        e=J('const e=window.__ERR.splice(0);return e');[print('  !!',x,flush=True) for x in e[:14]]
    R('POST',S+'/url',{'url':'http://127.0.0.1:8791/'});L('Seite da')
    for i in range(480):
        st=J('return window.__af?window.__af.state:null')
        if st and st!='load':break
        x=J('const e=document.getElementById("lstep");return e?e.textContent:""')
        if os.environ.get('SCHRITT'):print('   %.1fs'%(time.time()-t0),x[:60],ram()[27:],flush=True)
        time.sleep(.5)
    L('vm',J('return [typeof $vm, typeof $vm!=="undefined"?Object.getOwnPropertyNames($vm).filter(n=>/gc|heap|mem/i.test(n)):0]'))
    L('Zustand',st,J('const g=document.createElement("canvas").getContext("webgl2");return g?[g.getParameter(7937),g.getParameter(34930),innerWidth,innerHeight,document.getElementById("lstep")?document.getElementById("lstep").textContent:""]:"kein WebGL2"'));err();bild('0');L(ram());time.sleep(10);L(ram())
    if os.environ.get('NURMENU'):
        for i in range(200):
            if J('return !!window.__lateDone'):break
            time.sleep(.5)
        time.sleep(3);marken();L(ram());raise SystemExit
    TM=time.time()*1000;L('netto Menü: Spitze',max(r for t,r in RS),'jetzt',RS[-1][1]);L('gl',J('const g=window.__af.renderer.info.memory;return [g.textures,g.geometries]'));karte('Menü')
    for sel in (os.environ.get('TIPP') or '#dockApp,#wPlay,#mQuick').split(','):
        L('tippe',sel,J('const e=document.querySelector(arguments[0]);if(!e)return "fehlt";e.click();return "ok"',sel));time.sleep(4);err();(os.environ.get('OHNEB') or bild(sel.strip('#')))
    if os.environ.get('VORCFG'):J(os.environ['VORCFG']);time.sleep(float(os.environ.get('VORT','1')));L('netto vor Start',RS[-1][1]);TM=time.time()*1000
    if os.environ.get('CFG'):L('Start',J('window.__af.startFlight(Object.assign({rev:false,weather:"fair",wind:"light",hour:13,air:false,gate:false,season:"summer"},JSON.parse(arguments[0])));return 1',os.environ['CFG']))
    if os.environ.get('LISTE'):
        for nr,x in enumerate(os.environ['LISTE'].split()):
            pl,ap=x.split(':');n0=time.time()*1000;RS2=len(RS)
            J('window.__af.startFlight(Object.assign({rev:false,weather:"fair",wind:"light",hour:13,air:false,gate:false,season:"summer"},JSON.parse(arguments[0])));return 1',json.dumps({'plane':pl,'ap':ap}))
            for i in range(200):
                time.sleep(.4)
                if J('return window.__af.state')=='fly':break
            time.sleep(8);q=[r for t,r in RS if t>=n0];L('Start',nr+1,x,'%.0f s'%((time.time()*1000-n0)/1000),'Spitze',max(q),'jetzt',q[-1],'gl',J('const g=window.__af.renderer.info;return [g.memory.textures,g.memory.geometries,g.programs.length]'));err()
            if os.environ.get('CK'):# 17.37 (219): ins Cockpit wechseln (CK=on 3D-Cockpit, CK=auto Rundbild) und Speicher messen
                n1=time.time()*1000;J('const A=window.__af;A.save.settings.ck3=arguments[0];A.G.cam=1;return 1',os.environ['CK'])
                for i in range(500):
                    time.sleep(.5)
                    if J('const A=window.__af;return !!(A.CK3.cur&&A.CK3.cur.ok'+('' if os.environ['CK']!='off' else '||A.RBD.cur&&A.RBD.cur.ok')+')'):break
                time.sleep(12);q=[r for t,r in RS if t>=n1];L('  Cockpit',pl,'%.0f s'%((time.time()*1000-n1)/1000),'vorher',q[0],'Spitze',max(q),'jetzt',q[-1],'gl',J('const g=window.__af.renderer.info;return [g.memory.textures,g.memory.geometries,g.programs.length,g.render.triangles]'));err();bild('ck_'+pl)
            J('window.__af.showMenu();return 1');time.sleep(3)
        if os.environ.get('VERLAUF'):
            marken();print('Verlauf',' '.join('%.1f:%d'%((t-TM)/1000,r) for t,r in RS[::4] if TM-12000<t<TM+90000),flush=True)
        raise SystemExit
    for i in range(700):
        st=J('return window.__af.state')
        if os.environ.get('VERL'):
            q=J('let v="";try{v=JSON.parse(localStorage.getItem("swissSky-leben")||"{}").s}catch(e){}return ((document.querySelector("#anl")||{}).innerText||"").split("\\n").pop()+" | "+v');print('   %.1f'%(time.time()-t0),ram()[27:],q[:110],flush=True)
        if st=='fly':break
        time.sleep(.4)
    L('Zustand',st);time.sleep(12);err();bild('flug');L(ram());print('Verlauf',' '.join('%.1f:%d'%((t-TM)/1000,r) for t,r in RS[::max(1,len([1 for t,r in RS if TM<t<TM+12000])//40)] if TM<t<TM+12000),flush=True);L('netto Start/Flug: Spitze',max(r for t,r in RS if t>TM),'jetzt',RS[-1][1]);marken();os.environ.get('GROSS') and grosse();karte('Flug')
    L(J('return [window.__af.state,window.__af.renderer.info.programs.length,window.__af.renderer.info.render.triangles]'))
    print(subprocess.run("ps aux --sort=-rss | grep -i webkit | awk '{print $6/1024\" MB \"$11}' | head -4",shell=True,capture_output=True,text=True).stdout)
finally:
    try:R('DELETE',S,to=10)
    except Exception as e:print('ende',str(e)[:200])
    for p in P:p and p.kill()
    os.system('pkill -9 -f MiniBrowser;pkill -9 -f WebKitWebProcess;pkill -9 -f WebKitGPU')
