/* tab-strip-scroll.js — شريط تابات نور الدين ٧٣٦px جوّه ٣٥٨px:
   بيتسحب تلقائيًا للتاب النشط، وفيه إشارة بصرية إن فيه تابات زيادة على الطرفين. */
(function () {
  "use strict";
  if (window.__nurTabStrip) return;
  window.__nurTabStrip = true;

  var CSS = [
    ".route-content [role=tablist]{position:relative}",
    /* فيد على الطرفين: الشريط في النص = فيد يمين وشمال، على أوله = شمال بس، على آخره = يمين بس (RTL) */
    ".route-content [role=tablist].nur-edge{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 9%,#000 91%,transparent 100%);mask-image:linear-gradient(to right,transparent 0,#000 9%,#000 91%,transparent 100%)}",
    ".route-content [role=tablist].nur-edge.nur-at-start{-webkit-mask-image:linear-gradient(to right,#000 0,#000 91%,transparent 100%);mask-image:linear-gradient(to right,#000 0,#000 91%,transparent 100%)}",
    ".route-content [role=tablist].nur-edge.nur-at-end{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 9%,#000 100%);mask-image:linear-gradient(to right,transparent 0,#000 9%,#000 100%)}",
    ".route-content [role=tablist].nur-edge.nur-at-start.nur-at-end{-webkit-mask-image:none;mask-image:none}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-tabstrip-css")) return;
    var s = document.createElement("style"); s.id = "nur-tabstrip-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function strips() {
    return Array.prototype.slice.call(document.querySelectorAll(".route-content [role=tablist]")).filter(function (tl) {
      return tl.scrollWidth > tl.clientWidth + 2;
    });
  }
  function strip() {
    var list = strips();
    return list.length ? list[0] : null;
  }

  function edges(tl) {
    var max = tl.scrollWidth - tl.clientWidth;
    var pos = Math.abs(tl.scrollLeft);
    tl.classList.add("nur-edge");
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

  function markSticky() {
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    var list = document.querySelectorAll(".route-content [role=tablist]");
    for (var i = 0; i < list.length; i++) {
      var w = list[i].parentElement;
      if (!w || w === rc) continue;
      var depth = 0, n = w;
      while (n && n !== rc && depth < 12) { depth++; n = n.parentElement; }
      var over = list[i].scrollWidth > list[i].clientWidth + 2;
      var many = list[i].querySelectorAll('[role=tab]').length >= 5;
      /* شريط تابات كتير وهو مش أول حاجة في الشاشة = مدفون تحت بلوك طويل: نطلّعه أول حاجة */
      if (many && w.parentElement === rc && rc.firstElementChild !== w) {
        try { rc.insertBefore(w, rc.firstElementChild); } catch (e) { }
        w.classList.add("nur-tabs-sticky");
        continue;
      }
      if ((depth >= 3 || (depth >= 2 && (over || many))) && !/nur-tabs-sticky/.test(String(w.className||""))) {
        /* الشريط مدفون جوّه كارت قصير فـsticky مش بيمسك: نطلّعه فوق المحتوى زي باقي الشاشات */
        if (w.parentElement !== rc) { try { rc.insertBefore(w, rc.firstChild); } catch (e) { } }
        w.classList.add("nur-tabs-sticky");
      }
    }
  }

  function run() {
    css();
    headerH();
    try { markSticky(); } catch (e) { }
    var list = strips();
    for (var i = 0; i < list.length; i++) {
      var tl = list[i];
      edges(tl);
      if (!tl.__nurScrollBound) {
        tl.__nurScrollBound = true;
        tl.addEventListener("scroll", function () { edges(tl); }, { passive: true });
        tl.addEventListener("click", function () { setTimeout(function () { center(tl, true); }, 60); }, true);
      }
      try { center(tl); } catch (e) { }
    }
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 150); }
  setInterval(function () { try { run(); } catch (e) { } }, 900);

  function boot() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
  }
  window.addEventListener("resize", function () { headerH(); sched(); }, { passive: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
