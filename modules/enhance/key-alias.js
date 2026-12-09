/* key-alias.js — ملفات القديم بتيجي camelCase والتطبيق بيقرا snake_case.
   بنضيف المفتاح snake_case جنب الأصلي وقت الحفظ (بنحتفظ بالاتنين، مش بنحذف حاجة)،
   وبنعمل تمريرة تصحيح مرة واحدة للسجلات الموجودة. */
(function () {
  "use strict";
  if (window.__nurKeyAlias) return;
  window.__nurKeyAlias = true;

  /* أزواج في الاتجاهين: أي مسار كتابة بيسيب المفتاحين (القديم camel · التطبيق snake). */
  var PAIRS = [
    ["academyId", "academy_id"], ["teacherId", "teacher_id"], ["studentId", "student_id"],
    ["groupId", "group_id"], ["seriesId", "series_id"], ["lessonId", "lesson_id"],
    ["perLessonRate", "per_lesson_rate"], ["financeAgreement", "finance_agreement"],
    ["fromDate", "from_date"], ["toDate", "to_date"], ["joinDate", "join_date"],
    ["lessonDate", "lesson_date"], ["createdAt", "created_at"], ["updatedAt", "updated_at"],
    ["academyDiscount", "academy_discount"], ["isTrial", "is_trial"],
    ["attendanceStatus", "attendance_status"], ["paymentMethod", "payment_method"],
    ["studentIds", "student_ids"], ["teacherIds", "teacher_ids"],
    /* الأهل — القديم بيكتب father/mother، والتطبيق بيقرا guardian_name/mother_name */
    ["father", "guardian_name"], ["fatherPhone", "guardian_phone"],
    ["mother", "mother_name"], ["motherPhone", "mother_phone"],
    /* تواريخ وأعداد الطالب */
    ["startDate", "start_date"], ["endDate", "end_date"],
    ["lessonsPerMonth", "lessons_per_month"],
    ["monthlyFee", "monthly_fee"], ["pricePerLesson", "price_per_lesson"]
  ];
  function has(x) { return x !== undefined && x !== null && x !== ""; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fill(v) {
    if (!v || typeof v !== "object" || Array.isArray(v)) return false;
    var changed = false;
    for (var i = 0; i < PAIRS.length; i++) {
      var a = PAIRS[i][0], b = PAIRS[i][1];
      if (has(v[a]) && !has(v[b])) { v[b] = v[a]; changed = true; }
      else if (has(v[b]) && !has(v[a])) { v[a] = v[b]; changed = true; }
    }
    /* الحصص: القديم بيخزّن endTime + duration، والتطبيق بيقرا start_time + duration_min */
    if (!has(v.start_time) && has(v.endTime)) {
      var dur = Number(has(v.duration_min) ? v.duration_min : (has(v.duration) ? v.duration : 0)) || 0;
      var hm = String(v.endTime).split(":");
      var hh = Number(hm[0]), mm = Number(hm[1] || 0);
      if (isFinite(hh) && hh >= 0 && dur > 0) {
        var tot = ((hh * 60 + mm - dur) % 1440 + 1440) % 1440;
        v.start_time = pad2(Math.floor(tot / 60)) + ":" + pad2(tot % 60);
      } else {
        v.start_time = String(v.endTime);
      }
      changed = true;
    }
    if (!has(v.duration_min) && has(v.duration)) { v.duration_min = Number(v.duration) || 0; changed = true; }
    /* عمود «عدد الحصص» في جدول الطلاب بيقرا total_lessons، والقديم بيخزّن lessonsPerMonth */
    if (!has(v.total_lessons) && has(v.lessons_per_month)) { v.total_lessons = Number(v.lessons_per_month) || 0; changed = true; }
    if (!has(v.price)) {
      if (has(v.teacherRate)) { v.price = Number(v.teacherRate) || 0; changed = true; }
      else if (has(v.price_per_lesson)) { v.price = Number(v.price_per_lesson) || 0; changed = true; }
    }
    /* حالة الشخص: التطبيق بيشتغل بالقيم العربية («نشط» / «متوقف مؤقتًا» / «منتهي»)
       وبيحسب active منها. بنوحّد أي قيمة إنجليزية للعربي ونكتب active صريح.
       بنطبقها على الأشخاص بس (اسم + تليفون) — مش على اشتراكات/رواتب. */
    var STAT = {
      "active": "نشط", "نشط": "نشط", "true": "نشط",
      "stopped": "متوقف مؤقتًا", "inactive": "متوقف مؤقتًا", "paused": "متوقف مؤقتًا",
      "متوقف": "متوقف مؤقتًا", "موقوف": "متوقف مؤقتًا", "متوقف مؤقتًا": "متوقف مؤقتًا",
      "ended": "منتهي", "finished": "منتهي", "منتهي": "منتهي"
    };
    var isPerson = has(v.name) && (has(v.phone) || has(v.father) || has(v.guardian_name) ||
      has(v.teacher_id) || has(v.teacherId) || has(v.academy_id) || has(v.academyId));
    if (isPerson && has(v.status)) {
      var k = String(v.status).trim();
      var ar = STAT[k] || STAT[k.toLowerCase()];
      if (ar) {
        if (v.status !== ar) { v.status = ar; changed = true; }
        var act = ar === "نشط";
        if (v.active !== act) { v.active = act; changed = true; }
      }
    } else if (isPerson && !has(v.status)) {
      /* مفيش حالة خالص: القديم بيعتبر الشخص نشط */
      v.status = "نشط"; v.active = true; changed = true;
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
