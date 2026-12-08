/* sal-fix.js — تاب «الرواتب» في التطبيق بيحسب «إجمالي المستحق» من finance.charges
   اللي بتوصل فاضية، فبيطلع ٠. بنعيد كتابة الخانة من نفس دالة عمود المعلمين
   (window.__nurSalaryOf) — رقم واحد ومصدر واحد. */
(function () {
  "use strict";
  if (window.__nurSalFix) return;
  window.__nurSalFix = true;

  var byName = null, loading = false;

  function num(v) { return window.__nurAr ? window.__nurAr(String(v)) : String(v); }

  function loadNames() {
    if (loading || byName) return;
    loading = true;
    try {
      window.__nurDB().then(function (db) {
        var tx = db.transaction("rows", "readonly");
        var st = tx.objectStore("rows");
        var q = st.getAll();
        q.onsuccess = function () {
          var rows = q.result || [], map = {};
          rows.forEach(function (r) {
            if (r && r.table === "teachers" && r.value) {
              map[String(r.value.name || "").trim()] = r.value.id;
            }
          });
          byName = map;
          loading = false;
        };
      }).catch(function () { loading = false; });
    } catch (e) { loading = false; }
  }

  function money(v) {
    var cur = window.__nurCur ? window.__nurCur() : "$";
    return num(Math.round(v)) + " " + cur;
  }

  function fix() {
    if (!window.__nurSalaryOf || !window.__nurSalaryReady || !window.__nurSalaryReady()) { loadNames(); return; }
    loadNames();
    if (!byName) return;
    var tables = document.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.closest('[id^="nur-"]')) continue;            /* جداولنا ليها حساباتها */
      var head = t.querySelector("thead tr");
      if (!head) continue;
      var hs = [].map.call(head.children, function (th) { return (th.textContent || "").trim(); });
      var iDue = hs.indexOf("إجمالي المستحق");
      var iPaid = hs.indexOf("المصروف");
      var iLeft = hs.indexOf("المتبقي");
      if (iDue < 0) continue;
      var rows = t.querySelectorAll("tbody tr");
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        if (cells.length < hs.length) continue;
        var name = (cells[0].textContent || "").trim();
        var id = byName[name];
        if (!id) continue;
        var due = Number(window.__nurSalaryOf(id)) || 0;
        var paid = iPaid >= 0 ? (parseFloat(String(cells[iPaid].textContent).replace(/[^\d.]/g, "")) || 0) : 0;
        var left = Math.max(0, due - paid);
        cells[iDue].textContent = money(due);
        if (iLeft >= 0) cells[iLeft].textContent = money(left);
      }
    }
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(fix, 400); }
  function boot() {
    fix();
    setTimeout(fix, 1500);
    setTimeout(fix, 3500);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
