/* sal-toolbar.js — تولبار شاشة الرواتب زي القديم: فلاتر + أزرار + checkbox.
   بيعرض حالته في window.__nurSalFilter وبينادي حدث nur:sal-filter. */
(function () {
  "use strict";
  if (window.__nurSalToolbar) return;
  window.__nurSalToolbar = true;

  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var F = { academy: "", teacher: "", student: "", payment: "", month: 0, year: 0, suspended: false };
  window.__nurSalFilter = F;

  function ce(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function sel(opts, onchange, cls) {
    var s = ce("select", "nstb-sel " + (cls || ""));
    opts.forEach(function (o) {
      var op = ce("option", null, o.label);
      op.value = o.value;
      s.appendChild(op);
    });
    s.addEventListener("change", function () { onchange(s.value); fire(); });
    return s;
  }
  function fire() {
    try { window.dispatchEvent(new CustomEvent("nur:sal-filter", { detail: F })); } catch (e) { }
  }

  var CSS = [
    "#nur-saltb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 12px;padding:10px;border:1px solid #eee3ca;border-radius:14px;background:#fffdf7}",
    "#nur-saltb .nstb-sel{font-family:inherit;font-size:12.5px;min-height:38px;border:1px solid #e2d7bd;border-radius:10px;background:#fff;color:#2b2419;padding:0 8px;max-width:47%}",
    "#nur-saltb .nstb-btn{font-family:inherit;font-size:12.5px;min-height:38px;border:1px solid #e2d7bd;border-radius:10px;background:#fff;color:#2b2419;padding:0 12px;cursor:pointer}",
    "#nur-saltb .nstb-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-saltb label.nstb-chk{display:flex;align-items:center;gap:6px;font-size:12px;color:#6b6152}",
    "#nur-saltb .nstb-wide{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px}"
  ].join("\n");

  function style() {
    if (document.getElementById("nur-saltb-css")) return;
    var s = document.createElement("style"); s.id = "nur-saltb-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function data(cb) {
    window.__nurDB().then(function (db) {
      var tx = db.transaction("rows", "readonly"), st = tx.objectStore("rows");
      var q = st.getAll();
      q.onsuccess = function () {
        var rows = q.result || [], o = { academies: [], teachers: [], students: [] };
        rows.forEach(function (r) {
          if (!r || !r.value) return;
          if (r.table === "academies") o.academies.push(r.value);
          else if (r.table === "teachers") o.teachers.push(r.value);
          else if (r.table === "students") o.students.push(r.value);
        });
        cb(o);
      };
    }).catch(function () { });
  }

  function build(d) {
    var wrap = ce("div"); wrap.id = "nur-saltb";
    var now = new Date();
    F.month = F.month || now.getMonth() + 1;
    F.year = F.year || now.getFullYear();

    var ac = sel([{ value: "", label: "جميع الأكاديميات" }].concat(d.academies.map(function (a) { return { value: a.id, label: a.name || "بدون اسم" }; })), function (v) { F.academy = v; });
    var te = sel([{ value: "", label: "جميع المعلمين" }].concat(d.teachers.map(function (t) { return { value: t.id, label: t.name || "بدون اسم" }; })), function (v) { F.teacher = v; });
    var st = sel([{ value: "", label: "جميع الطلاب" }].concat(d.students.map(function (s) { return { value: s.id, label: s.name || "بدون اسم" }; })), function (v) { F.student = v; });
    var pa = sel([
      { value: "", label: "كل حالات السداد" }, { value: "paid", label: "مدفوع" },
      { value: "partial", label: "مدفوع جزئيًا" }, { value: "unpaid", label: "غير مدفوع" }
    ], function (v) { F.payment = v; });
    var mo = sel(MONTHS.map(function (m, i) { return { value: String(i + 1), label: m }; }), function (v) { F.month = Number(v); });
    mo.value = String(F.month);
    var years = [];
    for (var y = now.getFullYear() - 3; y <= now.getFullYear() + 1; y++) years.push({ value: String(y), label: String(y).replace(/\d/g, function (d2) { return "٠١٢٣٤٥٦٧٨٩"[Number(d2)]; }) });
    var yr = sel(years, function (v) { F.year = Number(v); });
    yr.value = String(F.year);

    wrap.appendChild(ac); wrap.appendChild(te); wrap.appendChild(st); wrap.appendChild(pa);
    wrap.appendChild(mo); wrap.appendChild(yr);

    var row2 = ce("div", "nstb-wide");
    var b1 = ce("button", "nstb-btn", "تحديد آخر حصة وصل إليها الطالب"); b1.type = "button";
    b1.onclick = function () { try { window.dispatchEvent(new CustomEvent("nur:sal-lastlesson", { detail: F })); } catch (e) { } };
    /* لسه مش موصولين بلوحة — بنسيبهم ظاهرين ومقفولين بدل زرار بيعمل لا شيء */
    if (!window.__nurSalLastLesson) { b1.disabled = true; b1.title = "قريبًا"; b1.style.opacity = ".5"; }
    var b2 = ce("button", "nstb-btn", "طباعة"); b2.type = "button"; b2.onclick = function () { window.print(); };
    var b3 = ce("button", "nstb-btn", "تحديث"); b3.type = "button";
    b3.onclick = function () { fire(); if (window.__nurSalaryEngine) window.__nurSalaryEngine.reload(); };
    var b4 = ce("button", "nstb-btn pri", "سجل الدفعات"); b4.type = "button";
    b4.onclick = function () { try { window.dispatchEvent(new CustomEvent("nur:sal-payments")); } catch (e) { } };
    if (!window.__nurSalPayments) { b4.disabled = true; b4.title = "قريبًا"; b4.style.opacity = ".5"; }
    row2.appendChild(b1); row2.appendChild(b2); row2.appendChild(b3); row2.appendChild(b4);

    var lb = ce("label", "nstb-chk");
    var cb = ce("input"); cb.type = "checkbox";
    cb.onchange = function () { F.suspended = cb.checked; fire(); };
    lb.appendChild(cb); lb.appendChild(document.createTextNode("عرض السجلات الموقوفة (للرجوع فقط)"));
    row2.appendChild(lb);
    wrap.appendChild(row2);
    return wrap;
  }

  function run() {
    var h = location.hash || "";
    if (h.indexOf("#/salaries") !== 0) return;
    if (document.getElementById("nur-saltb")) return;
    style();
    data(function (d) {
      var host = document.querySelector(".route-content");
      if (!host) return;
      var tb = build(d);
      host.insertBefore(tb, host.firstChild);
      fire();
    });
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(run, 300); }
  function boot() {
    run();
    setTimeout(run, 1200);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
