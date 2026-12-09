/* sal-tables.js — البند ١: جداول #/salaries زي القديم، الرؤوس بترسم حتى والجدول فاضي.
   تاب «رواتب المعلمين» = ٩ أعمدة · «اشتراكات الطلاب» = ٩ · «أرباح الحصص» = ٨.
   والعنوان الفرعي فوق الجدول بيتغيّر مع التاب. */
(function () {
  "use strict";
  if (window.__nurSalTables) return;
  window.__nurSalTables = true;

  var COLS = {
    "رواتب المعلمين": ["المعلم", "الطالب", "تقدم حصص الطالب", "أجر الحصة", "إجمالي المستحق", "المصروف", "المتبقي", "السداد", "الإجراءات"],
    "اشتراكات الطلاب": ["الطالب", "الدورة", "الحصص المنفذة", "المستحق", "المدفوع", "المتبقي", "السداد", "البداية والنهاية", "الإجراءات"],
    "أرباح الحصص": ["التاريخ", "رقم الحصة المعتمد", "الطالب", "المعلم", "الأكاديمية", "الحضور", "أرباح الحصة", "مستحق المعلم"]
  };
  var SUB = {
    "رواتب المعلمين": "ملفات المعلمين واتفاقات الحصص",
    "اشتراكات الطلاب": "دورات اشتراكات الطلاب",
    "أرباح الحصص": "سجل الحضور المالي"
  };
  var CSS = [
    "#nur-salt{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}",
    "#nur-salt th{background:#faf6ec;color:#6b6355;font-weight:700;text-align:right;padding:8px;white-space:normal;border-bottom:1px solid #eee3ca}",
    "#nur-salt td{padding:8px;border-bottom:1px solid #f2ecdc;color:#3d3527;white-space:normal}",
    "#nur-salt .nst-empty{text-align:center;color:#8a7f66;padding:16px 0}",
    "#nur-salt-wrap{width:100%;overflow-x:auto}",
    "#nur-salt-m{width:100%;border-collapse:collapse;font-size:11px;table-layout:fixed}",
    "#nur-salt-m th{background:#faf6ec;color:#6b6355;font-weight:700;padding:7px 4px;white-space:nowrap;border-bottom:1px solid #eee3ca;font-size:10.5px}",
    "#nur-salt-m td{padding:7px 4px;border-bottom:1px solid #f2ecdc;color:#3d3527;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#nur-salt-m td:first-child{white-space:normal}"
  ].join("\n");

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function leafWith(re) {
    var all = document.querySelectorAll(".route-content *");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length) continue;
      if (e.closest("[role=tablist]")) continue;
      if (re.test((e.textContent || "").trim())) return e;
    }
    return null;
  }

  function selTab() {
    var t = document.querySelector(".route-content [role=tab][aria-selected=true]");
    return t ? t.textContent.trim() : "";
  }

  function style() {
    if (document.getElementById("nur-salt-css")) return;
    var s = document.createElement("style"); s.id = "nur-salt-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function build(tab) {
    var wrap = ce("div", "nur-salt-wrap"); wrap.id = "nur-salt-wrap";
    var t = ce("table"); t.id = "nur-salt";
    t.setAttribute("data-nur-tab", tab);
    var thead = ce("thead"), tr = ce("tr");
    var cols = COLS[tab];
    for (var i = 0; i < cols.length; i++) tr.appendChild(ce("th", null, cols[i]));
    thead.appendChild(tr); t.appendChild(thead);
    var tbody = ce("tbody"), er = ce("tr"), td = ce("td", "nst-empty", "لا توجد بيانات بعد");
    td.colSpan = cols.length; er.appendChild(td); tbody.appendChild(er); t.appendChild(tbody);
    wrap.appendChild(t);
    if (tab === "اشتراكات الطلاب") {
      var tb2 = t.querySelector("tbody");
      loadData(function () { try { fillSubs(tb2, cols.length); } catch (e) { } });
    }
    if (tab === "رواتب المعلمين") {
      var tb = t.querySelector("tbody");
      /* بنقرا من المخزن كل مرة — الاستيراد ممكن يكون حصل بعد التحميل */
      loadData(function () { try { fillTeachers(tb, cols.length); publishTotals(); } catch (e) { } });
    }
    var c = t.querySelectorAll("th,td");
    for (var k = 0; k < c.length; k++) {
      c[k].style.setProperty("padding-left", "6px", "important");
      c[k].style.setProperty("padding-right", "6px", "important");
    }
    return wrap;
  }

  /* صفوف حقيقية لتاب «رواتب المعلمين» من نفس دالة عمود المعلمين (__nurSalaryOf) */
  var DATA = { teachers: [], salary: [], students: [], lessons: [], loaded: false };
  function num(v) { return window.__nurAr ? window.__nurAr(String(v)) : String(v); }
  function cur() { return window.__nurCur ? window.__nurCur() : "$"; }
  function money(v) { return num(Math.round(Number(v) || 0)) + " " + cur(); }
  function g(o) {
    for (var i = 1; i < arguments.length; i++) {
      var k = arguments[i];
      if (o && o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
    }
    return "";
  }
  function loadData(cb) {
    try {
      window.__nurDB().then(function (db) {
        var tx = db.transaction("rows", "readonly"), st = tx.objectStore("rows");
        var q = st.getAll();
        q.onsuccess = function () {
          var rows = q.result || [];
          DATA.teachers = []; DATA.salary = []; DATA.students = []; DATA.lessons = [];
          rows.forEach(function (r) {
            if (!r || !r.value) return;
            if (r.table === "teachers") DATA.teachers.push(r.value);
            else if (r.table === "salaryRecords") DATA.salary.push(r.value);
            else if (r.table === "students") DATA.students.push(r.value);
            else if (r.table === "lessons") DATA.lessons.push(r.value);
          });
          DATA.loaded = true;
          if (cb) cb();
        };
      }).catch(function () { });
    } catch (e) { /* تجاهل */ }
  }
  function sName(id) {
    var s = DATA.students.filter(function (x) { return String(x.id) === String(id); })[0];
    return s ? (s.name || "") : "";
  }
  function d10(v) { return String(v == null ? "" : v).slice(0, 10); }
  function isTrue(v) { return v === true || v === "true" || v === 1 || v === "1"; }
  /* نفس معادلة عمود «الراتب المستحق» في جدول المعلمين بالحرف */
  function salaryOf(id) {
    var recs = DATA.salary.filter(function (r) { return String(g(r, "teacher_id", "teacherId")) === String(id); });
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
      DATA.lessons.forEach(function (l) {
        if (String(g(l, "teacher_id", "teacherId")) !== String(id)) return;
        if (isTrue(g(l, "is_trial", "isTrial"))) return;
        if (String(g(l, "status")) === "cancelled") return;
        var a = String(g(l, "attendance") || "none");
        var v = window.__nurAtt ? window.__nurAtt.normalize(a) : a;
        if (v !== "present" && v !== "absent_paid") return;
        if (String(g(l, "student_id", "studentId")) !== String(g(rec, "student_id", "studentId"))) return;
        if (String(g(l, "academy_id", "academyId")) !== String(g(rec, "academy_id", "academyId"))) return;
        var date = d10(g(l, "date", "lesson_date", "lessonDate"));
        var f = d10(g(rec, "from_date", "fromDate")), t2 = d10(g(rec, "to_date", "toDate"));
        if (f && date < f) return;
        if (t2 && date > t2) return;
        var key = [g(l, "series_id", "seriesId") || l.id, g(l, "student_id", "studentId"), date].join("|");
        if (seen[key]) return;
        seen[key] = 1;
        sum += rate;
      });
      total += Math.max(0, sum - ded);
    });
    return total;
  }
  /* مصدر واحد للأرقام: نفس دالة عمود الجدول بتغذّي كروت الإجمالي كمان */
  function publishTotals() {
    try {
      if (!DATA.loaded) return;
      var ids = {}, sal = 0, paidSum = 0;
      if (AGREE.length) {
        AGREE.forEach(function (a) {
          var st = g(a, "status");
          if (st && st !== "active") return;
          sal += Number(g(a, "rate")) || 0;
        });
        var fromPay = 0, fromAgree = 0;
        PAYS.forEach(function (p) { if (String(g(p, "target")) === "salary") fromPay += Number(g(p, "amount")) || 0; });
        AGREE.forEach(function (a) { fromAgree += Number(g(a, "paid")) || 0; });
        paidSum = Math.max(fromPay, fromAgree);
      } else {
        DATA.salary.forEach(function (r) {
          var id = String(g(r, "teacher_id", "teacherId"));
          ids[id] = 1;
          paidSum += Number(g(r, "paid")) || 0;
        });
        Object.keys(ids).forEach(function (id) { sal += salaryOf(id); });
      }
      window.__nurSalTotals = { sal: sal, disb: paidSum, due: Math.max(0, sal - paidSum) };
    } catch (e) { }
  }
  if (window.__nurTick) window.__nurTick(publishTotals, 2000, ["#/academies", "#/noor"]); else setInterval(publishTotals, 2000);
  document.addEventListener("nur:sal-filter", publishTotals);

  function fillTeachers(tbody, cols) {
    tbody.innerHTML = "";
    var list = DATA.teachers.slice();
    if (!list.length) {
      var er = ce("tr"), td = ce("td", "nst-empty", "لا توجد بيانات بعد");
      td.colSpan = cols; er.appendChild(td); tbody.appendChild(er);
      return;
    }
    list.forEach(function (t) {
      var rec = DATA.salary.filter(function (r) { return String(g(r, "teacher_id", "teacherId")) === String(t.id); })[0] || null;
      var ag = agreeOf(t.id);
      /* المستحق من اتفاق الأجر، والمصروف من دفتر الصرف — نفس مصدر الكروت */
      var rate = ag ? (Number(g(ag, "rate")) || 0) : 0;
      var due = ag ? rate : salaryOf(t.id);
      var paid = ag ? paidFor(g(ag, "id")) : 0;
      var left = Math.max(0, due - paid);
      var state = !ag ? "غير مدفوع" : (paid <= 0 ? "غير مدفوع" : (paid >= due ? "مدفوع" : "مدفوع جزئيًا"));
      var tr = ce("tr");
      tr.appendChild(ce("td", null, t.name || "بدون اسم"));
      tr.appendChild(ce("td", null, ag ? (sName(g(ag, "student_id", "studentId")) || "—") : (rec ? (sName(g(rec, "student_id", "studentId")) || "—") : "—")));
      tr.appendChild(ce("td", null, ag ? (g(ag, "type") || "—") : "—"));
      tr.appendChild(ce("td", null, ag ? money(rate) : (rec ? money(g(rec, "per_lesson_rate", "perLessonRate", "rate")) : "—")));
      tr.appendChild(ce("td", "nst-due", money(due)));
      tr.appendChild(ce("td", null, money(paid)));
      tr.appendChild(ce("td", "nst-left", money(left)));
      tr.appendChild(ce("td", null, state));
      tr.appendChild(ce("td", null, "—"));
      tbody.appendChild(tr);
    });
  }
  /* تاب «اشتراكات الطلاب»: ٩ أعمدة زي القديم — من سجلات subscriptions */
  var SUBS = [];
  /* الدفتر الواحد: اتفاق أجر + صفوف الصرف — نفس مصادر القديم (X(target,recordId,amount)) */
  var AGREE = [], PAYS = [];
  function paidFor(recId) {
    var sum = 0;
    PAYS.forEach(function (p) {
      if (String(g(p, "target")) !== "salary") return;
      if (String(g(p, "recordId")) !== String(recId)) return;
      sum += Number(g(p, "amount")) || 0;
    });
    return sum;
  }
  function agreeOf(tid) {
    var list = AGREE.filter(function (a) {
      if (String(g(a, "teacher_id", "teacherId")) !== String(tid)) return false;
      var st = g(a, "status");
      return !st || st === "active";
    });
    list.sort(function (a, b) { return String(g(b, "from_date", "fromDate") || "").localeCompare(String(g(a, "from_date", "fromDate") || "")); });
    return list[0] || null;
  }
  var _loadData = loadData;
  loadData = function (cb) {
    _loadData(function () {
      try {
        window.__nurDB().then(function (db) {
          var tx = db.transaction("rows", "readonly"), st = tx.objectStore("rows"), q = st.getAll();
          q.onsuccess = function () {
            var rows = q.result || [];
            SUBS = []; AGREE = []; PAYS = [];
            rows.forEach(function (r) {
              if (!r || !r.value) return;
              if (r.table === "subscriptions") SUBS.push(r.value);
              else if (r.table === "agreements") AGREE.push(r.value);
              else if (r.table === "payments") PAYS.push(r.value);
            });
            if (cb) cb();
          };
        });
      } catch (e) { if (cb) cb(); }
    });
  };
  function fmtDate(v) {
    var d = d10(v);
    if (!d || d.length < 10) return "—";
    try {
      return new Date(d + "T00:00:00").toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return d; }
  }
  function lessonsInSub(sub) {
    var sid = String(g(sub, "student_id", "studentId"));
    var f = d10(g(sub, "start_date", "startDate")), t = d10(g(sub, "end_date", "endDate"));
    var n = 0;
    DATA.lessons.forEach(function (l) {
      if (String(g(l, "student_id", "studentId")) !== sid) return;
      if (isTrue(g(l, "is_trial", "isTrial"))) return;
      if (String(g(l, "status")) === "cancelled") return;
      var a = String(g(l, "attendance") || "none");
      var v = window.__nurAtt ? window.__nurAtt.normalize(a) : a;
      if (v !== "present" && v !== "absent_paid") return;
      var date = d10(g(l, "date", "lesson_date", "lessonDate"));
      if (f && date < f) return;
      if (t && date > t) return;
      n++;
    });
    return n;
  }
  function fillSubs(tbody, cols) {
    tbody.innerHTML = "";
    if (!SUBS.length) {
      var er = ce("tr"), td = ce("td", "nst-empty", "لا توجد بيانات بعد");
      td.colSpan = cols; er.appendChild(td); tbody.appendChild(er);
      return;
    }
    SUBS.forEach(function (sb) {
      var amt = Number(g(sb, "amount", "price")) || 0;
      var paid = Number(g(sb, "paid")) || 0;
      var due = Math.max(0, amt - paid);
      var stt = due === 0 && amt > 0 ? "مدفوع" : (paid > 0 ? "مدفوع جزئيًا" : "غير مدفوع");
      var tr = ce("tr");
      tr.appendChild(ce("td", null, sName(g(sb, "student_id", "studentId")) || "—"));
      tr.appendChild(ce("td", null, String(g(sb, "course", "courseName", "series_id", "seriesId") || "—")));
      tr.appendChild(ce("td", null, num(lessonsInSub(sb))));
      tr.appendChild(ce("td", null, money(amt)));
      tr.appendChild(ce("td", null, money(paid)));
      tr.appendChild(ce("td", null, money(due)));
      tr.appendChild(ce("td", null, stt));
      tr.appendChild(ce("td", null, fmtDate(g(sb, "start_date", "startDate")) + " – " + fmtDate(g(sb, "end_date", "endDate"))));
      tr.appendChild(ce("td", null, "—"));
      tbody.appendChild(tr);
    });
  }

  var appHidden = [];
  function hideAppTables(tab) {
    appHidden.forEach(function (h) { try { h.el.style.display = h.d; } catch (e) { } });
    appHidden = [];
    if (tab !== "اشتراكات الطلاب") return;
    var tables = document.querySelectorAll(".route-content table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.id === "nur-salt") continue;
      var txt = t.textContent || "";
      if (txt.indexOf("نوع الاشتراك") < 0) continue;
      appHidden.push({ el: t, d: t.style.display });
      t.style.display = "none";
    }
  }

  /* موبايل: جدول مدمج خاص بنا (٥ أعمدة) بدل ما نخفي أعمدة من جدول ٩ — الإخفاء
     مع table-layout:fixed بيكسر ترتيب الأعمدة. */
  var CORE_SUBS = ["الطالب", "الدورة", "المستحق", "المتبقي", "السداد"];
  function buildCompact(tab) {
    var wrap = ce("div", "nur-salt-wrap"); wrap.id = "nur-salt-wrap-m";
    var t = ce("table"); t.id = "nur-salt-m";
    var thead = ce("thead"), tr = ce("tr");
    CORE_SUBS.forEach(function (c) { tr.appendChild(ce("th", null, c)); });
    thead.appendChild(tr); t.appendChild(thead);
    var tbody = ce("tbody"), er = ce("tr"), td = ce("td", "nst-empty", "لا توجد بيانات بعد");
    td.colSpan = CORE_SUBS.length; er.appendChild(td); tbody.appendChild(er); t.appendChild(tbody);
    wrap.appendChild(t);
    if (tab === "اشتراكات الطلاب") {
      loadData(function () {
        tbody.innerHTML = "";
        if (!SUBS.length) {
          var r0 = ce("tr"), c0 = ce("td", "nst-empty", "لا توجد بيانات بعد");
          c0.colSpan = CORE_SUBS.length; r0.appendChild(c0); tbody.appendChild(r0); return;
        }
        SUBS.forEach(function (sb) {
          var amt = Number(g(sb, "amount", "price")) || 0;
          var paid = Number(g(sb, "paid")) || 0;
          var due = Math.max(0, amt - paid);
          var stt = due === 0 && amt > 0 ? "مدفوع" : (paid > 0 ? "جزئي" : "غير مدفوع");
          var row = ce("tr");
          row.appendChild(ce("td", null, sName(g(sb, "student_id", "studentId")) || "—"));
          row.appendChild(ce("td", null, String(g(sb, "course", "courseName", "series_id", "seriesId") || "—")));
          row.appendChild(ce("td", null, money(amt)));
          row.appendChild(ce("td", null, money(due)));
          row.appendChild(ce("td", null, stt));
          tbody.appendChild(row);
        });
      });
    }
    return wrap;
  }

  var lastKey = "";
  function run() {
    var tab = selTab();
    if (!tab || !COLS[tab]) return;
    var key = (location.hash || "") + "|" + tab;
    if (key === lastKey && document.querySelector("#nur-salt-wrap, #nur-salt-wrap-m")) return;
    lastKey = key;
    style();
    var head = leafWith(/^(رواتب المعلمين|اشتراكات الطلاب|أرباح الحصص|ملفات المعلمين واتفاقات الحصص|دورات اشتراكات الطلاب|سجل الحضور المالي|الحصص المحتسبة|الدورات المالية|فترات المحاسبية)$/);
    var card = null;
    if (head) {
      if (/^(ملفات المعلمين|دورات اشتراكات|سجل الحضور|الحصص المحتسبة|الدورات المالية)$/.test(head.textContent.trim())) head.textContent = SUB[tab];
      card = head.closest(".rounded-xl") || head.closest("div");
    }
    if (!card) {
      /* مفيش عنوان معروف (زي «الدورات المالية» في داتا مختلفة): بنحط الجدول في أول
         حاوية محتوى التاب بدل ما الجدول يختفي خالص. */
      var pn = document.querySelector(".route-content");
      if (!pn) return;
      var tl = pn.querySelector("[role=tablist]");
      var holder = tl ? (tl.closest(".mb-3") || tl.parentElement) : null;
      var kids = [].slice.call(pn.children).filter(function (c) { return c !== holder && !(holder && holder.contains(c)) && !c.querySelector("[role=tablist]"); });
      card = kids.length ? kids[0] : pn;
    }
    if (!card) return;
    var cur = card.querySelector("#nur-salt-wrap") || card.querySelector("#nur-salt-wrap-m");
    var curTbl = cur ? (cur.querySelector("#nur-salt") || cur.querySelector("#nur-salt-m")) : null;
    if (curTbl && curTbl.getAttribute("data-nur-tab") === tab) return;
    if (cur) cur.parentNode.removeChild(cur);
    var strays = document.querySelectorAll("#nur-salt-wrap, #nur-salt-wrap-m");
    for (var si = 0; si < strays.length; si++) {
      if (strays[si].parentNode && strays[si] !== cur) strays[si].parentNode.removeChild(strays[si]);
    }
    /* الجدول قبل كروت التطبيق — القديم: تابات ← فلاتر ← جدول، والكروت إضافة تحته */
    var built = (window.innerWidth < 768 && tab === "اشتراكات الطلاب") ? buildCompact(tab) : build(tab);
    if (card.parentNode) card.parentNode.insertBefore(built, card); else card.appendChild(built);
    /* القديم ماكانش فيه جدول ٨ أعمدة تاني — بنخفي جدول التطبيق في التاب ده عشان ميبقاش في جدولين */
    hideAppTables(tab);
  }

  /* ممنوع «undefined» يظهر للمستخدم — أي نص فاضي يطلع «—» */
  function cleanUndef() {
    var root = document.querySelector(".route-content");
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n, guard = 0;
    while ((n = walker.nextNode()) && guard++ < 4000) {
      if (n.nodeValue && n.nodeValue.indexOf("undefined") >= 0) {
        n.nodeValue = n.nodeValue.replace(/undefined/g, "—");
      }
    }
  }

  var pending = null;
  function schedule() {
    if ((location.hash || "").indexOf("#/salaries") === 0) {
      var w = document.getElementById("nur-salt-wrap");
      if (w) w.remove();
      return;
    }
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200);
  }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    if (window.__nurTick) window.__nurTick(schedule, 1200, ["#/academies", "#/noor"]); else setInterval(schedule, 1200);
    if (window.__nurTick) window.__nurTick(cleanUndef, 700, ["#/academies", "#/noor"]); else setInterval(cleanUndef, 700);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
