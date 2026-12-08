/* teachers-cols.js — بند ٤٦: جدول المعلمين ياخد عمود «خصم الأكاديمية» زي التطبيق القديم
   (القديم: الاسم · الهاتف · الأكاديمية · خصم الأكاديمية · الانضمام · تواصل). */
(function () {
  "use strict";
  if (window.__nurTeacherCols) return;
  window.__nurTeacherCols = true;

  function db() { return new Promise(function (res, rej) { var r = window.__nurDashReq(); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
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
    if (heads.indexOf("اسم المعلم") === -1 && heads.indexOf("الاسم") === -1) return null;
    return { table: t, heads: heads };
  }

  function loadLessons() {
    return db().then(function (d) {
      return new Promise(function (res) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          res((q.result || []).filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value || {}; }));
        };
        q.onerror = function () { res([]); };
      });
    });
  }
  /* ٣ أعمدة القديم الناقصة: الحالة · عدد الحصص · الراتب المستحق (قبل الإجراءات) */
  function extraCols(f) {
    if (f.heads.indexOf("الحالة") > -1) return;
    loadTeachers().then(function (teachers) {
      return loadLessons().then(function (lessons) {
        var headRow = f.table.querySelector("thead tr");
        var rows = f.table.querySelectorAll("tbody tr");
        var lastTh = headRow.children[headRow.children.length - 1];
        ["الحالة", "عدد الحصص", "الراتب المستحق"].forEach(function (h) {
          var th = document.createElement("th");
          th.textContent = h;
          headRow.insertBefore(th, lastTh);
        });
        /* القديم ٩ أعمدة: عمود «تواصل» مش موجود عنده — بنخفيه (مش بنشيله من الدوم) */
        var allHeads = [].map.call(headRow.children, function (h) { return (h.textContent || "").trim(); });
        var hid = allHeads.indexOf("تواصل");
        if (hid > -1) {
          headRow.children[hid].style.setProperty("display", "none", "important");
          for (var q = 0; q < rows.length; q++) {
            if (rows[q].children[hid]) rows[q].children[hid].style.setProperty("display", "none", "important");
          }
        }
        for (var i = 0; i < rows.length; i++) {
          var t = teachers[i] || {};
          var mine = lessons.filter(function (l) { return l.teacher_id === t.id; });
          var n = mine.length;
          var rate = Number(t.rate_per_lesson || 0);
          var vals = [t.status || (t.active === false ? "متوقف" : "نشط"), String(n), (n * rate).toFixed(2) + " " + window.__nurCur()];
          var lastTd = rows[i].children[rows[i].children.length - 1];
          vals.forEach(function (v) {
            var td = document.createElement("td");
            td.textContent = v;
            rows[i].insertBefore(td, lastTd);
          });
        }
      });
    }).catch(function () { });
  }

  function run() {
    var f = findTable();
    if (!f) return;
    extraCols(f);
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
        td.textContent = t.academyCut != null && t.academyCut !== "" ? String(t.academyCut) + " " + window.__nurCur() : "—";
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
