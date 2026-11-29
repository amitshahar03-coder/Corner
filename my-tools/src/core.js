document.documentElement.lang = "he";
document.documentElement.dir = "rtl";

/* ---------- exercise catalogue ---------- */
const GROUPS = {
  legs:{n:"רגליים"}, core:{n:"ליבה"}, chest:{n:"חזה"}, arms:{n:"ידיים"}, back:{n:"גב"}
};
const GORDER = ["legs","core","chest","arms","back"];
const EX = {
  pu:{n:"שכיבות שמיכה", g:[["chest",.7],["arms",.3]], m:1},
  dpu:{n:"שכיבות יהלום", g:[["arms",.6],["chest",.4]], m:1.5},
  dip:{n:"יד אחורית (דיפס)", g:[["arms",1]], m:1.5},
  sq:{n:"סקוואטים", g:[["legs",1]], m:1},
  lg:{n:"לאנג׳ים", g:[["legs",1]], m:1.2},
  lr:{n:"הרמות רגליים", g:[["core",1]], m:1},
  cr:{n:"כפיפות בטן", g:[["core",1]], m:1},
  mc:{n:"מאונטיין קליימבר", g:[["core",1]], m:1},
  jk:{n:"אולרים", g:[["core",1]], m:1.2},
  tw:{n:"טוויסט עם 5 ק״ג", g:[["core",1]], m:1.5},
  pl:{n:"פלאנק", g:[["core",1]], m:.3, sec:true},
  sm:{n:"סופרמן", g:[["back",1]], m:2.5},
  kb:{n:"קטלבל", g:[["back",.6],["legs",.4]], m:2},
  ar:{n:"הרמות יד 5 ק״ג", g:[["arms",1]], m:1.5},
  fr:{n:"יד קדמית", g:[["arms",1]], m:2},
  pg:{n:"פינגווין בעמידה 5 ק״ג", g:[["arms",1]], m:2},
  hl:{n:"היילו", g:[["core",1]], m:2}
};

/* ---------- days 1-30, as collected ---------- */
const R = "";
const D = {
 1:"pu 2x20;sq 3x20",
 2:"pu 2x20;cr 2x20;mc 2x20;pl 2x60",
 3:"pu 3x12;sq 3x15;pl 3x45;lr 3x15",
 4:"pu 3x12;dpu 3x8;lr 3x10;tw 3x16",
 5:"pu 3x15;sq 3x20;jk 3x12;pl 3x60;tw 2x12",
 6:"pu 3x16;sq 5x20;lr 4x20",
 7:"pu 4x15;lr 4x15;cr 4x15;sq 4x15",
 8:R,
 9:"sq 2x12;dpu 2x12;lg 2x12;cr 2x12;lr 2x12;pu 4x12",
 10:R,
 11:"pu 1x25;sq 1x40;lr 1x30;dip 1x20;dpu 1x12;lg 1x20;pl 1x60;sq 1x20;tw 1x20;lr 1x15",
 12:"#סבב חימום;pu 1x10;sq 1x20;lr 1x15;lg 1x20;tw 1x20;#סבב אימון;pu 1x25;sq 1x30",
 13:"#סבב חימום;pu 1x10;sq 1x20;lr 1x15;lg 1x20;tw 1x20;#סבב אימון;pu 1x25;sq 1x30;lr 1x25;lg 1x20;tw 1x20",
 14:R,
 15:"pu 1x28;sq 1x35;lr 1x35;lg 1x20;tw 1x25;dpu 1x12;dip 1x15;sm 1x10;cr 1x12",
 16:R,
 17:"pu 1x22;sq 1x40;lr 1x40;lg 1x30;dip 1x12;sm 1x15;dpu 1x15;tw 1x30;pl 1x60;cr 1x25",
 18:R,
 19:"pu 1x25;sq 1x45;lr 1x42;dpu 1x15;sm 1x15;lg 1x20;tw 1x40;dip 1x15;cr 1x15",
 20:R,
 21:"pu 1x30;sq 1x45;lr 1x30;lg 1x24;tw 1x30;dpu 1x12;pl 1x60;sm 1x15;dip 1x12;cr 1x25",
 22:"pu 1x25;sq 1x40;lr 1x25;dip 1x15;sm 1x15;lg 1x24;dpu 1x10;cr 1x22;tw 1x20;pl 1x45",
 23:"pu 1x25;sq 1x45;lr 1x25;lg 1x24;dip 1x15;sm 1x15;tw 1x40;pl 1x60;dpu 1x15;cr 1x23",
 24:"pu 1x30;sq 1x40;lr 1x30;lg 1x24;tw 1x40;dpu 1x20;dip 1x12;pl 1x60;sm 1x10;cr 1x20",
 25:"pu 1x30;sq 1x40;lr 1x40;lg 1x30;tw 1x35;dpu 1x20;dip 1x12;sm 1x15;pl 1x75;cr 1x21",
 26:"pu 1x32;lr 1x40;sq 1x30;sm 1x22;tw 1x30;dip 1x15;cr 1x20;dpu 1x18",
 27:"pu 1x20;sq 1x22;lr 1x20;tw 1x20;pl 1x60;sm 1x12;cr 1x20;kb 1x15;hl 1x5;cr 1x20",
 28:"pu 1x20;lr 1x25;sq 1x30;sm 1x15;tw 1x32;ar 1x10;kb 1x10;fr 1x10;cr 1x20",
 29:"pu 1x30;lr 1x40;sq 1x30;sm 1x15;tw 1x30;ar 1x15;kb 1x12;fr 1x10;cr 1x20;pg 1x10",
 30:"pu 1x25;lr 1x50;fr 1x10;kb 1x20;sm 1x15;dpu 1x15;ar 1x15;tw 1x20;sq 1x20;cr 1x20"
};

/* ---------- days 31+: same templates as the spreadsheet ---------- */
const TPL = [
  [["pu",30],["dpu",20],["dip",12],["sq",40],["lg",30],["lr",40],["cr",21],["sm",15],["tw",35],["pl",75]],
  [["pu",30],["sq",30],["lr",40],["cr",20],["sm",15],["tw",30],["ar",15],["kb",12],["fr",10],["pg",10]],
  [["pu",25],["dpu",15],["sq",20],["lr",50],["cr",20],["sm",15],["tw",20],["ar",15],["kb",20],["fr",10]]
];
const TNAME = ["א","ב","ג"];
const RATE = 0.06, DELOAD = 0.8;
const cache = {};
function getDay(day){
  if (cache[day]) return cache[day];
  let info;
  if (day <= 30){
    const s = D[day];
    if (!s) info = {rest:true};
    else info = {items: s.split(";").map(p => {
      if (p[0] === "#") return {label:p.slice(1)};
      const [k, sr] = p.split(" "); const [sets, reps] = sr.split("x").map(Number);
      return {k, sets, reps};
    })};
  } else {
    const k = day - 31, w0 = Math.floor(k/7), w = w0 + 1, p = k % 7;
    if (p === 6) info = {rest:true};
    else {
      const t = (k - w0) % 3;
      const deload = (w % 4 === 0);
      const mult = (1 + RATE*(w-1)) * (deload ? DELOAD : 1);
      info = {tpl:TNAME[t], deload, items: TPL[t].map(([key, base]) => {
        const e = EX[key];
        const reps = e.sec ? Math.round(base*mult/5)*5 : Math.round(base*mult);
        return {k:key, sets:1, reps};
      })};
    }
  }
  cache[day] = info; return info;
}

/* ---------- scoring ---------- */
const GS = 70, OS = 160;
const lvlOf = (xp, s) => Math.floor((1 + Math.sqrt(1 + 4*xp/s))/2);
const needFor = (n, s) => s*n*(n-1);
const TITLES = ["מתחיל","מתאמן","מתמיד","חזק","מוצק","פלדה","ברזל","טיטניום","אגדה","על־אנושי"];
const titleOf = l => TITLES[Math.min(l-1, TITLES.length-1)];
const SPAN = 180; // days the engine can score (90 plan + continuation)

let state = {s:{}, r:{}, ts:0, last:0};
try { const raw = localStorage.getItem("plan90"); if (raw){ const o = JSON.parse(raw); if (o && o.s) state = o; } } catch(e){}

function dayStats(day, st){
  const info = getDay(day);
  if (info.rest) return {rest:true, full: !!st.r[day]};
  let total = 0, done = 0, any = false;
  info.items.forEach((it, i) => { if (it.label) return; total += it.sets; const d = Math.min(st.s[day+":"+i]||0, it.sets); done += d; if (d) any = true; });
  return {rest:false, total, done, any, full: total > 0 && done === total};
}

function compute(st){
  const g = {}; GORDER.forEach(k => g[k] = 0);
  let bonus = 0;
  const tot = {pu:0, sq:0, lr:0, pl:0};
  const flags = [];
  for (let day = 1; day <= SPAN; day++){
    const info = getDay(day);
    const ds = dayStats(day, st);
    flags[day] = ds;
    if (info.rest){ if (ds.full) bonus += 20; continue; }
    info.items.forEach((it, i) => {
      if (it.label) return;
      const n = Math.min(st.s[day+":"+i]||0, it.sets);
      if (!n) return;
      const e = EX[it.k], xp = n*it.reps*e.m;
      e.g.forEach(([grp, sh]) => g[grp] += xp*sh);
      if (tot[it.k] !== undefined) tot[it.k] += n*it.reps;
    });
    if (ds.full) bonus += 40;
  }
  const lv = {}; GORDER.forEach(k => lv[k] = lvlOf(g[k], GS));
  const sum = GORDER.reduce((a,k) => a + g[k], 0) + bonus;
  // streak over workout days only
  let run = 0, best = 0, streak = 0;
  let lastFull = 0;
  for (let day = 1; day <= SPAN; day++){
    if (flags[day].rest) continue;
    if (flags[day].full){ run++; best = Math.max(best, run); lastFull = day; streak = run; }
    else { run = 0; }
  }
  // streak counts only if no later workout day was started-but-broken before the latest full day
  let fullDays = 0; for (let d = 1; d <= SPAN; d++) if (!flags[d].rest && flags[d].full) fullDays++;
  return {g, lv, overall:sum, olv:lvlOf(sum, OS), streak, best, tot, flags, fullDays, bonus};
}

function defaultDay(){
  const c = compute(state);
  const idle = Date.now() - (state.last||0) > 14*3600*1000;
  for (let day = 1; day <= SPAN; day++){
    const f = c.flags[day];
    if (f.full) continue;
    if (f.rest && idle && state.last) continue;
    return day;
  }
  return SPAN;
}

/* ---------- ui state ---------- */
let tab = "strp", expanded = false, touched = false;
let app = "home";
try { const a = localStorage.getItem("app1"); if (a === "tasks" || a === "shop" || a === "money" || a === "workout" || a === "assistant" || a === "home") app = a; } catch(e){}
const view = {day: defaultDay()};
let syncMsg = "טוען סנכרון…";
const $ = id => document.getElementById(id);

function fmtTarget(it){
  const e = EX[it.k];
  const unit = e.sec ? "שנ׳" : "";
  if (it.sets > 1) return it.sets + " × " + it.reps + (unit ? " " + unit : "");
  return it.reps + (e.sec ? " שניות" : " חזרות");
}

function renderHero(c){
  const p = (c.overall - needFor(c.olv, OS)) / (needFor(c.olv+1, OS) - needFor(c.olv, OS));
  const circ = 2*Math.PI*32;
  const total = 90, pct = Math.min(100, Math.round(c.fullDays/total*100));
  $("hero").innerHTML =
    '<div class="ring"><svg viewBox="0 0 76 76" aria-hidden="true"><circle class="bg" cx="38" cy="38" r="32" fill="none" stroke-width="8"/>' +
    '<circle class="fg" cx="38" cy="38" r="32" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+circ.toFixed(1)+'" stroke-dashoffset="'+(circ*(1-p)).toFixed(1)+'"/></svg>' +
    '<div class="lv">'+c.olv+'</div></div>' +
    '<div><h1>רמה '+c.olv+' · '+titleOf(c.olv)+'</h1>' +
    '<div class="sub num">'+Math.round(c.overall).toLocaleString("he-IL")+' נק׳ · עוד '+Math.max(1,Math.ceil(needFor(c.olv+1, OS)-c.overall)).toLocaleString("he-IL")+' לרמה הבאה</div>' +
    '<div class="bar"><i style="width:'+(p*100).toFixed(1)+'%"></i></div></div>' +
    '<div class="stats">' +
    '<div class="stat"><b>'+c.streak+'</b><span>אימונים ברצף</span></div>' +
    '<div class="stat"><b>'+c.fullDays+'<small class="muted"> / 90</small></b><span>אימונים שהושלמו</span></div>' +
    '<div class="stat"><b>'+pct+'%</b><span>מהמסלול</span></div></div>' +
    '<div class="sync">'+syncMsg+'</div>';
}

function renderToday(c){
  const day = view.day, info = getDay(day), ds = c.flags[day];
  const week = Math.ceil(day/7);
  let h = '<div class="card"><div class="daybar">' +
    '<button class="ghost" data-act="prev" '+(day<=1?'disabled':'')+' aria-label="יום קודם">→ הקודם</button>' +
    '<div class="mid"><div class="num">יום '+day+'</div><small>שבוע '+week+(day>90?' · המשך':'')+(info.tpl?' · אימון '+info.tpl:'')+'</small></div>' +
    '<button class="ghost" data-act="next" '+(day>=SPAN?'disabled':'')+' aria-label="יום הבא">הבא ←</button></div>';
  if (info.deload) h += '<p style="margin:12px 0 0"><span class="pill warn">שבוע הורדת עומס</span> <span class="muted">הנפח ירד ל־80% כדי להתאושש.</span></p>';
  if (!info.rest){
    const pc = ds.total ? ds.done/ds.total*100 : 0;
    h += '<div class="bar"><i style="width:'+pc.toFixed(0)+'%"></i></div><div class="prog"><span>'+ds.done+' מתוך '+ds.total+' סטים</span><span>'+Math.round(pc)+'%</span></div>';
  }
  h += '</div>';
  if (info.rest){
    h += '<div class="card"><h2>יום מנוחה</h2><p class="muted" style="margin:6px 0 14px">השרירים גדלים כשהם נחים. אפשר לטייל, למתוח ולישון טוב.</p>' +
      '<button class="cta '+(ds.full?'alt':'')+'" data-act="rest" data-day="'+day+'">'+(ds.full?'נחתי · לבטל':'נחתי היום · +20 נק׳')+'</button></div>';
    $("view").innerHTML = h; return;
  }
  info.items.forEach((it, i) => {
    if (it.label){ h += '<div class="label">'+it.label+'</div>'; return; }
    const e = EX[it.k], n = Math.min(state.s[day+":"+i]||0, it.sets);
    const gk = e.g[0][0];
    const names = e.g.map(x => GROUPS[x[0]].n).join(" · ");
    h += '<div class="ex'+(n===it.sets?' done':'')+'" style="--gc:var(--c-'+gk+')">' +
      '<div class="ex-top"><b>'+e.n+'</b><span class="tgt">'+fmtTarget(it)+'</span>' +
      '<div class="tags"><span class="dot" style="background:var(--c-'+gk+')"></span>'+names+'</div></div><div class="chips">';
    if (it.sets === 1){
      h += '<button class="chip wide'+(n>=1?' on':'')+'" data-act="set" data-day="'+day+'" data-i="'+i+'" data-n="1" aria-pressed="'+(n>=1)+'">'+(n>=1?'בוצע ✓':'סימנתי')+'</button>';
    } else {
      for (let j = 1; j <= it.sets; j++)
        h += '<button class="chip'+(n>=j?' on':'')+'" data-act="set" data-day="'+day+'" data-i="'+i+'" data-n="'+j+'" aria-pressed="'+(n>=j)+'" aria-label="סט '+j+'">'+j+'</button>';
    }
    h += '</div></div>';
  });
  if (ds.full){
    h += '<div class="card done-card"><h2>יום '+day+' הושלם</h2><p class="muted" style="margin:0">+40 נק׳ בונוס על אימון מלא. כל הכבוד.</p>' +
      '<button class="cta" data-act="next">ליום הבא</button></div>';
  } else {
    h += '<button class="cta" data-act="all" data-day="'+day+'">סיימתי את כל האימון</button>';
  }
  $("view").innerHTML = h;
}

function renderLevels(c){
  let h = '<div class="card"><h2>רמות לפי אזור</h2><p class="muted" style="margin:4px 0 0">כל סט שסימנת מוסיף נקודות לאזורים שהתרגיל עובד עליהם.</p></div>';
  GORDER.forEach(k => {
    const l = c.lv[k], xp = c.g[k];
    const a = needFor(l, GS), b = needFor(l+1, GS), p = (xp - a)/(b - a);
    h += '<div class="card grp" style="--gc:var(--c-'+k+')"><h3>'+GROUPS[k].n+'<span>'+titleOf(l)+'</span></h3><div class="lvn">'+l+'</div>' +
      '<div class="bar"><i style="width:'+(p*100).toFixed(1)+'%"></i></div>' +
      '<div class="xp">'+Math.round(xp).toLocaleString("he-IL")+' / '+b.toLocaleString("he-IL")+' נק׳ לרמה '+(l+1)+'</div></div>';
  });
  const minL = Math.min(...GORDER.map(k => c.lv[k]));
  const B = [
    ["אימון ראשון", c.fullDays >= 1],
    ["3 ברצף", c.best >= 3], ["שבוע ברצף", c.best >= 7], ["14 ברצף", c.best >= 14], ["30 ברצף", c.best >= 30],
    ["500 שכיבות שמיכה", c.tot.pu >= 500], ["1,000 שכיבות שמיכה", c.tot.pu >= 1000],
    ["1,000 סקוואטים", c.tot.sq >= 1000], ["30 דקות פלאנק", c.tot.pl >= 1800],
    ["רמה 5 בכל אזור", minL >= 5]
  ];
  h += '<div class="card"><h2>הנתונים שלך</h2><div class="tot">' +
    '<div class="stat"><b>'+c.tot.pu.toLocaleString("he-IL")+'</b><span>שכיבות שמיכה</span></div>' +
    '<div class="stat"><b>'+c.tot.sq.toLocaleString("he-IL")+'</b><span>סקוואטים</span></div>' +
    '<div class="stat"><b>'+c.tot.lr.toLocaleString("he-IL")+'</b><span>הרמות רגליים</span></div>' +
    '<div class="stat"><b>'+Math.round(c.tot.pl/60)+'</b><span>דקות פלאנק</span></div></div>' +
    '<h2 style="margin-top:16px">הישגים</h2><div class="badges">' +
    B.map(([t,on]) => '<span class="badge'+(on?' on':'')+'">'+t+'</span>').join("") + '</div></div>';
  $("view").innerHTML = h;
}

function renderPath(c){
  const weeks = expanded ? 26 : 13;
  let h = '<div class="card"><h2>מסלול</h2><p class="muted" style="margin:4px 0 0">לחיצה על יום פותחת אותו. אפשר להשלים ימים שדילגת עליהם.</p><div class="weeks">';
  for (let w = 0; w < weeks; w++){
    h += '<div class="wk">שבוע '+(w+1)+'</div>';
    for (let d = w*7+1; d <= w*7+7; d++){
      const f = c.flags[d]; let cls = "cell";
      if (f.rest) cls += " rest";
      if (f.full) cls += " done"; else if (f.any) cls += " part";
      if (d === view.day) cls += " cur";
      h += '<button class="'+cls+'" data-act="go" data-day="'+d+'" aria-label="יום '+d+'">'+d+'</button>';
    }
  }
  h += '</div><div class="legend"><span>מלא = הושלם</span><span>מסגרת צהובה = התחלת</span><span>מקווקו = מנוחה</span></div>';
  h += '<button class="cta alt" style="margin-top:14px" data-act="expand">'+(expanded?'הסתר שבועות המשך':'הצג שבועות המשך (91 ואילך)')+'</button></div>';
  $("view").innerHTML = h;
}

function renderNav(){
  const nb = {tasks:taskBadge(), shop:buyCount()};
  const T = [["home","בית"],["tasks","משימות"],["assistant","עוזר"],["shop","קניות"],["money","כסף"],["workout","אימון"]];
  $("nav").innerHTML = T.map(([k,t]) => '<button data-act="app" data-app="'+k+'"'+(app===k?' aria-current="page"':'')+'>'+t+(nb[k] ? '<span class="badge-n">'+nb[k]+'</span>' : '')+'</button>').join("");
}
function renderSeg(){
  const el = $("seg"); let T = null, cur = null, act = null;
  if (app === "workout"){ T = [["strp","🧙 דף דמות"],["str","כוח"],["run","ריצה 10K"],["climb","טיפוס"]]; cur = tab; act = "tab"; }
  else if (app === "shop"){ T = [["buy","לקנות ("+buyCount()+")"],["stock","מלאי"],["wish","משאלות"]]; cur = shopTab; act = "stab"; }
  else if (app === "tasks"){ T = [["today","היום"],["plan","לוז"],["week","שבוע"],["month","חודש"],["year","שנה"],["once","מזדמן"],["all","הכול"]]; cur = taskTab; act = "ttab"; }
  else if (app === "money"){ T = [["over","סקירה"],["exp","הוצאות"],["plan","חלוקה"],["rcp","קבלות"],["pay","שכר"]]; cur = mTab; act = "mtab"; }
  if (!T){ el.hidden = true; el.innerHTML = ""; return; }
  el.hidden = false;
  el.innerHTML = T.map(([k,t]) => '<button data-act="'+act+'" data-tab="'+k+'"'+(cur===k?' aria-current="page"':'')+'>'+t+'</button>').join("");
}

function render(){
  if (app === "workout" && ["str","strp","run","climb"].indexOf(tab) < 0) tab = "strp";
  renderNav(); renderSeg();
  const hero = $("hero");
  if (app === "workout"){
    hero.hidden = true;
    if (tab === "str") renderStr(); else if (tab === "strp") renderStrP(); else if (tab === "run") renderRun(); else renderClimb();
  } else {
    hero.hidden = true;
    if (app === "home"){ if (typeof renderHome === "function") renderHome(); } else if (app === "tasks") renderTasks(); else if (app === "assistant"){ if (typeof renderAssistant === "function") renderAssistant(); } else if (app === "money") renderMoney(); else renderShop();
  }
}

/* ---------- toasts ---------- */
function toast(html, big, color){
  const el = document.createElement("div");
  el.className = "toast" + (big ? " big" : "");
  if (color) el.style.setProperty("--gc", color);
  el.innerHTML = html;
  $("toasts").appendChild(el);
  setTimeout(() => el.remove(), big ? 3600 : 1400);
  while ($("toasts").children.length > 3) $("toasts").firstChild.remove();
}

/* ---------- persistence ---------- */
let dbDoc = null, dbBusy = false, dbDirty = false, dbTimer = null;
function setSync(m){
  const t = {ok:"מסונכרן בין המכשירים", local:"נשמר רק במכשיר הזה", err:"הסנכרון נכשל, נשמר במכשיר הזה", slow:"הסנכרון איטי, ההתקדמות נשמרת במכשיר"}[m] || m;
  syncMsg = t; const el = document.querySelector(".sync"); if (el) el.textContent = t;
}
function localSave(){ try { localStorage.setItem("plan90", JSON.stringify(state)); } catch(e){} }
function queueDb(){ if (!dbDoc) return; dbDirty = true; clearTimeout(dbTimer); dbTimer = setTimeout(flushDb, 500); }
async function flushDb(){
  if (dbBusy || !dbDirty || !dbDoc) return;
  dbBusy = true; dbDirty = false;
  try { await dbDoc.set({s:state.s, r:state.r, ts:state.ts, last:state.last}); setSync("ok"); }
  catch(e){ setSync("err"); }
  dbBusy = false;
  if (dbDirty) flushDb();
}
function persist(){ state.ts = Date.now(); localSave(); queueDb(); }

async function initDb(){
  try {
    const cl = window.claude; if (!cl || !cl.use){ setSync("local"); return; }
    const [db, user] = await Promise.all([cl.use("db"), cl.use("user")]);
    if (!db || !user){ setSync("local"); return; }
    const id = await user.id(); if (!id){ setSync("local"); return; }
    dbDoc = db.doc("data/users/" + id + "/state");
    const slow = setTimeout(() => setSync("slow"), 10000);
    dbDoc.onSnapshot(snap => {
      clearTimeout(slow);
      const d = snap.exists ? snap.data() : null;
      const remoteTs = d ? (d.ts || 0) : 0;
      if (d && remoteTs > (state.ts || 0)){
        state = {s:d.s || {}, r:d.r || {}, ts:remoteTs, last:d.last || 0};
        localSave();
        if (!touched) view.day = defaultDay();
        render();
      } else if ((state.ts || 0) > remoteTs && !snap.metadata.fromCache && !snap.metadata.hasPendingWrites){
        dbDirty = true; flushDb();
      }
      if (!snap.metadata.fromCache) setSync("ok");
    }, () => { clearTimeout(slow); setSync("err"); });
  } catch(e){ setSync("local"); }
}

/* ---------- actions ---------- */
function mutate(fn){
  const before = compute(state);
  fn();
  state.last = Date.now();
  persist();
  const after = compute(state);
  render();
  const gain = Math.round(after.overall - before.overall);
  GORDER.forEach(k => {
    if (after.lv[k] > before.lv[k]) toast('<b>'+GROUPS[k].n+'</b> עלה לרמה '+after.lv[k]+' · '+titleOf(after.lv[k]), true, "var(--c-"+k+")");
  });
  if (after.olv > before.olv) toast('<b>רמה כללית '+after.olv+'</b> · '+titleOf(after.olv), true, "var(--accent)");
  if (gain > 0 && Object.keys(compute(state).flags).length) {
    const f = (v) => v.full;
    const nowFull = after.flags[view.day] && f(after.flags[view.day]) && !(before.flags[view.day] && f(before.flags[view.day]));
    toast(nowFull ? 'יום הושלם · +'+gain+' נק׳' : '+'+gain+' נק׳');
  }
}

document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act;
  if (act === "tab"){ tab = b.dataset.tab; window.scrollTo(0,0); render(); return; }
  if (act === "prev"){ touched = true; view.day = Math.max(1, view.day-1); render(); window.scrollTo(0,0); return; }
  if (act === "next"){ touched = true; view.day = Math.min(SPAN, view.day+1); tab = "today"; render(); window.scrollTo(0,0); return; }
  if (act === "go"){ touched = true; view.day = +b.dataset.day; tab = "today"; render(); window.scrollTo(0,0); return; }
  if (act === "expand"){ expanded = !expanded; render(); return; }
  if (act === "set"){
    const day = +b.dataset.day, i = +b.dataset.i, n = +b.dataset.n, key = day+":"+i;
    mutate(() => {
      const cur = state.s[key] || 0;
      const next = cur >= n ? n-1 : n;
      if (next <= 0) delete state.s[key]; else state.s[key] = next;
    });
    return;
  }
  if (act === "all"){
    const day = +b.dataset.day, info = getDay(day);
    mutate(() => { info.items.forEach((it, i) => { if (!it.label) state.s[day+":"+i] = it.sets; }); });
    return;
  }
  if (act === "rest"){
    const day = +b.dataset.day;
    mutate(() => { if (state.r[day]) delete state.r[day]; else state.r[day] = 1; });
    return;
  }
});
