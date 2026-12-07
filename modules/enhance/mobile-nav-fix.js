/* mobile-nav-fix.js — البوتوم-ناف على الموبايل: القديم ٣٩٠ بالظبط.
   السبب: كل لينك عنده min-width:76px، فخمس تابات بتوسّع الشريط لـ٥٨٨ وتزحزح الصفحة. */
(function () {
  "use strict";
  if (window.__nurMobileNavFix) return;
  window.__nurMobileNavFix = true;

  var CSS = [
    "@media(max-width:480px){",
    ".app-bottom-nav{width:100vw!important;max-width:100vw!important;min-width:0!important;left:0!important;right:0!important;overflow:hidden!important;box-sizing:border-box!important}",
    ".app-bottom-nav .grid{width:100%!important;max-width:100%!important;min-width:0!important}",
    ".app-bottom-nav a{min-width:0!important;flex:1 1 0!important;padding:6px 2px!important}",
    ".app-bottom-nav a span{font-size:10px!important;line-height:1.1!important}",
    "}",
    "html,body{max-width:100%!important;overflow-x:hidden!important}"
  ].join("");

  function add() {
    if (document.getElementById("nur-mobile-nav")) return;
    var s = document.createElement("style"); s.id = "nur-mobile-nav"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function clip() {
    try {
      document.documentElement.style.setProperty("overflow-x", "hidden", "important");
      document.body.style.setProperty("overflow-x", "hidden", "important");
      document.documentElement.style.setProperty("max-width", "100%", "important");
    } catch (e) { }
  }
  add(); clip();
  document.addEventListener("DOMContentLoaded", function () { add(); clip(); });
  setInterval(function () { add(); clip(); }, 1500);
})();
