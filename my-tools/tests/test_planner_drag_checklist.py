import os
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
    pg.clock.install(time="2026-12-01T08:00:00+02:00")
    pg.goto('file://'+os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','index.html')); pg.wait_for_timeout(400)
    pg.evaluate("""()=>{home.tasks.push({id:'cr',text:'לקחת קריאטין',kind:'daily',area:'בריאות',done:false,hist:[],last:''});
      home.tasks.push({id:'pp',text:'להוציא דרכון',kind:'once',area:'בירוקרטיה',dur:60,done:false,hist:[],last:'',due:null});
      app='assistant'; aDay='2026-12-01'; aBankOpen='ספורט'; render();}""")
    t=pg.inner_text('#view')
    import re
    for key in ['יוצא לעבודה','חוזר ל','יום העבודה','להספיק בעבודה','צ׳קליסט','קריאטין','שלב 1','נסיעה לעבודה מנס ציונה','חזרה לנס ציונה']:
        print(key, key in t)
    # change back place to Gedera
    pg.click('[data-act="pl-place"][data-dir="back"][data-v="gd"]'); pg.wait_for_timeout(100)
    print('back commute', pg.evaluate("()=>aItems('2026-12-01').filter(i=>i.k==='commute').map(i=>i.t+' '+tm(i.s)+'-'+tm(i.e))"))
    # climbing act index
    ci=pg.evaluate("()=>AS().acts.findIndex(x=>/טיפוס/.test(x.n))")
    print('fw',pg.evaluate("()=>AS().acts.map(a=>a.n+':'+a.fw)"))
    pg.evaluate(f"()=>{{const b=document.createElement('button');b.dataset.act='as-act';b.dataset.i={ci};b.dataset.d='2026-12-01';b.dataset.s=String(17*60+30+45);document.body.appendChild(b);b.click();b.remove();}}")
    print('after climb', pg.evaluate("()=>aItems('2026-12-01').filter(i=>i.k!=='work').map(i=>i.t+' '+tm(i.s)+'-'+tm(i.e))"))
    # checklist toggle
    pg.click('[data-act="pl-chk"][data-id="cr"]'); pg.wait_for_timeout(100)
    print('creatine last', pg.evaluate("()=>home.tasks.find(t=>t.id==='cr').last"))
    # add work checklist
    pg.fill('[data-plin="w"]','לשלוח דוח לספיר'); pg.click('[data-act="pl-add"][data-w="1"]'); pg.wait_for_timeout(100)
    print('work list', 'לשלוח דוח לספיר' in pg.inner_text('#view'))
    pg.click('[data-act="pl-meet"]'); pg.wait_for_timeout(100)
    print('meet form', pg.evaluate("()=>aForm && [aForm.cat, tm(aForm.s)]"))
    pg.click('[data-act="as-cancel"]'); pg.wait_for_timeout(100)
    # drag strength from bank
    pg.evaluate("()=>{aBankOpen='ספורט'; aBankSub='str'; render();}")
    row=pg.locator('[data-dj*="pl-str"]').first
    print('str rows', pg.locator('[data-dj*="pl-str"]').count())
    row.scroll_into_view_if_needed(); bb=row.bounding_box()
    pg.mouse.move(bb['x']+50,bb['y']+15); pg.mouse.down(); pg.wait_for_timeout(500)
    # move upward to top to trigger scroll, then into calendar
    for i in range(200):
        pg.mouse.move(bb['x']+50, 40); pg.wait_for_timeout(20)
        cw=pg.locator('#calwrap').bounding_box()
        if cw['y']+cw['height']>500: break
    pg.mouse.move(bb['x']+50, 400); pg.wait_for_timeout(50)
    cw=pg.locator('#calwrap').bounding_box(); print('calwrap',cw)
    y=max(cw['y']+40, 300)
    pg.mouse.move(cw['x']+150,y); pg.wait_for_timeout(100)
    print('ghost', pg.evaluate("()=>{const g=document.querySelector('.bkghost');return g&&g.textContent}"))
    pg.mouse.up(); pg.wait_for_timeout(200)
    print('placed', pg.evaluate("()=>home.plan.filter(b=>b.stk).map(b=>b.label+' '+b.d+' '+tm(b.s))"), pg.evaluate("()=>document.querySelector('.card') && document.body.innerText.match(/שובץ[^\\n]*/)?.[0]"))
    # bank task drag (passport) -> open סידורים
    pg.evaluate("()=>{aBankOpen='סידורים'; render();}")
    r2=pg.locator('[data-dj*="bk-task"]').first; r2.scroll_into_view_if_needed(); bb=r2.bounding_box()
    pg.mouse.move(bb['x']+40,bb['y']+12); pg.mouse.down(); pg.wait_for_timeout(450)
    for i in range(200):
        pg.mouse.move(bb['x']+40, 40); pg.wait_for_timeout(20)
        cw=pg.locator('#calwrap').bounding_box()
        if cw['y']+cw['height']>500: break
    pg.mouse.move(bb['x']+40, 400); pg.wait_for_timeout(50)
    cw=pg.locator('#calwrap').bounding_box(); pg.mouse.move(cw['x']+150,max(cw['y']+120,350)); pg.wait_for_timeout(80); pg.mouse.up(); pg.wait_for_timeout(200)
    print('passport', pg.evaluate("()=>home.plan.filter(b=>b.tid==='pp').map(b=>b.label+' '+tm(b.s))"))
    pg.screenshot(path='as1.png', full_page=True)
    print('ERR',errs); b.close()
