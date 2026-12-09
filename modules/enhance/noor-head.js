/* noor-head.js — هيدر كروت صفحة نور الدين / الأكاديميات (فيديو ٦ بند ٣ + فيديو ٧ بند ٨):
   ١) العنوان سطر لوحده بعرض الكارت، مش مضغوط في عمود ضيق بيتكسر على سطرين
   ٢) صف الأزرار تحته على سطر واحد: لقطة الشاشة والمشاركة والتعديل أيقونات بس،
      وزر الإضافة (حصة جديدة / طالب جديد / معلم جديد / أكاديمية جديدة) هو الوحيد اللي عليه كلام */
(function () {
  "use strict";
  if (window.__nurNoorHead) return;
  window.__nurNoorHead = true;

  var CSS = [
    /* القديم: حقول الفورم 36px وزراير حفظ/إلغاء تحت بعض بعرض كامل */
    "[role=dialog] input:not([type=file]),[role=dialog] select,[role=dialog] [role=combobox]{height:36px!important;min-height:36px!important;font-size:13.5px}",
    "[role=dialog] .nur-dlgfoot{display:flex!important;flex-direction:column-reverse!important;gap:8px!important;width:100%;background:transparent!important;margin-top:12px!important}",
    "[role=dialog] .nur-dlgfoot>button{width:100%!important;height:36px!important;min-height:36px!important}",
    ".nur-hd{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px!important;padding-bottom:8px!important}",
    ".nur-hd>h1,.nur-hd>h2,.nur-hd>h3,.nur-hd>h4{white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;width:100%!important;margin:0!important;flex:none!important}",
    ".nur-hd-act{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;justify-content:flex-start!important;overflow-x:auto!important;scrollbar-width:none!important;max-width:100%}",
    ".nur-hd-act::-webkit-scrollbar{display:none}",
    ".nur-hd-act>button,.nur-hd-act>div>button{flex:none!important}",
    ".nur-ic2{font-size:0!important;gap:0!important;padding:0!important;min-width:34px!important;width:34px!important;height:34px!important;min-height:34px!important;max-height:34px!important;line-height:0!important}",
    ".nur-ic2 svg{width:17px!important;height:17px!important;margin:0!important}",
    ".nur-add2{font-size:11.5px!important;padding:0 10px!important;height:34px!important;min-height:34px!important;white-space:nowrap!important}",
    ".nur-hd-order{width:100%!important;flex:none!important;margin:0!important}",
    "[data-slot=avatar]{line-height:1!important;font-size:13px!important;padding-bottom:1px;font-weight:700}",
    ".nur-filters{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}",
    /* تاب الحصص: القديم ٣ سيليكتس في صف واحد بدون عناوين — بنرصّهم صف واحد بيتسحب أفقي */
    ".nur-filters.nur-f-row{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:8px!important;overflow:visible!important}",
    ".nur-filters.nur-f-row>div{flex:1 1 150px!important;min-width:150px!important;max-width:calc(50% - 4px)!important}",
    ".nur-filters.nur-f-row label{display:none!important}",
    ".nur-filters.nur-f-row [role=combobox]{height:44px!important;min-height:44px!important;font-size:13px!important;padding:0 12px!important;width:auto!important;white-space:nowrap!important}",
    ".nur-filters>div{min-width:0}",
    ".nur-filters label{font-size:11px!important;line-height:1.1!important;margin-bottom:2px!important;color:#6b6252!important}",
    ".nur-filters [role=combobox]{height:34px!important;min-height:34px!important;font-size:12px!important;padding:0 8px!important;width:100%!important}",
    ".nur-filters [role=combobox] svg{width:14px!important;height:14px!important}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("nur-noor-head-css")) return;
    var s = document.createElement("style");
    s.id = "nur-noor-head-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function txt(el) { return ((el && el.textContent) || "").trim(); }

  /* الأزرار اللي بتتحول أيقونة بس */
  var ICON_ONLY = {
    "لقطة شاشة": "لقطة شاشة",
    "مشاركة اللقطة": "مشاركة اللقطة",
    "مشاركة": "مشاركة",
    "تعديل": "تعديل",
    "حذف": "حذف",
    "مشاركة الحصة": "مشاركة الحصة"
  };

  function iconOnly(b, label) {
    if (!b.querySelector("svg")) return;
    if (!b.classList.contains("nur-ic2")) {
      b.classList.add("nur-ic2");
      b.setAttribute("title", label);
      b.setAttribute("aria-label", label);
    }
  }

  function isHeader(div) {
    if (!div || div.closest(".home-page")) return false;
    /* مش هيدر صفحة: أي حاجة جوّه لعبة أو لوحة/حوار (كانت بتلخبط لوحة نهاية الجولة) */
    if (div.closest(".ng-wrap,.ng-lock,.ng-panel,.ng-card,.ng-result,[role=dialog],.nsf-ov")) return false;
    var kids = div.children, hasTitle = false, hasBtns = false;
    if (!kids.length || kids.length > 3) return false;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (/^H[1-4]$/.test(k.tagName)) hasTitle = true;
      else if (k.querySelector && k.querySelector("button")) hasBtns = true;
    }
    return hasTitle && hasBtns;
  }

  function fixHeaders() {
    var divs = document.querySelectorAll("main div");
    for (var i = 0; i < divs.length; i++) {
      var div = divs[i];
      if (div.classList.contains("nur-hd")) continue;
      if (!isHeader(div)) continue;
      div.classList.add("nur-hd");
      var kids = div.children;
      for (var k = 0; k < kids.length; k++) {
        var kid = kids[k];
        if (/^H[1-4]$/.test(kid.tagName)) continue;
        if (!kid.querySelector || !kid.querySelector("button")) continue;
        kid.classList.add("nur-hd-act");
        var inner = kid.querySelectorAll("div");
        for (var j = 0; j < inner.length; j++) {
          if (inner[j].querySelector("button")) inner[j].classList.add("nur-hd-act");
        }
      }
      /* زر الإضافة أول الصف (يمين في RTL) وبعده الأيقونات */
      var addBtn = null, allBtns = div.querySelectorAll("button");
      for (var q = 0; q < allBtns.length; q++) {
        if (/(جديد|جديدة)$/.test(txt(allBtns[q]))) { addBtn = allBtns[q]; break; }
      }
      if (addBtn && addBtn.parentNode && addBtn.parentNode.firstElementChild !== addBtn) {
        addBtn.parentNode.insertBefore(addBtn, addBtn.parentNode.firstElementChild);
      }
      /* ترتيب الطلاب: سطر لوحده تحت العنوان بعرض الكارت، مش مزنوق جنب زر الإضافة */
      var order = div.querySelector('[role=combobox]');
      if (order && order.parentNode !== div) {
        order.classList.add("nur-hd-order");
        div.insertBefore(order, div.querySelector("h1,h2,h3,h4").nextSibling);
      } else if (order) {
        order.classList.add("nur-hd-order");
      }
      var bs = div.querySelectorAll("button");
      for (var b = 0; b < bs.length; b++) {
        var t = txt(bs[b]);
        if (ICON_ONLY[t]) { iconOnly(bs[b], ICON_ONLY[t]); continue; }
        if (/(جديد|جديدة)$/.test(t) || t === "حصة جديدة") {
          if (!bs[b].classList.contains("nur-add2")) bs[b].classList.add("nur-add2");
        }
      }
    }
  }

  /* الأفاتار: أول حرف من أول اسم حقيقي — بنتخطى الألقاب (الشيخ/الأستاذ/د.) و«ال» التعريف.
     «الشيخ عبد الله» ← ع، «الشيخ مصطفى كامل» ← م، «أحمد محمود سيد» ← أ */
  var TITLES = /^(ال)?(شيخ|شيخة|أستاذ|أستاذة|استاذ|استاذة|دكتور|دكتورة|مهندس|مهندسة|حاج|حاجة|معلم|معلمة|طالب|طالبة|أ|د)$/;
  function initialOf(name) {
    var words = String(name || "").replace(/[\u064B-\u065F\u0670]/g, "").split(/\s+/).filter(Boolean);
    var i = 0;
    while (i < words.length - 1 && TITLES.test(words[i].replace(/[.،,]/g, ""))) i++;
    var w = words[i] || "";
    w = w.replace(/^ال/, "").replace(/^ا/, "أ");
    return w.charAt(0);
  }
  function fixAvatars() {
    var avs = document.querySelectorAll("[data-slot=avatar]");
    for (var i = 0; i < avs.length; i++) {
      var av = avs[i];
      var host = av.parentNode;
      if (!host) continue;
      var name = (host.textContent || "").replace((av.textContent || ""), "").trim();
      if (!name) name = (host.textContent || "").trim();
      var letter = initialOf(name);
      if (!letter) continue;
      if (av.textContent !== letter) av.textContent = letter;
      /* الاسم اللي مأخدش لون من صاحبه بياخد البني المحايد؛ ساعتها دايرة الأفاتار كمان بتتحول لذهبي هادي
         بدل ما تفضل حمرا (اللي بتتقري كإنذار) أو سودا. */
      var nm = host.lastElementChild;
      var nc = nm ? getComputedStyle(nm).color : "";
      if (nc === "rgb(138, 106, 28)" && !av.dataset.nurNeutral) {
        av.dataset.nurNeutral = "1";
        av.style.setProperty("border-color", "#e3c158", "important");
        av.style.setProperty("background-color", "#f7f0d6", "important");
        av.style.setProperty("color", "#8a6a1c", "important");
      }
    }
  }

  /* صف الفلاتر (أكاديمية/معلم/طالب/حضور/فترة) اتنين جنب بعض */
  function fixFilters() {
    var grids = document.querySelectorAll("main .grid");
    for (var i = 0; i < grids.length; i++) {
      var g = grids[i];
      if (g.classList.contains("nur-filters")) continue;
      if (g.closest("[role=dialog]")) continue;
      if (g.querySelectorAll("[role=combobox]").length < 3) continue;
      g.classList.add("nur-filters");
    }
  }

  /* كارت الحصص (فيه زر «تقارير الحصص»): صف فلاتر واحد زي القديم.
     منفصلة عن fixFilters لأن الكلاس بيتحط قبل ما الزر يرسم، فالجارد بتاعها كان بيمنع. */
  function fixLessonFilterRow() {
    var grids = document.querySelectorAll(".nur-filters:not(.nur-f-row)");
    for (var i = 0; i < grids.length; i++) {
      var g = grids[i];
      var card = g.parentElement ? g.parentElement.parentElement : null;
      if (!card) continue;
      var bs = card.querySelectorAll("button");
      for (var bi = 0; bi < bs.length; bi++) {
        if (txt(bs[bi]) === "تقارير الحصص") { g.classList.add("nur-f-row"); break; }
      }
    }
  }

  function fixDialogFoot() {
    var fs = document.querySelectorAll("[role=dialog] div.flex.justify-end");
    for (var i = 0; i < fs.length; i++) fs[i].classList.add("nur-dlgfoot");
  }

  function run() { injectCss(); fixHeaders(); fixAvatars(); fixFilters(); fixLessonFilterRow(); fixDialogFoot(); }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(run, 80); }

  function start() {
    run();
    setTimeout(run, 700);
    setTimeout(run, 1700);
    var root = document.getElementById("root");
    if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
