/* lessons-teacher-col.js — العمود الرابع في جدول حصص #/noor لازم يكون «المعلم» زي القديم
   (كان «الأكاديمية»، فاسم المعلم كان تايه من الجدول). */
(function () {
  "use strict";
  if (window.__nurLessonTeacherCol) return;
  window.__nurLessonTeacherCol = true;

  function shown(e) { if (!e || !e.getBoundingClientRect) return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function db() { return new Promise(function (res, rej) { var r = window.__nurDashReq(); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function rowsOf(table) {
    return db().then(function (d) {
      return new Promise(function (res) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          res((q.result || []).filter(function (r) { return r.table === table; }).map(function (r) { return r.value || {}; }));
        };
        q.onerror = function () { res([]); };
      });
    });
  }
  function active() {
    if ((location.hash || "").indexOf("#/noor") !== 0) return false;
    var ts = document.querySelectorAll("[role=tab]");
    for (var i = 0; i < ts.length; i++) {
      if ((ts[i].textContent || "").trim() === "الحصص" && ts[i].getAttribute("aria-selected") === "true") return true;
    }
    return false;
  }
  function run() {
    if (!active()) return;
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    var tables = rc.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (!shown(t)) continue;
      var ths = t.querySelectorAll("thead th");
      if (ths.length !== 11) continue;
      if ((ths[3].textContent || "").trim() === "المعلم") return;
      ths[3].textContent = "المعلم";
      Promise.all([rowsOf("lessons"), rowsOf("teachers")]).then(function (res) {
        var lessons = res[0], teachers = res[1];
        var map = {};
        teachers.forEach(function (x) { map[x.id] = x.name; });
        var body = t.querySelectorAll("tbody tr");
        for (var k = 0; k < body.length; k++) {
          var l = lessons[k];
          if (!l) continue;
          var td = body[k].children[3];
          if (td) td.textContent = map[l.teacher_id] || "—";
        }
      }).catch(function () { });
      return;
    }
  }
  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 400); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
