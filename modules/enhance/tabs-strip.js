/* tabs-strip.js — شريط تابات نور الدين ما بيتقصش: أول تاب يبان، ولو فيه تابات تانية يبان إن فيه (تلاشي على الحرف). */
(function () {
  "use strict";
  if (window.__nurTabsStrip) return;
  window.__nurTabsStrip = true;

  var CSS = ".nur-tabs-sticky{position:relative}" +
    ".nur-tabs-sticky[data-nur-more='1']::after{content:'';position:absolute;inset-inline-start:0;top:0;bottom:0;width:30px;pointer-events:none;background:linear-gradient(to left,rgba(250,247,240,0),rgba(250,247,240,.95));border-start-start-radius:12px;border-end-start-radius:12px}";
  function css() {
    if (document.getElementById("nur-tabs-css")) return;
    var s = document.createElement("style"); s.id = "nur-tabs-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function scroller(st) {
    var cands = [].slice.call(st.querySelectorAll("*"));
    for (var i = 0; i < cands.length; i++) {
      var e = cands[i];
      if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e;
    }
    return null;
  }
  function run(reset) {
    var st = document.querySelector(".nur-tabs-sticky");
    if (!st) return;
    var sc = scroller(st);
    if (!sc) { st.removeAttribute("data-nur-more"); return; }
    if (reset && sc.scrollLeft < 0) sc.scrollLeft = 0; /* RTL: الصفر = بداية الشريط (أول تاب) */
    var first = st.querySelector("button, [role=tab]");
    var fr = first ? first.getBoundingClientRect() : null;
    var sr = st.getBoundingClientRect();
    var clipped = fr ? (fr.left < sr.left - 1 || fr.right > sr.right + 1) : false;
    if (clipped) sc.scrollLeft = 0;
    st.setAttribute("data-nur-more", sc.scrollWidth > sc.clientWidth + 2 ? "1" : "0");
  }
  function boot() {
    css();
    run(true);
    setTimeout(function () { run(true); }, 1200);
    setInterval(function () { run(false); }, 1500);
    window.addEventListener("hashchange", function () { setTimeout(function () { run(true); }, 250); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
