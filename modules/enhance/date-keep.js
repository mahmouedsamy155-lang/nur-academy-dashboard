/* ============================================================
   date-keep.js — تحصين حقول التاريخ/الوقت اللي التطبيق بيديرها من حالته (React).
   المشكلة (مقاسة): لو القيمة اتحطت من برّه الحالة، أول إعادة رسم ترجّع الحقل `""`
   فيضيع التاريخ ويرفض الحفظ بـ«اختر التاريخ».
   النسخة دي بتخزّن القيمة **بالشيت مش بالعنصر**: التطبيق بيعيد بناء الـinput كل render،
   فمراقبة العنصر نفسه بتضيع. هنا كل دورة بنلف على حقول الشيت الحالي وبنطابقها
   بعلامتها (نص الليبل، وإلا نوعها + ترتيبها) — فمهما اتغيّر العنصر بنلاقي الجديد.
   أمان:
     - شغلنا جوّه نافذة مفتوحة بس.
     - المستخدم لو فضّى الحقل بنفسه (حدث بقيمة فاضية) بنمسح المخزَّن.
     - المخزَّن بيتمسح بعد ما كل النوافذ تتقفل (بتأخير قصير عشان إعادة الرسم اللحظية).
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurDateKeep) return;
  window.__nurDateKeep = true;

  var SEL = "input[type=date],input[type=time]";
  var STORE = {};          /* "date:التاريخ" → القيمة */
  var emptyTimer = null;

  function nativeSet(el, v) {
    var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    if (d && d.set) d.set.call(el, v); else el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function keyOf(el, dlg) {
    var all = [].slice.call(dlg.querySelectorAll(SEL));
    var idx = all.indexOf(el);
    var par = el.parentElement;
    var lab = par && par.querySelector && par.querySelector("label");
    var t = lab ? String(lab.textContent || "").trim() : "";
    return el.type + ":" + (t || ("#" + idx));
  }
  function clearStore() { STORE = {}; }
  function noteEmpty() {
    clearTimeout(emptyTimer);
    emptyTimer = setTimeout(function () {
      if (!document.querySelector('[role="dialog"]')) clearStore();
    }, 900);
  }
  function sweep() {
    var dlgs = document.querySelectorAll('[role="dialog"]');
    if (!dlgs.length) { noteEmpty(); return; }
    for (var d = 0; d < dlgs.length; d++) {
      var dlg = dlgs[d];
      var list = dlg.querySelectorAll(SEL);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!el.isConnected) continue;
        if (!el.getClientRects().length) continue;
        var k = keyOf(el, dlg);
        /* اتجاه واحد بس: من الحقل للمخزَّن. ممنوع نكتب في الحقل من الموديل. */
        if (el.value) STORE[k] = el.value;
      }
    }
  }
  /* المستخدم بيمسح بنفسه → نمسح المخزَّن (مفيش تعبئة من عندنا) */
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || t.tagName !== "INPUT" || (t.type !== "date" && t.type !== "time")) return;
    var dlg = t.closest && t.closest('[role="dialog"]');
    if (!dlg) return;
    var k = keyOf(t, dlg);
    if (t.value) STORE[k] = t.value; else delete STORE[k];
  }, true);


  /* شبكة أمان أخيرة وقت الحفظ: لو التطبيق بيحفظ صف حصة和历史 بلا تاريخ
     (لأن إعادة الرسم مسحت الحقل والـstate فاضي)، بنكتب التاريخ المخزَّن في الصف نفسه.
     ده بيمنع أسوأ نتيجة ممكنة: المستخدم يكتب التاريخ والحصة ماتتحفظش. */
  var _put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (val) {
    try {
      if (this.name === "rows" && val && val.table === "lessons" && val.value && !val.value.date) {
        var k = "date:التاريخ";
        if (STORE[k]) {
          val.value.date = STORE[k];
          try { console.warn("[nur-date-keep] كتب التاريخ المخزَّن في صف الحصة:", STORE[k]); } catch (e) { }
        }
      }
    } catch (e) { }
    return _put.apply(this, arguments);
  };

  /* الحفظ بيترفض قبل الستور لما الـstate يبقى فاضي («اختر التاريخ»).
     فقبل ما زرار الحفظ يشتغل: لو الحقل فاضي وفيه قيمة مخزَّنة، نرجّعها ونبعت الحدث
     عشان تتخزن في الـstate، وبنمنع الضغطة الأولى ونعيدها بعد لحظة — فالتحقق بيلاقي التاريخ. */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!b) return;
    var label = (b.textContent || "").trim();
    if (!/^حفظ|^حفظ البيانات|^تسجيل$/.test(label)) return;
    var dlg = b.closest('[role="dialog"]');
    if (!dlg) return;
    var fix = null, list = dlg.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.value) continue;
      var k = keyOf(el, dlg);
      if (STORE[k]) { fix = { el: el, k: k }; break; }
    }
    if (!fix) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    nativeSet(fix.el, STORE[fix.k]);
    if (b.__nurRetried) return;          /* محاولة واحدة بس — مفيش حلقة */
    b.__nurRetried = 1;
    setTimeout(function () { b.__nurRetried = 0; b.click(); }, 80);
  }, true);
  /* الحل الجذري (بند ٣ و٥): نكتب القيمة في موديل التطبيق **قبل** أي إعادة رسم.
     أخطر لحظة هي الخروج من الحقل: بعدها المستخدم بيغيّر كومبو → إعادة رسم → الحقل يتمسح
     والـstate فاضي → «اختر التاريخ». فبنبعت الحدث هنا بدل ما نستنى.
     نفس القيمة = مفيش تغيير عند React = مفيش ضرر. */
  function syncToModel(el) {
    if (!el || el.tagName !== "INPUT") return;
    if (el.type !== "date" && el.type !== "time") return;
    if (!el.value) return;
    if (!(el.closest && el.closest('[role="dialog"]'))) return;
    nativeSet(el, el.value);
  }
  document.addEventListener("focusout", function (e) { syncToModel(e.target); }, true);
  document.addEventListener("blur", function (e) { syncToModel(e.target); }, true);
  document.addEventListener("change", function (e) { syncToModel(e.target); }, true);

  /* بند ٥ — درع أخير: أي كود بيمسح قيمة حقل تاريخ/وقت جوّه نافذة، بنمسكه من الـsetter نفسه.
     المستخدم لو مسح بنفسه، حدث `input` الموثوق بيوصل في نفس اللحظة → مفيش إرجاع.
     المسح البرمجي (إعادة رسم/ريسِت) مبيلحقش يبعت حدث موثوق → بنرجّع القيمة بعد ١٥٠ مللي. */
  var lastUserInputAt = 0;
  document.addEventListener("input", function (e) {
    if (e.isTrusted && e.target && e.target.tagName === "INPUT") lastUserInputAt = Date.now();
  }, true);
  var _vdesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  var _vset = _vdesc.set, _vget = _vdesc.get;
  Object.defineProperty(HTMLInputElement.prototype, "value", {
    configurable: true,
    get: function () { return _vget.call(this); },
    set: function (v) {
      var el = this;
      var t = Date.now();
      if (String(v) === "" && (el.type === "date" || el.type === "time") && el.closest && el.closest('[role="dialog"]')) {
        var dlg = el.closest('[role="dialog"]');
        var k = null, stored = null;
        try { k = keyOf(el, dlg); stored = STORE[k]; } catch (e) { }
        var userEdit = t - lastUserInputAt < 400;
        if (stored && !userEdit) {
          _vset.call(el, v);
          setTimeout(function () {
            try {
              if (el.isConnected && !el.value && STORE[k]) {
                nativeSet(el, STORE[k]);
                console.warn("[nur-date-keep] منعت مسح الحقل ورجّعت:", STORE[k]);
              }
            } catch (e) { }
          }, 150);
          return;
        }
      }
      return _vset.call(el, v);
    }
  });

  /* مفيش بولينج: البولينج كان بيكتب الموديل الفاضي فوق اللي المستخدم كتبه. */
  new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["value"] });
  window.__nurDateKeepStore = function () { return STORE; };
})();
