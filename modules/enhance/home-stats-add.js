/* home-stats-add.js — بند ٣٣: في شبكة الإحصائيات
   ١) كارت «أرباح الشهر» يجي جنب «أقرب حصة» مش سطر لوحده
   ٢) مربع «أضف الحصص» في آخر الخلية الفاضية، بيفتح حصة جديدة */
(function () {
  "use strict";
  if (window.__nurHomeStatsAdd) return;
  window.__nurHomeStatsAdd = true;

  var CSS = [
    ".nur-add-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:1px dashed #d9cba6;border-radius:18.4px;background:#fffdf6;color:#8a6d1f;font-size:12px;font-weight:700;cursor:pointer;min-height:86px;padding:10px;transition:transform 120ms ease-out,background 120ms ease-out}",
    ".nur-add-tile:active{transform:scale(.96);background:#faf3e2}",
    ".nur-add-tile svg{width:22px;height:22px}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-stats-add-css")) return;
    var s = document.createElement("style"); s.id = "nur-stats-add-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function cardByLabel(grid, label) {
    var kids = grid.children;
    for (var i = 0; i < kids.length; i++) {
      var t = (kids[i].innerText || "").split("\n")[0].trim();
      if (t === label) return kids[i];
    }
    return null;
  }

  /* «حصة جديدة» لازم تفتح فورم إضافة الحصة الموجود في التطبيق نفسه —
     اسم الزرار في التقويم «إضافة حصة»، وفي نور «حصة جديدة». بنجرّب الاتنين مع إعادة محاولة
     لحد ما الشاشة تتركب، بدل ما نرمي المستخدم على التقويم ويقف. */
  function findAddLesson() {
    var RE = /^(حصة جديدة|إضافة حصة|حصة جديدة \+)$/;
    var bs = document.querySelectorAll("button,[role=button]");
    for (var i = 0; i < bs.length; i++) {
      if (bs[i].offsetParent && RE.test((bs[i].textContent || "").trim())) return bs[i];
    }
    return null;
  }
  function openNewLesson() {
    var b = findAddLesson();
    if (b) { b.click(); return true; }
    if (!/^#\/(calendar|noor)/.test(location.hash || "")) location.hash = "#/calendar";
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var b2 = findAddLesson();
      if (b2) { clearInterval(iv); b2.click(); return; }
      if (tries > 16) clearInterval(iv);
    }, 220);
    return false;
  }

  function plusSvg() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor"); svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
    var a = document.createElementNS(ns, "path"); a.setAttribute("d", "M5 12h14");
    var b = document.createElementNS(ns, "path"); b.setAttribute("d", "M12 5v14");
    svg.appendChild(a); svg.appendChild(b);
    return svg;
  }

  var ORDER = ["الطلاب النشطون", "المعلمون النشطون", "الأكاديميات النشطة", "حصص اليوم", "أقرب حصة", "أرباح الشهر", "الأرباح المتوقعة اليوم", "أرباح اليوم", "أرباح الأسبوع"];

  function run() {
    var grid = document.querySelector(".home-stats");
    if (!grid) return;
    var kids = [].slice.call(grid.children);
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.classList.contains("nur-add-tile")) { window.__nurSetOrder(k, String(ORDER.length + 1)); continue; }
      var label = (k.innerText || "").split("\n")[0].trim();
      var idx = ORDER.indexOf(label);
      if (idx > -1) window.__nurSetOrder(k, String(idx + 1));
    }
    if (!grid.querySelector(".nur-add-tile")) {
      var tile = ce("button", "nur-add-tile");
      tile.type = "button";
      tile.setAttribute("aria-label", "أضف الحصص");
      window.__nurSetOrder(tile, String(ORDER.length + 1));
      tile.appendChild(plusSvg());
      tile.appendChild(ce("span", null, "أضف الحصص"));
      tile.onclick = openNewLesson;
      grid.appendChild(tile);
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 200); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
