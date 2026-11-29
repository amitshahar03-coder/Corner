import os
from playwright.sync_api import sync_playwright
money={"cats":[{"amt":3800,"grp":"fixed","id":"c_rent","name":"שכירות"},{"amt":150,"grp":"fixed","id":"c_bills","name":"חשבונות"},{"amt":800,"grp":"var","id":"c_car","name":"רכב"},{"amt":1500,"grp":"var","id":"c_groc","name":"קניות"},{"amt":0,"grp":"fun","id":"c_fun","name":"מותרות"},{"amt":2000,"grp":"inv","id":"c_inv","name":"השקעות"}],
"cycles":{"2026-11":{"alloc":{"c_bills":150,"c_car":800,"c_groc":1500,"c_inv":2000,"c_rent":3800},"income":13562,"incomeSet":True}},
"exps":[{"amt":199.87,"cat":"c_groc","date":"2026-11-12","id":"a","note":"PMI"},{"amt":481.38,"cat":"c_groc","date":"2026-11-13","id":"b","note":"יוחננוף"},{"amt":680.68,"cat":"c_groc","date":"2026-11-20","id":"c","note":"American Eagle"},{"amt":254,"cat":"c_car","date":"2026-11-13","id":"d","note":"דלק"},{"amt":313,"cat":"c_car","date":"2026-11-22","id":"e","note":"דלק"},{"amt":300,"cat":"c_fun","date":"2026-11-11","id":"f","note":"פרה מברצלונה"},{"amt":438,"cat":"c_fun","date":"2026-11-20","id":"g","note":"ציפית לפוך"},{"amt":3300,"cat":"c_rent","date":"2026-11-13","id":"h","note":"משיכת מזומן"},{"amt":500,"cat":"c_rent","date":"2026-11-11","id":"i","note":"ביט ליבי"},{"amt":2000,"cat":"c_inv","date":"2026-11-13","id":"j","note":"הופקדו"},{"amt":150,"cat":"c_bills","date":"2026-11-13","id":"k","note":"חשמל"}],
"map":{},"payday":10,"rates":{"USD":3.7},"receipts":[],"wish":[]}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':1800}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time="2026-11-29T10:00:00+02:00")
    pg.goto('file://'+os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','index.html')); pg.wait_for_timeout(300)
    pg.evaluate("m=>{home.money=m; ensureMoney(); app='money'; mTab='over'; mnOff=0; render();}", money)
    print(pg.inner_text('#view')[:1400].replace('\n',' | '))
    pg.screenshot(path='bc.png',full_page=True)
    print('ERR',errs); b.close()
