/* parity-cuts.js — حاجات مش موجودة في القديم فبتتشال من واجهتنا (بند: «لو مش في القديم، متضيفهوش»).
   دلوقتي: زرار «تسجيل صرف» في شاشة الرواتب — القديم عنده «طباعة كشف راتب» بس. */
(function () {
  "use strict";
  if (window.__nurParityCuts) return;
  window.__nurParityCuts = true;
  var CUT = [/^تسجيل صرف$/];
  function run() {
    var els = document.querySelectorAll('button,a,[role="button"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("data-nur-cut") === "1") continue;
      var t = (el.textContent || "").replace(/\s+/g, " ").trim();
      for (var k = 0; k < CUT.length; k++) {
        if (CUT[k].test(t)) { el.style.display = "none"; el.setAttribute("data-nur-cut", "1"); break; }
      }
    }
  }
  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
