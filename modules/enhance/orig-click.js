/* orig-click.js — تشغيل أزرار الشاشة الأصلية اللي بنخفيها.
   نوافذ التطبيق (dialogs) بتترسم جوه محتوى التبويب نفسه، فلما نخفي المحتوى
   عشان نحط جدولنا، النافذة بتتخفي معاه. الدالة دي بتظهر المحتوى الأصلي لحظة
   الضغط وترجّعه مخفي تاني بعد ما النافذة تتقفل. */
(function () {
  "use strict";
  if (window.__nurOrigClick) return;
  window.__nurOrigClick = function (el) {
    if (!el) return false;
    var pn = document.querySelector(".route-content");
    var kids = pn ? Array.prototype.slice.call(pn.children).filter(function (c) { return c.style && c.style.display === "none"; }) : [];
    kids.forEach(function (c) { c.style.display = ""; });
    try { el.click(); } catch (e) { }
    var iv = setInterval(function () {
      if (!document.querySelector('[role="dialog"]')) {
        clearInterval(iv);
        kids.forEach(function (c) { if (c.isConnected && c.style) c.style.display = "none"; });
      }
    }, 250);
    setTimeout(function () { clearInterval(iv); }, 12000);
    return true;
  };
})();
