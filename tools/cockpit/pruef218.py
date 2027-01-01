# pruef218.py <flugzeug,…> – jeder Schalter (audit.js) und jede Anzeige (Zahlen auf den Bildschirmen, Zeiger) in zwei Fluglagen; braucht die REPL (tw/re.sh start, VOLL=1)
import sys,json,os,urllib.request
D=os.path.dirname(os.path.abspath(__file__));AU=open(D+'/audit.js').read().strip()
def js(c,t=560):
    try:return urllib.request.urlopen(urllib.request.Request('http://localhost:8996/',data=c.encode()),timeout=t).read().decode().strip()
    except Exception as e:return 'FEHLER '+repr(e)[:300]
KN={'l320':(250,150),'foehn':(230,125),'fl18':(330,150),'fl35':(330,160),'titlis':(170,95),'m24':(220,110),'porter':(110,62),'ju52':(100,65),'feuer':(150,90),'alpina':(105,65),'saentis':(150,80),'segler':(70,48),'rega':(120,50),'e160':(140,50)}
START="""document.getElementById('desk').style.display='none';window.__dbgCam=null;const G0=A.G;A.startFlight({rev:false,weather:'clear',wind:'calm',hour:12.5,plane:'%s',ap:'ZRH16',air:%s,season:'summer'});for(let i=0;i<600&&(A.state!=='fly'||A.G===G0);i++)await new Promise(r=>setTimeout(r,100));A.G.warp=1e-6;A.G.cam=1;for(let i=0;i<1800&&!(A.CK3.cur&&A.CK3.cur.ok&&A.CK3.cur.G===A.G&&A.CK3.cur.A);i++)await new Promise(r=>setTimeout(r,100));return A.state+' '+!!(A.CK3.cur&&A.CK3.cur.ok)"""
VOR="""const af=A,G=A.G,F=G.F,c=A.CK3.cur,CA=c.A,C=c.C,K=c.K;const luft=!F.onGround,p0=F.pos.clone(),v0=F.vel.clone(),q0_=F.q.clone();const st=(s,dt=.05)=>{for(let i=0;i<s/dt;i++){if(luft){F.pos.copy(p0);F.vel.copy(v0);F.q.copy(q0_);F.onGround=false;}F.gearPos=F.gear?1:0;c.A.step(F,G,dt);}C.update();};"""
ANZ=VOR+"""const T=A.THREE,V3=T.Vector3,kn=%s,Z=[];const proto=CanvasRenderingContext2D.prototype,ft=proto.fillText;let S=null;proto.fillText=function(t,...r){if(S)S.push(String(t));return ft.call(this,t,...r);};
const lage=(h,ias,hd,nick,roll,gear,fl,thr)=>{const rho=Math.pow(1-h*2.25577e-5,4.2559),tas=ias/1.94384/Math.sqrt(rho),e=new T.Euler(nick*Math.PI/180,-hd*Math.PI/180,roll*Math.PI/180,'YXZ');q0_.setFromEuler(e);F.q.copy(q0_);p0.set(F.pos.x,h,F.pos.z);v0.set(Math.sin(hd*Math.PI/180)*tas,0,-Math.cos(hd*Math.PI/180)*tas);F.onGround=false;F.gear=gear;F.flaps=fl;F.flapPos=Math.min(1,fl/3);F.thr=thr;F.eng=thr;};
const st2=(s)=>{for(let i=0;i<s/.05;i++){F.pos.copy(p0);F.vel.copy(v0);F.q.copy(q0_);F.onGround=false;F.gearPos=F.gear?1:0;c.A.step(F,G,.05);if(c.A.bild)c.A.bild(F,G,.05);}C.update();};
const bild=()=>{const o={};for(const s of c.A.schirme){if(!K.scrM[s.k])continue;const cv=document.createElement('canvas');cv.width=640;const q=s.quelle&&s.quelle();if(s.quelle&&!q){o[s.k]=['(aus)'];continue;}const v=q?q.view:s.view||[1,1];cv.height=Math.round(640*v[1]/v[0]);const x=cv.getContext('2d');S=[];try{if(q){x.setTransform(640/v[0],0,0,cv.height/v[1],0,0);q.r.draw(x,(n,z)=>z+'px Arial');}else s.malen(x,cv,G);}catch(e){S.push('WURF '+e.message);}const px=x.getImageData(0,0,640,cv.height).data;let hh=0;for(let i=0;i<px.length;i+=16)hh=(hh*31+px[i]+px[i+1]*3+px[i+2]*7)|0;S.h=hh;o[s.k]=S;S=null;}return o;};
const zeig=()=>{const o=new Map();for(let i=1;i<K.NO;i++)if(!C.PICK.has(i)&&K.PK[i])o.set(i,[...K.SD.slice(i*20,i*20+20)].map(v=>v.toFixed(3)).join());return o;};
lage(3048,kn[0],90,4,0,false,0,.8);st2(14);const a=bild(),za=zeig();lage(914.4,kn[1],270,-2,15,true,2,.35);st2(14);const b=bild(),zb=zeig();proto.fillText=ft;
const anim=new Set();for(const q of K.J.ani)if(/rotate|translate|spin|texrotate|textranslate/.test(q.t)&&q.p!==undefined)for(const i of q.o)if(i>0&&!C.PICK.has(i)&&K.PK[i])anim.add(i);let bew=0;const starr=[];for(const i of anim){if(za.get(i)!==zb.get(i))bew++;else{const q=K.J.ani.find(q=>q.p!==undefined&&q.o.includes(i)&&/rotate|translate|spin/.test(q.t));starr.push(K.J.obj[i].n+'<'+(q?K.J.props[q.p]:'?'));}}
const r={};for(const k in a){const A1=a[k].join(' '),B1=b[k].join(' ');r[k]=(a[k].h===b[k].h?'STARR ':A1===B1?'gleicher Text ':'')+a[k].length+'/'+b[k].length+' | '+a[k].slice(0,60).join(' ').slice(0,200)+' || '+b[k].slice(0,60).join(' ').slice(0,200);}
return JSON.stringify({bewegt:bew,starr:starr.join(' ').slice(0,1500),r});"""
NACH=VOR+"""const N=%s,T0=A.THREE,proto=CanvasRenderingContext2D.prototype,ft=proto.fillText;let S='';proto.fillText=function(t,...r){S+=t+'|';return ft.call(this,t,...r);};const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');
const bild=()=>{S='';for(const s of c.A.schirme){if(!K.scrM[s.k])continue;const q=s.quelle&&s.quelle();if(s.quelle&&!q)continue;try{if(q){x.setTransform(1,0,0,1,0,0);q.r.draw(x,(n,z)=>z+'px Arial');}else s.malen(x,cv,G);}catch(e){S+='!';}}return S+[...K.SD].map(v=>v.toFixed(3)).join()+document.getElementById('toast').textContent;};const tot=[],ja=new Set();st(1);
for(const id of C.PICK.keys()){const n=K.J.obj[id].n;if(!N.includes(n)||ja.has(n)||!K.PK[id])continue;let ok=false;for(const g of[()=>{C.act.down(id);st(.15);C.act.up(id);},()=>C.act.rast(id,1),()=>C.act.rast(id,-1),()=>{C.act.rechtsDown(id);C.act.rechtsUp(id);}]){const a=bild().replace(/\\d\\d:\\d\\d(:\\d\\d)?/g,'');g();st(.3);if(bild().replace(/\\d\\d:\\d\\d(:\\d\\d)?/g,'')!==a){ok=true;break;}}if(ok)ja.add(n);else tot.push(n+'«'+(C.act.name(id)||'')+'»');await new Promise(r=>setTimeout(r,0));}
proto.fillText=ft;return JSON.stringify([...new Set(tot)].filter(q=>!ja.has(q.split('«')[0])));"""
def audit():
    r=js(VOR+"return JSON.stringify(await "+AU.rstrip(';').replace("tot:tot.join(' ')","tot:tot.join('§')")+")")
    try:return json.loads(r)
    except Exception:return r
for id in sys.argv[1].split(','):
    print('=====',id,js(START%(id,'false'))[:60],flush=True)
    if 'nurb' not in sys.argv:
        a=audit();js(START%(id,'true'));b=audit()
        if isinstance(a,str) or isinstance(b,str):print('AUDIT',str(a)[:500],str(b)[:500])
        else:
            T=sorted(set(a['tot'].split('§'))&set(b['tot'].split('§'))-{''});F={k:v for q in(a,b) for k,v in q['f']};rest=T
            if T:
                js(START%(id,'false'));r=js(NACH%json.dumps([t.split('«')[0] for t in T]))
                try:rest=json.loads(r)
                except Exception:print('NACH',r[:400])
            print(f"Schalter {a['teile']}/{b['teile']}, ohne Wirkung auf Werte {len(T)}, auch auf den Anzeigen nichts {len(rest)}: {' '.join(rest)[:1500]} | Fehler {json.dumps(F,ensure_ascii=False)[:900]}",flush=True)
    js(START%(id,'true'));k=KN.get(id,(250,150));r=js(ANZ%json.dumps(k))
    try:
        q=json.loads(r);print(f"Zeiger bewegt {q['bewegt']}, starr: {q['starr']}");[print('  ',n,v) for n,v in q['r'].items()]
    except Exception:print('ANZEIGEN',r[:900],flush=True)
