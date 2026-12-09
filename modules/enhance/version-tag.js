/* version-tag.js — سطر صغير في الإعدادات يوري إصدار البيلد اللي المستخدم شايفه فعلاً. */
(function () {
  "use strict";
  if (window.__nurVersionTag) return;
  window.__nurVersionTag = true;
  function run() {
    var h = location.hash || "";
    if (h.indexOf("settings") < 0) return; /* الراوتر بيستخدم #/settings ولسه ممكن يبقى #/tools/settings */
    var host = document.querySelector(".route-content") || document.querySelector("main.app-main");
    if (!host || document.getElementById("nur-ver")) return;
    var b = document.documentElement.getAttribute("data-build") || "?";
    var el = document.createElement("div");
    el.id = "nur-ver";
    el.style.cssText = "margin:10px 0;font-size:11px;color:#8a7f6a;text-align:center";
    el.textContent = "الإصدار: " + b;
    host.appendChild(el);
  }
  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(run, 400); }
  function boot() {
    run(); setTimeout(run, 1500); setTimeout(run, 4000); setTimeout(run, 7000);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
