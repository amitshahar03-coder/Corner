/* ---------- money: monthly budget that starts on payday ---------- */
const MG = [["fixed","קבועות","var(--c-legs)"],["var","משתנות","var(--c-back)"],["fun","מותרות","var(--c-arms)"],["inv","חיסכון והשקעות","var(--c-core)"]];
const MGN = {}, MGC = {};
MG.forEach(g => { MGN[g[0]] = g[1]; MGC[g[0]] = g[2]; });
const nis = n => (n < 0 ? "−" : "") + "₪" + Math.round(Math.abs(n)).toLocaleString("he-IL");
const mnum = v => { const n = parseFloat(String(v == null ? "" : v).replace(/,/g, "").replace(/[^\d.]/g, "")); return isNaN(n) ? 0 : n; };
const MY = () => home.money;

function ensureMoney(){
  if (home.money && home.money.cats) return;
  home.money = {payday:10, cycles:{}, exps:[], cats:[
    {id:"c_rent", name:"שכירות", grp:"fixed", amt:0},
    {id:"c_bills", name:"חשבונות", grp:"fixed", amt:0},
    {id:"c_car", name:"רכב", grp:"var", amt:0},
    {id:"c_groc", name:"קניות", grp:"var", amt:0},
    {id:"c_fun", name:"מותרות", grp:"fun", amt:0},
    {id:"c_inv", name:"השקעות", grp:"inv", amt:0}
  ]};
}
ensureMoney();

let mTab = "over", mnOff = 0, mc = null;
let mx = {id:null, amt:"", cat:"c_groc", note:"", date:"", confirmDel:false};

/* a cycle runs from one payday to the day before the next */
function payDayIn(y, m){ return Math.min(Math.min(31, Math.max(1, +MY().payday || 10)), monthLen(y, m)); }
function cycleStart(ref, off){
  let y = ref.getFullYear(), m = ref.getMonth();
  if (ref.getDate() < payDayIn(y, m)) m -= 1;
  const d = new Date(y, m + (off || 0), 1);
  return new Date(d.getFullYear(), d.getMonth(), payDayIn(d.getFullYear(), d.getMonth()));
}
function cycleEnd(st){
  const n = new Date(st.getFullYear(), st.getMonth() + 1, 1);
  return addDays(new Date(n.getFullYear(), n.getMonth(), payDayIn(n.getFullYear(), n.getMonth())), -1);
}
const keyOf = st => st.getFullYear() + "-" + pad2(st.getMonth() + 1);
const keyOfDate = ds => keyOf(cycleStart(pdate(ds), 0));
const viewStart = () => cycleStart(todayDate(), mnOff);

function cycBase(key){
  const M = MY(), ks = Object.keys(M.cycles).filter(k => k < key).sort();
  return {income: ks.length ? (M.cycles[ks[ks.length - 1]].income || 0) : 0};
}
function cycEnsure(key){
  const M = MY();
  if (!M.cycles[key]) M.cycles[key] = {income:cycBase(key).income, incomeSet:false, alloc:{}};
  const cy = M.cycles[key]; if (!cy.alloc) cy.alloc = {};
  return cy;
}
function cycData(key, st, en){
  const M = MY(), cy = M.cycles[key], s = ymd(st), e = ymd(en);
  const income = cy ? (cy.income || 0) : cycBase(key).income;
  const exps = M.exps.filter(x => x.date >= s && x.date <= e);
  const rows = M.cats.map(c => {
    const bud = cy && cy.alloc && cy.alloc[c.id] != null ? +cy.alloc[c.id] : (c.amt || 0);
    return {c, bud, spent:exps.filter(x => x.cat === c.id).reduce((a, x) => a + x.amt, 0)};
  });
  const alloc = rows.reduce((a, r) => a + r.bud, 0), spent = exps.reduce((a, x) => a + x.amt, 0);
  return {income, inherited:!cy || !cy.incomeSet, exps, rows, alloc, spent, un:income - alloc};
}
/* changing a template amount must not rewrite earlier months */
function protectHistory(curKey, cat){
  const M = MY(), keys = new Set(Object.keys(M.cycles));
  M.exps.forEach(e => keys.add(keyOfDate(e.date)));
  keys.forEach(k => { if (k < curKey){ const cy = cycEnsure(k); if (cy.alloc[cat.id] == null) cy.alloc[cat.id] = cat.amt || 0; } });
}
function setAlloc(id, v){
  const M = MY(), key = keyOf(viewStart()), cat = M.cats.find(c => c.id === id); if (!cat) return;
  if (mnOff >= 0){ protectHistory(key, cat); cat.amt = v; }
  cycEnsure(key).alloc[id] = v;
  homeSave();
}

/* ---------- money: views ---------- */
function mfld(pre, k, label, val, o){
  o = o || {};
  return '<div class="fld' + (o.full ? ' full' : '') + '"><label for="' + pre + '-' + k + '">' + label + '</label><input id="' + pre + '-' + k + '" data-f="' + pre + '.' + k + '" type="' + (o.type || "text") + '"' + (o.dec ? ' inputmode="decimal"' : '') + ' autocomplete="off" value="' + esc(val) + '"></div>';
}
function mnav(T, st, en){
  const left = diffDays(T, en) + 1;
  const sub = mnOff === 0 ? "המחזור הנוכחי · " + (left === 1 ? "נשאר יום אחד" : "נשארו " + left + " ימים") : mnOff === -1 ? "המחזור הקודם" : mnOff === 1 ? "המחזור הבא" : (mnOff > 0 ? "בעוד " + mnOff + " מחזורים" : "לפני " + (-mnOff) + " מחזורים");
  return '<div class="card"><div class="daybar"><button class="ghost" data-act="mnav" data-d="-1" aria-label="מחזור קודם">→ הקודם</button><div class="mid"><div class="num sm">' + fmtDate(st) + ' – ' + fmtDate(en) + '</div><small>' + sub + '</small></div><button class="ghost" data-act="mnav" data-d="1" aria-label="מחזור הבא">הבא ←</button></div>' +
    (mnOff !== 0 ? '<button class="link" data-act="mnav-reset">חזרה למחזור הנוכחי</button>' : '') + '</div>';
}
const pctTxt = (v, inc) => inc > 0 && v > 0 ? Math.round(v / inc * 100) + '% מהמשכורת' : '';
const tile = (v, label, neg) => '<div class="stat"><b class="amt' + (neg ? ' neg' : '') + '">' + nis(v) + '</b><span>' + label + '</span></div>';

function catCard(r){
  const g = r.c.grp, over = r.spent > r.bud, none = !r.bud && !r.spent;
  const pc = r.bud > 0 ? Math.min(100, r.spent / r.bud * 100) : (r.spent > 0 ? 100 : 0);
  const left = r.bud - r.spent;
  let pill;
  if (none) pill = '<span class="pill">לא הוקצה</span>';
  else if (over) pill = '<span class="pill out">חריגה ' + nis(r.spent - r.bud) + '</span>';
  else if (g === "inv") pill = left === 0 ? '<span class="pill ok">הועבר במלואו</span>' : '<span class="pill">נשאר להעביר ' + nis(left) + '</span>';
  else pill = '<span class="pill ' + (left === 0 ? 'ok' : '') + '">נשאר ' + nis(left) + '</span>';
  return '<div class="mcat' + (over ? ' over' : '') + '" style="--gc:' + MGC[g] + '"><div class="top"><b>' + esc(r.c.name) + '</b><span class="amt">' + nis(r.spent) + ' <small>/ ' + nis(r.bud) + '</small></span></div>' +
    '<div class="bar"><i style="width:' + pc.toFixed(0) + '%"></i></div>' +
    '<div class="bot">' + pill + '<button class="ghost add" data-act="mx-quick" data-id="' + r.c.id + '" aria-label="הוסף הוצאה: ' + esc(r.c.name) + '">+ הוצאה</button></div></div>';
}
function mOver(D){
  const M = MY();
  if (!D.income && !D.alloc && !D.exps.length)
    return '<div class="card"><h2>מתחילים מהמשכורת</h2><p class="muted" style="margin:6px 0 12px">כתוב כמה נכנס ב־' + M.payday + ' בחודש וכמה להקצות לכל נושא. אחר כך תרשום הוצאות ותראה מה נשאר.</p><button class="cta" data-act="mtab" data-tab="plan">להגדיר חלוקה</button></div>';
  const fun = D.rows.filter(r => r.c.grp === "fun"), funLeft = fun.reduce((a, r) => a + r.bud - r.spent, 0);
  let h = '<div class="card"><div class="tot" style="margin-top:0">' + tile(D.income, "משכורת") + tile(D.spent, "הוצאו") + tile(D.income - D.spent, "נשאר מהמשכורת", D.income - D.spent < 0) + (fun.length ? tile(funLeft, "מותרות פנויות", funLeft < 0) : "") + '</div>' +
    (D.un < 0 ? '<p class="warnline">ההקצאות גבוהות מהמשכורת ב־' + nis(-D.un) + '. עדכן ב"חלוקה".</p>' : '') + '</div>';
  if (typeof budChart === "function") h += budChart(D);
  /* where the money goes: allocation by group */
  const base = D.income > 0 ? D.income : D.alloc;
  const gs = MG.map(g => ({g, bud:D.rows.filter(r => r.c.grp === g[0]).reduce((a, r) => a + r.bud, 0)})).filter(x => x.bud > 0);
  if (gs.length){
    h += '<div class="card"><h2>לאן הכסף הולך</h2><div class="stack" role="img" aria-label="חלוקת המשכורת לקבוצות" style="margin-top:12px">' +
      gs.map(x => '<i style="flex:' + x.bud + ' 1 0;--gc:' + x.g[2] + '"></i>').join("") + (D.un > 0 ? '<i class="rest" style="flex:' + D.un + ' 1 0"></i>' : '') + '</div><div class="legend2">' +
      gs.map(x => '<span><span class="sw" style="--gc:' + x.g[2] + '"></span>' + x.g[1] + '</span><b class="amt">' + nis(x.bud) + '</b><span class="muted">' + (base > 0 ? Math.round(x.bud / base * 100) + '%' : '') + '</span>').join("") +
      (D.un !== 0 ? '<span><span class="sw rest"></span>' + (D.un > 0 ? 'לא מוקצה' : 'חריגה מהמשכורת') + '</span><b class="amt' + (D.un < 0 ? ' neg' : '') + '">' + nis(Math.abs(D.un)) + '</b><span></span>' : '') + '</div></div>';
  }
  MG.forEach(g => {
    const rows = D.rows.filter(r => r.c.grp === g[0]); if (!rows.length) return;
    const b = rows.reduce((a, r) => a + r.bud, 0), s = rows.reduce((a, r) => a + r.spent, 0);
    h += '<div class="label split"><span>' + g[1] + '</span><span class="amt">' + nis(s) + ' / ' + nis(b) + '</span></div>' + rows.map(catCard).join("");
  });
  return h;
}
function mExp(D, T, st, en){
  const M = MY(), todayS = ymd(T);
  const defDate = mx.date || (todayS >= ymd(st) && todayS <= ymd(en) ? todayS : ymd(st));
  let h = '<form class="card form" data-form="mexp"><h2 class="full">' + (mx.id ? 'עריכת הוצאה' : 'הוצאה חדשה') + '</h2>' +
    mfld("mx", "amt", "סכום", mx.amt, {dec:true}) + mfld("mx", "date", "תאריך", defDate, {type:"date"}) +
    '<div class="fld full"><label>נושא</label><div class="kinds">' + M.cats.map(c => gchip("mx-cat", 'data-id="' + c.id + '"', esc(c.name), mx.cat === c.id)).join("") + '</div></div>' +
    mfld("mx", "note", "פירוט (לא חובה)", mx.note, {full:true}) +
    '<div class="btns"><button class="cta" type="submit">' + (mx.id ? 'שמור' : 'הוסף הוצאה') + '</button>' +
    (mx.id ? '<button class="cta alt" type="button" data-act="mx-cancel">ביטול</button><button class="cta bad" type="button" data-act="mx-del">' + (mx.confirmDel ? 'בטוח? לחץ שוב למחיקה' : 'מחק') + '</button>' : '') + '</div></form>';
  if (!D.exps.length) return h + '<div class="empty">אין עדיין הוצאות במחזור הזה.</div>';
  h += '<div class="card head"><div><h2>הוצאות המחזור</h2><div class="muted">' + D.exps.length + ' רישומים</div></div><b class="amt">' + nis(D.spent) + '</b></div>';
  const days = {};
  D.exps.forEach(x => { (days[x.date] = days[x.date] || []).push(x); });
  Object.keys(days).sort().reverse().forEach(ds => {
    const d = pdate(ds), arr = days[ds], tot = arr.reduce((a, x) => a + x.amt, 0);
    h += '<div class="label split"><span>יום ' + DAYF[d.getDay()] + ' · ' + fmtDate(d) + '</span><span class="amt">' + nis(tot) + '</span></div>';
    arr.forEach(x => {
      const c = M.cats.find(k => k.id === x.cat), g = c ? c.grp : "var";
      h += '<div class="row"><span class="dot" style="background:' + MGC[g] + '"></span><div class="main"><button class="nm" data-act="mx-edit" data-id="' + x.id + '">' + esc(x.note || (c ? c.name : "הוצאה")) + '</button>' +
        '<div class="meta"><span>' + esc(c ? c.name : "ללא נושא") + '</span></div></div><span class="amt big">' + nis(x.amt) + '</span></div>';
    });
  });
  return h;
}
function planSum(D){
  return '<div class="sumrow"><span>מוקצה</span><b class="amt">' + nis(D.alloc) + '</b></div>' +
    '<div class="sumrow"><span>' + (D.un < 0 ? 'חריגה מהמשכורת' : 'לא מוקצה') + '</span><b class="amt' + (D.un < 0 ? ' neg' : '') + '">' + nis(Math.abs(D.un)) + '</b></div>' +
    (D.un < 0 ? '<p class="warnline">ההקצאות גבוהות מהמשכורת.</p>' : (D.un > 0 && D.income > 0 ? '<p class="muted" style="margin:6px 0 0;font-size:13px">כדאי להקצות גם את היתרה, למשל להשקעות.</p>' : ''));
}
function updatePlanSummary(){
  const st = viewStart(), D = cycData(keyOf(st), st, cycleEnd(st));
  const el = $("m-summary"); if (el) el.innerHTML = planSum(D);
  D.rows.forEach(r => { const p = $("m-pct-" + r.c.id); if (p) p.textContent = pctTxt(r.bud, D.income); });
  MG.forEach(g => { const e = $("m-gs-" + g[0]); if (e) e.textContent = nis(D.rows.filter(r => r.c.grp === g[0]).reduce((a, r) => a + r.bud, 0)); });
}
function mcForm(){
  return '<form class="card form" data-form="mcat"><h2 class="full">' + (mc.id ? 'עריכת נושא' : 'נושא חדש') + '</h2>' + mfld("mc", "name", "שם הנושא", mc.name, {full:true}) +
    '<div class="fld full"><label>קבוצה</label><div class="kinds">' + MG.map(g => gchip("mc-grp", 'data-g="' + g[0] + '"', g[1], mc.grp === g[0])).join("") + '</div></div>' +
    '<div class="btns"><button class="cta" type="submit">שמור</button><button class="cta alt" type="button" data-act="mc-cancel">ביטול</button>' +
    (mc.id ? '<button class="cta bad" type="button" data-act="mc-del">' + (mc.confirmDel ? 'בטוח? לחץ שוב למחיקה' : 'מחק') + '</button>' : '') + '</div></form>';
}
function mPlan(D, key){
  const M = MY();
  let h = (mc ? mcForm() : "") +
    '<div class="card"><h2>משכורת</h2><div class="form" style="margin-top:10px">' +
    '<div class="fld"><label for="m-income">כמה נכנס במחזור הזה</label><input id="m-income" type="text" inputmode="decimal" data-mset="income" autocomplete="off" value="' + (D.income ? D.income : "") + '"></div>' +
    '<div class="fld"><label for="m-payday">יום משכורת בחודש</label><input id="m-payday" type="text" inputmode="numeric" data-mset="payday" autocomplete="off" value="' + M.payday + '"></div></div>' +
    (D.inherited && D.income ? '<p class="muted" style="margin:8px 0 0;font-size:13px">הסכום הועתק מהמחזור הקודם. עדכן אם השתנה.</p>' : '') + '</div>';
  h += '<div class="card" id="m-summary">' + planSum(D) + '</div>';
  h += '<div class="card head"><h2>חלוקה לנושאים</h2><button class="ghost" data-act="mc-new">+ נושא חדש</button></div>';
  MG.forEach(g => {
    const rows = D.rows.filter(r => r.c.grp === g[0]); if (!rows.length) return;
    h += '<div class="label split"><span>' + g[1] + '</span><span class="amt" id="m-gs-' + g[0] + '">' + nis(rows.reduce((a, r) => a + r.bud, 0)) + '</span></div>';
    rows.forEach(r => {
      h += '<div class="row"><span class="dot" style="background:' + g[2] + '"></span><div class="main"><button class="nm" data-act="mc-edit" data-id="' + r.c.id + '">' + esc(r.c.name) + '</button><div class="meta"><span id="m-pct-' + r.c.id + '">' + pctTxt(r.bud, D.income) + '</span></div></div>' +
        '<input id="m-a-' + r.c.id + '" class="amtin" type="text" inputmode="decimal" data-mset="alloc" data-id="' + r.c.id + '" aria-label="תקציב: ' + esc(r.c.name) + '" placeholder="0" autocomplete="off" value="' + (r.bud ? r.bud : "") + '"></div>';
    });
  });
  return h;
}
function renderMoney(){
  const T = todayDate(), st = viewStart(), en = cycleEnd(st), key = keyOf(st), D = cycData(key, st, en);
  if (mTab === "pay" && typeof payTab === "function"){ $("view").innerHTML = payTab(); return; }
  let h = mnav(T, st, en);
  if (mTab === "over"){ D.st = st; D.en = en; h += mOver(D); } else if (mTab === "exp") h += mExp(D, T, st, en); else if (mTab === "rcp") h += mRcp(D, st, en); else h += mPlan(D, key);
  $("view").innerHTML = h;
}

/* ---------- money: actions ---------- */
function resetMx(keepCat){ mx = {id:null, amt:"", cat:keepCat || mx.cat, note:"", date:"", confirmDel:false}; }
function saveExp(){
  const M = MY(), amt = mnum(mx.amt);
  if (!(amt > 0)){ toast("כתוב סכום"); return; }
  if (!M.cats.some(c => c.id === mx.cat)){ toast("בחר נושא"); return; }
  const st = viewStart(), date = mx.date || (ymd(todayDate()) >= ymd(st) && ymd(todayDate()) <= ymd(cycleEnd(st)) ? ymd(todayDate()) : ymd(st));
  const rec = {amt, cat:mx.cat, note:String(mx.note || "").trim(), date};
  const editing = !!mx.id, inView = date >= ymd(st) && date <= ymd(cycleEnd(st));
  homeMut(() => {
    if (editing){ const e = M.exps.find(x => x.id === mx.id); if (e) Object.assign(e, rec); }
    else M.exps.push(Object.assign({id:uid()}, rec));
    resetMx(rec.cat);
  });
  toast(!inView ? "נשמרה במחזור אחר" : editing ? "ההוצאה עודכנה" : "נוספה הוצאה " + nis(amt));
  refocus("mx-amt");
}
function saveCat(){
  const M = MY(), name = String(mc.name || "").trim();
  if (!name){ toast("צריך לכתוב שם לנושא"); return; }
  const f = mc;
  homeMut(() => {
    if (f.id){ const c = M.cats.find(x => x.id === f.id); if (c){ c.name = name; c.grp = f.grp; } }
    else M.cats.push({id:uid(), name, grp:f.grp, amt:0});
    mc = null;
  });
}
function deleteCat(){
  const M = MY(), id = mc.id;
  if (M.exps.some(e => e.cat === id)){ toast("יש בנושא הוצאות. אפשר לשנות את שמו במקום למחוק"); return; }
  homeMut(() => {
    M.cats = M.cats.filter(c => c.id !== id);
    Object.keys(M.cycles).forEach(k => { if (M.cycles[k].alloc) delete M.cycles[k].alloc[id]; });
    if (mx.cat === id) mx.cat = M.cats.length ? M.cats[0].id : "";
    mc = null;
  });
}

document.addEventListener("input", ev => {
  const f = ev.target && ev.target.dataset && ev.target.dataset.f; if (!f) return;
  if (f.indexOf("mx.") === 0) mx[f.slice(3)] = ev.target.value;
  else if (f.indexOf("mc.") === 0 && mc) mc[f.slice(3)] = ev.target.value;
});
document.addEventListener("submit", ev => {
  const fm = ev.target.closest && ev.target.closest("form[data-form]"); if (!fm) return;
  const k = fm.dataset.form;
  if (k === "mexp"){ ev.preventDefault(); saveExp(); }
  else if (k === "mcat"){ ev.preventDefault(); saveCat(); }
});
document.addEventListener("change", ev => {
  const el = ev.target, k = el && el.dataset && el.dataset.mset; if (!k) return;
  const M = MY(), key = keyOf(viewStart());
  if (k === "income"){
    const v = mnum(el.value), cy = cycEnsure(key); cy.income = v; cy.incomeSet = true;
    el.value = v ? String(v) : ""; homeSave(); updatePlanSummary();
  } else if (k === "payday"){
    M.payday = Math.min(31, Math.max(1, Math.round(mnum(el.value)) || 10)); el.value = String(M.payday);
    homeSave(); setTimeout(render, 350);
  } else if (k === "alloc"){
    const v = mnum(el.value); el.value = v ? String(v) : ""; setAlloc(el.dataset.id, v); updatePlanSummary();
  }
});
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id, M = MY();
  if (act.charAt(0) !== "m") return;
  if (act === "mtab"){ mTab = b.dataset.tab; mc = null; window.scrollTo(0, 0); render(); return; }
  if (act === "mnav"){ mnOff += +b.dataset.d; mc = null; render(); return; }
  if (act === "mnav-reset"){ mnOff = 0; render(); return; }
  if (act === "mx-cat"){ mx.cat = id; render(); return; }
  if (act === "mx-edit"){
    const e = M.exps.find(x => x.id === id);
    if (e){ mx = {id:e.id, amt:String(e.amt), cat:e.cat, note:e.note || "", date:e.date, confirmDel:false}; render(); window.scrollTo(0, 0); }
    return;
  }
  if (act === "mx-cancel"){ resetMx(); render(); return; }
  if (act === "mx-del"){
    if (!mx.confirmDel){ mx.confirmDel = true; render(); return; }
    const eid = mx.id;
    homeMut(() => { M.exps = M.exps.filter(x => x.id !== eid); resetMx(); });
    return;
  }
  if (act === "mx-quick"){ mx = {id:null, amt:"", cat:id, note:"", date:"", confirmDel:false}; mTab = "exp"; window.scrollTo(0, 0); render(); refocus("mx-amt"); return; }
  if (act === "mc-new"){ mc = {id:null, name:"", grp:"var", confirmDel:false}; render(); window.scrollTo(0, 0); refocus("mc-name"); return; }
  if (act === "mc-edit"){ const c = M.cats.find(x => x.id === id); if (c){ mc = {id:c.id, name:c.name, grp:c.grp, confirmDel:false}; render(); window.scrollTo(0, 0); } return; }
  if (act === "mc-grp" && mc){ mc.grp = b.dataset.g; render(); return; }
  if (act === "mc-cancel"){ mc = null; render(); return; }
  if (act === "mc-del" && mc){
    if (!mc.confirmDel){ mc.confirmDel = true; render(); return; }
    deleteCat(); return;
  }
});

/* ---------- receipts: scan a receipt, split basic vs luxury, learn prices ---------- */
let rcFor = null, wf = null, wishDel = null;
let rcBusy = false, rcErr = "", rcDraft = null, rcCtl = null, rcOpen = null, rcDel = null;

function rcEnsure(){ const M = MY(); if (!M.receipts) M.receipts = []; if (!M.map) M.map = {}; if (!M.wish) M.wish = []; return M; }
const rnum = v => { const n = parseFloat(String(v == null ? "" : v).replace(/,/g, "").replace(/[^\d.\-]/g, "")); return isNaN(n) ? 0 : n; };
const SYM = {ILS:"₪", USD:"$", EUR:"€", GBP:"£"};
const fcur = (v, c) => c === "ILS" ? nis(v) : (SYM[c] || c + " ") + (Math.round(v * 100) / 100).toFixed(2);
function rcRate(d){
  if (d.cur === "ILS") return 1;
  const ils = rnum(d.ilsTotal), tot = rnum(d.total) || rcSum(d);
  if (ils > 0 && tot > 0) return ils / tot;
  const r = rnum(d.rate); return r > 0 ? r : 0;
}
const KCOL = {b:"var(--c-back)", l:"var(--c-arms)", f:"var(--muted)"}, KLAB = {b:"בסיס", l:"פינוק", f:"נלוות"}, KCLS = {b:"bas", l:"lux", f:"fee"};
const ksum = (items, k) => items.filter(x => (x.k || "b") === k).reduce((a, x) => a + x.t, 0);
const rkey = s => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");

/* ----- average price per stock item (last 6 purchases) ----- */
function avgPrice(it){
  const M = MY(); if (!M || !M.receipts || !it) return null;
  const recs = M.receipts.slice().sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  let sum = 0, qty = 0, n = 0;
  for (const r of recs){
    for (const l of r.items){
      if (l.inv === it.id && l.q > 0 && l.t > 0 && n < 6){ sum += l.t; qty += l.q; n++; }
    }
    if (n >= 6) break;
  }
  return qty > 0 ? sum / qty : null;
}
function priceTag(it){ const a = avgPrice(it); return a ? '<span>ממוצע ≈' + nis(a) + '</span>' : ""; }
function buyEstimate(){
  const need = home.items.filter(i => needOf(i) > 0 && !i.got);
  if (!need.length) return "";
  let est = 0, known = 0;
  need.forEach(i => { const a = avgPrice(i); if (a){ est += a * needOf(i); known++; } });
  if (!known) return '<div class="card"><div class="muted">עוד אין מחירים ממוצעים. אחרי שתעלה קבלה בלשונית כסף, אציג כאן הערכת עלות.</div></div>';
  let h = '<div class="card"><div class="tot" style="margin-top:0">' + tile(est, "הערכת עלות הקנייה") + '</div><div class="muted" style="margin-top:8px;font-size:13px">לפי מחירים ממוצעים של ' + known + ' מתוך ' + need.length + ' מוצרים' + (known < need.length ? ' (לשאר אין עדיין מחיר)' : '') + '</div>';
  const M = MY(), st = cycleStart(todayDate(), 0), c = M.cats.find(x => x.id === "c_groc");
  if (c){
    const D = cycData(keyOf(st), st, cycleEnd(st)), r = D.rows.find(x => x.c.id === c.id);
    if (r && r.bud > 0){
      const left = r.bud - r.spent;
      h += '<p class="' + (est > left ? 'warnline' : 'muted') + '" style="margin:8px 0 0;font-size:14px">' + (est > left ? 'זה יותר ממה שנשאר בתקציב הקניות (' + nis(left) + ')' : 'נשאר בתקציב הקניות ' + nis(left) + ', אחרי הקנייה ' + nis(left - est)) + '</p>';
    }
  }
  return h + '</div>';
}

/* ----- reading the receipt ----- */
function rcPrompt(){
  const inv = home.items.map((it, i) => i + ": " + it.name).join("\n"), yr = new Date().getFullYear();
  return 'התמונות המצורפות הן קבלת קניות אחת מסופרמרקט בישראל, לפי הסדר (קבלה ארוכה יכולה להיות כמה צילומים). חלץ ממנה את הנתונים.\n' +
    'החזר JSON בלבד, בלי טקסט נוסף, במבנה: {"store":"שם החנות או ריק","date":"YYYY-MM-DD או ריק אם לא מופיע","total":מספר, הסכום הסופי לתשלום,"currency":"קוד המטבע של הקבלה בן 3 אותיות, למשל ILS או USD או EUR","ils_total":הסכום בשקלים אם הוא מופיע בקבלה או בחיוב, אחרת null,"rate_estimate":שער משוער של שקלים ליחידה אחת של המטבע, או null אם המטבע שקל,"items":[{"name":"שם המוצר כפי שמופיע","qty":מספר יחידות או ק״ג,"price":מחיר ליחידה,"total":סכום השורה אחרי הנחה,"kind":"basic" או "luxury" או "fee","inv":מספר מוצר מרשימת המלאי או null}]}\n' +
    'כל הסכומים בשורות ובסך הכול הם במטבע המקורי של הקבלה, בלי המרה. כללים: דלג על שורות סיכום, אמצעי תשלום ומע״מ שכבר כלול במחיר. משלוח, עמלות, אגרות ומיסים שמתווספים לסכום הסופי נרשמים כשורות עם kind=fee, כך שסכום כל השורות יהיה שווה לסכום הסופי. הנחה על מוצר מקטינה את total של אותו מוצר ולא נרשמת כשורה נפרדת. במוצר שנמכר במשקל qty הוא הק״ג ו־price הוא המחיר לק״ג. ' +
    'basic = מוצר בסיס שחוזר בשגרה (חלב, ביצים, לחם, קמח, אורז, פסטה, שמן, ירקות, בשר ועוף, מוצרי ניקיון והיגיינה). luxury = מוצר שאפשר בלעדיו (חטיפים, ממתקים, גלידה, אלכוהול, משקאות מתוקים, מזון מוכן, מוצרי פינוק). ' +
    'inv: מספר מהרשימה רק אם זה אותו מוצר, אחרת null. אם בתאריך חסרה שנה, השנה היא ' + yr + '.\nרשימת המלאי:\n' + inv;
}
function rcParse(r){
  const M = rcEnsure();
  if (!r || typeof r !== "object" || !Array.isArray(r.items)) throw {code:"invalid_json"};
  const items = r.items.map(x => {
    const q = rnum(x.qty) || 1; let t = rnum(x.total), p = rnum(x.price);
    if (!t && p) t = p * q; if (!p && t) p = t / q;
    let inv = Number.isInteger(x.inv) && home.items[x.inv] ? home.items[x.inv].id : null, k = x.kind === "luxury" ? "l" : x.kind === "fee" ? "f" : "b";
    const n = String(x.name || "").trim(), m = M.map[rkey(n)];
    if (m){ if (m.inv === null || home.items.some(i => i.id === m.inv)) inv = m.inv; k = m.k || k; }
    return {n, q, p, t, k, inv};
  }).filter(x => x.n && x.t !== 0);
  if (!items.length) throw {code:"invalid_json"};
  const sum = items.reduce((a, x) => a + x.t, 0), dt = /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || "")) && !isNaN(pdate(r.date).getTime()) ? r.date : ymd(todayDate());
  const cat = MY().cats.some(c => c.id === "c_groc") ? "c_groc" : (MY().cats[0] ? MY().cats[0].id : "");
  const cur = /^[A-Za-z]{3}$/.test(String(r.currency || "")) ? String(r.currency).toUpperCase() : "ILS", fx = cur !== "ILS";
  const saved = M.rates && M.rates[cur] ? M.rates[cur] : 0, est = rnum(r.rate_estimate);
  return {store:String(r.store || "").trim(), date:dt, total:String(rnum(r.total) || Math.round(sum * 100) / 100), cat, items, addStock:false,
    cur, ilsTotal:fx && rnum(r.ils_total) > 0 ? String(rnum(r.ils_total)) : "", rate:fx ? String(saved || est || "") : "", rateSrc:saved ? "saved" : "est"};
}
function rcErrText(e){
  const c = e && e.code;
  return ({
    capability_disabled:"קריאת קבלות לא זמינה כרגע בעמוד הזה.", images_unavailable:"קריאת תמונות לא זמינה כרגע בעמוד הזה.",
    not_granted:"צריך לאשר ל־Claude לקרוא את התמונה. נסה שוב ואשר.", image_rejected:"הקובץ לא התקבל. נסה תמונה בפורמט JPG או PNG.",
rate_limited:"יותר מדי בקשות. נסה שוב בעוד רגע.",
    invalid_json:"לא הצלחתי לקרוא את הקבלה. נסה תמונה חדה יותר או צילום מסך מלא."
  })[c] || ((typeof ERR_COPY !== "undefined" && ERR_COPY[c]) || "משהו השתבש. נסה שוב.");
}
async function rcRun(files){
  if (rcBusy) return;
  rcBusy = true; rcErr = ""; rcDraft = null; rcCtl = new AbortController(); render();
  try {
    const cl = window.claude, sample = cl && cl.use ? await cl.use("sample") : null;
    if (!sample) throw {code:"capability_disabled"};
    const lim = await sample.limits().catch(() => null);
    if (!lim || !lim.images) throw {code:"images_unavailable"};
    let imgs = [];
    for (const f of files){
      if (lim.images.mediaTypes && lim.images.mediaTypes.indexOf(f.type) < 0) throw {code:"image_rejected"};
      imgs.push(f);
    }
    imgs = imgs.slice(0, lim.images.maxCount);
    if (!imgs.length) throw {code:"image_rejected"};
    const res = await sample.json(rcPrompt(), {images:imgs, signal:rcCtl.signal, cache:false});
    rcDraft = rcParse(res); if (rcFor) rcApplyWish(rcDraft);
  } catch (e){
    if (!(e && e.code === "cancelled")) rcErr = rcErrText(e);
  }
  rcBusy = false; rcCtl = null; render();
}

/* ----- views ----- */
const rcSum = d => d.items.reduce((a, x) => a + x.t, 0);
function rcLine(l, i){
  const inv = home.items;
  return '<div class="mcat" style="--gc:' + KCOL[l.k || "b"] + '"><div class="top"><b>' + esc(l.n) + '</b><button class="icon" data-act="rc-ldel" data-i="' + i + '" aria-label="הסר שורה">×</button></div>' +
    '<div class="bot"><span class="muted">' + (l.q !== 1 ? l.q + ' × ' + fcur(l.p, rcDraft.cur) : 'יחידה אחת') + '</span>' +
    '<input class="amtin" type="text" inputmode="decimal" data-rcline="' + i + '" aria-label="סכום: ' + esc(l.n) + '" value="' + (Math.round(l.t * 100) / 100) + '" autocomplete="off"></div>' +
    '<div class="bot"><button class="kbtn ' + KCLS[l.k || "b"] + '" data-act="rc-kind" data-i="' + i + '" aria-label="שנה סוג">' + KLAB[l.k || "b"] + '</button>' +
    '<select class="sel" data-rcinv="' + i + '" aria-label="מוצר במלאי"><option value="">לא במלאי</option>' + inv.map(it => '<option value="' + it.id + '"' + (l.inv === it.id ? ' selected' : '') + '>' + esc(it.name) + '</option>').join("") + '</select></div></div>';
}
function rcSummaryHtml(d){
  const c = d.cur, s = rcSum(d), b = d.items.filter(x => x.k === "b").reduce((a, x) => a + x.t, 0), tot = rnum(d.total), diff = Math.abs(s - tot), rate = rcRate(d);
  let h = '<div class="sumrow"><span>סכום השורות</span><b class="amt">' + fcur(s, c) + '</b></div><div class="sumrow"><span>בסיס</span><b class="amt">' + fcur(b, c) + '</b></div><div class="sumrow"><span>פינוק</span><b class="amt">' + fcur(ksum(d.items, "l"), c) + '</b></div>' + (ksum(d.items, "f") ? '<div class="sumrow"><span>נלוות (משלוח ועמלות)</span><b class="amt">' + fcur(ksum(d.items, "f"), c) + '</b></div>' : '') +
    (tot > 0 && diff > 1 && !d.manual ? '<p class="warnline">הסכום בקבלה (' + fcur(tot, c) + ') שונה מסכום השורות ב־' + fcur(diff, c) + '. בדוק שורות או הנחות.</p>' : '');
  if (c !== "ILS"){
    h += rate > 0 ? '<div class="sumrow"><span>שווי בשקלים</span><b class="amt">' + nis((tot || s) * rate) + '</b></div><div class="muted" style="font-size:13px">שער ' + (Math.round(rate * 1000) / 1000) + ' ₪ ל־' + esc(c) + (rnum(d.ilsTotal) > 0 ? ' (לפי החיוב בפועל)' : d.rateSrc === "saved" ? ' (השער האחרון ששמרת)' : ' (שער משוער, עדיף להזין חיוב בפועל)') + '</div>'
      : '<p class="warnline">הזן שער או את הסכום שחויב בשקלים כדי לחשב.</p>';
  }
  return h;
}
function rcDraftHtml(){
  const d = rcDraft, M = MY();
  let h = '<form class="card form" data-form="rcsave"><h2 class="full">בדיקה לפני שמירה</h2>' + mfld("rc", "store", "חנות", d.store) + mfld("rc", "date", "תאריך", d.date, {type:"date"}) +  '<div class="fld full"><label>מטבע</label><div class="kinds">' + [["ILS", "₪ שקל"], ["USD", "$ דולר"], ["EUR", "€ יורו"], ["GBP", "£ ליש״ט"]].map(c => gchip("rc-cur", 'data-c="' + c[0] + '"', c[1], d.cur === c[0])).join("") + '</div></div>' +
    mfld("rc", "total", "סכום לתשלום (" + (SYM[d.cur] || d.cur) + ")", d.total, {dec:true}) +
    (d.cur !== "ILS" ? '<div class="full muted" style="font-size:14px">הקבלה במטבע ' + esc(d.cur) + '. כדי לדעת כמה זה יצא בשקלים:</div>' + mfld("rc", "ilsTotal", "כמה חויב בשקלים (מהכרטיס, לא חובה)", d.ilsTotal, {dec:true}) + mfld("rc", "rate", "או שער (₪ ל־1 " + esc(d.cur) + ")", d.rate, {dec:true}) : '') +
    '<div class="fld full"><label>לאיזה נושא בתקציב</label><div class="kinds">' + M.cats.map(c => gchip("rc-cat", 'data-id="' + c.id + '"', esc(c.name), d.cat === c.id)).join("") + '</div></div>' +
    '<div class="full" id="rc-summary">' + rcSummaryHtml(d) + '</div>' +
    '<div class="fld full">' + gchip("rc-stock", "", "הוסף את הכמויות שזוהו למלאי", d.addStock) + '</div>' +
    '<div class="btns"><button class="cta" type="submit">שמור קבלה</button><button class="cta alt" type="button" data-act="rc-cancel">ביטול</button></div></form>';
  if (d.manual) return h;
  h += '<div class="label split"><span>שורות (' + d.items.length + ')</span><span class="muted">בסיס או פינוק, ושיוך למלאי</span></div>';
  return h + d.items.map(rcLine).join("");
}
function mRcp0(D, st, en){
  const M = rcEnsure(), s = ymd(st), e = ymd(en);
  let h = "";
  if (rcBusy) return '<div class="card"><h2>קורא את הקבלה…</h2><p class="muted" style="margin:6px 0 12px">זה לוקח כמה שניות.</p><button class="cta alt" data-act="rc-abort">ביטול</button></div>';
  if (rcDraft) return rcDraftHtml();
  h += '<div class="card"><h2>העלאת קבלה</h2><p class="muted" style="margin:6px 0 12px">צילום קבלה או צילום מסך של קבלה דיגיטלית. קבלה ארוכה אפשר לשלוח בכמה צילומים יחד.</p>' +
    '<div class="btns"><label class="cta" for="rc-file">בחר צילום או תמונה</label></div>' +
    '<input id="rc-file" class="vh" type="file" accept="image/*" multiple>' +
    (rcErr ? '<div class="err" style="margin-top:10px">' + esc(rcErr) + '</div>' : '') + '</div>';
  const recs = M.receipts.filter(r => r.date >= s && r.date <= e).sort((a, b) => a.date < b.date ? 1 : -1);
  if (!recs.length) return h + '<div class="empty">אין עדיין קבלות במחזור הזה.</div>';
  const all = recs.reduce((a, r) => a.concat(r.items), []), sums = {b:ksum(all, "b"), l:ksum(all, "l"), f:ksum(all, "f")}, tt = sums.b + sums.l + sums.f;
  const ks = ["b", "l", "f"].filter(k => sums[k] > 0 || k !== "f");
  h += '<div class="card"><h2>בסיס, פינוק ונלוות</h2>' + (tt > 0 ? '<div class="stack" role="img" aria-label="חלוקת הקניות" style="margin-top:12px">' + ks.map(k => '<i style="flex:' + Math.max(sums[k], 0.01) + ' 1 0;--gc:' + KCOL[k] + '"></i>').join("") + '</div>' : '') +
    '<div class="legend2">' + ks.map(k => '<span><span class="sw" style="--gc:' + KCOL[k] + '"></span>' + KLAB[k] + '</span><b class="amt">' + nis(sums[k]) + '</b><span class="muted">' + (tt > 0 ? Math.round(sums[k] / tt * 100) + '%' : '') + '</span>').join("") + '</div></div>';
  h += '<div class="label split"><span>קבלות המחזור (' + recs.length + ')</span><span class="amt">' + nis(recs.reduce((a, r) => a + r.total, 0)) + '</span></div>';
  recs.forEach(r => {
    const rb = ksum(r.items, "b"), rl = ksum(r.items, "l"), rf = ksum(r.items, "f"), open = rcOpen === r.id;
    h += '<div class="row"><div class="main"><button class="nm" data-act="rc-open" data-id="' + r.id + '" aria-expanded="' + open + '">' + esc(r.store || "קבלה") + ' · ' + fmtDate(pdate(r.date)) + '</button><div class="meta">' + (r.cur && r.cur !== "ILS" ? '<span>' + fcur(r.ot, r.cur) + '</span>' : '') + '<span>בסיס ' + nis(rb) + '</span><span>פינוק ' + nis(rl) + '</span>' + (rf ? '<span>נלוות ' + nis(rf) + '</span>' : '') + '</div></div><span class="amt big">' + nis(r.total) + '</span></div>';
    if (open){
      r.items.forEach(l => { h += '<div class="row sub"><span class="dot" style="background:' + KCOL[l.k || "b"] + '"></span><div class="main"><div class="nm">' + esc(l.n) + '</div>' + (l.q !== 1 ? '<div class="meta"><span>' + l.q + ' × ' + nis(l.p) + '</span></div>' : '') + '</div><span class="amt">' + nis(l.t) + '</span></div>'; });
      h += '<button class="cta bad" data-act="rc-del" data-id="' + r.id + '">' + (rcDel === r.id ? 'בטוח? לחץ שוב. ההוצאה תימחק גם היא' : 'מחק קבלה') + '</button>';
    }
  });
  return h;
}

/* ----- actions ----- */
function rcSave(){
  const d = rcDraft, M = rcEnsure();
  const rate = rcRate(d), ot = rnum(d.total) || rcSum(d);
  if (!(ot > 0)){ toast("חסר סכום לתשלום"); return; }
  if (!(rate > 0)){ toast("הזן שער או כמה חויב בשקלים"); return; }
  const wsh = rcFor ? rcEnsure().wish.find(w => w.id === rcFor) : null;
  const base = d.manual ? [{n:(wsh ? wsh.name : "") || d.store || "קנייה", q:1, p:ot, t:ot, k:"l", inv:null}] : d.items;
  const items = base.filter(x => x.n).map(x => Object.assign({}, x, {t:x.t * rate, p:x.p * rate, ot:x.t})), tot = Math.round(ot * rate * 100) / 100;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)){ toast("בחר תאריך"); return; }
  if (!M.cats.some(c => c.id === d.cat)){ toast("בחר נושא"); return; }
  homeMut(() => {
    const id = uid();
    M.receipts.push({id, date:d.date, store:d.store, total:tot, cat:d.cat, items, cur:d.cur, ot:d.cur === "ILS" ? undefined : ot, rate:d.cur === "ILS" ? undefined : rate});
    if (d.cur !== "ILS"){ if (!M.rates) M.rates = {}; M.rates[d.cur] = rate; }
    M.exps.push({id:uid(), amt:tot, cat:d.cat, note:(wsh ? wsh.name : "קבלה") + (d.store ? " · " + d.store : "") + (d.cur !== "ILS" ? " (" + fcur(ot, d.cur) + ")" : ""), date:d.date, rc:id});
    items.forEach(l => { M.map[rkey(l.n)] = {inv:l.inv || null, k:l.k}; });
    if (d.addStock) items.forEach(l => { const it = l.inv && home.items.find(i => i.id === l.inv); if (it) it.qty = (parseInt(it.qty, 10) || 0) + Math.max(1, Math.round(l.q)); });
    rcDraft = null;
    if (wsh){ wsh.bought = {date:d.date, total:tot, rc:id}; rcFor = null; app = "shop"; shopTab = "wish"; try { localStorage.setItem("app1", "shop"); } catch (e){} window.scrollTo(0, 0); }
  });
  toast(wsh ? "נרשם כנקנה · " + nis(tot) : "הקבלה נשמרה · " + nis(tot));
}
document.addEventListener("input", ev => {
  const f = ev.target && ev.target.dataset && ev.target.dataset.f;
  if (f && f.indexOf("wf.") === 0 && wf) wf[f.slice(3)] = ev.target.value;
  if (f && f.indexOf("rc.") === 0 && rcDraft){ rcDraft[f.slice(3)] = ev.target.value; if (f === "rc.total" || f === "rc.rate" || f === "rc.ilsTotal"){ const el = $("rc-summary"); if (el) el.innerHTML = rcSummaryHtml(rcDraft); } }
});
document.addEventListener("submit", ev => {
  const fm = ev.target.closest && ev.target.closest("form[data-form]");
  if (fm && fm.dataset.form === "rcsave" && rcDraft){ ev.preventDefault(); rcSave(); }
});
document.addEventListener("change", ev => {
  const el = ev.target; if (!el) return;
  if (el.id === "rc-file"){ const fs = Array.prototype.slice.call(el.files || []); el.value = ""; if (fs.length) rcRun(fs); return; }
  if (!rcDraft) return;
  if (el.dataset.rcinv != null){ const l = rcDraft.items[+el.dataset.rcinv]; if (l) l.inv = el.value || null; return; }
  if (el.dataset.rcline != null){
    const l = rcDraft.items[+el.dataset.rcline]; if (!l) return;
    l.t = rnum(el.value); l.p = l.q ? l.t / l.q : l.t; el.value = String(Math.round(l.t * 100) / 100);
    const s = $("rc-summary"); if (s) s.innerHTML = rcSummaryHtml(rcDraft);
  }
});
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  if (act.indexOf("rc-") !== 0) return;
  if (act === "rc-abort"){ if (rcCtl) rcCtl.abort(); return; }
  if (act === "rc-cancel"){ rcDraft = null; render(); return; }
  if (act === "rc-cat" && rcDraft){ rcDraft.cat = id; render(); return; }
  if (act === "rc-cur" && rcDraft){
    const c = b.dataset.c, M2 = rcEnsure(); rcDraft.cur = c;
    if (c !== "ILS"){ if (!rnum(rcDraft.rate)){ rcDraft.rate = M2.rates && M2.rates[c] ? String(M2.rates[c]) : ""; rcDraft.rateSrc = "saved"; } } 
    render(); return;
  }
  if (act === "rc-stock" && rcDraft){ rcDraft.addStock = !rcDraft.addStock; render(); return; }
  if (act === "rc-kind" && rcDraft){ const l = rcDraft.items[+b.dataset.i]; if (l) l.k = (l.k || "b") === "b" ? "l" : l.k === "l" ? "f" : "b"; render(); return; }
  if (act === "rc-ldel" && rcDraft){ rcDraft.items.splice(+b.dataset.i, 1); render(); return; }
  if (act === "rc-open"){ rcOpen = rcOpen === id ? null : id; rcDel = null; render(); return; }
  if (act === "rc-del"){
    if (rcDel !== id){ rcDel = id; render(); return; }
    const M = rcEnsure();
    homeMut(() => { M.receipts = M.receipts.filter(r => r.id !== id); M.exps = M.exps.filter(x => x.rc !== id); rcDel = null; rcOpen = null; });
  }
});
