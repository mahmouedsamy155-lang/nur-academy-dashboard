/* icon-parity.js — طقم أيقونات التطبيق بمطابقة القديم نفسه (مسارات lucide الرسمية) */
(function () {
  "use strict";
  if (window.__nurIconParity) return;
  window.__nurIconParity = true;

  var NS = "http://www.w3.org/2000/svg";
  function P(d) { return ["path", { d: d }]; }
  function C(o) { return ["circle", o]; }
  function R(o) { return ["rect", o]; }
  function L(o) { return ["line", o]; }
  function PL(p) { return ["polyline", { points: p }]; }

  var PATHS = {
    "circle-user-round": [P("M18 20a6 6 0 0 0-12 0"), C({ cx: "12", cy: "10", r: "4" }), C({ cx: "12", cy: "12", r: "10" })],
    "book-open": [P("M12 7v14"), P("M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z")],
    "clipboard-list": [R({ width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1" }), P("M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"), P("M12 11h4"), P("M12 16h4"), P("M8 11h.01"), P("M8 16h.01")],
    "mic": [P("M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"), P("M19 10v2a7 7 0 0 1-14 0v-2"), L({ x1: "12", x2: "12", y1: "19", y2: "22" })],
    "sparkles": [P("M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"), P("M20 3v4"), P("M22 5h-4"), P("M4 17v2"), P("M5 18H3")],
    "plus": [P("M5 12h14"), P("M12 5v14")],
    "users": [P("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"), C({ cx: "9", cy: "7", r: "4" }), P("M22 21v-2a4 4 0 0 0-3-3.87"), P("M16 3.13a4 4 0 0 1 0 7.75")],
    "user-check": [P("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"), C({ cx: "9", cy: "7", r: "4" }), PL("16 11 18 13 22 9")],
    "user-x": [P("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"), C({ cx: "9", cy: "7", r: "4" }), L({ x1: "17", x2: "22", y1: "8", y2: "13" }), L({ x1: "22", x2: "17", y1: "8", y2: "13" })],
    "graduation-cap": [P("M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"), P("M22 10v6"), P("M6 12.5V16a6 3 0 0 0 12 0v-3.5")],
    "calendar-days": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("M8 14h.01"), P("M12 14h.01"), P("M16 14h.01"), P("M8 18h.01"), P("M12 18h.01"), P("M16 18h.01")],
    "calendar-check": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("m9 16 2 2 4-4")],
    "calendar-x": [P("M8 2v4"), P("M16 2v4"), R({ width: "18", height: "18", x: "3", y: "4", rx: "2" }), P("M3 10h18"), P("m14 14-4 4"), P("m10 14 4 4")],
    "coins": [C({ cx: "8", cy: "8", r: "6" }), P("M18.09 10.37A6 6 0 1 1 10.34 18"), P("M7 6h1v4"), P("m16.71 13.88.7.71-2.82 2.82")]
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
      if (r) window.__nurSetOrder(btns[i], String(r));
    }
  }

  /* تايلز الأدوات: الرمز بنفس اختيار القديم */
  var TILES = [["الكتاب", "book-open"], ["تقرير المتابعة", "clipboard-list"], ["التسميع", "mic"], ["القرآن", "book-open"]];

  function tiles() {
    var cards = document.querySelectorAll(".tool-card");
    for (var i = 0; i < cards.length; i++) {
      var t = (cards[i].textContent || "").trim();
      for (var k = 0; k < TILES.length; k++) {
        if (t.indexOf(TILES[k][0]) === 0) { draw(cards[i].querySelector("svg"), TILES[k][1]); break; }
      }
    }
  }

  function fab() {
    var btns = document.querySelectorAll("#nur-fabbar button, .gpx-fab");
    for (var i = 0; i < btns.length; i++) draw(btns[i].querySelector("svg"), "sparkles");
  }

  function addStudent() {
    var btns = document.querySelectorAll(".nur-hs-add");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.querySelector("svg")) { draw(b.querySelector("svg"), "plus"); continue; }
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", "16"); svg.setAttribute("height", "16");
      svg.setAttribute("fill", "none"); svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2"); svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("class", "lucide lucide-plus");
      svg.style.marginInlineEnd = "4px";
      draw(svg, "plus");
      b.insertBefore(svg, b.firstChild);
    }
  }

  function run() {
    orderHeader();
    var hb = document.querySelectorAll("header button");
    for (var i = 0; i < hb.length; i++) {
      var lbl = (hb[i].getAttribute("aria-label") || hb[i].title || "");
      if (lbl.indexOf("الحساب") > -1) draw(hb[i].querySelector("svg"), "circle-user-round");
    }
    var links = document.querySelectorAll("nav a");
    for (var j = 0; j < links.length; j++) {
      var href = links[j].getAttribute("href") || "";
      var t = (links[j].textContent || "").trim();
      if (href.indexOf("/noor") > -1 || t === "نور الدين") draw(links[j].querySelector("svg"), "book-open");
    }
    tiles();
    fab();
    addStudent();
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
