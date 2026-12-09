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

  /* لو الزرار واقف فوق زرار/كارت تاني: نخليه يبلّع الدوسة للّي تحته بدل ما يغطيه */
  function dockEl() {
    return document.querySelector("button.command-dock-action") ||
      document.querySelector('button.nur-ac-btn[aria-label="مساعد الأوامر"]');
  }
  function guard() {
    var dock = dockEl();
    if (!dock) return;
    var r = dock.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    /* elementsFromPoint بدل ما نقفل pointer-events مؤقتاً (كان بيكتب style مرتين كل دورة) */
    var under = null, stack = document.elementsFromPoint(cx, cy);
    for (var si = 0; si < stack.length; si++) { if (stack[si] !== dock && !dock.contains(stack[si])) { under = stack[si]; break; } }
    var blocked = !!(under && under !== dock && !dock.contains(under) && under.closest &&
      under.closest("button,a,[role=button],input,select,textarea,canvas"));
    if (blocked) {
      dock.style.pointerEvents = "none";
      dock.style.opacity = "0.16";
    } else {
      dock.style.pointerEvents = "";
      dock.style.opacity = "";
    }
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } try { guard(); } catch (e) { } }, 250); }
  function boot() {
    run(); guard();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", sched, true);
    window.addEventListener("resize", sched);
    setInterval(sched, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
