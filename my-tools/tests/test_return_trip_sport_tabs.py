import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time="2026-12-01T08:00:00+02:00")
    pg.goto('file://'+os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','index.html')); pg.wait_for_timeout(400)
    pg.evaluate("""()=>{app='assistant'; aDay='2026-12-01'; home.plan.push({id:'sh1',tid:null,label:'🛒 קניות',d:'2026-12-01',s:1050,m:45,step:null,kind:'task',done:false,cat:'קניות'}); aBankOpen='ספורט'; render();}""")
    show=lambda: pg.evaluate("()=>aItems('2026-12-01').filter(i=>i.k==='commute').map(i=>i.t+' '+tm(i.s)+'-'+tm(i.e))")
    print('before', show())
    t=pg.inner_text('#view'); print('chips', [x for x in ['💪 כוח','🏃 ריצה','🧗 טיפוס','בחר סוג אימון','יוצא הביתה'] if x in t])
    pg.click('[data-act="pl-back"][data-v]:not([data-v=""])'); pg.wait_for_timeout(100); print('after shop', show())
    pg.click('[data-act="pl-bsub"][data-v="climb"]'); pg.wait_for_timeout(100)
    print('climb rows', pg.locator('[data-dj]').count(), pg.inner_text('#view').count('🧗'))
    # drag back trip in calendar
    el=pg.locator('.calb[data-cal="back"]'); el.scroll_into_view_if_needed(); bb=el.bounding_box(); print('backblock', bb is not None)
    pg.mouse.move(bb['x']+20,bb['y']+5); pg.mouse.down(); pg.mouse.move(bb['x']+20,bb['y']+5+60,steps=8); pg.mouse.up(); pg.wait_for_timeout(150)
    print('dragged', show(), pg.evaluate("()=>home.days['2026-12-01'].backAt"))
    pg.click('[data-act="pl-back"][data-v=""]'); pg.wait_for_timeout(100); print('reset', show())
    print('busy', pg.evaluate("()=>busyOn('2026-12-01').map(x=>tm(x[0])+'-'+tm(x[1]))"))
    print('ERR',errs); b.close()
