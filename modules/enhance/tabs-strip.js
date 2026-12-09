/* tabs-strip.js — كل تابات نور الدين تبان من غير سحب:
   الشريط بيلفّ على صفين/تلاتة (wrap) بدل ما يتقص، فمفيش تاب مستخبي ومفيش سحب بيتبلع. */
(function () {
  "use strict";
  if (window.__nurTabsStrip) return;
  window.__nurTabsStrip = true;

  var CSS = [
    ".route-content [role=tablist]{flex-wrap:wrap!important;overflow:visible!important;height:auto!important;max-height:none!important;row-gap:4px;justify-content:flex-start!important}",
    ".route-content [role=tablist]>button,.route-content [role=tablist]>[role=tab]{flex:0 0 auto!important;font-size:11.5px!important;padding-inline:8px!important;padding-block:4px!important;height:30px!important;min-height:30px!important}",
    ".nur-tabs-sticky{position:relative;overflow:visible!important}",
    ".nur-tabs-sticky .mb-3,.nur-tabs-sticky>div{height:auto!important;max-height:none!important}"
  ].join("\n");
  function css() {
    if (document.getElementById("nur-tabs-css")) return;
    var s = document.createElement("style"); s.id = "nur-tabs-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function run() {
    var lists = [].slice.call(document.querySelectorAll(".route-content [role=tablist]"));
    lists.forEach(function (tl) {
      tl.setAttribute("data-nur-wrap", "1");
      /* مفيش سكرول خلاص: نشيل فيد التلاشي اللي كان بيبهت التابات */
      tl.classList.remove("nur-edge", "nur-at-start", "nur-at-end");
      /* لو فيه سكرول متبقي من قبل، نصفّره مرة واحدة بس — مفيش سحب أصلاً بعد اللف */
      if (tl.scrollWidth > tl.clientWidth + 2 && tl.scrollLeft < 0) tl.scrollLeft = 0;
    });
  }
  function boot() {
    css();
    run();
    setTimeout(run, 600);
    setInterval(run, 2000);
    window.addEventListener("hashchange", function () { setTimeout(run, 200); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
