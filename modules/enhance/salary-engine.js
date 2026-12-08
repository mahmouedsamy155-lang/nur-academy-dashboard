/* salary-engine.js — مصدر واحد لحساب «الراتب المستحق».
   بيقرا من المخزن (teachers · salaryRecords · lessons) وبيحسب بنفس معادلة القديم.
   كل الشاشات (عمود المعلمين · تاب الرواتب · الجداول) بتنادي الدالة دي. */
(function () {
  "use strict";
  if (window.__nurSalaryEngine) return;

  var D = { teachers: [], salary: [], agreements: [], lessons: [], loaded: false, waiters: [] };

  function g(o) {
    for (var i = 1; i < arguments.length; i++) {
      var k = arguments[i];
      if (o && o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
    }
    return "";
  }
  function d10(v) { return String(v == null ? "" : v).slice(0, 10); }
  function isTrue(v) { return v === true || v === "true" || v === 1 || v === "1"; }

  function load(cb) {
    if (cb) D.waiters.push(cb);
    if (D.loaded) { flush(); return; }
    try {
      window.__nurDB().then(function (db) {
        var tx = db.transaction("rows", "readonly"), st = tx.objectStore("rows");
        var q = st.getAll();
        q.onsuccess = function () {
          var rows = q.result || [];
          D.teachers = []; D.salary = []; D.agreements = []; D.lessons = [];
          rows.forEach(function (r) {
            if (!r || !r.value) return;
            if (r.table === "teachers") D.teachers.push(r.value);
            else if (r.table === "salaryRecords") D.salary.push(r.value);
            else if (r.table === "agreements") D.agreements.push(r.value);
            else if (r.table === "lessons") D.lessons.push(r.value);
          });
          D.loaded = true;
          flush();
        };
      }).catch(function () { });
    } catch (e) { /* تجاهل */ }
  }
  function flush() {
    var w = D.waiters; D.waiters = [];
    w.forEach(function (f) { try { f(); } catch (e) { } });
  }
  function reload() { D.loaded = false; load(); }

  /* نفس معادلة القديم: اتفاق حصص → مجموع استحقاق الحصص − الخصم · غير اتفاق → الأجر − الخصم · مفيش سجل → ٠ */
  /* اتفاق الراتب (جدول agreements) ليه نفس معنى سجل الراتب في القديم:
     مبلغ ثابت للمعلم. بنستخدمه بس لما المعلم مالوش سجلات في salaryRecords،
     عشان مايتحسبش مرتين. */
  function agrToRec(a) {
    var rate = Number(g(a, "rate", "amount", "salary", "monthlySalary", "monthly_salary", "total", "value", "per_lesson_rate", "perLessonRate")) || 0;
    return {
      teacher_id: g(a, "teacher_id", "teacherId") || (a && a.teacher && a.teacher.id) || "",
      student_id: g(a, "student_id", "studentId") || "",
      academy_id: g(a, "academy_id", "academyId") || "",
      per_lesson_rate: rate,
      paid: g(a, "paid", "paidAmount", "paid_amount") || 0,
      deductions: g(a, "deductions", "discount") || 0,
      finance_agreement: false,
      from_date: g(a, "from_date", "fromDate", "start_date", "startDate"),
      to_date: g(a, "to_date", "toDate", "end_date", "endDate")
    };
  }

  function salaryOf(id) {
    var recs = D.salary.filter(function (r) { return String(g(r, "teacher_id", "teacherId")) === String(id); });
    if (!recs.length) {
      recs = D.agreements
        .filter(function (a) { return String(g(a, "teacher_id", "teacherId") || (a && a.teacher && a.teacher.id) || "") === String(id); })
        .map(agrToRec);
    }
    if (!recs.length) return 0;
    var seen = {}, total = 0;
    recs.forEach(function (rec) {
      var ded = Number(g(rec, "deductions")) || 0;
      var rate = Number(g(rec, "per_lesson_rate", "perLessonRate", "rate")) || 0;
      if (!isTrue(g(rec, "finance_agreement", "financeAgreement"))) {
        total += Math.max(0, rate - ded);
        return;
      }
      var sum = 0;
      D.lessons.forEach(function (l) {
        if (String(g(l, "teacher_id", "teacherId")) !== String(id)) return;
        if (isTrue(g(l, "is_trial", "isTrial"))) return;
        if (String(g(l, "status")) === "cancelled") return;
        var a = String(g(l, "attendance") || "none");
        var v = window.__nurAtt ? window.__nurAtt.normalize(a) : a;
        if (v !== "present" && v !== "absent_paid") return;
        if (String(g(l, "student_id", "studentId")) !== String(g(rec, "student_id", "studentId"))) return;
        if (String(g(l, "academy_id", "academyId")) !== String(g(rec, "academy_id", "academyId"))) return;
        var date = d10(g(l, "date", "lesson_date", "lessonDate"));
        var f = d10(g(rec, "from_date", "fromDate")), t = d10(g(rec, "to_date", "toDate"));
        if (f && date < f) return;
        if (t && date > t) return;
        var key = [g(l, "series_id", "seriesId") || l.id, g(l, "student_id", "studentId"), date].join("|");
        if (seen[key]) return;
        seen[key] = 1;
        sum += rate;
      });
      total += Math.max(0, sum - ded);
    });
    return total;
  }

  window.__nurSalaryEngine = {
    load: load, reload: reload, salaryOf: salaryOf,
    ready: function () { return D.loaded; },
    teachers: function () { return D.teachers; },
    recordsOf: function (id) {
      var recs = D.salary.filter(function (r) { return String(g(r, "teacher_id", "teacherId")) === String(id); });
      if (recs.length) return recs;
      return D.agreements
        .filter(function (a) { return String(g(a, "teacher_id", "teacherId") || (a && a.teacher && a.teacher.id) || "") === String(id); })
        .map(agrToRec);
    },
    field: g
  };
})();
