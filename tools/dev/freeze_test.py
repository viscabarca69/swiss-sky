import asyncio,time,json,os,mimetypes
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':1280,'height':800});errs=[]
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:400]))
    pg.on('console',lambda m: m.type in('error','warning') and errs.append('console '+m.text[:300]))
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
    
    for i in range(60):
      await pg.wait_for_timeout(5000);s=await pg.evaluate("JSON.stringify({st:window.__af&&window.__af.state,l:(document.getElementById('lstep')||{}).textContent})");print('load',i,s,flush=True)
      if '"menu"' in s: break
    await pg.evaluate("document.getElementById('desk')&&(document.getElementById('desk').style.display='none');window.__deskPlay();")
    await pg.evaluate("(()=>{const A=window.__af;A.startFlight({plane:'l747',ap:'ZRH10',rev:false,air:true,hour:15,weather:'fair'});})()")
    t0=time.time()
    for k in range(12):
      await pg.wait_for_timeout(8000)
      info=await pg.evaluate("JSON.stringify({t:Math.round(window.__af.G.t*10)/10,fr:window.__af.renderer.info.render.frame,st:window.__af.state,pr:window.__af.renderer.getPixelRatio(),sh:window.__af.env.sun.shadow.mapSize.x,map:!!window.__af.env.sun.shadow.map,toast:(document.getElementById('toast')||{}).textContent})")
      print(round(time.time()-t0),info,flush=True)
    await pg.screenshot(path='/tmp/s_freeze.png')
    print('\n'.join(errs[:20]))
    await b.close()
asyncio.run(main())
