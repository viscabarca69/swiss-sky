# dumpfus.py id out.json -> Rumpf-Lathe des Modells (Weltkoordinaten) als JSON {pos,idx}
import asyncio,sys,os,mimetypes,json
from playwright.async_api import async_playwright
async def main():
  mid,out=sys.argv[1],sys.argv[2]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':200,'height':200})
    pg.on('pageerror',lambda e: print('ERR',e))
    async def serve(route):
      path='/home/claude'+route.request.url.split('local.test',1)[1].split('?')[0]
      if os.path.isfile(path): await route.fulfill(path=path,content_type='text/javascript' if path.endswith('.js') else (mimetypes.guess_type(path)[0] or 'application/octet-stream'))
      else: await route.fulfill(status=404,body='')
    await pg.route('http://local.test/**',serve)
    await pg.goto("http://local.test/tools/view.html?w=200&h=200");await pg.wait_for_function('window.ready',timeout=60000)
    js="""(id)=>{const m=window.__build(id);const g=m.root||m;g.updateMatrixWorld(true);let best=null;g.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='LatheGeometry'){const n=o.geometry.attributes.position.count;if(!best||n>best.geometry.attributes.position.count)best=o;}});
      const p=best.geometry.attributes.position,v=new (best.position.constructor)();const pos=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(best.matrixWorld);pos.push(+v.x.toFixed(4),+v.y.toFixed(4),+v.z.toFixed(4));}
      return JSON.stringify({pos,idx:Array.from(best.geometry.index.array)});}"""
    await pg.evaluate("()=>{}")
    res=await pg.evaluate(js,mid)
    open(out,'w').write(res);await b.close()
asyncio.run(main())
