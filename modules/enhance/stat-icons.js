/* stat-icons.js — كروت الإحصائيات في «نظرة عامة» (نور الدين والأكاديميات): أيقونة لكل كارت زي القديم
   + اللابل ما يتقطعش في نص الكلمة. الأيقونات من نفس طقم lucide اللي القديم بيستخدمه. */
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
    "calendar-days": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("M8 14h.01"), P("M12 14h.01"), P("M16 14h.01"), P("M8 18h.01"), P("M12 18h.01"), P("M16 18h.01")],
    "calendar-check": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("m9 16 2 2 4-4")],
    "calendar-x": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("m14 14-4 4"), P("m10 14 4 4")],
    "coins": [C({ cx: "8", cy: "8", r: "6" }), P("M18.09 10.37A6 6 0 1 1 10.34 18"), P("M7 6h1v4"), P("m16.71 13.88.7.71-2.82 2.82")]
  };

  function pick(label) {
    if (/متوقف|موقوف/.test(label)) return "user-x";
    if (/نشط/.test(label)) return "user-check";
    if (/معلم|مدرب/.test(label)) return "graduation-cap";
    if (/غير المنفذ|غير منفذ|ملغ|متأخر/.test(label)) return "calendar-x";
    if (/المنفذ|منفذ|مكتمل|تم /.test(label)) return "calendar-check";
    if (/طالب|طلاب/.test(label)) return "users";
    if (/حصة|حصص|حلق/.test(label)) return "calendar-days";
    if (/إيراد|راتب|رواتب|صافي|مالي|\$/.test(label)) return "coins";
    return "users";
  }

  function makeIcon(name) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", "lucide lucide-" + name);
    PATHS[name].forEach(function (d) {
      var el = document.createElementNS(NS, d[0]);
      for (var k in d[1]) el.setAttribute(k, d[1][k]);
      svg.appendChild(el);
    });
    return svg;
  }

  var CSS = [
    ".nur-stat-ico{width:34px;height:34px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;background:color-mix(in srgb,var(--primary,#b08d3f) 12%,transparent);color:var(--primary,#b08d3f)}",
    ".nur-stat-ico svg{width:17px;height:17px}",
    ".card-elegant.nur-stat-card > div > p:first-child{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.25;font-size:11px;letter-spacing:0}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-stat-ico-css")) return;
    var s = document.createElement("style");
    s.id = "nur-stat-ico-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function run() {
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
      }
    }
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200);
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
