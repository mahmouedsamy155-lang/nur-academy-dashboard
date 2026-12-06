/* home-compact-actions.js — بند ٣٧: أزرار كارت البيانات العامة كلها أيقونات صغيرة ٣٤px
   في صف واحد: لقطة شاشة، مشاركة اللقطة، وإضافة (طالب/معلم/أكاديمية حسب التبويب). */
(function () {
  "use strict";
  if (window.__nurHomeCompact) return;
  window.__nurHomeCompact = true;

  var NS = "http://www.w3.org/2000/svg";
  var CSS = [
    ".home-page .nur-ico-add{font-size:0!important;padding:0!important;width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}",
    ".home-page .nur-ico-add svg{width:17px!important;height:17px!important}",
    ".home-page .nur-hd-act>button{height:34px!important;min-height:34px!important}",
    ".home-page .nur-ic2{height:34px!important;min-height:34px!important;width:34px!important;min-width:34px!important}",
    ".home-page button[aria-label=\"لقطة شاشة\"],.home-page button[aria-label=\"مشاركة اللقطة\"]{height:34px!important;min-height:34px!important;width:34px!important;min-width:34px!important;padding:0!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-home-compact-css")) return;
    var s = document.createElement("style"); s.id = "nur-home-compact-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function plusSvg() {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor"); svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
    var p1 = document.createElementNS(NS, "path"); p1.setAttribute("d", "M5 12h14");
    var p2 = document.createElementNS(NS, "path"); p2.setAttribute("d", "M12 5v14");
    svg.appendChild(p1); svg.appendChild(p2);
    return svg;
  }

  var ADD = /^(طالب|معلم|أكاديمية|شيخ)\s+(جديد|جديدة)$/;

  function run() {
    var t = null, els = document.querySelectorAll(".home-page *");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length === 0 && (e.textContent || "").trim() === "البيانات العامة") { t = e; break; }
    }
    if (!t) return;
    var card = t.closest("div.rounded-xl");
    if (!card) return;
    var btns = card.querySelectorAll("button");
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      var label = (b.textContent || "").trim();
      if (!ADD.test(label)) continue;
      if (b.classList.contains("nur-ico-add")) {
        if (b.getAttribute("aria-label") !== label) { b.setAttribute("aria-label", label); b.setAttribute("title", label); }
        continue;
      }
      b.setAttribute("aria-label", label);
      b.setAttribute("title", label);
      while (b.firstChild) b.removeChild(b.firstChild);
      b.appendChild(plusSvg());
      b.classList.add("nur-ico-add");
    }
  }

  var pend = null;
  function schedule() { if (pend) return; pend = setTimeout(function () { pend = null; try { run(); } catch (e) { } }, 150); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
