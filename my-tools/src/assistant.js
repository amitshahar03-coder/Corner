/* ====== עוזר אישי: תכנון שבוע, עבודה וזמן פנוי ====== */
let aDay = "", aMsg = "", aBusy = false, aForm = null, aEdit = "";
TL.field = "אימון";
const PAY_DEF = {base:9826, rateDiv:182, recup:189.63, meal:990, giftAmt:700, giftMonths:"2,8", minHours:180, travelDay:100, travelFixed:1500, bonus:500, lodgeOk:100, lodgeSelf:200, breakMin:30, dayHours:8.5, thuHours:8, ot1Hours:2, creditPoints:4.25, pointValue:242, pensionPct:6, studyPct:0, exemptMonthly:0, regionPct:0, regionCeil:0};
function PY(){
  if (!home.pay || typeof home.pay !== "object") home.pay = {};
  Object.keys(PAY_DEF).forEach(k => { if (home.pay[k] == null) home.pay[k] = PAY_DEF[k]; });
  if (!home.pay.v2){ Object.assign(home.pay, {v2:1, base:9826, rateDiv:182, recup:189.63, meal:990, giftAmt:700, giftMonths:"2,8"}); }
  if (!home.pay.v3){ Object.assign(home.pay, {v3:1, dayHours:8.5, thuHours:8, breakMin:30}); }
  return home.pay;
}
let aPM = (() => { const n = new Date(); return {y:n.getFullYear(), m:n.getMonth()}; })();
const MONTHS = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
const shek = n => "₪" + Math.round(n).toLocaleString("he-IL");
const hrs = h => (Math.round(h * 100) / 100).toString();
/* מודל לפי התלושים (בגירה): משכורת גלובלית קבועה, שעתי = בסיס/182, נוספות לפי יום מעל 8.4 ש׳,
   היעדרות = שעות חסרות ביום עבודה, הבראה חודשית, שווי ארוחות (חייב במס, לא משולם), פנסיה 6% מבסיס+אי תחרות+הבראה−היעדרות */
function payCalc(y, m){
  const p = PY(), rate = p.base / (+p.rateDiv || 182), days = [], normA = +p.dayHours || 8.5, normT = p.thuHours != null && p.thuHours !== '' ? +p.thuHours : normA;
  let reg = 0, o1 = 0, o2 = 0, total = 0, field = 0, lOk = 0, lSelf = 0, absH = 0;
  for (let n = 1; n <= monthLen(y, m); n++){
    const ds = y + "-" + pad2(m + 1) + "-" + pad2(n), i = dayInfo(ds);
    if (i.t === "off") continue;
    const norm = pdate(ds).getDay() === 4 ? normT : normA;
    let mins = (i.e > i.s ? i.e - i.s : 1440 - i.s + i.e) - (+p.breakMin || 0); if (mins < 0) mins = 0;
    const h = mins / 60, r = Math.min(h, norm), a = Math.min(Math.max(h - norm, 0), p.ot1Hours), b = Math.max(h - norm - p.ot1Hours, 0);
    reg += r; o1 += a; o2 += b; total += h; absH += Math.max(0, norm - h);
    if (i.t === "field") field++;
    if (i.lodge === "ok") lOk++; if (i.lodge === "self") lSelf++;
    days.push({ds, t:i.t, h, lodge:i.lodge});
  }
  const gm = String(p.giftMonths || "").split(/[ ,]+/).map(Number), gift = gm.indexOf(m + 1) >= 0 ? +p.giftAmt || 0 : 0;
  const absPay = absH * rate, basePay = p.base - absPay, pay1 = rate * 1.25 * o1, pay2 = rate * 1.5 * o2, travel = field * p.travelDay, lodging = lOk * p.lodgeOk + lSelf * p.lodgeSelf, recup = +p.recup || 0, meal = +p.meal || 0;
  const sum = basePay + pay1 + pay2 + travel + p.travelFixed + p.bonus + lodging + recup + gift;
  const pensionable = Math.max(0, p.base - absPay + p.bonus + recup);
  return {rate, reg, o1, o2, total, field, lOk, lSelf, absH, absPay, basePay, pay1, pay2, travel, lodging, recup, gift, meal, pensionable, fixed:p.travelFixed, bonus:p.bonus, sum, days, diff:-absH};
}

/* מס הכנסה וביטוח לאומי 2026 (חודשי) – הערכה בלבד */
const TAX_BR = [[7010, .10], [10060, .14], [19000, .20], [25100, .31], [46690, .35], [60130, .47], [Infinity, .50]];
const NI_LOW = 7703, NI_MAX = 51910;
function netCalc(c){
  const p = PY(), G = c.sum + (c.meal || 0), T = Math.max(0, G - (+p.exemptMonthly || 0));
  const pensionable = c.pensionable != null ? c.pensionable : c.basePay + c.bonus;
  const pension = pensionable * p.pensionPct / 100, study = pensionable * p.studyPct / 100;
  const lo = Math.min(T, NI_LOW), hi = Math.max(0, Math.min(T, NI_MAX) - NI_LOW);
  const ni = lo * .0104 + hi * .07, health = lo * .0323 + hi * .0517;
  let tax = 0, prev = 0;
  for (const [cap, r] of TAX_BR){ if (T > prev) tax += (Math.min(T, cap) - prev) * r; prev = cap; }
  const credit = p.creditPoints * p.pointValue;
  const pCredit = .35 * Math.min(pension, .07 * pensionable);
  const rCredit = p.regionPct / 100 * Math.min(T, p.regionCeil / 12);
  const taxFinal = Math.max(0, tax - credit - pCredit - rCredit);
  const net = c.sum - taxFinal - ni - health - pension - study;
  return {paid:c.sum, meal:c.meal || 0, G, T, tax, credit, pCredit, rCredit, taxFinal, ni, health, pension, study, net, eff:G ? (G - net) / G : 0};
}
function payHtml(){
  const p = PY(), {y, m} = aPM, c = payCalc(y, m), N = netCalc(c), pd = (home.money && home.money.payday) || 10;
  const ny = m === 11 ? y + 1 : y, nm = (m + 1) % 12, key = ny + "-" + pad2(nm + 1);
  const cyc = home.money && home.money.cycles && home.money.cycles[key];
  const line = (l, v, sub) => '<div class="row"><div class="main"><div class="nm">' + l + '</div>' + (sub ? '<div class="meta"><span>' + sub + '</span></div>' : '') + '</div><div class="amt" style="font-weight:700">' + v + '</div></div>';
  let h = '<div style="display:flex;align-items:center;justify-content:space-between;margin:6px 0 10px">' +
    '<button class="catchip" data-act="as-pm-prev">→ חודש קודם</button><div style="text-align:center"><div style="font-weight:800">עבודה ב' + MONTHS[m] + ' ' + y + '</div><div class="muted" style="font-size:12px">' + c.field + ' ימי אימון · ' + c.days.length + ' ימי עבודה</div></div><button class="catchip" data-act="as-pm-next">חודש הבא ←</button></div>';
  h += '<div class="card"><div class="muted">נטו צפוי · ישולם ב-' + pd + '.' + (nm + 1) + '.' + ny + '</div><div style="font-size:34px;font-weight:800;margin:4px 0">' + shek(N.net) + '</div><div class="muted">ברוטו ' + shek(c.sum) + ' · ניכויים ' + Math.round(N.eff * 100) + '%</div>' +
    '<div class="muted">' + hrs(c.total) + ' שעות · ' + c.days.length + ' ימי עבודה' + (c.absH > .01 ? ' · חוסר ' + hrs(c.absH) + ' ש׳ (−' + shek(c.absPay) + ')' : '') + '</div></div>';
  if (!c.field) h += '<div class="card muted" style="font-size:13px">אין ימי אימון מסומנים ב' + MONTHS[m] + '. ימים שלא ערכת בעוזר נספרים כמשרד 09:00–17:30 (א׳–ה׳).</div>';
  h += '<div class="card"><div class="label split" style="padding:0 0 6px"><span>פירוט</span><span class="pill">שעתי ₪' + c.rate.toFixed(2) + '</span></div>' +
    line('משכורת (גלובלי)', shek(PY().base)) + (c.absH > .01 ? line('שעות היעדרות', '−' + shek(c.absPay), hrs(c.absH) + ' ש׳ × ' + c.rate.toFixed(2) + ' (ימים מתחת ל-' + PY().dayHours + ' ש׳, ביום ה׳ ' + PY().thuHours + ')') : '') +
    (c.o1 ? line('נוספות 125%', shek(c.pay1), hrs(c.o1) + ' ש׳ × ₪' + (c.rate * 1.25).toFixed(2)) : '') +
    (c.o2 ? line('נוספות 150%', shek(c.pay2), hrs(c.o2) + ' ש׳ × ₪' + (c.rate * 1.5).toFixed(2)) : '') +
    line('ימי אימון', shek(c.travel), c.field + ' ימי אימון × ' + shek(p.travelDay)) +
    line('נסיעות קבועות', shek(c.fixed)) + line('אי תחרות', shek(c.bonus)) + line('דמי הבראה', shek(c.recup), 'חלק חודשי') + (c.gift ? line('מתנת חג', shek(c.gift)) : '') +
    (c.lodging ? line('לינה', shek(c.lodging), c.lOk + ' סודרה · ' + c.lSelf + ' לא סודרה') : '') +
    '<div class="row" style="border-top:2px solid var(--line)"><div class="main"><div class="nm">סה״כ</div></div><div class="amt" style="font-weight:800">' + shek(c.sum) + '</div></div></div>';
  h += '<div class="card"><div class="label split" style="padding:0 0 6px"><span>מברוטו לנטו</span><span class="pill">2026</span></div>' +
    line('ברוטו משולם', shek(N.paid)) + (N.meal ? line('שווי ארוחות', '+' + shek(N.meal), 'לא משולם – רק מגדיל מס וביטוח לאומי') : '') + line('ברוטו למס', shek(N.G)) +
    line('מס הכנסה', '−' + shek(N.taxFinal), 'לפני זיכויים ' + shek(N.tax) + ' · נקודות ' + p.creditPoints + ' (' + shek(N.credit) + (N.pCredit ? ' + פנסיה ' + shek(N.pCredit) : '') + (N.rCredit ? ' + יישוב ' + shek(N.rCredit) : '') + ')') +
    line('ביטוח לאומי', '−' + shek(N.ni)) + line('ביטוח בריאות', '−' + shek(N.health)) +
    line('פנסיה (עובד)', '−' + shek(N.pension), p.pensionPct + '% מ-' + shek(c.pensionable) + ' (בסיס + אי תחרות + הבראה)') + (N.study ? line('קרן השתלמות', '−' + shek(N.study), p.studyPct + '%') : '') +
    '<div class="row" style="border-top:2px solid var(--line)"><div class="main"><div class="nm">נטו</div></div><div class="amt" style="font-weight:800">' + shek(N.net) + '</div></div>' +
    '<div class="muted" style="font-size:12px;margin-top:6px">הערכה לפי נתוני 2026, לא מחליפה תלוש. לא הוחלה הטבת יישוב מוטב; תוספות ימי אימון, נסיעות ולינה נחשבות חייבות במס אלא אם הוגדר סכום פטור בהגדרות.</div></div>';
  h += '<div class="card"><div class="label" style="padding:0 0 6px">חלוקת תקציב</div><div class="muted" style="margin-bottom:8px">מחזור התקציב שמתחיל ב-' + pd + '.' + (nm + 1) + '.' + ny + (cyc && cyc.incomeSet ? ' · הכנסה מוגדרת כעת: ' + shek(cyc.income) : '') + '</div>' +
    '<button class="catchip" data-act="as-budget" style="background:var(--accent);color:var(--accent-ink)">קבע נטו ' + shek(N.net) + ' כהכנסה במחזור הזה</button> <button class="catchip" data-act="as-tobudget">לחלוקה של המחזור הזה</button></div>';
  const fld = (k, l) => '<div class="fld"><label>' + l + '</label><input type="number" step="any" data-asp="' + k + '" value="' + p[k] + '"></div>';
  h += '<details class="card"><summary style="font-weight:700">⚙️ הגדרות שכר</summary><div class="form" style="margin-top:10px">' +
    fld('base', 'משכורת גלובלית (₪)') + fld('rateDiv', 'מחלק לשעתי (בסיס ÷)') + fld('dayHours', 'שעות תקן ליום (א׳–ד׳, אחרי הפסקה)') + fld('thuHours', 'שעות תקן ביום ה׳') + fld('recup', 'דמי הבראה חודשי (₪)') + fld('meal', 'שווי ארוחות (₪, למס בלבד)') + fld('giftAmt', 'מתנת חג (₪)') + fld('ot1Hours', 'שעות ב-125% (אחריהן 150%)') +
    fld('travelDay', 'תוספת ליום אימון (₪)') + fld('travelFixed', 'נסיעות קבועות (₪)') + fld('bonus', 'אי תחרות (₪)') +
    fld('lodgeOk', 'לינה סודרה (₪)') + fld('lodgeSelf', 'לינה לא סודרה (₪)') + fld('breakMin', 'הפסקה לא משולמת ליום (דק׳)') + fld('creditPoints', 'נקודות זיכוי') + fld('pointValue', 'שווי נקודה (₪ לחודש)') + fld('pensionPct', 'פנסיה עובד (%)') + fld('studyPct', 'קרן השתלמות עובד (%)') + fld('exemptMonthly', 'תוספות פטורות ממס (₪ לחודש)') + fld('regionPct', 'הטבת יישוב מוטב (%)') + fld('regionCeil', 'תקרת הטבת יישוב (₪ בשנה)') + '</div></details>';
  h += '<details class="card"><summary style="font-weight:700">ימי עבודה בחודש (' + c.days.length + ')</summary>' + c.days.map(x => {
    const d = pdate(x.ds); return '<div class="row"><div class="main"><div class="nm">' + DAYN[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + ' · ' + TL[x.t] + '</div><div class="meta"><span>' + hrs(x.h) + ' ש׳</span>' + (x.lodge ? '<span>🏨 ' + (x.lodge === "ok" ? 'לינה סודרה' : 'לינה לא סודרה') + '</span>' : '') + '</div></div></div>';
  }).join("") + '</details>';
  return h;
}
function payTab(){
  let h = "";
  if (aMsg){ h += '<div class="card" style="border-color:var(--accent)">' + aMsg + '</div>'; aMsg = ""; }
  return h + payHtml();
}
const A_DUR = [5, 10, 15, 30, 45, 60];
const A_TYPES = [["office", "משרד"], ["field", "אימון"], ["off", "חופש"]];

(function(){ const st = document.createElement("style"); st.textContent =
  ".wch{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.wch .catchip{white-space:normal;flex:0 1 auto;max-width:100%;min-height:36px;padding:6px 12px;font-size:14px;line-height:1.3;text-align:start;border-width:1.5px}" +
  ".gap,.row{min-width:0;max-width:100%}.row .main{min-width:0}.row .nm{overflow-wrap:anywhere}#view{overflow-x:hidden}" +
  ".cdot{display:inline-block;width:7px;height:7px;border-radius:50%;margin:0 1px}";
  document.head.appendChild(st); })();
const CAT_DEF = [["ספורט","#22c55e",3],["תחביב","#a855f7",2],["לימוד","#3b82f6",2],["בית","#f59e0b",0],["משפחה","#ec4899",0],["כסף","#14b8a6",0],["בריאות","#ef4444",0],["אחר","#94a3b8",0]];
const ACT_DEF = [
  {n:"אימון כושר", cat:"ספורט", m:60, pn:"", pm:0, an:"מקלחת", am:15},
  {n:"ריצה", cat:"ספורט", m:40, pn:"", pm:0, an:"מקלחת", am:15},
  {n:"קיר טיפוס (מודיעין)", cat:"תחביב", m:90, pn:"נסיעה למודיעין", pm:30, an:"חזרה + מקלחת", am:45, fw:10},
  {n:"קריאה", cat:"לימוד", m:30, pn:"", pm:0, an:"", am:0}
];
const AREA2CAT = {"פיתוח אישי":"לימוד"};
function AS(){
  if (!home.asst || typeof home.asst !== "object") home.asst = {};
  const a = home.asst;
  if (!Array.isArray(a.cats)) a.cats = CAT_DEF.map(([n, c, g]) => ({n, c, g}));
  if (!Array.isArray(a.acts)) a.acts = ACT_DEF.map(x => Object.assign({}, x));
  if (a.commute == null) a.commute = 30;
  return a;
}
function commuteMin(){ return Math.max(0, +AS().commute || 0); }
function catInfo(n){ const c = AS().cats.find(x => x.n === n); return c || {n:n || "אחר", c:"#94a3b8", g:0}; }
function catOfBlock(b){
  if (b.cat) return b.cat;
  const t = (b.tid || b.tid0) ? home.tasks.find(x => x.id === (b.tid || b.tid0)) : null;
  if (t){ const a = AREA2CAT[t.area] || t.area; if (AS().cats.some(c => c.n === a)) return a; }
  return "אחר";
}
function catOfTask(t){ const a = t && (AREA2CAT[t.area] || t.area); return AS().cats.some(c => c.n === a) ? a : "אחר"; }
function weekReview(ds){
  const ws = weekStart(pdate(ds)), from = ymd(ws), to = ymd(addDays(ws, 6)), cats = AS().cats;
  const bs = home.plan.filter(b => b.d >= from && b.d <= to && !b.aux && b.kind !== "event" && b.st !== "cancel");
  const rows = cats.map(c => { const mine = bs.filter(b => catOfBlock(b) === c.n); return {c, plan:mine.length, done:mine.filter(b => b.done).length}; }).filter(r => r.plan || r.c.g);
  const tot = bs.length, dn = bs.filter(b => b.done).length;
  let h = '<details class="card" open><summary style="font-weight:700">📊 סקירת השבוע · בוצעו ' + dn + ' מתוך ' + tot + '</summary>';
  if (!rows.length) h += '<div class="muted" style="margin-top:8px">עוד אין פעילויות השבוע.</div>';
  rows.forEach(r => {
    const goal = +r.c.g || 0, pct = goal ? Math.min(100, Math.round(r.done / goal * 100)) : (r.plan ? Math.round(r.done / r.plan * 100) : 0);
    const ok = goal && r.done >= goal;
    h += '<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;font-size:14px"><span><span class="cdot" style="background:' + r.c.c + '"></span> <b>' + esc(r.c.n) + '</b></span><span>' + r.done + (goal ? ' / ' + goal + ' יעד' : '') + ' · מתוכנן ' + r.plan + (ok ? ' ✅' : '') + '</span></div>' +
      '<div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin-top:4px"><div style="height:100%;width:' + pct + '%;background:' + r.c.c + '"></div></div></div>';
  });
  return h + '</details>';
}
function catChips(sel, act){
  return '<div class="wch">' + AS().cats.map(c => '<button class="catchip" data-act="' + act + '" data-v="' + esc(c.n) + '" style="border-color:' + c.c + (sel === c.n ? ';background:' + c.c + ';color:#fff' : '') + '">' + esc(c.n) + '</button>').join("") + '</div>';
}
function settingsHtml(){
  const a = AS();
  let h = '<details class="card"><summary style="font-weight:700">⚙️ קטגוריות, יעדים ופעילויות</summary>' +
    (typeof placesSettings === "function" ? placesSettings() : '<div class="form" style="margin-top:10px"><div class="fld"><label>נסיעה לעבודה (דק׳ לכל כיוון)</label><input type="number" min="0" step="5" data-cfg="commute" value="' + a.commute + '"></div></div>') +
    '<div class="label" style="padding:12px 0 4px">קטגוריות ויעד שבועי</div>';
  a.cats.forEach((c, i) => { h += '<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><input type="color" data-cat="c" data-i="' + i + '" value="' + c.c + '" style="width:40px;height:36px;padding:0;border:0;background:none"><input type="text" data-cat="n" data-i="' + i + '" value="' + esc(c.n) + '" style="flex:1;min-width:0"><input type="number" min="0" data-cat="g" data-i="' + i + '" value="' + (c.g || 0) + '" style="width:56px" title="יעד בשבוע"><button class="icon" data-act="as-cat-del" data-i="' + i + '" aria-label="מחק קטגוריה">×</button></div>'; });
  h += '<button class="catchip" data-act="as-cat-add">+ קטגוריה</button>';
  h += '<div class="label" style="padding:14px 0 4px">פעילויות קבועות (זמן ממוצע + לפני/אחרי)</div>';
  a.acts.forEach((x, i) => {
    h += '<div class="card" style="padding:8px;margin-bottom:6px"><div class="form">' +
      '<div class="fld full"><label>שם</label><input type="text" data-actf="n" data-i="' + i + '" value="' + esc(x.n) + '"></div>' +
      '<div class="fld"><label>קטגוריה</label><select data-actf="cat" data-i="' + i + '">' + a.cats.map(c => '<option' + (c.n === x.cat ? ' selected' : '') + '>' + esc(c.n) + '</option>').join("") + '</select></div>' +
      '<div class="fld"><label>משך (דק׳)</label><input type="number" min="5" step="5" data-actf="m" data-i="' + i + '" value="' + x.m + '"></div>' +
      '<div class="fld"><label>לפני (שם)</label><input type="text" data-actf="pn" data-i="' + i + '" value="' + esc(x.pn || "") + '" placeholder="נסיעה"></div>' +
      '<div class="fld"><label>לפני (דק׳)</label><input type="number" min="0" step="5" data-actf="pm" data-i="' + i + '" value="' + (x.pm || 0) + '"></div>' +
      '<div class="fld"><label>אחרי (שם)</label><input type="text" data-actf="an" data-i="' + i + '" value="' + esc(x.an || "") + '" placeholder="מקלחת"></div>' +
      '<div class="fld"><label>אחרי (דק׳)</label><input type="number" min="0" step="5" data-actf="am" data-i="' + i + '" value="' + (x.am || 0) + '"></div>' +
      '<div class="fld full"><label>ישר מהעבודה – נסיעה (דק׳, 0 = לא רלוונטי)</label><input type="number" min="0" step="5" data-actf="fw" data-i="' + i + '" value="' + (x.fw || 0) + '"></div></div>' +
      '<button class="catchip" data-act="as-act-del" data-i="' + i + '" style="margin-top:6px">🗑 הסר פעילות</button></div>';
  });
  return h + '<button class="catchip" data-act="as-act-add">+ פעילות</button></details>';
}
function weekNo(d){
  const j = new Date(d.getFullYear(), 0, 1), n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(j.getFullYear(), 0, 1)) / 864e5);
  return Math.floor((n + j.getDay()) / 7) + 1;
}
function weeksIn(y){ return weekNo(new Date(y, 11, 31)); }
function dayLoad(ds){
  const win = DAY_E - DAY_S, free = gapsOn(ds).reduce((a, g) => a + g[1] - g[0], 0);
  return {win, free, busy: Math.max(0, win - free)};
}
function aItems(ds){
  const d = pdate(ds), L = [];
  home.fixed.forEach(f => { if (f.days.indexOf(d.getDay()) >= 0) L.push({s:f.s, e:f.e, t:f.label, k:"fixed"}); });
  const cg = commuteMin(ds, "go"), cb = commuteMin(ds, "back"), pg = typeof dayPlace === "function" ? dayPlace(ds, "go") : null, pb = typeof dayPlace === "function" ? dayPlace(ds, "back") : null;
  workOn(ds).forEach(w => { L.push({s:w[0], e:w[1], t:"עבודה · " + TL[dayInfo(ds).t], k:"work"}); if (cg && w[0] > 0) L.push({s:Math.max(0, w[0] - cg), e:w[0], t:"🚗 נסיעה לעבודה" + (pg ? " מ" + pg.n : ""), k:"commute"}); }); { const bt = backTrip(ds); if (bt) L.push({s:bt[0], e:bt[1], t:"🚗 חזרה" + (pb ? " ל" + pb.n : " מהעבודה") + (bt[2] ? " (הוזז)" : ""), k:"commute", back:true}); }
  home.plan.forEach(b => { if (b.d === ds) L.push({s:b.s, e:b.s + b.m, t:b.label, k:b.kind === "event" ? "event" : "plan", id:b.id, g:!!b.gid, st:b.st || (b.done ? "done" : ""), note:b.note || "", tid:b.tid || b.tid0 || "", cat:b.kind === "event" ? "" : catOfBlock(b), aux:!!b.aux}); });
  const li = home.days && home.days[ds], lp = home.days && home.days[ymd(addDays(d, -1))], ii = dayInfo(ds);
  if (li && li.lodge){ const st = ii.t === "off" ? DAY_S : (ii.e > ii.s ? ii.e : DAY_E); if (st < DAY_E) L.push({s:st, e:DAY_E, t:"🏨 לינה מחוץ לבית · אין זמן פנוי", k:"lodge"}); }
  if (lp && lp.lodge && ii.t !== "off" && ii.s > DAY_S) L.push({s:DAY_S, e:ii.s, t:"🏨 בדרך אחרי לינה", k:"lodge"});
  return L.sort((x, y) => x.s - y.s || x.e - y.e);
}
function weekStrip(ds, ts){
  const d = pdate(ds), ws = weekStart(d), wn = weekNo(ws.getFullYear() === d.getFullYear() ? d : addDays(ws, 6)), yr = d.getFullYear();
  let cells = "";
  for (let i = 0; i < 7; i++){
    const di = addDays(ws, i), dsi = ymd(di), sel = dsi === ds, tod = dsi === ts, L = dayLoad(dsi), pct = Math.min(100, Math.round(L.busy / L.win * 100));
    cells += '<button data-act="as-day" data-d="' + dsi + '"' + (sel ? ' aria-current="date"' : '') + ' style="flex:1;min-width:0;padding:7px 2px 6px;border-radius:12px;border:1px solid ' + (sel ? 'var(--accent)' : 'var(--line)') + ';background:' + (sel ? 'var(--accent)' : 'var(--surface)') + ';color:' + (sel ? 'var(--accent-ink)' : 'var(--ink)') + ';font-family:inherit;line-height:1.2">' +
      '<div style="font-weight:800;font-size:17px">' + DAYN[i] + (tod ? ' <span style="font-size:8px;vertical-align:middle">●</span>' : '') + '</div>' +
      '<div style="font-size:11px;opacity:.85;margin-top:1px">' + di.getDate() + '.' + (di.getMonth() + 1) + '</div>' +
      '<div style="font-size:10px;opacity:.75;margin-top:1px">' + TL[dayInfo(dsi).t] + '</div>' +
      '<div style="height:9px;line-height:9px;margin-top:2px">' + home.plan.filter(b => b.d === dsi && !b.aux && b.kind !== "event" && b.st !== "cancel").slice(0, 5).map(b => '<span class="cdot" style="width:6px;height:6px;background:' + catInfo(catOfBlock(b)).c + (b.done ? '' : ';opacity:.45') + '"></span>').join("") + '</div>' +
      '<div style="height:4px;border-radius:2px;margin:5px 4px 0;background:' + (sel ? 'rgba(255,255,255,.35)' : 'var(--line)') + ';overflow:hidden"><div style="height:100%;width:' + pct + '%;background:' + (sel ? 'var(--accent-ink)' : 'var(--accent)') + '"></div></div></button>';
  }
  return '<div style="position:sticky;top:0;z-index:4;background:var(--bg);padding:8px 0 6px">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
    '<button data-act="as-prev" aria-label="שבוע קודם" style="border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;min-width:64px;padding:6px 10px;font-family:inherit">→ חזור</button>' +
    '<button data-act="as-today" aria-label="חזרה להיום" style="border:0;background:none;color:var(--ink);font-family:inherit;text-align:center"><div style="font-weight:800">שבוע ' + wn + '</div><div class="muted" style="font-size:12px">מתוך ' + weeksIn(yr) + ' · ' + yr + '</div></button>' +
    '<button data-act="as-next" aria-label="שבוע הבא" style="border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;min-width:64px;padding:6px 10px;font-family:inherit">הבא ←</button></div>' +
    '<div style="display:flex;gap:6px">' + cells + '</div></div>';
}
function aOverlap(ds, s, e){ const d = pdate(ds); return home.plan.some(b => b.d === ds && b.st !== "cancel" && s < b.s + b.m && e > b.s) || home.fixed.some(f => f.days.indexOf(d.getDay()) >= 0 && s < f.e && e > f.s); }
function formHtml(ds, T){
  const f = aForm, m = f.e - f.s, bad = m > 0 && aOverlap(ds, f.s, f.e);
  const opts = bankTasks(T).map(t => '<option value="' + t.id + '"' + (f.tid === t.id ? ' selected' : '') + '>' + esc(t.text) + ' · ' + fdur(t.dur || 30) + '</option>').join("");
  return '<div class="card" style="border-color:var(--accent)"><div class="label split" style="padding:0 0 8px"><span>➕ להוסיף ללוז</span><button class="catchip" data-act="as-cancel">ביטול</button></div>' +
    '<div class="muted" style="margin-bottom:4px">פעילות קבועה (כולל לפני/אחרי):</div><div class="wch" style="margin-bottom:8px">' + AS().acts.map((x, i) => '<button class="catchip" data-act="as-act" data-i="' + i + '" data-d="' + f.d + '" data-s="' + f.s + '" style="border-color:' + catInfo(x.cat).c + '">' + esc(x.n) + ' · ' + fdur((+x.pm || 0) + (+x.m) + (+x.am || 0)) + '</button>').join("") + '</div>' +
    '<div class="form"><div class="fld full"><label>ממשימה קיימת</label><select data-as="f-tid"><option value="">— משהו חדש / טקסט חופשי —</option>' + opts + '</select></div>' +
    '<div class="fld full"><label>קטגוריה</label>' + catChips(f.cat || "", "as-fcat") + '</div>' +
    '<div class="fld full"><label>מה עושים</label><input type="text" data-as="f-title" value="' + esc(f.title) + '" placeholder="למשל: שיחה עם הבנק"></div>' +
    '<div class="fld"><label>מתי מתחיל</label><input type="time" data-as="f-s" value="' + tm(f.s) + '"></div>' +
    '<div class="fld"><label>מתי נגמר</label><input type="time" data-as="f-e" value="' + tm(Math.min(f.e, 1439)) + '"></div></div>' +
    '<div class="muted" style="margin:8px 0 4px">כמה זמן לוקח:</div><div class="wch">' + A_DUR.map(x => '<button class="catchip" data-act="as-dur" data-m="' + x + '"' + (m === x ? ' style="background:var(--accent);color:var(--accent-ink)"' : '') + '>' + (x >= 60 ? x / 60 + ' ש׳' : x + ' דק׳') + '</button>').join("") + '</div>' +
    (m <= 0 ? '<div style="color:var(--danger,#b42318);margin-top:8px">שעת הסיום צריכה להיות אחרי ההתחלה.</div>' : bad ? '<div style="color:var(--danger,#b42318);margin-top:8px">⚠️ חופף למשהו שכבר בלוז – אפשר לשמור, ויסומן כחפיפה.</div>' : '<div class="muted" style="margin-top:8px">' + tm(f.s) + '–' + tm(f.e) + ' · ' + fdur(m) + '</div>') +
    '<div style="margin-top:10px"><button class="catchip" data-act="as-save" style="background:var(--accent);color:var(--accent-ink)">' + (bad ? 'שמור בכל זאת' : 'שמור בלוז') + '</button></div></div>';
}

const ST_L = {"": "מתוכנן", done: "בוצע", cancel: "בוטל"};
function planRow(it, live, ds){
  const clash = it.st !== "cancel" && live.some(o => o !== it && it.s < o.e && o.s < it.e);
  const dim = it.st === "done" || it.st === "cancel", open = aEdit === it.id;
  const cc = it.cat ? catInfo(it.cat).c : "var(--line)";
  let h = '<div class="row' + (dim ? ' done' : '') + '" style="border-inline-start:6px solid ' + cc + (it.aux ? ';min-height:44px;opacity:.8' : '') + (clash ? ';outline:2px solid var(--danger,#b42318)' : '') + '">' +
    '<button class="chk' + (it.st === "done" ? ' on' : '') + '" data-act="as-chk" data-id="' + it.id + '" aria-pressed="' + (it.st === "done") + '" aria-label="סמן כבוצע">' + (it.st === "done" ? '✓' : '') + '</button>' +
    '<div class="main"><button class="nm" data-act="as-edit" data-id="' + it.id + '" style="text-align:start;' + (it.st === "cancel" ? 'text-decoration:line-through;' : '') + '">' + esc(it.t) + '</button>' +
    '<div class="meta"><span class="amt">' + tm(it.s) + '–' + tm(Math.min(it.e, 1440)) + '</span><span>' + fdur(it.e - it.s) + '</span>' +
    (it.cat && !it.aux ? '<span class="pill" style="background:' + cc + ';color:#fff">' + esc(it.cat) + '</span>' : '') + (it.st ? '<span class="pill">' + (it.st === "done" ? '✅ ' : '❌ ') + ST_L[it.st] + '</span>' : '') + (it.g ? '<span class="pill">יומן גוגל</span>' : '') + (clash ? '<span>⚠️ חפיפה</span>' : '') + '</div>' +
    (it.note ? '<div class="muted" style="font-size:13px;margin-top:2px">📝 ' + esc(it.note) + '</div>' : '') + '</div>' +
    '<button class="icon" data-act="as-edit" data-id="' + it.id + '" aria-label="עריכה">' + (open ? '▴' : '✎') + '</button></div>';
  if (open){
    const b = home.plan.find(x => x.id === it.id);
    if (b){
      h += '<div class="card" style="border-color:var(--accent);margin-top:-2px"><div class="form">' +
        '<div class="fld full"><label>שם</label><input type="text" data-ae="title" value="' + esc(b.label) + '"></div>' +
        (b.kind === "event" || b.aux ? '' : '<div class="fld full"><label>קטגוריה</label>' + catChips(catOfBlock(b), "as-bcat") + '</div>') +
        '<div class="fld full"><label>הערות</label><textarea data-ae="note" rows="2" style="width:100%" placeholder="פרטים, טלפון, כתובת…">' + esc(b.note || "") + '</textarea></div>' +
        (b.gid ? '<div class="muted full">האירוע נמשך מיומן גוגל – תאריך ושעות משתנים שם.</div>' :
          '<div class="fld"><label>תאריך</label><input type="date" data-ae="d" value="' + b.d + '"></div><div></div><div class="fld"><label>התחלה</label><input type="time" data-ae="s" value="' + tm(b.s) + '"></div><div class="fld"><label>סיום</label><input type="time" data-ae="e" value="' + tm(Math.min(b.s + b.m, 1439)) + '"></div>') + '</div>' +
        (b.gid ? '' : '<div class="muted" style="margin:10px 0 4px">הזזה מהירה (נשמר המשך):</div><div class="wch">' + [-60, -30, -15, 15, 30, 60].map(v => '<button class="catchip" data-act="as-nudge" data-id="' + b.id + '" data-v="' + v + '" style="direction:ltr">' + (v > 0 ? '+' : '−') + Math.abs(v) + '′</button>').join("") + '</div>') +
        '<div class="muted" style="margin:10px 0 4px">סטטוס:</div><div class="wch">' + [["", "⏳ מתוכנן"], ["done", "✅ בוצע"], ["cancel", "❌ בוטל"]].map(([k, l]) => '<button class="catchip" data-act="as-st" data-id="' + b.id + '" data-v="' + k + '"' + ((b.st || (b.done ? "done" : "")) === k ? ' style="background:var(--accent);color:var(--accent-ink)"' : '') + '>' + l + '</button>').join("") + '</div>' +
        '<div class="wch" style="margin-top:10px"><button class="catchip" data-act="as-replace" data-id="' + b.id + '">↻ החלף במשהו אחר</button><button class="catchip" data-act="as-del" data-id="' + b.id + '">🗑 מחק</button><button class="catchip" data-act="as-close">סגור</button></div></div>';
    }
  }
  return h;
}
function aSetStatus(id, st){
  homeMut(() => {
    const bl = home.plan.find(x => x.id === id); if (!bl) return;
    bl.st = st; bl.done = st === "done";
    home.plan.forEach(x => { if (x.link === bl.id){ x.st = st; x.done = st === "done"; } });
    if (st === "cancel"){ if (bl.tid){ bl.tid0 = bl.tid; bl.tid = null; } }
    else if (bl.tid0 && !bl.tid){ bl.tid = bl.tid0; }
    const tid = bl.tid || bl.tid0, t = tid ? home.tasks.find(x => x.id === tid) : null;
    if (t && kindOf(t) !== "daily"){
      const bs = home.plan.filter(x => (x.tid || x.tid0) === t.id && x.st !== "cancel"), T = todayDate();
      const alld = bs.length > 0 && bs.every(x => x.done);
      if (alld !== taskDone(t, taskInfo(t, T), T)) toggleTask(t);
    }
  });
}
function dayProg(ds){
  const bs = home.plan.filter(b => b.d === ds && !b.aux), act = bs.filter(b => b.st !== "cancel"), dn = act.filter(b => b.done).length, cn = bs.length - act.length;
  return bs.length ? '<div class="muted" style="margin:-2px 0 10px">בלוז: ' + act.length + ' · בוצעו ' + dn + (cn ? ' · בוטלו ' + cn : '') + '</div>' : '';
}
function renderAssistant(){
  const T = todayDate(), ts = ymd(T), ds = aDay || ts, d = pdate(ds), inf = dayInfo(ds), L = dayLoad(ds);
  const nowM = ds === ts ? nowMin() : 0;
  let h = weekStrip(ds, ts);
  if (aMsg){ h += '<div class="card" style="border-color:var(--accent)">' + aMsg + '</div>'; aMsg = ""; }
  // day header + work editor
  const pct = Math.min(100, Math.round(L.busy / L.win * 100));
  h += '<div class="card"><div class="label split" style="padding:0 0 8px"><span>יום ' + DAYF[d.getDay()] + ' · ' + d.getDate() + '.' + (d.getMonth() + 1) + '</span><span class="pill">' + TL[inf.t] + '</span></div>' + dayProg(ds) +
    '<div style="display:flex;gap:6px;margin-bottom:10px">' + A_TYPES.map(([k, l]) => '<button class="catchip" data-act="as-type" data-t="' + k + '"' + (inf.t === k ? ' style="background:var(--accent);color:var(--accent-ink)"' : '') + '>' + l + '</button>').join("") + '</div>' +
    (inf.t === "off" ? '' : '<div class="form"><div class="fld"><label>התחלת עבודה</label><input type="time" data-as="ws" value="' + tm(inf.s) + '"></div><div class="fld"><label>סיום עבודה</label><input type="time" data-as="we" value="' + tm(inf.e) + '"></div></div>' +
      '<div style="margin-top:8px"><button class="catchip" data-act="as-copy">החל על כל ימי א׳–ה׳ השבוע</button></div>' + (typeof placeHtml === "function" ? placeHtml(ds) : '')) +
    (inf.t === "field" ? '<div class="muted" style="margin:12px 0 4px">לינה בלילה הזה:</div><div>' + [["", "בלי לינה"], ["ok", "סודרה · " + shek(PY().lodgeOk)], ["self", "לא סודרה · " + shek(PY().lodgeSelf)]].map(([k, l]) => '<button class="catchip" data-act="as-lodge" data-v="' + k + '"' + ((inf.lodge || "") === k ? ' style="background:var(--accent);color:var(--accent-ink)"' : '') + '>' + l + '</button>').join("") + '</div>' : '') +
    '<div style="margin-top:12px;display:flex;justify-content:space-between;font-size:13px"><span>תפוס ' + fdur(L.busy) + '</span><span>פנוי ' + fdur(L.free) + '</span></div>' +
    '<div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin-top:4px"><div style="height:100%;width:' + pct + '%;background:var(--accent)"></div></div>' +
    '<div class="muted" style="font-size:12px;margin-top:4px">מחושב לחלון ' + tm(DAY_S) + '–' + tm(DAY_E) + '</div></div>';
  if (aForm && aForm.d === ds) h += formHtml(ds, T);
  if (typeof dayLists === "function") h += dayLists(ds, T);
  // timeline
  const items = aItems(ds), gaps = gapsOn(ds).filter(g => g[1] - g[0] >= 5);
  let rows = "", gi = 0;
  const gapRow = g => {
    const len = g[1] - g[0], g2s = Math.ceil(Math.max(g[0], nowM) / 5) * 5, fit = g[1] - g2s;
    const at = ' data-d="' + ds + '" data-s="' + g2s + '"';
    let chips = "";
    if (fit >= 5){
      bankTasks(T).filter(t => (t.dur || 30) <= fit).slice(0, 3).forEach(t => { chips += '<button class="catchip" data-act="as-fit" data-id="' + t.id + '"' + at + ' style="border-color:' + catInfo(catOfTask(t)).c + '">' + esc(t.text) + ' · ' + fdur(t.dur || 30) + '</button>'; });
      AS().acts.forEach((x, i) => { const tot = (+x.pm || 0) + (+x.m) + (+x.am || 0); if (tot <= fit) chips += '<button class="catchip" data-act="as-act" data-i="' + i + '"' + at + ' style="border-color:' + catInfo(x.cat).c + '">' + esc(x.n) + ' · ' + fdur(tot) + '</button>'; });
      chips += '<button class="catchip" data-act="as-open" data-d="' + ds + '" data-s="' + g2s + '" data-e="' + g[1] + '" style="border-style:dashed">+ הוסף</button>';
    }
    return '<div class="gap" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between;gap:10px"><span class="amt">' + tm(g[0]) + '–' + tm(g[1]) + '</span><span>פנוי · ' + fdur(len) + '</span></div>' + (chips ? '<div class="wch">' + chips + '</div>' : '') + '</div>';
  };
  const flush = upto => { while (gi < gaps.length && gaps[gi][0] < upto) rows += gapRow(gaps[gi++]); };
  const live = items.filter(o => o.st !== "cancel");
  items.forEach(it => {
    flush(it.s);
    if (it.id){ rows += planRow(it, live, ds); return; }
    const clash = false;
    if (it.k === "commute"){ rows += '<div class="row fx" style="min-height:40px;padding:4px 10px;opacity:.8"><div class="main"><div class="meta"><span>' + esc(it.t) + '</span><span class="amt">' + tm(it.s) + '–' + tm(it.e) + '</span></div></div></div>'; return; }
    rows += '<div class="row fx"><div class="main"><div class="nm">' + esc(it.t) + '</div><div class="meta"><span class="amt">' + tm(it.s) + '–' + tm(Math.min(it.e, 1440)) + '</span></div></div></div>';
  });
  flush(1e9);
  const tgl = '<span class="wch" style="margin:0">' + [["grid", "🗓 ציר"], ["list", "☰ רשימה"]].map(([k, l]) => '<button class="catchip" data-act="as-cal" data-v="' + k + '" style="min-height:32px;padding:2px 10px' + (aCalMode === k ? ';background:var(--accent);color:var(--accent-ink)' : '') + '">' + l + '</button>').join("") + '</span>';
  h += '<div class="label split"><span>סדר היום</span>' + tgl + '</div>';
  if (aCalMode === "grid"){
    h += calHtml(ds, items);
    const sel = aEdit && items.find(i => i.id === aEdit);
    if (sel) h += '<div id="caledit" style="margin-top:8px">' + planRow(sel, live, ds) + '</div>';
  } else h += (rows || '<div class="empty">היום פנוי לגמרי.</div>');
  if (typeof bankHtml === "function") h += bankHtml(ds, T);
  h += '<div class="card wch" style="margin-top:12px"><button class="catchip" data-act="as-sync">' + (aBusy ? 'מסנכרן…' : '⟳ משוך אירועים מיומן גוגל') + '</button> <button class="catchip" data-act="as-plan">פתח בלוז (עריכה מלאה)</button></div>';
  h += settingsHtml();
  setTasksView(h);
  if (aCalMode === "grid" && typeof calAfterRender === "function") calAfterRender(ds, items);
}
function setDay(ds, o){ homeMut(() => { home.days[ds] = Object.assign({}, home.days[ds] || {}, dayInfo(ds), o); }); }
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act^='as-']"); if (!b) return;
  const act = b.dataset.act, ds = aDay || ymd(todayDate());
  if (act === "as-prev" || act === "as-next"){ aDay = ymd(addDays(pdate(ds), act === "as-next" ? 7 : -7)); aForm = null; render(); return; }
  if (act === "as-day"){ aDay = b.dataset.d; aForm = null; render(); return; }
  if (act === "as-today"){ aDay = ""; aForm = null; render(); return; }
  if (act === "as-plan"){ pDay = ds; app = "tasks"; taskTab = "plan"; try { localStorage.setItem("app1", "tasks"); } catch(e){} render(); return; }
  if (act === "as-pm-prev" || act === "as-pm-next"){ aPM.m += act === "as-pm-next" ? 1 : -1; if (aPM.m > 11){ aPM.m = 0; aPM.y++; } if (aPM.m < 0){ aPM.m = 11; aPM.y--; } render(); return; }
  if (act === "as-tobudget"){
    const cs = cycleStart(todayDate(), 0), ny = aPM.m === 11 ? aPM.y + 1 : aPM.y, nm = (aPM.m + 1) % 12;
    mnOff = (ny - cs.getFullYear()) * 12 + (nm - cs.getMonth()); mTab = "plan"; render(); window.scrollTo(0, 0); return;
  }
  if (act === "as-budget"){
    const c = payCalc(aPM.y, aPM.m), ny = aPM.m === 11 ? aPM.y + 1 : aPM.y, nm = (aPM.m + 1) % 12, key = ny + "-" + pad2(nm + 1);
    homeMut(() => { const cy = cycEnsure(key); const nt = netCalc(c).net; cy.income = Math.round(nt); cy.incomeSet = true; aMsg = "ההכנסה (נטו) במחזור התקציב מ-" + payDayIn(ny, nm) + "." + (nm + 1) + "." + ny + " עודכנה ל-" + shek(nt) + "."; });
    return;
  }
  if (act === "as-lodge"){ setDay(ds, {lodge:b.dataset.v}); return; }
  if (act === "as-type"){ setDay(ds, {t:b.dataset.t}); return; }
  if (act === "as-copy"){
    const i = dayInfo(ds), ws = weekStart(pdate(ds));
    homeMut(() => { for (let k = 0; k <= 4; k++) home.days[ymd(addDays(ws, k))] = Object.assign({}, home.days[ymd(addDays(ws, k))] || {}, {t:i.t, s:i.s, e:i.e}); aMsg = "הוחל על ימי א׳–ה׳ של השבוע."; });
    return;
  }
  if (act === "as-del"){ homeMut(() => { home.plan = home.plan.filter(x => x.id !== b.dataset.id && x.link !== b.dataset.id); if (aEdit === b.dataset.id) aEdit = ""; }); return; }
  if (act === "as-fcat"){ if (aForm){ aForm.cat = b.dataset.v; render(); } return; }
  if (act === "as-bcat"){ homeMut(() => { const bl = home.plan.find(x => x.id === aEdit); if (bl) bl.cat = b.dataset.v; }); return; }
  if (act === "as-cat-add"){ homeMut(() => { AS().cats.push({n:"קטגוריה חדשה", c:"#64748b", g:0}); }); return; }
  if (act === "as-cat-del"){ homeMut(() => { AS().cats.splice(+b.dataset.i, 1); }); return; }
  if (act === "as-act-add"){ homeMut(() => { AS().acts.push({n:"פעילות חדשה", cat:AS().cats[0] ? AS().cats[0].n : "אחר", m:30, pn:"", pm:0, an:"", am:0}); }); return; }
  if (act === "as-act-del"){ homeMut(() => { AS().acts.splice(+b.dataset.i, 1); }); return; }
  if (act === "as-act"){
    const x = AS().acts[+b.dataset.i]; if (!x) return;
    const d = b.dataset.d, cs = typeof chainStart === "function" ? chainStart(x, d, +b.dataset.s) : null, chain = cs != null, s0 = chain ? cs : +b.dataset.s, at = typeof actTimes === "function" ? actTimes(x, d, chain) : {pm:+x.pm || 0, am:+x.am || 0, pn:x.pn || "לפני", an:x.an || "אחרי"}, pm = at.pm, m = +x.m || 30, am = at.am, id = uid();
    homeMut(() => {
      if (pm) home.plan.push({id:uid(), tid:null, label:at.pn, d, s:s0, m:pm, step:null, kind:"task", done:false, aux:true, link:id, cat:x.cat, chain});
      home.plan.push({id, tid:null, label:x.n, d, s:s0 + pm, m, step:null, kind:"task", done:false, cat:x.cat, chain});
      if (am) home.plan.push({id:uid(), tid:null, label:at.an, d, s:s0 + pm + m, m:am, step:null, kind:"task", done:false, aux:true, link:id, cat:x.cat});
      aForm = null; aMsg = "נוסף: " + esc(x.n) + " · " + tm(s0) + "–" + tm(s0 + pm + m + am) + (chain ? " · ישר מהעבודה" : "");
    });
    return;
  }
  if (act === "as-nudge"){ const bl = home.plan.find(x => x.id === b.dataset.id), v = +b.dataset.v; if (!bl) return; const ns = Math.max(0, Math.min(1440 - bl.m, bl.s + v)), dl = ns - bl.s; homeMut(() => { bl.s = ns; home.plan.forEach(x => { if (x.link === bl.id) x.s += dl; }); }); return; }
  if (act === "as-cal"){ aCalMode = b.dataset.v; render(); return; }
  if (act === "as-chk"){ const bl = home.plan.find(x => x.id === b.dataset.id); aSetStatus(b.dataset.id, bl && bl.st === "done" ? "" : "done"); return; }
  if (act === "as-edit"){ aEdit = aEdit === b.dataset.id ? "" : b.dataset.id; render(); return; }
  if (act === "as-close"){ aEdit = ""; render(); return; }
  if (act === "as-st"){ aSetStatus(b.dataset.id, b.dataset.v); return; }
  if (act === "as-replace"){
    const bl = home.plan.find(x => x.id === b.dataset.id); if (!bl) return;
    const s = bl.s, m = bl.m, d = bl.d;
    aSetStatus(bl.id, "cancel"); aEdit = ""; aForm = {d, s, e:s + m, title:"", tid:"", replace:bl.id}; render(); return;
  }
  if (act === "as-open"){ const s = +b.dataset.s, g = +b.dataset.e; aForm = {d:b.dataset.d, s, e:Math.min(s + 30, g), title:"", tid:""}; render(); return; }
  if (act === "as-cancel"){ aForm = null; render(); return; }
  if (act === "as-dur"){ if (aForm){ aForm.e = aForm.s + (+b.dataset.m); render(); } return; }
  if (act === "as-save"){
    const f = aForm; if (!f) return;
    const t = f.tid ? home.tasks.find(x => x.id === f.tid) : null, title = (f.title || "").trim() || (t ? t.text : ""), m = f.e - f.s;
    if (m <= 0){ aMsg = "שעת הסיום צריכה להיות אחרי ההתחלה."; render(); return; }
    if (!title){ aMsg = "צריך לכתוב מה עושים או לבחור משימה."; render(); return; }
    homeMut(() => { home.plan.push({id:uid(), tid:t ? t.id : null, label:title, d:f.d, s:f.s, m, step:null, kind:"task", done:false, cat:f.cat || (t ? catOfTask(t) : "אחר")}); if (f.replace){ const o = home.plan.find(x => x.id === f.replace); if (o) o.note = ((o.note ? o.note + " · " : "") + "הוחלף ב: " + title); } aForm = null; aMsg = "נוסף: " + esc(title) + " · " + tm(f.s) + "–" + tm(f.e); });
    return;
  }
  if (act === "as-fit"){
    const d = b.dataset.d, s = +b.dataset.s, t = home.tasks.find(x => x.id === b.dataset.id);
    if (b.dataset.label){ homeMut(() => { home.plan.push({id:uid(), tid:null, label:b.dataset.label, d, s, m:+b.dataset.m, step:null, kind:"task", done:false}); }); return; }
    homeMut(() => { if (!t || !placeTask(t, [d], {d, s})) aMsg = "המשימה לא נכנסה בחלון הזה."; else home.plan.forEach(x => { if (x.tid === t.id && !x.cat) x.cat = catOfTask(t); }); });
    return;
  }
  if (act === "as-sync") aSync(ds);
});
document.addEventListener("change", ev => {
  const k = ev.target && ev.target.dataset && ev.target.dataset.asp; if (!k) return;
  const v = parseFloat(ev.target.value);
  if (isFinite(v) && v >= 0) homeMut(() => { PY()[k] = v; });
});
document.addEventListener("change", ev => {
  const t = ev.target, dd = t && t.dataset; if (!dd) return;
  if (dd.cfg === "commute"){ homeMut(() => { AS().commute = Math.max(0, +t.value || 0); }); return; }
  if (dd.cat){ const c = AS().cats[+dd.i]; if (!c) return; homeMut(() => { const old = c.n; if (dd.cat === "g") c.g = Math.max(0, +t.value || 0); else if (dd.cat === "c") c.c = t.value; else if (t.value.trim()){ c.n = t.value.trim(); home.plan.forEach(b => { if (b.cat === old) b.cat = c.n; }); AS().acts.forEach(a => { if (a.cat === old) a.cat = c.n; }); } }); return; }
  if (dd.actf){ const x = AS().acts[+dd.i]; if (!x) return; homeMut(() => { const k = dd.actf; x[k] = (k === "m" || k === "pm" || k === "am" || k === "fw") ? Math.max(0, +t.value || 0) : t.value; }); return; }
});
document.addEventListener("input", ev => {
  const t = ev.target, ds = t && t.dataset; if (!ds) return;
  if (ds.as === "f-title" && aForm) aForm.title = t.value;
  if (ds.ae === "title" || ds.ae === "note"){
    const b = home.plan.find(x => x.id === aEdit); if (!b) return;
    if (ds.ae === "title") b.label = t.value; else b.note = t.value;
    homeSave();
  }
});
document.addEventListener("change", ev => {
  const t = ev.target, k = t && t.dataset && t.dataset.ae; if (!k || k === "title" || k === "note") return;
  const b = home.plan.find(x => x.id === aEdit); if (!b) return;
  homeMut(() => {
    if (k === "d" && t.value) b.d = t.value;
    else if (k === "s" && hm(t.value) != null){ const len = b.m; b.s = hm(t.value); b.m = len; }
    else if (k === "e" && hm(t.value) != null){ const m = hm(t.value) - b.s; if (m > 0) b.m = m; else aMsg = "שעת הסיום צריכה להיות אחרי ההתחלה."; }
  });
});
document.addEventListener("change", ev => {
  const k = ev.target && ev.target.dataset && ev.target.dataset.as; if (!k) return;
  const v = ev.target.value, ds = aDay || ymd(todayDate());
  if (k === "ws" || k === "we"){ const m = hm(v); if (m != null) setDay(ds, k === "ws" ? {s:m} : {e:m}); return; }
  if (!aForm) return;
  if (k === "f-tid"){ const t = home.tasks.find(x => x.id === v); aForm.tid = v; if (t){ aForm.title = t.text; aForm.e = aForm.s + (t.dur || 30); aForm.cat = catOfTask(t); } render(); return; }
  if (k === "f-s"){ const m = hm(v); if (m != null){ const len = aForm.e - aForm.s; aForm.s = m; aForm.e = m + (len > 0 ? len : 30); } render(); return; }
  if (k === "f-e"){ const m = hm(v); if (m != null) aForm.e = m; render(); return; }
});
function aEvents(r){
  let p = r && r.payload != null ? r.payload : r;
  if (typeof p === "string"){ try { p = JSON.parse(p); } catch(e){ p = null; } }
  return (p && Array.isArray(p.events)) ? p.events : [];
}
async function aSync(ds){
  if (aBusy) return;
  aBusy = true; render();
  try {
    const mcp = await claude.use("mcp");
    if (!mcp){ aMsg = "סנכרון יומן גוגל לא זמין בתצוגה הזו (פתח את הדף בתוך claude.ai)."; return; }
    const srv = await mcp.server("Google Calendar");
    const r = await srv.list_events({startTime:ds + "T00:00:00", endTime:ds + "T23:59:59", orderBy:"startTime", pageSize:50});
    const evs = aEvents(r);
    let n = 0;
    homeMut(() => {
      const old = {}; home.plan.forEach(x => { if (x.d === ds && x.gid) old[x.gid] = x; });
      home.plan = home.plan.filter(x => !(x.d === ds && x.gid));
      evs.forEach(e => {
        const s0 = e.start && e.start.dateTime, e0 = e.end && e.end.dateTime;
        if (e.status === "cancelled" || typeof s0 !== "string" || typeof e0 !== "string") return;
        const s = hm(s0.slice(11, 16)), en = s0.slice(0, 10) === e0.slice(0, 10) ? hm(e0.slice(11, 16)) : 1440;
        if (s == null || en == null || en <= s) return;
        const o = old[e.id] || {}; home.plan.push({id:o.id || uid(), tid:null, label:o.label || e.summary || "(ללא כותרת)", d:ds, s, m:en - s, step:null, kind:"event", done:!!o.done, st:o.st || "", note:o.note || "", gid:e.id});
        n++;
      });
      aMsg = "סונכרנו " + n + " אירועים מיומן גוגל.";
    });
  } catch(err){
    const c = err && err.code;
    aMsg = c === "needs_reauth" || c === "server_not_connected" ? "יש לחבר מחדש את Google Calendar בהגדרות claude.ai ← Connectors."
         : c === "approval_required" || c === "not_in_manifest" ? "נדרש אישור גישה ליומן גוגל עבור הדף הזה."
         : "הסנכרון נכשל (" + (c || "שגיאה") + "). אפשר להוסיף אירועים ידנית.";
  } finally { aBusy = false; render(); }
}
