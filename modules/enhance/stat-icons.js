/* stat-icons.js — كروت الإحصائيات في «نظرة عامة» (نور الدين والأكاديميات) على شكل القديم:
   كارت عمودي 115×134، مربع دهبي مليان فوقه جليف أبيض 20px، اللابل سطر واحد، الرقم تحته،
   والأرقام عربية-هندية (٠ ١ ٢…) زي القديم. */
(function () {
  "use strict";
  if (window.__nurStatIcons) return;
  window.__nurStatIcons = true;

  var NS = "http://www.w3.org/2000/svg";
  function P(d) { return ["path", { d: d }]; }
  function C(o) { return ["circle", o]; }
  function R(o) { return ["rect", o]; }
  function L(o) { return ["line", o]; }
  function PL(p) { return ["polyline", { points: p }]; }

  var PATHS = {
    "users": [P("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"), C({ cx: "9", cy: "7", r: "4" }), P("M22 21v-2a4 4 0 0 0-3-3.87"), P("M16 3.13a4 4 0 0 1 0 7.75")],
    "user-check": [P("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"), C({ cx: "9", cy: "7", r: "4" }), PL("16 11 18 13 22 9")],
    "user-x": [P("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"), C({ cx: "9", cy: "7", r: "4" }), L({ x1: "17", x2: "22", y1: "8", y2: "13" }), L({ x1: "22", x2: "17", y1: "8", y2: "13" })],
    "graduation-cap": [P("M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"), P("M22 10v6"), P("M6 12.5V16a6 3 0 0 0 12 0v-3.5")],
    "building-2": [P("M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"), P("M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"), P("M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"), P("M10 6h4"), P("M10 10h4"), P("M10 14h4"), P("M10 18h4")],
    "wallet": [P("M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"), P("M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4")],
    "trending-up": [PL("22 7 13.5 15.5 8.5 10.5 2 17"), PL("16 7 22 7 22 13")],
    "calendar-days": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("M8 14h.01"), P("M12 14h.01"), P("M16 14h.01"), P("M8 18h.01"), P("M12 18h.01"), P("M16 18h.01")],
    "calendar-check": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("m9 16 2 2 4-4")],
    "calendar-x": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("m14 14-4 4"), P("m10 14 4 4")],
    "coins": [C({ cx: "8", cy: "8", r: "6" }), P("M18.09 10.37A6 6 0 1 1 10.34 18"), P("M7 6h1v4"), P("m16.71 13.88.7.71-2.82 2.82")]
  };

  /* الرمز لكل كارت — بالاسم زي القديم بالظبط */
  function pick(label) {
    if (/عدد المعلمين/.test(label)) return "users";
    if (/عدد الطلاب/.test(label)) return "graduation-cap";
    if (/الأكاديميات|أكاديميات/.test(label)) return "building-2";
    if (/الرواتب/.test(label)) return "wallet";
    if (/صافي|الفرق المالي/.test(label)) return "trending-up";
    if (/المعلمون النشطون/.test(label)) return "user-check";
    if (/المعلمون المتوقفون|الطلاب المتوقفون/.test(label)) return "user-x";
    if (/الطلاب النشطون/.test(label)) return "user-check";
    if (/غير المنفذ/.test(label)) return "calendar-x";
    if (/المنفذة/.test(label)) return "calendar-check";
    if (/الحصص/.test(label)) return "calendar-days";
    if (/الإيرادات/.test(label)) return "coins";
    return "users";
  }

  var MAP = "٠١٢٣٤٥٦٧٨٩";
  function arDigits(s) { return s.replace(/[0-9]/g, function (d) { return MAP[+d]; }); }

  function makeIcon(name) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", "lucide lucide-" + name);
    (PATHS[name] || PATHS.users).forEach(function (d) {
      var el = document.createElementNS(NS, d[0]);
      for (var k in d[1]) el.setAttribute(k, d[1][k]);
      svg.appendChild(el);
    });
    return svg;
  }

  var CSS = [
    ".nur-stat-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;align-items:stretch!important}",
    "@media(min-width:900px){.nur-stat-grid{gap:12px!important}}",
    ".nur-stat-card{width:100%!important;min-height:82px!important;height:82px!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;padding:10px 7px!important;text-align:center}",
    ".nur-stat-ico{width:36px;height:36px;border-radius:14.4px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;background:linear-gradient(135deg,oklch(0.82 0.1 88),oklch(0.68 0.12 78));color:#fff}",
    ".nur-stat-ico svg{width:20px;height:20px}",
    ".nur-stat-card > div{width:100%!important;min-width:0!important}",
    ".nur-stat-card > div > p:first-child{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;word-break:break-word!important;font-size:12px!important;line-height:1.35!important;text-align:center!important;letter-spacing:-.1px}",
    ".nur-stat-card > div > p:last-child{font-size:15px!important;font-weight:700!important;margin-top:2px!important;text-align:center!important}",
    "@media(min-width:900px){.nur-stat-card > div > p:last-child{font-size:18px!important}}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-stat-ico-css")) return;
    var s = document.createElement("style");
    s.id = "nur-stat-ico-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function digits(el) {
    if (!el) return;
    /* كروت العدّ بتفضل لاتينية (0 مش ٠) — parity-cuts.js بيحط العلامة دي */
    if (el.closest && el.closest("[data-keep-latin]")) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var node, changed = false;
    while ((node = walker.nextNode())) {
      var t = node.nodeValue || "";
      if (!/[0-9]/.test(t)) continue;
      var n = arDigits(t);
      if (n !== t) { node.nodeValue = n; changed = true; }
    }
    return changed;
  }

  function run() {
    var s0 = sig();
    if (s0 === lastSig && document.querySelector(".nur-stat-card")) return;
    lastSig = s0;
    css();
    var cards = document.querySelectorAll(".route-content div.card-elegant");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.closest(".stat-card")) continue;
      var box = c.querySelector(":scope > div.min-w-0");
      if (!box) continue;
      var labelEl = box.querySelector("p");
      if (!labelEl) continue;
      var label = (labelEl.textContent || "").trim();
      if (!label || label.length > 40) continue;
      if (!c.classList.contains("nur-stat-card")) {
        c.classList.add("nur-stat-card");
        var span = document.createElement("span");
        span.className = "nur-stat-ico";
        span.appendChild(makeIcon(pick(label)));
        c.insertBefore(span, c.firstChild);
        var grid = c.parentElement;
        if (grid && !grid.classList.contains("nur-stat-grid")) grid.classList.add("nur-stat-grid");
      }
      digits(box.querySelector("p:last-child"));
    }
    /* الرئيسية: نفس الأرقام العربية في كروت الإحصائيات */
    var h = document.querySelectorAll(".stat-card .stat-number");
    for (var j = 0; j < h.length; j++) digits(h[j]);
  }

  var lastSig = "";
  function sig() {
    var cards = document.querySelectorAll(".nur-stat-card, .stat-card");
    var first = cards[0] ? (cards[0].textContent || "").replace(/\s+/g, " ") : "";
    return cards.length + "|" + first.length;
  }
  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200);
  }
  function digitsOnly() {
    try {
      var vals = document.querySelectorAll(".nur-stat-card div > p:last-child");
      for (var i = 0; i < vals.length; i++) digits(vals[i]);
      var hv = document.querySelectorAll(".stat-card .stat-number");
      for (var j = 0; j < hv.length; j++) digits(hv[j]);
    } catch (e) { }
  }

  function boot() {
    run();
    if (window.__nurTick) window.__nurTick(digitsOnly, 800, ["#/noor", "#/academies", "#/home", "#/students"]); else setInterval(digitsOnly, 400);
    /* أي إعادة رسم من React بترجّع الرقم لاتيني: بنحوّله في نفس اللحظة (microtask) */
    try {
      var mo2 = new MutationObserver(function () { queueMicrotask(digitsOnly); });
      mo2.observe(document.body, { characterData: true, childList: true, subtree: true });
    } catch (e) { }
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("hashchange", schedule);
    if (window.__nurTick) window.__nurTick(schedule, 1500, ["#/noor", "#/academies", "#/home", "#/students"]); else setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
