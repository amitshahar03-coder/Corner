/* ====== יומן: ציר 00:00–24:00 עם גרירה ושינוי משך ====== */
const CAL_H = 60, SNAP = 5;
let aCalMode = "grid", aCalScroll = null, calDrag = null;
(function(){ const st = document.createElement("style"); st.textContent =
  ".calwrap{position:relative;height:62vh;min-height:360px;overflow-y:auto;border:1px solid var(--line);border-radius:14px;background:var(--surface);-webkit-overflow-scrolling:touch}" +
  ".calgrid{position:relative;margin-inline-start:46px;height:" + (24 * CAL_H) + "px}" +
  ".calhr{position:absolute;inset-inline:0;border-top:1px solid var(--line);height:0}" +
  ".calhr.half{border-top-style:dotted;opacity:.6}" +
  ".callbl{position:absolute;right:-44px;width:40px;font-size:11px;color:var(--muted,#6b7280);transform:translateY(-7px);text-align:center;direction:ltr}" +
  ".calb{position:absolute;box-sizing:border-box;border-radius:8px;padding:3px 6px;font-size:12px;line-height:1.25;overflow:hidden;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;box-shadow:0 1px 2px rgba(0,0,0,.15)}" +
  ".calb.ro{cursor:default;touch-action:auto}" +
  ".calb.dragging{opacity:.85;box-shadow:0 6px 16px rgba(0,0,0,.3);z-index:20;cursor:grabbing}" +
  ".calb .ct{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".calb .cm{opacity:.9;font-size:11px;direction:ltr;text-align:end}" +
  ".calb .rz{position:absolute;inset-inline:0;bottom:0;height:10px;cursor:ns-resize;touch-action:none}" +
  ".calb .rz::after{content:'';position:absolute;left:50%;bottom:3px;width:22px;height:3px;margin-left:-11px;border-radius:2px;background:rgba(255,255,255,.7)}" +
  ".calwork{position:absolute;inset-inline:0;background:rgba(74,120,181,.13);border:1.5px solid #4a78b5;border-radius:10px;pointer-events:none;z-index:1}" +
  ".calwork .wh{pointer-events:auto;touch-action:none;cursor:grab;position:absolute;left:0;top:0;bottom:0;width:26px;background:#4a78b5;color:#fff;font-size:12px;font-weight:700;border-radius:8px 0 0 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;user-select:none;-webkit-user-select:none;writing-mode:vertical-rl}" +
  ".calwork .rz{pointer-events:auto;position:absolute;inset-inline:0;bottom:0;height:14px;cursor:ns-resize;touch-action:none}" +
  ".calwork .rz::after{content:'';position:absolute;left:50%;bottom:4px;width:26px;height:3px;margin-left:-13px;border-radius:2px;background:#4a78b5}" +
  ".calwork.dragging{box-shadow:0 6px 16px rgba(0,0,0,.25);z-index:18}" +
  ".calb{z-index:5}" +
  ".calnow{position:absolute;inset-inline:0;border-top:2px solid #ef4444;z-index:15;pointer-events:none}" +
  ".calnow::before{content:'';position:absolute;inset-inline-start:-5px;top:-5px;width:8px;height:8px;border-radius:50%;background:#ef4444}" +
  ".caltip{position:absolute;right:-46px;width:44px;font-size:11px;font-weight:700;background:var(--accent);color:var(--accent-ink);border-radius:6px;text-align:center;direction:ltr;z-index:25;pointer-events:none}";
  document.head.appendChild(st); })();
function calColor(it){
  if (it.k === "work") return "#4a78b5";
  if (it.k === "commute") return "#94a3b8";
  if (it.k === "fixed") return "#64748b";
  if (it.k === "lodge") return "#7c3aed";
  if (it.k === "event") return "#d9a21b";
  return it.cat ? catInfo(it.cat).c : "#64748b";
}
function calLayout(items){
  const L = items.map(it => Object.assign({}, it, {e2:Math.max(it.e, it.s + 15)})).sort((a, b) => a.s - b.s || b.e2 - a.e2);
  let group = [], gEnd = -1;
  const flush = () => { const n = group.reduce((m, x) => Math.max(m, x.lane + 1), 1); group.forEach(x => x.lanes = n); group = []; };
  L.forEach(it => {
    if (it.s >= gEnd && group.length) flush();
    const used = group.filter(x => x.e2 > it.s).map(x => x.lane); let lane = 0; while (used.indexOf(lane) >= 0) lane++;
    it.lane = lane; group.push(it); gEnd = Math.max(gEnd, it.e2);
  });
  if (group.length) flush();
  return L;
}
function calHtml(ds, items){
  const T = todayDate(), isToday = ds === ymd(T);
  let h = '<div class="calwrap" id="calwrap"><div class="calgrid" id="calgrid" data-d="' + ds + '">';
  for (let i = 0; i < 24; i++){
    h += '<div class="calhr" style="top:' + i * CAL_H + 'px"><span class="callbl">' + pad2(i) + ':00</span></div><div class="calhr half" style="top:' + (i * CAL_H + CAL_H / 2) + 'px"></div>';
  }
  items.filter(it => it.k === "work").forEach(it => {
    const top = it.s / 60 * CAL_H, hgt = Math.max(24, (Math.min(it.e, 1440) - it.s) / 60 * CAL_H);
    h += '<div class="calb calwork" data-cal="work" data-s="' + it.s + '" data-e="' + it.e + '" style="top:' + top + 'px;height:' + hgt + 'px;padding:0;color:var(--ink);background:rgba(74,120,181,.13);box-shadow:none">' +
      '<div class="wh"><span>⋮⋮ ' + esc(it.t) + ' · ' + tm(it.s) + '–' + tm(Math.min(it.e, 1440)) + '</span></div><div class="rz" data-rz="1" style="left:26px;right:0"></div></div>';
  });
  calLayout(items.filter(it => (it.st !== "cancel" || it.id) && it.k !== "work")).forEach(it => {
    const top = it.s / 60 * CAL_H, hgt = Math.max(16, (Math.min(it.e, 1440) - it.s) / 60 * CAL_H - 2), w = 100 / it.lanes;
    const movable = (it.id && !it.g) || it.k === "work" || !!it.back, kind = it.id ? "plan" : it.back ? "back" : it.k;
    const cls = "calb" + (movable ? "" : " ro"), col = calColor(it), dim = it.st === "cancel" || it.st === "done";
    h += '<div class="' + cls + '" data-cal="' + kind + '"' + (it.id ? ' data-id="' + it.id + '"' : '') + ' data-s="' + it.s + '" data-e="' + it.e + '" style="top:' + top + 'px;height:' + hgt + 'px;inset-inline-start:calc((100% - 28px) * ' + (it.lane / it.lanes) + ' + 2px);width:calc((100% - 28px) / ' + it.lanes + ' - 4px);background:' + col + (it.aux || it.k === "commute" ? ';opacity:.75' : '') + (dim ? ';opacity:.45' : '') + (it.st === "cancel" ? ';text-decoration:line-through' : '') + '">' +
      '<div class="ct">' + (it.st === "done" ? '✓ ' : '') + esc(it.t) + '</div>' + (hgt > 30 ? '<div class="cm">' + tm(it.s) + '–' + tm(Math.min(it.e, 1440)) + '</div>' : '') +
      (movable && !it.back && hgt >= 44 ? '<div class="rz" data-rz="1"></div>' : '') + '</div>';
  });
  if (isToday) h += '<div class="calnow" style="top:' + (nowMin() / 60 * CAL_H) + 'px"></div>';
  return h + '</div></div><div class="muted" style="font-size:12px;margin:6px 2px 0">גרירה = הזזה (המשך נשמר) · ידית למטה = שינוי משך · נגיעה בפריט = עריכה · נגיעה בשטח ריק (גם בתוך העבודה) = הוספה · הפס הכחול = הזזת יום העבודה</div>';
}
function calAfterRender(ds, items){
  const w = document.getElementById("calwrap"); if (!w) return;
  if (aCalScroll != null && aCalScroll.d === ds) w.scrollTop = aCalScroll.top;
  else {
    const first = items.filter(i => i.k !== "commute").reduce((m, i) => Math.min(m, i.s), 1440);
    const target = ds === ymd(todayDate()) ? nowMin() - 90 : Math.min(first, 420) - 30;
    w.scrollTop = Math.max(0, target / 60 * CAL_H);
  }
  w.addEventListener("scroll", () => { aCalScroll = {d:ds, top:w.scrollTop}; }, {passive:true});
}
const calSnap = m => Math.round(m / SNAP) * SNAP;
document.addEventListener("pointerdown", ev => {
  const el = ev.target.closest && ev.target.closest(".calb"); if (!el || el.classList.contains("ro")) return;
  if (el.classList.contains("calwork") && !ev.target.closest(".wh,.rz")) return;
  const grid = el.parentElement, rz = !!ev.target.closest("[data-rz]");
  calDrag = {el, grid, rz, id:el.dataset.id || "", kind:el.dataset.cal, s0:+el.dataset.s, e0:+el.dataset.e, y0:ev.clientY, moved:false, pid:ev.pointerId, top0:parseFloat(el.style.top), h0:parseFloat(el.style.height)};
  try { el.setPointerCapture(ev.pointerId); } catch(e){}
  ev.preventDefault();
});
document.addEventListener("pointermove", ev => {
  const d = calDrag; if (!d || ev.pointerId !== d.pid) return;
  const dy = ev.clientY - d.y0;
  if (!d.moved && Math.abs(dy) < 6) return;
  if (!d.moved){ d.moved = true; d.el.classList.add("dragging"); d.tip = document.createElement("div"); d.tip.className = "caltip"; d.grid.appendChild(d.tip); }
  const dm = calSnap(dy / CAL_H * 60), len = d.e0 - d.s0;
  if (d.rz){
    const e = Math.min(1440, Math.max(d.s0 + SNAP, d.e0 + dm)); d.ns = d.s0; d.ne = e;
    d.el.style.height = Math.max(16, (e - d.s0) / 60 * CAL_H - 2) + "px";
    d.tip.style.top = (e / 60 * CAL_H - 8) + "px"; d.tip.textContent = tm(e);
  } else {
    const s = Math.min(1440 - len, Math.max(0, d.s0 + dm)); d.ns = s; d.ne = s + len;
    d.el.style.top = (s / 60 * CAL_H) + "px";
    d.tip.style.top = (s / 60 * CAL_H - 8) + "px"; d.tip.textContent = tm(s);
  }
  const w = document.getElementById("calwrap");
  if (w){ const r = w.getBoundingClientRect(); if (ev.clientY < r.top + 30) w.scrollTop -= 8; else if (ev.clientY > r.bottom - 30) w.scrollTop += 8; }
  ev.preventDefault();
});
function calEnd(ev){
  const d = calDrag; if (!d || (ev && ev.pointerId != null && ev.pointerId !== d.pid)) return;
  calDrag = null;
  if (d.tip) d.tip.remove();
  if (!d.moved){ if (d.id){ aEdit = aEdit === d.id ? "" : d.id; render(); setTimeout(() => { const p = document.getElementById("caledit"); if (p) p.scrollIntoView({behavior:"smooth", block:"nearest"}); }, 30); } else if (d.kind === "work"){ const c = document.querySelector('[data-as="ws"]'); if (c) c.scrollIntoView({behavior:"smooth", block:"center"}); } return; }
  const ds = d.grid.dataset.d, ns = d.ns, ne = d.ne;
  if (ns == null || (ns === d.s0 && ne === d.e0)){ render(); return; }
  homeMut(() => {
    if (d.kind === "back"){
      home.days[ds] = Object.assign({}, home.days[ds] || {}, dayInfo(ds), {backAt:ns});
      aMsg = "נסיעת החזרה זזה ל-" + tm(ns) + ". אפשר להחזיר לסוף העבודה בכרטיס היום.";
    } else if (d.kind === "work"){
      const inf = dayInfo(ds);
      if (d.rz) home.days[ds] = Object.assign({}, home.days[ds] || {}, inf, {e:ne});
      else home.days[ds] = Object.assign({}, home.days[ds] || {}, inf, {s:ns, e:ne});
      aMsg = "שעות העבודה עודכנו: " + tm(home.days[ds].s) + "–" + tm(home.days[ds].e) + " (הנסיעות זזו איתן).";
    } else {
      const b = home.plan.find(x => x.id === d.id); if (!b) return;
      if (d.rz){ b.m = ne - b.s; const after = home.plan.filter(x => x.link === b.id && x.s >= d.e0 - 1); after.forEach(x => { x.s += ne - d.e0; }); }
      else { const delta = ns - b.s; b.s = ns; home.plan.forEach(x => { if (x.link === b.id) x.s += delta; }); }
    }
  });
}
document.addEventListener("pointerup", calEnd);
document.addEventListener("pointercancel", ev => { if (calDrag && calDrag.moved) calEnd(); else if (calDrag){ if (calDrag.tip) calDrag.tip.remove(); calDrag = null; } });
/* בטלפון: לתפוס את המגע כדי שהאפליקציה/הגלילה לא ייקחו את הגרירה */
document.addEventListener("touchstart", ev => { const t = ev.target.closest && ev.target.closest(".calb:not(.ro)"); if (t && (!t.classList.contains("calwork") || ev.target.closest(".wh,.rz"))) ev.preventDefault(); }, {passive:false});
document.addEventListener("touchmove", ev => { if (calDrag) ev.preventDefault(); }, {passive:false});
document.addEventListener("click", ev => {
  const g = ev.target.closest && ev.target.closest("#calgrid"); if (!g) return; const hit = ev.target.closest(".calb"); if (hit && !(hit.classList.contains("calwork") && !ev.target.closest(".wh,.rz"))) return;
  const r = g.getBoundingClientRect(), m = Math.max(0, Math.min(1425, Math.floor((ev.clientY - r.top) / CAL_H * 60 / 15) * 15));
  const inWork = workOn(g.dataset.d).some(w => m >= w[0] && m < w[1]);
  aForm = {d:g.dataset.d, s:m, e:m + 30, title:"", tid:"", cat:inWork ? "עבודה" : ""}; aEdit = ""; render();
  setTimeout(() => { const f = document.querySelector('[data-as="f-title"]'); if (f){ f.scrollIntoView({behavior:"smooth", block:"center"}); } }, 30);
});
