/* sal-cards.js — كروت شاشة الرواتب الستة زي القديم.
   المصدر من كود القديم (totals): اشتراكات = amount/paid · رواتب = total/paid من salaryRecords. */
(function () {
  "use strict";
  if (window.__nurSalCards) return;
  window.__nurSalCards = true;

  var D = { subs: [], salary: [], lessons: [], loaded: false };

  function g(o) {
    for (var i = 1; i < arguments.length; i++) {
      var k = arguments[i];
      if (o && o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
    }
    return "";
  }
  function d10(v) { return String(v == null ? "" : v).slice(0, 10); }
  function isTrue(v) { return v === true || v === "true" || v === 1 || v === "1"; }
  function money(v) {
    var n = Math.round(Number(v) || 0);
    var s = window.__nurAr ? window.__nurAr(String(n)) : String(n);
    return s + " " + (window.__nurCur ? window.__nurCur() : "$");
  }

  function load(cb) {
    try {
      window.__nurDB().then(function (db) {
        var tx = db.transaction("rows", "readonly"), st = tx.objectStore("rows");
        var q = st.getAll();
        q.onsuccess = function () {
          var rows = q.result || [];
          D.subs = []; D.salary = []; D.lessons = [];
          rows.forEach(function (r) {
            if (!r || !r.value) return;
            if (r.table === "subscriptions") D.subs.push(r.value);
            else if (r.table === "salaryRecords") D.salary.push(r.value);
            else if (r.table === "lessons") D.lessons.push(r.value);
          });
          D.loaded = true;
          if (cb) cb();
        };
      }).catch(function () { });
    } catch (e) { /* تجاهل */ }
  }

  /* إجمالي سجل راتب = اتفاق حصص ? مجموع استحقاق الحصص − الخصم : الأجر − الخصم */
  function recTotal(rec) {
    var ded = Number(g(rec, "deductions")) || 0;
    var rate = Number(g(rec, "per_lesson_rate", "perLessonRate", "rate")) || 0;
    if (!isTrue(g(rec, "finance_agreement", "financeAgreement"))) return Math.max(0, rate - ded);
    var sum = 0, seen = {};
    D.lessons.forEach(function (l) {
      if (String(g(l, "teacher_id", "teacherId")) !== String(g(rec, "teacher_id", "teacherId"))) return;
      if (String(g(l, "student_id", "studentId")) !== String(g(rec, "student_id", "studentId"))) return;
      if (String(g(l, "academy_id", "academyId")) !== String(g(rec, "academy_id", "academyId"))) return;
      if (isTrue(g(l, "is_trial", "isTrial"))) return;
      if (String(g(l, "status")) === "cancelled") return;
      var a = String(g(l, "attendance") || "none");
      var v = window.__nurAtt ? window.__nurAtt.normalize(a) : a;
      if (v !== "present" && v !== "absent_paid") return;
      var date = d10(g(l, "date", "lesson_date", "lessonDate"));
      var f = d10(g(rec, "from_date", "fromDate")), t = d10(g(rec, "to_date", "toDate"));
      if (f && date < f) return;
      if (t && date > t) return;
      var key = [g(l, "series_id", "seriesId") || l.id, g(l, "student_id", "studentId"), date].join("|");
      if (seen[key]) return;
      seen[key] = 1;
      sum += rate;
    });
    return Math.max(0, sum - ded);
  }

  function totals() {
    var sub = 0, collected = 0, studentDue = 0;
    D.subs.forEach(function (s) {
      var amt = Number(g(s, "amount", "price")) || 0;
      var paid = Number(g(s, "paid")) || 0;
      sub += amt; collected += paid; studentDue += Math.max(0, amt - paid);
    });
    var sal = 0, disb = 0, teacherDue = 0;
    D.salary.forEach(function (r) {
      var total = recTotal(r);
      var paid = Number(g(r, "paid")) || 0;
      sal += total; disb += paid; teacherDue += Math.max(0, total - paid);
    });
    return {
      "إجمالي اشتراكات الطلاب": sub,
      "المحصّل من الطلاب": collected,
      "المتبقي على الطلاب": studentDue,
      "إجمالي مستحقات المعلمين": sal,
      "الرواتب المسددة": disb,
      "المتبقي للمعلمين": teacherDue
    };
  }

  var CLS = "nur-sal-card";
  function style() {
    if (document.getElementById("nur-sal-cards-css")) return;
    var s = document.createElement("style");
    s.id = "nur-sal-cards-css";
    s.textContent = "." + CLS + "{border:1px solid #e6dcc4;border-radius:14px;background:#fff;padding:10px 12px;min-width:104px;flex:1 1 30%}" +
      "." + CLS + " .nsc-t{font-size:11px;color:#8a7f6a;font-weight:600;line-height:1.35;min-height:30px}" +
      "." + CLS + " .nsc-v{font-size:17px;font-weight:700;color:#2b2419;margin-top:4px}";
    document.head.appendChild(s);
  }

  function leaf(text) {
    var all = document.querySelectorAll(".route-content *");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length === 0 && (e.textContent || "").trim() === text) return e;
    }
    return null;
  }

  function setValue(label, val) {
    var l = leaf(label) || leaf(label.replace(/ّ/g, "")) || leaf(label.replace("المحصّل", "المحصل"));
    if (!l && label === "المحصّل من الطلاب") l = leaf("المحصل من الطلاب");
    if (!l) return false;
    var card = l.parentElement;
    for (var up = 0; up < 3 && card; up++) {
      var cand = [].filter.call(card.querySelectorAll("*"), function (e) {
        return e.children.length === 0 && /^[\d٠-٩.,\s]*\s*[$ج.م]?$/.test((e.textContent || "").trim()) && (e.textContent || "").trim() !== label;
      })[0];
      if (cand) { cand.textContent = money(val); return true; }
      card = card.parentElement;
    }
    return false;
  }

  function addCard(row, label, val) {
    var c = document.createElement("div");
    c.className = CLS;
    c.setAttribute("data-nur-card", label);
    var t = document.createElement("div"); t.className = "nsc-t"; t.textContent = label;
    var v = document.createElement("div"); v.className = "nsc-v"; v.textContent = money(val);
    c.appendChild(t); c.appendChild(v);
    row.appendChild(c);
  }

  function run() {
    if (!D.loaded) { load(run); return; }
    var h = location.hash || "";
    if (h.indexOf("#/salaries") !== 0) return;
    style();
    var T = totals();
    setValue("إجمالي اشتراكات الطلاب", T["إجمالي اشتراكات الطلاب"]);
    setValue("المحصّل من الطلاب", T["المحصّل من الطلاب"]);
    setValue("المتبقي على الطلاب", T["المتبقي على الطلاب"]);
    /* الكروت التلاتة الناقصة بتتضاف جنب كروت التطبيق */
    var anchor = leaf("إجمالي اشتراكات الطلاب");
    var row = anchor ? (anchor.parentElement && anchor.parentElement.parentElement) : null;
    if (!row) return;
    ["إجمالي مستحقات المعلمين", "الرواتب المسددة", "المتبقي للمعلمين"].forEach(function (lb) {
      if (row.querySelector('[data-nur-card="' + lb + '"]')) return;
      addCard(row, lb, T[lb]);
    });
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(run, 400); }
  function boot() {
    load(schedule);
    run();
    setTimeout(run, 1500);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(function () { load(run); }, 9000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
