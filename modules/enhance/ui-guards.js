/* ui-guards.js — النوافذ المنبثقة مودال حقيقي: مفيش زراير عايمة فوقها. */
(function () {
  "use strict";
  if (window.__nurGuards) return;
  window.__nurGuards = true;
  function check() {
    var open = !!document.querySelector('[role="dialog"],[role="alertdialog"],[aria-modal="true"],.bp-modal.on,div.fixed.inset-0');
    document.body.classList.toggle("nur-modal", open);
  }
  function start() {
    check();
    new MutationObserver(check).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "role"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
