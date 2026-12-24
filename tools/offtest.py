import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)[:300]))
    pg.on('console',lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' else None)
    await pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
    await pg.goto('file:///home/claude/out/Swiss%20Sky.html',timeout=300000)
    await pg.wait_for_function('!!(window.__af && window.__af.state && window.__af.state!=="load")',timeout=400000)
    await pg.evaluate("document.getElementById('desk')&&(document.getElementById('desk').style.display='none');window.__deskPlay&&window.__deskPlay()")
    r=await pg.evaluate("(async()=>{const A=window.__af;A.startFlight({plane:'l32n',ap:'ZOF',rev:false,air:true,hour:13,weather:'clear'});await new Promise(r=>setTimeout(r,8000));const L=A.world.osmLines;window.__ln=L?L.blocks:-1;const o=A.world.osmHouses;return JSON.stringify({state:A.state,osm:o?{n:o.count,b:o.blocks,t:o.total}:null});})()")
    print(r,'linien-bloecke:',await pg.evaluate('window.__ln'));ok=await pg.evaluate("document.characterSet==='UTF-8'&&document.getElementById('desk').textContent.includes('Zürich')&&document.getElementById('menu').textContent.includes('Aufträge')");print('Umlaute',ok,'| Fehler',[e for e in errs if 'ERR_FAILED' not in e][:5])
    await pg.screenshot(path='/tmp/off.png')
    await b.close()
asyncio.run(main())
