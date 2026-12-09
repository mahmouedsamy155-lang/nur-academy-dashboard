/* route-cleanup.js — كل شاشة بتتنضف لما تسيب راوتها. */
(function () {
  "use strict";
  if (window.__nurRouteCleanup) return;
  window.__nurRouteCleanup = true;
  var CAL = ["nur-cal-wrap", "nur-week-grid", "nur-cal-plus", "nur-cal-head", "nur-cal-modes", "nur-cal-nav", "nur-cal-title", "nur-cal-filter"];
  function hash() { return (location.hash || "").split("?")[0]; }
  function on(path) { return hash().indexOf(path) === 0; }
  function clean() {
    if (!on("#/salaries") && !on("#/finance")) {
      var fw = document.getElementById("nur-fin-wrap");
      if (fw) fw.remove();
      document.body.classList.remove("nur-fin-own");
    }
    if (on("#/salaries") || on("#/finance")) {
      var sw = document.getElementById("nur-salt-wrap");
      if (sw) sw.remove();          /* جدول التطبيق القديم مش بيقعد فوق شاشتنا */
    }
    if (!on("#/calendar")) {
      CAL.forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
      var dl = document.getElementById("nur-les-dlg");
      if (dl) dl.remove();
    }
  }
  window.addEventListener("hashchange", function () { setTimeout(clean, 30); setTimeout(clean, 400); });
  setTimeout(clean, 900);
  window.__nurRouteClean = clean;
})();
