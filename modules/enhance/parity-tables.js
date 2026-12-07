/* parity-tables.js — قواعد موحّدة لكل جداول التطبيق زي القديم:
   عرض ١٠٠٪ + table-layout:auto + min-width مناسب + بادنج ٨px + فاصل رأسي 1px،
   ومنع أي موديول من إخفاء حاوية الجدول (كانت .st-scroll/.lt-scroll بتتخفي على الموبايل). */
(function () {
  "use strict";
  if (window.__nurParityTables) return;
  window.__nurParityTables = true;

  var CSS = [
    ".route-content .st-scroll,.route-content .lt-scroll,.route-content .ac-scroll,.route-content .tt-scroll{display:block!important;overflow-x:auto!important;max-width:100%!important}",
    ".route-content table.nur-mtable{display:table!important;table-layout:auto!important;width:100%!important}",
    ".route-content table.nur-mtable thead{display:table-header-group!important}",
    ".route-content table:not(.nur-scards){display:table!important;width:100%!important;table-layout:auto!important;border-collapse:collapse!important}",
    ".route-content table:not(.nur-scards) thead{display:table-header-group!important}",
    ".route-content table:not(.nur-scards) tbody{display:table-row-group!important}",
    ".route-content table:not(.nur-scards) tr{display:table-row!important}",
    ".route-content table:not(.nur-scards) th,.route-content table:not(.nur-scards) td{display:table-cell!important;white-space:nowrap!important;padding:0 8px!important;border-right:1px solid rgb(239,230,210)!important;vertical-align:middle!important}",
    ".route-content table:not(.nur-scards) th{height:44px;font-weight:500!important;font-size:14px!important;text-align:right!important;color:#6b6152!important;background:#f7f1e3!important}",
    ".route-content table:not(.nur-scards) td{height:46px;text-align:right!important}",
    ".route-content table:not(.nur-scards) th:last-child,.route-content table:not(.nur-scards) td:last-child{border-right:0!important}",
    ".route-content table:not(.nur-scards) th::before,.route-content table:not(.nur-scards) td::before{content:none!important;display:none!important}",
    "#nur-students table:not(.nur-scards){min-width:1015px!important}",
    "#nur-teachers table:not(.nur-scards){min-width:468px!important}",
    "#nur-lessons table:not(.nur-scards){min-width:860px!important}",
    "#nur-academies-tbl table,#nur-home-acad table{min-width:700px!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-ptables-css")) return;
    var s = document.createElement("style"); s.id = "nur-ptables-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function strip() {
    var els = document.querySelectorAll(".nur-mtable-on");
    for (var i = 0; i < els.length; i++) els[i].classList.remove("nur-mtable-on");
    var ts = document.querySelectorAll("table.nur-mtable");
    for (var j = 0; j < ts.length; j++) ts[j].classList.remove("nur-mtable");
  }
  var tk = null;
  function schedule() { if (tk) return; tk = setTimeout(function () { tk = null; try { strip(); } catch (e) { } }, 200); }
  function boot() {
    css(); strip();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
