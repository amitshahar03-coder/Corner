/* ====== בנק משימות ופעילויות לפי קטגוריות ====== */
const CAT_EXTRA = [["עבודה","#64748b",0],["קניות","#eab308",0],["רכב","#0ea5e9",0],["סידורים","#f97316",0]];
Object.assign(AREA2CAT, {"בירוקרטיה":"סידורים"});
const CAT_KW = [
  ["קניות", /לקנות|קניות|סופר|להזמין|מותרות/],
  ["ספורט", /ריצ|אימון|כושר|שחי|אופני|הליכה|יוגה|מתח|פילאטיס/],
  ["תחביב", /טיפוס|קיר|גיטר|צילום|ציור|נגינ|תחביב/],
  ["לימוד", /ללמוד|לימוד|קורס|לקרוא|קריאה|ספר |מבחן|הרצא|אנגלית|תרגול/],
  ["רכב", /רכב|טסט|דלק|לתדלק|מוסך|צמיג|שטיפת אוטו/],
  ["כסף", /לשלם|תשלום|חשבון|בנק|תקציב|דוח|חוב|להעביר כסף|השקע/],
  ["בריאות", /רופא|שיניים|תרופ|קריאטין|ויטמין|בדיק|טיפול|קופת חולים/],
  ["משפחה", /אמא|אבא|סבתא|סבא|אחי|אחות|יום הולדת|ליבי|משפחה/],
  ["סידורים", /טופס|ביטוח לאומי|עירי|דרכון|תעודת|חידוש|מסמך|דואר/],
  ["בית", /כביס|ניקיון|לנקות|לסדר|כלים|שואב|ארון|לתקן|נורה|השקיה|צמחים|לבשל/],
  ["עבודה", /עבודה|מייל|פגישה|תחקיר|הסמכה|משמרת/]
];
let aBankOpen = "", aBankPick = "", aBankAdd = "";
function catsReady(){
  const a = AS();
  if (!a.catsV){ CAT_EXTRA.forEach(([n, c, g]) => { if (!a.cats.some(x => x.n === n)) a.cats.push({n, c, g}); }); a.catsV = 2; }
  return a.cats;
}
function kwCat(text){ for (const [c, re] of CAT_KW) if (re.test(text || "")) return c; return ""; }
catOfTask = function(t){
  if (!t) return "אחר";
  if (t.cat && AS().cats.some(c => c.n === t.cat)) return t.cat;
  const a = AREA2CAT[t.area] || t.area;
  if (a && a !== "אחר" && AS().cats.some(c => c.n === a)) return a;
  return kwCat(t.text) || "אחר";
};
function workGaps(ds){
  const iv = home.plan.filter(b => b.d === ds && b.st !== "cancel").map(b => [b.s, b.s + b.m]).sort((a, b) => a[0] - b[0]), out = [];
  workOn(ds).forEach(w => { let cur = w[0]; iv.forEach(([a, b]) => { if (b <= cur || a >= w[1]) return; if (a > cur) out.push([cur, a]); cur = Math.max(cur, b); }); if (cur < w[1]) out.push([cur, w[1]]); });
  return out;
}
function gapsFor(ds, cat){ return cat === "עבודה" ? workGaps(ds) : gapsOn(ds); }
function taskSlot(t, fromDs){
  const T = todayDate(), ts = ymd(T), dur = Math.max(5, +t.dur || 30), inf = taskInfo(t, T), due = inf.sched ? ymd(inf.sched) : "";
  let best = null;
  for (let k = 0; k < 10; k++){
    const ds = ymd(addDays(pdate(fromDs < ts ? ts : fromDs), k)), floor = ds === ts ? Math.ceil((nowMin() + 10) / 5) * 5 : 0;
    const g = gapsFor(ds, catOfTask(t)).map(x => [Math.max(x[0], floor), x[1]]).find(x => x[1] - x[0] >= dur);
    if (!g) continue;
    const s = Math.ceil(g[0] / 5) * 5; if (s + dur > g[1]) continue;
    const sc = -k + (due && ds <= due ? 20 : 0) + (due && ds > due ? -15 : 0);
    if (!best || sc > best.sc) best = {ds, s, sc};
    if (due && ds >= due) break;
  }
  return best;
}
function daySlot(ds, dur, cat){
  const ts = ymd(todayDate()); if (ds < ts) return null;
  const floor = ds === ts ? Math.ceil((nowMin() + 10) / 5) * 5 : 0;
  const g = gapsFor(ds, cat).map(x => [Math.max(x[0], floor), x[1]]).find(x => x[1] - x[0] >= dur);
  return g ? Math.ceil(g[0] / 5) * 5 : null;
}
function bankItems(cat, T){
  const items = [];
  bankTasks(T).forEach(t => { if (catOfTask(t) === cat) items.push({k:"task", t}); });
  home.tasks.filter(t => kindOf(t) === "daily" && modeOf(t) !== "list" && catOfTask(t) === cat && !taskDone(t, taskInfo(t, T), T)).forEach(t => items.push({k:"daily", t}));
  if (cat === "ספורט") strBankItems().forEach(x => items.push(x));
  AS().acts.forEach((x, i) => { const cl = /טיפוס/.test(x.n); if (cl ? cat === "ספורט" : x.cat === cat) items.push({k:"act", x, i}); });
  if (cat === "ספורט"){ const wk = Math.min(Math.max(1, RUN().wk), 12); RUN_PLAN[wk - 1].forEach((s, i) => { if (!s[3] && !sessBlock(sessKey("run", i))) items.push({k:"run", s, i}); }); }
  const climbCat = "ספורט";
  if (cat === climbCat && CLB().start){ const ph = CLIMB_PLAN.find(p => p.w.indexOf(climbWeek()) >= 0); ph.s.forEach((s, i) => { if (!sessBlock(sessKey("climb", i))) items.push({k:"climb", s, i}); }); }
  if (cat === "קניות" && buyCount()) items.push({k:"shop"});
  return items;
}
function bankRow(it, ds, T, color){
  const dl = DAYN[pdate(ds).getDay()];
  let title = "", meta = "", btns = "", id = "", dj = null, dm = 30, dlab = "";
  if (it.k === "task" || it.k === "daily"){
    const t = it.t, inf = taskInfo(t, T), dur = +t.dur || 30; id = "t" + t.id;
    title = esc(t.text); meta = fdur(dur) + (inf.status === "late" ? ' · <b style="color:var(--danger,#b42318)">באיחור</b>' : inf.status === "today" ? ' · להיום' : inf.sched ? ' · עד ' + inf.sched.getDate() + '.' + (inf.sched.getMonth() + 1) : '') + (it.k === "daily" ? ' · יומית' : '');
    const best = taskSlot(t, ymd(T)), here = daySlot(ds, dur, catOfTask(t));
    if (best) btns += '<button class="catchip" data-act="bk-task" data-id="' + t.id + '" data-d="' + best.ds + '" data-s="' + best.s + '" style="background:' + color + ';color:#fff;border-color:' + color + '">⭐ ' + DAYN[pdate(best.ds).getDay()] + ' ' + tm(best.s) + '</button>';
    if (here != null && (!best || best.ds !== ds)) btns += '<button class="catchip" data-act="bk-task" data-id="' + t.id + '" data-d="' + ds + '" data-s="' + here + '">📅 ' + dl + '׳ ' + tm(here) + '</button>';
    btns += '<button class="catchip" data-act="bk-pick" data-k="' + id + '">🏷 קטגוריה</button><button class="catchip" data-act="pl-mode" data-id="' + t.id + '" data-v="list">📋 לצ׳קליסט</button>';
    dj = {act:"bk-task", id:t.id}; dm = dur; dlab = t.text;
  } else if (it.k === "act"){
    const x = it.x, tot = (+x.pm || 0) + (+x.m) + (+x.am || 0), here = daySlot(ds, tot); id = "a" + it.i;
    title = '♻️ ' + esc(x.n); meta = 'פעילות קבועה · ' + fdur(tot) + ((+x.pm || +x.am) ? ' כולל לפני/אחרי' : '') + (+x.fw ? ' · אחרי עבודה: ' + x.fw + '′ נסיעה' : '');
    dj = {act:"as-act", i:it.i}; dm = tot; dlab = x.n;
    { const we = workEnd(ds); if (+x.fw && we != null && dayInfo(ds).t === "office"){ const at = actTimes(x, ds, true), tt = at.pm + (+x.m) + at.am; if (rangeFree(ds, we, we + tt, true)) btns += '<button class="catchip" data-act="as-act" data-i="' + it.i + '" data-d="' + ds + '" data-s="' + we + '" style="background:' + color + ';color:#fff;border-color:' + color + '">🔗 ישר מהעבודה ' + tm(we) + '</button>'; } }
    if (here != null) btns += '<button class="catchip" data-act="as-act" data-i="' + it.i + '" data-d="' + ds + '" data-s="' + here + '" style="background:' + color + ';color:#fff;border-color:' + color + '">📅 ' + dl + '׳ ' + tm(here) + '</button>';
    else btns += '<span class="muted" style="font-size:13px">אין מקום ביום ' + dl + '׳</span>';
  } else if (it.k === "run" || it.k === "climb"){
    const run = it.k === "run", list = run ? RUN_PLAN[Math.min(Math.max(1, RUN().wk), 12) - 1] : CLIMB_PLAN.find(p => p.w.indexOf(climbWeek()) >= 0).s, best = bestDays(run, list, it.i)[0];
    title = (run ? '🏃 ' + it.s[0] + ' · ' + it.s[1] + ' ק״מ' : '🧗 ' + it.s[0]); meta = (run ? 'תוכנית 10K · שבוע ' + RUN().wk : 'מחזור טיפוס · שבוע ' + climbWeek());
    dj = {act:"pl-sess", sport:it.k, i:it.i}; dm = sessMin(run, it.s); dlab = (run ? '🏃 ' + it.s[0] : '🧗 ' + it.s[0]);
    if (best) btns += '<button class="catchip" data-act="sp-put" data-sport="' + it.k + '" data-i="' + it.i + '" data-d="' + best.ds + '" style="background:' + color + ';color:#fff;border-color:' + color + '">⭐ ' + DAYN[pdate(best.ds).getDay()] + ' ' + tm(best.sl.s) + '</button>';
    if (slotOn(ds, run, sessMin(run, it.s)) && (!best || best.ds !== ds)) btns += '<button class="catchip" data-act="sp-put" data-sport="' + it.k + '" data-i="' + it.i + '" data-d="' + ds + '">📅 ' + dl + '׳</button>';
  } else if (it.k === "str"){
    const S = STX_SESS[it.key], here = daySlot(ds, STR_MIN + 15); id = "s" + it.key;
    title = strLabel(it.key, it.L); meta = 'אימון כוח · ' + STX_LOC[S.loc][1] + ' (' + STX_LOC[S.loc][2] + ') · ' + fdur(STR_MIN) + ' + מקלחת';
    dj = {act:"pl-str", k:it.key}; dm = STR_MIN + 15; dlab = strLabel(it.key, it.L);
    if (here != null) btns += '<button class="catchip" data-act="pl-str" data-k="' + it.key + '" data-d="' + ds + '" data-s="' + here + '" style="background:' + color + ';color:#fff;border-color:' + color + '">📅 ' + dl + '׳ ' + tm(here) + '</button>';
  } else if (it.k === "shop"){
    const here = daySlot(ds, 45);
    title = '🛒 קניות לבית'; meta = buyCount() + ' פריטים ברשימה · 45 דק׳';
    dj = {act:"as-fit", label:"🛒 קניות (" + buyCount() + " פריטים)", m:45}; dm = 45; dlab = "🛒 קניות";
    if (here != null) btns += '<button class="catchip" data-act="as-fit" data-label="🛒 קניות (' + buyCount() + ' פריטים)" data-m="45" data-d="' + ds + '" data-s="' + here + '" style="background:' + color + ';color:#fff;border-color:' + color + '">📅 ' + dl + '׳ ' + tm(here) + '</button>';
  }
  const dattr = dj ? ' data-dj="' + esc(JSON.stringify(dj)) + '" data-dm="' + dm + '" data-dl="' + esc(dlab) + '" data-dc="' + color + '"' : '';
  let h = '<div class="row"' + dattr + ' style="border-inline-start:5px solid ' + color + ';min-height:auto;padding:8px 10px;flex-wrap:wrap"><div class="main" style="flex:1 1 100%"><div class="nm" style="font-size:15px">' + (dj ? '<span aria-hidden="true" style="opacity:.45;margin-inline-end:4px">⠿</span>' : '') + title + '</div><div class="meta"><span>' + meta + '</span></div></div><div class="wch" style="flex:1 1 100%;margin-top:4px">' + btns + '</div></div>';
  if (aBankPick === id && (it.k === "task" || it.k === "daily")) h += '<div class="card" style="margin:-4px 0 6px">' + catChips(catOfTask(it.t), "bk-cat").replace(/data-act="bk-cat"/g, 'data-act="bk-cat" data-id="' + it.t.id + '"') + '</div>';
  return h;
}
function bankHtml(ds, T){
  const cats = catsReady();
  let total = 0;
  const secs = cats.map(c => { const it = bankItems(c.n, T); total += it.length; return {c, it}; });
  let h = '<div class="label split" style="margin-top:14px"><span>🗂️ בנק – מה לעשות ומה בא לי</span><span class="pill">' + total + '</span></div>' +
    '<div class="muted" style="font-size:13px;margin:-2px 2px 8px">לחיצה ארוכה על פריט ⠿ וגרירה אל הציר = שיבוץ בשעה שבחרת. ⭐ = הזמן הכי מתאים השבוע · 📅 = ביום שבחרת (' + DAYN[pdate(ds).getDay()] + '׳). משימות בלי שעה עוברות ל📋 צ׳קליסט.</div>';
  secs.forEach(({c, it}) => {
    const open = aBankOpen === c.n, late = it.filter(x => (x.k === "task") && taskInfo(x.t, T).status === "late").length;
    h += '<button data-act="bk-open" data-c="' + esc(c.n) + '" style="display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;margin-bottom:6px;padding:8px 12px;border-radius:12px;border:1px solid var(--line);border-inline-start:6px solid ' + c.c + ';background:var(--surface);color:var(--ink);font:inherit;text-align:start">' +
      '<span style="font-weight:700">' + esc(c.n) + '</span><span style="display:flex;gap:6px;align-items:center">' + (late ? '<span class="pill" style="background:var(--danger,#b42318);color:#fff">' + late + ' באיחור</span>' : '') + '<span class="pill">' + it.length + '</span><span>' + (open ? '▴' : '▾') + '</span></span></button>';
    if (open && c.n === "ספורט" && it.length){
      const G = sportGroups(it);
      h += '<div style="margin:0 0 10px"><div class="wch" style="margin-bottom:8px">' + G.map(g => '<button class="catchip" data-act="pl-bsub" data-v="' + g[0] + '"' + (aBankSub === g[0] ? ' style="background:' + c.c + ';color:#fff;border-color:' + c.c + '"' : '') + '>' + g[1] + ' · ' + g[2].length + '</button>').join("") + '</div>';
      const sel = G.find(g => g[0] === aBankSub);
      h += sel ? sel[2].map(x => bankRow(x, ds, T, c.c)).join("") : '<div class="muted" style="font-size:13px;padding:2px 4px 6px">בחר סוג אימון.</div>';
      h += '</div>';
    } else if (open){
      h += '<div style="margin:0 0 10px">' + (it.length ? it.map(x => bankRow(x, ds, T, c.c)).join("") : '<div class="muted" style="padding:6px 4px">ריק כרגע.</div>');
      h += aBankAdd === c.n
        ? '<div class="card" style="margin-top:6px"><div class="form"><div class="fld full"><label>מה להוסיף ל' + esc(c.n) + '</label><input type="text" data-bk="text" placeholder="למשל: לקבוע תור לרופא" autocomplete="off"></div><div class="fld"><label>משך (דק׳)</label><select data-bk="dur">' + [5, 10, 15, 30, 45, 60, 90, 120].map(m => '<option value="' + m + '"' + (m === 30 ? ' selected' : '') + '>' + m + '</option>').join("") + '</select></div><div class="fld"><label>עד תאריך (לא חובה)</label><input type="date" data-bk="due"></div><div class="fld full"><label>איך</label><select data-bk="mode"><option value="cal">🗓 בלוז – לוקח זמן, צריך שעה</option><option value="list">📋 צ׳קליסט – רק לסמן שבוצע</option></select></div></div><div class="wch"><button class="catchip" data-act="bk-save" data-c="' + esc(c.n) + '" style="background:' + c.c + ';color:#fff;border-color:' + c.c + '">הוסף לבנק</button><button class="catchip" data-act="bk-add" data-c="">ביטול</button></div></div>'
        : '<button class="catchip" data-act="bk-add" data-c="' + esc(c.n) + '" style="border-style:dashed;margin-top:4px">+ הוסף ל' + esc(c.n) + '</button>';
      h += '</div>';
    }
  });
  return h;
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act^='bk-']"); if (!b) return;
  const a = b.dataset.act;
  if (a === "bk-open"){ aBankOpen = aBankOpen === b.dataset.c ? "" : b.dataset.c; aBankAdd = ""; render(); return; }
  if (a === "bk-pick"){ aBankPick = aBankPick === b.dataset.k ? "" : b.dataset.k; render(); return; }
  if (a === "bk-cat"){ const t = home.tasks.find(x => x.id === b.dataset.id); if (!t) return; homeMut(() => { t.cat = b.dataset.v; home.plan.forEach(x => { if (x.tid === t.id) x.cat = t.cat; }); aBankPick = ""; aBankOpen = t.cat; aMsg = "הועבר ל" + esc(t.cat) + "."; }); return; }
  if (a === "bk-add"){ aBankAdd = b.dataset.c; render(); const i = document.querySelector('[data-bk="text"]'); if (i) i.focus(); return; }
  if (a === "bk-save"){
    const box = b.closest(".card"), text = (box.querySelector('[data-bk="text"]').value || "").trim(), dur = +box.querySelector('[data-bk="dur"]').value || 30, due = box.querySelector('[data-bk="due"]').value || null, c = b.dataset.c, mode = (box.querySelector('[data-bk="mode"]') || {}).value || "cal";
    if (!text){ aMsg = "צריך לכתוב מה להוסיף."; render(); return; }
    const area = Object.keys(AREA2CAT).find(k => AREA2CAT[k] === c) || (DEF_AREAS.indexOf(c) >= 0 ? c : "אחר");
    homeMut(() => { home.tasks.push({id:uid(), text, kind:"once", due:mode === "list" && !due ? ymd(todayDate()) : due, area, cat:c, dur, mode, done:false, hist:[], last:""}); aBankAdd = ""; aMsg = (mode === "list" ? "נוסף לצ׳קליסט: " : "נוסף לבנק: ") + esc(text); });
    return;
  }
  if (a === "bk-task"){
    const t = home.tasks.find(x => x.id === b.dataset.id), d = b.dataset.d, s = +b.dataset.s; if (!t) return;
    homeMut(() => { if (b.dataset.force === "1"){ const c = catOfTask(t), ov = aOverlap(d, s, s + (+t.dur || 30)); home.plan.push({id:uid(), tid:t.id, label:t.text, d, s, m:+t.dur || 30, step:null, kind:"task", done:false, cat:c}); aMsg = "שובץ: " + esc(t.text) + " · " + DAYF[pdate(d).getDay()] + " " + tm(s) + (ov ? " · ⚠️ חופף למשהו" : ""); return; } if (catOfTask(t) === "עבודה"){ home.plan.push({id:uid(), tid:t.id, label:t.text, d, s, m:+t.dur || 30, step:null, kind:"task", done:false, cat:"עבודה"}); aMsg = "שובץ בתוך יום העבודה: " + esc(t.text) + " · " + tm(s); return; } if (!placeTask(t, [d], {d, s})) aMsg = "המשימה לא נכנסה בחלון הזה."; else { home.plan.forEach(x => { if (x.tid === t.id && !x.cat) x.cat = catOfTask(t); }); aMsg = "שובץ: " + esc(t.text) + " · " + DAYF[pdate(d).getDay()] + " " + tm(s); } });
  }
});
document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.dataset && ev.target.dataset.bk === "text"){ ev.preventDefault(); const btn = document.querySelector('[data-act="bk-save"]'); if (btn) btn.click(); } });
