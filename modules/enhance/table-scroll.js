/* table-scroll.js — بند ٥٠: جداول نور الدين (المعلمون/الطلاب/الأكاديميات) تتسحب أفقيًا
   جوه حاوية سكرول، بدل ما الأعمدة تتقطع من الشمال. */
(function () {
  "use strict";
  if (window.__nurTableScroll) return;
  window.__nurTableScroll = true;

  var CSS = [
    ".nur-tscroll{overflow-x:auto!important;-webkit-overflow-scrolling:touch;scrollbar-width:none;max-width:100%;touch-action:pan-y!important}",
    ".nur-tscroll::-webkit-scrollbar{display:none}",
    ".nur-tscroll>table{min-width:max-content}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-tscroll-css")) return;
    var s = document.createElement("style"); s.id = "nur-tscroll-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  /* السحب بالإصبع: على /noor الجداول اللي بنعيد بناءها بنفسنا مش بتتسحب
     باللمس (السكرول الأصلي مش بيستجيب) — وده كان بيخلّي ١٠ أعمدة من ١٣
     مستحيل توصلها على الموبايل. فبنحركها بإيدينا ١:١ مع الإصبع،
     وtouch-action:pan-y بتخلّي المتصفح يسلّم السحب الأفقي لنا ويسيب
     السحب الرأسي للصفحة زي ما هو. */
  function drag(wr) {
    if (wr.__nurDrag) return;
    wr.__nurDrag = true;
    var sx = 0, sy = 0, sl = 0, on = false, dir = 0;
    wr.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      on = true; dir = 0;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; sl = wr.scrollLeft;
    }, { passive: true });
    wr.addEventListener("touchmove", function (e) {
      if (!on || e.touches.length !== 1) return;
      var dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (!dir) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        dir = Math.abs(dx) > Math.abs(dy) ? 1 : -1;
        if (dir < 0) { on = false; return; }   /* سحب رأسي = صفحة، مش جدول */
      }
      wr.scrollLeft = sl + dx;
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function end() { on = false; dir = 0; }
    wr.addEventListener("touchend", end, { passive: true });
    wr.addEventListener("touchcancel", end, { passive: true });
  }

  function run() {
    var tables = document.querySelectorAll("main table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.closest("#nur-lessons")) continue;
      var p = t.parentElement;
      if (!p) continue;
      if (!p.classList.contains("nur-tscroll")) p.classList.add("nur-tscroll");
      drag(p);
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
