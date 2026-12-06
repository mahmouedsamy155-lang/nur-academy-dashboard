/* orig-click.js — تشغيل أزرار الشاشة الأصلية اللي بنخفيها.
   نوافذ التطبيق (dialogs) بتترسم جوه محتوى التبويب نفسه، فلما نخفي المحتوى
   عشان نحط جدولنا، النافذة بتتخفي معاه. الدالة دي بتظهر المحتوى الأصلي لحظة
   الضغط وترجّعه لحالته الأصلية بالظبط بعد ما النافذة تتقفل.
   مهم: بترجّع القيمة الأصلية لكل عنصر (مش بتخفي أي حاجة كانت ظاهرة)،
   لأن الإخفاء الأعمى كان بيخفي شريط التابات نفسه ويسدّ كل التابات التانية. */
(function () {
  "use strict";
  if (window.__nurOrigClick) return;
  window.__nurOrigClick = function (el) {
    if (!el) return false;
    var pn = document.querySelector(".route-content");
    var kids = pn ? Array.prototype.slice.call(pn.children).filter(function (c) { return c.style && c.style.display === "none"; }) : [];
    var saved = kids.map(function (c) { return { el: c, disp: c.style.display }; });
    kids.forEach(function (c) { c.style.display = ""; });
    try { el.click(); } catch (e) { }
    var done = false;
    function put() {
      if (done) return;
      done = true;
      saved.forEach(function (s) { if (s.el && s.el.isConnected) s.el.style.display = s.disp; });
    }
    var iv = setInterval(function () {
      if (!document.querySelector('[role="dialog"], div.fixed.inset-0.z-50')) { clearInterval(iv); put(); }
    }, 250);
    setTimeout(function () { clearInterval(iv); put(); }, 12000);
    return true;
  };
})();
