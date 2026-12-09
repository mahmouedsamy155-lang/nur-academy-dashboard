/* pdf-all.js — «حفظ كل البيانات PDF»: بيطبع تقرير فعلي بكل البيانات في نافذة الطباعة
   (القديم كان بيفتح نافذة طباعة). بيقرا نفس الجداول اللي الشاشات بتقرا منها. */
(function () {
  "use strict";
  if (window.__nurPdfAll) return;
  window.__nurPdfAll = true;

  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function money(n) { return (Math.round(num(n) * 100) / 100).toLocaleString("ar-EG") + " ج.م"; }
  function d10(v) { return String(v == null ? "" : v).slice(0, 10); }
  function dstr(s) {
    var p = d10(s).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : "—";
  }

  function build(t) {
    var students = t.students || [], teachers = t.teachers || [], academies = t.academies || [];
    var subs = t.subscriptions || [], salaries = t.salaries || [], payments = t.payments || [];
    function nm(list, id) {
      for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return list[i].name || "";
      return "";
    }
    function paidFor(target, rec) {
      var base = num(rec.paid);
      var sum = payments.filter(function (p) {
        var rid = p.recordId || p.record_id || "";
        var tg = p.target || (p.kind === "صرف" ? "salary" : "subscription");
        return tg === target && String(rid) === String(rec.id);
      }).reduce(function (a, p) { return a + num(p.amount); }, 0);
      return base + sum;
    }
    var h = [];
    h.push('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>كل البيانات — أكاديمية نور الدين</title>');
    h.push('<style>body{font-family:Cairo,Tahoma,sans-serif;color:#222;padding:18px}h1{font-size:19px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 6px;border-bottom:1px solid #ddd;padding-bottom:4px}p.meta{color:#666;font-size:12px;margin:0 0 10px}table{width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:10px}th,td{border:1px solid #ddd;padding:5px 6px;text-align:right}th{background:#f6f2e6}td.n{white-space:nowrap}@media print{body{padding:0}}</style></head><body>');
    h.push('<h1>أكاديمية نور الدين — كل البيانات</h1><p class="meta">تاريخ الطباعة: ' + esc(new Date().toLocaleString("ar-EG")) + '</p>');

    h.push('<h2>الطلاب (' + students.length + ')</h2><table><thead><tr><th>الاسم</th><th>الهاتف</th><th>الأكاديمية</th><th>المعلم</th></tr></thead><tbody>');
    students.forEach(function (s) {
      h.push('<tr><td>' + esc(s.name) + '</td><td class="n">' + esc(s.phone || s.guardian_phone || "—") + '</td><td>' + esc(nm(academies, s.academy_id || s.academyId) || "—") + '</td><td>' + esc(nm(teachers, s.teacher_id || s.teacherId) || "—") + '</td></tr>');
    });
    h.push('</tbody></table>');

    h.push('<h2>المعلمون (' + teachers.length + ')</h2><table><thead><tr><th>الاسم</th><th>الهاتف</th><th>الأكاديمية</th></tr></thead><tbody>');
    teachers.forEach(function (x) {
      h.push('<tr><td>' + esc(x.name) + '</td><td class="n">' + esc(x.phone || "—") + '</td><td>' + esc(nm(academies, x.academy_id || x.academyId) || "—") + '</td></tr>');
    });
    h.push('</tbody></table>');

    h.push('<h2>اشتراكات الطلاب (' + subs.length + ')</h2><table><thead><tr><th>الطالب</th><th>الأكاديمية</th><th>الحصص</th><th>القيمة</th><th>المدفوع</th><th>المتبقي</th><th>البداية</th></tr></thead><tbody>');
    subs.forEach(function (s) {
      var paid = paidFor("subscription", s);
      var amount = num(s.amount);
      h.push('<tr><td>' + esc(nm(students, s.student_id || s.studentId) || "—") + '</td><td>' + esc(nm(academies, s.academy_id || s.academyId) || "—") + '</td><td class="n">' + esc(num(s.lessons)) + '</td><td class="n">' + money(amount) + '</td><td class="n">' + money(paid) + '</td><td class="n">' + money(Math.max(0, amount - paid)) + '</td><td class="n">' + dstr(s.start_date || s.startDate) + '</td></tr>');
    });
    h.push('</tbody></table>');

    h.push('<h2>مستحقات المعلمين (' + salaries.length + ')</h2><table><thead><tr><th>المعلم</th><th>الطالب</th><th>أجر الحصة</th><th>المصروف</th></tr></thead><tbody>');
    salaries.forEach(function (r) {
      var paid = paidFor("salary", r);
      h.push('<tr><td>' + esc(nm(teachers, r.teacher_id || r.teacherId) || "—") + '</td><td>' + esc(nm(students, r.student_id || r.studentId) || "—") + '</td><td class="n">' + money(r.per_lesson_rate != null ? r.per_lesson_rate : r.perLessonRate) + '</td><td class="n">' + money(paid) + '</td></tr>');
    });
    h.push('</tbody></table>');

    h.push('<h2>الدفعات (' + payments.length + ')</h2><table><thead><tr><th>التاريخ</th><th>النوع</th><th>المبلغ</th><th>الطريقة</th><th>ملاحظات</th></tr></thead><tbody>');
    payments.forEach(function (p) {
      var tg = p.target || (p.kind === "صرف" ? "salary" : "subscription");
      h.push('<tr><td class="n">' + dstr(p.date) + '</td><td>' + (tg === "salary" ? "صرف راتب" : "تحصيل اشتراك") + '</td><td class="n">' + money(p.amount) + '</td><td>' + esc(p.method || "—") + '</td><td>' + esc(p.notes || "—") + '</td></tr>');
    });
    h.push('</tbody></table>');
    h.push('</body></html>');
    return h.join("");
  }

  function printHtml(html) {
    var fr = document.createElement("iframe");
    fr.setAttribute("aria-hidden", "true");
    fr.style.cssText = "position:fixed;width:0;height:0;border:0;left:-9999px";
    document.body.appendChild(fr);
    var doc = fr.contentWindow.document;
    doc.open(); doc.write(html); doc.close();
    setTimeout(function () {
      try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { }
      setTimeout(function () { if (fr.parentNode) fr.parentNode.removeChild(fr); }, 60000);
    }, 350);
  }

  function run() {
    window.__nurDB().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction("rows", "readonly");
        var rq = tx.objectStore("rows").getAll();
        rq.onsuccess = function () {
          var by = { students: [], teachers: [], academies: [], subscriptions: [], salaries: [], payments: [] };
          (rq.result || []).forEach(function (r) { if (by[r.table]) by[r.table].push(r.value); });
          res(by);
        };
        rq.onerror = function () { res({ students: [], teachers: [], academies: [], subscriptions: [], salaries: [], payments: [] }); };
      });
    }).then(function (t) { printHtml(build(t)); });
  }

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button[aria-label="حفظ كل البيانات PDF"],button[title="حفظ كل البيانات PDF"]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    run();
  }, true);
})();
