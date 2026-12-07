/* tab-strip-scroll.js — شريط تابات نور الدين ٧٣٦px جوّه ٣٥٨px:
   بيتسحب تلقائيًا للتاب النشط، وفيه إشارة بصرية إن فيه تابات زيادة على الطرفين. */
(function () {
  "use strict";
  if (window.__nurTabStrip) return;
  window.__nurTabStrip = true;

  var CSS = [
    ".route-content [role=tablist]{position:relative;-webkit-mask-image:none;mask-image:none}",
    ".route-content [role=tablist].nur-at-start{-webkit-mask-image:linear-gradient(to left,transparent 0,#000 24px,#000 100%);mask-image:linear-gradient(to left,transparent 0,#000 24px,#000 100%)}",
    ".route-content [role=tablist].nur-at-end{-webkit-mask-image:linear-gradient(to left,#000 0,#000 calc(100% - 24px),transparent 100%);mask-image:linear-gradient(to left,#000 0,#000 calc(100% - 24px),transparent 100%)}",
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

  function center(tl, force) {
    var act = tl.querySelector('[aria-selected="true"]');
    if (!act) return;
    var sel = (act.textContent || "").trim();
    if (!force && tl.__nurSel === sel) return;
    tl.__nurSel = sel;
    /* scrollIntoView بيسحب كل الحاويات القابلة للسحب حوالين الشريط، ومنها جداولنا،
       فبنسجّل مواضعها ونرجّعها زي ما كانت (الجدول لازم يفضل عند scroll 0 = أول عمود كامل) */
    var others = Array.prototype.slice.call(document.querySelectorAll(".st-scroll,.nur-tscroll,.lt-scroll")).map(function (el) { return [el, el.scrollLeft]; });
    try { act.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) { }
    others.forEach(function (pair) { try { pair[0].scrollLeft = pair[1]; } catch (e) { } });
    edges(tl);
  }

  function headerH() {
    var hd = document.querySelector("header");
    if (!hd) return;
    var h = Math.round(hd.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--nur-hdr-h", (h + 1) + "px");
  }

  function run() {
    css();
    headerH();
    var tl = strip();
    if (!tl) return;
    edges(tl);
    if (!tl.__nurScrollBound) {
      tl.__nurScrollBound = true;
      tl.addEventListener("scroll", function () { edges(tl); }, { passive: true });
      tl.addEventListener("click", function () { setTimeout(function () { center(tl, true); }, 60); }, true);
    }
    center(tl);
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 150); }

  function boot() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
  }
  window.addEventListener("resize", function () { headerH(); sched(); }, { passive: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
