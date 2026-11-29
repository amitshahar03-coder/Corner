/* ====== כוח: מערכת רמות לפי קטגוריות (קידומת st-) ======
   מודול חדש. מתווסף כבלוק <script> נוסף בסוף הקובץ, לפני </body>.
   לפני ההדבקה: ב-homeData() להוסיף str:home.str || null, וב-initHome() להוסיף str:d.str || null.
*/
const STX_ASP = [['arms','ידיים','#d6336c'],['fore','אמות','#e8590c'],['shoulders','כתפיים','#f59f00'],['chest','חזה','#d9480f'],['back','גב','#12806f'],['legs','רגליים','#2f62c9'],['glutes','ישבן','#5f3dc4'],['core','בטן וליבה','#7448c0'],['cardio','סיבולת','#0ca678']];
const STX_AI = {};
STX_ASP.forEach(a => { STX_AI[a[0]] = a; });
const STX_LAD = {
  push:['שכיבות סמיכה על ברכיים','שכיבות סמיכה','שכיבות רגליים מורמות','שכיבות יהלום','דיפס במקבילים','שכיבות על יד אחת (רגליים רחבות)'],
  pushH:['שכיבות סמיכה על ברכיים','שכיבות סמיכה','שכיבות רגליים מורמות','שכיבות יהלום','שכיבות פייק (כתפיים)','שכיבות על יד אחת (רגליים רחבות)'],
  dips:['דיפס במקבילים עם דחיפת רגליים','דיפס במקבילים (חצי טווח)','דיפס במקבילים','דיפס עם עצירה של 2 שניות למטה','דיפס עם תיק משקל על הגב'],
  arow:['חתירה אוסטרלית במוט גבוה','חתירה אוסטרלית במוט נמוך','חתירה אוסטרלית רגליים מורמות','חתירה אוסטרלית עם עצירה'],
  lsit:['החזקת ברכיים למעלה במקבילים','החזקת L עם רגל אחת ישרה','החזקת L במקבילים'],
  jsq:['סקוואט משקל גוף','סקוואט קפיצה','קפיצות סקוואט עם נחיתה רכה','קפיצות סקוואט בולגרי'],
  pull:['שליליות במתח (ירידה איטית)','מתח','מתח אחיזה רחבה','מתח עם עצירה של 2 שניות למעלה','מתח עם משקולת בין הרגליים'],
  bridge:['גשר ישבן','גשר על רגל אחת','גשר עם משקולת','גשר על רגל אחת עם משקולת'],
  plank:['פלאנק','פלאנק עם הרמת יד','פלאנק צדי','פלאנק עם נגיעת כתף'],
  legr:['הרמות רגליים בשכיבה','הרמות ברכיים בתלייה','הרמות רגליים ישרות בתלייה','הרמות רגליים עד המוט בתלייה']
};
const STX_EX = {
  curl:{n:'כפיפת מרפק', t:'db', a:[['arms',.8],['fore',.2]], m:1},
  hammer:{n:'פטיש', t:'db', a:[['arms',.6],['fore',.4]], m:1},
  ohtri:{n:'יישור יד מעל הראש', t:'db', a:[['arms',1]], m:1},
  wrist:{n:'כפיפת שורש כף יד', t:'db', a:[['fore',1]], m:.8},
  press:{n:'לחיצת כתפיים', t:'db', a:[['shoulders',.8],['arms',.2]], m:1.2},
  lat:{n:'הרמה לצדדים', t:'db', a:[['shoulders',1]], m:1},
  push:{n:'שכיבות סמיכה', t:'bw', a:[['chest',.6],['shoulders',.2],['arms',.2]], m:1.2, lad:'push'},
  fpress:{n:'לחיצת חזה על הרצפה', t:'db', a:[['chest',.8],['arms',.2]], m:1.2},
  row:{n:'חתירה בכיפוף', t:'db', a:[['back',.8],['arms',.2]], m:1.2},
  row1:{n:'חתירה ביד אחת', t:'db', a:[['back',.8],['arms',.2]], m:1.2, side:1},
  revfly:{n:'פרפר הפוך', t:'db', a:[['back',.6],['shoulders',.4]], m:1},
  pull:{n:'מתח', t:'bw', a:[['back',.7],['arms',.3]], m:2.5, lad:'pull'},
  gsq:{n:'סקוואט גביע', t:'db', a:[['legs',.7],['glutes',.3]], m:1.2},
  rlunge:{n:'לאנג׳ אחורי', t:'db', a:[['legs',.6],['glutes',.4]], m:1.2, side:1},
  rdl:{n:'דדליפט רומני', t:'db', a:[['glutes',.5],['legs',.3],['back',.2]], m:1.2},
  bridge:{n:'גשר ישבן', t:'bw', a:[['glutes',.8],['legs',.2]], m:1, lad:'bridge'},
  plank:{n:'פלאנק', t:'time', a:[['core',1]], m:.3, lad:'plank'},
  dead:{n:'חיפושית מתה', t:'bw', a:[['core',1]], m:1},
  legr:{n:'הרמות רגליים', t:'bw', a:[['core',1]], m:1.2, lad:'legr'},
  twist:{n:'סיבוב רוסי עם משקולת', t:'db', a:[['core',1]], m:1},
  pushh:{n:'שכיבות סמיכה', t:'bw', a:[['chest',.6],['shoulders',.2],['arms',.2]], m:1.2, lad:'pushH'},
  dips:{n:'דיפס במקבילים', t:'bw', a:[['chest',.5],['arms',.3],['shoulders',.2]], m:1.6, lad:'dips'},
  arow:{n:'חתירה אוסטרלית', t:'bw', a:[['back',.7],['arms',.3]], m:1.4, lad:'arow'},
  scap:{n:'משיכות שכמות בתלייה', t:'bw', a:[['back',.8],['fore',.2]], m:.8},
  hang:{n:'תלייה על המתח', t:'time', a:[['fore',.7],['back',.3]], m:.3},
  lsit:{n:'החזקת L במקבילים', t:'time', a:[['core',.8],['arms',.2]], m:.4, lad:'lsit'},
  jsq:{n:'סקוואט קפיצה', t:'bw', a:[['legs',.7],['glutes',.2],['cardio',.1]], m:1, lad:'jsq'}
};
const STX_W0 = {curl:7.5, hammer:7.5, ohtri:7.5, wrist:5, press:10, lat:5, fpress:12.5, row:12.5, row1:12.5, revfly:5, gsq:15, rlunge:10, rdl:15, twist:7.5};
const STX_SESS = {
  arms:{n:'ידיים ואמות', c:'#d6336c', loc:'home', ico:'💪', ex:['curl','hammer','ohtri','wrist'], warm:[['סיבובי כתפיים',30],['סיבובי פרקי כף יד',30]]},
  back:{n:'גב', c:'#12806f', loc:'park', ico:'🦅', ex:['pull','arow','scap','hang'], warm:[['חתול־פרה',30],['תלייה קלה על המתח',20]]},
  legs:{n:'רגליים ותחת', c:'#2f62c9', loc:'home', ico:'🦵', ex:['gsq','rlunge','rdl','bridge'], warm:[['נדנוד רגליים',30],['סקוואט משקל גוף ×10',30]]},
  core:{n:'בטן וליבה', c:'#7448c0', loc:'park', ico:'🔥', ex:['plank','dead','legr','lsit'], warm:[['חתול־פרה',30],['מעבר לפלאנק',30]], hiit:true},
  shoulders:{n:'כתפיים וחזה', c:'#f59f00', loc:'home', ico:'🛡️', ex:['press','lat','pushh','fpress'], warm:[['סיבובי זרועות',30],['שכיבות סמיכה קלות ×8',30]]},
  boss:{n:'בוס · פול־באדי', c:'#e03131', loc:'park', ico:'🐉', ex:['pull','dips','jsq','arow','push','plank'], warm:[['סיבובי כתפיים וירכיים',45],['סקוואט משקל גוף ×10',30]]}
};
const STX_LOC = {home:['🏠','בית','משקולות'], park:['🌳','פארק','מתח · מקבילים · חבל קפיצה']};
const STX_ORDER = ['arms','back','legs','core','shoulders','boss'];
let stConfirm = false, stAsp = 'all', stHow = '', stFx = null, stWhere = '';

function ST(){
  if (!home.str || typeof home.str !== 'object') home.str = {};
  const d = home.str;
  if (d.lvl == null) d.lvl = 1;
  if (!d.lvDone) d.lvDone = {};
  if (!Array.isArray(d.log)) d.log = [];
  if (!d.w) d.w = {};
  if (d.jumpEnd == null) d.jumpEnd = false;
  return d;
}
const stSets = L => L >= 10 ? 4 : 3;
const stLv = x => lvlOf(x, 80), stOv = x => lvlOf(x, 350);
function stW(k, L){
  const r = ST().w[k], b = Math.floor(L / 3);
  if (!r) return STX_W0[k] || 5;
  return Math.max(2.5, Math.round((r.w + 2.5 * (b - r.b)) / 2.5) * 2.5);
}
function stItems(key, L){
  const S = STX_SESS[key], boss = key === 'boss', i6 = (L - 1) % 6, items = [];
  const sets = boss ? [3,3,4,4,4,5][i6] : stSets(L), reps = boss ? [8,10,8,10,12,8][i6] : [10,12,8][(L - 1) % 3];
  S.ex.forEach(k => {
    const e = STX_EX[k], it = {k, name:e.n, t:e.t, sets, a:e.a, side:!!e.side};
    const lad = e.lad ? STX_LAD[e.lad] : null;
    if (lad) it.name = lad[Math.min(lad.length - 1, Math.floor(L / 6))];
    if (e.t === 'time') it.secs = Math.min(boss ? 60 : 90, 25 + 5 * (L - 1));
    else it.reps = reps;
    if (e.t === 'db'){ const w = stW(k, L); it.w = Math.min(25, w); if (w > 25){ it.reps = reps + 2; it.tempo = true; } }
    items.push(it);
  });
  if (S.hiit) items.push({k:'hiit', name:'אינטרוולים (בורפי, מטפס הרים, קפיצות)', t:'hiit', sets:1, min:Math.min(12, 4 + Math.floor((L - 1) / 2)), a:[['cardio',1]]});
  return items;
}
function stCalc(items, c){
  const xp = {}, reps = {}; let maxW = 0;
  items.forEach(it => {
    const n = Math.min(c.done[it.k] || 0, it.sets); if (!n) return;
    let base;
    if (it.t === 'hiit') base = it.min * 18;
    else if (it.t === 'time') base = n * it.secs * 0.3;
    else {
      const e = STX_EX[it.k], w = it.t === 'db' ? (c.wt[it.k] != null ? c.wt[it.k] : it.w) : 0;
      base = n * it.reps * e.m * (it.side ? 2 : 1) * (it.t === 'db' ? 1 + w / 10 : 1);
      if (w > maxW) maxW = w;
      reps[it.k] = (reps[it.k] || 0) + n * it.reps * (it.side ? 2 : 1);
    }
    it.a.forEach(([asp, sh]) => { xp[asp] = (xp[asp] || 0) + base * sh; });
  });
  if (c.warm.jump) xp.cardio = (xp.cardio || 0) + 25;
  if (c.warm.jj) xp.cardio = (xp.cardio || 0) + 15;
  if (c.key === 'boss' && Object.keys(c.done).some(k => c.done[k] > 0)) STX_ASP.forEach(a => { xp[a[0]] = (xp[a[0]] || 0) + 30; });
  Object.keys(xp).forEach(k => { xp[k] = Math.round(xp[k]); });
  return {xp, reps, maxW};
}
const stSum = o => Object.keys(o).reduce((a, k) => a + o[k], 0);
/* ריצה → נקודות: לפי ק״מ וקצב (מהיר יותר = יותר נקודות), בעיקר סיבולת ורגליים */
function runXpOf(l){
  if (!(l.km > 0 && l.min > 0)) return {};
  const pace = l.min * 60 / l.km, f = Math.max(.7, Math.min(1.5, 510 / pace)), base = l.km * 12 * f + l.min * .6, xp = {};
  [['cardio', .55], ['legs', .28], ['glutes', .1], ['core', .07]].forEach(([k, w]) => { xp[k] = Math.round(base * w); });
  return xp;
}
function stAllLogs(){
  const S = ST().log.map(l => Object.assign({src:'str'}, l));
  const C = (typeof CLB === 'function' ? CLB().log : []).filter(l => l.xp).map(l => Object.assign({}, l, {src:'climb'}));
  const R = (typeof RUN === 'function' ? RUN().log : []).filter(l => l.km > 0 && l.min > 0).map(l => ({id:l.id, date:l.date, xp:runXpOf(l), src:'run'}));
  return S.concat(C, R);
}
function stXpBy(){ const o = {}; STX_ASP.forEach(a => { o[a[0]] = {str:0, run:0, climb:0}; }); stAllLogs().forEach(l => Object.keys(l.xp || {}).forEach(k => { if (o[k]) o[k][l.src] += l.xp[k]; })); return o; }
function stXp(){
  const x = {}; STX_ASP.forEach(a => { x[a[0]] = 0; });
  stAllLogs().forEach(l => { Object.keys(l.xp || {}).forEach(k => { if (x[k] != null) x[k] += l.xp[k]; }); });
  return x;
}
function stWeeks(n){
  const ws = weekStart(todayDate()), out = [];
  for (let i = n - 1; i >= 0; i--){
    const s = addDays(ws, -7 * i), a = ymd(s), z = ymd(addDays(s, 6)), L = stAllLogs().filter(l => l.date >= a && l.date <= z), xp = {};
    STX_ASP.forEach(x => { xp[x[0]] = 0; });
    L.forEach(l => Object.keys(l.xp || {}).forEach(k => { if (xp[k] != null) xp[k] += l.xp[k]; }));
    out.push({s, n:L.length, xp, tot:stSum(xp), label:s.getDate() + '.' + (s.getMonth() + 1)});
  }
  return out;
}
function stAgg(){
  const d = ST(), reps = {}; let maxW = 0, jumps = 0, bosses = 0;
  d.log.forEach(l => {
    if (l.key === 'boss') bosses++;
    Object.keys(l.reps || {}).forEach(k => { reps[k] = (reps[k] || 0) + l.reps[k]; });
    if (l.maxW > maxW) maxW = l.maxW;
    if (l.jump) jumps++;
  });
  const wk = stWeeks(12); let streak = 0;
  for (let i = wk.length - 1; i >= 0; i--){ if (wk[i].n >= 3) streak++; else if (i !== wk.length - 1) break; }
  return {sessions:d.log.length, bosses, reps, maxW, jumps, streak, best:wk.reduce((a, w) => Math.max(a, w.n), 0), lvl:d.lvl};
}
const STX_ACH = [
  ['אימון ראשון', a => a.sessions >= 1, a => a.sessions + '/1'],
  ['רמה 1 הושלמה', a => a.lvl >= 2, a => a.lvl >= 2 ? '' : 'עוד ' + (6 - STX_ORDER.filter(k => ST().lvDone[k]).length) + ' אימונים'],
  ['בוס ראשון', a => a.bosses >= 1, a => a.bosses + '/1'],
  ['5 בוסים', a => a.bosses >= 5, a => a.bosses + '/5'],
  ['10 בוסים', a => a.bosses >= 10, a => a.bosses + '/10'],
  ['רמה 10', a => a.lvl >= 10, a => a.lvl + '/10'],
  ['שבוע של 5 אימונים', a => a.best >= 5, a => a.best + '/5'],
  ['4 שבועות ברצף (3+ אימונים)', a => a.streak >= 4, a => a.streak + '/4'],
  ['100 מתח', a => (a.reps.pull || 0) >= 100, a => (a.reps.pull || 0) + '/100'],
  ['500 שכיבות סמיכה', a => (a.reps.push || 0) + (a.reps.pushh || 0) >= 500, a => ((a.reps.push || 0) + (a.reps.pushh || 0)) + '/500'],
  ['משקולת 25 ק״ג', a => a.maxW >= 25, a => a.maxW + '/25'],
  ['15 אימונים עם חבל', a => a.jumps >= 15, a => a.jumps + '/15']
];
function stBtn(cls, act, data, label, st, al){
  let a = '';
  Object.keys(data || {}).forEach(k => { a += ` data-${k}='${data[k]}'`; });
  return `<button class='${cls}' data-act='${act}'${a}${st ? ` style='${st}'` : ''}${al ? ` aria-label='${al}'` : ''}>${label}</button>`;
}
function stBars(v, lab, color){
  const W = 320, H = 90, mx = Math.max(1, ...v), bw = W / v.length;
  let s = `<svg viewBox='0 0 ${W} ${H + 18}' style='width:100%;height:auto;color:var(--muted)' role='img' aria-label='גרף לפי שבוע'>`;
  v.forEach((x, i) => {
    const h = Math.round(x / mx * H), xx = i * bw + bw * 0.15;
    s += `<rect x='${xx.toFixed(1)}' y='${H - h}' width='${(bw * 0.7).toFixed(1)}' height='${x > 0 ? Math.max(h, 2) : 0}' rx='3' fill='${color}'${i === v.length - 1 ? '' : ' opacity=.55'}/>`;
    s += `<text x='${(i * bw + bw / 2).toFixed(1)}' y='${H + 13}' text-anchor='middle' font-size='10' fill='currentColor'>${lab[i]}</text>`;
    if (x > 0) s += `<text x='${(i * bw + bw / 2).toFixed(1)}' y='${Math.max(10, H - h - 3)}' text-anchor='middle' font-size='10' fill='currentColor'>${x}</text>`;
  });
  return s + '</svg>';
}

/* ----- מסך האימון ----- */
function stWarm(c, k, label, meta){
  const on = !!c.warm[k];
  const fk = stWarmFig(label), hk = 'w:' + k, open = stHow === hk;
  return `<div class='row${on ? ' done' : ''}' style='min-height:50px;flex-wrap:wrap'><button class='chk${on ? ' on' : ''}' data-act='st-warm' data-k='${k}' aria-pressed='${on}' aria-label='סמן: ${label}'>${on ? '✓' : ''}</button><div class='main'><div class='nm' style='font-size:15px'>${label}</div><div class='meta'><span>${meta}</span></div></div>${fk ? stBtn('catchip', 'st-how', {k:hk}, open ? '▴' : '❓', 'min-height:36px;min-width:44px;padding:2px 10px', 'איך עושים: ' + label) : ''}${open && fk ? `<div style='flex:1 1 100%'>${stFigHtml({k:fk, name:''})}</div>` : ''}</div>`;
}
function stExHtml(it, c){
  const n = Math.min(c.done[it.k] || 0, it.sets), col = STX_AI[it.a[0][0]][2];
  const tgt = it.t === 'hiit' ? `${it.min} דק׳ · 30 שנ׳ מאמץ / 30 מנוחה` : it.t === 'time' ? `${it.sets} × ${it.secs} שנ׳` : `${it.sets} × ${it.reps}${it.side ? ' לכל צד' : ''}`;
  const tags = it.a.map(x => STX_AI[x[0]][1]).join(' · ');
  let w = '';
  if (it.t === 'db'){
    const cw = c.wt[it.k] != null ? c.wt[it.k] : it.w;
    w = `<div class='stk'>${stBtn('icon','st-w',{k:it.k,v:-2.5},'−','','פחות משקל')}<span class='qty' style='min-width:84px;font-size:18px'>${cw} ק״ג</span>${stBtn('icon','st-w',{k:it.k,v:2.5},'+','','יותר משקל')}</div>`;
  }
  let chips = '';
  if (it.t === 'hiit') chips = `<button class='chip wide${n >= 1 ? ' on' : ''}' data-act='st-set' data-k='hiit' data-n='1' aria-pressed='${n >= 1}'>${n >= 1 ? 'בוצע ✓' : 'סימנתי'}</button>`;
  else for (let j = 1; j <= it.sets; j++) chips += `<button class='chip${n >= j ? ' on' : ''}' data-act='st-set' data-k='${it.k}' data-n='${j}' aria-pressed='${n >= j}' aria-label='סט ${j}'>${j}</button>`;
  const tempo = it.tempo ? `<div class='muted' style='font-size:13px'>משקל מקסימלי: ירידה איטית של 3 שניות בכל חזרה</div>` : '';
  const hk = it.k, open = stHow === hk;
  const how = STX_FIG[stFigKey(it)] ? stBtn('catchip', 'st-how', {k:hk}, open ? '▴ סגור' : '❓ איך עושים', 'min-height:32px;padding:2px 10px;font-size:13px') : '';
  return `<div class='ex${n === it.sets ? ' done' : ''}' style='--gc:${col}'><div class='ex-top'><b>${it.name}</b><span class='tgt'>${tgt}</span><div class='tags'><span class='dot' style='background:${col}'></span>${tags}</div>${how}</div>${open ? stFigHtml(it) : ''}${w}${tempo}<div class='chips'>${chips}</div></div>`;
}
function stSessionHtml(c){
  const S = STX_SESS[c.key], items = stItems(c.key, c.lvl), r = stCalc(items, c), boss = c.key === 'boss', d = ST();
  const mob = S.warm.map((w, i) => stWarm(c, 'm' + i, w[0], w[1] + ' שנ׳')).join('');
  const park = S.loc === 'park', L0 = STX_LOC[S.loc];
  const jump = park ? stWarm(c, 'jump', 'קפיצה בחבל', 'דקה וחצי') : stWarm(c, 'jj', 'ג׳אמפינג ג׳קס (במקום חבל)', 'דקה וחצי');
  let h = `<div class='card' style='border-color:${S.c}'><div class='head'><div><div class='muted' style='font-size:13px'>⚔️ קרב · שלב ${c.lvl}${boss ? ' · בוס' : ''}</div><h2>${S.ico} ${S.n}</h2><div class='stloc ${S.loc}'>${L0[0]} אימון ${L0[1]} · צריך: ${L0[2]}</div></div><div class='amt big' style='color:${S.c}'>+${stSum(r.xp)}</div></div>`;
  if (boss) h += `<p class='muted' style='margin:8px 0 0;font-size:14px'>כל סט הוא סבב: עושים את כל התרגילים ברצף, ומנוחה של דקה בין סבבים.</p>`;
  h += `</div><div class='label'>חימום</div>` + (d.jumpEnd ? '' : jump) + mob;
  items.forEach(it => { h += stExHtml(it, c); });
  if (d.jumpEnd) h += `<div class='label'>סיום</div>` + jump;
  h += `<button class='cta' data-act='st-finish'>סיימתי את האימון</button><button class='cta alt' data-act='st-cancel'>${stConfirm ? 'בטוח? לחץ שוב לביטול' : 'ביטול האימון'}</button>`;
  return h;
}
function renderStr(){
  const d = ST(), L = d.lvl, done = STX_ORDER.filter(k => d.lvDone[k]).length, catsDone = STX_ORDER.slice(0, 5).filter(k => d.lvDone[k]).length;
  const chips = STX_ORDER.map(k => {
    const S = STX_SESS[k], dn = !!d.lvDone[k], lock = k === 'boss' && catsDone < 5 && !dn, act = d.cur && d.cur.key === k;
    return stBtn('catchip', 'st-pick', {k}, (dn ? '✓ ' : lock ? '🔒 ' : '') + S.n, `border-color:${S.c}${act ? ';background:' + S.c + ';color:#fff' : ''}${lock ? ';opacity:.55' : ''}`);
  }).join('');
  let h = d.cur ? '' : stMapHtml();
  if (d.cur) h += stSessionHtml(d.cur);
  else {
    const next = STX_ORDER.find(k => !d.lvDone[k] && (k !== 'boss' || catsDone === 5)) || 'arms', S = STX_SESS[next], wk = stWeeks(1)[0];
    const avail = STX_ORDER.filter(k => !d.lvDone[k] && (k !== 'boss' || catsDone === 5));
    const where = stWhere || S.loc, here = avail.filter(k => STX_SESS[k].loc === where), other = where === 'home' ? 'park' : 'home';
    h += `<div class='card'><div class='muted' style='font-size:13px'>שלב ${L} · ${done}/6 · השבוע עד עכשיו: ${wk.n} אימונים</div><h2 style='margin:4px 0 10px'>איפה מתאמנים היום?</h2><div class='kinds'>` +
      ['home','park'].map(w => { const n = avail.filter(k => STX_SESS[k].loc === w).length, LC = STX_LOC[w]; return stBtn('catchip', 'st-where', {v:w}, LC[0] + ' ' + LC[1] + ' · ' + n, where === w ? 'background:var(--accent);color:var(--accent-ink);border-color:var(--accent)' : ''); }).join('') + `</div>` +
      `<div class='muted' style='font-size:13px;margin:8px 0 4px'>צריך: ${STX_LOC[where][2]}</div>`;
    if (here.length) here.forEach(k => {
      const X = STX_SESS[k], items = stItems(k, L);
      h += `<button data-act='st-pick' data-k='${k}' style='display:block;width:100%;text-align:start;margin-top:8px;padding:12px;border-radius:14px;border:2px solid ${X.c};background:var(--surface);color:var(--ink);font:inherit'><div style='display:flex;justify-content:space-between;align-items:center;gap:8px'><b style='font-size:17px'>${X.ico} ${k === 'boss' ? 'קרב בוס: ' + stWorld(L)[2] : X.n}</b><span class='pill' style='background:${X.c};color:#fff'>⚔️ לקרב</span></div><div class='muted' style='font-size:13px;margin-top:4px'>${items.filter(i => i.k !== 'hiit').map(i => i.name).join(' · ')}</div></button>`;
    });
    else h += `<p class='muted' style='margin:10px 0 0'>${avail.length ? 'סיימת את אימוני ה' + STX_LOC[where][1] + ' בשלב הזה. נשארו ' + avail.length + ' ב' + STX_LOC[other][1] + '.' : ''}${avail.length === 0 ? '' : ''}</p>` + (avail.length ? stBtn('catchip', 'st-where', {v:other}, 'עבור ל' + STX_LOC[other][0] + ' ' + STX_LOC[other][1], 'margin-top:8px') : '');
    if (!here.length && catsDone === 5 && !d.lvDone.boss && STX_SESS.boss.loc !== where) h += `<div class='muted' style='font-size:13px;margin-top:6px'>🐉 הבוס מחכה בפארק.</div>`;
    else if (catsDone < 5 && where === 'park') h += `<div class='muted' style='font-size:13px;margin-top:8px'>🔒 הבוס נפתח אחרי 5 הקטגוריות של השלב.</div>`;
    h += `</div>`;
  }
  h += `<details class='card'><summary style='font-weight:700'>הגדרות</summary><div class='muted' style='margin:10px 0 4px'>קפיצה בחבל:</div><div class='kinds'>${stBtn('catchip','st-jump',{v:'start'},'בהתחלה (חימום)', !d.jumpEnd ? 'background:var(--accent);color:var(--accent-ink)' : '')}${stBtn('catchip','st-jump',{v:'end'},'בסוף האימון', d.jumpEnd ? 'background:var(--accent);color:var(--accent-ink)' : '')}</div><div class='muted' style='margin:12px 0 4px'>רמה נוכחית (אם התחלת באמצע):</div><div class='kinds'>${stBtn('catchip','st-lvl',{v:-1},'− רמה')}<span class='qty'>${L}</span>${stBtn('catchip','st-lvl',{v:1},'+ רמה')}</div></details>`;
  $('view').innerHTML = h;
  if (stFx){ const fx = stFx; setTimeout(stSparks, 60); if (fx.win) stWin(fx.win[0], fx.win[1]); stFx = null; }
}


/* ----- מרכז ההתקדמות: ריצה + כוח + טיפוס + שיאים ----- */
const STX_PR = [['pull','מתח ברצף','חזרות','🦾'],['push','שכיבות סמיכה ברצף','חזרות','💪'],['dips','דיפס ברצף','חזרות','🔱'],['plank','פלאנק','שניות','🧱']];
let stPrEdit = '';
function stPR(){ const d = ST(); if (!d.pr || typeof d.pr !== 'object') d.pr = {}; STX_PR.forEach(p => { if (!Array.isArray(d.pr[p[0]])) d.pr[p[0]] = []; }); return d.pr; }
function stHubData(){
  const R = (typeof RUN === 'function' ? RUN().log : []).filter(l => l.km > 0 && l.min > 0), C = typeof CLB === 'function' ? CLB().log : [], d = ST(), pr = stPR();
  const km = R.reduce((a, l) => a + l.km, 0), longest = R.reduce((a, l) => Math.max(a, l.km), 0);
  const best = R.filter(l => l.km >= 2).reduce((a, l) => Math.min(a, l.min * 60 / l.km), Infinity);
  const m0 = ymd(new Date(todayDate().getFullYear(), todayDate().getMonth(), 1)), kmMonth = R.filter(l => l.date >= m0).reduce((a, l) => a + l.km, 0);
  const V = ['V0','V1','V2','V3','V4','V5','V6','V7','V8','V9','V10'], cb = C.filter(l => l.style !== 'חבל').reduce((a, l) => Math.max(a, V.indexOf(l.top)), -1);
  const top = k => pr[k].reduce((a, x) => Math.max(a, x.v), 0), ag = stAgg();
  return {runs:R.length, km, longest, best, kmMonth, str:d.log.length, climbs:C.length, cb, pull:top('pull'), push:top('push'), dips:top('dips'), plank:top('plank'), ag, R};
}
const STX_BADGES = [
  ['🏃','ק״מ שרצתי', D => D.km, [10, 25, 50, 100, 200], ' ק״מ'],
  ['👟','ריצות', D => D.runs, [5, 10, 25, 50, 100], ''],
  ['🛣️','ריצה הכי ארוכה', D => D.longest, [3, 5, 7.5, 10], ' ק״מ'],
  ['🦾','מתח ברצף', D => D.pull, [1, 3, 5, 10, 15], ''],
  ['💪','שכיבות ברצף', D => D.push, [10, 20, 30, 40, 50], ''],
  ['🧱','פלאנק (שניות)', D => D.plank, [30, 60, 90, 120, 180], ''],
  ['⚔️','אימוני כוח', D => D.str, [1, 10, 25, 50, 100], ''],
  ['🧗','אימוני טיפוס', D => D.climbs, [1, 10, 25, 50], '']
];
function stHubHtml(){
  const D = stHubData(), pr = stPR();
  const fmtPc = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0') : '–';
  const tile = (v, l) => `<div style='flex:1;min-width:0;background:rgba(255,255,255,.14);border-radius:12px;padding:8px 2px;text-align:center'><div style='font-weight:900;font-size:19px'>${v}</div><div style='font-size:11px;opacity:.85'>${l}</div></div>`;
  let h = `<div class='stmap' style='background:linear-gradient(160deg,#1b2a4e,#5b2a86)'><div style='font-size:13px;opacity:.85'>📊 סטטיסטיקות</div><div style='font-weight:900;font-size:20px;margin:2px 0 10px'>${D.km.toFixed(1)} ק״מ · ${D.runs} ריצות · ${D.str} אימוני כוח</div>` +
    `<div style='display:flex;gap:6px'>${tile(D.longest ? D.longest + ' ק״מ' : '–', 'הכי רחוק')}${tile(fmtPc(D.best), 'קצב הכי טוב')}${tile(D.kmMonth.toFixed(1), 'ק״מ החודש')}</div>` +
    `<div style='display:flex;gap:6px;margin-top:6px'>${tile(D.pull || '–', 'מתח ברצף')}${tile(D.push || '–', 'שכיבות ברצף')}${tile(D.cb >= 0 ? 'V' + D.cb : '–', 'בולדר מקס׳')}</div></div>`;
  // badges with tiers
  let got = 0, all = 0;
  const cards = STX_BADGES.map(b => {
    const v = b[2](D), tiers = b[3], lvl = tiers.filter(t => v >= t).length, next = tiers[lvl]; got += lvl; all += tiers.length;
    const pct = next ? Math.min(100, v / next * 100) : 100, stars = tiers.map((t, i) => i < lvl ? '★' : '☆').join('');
    return `<div class='card' style='margin:0;padding:10px;text-align:center;${lvl ? 'border-color:#f59f00;box-shadow:0 0 10px rgba(245,159,0,.35)' : 'opacity:.8'}'><div style='font-size:26px;${lvl ? '' : 'filter:grayscale(1)'}'>${b[0]}</div><div style='font-weight:700;font-size:13px'>${b[1]}</div><div style='color:#f59f00;letter-spacing:1px'>${stars}</div><div style='height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin:4px 0'><div style='height:100%;width:${pct.toFixed(0)}%;background:#f59f00'></div></div><div class='muted' style='font-size:11px'>${next ? (Math.round(v * 10) / 10) + ' / ' + next + b[4] : 'הכול נפתח! 🏆'}</div></div>`;
  }).join('');
  h += `<div class='label split'><span>🏅 הישגים</span><span class='pill'>${got}/${all} כוכבים</span></div><div style='display:grid;grid-template-columns:repeat(2,1fr);gap:8px'>${cards}</div>`;
  // personal records
  h += `<div class='label'>🎯 השיאים שלי (בודקים פעם בשבועיים)</div>`;
  STX_PR.forEach(p => {
    const arr = pr[p[0]], last = arr[arr.length - 1], prev = arr[arr.length - 2], best = arr.reduce((a, x) => Math.max(a, x.v), 0), diff = last && prev ? last.v - prev.v : 0;
    h += `<div class='row' style='flex-wrap:wrap'><div class='main'><div class='nm'>${p[3]} ${p[1]}</div><div class='meta'><span>${last ? 'אחרון ' + last.v + ' ' + p[2] + ' · ' + last.d.slice(8) + '.' + last.d.slice(5, 7) : 'עוד לא נבדק'}</span>${best ? `<span>שיא ${best}</span>` : ''}${diff ? `<span style='color:${diff > 0 ? '#2b8a3e' : 'var(--danger,#c92a2a)'};font-weight:700'>${diff > 0 ? '▲ +' : '▼ '}${diff}</span>` : ''}</div></div>${stBtn('catchip', 'st-pr', {k:p[0]}, stPrEdit === p[0] ? 'ביטול' : '+ בדיקה')}`;
    if (arr.length >= 2) h += `<div style='flex:1 1 100%'>${stBars(arr.slice(-8).map(x => x.v), arr.slice(-8).map(x => x.d.slice(8) + '.' + (+x.d.slice(5, 7))), '#7448c0')}</div>`;
    if (stPrEdit === p[0]) h += `<div style='flex:1 1 100%;display:flex;gap:8px;margin-top:8px'><input type='number' inputmode='numeric' min='0' data-stpr='v' placeholder='כמה ${p[2]}?' style='flex:1'>${stBtn('catchip', 'st-pr-save', {k:p[0]}, 'שמור', 'background:var(--accent);color:var(--accent-ink)')}</div>`;
    h += `</div>`;
  });
  return h + `<div class='label' style='margin-top:18px'>📈 שבועי</div>`;
}

/* ----- מסך ההתקדמות ----- */
function stAspHtml(x, cur){
  const by = stXpBy(), SRC = [['str','⚔️','#e8590c','כוח'], ['run','🏃','#2b8a3e','ריצה'], ['climb','🧗','#7048e8','טיפוס']];
  let h = `<div class='label split'><span>🧬 תכונות הגוף</span><span class='muted' style='font-size:12px'>⚔️ כוח · 🏃 ריצה · 🧗 טיפוס</span></div>`;
  STX_ASP.forEach(s => {
    const xp = x[s[0]], l = stLv(xp), lo = needFor(l, 80), hi = needFor(l + 1, 80), wx = Math.round(cur.xp[s[0]]), B = by[s[0]], tot = Math.max(1, B.str + B.run + B.climb);
    h += `<div class='card grp' style='--gc:${s[2]}'><h3>${s[1]}<span>${titleOf(l)}</span></h3><div class='lvn'>${l}</div><div class='bar'><i style='width:${Math.max(0, Math.min(100, (xp - lo) / (hi - lo) * 100)).toFixed(1)}%'></i></div><div class='xp'>${Math.round(xp).toLocaleString('he-IL')} / ${hi.toLocaleString('he-IL')} נק׳${wx ? ' · +' + wx + ' השבוע' : ''}</div>` +
      (xp > 0 ? `<div style='grid-column:1/-1;display:flex;height:6px;border-radius:3px;overflow:hidden;margin-top:6px;background:var(--line)'>${SRC.map(([k, , c]) => B[k] ? `<i style='width:${B[k] / tot * 100}%;background:${c}'></i>` : '').join('')}</div><div style='grid-column:1/-1;display:flex;gap:10px;font-size:12px;margin-top:3px' class='muted'>${SRC.filter(([k]) => B[k]).map(([k, ic]) => ic + ' ' + Math.round(B[k])).join('<span>·</span>')}</div>` : '') + `</div>`;
  });
  return h;
}
function stDelta(a, b){ const x = a - b; return x === 0 ? 'ללא שינוי' : (x > 0 ? '▲ +' : '▼ ') + x; }
function renderStrP(){
  const d = ST(), x = stXp(), tot = stSum(x), ol = stOv(tot), wk = stWeeks(8), cur = wk[7], prev = wk[6], ag = stAgg();
  const a0 = needFor(ol, 350), b0 = needFor(ol + 1, 350);
  let h = `<div class='card'><div class='head'><div><div class='muted' style='font-size:13px'>🧙 דף דמות · רמה כללית</div><h2>${ol} · ${titleOf(ol)}</h2></div><div class='amt big'>${Math.round(tot).toLocaleString('he-IL')} נק׳</div></div><div class='bar'><i style='width:${Math.max(0, Math.min(100, (tot - a0) / (b0 - a0) * 100)).toFixed(1)}%'></i></div><div class='muted' style='font-size:13px;margin-top:6px'>עוד ${Math.max(1, Math.ceil(b0 - tot)).toLocaleString('he-IL')} נק׳ לרמה ${ol + 1} · נקודות מכוח, ריצה וטיפוס</div></div>`;
  h += stAspHtml(x, cur) + stHubHtml();
  h += `<div class='card'><h2>השבוע מול שבוע שעבר</h2><div class='tot'><div class='stat'><b>${cur.n}</b><span>אימונים · ${stDelta(cur.n, prev.n)}</span></div><div class='stat'><b>${cur.tot}</b><span>נקודות · ${stDelta(cur.tot, prev.tot)}</span></div></div></div>`;
  const chipsA = [['all','הכול','var(--accent)']].concat(STX_ASP.map(a => [a[0], a[1], a[2]])).map(a => stBtn('catchip', 'st-asp', {v:a[0]}, a[1], stAsp === a[0] ? `background:${a[2]};color:#fff;border-color:${a[2]}` : `border-color:${a[2]}`)).join('');
  const col = stAsp === 'all' ? '#f2a900' : STX_AI[stAsp][2];
  h += `<div class='card'><h2>נקודות לפי שבוע</h2><div class='catbar' style='margin-top:8px'>${chipsA}</div>${stBars(wk.map(w => stAsp === 'all' ? w.tot : Math.round(w.xp[stAsp])), wk.map(w => w.label), col)}</div>`;
  h += `<div class='card'><h2>אימונים בשבוע</h2>${stBars(wk.map(w => w.n), wk.map(w => w.label), '#12806f')}</div>`;
  const allLv = STX_ASP.every(s => stLv(x[s[0]]) >= 3);
  const ach = STX_ACH.map(a => [a[0], a[1](ag), a[2](ag)]).concat([['כל ההיבטים ברמה 3', allLv, '']]);
  h += `<div class='card'><h2>הישגים · ${ach.filter(a => a[1]).length}/${ach.length}</h2><div class='badges'>${ach.map(a => `<span class='badge${a[1] ? ' on' : ''}'>${a[1] ? '✓ ' : ''}${a[0]}${!a[1] && a[2] ? ' · ' + a[2] : ''}</span>`).join('')}</div></div>`;
  const hist = d.log.slice(-8).reverse();
  h += `<div class='label'>אימוני כוח אחרונים</div>` + (hist.map(l => `<div class='row'><div class='main'><div class='nm'>${STX_SESS[l.key] ? STX_SESS[l.key].n : l.key}</div><div class='meta'><span>${l.date.slice(8)}.${l.date.slice(5, 7)}</span><span>רמה ${l.lvl}</span><span>+${stSum(l.xp || {})} נק׳</span></div></div>${stBtn('icon','st-del',{id:l.id},'×','','מחק אימון')}</div>`).join('') || `<div class='empty'>עוד אין אימוני כוח.</div>`);
  $('view').innerHTML = h;
}

/* ----- פעולות ----- */
function stFinish(){
  const d = ST(), c = d.cur; if (!c) return;
  if (!Object.keys(c.done).some(k => c.done[k] > 0)){ toast('סמן לפחות סט אחד'); return; }
  const items = stItems(c.key, c.lvl), r = stCalc(items, c), b4 = stXp(), a4 = {};
  STX_ASP.forEach(a => { a4[a[0]] = stLv(b4[a[0]]); });
  const o4 = stOv(stSum(b4)); let lvUp = 0;
  homeMut(() => {
    d.log.push({id:uid(), date:ymd(todayDate()), lvl:c.lvl, key:c.key, xp:r.xp, reps:r.reps, maxW:r.maxW, jump:!!c.warm.jump, mins:Math.max(1, Math.round((Date.now() - c.t0) / 60000))});
    items.forEach(it => { if (it.t === 'db' && (c.done[it.k] || 0) > 0) d.w[it.k] = {w:c.wt[it.k] != null ? c.wt[it.k] : it.w, b:Math.floor(c.lvl / 3)}; });
    d.lvDone[c.key] = true; d.cur = null; stConfirm = false;
    if (c.lvl === d.lvl && STX_ORDER.every(k => d.lvDone[k])){ d.lvl++; d.lvDone = {}; lvUp = c.lvl; }
  });
  const a5 = stXp();
  stFx = {k:c.key, l:c.lvl, xp:stSum(r.xp), win:lvUp ? ['🏆 שלב ' + lvUp + ' נכבש!', (c.key === 'boss' ? stWorld(lvUp)[2] + ' הובס · ' : '') + 'יוצאים לשלב ' + (lvUp + 1)] : null};
  render();
  toast('האימון נשמר · +' + stSum(r.xp) + ' נק׳');
  STX_ASP.forEach(a => { if (stLv(a5[a[0]]) > a4[a[0]]) toast('<b>' + a[1] + '</b> עלה לרמה ' + stLv(a5[a[0]]), true, a[2]); });
  if (stOv(stSum(a5)) > o4) toast('<b>רמה כללית ' + stOv(stSum(a5)) + '</b> · ' + titleOf(stOv(stSum(a5))), true, 'var(--accent)');
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act^=st-]'); if (!b) return;
  const a = b.dataset.act, d = ST(), c = d.cur;
  if (a === 'st-pick'){
    const k = b.dataset.k;
    if (c){ toast('סיים או בטל את האימון הנוכחי קודם'); return; }
    if (k === 'boss' && !d.lvDone.boss && STX_ORDER.slice(0, 5).some(x => !d.lvDone[x])){ toast('הבוס נפתח אחרי חמשת האימונים של הרמה'); return; }
    homeMut(() => { d.cur = {key:k, lvl:d.lvl, done:{}, wt:{}, warm:{}, t0:Date.now()}; stConfirm = false; });
    return;
  }
  if (a === 'st-warm' && c){ homeMut(() => { c.warm[b.dataset.k] = !c.warm[b.dataset.k]; }); return; }
  if (a === 'st-w' && c){
    const k = b.dataset.k, it = stItems(c.key, c.lvl).find(x => x.k === k); if (!it) return;
    homeMut(() => { const cw = c.wt[k] != null ? c.wt[k] : it.w; c.wt[k] = Math.max(2.5, Math.min(25, cw + (+b.dataset.v))); });
    return;
  }
  if (a === 'st-set' && c){ const k = b.dataset.k, n = +b.dataset.n; homeMut(() => { const cur = c.done[k] || 0; c.done[k] = cur >= n ? n - 1 : n; if (c.done[k] <= 0) delete c.done[k]; }); return; }
  if (a === 'st-finish'){ stFinish(); return; }
  if (a === 'st-cancel'){ if (!stConfirm){ stConfirm = true; render(); return; } homeMut(() => { d.cur = null; stConfirm = false; }); return; }
  if (a === 'st-jump'){ homeMut(() => { d.jumpEnd = b.dataset.v === 'end'; }); return; }
  if (a === 'st-lvl'){ homeMut(() => { d.lvl = Math.max(1, d.lvl + (+b.dataset.v)); d.lvDone = {}; }); return; }
  if (a === 'st-asp'){ stAsp = b.dataset.v; render(); return; }
  if (a === 'st-pr'){ stPrEdit = stPrEdit === b.dataset.k ? '' : b.dataset.k; render(); setTimeout(() => { const i = document.querySelector('[data-stpr]'); if (i) i.focus(); }, 30); return; }
  if (a === 'st-pr-save'){
    const k = b.dataset.k, inp = document.querySelector('[data-stpr]'), v = Math.round(+(inp && inp.value) || 0); if (!(v > 0)){ toast('הכנס מספר'); return; }
    const pr = stPR(), was = pr[k].reduce((m, x) => Math.max(m, x.v), 0), P = STX_PR.find(x => x[0] === k);
    homeMut(() => { pr[k].push({d:ymd(todayDate()), v}); stPrEdit = ''; });
    if (v > was) stWin('🏆 שיא חדש!', P[1] + ': ' + v + ' ' + P[2] + (was ? ' (במקום ' + was + ')' : '')); else toast('נשמר · ' + v + ' ' + P[2]);
    return;
  }
  if (a === 'st-where'){ stWhere = b.dataset.v; render(); return; }
  if (a === 'st-how'){ stHow = stHow === b.dataset.k ? '' : b.dataset.k; render(); return; }
  if (a === 'st-del'){ homeMut(() => { d.log = d.log.filter(l => l.id !== b.dataset.id); }); return; }
});

/* ----- משחק: מפה, אפקטים ואיורים ----- */
(function(){ const st = document.createElement('style'); st.textContent = `
.stloc{display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700}
.stloc.home{background:#fff4e0;color:#8a5a00}.stloc.park{background:#e3f7ec;color:#0b6b3a}
@media(prefers-color-scheme:dark){.stloc.home{background:#3a2e14;color:#ffd58a}.stloc.park{background:#173326;color:#8fe3b5}}
.stmap{background:linear-gradient(180deg,#14324a,#1f5a3d);border-radius:18px;padding:14px 10px 10px;color:#fff;position:relative;overflow:hidden}
.stmap::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 20% 10%,rgba(255,255,255,.12),transparent 40%),radial-gradient(circle at 80% 90%,rgba(255,215,0,.12),transparent 40%);pointer-events:none}
.sthero{display:flex;align-items:center;gap:12px;position:relative}
.stav{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;font-size:34px;background:rgba(255,255,255,.12);box-shadow:0 0 calc(6px + var(--pw)*2px) calc(var(--pw)*1px) rgba(255,210,80,.75);animation:stbreath 3s ease-in-out infinite}
@keyframes stbreath{50%{transform:scale(1.06)}}
.sthp{height:10px;border-radius:5px;background:rgba(255,255,255,.2);overflow:hidden;margin-top:6px}.sthp>i{display:block;height:100%;background:linear-gradient(90deg,#ffd43b,#ff922b)}
.stworld{font-size:12px;opacity:.85}
.strow{position:relative;display:flex;justify-content:space-between;gap:6px;margin:16px 4px 0}
.strow::before{content:'';position:absolute;top:24px;inset-inline:14px;border-top:3px dashed rgba(255,255,255,.35)}
.strow.rev{flex-direction:row-reverse}
.strow.past{opacity:.75}.strow.fog{opacity:.45;filter:grayscale(.7)}
.stlv{position:absolute;top:-14px;inset-inline-start:0;font-size:11px;font-weight:800;opacity:.85}
.sttile{position:relative;flex:1;max-width:52px;aspect-ratio:1;border-radius:12px;border:2px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);display:grid;place-items:center;font-size:22px;color:#fff;padding:0;font-family:inherit;cursor:pointer}
.sttile small{position:absolute;bottom:-17px;left:50%;transform:translateX(-50%);font-size:9px;white-space:nowrap;opacity:.9}
.sttile .loc{position:absolute;top:-8px;inset-inline-end:-6px;font-size:12px}
.sttile.done{background:linear-gradient(135deg,#ffd43b,#f08c00);border-color:#fff3bf;box-shadow:0 0 12px rgba(255,212,59,.7);overflow:hidden}
.sttile.done::after{content:'';position:absolute;inset:0;background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.7) 50%,transparent 70%);animation:stshine 2.6s infinite;border-radius:10px}
@keyframes stshine{from{transform:translateX(-120%)}to{transform:translateX(120%)}}
.sttile.next{border-color:#fff;animation:stpulse 1.4s infinite}
@keyframes stpulse{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}50%{box-shadow:0 0 0 8px rgba(255,255,255,0)}}
.sttile.lock{cursor:default;border-style:dashed}
.sttile.boss{max-width:60px;background:rgba(224,49,49,.35);border-color:#ff8787}
.sttile.boss.done{background:linear-gradient(135deg,#ff6b6b,#c92a2a);box-shadow:0 0 16px rgba(255,107,107,.9)}
.sttile .me{position:absolute;top:-24px;left:50%;transform:translateX(-50%);font-size:20px;animation:sthop 1s ease-in-out infinite}
@keyframes sthop{50%{transform:translate(-50%,-5px)}}
.sttile.pop{animation:stpop .9s ease-out}
@keyframes stpop{0%{transform:scale(.6)}50%{transform:scale(1.35)}100%{transform:scale(1)}}
.stspark{position:absolute;font-size:14px;pointer-events:none;animation:stspark 1.2s ease-out forwards}
@keyframes stspark{from{opacity:1;transform:translate(0,0) scale(1)}to{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.4)}}
.stwin{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(0,0,0,.55);animation:stfade 3.2s forwards;pointer-events:none}
.stwin div{background:linear-gradient(135deg,#ffd43b,#f76707);color:#fff;border-radius:22px;padding:22px 26px;text-align:center;font-size:22px;font-weight:900;box-shadow:0 10px 40px rgba(0,0,0,.4);animation:stpop .8s ease-out}
.stwin small{display:block;font-size:14px;font-weight:600;margin-top:6px}
@keyframes stfade{0%,80%{opacity:1}100%{opacity:0}}
.stxp{position:absolute;inset-inline-end:12px;top:8px;font-weight:900;color:#ffd43b;animation:stup 1.6s ease-out forwards;pointer-events:none}
@keyframes stup{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-40px)}}
.sthow{margin-top:8px;border-radius:12px;background:var(--bg);padding:8px}
.sthow svg{width:100%;max-width:300px;height:auto;display:block;margin:0 auto;color:var(--ink)}
.sthow .fa{animation:stfa 2.4s infinite steps(1)}.sthow .fb{animation:stfb 2.4s infinite steps(1)}
@keyframes stfa{0%{opacity:1}50%{opacity:0}}@keyframes stfb{0%{opacity:0}50%{opacity:1}}
.sthow ol{margin:6px 0 0;padding-inline-start:20px;font-size:14px}.sthow .bad{font-size:13px;color:var(--danger,#c92a2a);margin-top:4px}
`; document.head.appendChild(st); })();

const STX_WORLDS = [[1,'🌲 יער ההתחלה','הדוב השעיר'],[6,'⛰️ הרי הסלע','ענק האבן'],[11,'🏜️ מדבר האש','עקרב הלהבה'],[16,'❄️ ממלכת הקרח','זאב השלג'],[21,'🏰 מגדל האלופים','הדרקון הזהוב']];
const stWorld = L => STX_WORLDS.slice().reverse().find(w => L >= w[0]);
const STX_AV = ['🧑','🧑‍🦱','🥷','🦸','🦸‍♂️','🧙‍♂️','🐉'];
function stTile(k, L, d, curL){
  const S = STX_SESS[k], boss = k === 'boss', past = L < curL, future = L > curL;
  const catsDone = STX_ORDER.slice(0, 5).filter(x => d.lvDone[x]).length;
  const done = past || (L === curL && !!d.lvDone[k]);
  const next = L === curL && !done && k === (STX_ORDER.find(x => !d.lvDone[x] && (x !== 'boss' || catsDone === 5)));
  const lock = future || (L === curL && boss && catsDone < 5 && !done);
  const pop = stFx && stFx.k === k && stFx.l === L;
  const cls = 'sttile' + (boss ? ' boss' : '') + (done ? ' done' : '') + (next ? ' next' : '') + (lock ? ' lock' : '') + (pop ? ' pop' : '');
  const label = boss ? (stWorld(L)[2]) : S.n.split(' ')[0];
  return `<button class='${cls}' ${!lock && !past && !done ? `data-act='st-pick' data-k='${k}'` : ''} aria-label='${S.n} · שלב ${L}${done ? ' · הושלם' : lock ? ' · נעול' : ''}'>${lock && !boss ? '🔒' : done && !boss ? '✓' : S.ico}<span class='loc'>${STX_LOC[S.loc][0]}</span>${next ? `<span class='me'>${STX_AV[Math.min(STX_AV.length - 1, Math.floor((curL - 1) / 4))]}</span>` : ''}<small>${label}</small></button>`;
}
function stMapHtml(){
  const d = ST(), L = d.lvl, x = stXp(), tot = stSum(x), ol = stOv(tot), a0 = needFor(ol, 350), b0 = needFor(ol + 1, 350), w = stWorld(L);
  const pw = Math.min(10, ol + 1), pct = Math.max(0, Math.min(100, (tot - a0) / (b0 - a0) * 100));
  let h = `<div class='stmap'><div class='sthero'><div class='stav' style='--pw:${pw}'>${STX_AV[Math.min(STX_AV.length - 1, Math.floor((L - 1) / 4))]}</div><div style='flex:1;min-width:0'><div class='stworld'>${w[1]} · שלב ${L}</div><div style='font-weight:900;font-size:18px'>${titleOf(L)} · כוח ${ol}</div><div class='sthp'><i style='width:${pct.toFixed(1)}%'></i></div><div class='stworld' style='margin-top:3px'>${Math.round(tot).toLocaleString('he-IL')} נק׳ · עוד ${Math.max(1, Math.ceil(b0 - tot)).toLocaleString('he-IL')} לרמת כוח ${ol + 1}</div></div></div>`;
  const rows = [L + 2, L + 1, L, L - 1].filter(v => v >= 1);
  rows.forEach(lv => {
    const cls = 'strow' + (lv % 2 ? '' : ' rev') + (lv < L ? ' past' : lv > L ? ' fog' : '');
    h += `<div class='${cls}' style='margin-top:${lv === L + 2 ? 22 : 30}px'><span class='stlv'>${lv === L ? '▶ ' : ''}שלב ${lv}${(lv % 5 === 0) ? ' · 🏆' : ''}</span>${STX_ORDER.map(k => stTile(k, lv, d, L)).join('')}</div>`;
  });
  h += `<div style='height:18px'></div><div class='stworld' style='text-align:center'>🏠 = בית עם משקולות · 🌳 = פארק (מתח, מקבילים, חבל)</div>`;
  if (stFx && stFx.xp) h += `<span class='stxp'>+${stFx.xp}</span>`;
  return h + `</div>`;
}
function stSparks(){
  const t = document.querySelector('.sttile.pop'); if (!t) return;
  const r = t.getBoundingClientRect(), m = t.closest('.stmap'), mr = m.getBoundingClientRect();
  ['✨','⭐','💥','✨','⭐','💪'].forEach((e, i) => {
    const s = document.createElement('span'); s.className = 'stspark'; s.textContent = e;
    const ang = i / 6 * Math.PI * 2; s.style.setProperty('--dx', Math.cos(ang) * 46 + 'px'); s.style.setProperty('--dy', Math.sin(ang) * 46 + 'px');
    s.style.left = (r.left - mr.left + r.width / 2 - 7) + 'px'; s.style.top = (r.top - mr.top + r.height / 2 - 9) + 'px';
    m.appendChild(s); setTimeout(() => s.remove(), 1300);
  });
}
function stWin(title, sub){
  const o = document.createElement('div'); o.className = 'stwin'; o.innerHTML = `<div>${title}<small>${sub}</small></div>`;
  document.body.appendChild(o); setTimeout(() => o.remove(), 3300);
}

/* איורים: דמות מקלות, שני מצבים מתחלפים (התחלה ← סוף) */
const stP = (h, n, p, e1, w1, k1, f1, e2, w2, k2, f2) => ({h, n, p, e1, w1, k1, f1, e2:e2 || e1, w2:w2 || w1, k2:k2 || k1, f2:f2 || f1});
const STX_STAND = stP([50,22],[50,31],[50,60],[50,46],[50,60],[50,82],[50,104]);
const STX_FIG = {
  curl:{pr:'db', a:STX_STAND, b:stP([50,22],[50,31],[50,60],[50,46],[60,34],[50,82],[50,104]), s:['עומדים זקוף, משקולת בכל יד, כפות ידיים קדימה','מכופפים מרפקים ומעלים עד הכתף','מורידים לאט עד יישור'], bad:'המרפקים זזים קדימה או הגב מתנדנד'},
  hammer:{pr:'db', a:STX_STAND, b:stP([50,22],[50,31],[50,60],[50,46],[59,33],[50,82],[50,104]), s:['אחיזה כמו פטיש – אגודל למעלה','מעלים לכתף בלי להזיז את המרפק','מורידים לאט'], bad:'תנופה עם הגוף'},
  ohtri:{pr:'db', a:stP([50,22],[50,31],[50,60],[53,10],[44,22],[50,82],[50,104]), b:stP([50,22],[50,31],[50,60],[51,10],[51,-4],[50,82],[50,104]), s:['משקולת אחת בשתי ידיים מאחורי הראש','מיישרים ידיים למעלה','מורידים לאט אל מאחורי הראש'], bad:'מרפקים נפתחים לצדדים'},
  wrist:{pr:'db', seat:1, a:stP([56,38],[52,46],[44,74],[62,64],[80,72],[70,74],[72,104]), b:stP([56,38],[52,46],[44,74],[62,64],[80,60],[70,74],[72,104]), s:['יושבים, אמה מונחת על הירך וכף היד בחוץ','מורידים את המשקולת בשורש כף היד','מקפלים את שורש כף היד למעלה'], bad:'מרימים את כל האמה מהירך'},
  press:{pr:'db', a:stP([50,22],[50,31],[50,60],[57,38],[56,24],[50,82],[50,104]), b:stP([50,22],[50,31],[50,60],[51,14],[51,-2],[50,82],[50,104]), s:['משקולות בגובה הכתפיים','דוחפים ישר למעלה עד יישור','מורידים לאט לכתפיים'], bad:'קשת בגב התחתון – לכווץ בטן'},
  lat:{pr:'db', front:1, a:stP([50,22],[50,31],[50,60],[42,46],[40,60],[46,82],[44,104],[58,46],[60,60],[54,82],[56,104]), b:stP([50,22],[50,31],[50,60],[36,34],[22,33],[46,82],[44,104],[64,34],[78,33],[54,82],[56,104]), s:['עומדים, משקולות לצד הגוף','מרימים לצדדים עד גובה הכתפיים, מרפק מעט כפוף','מורידים לאט'], bad:'מרימים מעל גובה הכתף או עם תנופה'},
  push:{fl:1, a:stP([86,70],[78,74],[48,84],[78,84],[78,96],[30,90],[12,96]), b:stP([87,84],[78,88],[48,92],[68,82],[78,96],[30,94],[12,96]), s:['ידיים ברוחב כתפיים, גוף ישר כמו קרש','יורדים עד שהחזה כמעט נוגע ברצפה','דוחפים חזרה למעלה'], bad:'אגן שוקע או מורם'},
  fpress:{pr:'db', fl:1, a:stP([14,88],[22,92],[52,96],[30,94],[30,80],[68,80],[80,96]), b:stP([14,88],[22,92],[52,96],[26,80],[26,64],[68,80],[80,96]), s:['שוכבים על הגב, ברכיים כפופות','מרפקים על הרצפה, משקולות מעל החזה','דוחפים למעלה ומורידים עד שהמרפק נוגע ברצפה'], bad:'מקפיצים את המרפקים מהרצפה'},
  row:{pr:'db', a:stP([83,44],[75,48],[45,64],[73,62],[72,78],[55,84],[52,104]), b:stP([83,44],[75,48],[45,64],[62,52],[68,64],[55,84],[52,104]), s:['מתכופפים קדימה עם גב ישר, ברכיים רכות','מושכים משקולות לכיוון המותן','מורידים לאט'], bad:'גב עגול'},
  row1:{pr:'db', a:stP([83,44],[75,48],[45,64],[73,62],[72,78],[55,84],[52,104]), b:stP([83,44],[75,48],[45,64],[62,52],[68,64],[55,84],[52,104]), s:['יד וברך אחת נשענות על כיסא','מושכים את המשקולת למותן','מורידים לאט, ואז צד שני'], bad:'מסובבים את הגוף כדי למשוך'},
  revfly:{pr:'db', a:stP([83,44],[75,48],[45,64],[74,62],[74,78],[55,84],[52,104]), b:stP([83,44],[75,48],[45,64],[72,44],[70,34],[55,84],[52,104]), s:['מתכופפים קדימה, משקולות תלויות','פותחים ידיים לצדדים כמו כנפיים','סוגרים לאט'], bad:'משקל כבד מדי – עובדים עם תנופה'},
  pull:{bar:4, a:stP([52,22],[50,30],[50,58],[50,16],[50,4],[52,78],[52,96]), b:stP([52,-2],[50,8],[50,36],[42,16],[50,4],[52,56],[52,74]), s:['נתלים במוט, ידיים מעט רחבות מהכתפיים','מושכים עד שהסנטר מעל המוט','יורדים לאט עד יישור'], bad:'בעיטות ונדנוד'},
  arow:{lowbar:1, a:stP([22,76],[30,80],[60,92],[30,66],[30,52],[76,98],[92,104]), b:stP([22,58],[30,62],[60,82],[42,56],[30,52],[76,94],[92,104]), s:['מתחת למוט נמוך, גוף ישר ועקבים על הרצפה','מושכים את החזה אל המוט','יורדים לאט'], bad:'אגן נופל'},
  scap:{bar:4, a:stP([52,22],[50,30],[50,58],[50,16],[50,4],[52,78],[52,96]), b:stP([52,18],[50,26],[50,54],[50,14],[50,4],[52,74],[52,92]), s:['נתלים בידיים ישרות','מורידים כתפיים למטה בלי לכופף מרפקים – הגוף עולה מעט','משחררים לאט'], bad:'מכופפים מרפקים'},
  hang:{bar:4, a:stP([52,22],[50,30],[50,58],[50,16],[50,4],[52,78],[52,96]), b:stP([52,22],[50,30],[50,58],[50,16],[50,4],[52,78],[52,96]), s:['נתלים במוט עם אחיזה מלאה','כתפיים מעט למטה, נושמים רגוע','מחזיקים את הזמן'], bad:'מכווצים כתפיים לאוזניים'},
  lsit:{pbars:1, a:stP([50,28],[50,36],[50,62],[50,50],[50,62],[62,56],[64,72]), b:stP([50,28],[50,36],[50,62],[50,50],[50,62],[68,62],[86,62]), s:['נשענים על מקבילים בידיים ישרות','מרימים ברכיים (או רגליים ישרות) לפנים','מחזיקים'], bad:'כתפיים קורסות לאוזניים'},
  dips:{pbars:1, a:stP([50,30],[50,38],[50,66],[50,50],[50,62],[48,84],[40,92]), b:stP([52,48],[50,56],[50,84],[36,56],[50,62],[48,100],[40,108]), s:['נשענים על מקבילים בידיים ישרות','יורדים עד שהמרפק ב-90°','דוחפים חזרה למעלה'], bad:'יורדים עמוק מדי וכאב בכתף'},
  gsq:{pr:'db1', a:stP([50,22],[50,31],[50,60],[54,48],[56,40],[50,82],[50,104]), b:stP([50,42],[46,50],[36,78],[52,64],[58,56],[60,82],[52,104]), s:['משקולת אחת מוחזקת צמוד לחזה','יורדים לשבת אחורה עד שהירכיים מקבילות לרצפה','דוחפים דרך העקבים למעלה'], bad:'ברכיים קורסות פנימה'},
  rlunge:{pr:'db', a:STX_STAND, b:stP([48,42],[48,50],[48,80],[48,66],[48,80],[64,82],[64,104],[48,66],[48,80],[34,100],[22,104]), s:['עומדים זקוף עם משקולות','צעד גדול אחורה ויורדים עם הברך האחורית לרצפה','חוזרים לעמידה, ואז רגל שנייה'], bad:'הברך הקדמית עוברת הרבה מעבר לאצבעות'},
  rdl:{pr:'db', a:stP([50,22],[50,31],[50,60],[52,46],[54,64],[50,82],[50,104]), b:stP([78,50],[70,52],[40,62],[68,66],[66,80],[46,82],[48,104]), s:['משקולות מול הירכיים, ברכיים רכות','דוחפים ישבן אחורה ומורידים משקולות לאורך הרגליים','חוזרים לעמידה עם כיווץ ישבן'], bad:'גב עגול'},
  bridge:{fl:1, a:stP([12,96],[20,96],[48,98],[30,100],[40,100],[64,80],[74,104]), b:stP([12,96],[20,96],[46,80],[30,100],[40,100],[64,78],[74,104]), s:['שוכבים על הגב, ברכיים כפופות','מרימים אגן עד קו ישר מהכתף לברך','מחזיקים שנייה ויורדים'], bad:'קשת בגב במקום כיווץ ישבן'},
  plank:{fl:1, a:stP([84,82],[76,86],[48,94],[76,104],[90,104],[30,99],[12,104]), b:stP([84,82],[76,86],[48,94],[76,104],[90,104],[30,99],[12,104]), s:['אמות על הרצפה מתחת לכתפיים','גוף ישר מהראש לעקבים, בטן מכווצת','מחזיקים את הזמן'], bad:'אגן שוקע'},
  dead:{fl:1, a:stP([12,96],[20,96],[50,98],[20,84],[20,70],[50,78],[64,78]), b:stP([12,96],[20,96],[50,98],[20,84],[20,70],[50,78],[64,78],[10,88],[2,82],[68,92],[86,94]), s:['שוכבים על הגב, ידיים למעלה, ברכיים ב-90°','מורידים יד ורגל נגדית לכיוון הרצפה','חוזרים ומחליפים צד'], bad:'הגב התחתון מתרומם מהרצפה'},
  legr:{fl:1, a:stP([12,98],[20,98],[50,100],[32,102],[44,102],[70,100],[90,100]), b:stP([12,98],[20,98],[50,100],[32,102],[44,102],[54,80],[56,60]), s:['שוכבים על הגב, ידיים לצד הגוף','מרימים רגליים ישרות עד 90°','מורידים לאט בלי לגעת ברצפה'], bad:'הגב מתקמר'},
  legrh:{bar:4, a:stP([52,22],[50,30],[50,58],[50,16],[50,4],[52,78],[52,96]), b:stP([52,22],[50,30],[50,58],[50,16],[50,4],[70,54],[88,50]), s:['נתלים במוט','מרימים ברכיים/רגליים לכיוון החזה','מורידים לאט בלי להתנדנד'], bad:'נדנוד – לעצור בין חזרות'},
  twist:{pr:'db1', fl:1, a:stP([30,52],[36,60],[50,90],[46,70],[56,70],[70,76],[84,88]), b:stP([30,52],[36,60],[50,90],[40,74],[34,84],[70,76],[84,88]), s:['יושבים, גוף מעט אחורה, רגליים מורמות','מסובבים את המשקולת מצד לצד','שומרים בטן מכווצת'], bad:'מסובבים רק ידיים ולא את הגוף'},
  jsq:{a:stP([50,42],[46,50],[36,78],[56,60],[62,54],[60,82],[52,104]), b:stP([50,12],[50,21],[50,50],[46,6],[44,-6],[50,72],[50,92],[54,6],[56,-6]), s:['יורדים לסקוואט','מזנקים למעלה בכוח','נוחתים רך וישר לסקוואט הבא'], bad:'נחיתה על ברכיים נעולות'},
  hiit:{a:stP([50,42],[46,50],[36,78],[56,60],[62,54],[60,82],[52,104]), b:stP([50,12],[50,21],[50,50],[46,6],[44,-6],[50,72],[50,92],[54,6],[56,-6]), s:['30 שניות במאמץ: בורפי, מטפס הרים או קפיצות','30 שניות מנוחה','חוזרים לאורך כל הזמן'], bad:'יציאה מהר מדי ושחיקה בדקה הראשונה'}
};
STX_FIG.pushh = STX_FIG.push;
const stM = (p, m) => Object.assign({}, p, {m});
const STX_FRONT = stP([50,22],[50,31],[50,60],[42,46],[40,60],[46,82],[44,104],[58,46],[60,60],[54,82],[56,104]);
Object.assign(STX_FIG, {
  w_shrol:{front:1, a:STX_FRONT, b:stP([50,22],[50,27],[50,60],[42,42],[40,56],[46,82],[44,104],[58,42],[60,56],[54,82],[56,104]), s:['עומדים, ידיים רפויות','מרימים כתפיים לאוזניים, מגלגלים אחורה ולמטה','סיבובים איטיים וגדולים, ואז לכיוון ההפוך'], bad:'סיבובים מהירים וקטנים'},
  w_wrist:{a:stP([50,22],[50,31],[50,60],[60,40],[72,36],[50,82],[50,104]), b:stP([50,22],[50,31],[50,60],[60,40],[72,44],[50,82],[50,104]), s:['ידיים קדימה, אגרופים רפויים','מסובבים את שורשי כף היד במעגלים','חצי זמן לכל כיוון'], bad:'מסובבים את כל היד במקום רק את השורש'},
  w_catcow:{a:stM(stP([84,86],[76,78],[40,78],[76,91],[76,104],[40,104],[16,104]), [58,64]), b:stM(stP([86,66],[76,78],[40,78],[76,91],[76,104],[40,104],[16,104]), [58,88]), s:['על ארבע: ידיים מתחת לכתפיים, ברכיים מתחת לאגן','"חתול": מעגלים את הגב למעלה ומכניסים סנטר','"פרה": מורידים בטן, מרימים ראש וישבן. מחליפים לאט עם הנשימה'], bad:'תנועה מהירה – זה מתיחה איטית'},
  w_legswing:{a:stP([50,22],[50,31],[50,60],[50,46],[50,60],[50,82],[50,104],[50,46],[50,60],[60,80],[72,96]), b:stP([50,22],[50,31],[50,60],[50,46],[50,60],[50,82],[50,104],[50,46],[50,60],[40,80],[28,96]), s:['עומדים על רגל אחת, יד על קיר או עמוד','מנדנדים את הרגל השנייה קדימה ואחורה','15 שניות לכל רגל'], bad:'מתנדנדים עם כל הגוף'},
  w_bwsq:{a:stP([50,22],[50,31],[50,60],[60,44],[72,44],[50,82],[50,104]), b:stP([50,42],[46,50],[36,78],[58,52],[70,52],[60,82],[52,104]), s:['רגליים ברוחב כתפיים, ידיים קדימה','יורדים לשבת אחורה','עולים, 10 חזרות רגועות'], bad:'עקבים מתרוממים'},
  w_inch:{a:stP([66,96],[62,88],[48,60],[66,96],[70,104],[48,82],[48,104]), b:stP([86,70],[78,74],[48,84],[78,84],[78,96],[30,90],[12,96]), s:['מתכופפים ונוגעים ברצפה','"הולכים" עם הידיים קדימה עד פלאנק','הולכים חזרה עם הידיים וקמים'], bad:'מכופפים ברכיים הרבה – עדיף עד כמה שהגמישות מאפשרת'},
  w_armcirc:{front:1, a:stP([50,22],[50,31],[50,60],[36,28],[22,22],[46,82],[44,104],[64,28],[78,22],[54,82],[56,104]), b:stP([50,22],[50,31],[50,60],[36,38],[22,44],[46,82],[44,104],[64,38],[78,44],[54,82],[56,104]), s:['ידיים פתוחות לצדדים','מעגלים קטנים שהולכים וגדלים','אחרי 15 שניות מחליפים כיוון'], bad:'כתפיים מורמות לאוזניים'},
  w_hipcirc:{front:1, a:stP([50,22],[50,31],[46,60],[40,44],[44,58],[44,82],[44,104],[60,44],[54,58],[54,82],[56,104]), b:stP([50,22],[50,31],[54,60],[40,44],[46,58],[46,82],[44,104],[60,44],[56,58],[56,82],[56,104]), s:['ידיים על המותניים, רגליים ברוחב כתפיים','מסובבים את האגן במעגלים גדולים','חצי מהזמן לכל כיוון, ואז סיבובי כתפיים'], bad:'מזיזים את הכתפיים במקום את האגן'},
  w_rope:{pr:'rope', front:1, a:stP([50,22],[50,31],[50,60],[40,48],[34,60],[48,82],[48,104],[60,48],[66,60],[52,82],[52,104]), b:stP([50,16],[50,25],[50,54],[40,42],[34,54],[48,76],[48,96],[60,42],[66,54],[52,76],[52,96]), s:['חבל מאחורי העקבים, ידיות בגובה המותן','מסובבים מפרקי כף היד ולא כל היד','קפיצות קטנות על כריות הרגליים'], bad:'קפיצות גבוהות מדי'},
  w_jj:{front:1, a:STX_FRONT, b:stP([50,22],[50,31],[50,60],[40,18],[34,6],[40,82],[34,104],[60,18],[66,6],[60,82],[66,104]), s:['עומדים, רגליים צמודות','קופצים: רגליים לצדדים וידיים מעל הראש','קופצים חזרה, בקצב רגוע'], bad:'נחיתה על העקבים'}
});
function stWarmFig(label){
  const M = [[/חתול/, 'w_catcow'], [/פרקי כף יד/, 'w_wrist'], [/כתפיים וירכיים/, 'w_hipcirc'], [/סיבובי כתפיים/, 'w_shrol'], [/סיבובי זרועות/, 'w_armcirc'], [/תלייה/, 'hang'], [/נדנוד רגליים/, 'w_legswing'], [/סקוואט משקל גוף/, 'w_bwsq'], [/מעבר לפלאנק/, 'w_inch'], [/שכיבות סמיכה/, 'push'], [/אמפינג/, 'w_jj'], [/חבל/, 'w_rope']];
  const f = M.find(x => x[0].test(label)); return f ? f[1] : '';
}
function stFigKey(it){ if (it.k === 'legr' && /תלייה/.test(it.name)) return 'legrh'; return it.k; }
function stPose(p, pr, cls){
  const L = (a, b) => `<line x1='${a[0]}' y1='${a[1]}' x2='${b[0]}' y2='${b[1]}'/>`;
  const db = w => `<rect x='${w[0] - 5}' y='${w[1] - 2}' width='10' height='4' rx='1.5' fill='currentColor' stroke='none'/>`;
  let s = `<g class='${cls}' stroke='currentColor' stroke-width='3.2' stroke-linecap='round' fill='none'>` + (p.m ? L(p.n, p.m) + L(p.m, p.p) : L(p.n, p.p)) + L(p.n, p.e2) + L(p.e2, p.w2) + L(p.p, p.k2) + L(p.k2, p.f2) + L(p.n, p.e1) + L(p.e1, p.w1) + L(p.p, p.k1) + L(p.k1, p.f1) + `<circle cx='${p.h[0]}' cy='${p.h[1]}' r='6' fill='var(--bg)'/>`;
  if (pr === 'db'){ s += db(p.w1); if (p.w2 !== p.w1) s += db(p.w2); }
  if (pr === 'db1') s += db(p.w1);
  if (pr === 'rope'){ const fy = Math.max(p.f1[1], p.f2[1]) + 4; s += `<path d='M${p.w1[0]} ${p.w1[1]} Q50 ${fy + 8} ${p.w2[0]} ${p.w2[1]}' stroke='#e8590c' stroke-width='1.8'/>`; }
  return s + '</g>';
}
function stFigHtml(it){
  const f = STX_FIG[stFigKey(it)]; if (!f) return '';
  let env = `<line x1='0' y1='106' x2='100' y2='106' stroke='currentColor' stroke-opacity='.25' stroke-width='2'/>`;
  if (f.bar) env += `<line x1='25' y1='4' x2='75' y2='4' stroke='#868e96' stroke-width='3'/><line x1='25' y1='4' x2='25' y2='106' stroke='#868e96' stroke-width='2'/><line x1='75' y1='4' x2='75' y2='106' stroke='#868e96' stroke-width='2'/>`;
  if (f.lowbar) env += `<line x1='12' y1='52' x2='48' y2='52' stroke='#868e96' stroke-width='3'/><line x1='14' y1='52' x2='14' y2='106' stroke='#868e96' stroke-width='2'/>`;
  if (f.pbars) env += `<line x1='30' y1='63' x2='80' y2='63' stroke='#868e96' stroke-width='3'/><line x1='34' y1='63' x2='34' y2='106' stroke='#868e96' stroke-width='2'/><line x1='76' y1='63' x2='76' y2='106' stroke='#868e96' stroke-width='2'/>`;
  if (f.seat) env += `<rect x='30' y='76' width='22' height='4' fill='#868e96'/><line x1='34' y1='80' x2='34' y2='106' stroke='#868e96' stroke-width='2'/>`;
  const one = (p, cls) => `<svg viewBox='-4 -14 108 124' aria-hidden='true'>${env}${stPose(p, f.pr, cls)}</svg>`;
  return `<div class='sthow'><div style='display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:6px;align-items:center'>` +
    `<div style='text-align:center;font-size:11px' class='muted'>${one(f.a, '')}התחלה</div><div style='text-align:center;font-size:11px' class='muted'>${one(f.b, '')}סוף</div>` +
    `<div style='text-align:center;font-size:11px' class='muted'><svg viewBox='-4 -14 108 124' aria-hidden='true'>${env}${stPose(f.a, f.pr, 'fa')}${stPose(f.b, f.pr, 'fb')}</svg>בתנועה</div></div>` +
    `<ol>${f.s.map(x => `<li>${x}</li>`).join('')}</ol><div class='bad'>⚠️ טעות נפוצה: ${f.bad}</div></div>`;
}

/* חיבור לניווט: לשוניות כוח והתקדמות במקום המסלול הישן (נשאר כארכיון) */
const stRenderOrig = render;
render = function(){
  if (app === 'workout' && ['str','strp','run','climb'].indexOf(tab) < 0) tab = 'strp';
  if (app === 'workout' && (tab === 'str' || tab === 'strp')){
    renderNav(); renderSeg(); $('hero').hidden = true;
    if (tab === 'str') renderStr(); else renderStrP();
    return;
  }
  stRenderOrig();
};
const stSegOrig = renderSeg;
renderSeg = function(){
  if (app === 'workout'){
    const T = [['strp','🧙 דף דמות'],['str','כוח'],['run','ריצה 10K'],['climb','טיפוס']], el = $('seg');
    el.hidden = false;
    el.innerHTML = T.map(([k, t]) => `<button data-act='tab' data-tab='${k}'${tab === k ? ' aria-current=page' : ''}>${t}</button>`).join('');
    return;
  }
  stSegOrig();
};
tab = 'strp';
render();
