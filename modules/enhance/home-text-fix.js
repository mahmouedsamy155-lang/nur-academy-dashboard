/* home-text-fix.js — إصلاحات نصية في الرئيسية كانت بتضيع مع إعادة رسم React:
   ١) «البيانات العامة للطلاب» ← «البيانات العامة» (بند ٣٦)
   ٢) شيل زر/رابط «التقويم» من كارت جدول اليوم (بند ٣٤)
   بيتطبّق كل مرة، لأن React بيرجّع النص الأصلي بعد كل رسم. */
(function () {
  "use strict";
  if (window.__nurHomeTextFix) return;
  window.__nurHomeTextFix = true;

  function txt(el) { return ((el && el.textContent) || "").trim(); }

  function run() {
    if (!document.querySelector(".home-page") && location.hash.indexOf("/home") === -1) return;
    var all = document.querySelectorAll(".home-page h1,.home-page h2,.home-page h3,.home-page h4,.home-page p,.home-page span,.home-page div");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.children.length) continue;
      var t = txt(el);
      if (t === "البيانات العامة للطلاب") el.textContent = "البيانات العامة";
      else if (t === "البيانات العامة للطلاب والمعلمين") el.textContent = "البيانات العامة";
    }
    var today = document.querySelectorAll(".home-page button,.home-page a");
    for (var j = 0; j < today.length; j++) {
      var b = today[j];
      if (txt(b) === "التقويم" && b.parentNode) b.parentNode.removeChild(b);
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 150); }

  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
