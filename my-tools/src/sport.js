/* ====== ריצה 10K וקיר טיפוס ====== */
/* תוכנית 10K אישית: 2 ריצות חובה בשבוע + אחת רשות. בסיס: 2.5–3.4 ק״מ עם עצירות, קושי בעליות וכאבי רגליים */
const RUN_PLAN = [
  [["קל", 3, "ריצה-הליכה: 5′ הליכה · 6×(3′ ריצה קלה / 1′ הליכה) · 5′ הליכה"], ["ארוכה", 3.5, "ריצה-הליכה 4′/1′ עד 3.5 ק״מ, בקצב שיחה"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["קל", 3, "ריצה-הליכה: 5×(4′ ריצה / 1′ הליכה)"], ["ארוכה", 4, "ריצה-הליכה 5′/1′ עד 4 ק״מ"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["עליות", 3.5, "חימום 10′ · 5×(30″ עלייה במאמץ 7/10, הליכה למטה) · שחרור 5′"], ["ארוכה", 4.5, "ריצה-הליכה 6′/1′ עד 4.5 ק״מ"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["קל", 3, "שבוע הקלה · 25′ ברצף ככל האפשר, הליכה כשצריך"], ["ארוכה", 4, "4 ק״מ רגוע"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["עליות", 4, "חימום · 6×(40″ עלייה / הליכה למטה) · שחרור"], ["ארוכה", 5, "5 ק״מ – דקת הליכה כל 10′ מותרת"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["אינטרוולים", 4, "חימום 10′ · 6×(1′ מהיר / 2′ קל) · שחרור"], ["ארוכה", 5.5, "5.5 ק״מ בקצב שיחה"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["טמפו", 4.5, "חימום · 2×(6′ טמפו / 2′ קל) · שחרור"], ["ארוכה", 6.5, "6.5 ק״מ"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["קל", 4, "שבוע הקלה · 4 ק״מ קל"], ["ארוכה", 5, "5 ק״מ רגוע"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["עליות", 5, "חימום · 8×(45″ עלייה / הליכה למטה) · שחרור"], ["ארוכה", 7.5, "7.5 ק״מ"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["טמפו", 5, "חימום · 2×(10′ טמפו / 2′ קל) · שחרור"], ["ארוכה", 8.5, "8.5 ק״מ"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["אינטרוולים", 5, "חימום · 5×(3′ בקצב 10K / 1′30″ קל) · שחרור"], ["ארוכה", 10, "🎯 10 ק״מ ראשון – לאט, הליכות קצרות מותרות"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]],
  [["קל", 4, "קל 4 ק״מ + 4 האצות של 15″"], ["מבחן", 10, "🏁 מבחן 10 ק״מ"], ["רשות", 2.5, "רשות: 20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", 1]]
];
const CLIMB_PLAN = [
  {ph:"🌱 יסודות", w:[1, 2, 3], s:[["רגליים שקטות", "חימום · תרגילי רגליים על בעיות קלות · 6 בעיות בדרגת עבודה · נפילה נכונה · ליבה", "feet", "🦶"], ["תנועה ואיזון", "חימום · ידיים ישרות והזזת אגן · 3 סבבים של 4 בעיות קלות · אנטגוניסטים", "move", "🌀"]]},
  {ph:"🚩 בדיקה", w:[4], s:[["נפח קל", "טיפוס רגוע בדרגות נוחות – שבוע התאוששות", "easy", "🍃"], ["מבחן", "מנסים את הבעיה הכי קשה ששלחת ודרגה אחת מעליה", "test", "🏆"]]},
  {ph:"🧱 בסיס", w:[5, 6, 7], s:[["נפח ו-4×4", "חימום · 4×4 בעיות קלות ברצף · תרגיל רגליים", "vol", "🧱"], ["פרויקט ראשון", "חימום ארוך · 2–3 בעיות מעל הרמה, עד 6 ניסיונות כל אחת", "proj", "🎯"]]},
  {ph:"🚩 בדיקה", w:[8], s:[["טכניקה חופשית", "חוזרים על בעיות שאהבת ומנסים לעשות אותן שקט יותר", "move", "🌀"], ["מבחן", "הבעיה הכי קשה ששלחת + דרגה מעליה", "test", "🏆"]]},
  {ph:"⛰️ התקדמות", w:[9, 10, 11], s:[["פרויקט ועקב", "חימום · פרויקטים בדרגת עבודה+1 · 2 בעיות עם עקב", "proj", "🎯"], ["סיבולת וטכניקה", "4×4 בדרגת עבודה−1 · טרוורס 3′ · חסימה ותנועה דינמית קטנה", "endu", "🔁"]]},
  {ph:"🏁 גמר", w:[12], s:[["קל", "טיפוס כיפי, בלי לחץ", "easy", "🍃"], ["מבחן גמר", "הבעיה הכי קשה שלך + שתי דרגות מעליה", "test", "🏆"]]}
];
const V = ["V0","V1","V2","V3","V4","V5","V6","V7","V8","V9","V10"];
const FR = ["4","5a","5b","5c","6a","6a+","6b","6b+","6c","6c+","7a","7a+","7b","7b+","7c"];
let spForm = null, spMsg = "", spShotBusy = false;
function RUN(){ if (!home.run || typeof home.run !== "object") home.run = {}; const r = home.run; if (!Array.isArray(r.log)) r.log = []; if (!r.start) r.start = ""; if (r.wk == null) r.wk = 1; if (!r.v2){ r.v2 = 1; r.wk = 1; r.start = ymd(weekStart(todayDate())); } if (!r.wkStart) r.wkStart = r.start || ymd(weekStart(todayDate())); return r; }
function CLB(){ if (!home.climb || typeof home.climb !== "object") home.climb = {}; const c = home.climb; if (!Array.isArray(c.log)) c.log = []; if (!c.start) c.start = ""; if (!c.v2){ c.v2 = 1; c.wk = 1; c.start = ""; } if (!c.wk) c.wk = 1; return c; }
const fmtPace = sPerKm => isFinite(sPerKm) && sPerKm > 0 ? Math.floor(sPerKm / 60) + ":" + pad2(Math.round(sPerKm % 60)) : "–";
const fmtTime = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ":" + pad2(m) : m) + ":" + pad2(ss); };
function spark(vals, color, labels){
  if (vals.length < 2) return '<div class="muted" style="font-size:12px">צריך לפחות 2 רשומות לגרף</div>';
  const W = 300, H = 70, mx = Math.max(...vals), mn = Math.min(...vals, 0), r = mx - mn || 1;
  const pts = vals.map((v, i) => [i / (vals.length - 1) * (W - 10) + 5, H - 8 - (v - mn) / r * (H - 16)]);
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:70px" aria-hidden="true"><polyline fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" points="' + pts.map(p => p.join(",")).join(" ") + '"/>' + pts.map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + color + '"/>').join("") + '</svg>' +
    (labels ? '<div style="display:flex;justify-content:space-between;font-size:11px" class="muted"><span>' + labels[0] + '</span><span>' + labels[1] + '</span></div>' : '');
}
function runStats(){
  const r = RUN(), L = r.log.slice().sort((a, b) => a.date < b.date ? -1 : 1);
  const runs = L.filter(x => x.km > 0 && x.min > 0);
  const longest = runs.reduce((a, x) => Math.max(a, x.km), 0);
  let pred = null; runs.filter(x => x.km >= 2.4).slice(-8).forEach(x => { const t = x.min * 60 * Math.pow(10 / x.km, 1.06); if (!pred || t < pred) pred = t; });
  const T = todayDate(), ws = weekStart(T), wk = [];
  for (let i = 7; i >= 0; i--){ const s = ymd(addDays(ws, -7 * i)), e = ymd(addDays(ws, -7 * i + 6)); wk.push(runs.filter(x => x.date >= s && x.date <= e).reduce((a, x) => a + x.km, 0)); }
  const thisWeek = runs.filter(x => x.date >= ymd(ws));
  const easyPace = pred ? pred / 10 * 1.2 : null;
  return {L, runs, longest, pred, wk, thisWeek, easyPace};
}
function runAdvice(st){
  const r = RUN(), w = Math.min(r.wk, 12), plan = RUN_PLAN[w - 1], V = runVerify(w);
  if (st.L.slice(-3).some(x => /כאב/.test(x.note || ""))) return "רשמת כאב לאחרונה. כאב חד, נקודתי או כזה שמחמיר תוך ריצה – לעצור ולהתייעץ עם פיזיותרפיסט. כאב עמום שעובר – אפשר להמשיך ביעד הנוכחי בלי לעלות.";
  if (V.need === 0) return "כל ריצות החובה של שבוע " + w + " אומתו 💪" + (w < 12 ? " אפשר לעבור לשבוע " + (w + 1) + "." : " סיימת את התוכנית!");
  const nx = plan.findIndex((s, i) => !s[3] && !V.flags[i]), t = runTarget(w, plan[nx]);
  return "נשארו " + V.need + " ריצות לאמת בשבוע " + w + ". הבאה: " + plan[nx][0] + " – " + t.km + " ק״מ בקצב ממוצע עד " + fmtP(t.pace) + " (זמן עד " + fmtTime(t.time) + "). שולחים צילום מסך מ-INTVL אחרי הריצה.";
}
/* ---------- שיבוץ חכם + מדריכי אימון ---------- */
const HARD = ["אינטרוולים", "טמפו", "מבחן", "פרויקט", "כוח אצבעות", "4×4", "עליות", "פרויקט ראשון", "פרויקט ועקב", "מבחן גמר", "נפח ו-4×4"];
let spOpen = "", spGuide = "";
function sessKey(sport, i){ return sport + ":" + ymd(weekStart(todayDate())) + ":" + i; }
function sessBlock(key){ return home.plan.find(b => b.sess === key && b.st !== "cancel"); }
function sportAct(run){
  const a = AS().acts.find(x => run ? /ריצ/.test(x.n) : /טיפוס/.test(x.n)) || {pm:0, am:15, pn:"", an:"מקלחת", cat:run ? "ספורט" : "תחביב"};
  if (!run && a.fw == null) a.fw = 10;
  return a;
}
function chainOn(ds){ return home.plan.some(b => b.d === ds && b.chain && b.st !== "cancel"); }
function rangeFree(ds, s, e, ignoreBack){
  if (e > DAY_E + 60) return false;
  const d = pdate(ds), iv = [];
  home.fixed.forEach(f => { if (f.days.indexOf(d.getDay()) >= 0) iv.push([f.s, f.e]); });
  const cg = commuteMin(ds, "go");
  workOn(ds).forEach(w => iv.push([Math.max(0, w[0] - (w[0] > 0 ? cg : 0)), w[1]]));
  if (!ignoreBack){ const bt = backTrip(ds); if (bt) iv.push([bt[0], bt[1]]); }
  home.plan.forEach(b => { if (b.d === ds && b.st !== "cancel") iv.push([b.s, b.s + b.m]); });
  const li = home.days[ds], lp = home.days[ymd(addDays(d, -1))];
  if (li && li.lodge) return false;
  if (lp && lp.lodge && s < dayInfo(ds).s) return false;
  return !iv.some(([a, b]) => s < b && e > a);
}
/* מוצא את המקום הכי טוב ביום: מחזיר {s, pm, chain} או null */
function slotOn(ds, run, m){
  const T = todayDate(), today = ds === ymd(T), floor = today ? Math.ceil((nowMin() + 15) / 5) * 5 : DAY_S;
  if (ds < ymd(T)) return null;
  const act = sportAct(run), at0 = run ? {pm:+act.pm || 0, am:+act.am || 0} : actTimes(act, ds, false), am = at0.am, pm = at0.pm, inf = dayInfo(ds), work = workOn(ds).filter(w => w[1] < 1440 && w[1] > w[0]);
  // ישר מהעבודה (טיפוס, יום משרד)
  if (!run && (+act.fw || 0) > 0 && inf.t === "office" && work.length){
    const we = work[work.length - 1][1], fw = +act.fw;
    if (we >= floor && rangeFree(ds, we, we + fw + m + actTimes(act, ds, true).am, true)) return {s:we, pm:fw, chain:true};
  }
  const tot = pm + m + am, gaps = gapsOn(ds).map(g => [Math.max(g[0], floor), g[1]]).filter(g => g[1] - g[0] >= tot);
  if (!gaps.length) return null;
  const pref = work.length ? work[work.length - 1][1] : (run ? 540 : 600);
  const g = gaps.find(x => x[0] >= pref) || gaps.find(x => x[1] - tot >= pref) || gaps[gaps.length - 1];
  let s = Math.max(g[0], Math.min(pref, g[1] - tot)); s = Math.ceil(s / 5) * 5; if (s + tot > g[1]) s = g[0];
  return {s, pm, chain:false};
}
function bestDays(run, list, i){
  const T = todayDate(), ws = weekStart(T), sess = list[i], name = sess[0], m = sessMin(run, sess);
  const sched = list.map((x, k) => { const b = sessBlock(sessKey(run ? "run" : "climb", k)); return b ? {k, d:b.d, hard:HARD.indexOf(x[0]) >= 0} : null; }).filter(Boolean);
  const out = [];
  for (let k = 0; k < 7; k++){
    const ds = ymd(addDays(ws, k)), sl = slotOn(ds, run, m); if (!sl) continue;
    let sc = 0;
    sched.forEach(o => { if (o.k === i) return; const diff = Math.abs((pdate(o.d) - pdate(ds)) / 864e5); if (diff === 0) sc -= 30; else if (diff === 1) sc -= (o.hard || HARD.indexOf(name) >= 0) ? 12 : 6; if (o.k < i && o.d > ds) sc -= 8; if (o.k > i && o.d < ds) sc -= 8; });
    const other = home.plan.some(b => b.d === ds && b.sess && b.sess.indexOf(run ? "climb" : "run") === 0 && b.st !== "cancel"); if (other) sc -= 10;
    const inf = dayInfo(ds);
    if ((name === "ארוכה" || name === "מבחן" || name === "פרויקט") && inf.t === "off") sc += 8;
    if (inf.t === "field") sc -= 6;
    if (sl.chain) sc += 6;
    sc += Math.min(4, gapsOn(ds).reduce((a, g) => a + g[1] - g[0], 0) / 90);
    sc += (k - i * 2) * -0.4;
    out.push({ds, sl, sc, m});
  }
  return out.sort((a, b) => b.sc - a.sc);
}
function sessMin(run, s){ return run ? Math.round(s[1] * ((runStats().easyPace) || 420) / 60) + 15 : 90; }
function paces(){ const st = runStats(); if (!st.pred) return null; const P = st.pred / 10; return {easy:[P * 1.2, P * 1.32], tempo:[P * 0.99, P * 1.04], int:[P * 0.92, P * 0.96], race:P}; }
const pr = a => '<span dir="ltr">' + fmtPace(Math.min(a[0], a[1])) + "–" + fmtPace(Math.max(a[0], a[1])) + "</span>";
function runGuide(type){
  const p = paces(), hr = mx => Math.round(197 * mx);
  const G = {
    "קל": ["לבנות בסיס: הלב, הריאות והגידים מתרגלים לריצה. רוב הריצות שלך צריכות להיות כאלה.",
      ["5′ הליכה מהירה לחימום", "לרוץ בקצב שבו אתה יכול לדבר במשפטים מלאים", "ריצה-הליכה: הליכה של דקה היא חלק מהתוכנית, לא כישלון", "בעלייה: לקצר צעד ולהאט, ומותר ללכת", "בסוף: 5′ הליכה + 3×15 הרמות עקבים"],
      ["צעדים קצרים ומהירים, נחיתה מתחת לגוף ולא מולו", "כתפיים רפויות, ידיים ב-90°", "עדיף לאט מדי מאשר מהר מדי"],
      (p ? "קצב " + pr(p.easy) + " לק״מ · " : "") + "מאמץ 3–4 מתוך 10 · דופק " + hr(.65) + "–" + hr(.75), "סיימת והרגשת שיכולת להמשיך עוד 10 דקות."],
    "אינטרוולים": ["לשפר מהירות וכושר לב-ריאה. קצרים וקשים, עם מנוחה ביניהם.",
      ["חימום: 10′ ריצה קלה + 4 האצות של 15″", "כל קטע 'מהיר' במאמץ 8/10 – קשה אבל בשליטה", "בין הקטעים: הליכה או ריצה קלה מאוד, עד שהנשימה נרגעת", "שחרור: 5′ ריצה קלה/הליכה"],
      ["אל תפתח את הקטע הראשון מהר מדי – כל הקטעים באותו קצב", "להרים ברכיים ולהניע ידיים חזק בקטעים המהירים"],
      (p ? "קצב בקטעים " + pr(p.int) + " לק״מ · " : "") + "מאמץ 8/10 · דופק בסוף קטע " + hr(.87) + "–" + hr(.93), "הקטע האחרון היה כמעט באותו קצב כמו הראשון."],
    "טמפו": ["להעלות את הקצב שאתה יכול להחזיק לאורך זמן – זה האימון הכי חשוב ל-10 ק״מ.",
      ["חימום: 10′ ריצה קלה", "קטע הטמפו: 'נוח-קשה' – אפשר להגיד 3–4 מילים, לא משפט", "לשמור קצב אחיד מההתחלה עד הסוף", "שחרור: 5–10′ קל"],
      ["אם אתה מאט מאוד בסוף – התחלת מהר מדי", "נשימה עמוקה וקצבית"],
      (p ? "קצב " + pr(p.tempo) + " לק״מ · " : "") + "מאמץ 7/10 · דופק " + hr(.82) + "–" + hr(.88), "קצב יציב לכל אורך הקטע, ובסוף עייף אבל לא גמור."],
    "ארוכה": ["סיבולת: להרגיל את הגוף להיות הרבה זמן בתנועה. המרחק חשוב, הקצב לא.",
      ["הכי לאט מכל הריצות בשבוע", "לשתות כוס מים חצי שעה לפני", "מותר הפסקות הליכה של 1′ – העיקר להשלים את המרחק", "מעל שעה: לקחת בקבוק מים"],
      ["להתחיל לאט יותר ממה שנראה לך", "מסלול שטוח ומוכר"],
      (p ? "קצב " + pr([p.easy[0] * 1.03, p.easy[1] * 1.05]) + " לק״מ · " : "") + "מאמץ 4/10 · דופק " + hr(.65) + "–" + hr(.75), "השלמת את המרחק, והחצי השני לא היה הרבה יותר איטי מהראשון."],
    "מבחן": ["לבדוק איפה אתה עומד.",
      ["חימום 10′ קל + 3 האצות", "2 ק״מ ראשונים קצת לאט מהקצב המתוכנן", "באמצע להחזיק קצב", "ק״מ אחרון – לתת מה שנשאר"],
      ["לא לפתוח מהר", "לשתות ולאכול קל 2–3 שעות לפני"],
      (p ? "קצב מטרה " + fmtPace(p.race) + " לק״מ (" + fmtTime(p.race * 10) + ") · " : "") + "מאמץ 9/10", "החצי השני מהיר או שווה לראשון."]
  };
  G["עליות"] = ["לחזק רגליים ולב-ריאה בדיוק בנקודת החולשה שלך – העליות. קצר וקשה, עם הרבה מנוחה.",
    ["חימום: 10′ ריצה קלה או הליכה מהירה", "מוצאים עלייה מתונה של 50–100 מ׳", "עולים בריצה במאמץ 7/10 – קשה אבל לא ספרינט", "יורדים בהליכה – זו המנוחה. חוזרים לפי מספר החזרות", "שחרור: 5′ קל"],
    ["צעדים קצרים, גוף נוטה מעט קדימה מהקרסוליים", "ידיים עובדות חזק – הן 'מושכות' אותך למעלה", "מבט 10 מ׳ קדימה, לא לרגליים", "כל החזרות באותו מאמץ"],
    "מאמץ 7/10 בעלייה · דופק בסוף עלייה " + hr(.82) + "–" + hr(.9) + " · הנשימה נרגעת בירידה", "החזרה האחרונה הרגישה כמו הראשונה – ובשבועות הבאים העליות הרגילות בריצות נהיות קלות יותר."];
  G["רשות"] = ["בונוס: עוד זמן על הרגליים בלי עומס. אם עייף או כואב – מדלגים.", ["20′ ריצה קלה מאוד, או 30′ הליכה מהירה / אופניים", "בסוף: 3×15 הרמות עקבים ו-3×15 הרמות אצבעות (מחזק שוקיים)"], ["קל יותר מכל ריצה אחרת בשבוע"], "מאמץ 2–3 מתוך 10", "למחרת הרגליים מרגישות רעננות."];
  return G[type] || G["קל"];
}
function climbGuide(key){
  const v = i => V[Math.max(0, Math.min(10, i))], b = typeof clWorkGrade === "function" ? clWorkGrade() : 0;
  const warm = "חימום 15′: סיבובי מפרקים (כתפיים, פרקי ידיים, ירכיים) + 4 בעיות קלות מאוד (" + v(0) + ")";
  const G = {
    feet:["ללמוד לעמוד נכון על הרגליים – הסוד הכי גדול של מטפסים טובים. רגליים טובות = פחות כוח בידיים.",
      [warm, "תרגיל 1 – רגליים שקטות: 4 בעיות " + v(0) + ". כל רגל מונחת בלי שום רעש, ולא מזיזים אותה אחרי שהונחה. כל בעיה פעמיים", "תרגיל 2 – קצה הנעל: עומדים על הקצה של הבוהן הגדולה, לא על אמצע כף הרגל", "6 בעיות בדרגת העבודה (" + v(b) + "–" + v(b + 1) + "), מנוחה 2′ ביניהן", "נפילה נכונה ×3: מגובה נמוך, ברכיים כפופות, מתגלגלים אחורה על המזרן. לא נוחתים על ידיים ישרות", "ליבה 10′: 3×30″ פלאנק, 3×10 הרמות ברכיים"],
      ["מסתכלים על הרגל עד שהיא מונחת", "מורידים ומטפסים, לא קופצים מלמעלה", "בין בעיה לבעיה: לנער ידיים ולנשום"],
      "כמה בעיות שלחת, ודרג את 'רגליים שקטות'", "שומעים פחות רעש מהרגליים בסוף האימון מאשר בהתחלה."],
    move:["לטפס עם הגוף ולא עם הידיים: ידיים ישרות, אגן קרוב לקיר, תנועה רגועה.",
      [warm, "תרגיל 1 – ידיים ישרות: 3 בעיות " + v(0) + "–" + v(1) + ". הידיים כמו חבלים, דוחפים עם הרגליים ומזיזים את האגן", "תרגיל 2 – טוויסט: מכניסים ירך לקיר (צד הגוף לקיר) בתנועות ארוכות", "3 סבבים של 4 בעיות קלות ברצף, מנוחה 3′", "אנטגוניסטים 10′: 3×10 שכיבות סמיכה, 3×15 סיבובי כתפיים עם גומייה/בלי"],
      ["לנוח על ידיים ישרות", "לתכנן את הבעיה מלמטה לפני שעולים"],
      "דרג 'תנועה וטכניקה' ו'אחיזה'", "סיימת סבב בלי שהידיים 'נשרפו'."],
    vol:["הרבה טיפוס בדרגה נוחה – בונה סיבולת ואמות חזקות.",
      [warm, "4×4: בוחרים 4 בעיות ב-" + v(b - 1) + "–" + v(b) + ". מטפסים את 4 ברצף, יורדים רק בין בעיה לבעיה. 4 סטים, מנוחה 4′", "תרגיל רגליים שקטות על הבעיה האחרונה בכל סט", "ליבה 10′"],
      ["אם נופלים באמצע סט – לעבור לבעיה קלה יותר", "לשחרר ידיים בכל אחיזה טובה"],
      "כמה שליחות וכמה 'פאמפ' היה", "השלמת לפחות 3 סטים מלאים."],
    proj:["לנסות בעיות מעל הרמה – כך עולים דרגה.",
      ["חימום ארוך 20′ עם בעיות שעולות בהדרגה עד " + v(b), "בוחרים 2–3 בעיות ב-" + v(b + 1), "עד 6 ניסיונות לכל בעיה, מנוחה מלאה 3′ בין ניסיונות", "מפרקים את הבעיה: מתרגלים את התנועה הקשה לבד", "עקב (heel hook): לחפש בעיה עם אחיזה בגובה המותן ולהניח עליה את העקב כמו יד נוספת"],
      ["איכות ולא כמות", "לא לנסות 'בכוח' – לחפש פתרון אחר", "כאב חד באצבע = לעצור מיד"],
      "כמה ניסיונות, ואם שלחת – לסמן 🎯", "התקדמת בתנועה אחת, או שלחת."],
    endu:["סיבולת כוח – להחזיק כשהאמות 'שורפות'.",
      [warm, "4×4 ב-" + v(b - 1), "טרוורס: לטפס לרוחב הקיר 3′ בלי לרדת ×3", "חסימה: למשוך יד אחת לחזה ולהחזיק שנייה לפני שמושיטים את השנייה", "תנועה דינמית קטנה: 'קפיצונת' של יד לאחיזה טובה קרובה"],
      ["נשימה רגועה", "לנוח על ידיים ישרות"], "פאמפ ושליחות", "החזקת את כל הטרוורס."],
    test:["לבדוק התקדמות.", ["חימום ארוך 20′", "לנסות את הבעיה הכי קשה ששלחת (" + v(b) + ")", "ואז בעיה דרגה מעל (" + v(b + 1) + ")" + (b >= 1 ? " ושתיים מעל (" + v(b + 2) + ")" : ""), "מנוחה מלאה בין ניסיונות"], ["לא להתייאש – גם קרוב זו התקדמות"], "הדרגה המקסימלית ששלחת", "שלחת דרגה חדשה, או התקרבת אליה."],
    easy:["התאוששות – הגוף מתחזק במנוחה.", ["טיפוס חופשי בדרגות נוחות 45′", "10′ מתיחות לאמות, לכתפיים ולירכיים"], ["בלי פרויקטים ובלי לחץ"], "איך הגוף מרגיש", "יצאת רענן ולא עייף."]
  };
  return G[key] || G[{"נפח":"vol","טכניקה":"move","פרויקט":"proj","4×4":"vol","מעגלים":"endu","קל":"easy","מבחן":"test"}[key]] || G.easy;
}
function guideHtml(g, color){
  return '<div class="card" style="margin:-4px 0 8px;border-color:' + color + ';font-size:14px">' +
    '<div><b>🎯 המטרה:</b> ' + g[0] + '</div>' +
    '<div style="margin-top:8px"><b>📋 איך עושים:</b><ol style="margin:4px 0;padding-inline-start:20px">' + g[1].map(x => '<li>' + x + '</li>').join("") + '</ol></div>' +
    '<div style="margin-top:6px"><b>⚡ דגשים:</b><ul style="margin:4px 0;padding-inline-start:20px">' + g[2].map(x => '<li>' + x + '</li>').join("") + '</ul></div>' +
    '<div style="margin-top:6px"><b>📊 מה לבדוק:</b> ' + g[3] + '</div>' +
    '<div style="margin-top:6px"><b>✅ סימן שעשית נכון:</b> ' + g[4] + '</div></div>';
}
function runSessHtml(list, i){
  const r = RUN(), w = Math.min(Math.max(1, r.wk), 12), s = list[i], key = sessKey("run", i), b = sessBlock(key), t = runTarget(w, s), v = runVerify(w).res[i], color = "#16a34a";
  const ok = v && v.ok, gk = "run" + i;
  let h = '<div class="row" style="border-inline-start:6px solid ' + color + ';flex-wrap:wrap' + (ok ? ';background:rgba(64,192,87,.12)' : '') + '"><div class="main" style="flex:1 1 100%"><div class="nm">' + (ok ? '✅ ' : s[3] ? '⭐ ' : '') + esc(s[0]) + ' · ' + s[1] + ' ק״מ' + (s[3] ? ' (בונוס)' : '') + '</div>';
  if (t) h += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0;text-align:center">' +
    [[t.km + ' ק״מ', 'מרחק לפחות'], [fmtP(t.pace), 'קצב ממוצע – עד'], [fmtTime(t.time), 'זמן כולל – עד']].map(x => '<div style="background:var(--bg);border-radius:10px;padding:6px 2px"><div style="font-weight:800;font-size:17px" dir="ltr">' + x[0] + '</div><div class="muted" style="font-size:11px">' + x[1] + '</div></div>').join("") + '</div>';
  h += '<div class="meta"><span>' + esc(s[2]) + '</span></div>';
  if (v && v.log){ const L = v.log; h += '<div style="margin-top:6px;font-size:13px;font-weight:700;color:' + (v.ok ? '#2b8a3e' : 'var(--danger,#c92a2a)') + '">' + (v.ok ? '✅ אומת בצילום: ' : '❌ ניסיון אחרון לא עמד ביעד: ') + L.km + ' ק״מ · ' + fmtTime(L.min * 60) + ' · ' + fmtP(L.min * 60 / L.km) + '/ק״מ' + (!v.ok && t ? (L.km < t.km * 0.97 ? ' (מרחק קצר מ-' + t.km + ')' : ' (קצב איטי מ-' + fmtP(t.pace) + ')') : '') + '</div>'; }
  else if (t) h += '<div class="muted" style="margin-top:6px;font-size:13px">🔒 עובר רק עם צילום מסך שמראה שעמדת ביעד</div>';
  if (b) h += '<div style="margin-top:4px;font-size:13px">📅 שובץ: יום ' + DAYF[pdate(b.d).getDay()] + ' <span dir="ltr">' + tm(b.s) + '–' + tm(b.s + b.m) + '</span></div>';
  h += '</div></div><div class="wch" style="margin:-2px 0 8px">';
  if (!ok) h += '<label class="catchip" style="display:inline-flex;align-items:center;cursor:pointer;background:' + color + ';color:#fff;border-color:' + color + '">' + (spShotBusy ? '⏳ קורא…' : '📷 שלח צילום מסך') + '<input type="file" accept="image/*" multiple data-spshot="1" style="display:none"></label>';
  if (b) h += '<button class="catchip" data-act="sp-move" data-k="' + key + '">↔ העבר</button><button class="catchip" data-act="sp-unsched" data-k="' + key + '">✕ בטל שיבוץ</button>';
  else if (!ok){ const best = bestDays(true, list, i)[0]; if (best) h += '<button class="catchip" data-act="sp-put" data-sport="run" data-i="' + i + '" data-d="' + best.ds + '">📅 ' + DAYN[pdate(best.ds).getDay()] + ' ' + tm(best.sl.s) + '</button><button class="catchip" data-act="sp-move" data-k="' + key + '">יום אחר</button>'; }
  h += '<button class="catchip" data-act="sp-guide" data-k="' + gk + '">' + (spGuide === gk ? '▴ סגור' : '📖 איך') + '</button></div>';
  if (spOpen === key){ const opts = bestDays(true, list, i); h += '<div class="card" style="margin:-4px 0 8px"><div class="wch">' + (opts.map(o => '<button class="catchip" data-act="sp-put" data-sport="run" data-i="' + i + '" data-d="' + o.ds + '">' + DAYN[pdate(o.ds).getDay()] + ' ' + tm(o.sl.s) + '</button>').join("") || '<span class="muted">אין ימים פנויים</span>') + '</div></div>'; }
  if (spGuide === gk){ const g = runGuide(s[0]).slice(); if (t) g[3] = 'קצב ממוצע של כל הריצה עד ' + fmtP(t.pace) + ' לק״מ, ' + t.km + ' ק״מ לפחות, זמן כולל עד ' + fmtTime(t.time) + ' (כולל הליכות). דופק בריצה קלה 128–148.'; h += guideHtml(g, color); }
  return h;
}
function sessionHtml(run, list, i, logged){
  if (run) return runSessHtml(list, i);
  return climbSessHtml(list, i);
  const sport = run ? "run" : "climb", s = list[i], key = sessKey(sport, i), b = sessBlock(key), color = run ? "#16a34a" : "#7c3aed";
  const done = (b && b.done) || logged;
  const title = run ? s[0] + " · " + s[1] + " ק״מ" : s[0], desc = run ? s[2] : s[1];
  let h = '<div class="row" style="border-inline-start:6px solid ' + color + (done ? ';opacity:.65' : '') + '"><div class="main"><div class="nm">' + (done ? '✅ ' : '') + esc(title) + '</div><div class="meta"><span>' + esc(desc) + '</span></div>' +
    (b ? '<div style="margin-top:4px;font-size:13px">📅 שובץ: יום ' + DAYF[pdate(b.d).getDay()] + ' <span dir="ltr">' + tm(b.s) + '–' + tm(b.s + b.m) + '</span>' + (b.chain ? ' · ישר מהעבודה' : '') + '</div>' : '') + '</div></div>';
  const gk = sport + i;
  h += '<div class="wch" style="margin:-2px 0 8px"><button class="catchip" data-act="sp-guide" data-k="' + gk + '">' + (spGuide === gk ? '▴ סגור הסבר' : '📖 איך עושים') + '</button>';
  if (b){
    h += '<button class="catchip" data-act="sp-move" data-k="' + key + '">↔ העבר</button><button class="catchip" data-act="sp-unsched" data-k="' + key + '">✕ בטל שיבוץ</button>';
  } else if (!done){
    const best = bestDays(run, list, i)[0];
    if (best) h += '<button class="catchip" data-act="sp-put" data-sport="' + sport + '" data-i="' + i + '" data-d="' + best.ds + '" style="background:' + color + ';color:#fff;border-color:' + color + '">⭐ מומלץ: ' + DAYN[pdate(best.ds).getDay()] + ' ' + tm(best.sl.s) + (best.sl.chain ? ' (מהעבודה)' : '') + '</button><button class="catchip" data-act="sp-move" data-k="' + key + '">יום אחר</button>';
    else h += '<span class="muted" style="font-size:13px">אין השבוע חלון פנוי שמתאים</span>';
  }
  if (run) h += '<button class="catchip" data-act="sp-log" data-sport="run" data-type="' + s[0] + '" data-km="' + s[1] + '">+ רשום</button>';
  h += '</div>';
  if (spOpen === key){
    const opts = bestDays(run, list, i);
    h += '<div class="card" style="margin:-4px 0 8px"><div class="muted" style="font-size:13px;margin-bottom:4px">ימים עם מקום (הכי מתאים קודם):</div><div class="wch">' + (opts.map(o => '<button class="catchip" data-act="sp-put" data-sport="' + sport + '" data-i="' + i + '" data-d="' + o.ds + '">' + DAYN[pdate(o.ds).getDay()] + ' ' + tm(o.sl.s) + (o.sl.chain ? ' 🔗' : '') + '</button>').join("") || '<span class="muted">אין ימים פנויים</span>') + '</div></div>';
  }
  if (spGuide === gk) h += guideHtml(run ? runGuide(s[0]) : climbGuide(s[0]), color);
  return h;
}
function spPut(run, list, i, ds){
  const s = list[i], m = sessMin(run, s), sl = slotOn(ds, run, m), act = sportAct(run), key = sessKey(run ? "run" : "climb", i);
  if (!sl) return "אין מקום ביום " + DAYN[pdate(ds).getDay()] + ".";
  home.plan = home.plan.filter(b => !(b.sess === key || (b.link && home.plan.some(x => x.id === b.link && x.sess === key))));
  const at = run ? {am:+act.am || 0, pn:act.pn || "נסיעה", an:act.an || "מקלחת"} : actTimes(act, ds, sl.chain), am = at.am, cat = run ? "ספורט" : (act.cat || "תחביב"), id = uid(), label = (run ? "🏃 " : "🧗 ") + s[0] + (run ? " · " + s[1] + " ק״מ" : "");
  if (sl.pm) home.plan.push({id:uid(), tid:null, label:at.pn, d:ds, s:sl.s, m:sl.pm, step:null, kind:"task", done:false, aux:true, link:id, cat, chain:sl.chain});
  home.plan.push({id, tid:null, label, note:run ? s[2] : s[1], d:ds, s:sl.s + sl.pm, m, step:null, kind:"task", done:false, cat, sess:key, chain:sl.chain});
  if (am) home.plan.push({id:uid(), tid:null, label:at.an, d:ds, s:sl.s + sl.pm + m, m:am, step:null, kind:"task", done:false, aux:true, link:id, cat});
  return "";
}
function autoWeek(run, list){
  let n = 0;
  list.forEach((s, i) => { if (s[3] || sessBlock(sessKey(run ? "run" : "climb", i))) return; const o = bestDays(run, list, i)[0]; if (o && !spPut(run, list, i, o.ds)) n++; });
  return n;
}

/* ----- יעדים ואימות בצילום מסך ----- */
const fmtP = sec => Math.floor(sec / 60) + ":" + pad2(Math.round(sec % 60));
function runTarget(w, s){
  if (s[3]) return null;
  const easy = 510 - (w - 1) * 4;                       // 8:30 בשבוע 1 → 7:46 בשבוע 12
  let pace = easy;
  if (s[0] === "מבחן") pace = 470;                      // 10 ק״מ ב-78:20
  else if (s[0] === "ארוכה" && s[1] >= 10) pace = 485;  // 10 ק״מ ראשון ב-80:50
  else if (s[0] === "ארוכה") pace = easy + 15;
  return {km:s[1], pace, time:Math.round(s[1] * pace)};
}
function runVerify(w){
  const r = RUN(), plan = RUN_PLAN[w - 1], since = r.wkStart || "0000";
  const shots = r.log.filter(l => l.src === "shot" && l.date >= since).map(l => Object.assign({}, l, {pace:l.min * 60 / l.km}));
  const used = {}, res = plan.map(() => null);
  plan.map((s, i) => [s, i]).filter(x => !x[0][3]).sort((a, b) => b[0][1] - a[0][1]).forEach(([s, i]) => {
    const t = runTarget(w, s), ok = shots.filter(l => !used[l.id] && l.km >= t.km * 0.97 && l.pace <= t.pace + 2).sort((a, b) => a.km - b.km)[0];
    if (ok){ used[ok.id] = 1; res[i] = {ok:true, log:ok}; }
  });
  plan.forEach((s, i) => { if (!res[i] && !s[3]){ const t = runTarget(w, s), tries = shots.filter(l => !used[l.id] && l.km >= t.km * 0.6).sort((a, b) => b.date < a.date ? -1 : 1); if (tries[0]){ res[i] = {ok:false, log:tries[0]}; used[tries[0].id] = 1; } } });
  const opt = plan.findIndex(s => s[3]); if (opt >= 0){ const extra = shots.find(l => !used[l.id]); if (extra) res[opt] = {ok:true, log:extra}; }
  const need = plan.filter((s, i) => !s[3] && !(res[i] && res[i].ok)).length;
  return {res, need, flags:res.map(x => !!(x && x.ok))};
}

/* ----- ריצה כמשחק: מפת מסלול 12 שבועות ----- */
let runFx = null;
const RUN_WORLDS = [[1,'🌱 שבילי הבסיס'],[5,'⛰️ גבעות החיזוק'],[9,'🏁 הדרך ל-10K']];
const RUN_AV = ['🚶','🏃','🏃‍♂️','🦌','🐆'];
function runDoneFlags(plan, st){ return runVerify(Math.min(Math.max(1, RUN().wk), 12)).flags; }
function runTile(w, i, s, cur, flags){
  const past = w < cur, fut = w > cur, opt = !!s[3], done = past ? !opt || null : (w === cur && flags[i]);
  const boss = !opt && (s[0] === "מבחן" || (s[0] === "ארוכה" && s[1] >= 10));
  const mile = !opt && s[0] === "ארוכה" && (w === 4 || w === 8);
  const next = w === cur && i === RUN_PLAN[cur - 1].findIndex((x, k) => !x[3] && !flags[k]);
  const ico = opt ? '⭐' : boss ? (s[0] === "מבחן" ? '🏆' : '🐉') : mile ? '🚩' : s[0] === "עליות" ? '⛰️' : s[0] === "ארוכה" ? '🛣️' : s[0] === "אינטרוולים" ? '⚡' : s[0] === "טמפו" ? '🔥' : '👟';
  const pop = runFx && runFx.w === w && runFx.i === i;
  const cls = 'sttile' + (boss ? ' boss' : '') + (done ? ' done' : '') + (next ? ' next' : '') + (fut ? ' lock' : '') + (pop ? ' pop' : '');
  const label = opt ? 'בונוס' : (s[0] === "ארוכה" ? s[1] + ' ק״מ' : s[0]);
  return `<button class='${cls}' ${w === cur ? `data-act='sp-guide' data-k='run${i}'` : ''} style='${opt ? 'max-width:40px;border-style:dotted;' : ''}' aria-label='שבוע ${w} · ${s[0]} ${s[1]} ק״מ${done ? ' · הושלם' : fut ? ' · נעול' : ''}'>${fut && !boss ? '🔒' : done && !boss ? '✓' : ico}${next ? `<span class='me'>${RUN_AV[Math.min(RUN_AV.length - 1, Math.floor((cur - 1) / 3))]}</span>` : ''}<small>${label}</small></button>`;
}
function runMapHtml(st){
  const r = RUN(), cur = Math.min(Math.max(1, r.wk), 12), plan = RUN_PLAN[cur - 1], flags = runDoneFlags(plan, st);
  const world = RUN_WORLDS.slice().reverse().find(x => cur >= x[0]), pct = Math.min(100, st.longest / 10 * 100), pw = Math.min(10, Math.round(st.longest));
  let h = `<div class='stmap' style='background:linear-gradient(180deg,#0f3b2e,#1f6b3a)'><div class='sthero'><div class='stav' style='--pw:${pw}'>${RUN_AV[Math.min(RUN_AV.length - 1, Math.floor((cur - 1) / 3))]}</div><div style='flex:1;min-width:0'><div class='stworld'>${world[1]} · שבוע ${cur} מתוך 12</div><div style='font-weight:900;font-size:18px'>הכי רחוק: ${st.longest || 0} ק״מ</div><div class='sthp'><i style='width:${pct.toFixed(1)}%;background:linear-gradient(90deg,#69db7c,#ffd43b)'></i></div><div class='stworld' style='margin-top:3px'>${Math.round(pct)}% מהדרך ל-10 ק״מ · תחזית ${st.pred ? fmtTime(st.pred) : '–'} · ${st.wk[7].toFixed(1)} ק״מ השבוע</div></div></div>`;
  [cur + 2, cur + 1, cur, cur - 1].filter(w => w >= 1 && w <= 12).forEach(w => {
    const P = RUN_PLAN[w - 1], cls = 'strow' + (w % 2 ? '' : ' rev') + (w < cur ? ' past' : w > cur ? ' fog' : '');
    const tag = w === 4 ? ' · 🚩 סוף הבסיס' : w === 8 ? ' · 🚩 סוף החיזוק' : w === 11 ? ' · 🐉 10 ק״מ ראשון' : w === 12 ? ' · 🏆 מבחן' : (w === 3 || w === 5 || w === 9) ? ' · ⛰️ עליות' : '';
    h += `<div class='${cls}' style='margin-top:${w === cur + 2 ? 22 : 30}px;justify-content:space-around'><span class='stlv'>${w === cur ? '▶ ' : ''}שבוע ${w}${tag}</span>${P.map((s, i) => runTile(w, i, s, cur, flags)).join('')}</div>`;
  });
  h += `<div style='height:18px'></div><div class='stworld' style='text-align:center'>נגיעה במשבצת של השבוע = איך עושים · ⭐ = ריצת בונוס (רשות)</div>`;
  if (runFx && runFx.txt) h += `<span class='stxp'>${runFx.txt}</span>`;
  return h + `</div>`;
}
function runAfterRender(){
  if (!runFx) return;
  const fx = runFx; runFx = null;
  if (typeof stSparks === "function") setTimeout(stSparks, 60);
  if (fx.win && typeof stWin === "function") stWin(fx.win[0], fx.win[1]);
}
/* לפני/אחרי שמירת ריצה: לזהות משבצת שהושלמה, שבוע שהושלם ושיא מרחק */
function runFxBefore(){ const st = runStats(), plan = RUN_PLAN[Math.min(RUN().wk, 12) - 1]; return {flags:runDoneFlags(plan, st), longest:st.longest}; }
function runFxAfter(b4, added){
  const st = runStats(), wk = Math.min(RUN().wk, 12), plan = RUN_PLAN[wk - 1], f = runDoneFlags(plan, st), i = f.findIndex((x, k) => x && !b4.flags[k]);
  const need = plan.map((s, k) => !s[3] && !f[k]).filter(Boolean).length, wasNeed = plan.map((s, k) => !s[3] && !b4.flags[k]).filter(Boolean).length;
  let win = null;
  if (need === 0 && wasNeed > 0) win = ['🏅 שבוע ' + wk + ' הושלם!', wk < 12 ? 'אפשר לעלות לשבוע ' + (wk + 1) : 'סיימת את התוכנית!'];
  else if (st.longest > b4.longest && b4.longest > 0) win = ['🚀 שיא מרחק חדש!', st.longest + ' ק״מ – ' + Math.round(st.longest / 10 * 100) + '% מהדרך ל-10'];
  runFx = {w:wk, i:i >= 0 ? i : -1, txt:added ? '+' + added.toFixed(1) + ' ק״מ' : '', win};
}
function renderRun(){
  const r = RUN(), st = runStats(), wk = Math.min(Math.max(1, r.wk), 12), plan = RUN_PLAN[wk - 1], T = todayDate();
  let h = '';
  if (spMsg){ h += '<div class="card" style="border-color:var(--accent)">' + spMsg + '</div>'; spMsg = ""; }
  h += runMapHtml(st);
  { const P0 = RUN_PLAN[Math.min(r.wk, 12) - 1], F0 = runDoneFlags(P0, st), left = P0.filter((x, k) => !x[3] && !F0[k]).length;
    h += '<div class="card"><div style="font-size:14px">💡 ' + runAdvice(st) + '</div>' + (left === 0 && r.wk < 12 ? '<button class="catchip" data-act="sp-rwk" data-v="1" style="margin-top:8px;background:#16a34a;color:#fff;border-color:#16a34a">➡️ עוברים לשבוע ' + (r.wk + 1) + '</button>' : '') + '</div>'; }
  if (!st.runs.length && !r.start){
    h += '<div class="card"><div class="label" style="padding:0 0 6px">מאיפה מתחילים?</div><div class="muted" style="font-size:14px;margin-bottom:8px">כמה אתה מצליח לרוץ היום ברצף בלי לעצור?</div><div class="wch">' +
      [["פחות מ-2 ק״מ", 1], ["בערך 3 ק״מ", 3], ["5 ק״מ", 5], ["7 ק״מ ומעלה", 9]].map(x => '<button class="catchip" data-act="sp-rbase" data-w="' + x[1] + '">' + x[0] + '</button>').join("") + '</div></div>';
  }
  // this week's plan
  const ws = weekStart(T), from = ymd(ws);
  h += '<div class="label split"><span>האימונים של שבוע ' + wk + '</span><span class="wch" style="margin:0"><button class="catchip" data-act="sp-rwk" data-v="-1" aria-label="שבוע קודם בתוכנית">→</button>' + (runVerify(Math.min(r.wk, 12)).need === 0 ? '<button class="catchip" data-act="sp-rwk" data-v="1" aria-label="שבוע הבא בתוכנית">←</button>' : '<span class="pill">🔒</span>') + '</span></div>';
  const loggedRun = t => st.thisWeek.filter(x => x.type === t).length;
  h += '<div class="wch" style="margin:0 0 8px"><button class="catchip" data-act="sp-auto" data-sport="run">⚡ שבץ אוטומטית את כל השבוע</button></div>';
  plan.forEach((s, i) => { h += sessionHtml(true, plan, i, loggedRun(s[0]) > plan.slice(0, i).filter(p => p[0] === s[0]).length); });
  // log form
  if (spForm && spForm.sport === "run") h += runForm();
  h += '<details class="card" style="margin-top:10px"><summary style="font-weight:700">🦵 כאבי רגליים ועליות – מה עושים</summary><ul style="margin:8px 0 0;padding-inline-start:20px;font-size:14px">' +
    '<li><b>כאב בשוקיים</b> נפוץ בהתחלה: צעדים קצרים ומהירים, נחיתה מתחת לגוף ולא מולו, ולא להעלות יותר מ-10% בשבוע.</li>' +
    '<li>אחרי כל ריצה: 3×15 הרמות עקבים ו-3×15 הרמות אצבעות (גב לקיר, מרימים את קצות כפות הרגליים).</li>' +
    '<li>נעלי ריצה ולא נעלי הליכה. נעל שעברה 600–800 ק״מ – להחליף.</li>' +
    '<li><b>עליות:</b> מקצרים צעד, מורידים קצב, מניעים ידיים. מותר ללכת – אימוני העליות בתוכנית בונים את זה.</li>' +
    '<li style="color:var(--danger,#c92a2a)">כאב חד או נקודתי, נפיחות, או כאב שמחמיר תוך כדי ריצה – לעצור ולהתייעץ עם רופא או פיזיותרפיסט.</li></ul></details>';
  // progress
  h += '<div class="card" style="margin-top:12px"><div class="label" style="padding:0 0 6px">📈 ק״מ בשבוע (8 שבועות)</div>' + spark(st.wk, "#16a34a", ["לפני 8 שב׳", "השבוע"]) + '</div>';
  const pr = st.runs.filter(x => x.km >= 2).slice(-12);
  h += '<div class="card"><div class="label" style="padding:0 0 6px">⏱️ קצב לק״מ (נמוך = מהיר)</div>' + spark(pr.map(x => x.min * 60 / x.km), "#0ea5e9") + (pr.length ? '<div class="muted" style="font-size:12px">אחרון ' + fmtPace(pr[pr.length - 1].min * 60 / pr[pr.length - 1].km) + ' · הכי טוב ' + fmtPace(Math.min(...pr.map(x => x.min * 60 / x.km))) + '</div>' : '') + '</div>';
  h += '<div class="label">ריצות אחרונות</div>' + (st.L.slice(-8).reverse().map(x => '<div class="row"><div class="main"><div class="nm">' + x.km + ' ק״מ · ' + fmtTime(x.min * 60) + '</div><div class="meta"><span>' + x.date.slice(8) + '.' + x.date.slice(5, 7) + '</span><span>' + esc(x.type || "") + '</span><span>' + fmtPace(x.min * 60 / x.km) + '/ק״מ</span>' + (typeof runXpOf === 'function' ? (() => { const q = runXpOf(x); return '<span style="color:#2b8a3e;font-weight:700">+' + Object.values(q).reduce((a, v) => a + v, 0) + ' נק׳ · סיבולת +' + (q.cardio || 0) + ' · רגליים +' + (q.legs || 0) + '</span>'; })() : '') + (x.rpe ? '<span>מאמץ ' + x.rpe + '</span>' : '') + (x.src ? '<span class="pill">Strava</span>' : '') + '</div></div><button class="icon" data-act="sp-del" data-sport="run" data-id="' + x.id + '" aria-label="מחק">×</button></div>').join("") || '<div class="empty">עוד אין ריצות.</div>');
  setTasksView(h);
  runAfterRender();
}
function runForm(){
  const f = spForm;
  return '<div class="card" style="border-color:#16a34a"><div class="label split" style="padding:0 0 8px"><span>רישום ריצה</span><button class="catchip" data-act="sp-cancel">ביטול</button></div><div class="form">' +
    '<div class="fld"><label>תאריך</label><input type="date" data-spf="date" value="' + f.date + '"></div>' +
    '<div class="fld"><label>סוג</label><select data-spf="type">' + ["קל", "ארוכה", "עליות", "אינטרוולים", "טמפו", "רשות", "מבחן"].map(t => '<option' + (f.type === t ? ' selected' : '') + '>' + t + '</option>').join("") + '</select></div>' +
    '<div class="fld"><label>מרחק (ק״מ)</label><input type="number" step="0.1" min="0" inputmode="decimal" data-spf="km" value="' + (f.km || "") + '"></div>' +
    '<div class="fld"><label>זמן (דקות)</label><input type="number" step="0.5" min="0" inputmode="decimal" data-spf="min" value="' + (f.min || "") + '"></div>' +
    '<div class="fld full"><label>כמה קשה היה (1–10)</label><input type="range" min="1" max="10" data-spf="rpe" value="' + (f.rpe || 5) + '"></div>' +
    '<div class="fld full"><label>הערה</label><input type="text" data-spf="note" value="' + esc(f.note || "") + '" placeholder="איך הרגיש, כאבים, מזג אוויר"></div></div>' +
    '<button class="catchip" data-act="sp-save" style="margin-top:10px;background:#16a34a;color:#fff;border-color:#16a34a">שמור</button></div>';
}
function climbWeek(){ return Math.min(Math.max(1, CLB().wk || 1), 12); }
function gradeIdx(x){ return x.style === "חבל" ? FR.indexOf(x.top) : V.indexOf(x.top); }
/* ====== טיפוס למתחיל: 12 שבועות, נתונים אחרי כל אימון, ניקוד לפי שרירים ומיומנויות ====== */
const CL_PTS = [4, 6, 9, 13, 18, 24, 31, 39, 48, 58, 70];
const CL_MUS = [["fore", .3], ["back", .25], ["core", .15], ["legs", .15], ["shoulders", .1], ["arms", .05]];
const CL_KEYXP = {feet:[["legs", .4], ["core", .4], ["shoulders", .2]], move:[["core", .4], ["legs", .3], ["back", .3]], vol:[["fore", .4], ["back", .3], ["cardio", .3]], proj:[["fore", .5], ["back", .3], ["arms", .2]], endu:[["fore", .5], ["cardio", .3], ["back", .2]], test:[["fore", .4], ["back", .3], ["core", .3]], easy:[["cardio", .5], ["core", .5]]};
const CL_SKILLS = [["feet", "🦶 רגליים שקטות"], ["move", "🌀 תנועה וטכניקה"], ["grip", "✊ אחיזה וכוח"], ["head", "🧠 ביטחון וראש"]];
let clForm = null;
function clWorkGrade(){
  const L = CLB().log.filter(l => l.sends && typeof l.sends === "object").slice(-4);
  let g = -1; L.forEach(l => Object.keys(l.sends).forEach(k => { if (l.sends[k] > 0) g = Math.max(g, V.indexOf(k)); }));
  CLB().log.filter(l => typeof l.sends !== "object" && l.top).slice(-4).forEach(l => { g = Math.max(g, V.indexOf(l.top)); });
  return Math.max(0, g);
}
function climbDone(i){ const c = CLB(); return c.log.some(l => l.wk === c.wk && l.si === i); }
function clXp(f){
  const xp = {}, add = (k, v) => { xp[k] = (xp[k] || 0) + v; };
  let sendPts = 0; Object.keys(f.sends).forEach(g => { const i = V.indexOf(g); if (i >= 0) sendPts += (f.sends[g] || 0) * CL_PTS[i]; });
  CL_MUS.forEach(([k, w]) => add(k, sendPts * w));
  const base = 30 + Math.min(30, (+f.dur || 0) / 3);
  (CL_KEYXP[f.key] || CL_KEYXP.easy).forEach(([k, w]) => add(k, base * w));
  if (f.projTries) add("fore", Math.min(6, f.projTries) * 4), add("back", Math.min(6, f.projTries) * 2);
  if (f.projOk) add("fore", 20);
  Object.keys(xp).forEach(k => { xp[k] = Math.round(xp[k]); });
  return xp;
}
function clSkillAvg(k, n){ const L = CLB().log.filter(l => l.rate && l.rate[k]).slice(-(n || 4)); return L.length ? L.reduce((a, l) => a + l.rate[k], 0) / L.length : 0; }
function climbMapHtml(){
  const c = CLB(), cur = Math.min(Math.max(1, c.wk || 1), 12), wg = clWorkGrade(), L = c.log;
  const best = L.reduce((a, l) => { let g = l.top ? V.indexOf(l.top) : -1; if (l.sends && typeof l.sends === "object") Object.keys(l.sends).forEach(k => { if (l.sends[k] > 0) g = Math.max(g, V.indexOf(k)); }); return Math.max(a, g); }, -1);
  const ph = CLIMB_PLAN.find(p => p.w.indexOf(cur) >= 0), av = ['🧗','🧗‍♂️','🦎','🐐','🦅'][Math.min(4, Math.max(0, best))];
  let h = `<div class='stmap' style='background:linear-gradient(180deg,#2b1250,#5f3dc4)'><div class='sthero'><div class='stav' style='--pw:${Math.min(10, (best + 1) * 2)}'>${av}</div><div style='flex:1;min-width:0'><div class='stworld'>${ph.ph} · שבוע ${cur} מתוך 12</div><div style='font-weight:900;font-size:18px'>בולדר מקס׳: ${best >= 0 ? V[best] : '–'} · דרגת עבודה ${V[wg]}</div>` +
    `<div style='display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin-top:6px'>` + CL_SKILLS.map(([k, n]) => { const v = clSkillAvg(k); return `<div style='font-size:11px'>${n}<div class='sthp' style='height:6px;margin-top:2px'><i style='width:${v / 5 * 100}%;background:linear-gradient(90deg,#b197fc,#ffd43b)'></i></div></div>`; }).join('') + `</div></div></div>`;
  [cur + 2, cur + 1, cur, cur - 1].filter(w => w >= 1 && w <= 12).forEach(w => {
    const P = CLIMB_PLAN.find(p => p.w.indexOf(w) >= 0), cls = 'strow' + (w % 2 ? '' : ' rev') + (w < cur ? ' past' : w > cur ? ' fog' : '');
    h += `<div class='${cls}' style='margin-top:${w === cur + 2 ? 22 : 30}px;justify-content:space-around'><span class='stlv'>${w === cur ? '▶ ' : ''}שבוע ${w}${w === 4 || w === 8 || w === 12 ? ' · 🏆 מבחן' : ''}</span>` +
      P.s.map((s, i) => {
        const done = w < cur || (w === cur && climbDone(i)), fut = w > cur, boss = s[2] === 'test', next = w === cur && !done && P.s.findIndex((x, k) => !climbDone(k)) === i;
        return `<button class='sttile${boss ? ' boss' : ''}${done ? ' done' : ''}${next ? ' next' : ''}${fut ? ' lock' : ''}' ${w === cur ? `data-act='sp-guide' data-k='climb${i}'` : ''} aria-label='שבוע ${w} · ${s[0]}'>${fut && !boss ? '🔒' : done && !boss ? '✓' : s[3]}${next ? `<span class='me'>${av}</span>` : ''}<small>${s[0]}</small></button>`;
      }).join('') + `</div>`;
  });
  return h + `<div style='height:18px'></div><div class='stworld' style='text-align:center'>נגיעה במשבצת = איך עושים · אחרי כל אימון מזינים נתונים וצוברים נקודות</div></div>`;
}
function climbSessHtml(list, i){
  const s = list[i], key = sessKey("climb", i), b = sessBlock(key), done = climbDone(i), color = "#7c3aed", gk = "climb" + i, c = CLB();
  const lg = done ? c.log.filter(l => l.wk === c.wk && l.si === i).slice(-1)[0] : null;
  let h = '<div class="row" style="border-inline-start:6px solid ' + color + ';flex-wrap:wrap' + (done ? ';background:rgba(124,58,237,.1)' : '') + '"><div class="main" style="flex:1 1 100%"><div class="nm">' + (done ? '✅ ' : s[3] + ' ') + esc(s[0]) + '</div><div class="meta"><span>' + esc(s[1]) + '</span></div>';
  if (lg) h += '<div style="margin-top:6px;font-size:13px;font-weight:700;color:#7048e8">+' + Object.values(lg.xp || {}).reduce((a, v) => a + v, 0) + ' נק׳ · ' + Object.keys(lg.sends || {}).filter(k => lg.sends[k] > 0).map(k => lg.sends[k] + '×' + k).join(' ') + '</div>';
  if (b) h += '<div style="margin-top:4px;font-size:13px">📅 שובץ: יום ' + DAYF[pdate(b.d).getDay()] + ' <span dir="ltr">' + tm(b.s) + '–' + tm(b.s + b.m) + '</span></div>';
  h += '</div></div><div class="wch" style="margin:-2px 0 8px">';
  if (!done) h += '<button class="catchip" data-act="cl-open" data-i="' + i + '" style="background:' + color + ';color:#fff;border-color:' + color + '">✅ סיימתי – הזן נתונים</button>';
  if (b) h += '<button class="catchip" data-act="sp-move" data-k="' + key + '">↔ העבר</button><button class="catchip" data-act="sp-unsched" data-k="' + key + '">✕ בטל שיבוץ</button>';
  else if (!done){ const best = bestDays(false, list, i)[0]; if (best) h += '<button class="catchip" data-act="sp-put" data-sport="climb" data-i="' + i + '" data-d="' + best.ds + '">📅 ' + DAYN[pdate(best.ds).getDay()] + ' ' + tm(best.sl.s) + (best.sl.chain ? ' 🔗' : '') + '</button><button class="catchip" data-act="sp-move" data-k="' + key + '">יום אחר</button>'; }
  h += '<button class="catchip" data-act="sp-guide" data-k="' + gk + '">' + (spGuide === gk ? '▴ סגור' : '📖 איך עושים') + '</button></div>';
  if (spOpen === key){ const opts = bestDays(false, list, i); h += '<div class="card" style="margin:-4px 0 8px"><div class="wch">' + (opts.map(o => '<button class="catchip" data-act="sp-put" data-sport="climb" data-i="' + i + '" data-d="' + o.ds + '">' + DAYN[pdate(o.ds).getDay()] + ' ' + tm(o.sl.s) + (o.sl.chain ? ' 🔗' : '') + '</button>').join("") || '<span class="muted">אין ימים פנויים</span>') + '</div></div>'; }
  if (spGuide === gk) h += guideHtml(climbGuide(s[2]), color);
  if (clForm && clForm.si === i) h += clFormHtml();
  return h;
}
function clFormHtml(){
  const f = clForm, wg = clWorkGrade(), top = Math.min(10, Math.max(4, wg + 2)), color = "#7c3aed";
  const chips = (k, n, sel) => '<div class="wch">' + [1, 2, 3, 4, 5].map(v => '<button class="catchip" data-act="cl-rate" data-k="' + k + '" data-v="' + v + '" style="min-width:42px' + (sel === v ? ';background:' + color + ';color:#fff;border-color:' + color : '') + '">' + v + '</button>').join('') + '</div>';
  let h = '<div class="card" style="border-color:' + color + '"><div class="label split" style="padding:0 0 8px"><span>📝 סיכום האימון</span><button class="catchip" data-act="cl-cancel">ביטול</button></div>';
  h += '<div class="muted" style="font-size:13px;margin-bottom:6px">כמה בעיות שלחת (סיימת מלמטה עד למעלה בלי ליפול) בכל דרגה:</div>';
  for (let g = 0; g <= top; g++){ const k = V[g], n = f.sends[k] || 0; h += '<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line)"><b style="min-width:40px">' + k + '</b><span class="muted" style="font-size:12px">+' + CL_PTS[g] + ' נק׳ לשליחה</span><span style="display:flex;align-items:center;gap:6px"><button class="icon" data-act="cl-cnt" data-k="' + k + '" data-v="-1" aria-label="פחות ' + k + '">−</button><span class="qty" style="min-width:28px">' + n + '</span><button class="icon" data-act="cl-cnt" data-k="' + k + '" data-v="1" aria-label="עוד ' + k + '">+</button></span></div>'; }
  h += '<div class="form" style="margin-top:10px"><div class="fld"><label>ניסיונות על פרויקט</label><input type="number" min="0" data-clf="projTries" value="' + (f.projTries || '') + '"></div><div class="fld"><label>משך האימון (דק׳)</label><input type="number" min="0" step="5" data-clf="dur" value="' + f.dur + '"></div></div>';
  h += '<div class="wch" style="margin-top:6px"><button class="catchip" data-act="cl-proj" style="' + (f.projOk ? 'background:' + color + ';color:#fff;border-color:' + color : '') + '">🎯 שלחתי את הפרויקט!</button></div>';
  h += '<div class="muted" style="font-size:13px;margin:12px 0 2px">דרג את עצמך היום (1 = קשה לי, 5 = שולט):</div>';
  CL_SKILLS.forEach(([k, n]) => { h += '<div style="margin-top:6px;font-size:14px">' + n + '</div>' + chips(k, n, f.rate[k]); });
  h += '<div style="margin-top:10px;font-size:14px">💪 כמה האמות "נשרפו" (פאמפ)</div>' + '<div class="wch">' + [1, 2, 3, 4, 5].map(v => '<button class="catchip" data-act="cl-pump" data-v="' + v + '" style="min-width:42px' + (f.pump === v ? ';background:' + color + ';color:#fff;border-color:' + color : '') + '">' + v + '</button>').join('') + '</div>';
  h += '<div style="margin-top:10px;font-size:14px">🩹 כאב?</div><div class="wch">' + [["", "אין"], ["אצבעות", "אצבעות"], ["מרפק", "מרפק"], ["כתף", "כתף"], ["אחר", "אחר"]].map(([k, l]) => '<button class="catchip" data-act="cl-pain" data-v="' + k + '"' + (f.pain === k ? (k ? ' style="background:var(--danger,#c92a2a);color:#fff;border-color:var(--danger,#c92a2a)"' : ' style="background:#2b8a3e;color:#fff;border-color:#2b8a3e"') : '') + '>' + l + '</button>').join('') + '</div>';
  h += '<div class="fld full" style="margin-top:10px"><label>הערה (מה עבד, מה קשה)</label><input type="text" data-clf="note" value="' + esc(f.note || '') + '"></div>';
  const xp = clXp(f), tot = Object.values(xp).reduce((a, v) => a + v, 0);
  h += '<div style="margin-top:10px;font-weight:800;color:' + color + '">צפוי: +' + tot + ' נק׳ · ' + Object.keys(xp).filter(k => xp[k] > 0).map(k => (STX_AI[k] ? STX_AI[k][1] : k) + ' +' + xp[k]).join(' · ') + '</div>';
  return h + '<button class="cta" data-act="cl-save" style="background:' + color + '">שמור וקבל נקודות</button></div>';
}
function clAdvice(){
  const c = CLB(), last = c.log.slice(-2);
  if (last.some(l => l.pain)) return "🩹 רשמת כאב באחרונה (" + last.filter(l => l.pain).map(l => l.pain).join(", ") + "). כאב באצבעות או במרפק אצל מתחילים מגיע מעומס על הגידים, שמתחזקים לאט מהשרירים. אימון הבא קל בלבד, בלי אחיזות קטנות. כאב חד, נפיחות או \"פופ\" באצבע – לעצור ולפנות לפיזיותרפיסט.";
  const w = c.wk, P = CLIMB_PLAN.find(p => p.w.indexOf(w) >= 0), left = P.s.filter((s, i) => !climbDone(i)).length;
  if (!left) return "שבוע " + w + " הושלם 💪" + (w < 12 ? " אפשר לעבור לשבוע " + (w + 1) + "." : " סיימת את התוכנית! מתחילים סבב חדש מדרגה גבוהה יותר.");
  const weak = CL_SKILLS.map(([k, n]) => [n, clSkillAvg(k)]).filter(x => x[1] > 0).sort((a, b) => a[1] - b[1])[0];
  return "נשארו " + left + " אימונים בשבוע " + w + ". דרגת העבודה שלך: " + V[clWorkGrade()] + "." + (weak ? " החולשה שלך כרגע: " + weak[0] + " – שים עליה דגש באימון." : "");
}
function renderClimb(){
  const c = CLB();
  let h = '';
  if (spMsg){ h += '<div class="card" style="border-color:var(--accent)">' + spMsg + '</div>'; spMsg = ""; }
  if (!c.start){
    h += '<div class="stmap" style="background:linear-gradient(180deg,#2b1250,#5f3dc4)"><div style="font-size:40px;text-align:center">🧗</div><div style="font-weight:900;font-size:20px;text-align:center">תוכנית טיפוס למתחילים</div><div class="stworld" style="text-align:center;margin-top:6px">12 שבועות · 2 אימונים בשבוע · בולדר בקיר</div></div>' +
      '<div class="card"><ul style="margin:0;padding-inline-start:20px;font-size:14px"><li><b>שבועות 1–3 · יסודות:</b> רגליים שקטות, ידיים ישרות, איך ליפול נכון.</li><li><b>שבוע 4 · בדיקה</b></li><li><b>שבועות 5–7 · בסיס:</b> נפח, 4×4 קל, פרויקט ראשון.</li><li><b>שבוע 8 · בדיקה</b></li><li><b>שבועות 9–11 · התקדמות:</b> פרויקטים, עקב, סיבולת.</li><li><b>שבוע 12 · מבחן גמר</b></li></ul><div class="muted" style="font-size:13px;margin-top:8px">אחרי כל אימון מזינים כמה בעיות שלחת בכל דרגה ומדרגים 4 מיומנויות. מזה מחושבים הנקודות לכל שריר (אמות, גב, ליבה, רגליים…) ודרגת העבודה לאימון הבא.</div><button class="cta" data-act="sp-cstart" style="background:#7c3aed">🧗 מתחילים</button></div>';
    setTasksView(h); return;
  }
  h += climbMapHtml();
  const P = CLIMB_PLAN.find(p => p.w.indexOf(c.wk) >= 0), left = P.s.filter((s, i) => !climbDone(i)).length;
  h += '<div class="card"><div style="font-size:14px">💡 ' + clAdvice() + '</div>' + (!left && c.wk < 12 ? '<button class="catchip" data-act="cl-next" style="margin-top:8px;background:#7c3aed;color:#fff;border-color:#7c3aed">➡️ עוברים לשבוע ' + (c.wk + 1) + '</button>' : '') + '</div>';
  h += '<div class="label split"><span>האימונים של שבוע ' + c.wk + '</span><span class="wch" style="margin:0"><button class="catchip" data-act="sp-auto" data-sport="climb">⚡ שבץ</button></span></div>';
  P.s.forEach((s, i) => { h += climbSessHtml(P.s, i); });
  const L = c.log.slice().sort((a, b) => a.date < b.date ? -1 : 1);
  const topOf = l => { let g = l.top ? V.indexOf(l.top) : -1; if (l.sends && typeof l.sends === "object") Object.keys(l.sends).forEach(k => { if (l.sends[k] > 0) g = Math.max(g, V.indexOf(k)); }); return g; };
  const sendsOf = l => typeof l.sends === "object" ? Object.values(l.sends).reduce((a, v) => a + v, 0) : (+l.sends || 0);
  h += '<div class="card" style="margin-top:12px"><div class="label" style="padding:0 0 6px">📈 דרגה מקסימלית לאימון</div>' + spark(L.slice(-12).map(topOf), "#7c3aed") + '</div>';
  h += '<div class="card"><div class="label" style="padding:0 0 6px">🧱 בעיות שנשלחו לאימון</div>' + spark(L.slice(-12).map(sendsOf), "#c084fc") + '</div>';
  h += '<div class="card"><div class="label" style="padding:0 0 6px">⭐ מיומנויות (ממוצע 4 אימונים אחרונים)</div>' + CL_SKILLS.map(([k, n]) => { const now = clSkillAvg(k, 4), old = (() => { const A = CLB().log.filter(l => l.rate && l.rate[k]); const s = A.slice(-8, -4); return s.length ? s.reduce((a, l) => a + l.rate[k], 0) / s.length : 0; })(); return '<div style="margin-top:6px;font-size:14px;display:flex;justify-content:space-between"><span>' + n + '</span><span>' + (now ? now.toFixed(1) + '/5' : '–') + (old && now ? ' <span style="color:' + (now >= old ? '#2b8a3e' : 'var(--danger,#c92a2a)') + '">' + (now >= old ? '▲' : '▼') + '</span>' : '') + '</span></div><div style="height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin-top:3px"><div style="height:100%;width:' + (now / 5 * 100) + '%;background:#7c3aed"></div></div>'; }).join('') + '</div>';
  h += '<div class="label">אימונים אחרונים</div>' + (L.slice(-8).reverse().map(x => '<div class="row"><div class="main"><div class="nm">' + (x.k ? '🧗 ' : '') + (topOf(x) >= 0 ? V[topOf(x)] : '–') + ' · ' + sendsOf(x) + ' שליחות' + (x.xp ? ' · +' + Object.values(x.xp).reduce((a, v) => a + v, 0) + ' נק׳' : '') + '</div><div class="meta"><span>' + x.date.slice(8) + '.' + x.date.slice(5, 7) + '</span><span>' + (x.dur || 0) + ' דק׳</span>' + (x.pain ? '<span style="color:var(--danger,#c92a2a)">🩹 ' + esc(x.pain) + '</span>' : '') + '</div>' + (x.note ? '<div class="muted" style="font-size:13px">📝 ' + esc(x.note) + '</div>' : '') + '</div><button class="icon" data-act="sp-del" data-sport="climb" data-id="' + x.id + '" aria-label="מחק">×</button></div>').join("") || '<div class="empty">עוד אין אימונים.</div>');
  setTasksView(h);
  if (typeof stSparks === "function" && document.querySelector('.sttile.pop')) setTimeout(stSparks, 60);
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act^='cl-']"); if (!b) return;
  const a = b.dataset.act, c = CLB(), T = todayDate();
  if (a === "cl-open"){ const i = +b.dataset.i, P = CLIMB_PLAN.find(p => p.w.indexOf(c.wk) >= 0); clForm = {si:i, key:P.s[i][2], sends:{}, projTries:"", projOk:false, dur:75, rate:{}, pump:0, pain:"", note:""}; render(); setTimeout(() => { const f = document.querySelector('[data-act="cl-save"]'); if (f) f.closest('.card').scrollIntoView({behavior:"smooth", block:"start"}); }, 40); return; }
  if (!clForm && a !== "cl-next") return;
  if (a === "cl-cancel"){ clForm = null; render(); return; }
  if (a === "cl-cnt"){ const k = b.dataset.k; clForm.sends[k] = Math.max(0, (clForm.sends[k] || 0) + (+b.dataset.v)); render(); return; }
  if (a === "cl-rate"){ clForm.rate[b.dataset.k] = +b.dataset.v; render(); return; }
  if (a === "cl-pump"){ clForm.pump = +b.dataset.v; render(); return; }
  if (a === "cl-pain"){ clForm.pain = b.dataset.v; render(); return; }
  if (a === "cl-proj"){ clForm.projOk = !clForm.projOk; render(); return; }
  if (a === "cl-next"){ homeMut(() => { c.wk = Math.min(12, (c.wk || 1) + 1); c.wkStart = ymd(T); }); return; }
  if (a === "cl-save"){
    const f = clForm, nSends = Object.values(f.sends).reduce((x, v) => x + v, 0);
    if (CL_SKILLS.some(([k]) => !f.rate[k])){ toast('דרג את 4 המיומנויות'); return; }
    if (!nSends){ toast('סמן לפחות בעיה אחת ששלחת'); return; }
    const xp = clXp(f), tot = Object.values(xp).reduce((x, v) => x + v, 0);
    const b4 = typeof stXp === "function" ? stXp() : null;
    let top = -1; Object.keys(f.sends).forEach(k => { if (f.sends[k] > 0) top = Math.max(top, V.indexOf(k)); });
    const prevBest = c.log.reduce((m, l) => { let g = l.top ? V.indexOf(l.top) : -1; return Math.max(m, g); }, -1);
    homeMut(() => { c.log.push({id:uid(), date:ymd(T), wk:c.wk, si:f.si, k:f.key, style:"בולדר", sends:Object.assign({}, f.sends), top:V[top], projTries:+f.projTries || 0, projOk:f.projOk, dur:+f.dur || 0, rate:Object.assign({}, f.rate), pump:f.pump, pain:f.pain, note:f.note, xp}); clForm = null; });
    if (top > prevBest && prevBest >= 0 && typeof stWin === "function") stWin('🏆 דרגה חדשה: ' + V[top] + '!', '+' + tot + ' נק׳');
    else if (typeof stWin === "function") stWin('🧗 +' + tot + ' נק׳', CL_MUS.slice(0, 3).map(([k]) => (STX_AI[k] ? STX_AI[k][1] : k) + ' +' + (xp[k] || 0)).join(' · '));
    if (b4 && typeof stLv === "function"){ const a5 = stXp(); STX_ASP.forEach(x => { if (stLv(a5[x[0]]) > stLv(b4[x[0]])) toast('<b>' + x[1] + '</b> עלה לרמה ' + stLv(a5[x[0]]), true, x[2]); }); }
    return;
  }
});
document.addEventListener("input", ev => { const k = ev.target && ev.target.dataset && ev.target.dataset.clf; if (k && clForm) clForm[k] = ev.target.value; });

function spParseActs(r){
  let p = r && r.payload != null ? r.payload : r;
  if (typeof p === "string"){ try { p = JSON.parse(p); } catch(e){ p = null; } }
  if (p && !Array.isArray(p)) p = p.activities || p.data || p.items || null;
  return Array.isArray(p) ? p : [];
}
async function spStrava(){
  try {
    const mcp = await claude.use("mcp");
    if (!mcp){ spMsg = "ייבוא מ-Strava לא זמין בתצוגה הזו. פתח את הדף בתוך claude.ai."; render(); return; }
    spMsg = "מייבא מ-Strava…"; render();
    const res = await mcp.callTool("Strava", "list_activities", {per_page:50});
    const acts = spParseActs(res), r = RUN(); let n = 0;
    homeMut(() => {
      acts.forEach(a => {
        const type = a.sport_type || a.type || "";
        if (!/run/i.test(type)) return;
        const id = "s" + a.id; if (r.log.some(x => x.id === id)) return;
        const km = Math.round((+a.distance || 0) / 10) / 100, min = Math.round((+a.moving_time || 0) / 6) / 10, date = String(a.start_date_local || a.start_date || "").slice(0, 10);
        if (!km || !min || !date) return;
        r.log.push({id, date, km, min, type:km >= 6 ? "ארוכה" : "קל", rpe:0, note:a.name || "", src:"strava"}); n++;
      });
      spMsg = n ? "יובאו " + n + " ריצות חדשות מ-Strava." : "לא נמצאו ריצות חדשות ב-Strava.";
    });
  } catch(err){
    const c = err && err.code;
    spMsg = c === "server_not_connected" || c === "needs_reauth" ? "צריך לחבר את Strava ב-claude.ai ← Settings ← Connectors." : c === "approval_required" || c === "not_in_manifest" ? "צריך לאשר לדף גישה ל-Strava." : "הייבוא נכשל (" + (c || "שגיאה") + "). אפשר לרשום ידנית.";
    render();
  }
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act^='sp-']"); if (!b) return;
  const a = b.dataset.act, T = todayDate();
  if (a === "sp-rbase"){ homeMut(() => { RUN().wk = +b.dataset.w; RUN().start = ymd(T); }); return; }
  if (a === "sp-rwk"){
    const r0 = RUN(), up = +b.dataset.v > 0;
    if (up && runVerify(Math.min(r0.wk, 12)).need > 0){ spMsg = "🔒 כדי לעבור שבוע צריך צילום מסך שמאמת את כל ריצות החובה של השבוע."; render(); return; }
    homeMut(() => { const r = RUN(); r.wk = Math.min(12, Math.max(1, r.wk + (+b.dataset.v))); if (up) r.wkStart = ymd(T); if (!r.start) r.start = ymd(T); });
    return;
  }
  if (a === "sp-cstart"){ homeMut(() => { const c = CLB(); c.start = ymd(weekStart(T)); c.wk = 1; c.wkStart = ymd(T); }); return; }
  if (a === "sp-log"){ spForm = b.dataset.sport === "run" ? {sport:"run", date:ymd(T), type:b.dataset.type || "קל", km:b.dataset.km ? +b.dataset.km : "", min:"", rpe:5, note:""} : {sport:"climb", date:ymd(T), style:"בולדר", top:"V2", sends:"", dur:90, proj:"", note:""}; render(); return; }
  if (a === "sp-cancel"){ spForm = null; render(); return; }
  if (a === "sp-save"){
    const f = spForm; if (!f) return;
    if (f.sport === "run"){ if (!(+f.km > 0) || !(+f.min > 0)){ spMsg = "צריך מרחק וזמן."; render(); return; } const b4 = runFxBefore(); homeMut(() => { RUN().log.push({id:uid(), date:f.date, km:+f.km, min:+f.min, type:f.type, rpe:+f.rpe, note:f.note}); if (!RUN().start) RUN().start = f.date; spForm = null; spMsg = "נשמר ✔"; runFxAfter(b4, +f.km); }); }
    else homeMut(() => { CLB().log.push({id:uid(), date:f.date, style:f.style, top:f.top, sends:+f.sends || 0, dur:+f.dur || 0, proj:f.proj, note:f.note}); spForm = null; spMsg = "נשמר ✔"; });
    return;
  }
  if (a === "sp-del"){ homeMut(() => { const o = b.dataset.sport === "run" ? RUN() : CLB(); o.log = o.log.filter(x => x.id !== b.dataset.id); }); return; }
  if (a === "sp-strava"){ spStrava(); return; }
  if (a === "sp-guide"){ spGuide = spGuide === b.dataset.k ? "" : b.dataset.k; render(); return; }
  if (a === "sp-move"){ spOpen = spOpen === b.dataset.k ? "" : b.dataset.k; render(); return; }
  if (a === "sp-unsched"){ const k = b.dataset.k; homeMut(() => { const ids = home.plan.filter(x => x.sess === k).map(x => x.id); home.plan = home.plan.filter(x => x.sess !== k && ids.indexOf(x.link) < 0); spMsg = "השיבוץ בוטל."; }); return; }
  if (a === "sp-put" || a === "sp-auto"){
    const run = b.dataset.sport === "run", list = run ? RUN_PLAN[Math.min(RUN().wk, 12) - 1] : CLIMB_PLAN.find(p => p.w.indexOf(climbWeek()) >= 0).s;
    homeMut(() => {
      if (a === "sp-auto"){ const n = autoWeek(run, list); spMsg = n ? "שובצו " + n + " אימונים בימים המתאימים. אפשר להעביר כל אחד." : "לא נמצא מקום לאימונים שעוד לא שובצו."; }
      else { const err = spPut(run, list, +b.dataset.i, b.dataset.d); spOpen = ""; spMsg = err || "שובץ ✔ – מופיע גם בלוז בלשונית עוזר."; }
    });
    return;
  }
});
async function spShot(files){
  if (spShotBusy || !files || !files.length) return;
  spShotBusy = true; spMsg = ""; render();
  try {
    const cl = window.claude, sample = cl && cl.use ? await cl.use("sample") : null;
    if (!sample) throw {code:"capability_disabled"};
    const lim = await sample.limits().catch(() => null);
    if (!lim || !lim.images) throw {code:"images_unavailable"};
    const imgs = [...files].filter(f => !lim.images.mediaTypes || lim.images.mediaTypes.indexOf(f.type) >= 0).slice(0, lim.images.maxCount || 4);
    if (!imgs.length) throw {code:"image_rejected"};
    const today = ymd(todayDate());
    const prompt = "These are screenshots from a running app (e.g. INTVL). Extract every run shown. For each run give: date as YYYY-MM-DD (today is " + today + "; if the screenshot says 'X hours ago' compute from today; if a year is missing use the most recent past date), distance in km (number), duration in minutes as a decimal number (e.g. 19:57 -> 19.95), and the title. Return only JSON: {\"runs\":[{\"date\":\"YYYY-MM-DD\",\"km\":0,\"min\":0,\"title\":\"\"}]}. If nothing is readable return {\"runs\":[]}.";
    const res = await sample.json(prompt, {images:imgs, cache:false});
    const runs = (res && Array.isArray(res.runs)) ? res.runs : [];
    let n = 0, dup = 0, addKm = 0; const b4 = runFxBefore();
    homeMut(() => {
      const r = RUN();
      runs.forEach(x => {
        const km = Math.round((+x.km || 0) * 100) / 100, min = Math.round((+x.min || 0) * 10) / 10, date = String(x.date || "").slice(0, 10);
        if (!(km > 0) || !(min > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
        if (r.log.some(l => l.date === date && Math.abs(l.km - km) < 0.05)){ dup++; return; }
        r.log.push({id:uid(), date, km, min, type:km >= 5 ? "ארוכה" : "קל", rpe:0, note:(x.title || "") + " · מצילום מסך", src:"shot"}); n++; addKm += km;
      });
      spMsg = n ? "נוספו " + n + " ריצות מהצילום" + (dup ? " (" + dup + " כבר היו רשומות)" : "") + ". אפשר להוסיף כמה קשה היה בעריכה." : (dup ? "כל הריצות בצילום כבר רשומות." : "לא הצלחתי לקרוא ריצה מהתמונה. נסה צילום מסך של מסך הריצה המלא.");
      if (n) runFxAfter(b4, addKm);
    });
  } catch(e){ spMsg = typeof rcErrText === "function" ? rcErrText(e) : "קריאת התמונה נכשלה."; }
  finally { spShotBusy = false; render(); }
}
document.addEventListener("change", ev => { if (ev.target && ev.target.dataset && ev.target.dataset.spshot){ spShot(ev.target.files); ev.target.value = ""; } });
document.addEventListener("input", ev => { const k = ev.target && ev.target.dataset && ev.target.dataset.spf; if (k && spForm) spForm[k] = ev.target.value; });
document.addEventListener("change", ev => { const k = ev.target && ev.target.dataset && ev.target.dataset.spf; if (!k || !spForm) return; spForm[k] = ev.target.value; if (k === "style"){ spForm.top = spForm.style === "חבל" ? "5c" : "V2"; render(); } });
