/* data-repair.js — تصحيح صف واحد مرة واحدة للبيانات اللي دخلت بالاستيراد القديم:
   - المعرّفات كلها تبقى نص (كانت أرقام عند بعض السجلات، فالمقارنة بـ === كانت بتفشل
     واسم الطالب/المعلم يظهر «—» في جدول الحصص).
   - أي قيمة مكتوبة نصًّا «undefined» أو «null» أو «NaN» في التاريخ/الوقت تبقى فاضية.

   الأمان (بياناته موجودة على تليفونه بس):
   1) قبل أي تعديل، بنكتب نسخة كاملة من المخزن في قاعدة بيانات مستقلة
      «nur-pre-repair-backup» ومعاها وقت النسخة — وبتفضل موجودة للأبد، مش بتتمسح.
   2) لو أي خطوة فشلت، بنرجّع المخزن بالكامل من النسخة ونسيبه زي ما كان.
   3) العلم «nur.repair.v2» بيمنع إنه يشتغل تاني أو يتعارض مع استيراد جديد. */
(function () {
  "use strict";
  var FLAG = "nur.repair.v3";
  var BACKUP_DB = "nur-pre-repair-backup";
  var DONE = "done";

  function setFlag(v) { try { localStorage.setItem(FLAG, v); } catch (e) { } }
  function getFlag() { try { return localStorage.getItem(FLAG); } catch (e) { return DONE; } }

  function openDB() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open("nur-dash");
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function readAll(db) {
    return new Promise(function (res, rej) {
      var q = db.transaction("rows", "readonly").objectStore("rows").getAll();
      q.onsuccess = function () { res(q.result || []); };
      q.onerror = function () { rej(q.error); };
    });
  }
  function writeAll(db, rows) {
    return new Promise(function (res, rej) {
      var tx = db.transaction("rows", "readwrite");
      var st = tx.objectStore("rows");
      rows.forEach(function (r) { st.put(r); });
      tx.oncomplete = function () { res(true); };
      tx.onerror = function () { rej(tx.error); };
      tx.onabort = function () { rej(tx.error); };
    });
  }
  function writeBackup(rows) {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(BACKUP_DB, 1);
      r.onupgradeneeded = function () {
        var db = r.result;
        if (!db.objectStoreNames.contains("snapshots")) db.createObjectStore("snapshots");
      };
      r.onerror = function () { rej(r.error); };
      r.onsuccess = function () {
        var db = r.result;
        var tx = db.transaction("snapshots", "readwrite");
        tx.objectStore("snapshots").put(
          { at: new Date().toISOString(), build: (document.documentElement.getAttribute("data-build") || ""), rows: rows },
          "pre-repair-" + Date.now()
        );
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error); };
      };
    });
  }

  function needsFix(v) {
    if (!v || typeof v !== "object") return false;
    if (typeof v.id === "number") return true;
    var idKeys = ["student_id", "teacher_id", "academy_id", "subscription_id", "lesson_id", "series_id"];
    for (var i = 0; i < idKeys.length; i++) if (typeof v[idKeys[i]] === "number") return true;
    if (v.active === undefined && v.status !== undefined && v.status !== null && v.status !== "") return true;
    var bad = ["undefined", "null", "NaN"];
    var dateKeys = ["date", "start_time", "end_time", "time", "joined_at", "created_at"];
    for (var j = 0; j < dateKeys.length; j++) if (bad.indexOf(v[dateKeys[j]]) >= 0) return true;
    return false;
  }

  function fixRow(row) {
    var v = row.value;
    if (typeof v.id === "number") v.id = String(v.id);
    ["student_id", "teacher_id", "academy_id", "subscription_id", "lesson_id", "series_id"].forEach(function (k) {
      if (typeof v[k] === "number") v[k] = String(v[k]);
    });
    ["date", "start_time", "end_time", "time", "joined_at", "created_at"].forEach(function (k) {
      if (v[k] === "undefined" || v[k] === "null" || v[k] === "NaN") v[k] = null;
    });
    /* عدادات الرئيسية بتعدّ السجلات بـ active — سجلات مستوردة كتير جاية من غير الحقل ده */
    if (v.active === undefined && v.status !== undefined && v.status !== null && v.status !== "") {
      v.active = !/متوقف|منتهي|موقوف|paused|ended|inactive/i.test(String(v.status));
    }
    return row;
  }

  function run() {
    if (getFlag() === DONE) return;
    var db = null, snapshot = null, changed = false;
    openDB()
      .then(function (d) {
        db = d;
        return readAll(db);
      })
      .then(function (rows) {
        var targets = rows.filter(function (r) { return r && needsFix(r.value); });
        if (!targets.length) { setFlag(DONE); return null; }
        // نسخة كاملة قبل أي تعديل — وبتفضل محفوظة
        return writeBackup(JSON.parse(JSON.stringify(rows))).then(function () {
          snapshot = rows;
          var fixed = rows.map(function (r) { return needsFix(r.value) ? fixRow(JSON.parse(JSON.stringify(r))) : r; });
          return writeAll(db, fixed).then(function () { changed = true; });
        });
      })
      .then(function () {
        setFlag(DONE);
        if (changed) location.reload();
      })
      .catch(function () {
        // فشل في أي خطوة: نرجّع المخزن زي ما كان ونسيبه
        if (snapshot) {
          writeAll(db, snapshot).catch(function () { }).then(function () { setFlag(DONE); });
        } else {
          setFlag(DONE);
        }
      });
  }

  try { run(); } catch (e) { setFlag(DONE); }
})();
