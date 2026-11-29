import os
import json
from playwright.sync_api import sync_playwright
# synthetic attendance (not real data): weekdays Sun-Thu, mix of short/long/field/overnight days
import datetime as _dt
D={}
for _d in range(1,31):
    _w=_dt.date(2026,11,_d).weekday()  # Mon=0 .. Sun=6
    if _w in (4,5): continue  # Fri/Sat
    _k="%02d"%_d
    if _d%7==3: D[_k]=[360,960,"field"]
    elif _d%5==0: D[_k]=[540,1110,"office"]
    elif _d%6==1: D[_k]=[570,1000,"office"]
    else: D[_k]=[540,1050,"office"]
D["16"]=[700,7,"field"]; D["29"]=[540,540,"off"]; D["30"]=[540,540,"off"]
days={f"2026-11-{k}":{"s":v[0],"e":v[1],"t":v[2],"lodge":("self" if k=="16" else "")} for k,v in D.items()}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','index.html')); pg.wait_for_timeout(300)
    pg.evaluate("d=>{home.days=d; home.pay={base:10000,bonus:500,breakMin:30,dayHours:8,minHours:180,ot1Hours:2,travelDay:100,travelFixed:1500,lodgeOk:100,lodgeSelf:200,creditPoints:4.25,pointValue:242,pensionPct:6,studyPct:0,exemptMonthly:0,regionPct:0,regionCeil:0}; }", days)
    r=pg.evaluate("()=>{const c=payCalc(2026,10);const n=netCalc(c);return [PY().base,PY().dayHours,PY().thuHours,c.absH,c.o1,c.o2,c.field,c.lodging,c.sum,n.net]}")
    print([round(x,2) if isinstance(x,float) else x for x in r])
    pg.evaluate("()=>{app='money'; mTab='pay'; aPM={y:2026,m:10}; render();}"); print(pg.inner_text('#view')[:900].replace('\n',' | '))
    print('ERR',errs); b.close()
