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
    "html,body{max-width:100%!important;overflow-x:clip!important}",
    "#root{overflow-x:clip!important;max-width:100%!important}",
    ".nur-ln{max-width:100%!important;overflow-x:auto!important;min-width:0!important}",
    ".nur-ln>*{min-width:0!important}",
    "header img,.topbar-content img{width:36px!important;height:36px!important;max-width:36px!important;min-width:0!important;object-fit:cover!important}",
    ".topbar-content{min-width:0!important;max-width:100%!important}",
    ".topbar-content>*{min-width:0!important}"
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
  function title() {
    var h = location.hash || "";
    var want = null;
    if (h.indexOf("#/academy") === 0 || h.indexOf("#/noor") === 0) want = "أكاديمية نور الدين";
    else if (h.indexOf("#/academies") === 0) want = "أكاديميات أخرى";
    if (!want) return;
    var els = document.querySelectorAll("h1,h2");
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].textContent || "").trim();
      if (t === "الرئيسية" || t === "أكاديميات" || t === "أكاديمية نور الدين" || t === "أكاديميات أخرى") {
        if (t !== want) els[i].textContent = want;
      }
    }
  }
  add(); clip(); try { title(); } catch (e) { }
  document.addEventListener("DOMContentLoaded", function () { add(); clip(); });
  setInterval(function () { add(); clip(); try { title(); } catch (e) { } }, 1500);
})();
