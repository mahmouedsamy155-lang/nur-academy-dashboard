/* key-alias.js — ملفات القديم بتيجي camelCase والتطبيق بيقرا snake_case.
   بنضيف المفتاح snake_case جنب الأصلي وقت الحفظ (بنحتفظ بالاتنين، مش بنحذف حاجة)،
   وبنعمل تمريرة تصحيح مرة واحدة للسجلات الموجودة. */
(function () {
  "use strict";
  if (window.__nurKeyAlias) return;
  window.__nurKeyAlias = true;

  var MAP = {
    academyId: "academy_id", teacherId: "teacher_id", studentId: "student_id",
    groupId: "group_id", seriesId: "series_id", lessonId: "lesson_id",
    perLessonRate: "per_lesson_rate", financeAgreement: "finance_agreement",
    fromDate: "from_date", toDate: "to_date", joinDate: "join_date",
    lessonDate: "lesson_date", createdAt: "created_at", updatedAt: "updated_at",
    academyDiscount: "academy_discount", isTrial: "is_trial",
    attendanceStatus: "attendance_status", paymentMethod: "payment_method",
    studentIds: "student_ids", teacherIds: "teacher_ids"
  };
  function fill(v) {
    if (!v || typeof v !== "object" || Array.isArray(v)) return false;
    var changed = false;
    for (var k in MAP) {
      if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
      var to = MAP[k];
      if (v[to] === undefined || v[to] === null || v[to] === "") {
        if (v[k] !== undefined) { v[to] = v[k]; changed = true; }
      }
    }
    return changed;
  }
  window.__nurKeyFill = fill;

  /* بنلف put/add بتاعة الـIDB عشان أي استيراد أو إنشاء يسيب المفتاحين. */
  try {
    var P = IDBObjectStore.prototype;
    ["put", "add"].forEach(function (m) {
      var orig = P[m];
      if (!orig || orig.__nurAlias) return;
      var wrapped = function (value) {
        try { if (value && value.value) fill(value.value); } catch (e) { /* تجاهل */ }
        return orig.apply(this, arguments);
      };
      wrapped.__nurAlias = true;
      P[m] = wrapped;
    });
  } catch (e) { /* بيئة قديمة */ }

  /* تمريرة تصحيح مرة واحدة للسجلات اللي اتخزنت قبل كده. */
  function backfill() {
    try {
      var rq = indexedDB.open("nur-dash");
      rq.onsuccess = function () {
        var db = rq.result;
        if (!db.objectStoreNames.contains("rows")) return;
        var tx = db.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        var cur = st.openCursor();
        cur.onsuccess = function () {
          var c = cur.result;
          if (!c) return;
          var rec = c.value;
          if (rec && rec.value && fill(rec.value)) {
            try { c.update(rec); } catch (e) { /* تجاهل */ }
          }
          c.continue();
        };
      };
    } catch (e) { /* تجاهل */ }
  }
  setTimeout(backfill, 2500);
  /* العملة: من settings.currency، وافتراضي «$» لو مفيش (زي القديم). */
  var CUR = "$";
  window.__nurCur = function () { return CUR; };
  function loadCurrency() {
    try {
      var rq = indexedDB.open("nur-dash");
      rq.onsuccess = function () {
        var db = rq.result;
        if (!db.objectStoreNames.contains("rows")) return;
        var tx = db.transaction("rows", "readonly");
        var st = tx.objectStore("rows");
        var q = st.getAll();
        q.onsuccess = function () {
          var rows = q.result || [];
          for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            if (r && r.table === "settings" && r.value && r.value.currency) {
              var c = String(r.value.currency).trim();
              if (c) CUR = c;
              break;
            }
          }
        };
      };
    } catch (e) { /* تجاهل */ }
  }
  setTimeout(loadCurrency, 1200);
  setTimeout(loadCurrency, 4000);
  setInterval(loadCurrency, 8000);

})();
