/* backup-full.js — مسار الباكب الوحيد: تصدير كل صفوف store «rows» مجمّعة بالـtable،
   والاستعادة تقرا الشكل القديم {version, created_at, org, data} والشكل الجديد. */
(function () {
  "use strict";
  if (window.__nurBackupFull) return;
  window.__nurBackupFull = true;

  function db() { return window.__nurDB(); }
  function buildTag() {
    var el = document.querySelector("[data-build]");
    return (el && el.getAttribute("data-build")) || "";
  }
  function readAll() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var out = [], tx = d.transaction("rows", "readonly"), st = tx.objectStore("rows"), rq = st.openCursor();
        rq.onsuccess = function (e) {
          var c = e.target.result;
          if (!c) { res(out); return; }
          out.push(c.value); c.continue();
        };
        rq.onerror = function () { rej(rq.error); };
      });
    });
  }
  function build() {
    return readAll().then(function (rows) {
      var data = {}, counts = {};
      rows.forEach(function (r) { if (r && r.table) (data[r.table] = data[r.table] || []).push(r.value); });
      Object.keys(data).forEach(function (k) { counts[k] = data[k].length; });
      return { version: 1, created_at: new Date().toISOString(), org: null, data: data, build: buildTag(), counts: counts };
    });
  }
  function download() {
    build().then(function (p) {
      var blob = new Blob([JSON.stringify(p, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "nur-dashboard-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 3000);
      window.__nurLastBackup = p;
    }).catch(function (e) {
      window.__nurBackupErr = String((e && e.message) || e);
      try { console.error("[backup] export", e); } catch (_) {}
    });
  }
  /* أسماء الجداول في النسخ القديمة → أسماء الـtable الحقيقية */
  var ALIAS = { salaryRecords: "salaries", salary_records: "salaries", reports: "followUps", followups: "followUps" };
  function realTable(t) { return ALIAS[t] || t; }

  function toRows(obj) {
    var data = (obj && obj.data && typeof obj.data === "object") ? obj.data : obj;
    var rows = [];
    Object.keys(data || {}).forEach(function (t) {
      var v = data[t], rt = realTable(t);
      if (Array.isArray(v)) {
        v.forEach(function (x, i) {
          var id = (x && x.id != null) ? x.id : ("row-" + i);
          rows.push({ key: rt + ":" + id, table: rt, value: x });
        });
      } else if (v && typeof v === "object") {
        Object.keys(v).forEach(function (k) { rows.push({ key: rt + ":" + k, table: rt, value: v[k] }); });
      }
    });
    return rows;
  }
  function restore(obj) {
    var rows = toRows(obj), tables = {};
    rows.forEach(function (r) { tables[r.table] = 1; });
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite"), st = tx.objectStore("rows");
        var rq = st.openCursor();
        rq.onsuccess = function (e) {
          var c = e.target.result;
          if (c) {
            if (c.value && tables[c.value.table]) c.delete();
            c.continue();
            return;
          }
          rows.forEach(function (r) { st.put(r); });
          tx.oncomplete = function () { res({ restored: rows.length, tables: Object.keys(tables).length }); };
          tx.onerror = function () { rej(tx.error); };
        };
        rq.onerror = function () { rej(rq.error); };
      });
    });
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!b) return;
    var t = (b.textContent || "").replace(/\s+/g, " ").trim();
    if (t.indexOf("حفظ نسخة") === 0 || t.indexOf("تنزيل نسخة") === 0) {
      ev.preventDefault(); ev.stopImmediatePropagation(); download();
    }
  }, true);
  document.addEventListener("change", function (ev) {
    var inp = ev.target;
    if (!inp || inp.type !== "file") return;
    if ((inp.accept || "").indexOf("json") < 0) return;
    var f = inp.files && inp.files[0];
    if (!f) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    f.text().then(function (txt) { return restore(JSON.parse(txt)); }).then(function (info) {
      window.__nurRestoreInfo = info; location.reload();
    }).catch(function (e) {
      window.__nurRestoreErr = String((e && e.message) || e);
      try { console.error("[backup] restore", e); } catch (_) {}
    });
  }, true);
  window.__nurBackupFullBuild = build;
  window.__nurBackupFullRestore = restore;
})();
