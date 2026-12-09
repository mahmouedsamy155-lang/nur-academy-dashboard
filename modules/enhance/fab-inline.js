/* fab-inline.js — لا أزرار عائمة فوق المحتوى: أزرار الموديولات (جلسة تسميع، تقرير الحصص، الصور، الشهادات، الواتساب)
   بتتنقل لصف أدوات عادي أعلى الشاشة، فمستحيل تغطي كارت أو زر حفظ. */
(function () {
  "use strict";
  if (window.__nurFabInline) return;
  window.__nurFabInline = true;
  var SEL = ".cf-fab,.ipx-fab,.lpx-fab"; /* .wa-fab مخفي بالـCSS (home-pro) — نقله كان بيحرّك عنصر React فيعيد الرسم */
  /* زر المساعد ✨: على الموبايل بيتنقل لصف الأدوات فوق المحتوى بدل ما يقف
     فوق كروت الرئيسية (كان بيغطي كارت الإيرادات/الرواتب على ٣٦٠). */
  function dockAssistant() {
    var b = bar();
    if (!b) return;
    var btn = document.querySelector("button.nur-ac-btn");
    if (btn && btn.parentNode !== b) b.appendChild(btn);
  }
  var css = document.createElement("style");
  css.textContent =
    SEL.split(",").map(function (s) { return "#nur-fabbar " + s; }).join(",") +
    "{position:static!important;inset:auto!important;z-index:auto!important;margin:0 0 .5rem!important;box-shadow:var(--shadow-soft)!important}" +
    "#nur-fabbar button.nur-ac-btn{position:static!important;inset:auto!important;left:auto!important;bottom:auto!important;width:44px!important;height:44px!important;margin:0!important;z-index:auto!important}" +
    "#nur-fabbar{display:flex;flex-wrap:wrap;gap:.5rem}";
  document.head.appendChild(css);
  function bar() {
    var main = document.querySelector("main.app-main");
    if (!main) return null;
    var b = document.getElementById("nur-fabbar");
    if (!b) { b = document.createElement("div"); b.id = "nur-fabbar"; }
    /* بنتبنّاه مرة واحدة: إعادة لزقه في أول main كل دورة كانت بتخلي React يعيد الرسم في حلقة */
    if (b.parentNode !== main) main.insertBefore(b, main.firstChild);
    return b;
  }
  function run() {
    try { pills(); } catch (e) { }
    try { dockAssistant(); } catch (e) { }
    var fabs = document.querySelectorAll(SEL);
    if (!fabs.length) return;
    var b = bar();
    if (!b) return;
    for (var i = 0; i < fabs.length; i++) if (fabs[i].parentNode !== b) b.appendChild(fabs[i]);
  }
  /* أي زرار عائم نصّه «جلسة تسميع» (زي مسار الألعاب) بيتحوّل لصف أدوات فوق المحتوى
     بدل ما يقف فوق الكروت. */
  function pills() {
    var all = document.querySelectorAll("body *");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length > 3) continue;
      var txt = (e.textContent || "").trim();
      if (txt.indexOf("جلسة تسميع") < 0 || txt.length > 24) continue;
      var node = e, hops = 0;
      while (node && hops++ < 5) { if (getComputedStyle(node).position === "fixed") break; node = node.parentElement; }
      if (!node || node === document.body || !node.parentNode) continue;
      var b = bar();
      if (!b || node.parentNode === b || b.contains(node)) continue; /* b.contains: الدورة اللي بعدها كانت بتعيد لزق نفس العنصر كل ٣٥٠ms */
      if (node.__nurMovedAt && Date.now() - node.__nurMovedAt < 3000) continue; /* React بيرجّع الزرار لمكانه فيعيد الرسم: منعملش النقل أكتر من مرة كل ٣ث */
      node.__nurMovedAt = Date.now();
      node.style.setProperty("position", "static", "important");
      node.style.setProperty("inset", "auto", "important");
      node.style.setProperty("bottom", "auto", "important");
      node.style.setProperty("z-index", "auto", "important");
      node.style.setProperty("margin", "0 0 .5rem", "important");
      b.appendChild(node);
    }
  }

  var t = null;
  function sched() { clearTimeout(t); t = setTimeout(run, 80); }
  function start() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
