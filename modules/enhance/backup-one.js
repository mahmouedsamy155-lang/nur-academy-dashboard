/* backup-one.js — زرار تصدير واحد: الزرار الأصلي «حفظ نسخة في ملفات الجهاز»
   بينادي على exportAll (كل صفوف store «rows» مجمّعة بالـtable + build). */
(function () {
  "use strict";
  if (window.__nurBackupOne) return;
  window.__nurBackupOne = true;
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!b) return;
    var t = (b.textContent || "").replace(/\s+/g, " ").trim();
    if (t.indexOf("حفظ نسخة") === 0 || t.indexOf("تنزيل نسخة") === 0) {
      if (typeof window.__nurExportAll !== "function") return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      window.__nurExportAll();
    }
  }, true);
})();
