/* teachers-cols.js — بند ٤٦: جدول المعلمين ياخد عمود «خصم الأكاديمية» زي التطبيق القديم
   (القديم: الاسم · الهاتف · الأكاديمية · خصم الأكاديمية · الانضمام · تواصل). */
(function () {
  "use strict";
  if (window.__nurTeacherCols) return;
  window.__nurTeacherCols = true;

  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function loadTeachers() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          res((q.result || []).filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value || {}; }));
        };
        q.onerror = function () { rej(q.error); };
      });
    });
  }

  function findTable() {
    var tabs = document.querySelectorAll('button[role=tab]');
    var onTeachers = false;
    for (var i = 0; i < tabs.length; i++) {
      if ((tabs[i].textContent || "").trim() === "المعلمون" && tabs[i].getAttribute("aria-selected") === "true") onTeachers = true;
    }
    if (!onTeachers) return null;
    var t = document.querySelector("table");
    if (!t) return null;
    var heads = [].map.call(t.querySelectorAll("thead th"), function (h) { return (h.textContent || "").trim(); });
    if (heads.indexOf("اسم المعلم") === -1) return null;
    return { table: t, heads: heads };
  }

  function run() {
    var f = findTable();
    if (!f) return;
    if (f.heads.indexOf("خصم الأكاديمية") > -1) return;
    var idx = f.heads.indexOf("الأكاديمية");
    if (idx === -1) return;
    loadTeachers().then(function (teachers) {
      var rows = f.table.querySelectorAll("tbody tr");
      var th = document.createElement("th");
      th.textContent = "خصم الأكاديمية";
      var headRow = f.table.querySelector("thead tr");
      var refTh = headRow.children[idx];
      headRow.insertBefore(th, refTh.nextSibling);
      for (var i = 0; i < rows.length; i++) {
        var t = teachers[i] || {};
        var td = document.createElement("td");
        td.textContent = t.academyCut != null && t.academyCut !== "" ? String(t.academyCut) + " $" : "—";
        var ref = rows[i].children[idx];
        if (ref) rows[i].insertBefore(td, ref.nextSibling);
      }
    }).catch(function () { });
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }

  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
