# probe.py analyse.js args.json out.json – Seite laden, Flug starten, JS-Funktion mit args ausführen
import asyncio,os,mimetypes,sys,json
from playwright.async_api import async_playwright
JS=open(sys.argv[1]).read();ARGS=json.load(open(sys.argv[2]));OUT=sys.argv[3];ROOT=os.environ.get('ROOT','/home/claude')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':800,'height':450});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)[:300]))
    async def serve(route):
      u=route.request.url
      if 'cdn.jsdelivr.net/npm/three@0.160.0/' in u: path='/home/claude/tools/node_modules/three/'+u.split('three@0.160.0/',1)[1].split('?')[0]
      elif 'local.test' in u: path=ROOT+u.split('local.test',1)[1].split('?')[0]
      else: await route.fulfill(status=404,body='');return
      if os.path.isfile(path): await route.fulfill(path=path,content_type='text/javascript' if path.endswith('.js') else (mimetypes.guess_type(path)[0] or 'application/octet-stream'))
      else: await route.fulfill(status=404,body='')
    await pg.route('**/*',serve)
    await pg.goto('http://local.test/swiss-sky/index.html')
    await pg.wait_for_function('window.__af && window.__af.state && window.__af.state!=="load"',timeout=240000)
    await pg.evaluate("window.__af.startFlight({plane:'l32n',ap:'ZRH16',rev:false,air:true,hour:13,weather:'clear'})")
    await pg.wait_for_timeout(3000)
    res=await pg.evaluate(JS,ARGS)
    json.dump(res,open(OUT,'w'));print('fertig',len(res) if isinstance(res,list) else res,'Fehler:',errs[:3])
    await b.close()
asyncio.run(main())
