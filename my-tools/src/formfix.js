/* תיקון: בתוך תצוגת claude.ai אין שליחת טפסים, לכן מפעילים את השמירה ישירות */
(function(){
  const fire = fm => { const ev = new Event("submit", {bubbles:true, cancelable:true}); fm.dispatchEvent(ev); };
  document.addEventListener("click", ev => {
    const btn = ev.target.closest && ev.target.closest("button"); if (!btn) return;
    const fm = btn.closest("form[data-form]"); if (!fm) return;
    const t = (btn.getAttribute("type") || "submit").toLowerCase(); if (t !== "submit") return;
    ev.preventDefault(); fire(fm);
  }, true);
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Enter" || ev.isComposing) return;
    const el = ev.target; if (!el || el.tagName !== "INPUT") return;
    const fm = el.closest("form[data-form]"); if (!fm) return;
    ev.preventDefault(); fire(fm);
  }, true);
})();
