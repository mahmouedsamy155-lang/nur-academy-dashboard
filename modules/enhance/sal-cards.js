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
    /* لو السجل نفسه فيه إجمالي محفوظ (زي القديم) بنستخدمه قبل أي حساب */
    var stored = Number(g(rec, "total", "amount", "expected", "salary")) || 0;
    if (stored > 0) return stored;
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

  /* فلتر الشهر/السنة اللي في الشاشة — بيأثر على الكروت زي القديم */
  function monthFilter() {
    /* التولبار بتاعنا بيحط الشهر والسنة في window.__nurSalFilter */
    var F = window.__nurSalFilter;
    if (F && F.month && F.year) return { m: Number(F.month), y: Number(F.year) };
    try {
      var sels = [].slice.call(document.querySelectorAll(".route-content select"));
      /* قوائم الشهر/السنة في التطبيق مش <select> — أزرار combobox */
      [].slice.call(document.querySelectorAll(".route-content [role=combobox], .route-content button")).forEach(function (b) {
        var t = (b.textContent || "").trim();
        if (/^(يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)$/.test(t) || /^٢٠\d\d$/.test(t)) {
          var fake = { options: [{ textContent: t }], selectedIndex: 0 };
          sels.push(fake);
        }
      });
      var mi = -1, yi = -1;
      var months = { "يناير": 1, "فبراير": 2, "مارس": 3, "أبريل": 4, "ابريل": 4, "مايو": 5, "يونيو": 6, "يوليو": 7, "أغسطس": 8, "سبتمبر": 9, "أكتوبر": 10, "اكتوبر": 10, "نوفمبر": 11, "ديسمبر": 12 };
      sels.forEach(function (s) {
        var t = (s.options[s.selectedIndex] || {}).textContent || "";
        if (/[٠-٩]/.test(t) && t.length <= 3 && !/\d{4}/.test(t) && months[t.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })] !== undefined) mi = s.selectedIndex;
        if (/٢٠\d\d/.test(t)) yi = s.selectedIndex;
      });
      var mv = null, yv = null;
      if (mi >= 0) {
        var txt = (sels[mi].options[sels[mi].selectedIndex] || {}).textContent || "";
        txt = txt.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
        mv = months[txt];
      }
      if (yi >= 0) {
        var ytxt = (sels[yi].options[sels[yi].selectedIndex] || {}).textContent || "";
        yv = Number(ytxt.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/\D/g, ""));
      }
      if (!mv || !yv) return null;
      return { m: mv, y: yv };
    } catch (e) { return null; }
  }
  function inMonth(dateStr, f) {
    if (!f) return true;
    var d = d10(dateStr);
    if (!d || d.length < 7) return true;
    var y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7));
    return y === f.y && m === f.m;
  }

  /* أرقام الكروت من نفس جدول الرواتب الظاهر: مجموع «إجمالي المستحق» و«المصروف» و«المتبقي» */
  function toNum(t) {
    var s = String(t == null ? "" : t).replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
    s = s.replace(/[^\d.]/g, "");
    return s ? Number(s) : 0;
  }
  function tableSums() {
    var tables = [].slice.call(document.querySelectorAll(".route-content table"));
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.id === "nur-salt" || !t.offsetParent) continue;
      var heads = [].slice.call(t.querySelectorAll("thead th")).map(function (h) { return (h.textContent || "").trim(); });
      var iDue = heads.indexOf("إجمالي المستحق"), iPaid = heads.indexOf("المصروف"), iLeft = heads.indexOf("المتبقي");
      if (iDue < 0 || iPaid < 0 || iLeft < 0) continue;
      var rows = t.querySelectorAll("tbody tr"), due = 0, paid = 0, left = 0, n = 0;
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        if (!cells[iDue] || !cells[iPaid] || !cells[iLeft]) continue;
        due += toNum(cells[iDue].textContent);
        paid += toNum(cells[iPaid].textContent);
        left += toNum(cells[iLeft].textContent);
        n++;
      }
      if (n) return { due: due, paid: paid, left: left };
    }
    return null;
  }

  function totals() {
    var F = monthFilter();
    var sub = 0, collected = 0, studentDue = 0;
    D.subs.forEach(function (s) {
      if (F && !inMonth(g(s, "startDate", "start_date", "fromDate", "from_date"), F)) return;
      var amt = Number(g(s, "amount", "price")) || 0;
      var paid = Number(g(s, "paid")) || 0;
      sub += amt; collected += paid; studentDue += Math.max(0, amt - paid);
    });
    var sal = 0, disb = 0, teacherDue = 0;
    D.salary.forEach(function (r) {
      if (F && !inMonth(g(r, "from_date", "fromDate", "startDate", "start_date"), F)) return;
      var total = recTotal(r);
      var paid = Number(g(r, "paid")) || 0;
      sal += total; disb += paid; teacherDue += Math.max(0, total - paid);
    });
    /* مصدر واحد للرقم في الشاشة: بنجمع أعمدة جدول الرواتب الظاهر نفسه */
    var fromTable = tableSums();
    if (fromTable) { sal = fromTable.due; disb = fromTable.paid; teacherDue = fromTable.left; }
    /* الأرقام دي لازم تطابق جدول الرواتب بالحرف — بنقراها من نفس المصدر لو موجود */
    var shared = window.__nurSalTotals;
    if (!fromTable && shared) { sal = Number(shared.sal) || 0; disb = Number(shared.disb) || 0; teacherDue = Number(shared.due) || 0; }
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
      /* لو التطبيق بيرسم الكارت بنفسه بنكتب قيمته — ممنوع نكرره */
      if (setValue(lb, T[lb])) return;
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
    window.addEventListener("nur:sal-filter", schedule);
    setInterval(function () { load(run); }, 9000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
