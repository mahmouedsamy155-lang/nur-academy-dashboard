/* sal-filters.js — القديم بيعرض فلاتر «الشهر · من · إلى» و«جميع الأكاديميات/المعلمين/الطلاب/كل حالات السداد»
   مفتوحة على الصفحة. عندنا نفس الفلاتر موجودة جوه <details> مقفول («تصفية متقدمة»)،
   فبنفتحه عشان كل الفلاتر تبان زي القديم — من غير ما نبني فلتر جديد. */
(function () {
  "use strict";
  if (window.__nurSalFilters) return;
  window.__nurSalFilters = true;

  function onSalaries() {
    return (location.hash || "").indexOf("#/salaries") === 0;
  }

  function run() {
    if (!onSalaries()) return;
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    var ds = rc.querySelectorAll("details");
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].hasAttribute("open")) continue;
      /* بس التفاصيل اللي فيها فلاتر (من/إلى) */
      if (!ds[i].querySelector("input[type='date']")) continue;
      ds[i].setAttribute("open", "");
    }
  }

  setInterval(run, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 500); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
