/* header-labels.js — أسماء زراير الهيدر تقول الحقيقة:
   «مشاركة كل البيانات» بتنسخ على الحافظة → «نسخ كل البيانات»،
   «مزامنة البيانات» بتحدّث → «تحديث البيانات». */
(function () {
  "use strict";
  if (window.__nurHeaderLabels) return;
  window.__nurHeaderLabels = true;
  var MAP = [["مشاركة كل البيانات", "نسخ كل البيانات"], ["مزامنة البيانات", "تحديث البيانات"]];
  function fix() {
    var bs = document.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var t = (bs[i].textContent || "").replace(/\s+/g, " ").trim();
      for (var j = 0; j < MAP.length; j++) {
        if (t === MAP[j][0]) {
          bs[i].textContent = MAP[j][1];
          bs[i].setAttribute("data-nur-relabel", MAP[j][0]);
          bs[i].title = MAP[j][1];
        }
      }
    }
  }
  var iv = setInterval(function () { try { fix(); } catch (e) { } }, 1500);
  setTimeout(function () { clearInterval(iv); }, 180000);
  document.addEventListener("DOMContentLoaded", fix);
  window.addEventListener("hashchange", function () { setTimeout(fix, 400); });
})();
