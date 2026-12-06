/* time-ar.js — «12:00 مساءً» غلط: الظهر بيبقى «ظهرًا». بنصلّح النص في أي مكان في التطبيق. */
(function () {
  "use strict";
  if (window.__nurTimeAr) return;
  window.__nurTimeAr = true;

  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1 };
  function fix(s) {
    return String(s)
      .replace(/(^|[^\d])12:00(\s*)(مساءً|مساء|م)(?![\u0600-\u06FF])/g, function (m, p, sp, w) { return p + "12:00" + sp + "ظهرًا"; })
      .replace(/(^|[^\d])12:00(\s*)(مساءً|مساء|م)(\s|$)/g, function (m, p, sp, w, t) { return p + "12:00" + sp + "ظهرًا" + t; });
  }
  function walk(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, 4, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || SKIP[p.nodeName]) continue;
      var v = n.nodeValue;
      if (!v || v.indexOf("12:00") === -1) continue;
      var nv = fix(v);
      if (nv !== v) n.nodeValue = nv;
    }
  }
  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { walk(document.body); } catch (e) { } }, 200); }
  function boot() { walk(document.body); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
