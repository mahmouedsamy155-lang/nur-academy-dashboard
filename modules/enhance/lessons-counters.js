/* lessons-counters.js — شرائح عدادات «الحصص» على الموبايل: ٣ في سطر و«نسبة الحضور» لوحدها تحتها (زي القديم). */
(function () {
  "use strict";
  if (window.__nurCnt3) return;
  window.__nurCnt3 = true;

  var CSS = [
    ".nur-cnt3{display:grid!important;grid-template-columns:repeat(3,max-content)!important;justify-content:start!important;align-items:center!important;gap:6px!important;row-gap:6px!important}",
    ".nur-cnt3>span{font-size:10px!important;line-height:15px!important;height:17px!important;min-height:17px!important;max-height:17px!important;padding:1px 8px!important}",
    ".nur-cnt3>span:nth-child(4){grid-column:1/-1!important;justify-self:start!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-cnt3-css")) return;
    var s = document.createElement("style"); s.id = "nur-cnt3-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function run() {
    var divs = document.querySelectorAll(".route-content div.flex-wrap, .route-content div[class*='flex-wrap']");
    for (var i = 0; i < divs.length; i++) {
      var d = divs[i];
      var spans = d.children;
      if (spans.length !== 4) continue;
      var ok = true;
      for (var j = 0; j < 4; j++) if (spans[j].tagName !== "SPAN") { ok = false; break; }
      if (!ok) continue;
      if (!/نسبة الحضور/.test(d.textContent || "")) continue;
      if (d.classList.contains("nur-cnt3")) continue;
      d.classList.add("nur-cnt3");
    }
  }

  function boot() {
    css(); run();
    try { new MutationObserver(function () { queueMicrotask(run); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    window.addEventListener("hashchange", run);
    setInterval(run, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
