/* salary-order.js — القديم: تابات الرواتب (رواتب المعلمين / اشتراكات الطلاب / أرباح الحصص) فوق كروت الفلوس.
   عندنا التابات تحت الكروت. بنرفع التابات لأول الشاشة، وبس. */
(function () {
  "use strict";
  if (window.__nurSalaryOrder) return;
  window.__nurSalaryOrder = true;

  function run() {
    var tl = document.querySelector(".route-content [role=tablist]");
    if (!tl) return;
    var wrap = tl.closest(".mb-3") || tl.parentElement;
    var host = wrap && wrap.parentElement;
    if (!host || host === document.querySelector(".route-content")) {
      /* لو التاب مش جوه حاوية فيها الكروت، منعملش حاجة */
      if (!host) return;
    }
    if (host.firstElementChild === wrap) return;
    var hasMoney = /إجمالي اشتراكات|إجمالي مستحقات/.test(host.textContent || "");
    if (!hasMoney) return;
    try { host.insertBefore(wrap, host.firstElementChild); } catch (e) { }
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 150);
  }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
