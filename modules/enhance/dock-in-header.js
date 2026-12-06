/* dock-in-header.js — زر المساعد العائم كان بيقعد فوق المحتوى في كل الشاشات.
   اتنقل جوه الترويسة كأيقونة ٣٦px زي باقي أيقوناتها، فبقى ليه مكانه ومش بيغطي أي كارت. */
(function () {
  "use strict";
  if (window.__nurDockHeader) return;
  window.__nurDockHeader = true;

  var CSS = [
    "header button.command-dock-action{position:static!important;inset:auto!important;width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;border-radius:10px!important;padding:0!important;background:transparent!important;color:var(--muted-foreground,#7a7059)!important;border:0!important;box-shadow:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;order:0!important;z-index:auto!important}",
    "header button.command-dock-action span{display:none!important}",
    "header button.command-dock-action svg{width:18px!important;height:18px!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-dockh-css")) return;
    var s = document.createElement("style"); s.id = "nur-dockh-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function run() {
    css();
    var dock = document.querySelector("button.command-dock-action");
    if (!dock) return;
    var header = document.querySelector("header");
    if (!header || header.contains(dock)) return;
    var anchor = header.querySelector("button");
    var row = anchor ? anchor.parentElement : header;
    if (!row) return;
    row.insertBefore(dock, anchor || row.firstChild);
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }

  function boot() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
