/* follow-compact.js — بند ٣٠: حقول تقرير المتابعة أصغر وأقرب لبعض
   وكمان بيمنع الفورم إنه يوسّع الصفحة (كان بيطلع ١٢٣٢px على شاشة ٣٩٠). */
(function () {
  "use strict";
  if (window.__nurFollowCompact) return;
  window.__nurFollowCompact = true;

  var CSS = [
    ".nur-fu-form{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}",
    ".nur-fu-form>div{min-width:0!important}",
    ".nur-fu-form label{font-size:11px!important;line-height:1.1!important;margin-bottom:2px!important;color:#6b6252!important}",
    ".nur-fu-form [role=combobox],.nur-fu-form input{height:34px!important;min-height:34px!important;font-size:12.5px!important;padding:0 8px!important;width:100%!important}",
    ".nur-fu-form [role=combobox] svg{width:14px!important;height:14px!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-fu-compact-css")) return;
    var s = document.createElement("style"); s.id = "nur-fu-compact-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function run() {
    if (location.hash.indexOf("follow-up") === -1) return;
    var grids = document.querySelectorAll("main .grid");
    for (var i = 0; i < grids.length; i++) {
      var g = grids[i];
      if (g.closest("[role=dialog]")) continue;
      var combos = g.querySelectorAll("[role=combobox]").length;
      var hasDate = !!g.querySelector('input[type=date]');
      if (combos < 3 && !hasDate) continue;
      if (!g.classList.contains("nur-fu-form")) g.classList.add("nur-fu-form");
      /* شيل كلاس الفلاتر بتاع صفحة الحصص لو اتسرّب هنا */
      if (g.classList.contains("nur-filters")) g.classList.remove("nur-filters");
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 200); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
