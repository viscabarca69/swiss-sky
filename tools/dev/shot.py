import asyncio,sys
from playwright.async_api import async_playwright
# usage: shot.py id:view[:zoom[:cx]] ...   (cx = Verschiebung in Rumpflängen)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':1600,'height':500})
    pg.on('pageerror',lambda e: print('ERR',e))
    import os,mimetypes
    async def serve(route):
      path='/home/claude'+route.request.url.split('local.test',1)[1].split('?')[0]
      if os.path.isfile(path):
        ct='text/javascript' if path.endswith('.js') else (mimetypes.guess_type(path)[0] or 'application/octet-stream')
        await route.fulfill(path=path,content_type=ct)
      else: await route.fulfill(status=404,body='')
    await pg.route('http://local.test/**',serve)
    await pg.goto('http://local.test/tools/view.html');await pg.wait_for_function('window.ready',timeout=60000)
    import os as _o
    if _o.environ.get('FLAP'):await pg.evaluate('window.__flap='+_o.environ['FLAP'])
    if _o.environ.get('CAM'):await pg.evaluate('window.__cam='+_o.environ['CAM'])
    if _o.environ.get('ST'):await pg.evaluate('window.__st='+_o.environ['ST'])
    for a in sys.argv[1:]:
      q=a.split(':');zoom=q[2] if len(q)>2 else '1';cx=q[3] if len(q)>3 else '0'
      r=await pg.evaluate(f"show('{q[0]}','{q[1]}',{zoom},{cx})");print(a,r)
      await pg.screenshot(path=f"/tmp/v_{a.replace(':','_')}.png")
    await b.close()
asyncio.run(main())
