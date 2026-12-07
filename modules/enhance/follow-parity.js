/* follow-parity.js — تقرير المتابعة زي القديم بالحرف:
   «يعاد» ← «يحتاج إلى متابعة» · placeholder الملاحظات · تاريخ الحلقة النهارده ·
   «إضافة واجب» ← «إضافة بند» · النصوص الفاضية «لا يوجد معلمون.» / «لا يوجد طلاب.»
   بنستخدم MutationObserver عشان أي re-render من React ما يرجّعش النص القديم. */
(function () {
  "use strict";
  if (window.__nurFollowParity) return;
  window.__nurFollowParity = true;

  function onFollow() {
    var h = location.hash || "";
    /* التطبيق بيحوّل المسار لـ#/tools/follow-up */
    return h.indexOf("follow-up") > -1 || h.indexOf("followup") > -1;
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  var MAP = {
    "يعاد": "يحتاج إلى متابعة",
    "إضافة واجب": "إضافة بند"
  };

  function fix() {
    if (!onFollow()) return;

    var nodes = document.querySelectorAll("button,span,div,li,p");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.children.length) continue;
      var t = (n.textContent || "").trim();
      if (!MAP[t]) continue;
      if (n.closest("[role='dialog']")) continue;
      n.textContent = MAP[t];
    }

    /* الأزرار اللي فيها أيقونة: بنبدّل نص العقدة النصية بس من غير ما نمسح الأيقونة */
    var btns = document.querySelectorAll("button");
    for (var b = 0; b < btns.length; b++) {
      var bt = (btns[b].textContent || "").trim();
      if (!MAP[bt]) continue;
      if (btns[b].closest("[role='dialog']")) continue;
      for (var c = 0; c < btns[b].childNodes.length; c++) {
        var cn = btns[b].childNodes[c];
        if (cn.nodeType === 3 && (cn.textContent || "").trim() === bt) { cn.textContent = MAP[bt]; break; }
      }
    }

    /* النص الفاضي في حقلي المعلم والطالب بس — الأكاديمية ليها نصها القديم */
    var FIELD = { "المعلم": "لا يوجد معلمون.", "الطالب": "لا يوجد طلاب." };
    var labs2 = document.querySelectorAll("label");
    for (var f = 0; f < labs2.length; f++) {
      var name = (labs2[f].textContent || "").trim();
      if (!FIELD[name]) continue;
      var wrap = labs2[f].parentElement;
      if (!wrap) continue;
      var targets = wrap.querySelectorAll("button,span,div");
      for (var g = 0; g < targets.length; g++) {
        var el = targets[g];
        if (el.children.length) continue;
        var tv = (el.textContent || "").trim();
        if (tv === "بدون" || tv === "اختر الطالب" || tv === "اختر...") el.textContent = FIELD[name];
      }
    }

    var tas = document.querySelectorAll("textarea");
    for (var j = 0; j < tas.length; j++) {
      if (tas[j].closest("[role='dialog']")) continue;
      if ((tas[j].getAttribute("placeholder") || "") === "ملاحظات إضافية تظهر في نهاية التقرير") continue;
      tas[j].setAttribute("placeholder", "ملاحظات إضافية تظهر في نهاية التقرير");
    }

    var labs = document.querySelectorAll("label");
    for (var L = 0; L < labs.length; L++) {
      if (!/تاريخ الحلقة/.test(labs[L].textContent || "")) continue;
      var box = labs[L].parentElement;
      var inp = box && box.querySelector("input[type='date']");
      if (!inp || inp.value) break;
      var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, todayISO());
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      break;
    }
  }

  function boot() {
    fix();
    var mo = new MutationObserver(function () { fix(); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    setInterval(fix, 1500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("hashchange", function () { setTimeout(fix, 300); });
})();
