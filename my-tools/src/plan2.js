/* ====== יומן v2: מקומות ונסיעות, צ׳קליסט מול לוז, יום עבודה מפורט, גרירה מהבנק ====== */

/* ---------- מקומות ונסיעות (דק׳ מהמקום למשרד במודיעין) ---------- */
function placesOf(){
  const a = AS();
  if (!Array.isArray(a.places) || !a.places.length){ a.places = [{id:"nz", n:"נס ציונה", m:25}, {id:"gd", n:"גדרה", m:45}]; a.defFrom = "nz"; }
  if (!a.defFrom || !a.places.some(p => p.id === a.defFrom)) a.defFrom = a.places[0].id;
  return a.places;
}
function placeById(id){ return placesOf().find(p => p.id === id) || null; }
function dayPlace(ds, dir){
  const o = (home.days && home.days[ds]) || {}, def = (placesOf(), AS().defFrom);
  const id = dir === "back" ? (o.to != null ? o.to : (o.from != null ? o.from : def)) : (o.from != null ? o.from : def);
  if (id === "none") return null;
  return placeById(id) || placeById(def);
}
commuteMin = function(ds, dir){
  if (!ds){ const p = placeById((placesOf(), AS().defFrom)); return p ? Math.max(0, +p.m || 0) : 0; }
  const p = dayPlace(ds, dir === "back" ? "back" : "go");
  return p ? Math.max(0, +p.m || 0) : 0;
};
/* זמני לפני/אחרי לפעילות קבועה. פעילות "ליד העבודה" (fw>0) מחשבת נסיעה לפי המקום של היום */
function actTimes(x, ds, chain){
  const fw = +x.fw || 0;
  if (!fw) return {pm:+x.pm || 0, am:+x.am || 0, pn:x.pn || "לפני", an:x.an || "אחרי"};
  const nm = String(x.n || "").replace(/\s*\(.*?\)\s*/g, "").trim(), back = dayPlace(ds, "back"), go = dayPlace(ds, "go"), sh = 15;
  const am = (back ? +back.m || 0 : 0) + sh, an = (back ? "חזרה ל" + back.n : "חזרה") + " + מקלחת";
  if (chain) return {pm:fw, am, pn:"🚗 מהעבודה ל" + nm, an};
  return {pm:go ? +go.m || 0 : 0, am, pn:"🚗 " + (go ? "מ" + go.n + " " : "") + "ל" + nm, an};
}
/* נסיעת החזרה: [התחלה, סוף, הוזזה?] או null. ברירת מחדל מיד בסוף העבודה; אפשר לגרור אותה (backAt) */
function backTrip(ds){
  const inf = dayInfo(ds); if (inf.t === "off") return null;
  const cb = commuteMin(ds, "back"); if (!cb) return null;
  const w = workOn(ds).filter(x => x[1] < 1440 && x[1] > x[0]); if (!w.length) return null;
  const we = w[w.length - 1][1], o = (home.days && home.days[ds]) || {};
  if (o.backAt != null && isFinite(+o.backAt)){ const s = Math.max(we, Math.min(1440 - cb, +o.backAt)); return [s, s + cb, true]; }
  if (typeof chainOn === "function" && chainOn(ds)) return null;
  return [we, Math.min(1440, we + cb), false];
}
/* סוף יום העבודה שאחריו אפשר "לשרשר" פעילות */
function workEnd(ds){ const w = workOn(ds).filter(x => x[1] < 1440 && x[1] > x[0] && x[0] > 0); return w.length ? w[w.length - 1][1] : null; }
function chainStart(x, ds, s0){
  if (!(+x.fw > 0)) return null;
  const we = workEnd(ds); if (we == null) return null;
  return s0 >= we - 5 && s0 <= we + commuteMin(ds, "back") + 10 ? we : null;
}
function placeChips(ds, dir){
  const o = (home.days && home.days[ds]) || {}, cur = dir === "back" ? (o.to != null ? o.to : (o.from != null ? o.from : AS().defFrom)) : (o.from != null ? o.from : AS().defFrom);
  return placesOf().map(p => '<button class="catchip" data-act="pl-place" data-dir="' + dir + '" data-v="' + p.id + '"' + (cur === p.id ? ' style="background:var(--accent);color:var(--accent-ink)"' : '') + '>' + esc(p.n) + ' · ' + p.m + '′</button>').join("") +
    '<button class="catchip" data-act="pl-place" data-dir="' + dir + '" data-v="none"' + (cur === "none" ? ' style="background:var(--accent);color:var(--accent-ink)"' : '') + '>בלי נסיעה</button>';
}
function placeHtml(ds){
  const ch = home.plan.find(b => b.d === ds && b.chain && b.st !== "cancel" && !b.aux);
  const bt = backTrip(ds), we = workEnd(ds), o = (home.days && home.days[ds]) || {};
  let when = "";
  if (bt && we != null){
    const aft = home.plan.filter(b => b.d === ds && !b.aux && b.st !== "cancel" && b.kind !== "event" && b.s >= we - 5).sort((a, b) => (a.s + a.m) - (b.s + b.m));
    const last = aft[aft.length - 1], le = last ? last.s + last.m : null;
    when = '<div class="muted" style="margin:10px 0 4px">⏱ יוצא הביתה: <b dir="ltr">' + tm(bt[0]) + '</b>' + (bt[2] ? ' (אחרי סידורים)' : ' (מיד בסוף העבודה)') + '</div><div class="wch">' +
      (bt[2] ? '<button class="catchip" data-act="pl-back" data-v="">↺ מיד בסוף העבודה</button>' : '') +
      (last && le !== bt[0] ? '<button class="catchip" data-act="pl-back" data-v="' + le + '">אחרי ' + esc(last.label.length > 18 ? last.label.slice(0, 17) + '…' : last.label) + ' · ' + tm(le) + '</button>' : '') +
      '<input type="time" data-plback="1" value="' + tm(bt[0]) + '" style="width:auto;min-height:36px" aria-label="שעת יציאה הביתה"></div>' +
      '<div class="muted" style="font-size:12px;margin-top:4px">אפשר גם לגרור את פס הנסיעה האפור בציר.</div>';
  }
  return '<div class="muted" style="margin:12px 0 4px">🚗 יוצא לעבודה מ:</div><div class="wch">' + placeChips(ds, "go") + '</div>' +
    '<div class="muted" style="margin:10px 0 4px">🏁 בסוף היום חוזר ל:</div><div class="wch">' + placeChips(ds, "back") + '</div>' + when +
    (ch ? '<div class="muted" style="font-size:13px;margin-top:6px">🔗 אחרי העבודה ישר ל' + esc(ch.label) + ' – החזרה מחושבת משם.</div>' : '');
}
function placesSettings(){
  const a = AS(), P = placesOf();
  return '<div class="muted" style="margin:10px 0 4px">מקומות ונסיעה למשרד (דק׳ לכל כיוון). ⭐ = ברירת מחדל:</div>' +
    P.map((p, i) => '<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><button class="catchip" data-act="pl-def" data-i="' + i + '" style="min-width:40px' + (a.defFrom === p.id ? ';background:var(--accent);color:var(--accent-ink)' : '') + '">' + (a.defFrom === p.id ? '⭐' : '☆') + '</button>' +
      '<input type="text" data-plf="n" data-i="' + i + '" value="' + esc(p.n) + '" style="flex:2;min-width:0">' +
      '<input type="number" min="0" step="5" data-plf="m" data-i="' + i + '" value="' + p.m + '" style="flex:1;min-width:0" aria-label="דקות">' +
      (P.length > 1 ? '<button class="catchip" data-act="pl-pdel" data-i="' + i + '">✕</button>' : '') + '</div>').join("") +
    '<button class="catchip" data-act="pl-padd" style="border-style:dashed">+ מקום</button>';
}

/* ---------- צ׳קליסט מול לוז ---------- */
function modeOf(t){ return t.mode || (kindOf(t) === "daily" ? "list" : "cal"); }
bankTasks = function(T){
  return home.tasks.filter(t => { const k = kindOf(t); return modeOf(t) !== "list" && (k === "once" || k === "weekly" || k === "monthly" || k === "yearly") && !taskDone(t, taskInfo(t, T), T) && !home.plan.some(b => b.tid === t.id && !b.done); })
    .sort((a, b) => (taskInfo(a, T).sched ? taskInfo(a, T).sched.getTime() : 9e15) - (taskInfo(b, T).sched ? taskInfo(b, T).sched.getTime() : 9e15));
};
function listShow(t, ds, ts){
  const k = kindOf(t);
  if (k === "daily") return {on:true, done:t.last === ds || (t.hist || []).indexOf(ds) >= 0};
  if (k === "once"){
    if (t.done) return {on:t.doneAt === ds, done:true};
    if (t.due) return {on:t.due === ds || (t.due < ds && ds === ts), done:false, late:t.due < ds};
    return {on:ds === ts, done:false};
  }
  const inf = taskInfo(t, pdate(ds));
  if (inf.status === "done") return {on:t.last === ds, done:true};
  if (inf.status === "today") return {on:true, done:false};
  if (ds === ts && (inf.status === "late" || inf.status === "week" || (k === "monthly" && !inf.sched))) return {on:true, done:false, late:inf.status === "late"};
  return {on:false};
}
function listItems(ds, work){
  const ts = ymd(todayDate());
  return home.tasks.filter(t => modeOf(t) === "list" && ((catOfTask(t) === "עבודה") === !!work)).map(t => ({t, v:listShow(t, ds, ts)})).filter(x => x.v.on)
    .sort((a, b) => (a.v.done - b.v.done) || ((b.v.late ? 1 : 0) - (a.v.late ? 1 : 0)));
}
function listHtml(ds, work){
  const ts = ymd(todayDate()), can = ds === ts, its = listItems(ds, work);
  let h = its.map(({t, v}) => '<div class="row' + (v.done ? ' done' : '') + '" style="min-height:44px;padding:6px 10px">' +
    '<button class="chk' + (v.done ? ' on' : '') + '" data-act="pl-chk" data-id="' + t.id + '"' + (can ? '' : ' disabled style="opacity:.4"') + ' aria-pressed="' + !!v.done + '" aria-label="סמן">' + (v.done ? '✓' : '') + '</button>' +
    '<div class="main"><div class="nm" style="font-size:15px' + (v.done ? ';text-decoration:line-through;opacity:.6' : '') + '">' + esc(t.text) + '</div>' +
    '<div class="meta">' + (kindOf(t) === "daily" ? '<span>כל יום</span>' : '') + (v.late ? '<span style="color:var(--danger,#b42318)">באיחור</span>' : '') + '</div></div>' +
    '<button class="catchip" data-act="pl-mode" data-id="' + t.id + '" data-v="cal" style="min-height:30px;padding:2px 8px;font-size:12px">🗓 ללוז</button></div>').join("");
  if (!its.length) h = '<div class="muted" style="font-size:13px;padding:2px 4px 6px">' + (work ? 'אין משימות עבודה ליום הזה.' : 'אין משימות לסמן ביום הזה.') + '</div>';
  h += '<div style="display:flex;gap:6px;margin-top:6px"><input type="text" data-plin="' + (work ? "w" : "p") + '" placeholder="' + (work ? 'להוסיף משימת עבודה ליום…' : 'להוסיף משהו לסמן היום…') + '" autocomplete="off" style="flex:1;min-width:0"><button class="catchip" data-act="pl-add" data-w="' + (work ? 1 : 0) + '">הוסף</button></div>';
  return h;
}
function dayLists(ds, T){
  const inf = dayInfo(ds), work = workOn(ds).filter(w => w[1] > w[0]);
  let h = "";
  if (inf.t !== "off" && work.length){
    const ws = work[0][0], we = work[work.length - 1][1];
    const mt = home.plan.filter(b => b.d === ds && !b.aux && b.st !== "cancel" && b.kind !== "event" && b.s < we && b.s + b.m > ws).sort((a, b) => a.s - b.s);
    h += '<div class="card" style="border-inline-start:6px solid #4a78b5"><div class="label split" style="padding:0 0 6px"><span>💼 יום העבודה <span dir="ltr" style="display:inline-block">' + tm(ws) + '–' + tm(Math.min(we, 1440)) + '</span></span><button class="catchip" data-act="pl-meet" style="min-height:30px;padding:2px 10px">+ ישיבה / פגישה</button></div>' +
      (mt.length ? mt.map(b => '<div class="row" style="min-height:40px;padding:4px 10px;border-inline-start:4px solid ' + catInfo(catOfBlock(b)).c + (b.done ? ';opacity:.6' : '') + '"><div class="main"><button class="nm" data-act="as-edit" data-id="' + b.id + '" style="font-size:15px;text-align:start">' + (b.done ? '✓ ' : '') + esc(b.label) + '</button></div><span class="amt" dir="ltr" style="font-size:13px">' + tm(b.s) + '–' + tm(Math.min(b.s + b.m, 1440)) + '</span></div>').join("")
        : '<div class="muted" style="font-size:13px;padding:2px 4px 6px">אין עדיין ישיבות. נגיעה בשטח הכחול בציר מוסיפה גם.</div>') +
      '<div class="muted" style="margin:10px 0 4px;font-weight:700">✅ להספיק בעבודה היום</div>' + listHtml(ds, true) + '</div>';
  }
  h += '<div class="card"><div class="label split" style="padding:0 0 6px"><span>✅ צ׳קליסט ' + (ds === ymd(T) ? 'להיום' : 'ליום ' + DAYF[pdate(ds).getDay()]) + '</span><span class="muted" style="font-size:12px">בלי שעה – רק לסמן</span></div>' + listHtml(ds, false) + '</div>';
  return h;
}

/* ---------- אימוני כוח בבנק ---------- */
function strBankItems(){
  if (typeof ST !== "function" || typeof STX_ORDER === "undefined") return [];
  const d = ST(), L = d.lvl, catsDone = STX_ORDER.slice(0, 5).filter(k => d.lvDone[k]).length, wk = ymd(weekStart(todayDate()));
  return STX_ORDER.filter(k => !d.lvDone[k] && (k !== "boss" || catsDone === 5)).filter(k => !home.plan.some(b => b.stk === "str:" + wk + ":" + L + ":" + k && b.st !== "cancel")).map(k => ({k:"str", key:k, L}));
}
const STR_MIN = 50;
function strLabel(k, L){ const S = STX_SESS[k]; return S.ico + ' ' + (k === "boss" ? "קרב בוס" : S.n) + ' · שלב ' + L + ' ' + STX_LOC[S.loc][0]; }
function plStr(k, d, s){
  const ST0 = ST(), L = ST0.lvl, wk = ymd(weekStart(todayDate())), key = "str:" + wk + ":" + L + ":" + k, id = uid(), act = AS().acts.find(x => /כושר/.test(x.n)) || {am:15, an:"מקלחת"}, am = +act.am || 15;
  home.plan = home.plan.filter(b => !(b.stk === key || (b.link && home.plan.some(x => x.id === b.link && x.stk === key))));
  home.plan.push({id, tid:null, label:strLabel(k, L), note:"אימון כוח מהמפה – פותחים בלשונית אימון", d, s, m:STR_MIN, step:null, kind:"task", done:false, cat:"ספורט", stk:key});
  if (am) home.plan.push({id:uid(), tid:null, label:act.an || "מקלחת", d, s:s + STR_MIN, m:am, step:null, kind:"task", done:false, aux:true, link:id, cat:"ספורט"});
  return "שובץ: " + strLabel(k, L) + " · " + DAYF[pdate(d).getDay()] + " " + tm(s);
}
/* ריצה/טיפוס מהתוכנית בשעה מדויקת (גרירה) */
function plSess(run, i, d, s0){
  const list = run ? RUN_PLAN[Math.min(Math.max(1, RUN().wk), 12) - 1] : CLIMB_PLAN.find(p => p.w.indexOf(climbWeek()) >= 0).s, sv = list[i]; if (!sv) return "";
  const act = sportAct(run), cs = run ? null : chainStart(act, d, s0), chain = cs != null, at = run ? {pm:+act.pm || 0, am:+act.am || 0, pn:act.pn || "נסיעה", an:act.an || "מקלחת"} : actTimes(act, d, chain);
  const s = chain ? cs : s0, m = sessMin(run, sv), key = sessKey(run ? "run" : "climb", i), id = uid(), cat = run ? "ספורט" : (act.cat || "תחביב");
  home.plan = home.plan.filter(b => !(b.sess === key || (b.link && home.plan.some(x => x.id === b.link && x.sess === key))));
  const label = (run ? "🏃 " : "🧗 ") + sv[0] + (run ? " · " + sv[1] + " ק״מ" : "");
  if (at.pm) home.plan.push({id:uid(), tid:null, label:at.pn, d, s, m:at.pm, step:null, kind:"task", done:false, aux:true, link:id, cat, chain});
  home.plan.push({id, tid:null, label, note:run ? sv[2] : sv[1], d, s:s + at.pm, m, step:null, kind:"task", done:false, cat, sess:key, chain});
  if (at.am) home.plan.push({id:uid(), tid:null, label:at.an, d, s:s + at.pm + m, m:at.am, step:null, kind:"task", done:false, aux:true, link:id, cat});
  return "שובץ: " + label + " · " + tm(s) + (chain ? " (ישר מהעבודה)" : "");
}

/* ---------- לחיצות ---------- */
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act^='pl-']"); if (!b) return;
  const a = b.dataset.act, ds = aDay || ymd(todayDate());
  if (a === "pl-place"){ const o = {}; o[b.dataset.dir === "back" ? "to" : "from"] = b.dataset.v; setDay(ds, o); return; }
  if (a === "pl-back"){ const v = b.dataset.v; homeMut(() => { const o = Object.assign({}, home.days[ds] || {}, dayInfo(ds)); if (v === "") delete o.backAt; else o.backAt = +v; home.days[ds] = o; }); return; }
  if (a === "pl-bsub"){ aBankSub = aBankSub === b.dataset.v ? "" : b.dataset.v; render(); return; }
  if (a === "pl-def"){ const p = placesOf()[+b.dataset.i]; if (p) homeMut(() => { AS().defFrom = p.id; }); return; }
  if (a === "pl-padd"){ homeMut(() => { placesOf().push({id:uid(), n:"מקום חדש", m:30}); }); return; }
  if (a === "pl-pdel"){ const P = placesOf(), p = P[+b.dataset.i]; if (p && P.length > 1) homeMut(() => { P.splice(+b.dataset.i, 1); }); return; }
  if (a === "pl-chk"){ const t = home.tasks.find(x => x.id === b.dataset.id); if (t) homeMut(() => { toggleTask(t); }); return; }
  if (a === "pl-mode"){
    const t = home.tasks.find(x => x.id === b.dataset.id); if (!t) return;
    homeMut(() => { t.mode = b.dataset.v; aMsg = b.dataset.v === "list" ? "עבר לצ׳קליסט: " + esc(t.text) : "עבר לבנק – אפשר לגרור ללוז: " + esc(t.text); if (b.dataset.v === "cal"){ aBankOpen = catOfTask(t); if (kindOf(t) === "daily") t.dur = t.dur || 15; } });
    return;
  }
  if (a === "pl-add"){
    const w = b.dataset.w === "1", inp = document.querySelector('[data-plin="' + (w ? "w" : "p") + '"]'), text = inp ? (inp.value || "").trim() : "";
    if (!text){ if (inp) inp.focus(); return; }
    const cat = w ? "עבודה" : (kwCat(text) || "אחר"), area = w ? "עבודה" : (Object.keys(AREA2CAT).find(k => AREA2CAT[k] === cat) || (DEF_AREAS.indexOf(cat) >= 0 ? cat : "אחר"));
    homeMut(() => { home.tasks.push({id:uid(), text, kind:"once", due:ds, area, cat, dur:15, mode:"list", done:false, hist:[], last:""}); });
    setTimeout(() => { const i2 = document.querySelector('[data-plin="' + (w ? "w" : "p") + '"]'); if (i2) i2.focus(); }, 30);
    return;
  }
  if (a === "pl-meet"){
    const g = workGaps(ds).find(x => x[1] - x[0] >= 15), s = g ? Math.ceil(g[0] / 15) * 15 : (workOn(ds)[0] || [540])[0];
    aForm = {d:ds, s, e:s + 30, title:"", tid:"", cat:"עבודה"}; aEdit = ""; render();
    setTimeout(() => { const f = document.querySelector('[data-as="f-title"]'); if (f){ f.scrollIntoView({behavior:"smooth", block:"center"}); f.focus(); } }, 30);
    return;
  }
  if (a === "pl-str"){ const d = b.dataset.d, s = +b.dataset.s; homeMut(() => { aMsg = plStr(b.dataset.k, d, s); }); return; }
  if (a === "pl-sess"){ const d = b.dataset.d, s = +b.dataset.s; homeMut(() => { aMsg = plSess(b.dataset.sport === "run", +b.dataset.i, d, s) || "לא נמצא האימון."; }); return; }
});
document.addEventListener("keydown", ev => { const t = ev.target; if (ev.key === "Enter" && t && t.dataset && t.dataset.plin){ ev.preventDefault(); const btn = document.querySelector('[data-act="pl-add"][data-w="' + (t.dataset.plin === "w" ? 1 : 0) + '"]'); if (btn) btn.click(); } });
document.addEventListener("change", ev => {
  const t = ev.target, dd = t && t.dataset; if (!dd || !dd.plback || !t.value) return;
  const [hh, mm] = t.value.split(":").map(Number), ds = aDay || ymd(todayDate());
  homeMut(() => { home.days[ds] = Object.assign({}, home.days[ds] || {}, dayInfo(ds), {backAt:hh * 60 + mm}); });
});
document.addEventListener("change", ev => {
  const t = ev.target, dd = t && t.dataset; if (!dd || !dd.plf) return;
  const p = placesOf()[+dd.i]; if (!p) return;
  homeMut(() => { if (dd.plf === "m") p.m = Math.max(0, +t.value || 0); else if (t.value.trim()) p.n = t.value.trim(); });
});

/* ---------- גרירה מהבנק ללוז: לחיצה ארוכה ואז גרירה ---------- */
let bkDrag = null, bkSkipClick = false;
(function(){ const st = document.createElement("style"); st.textContent =
  "[data-dj]{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
  ".bkghost{position:fixed;z-index:100;pointer-events:none;padding:8px 12px;border-radius:12px;color:#fff;font-weight:700;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:70vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform:translate(50%,-120%)}" +
  ".bkph{position:absolute;inset-inline:2px 30px;border:2px dashed #fff;border-radius:8px;z-index:30;pointer-events:none;color:#fff;font-size:12px;font-weight:700;padding:2px 6px;direction:ltr;text-align:end}" +
  ".bklift{outline:3px solid var(--accent);transform:scale(.98);transition:transform .15s}" +
  ".bkhint{position:fixed;left:0;right:0;top:0;z-index:99;background:var(--accent);color:var(--accent-ink);text-align:center;font-weight:700;padding:8px;pointer-events:none}";
  document.head.appendChild(st); })();
function bkStop(){
  const d = bkDrag; bkDrag = null; if (!d) return;
  clearTimeout(d.timer); cancelAnimationFrame(d.raf || 0);
  if (d.ghost) d.ghost.remove(); if (d.ph) d.ph.remove(); if (d.hint) d.hint.remove(); d.row.classList.remove("bklift");
}
function bkAt(x, y){
  const w = document.getElementById("calwrap"), g = document.getElementById("calgrid"); if (!w || !g) return null;
  const r = w.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
  const gr = g.getBoundingClientRect(), m = Math.round((y - gr.top) / CAL_H * 60 / 15) * 15;
  return {g, m:Math.max(0, Math.min(1440 - 15, m))};
}
function bkMove(x, y){
  const d = bkDrag; if (!d || !d.on) return;
  d.x = x; d.y = y;
  d.ghost.style.left = x + "px"; d.ghost.style.top = y + "px";
  const at = bkAt(x, y);
  if (at){
    if (!d.ph){ d.ph = document.createElement("div"); d.ph.className = "bkph"; d.ph.style.background = d.color; at.g.appendChild(d.ph); }
    d.ph.style.top = (at.m / 60 * CAL_H) + "px"; d.ph.style.height = Math.max(18, d.dur / 60 * CAL_H) + "px"; d.ph.textContent = tm(at.m) + "–" + tm(Math.min(1440, at.m + d.dur));
    d.ghost.textContent = d.label + " · " + tm(at.m); d.m = at.m;
  } else { if (d.ph){ d.ph.remove(); d.ph = null; } d.ghost.textContent = d.label; d.m = null; }
}
function bkLoop(){
  const d = bkDrag; if (!d || !d.on) return;
  const H = window.innerHeight, w = document.getElementById("calwrap");
  if (d.y < 90) window.scrollBy(0, -Math.ceil((90 - d.y) / 6));
  else if (d.y > H - 90) window.scrollBy(0, Math.ceil((d.y - H + 90) / 6));
  if (w){ const r = w.getBoundingClientRect(); if (d.y > r.top && d.y < r.top + 40) w.scrollTop -= 6; else if (d.y < r.bottom && d.y > r.bottom - 40) w.scrollTop += 6; }
  bkMove(d.x, d.y);
  d.raf = requestAnimationFrame(bkLoop);
}
function bkStart(){
  const d = bkDrag; if (!d) return;
  d.on = true; d.row.classList.add("bklift");
  try { if (navigator.vibrate) navigator.vibrate(25); } catch(e){}
  if (aCalMode !== "grid" || !document.getElementById("calwrap")){ aCalMode = "grid"; render(); }
  d.ghost = document.createElement("div"); d.ghost.className = "bkghost"; d.ghost.style.background = d.color; d.ghost.textContent = d.label; document.body.appendChild(d.ghost);
  d.hint = document.createElement("div"); d.hint.className = "bkhint"; d.hint.textContent = "גרור למעלה אל הציר ושחרר בשעה שאתה רוצה"; document.body.appendChild(d.hint);
  bkMove(d.x, d.y); d.raf = requestAnimationFrame(bkLoop);
}
document.addEventListener("pointerdown", ev => {
  const row = ev.target.closest && ev.target.closest("[data-dj]"); if (!row || ev.target.closest("input,select,textarea")) return;
  if (ev.pointerType === "mouse" && ev.button !== 0) return;
  bkStop();
  bkDrag = {row, raw:row.dataset.dj, pid:ev.pointerId, x0:ev.clientX, y0:ev.clientY, x:ev.clientX, y:ev.clientY, dur:+row.dataset.dm || 30, label:row.dataset.dl || "", color:row.dataset.dc || "var(--accent)", on:false};
  bkDrag.timer = setTimeout(bkStart, 380);
});
document.addEventListener("pointermove", ev => {
  const d = bkDrag; if (!d || ev.pointerId !== d.pid) return;
  if (!d.on){ if (Math.abs(ev.clientX - d.x0) > 8 || Math.abs(ev.clientY - d.y0) > 8) bkStop(); return; }
  ev.preventDefault(); d.x = ev.clientX; d.y = ev.clientY; bkMove(d.x, d.y);
}, {passive:false});
document.addEventListener("touchmove", ev => { if (bkDrag && bkDrag.on) ev.preventDefault(); }, {passive:false});
document.addEventListener("contextmenu", ev => { if (ev.target.closest && ev.target.closest("[data-dj]")) ev.preventDefault(); });
function bkDrop(){
  const d = bkDrag; if (!d) return;
  if (!d.on){ bkStop(); return; }
  bkSkipClick = true; setTimeout(() => { bkSkipClick = false; }, 400);
  const at = d.m, ds = document.getElementById("calgrid") ? document.getElementById("calgrid").dataset.d : (aDay || ymd(todayDate()));
  let o = null; try { o = JSON.parse(d.raw); } catch(e){}
  bkStop();
  if (at == null || !o){ aMsg = "לא שובץ – צריך לשחרר בתוך הציר."; render(); return; }
  const btn = document.createElement("button"); btn.style.display = "none";
  Object.keys(o).forEach(k => { if (k === "act") btn.dataset.act = o[k]; else btn.dataset[k] = o[k]; });
  btn.dataset.d = ds; btn.dataset.s = at; btn.dataset.force = "1";
  aCalScroll = null; document.body.appendChild(btn); btn.click(); btn.remove();
  setTimeout(() => { const w = document.getElementById("calwrap"); if (w){ w.scrollTop = Math.max(0, (at - 60) / 60 * CAL_H); w.scrollIntoView({behavior:"smooth", block:"center"}); } }, 40);
}
document.addEventListener("pointerup", ev => { if (bkDrag && ev.pointerId === bkDrag.pid) bkDrop(); });
document.addEventListener("pointercancel", ev => { if (bkDrag && ev.pointerId === bkDrag.pid){ if (bkDrag.on) bkDrop(); else bkStop(); } });
document.addEventListener("click", ev => { if (bkSkipClick && ev.isTrusted){ ev.stopPropagation(); ev.preventDefault(); bkSkipClick = false; } }, true);

/* ---------- ספורט בבנק: כוח / ריצה / טיפוס / אחר ---------- */
let aBankSub = "";
function sportGroups(items){
  const g = {str:[], run:[], climb:[], other:[]};
  items.forEach(x => {
    if (x.k === "str") g.str.push(x);
    else if (x.k === "run") g.run.push(x);
    else if (x.k === "climb") g.climb.push(x);
    else if (x.k === "act" && /טיפוס/.test(x.x.n)) g.climb.push(x);
    else if (x.k === "act" && /ריצ/.test(x.x.n)) g.run.push(x);
    else if (x.k === "act" && /כושר|כוח/.test(x.x.n)) g.str.push(x);
    else g.other.push(x);
  });
  return [["str", "💪 כוח", g.str], ["run", "🏃 ריצה", g.run], ["climb", "🧗 טיפוס", g.climb], ["other", "➕ אחר", g.other]].filter(x => x[2].length);
}
