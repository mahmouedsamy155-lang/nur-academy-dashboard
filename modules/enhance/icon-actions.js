/* icon-actions.js — بنود ٤٥ و٦٢: أزرار الإضافة تبقى أيقونة صغيرة على سطر واحد
   (معلم جديد في نور الدين › المعلمون، وإضافة حصة في الأكاديميات). */
(function () {
  "use strict";
  if (window.__nurIconActions) return;
  window.__nurIconActions = true;

  var NS = "http://www.w3.org/2000/svg";
  var TARGETS = { "معلم جديد": 1, "إضافة حصة": 1, "حصة جديدة": 1 };
  var CSS = [
    ".nur-act-ico{width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important;padding:0!important;font-size:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:10px!important}",
    ".nur-act-ico svg{width:17px!important;height:17px!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-act-ico-css")) return;
    var s = document.createElement("style"); s.id = "nur-act-ico-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function plus() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    var a = document.createElementNS(NS, "path"); a.setAttribute("d", "M5 12h14");
    var b = document.createElementNS(NS, "path"); b.setAttribute("d", "M12 5v14");
    s.appendChild(a); s.appendChild(b);
    return s;
  }

  function run() {
    var bs = document.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (b.classList.contains("nur-act-ico")) continue;
      if (b.closest("#nur-lessons")) continue;
      var t = (b.textContent || "").trim();
      if (!TARGETS[t]) continue;
      if (b.querySelector("svg") && b.children.length === 1) continue;
      b.setAttribute("aria-label", t);
      b.setAttribute("title", t);
      while (b.firstChild) b.removeChild(b.firstChild);
      b.appendChild(plus());
      b.classList.add("nur-act-ico");
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 200); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
