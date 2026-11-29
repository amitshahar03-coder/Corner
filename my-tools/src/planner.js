/* ---------- planner: schedule, free time, task bank ---------- */
const DAY_S = 8 * 60, DAY_E = 22 * 60;
const tm = m => pad2(Math.floor(m / 60)) + ":" + pad2(m % 60);
const hm = s => { const p = /^(\d{1,2}):(\d{2})$/.exec(String(s || "")); return p && +p[1] < 24 && +p[2] < 60 ? +p[1] * 60 + +p[2] : null; };
const fdur = m => m < 60 ? m + " דק׳" : Math.floor(m / 60) + " ש׳" + (m % 60 ? " " + (m % 60) + " דק׳" : "");
function ensurePlan(){ if (!home.days || typeof home.days !== "object") home.days = {}; if (!Array.isArray(home.plan)) home.plan = []; if (!Array.isArray(home.fixed)) home.fixed = []; }
ensurePlan();
let pDay = "", pf = null, pfDel = "", dict = null, dictState = "idle";

function stepsOf(t){
  const d = Math.max(5, parseInt(t.dur, 10) || 30);
  return (Array.isArray(t.steps) && t.steps.length) ? t.steps.map(s => ({t:s.t, m:Math.max(1, +s.m || 5), w:Math.max(0, +s.w || 0)})) : [{t:"", m:d, w:0}];
}
/* day types: office (09:00-17:30 by default), field (any hours, may end the next day), off. Sun-Thu are office days unless changed. */
const TL = {office:"משרד", field:"אימון", off:"חופש"};
function dayInfo(ds){
  const o = home.days && home.days[ds];
  if (o && o.t) return {t:o.t, s:o.s != null ? o.s : 540, e:o.e != null ? o.e : 1050, lodge:o.lodge || ""};
  return pdate(ds).getDay() <= 4 ? {t:"office", s:540, e:1050} : {t:"off", s:540, e:1050};
}
function workOn(ds){
  const out = [], i = dayInfo(ds), pv = dayInfo(ymd(addDays(pdate(ds), -1)));
  if (i.t !== "off") out.push(i.e > i.s ? [i.s, i.e] : [i.s, 1440]);
  if (pv.t === "field" && pv.e <= pv.s && pv.e > 0) out.push([0, pv.e]);
  return out;
}
function dayCard(ds){
  const inf = dayInfo(ds);
  return '<div class="card"><div class="label split" style="padding:0 0 8px"><span>סוג היום</span></div><div class="kinds">' + [["office", "משרד"], ["field", "אימון"], ["off", "חופש"]].map(([k, l]) => gchip("d-type", 'data-t="' + k + '"', l, inf.t === k)).join("") + '</div>' +
    (inf.t === "off" ? '' : '<div class="form" style="margin-top:10px"><div class="fld"><label for="d-s">התחלת עבודה</label><input id="d-s" data-f="dd.s" type="time" value="' + tm(inf.s) + '"></div><div class="fld"><label for="d-e">סיום עבודה</label><input id="d-e" data-f="dd.e" type="time" value="' + tm(inf.e) + '"></div></div>' + (inf.e <= inf.s ? '<div class="muted" style="font-size:13px;margin-top:6px">הסיום ביום שאחרי</div>' : '')) + '</div>';
}
function busyOn(ds){
  const d = pdate(ds), out = [];
  home.fixed.forEach(f => { if (f.days.indexOf(d.getDay()) >= 0) out.push([f.s, f.e]); });
  { const cg = typeof commuteMin === "function" ? commuteMin(ds, "go") : 0, cb = typeof commuteMin === "function" ? commuteMin(ds, "back") : 0; workOn(ds).forEach(w => out.push([Math.max(0, w[0] - (w[0] > 0 ? cg : 0)), w[1]])); if (typeof backTrip === "function"){ const bt = backTrip(ds); if (bt) out.push([bt[0], bt[1]]); } }
  home.plan.forEach(b => { if (b.d === ds && b.st !== "cancel") out.push([b.s, b.s + b.m]); });
  const li = home.days && home.days[ds], lp = home.days && home.days[ymd(addDays(d, -1))], ii = dayInfo(ds);
  if (li && li.lodge){ const st = ii.t === "off" ? DAY_S : (ii.e > ii.s ? ii.e : DAY_E); if (st < DAY_E) out.push([st, DAY_E]); }
  if (lp && lp.lodge && ii.t !== "off" && ii.s > DAY_S) out.push([0, ii.s]);
  return out.sort((a, b) => a[0] - b[0]);
}
function gapsOn(ds, from){
  let cur = Math.max(DAY_S, from || 0); const g = [];
  busyOn(ds).forEach(([s, e]) => { if (s > cur) g.push([cur, Math.min(s, DAY_E)]); cur = Math.max(cur, e); });
  if (cur < DAY_E) g.push([cur, DAY_E]);
  return g.filter(x => x[1] - x[0] >= 1);
}
function freeSlotOn(ds, m, from){
  for (const g of gapsOn(ds, from)){ const s = Math.ceil(g[0] / 5) * 5; if (g[1] - s >= m) return s; }
  return null;
}
function daysFor(a, b, weekdaysOnly){
  const wk = [], rs = [];
  for (let d = a; diffDays(d, b) >= 0; d = addDays(d, 1)) (dayInfo(ymd(d)).t === "off" ? rs : wk).push(ymd(d));
  return weekdaysOnly ? wk : wk.concat(rs);
}
function nowMin(){ const n = new Date(); return Math.ceil((n.getHours() * 60 + n.getMinutes() + 5) / 15) * 15; }
/* places every step of one task; returns number of blocks, or 0 and leaves nothing behind */
function placeTask(t, days, pin){
  const steps = stepsOf(t), made = [], ts = ymd(todayDate()), nm = nowMin();
  let di = 0, from = 0;
  for (let i = 0; i < steps.length; i++){
    const st = steps[i]; let placed = false;
    while (di < days.length){
      const ds = days[di], lo = Math.max(from, ds === ts ? nm : 0);
      let s;
      if (pin && i === 0){
        if (pin.d !== ds){ di++; continue; }
        s = pin.s;
        if (busyOn(ds).some(([a, b]) => s < b && s + st.m > a)) s = null;
      } else s = freeSlotOn(ds, st.m, lo);
      if (s == null){ di++; from = 0; continue; }
      const b = {id:uid(), tid:t.id, label:st.t || t.text, d:ds, s, m:st.m, step:steps.length > 1 ? i : null, kind:"task", done:false};
      home.plan.push(b); made.push(b);
      from = s + st.m + st.w; placed = true; break;
    }
    if (!placed){ const ids = made.map(x => x.id); home.plan = home.plan.filter(x => ids.indexOf(x.id) < 0); return 0; }
  }
  return made.length;
}
function autoPlan(ws, only, force){
  ensurePlan();
  const T = todayDate(), we = addDays(ws, 6), a = diffDays(ws, T) > 0 ? T : ws;
  const cands = [];
  home.tasks.forEach(t => {
    if (only && only.indexOf(t.id) < 0) return;
    if (home.plan.some(b => b.tid === t.id && !b.done)) return;
    const k = kindOf(t), inf = taskInfo(t, T);
    if (k === "daily" || taskDone(t, inf, T)) return;
    let dl = null, bank = false, pref = null;
    if (k === "once"){ if (t.due) dl = pdate(t.due); else bank = true; }
    else if (k === "weekly"){ if (t.wday != null && t.wday !== ""){ dl = addDays(weekStart(ws), +t.wday); pref = ymd(dl); } else dl = we; }
    else if (inf.sched) dl = inf.sched; else return;
    if (dl && diffDays(we, dl) > 0){ if (force) dl = we; else return; }
    if (dl && diffDays(a, dl) < 0) dl = addDays(a, 2);
    if (dl && diffDays(we, dl) > 0) dl = we;
    cands.push({t, dl, bank, pref});
  });
  cands.sort((x, y) => (x.bank ? 1 : 0) - (y.bank ? 1 : 0) || (x.dl && y.dl ? x.dl - y.dl : 0));
  let n = 0, miss = 0, bk = 0;
  cands.forEach(c => {
    if (c.bank && !force && bk >= 6){ return; }
    const days = daysFor(a, c.bank ? we : c.dl, c.bank && !force);
    if (c.pref && days.indexOf(c.pref) > 0){ days.splice(days.indexOf(c.pref), 1); days.unshift(c.pref); }
    const r = days.length ? placeTask(c.t, days) : 0;
    if (r){ n++; if (c.bank) bk++; } else miss++;
  });
  return {n, miss};
}
function afterAdd(made, evs){
  ensurePlan();
  const T = todayDate(), ts = ymd(T), ws0 = weekStart(T);
  let n = 0, miss = 0;
  evs.forEach(e => {
    const s = hm(e.start), en = hm(e.end); if (s == null || en == null || en <= s) return;
    if (e.date) home.plan.push({id:uid(), tid:null, label:e.text, d:e.date, s, m:en - s, step:null, kind:"event", done:false});
    else if (e.days && e.days.length) home.fixed.push({id:uid(), label:e.text, days:e.days, s, e:en});
  });
  const pinned = new Set();
  made.forEach(t => {
    if (!t.at || hm(t.at) == null) return;
    const k = kindOf(t); let ds = null;
    if (k === "once") ds = t.due || ts;
    else if (k === "weekly") ds = (t.wday != null && t.wday !== "") ? ymd(addDays(ws0, +t.wday)) : ts;
    if (ds && placeTask(t, [ds], {d:ds, s:hm(t.at)})){ n++; pinned.add(t.id); }
  });
  const rest = made.filter(t => !pinned.has(t.id) && kindOf(t) !== "daily").map(t => t.id);
  const r = autoPlan(ws0, rest); n += r.n; miss += r.miss;
  taskTab = "plan"; pDay = "";
  if (n) toast("שובצו " + n + " משימות בלוז");
  if (miss) toast(miss + " לא נכנסו השבוע. אפשר לשבץ מהבנק");
}
function blockRow(b){
  const t = b.tid ? home.tasks.find(x => x.id === b.tid) : null;
  const ev = b.kind === "event";
  const stepTag = b.step != null && t ? ' · שלב ' + (b.step + 1) + ' מתוך ' + stepsOf(t).length : "";
  return '<div class="row' + (b.done || b.st === "cancel" ? ' done' : '') + (ev ? ' fx' : '') + '">' +
    (ev ? '' : '<button class="chk' + (b.done ? ' on' : '') + '" data-act="p-done" data-id="' + b.id + '" aria-pressed="' + !!b.done + '" aria-label="סמן כבוצע">' + (b.done ? '✓' : '') + '</button>') +
    '<div class="main"><div class="nm">' + esc(b.label) + '</div><div class="meta"><span class="amt">' + tm(b.s) + '–' + tm(b.s + b.m) + '</span><span>' + fdur(b.m) + stepTag + '</span>' + (ev ? '<span class="pill">אירוע</span>' : '') + '</div></div>' +
    '<button class="icon" data-act="p-del" data-id="' + b.id + '" aria-label="הסר מהלוז">×</button></div>';
}
function todayPlanHtml(ts){
  const bs = home.plan.filter(b => b.d === ts).sort((a, b) => a.s - b.s);
  if (!bs.length) return "";
  return '<div class="label split"><span>הלוז להיום</span><button class="link" data-act="ttab" data-tab="plan">פתח לוז</button></div>' + bs.map(blockRow).join("");
}
function pfHtml(){
  const f = pf;
  return '<div class="card form"><h2 class="full">אירוע קבוע</h2>' +
    '<div class="fld full"><label for="pf-label">שם (עבודה, חוג, ארוחת ערב)</label><input id="pf-label" data-f="pf.label" type="text" autocomplete="off" value="' + esc(f.label) + '"></div>' +
    '<div class="fld full"><label>ימים</label><div class="kinds">' + DAYN.map((n, i) => gchip("pf-day", 'data-i="' + i + '"', "יום " + n, f.days.indexOf(i) >= 0)).join("") + '</div></div>' +
    '<div class="fld"><label for="pf-s">התחלה</label><input id="pf-s" data-f="pf.s" type="time" value="' + esc(f.s) + '"></div>' +
    '<div class="fld"><label for="pf-e">סיום</label><input id="pf-e" data-f="pf.e" type="time" value="' + esc(f.e) + '"></div>' +
    '<div class="btns"><button class="cta" data-act="pf-save">שמור</button><button class="cta alt" data-act="pf-cancel">ביטול</button></div></div>';
}
function viewPlan(T){
  const d = pDay ? pdate(pDay) : T, ds = ymd(d), ws = weekStart(d), ts = ymd(T), nm = nowMin();
  let h = '<div class="card"><div class="daybar"><button class="ghost" data-act="p-nav" data-d="-1" aria-label="יום קודם">→</button><div class="mid"><div class="num sm">יום ' + DAYF[d.getDay()] + ' · ' + fmtDate(d) + '</div><small>' + (ds === ts ? 'היום' : '&nbsp;') + '</small></div><button class="ghost" data-act="p-nav" data-d="1" aria-label="יום הבא">←</button></div>' +
    '<div class="btns" style="margin-top:12px"><button class="cta" data-act="p-auto">שבץ את השבוע</button><button class="cta alt" data-act="p-clear">נקה שיבוץ</button></div>' +
    '<div class="links"><button class="link" data-act="pf-open">+ אירוע קבוע</button><button class="link" data-act="talk-open">דבר חופשי</button>' + (ds !== ts ? '<button class="link" data-act="p-today">חזרה להיום</button>' : '') + '</div></div>';
  h += dayCard(ds);
  if (pf) h += pfHtml();
  const items = [];
  home.fixed.forEach(f => { if (f.days.indexOf(d.getDay()) >= 0) items.push({s:f.s, e:f.e, f}); });
  workOn(ds).forEach(w => items.push({s:w[0], e:w[1], w:true}));
  home.plan.filter(b => b.d === ds).forEach(b => items.push({s:b.s, e:b.s + b.m, b}));
  items.sort((a, b) => a.s - b.s);
  const gap = (s, e) => {
    const st = Math.ceil((ds === ts ? Math.max(s, nm) : s) / 5) * 5, len = e - st;
    if (len < 20) return "";
    const at = ' data-d="' + ds + '" data-s="' + st + '"';
    let g = '<div class="gap" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between;gap:10px"><span class="amt">' + tm(st) + '–' + tm(e) + '</span><span>פנוי · ' + fdur(len) + '</span></div><div class="kinds">';
    bankTasks(T).filter(t => (t.dur || 30) <= len).slice(0, 3).forEach(t => { g += '<button class="catchip" data-act="p-fit" data-id="' + t.id + '"' + at + '>' + esc(t.text) + ' · ' + fdur(t.dur || 30) + '</button>'; });
    [["אימון", 45], ["ריצה", 40], ["טיפוס", 90]].filter(x => x[1] <= len).forEach(x => { g += '<button class="catchip" data-act="p-fit" data-label="' + x[0] + '" data-m="' + x[1] + '"' + at + '>+ ' + x[0] + ' ' + x[1] + '</button>'; });
    return g + '</div></div>';
  };
  let cur = DAY_S, rows = "";
  items.forEach(it => {
    rows += gap(cur, it.s);
    if (it.f) rows += '<div class="row fx"><div class="main"><div class="nm">' + esc(it.f.label) + '</div><div class="meta"><span class="amt">' + tm(it.s) + '–' + tm(it.e) + '</span><span class="pill">קבוע</span></div></div><button class="icon" data-act="pf-del" data-id="' + it.f.id + '" aria-label="מחק אירוע קבוע">' + (pfDel === it.f.id ? '?' : '×') + '</button></div>';
    else if (it.w) rows += '<div class="row fx"><div class="main"><div class="nm">עבודה · ' + TL[dayInfo(ds).t] + '</div><div class="meta"><span class="amt">' + tm(it.s) + '–' + tm(it.e) + '</span></div></div></div>';
    else rows += blockRow(it.b);
    cur = Math.max(cur, it.e);
  });
  rows += gap(cur, DAY_E);
  h += '<div class="label">סדר היום</div>' + (rows || '<div class="empty">אין כלום בלוז ליום הזה. אפשר לשבץ אוטומטית או לדבר חופשי.</div>');
  if (pfDel) h += '<div class="muted" style="font-size:13px">לחץ שוב על ? כדי למחוק את האירוע הקבוע מכל הימים.</div>';
  h += '<div class="label">השבוע</div>';
  for (let i = 0; i < 7; i++){
    const di = addDays(ws, i), dsi = ymd(di);
    const n = home.plan.filter(b => b.d === dsi && b.kind !== "event").length;
    const free = gapsOn(dsi).reduce((a, g) => a + g[1] - g[0], 0);
    h += '<button class="row wkrow' + (dsi === ds ? ' cur' : '') + '" data-act="p-go" data-d="' + dsi + '"><div class="main"><span class="nm">יום ' + DAYF[i] + ' · ' + di.getDate() + (dsi === ts ? ' · היום' : '') + '</span><div class="meta"><span class="pill">' + TL[dayInfo(dsi).t] + '</span><span>' + n + ' משימות בלוז</span><span>פנוי ' + fdur(free) + '</span></div></div></button>';
  }
  const bank = home.tasks.filter(t => { const k = kindOf(t); return (k === "once" || k === "weekly" || k === "monthly" || k === "yearly") && !taskDone(t, taskInfo(t, T), T) && !home.plan.some(b => b.tid === t.id && !b.done); });
  h += '<div class="label">בנק משימות (' + bank.length + ')</div>';
  h += bank.length ? bank.slice(0, 30).map(t => '<div class="row"><div class="main"><button class="nm" data-act="tk-edit" data-id="' + t.id + '">' + esc(t.text) + '</button><div class="meta"><span class="pill">' + fdur(t.dur || 30) + '</span><span>' + esc(taskInfo(t, T).label || KIND_L[kindOf(t)]) + '</span><span>' + esc(areaOf(t)) + '</span></div></div><button class="ghost" data-act="p-place" data-id="' + t.id + '">שבץ</button></div>').join("") : '<div class="empty">כל המשימות שובצו או בוצעו.</div>';
  return h;
}

/* dictation (the viewer's microphone, through the dictation capability) */
async function initDict(){
  try {
    const cl = window.claude; dict = cl && cl.use ? await cl.use("dictation") : null;
    if (!dict) return;
    dict.onFinal(({text}) => { if (talk){ talk.text = ((talk.text || "") + " " + text).trim(); talk.partial = ""; render(); } });
    dict.onPartial(({text}) => { if (talk){ talk.partial = text; const el = $("dict-partial"); if (el) el.textContent = text; } });
    dict.onState(({state}) => { dictState = state; if (talk) render(); });
    if (talk) render();
  } catch (e){ dict = null; }
}

document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  if (act === "talk-mic"){
    if (!dict) return;
    if (dictState === "listening"){ dict.stop(); return; }
    const el = $("talk-text"); if (talk && el) talk.text = el.value;
    dict.start().catch(e => { if (e && e.code === "not_granted") toast("לא אושר שימוש במיקרופון. אפשר לכתוב."); });
    return;
  }
  if (act === "p-nav"){ const T = todayDate(), nd = addDays(pDay ? pdate(pDay) : T, +b.dataset.d); pDay = ymd(nd) === ymd(T) ? "" : ymd(nd); render(); return; }
  if (act === "p-go"){ pDay = b.dataset.d === ymd(todayDate()) ? "" : b.dataset.d; render(); window.scrollTo(0, 0); return; }
  if (act === "p-today"){ pDay = ""; render(); return; }
  if (act === "p-auto"){
    const T = todayDate(), ws = weekStart(pDay ? pdate(pDay) : T); let r = {n:0, miss:0};
    homeMut(() => { r = autoPlan(ws, null); });
    toast(r.n ? "שובצו " + r.n + " משימות" : "אין מה לשבץ השבוע");
    if (r.miss) toast(r.miss + " לא נכנסו, אפשר להוסיף זמן פנוי");
    return;
  }
  if (act === "p-clear"){
    const T = todayDate(), ws = weekStart(pDay ? pdate(pDay) : T), a = ymd(ws), z = ymd(addDays(ws, 6));
    homeMut(() => { home.plan = home.plan.filter(x => x.kind === "event" || x.done || x.d < a || x.d > z); });
    toast("השיבוץ של השבוע נוקה"); return;
  }
  if (act === "p-place"){
    const T = todayDate(), ws = weekStart(pDay ? pdate(pDay) : T); let r = {n:0, miss:0};
    homeMut(() => { r = autoPlan(ws, [id], true); });
    toast(r.n ? "שובץ בלוז" : "אין מקום פנוי השבוע"); return;
  }
  if (act === "p-del"){ homeMut(() => { home.plan = home.plan.filter(x => x.id !== id); }); return; }
  if (act === "p-done"){
    homeMut(() => {
      const bl = home.plan.find(x => x.id === id); if (!bl) return;
      bl.done = !bl.done;
      const t = bl.tid ? home.tasks.find(x => x.id === bl.tid) : null;
      if (t && kindOf(t) !== "daily"){
        const alld = home.plan.filter(x => x.tid === t.id).every(x => x.done), T = todayDate();
        if (alld !== taskDone(t, taskInfo(t, T), T)) toggleTask(t);
      }
    });
    return;
  }
  if (act === "pf-open"){ pf = {label:"", days:[0, 1, 2, 3, 4], s:"09:00", e:"17:00"}; render(); refocus("pf-label"); return; }
  if (act === "pf-cancel"){ pf = null; render(); return; }
  if (act === "pf-day" && pf){ const i = +b.dataset.i, k = pf.days.indexOf(i); if (k >= 0) pf.days.splice(k, 1); else pf.days.push(i); render(); return; }
  if (act === "pf-save" && pf){
    const s = hm(pf.s), e = hm(pf.e), label = String(pf.label || "").trim();
    if (!label){ toast("צריך שם"); return; }
    if (!pf.days.length){ toast("בחר לפחות יום אחד"); return; }
    if (s == null || e == null || e <= s){ toast("שעת הסיום צריכה להיות אחרי ההתחלה"); return; }
    const rec = {id:uid(), label, days:pf.days.slice().sort(), s, e};
    homeMut(() => { home.fixed.push(rec); pf = null; });
    return;
  }
  if (act === "pf-del"){
    if (pfDel !== id){ pfDel = id; render(); return; }
    pfDel = ""; homeMut(() => { home.fixed = home.fixed.filter(x => x.id !== id); });
    return;
  }
});
document.addEventListener("input", ev => {
  const f = ev.target && ev.target.dataset && ev.target.dataset.f;
  if (f && f.indexOf("pf.") === 0 && pf) pf[f.slice(3)] = ev.target.value;
});

document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  if (act === "d-type"){
    const ds = pDay || ymd(todayDate()), cur = dayInfo(ds), t = b.dataset.t;
    homeMut(() => { home.days[ds] = t === "off" ? {t} : t === "office" ? {t, s:540, e:1050} : {t, s:cur.t === "field" ? cur.s : 480, e:cur.t === "field" ? cur.e : 1020}; });
    return;
  }
  if (act === "p-fit"){
    const ds = b.dataset.d, s = +b.dataset.s; let ok = false;
    homeMut(() => {
      if (id){ const t = home.tasks.find(x => x.id === id); ok = !!(t && placeTask(t, [ds], {d:ds, s})); }
      else { const m = +b.dataset.m; home.plan.push({id:uid(), tid:null, label:b.dataset.label, d:ds, s, m, step:null, kind:"task", done:false}); ok = true; }
    });
    toast(ok ? "שובץ בלוז" : "המשימה לא נכנסה בחלון הזה");
  }
});
document.addEventListener("change", ev => {
  const f = ev.target && ev.target.dataset && ev.target.dataset.f;
  if (!f || f.indexOf("dd.") !== 0) return;
  const v = hm(ev.target.value); if (v == null) return;
  const ds = pDay || ymd(todayDate()), o = Object.assign({}, dayInfo(ds));
  o[f.slice(3)] = v;
  homeMut(() => { home.days[ds] = o; });
});
