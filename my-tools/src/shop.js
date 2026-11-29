/* hint the keyboard / dictation that text boxes expect Hebrew */
document.addEventListener("focusin", ev => {
  const t = ev.target;
  if (t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && (t.type === "text" || !t.type)))){ if (!t.lang) t.lang = "he"; }
});

/* ---------- wish list: big purchases, outside the grocery list; buying one asks for a receipt ---------- */
const WCATS = ["בית", "ריהוט", "כביסה", "אלקטרוניקה", "אחר"], WPRI = [["u", "דחוף"], ["s", "בקרוב"], ["l", "יום אחד"]];
const funCat = () => { const c = MY().cats.find(x => x.grp === "fun"); return c ? c.id : ""; };
function rcApplyWish(d){ const f = funCat(); if (f) d.cat = f; d.items.forEach(x => { if (x.k === "b") x.k = "l"; }); }
function rcBanner(){
  const w = rcEnsure().wish.find(x => x.id === rcFor); if (!w) return "";
  return '<div class="card"><h2>קניתי: ' + esc(w.name) + '</h2><p class="muted" style="margin:6px 0 12px">העלה את הקבלה ואקרא ממנה את התאריך, המחיר והפירוט. ההוצאה תירשם במותרות ולא בקניות.</p>' +
    (rcDraft || rcBusy ? '' : '<div class="btns"><button class="ghost" data-act="rc-manual">בלי קבלה, להזין ידנית</button><button class="link" data-act="rc-wcancel">ביטול</button></div>') + '</div>';
}
function mRcp(D, st, en){ return (rcFor ? rcBanner() : "") + mRcp0(D, st, en); }
function wishForm(){
  const f = wf;
  return '<form class="card form" data-form="wish"><h2 class="full">' + (f.id ? 'עריכת פריט' : 'פריט חדש') + '</h2>' + mfld("wf", "name", "מה רוצים לקנות", f.name, {full:true}) +
    '<div class="fld full"><label>נושא</label><div class="kinds">' + WCATS.map(c => gchip("wf-cat", 'data-c="' + c + '"', c, f.cat === c)).join("") + '</div></div>' +
    mfld("wf", "price", "מחיר משוער (לא חובה)", f.price, {dec:true}) +
    '<div class="fld full"><label>דחיפות</label><div class="kinds">' + WPRI.map(p => gchip("wf-pri", 'data-p="' + p[0] + '"', p[1], f.pri === p[0])).join("") + '</div></div>' +
    mfld("wf", "note", "הערה או קישור (לא חובה)", f.note, {full:true}) +
    '<div class="btns"><button class="cta" type="submit">שמור</button><button class="cta alt" type="button" data-act="wf-cancel">ביטול</button>' +
    (f.id ? '<button class="cta bad" type="button" data-act="wf-del">' + (wishDel === f.id ? 'בטוח? לחץ שוב למחיקה' : 'מחק') + '</button>' : '') + '</div></form>';
}
function wishRow(w){
  const p = rnum(w.price);
  return '<div class="row"><div class="main"><button class="nm" data-act="wf-edit" data-id="' + w.id + '">' + esc(w.name) + '</button><div class="meta"><span>' + esc(w.cat || "אחר") + '</span>' + (p ? '<span>≈' + nis(p) + '</span>' : '') + (w.note ? '<span>' + esc(w.note) + '</span>' : '') + '</div></div>' +
    '<div class="stk" style="flex-direction:column;gap:4px;align-items:stretch">' + (home.extras.some(e => e.wish === w.id && !e.done) ? '<span class="pill ok">ברשימת הקניות</span>' : '<button class="ghost add" data-act="wish-list" data-id="' + w.id + '">+ לרשימת הקניות</button>') + '<button class="ghost add" data-act="wish-bought" data-id="' + w.id + '">קניתי</button></div></div>';
}
function renderWish(){
  const M = rcEnsure(), open = M.wish.filter(w => !w.bought), done = M.wish.filter(w => w.bought);
  const est = open.reduce((a, w) => a + rnum(w.price), 0);
  let h = wf ? wishForm() : "";
  h += '<div class="card head"><div><h2>משאלות</h2><div class="muted">' + (open.length === 1 ? 'פריט אחד' : open.length + ' פריטים') + (est ? ' · ≈' + nis(est) + ' בסך הכול' : '') + '</div></div><button class="ghost" data-act="wf-new">+ פריט חדש</button></div>';
  if (!open.length && !wf) h += '<div class="empty">אין עדיין משאלות. הוסף דברים כמו ארונית נעליים, מתלה כביסה או ספה. הרשימה הזו לא נכנסת לקניות ולא לתקציב.</div>';
  WPRI.forEach(p => {
    const arr = open.filter(w => (w.pri || "s") === p[0]); if (!arr.length) return;
    h += '<div class="label">' + p[1] + '</div>' + arr.map(wishRow).join("");
  });
  if (done.length){
    h += '<div class="label split"><span>נקנו (' + done.length + ')</span><span class="amt">' + nis(done.reduce((a, w) => a + w.bought.total, 0)) + '</span></div>';
    done.slice().sort((a, b) => a.bought.date < b.bought.date ? 1 : -1).forEach(w => {
      h += '<div class="row done"><div class="main"><div class="nm">' + esc(w.name) + '</div><div class="meta"><span>' + fmtDate(pdate(w.bought.date)) + '</span></div></div><span class="amt">' + nis(w.bought.total) + '</span></div>';
    });
  }
  $("view").innerHTML = h;
}
function saveWish(){
  const M = rcEnsure(), f = wf, name = String(f.name || "").trim();
  if (!name){ toast("צריך לכתוב שם לפריט"); return; }
  homeMut(() => {
    const rec = {name, cat:f.cat || "אחר", price:String(f.price || "").trim(), note:String(f.note || "").trim(), pri:f.pri || "s"};
    if (f.id){ const w = M.wish.find(x => x.id === f.id); if (w) Object.assign(w, rec); }
    else M.wish.push(Object.assign({id:uid(), bought:null}, rec));
    wf = null; wishDel = null;
  });
}
document.addEventListener("submit", ev => {
  const fm = ev.target.closest && ev.target.closest("form[data-form]");
  if (fm && fm.dataset.form === "wish" && wf){ ev.preventDefault(); saveWish(); }
});
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id, M = rcEnsure();
  if (act === "wf-new"){ wf = {id:null, name:"", cat:"בית", price:"", note:"", pri:"s"}; wishDel = null; render(); window.scrollTo(0, 0); refocus("wf-name"); return; }
  if (act === "wf-edit"){ const w = M.wish.find(x => x.id === id); if (w){ wf = {id:w.id, name:w.name, cat:w.cat, price:w.price || "", note:w.note || "", pri:w.pri || "s"}; wishDel = null; render(); window.scrollTo(0, 0); } return; }
  if (act === "wf-cancel"){ wf = null; wishDel = null; render(); return; }
  if (act === "wf-cat" && wf){ wf.cat = b.dataset.c; render(); return; }
  if (act === "wf-pri" && wf){ wf.pri = b.dataset.p; render(); return; }
  if (act === "wf-del" && wf){
    if (wishDel !== wf.id){ wishDel = wf.id; render(); return; }
    const wid = wf.id; homeMut(() => { M.wish = M.wish.filter(x => x.id !== wid); wf = null; wishDel = null; }); return;
  }
  if (act === "wish-list"){
    const w = M.wish.find(x => x.id === id);
    if (w && !home.extras.some(e => e.wish === id && !e.done)){ homeMut(() => { home.extras.push({id:uid(), name:w.name, done:false, wish:id}); }); toast("נוסף לרשימת הקניות"); }
    return;
  }
  if (act === "wish-bought"){
    rcFor = id; rcDraft = null; rcErr = ""; app = "money"; mTab = "rcp"; try { localStorage.setItem("app1", "money"); } catch (e){}
    window.scrollTo(0, 0); render(); return;
  }
  if (act === "rc-wcancel"){ rcFor = null; app = "shop"; shopTab = "wish"; try { localStorage.setItem("app1", "shop"); } catch (e){} render(); return; }
  if (act === "rc-manual"){
    const w = M.wish.find(x => x.id === rcFor);
    rcDraft = {store:"", date:ymd(todayDate()), total:w && rnum(w.price) ? String(rnum(w.price)) : "", cat:funCat(), items:[], addStock:false, cur:"ILS", ilsTotal:"", rate:"", rateSrc:"est", manual:true};
    render(); return;
  }
});

/* ---------- shopping + stock ---------- */
function groups(list){
  const g = new Map();
  list.forEach(i => { const k = i.cat || "כללי"; if (!g.has(k)) g.set(k, []); g.get(k).push(i); });
  return g;
}
function renderShop(){ if (shopTab === "buy") renderBuy(); else if (shopTab === "wish") renderWish(); else renderStock(); }

function buyRow(it){
  const n = needOf(it);
  return '<div class="row'+(it.got?' done':'')+'"><button class="chk'+(it.got?' on':'')+'" data-act="s-got" data-id="'+it.id+'" aria-pressed="'+!!it.got+'" aria-label="'+esc(it.name)+' נקנה">'+(it.got?'✓':'')+'</button>' +
    '<div class="main"><div class="nm">'+esc(it.name)+'</div><div class="meta"><span>לקנות <b class="num">'+n+'</b>'+(it.unit?' '+esc(it.unit):'')+'</span><span>יש '+it.qty+' מתוך '+it.want+'</span>'+priceTag(it)+'</div></div></div>';
}
function extraRow(e){
  return '<div class="row'+(e.done?' done':'')+'"><button class="chk'+(e.done?' on':'')+'" data-act="x-got" data-id="'+e.id+'" aria-pressed="'+!!e.done+'" aria-label="'+esc(e.name)+' נקנה">'+(e.done?'✓':'')+'</button>' +
    '<div class="main"><div class="nm">'+esc(e.name)+'</div></div>' +
    '<button class="icon" data-act="x-del" data-id="'+e.id+'" aria-label="מחק מהרשימה">×</button></div>';
}
function renderBuy(){
  const need = home.items.filter(i => needOf(i) > 0);
  const gotN = need.filter(i => i.got).length + home.extras.filter(e => e.done).length;
  let h = seedBanner() +
    '<div class="card"><h2>רשימת קניות</h2><div class="muted">'+(need.length ? need.length+' מוצרים חסרים במלאי' : 'המלאי מלא')+(home.extras.length ? ' · '+home.extras.length+' נוספים' : '')+'</div>' +
    '<form class="addrow" data-form="extra"><input id="x-new" data-f="x" type="text" autocomplete="off" enterkeyhint="done" placeholder="עוד משהו לקנות, חד פעמי" aria-label="פריט חד פעמי" value="'+esc(draft.x)+'"><button class="cta" type="submit">הוסף</button></form></div>';
  h += buyEstimate();
  if (!need.length && !home.extras.length) h += '<div class="empty">אין מה לקנות. כשתוריד כמות במלאי, המוצר יופיע כאן.</div>';
  groups(need).forEach((arr, k) => { h += '<div class="label">'+esc(k)+'</div>'; arr.forEach(it => { h += buyRow(it); }); });
  if (home.extras.length){ h += '<div class="label">פריטים נוספים</div>'; home.extras.forEach(e => { h += extraRow(e); }); }
  if (gotN) h += '<button class="cta" data-act="s-finish">קניתי · עדכן מלאי ('+gotN+')</button>';
  $("view").innerHTML = h;
}
function addExtra(){
  const el = $("x-new"), t = (el ? el.value : draft.x).trim();
  if (!t) return;
  draft.x = "";
  homeMut(() => home.extras.push({id:uid(), name:t, done:false}));
  refocus("x-new");
}

function itemRow(it){
  const n = needOf(it);
  const pill = n > 0 ? (parseInt(it.qty, 10) === 0 ? '<span class="pill out">אזל</span>' : '<span class="pill warn">חסר '+n+'</span>') : '<span class="pill ok">מלא</span>';
  return '<div class="row"><div class="main"><button class="nm" data-act="s-edit" data-id="'+it.id+'">'+esc(it.name)+'</button>' +
    '<div class="meta">'+pill+'<span>רצוי '+it.want+(it.unit?' '+esc(it.unit):'')+'</span>'+priceTag(it)+'</div></div>' +
    '<div class="stk"><button class="icon" data-act="s-dec" data-id="'+it.id+'" aria-label="הורד אחד: '+esc(it.name)+'">−</button>' +
    '<span class="qty">'+it.qty+'</span>' +
    '<button class="icon" data-act="s-inc" data-id="'+it.id+'" aria-label="הוסף אחד: '+esc(it.name)+'">+</button></div></div>';
}
function fld(k, label, val, num, full, list){
  return '<div class="fld'+(full?' full':'')+'"><label for="f-'+k+'">'+label+'</label><input id="f-'+k+'" data-f="f.'+k+'" type="text"'+(num?' inputmode="numeric" pattern="[0-9]*"':'')+(list?' list="'+list+'"':'')+' autocomplete="off" value="'+esc(val)+'"></div>';
}
function stockFormHtml(){
  const f = form, cats = [...new Set(home.items.map(i => i.cat || "כללי"))];
  return '<form class="card form" data-form="item"><h2 class="full">'+(f.id ? 'עריכת מוצר' : 'מוצר חדש')+'</h2>' +
    fld("name", "שם המוצר", f.name, false, true) +
    fld("qty", "כמה יש עכשיו", f.qty, true) +
    fld("want", "כמה אני רוצה שיהיה", f.want, true) +
    fld("unit", "יחידה (לא חובה)", f.unit, false) +
    fld("cat", "קטגוריה", f.cat, false, false, "cats") +
    '<datalist id="cats">'+cats.map(c => '<option value="'+esc(c)+'">').join("")+'</datalist>' +
    '<div class="btns"><button class="cta" type="submit">שמור</button><button class="cta alt" type="button" data-act="f-cancel">ביטול</button>' +
    (f.id ? '<button class="cta bad" type="button" data-act="f-del">'+(f.confirmDel ? 'בטוח? לחץ שוב למחיקה' : 'מחק')+'</button>' : '') + '</div></form>';
}
function renderStock(){
  const missing = home.items.filter(i => needOf(i) > 0).length;
  let h = seedBanner();
  if (form) h += stockFormHtml();
  h += '<div class="card head"><div><h2>המלאי שלי</h2><div class="muted">'+home.items.length+' מוצרים · '+missing+' חסרים</div></div>' +
    '<button class="ghost" data-act="s-new">+ מוצר חדש</button></div>';
  if (!home.items.length) h += '<div class="empty">אין עדיין מוצרים. הוסף מוצרי מפתח וכמה אתה רוצה שיהיה מכל אחד.</div>';
  const g = groups(home.items);
  if (stockCat !== "all" && !g.has(stockCat)) stockCat = "all";
  if (home.items.length){
    const chip = (k, label, n, miss) => '<button class="catchip" data-act="cat" data-cat="'+esc(k)+'"'+(stockCat===k?' aria-current="true"':'')+'>'+esc(label)+' <span class="cnt">'+n+'</span>'+(miss ? '<span class="badge-n" aria-label="חסרים">'+miss+'</span>' : '')+'</button>';
    h += '<div class="catbar" id="catbar" role="tablist" aria-label="קטגוריות">' + chip("all", "הכול", home.items.length, missing);
    g.forEach((arr, k) => { h += chip(k, k, arr.length, arr.filter(i => needOf(i) > 0).length); });
    h += '</div>';
  }
  g.forEach((arr, k) => {
    if (stockCat !== "all" && stockCat !== k) return;
    if (stockCat === "all") h += '<div class="label">'+esc(k)+'</div>';
    arr.forEach(it => { h += itemRow(it); });
  });
  const old = document.getElementById("catbar"), sl = old ? old.scrollLeft : 0;
  $("view").innerHTML = h;
  const nb = document.getElementById("catbar"); if (nb) nb.scrollLeft = sl;
}
function saveItem(){
  const f = form; if (!f) return;
  const name = String(f.name || "").trim();
  if (!name){ toast("צריך לכתוב שם למוצר"); return; }
  const num = (v, d) => { const n = parseInt(v, 10); return isNaN(n) ? d : Math.max(0, n); };
  const rec = {name, qty:num(f.qty, 0), want:num(f.want, 1), unit:String(f.unit || "").trim(), cat:String(f.cat || "").trim() || "כללי"};
  homeMut(() => {
    if (f.id){ const it = home.items.find(i => i.id === f.id); if (it) Object.assign(it, rec); }
    else home.items.push(Object.assign({id:uid(), got:false}, rec));
    form = null;
  });
}

/* ---------- events ---------- */
document.addEventListener("input", ev => {
  const f = ev.target && ev.target.dataset && ev.target.dataset.f; if (!f) return;
  if (f === "t") draft.t = ev.target.value;
  else if (f === "x") draft.x = ev.target.value;
  else if (f.indexOf("f.") === 0 && form) form[f.slice(2)] = ev.target.value;
  else if (f.indexOf("g.") === 0 && tform) tform[f.slice(2)] = ev.target.value;
});
document.addEventListener("submit", ev => {
  const fm = ev.target.closest && ev.target.closest("form[data-form]"); if (!fm) return;
  ev.preventDefault();
  const k = fm.dataset.form;
  if (k === "quick") addQuick(); else if (k === "tform") saveTask(); else if (k === "extra") addExtra(); else if (k === "item") saveItem();
});
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  const item = () => home.items.find(i => i.id === id);
  if (act === "app"){ app = b.dataset.app; try { localStorage.setItem("app1", app); } catch(e){} window.scrollTo(0, 0); render(); return; }
  if (act === "stab"){ shopTab = b.dataset.tab; form = null; window.scrollTo(0, 0); render(); return; }
  if (act === "cat"){
    stockCat = b.dataset.cat; render();
    const a = document.querySelector('.catchip[aria-current="true"]');
    if (a && a.scrollIntoView) a.scrollIntoView({inline:"center", block:"nearest"});
    return;
  }
  if (act === "seed-ok"){ homeMut(() => { home.seeded = false; }); return; }
  if (act === "t-toggle"){ homeMut(() => { const t = home.tasks.find(x => x.id === id); if (t) t.done = !t.done; }); return; }
  if (act === "t-del"){ homeMut(() => { home.tasks = home.tasks.filter(x => x.id !== id); }); return; }
  if (act === "t-clear"){ homeMut(() => { home.tasks = home.tasks.filter(x => !x.done); }); return; }
  if (act === "s-got"){ homeMut(() => { const it = item(); if (it) it.got = !it.got; }); return; }
  if (act === "x-got"){ homeMut(() => { const e = home.extras.find(x => x.id === id); if (e) e.done = !e.done; }); return; }
  if (act === "x-del"){ homeMut(() => { home.extras = home.extras.filter(x => x.id !== id); }); return; }
  if (act === "s-finish"){
    homeMut(() => {
      home.items.forEach(it => { if (it.got){ it.qty = Math.max(parseInt(it.qty, 10) || 0, parseInt(it.want, 10) || 0); it.got = false; } });
      home.extras = home.extras.filter(e => !e.done);
    });
    toast("המלאי עודכן");
    return;
  }
  if (act === "s-dec"){ homeMut(() => { const it = item(); if (it){ it.qty = Math.max(0, (parseInt(it.qty, 10) || 0) - 1); it.got = false; } }); return; }
  if (act === "s-inc"){ homeMut(() => { const it = item(); if (it) it.qty = (parseInt(it.qty, 10) || 0) + 1; }); return; }
  if (act === "s-edit"){
    const it = item();
    if (it){ form = {id:it.id, name:it.name, qty:String(it.qty), want:String(it.want), unit:it.unit || "", cat:it.cat || "", confirmDel:false}; render(); window.scrollTo(0, 0); }
    return;
  }
  if (act === "s-new"){ form = {id:null, name:"", qty:"1", want:"1", unit:"", cat:(stockCat === "all" ? "" : stockCat), confirmDel:false}; render(); window.scrollTo(0, 0); refocus("f-name"); return; }
  if (act === "f-cancel"){ form = null; render(); return; }
  if (act === "f-del" && form){
    if (!form.confirmDel){ form.confirmDel = true; render(); return; }
    const fid = form.id;
    homeMut(() => { home.items = home.items.filter(i => i.id !== fid); form = null; });
    return;
  }
});
