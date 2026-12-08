/* sal-toolbar.js — بيقرا فلتر الشهر/السنة من تولبار التطبيق نفسه (مش بيضيف تولبار تاني).
   التطبيق بيرسم زرار الشهر (ديسمبر) وزرار السنة (٢٠٢٦) — إحنا بنقراهم ونبلّغ الكروت.
   ممنوع نكرر أي عنصر: التولبار الوحيد هو تولبار التطبيق. */
(function () {
  "use strict";
  if (window.__nurSalToolbar) return;
  window.__nurSalToolbar = true;

  var MONTHS = { "يناير": 1, "فبراير": 2, "مارس": 3, "أبريل": 4, "ابريل": 4, "مايو": 5, "يونيو": 6, "يوليو": 7, "أغسطس": 8, "سبتمبر": 9, "أكتوبر": 10, "اكتوبر": 10, "نوفمبر": 11, "ديسمبر": 12 };
  var F = window.__nurSalFilter || {};
  F.academy = F.academy || ""; F.teacher = F.teacher || ""; F.student = F.student || "";
  F.payment = F.payment || ""; F.month = F.month || 0; F.year = F.year || 0; F.suspended = !!F.suspended;
  window.__nurSalFilter = F;

  function ar2n(s) {
    return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
  }
  function vis(e) { return !!(e && e.offsetParent !== null && (e.textContent || "").trim()); }

  /* بندوّر على زرار الشهر وزرار السنة اللي التطبيق راسمهم في شاشة الرواتب */
  function nativePick() {
    var host = document.querySelector(".route-content");
    if (!host) return null;
    var mEl = null, yEl = null;
    var nodes = [].slice.call(host.querySelectorAll("button,[role=button],[role=combobox],select"));
    nodes.forEach(function (e) {
      if (!vis(e)) return;
      var t = (e.textContent || "").trim();
      if (e.tagName === "SELECT") {
        var ot = (e.options[e.selectedIndex] || {}).textContent || "";
        ot = ot.trim();
        if (!mEl && MONTHS[ot]) mEl = { el: e, txt: ot };
        if (!yEl && /^\d{4}$/.test(ar2n(ot))) yEl = { el: e, txt: ar2n(ot) };
        return;
      }
      if (!mEl && MONTHS[t] && t.length <= 8) { mEl = { el: e, txt: t }; return; }
      if (!yEl && /^\d{4}$/.test(ar2n(t))) { yEl = { el: e, txt: ar2n(t) }; }
    });
    if (!mEl || !yEl) return null;
    return { m: MONTHS[mEl.txt], y: Number(yEl.txt), mEl: mEl.el, yEl: yEl.el };
  }

  var last = "";
  function sync(force) {
    var h = location.hash || "";
    if (h.indexOf("#/salaries") !== 0) return;
    /* شيل أي تولبار قديم كان اتحقن (تكرار) */
    var dup = document.getElementById("nur-saltb");
    if (dup && dup.parentNode) dup.parentNode.removeChild(dup);
    var n = nativePick();
    if (!n || !n.m || !n.y) return;
    var sig = n.m + "/" + n.y;
    if (sig === last && !force) return;
    last = sig;
    F.month = n.m; F.year = n.y;
    F.mEl = n.mEl; F.yEl = n.yEl;
    try { window.dispatchEvent(new CustomEvent("nur:sal-filter", { detail: F })); } catch (e) { }
  }

  function boot() {
    sync(true);
    document.addEventListener("click", function () { setTimeout(function () { sync(); }, 120); setTimeout(function () { sync(); }, 500); }, true);
    new MutationObserver(function () { sync(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("hashchange", function () { last = ""; sync(true); });
    setInterval(function () { sync(); }, 700);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
