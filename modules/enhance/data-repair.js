/* data-repair.js — تصحيح صف واحد مرة واحدة للبيانات اللي دخلت بالاستيراد القديم:
   - المعرّفات كلها تبقى نص (كانت أرقام عند بعض السجلات، فالمقارنة بـ === كانت بتفشل
     واسم الطالب/المعلم يظهر «—» في جدول الحصص).
   - أي قيمة مكتوبة نصًّا «undefined» أو «null» أو «NaN» في التاريخ/الوقت تبقى فاضية.
   يشتغل مرة واحدة (localStorage)، وبيعمل reload واحد بس لو غيّر حاجة. */
(function () {
  "use strict";
  var KEY = "nur.repair.v1";
  try {
    if (localStorage.getItem(KEY) === "done") return;
    if (sessionStorage.getItem(KEY + ".reloading") === "1") {
      localStorage.setItem(KEY, "done");
      sessionStorage.removeItem(KEY + ".reloading");
      return;
    }
    var req = indexedDB.open("nur-dash");
    req.onerror = function () { localStorage.setItem(KEY, "done"); };
    req.onsuccess = function () {
      var db = req.result;
      var changed = 0;
      var tx = db.transaction("rows", "readwrite");
      var st = tx.objectStore("rows");
      var all = st.getAll();
      all.onerror = function () { localStorage.setItem(KEY, "done"); };
      all.onsuccess = function () {
        (all.result || []).forEach(function (row) {
          var v = row && row.value;
          if (!v || typeof v !== "object") return;
          var before = JSON.stringify(v);
          if (typeof v.id === "number") v.id = String(v.id);
          ["student_id", "teacher_id", "academy_id", "subscription_id", "lesson_id", "series_id"].forEach(function (k) {
            if (typeof v[k] === "number") v[k] = String(v[k]);
          });
          ["date", "start_time", "end_time", "time", "joined_at", "created_at"].forEach(function (k) {
            if (v[k] === "undefined" || v[k] === "null" || v[k] === "NaN") v[k] = null;
          });
          if (JSON.stringify(v) !== before) {
            changed += 1;
            st.put(row);
          }
        });
      };
      tx.oncomplete = function () {
        localStorage.setItem(KEY, "done");
        if (changed > 0) {
          sessionStorage.setItem(KEY + ".reloading", "1");
          location.reload();
        }
      };
    };
  } catch (e) { }
})();
