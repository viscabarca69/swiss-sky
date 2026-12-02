import asyncio,os,mimetypes,sys,json
from playwright.async_api import async_playwright
# shots.py spec.json  -> je Eintrag {name, plane, ap, hour, weather, js, cam:[x,y,z,tx,ty,tz,fov] (relativ zum Flugzeug, wenn rel:true), wait}
SPEC=json.load(open(sys.argv[1]))
W,H=(1600,900)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':W,'height':H});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)[:300]))
    async def serve(route):
      u=route.request.url
      if 'cdn.jsdelivr.net/npm/three@0.160.0/' in u: path='/home/claude/tools/node_modules/three/'+u.split('three@0.160.0/',1)[1].split('?')[0]
      elif 'local.test' in u: path='/home/claude'+u.split('local.test',1)[1].split('?')[0]
      elif 'wmts.geo.admin.ch' in u:
        import io
        from PIL import Image, ImageDraw
        z,x,y=[int(v) for v in u.split('/3857/')[1].replace('.jpeg','').split('/')]
        col={18:(200,80,80),17:(200,120,80),16:(80,160,80),15:(80,160,120),14:(80,80,200),13:(80,120,200),12:(160,160,60),11:(160,120,60)}.get(z,(128,128,128))
        im=Image.new('RGB',(256,256),col);d=ImageDraw.Draw(im);d.rectangle([0,0,255,255],outline=(255,255,255),width=3);d.line([0,0,255,255],fill=(0,0,0),width=2);d.text((20,110),f'{z}/{x}/{y}',fill=(255,255,255))
        b=io.BytesIO();im.save(b,'JPEG');await route.fulfill(status=200,body=b.getvalue(),content_type='image/jpeg',headers={'access-control-allow-origin':'*'});return
      else: await route.fulfill(status=404,body='');return
      if os.path.isfile(path): await route.fulfill(path=path,content_type='text/javascript' if path.endswith('.js') else (mimetypes.guess_type(path)[0] or 'application/octet-stream'))
      else: await route.fulfill(status=404,body='')
    await pg.route('**/*',serve)
    await pg.goto('http://local.test/swiss-sky/index.html')
    await pg.wait_for_function('window.__af && window.__af.state && window.__af.state!=="load"',timeout=240000)
    await pg.evaluate("document.getElementById('desk')&&(document.getElementById('desk').style.display='none');window.__deskPlay();window.__noPerf=true")
    for s in SPEC:
      if s.get('menu'):
        await pg.evaluate(s.get('js','0'));await pg.wait_for_timeout(s.get('wait',3000));await pg.screenshot(path=f"/tmp/s_{s['name']}.png");print(s['name']);continue
      await pg.evaluate(f"""(()=>{{window.__dbgCam=null;const A=window.__af;A.startFlight({{plane:'{s.get('plane','l32n')}',ap:'{s.get('ap','ZRH16')}',rev:{str(s.get('rev',False)).lower()},air:false,hour:{s.get('hour',13)},weather:'{s.get('weather','clear')}'}});A.sim(0.2,[]);}})()""")
      if s.get('tp'):
        t=s['tp'];await pg.evaluate(f"(()=>{{const A=window.__af,F=A.G.F,S=A.S;const a=A.toXZ({t[0]},{t[1]});F.onGround=false;F.pos.set(a.x,S.heightAt(a.x,a.z)+{t[2]},a.z);F.vel.set(0,0,-60);F.thr=0.6;F.gear=false;}})()")
      if s.get('js'): await pg.evaluate("(()=>{const A=window.__af,G=A.G,F=G.F,S=A.S,THREE=A.THREE;"+s['js']+"})()")
      if s.get('hud') is False: await pg.evaluate("document.getElementById('hud').style.visibility='hidden'")
      else: await pg.evaluate("document.getElementById('hud').style.visibility=''")
      if s.get('cam'):
        c=s['cam']
        if s.get('rel'):
          c=s.get('body',c)
          await pg.evaluate(f"(()=>{{const A=window.__af,F=A.G.F,c={json.dumps(c)},V=A.THREE.Vector3;const r=new V(1,0,0).applyQuaternion(F.q),u=new V(0,1,0),f=new V(0,0,-1).applyQuaternion(F.q);f.y=0;f.normalize();r.y=0;r.normalize();const p=(a,b,d)=>F.pos.clone().addScaledVector(r,a).addScaledVector(u,b).addScaledVector(f,d);const P=p(c[0],c[1],c[2]),T=p(c[3],c[4],c[5]);window.__dbgCam=[P.x,P.y,P.z,T.x,T.y,T.z,c[6]||50];}})()")
        elif s.get('geo'):
          await pg.evaluate(f"(()=>{{const A=window.__af,S=A.S,c={json.dumps(s["geo"])};const a=A.toXZ(c[0],c[1]),b=A.toXZ(c[3],c[4]);window.__dbgCam=[a.x,S.heightAt(a.x,a.z)+c[2],a.z,b.x,S.heightAt(b.x,b.z)+c[5],b.z,c[6]||50];}})()")
        elif s.get('abs'):
          await pg.evaluate(f"window.__dbgCam={json.dumps(c)}")
        else: # Gelände-relativ: y über Boden
          await pg.evaluate(f"(()=>{{const S=window.__af.S,c={json.dumps(c)};window.__dbgCam=[c[0],S.heightAt(c[0],c[2])+c[1],c[2],c[3],S.heightAt(c[3],c[5])+c[4],c[5],c[6]||50];}})()")
      await pg.wait_for_timeout(s.get('wait',7000))
      await pg.screenshot(path=f"/tmp/s_{s['name']}.png")
      info=await pg.evaluate("JSON.stringify({p:[Math.round(window.__af.G.F.pos.x),Math.round(window.__af.G.F.pos.y),Math.round(window.__af.G.F.pos.z)]})")
      pr=(await pg.evaluate(s["probe"])) if s.get("probe") else ""
      print(s["name"],info,pr,errs[-1:] if errs else "")
    await b.close()
asyncio.run(main())
