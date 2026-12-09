/* perf-guard.js — لازم يتحمّل أول سكربت.
   السبب الجذري للتعليق: حوالي ٩٠ مؤقّت setInterval (كل ٣٠٠–٢٠٠٠ms) و٦٠ MutationObserver
   من موديولات التحسين، كلها بتمسح الـDOM كله وبتعدّل فيه، فكل تعديل بيشغّل الباقي (تتابع).
   ١) الـObserver: بنجمّع السجلات وبنسلّمها مرة واحدة قبل الرسم التالي (rAF) بدل ما كل تعديل يشغّل كل الموديولات.
   ٢) مؤقّتات الموديولات: بتتخطّى الدورة لو التبويب مخفي، أو لو مفيش أي تعديل DOM/حدث من آخر تشغيل
      (مع تشغيل إجباري كل ٦ دورات كشبكة أمان). مؤقّتات التطبيق نفسه (تسجيل الصوت إلخ) مش بتتلمس. */
(function () {
  "use strict";
  if (window.__nurPerfGuard) return;
  window.__nurPerfGuard = { ver: 0, runs: 0, skipped: 0, moFlush: 0, moRecs: 0 };
  var G = window.__nurPerfGuard;
  var NativeMO = window.MutationObserver;
  var nativeSI = window.setInterval;
  var raf = window.requestAnimationFrame.bind(window);

  /* عدّاد تغييرات عام: أي تعديل DOM أو حدث مستخدم بيرفع النسخة */
  function bump() { G.ver++; }
  try {
    /* التعديل اللي مش بيغيّر القيمة فعلاً (كتابة نفس الستايل/الكلاس) مش بيحسب */
    new NativeMO(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === "attributes") {
          if (r.oldValue === r.target.getAttribute(r.attributeName)) continue;
        }
        G.ver++; return;
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeOldValue: true, characterData: true });
  } catch (e) { }
  ["click", "input", "change", "touchend", "keyup", "resize", "hashchange", "popstate", "pageshow", "focusin", "online"].forEach(function (ev) {
    window.addEventListener(ev, bump, true);
  });
  document.addEventListener("visibilitychange", bump);

  /* ١) MutationObserver مجمّع */
  function GuardMO(cb) {
    var buf = [], pending = false, self = this, timer = 0;
    function flush() {
      if (!pending) return;
      pending = false; clearTimeout(timer);
      var r = buf.splice(0);
      if (!r.length) return;
      G.moFlush++; G.moRecs += r.length;
      try { cb.call(self, r, self); } catch (e) { setTimeout(function () { throw e; }); }
    }
    var mo = new NativeMO(function (recs) {
      for (var i = 0; i < recs.length; i++) buf.push(recs[i]);
      if (!pending) { pending = true; raf(flush); timer = setTimeout(flush, 120); }
    });
    this.observe = function (t, o) { return mo.observe(t, o); };
    this.disconnect = function () { mo.disconnect(); buf.length = 0; pending = false; };
    this.takeRecords = function () { return buf.splice(0).concat(mo.takeRecords()); };
  }
  GuardMO.prototype = NativeMO.prototype;
  window.__NativeMO = NativeMO; /* للموديولات اللي لازم تشتغل قبل الرسم مباشرة (title-dedupe) */
  window.MutationObserver = GuardMO;

  /* ٢) مؤقّتات الموديولات */
  window.setInterval = function (fn, ms) {
    var args = Array.prototype.slice.call(arguments, 2);
    var fromEnhance = false;
    try { fromEnhance = typeof fn === "function" && /modules\/enhance\//.test(new Error().stack || ""); } catch (e) { }
    if (!fromEnhance || !(ms >= 100)) return nativeSI.apply(window, arguments);
    var last = -1, skips = 0;
    return nativeSI.call(window, function () {
      if (document.hidden) { G.skipped++; return; }
      if (G.ver === last && skips < 6) { skips++; G.skipped++; return; }
      skips = 0; G.runs++;
      fn.apply(this, args);
      last = G.ver;
    }, ms);
  };
})();
