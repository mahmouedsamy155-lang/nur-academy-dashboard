/* follow-report-fix.js — البند ٥: تقرير المتابعة زي القديم:
   ١) شيل عنوان «محتوى الحلقة» (الحقول تفضل).
   ٢) «تاريخ الحلقة» يفضل فاضي.
   ٣) اختيار الأكاديمية يقول «أضف أكاديمية أولًا من قسم الأكاديميات» لما مفيش أكاديميات. */
(function () {
  "use strict";
  if (window.__nurFollowReportFix) return;
  window.__nurFollowReportFix = true;

  var MSG = "أضف أكاديمية أولًا من قسم الأكاديميات";

  function hideContentHeading() {
    var all = document.querySelectorAll(".route-content h1,.route-content h2,.route-content h3,.route-content h4");
    for (var i = 0; i < all.length; i++) {
      var h = all[i];
      if ((h.textContent || "").trim() !== "محتوى الحلقة") continue;
      var bar = h.parentElement;
      var only = bar && bar.textContent.trim() === "محتوى الحلقة" && bar.querySelectorAll("button,input,select").length === 0;
      if (only && bar.style.display !== "none") bar.style.setProperty("display", "none", "important");
      else if (h.style.display !== "none") h.style.setProperty("display", "none", "important");
    }
  }

  var dateCleared = false;

  function clearDate() {
    if (dateCleared) return;
    var inputs = document.querySelectorAll(".route-content input[type=date]");
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      if (!el.value) continue;
      dateCleared = true;
      var set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      set.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function academyMessage() {
    /* التطبيق بيستخدم combobox (button) مش select */
    var labels = document.querySelectorAll(".route-content label,.route-content div,.route-content span");
    for (var i = 0; i < labels.length; i++) {
      var l = labels[i];
      if (l.children.length || (l.textContent || "").trim() !== "الأكاديمية") continue;
      var box = l.parentElement;
      if (!box) continue;
      var span = box.querySelector("button[role=combobox] span, [role=combobox] span");
      if (span && (span.textContent || "").trim() === "بدون") span.textContent = MSG;
    }
    var sels = document.querySelectorAll(".route-content select");
    for (var i = 0; i < sels.length; i++) {
      var s = sels[i];
      if (!s.options.length) continue;
      var first = s.options[0];
      var txt = (first.textContent || "").trim();
      if (txt !== "بدون" && txt !== MSG) continue;
      /* لازم يكون سيلكتور الأكاديمية: قبله أو حواليه كلمة «الأكاديمية» */
      var box = s.closest("div");
      for (var up = 0; up < 3 && box; up++) {
        if (/الأكاديمية/.test(box.textContent || "")) break;
        box = box.parentElement;
      }
      if (!box || !/الأكاديمية/.test(box.textContent || "")) continue;
      if (first.textContent.trim() !== MSG) first.textContent = MSG;
    }
  }

  function run() {
    try { hideContentHeading(); } catch (e) { }
    try { clearDate(); } catch (e) { }
    try { academyMessage(); } catch (e) { }
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; run(); }, 200); }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { dateCleared = false; schedule(); });
    setInterval(schedule, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* تصحيحات أسماء/بلاسهولدر تقرير المتابعة زي القديم */
(function () {
  function fixLabels() {
    var h = location.hash || "";
    if (h.indexOf("#/follow-up") !== 0 && h.indexOf("#/followup") !== 0) return;
    var nodes = document.querySelectorAll("button,span,div,li");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.children.length) continue;
      if ((n.textContent || "").trim() === "يعاد") n.textContent = "يحتاج إلى متابعة";
    }
    var tas = document.querySelectorAll("textarea");
    for (var j = 0; j < tas.length; j++) {
      if (tas[j].closest("[role='dialog']")) continue;
      var ph = tas[j].getAttribute("placeholder") || "";
      if (ph === "ملاحظات إضافية تظهر في نهاية التقرير") continue;
      tas[j].setAttribute("placeholder", "ملاحظات إضافية تظهر في نهاية التقرير");
    }
  }
  setInterval(fixLabels, 1200);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fixLabels);
  else fixLabels();
})();
