/* calendar-clean.js — خانات المواعيد في التقويم زي القديم: «١٠:٠٠ صباحًا متاح» من غير علامة «+».
   بنخفي أي علامة «+» جوّه خانة فيها كلمة «متاح»، والأرقام زي ما هي (مش بنلمسها). */
(function () {
  "use strict";
  if (window.__nurCalClean) return;
  window.__nurCalClean = true;

  function run() {
    var h = location.hash || "";
    if (h.indexOf("#/calendar") !== 0) return;
    var all = document.querySelectorAll(".route-content div, .route-content button, .route-content span");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.children.length > 1) continue;
      var t = (el.textContent || "").trim();
      if (t !== "+" && t !== "＋") continue;
      var host = el.parentElement;
      var inside = false;
      for (var k = 0; k < 4 && host; k++) {
        if (/متاح/.test(host.textContent || "")) { inside = true; break; }
        host = host.parentElement;
      }
      if (!inside) continue;
      el.style.setProperty("display", "none", "important");
      el.setAttribute("data-nur-cal-plus", "1");
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { setTimeout(schedule, 400); });
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
