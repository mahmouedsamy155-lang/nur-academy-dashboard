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
        if (!el.isConnected || !el.offsetParent) continue;
        var k = keyOf(el, dlg);
        if (el.value) { STORE[k] = el.value; continue; }
        if (STORE[k]) nativeSet(el, STORE[k]);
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
  setInterval(sweep, 250);
  new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["value"] });
  window.__nurDateKeepStore = function () { return STORE; };
})();
