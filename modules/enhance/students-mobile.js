/* students-mobile.js — جدول الطلاب على الموبايل: 13 عمود مش بيتقروا.
   بنحوّل كل صف لكارت (اللابل من نفس رأس العمود + القيمة زي ما هي) من غير أي داتا مخترعة.
   التنفيذ CSS + data-label على نفس الخلايا، فمفيش أي عنصر بيتنقل من مكانه. */
(function () {
  "use strict";
  if (window.__nurStudentsMobile) return;
  window.__nurStudentsMobile = true;

  var CSS = [
    "@media(max-width:700px){",
    ".nur-mtable-on table.nur-mtable.nur-mtable{display:block!important;width:100%!important}",
    ".nur-mtable-on table.nur-mtable.nur-mtable thead{display:none!important}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody{display:block!important}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody tr{display:block!important;position:relative;background:#fff;border:1px solid #ece3cf;border-radius:14px;padding:10px 12px;margin:0 0 10px;box-shadow:0 1px 2px rgba(0,0,0,.04)}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody td{display:flex!important;align-items:center;justify-content:space-between;gap:10px;width:auto!important;max-width:none!important;border:0!important;padding:3px 0!important;font-size:12.5px;text-align:start}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody td::before{content:attr(data-label);color:#8a7f6a;font-size:11px;font-weight:600;flex:0 0 auto}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody td:first-child{border-bottom:1px dashed #eee3cc!important;padding-bottom:8px!important;margin-bottom:6px}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody td:first-child::before{content:''}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody td[data-label='']::before{content:''}",
    ".nur-mtable-on table.nur-mtable.nur-mtable tbody td[data-empty='1']{display:none!important}",
    "}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-mtable-css")) return;
    var s = document.createElement("style");
    s.id = "nur-mtable-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function run() {
    css();
    /* parity-tables.js بيفرض جداول حقيقية زي القديم — نمط الكارت بيتوقف لو الموديول ده موجود */
    if (window.__nurParityTables) return;
    var tables = document.querySelectorAll(".route-content table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      var head = t.querySelector("thead tr");
      if (!head) continue;
      var heads = [].map.call(head.children, function (th) { return (th.textContent || "").trim(); });
      if (heads.length < 6) continue;
      if (t.classList.contains("nur-scards")) continue; /* كارت الطالب في student-cards.js */
      if (t.closest("#nur-students") || t.closest("#nur-teachers") || t.closest("#nur-lessons") || t.closest("#nur-subs") || t.closest("#nur-salaries")) continue; /* جداول حقيقية زي القديم */
      t.classList.add("nur-mtable");
      var g = t.closest(".nur-gcard") || t.parentElement;
      if (g && window.innerWidth <= 700) g.classList.add("nur-mtable-on");
      var rows = t.querySelectorAll("tbody tr");
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        for (var c = 0; c < cells.length; c++) {
          var td = cells[c];
          if (!td.getAttribute("data-label")) td.setAttribute("data-label", heads[c] || "");
          var txt = (td.textContent || "").trim();
          if (!txt && !td.querySelector("button,a,input,svg")) td.setAttribute("data-empty", "1");
        }
      }
    }
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 250);
  }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
