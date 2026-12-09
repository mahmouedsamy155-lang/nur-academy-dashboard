/* ============================================================
   date-keep.js — حماية حقول التاريخ/الوقت اللي التطبيق بيديرها من حالته (React).
   المشكلة اللي بيحلها (مقاسة):
     لو قيمة الحقل اتحطت من برّه الحالة (سكربت، أو أي مصدر مش بيبعت حدث)،
     الحالة بتفضل فاضية، وأول إعادة رسم — وأقلها اختيار أي كومبو — بترجّع الحقل `""`
     فيضيع التاريخ ويرفض الحفظ بـ«اختر التاريخ».
   الحل: نسمع أي تغيير حقيقي، نخزنه، ولو الحقل فضل فاضي والحالة مش عارفاه نعيد بثّه
   بحدث `input`+`change` حقيقي عشان يتخزن في الحالة ويبقى جزء منها.
   قواعد الأمان:
     - شغلنا جوّه نافذة مفتوحة بس (مفيش لمس لحقول برّه النوافذ).
     - لو المستخدم فضّى الحقل بنفسه (حدث بقيمة فاضية) بنمسح المخزَّن — مفيش رجوع غلط.
     - الحقل الجديد (فورم جديد) مفيهوش مخزَّن، فمفيش تعبئة من عندنا.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurDateKeep) return;
  window.__nurDateKeep = true;

  var SEL = 'input[type=date],input[type=time]';
  function nativeSet(el, v) {
    var proto = el.tagName === "INPUT" ? HTMLInputElement.prototype : null;
    var d = proto && Object.getOwnPropertyDescriptor(proto, "value");
    if (d && d.set) d.set.call(el, v); else el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function inDialog(el) {
    return !!(el.closest && el.closest('[role="dialog"]'));
  }
  function remember(el) {
    if (!inDialog(el)) return;
    el.__nurKeep = el.value || "";
    el.__nurKeepAt = Date.now();
  }
  function guard(el) {
    if (!inDialog(el)) return;
    if (!el.isConnected || !el.offsetParent) return;
    /* لقطة دورية: أي قيمة موجودة في الحقل بتتخزن حتى لو وصلت من غير حدث */
    if (el.value) { el.__nurKeep = el.value; return; }
    var keep = el.__nurKeep;
    if (!keep) return;
    if (el.value) return;
    /* الحقل رجع فاضي رغم إن فيه قيمة اتكتبت — نرجّعها للحالة والواجهة */
    nativeSet(el, keep);
  }
  function sweep() {
    var l = document.querySelectorAll(SEL);
    for (var i = 0; i < l.length; i++) guard(l[i]);
  }
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t && t.tagName === "INPUT" && (t.type === "date" || t.type === "time")) remember(t);
  }, true);
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.tagName === "INPUT" && (t.type === "date" || t.type === "time")) remember(t);
  }, true);
  /* أول ما نافذة تتقفل، المخزَّن بتاعها يروح — فورم جديد = حالة جديدة */
  new MutationObserver(function () {
    if (!document.querySelector('[role="dialog"]')) {
      var l = document.querySelectorAll(SEL);
      for (var i = 0; i < l.length; i++) { l[i].__nurKeep = ""; }
    }
  }).observe(document.body, { childList: true, subtree: true });
  setInterval(sweep, 400);
  window.__nurDateKeepSweep = sweep;
})();
