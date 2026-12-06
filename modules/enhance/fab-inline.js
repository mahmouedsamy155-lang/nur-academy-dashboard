/* fab-inline.js — لا أزرار عائمة فوق المحتوى: أزرار الموديولات (جلسة تسميع، تقرير الحصص، الصور، الشهادات، الواتساب)
   بتتنقل لصف أدوات عادي أعلى الشاشة، فمستحيل تغطي كارت أو زر حفظ. */
(function () {
  "use strict";
  if (window.__nurFabInline) return;
  window.__nurFabInline = true;
  var SEL = ".gpx-fab,.cf-fab,.ipx-fab,.lpx-fab,.wa-fab";
  var css = document.createElement("style");
  css.textContent =
    SEL.split(",").map(function (s) { return "#nur-fabbar " + s; }).join(",") +
    "{position:static!important;inset:auto!important;z-index:auto!important;margin:0 0 .5rem!important;box-shadow:var(--shadow-soft)!important}" +
    "#nur-fabbar{display:flex;flex-wrap:wrap;gap:.5rem}";
  document.head.appendChild(css);
  function bar() {
    var main = document.querySelector("main.app-main");
    if (!main) return null;
    var b = document.getElementById("nur-fabbar");
    if (!b) { b = document.createElement("div"); b.id = "nur-fabbar"; }
    if (b.parentNode !== main || main.firstChild !== b) main.insertBefore(b, main.firstChild);
    return b;
  }
  function run() {
    var fabs = document.querySelectorAll(SEL);
    if (!fabs.length) return;
    var b = bar();
    if (!b) return;
    for (var i = 0; i < fabs.length; i++) if (fabs[i].parentNode !== b) b.appendChild(fabs[i]);
  }
  var t = null;
  function sched() { clearTimeout(t); t = setTimeout(run, 80); }
  function start() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
