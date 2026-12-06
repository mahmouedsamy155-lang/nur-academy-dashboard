/* table-scroll.js — بند ٥٠: جداول نور الدين (المعلمون/الطلاب/الأكاديميات) تتسحب أفقيًا
   جوه حاوية سكرول، بدل ما الأعمدة تتقطع من الشمال. */
(function () {
  "use strict";
  if (window.__nurTableScroll) return;
  window.__nurTableScroll = true;

  var CSS = [
    ".nur-tscroll{overflow-x:auto!important;-webkit-overflow-scrolling:touch;scrollbar-width:none;max-width:100%}",
    ".nur-tscroll::-webkit-scrollbar{display:none}",
    ".nur-tscroll>table{min-width:max-content}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-tscroll-css")) return;
    var s = document.createElement("style"); s.id = "nur-tscroll-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function run() {
    var tables = document.querySelectorAll("main table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.closest("#nur-lessons") || t.closest(".nur-tscroll")) continue;
      var p = t.parentElement;
      if (!p) continue;
      if (!p.classList.contains("nur-tscroll")) p.classList.add("nur-tscroll");
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
