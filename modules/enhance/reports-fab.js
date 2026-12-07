/* reports-fab.js — زرار «التقارير» العايم فوق يمين زي القديم (الطلاب · الحصص · الأسعار)
   + تصغير صف جدول «أسعار الحصص» لـ48px زي القديم. */
(function () {
  "use strict";
  if (window.__nurReportsFab) return;
  window.__nurReportsFab = true;

  var CSS = [
    "@media(max-width:700px){",
    ".nur-fab-rep{position:fixed;top:118px;right:10px;z-index:45;display:none;align-items:center;gap:6px;height:34px!important;min-height:34px!important;max-height:34px!important;padding:0 14px;",
    "border:0;border-radius:999px;background:linear-gradient(135deg,#e3c158,#c9a13c);color:#3a2f16;font-size:12.5px;font-weight:800;",
    "box-shadow:0 4px 12px rgba(201,161,60,.32);cursor:pointer}",
    ".nur-fab-rep.on{display:inline-flex}",
    "table.nur-price-tbl td{height:48px!important;padding:0 8px!important;vertical-align:middle!important}",
    "table.nur-price-tbl tbody tr{height:48px!important}",
    "}"
  ].join("");

  function css() {
    if (document.getElementById("nur-fab-css")) return;
    var s = document.createElement("style");
    s.id = "nur-fab-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function screens() {
    var t = (document.querySelector(".route-content") || document.body).innerText || "";
    return {
      prices: /أسعار الحصص/.test(t),
      show: /الطلاب|الحصص|أسعار الحصص/.test(t)
    };
  }

  function run() {
    css();
    var s = screens();
    var btn = document.querySelector(".nur-fab-rep");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nur-fab-rep";
      btn.textContent = "التقارير";
      btn.onclick = function () {
        var bs = [].slice.call(document.querySelectorAll('button,[role=tab],a'));
        for (var i = 0; i < bs.length; i++) {
          if ((bs[i].textContent || "").trim() === "التقارير") { bs[i].click(); return; }
        }
      };
      document.body.appendChild(btn);
    }
    if (s.show) btn.classList.add("on"); else btn.classList.remove("on");

    var t = document.querySelector(".route-content table");
    if (t && s.prices) t.classList.add("nur-price-tbl");
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
