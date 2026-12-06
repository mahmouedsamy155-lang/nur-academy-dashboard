/* assistant-dock.js — زر «مساعد الأوامر» العائم: نفس إحداثيات القديم (16,716) وأيقونة sparkles.
   القديم: 48px عند bottom 80px من 844 => y=716. احنا كان عندنا 708 (bottom 88). */
(function () {
  "use strict";
  if (window.__nurAssistantDock) return;
  window.__nurAssistantDock = true;

  var SP =
    '<svg class="nur-spark" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>' +
    '<path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>';

  function run() {
    var dock = document.querySelector("button.command-dock-action");
    if (!dock) return;
    if (dock.getAttribute("aria-label") !== "مساعد الأوامر") dock.setAttribute("aria-label", "مساعد الأوامر");
    if (dock.getAttribute("title") !== "مساعد الأوامر") dock.setAttribute("title", "مساعد الأوامر");
    if (!dock.querySelector("svg.nur-spark")) {
      var old = dock.querySelectorAll("svg");
      for (var i = 0; i < old.length; i++) old[i].style.display = "none";
      dock.insertAdjacentHTML("beforeend", SP);
    }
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
