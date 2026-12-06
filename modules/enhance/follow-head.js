/* follow-head.js — بند ٢٥: أزرار أعلى تقرير المتابعة أيقونات صغيرة
   (تقرير جديد + تقرير أسبوعي) بدل زرين نص عريضين. */
(function () {
  "use strict";
  if (window.__nurFollowHead) return;
  window.__nurFollowHead = true;

  var NS = "http://www.w3.org/2000/svg";
  var CSS = [
    ".nur-fh{width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;font-size:0!important;border-radius:10px!important}",
    ".nur-fh svg{width:18px!important;height:18px!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-fh-css")) return;
    var s = document.createElement("style"); s.id = "nur-fh-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function svg(paths) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    paths.forEach(function (d) {
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p);
    });
    return s;
  }

  var ICONS = {
    "تقرير جديد": ["M12 5v14", "M5 12h14"],
    "تقرير أسبوعي": ["M8 2v4", "M16 2v4", "M3 10h18", "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", "M8 14h4", "M8 18h6"]
  };

  function run() {
    var bs = document.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      var t = (b.textContent || "").trim();
      if (!ICONS[t]) continue;
      if (b.classList.contains("nur-fh")) continue;
      b.setAttribute("aria-label", t);
      b.setAttribute("title", t);
      while (b.firstChild) b.removeChild(b.firstChild);
      b.appendChild(svg(ICONS[t]));
      b.classList.add("nur-fh");
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 180); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
