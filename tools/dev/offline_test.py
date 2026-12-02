import asyncio,time
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1600,'height':900});errs=[];pg.on('pageerror',lambda e: errs.append(str(e)[:300]))
    pg.on('console',lambda m: m.type in('error','warning') and errs.append('console '+m.text[:200]))
    await pg.route('https://**/*',lambda r: r.abort())  # ohne Internet
    t0=time.time();await pg.goto('file:///home/claude/out/Swiss%20Sky.html',timeout=120000);print('goto',round(time.time()-t0,1))
    await pg.wait_for_function('window.__af && window.__af.state && window.__af.state!=="load"',timeout=300000)
    print('ready',round(time.time()-t0,1));await pg.evaluate("document.getElementById('desk')&&(document.getElementById('desk').style.display='none');window.__deskPlay();")
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/s_off_menu.png')
    await pg.evaluate("(()=>{const A=window.__af;A.startFlight({plane:'l32n',ap:'GVA',rev:false,air:false,hour:13,weather:'clear',gate:true});A.sim(0.2,[]);const S=A.S,a=A.toXZ(46.226,6.095),t=A.toXZ(46.238,6.11);window.__dbgCam=[a.x,S.heightAt(a.x,a.z)+420,a.z,t.x,S.heightAt(t.x,t.z),t.z,55];document.getElementById('hud').style.visibility='hidden';})()")
    await pg.wait_for_timeout(12000);await pg.screenshot(path='/tmp/s_off_gva.png')
    info=await pg.evaluate("JSON.stringify({ti:window.__af.world.terrainInfo(),rc:window.__af.world&&window.__af.world.realCount,st:window.__af.stream,ls:(()=>{try{localStorage.setItem('t','1');return localStorage.getItem('t');}catch(e){return 'ERR '+e.message}})()})")
    print(info);print('\n'.join(errs[:15]))
    await b.close()
asyncio.run(main())
