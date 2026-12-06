/* settings-mobile.js — الإعدادات على الموبايل: عمود واحد بدل عمودين 176px */
(function () {
  "use strict";
  if (window.__nurSettingsMobile) return;
  window.__nurSettingsMobile = true;
  function run() {
    if (window.innerWidth > 640) return;
    var gs = document.querySelectorAll(".nur-filters");
    for (var i = 0; i < gs.length; i++) {
      if (getComputedStyle(gs[i]).gridTemplateColumns.split(" ").length > 1) {
        gs[i].style.setProperty("grid-template-columns", "1fr", "important");
      }
    }
  }
  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 200); }
  function boot() { run(); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
