/* panel-clean.js — لوحة واحدة بس في الدوم لكل تاب على /noor و/academies.
   التطبيق بيسيب لوحات التابات القديمة مخفية بـdisplay:none (بعضها بجدول بعرض ٠)،
   وده بيلخبط أي قياس وبيخلي التاب الجديد يبان فاضي. بنشيل المخفي بس. */
(function () {
  "use strict";
  if (window.__nurPanelClean) return;
  window.__nurPanelClean = true;

  function routeOk() {
    var h = location.hash || "";
    return h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0;
  }
  function clean() {
    if (!routeOk()) return;
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    if (rc.classList && rc.classList.contains("nur-tt-on")) return; /* شاشة المعلمين بتخفي اللوحات بنفسها */
    var kids = [].slice.call(rc.children);
    for (var i = 0; i < kids.length; i++) {
      var c = kids[i];
      if (c.classList && c.classList.contains("nur-tabs-sticky")) continue;
      if (c.id === "nur-teachers") continue;
      if (!c.querySelector || !c.querySelector("table")) continue;
      if (getComputedStyle(c).display === "none" && c.parentNode) c.parentNode.removeChild(c);
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { clean(); } catch (e) { /* تجاهل */ } }, 300); }

  function boot() {
    clean();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    setInterval(schedule, 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
