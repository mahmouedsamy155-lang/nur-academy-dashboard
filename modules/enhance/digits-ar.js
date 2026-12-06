/* digits-ar.js — كل الأرقام في التطبيق هندية عربية (٠-٩): النص، placeholder، وحقول الأرقام (عرض فقط).
   القيم الأصلية في الحقول والبيانات بتفضل لاتينية داخلياً عشان الحسابات. */
(function () {
  "use strict";
  if (window.__nurDigits) return;
  window.__nurDigits = true;
  var D = "٠١٢٣٤٥٦٧٨٩", RE = /[0-9]/g;
  function ar(s) {
    /* الأرقام اللاتينية تتحول عربي، ما عدا الصفر لوحده: ٠ العربي بيظهر نقطة والعدّاد يبان فاضي.
       والأعداد المركبة (١٠، ٢٠٥، ٩:٠٠) تفضل عربي زي ما هي. */
    s = String(s).replace(/\d+(?:[.,٫:]\d+)?/g, function (t) {
      return t === "0" ? t : t.replace(RE, function (c) { return D[+c]; });
    });
    /* نفس القاعدة بالعكس: أي صفر عربي جا جاهز من الكود بيتحول 0 لاتيني. */
    return s.replace(/[٠-٩]+(?:[.,٫:][٠-٩]+)?/g, function (t) { return t === "٠" ? "0" : t; });
  }
  window.__nurAr = function (s) { return ar(String(s)); };
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, NOSCRIPT: 1 };
  function node(n) {
    var p = n.parentNode;
    if (!p || SKIP[p.nodeName]) return;
    if (p.closest && p.closest("[data-keep-latin],[contenteditable=true]")) return;
    var v = n.nodeValue;
    if (v && /[0-9\u0660-\u0669]/.test(v)) { var nv = ar(v); if (nv !== v) n.nodeValue = nv; }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { node(root); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    var w = document.createTreeWalker(root, 4, null), n;
    while ((n = w.nextNode())) node(n);
    var ph = root.querySelectorAll ? root.querySelectorAll("[placeholder]") : [];
    for (var i = 0; i < ph.length; i++) { var a = ph[i].getAttribute("placeholder"); if (a && /[0-9]/.test(a)) ph[i].setAttribute("placeholder", ar(a)); }
  }
  var pend = [], t = null;
  function flush() { t = null; var l = pend; pend = []; for (var i = 0; i < l.length; i++) walk(l[i]); }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === "characterData") pend.push(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) pend.push(m.addedNodes[j]);
      }
      if (!t) t = setTimeout(flush, 30);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
