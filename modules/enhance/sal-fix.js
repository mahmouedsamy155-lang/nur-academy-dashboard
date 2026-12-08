/* sal-fix.js — تاب «الرواتب» في التطبيق بيحسب «إجمالي المستحق» من finance.charges
   اللي بتوصل فاضية، فبيطلع ٠. بنعيد كتابة الخانات من نفس دالة المحرك
   (window.__nurSalaryEngine.salaryOf) — رقم واحد ومصدر واحد مع عمود المعلمين. */
(function () {
  "use strict";
  if (window.__nurSalFix) return;
  window.__nurSalFix = true;

  function num(v) { return window.__nurAr ? window.__nurAr(String(v)) : String(v); }
  function money(v) {
    var cur = window.__nurCur ? window.__nurCur() : "$";
    return num(Math.round(Number(v) || 0)) + " " + cur;
  }
  function fix() {
    var E = window.__nurSalaryEngine;
    if (!E || !E.ready()) { if (E) E.load(fix); return; }
    var byName = {};
    E.teachers().forEach(function (t) { byName[String(t.name || "").trim()] = t.id; });
    var tables = document.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.closest('[id^="nur-"]')) continue;            /* جداولنا بتحسب بنفسها */
      var head = t.querySelector("thead tr");
      if (!head) continue;
      var hs = [].map.call(head.children, function (th) { return (th.textContent || "").trim(); });
      var iDue = hs.indexOf("إجمالي المستحق");
      if (iDue < 0) iDue = hs.indexOf("المستحق");
      var iPaid = hs.indexOf("المصروف");
      var iLeft = hs.indexOf("المتبقي");
      if (iDue < 0) continue;
      var rows = t.querySelectorAll("tbody tr");
      var lastName = "";
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        var first = (cells[0] ? cells[0].textContent || "" : "").trim();
        /* صف عنوان مجموعة («ملف معلم … · ١ طالب») بيحمل الاسم — بننقله للصفوف اللي بعده */
        if (cells.length < hs.length) { lastName = first; continue; }
        var id = byName[first] || byName[lastName];
        if (!id) { lastName = first; continue; }
        lastName = first;
        var due = Number(E.salaryOf(id)) || 0;
        var paid = iPaid >= 0 ? (parseFloat(String(cells[iPaid].textContent).replace(/[^\d.]/g, "")) || 0) : 0;
        cells[iDue].textContent = money(due);
        if (iLeft >= 0) cells[iLeft].textContent = money(Math.max(0, due - paid));
      }
    }
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(fix, 350); }
  function boot() {
    var E = window.__nurSalaryEngine;
    if (E) E.load(schedule);
    /* الاستيراد بيحصل بعد التحميل — بنعيد قراءة المخزن كل شوية */
    setInterval(function () { try { if (E) E.reload(); } catch (e) { } }, 8000);
    fix();
    setTimeout(fix, 1500);
    setTimeout(fix, 3500);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
