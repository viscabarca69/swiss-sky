# ortho.py name id pxm W H ox oy view [sil]  -> /tmp/o_<name>.png (unsere Modelle)
import asyncio,sys,os,mimetypes,json
from playwright.async_api import async_playwright
async def main():
  specs=json.load(open(sys.argv[1]))
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for s in specs:
      pg=await b.new_page(viewport={'width':s['w'],'height':s['h']})
      pg.on('pageerror',lambda e: print('ERR',e))
      async def serve(route):
        path='/home/claude'+route.request.url.split('local.test',1)[1].split('?')[0]
        if os.path.isfile(path): await route.fulfill(path=path,content_type='text/javascript' if path.endswith('.js') else (mimetypes.guess_type(path)[0] or 'application/octet-stream'))
        else: await route.fulfill(status=404,body='')
      await pg.route('http://local.test/**',serve)
      await pg.goto(f"http://local.test/tools/view.html?w={s['w']}&h={s['h']}");await pg.wait_for_function('window.ready',timeout=60000)
      await pg.evaluate(f"window.__flap=0;window.__cam={json.dumps([s['pxm'],s['ox'],s['oy']])};window.__sil={'true' if s.get('sil') else 'false'};window.__st={{}}")
      info=await pg.evaluate(f"show('{s['id']}','{s['view']}',1,0)")
      await pg.screenshot(path=f"/tmp/o_{s['name']}.png");await pg.close();print(s['name'],info)
    await b.close()
asyncio.run(main())
