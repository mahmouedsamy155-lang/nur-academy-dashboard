/* icon-parity.js — أيقونات الترويسة والناف بار بمطابقة التطبيق القديم نفسه:
   الحساب circle-user-round (القديم بيستخدمها، إحنا كنا user بسيطة)
   نور الدين book-open في الناف بار (القديم book-open، إحنا graduation-cap) */
(function () {
  "use strict";
  if (window.__nurIconParity) return;
  window.__nurIconParity = true;

  var NS = "http://www.w3.org/2000/svg";
  var PATHS = {
    "circle-user-round": [
      ["circle", { cx: "12", cy: "12", r: "10" }],
      ["circle", { cx: "12", cy: "10", r: "3" }],
      ["path", { d: "M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" }]
    ],
    "book-open": [
      ["path", { d: "M12 7v14" }],
      ["path", { d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" }]
    ]
  };

  function draw(svg, name) {
    if (!svg || svg.getAttribute("data-nur-ico") === name) return;
    var defs = PATHS[name];
    if (!defs) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    defs.forEach(function (d) {
      var el = document.createElementNS(NS, d[0]);
      for (var k in d[1]) el.setAttribute(k, d[1][k]);
      svg.appendChild(el);
    });
    svg.setAttribute("data-nur-ico", name);
  }

  /* ترتيب أيقونات الترويسة زي القديم: الحافظة يمين، وبعدها المشاركة، المزامنة، الحساب، الإعدادات شمال */
  var ORDER = ["حفظ كل البيانات PDF", "مشاركة كل البيانات", "مزامنة البيانات", "الحساب", "الإعدادات"];

  function orderHeader() {
    var btns = document.querySelectorAll("header button");
    if (!btns.length) return;
    var rank = {};
    for (var k = 0; k < ORDER.length; k++) rank[ORDER[k]] = k + 1;
    for (var i = 0; i < btns.length; i++) {
      var lbl = (btns[i].getAttribute("aria-label") || btns[i].title || "").trim();
      var r = rank[lbl];
      if (r) btns[i].style.order = String(r);
    }
  }

  function run() {
    orderHeader();
    /* الترويسة: زر الحساب */
    var hb = document.querySelectorAll("header button");
    for (var i = 0; i < hb.length; i++) {
      var lbl = (hb[i].getAttribute("aria-label") || hb[i].title || "");
      if (lbl.indexOf("الحساب") === 0 || lbl.indexOf("الحساب") > -1) draw(hb[i].querySelector("svg"), "circle-user-round");
    }
    /* الناف بار: نور الدين */
    var links = document.querySelectorAll("nav a");
    for (var j = 0; j < links.length; j++) {
      var href = links[j].getAttribute("href") || "";
      var t = (links[j].textContent || "").trim();
      if (href.indexOf("/noor") > -1 || t === "نور الدين") draw(links[j].querySelector("svg"), "book-open");
    }
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 120);
  }

  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
