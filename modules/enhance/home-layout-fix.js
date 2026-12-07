/* home-layout-fix.js — بيتحمّل آخر حاجة، فبيلغي أي قاعدة سابقة:
   ١) قايمة كروت الموبايل تختفي من ٧٦٨ وفوق (القديم جدول واحد على الديسكتوب).
   ٢) عرض جدول الطلاب ١٠١٥ زي القديم (الاتنين: بتاع «البيانات العامة للطلاب» وبتاع «بيانات الطلاب»). */
(function () {
  "use strict";
  if (window.__nurHomeLayoutFix) return;
  window.__nurHomeLayoutFix = true;
  var CSS = [
    "@media(min-width:768px){",
    ".nur-hs-list{display:none!important}",
    ".nsc-list{display:none!important}",
    ".nur-hs-table{width:1015px!important;min-width:1015px!important;max-width:1015px!important;table-layout:fixed!important}",
    ".nur-hs-table th,.nur-hs-table td{min-width:0!important;padding:8px 6px!important;overflow:hidden!important;text-overflow:ellipsis!important}",
    "#nur-students table{width:1015px!important;min-width:1015px!important;max-width:1015px!important;table-layout:fixed!important}",
    "#nur-students th,#nur-students td{padding:0 6px!important;overflow:hidden!important;text-overflow:ellipsis!important}",
    "}"
  ].join("");
  function add() {
    if (document.getElementById("nur-home-layout")) return;
    var s = document.createElement("style");
    s.id = "nur-home-layout"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function widths() {
    if (!(window.matchMedia && window.matchMedia("(min-width:768px)").matches)) return;
    var t = document.querySelectorAll(".nur-hs-table, #nur-students table");
    for (var i = 0; i < t.length; i++) {
      var el = t[i];
      el.style.setProperty("width", "1015px", "important");
      el.style.setProperty("min-width", "1015px", "important");
      el.style.setProperty("max-width", "1015px", "important");
    }
  }
  function all() { add(); try { widths(); } catch (e) { } }
  all();
  setInterval(all, 300);
})();
