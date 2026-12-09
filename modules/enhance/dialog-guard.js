/* dialog-guard.js — شبكة أمان: ممنوع أي كود تحسين يخفي نافذة أو يخفي حاجة جواها.
   اللي حصل الليلة: entity-avatars خفى أب ليبل «لون المعلم» — وكان الليبل ده ابن مباشر
   لشيت المعلم، فالشيت كله بقى display:none والزرار ٠×٠. ده حماية عامة لأي حالة شبهها:
   لو عنصر هو نافذة (أو جواه نافذة) اتخفي بـdisplay:none، بنرجّعه فورًا ونسجّل تحذير.
   مفيش أي إخفاء شرعي بيحصل على جذر نافذة: القفل بيشيل العنصر من الـDOM مش بيخفيه. */
(function () {
  "use strict";
  if (window.__nurDialogGuard) return;
  window.__nurDialogGuard = true;

  var DLG = '[role="dialog"],[aria-modal="true"],.ntf,.nsf,.ntf-ov,.nsf-ov,.nac-p,.nur-mo-p';

  function blocked(el) {
    if (!el || !el.style || el.style.display !== "none") return false;
    var self = false, holds = false;
    try { self = !!(el.matches && el.matches(DLG)); } catch (e) { }
    try { holds = !!(el.querySelector && el.querySelector(DLG)); } catch (e) { }
    if (!self && !holds) return false;
    el.style.display = "";
    try { console.warn("[nur-guard] منع إخفاء نافذة:", el.id || el.className || el.tagName); } catch (e) { }
    return true;
  }

  function sweep() {
    var l = document.querySelectorAll('[style*="display: none"],[style*="display:none"]');
    for (var i = 0; i < l.length; i++) blocked(l[i]);
  }
  setInterval(sweep, 500);
  new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  window.__nurDialogGuardSweep = sweep;
})();
