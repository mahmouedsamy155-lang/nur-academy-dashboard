/* home-layout-fix.js — بيتحمّل آخر حاجة، فبيلغي أي قاعدة سابقة:
   ١) قايمة كروت الموبايل تختفي من ٧٦٨ وفوق (القديم جدول واحد على الديسكتوب).
   ٢) عرض جدول الطلاب زي القديم: min-width ١٠١٥ و width ١٠٠٪ (بيملأ الحاوية: ١٢٣٠ على ١٢٨٠، ١٠١٥ على ٣٩٠). */
(function () {
  "use strict";
  if (window.__nurHomeLayoutFix) return;
  window.__nurHomeLayoutFix = true;
  var CSS = [
    "@media(min-width:768px){",
    ".nur-hs-list{display:none!important}",
    ".nsc-list{display:none!important}",
    ".nur-hs-table{width:100%!important;min-width:1015px!important;max-width:none!important}",
    ".nur-hs-table th,.nur-hs-table td{white-space:normal!important;overflow:visible!important;text-overflow:clip!important}",
    "#nur-students table{width:100%!important;min-width:1015px!important;max-width:none!important}",
    "}"
  ].join("");
  function add() {
    if (document.getElementById("nur-home-layout")) return;
    var s = document.createElement("style");
    s.id = "nur-home-layout"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function targets() {
    var list = [].slice.call(document.querySelectorAll(".nur-hs-table, #nur-students table"));
    var all = document.querySelectorAll(".route-content table");
    for (var i = 0; i < all.length; i++) {
      var th = all[i].querySelector("thead th");
      if (th && /اسم الطالب/.test(th.textContent || "") && list.indexOf(all[i]) < 0) list.push(all[i]);
    }
    return list;
  }
  function widths() {
    var t = targets();
    for (var i = 0; i < t.length; i++) {
      var el = t[i];
      el.style.setProperty("width", "100%", "important");
      el.style.setProperty("min-width", "1015px", "important");
      el.style.setProperty("max-width", "none", "important");
      el.style.removeProperty("table-layout");
      var cells = el.querySelectorAll("th,td");
      for (var j = 0; j < cells.length; j++) {
        cells[j].style.setProperty("white-space", "normal", "important");
        cells[j].style.setProperty("overflow", "visible", "important");
        cells[j].style.setProperty("text-overflow", "clip", "important");
        cells[j].style.setProperty("min-width", "0", "important");
        cells[j].style.setProperty("max-width", "none", "important");
      }
    }
  }
  function all() { add(); try { widths(); } catch (e) { } }
  all();
  setInterval(all, 300);
})();
