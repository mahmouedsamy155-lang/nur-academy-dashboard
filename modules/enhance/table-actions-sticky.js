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
    /* ملغى: لزق عمود الإجراءات على الشمال كان بيغطي أرقام الهاتف في جدول الطلاب
       (القديم بيسكرول أفقي بدون لزق). لو رجعنا له نلزمه على شاشات فيها مساحة. */
    ""
  ].join("");
  document.head.appendChild(css);
})();
