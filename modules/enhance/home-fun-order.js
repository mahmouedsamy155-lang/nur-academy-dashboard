/* home-fun-order.js — ترتيب كروت «منوعات» في الرئيسية زي القديم
   صف١: السبورة · القرآن · الكتاب | صف٢: تقرير المتابعة · كراسة المتابعة · المهام
   صف٣: الألعاب · التسميع · الربط والتوقف والتذكير | صف٤ (من اليمين): الآيات MP3 · إنشاء فيديو MP4 · شهادة التقدير */
(function () {
  "use strict";
  if (window.__nurFunOrder) return;
  window.__nurFunOrder = true;

  var WANT = ["السبورة", "القرآن", "الكتاب", "تقرير المتابعة", "كراسة المتابعة", "المهام",
              "الألعاب", "التسميع", "الربط والتوقف والتذكير", "الآيات إلى MP3", "إنشاء فيديو", "شهادات التقدير"];

  function run() {
    var h = location.hash || "";
    if (h.indexOf("home") === -1 && h !== "#/" && h !== "") return;
    var heads = document.querySelectorAll("h3");
    var box = null;
    for (var i = 0; i < heads.length; i++) if (/^منوعات$/.test((heads[i].textContent || "").trim())) box = heads[i];
    if (!box) return;
    var wrap = box.parentElement;
    var grid = wrap && wrap.querySelector("div[class*='grid']");
    if (!grid || grid.children.length < 10) return;
    var kids = Array.prototype.slice.call(grid.children);
    kids.forEach(function (k) {
      var t = (k.textContent || "").replace(/\s+/g, " ").trim();
      var idx = -1;
      for (var w = 0; w < WANT.length; w++) if (t.indexOf(WANT[w]) === 0 || t.indexOf(WANT[w]) > -1) { idx = w; break; }
      if (idx >= 0 && k.style.order !== String(idx + 1)) window.__nurSetOrder(k, String(idx + 1));
    });
  }

  setInterval(run, 1500);
  window.addEventListener("hashchange", function () { setTimeout(run, 400); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
