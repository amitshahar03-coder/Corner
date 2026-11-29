/* ---------- tasks ---------- */
const DAYN = ["א","ב","ג","ד","ה","ו","ש"], DAYF = ["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
const KINDS = [["once","מזדמנת"],["daily","יומית"],["weekly","שבועית"],["monthly","חודשית"],["yearly","שנתית"]];
const KIND_L = {once:"מזדמנת", daily:"יומית", weekly:"שבועית", monthly:"חודשית", yearly:"שנתית"};
const DEF_AREAS = ["כסף","בית","בריאות","עבודה","משפחה","רכב","בירוקרטיה","פיתוח אישי","תחביב","ספורט","אחר"];
const pad2 = n => (n < 10 ? "0" : "") + n;
const ymd = d => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const pdate = s => { const p = String(s).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diffDays = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const todayDate = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const weekStart = d => addDays(d, -d.getDay());
const fmtDate = d => d.toLocaleDateString("he-IL", {day:"numeric", month:"long"});
const monthLen = (y, m) => new Date(y, m + 1, 0).getDate();
const kindOf = t => t.kind || "once";
const areaOf = t => t.area || "אחר";
const bySched = (a, b) => (a.i.sched ? a.i.sched.getTime() : 9e15) - (b.i.sched ? b.i.sched.getTime() : 9e15);

let tform = null, taskTab = "today", taskArea = "all", dSel = "", wOff = 0, mOff = 0, talk = null;

/* status of one task on day T: done, late, today, soon, week, later, open */
function taskInfo(t, T){
  const k = kindOf(t), ts = ymd(T);
  const R = (status, label, sched, when) => ({status, label, sched:sched || null, when:when || ""});
  if (k === "once"){
    const sched = t.due ? pdate(t.due) : null;
    if (t.done) return R("done", "בוצע", sched);
    if (!sched) return R("open", "בלי תאריך");
    const dd = diffDays(T, sched), when = fmtDate(sched);
    if (dd < 0) return R("late", dd === -1 ? "אתמול" : "לפני " + (-dd) + " ימים", sched, when);
    if (dd === 0) return R("today", "היום", sched, when);
    if (dd <= 7) return R("soon", dd === 1 ? "מחר" : "בעוד " + dd + " ימים", sched, when);
    return R("later", "בעוד " + dd + " ימים", sched, when);
  }
  if (k === "daily") return t.last === ts ? R("done", "בוצע היום") : R("today", "היום");
  if (k === "weekly"){
    const ws = weekStart(T), has = t.wday != null && t.wday !== "";
    const sched = has ? addDays(ws, +t.wday) : null, when = has ? "יום " + DAYF[+t.wday] : "מתישהו בשבוע";
    if (t.last && t.last >= ymd(ws)) return R("done", "בוצע השבוע", sched, when);
    if (!has) return R("week", "השבוע", null, when);
    const dd = diffDays(T, sched);
    if (dd < 0) return R("late", "היה ביום " + DAYF[+t.wday], sched, when);
    if (dd === 0) return R("today", "היום", sched, when);
    return R("soon", dd === 1 ? "מחר" : "ביום " + DAYF[+t.wday], sched, when);
  }
  if (k === "monthly"){
    const y = T.getFullYear(), m = T.getMonth(), lm = monthLen(y, m), md = parseInt(t.mday, 10) || 0;
    const sched = md ? new Date(y, m, Math.min(md, lm)) : null;
    const when = !md ? "מתישהו בחודש" : (md >= 31 ? "סוף החודש" : "ב־" + md + " בחודש");
    if (t.last && t.last >= ymd(new Date(y, m, 1))) return R("done", "בוצע החודש", sched, when);
    if (!sched){ const left = lm - T.getDate(); return left <= 5 ? R("soon", "נשארו " + (left + 1) + " ימים בחודש", null, when) : R("later", "החודש", null, when); }
    const dd = diffDays(T, sched);
    if (dd < 0) return R("late", "היה " + when, sched, when);
    if (dd === 0) return R("today", "היום", sched, when);
    if (dd <= 7) return R("soon", dd === 1 ? "מחר" : "בעוד " + dd + " ימים", sched, when);
    return R("later", "בעוד " + dd + " ימים", sched, when);
  }
  /* yearly: find the nearest occurrence that is not done yet */
  const mo = +t.ym, dy = +t.yd, lead = t.lead == null ? 14 : +t.lead;
  if (!mo || !dy) return R("later", "");
  for (let y = T.getFullYear() - 1; y <= T.getFullYear() + 1; y++){
    const occ = new Date(y, mo - 1, Math.min(dy, monthLen(y, mo - 1)));
    if (t.last && t.last >= ymd(addDays(occ, -lead))) continue;
    const dd = diffDays(T, occ), when = fmtDate(occ);
    if (dd < -30) continue;
    if (dd < 0) return R("late", "היה לפני " + (-dd) + " ימים", occ, when);
    if (dd === 0) return R("today", "היום", occ, when);
    if (dd <= lead) return R("soon", dd === 1 ? "מחר" : "בעוד " + dd + " ימים", occ, when);
    return R("later", "בעוד " + dd + " ימים", occ, when);
  }
  return R("later", "");
}
function taskDone(t, inf, T){
  const k = kindOf(t);
  if (k === "once") return !!t.done;
  if (k === "yearly") return t.last === ymd(T);
  return inf.status === "done";
}
function toggleTask(t){
  const T = todayDate(), ts = ymd(T), k = kindOf(t);
  if (k === "once"){ t.done = !t.done; t.doneAt = t.done ? ts : ""; return; }
  if (taskDone(t, taskInfo(t, T), T)){
    t.last = "";
    if (k === "daily") t.hist = (t.hist || []).filter(x => x !== ts);
  } else {
    t.last = ts;
    if (k === "daily"){ const h = t.hist || []; if (h.indexOf(ts) < 0) h.push(ts); t.hist = h.slice(-120); }
  }
}
function taskBadge(){
  const T = todayDate();
  return home.tasks.filter(t => { const s = taskInfo(t, T).status; return s === "late" || s === "today"; }).length;
}
function ensureSeed(){
  if ((home.tv || 0) >= 2) return;
  const mk = o => Object.assign({id:uid(), done:false, last:"", hist:[]}, o);
  if (!home.tv){
    home.tasks.push(
      mk({text:"לקחת ויטמינים", kind:"daily", area:"בריאות"}),
      mk({text:"לקחת קריאטין", kind:"daily", area:"בריאות"}),
      mk({text:"סקירה שבועית עם ליבי", kind:"weekly", wday:5, area:"משפחה"}),
      mk({text:"חישוב תקציב חודשי", kind:"monthly", mday:10, area:"כסף"})
    );
  } else {
    /* version 1 seeded three tasks: fix their wording only if untouched, and add creatine */
    home.tasks.forEach(t => {
      if (t.text === "סקירה שבועית עם בת הזוג") t.text = "סקירה שבועית עם ליבי";
      if (t.text === "חלוקת תקציב לכל נושא אחרי כניסת המשכורת") t.text = "חישוב תקציב חודשי";
    });
    if (!home.tasks.some(t => t.text === "לקחת קריאטין")) home.tasks.push(mk({text:"לקחת קריאטין", kind:"daily", area:"בריאות"}));
  }
  home.tv = 2;
}
ensureSeed();

/* ---------- tasks: rows and bars ---------- */
function seedBanner(){
  return home.seeded ? '<div class="card banner"><span>הפריטים כאן הם דוגמאות. מחק אותם והוסף את שלך.</span><button class="ghost" data-act="seed-ok">הבנתי</button></div>' : "";
}
function trow(t, inf, T, o){
  o = o || {};
  const k = kindOf(t), done = taskDone(t, inf, T);
  let pills = "";
  if (!done){
    if (inf.status === "late") pills = '<span class="pill out">' + esc(inf.label) + '</span>';
    else if (inf.status === "today" && k !== "daily") pills = '<span class="pill warn">היום</span>';
    else if (inf.status === "soon" || (o.showAll && inf.label && inf.status !== "open")) pills = '<span class="pill">' + esc(inf.label) + '</span>';
  }
  const extra = k === "yearly" ? ' · ' + (t.lead == null ? 14 : t.lead) + ' ימים מראש' : "";
  return '<div class="row' + (done ? ' done' : '') + '"><button class="chk' + (done ? ' on' : '') + '" data-act="tk-toggle" data-id="' + t.id + '" aria-pressed="' + done + '" aria-label="סמן כבוצע: ' + esc(t.text) + '">' + (done ? '✓' : '') + '</button>' +
    '<div class="main"><button class="nm" data-act="tk-edit" data-id="' + t.id + '">' + esc(t.text) + '</button>' +
    '<div class="meta">' + pills + '<span>' + KIND_L[k] + (inf.when ? ' · ' + esc(inf.when) : '') + esc(extra) + '</span><span>' + esc(areaOf(t)) + '</span></div></div></div>';
}
function workoutRow(){
  const done = !!(state.last && ymd(new Date(state.last)) === ymd(todayDate()));
  return '<div class="row' + (done ? ' done' : '') + '"><button class="chk' + (done ? ' on' : '') + '" data-act="app" data-app="workout" aria-label="פתח את האימון">' + (done ? '✓' : '') + '</button>' +
    '<div class="main"><button class="nm" data-act="app" data-app="workout">אימון היום</button><div class="meta"><span>יומית · לפי האימון באפליקציה</span><span>בריאות</span></div></div></div>';
}
const inArea = t => taskArea === "all" || areaOf(t) === taskArea;
function areaBar(){
  const areas = [...new Set(home.tasks.map(areaOf))];
  if (areas.length < 2) return "";
  if (taskArea !== "all" && areas.indexOf(taskArea) < 0) taskArea = "all";
  const T = todayDate();
  const hot = a => home.tasks.filter(t => areaOf(t) === a && ["late","today"].indexOf(taskInfo(t, T).status) >= 0).length;
  const chip = (k, label, n, m) => '<button class="catchip" data-act="tarea" data-cat="' + esc(k) + '"' + (taskArea === k ? ' aria-current="true"' : '') + '>' + esc(label) + ' <span class="cnt">' + n + '</span>' + (m ? '<span class="badge-n" aria-label="דחוף">' + m + '</span>' : '') + '</button>';
  let h = '<div class="catbar" id="catbar" aria-label="נושאים">' + chip("all", "הכול", home.tasks.length, hot("__none__") || home.tasks.filter(t => ["late","today"].indexOf(taskInfo(t, T).status) >= 0).length);
  areas.forEach(a => { h += chip(a, a, home.tasks.filter(t => areaOf(t) === a).length, hot(a)); });
  return h + '</div>';
}
function setTasksView(h){
  const old = document.getElementById("catbar"), sl = old ? old.scrollLeft : 0;
  $("view").innerHTML = h;
  const nb = document.getElementById("catbar"); if (nb) nb.scrollLeft = sl;
}
const sec = (title, rows) => rows ? '<div class="label">' + title + '</div>' + rows : "";
const rowsOf = (list, T, o) => list.map(x => trow(x.t, x.i, T, o)).join("");

/* ---------- tasks: views ---------- */
function viewToday(T){
  const ts = ymd(T), restDay = T.getDay() >= 5;
  const items = home.tasks.filter(inArea).map(t => ({t, i:taskInfo(t, T)}));
  const nd = x => kindOf(x.t) !== "daily";
  const late = items.filter(x => x.i.status === "late");
  const now = items.filter(x => x.i.status === "today" && nd(x));
  const habits = items.filter(x => kindOf(x.t) === "daily");
  const ahead = items.filter(x => x.i.status === "soon" && kindOf(x.t) === "yearly").sort(bySched);
  const doneL = items.filter(x => nd(x) && (kindOf(x.t) === "once" ? x.t.doneAt === ts : x.t.last === ts));
  const showWo = taskArea === "all" || taskArea === "בריאות";
  const woDone = !!(state.last && ymd(new Date(state.last)) === ts);
  const hDone = habits.filter(x => taskDone(x.t, x.i, T)).length + (showWo && woDone ? 1 : 0), hAll = habits.length + (showWo ? 1 : 0);
  let h = '<div class="card"><h2>מה על הלוח?</h2><p class="muted" style="margin:6px 0 12px">דבר או כתוב חופשי. Claude מפרק למשימות ומשבץ אותן בלוז.</p>' +
    '<button class="cta" data-act="talk-open">דבר חופשי</button>' +
    '<div class="links"><button class="link" data-act="tk-new" data-kind="once" data-due="' + ts + '">+ משימה מפורטת</button></div></div>' + todayPlanHtml(ts);
  h += areaBar();
  h += sec("באיחור", rowsOf(late, T));
  h += sec("להיום", rowsOf(now, T));
  if (hAll) h += '<div class="label">הרגלים יומיים · ' + hDone + '/' + hAll + '</div>' + (showWo ? workoutRow() : "") + rowsOf(habits, T);
  h += sec("תזכורות מראש", rowsOf(ahead, T));
  h += sec("הושלמו היום (" + doneL.length + ")", doneL.length ? rowsOf(doneL, T) : "");
  if (!late.length && !now.length && !ahead.length && !hAll) h += '<div class="empty">אין מה לעשות כרגע.</div>';
  else if (!late.length && !now.length && !ahead.length) h += '<div class="empty">אין משימות פתוחות להיום. נשארו רק ההרגלים.</div>';
  return h;
}
function viewWeek(T){
  const ws = weekStart(T), we = addDays(ws, 6), ts = ymd(T);
  const all = home.tasks.map(t => ({t, i:taskInfo(t, T)}));
  const weeklies = all.filter(x => kindOf(x.t) === "weekly").sort((a, b) => (a.t.wday == null || a.t.wday === "" ? 9 : +a.t.wday) - (b.t.wday == null || b.t.wday === "" ? 9 : +b.t.wday));
  const wdone = weeklies.filter(x => x.i.status === "done").length, pc = weeklies.length ? Math.round(wdone / weeklies.length * 100) : 0;
  let h = '<div class="card"><div class="head"><div><h2>סקירה שבועית</h2><div class="muted">מה שחוזר כל שבוע</div></div><button class="ghost" data-act="tk-new" data-kind="weekly">+ שבועית</button></div>' +
    '<div class="bar"><i style="width:' + pc + '%"></i></div><div class="prog"><span>' + wdone + ' מתוך ' + weeklies.length + ' משימות שבועיות</span><span>' + pc + '%</span></div></div>';
  h += '<div class="label">משימות שבועיות</div>';
  h += weeklies.length ? rowsOf(weeklies, T) : '<div class="empty">אין משימות שבועיות. הוסף אחת עם "+ שבועית".</div>';
  h += weekHabits(ws, T);
  for (let i = 0; i < 7; i++){
    const d = addDays(ws, i);
    const day = all.filter(x => ["once","monthly","yearly"].indexOf(kindOf(x.t)) >= 0 && x.i.sched && diffDays(d, x.i.sched) === 0);
    if (!day.length) continue;
    h += '<div class="label">יום ' + DAYF[i] + ' · ' + d.getDate() + (i >= 5 ? ' · מנוחה' : '') + (ymd(d) === ts ? ' · היום' : '') + '</div>' + rowsOf(day, T);
  }
  return h;
}
function viewMonth(T){
  const y = T.getFullYear(), m = T.getMonth();
  const all = home.tasks.map(t => ({t, i:taskInfo(t, T)}));
  const inMonth = x => x.i.sched && x.i.sched.getFullYear() === y && x.i.sched.getMonth() === m;
  const monthly = all.filter(x => kindOf(x.t) === "monthly").sort(bySched);
  const once = all.filter(x => kindOf(x.t) === "once" && inMonth(x)).sort(bySched);
  const yearly = all.filter(x => kindOf(x.t) === "yearly" && inMonth(x)).sort(bySched);
  const md = monthly.filter(x => x.i.status === "done").length, pc = monthly.length ? Math.round(md / monthly.length * 100) : 0;
  let h = '<div class="card"><div class="head"><div><h2>משימות חודשיות</h2><div class="muted">מה שחוזר כל חודש</div></div><button class="ghost" data-act="tk-new" data-kind="monthly">+ חודשית</button></div>' +
    '<div class="bar"><i style="width:' + pc + '%"></i></div><div class="prog"><span>' + md + ' מתוך ' + monthly.length + ' בוצעו</span><span>' + pc + '%</span></div></div>';
  h += '<div class="label">חודשיות</div>' + (monthly.length ? rowsOf(monthly, T, {showAll:true}) : '<div class="empty">אין משימות חודשיות. הוסף אחת עם "+ חודשית".</div>');
  h += sec("מזדמנות עם תאריך החודש", rowsOf(once, T));
  h += sec("שנתיות החודש", rowsOf(yearly, T));
  return h;
}
function viewYear(T){
  const list = home.tasks.map(t => ({t, i:taskInfo(t, T)})).filter(x => kindOf(x.t) === "yearly").sort(bySched);
  let h = '<div class="card"><div class="head"><div><h2>תאריכים שנתיים</h2><div class="muted">' + list.length + ' משימות</div></div><button class="ghost" data-act="tk-new" data-kind="yearly">+ שנתית</button></div></div>';
  h += list.length ? rowsOf(list, T, {showAll:true}) : '<div class="empty">אין עדיין משימות שנתיות, כמו ביטוח, טסט או יום הולדת.</div>';
  return h;
}
function viewOnce(T){
  const items = home.tasks.filter(t => kindOf(t) === "once").filter(inArea).map(t => ({t, i:taskInfo(t, T)}));
  const open = items.filter(x => x.i.status === "open");
  const dated = items.filter(x => ["late","today","soon","later"].indexOf(x.i.status) >= 0).sort(bySched);
  const done = items.filter(x => x.t.done);
  let h = '<div class="card"><h2>מזדמנות</h2><div class="muted">' + (open.length + dated.length) + ' פתוחות</div>' +
    '<form class="addrow" data-form="quick"><input id="t-new" data-f="t" type="text" autocomplete="off" enterkeyhint="done" placeholder="משימה מזדמנת, בלי תאריך" aria-label="משימה מזדמנת" value="' + esc(draft.t) + '"><button class="cta" type="submit">הוסף</button></form>' +
    '<div class="links"><button class="link" data-act="tk-new" data-kind="once">+ משימה מפורטת</button><button class="link" data-act="talk-open">דבר חופשי</button></div></div>';
  h += areaBar();
  h += sec("בלי תאריך (" + open.length + ")", rowsOf(open, T));
  h += sec("עם תאריך (" + dated.length + ")", rowsOf(dated, T, {showAll:true}));
  if (done.length) h += '<div class="label split"><span>הושלמו (' + done.length + ')</span><button class="link" data-act="tk-clear">נקה שבוצעו</button></div>' + rowsOf(done, T);
  if (!items.length) h += '<div class="empty">אין משימות מזדמנות. כתוב אחת למעלה והיא תופיע כאן.</div>';
  return h;
}
function viewAll(T){
  const items = home.tasks.filter(inArea).map(t => ({t, i:taskInfo(t, T)}));
  let h = '<div class="card head"><div><h2>כל המשימות</h2><div class="muted">' + items.length + ' משימות</div></div><button class="ghost" data-act="tk-new" data-kind="once">+ משימה</button></div>' + areaBar();
  KINDS.forEach(([k, l]) => {
    let g = items.filter(x => kindOf(x.t) === k);
    if (k === "once") g = g.filter(x => !x.t.done).concat(g.filter(x => x.t.done));
    if (!g.length) return;
    h += '<div class="label' + (k === "once" ? ' split' : '') + '"><span>' + l + ' (' + g.length + ')</span>' + (k === "once" && g.some(x => x.t.done) ? '<button class="link" data-act="tk-clear">נקה שבוצעו</button>' : '') + '</div>' + rowsOf(g, T, {showAll:true});
  });
  if (!items.length) h += '<div class="empty">אין משימות בנושא הזה.</div>';
  return h;
}
/* ---------- tasks: navigation to other days, weeks and months ---------- */
function occursOn(t, d){
  const k = kindOf(t);
  if (k === "once") return t.due === ymd(d);
  if (k === "daily") return true;
  if (k === "weekly") return t.wday != null && t.wday !== "" && d.getDay() === +t.wday;
  if (k === "monthly"){ const md = parseInt(t.mday, 10) || 0; return !!md && d.getDate() === Math.min(md, monthLen(d.getFullYear(), d.getMonth())); }
  return +t.ym === d.getMonth() + 1 && d.getDate() === Math.min(+t.yd, monthLen(d.getFullYear(), d.getMonth()));
}
function whenOf(t){
  const k = kindOf(t);
  if (k === "weekly") return (t.wday == null || t.wday === "") ? "מתישהו בשבוע" : "יום " + DAYF[+t.wday];
  if (k === "monthly"){ const md = parseInt(t.mday, 10) || 0; return !md ? "מתישהו בחודש" : (md >= 31 ? "סוף החודש" : "ב־" + md + " בחודש"); }
  return "";
}
function toggleDailyOn(t, ds){
  const h = t.hist || [], i = h.indexOf(ds);
  if (i >= 0){ h.splice(i, 1); if (t.last === ds) t.last = ""; }
  else { h.push(ds); h.sort(); if (!t.last || t.last < ds) t.last = ds; }
  t.hist = h.slice(-120);
}
/* a row for a task on a given date; only once-tasks and daily habits can be ticked off from here */
function arow(t, d, T, o){
  o = o || {};
  const k = kindOf(t), ds = ymd(d);
  let done = false, act = "", dis = false;
  if (k === "once"){ done = !!t.done; act = 'data-act="tk-toggle"'; }
  else if (k === "daily"){ done = (t.hist || []).indexOf(ds) >= 0 || (ds === ymd(T) && t.last === ds); if (d > T) dis = true; else act = 'data-act="tk-dday" data-date="' + ds + '"'; }
  else dis = true;
  const chk = dis ? '<div class="chk dis" aria-hidden="true"></div>' : '<button class="chk' + (done ? ' on' : '') + '" ' + act + ' data-id="' + t.id + '" aria-pressed="' + done + '" aria-label="סמן כבוצע: ' + esc(t.text) + '">' + (done ? '✓' : '') + '</button>';
  return '<div class="row' + (done ? ' done' : '') + '">' + chk + '<div class="main"><button class="nm" data-act="tk-edit" data-id="' + t.id + '">' + esc(t.text) + '</button>' +
    '<div class="meta"><span>' + KIND_L[k] + (o.showDate ? ' · ' + fmtDate(d) : '') + '</span><span>' + esc(areaOf(t)) + '</span></div></div></div>';
}
function rrow(t){
  return '<div class="row"><div class="chk dis" aria-hidden="true"></div><div class="main"><button class="nm" data-act="tk-edit" data-id="' + t.id + '">' + esc(t.text) + '</button>' +
    '<div class="meta"><span>' + KIND_L[kindOf(t)] + ' · ' + esc(whenOf(t)) + '</span><span>' + esc(areaOf(t)) + '</span></div></div></div>';
}
function weekHabits(ws, T){
  const ts = ymd(T), habits = home.tasks.filter(t => kindOf(t) === "daily");
  if (!habits.length) return "";
  let h = '<div class="label">הרגלים</div>';
  habits.forEach(t => {
    const hist = t.hist || []; let dots = "";
    for (let i = 0; i < 7; i++){
      const d = addDays(ws, i), s = ymd(d);
      dots += '<span class="wd' + (hist.indexOf(s) >= 0 ? ' on' : '') + (s === ts ? ' today' : '') + (d > T ? ' fut' : '') + '">' + DAYN[i] + '</span>';
    }
    h += '<div class="row"><div class="main"><div class="nm">' + esc(t.text) + '</div><div class="meta"><span>' + esc(areaOf(t)) + '</span></div></div><div class="wk7">' + dots + '</div></div>';
  });
  return h;
}
function navRow(label, sub){
  return '<div class="daybar"><button class="ghost" data-act="tnav" data-d="-1" aria-label="הקודם">→ הקודם</button><div class="mid"><div class="num sm">' + label + '</div><small>' + sub + '</small></div><button class="ghost" data-act="tnav" data-d="1" aria-label="הבא">הבא ←</button></div>';
}
const resetBtn = (txt) => '<button class="link" data-act="tnav-reset">' + txt + '</button>';
function dayNav(T, d){
  const dd = diffDays(T, d), full = d.toLocaleDateString("he-IL", {weekday:"long", day:"numeric", month:"long"});
  const lab = dd === 0 ? "היום" : dd === 1 ? "מחר" : dd === -1 ? "אתמול" : full;
  const sub = Math.abs(dd) <= 1 ? full : (dd > 0 ? "בעוד " + dd + " ימים" : "לפני " + (-dd) + " ימים");
  return '<div class="card">' + navRow(lab, sub) + '<div class="addrow"><input id="d-jump" type="date" aria-label="קפוץ לתאריך" value="' + ymd(d) + '">' + (dd !== 0 ? '<button class="ghost" data-act="tnav-reset">היום</button>' : '') + '</div></div>';
}
function weekNav(T){
  const ws = addDays(weekStart(T), 7 * wOff), range = fmtDate(ws) + " – " + fmtDate(addDays(ws, 6));
  const lab = wOff === 0 ? "השבוע" : wOff === 1 ? "השבוע הבא" : wOff === -1 ? "השבוע שעבר" : range;
  const sub = (wOff >= -1 && wOff <= 1) ? range : (wOff > 0 ? "בעוד " + wOff + " שבועות" : "לפני " + (-wOff) + " שבועות");
  return '<div class="card">' + navRow(lab, sub) + (wOff !== 0 ? resetBtn("חזרה לשבוע הנוכחי") : "") + '</div>';
}
function monthNav(T){
  const ms = new Date(T.getFullYear(), T.getMonth() + mOff, 1);
  const lab = ms.toLocaleDateString("he-IL", {month:"long", year:"numeric"});
  const sub = mOff === 0 ? "החודש הנוכחי" : mOff === 1 ? "החודש הבא" : mOff === -1 ? "החודש שעבר" : (mOff > 0 ? "בעוד " + mOff + " חודשים" : "לפני " + (-mOff) + " חודשים");
  return '<div class="card">' + navRow(lab, sub) + (mOff !== 0 ? resetBtn("חזרה לחודש הנוכחי") : "") + '</div>';
}
function viewDay(T, d){
  const ds = ymd(d), items = home.tasks.filter(t => occursOn(t, d));
  const habits = items.filter(t => kindOf(t) === "daily"), rest = items.filter(t => kindOf(t) !== "daily");
  let h = '<div class="card head"><div><h2>' + (d.getDay() >= 5 ? 'יום מנוחה' : 'יום עבודה') + '</h2><div class="muted">' + items.length + ' משימות מתוכננות</div></div>' +
    '<button class="ghost" data-act="tk-new" data-kind="once" data-due="' + ds + '">+ משימה ליום הזה</button></div>';
  h += sec("מתוכנן ליום הזה", rest.map(t => arow(t, d, T)).join(""));
  h += sec("הרגלים יומיים", habits.map(t => arow(t, d, T)).join(""));
  if (!items.length) h += '<div class="empty">אין משימות מתוכננות ליום הזה.</div>';
  if (rest.some(t => kindOf(t) !== "once")) h += '<div class="muted" style="padding:0 4px;font-size:13px">משימות שבועיות, חודשיות ושנתיות מסומנות כבוצעו רק מהמסך של היום.</div>';
  return h;
}
function viewWeekOther(T){
  const ws = addDays(weekStart(T), 7 * wOff);
  const weeklies = home.tasks.filter(t => kindOf(t) === "weekly").sort((a, b) => (a.wday == null || a.wday === "" ? 9 : +a.wday) - (b.wday == null || b.wday === "" ? 9 : +b.wday));
  let h = '<div class="label">משימות שבועיות</div>' + (weeklies.length ? weeklies.map(rrow).join("") : '<div class="empty">אין משימות שבועיות.</div>');
  h += weekHabits(ws, T);
  for (let i = 0; i < 7; i++){
    const d = addDays(ws, i), day = home.tasks.filter(t => ["once","monthly","yearly"].indexOf(kindOf(t)) >= 0 && occursOn(t, d));
    if (!day.length) continue;
    h += '<div class="label">יום ' + DAYF[i] + ' · ' + d.getDate() + (i >= 5 ? ' · מנוחה' : '') + '</div>' + day.map(t => arow(t, d, T)).join("");
  }
  h += '<button class="cta alt" data-act="tk-new" data-kind="once" data-due="' + ymd(ws) + '">+ משימה לשבוע הזה</button>';
  return h;
}
function viewMonthOther(T){
  const ms = new Date(T.getFullYear(), T.getMonth() + mOff, 1), n = monthLen(ms.getFullYear(), ms.getMonth());
  const monthly = home.tasks.filter(t => kindOf(t) === "monthly").sort((a, b) => (parseInt(a.mday, 10) || 99) - (parseInt(b.mday, 10) || 99));
  let h = '<div class="label">חודשיות</div>' + (monthly.length ? monthly.map(rrow).join("") : '<div class="empty">אין משימות חודשיות.</div>');
  let dated = "";
  for (let i = 1; i <= n; i++){
    const d = new Date(ms.getFullYear(), ms.getMonth(), i);
    home.tasks.forEach(t => { if (["once","yearly"].indexOf(kindOf(t)) >= 0 && occursOn(t, d)) dated += arow(t, d, T, {showDate:true}); });
  }
  h += sec("מזדמנות ושנתיות עם תאריך", dated);
  h += '<button class="cta alt" data-act="tk-new" data-kind="once" data-due="' + ymd(ms) + '">+ משימה לחודש הזה</button>';
  return h;
}
function renderTasks(){
  const T = todayDate();
  let h = (tform ? taskFormHtml() : "") + (talk ? talkHtml() : "");
  if (taskTab === "today"){
    const d = dSel ? pdate(dSel) : T;
    h += dayNav(T, d) + (ymd(d) === ymd(T) ? viewToday(T) : viewDay(T, d));
  } else if (taskTab === "plan") h += viewPlan(T);
  else if (taskTab === "week") h += weekNav(T) + (wOff === 0 ? viewWeek(T) : viewWeekOther(T));
  else if (taskTab === "month") h += monthNav(T) + (mOff === 0 ? viewMonth(T) : viewMonthOther(T));
  else if (taskTab === "year") h += viewYear(T);
  else if (taskTab === "once") h += viewOnce(T);
  else h += viewAll(T);
  setTasksView(h);
}

/* ---------- tasks: form ---------- */
function newForm(kind){ return {id:null, text:"", kind:kind || "once", due:"", wday:"", mday:"", eom:false, ydate:"", lead:"14", area:"", dur:"", steps:"", at:"", confirmDel:false}; }
function formFromTask(t){
  const k = kindOf(t), md = parseInt(t.mday, 10) || 0;
  return {id:t.id, text:t.text, kind:k, due:t.due || "", wday:(t.wday == null ? "" : String(t.wday)), mday:(md && md < 31 ? String(md) : ""), eom:md >= 31,
    ydate:(k === "yearly" && t.ym ? new Date().getFullYear() + "-" + pad2(t.ym) + "-" + pad2(t.yd) : ""), lead:String(t.lead == null ? 14 : t.lead), area:t.area || "", dur:t.dur ? String(t.dur) : "", steps:(t.steps || []).map(s => s.t + ", " + s.m + ", " + s.w).join("\n"), at:t.at || "", confirmDel:false};
}
function gfld(k, label, val, o){
  o = o || {};
  return '<div class="fld' + (o.full ? ' full' : '') + '"><label for="g-' + k + '">' + label + '</label><input id="g-' + k + '" data-f="g.' + k + '" type="' + (o.type || "text") + '"' + (o.num ? ' inputmode="numeric" pattern="[0-9]*"' : '') + (o.list ? ' list="' + o.list + '"' : '') + ' autocomplete="off" value="' + esc(val) + '"></div>';
}
const gchip = (act, attr, label, on) => '<button type="button" class="catchip" data-act="' + act + '" ' + attr + (on ? ' aria-current="true"' : '') + '>' + label + '</button>';
function taskFormHtml(){
  const f = tform, k = f.kind;
  const areas = [...new Set(DEF_AREAS.concat(home.tasks.map(areaOf)))];
  let h = '<form class="card form" data-form="tform"><h2 class="full">' + (f.id ? 'עריכת משימה' : f.prop != null ? 'עריכת הצעה' : 'משימה חדשה') + '</h2>' + gfld("text", "מה צריך לעשות", f.text, {full:true});
  h += '<div class="fld full"><label>סוג</label><div class="kinds">' + KINDS.map(([v, l]) => gchip("g-kind", 'data-k="' + v + '"', l, k === v)).join("") + '</div></div>';
  if (k === "once") h += gfld("due", "תאריך יעד (לא חובה)", f.due, {type:"date", full:true});
  if (k === "weekly"){
    h += '<div class="fld full"><label>באיזה יום</label><div class="kinds">' + gchip("g-wday", 'data-w=""', "מתישהו בשבוע", f.wday === "") +
      DAYN.map((n, i) => gchip("g-wday", 'data-w="' + i + '"', "יום " + n, f.wday === String(i))).join("") + '</div></div>';
  }
  if (k === "monthly"){
    h += gfld("mday", "יום בחודש (ריק = מתישהו בחודש)", f.mday, {num:true}) +
      '<div class="fld"><label>או</label><div class="kinds">' + gchip("g-eom", "", "סוף החודש", f.eom) + '</div></div>';
  }
  if (k === "yearly"){
    h += gfld("ydate", "התאריך בשנה", f.ydate, {type:"date", full:true}) + gfld("lead", "להציג כמה ימים לפני", f.lead, {num:true}) +
      '<div class="fld"><label>מהיר</label><div class="kinds">' + ["14", "21", "30"].map(v => gchip("g-lead", 'data-v="' + v + '"', v, f.lead === v)).join("") + '</div></div>';
  }
  h += gfld("dur", "משך בדקות, לשיבוץ בלוז (לא חובה)", f.dur, {full:true, num:true}) +
    '<div class="fld full"><label for="g-steps">שלבים עם המתנה (לא חובה). שורה לכל שלב: שם, דקות, המתנה אחריו בדקות</label><textarea id="g-steps" data-f="g.steps" rows="3" style="min-height:84px" placeholder="להפעיל כביסה, 5, 60&#10;לתלות כביסה, 10, 0">' + esc(f.steps) + '</textarea></div>';
  h += gfld("area", "נושא", f.area, {full:true, list:"areas"}) + '<datalist id="areas">' + areas.map(a => '<option value="' + esc(a) + '">').join("") + '</datalist>';
  h += '<div class="btns"><button class="cta" type="submit">שמור</button><button class="cta alt" type="button" data-act="g-cancel">ביטול</button>' +
    (f.id ? '<button class="cta bad" type="button" data-act="g-del">' + (f.confirmDel ? 'בטוח? לחץ שוב למחיקה' : 'מחק') + '</button>' : '') + '</div></form>';
  return h;
}
function saveTask(){
  const f = tform; if (!f) return;
  const text = String(f.text || "").trim();
  if (!text){ toast("צריך לכתוב מה לעשות"); return; }
  const rec = {text, kind:f.kind, area:String(f.area || "").trim() || "אחר"};
  const du = parseInt(f.dur, 10);
  const sts = String(f.steps || "").split("\n").map(l => l.split(/[,،]/).map(x => x.trim())).filter(a => a[0]).map(a => ({t:a[0], m:Math.max(1, parseInt(a[1], 10) || 5), w:Math.max(0, parseInt(a[2], 10) || 0)})).slice(0, 6);
  rec.steps = sts.length ? sts : null;
  rec.dur = du > 0 ? Math.min(480, du) : (sts.length ? sts.reduce((a, s) => a + s.m, 0) : null);
  if (f.at) rec.at = f.at;
  if (f.kind === "once") rec.due = f.due || null;
  if (f.kind === "weekly") rec.wday = f.wday === "" ? null : +f.wday;
  if (f.kind === "monthly"){ const n = parseInt(f.mday, 10); rec.mday = f.eom ? 31 : (n >= 1 && n <= 31 ? n : 0); }
  if (f.kind === "yearly"){
    if (!f.ydate){ toast("צריך לבחור תאריך בשנה"); return; }
    const p = pdate(f.ydate); rec.ym = p.getMonth() + 1; rec.yd = p.getDate();
    const l = parseInt(f.lead, 10); rec.lead = isNaN(l) ? 14 : Math.max(0, l);
  }
  if (f.prop != null && talk && talk.props){ talk.props[f.prop] = Object.assign({}, rec, {on:true}); tform = null; render(); return; }
  homeMut(() => {
    if (f.id){ const t = home.tasks.find(x => x.id === f.id); if (t) Object.assign(t, rec); }
    else home.tasks.unshift(Object.assign({id:uid(), done:false, last:"", hist:[]}, rec));
    tform = null;
  });
}
function addQuick(){
  const el = $("t-new"), t = (el ? el.value : draft.t).trim();
  if (!t) return;
  draft.t = "";
  const due = taskTab === "today" ? ymd(todayDate()) : null;
  homeMut(() => home.tasks.unshift({id:uid(), text:t, kind:"once", due, area:"אחר", done:false, last:"", hist:[]}));
  refocus("t-new");
}

/* ---------- tasks: free talk (Claude splits dictated text into tasks) ---------- */
const ERR_COPY = {
  not_granted:"לא אושר שימוש ב־Claude בדף הזה. אפשר לאשר מתפריט ההרשאות של הדף.",
  rate_limited:"יותר מדי בקשות. נסה שוב בעוד רגע.",
  session_expired:"צריך להתחבר מחדש ל־Claude.",
  sampling_disabled:"פירוק אוטומטי לא זמין בחשבון הזה.",
  capability_disabled:"פירוק אוטומטי לא זמין כאן.",
  invalid_json:"לא הצלחתי להבין מהטקסט. נסה לנסח אחרת.",
  empty_completion:"לא הצלחתי להבין מהטקסט. נסה לנסח אחרת.",
  refused:"לא הצלחתי להבין מהטקסט. נסה לנסח אחרת."
};
function buildPrompt(text){
  const T = todayDate();
  const areas = [...new Set(DEF_AREAS.concat(home.tasks.map(areaOf)))].join(", ");
  const existing = home.tasks.map(t => t.text).slice(0, 80).join(" | ");
  return "אתה עוזר לארגון משימות בעברית. המשתמש הכתיב או כתב טקסט חופשי. פרק אותו למשימות נפרדות.\n\n" +
    "היום: יום " + DAYF[T.getDay()] + ", " + ymd(T) + ". השבוע מתחיל ביום ראשון (wday: 0=ראשון, 1=שני, 2=שלישי, 3=רביעי, 4=חמישי, 5=שישי, 6=שבת). ראשון עד חמישי ימי עבודה, שישי ושבת ימי מנוחה.\n" +
    "נושאים קיימים: " + areas + ". השתמש בנושא קיים כשהוא מתאים, אחרת \"אחר\", ורק אם ברור שחסר נושא, כתוב נושא חדש בן מילה או שתיים.\n" +
    "משימות שכבר קיימות (אל תוסיף כפילויות): " + (existing || "אין") + "\n\n" +
    "סוגי משימות (kind):\n" +
    "- once: חד פעמית. due הוא תאריך מדויק בפורמט YYYY-MM-DD אם נאמר או משתמע (\"מחר\", \"ביום שלישי הבא\", \"עד סוף החודש\" הוא היום האחרון בחודש), אחרת null.\n" +
    "- daily: כל יום.\n" +
    "- weekly: כל שבוע. wday הוא 0 עד 6 אם נאמר יום, אחרת null.\n" +
    "- monthly: כל חודש. mday הוא 1 עד 30 אם נאמר יום בחודש, 31 אם \"סוף החודש\", 0 אם לא נאמר יום.\n" +
    "- yearly: פעם בשנה. date הוא \"MM-DD\". lead הוא כמה ימים מראש להזכיר: 14 כברירת מחדל, 21 להכנה ארוכה כמו חידוש ביטוח או טסט.\n\n" +
    "- wish: פריט לרכישה שהמשתמש רוצה לחפש או לקנות בהמשך, בדרך כלל ריהוט או חפצים לבית (ארון, שולחן, שידה, סל כביסה, ספה, מוצר לבית). הוא לא משימה. text הוא שם הפריט בלבד, בלי הפועל (\"ארון נעליים\"). cat הוא אחד מ: בית, ריהוט, כביסה, אלקטרוניקה, אחר. note הוא שם החנות או המקום אם נאמר. price הוא מחיר אם נאמר, אחרת null. אם נאמר ללכת לחנות להסתכל אם יש פריטים, אל תיצור משימה על ההליכה עצמה, אלא פריט wish לכל פריט עם החנות ב־note. מצרכי סופרמרקט רגילים (חלב, ביצים) אינם wish אלא משימות.\n\n" +
    "כללים: text קצר, בעברית, בלשון שם פועל (לקבוע, לחדש, לשלם, לקנות). משפט עם כמה פעולות הופך לכמה משימות. אל תמציא משימות שלא נאמרו. כשאי אפשר לדעת את התדירות, בחר once בלי תאריך. התעלם ממילות מילוי.\n\n" +
    "לוז: לכל משימה (לא wish ולא event) הוסף dur, הערכת משך בדקות בין 5 ל־240 (כביסה 10, שיחת טלפון 15, תור 60). אם יש בה המתנה באמצע (כביסה, תנור, ייבוש, צביעה) הוסף steps: מערך שלבים כמו [{\"t\":\"להפעיל כביסה\",\"m\":5,\"w\":60},{\"t\":\"לתלות כביסה\",\"m\":10,\"w\":0}] כש־m הן דקות העבודה בשלב ו־w דקות ההמתנה אחריו. בלי המתנה: steps ריק. אם נאמרה שעה מדויקת (\"ב־4\" אחה״צ היא 16:00) הוסף at בפורמט HH:MM, אחרת null.\n" +
    "event: זמן קבוע שבו המשתמש תפוס (עבודה, חוג, פגישה), זה לא משימה. צורה: {\"text\":\"עבודה\",\"kind\":\"event\",\"date\":null,\"days\":[0,1,2,3,4],\"start\":\"08:00\",\"end\":\"16:00\"}. date בפורמט YYYY-MM-DD לאירוע חד פעמי, days (0=ראשון) לאירוע חוזר. תחביבים (טיפוס, קריאה, לגו) הם משימות weekly עם area \"תחביב\" ו־dur לפי מה שנאמר.\n\n" +
    "החזר רק מערך JSON, בלי טקסט נוסף. כל איבר בצורה:\n" +
    "{\"text\":\"לחדש ביטוח רכב\",\"kind\":\"yearly\",\"due\":null,\"wday\":null,\"mday\":0,\"date\":\"12-03\",\"lead\":21,\"area\":\"רכב\"}\n" +
    "ולפריט wish: {\"text\":\"שידה לסלון\",\"kind\":\"wish\",\"cat\":\"ריהוט\",\"note\":\"רמי לוי סטוק כפר סבא\",\"price\":null}\n" +
    "שדות שלא רלוונטיים לסוג המשימה: due null, wday null, mday 0, date null, lead 14.\n\n" +
    "הטקסט של המשתמש:\n\"\"\"\n" + text.slice(0, 6000) + "\n\"\"\"";
}
function parseProps(arr){
  if (!Array.isArray(arr)) return [];
  const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && !isNaN(pdate(s).getTime());
  const out = [];
  arr.forEach(o => {
    if (!o || typeof o !== "object") return;
    const text = String(o.text || "").trim(); if (!text) return;
    if (o.kind === "wish"){
      const pr = parseFloat(String(o.price == null ? "" : o.price).replace(/[^\d.]/g, ""));
      out.push({text:text.slice(0, 120), kind:"wish", cat:["בית", "ריהוט", "כביסה", "אלקטרוניקה", "אחר"].indexOf(o.cat) >= 0 ? o.cat : "אחר", note:String(o.note || "").trim().slice(0, 80), price:pr > 0 ? String(pr) : "", on:true});
      return;
    }
    if (o.kind === "event"){
      const s = hm(o.start), en = hm(o.end), dt = validDate(o.date) ? o.date : null;
      const days = Array.isArray(o.days) ? o.days.map(Number).filter(x => x >= 0 && x <= 6) : [];
      if (s == null || en == null || en <= s || (!dt && !days.length)) return;
      out.push({text:text.slice(0, 100), kind:"event", date:dt, days:dt ? null : [...new Set(days)], start:tm(s), end:tm(en), area:"לוז", on:true});
      return;
    }
    const kind = KINDS.some(k => k[0] === o.kind) ? o.kind : "once";
    const p = {text:text.slice(0, 200), kind, area:String(o.area || "").trim().slice(0, 30) || "אחר", on:true};
    const du = parseInt(o.dur, 10); if (du >= 5 && du <= 480) p.dur = du;
    if (Array.isArray(o.steps)){
      const ss = o.steps.map(s => ({t:String(s && s.t || "").trim().slice(0, 60), m:Math.max(1, Math.min(240, parseInt(s && s.m, 10) || 5)), w:Math.max(0, Math.min(600, parseInt(s && s.w, 10) || 0))})).filter(s => s.t).slice(0, 6);
      if (ss.length > 1){ p.steps = ss; p.dur = ss.reduce((a, s) => a + s.m, 0); }
    }
    if (hm(o.at) != null) p.at = tm(hm(o.at));
    if (kind === "once") p.due = validDate(o.due) ? o.due : null;
    if (kind === "weekly"){ const w = parseInt(o.wday, 10); p.wday = (w >= 0 && w <= 6) ? w : null; }
    if (kind === "monthly"){ const m = parseInt(o.mday, 10); p.mday = (m >= 1 && m <= 31) ? m : 0; }
    if (kind === "yearly"){
      const m = /^(\d{2})-(\d{2})$/.exec(String(o.date || "")), mo = m ? +m[1] : 0, dy = m ? +m[2] : 0;
      if (mo >= 1 && mo <= 12 && dy >= 1 && dy <= 31){ p.ym = mo; p.yd = dy; } else { p.needs = true; p.on = false; }
      const l = parseInt(o.lead, 10); p.lead = isNaN(l) ? 14 : Math.max(0, Math.min(120, l));
    }
    out.push(p);
  });
  return out.slice(0, 30);
}
function propWhen(p){
  const k = p.kind;
  if (k === "event") return (p.date ? fmtDate(pdate(p.date)) : "ימים " + p.days.map(i => DAYN[i]).join(", ")) + " · " + p.start + "–" + p.end;
  if (k === "once") return p.due ? fmtDate(pdate(p.due)) : "בלי תאריך";
  if (k === "daily") return "כל יום";
  if (k === "yearly") return (p.ym ? fmtDate(new Date(2001, p.ym - 1, p.yd)) + " · " : "") + (p.lead == null ? 14 : p.lead) + " ימים מראש";
  return whenOf(p);
}
function talkHtml(){
  const t = talk;
  let h = '<div class="card"><div class="head"><h2>דבר חופשי</h2><button class="ghost" data-act="talk-close">סגור</button></div>' +
    '<p class="muted" style="margin:6px 0 10px">דבר או כתוב מה יש לך השבוע: משימות, זמנים קבועים (עבודה, חוגים), תחביבים. Claude מפרק, מעריך משכים ומשבץ בלוז, ואתה מאשר לפני שזה נכנס.</p>' +
    '<textarea id="talk-text" data-f="tk" rows="5" aria-label="טקסט חופשי" placeholder="למשל: לחדש ביטוח רכב בדצמבר, לקבוע תור לרופא שיניים ביום שלישי, ובכל סוף חודש לשלם ארנונה"' + (t.busy ? ' disabled' : '') + '>' + esc(t.text) + '</textarea>';
  h += t.busy ? '<div class="muted" style="margin:10px 0 8px">Claude מפרק את הטקסט…</div><button class="cta alt" data-act="talk-stop">עצור</button>'
              : (dict ? '<button class="cta mic' + (dictState === "listening" ? ' rec' : '') + '" data-act="talk-mic">' + (dictState === "listening" ? 'עצור הקלטה' : 'הקלט') + '</button><div class="partial" id="dict-partial">' + esc(t.partial || "") + '</div>' : '') + '<button class="cta" style="margin-top:12px" data-act="talk-run">פרק ושבץ</button>';
  if (t.err) h += '<div class="err">' + esc(t.err) + '</div>';
  h += '</div>';
  if (t.props){
    const n = t.props.filter(p => p.on && !p.needs).length;
    if (!t.props.length) h += '<div class="empty">לא מצאתי משימות בטקסט.</div>';
    else {
      h += '<div class="label">הצעות (' + t.props.length + ')</div>';
      t.props.forEach((p, i) => {
        h += '<div class="row' + (p.on ? '' : ' off') + '"><button class="chk' + (p.on ? ' on' : '') + '" data-act="pr-toggle" data-i="' + i + '" aria-pressed="' + !!p.on + '" aria-label="כלול">' + (p.on ? '✓' : '') + '</button>' +
          '<div class="main">' + ((p.kind === "wish" || p.kind === "event") ? '<div class="nm">' + esc(p.text) + '</div>' : '<button class="nm" data-act="pr-edit" data-i="' + i + '">' + esc(p.text) + '</button>') + '<div class="meta">' + (p.needs ? '<span class="pill out">חסר תאריך</span>' : '') +
          (p.kind === "wish" ? '<span class="pill">למשאלות</span><span>' + esc(p.cat) + '</span>' + (p.note ? '<span>' + esc(p.note) + '</span>' : '') : (p.dur ? '<span class="pill">' + fdur(p.dur) + '</span>' : '') + (p.steps ? '<span class="pill">' + p.steps.length + ' שלבים</span>' : '') + '<span>' + (KIND_L[p.kind] || "אירוע") + ' · ' + esc(propWhen(p)) + '</span><span>' + esc(p.area || "אחר") + '</span>') + '</div></div>' +
          '<button class="icon" data-act="pr-del" data-i="' + i + '" aria-label="הסר הצעה">×</button></div>';
      });
      const nw = t.props.filter(p => p.on && !p.needs && p.kind === "wish").length, nt = n - nw;
      h += '<button class="cta" data-act="pr-add"' + (n ? '' : ' disabled') + '>' + (n ? 'הוסף ' + [nt ? nt + ' משימות' : '', nw ? nw + ' למשאלות' : ''].filter(Boolean).join(' ו־') : 'אין מה להוסיף') + '</button>';
    }
  }
  return h;
}
async function runTalk(){
  const my = talk; if (!my || my.busy) return;
  const el = $("talk-text"); my.text = (el ? el.value : my.text).trim();
  if (!my.text){ toast("כתוב או הקלט משהו קודם"); return; }
  my.busy = true; my.err = ""; my.props = null; my.ctl = new AbortController(); render();
  try {
    const cl = window.claude, sample = cl && cl.use ? await cl.use("sample") : null;
    if (!sample) throw {code:"capability_disabled"};
    const arr = await sample.json(buildPrompt(my.text), {signal:my.ctl.signal, cache:false});
    my.props = parseProps(arr);
  } catch (e){
    const c = e && e.code;
    if (c !== "cancelled") my.err = ERR_COPY[c] || "משהו השתבש. נסה שוב.";
  }
  my.busy = false; my.ctl = null;
  if (talk === my) render();
}

/* ---------- tasks: events ---------- */
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  const task = () => home.tasks.find(t => t.id === id);
  if (act === "ttab"){ taskTab = b.dataset.tab; tform = null; window.scrollTo(0, 0); render(); return; }
  if (act === "tarea"){
    taskArea = b.dataset.cat; render();
    const a = document.querySelector('#catbar .catchip[aria-current="true"]');
    if (a && a.scrollIntoView) a.scrollIntoView({inline:"center", block:"nearest"});
    return;
  }
  if (act === "tk-toggle"){ homeMut(() => { const t = task(); if (t) toggleTask(t); }); return; }
  if (act === "tk-edit"){ const t = task(); if (t){ tform = formFromTask(t); render(); window.scrollTo(0, 0); } return; }
  if (act === "tnav"){
    const n = +b.dataset.d, T = todayDate();
    if (taskTab === "today"){ const nd = addDays(dSel ? pdate(dSel) : T, n); dSel = ymd(nd) === ymd(T) ? "" : ymd(nd); }
    else if (taskTab === "week") wOff += n; else if (taskTab === "month") mOff += n;
    tform = null; render(); return;
  }
  if (act === "tnav-reset"){ if (taskTab === "today") dSel = ""; else if (taskTab === "week") wOff = 0; else if (taskTab === "month") mOff = 0; render(); return; }
  if (act === "tk-dday"){ homeMut(() => { const t = task(); if (t) toggleDailyOn(t, b.dataset.date); }); return; }
  if (act === "tk-new"){ tform = newForm(b.dataset.kind); if (b.dataset.due) tform.due = b.dataset.due; if (taskArea !== "all") tform.area = taskArea; render(); window.scrollTo(0, 0); refocus("g-text"); return; }
  if (act === "tk-clear"){ homeMut(() => { home.tasks = home.tasks.filter(t => !(kindOf(t) === "once" && t.done)); }); return; }
  if (act === "talk-open"){ talk = talk || {text:"", busy:false, err:"", props:null, ctl:null}; render(); refocus("talk-text"); return; }
  if (act === "talk-close"){ if (talk && talk.ctl) talk.ctl.abort(); talk = null; render(); return; }
  if (act === "talk-stop"){ if (talk && talk.ctl) talk.ctl.abort(); return; }
  if (act === "talk-run"){ runTalk(); return; }
  if (act.indexOf("pr-") === 0 && talk && talk.props){
    const i = +b.dataset.i, p = talk.props[i];
    if (act === "pr-toggle" && p){ if (p.needs){ toast("צריך להוסיף תאריך. לחץ על שם ההצעה כדי לערוך"); return; } p.on = !p.on; render(); return; }
    if (act === "pr-del"){ talk.props.splice(i, 1); render(); return; }
    if (act === "pr-edit" && p){ const { on, needs, ...rest } = p; tform = formFromTask(Object.assign({id:null}, rest)); tform.prop = i; render(); window.scrollTo(0, 0); return; }
    if (act === "pr-add"){
      const chosen = talk.props.filter(x => x.on && !x.needs);
      if (!chosen.length) return;
      const wishes = chosen.filter(x => x.kind === "wish"), evs = chosen.filter(x => x.kind === "event"), tasks = chosen.filter(x => x.kind !== "wish" && x.kind !== "event");
      homeMut(() => {
        const made = tasks.map(x => { const { on, needs, ...rec } = x; const t = Object.assign({id:uid(), done:false, last:"", hist:[]}, rec); home.tasks.unshift(t); return t; });
        afterAdd(made, evs);
        const W = rcEnsure().wish;
        wishes.forEach(x => { if (!W.some(w => !w.bought && w.name === x.text)) W.push({id:uid(), name:x.text, cat:x.cat, price:x.price, note:x.note, pri:"s", bought:null}); });
        talk = null;
      });
      toast("נוספו " + [tasks.length ? tasks.length + " משימות" : "", evs.length ? evs.length + " אירועים" : "", wishes.length ? wishes.length + " למשאלות" : ""].filter(Boolean).join(" ו־"));
      return;
    }
    return;
  }
  if (!tform) return;
  if (act === "g-kind"){ tform.kind = b.dataset.k; render(); return; }
  if (act === "g-wday"){ tform.wday = b.dataset.w; render(); return; }
  if (act === "g-eom"){ tform.eom = !tform.eom; render(); return; }
  if (act === "g-lead"){ tform.lead = b.dataset.v; render(); return; }
  if (act === "g-cancel"){ tform = null; render(); return; }
  if (act === "g-del"){
    if (!tform.confirmDel){ tform.confirmDel = true; render(); return; }
    const tid = tform.id;
    homeMut(() => { home.tasks = home.tasks.filter(t => t.id !== tid); tform = null; });
    return;
  }
});
document.addEventListener("input", ev => {
  if (ev.target && ev.target.dataset && ev.target.dataset.f === "tk" && talk) talk.text = ev.target.value;
  if (ev.target && ev.target.id === "d-jump" && ev.target.value){ dSel = ev.target.value === ymd(todayDate()) ? "" : ev.target.value; render(); }
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
