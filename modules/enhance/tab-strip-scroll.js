/* tab-strip-scroll.js — شريط تابات نور الدين ٧٣٦px جوّه ٣٥٨px:
   بيتسحب تلقائيًا للتاب النشط، وفيه إشارة بصرية إن فيه تابات زيادة على الطرفين. */
(function () {
  "use strict";
  if (window.__nurTabStrip) return;
  window.__nurTabStrip = true;

  var CSS = [
    ".route-content [role=tablist]{position:relative;touch-action:pan-y}",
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

  function visible(tl, act) {
    var a = act.getBoundingClientRect(), c = tl.getBoundingClientRect();
    return a.left >= c.left - 1 && a.right <= c.right + 1;
  }

  function center(tl, force) {
    var act = tl.querySelector('[aria-selected="true"]');
    if (!act) return;
    /* لو المستخدم سحب الشريط بإيده، منرجّعوش غصب عنه للتاب النشط */
    if (tl.__nurHold && !force) return;
    var sel = (act.textContent || "").trim();
    var seen = tl.__nurSel === sel;
    tl.__nurSel = sel;
    if (!force && seen && visible(tl, act)) return;
    /* بنمرّر الشريط بنفسنا (مش scrollIntoView) عشان منسحبش حاويات تانية،
       وبنعيد المحاولة على أول فريمات بعد رسم البانل لحد ما التاب النشط يبان */
    var step = function () {
      var a = act.getBoundingClientRect(), c = tl.getBoundingClientRect();
      if (a.width && c.width) {
        tl.scrollLeft += (a.left + a.width / 2) - (c.left + c.width / 2);
      }
      edges(tl);
    };
    step();
    if (visible(tl, act)) return;
    var n = 0;
    var again = function () {
      if (!act.isConnected) return;
      step();
      if (visible(tl, act) || ++n >= 8) return;
      setTimeout(again, 90);
    };
    requestAnimationFrame(again);
    setTimeout(again, 250);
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
      var fc = rc.firstElementChild;
      var onlyEmpty = fc && fc.matches && fc.matches('[data-nur-empty-state]');
      if (many && w.parentElement === rc && rc.firstElementChild !== w && !onlyEmpty) { /* كارت «مفيش بيانات» فوق الشريط مش سبب نطلّعه تاني (كانوا بيتصارعوا على أول عنصر) */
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

  /* السحب بالإصبع على شريط التابات: ٥ تابات من ١٠ كانوا برّه الشاشة
     ومش ممكن توصلهم. نفس حل الجداول: touch-action:pan-y + سحب ١:١. */
  function drag(tl) {
    if (tl.__nurDrag) return;
    tl.__nurDrag = true;
    var sx = 0, sy = 0, sl = 0, on = false, dir = 0;
    tl.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      on = true; dir = 0; tl.__nurHold = true;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; sl = tl.scrollLeft;
    }, { passive: true });
    tl.addEventListener("touchmove", function (e) {
      if (!on || e.touches.length !== 1) return;
      var dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (!dir) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        dir = Math.abs(dx) > Math.abs(dy) ? 1 : -1;
        if (dir < 0) { on = false; tl.__nurHold = false; return; }
      }
      tl.scrollLeft = sl + dx;
      if (e.cancelable) e.preventDefault();
      edges(tl);
    }, { passive: false });
    function end() { on = false; dir = 0; }
    tl.addEventListener("touchend", end, { passive: true });
    tl.addEventListener("touchcancel", end, { passive: true });
  }

  function run() {
    css();
    headerH();
    var all = document.querySelectorAll(".route-content [role=tablist]");
    for (var d = 0; d < all.length; d++) drag(all[d]);
    try { markSticky(); } catch (e) { }
    var list = strips();
    for (var i = 0; i < list.length; i++) {
      var tl = list[i];
      edges(tl);
      if (!tl.__nurScrollBound) {
        tl.__nurScrollBound = true;
        tl.addEventListener("scroll", function () { edges(tl); }, { passive: true });
        tl.addEventListener("click", function () { tl.__nurHold = false; setTimeout(function () { center(tl, true); }, 60); }, true);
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
