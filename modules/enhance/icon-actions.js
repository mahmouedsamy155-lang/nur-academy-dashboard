/* icon-actions.js — بنود ٤٥ و٦٢: أزرار الإضافة تبقى أيقونة صغيرة على سطر واحد
   (معلم جديد في نور الدين › المعلمون، وإضافة حصة في الأكاديميات). */
(function () {
  "use strict";
  if (window.__nurIconActions) return;
  window.__nurIconActions = true;

  var NS = "http://www.w3.org/2000/svg";
  var RE = /^(معلم جديد|إضافة حصة|حصة جديدة|أكاديمية جديدة)$/;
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
      if (b.closest("#nur-cal-wrap")) continue;   /* تقويم الحصص: الزرار بنصه زي القديم */
      if (b.closest("#nur-teachers")) continue;
      var t = (b.textContent || "").trim();
      if (/^(حصة جديدة|تقارير الحصص|معلم جديد|طالب جديد|أكاديمية جديدة)$/.test(t)) { b.classList.remove("nur-act-ico"); continue; }
      if (!RE.test(t)) continue;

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
