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


  /* ٣) كتابات DOM المكررة (نفس القيمة) بتتجاهل: كل موديول كان بيعيد كتابة نفس الستايل/الكلاس/النص
     كل دورة فيولّد تعديلات بتشغّل باقي الموديولات (حلقة). تجاهل الكتابة المطابقة آمن دلالياً. */
  try {
    var CSD = CSSStyleDeclaration.prototype, osp = CSD.setProperty;
    CSD.setProperty = function (name, value, prio) {
      try {
        if (value != null && this.getPropertyValue(name) === String(value) && this.getPropertyPriority(name) === (prio || "")) return;
      } catch (e) { }
      return osp.apply(this, arguments);
    };
    var osa = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (n, v) {
      try { if (this.getAttribute(n) === String(v)) return; } catch (e) { }
      return osa.apply(this, arguments);
    };
    var DTL = DOMTokenList.prototype, oadd = DTL.add, orem = DTL.remove, otog = DTL.toggle;
    DTL.add = function () {
      var all = true; for (var i = 0; i < arguments.length; i++) if (!this.contains(arguments[i])) { all = false; break; }
      if (all) return; return oadd.apply(this, arguments);
    };
    DTL.remove = function () {
      var any = false; for (var i = 0; i < arguments.length; i++) if (this.contains(arguments[i])) { any = true; break; }
      if (!any) return; return orem.apply(this, arguments);
    };
    DTL.toggle = function (tok, force) {
      var has = this.contains(tok);
      if (force !== undefined && !!force === has) return has;
      return otog.apply(this, arguments);
    };
    var tcd = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
    if (tcd && tcd.set) {
      Object.defineProperty(Node.prototype, "textContent", {
        configurable: true, enumerable: tcd.enumerable, get: tcd.get,
        set: function (v) {
          try {
            if (this.nodeType === 1 && this.childNodes.length === 1 && this.firstChild.nodeType === 3 && this.firstChild.data === String(v)) return;
          } catch (e) { }
          tcd.set.call(this, v);
        }
      });
    }
  } catch (e) { }

  /* style.order = x مش بتتعمل wrap (الخاصية على الـinstance)، فالموديولات بتنادي الدالة دي: بتتجاهل نفس القيمة حتى لو الأولوية اختلفت */
  window.__nurSetOrder = function (el, v) { v = String(v); var st = el.style; if (st.getPropertyPriority("order") === "important") return; /* القيمة المهمة بتكسب بصرياً أصلاً */ if (st.getPropertyValue("order") !== v) st.order = v; };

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
