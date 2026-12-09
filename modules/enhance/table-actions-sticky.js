/* table-actions-sticky.js — عمود الإجراءات في جداول الشاشات ما يخرجش بره الشمال.
   القياس اللي دفعه: زرار «تحديد القيمة» في #/finance عند x=-426 جوه جدول عرضه ٨٦٤
   داخل سكرول عرضه ٣١٦ و scrollLeft=0 — يعني الزرار موجود بس مستحيل يتلمس غير بسحب أفقي.
   الحل: آخر عمود (الإجراءات في RTL هو الأقرب للشمال) يبقى ملزوق على حرف السكرول. */
(function () {
  "use strict";
  if (window.__nurStickyActions) return;
  window.__nurStickyActions = true;
  var css = document.createElement("style");
  css.id = "nur-sticky-actions";
  css.textContent = [
    ".route-content .overflow-x-auto table th:last-child,",
    ".route-content .overflow-x-auto table td:last-child,",
    ".route-content .nur-tscroll table th:last-child,",
    ".route-content .nur-tscroll table td:last-child{",
    "position:sticky!important;left:0!important;background:#fffdf8!important;",
    "box-shadow:6px 0 8px -6px rgba(61,53,39,.28)!important;z-index:2!important}"
  ].join("");
  document.head.appendChild(css);
})();
