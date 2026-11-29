/* ---------- tasks + stock / shopping ---------- */
const HKEY = "home2";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const mkItem = (name, qty, want, unit, cat) => ({id:uid(), name, qty, want, unit, cat, got:false});

let home = null;
try { const raw = localStorage.getItem(HKEY); if (raw){ const o = JSON.parse(raw); if (o && Array.isArray(o.items)) home = o; } } catch(e){}
if (!home) home = {
  seeded:false, ts:0, tasks:[], extras:[],
  items:[
    mkItem("שמפו", 2, 2, "", "טואלטיקה"),
    mkItem("מרכך שיער", 2, 2, "", "טואלטיקה"),
    mkItem("תחליב רחצה", 2, 2, "", "טואלטיקה"),
    mkItem("משחת שיניים", 2, 2, "", "טואלטיקה"),
    mkItem("דאודורנט", 2, 2, "", "טואלטיקה"),
    mkItem("מקלוני אוזניים", 1, 1, "חבילה", "טואלטיקה"),
    mkItem("חלב", 1, 1, "", "מקרר"),
    mkItem("ביצים (תבנית 12)", 1, 1, "תבנית", "מקרר"),
    mkItem("חמאה", 1, 1, "", "מקרר"),
    mkItem("שמנת", 1, 1, "", "מקרר"),
    mkItem("פסטרמה", 1, 1, "חבילה", "מקרר"),
    mkItem("מרגז", 1, 1, "חבילה", "מקרר"),
    mkItem("בשר טחון", 1, 1, "ק״ג", "בשר וקפואים"),
    mkItem("עוף פרוס", 1, 1, "ק״ג", "בשר וקפואים"),
    mkItem("צ׳יפס קפוא", 1, 1, "", "בשר וקפואים"),
    mkItem("ארטיק טוויסט", 1, 1, "", "בשר וקפואים"),
    mkItem("קפה", 1, 1, "", "מזווה"),
    mkItem("סוכר", 1, 1, "", "מזווה"),
    mkItem("תמצית וניל", 1, 1, "", "מזווה"),
    mkItem("מלח", 1, 1, "", "מזווה"),
    mkItem("קמח פסטה", 1, 1, "", "מזווה"),
    mkItem("פסטה", 4, 4, "חבילות", "מזווה"),
    mkItem("אורז", 2, 2, "", "מזווה"),
    mkItem("פתיתים", 2, 2, "", "מזווה"),
    mkItem("שמן", 2, 2, "", "מזווה"),
    mkItem("שמן זית", 2, 2, "", "מזווה"),
    mkItem("רוטב עגבניות מוטי", 3, 3, "", "מזווה"),
    mkItem("רכז עגבניות מוטי (שפורפרת)", 2, 2, "", "מזווה"),
    mkItem("לחמניות", 1, 1, "חבילה", "מזווה"),
    mkItem("בצל", 3, 3, "", "ירקות"),
    mkItem("שום", 4, 4, "ראשים", "ירקות"),
    mkItem("בטטות", 3, 3, "", "ירקות"),
    mkItem("בירה", 2, 2, "שישיות", "משקאות"),
    mkItem("ספרינג שתיה מתוקה", 3, 3, "", "משקאות"),
    mkItem("שוופס שתיה מתוקה", 2, 2, "", "משקאות"),
    mkItem("שקיות קטנות לפח", 3, 3, "", "ניקיון"),
    mkItem("שקיות זבל", 1, 1, "", "ניקיון"),
    mkItem("פרסיל כביסה", 1, 1, "", "ניקיון"),
    mkItem("מרכך כביסה", 2, 2, "", "ניקיון"),
    mkItem("מגבונים", 2, 2, "", "ניקיון"),
    mkItem("נייר סופג", 1, 1, "חבילה", "ניקיון"),
    mkItem("סבון ידיים", 1, 1, "מארז", "ניקיון"),
    mkItem("סבון כלים", 2, 2, "", "ניקיון")
  ]
};

const needOf = it => Math.max(0, (parseInt(it.want, 10) || 0) - (parseInt(it.qty, 10) || 0));
function buyCount(){ return home.items.filter(i => needOf(i) > 0 && !i.got).length + home.extras.filter(e => !e.done).length; }

let shopTab = "buy", form = null, stockCat = "all";
const draft = {t:"", x:""};

/* persistence: local + same per-user sync the workout uses */
let hDoc = null, hBusy = false, hDirty = false, hTimer = null;
function homeData(){ return JSON.parse(JSON.stringify({tasks:home.tasks, items:home.items, extras:home.extras, seeded:!!home.seeded, tv:home.tv || 0, money:home.money || null, plan:home.plan || [], fixed:home.fixed || [], days:home.days || {}, pay:home.pay || null, asst:home.asst || null, run:home.run || null, climb:home.climb || null, str:home.str || null, ts:home.ts})); }
function homeSave(){
  home.ts = Date.now();
  try { localStorage.setItem(HKEY, JSON.stringify(home)); } catch(e){}
  hDirty = true; clearTimeout(hTimer); hTimer = setTimeout(hFlush, 500);
}
async function hFlush(){
  if (hBusy || !hDirty || !hDoc) return;
  hBusy = true; hDirty = false;
  try { await hDoc.set(homeData()); } catch(e){}
  hBusy = false;
  if (hDirty) hFlush();
}
async function initHome(){
  try {
    const cl = window.claude; if (!cl || !cl.use) return;
    const [db, user] = await Promise.all([cl.use("db"), cl.use("user")]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    hDoc = db.doc("data/users/" + id + "/home2");
    hDoc.onSnapshot(snap => {
      const d = snap.exists ? snap.data() : null;
      const rts = d ? (d.ts || 0) : 0;
      if (d && rts > (home.ts || 0)){
        home = {tasks:d.tasks || [], items:d.items || [], extras:d.extras || [], seeded:!!d.seeded, tv:d.tv || 0, money:d.money || null, plan:d.plan || [], fixed:d.fixed || [], days:d.days || {}, pay:d.pay || null, asst:d.asst || null, run:d.run || null, climb:d.climb || null, str:d.str || null, ts:rts}; ensureSeed(); ensureMoney(); ensurePlan();
        try { localStorage.setItem(HKEY, JSON.stringify(home)); } catch(e){}
        render();
      } else if ((home.ts || 0) > rts && !snap.metadata.fromCache && !snap.metadata.hasPendingWrites){
        hDirty = true; hFlush();
      }
    }, () => {});
  } catch(e){}
}
function homeMut(fn){ fn(); homeSave(); render(); }
function refocus(id){ setTimeout(() => { const e = $(id); if (e) e.focus(); }, 0); }
