/* save-refresh.js — بعد أي حفظ، الليستة كانت بتفضل قديمة لحد reload.
   بنراقب مخزن البيانات، ولما عدد السجلات يتغير بنعمل تبديل تاب سريع
   (نظرة عامة ← التاب اللي كان مفتوح) عشان الكومپوننت يعيد القراءة. */
(function () {
  "use strict";
  if (window.__nurSaveRefresh) return;
  window.__nurSaveRefresh = true;

  var TABLES = ["students", "teachers", "academies", "lessons", "subscriptions"];
  var sig = null, busy = false, t = null;

  function db() {
    return new Promise(function (res) {
      var q = indexedDB.open("nur-dash");
      q.onsuccess = function () { res(q.result); };
      q.onerror = function () { res(null); };
    });
  }

  function read() {
    return db().then(function (d) {
      if (!d || !d.objectStoreNames.contains("rows")) return null;
      return new Promise(function (res) {
        var rq = d.transaction("rows", "readonly").objectStore("rows").getAll();
        rq.onsuccess = function () {
          var counts = {};
          (rq.result || []).forEach(function (r) {
            if (r && TABLES.indexOf(r.table) > -1) counts[r.table] = (counts[r.table] || 0) + 1;
          });
          res(JSON.stringify(counts));
        };
        rq.onerror = function () { res(null); };
      });
    });
  }

  function activeTab() {
    var b = document.querySelector('.route-content [role=tab][aria-selected="true"],.route-content [role=tab][data-state=active]');
    return b ? (b.textContent || "").trim() : null;
  }

  function tabByName(name) {
    var bs = [].slice.call(document.querySelectorAll(".route-content [role=tab],.route-content button"));
    for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || "").trim() === name) return bs[i];
    return null;
  }

  function refresh() {
    if (busy) return;
    var cur = activeTab();
    if (!cur || cur === "نظرة عامة") return;
    var first = tabByName("نظرة عامة"), back = tabByName(cur);
    if (!first || !back) return;
    busy = true;
    first.click();
    setTimeout(function () { back.click(); busy = false; }, 220);
  }

  function tick() {
    read().then(function (s) {
      if (s == null) return;
      if (sig === null) { sig = s; return; }
      if (s !== sig) { sig = s; refresh(); }
    });
  }

  function boot() { setInterval(tick, 1600); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
