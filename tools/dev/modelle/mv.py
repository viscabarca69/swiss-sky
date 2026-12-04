import asyncio,sys,os,mimetypes,json
from playwright.async_api import async_playwright
# mv.py spec.json  – [{name,id,cam:[px,py,pz,tx,ty,tz,fov],flap?,st?,w?,h?}]
async def main():
  S=json.load(open(sys.argv[1]))
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for s in S:
      pg=await b.new_page(viewport={'width':s.get('w',1200),'height':s.get('h',800)})
      pg.on('pageerror',lambda e: print('ERR',e))
      async def serve(route):
        path='/home/claude'+route.request.url.split('local.test',1)[1].split('?')[0]
        if os.path.isfile(path):
          await route.fulfill(path=path,content_type='text/javascript' if path.endswith('.js') else (mimetypes.guess_type(path)[0] or 'application/octet-stream'))
        else: await route.fulfill(status=404,body='')
      await pg.route('http://local.test/**',serve)
      await pg.goto(f"http://local.test/tools/view.html?w={s.get('w',1200)}&h={s.get('h',800)}");await pg.wait_for_function('window.ready',timeout=60000)
      await pg.evaluate(f"window.__flap={s.get('flap',0)};window.__cam={json.dumps(s['cam'])};window.__st={json.dumps(s.get('st',{}))}")
      await pg.evaluate(f"show('{s['id']}','{s.get('view','rel')}',{s.get('zoom',1)},{s.get('cx',0)})")
      await pg.screenshot(path=f"/tmp/m_{s['name']}.png");await pg.close()
    await b.close()
asyncio.run(main())
