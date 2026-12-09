/* academy-finance-link.js — تاب «الرواتب والمقارنة» وتاب «الاشتراكات» جوه شاشة الأكاديمية
   بيحوّلوا على الشاشة المالية المدمجة (/salaries) — مصدر أرقام واحد، مش نسخة تانية. */
(function () {
  "use strict";
  if (window.__nurAcFinLink) return;
  window.__nurAcFinLink = true;

  var MAP = { "الرواتب والمقارنة": "salaries", "الرواتب": "salaries", "الاشتراكات": "subscriptions" };

  document.addEventListener("click", function (e) {
    if (!/^#\/academies/.test(location.hash || "")) return;
    var b = e.target && e.target.closest ? e.target.closest("[role=tab],button,a") : null;
    if (!b) return;
    var t = (b.textContent || "").replace(/\s+/g, " ").trim();
    var tab = MAP[t];
    if (!tab) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    location.hash = "#/salaries/" + tab;
  }, true);
})();
