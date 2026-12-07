/* add-shortcut.js — زرار «+» في التوب-بار يفتح «طالب جديد» (زي القديم)،
   بدل ما يفتح الإعدادات. بيشتغل بالاعتراض في مرحلة الالتقاط فمش بيوصل للسلوك القديم. */
(function () {
  "use strict";
  if (window.__nurAddShortcut) return;
  window.__nurAddShortcut = true;

  function add() {
    if (typeof window.__nurAddStudent === "function") { window.__nurAddStudent(); return true; }
    var b = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (x) {
      return /^طالب جديد$/.test((x.textContent || "").trim()) && !x.closest('[id^="nur-"]') && x.offsetParent !== null;
    })[0];
    if (b) { if (window.__nurOrigClick) window.__nurOrigClick(b); else b.click(); return true; }
    return false;
  }

  function isPlus(el) {
    var t = (el.textContent || "").trim();
    if (t === "+" || t === "＋") return true;
    var a = (el.getAttribute("aria-label") || "") + " " + (el.getAttribute("title") || "");
    if (/إضافة|جديد/.test(a)) return true;
    var svg = el.querySelector("svg");
    if (svg && svg.querySelectorAll("path,line").length <= 3 && svg.innerHTML.indexOf("M12") > -1 && svg.innerHTML.indexOf("v") > -1) return false;
    return false;
  }

  function bind() {
    var bars = document.querySelectorAll("header,.app-header,[class*=topbar],[class*=header]");
    for (var i = 0; i < bars.length; i++) {
      var els = bars[i].querySelectorAll('button,a,[role="button"]');
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (el.getAttribute("data-nur-add") === "1") continue;
        if (!isPlus(el)) continue;
        el.setAttribute("data-nur-add", "1");
        el.addEventListener("click", function (e) {
          if (e.__nurAdd) return;
          e.__nurAdd = true;
          e.preventDefault(); e.stopPropagation();
          if (!add()) return;
        }, true);
      }
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { bind(); } catch (e) { } }, 300); }
  function boot() {
    bind();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
