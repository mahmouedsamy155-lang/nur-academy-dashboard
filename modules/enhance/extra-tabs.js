/* extra-tabs.js — التابات الأربعة اللي مش في القديم (التقارير · الصور · نظام الأكاديمية · أسعار الحصص)
   مكانها آخر شريط #/academies بعد الستة الأصلية، وبترجع تفتح شاشتها في #/noor?t=<التاب>. */
(function () {
  "use strict";
  if (window.__nurExtraTabs) return;
  window.__nurExtraTabs = true;
  var EXTRA = ["التقارير", "الصور", "نظام الأكاديمية", "أسعار الحصص"];

  function tabs() {
    return Array.prototype.slice.call(document.querySelectorAll('button[role="tab"]')).filter(function (b) { return b.offsetParent; });
  }
  function label(b) { return (b.textContent || "").trim(); }

  function onAcademies() {
    /* التابات الأربعة دي بتاعة #/noor بس — القديم في #/academies عنده ٦ تابات.
       بنشيل أي نسخة كانت مدسوسة هناك. */
    var h = location.hash || "";
    if (h.indexOf("#/academies") !== 0) return;
    var junk = document.querySelectorAll(".nur-extra-tab");
    for (var i = 0; i < junk.length; i++) if (junk[i].parentNode) junk[i].parentNode.removeChild(junk[i]);
    return;
    var strip = null, ts = tabs();
    for (var i = 0; i < ts.length; i++) { if (ts[i].parentElement && ts[i].parentElement.children.length >= 4) { strip = ts[i].parentElement; break; } }
    if (!strip) return;
    if (strip.querySelector(".nur-extra-tab")) return;
    EXTRA.forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "nur-extra-tab";
      b.textContent = name;
      b.style.cssText = "flex:0 0 auto;height:34px;padding:0 14px;border-radius:999px;border:1px solid #e6dcc4;background:#fff;color:#6b5f47;font-family:inherit;font-size:12.5px;font-weight:600;white-space:nowrap;cursor:pointer";
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        location.hash = "#/noor?t=" + encodeURIComponent(name);
      };
      strip.appendChild(b);
    });
  }

  function onNoorTab() {
    var h = location.hash || "";
    var m = h.match(/^#\/noor\?t=(.+)$/);
    if (!m) return;
    var want = decodeURIComponent(m[1]);
    var ts = tabs();
    for (var i = 0; i < ts.length; i++) {
      if (label(ts[i]) === want && !ts[i].classList.contains("nur-extra-tab")) {
        if (ts[i].getAttribute("aria-selected") !== "true") ts[i].click();
        return;
      }
    }
  }

  function run() { try { onAcademies(); onNoorTab(); } catch (e) { } }
  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; run(); }, 250); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { setTimeout(run, 300); });
    setInterval(run, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
