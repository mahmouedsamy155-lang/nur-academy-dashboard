/* tab-strip-scroll.js — شريط تابات نور الدين ٧٣٦px جوّه ٣٥٨px:
   بيتسحب تلقائيًا للتاب النشط، وفيه إشارة بصرية إن فيه تابات زيادة على الطرفين. */
(function () {
  "use strict";
  if (window.__nurTabStrip) return;
  window.__nurTabStrip = true;

  var CSS = [
    ".route-content [role=tablist]{position:relative;scroll-behavior:smooth;-webkit-mask-image:linear-gradient(to left,transparent 0,#000 14px,#000 calc(100% - 14px),transparent 100%);mask-image:linear-gradient(to left,transparent 0,#000 14px,#000 calc(100% - 14px),transparent 100%)}",
    ".route-content [role=tablist].nur-at-start{-webkit-mask-image:linear-gradient(to left,transparent 0,#000 14px,#000 100%);mask-image:linear-gradient(to left,transparent 0,#000 14px,#000 100%)}",
    ".route-content [role=tablist].nur-at-end{-webkit-mask-image:linear-gradient(to left,#000 0,#000 calc(100% - 14px),transparent 100%);mask-image:linear-gradient(to left,#000 0,#000 calc(100% - 14px),transparent 100%)}",
    ".route-content [role=tablist].nur-at-start.nur-at-end{-webkit-mask-image:none;mask-image:none}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-tabstrip-css")) return;
    var s = document.createElement("style"); s.id = "nur-tabstrip-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function strip() {
    var tl = document.querySelector(".route-content [role=tablist]");
    if (!tl) return null;
    return tl.scrollWidth > tl.clientWidth + 2 ? tl : null;
  }

  function edges(tl) {
    var max = tl.scrollWidth - tl.clientWidth;
    var pos = Math.abs(tl.scrollLeft);
    tl.classList.toggle("nur-at-start", pos <= 2);
    tl.classList.toggle("nur-at-end", pos >= max - 2);
  }

  function center(tl) {
    var act = tl.querySelector('[aria-selected="true"]');
    if (!act) return;
    var max = tl.scrollWidth - tl.clientWidth;
    /* RTL: scrollLeft سالب في كروم، فبنحسب من الحرف */
    var target = act.offsetLeft - (tl.clientWidth - act.offsetWidth) / 2;
    var rtl = getComputedStyle(tl).direction === "rtl";
    var val = rtl ? -Math.max(0, Math.min(max, target - (tl.scrollWidth - tl.clientWidth) + (tl.scrollWidth - tl.clientWidth))) : target;
    if (rtl) {
      /* موضع التاب من اليمين */
      var fromRight = tl.scrollWidth - act.offsetLeft - act.offsetWidth;
      val = -Math.max(0, Math.min(max, fromRight - (tl.clientWidth - act.offsetWidth) / 2));
    }
    try { tl.scrollLeft = val; } catch (e) { }
    edges(tl);
  }

  function run() {
    css();
    var tl = strip();
    if (!tl) return;
    edges(tl);
    if (!tl.__nurScrollBound) {
      tl.__nurScrollBound = true;
      tl.addEventListener("scroll", function () { edges(tl); }, { passive: true });
    }
    center(tl);
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 150); }

  function boot() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
