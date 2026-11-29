/* ====== דף הבית: סקירה שבועית ====== */
function hBar(parts){
  const tot = parts.reduce((a, p) => a + p[0], 0) || 1;
  return '<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--line);margin-top:6px">' + parts.map(p => '<div title="' + p[2] + '" style="width:' + (p[0] / tot * 100) + '%;background:' + p[1] + '"></div>').join("") + '</div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px;font-size:12px">' + parts.map(p => '<span><span class="cdot" style="background:' + p[1] + '"></span> ' + p[2] + ' ' + fdur(Math.round(p[0])) + '</span>').join("") + '</div>';
}
function hCard(title, go, body){
  return '<div class="card"><div class="label split" style="padding:0 0 8px"><span>' + title + '</span>' + (go ? '<button class="catchip" data-act="hm-go" data-go="' + go + '" style="min-height:32px;padding:0 10px;font-size:13px">פתח ←</button>' : '') + '</div>' + body + '</div>';
}
function renderHome(){
  const T = todayDate(), ts = ymd(T), nowM = nowMin(), ws = weekStart(T), from = ymd(ws), to = ymd(addDays(ws, 6)), cats = AS().cats;
  const days = []; for (let i = 0; i < 7; i++) days.push(ymd(addDays(ws, i)));
  const wkBlocks = home.plan.filter(b => b.d >= from && b.d <= to && !b.aux && b.kind !== "event");
  const live = wkBlocks.filter(b => b.st !== "cancel"), done = live.filter(b => b.done), cancel = wkBlocks.length - live.length;
  const past = live.filter(b => b.d < ts || (b.d === ts && b.s + b.m <= nowM)), missed = past.filter(b => !b.done);
  const minsOf = a => a.reduce((s, b) => s + b.m, 0);
  // time split for the week (window DAY_S–DAY_E)
  let work = 0, comm = 0, planM = 0, free = 0, freeLeft = 0;
  days.forEach(ds => {
    workOn(ds).forEach(w => { const s = Math.max(w[0], DAY_S), e = Math.min(w[1], DAY_E); if (e > s) work += e - s; const cg = commuteMin(ds, "go"); if (w[0] > 0) comm += Math.max(0, Math.min(w[0], DAY_E) - Math.max(w[0] - cg, DAY_S)); }); { const bt = backTrip(ds); if (bt) comm += Math.max(0, Math.min(bt[1], DAY_E) - Math.max(bt[0], DAY_S)); }
    home.plan.forEach(b => { if (b.d === ds && b.st !== "cancel"){ const s = Math.max(b.s, DAY_S), e = Math.min(b.s + b.m, DAY_E); if (e > s) planM += e - s; } });
    gapsOn(ds).forEach(g => { free += g[1] - g[0]; if (ds > ts) freeLeft += g[1] - g[0]; else if (ds === ts) freeLeft += Math.max(0, g[1] - Math.max(g[0], nowM)); });
  });
  const weekPct = Math.round(((T.getDay() * 1440 + nowM) / (7 * 1440)) * 100), donePct = live.length ? Math.round(done.length / live.length * 100) : 0;
  let h = '<div class="card" style="background:var(--accent);color:var(--accent-ink);border-color:var(--accent)">' +
    '<div style="font-size:13px;opacity:.85">יום ' + DAYF[T.getDay()] + ' · ' + T.getDate() + '.' + (T.getMonth() + 1) + '.' + T.getFullYear() + ' · שבוע ' + weekNo(T) + '</div>' +
    '<div style="font-size:24px;font-weight:800;margin:4px 0 8px">איך הולך השבוע</div>' +
    '<div style="display:flex;gap:8px;text-align:center">' +
    [[done.length + '/' + live.length, 'בוצעו'], [donePct + '%', 'ביצוע'], [weekPct + '%', 'מהשבוע עבר'], [fdur(freeLeft), 'פנוי שנשאר']].map(x => '<div style="flex:1;background:rgba(255,255,255,.18);border-radius:10px;padding:6px 2px"><div style="font-weight:800;font-size:17px">' + x[0] + '</div><div style="font-size:11px;opacity:.85">' + x[1] + '</div></div>').join("") + '</div></div>';
  // goals
  const g = cats.map(c => { const mine = live.filter(b => catOfBlock(b) === c.n); return {c, plan:mine.length, done:mine.filter(b => b.done).length}; }).filter(r => r.c.g || r.plan);
  let gb = g.length ? "" : '<div class="muted">אין יעדים או פעילויות השבוע.</div>';
  g.forEach(r => {
    const goal = +r.c.g || 0, pct = goal ? Math.min(100, Math.round(r.done / goal * 100)) : (r.plan ? Math.round(r.done / r.plan * 100) : 0), need = Math.max(0, goal - r.done), gapPlan = Math.max(0, goal - r.plan);
    gb += '<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span><span class="cdot" style="background:' + r.c.c + '"></span> <b>' + esc(r.c.n) + '</b></span><span>' + r.done + (goal ? ' / ' + goal : '') + (goal ? (need ? ' · חסר ' + need : ' ✅') : '') + '</span></div>' +
      '<div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin-top:4px"><div style="height:100%;width:' + pct + '%;background:' + r.c.c + '"></div></div>' +
      (gapPlan ? '<div class="muted" style="font-size:12px;margin-top:2px">עוד לא תוכננו ' + gapPlan + ' כדי להגיע ליעד</div>' : '') + '</div>';
  });
  h += hCard('🎯 יעדים שבועיים', 'week', gb);
  // plan vs actual
  h += hCard('📋 תכנון מול ביצוע', 'week',
    '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;text-align:center">' +
    [[live.length, 'תוכננו', fdur(minsOf(live))], [done.length, 'בוצעו', fdur(minsOf(done))], [cancel, 'בוטלו', '']].map(x => '<div style="background:var(--bg);border-radius:10px;padding:6px"><div style="font-weight:800;font-size:18px">' + x[0] + '</div><div class="muted" style="font-size:12px">' + x[1] + (x[2] ? ' · ' + x[2] : '') + '</div></div>').join("") + '</div>' +
    (missed.length ? '<div style="margin-top:8px;color:var(--danger,#b42318);font-size:14px">⚠️ ' + missed.length + ' פריטים שעבר זמנם בלי סימון</div><div class="wch">' + missed.slice(0, 4).map(b => '<button class="catchip" data-act="hm-day" data-d="' + b.d + '" style="border-color:' + catInfo(catOfBlock(b)).c + '">' + DAYN[pdate(b.d).getDay()] + ' · ' + esc(b.label) + '</button>').join("") + '</div>' : '<div class="muted" style="margin-top:8px;font-size:13px">כל מה שעבר זמנו מסומן 👍</div>'));
  // time
  h += hCard('⏱️ איפה הזמן שלי השבוע', 'week', '<div class="muted" style="font-size:12px">חלון ' + tm(DAY_S) + '–' + tm(DAY_E) + ' × 7 ימים</div>' +
    hBar([[work, '#4a78b5', 'עבודה'], [comm, '#94a3b8', 'נסיעות'], [planM, '#22c55e', 'מתוכנן'], [free, 'var(--line)', 'פנוי']]));
  // today
  const todayItems = aItems(ts).filter(i => i.e > nowM && i.st !== "cancel" && i.k !== "commute").slice(0, 4);
  const freeToday = gapsOn(ts).reduce((a, x) => a + Math.max(0, x[1] - Math.max(x[0], nowM)), 0);
  h += hCard('📅 היום', 'today', (todayItems.length ? todayItems.map(i => '<div class="row" style="min-height:44px;border-inline-start:5px solid ' + (i.cat ? catInfo(i.cat).c : 'var(--line)') + '"><div class="main"><div class="nm">' + esc(i.t) + '</div><div class="meta"><span class="amt">' + tm(i.s) + '–' + tm(Math.min(i.e, 1440)) + '</span>' + (i.st === "done" ? '<span>✅</span>' : '') + '</div></div></div>').join("") : '<div class="muted">אין יותר דברים בלוז היום.</div>') +
    '<div class="muted" style="margin-top:6px;font-size:13px">זמן פנוי שנשאר היום: ' + fdur(freeToday) + '</div>');
  // tasks
  const open = home.tasks.filter(t => { const i = taskInfo(t, T); return !taskDone(t, i, T); });
  const late = open.filter(t => taskInfo(t, T).status === "late"), today = open.filter(t => taskInfo(t, T).status === "today");
  const planned = new Set(home.plan.filter(b => b.d >= ts && b.tid).map(b => b.tid));
  const unplanned = open.filter(t => kindOf(t) === "once" && !planned.has(t.id));
  h += hCard('✅ משימות', 'tasks', '<div class="muted" style="font-size:14px">באיחור <b>' + late.length + '</b> · להיום <b>' + today.length + '</b> · פתוחות <b>' + open.length + '</b> · בלי מקום בלוז <b>' + unplanned.length + '</b></div>' +
    late.concat(today).slice(0, 4).map(t => '<div class="row" style="min-height:44px;border-inline-start:5px solid ' + catInfo(catOfTask(t)).c + '"><div class="main"><div class="nm">' + esc(t.text) + '</div><div class="meta"><span>' + (taskInfo(t, T).status === "late" ? '⏰ באיחור' : 'להיום') + '</span><span>' + esc(areaOf(t)) + '</span></div></div></div>').join(""));
  // money
  try {
    const st = cycleStart(T, 0), en = cycleEnd(st), D = cycData(keyOf(st), st, en), left = D.income - D.spent;
    const daysLeft = Math.max(1, Math.round((en - T) / 864e5) + 1), pc = payCalc(T.getFullYear(), T.getMonth()), nt = netCalc(pc).net;
    h += hCard('💰 כסף', 'money', '<div style="display:flex;justify-content:space-between;font-size:14px"><span>הוצאת ' + shek(D.spent) + ' מתוך ' + shek(D.income) + '</span><b>' + (left >= 0 ? 'נשאר ' + shek(left) : 'חריגה ' + shek(-left)) + '</b></div>' +
      '<div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin-top:4px"><div style="height:100%;width:' + Math.min(100, D.income ? D.spent / D.income * 100 : 0) + '%;background:' + (left >= 0 ? 'var(--accent)' : 'var(--danger,#b42318)') + '"></div></div>' +
      '<div class="muted" style="font-size:12px;margin-top:4px">מחזור ' + st.getDate() + '.' + (st.getMonth() + 1) + '–' + en.getDate() + '.' + (en.getMonth() + 1) + ' · ' + daysLeft + ' ימים · ' + (left > 0 ? shek(left / daysLeft) + ' ליום' : '') + '</div>' +
      '<div class="muted" style="font-size:13px;margin-top:6px">שכר צפוי על ' + MONTHS[T.getMonth()] + ': נטו ' + shek(nt) + ' (' + pc.field + ' ימי אימון)</div>');
  } catch(e){}
  // what's left
  const todo = [];
  g.forEach(r => { const need = Math.max(0, (+r.c.g || 0) - r.done); if (need) todo.push('<span class="cdot" style="background:' + r.c.c + '"></span> עוד ' + need + ' ' + esc(r.c.n) + (r.plan < r.c.g ? ' (לתכנן ' + (r.c.g - r.plan) + ')' : '')); });
  if (missed.length) todo.push('לסמן ' + missed.length + ' פריטים שעברו – בוצע או בוטל');
  if (late.length) todo.push('לטפל ב-' + late.length + ' משימות באיחור');
  if (unplanned.length) todo.push('לשבץ ' + unplanned.length + ' משימות פתוחות בלוז');
  if (buyCount()) todo.push('🛒 ' + buyCount() + ' פריטים לקנות');
  const nextW = ymd(addDays(ws, 7)); let unset = 0; for (let i = 0; i < 5; i++){ if (!home.days[ymd(addDays(ws, 7 + i))]) unset++; }
  if (T.getDay() >= 4 && unset) todo.push('לתכנן את שבוע הבא – ' + unset + ' ימי עבודה לא הוגדרו');
  h += hCard('🧭 מה נשאר כדי להגיע ליעד', 'week', todo.length ? '<div style="display:flex;flex-direction:column;gap:6px;font-size:14px">' + todo.map(x => '<div>• ' + x + '</div>').join("") + '</div>' + (freeLeft ? '<div class="muted" style="font-size:13px;margin-top:8px">יש לך ' + fdur(freeLeft) + ' פנויות עד סוף השבוע.</div>' : '') : '<div>הכול בתלם השבוע 🎉</div>');
  setTasksView(h);
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act^='hm-']"); if (!b) return;
  const go = b.dataset.go;
  const set = a => { app = a; try { localStorage.setItem("app1", a); } catch(e){} };
  if (b.dataset.act === "hm-day"){ set("assistant"); aDay = b.dataset.d; render(); window.scrollTo(0, 0); return; }
  if (go === "week" || go === "today"){ set("assistant"); aDay = ""; }
  else if (go === "tasks"){ set("tasks"); taskTab = "today"; }
  else if (go === "money"){ set("money"); mTab = "over"; mnOff = 0; }
  render(); window.scrollTo(0, 0);
});

/* ====== כסף → סקירה: תקציב מול ביצוע לפי נושא ====== */
function budChart(D){
  const rows = D.rows.filter(r => r.bud > 0 || r.spent > 0);
  if (!rows.length) return "";
  let frac = 1;
  if (D.st && D.en){
    const tot = diffDays(D.st, D.en) + 1, el = diffDays(D.st, todayDate()) + 1;
    frac = Math.max(0, Math.min(1, el / tot));
  }
  const paced = g => g === "var" || g === "fun";
  let h = '<div class="card"><div class="label split" style="padding:0 0 4px"><span style="font-weight:800">תקציב מול ביצוע</span><span class="muted" style="font-size:12px">עבר ' + Math.round(frac * 100) + '% מהמחזור</span></div>' +
    '<div class="muted" style="font-size:12px;display:flex;gap:12px;flex-wrap:wrap;margin-bottom:8px"><span><span class="bc-sw" style="background:var(--line)"></span> תקציב</span><span><span class="bc-sw" style="background:linear-gradient(90deg,var(--c-legs),var(--c-back),var(--c-core))"></span> הוצא (צבע הקבוצה)</span><span><span class="bc-sw" style="background:var(--c-chest)"></span> חריגה</span><span><span class="bc-tick-l"></span> צפי להיום</span></div>';
  const alerts = [];
  rows.forEach(r => {
    const g = r.c.grp, col = MGC[g] || "var(--accent)", mx = Math.max(r.bud, r.spent, 1);
    const inB = Math.min(r.spent, r.bud), over = Math.max(0, r.spent - r.bud);
    const exp = paced(g) ? r.bud * frac : r.bud, ahead = paced(g) && r.bud > 0 && r.spent > exp * 1.1 && !over;
    h += '<div class="bc-row"><div class="bc-top"><b>' + esc(r.c.name) + '</b><span class="amt">' + nis(r.spent) + ' <small class="muted">/ ' + nis(r.bud) + '</small></span></div>' +
      '<div class="bc-track"><i class="bc-bud" style="width:' + (r.bud / mx * 100).toFixed(1) + '%"></i>' +
      '<i class="bc-sp" style="width:' + (inB / mx * 100).toFixed(1) + '%;background:' + col + '"></i>' +
      (over ? '<i class="bc-ov" style="right:' + (r.bud / mx * 100).toFixed(1) + '%;width:' + (over / mx * 100).toFixed(1) + '%"></i>' : '') +
      (paced(g) && r.bud > 0 && frac < 1 ? '<i class="bc-tick" style="right:' + (exp / mx * 100).toFixed(1) + '%"></i>' : '') + '</div>' +
      (over ? '<div class="bc-note neg">חריגה ' + nis(over) + '</div>' : ahead ? '<div class="bc-note warn">מעל הקצב: צפי להיום ' + nis(exp) + '</div>' : '') + '</div>';
    if (over > 0){
      const ex = D.exps.filter(x => x.cat === r.c.id).slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
      let run = 0, cross = null;
      for (const x of ex){ run += x.amt; if (run > r.bud){ cross = x; break; } }
      const big = ex.slice().sort((a, b) => b.amt - a.amt).slice(0, 3);
      alerts.push({r, over, cross, big});
    }
  });
  h += '</div>';
  if (alerts.length){
    const xl = x => '<div class="row"><div class="main"><div class="nm">' + esc(x.note || 'ללא פירוט') + '</div><div class="meta"><span>' + fmtDate(pdate(x.date)) + '</span></div></div><b class="amt">' + nis(x.amt) + '</b></div>';
    h += '<div class="card"><h2 style="margin-bottom:6px">⚠️ מה גרם לחריגה</h2>' + alerts.map(a =>
      '<div class="label split"><span>' + esc(a.r.c.name) + '</span><span class="amt neg">+' + nis(a.over) + '</span></div>' +
      (a.cross && a.r.bud > 0 ? '<div class="muted" style="font-size:12px;margin:2px 0 4px">הרכישה שבה עברת את התקציב:</div>' + xl(a.cross) : '') +
      '<div class="muted" style="font-size:12px;margin:6px 0 4px">' + (a.r.bud > 0 ? 'הרכישות הגדולות בנושא:' : 'לא הוקצה תקציב לנושא. הרכישות הגדולות:') + '</div>' + a.big.map(xl).join("")).join('<div style="height:10px"></div>') + '</div>';
  }
  return h;
}
(function(){
  const st = document.createElement("style");
  st.textContent = '.bc-row{margin:10px 0}.bc-top{display:flex;justify-content:space-between;gap:8px;font-size:14px;margin-bottom:4px}' +
    '.bc-track{position:relative;height:14px;border-radius:7px;background:transparent;overflow:visible}' +
    '.bc-track i{position:absolute;top:0;bottom:0;right:0;border-radius:7px}.bc-bud{background:var(--line)}.bc-sp{opacity:.95}' +
    '.bc-ov{background:var(--c-chest);border-radius:0 7px 7px 0 !important}' +
    '.bc-tick{width:3px;top:-3px !important;bottom:-3px !important;background:var(--ink,#111);border-radius:2px !important;opacity:.7}' +
    '.bc-note{font-size:12px;margin-top:3px}.bc-note.neg{color:var(--c-chest)}.bc-note.warn{color:#d97706}' +
    '.bc-sw{display:inline-block;width:10px;height:10px;border-radius:3px;vertical-align:middle}.bc-tick-l{display:inline-block;width:3px;height:12px;background:var(--ink,#111);opacity:.7;vertical-align:middle}';
  document.head.appendChild(st);
})();
