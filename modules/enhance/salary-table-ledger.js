/* salary-table-ledger.js — جدول «رواتب المعلمين» يقرا من الدفتر الواحد.
   القياس: اتفاق أجر ٣٠٠ + صرف ١٥٠ في السجل، والجدول بيقول «لا توجد بيانات بعد»
   لأنه بيتبني من جدول `salaries` الفاضي. القديم بيبني مستحقات المعلم من
   agreements + payments (نفس الدفتر).
   هنا: لو الجدول فاضي وفيه اتفاق واحد على الأقل، بنبني الصفوف من:
     أجر الحصة = rate · إجمالي المستحق = rate · المصروف = مجموع payments(target=salary, recordId=الاتفاق)
     المتبقي = المستحق − المصروف · السداد = مدفوع/جزئي/غير مدفوع
   مفيش أي كتابة في الستور — عرض بس. */
(function () {
  "use strict";
  if (window.__nurSalTable) return;
  window.__nurSalTable = true;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function money(n) {
    var v = Math.round(Number(n) || 0), neg = v < 0; v = Math.abs(v);
    var s = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "٬").replace(/\d/g, function (d) { return AR[+d]; });
    return (neg ? "-" : "") + s + " $";
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function rows() {
    return new Promise(function (res) {
      var r = window.__nurDashReq && window.__nurDashReq();
      if (!r) return res([]);
      r.onsuccess = function () {
        try {
          var q = r.result.transaction("rows", "readonly").objectStore("rows").getAll();
          q.onsuccess = function () { res(q.result || []); };
          q.onerror = function () { res([]); };
        } catch (e) { res([]); }
      };
      r.onerror = function () { res([]); };
    });
  }
  var busy = false, lastSig = "";
  function run() {
    if (busy) return;
    if (!/^#\/finance/.test(location.hash || "")) return;
    var table = document.querySelector(".route-content table");
    if (!table) return;
    var heads = [].slice.call(table.querySelectorAll("thead th")).map(function (h) { return (h.textContent || "").trim(); });
    if (heads.indexOf("إجمالي المستحق") < 0) return;      /* مش جدول الرواتب */
    var body = table.querySelector("tbody");
    if (!body) return;
    var real = [].slice.call(body.querySelectorAll("tr")).filter(function (tr) {
      return !/لا توجد بيانات/.test(tr.textContent || "");
    });
    if (real.length) return;                               /* التطبيق عنده صفوف — مش بنلمسها */
    busy = true;
    rows().then(function (all) {
      var teachers = {}, students = {}, agreements = [], paidBy = {};
      all.forEach(function (row) {
        var v = row.value || {};
        if (row.table === "teachers") teachers[v.id] = v;
        else if (row.table === "students") students[v.id] = v;
        else if (row.table === "agreements") agreements.push(v);
        else if (row.table === "payments" && v.target === "salary") paidBy[v.recordId] = num(paidBy[v.recordId]) + num(v.amount);
      });
      var sig = agreements.length + ":" + JSON.stringify(paidBy);
      if (!agreements.length || sig === lastSig) { busy = false; return; }
      lastSig = sig;
      body.innerHTML = "";
      agreements.forEach(function (a) {
        var rate = num(a.rate), paid = num(paidBy[a.id]);
        var state = paid <= 0 ? "غير مدفوع" : (paid >= rate ? "مدفوع" : "مدفوع جزئيًا");
        var tr = document.createElement("tr");
        tr.className = "border-b border-border/60";
        [
          (teachers[a.teacher_id] || {}).name || "—",
          (students[a.student_id] || {}).name || "—",
          a.type || "—",
          money(rate), money(rate), money(paid), money(Math.max(0, rate - paid)),
          state, ""
        ].forEach(function (txt, i) {
          var td = document.createElement("td");
          td.className = "whitespace-nowrap p-3";
          td.textContent = txt;
          if (i === 7) td.setAttribute("data-nur-sal", "1");
          tr.appendChild(td);
        });
        body.appendChild(tr);
      });
      busy = false;
    }).catch(function () { busy = false; });
  }
  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; run(); }, 400); }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", schedule);
  setInterval(schedule, 1800);
  schedule();
})();
