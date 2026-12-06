/* scroll-fade.js — أي جدول بيتسحب أفقيًا: الحرف اللي عند حد الكارت بيتلاشى خفيف
   بدل ما يبان مقطوع في نصه، وبيبان إن فيه باقي يتسحب. */
(function () {
  "use strict";
  if (window.__nurScrollFade) return;
  window.__nurScrollFade = true;

  var CSS =
    ".nur-fade-l{position:relative}" +
    ".nur-fade-l::after{content:\"\";position:absolute;top:0;bottom:0;left:0;width:26px;pointer-events:none;" +
    "background:linear-gradient(to left,rgba(255,253,248,0) 0%,rgba(255,253,248,.85) 55%,#fffdf8 100%);" +
    "border-radius:0 0 0 12px;z-index:30}";
  function css() {
    if (document.getElementById("nur-fade-css")) return;
    var s = document.createElement("style"); s.id = "nur-fade-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function mark(el) {
    var max = el.scrollWidth - el.clientWidth;
    if (max < 8) { el.classList.remove("nur-fade-l"); return; }
    var pos = Math.abs(el.scrollLeft);
    if (pos >= max - 4) el.classList.remove("nur-fade-l");
    else el.classList.add("nur-fade-l");
  }

  function scan() {
    var els = document.querySelectorAll(".st-scroll,.lt-scroll,.ac-scroll,.sb-scroll,.nur-tscroll");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.querySelector("table")) continue;
      if (!el.__nurFadeBound) {
        el.__nurFadeBound = true;
        (function (node) {
          node.addEventListener("scroll", function () { mark(node); }, { passive: true });
          if (window.ResizeObserver) new ResizeObserver(function () { mark(node); }).observe(node);
        })(el);
      }
      mark(el);
    }
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { scan(); } catch (e) { } }, 250); }
  function boot() {
    css(); scan();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
    setInterval(sched, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
