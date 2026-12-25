# sat.py <szenen.json> <nummern|alle> <breite> <hoehe> – Werbebilder über die REPL (KACH=1) mit echten Satellitenbildern → /home/claude/sat/w_<n>.png
import json,sys,subprocess,urllib.request,time,shutil,os
S=json.load(open(sys.argv[1]));N=None if sys.argv[2]=='alle' else sys.argv[2].split(',');W,H=sys.argv[3],sys.argv[4];os.makedirs('/home/claude/sat',exist_ok=True)
def js(c,t=300):
    try:return urllib.request.urlopen(urllib.request.Request('http://localhost:8996/',data=c.encode()),timeout=t).read().decode()[:400]
    except Exception as e:return 'FEHLER '+repr(e)[:200]
def get(p,t=300):return urllib.request.urlopen('http://localhost:8996'+p,timeout=t).read().decode()[:200]
POSE='''const s=%s;const A=window.__af,V=F.pos.constructor,Q=F.q.constructor,D=Math.PI/180;const x=s.x??(s.lo-8.19)*76090.40450499326,z=s.z??-(s.la-46.88)*111132,g=A.S.groundAt(x,z),y=s.agl!=null?g+s.agl:s.alt;
const q=new Q().setFromAxisAngle(new V(0,1,0),-(s.hdg||0)*D).multiply(new Q().setFromAxisAngle(new V(1,0,0),(s.pitch||0)*D)).multiply(new Q().setFromAxisAngle(new V(0,0,1),-(s.bank||0)*D));const v=new V(0,0,-1).applyQuaternion(q).multiplyScalar(s.v||90);
F.gear=!!s.gear;F.gearPos=s.gear?1:0;F.flaps=s.flaps||0;F.flapPos=(s.flaps||0)/3;F.thr=F.eng=s.thr??0.7;if(F.rotor!=null)F.rotor=1;
window.__pose=()=>{F.pos.set(x,y,z);F.q.copy(q);F.vel.copy(v);F.onGround=false;F.ail=s.ail||0;F.elev=0;if(G.vap){for(const m of G.vap.m)m.parent&&m.parent.remove(m);G.vap=null;}const h=A.env.h3;if(h){h.skala=.5;h.schritte=90;}
if(s.cam){const Z=o=>new V(o[0],o[1],o[2]);const c=Z(s.cam).applyQuaternion(q).add(F.pos),l=Z(s.look||[0,0,0]).applyQuaternion(q).add(F.pos);window.__dbgCam=[c.x,c.y,c.z,l.x,l.y,l.z,s.fov||50];}else{window.__dbgCam=null;G.cam=s.kam??0;G.zoom=s.zoom||1;}};
window.__pose();if(s.js)(new Function('A','G','F',s.js))(A,G,F);clearInterval(window.__pi);if(!window.__pr){window.__pr=1;const r=()=>{if(window.__pose&&window.__af.state==='fly')window.__pose();requestAnimationFrame(r);};requestAnimationFrame(r);}return [A.state,x|0,z|0,g|0,y|0]'''
for s in S:
    if N and s['n'] not in N:continue
    t=time.time();la=s.get('la') or 46.88-s['z']/111132;lo=s.get('lo') or 8.19+s['x']/76090.4
    print(s['n'],s['plane'],urllib.request.urlopen(f'http://127.0.0.1:8990/vor?lat={la}&lon={lo}&r=33&fein={s.get("fein",0)}',timeout=900).read().decode().strip(),flush=True)
    f=dict(rev=False,weather='fair',wind='light',hour=13,season='summer',ap='ZRH16',air=True,plane=s['plane']);f.update(s['f']);f={'mission':s['mission']} if s.get('mission') else f
    print(js("window.__pose=null;window.__dbgCam=null;if(window.__fo){for(const q of window.__fo)q[0].parent&&q[0].parent.remove(q[0]);window.__fo=null;}document.getElementById('desk').style.display='none';A.startFlight("+json.dumps(f)+");for(let i=0;i<400&&A.state!=='fly';i++)await new Promise(r=>setTimeout(r,250));return A.state"),flush=True)
    if s.get('roh'):js('window.__pose=null;return 1');print(js(s['roh']).replace('\n',' '),flush=True)
    else:print(js(POSE%json.dumps(s)).replace('\n',' '),flush=True)
    if s.get('kam')==1:js("for(let i=0;i<300&&!(A.CK3.cur&&A.CK3.cur.ok);i++)await new Promise(r=>setTimeout(r,300));return 1")
    subprocess.run(['bash','/home/claude/tw/hud0.sh'],capture_output=True)
    if s.get('nach'):print(js(s['nach']).replace('\n',' '),flush=True)
    r='';ruhig=0
    for i in range(260):
        r=js("const q=A.stream;return q?q.inflight+' '+q.queue.length+' ok '+q.ok+' '+q.dead:'kein'").strip()
        ruhig=ruhig+1 if r.replace('"','').startswith('0 0 ') else 0
        if ruhig>4:break
        time.sleep(1)
    print('Satellit',r,flush=True);s.get('knapp') and print(js(s['knapp']).replace('\n',' '),flush=True);get(f'/size/{W}x{H}');time.sleep(2)
    e=dict(os.environ,K=str(s.get('k',12)),ZT='900');subprocess.run(['bash','/home/claude/tw/bildt.sh',f'/home/claude/sat/w_{s["n"]}.png'],cwd='/home/claude/tw',env=e,capture_output=True);get('/size/640x360');print(s['n'],round(time.time()-t),'s',flush=True)
print('ENDE')
