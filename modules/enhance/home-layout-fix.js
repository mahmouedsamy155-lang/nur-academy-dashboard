/* home-layout-fix.js — بيتحمّل آخر حاجة، فبيلغي أي قاعدة سابقة:
   ١) قايمة كروت الموبايل تختفي من ٧٦٨ وفوق (القديم جدول واحد على الديسكتوب).
   ٢) الديسكتوب: عرض جدول الطلاب زي القديم (min-width ١٠١٥ و width ١٠٠٪).
   ٣) الموبايل: هيدر سطر واحد، عمود الاسم ثابت أثناء السحب، الأعمدة الأساسية بس
      وزرار «كل الأعمدة» بيفتح الباقي — وممنوع أي عمود يتقطع في نص كلمة. */
(function () {
  "use strict";
  if (window.__nurHomeLayoutFix) return;
  window.__nurHomeLayoutFix = true;

  var CSS = [
    "@media(min-width:768px){",
    ".nur-hs-list{display:none!important}",
    ".nsc-list{display:none!important}",
    ".nur-hs-table{width:100%!important;min-width:1015px!important;max-width:none!important}",
    ".nur-hs-table th,.nur-hs-table td{white-space:normal!important;overflow:visible!important;text-overflow:clip!important}",
    "#nur-students table{width:100%!important;min-width:1015px!important;max-width:none!important}",
    "}",

    /* ===== موبايل ===== */
    "@media(max-width:767px){",
    /* الجدول بعرض محتواه الطبيعي: الأعمدة مش بتتزنق والهيدر في سطر واحد */
    ".st-scroll table,.tt-scroll table{width:max-content!important;min-width:0!important;max-width:none!important;table-layout:auto!important}",
    ".st-scroll th,.st-scroll td,.tt-scroll th,.tt-scroll td{white-space:nowrap!important;min-width:0!important;max-width:none!important;overflow:visible!important;text-overflow:clip!important}",
    ".st-scroll th,.tt-scroll th{height:auto!important;padding-top:11px!important;padding-bottom:11px!important;vertical-align:middle!important;line-height:1.25}",
    ".st-scroll th,.st-scroll td{padding-left:4px!important;padding-right:4px!important;font-size:11px!important}",
    ".st-scroll th:nth-child(1),.st-scroll td:nth-child(1){max-width:116px!important;overflow:hidden!important;text-overflow:ellipsis}",
    ".st-scroll th:nth-child(2),.st-scroll td:nth-child(2){max-width:118px!important;overflow:hidden!important;text-overflow:ellipsis}",
    ".st-scroll td,.tt-scroll td{padding-top:9px!important;padding-bottom:9px!important}",
    /* العمود الأول ثابت أثناء السحب الأفقي */
    ".st-scroll th:first-child,.st-scroll td:first-child,.tt-scroll th:first-child,.tt-scroll td:first-child{position:sticky!important;right:0!important;z-index:2;background:#fffdf7!important;box-shadow:-1px 0 0 #eee3ca}",
    ".st-scroll thead th,.tt-scroll thead th{background:#fdfbf5!important}",
    ".nur-corecols.st-scroll th.nur-hid,.nur-corecols.st-scroll td.nur-hid{display:none!important}",
    ".nur-corecols.st-scroll table{width:100%!important;min-width:0!important;table-layout:fixed!important}",
    ".nur-corecols.st-scroll th,.nur-corecols.st-scroll td{overflow:hidden!important;text-overflow:ellipsis!important}",
    ".nur-corecols.st-scroll th,.nur-corecols.st-scroll td{padding-left:3px!important;padding-right:3px!important;font-size:10.5px!important}",
    ".tt-scroll table{width:100%!important;min-width:0!important;table-layout:fixed!important}",
    ".tt-scroll th,.tt-scroll td{overflow:hidden!important;text-overflow:ellipsis!important}",
    ".tt-scroll th,.tt-scroll td{padding-left:3px!important;padding-right:3px!important;font-size:10.5px!important}",
    ".nur-cols-btn{display:inline-flex;align-items:center;gap:6px;margin:0 0 8px;padding:6px 12px;font:inherit;font-size:12px;border:1px solid #e2d7bd;border-radius:10px;background:#fff;color:#2b2419;cursor:pointer}",
    "}"
  ].join("");

  function add() {
    if (document.getElementById("nur-home-layout")) return;
    var s = document.createElement("style");
    s.id = "nur-home-layout"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function targets() {
    var list = [].slice.call(document.querySelectorAll(".nur-hs-table, #nur-students table"));
    var all = document.querySelectorAll(".route-content table");
    for (var i = 0; i < all.length; i++) {
      var th = all[i].querySelector("thead th");
      if (th && /اسم الطالب/.test(th.textContent || "") && list.indexOf(all[i]) < 0) list.push(all[i]);
    }
    return list;
  }

  function isDesktop() { return window.innerWidth >= 768; }

  /* الديسكتوب: نفس سلوك القديم (١٠١٥ عرض + لف الهيدر). الموبايل: بنشيل أي inline
     style فرضته نسخة قديمة، عشان الـCSS بتاع الموبايل يشتغل صح. */
  function widths() {
    var desk = isDesktop();
    var t = targets();
    for (var i = 0; i < t.length; i++) {
      var el = t[i];
      if (desk) {
        el.style.setProperty("width", "100%", "important");
        el.style.setProperty("min-width", "1015px", "important");
        el.style.setProperty("max-width", "none", "important");
        el.style.removeProperty("table-layout");
        var cells = el.querySelectorAll("th,td");
        for (var j = 0; j < cells.length; j++) {
          cells[j].style.setProperty("white-space", "normal", "important");
          cells[j].style.setProperty("overflow", "visible", "important");
          cells[j].style.setProperty("text-overflow", "clip", "important");
          cells[j].style.setProperty("min-width", "0", "important");
          cells[j].style.setProperty("max-width", "none", "important");
        }
      } else {
        el.style.setProperty("width", "max-content", "important");
        el.style.setProperty("min-width", "0", "important");
        el.style.setProperty("max-width", "none", "important");
        el.style.removeProperty("table-layout");
        var c2 = el.querySelectorAll("th,td");
        for (var k = 0; k < c2.length; k++) {
          c2[k].style.removeProperty("white-space");
          c2[k].style.removeProperty("overflow");
          c2[k].style.removeProperty("text-overflow");
          c2[k].style.removeProperty("min-width");
          c2[k].style.removeProperty("max-width");
        }
      }
    }
  }

  /* جدول الطلاب في البندل: الهيدر فيه ١٣ خلية والجسم ١٤ (عمود «الحالة» بلا هيدر)،
     فكل الهيدرات بعد العمود الناقص بتزيح عمود كامل عن جسمه. بنكمّل الخلية الناقصة. */
  function fixHeaderGap() {
    var sc = document.querySelector(".st-scroll");
    if (!sc) return;
    var t = sc.querySelector("table");
    if (!t) return;
    var headRow = t.querySelector("thead tr");
    if (!headRow) return;
    var maxCells = 0, rows = t.querySelectorAll("tbody tr");
    for (var i = 0; i < rows.length; i++) { if (rows[i].children.length > maxCells) maxCells = rows[i].children.length; }
    /* خلية «الحالة» في جسم الجدول مالهاش هيدر — بنكمّلها عشان الهيدر يطابق الجسم */
    if (maxCells <= headRow.children.length + 1 && maxCells > headRow.children.length) { /* gap 1 */ }
    var gap = Math.max(0, maxCells - headRow.children.length);
    if (gap <= 0) return;
    if (headRow.querySelector("[data-nur-gap]")) return;
    for (var g = 0; g < gap; g++) {
      var th = document.createElement("th");
      th.setAttribute("data-nur-gap", "1");
      th.textContent = "الحالة";
      th.style.setProperty("white-space", "nowrap", "important");
      var last = headRow.children[headRow.children.length - 1];
      headRow.insertBefore(th, last || null);
    }
  }

  /* إخفاء الأعمدة غير الأساسية على الموبايل — بالمحتوى مش بالـnth-child،
     عشان أي موديول تاني بيحط display:table-cell!important ميكسرش الإخفاء. */
  var CORE_STUD = ["اسم الطالب", "رقم هاتف الطالب", "اسم الوالد", "الحالة"];
  var CORE_TEACH = ["الاسم", "الهاتف", "الأكاديمية", "الحالة"];

  function markTable(wrap, keep, on) {
    var t = wrap.querySelector("table");
    if (!t) return;
    var heads = [].slice.call(t.querySelectorAll("thead th"));
    if (!heads.length) return;
    var hideIdx = [];
    heads.forEach(function (h, i) {
      var txt = (h.textContent || "").trim();
      if (!txt) return;                    /* عمود من غير هيدر (زي «الحالة») بيفضل ظاهر */
      if (!keep.some(function (k) { return txt === k; })) hideIdx.push(i);
    });
    var rows = [].slice.call(t.querySelectorAll("tr"));
    rows.forEach(function (tr) {
      var cells = [].slice.call(tr.children);
      hideIdx.forEach(function (i) {
        var c = cells[i];
        if (!c) return;
        if (on) { c.style.setProperty("display", "none", "important"); c.classList.add("nur-hid"); }
        else { c.style.removeProperty("display"); c.classList.remove("nur-hid"); }
      });
    });
  }

  function colsBtn() {
    if (isDesktop()) {
      document.querySelectorAll(".nur-hid").forEach(function (c) { c.classList.remove("nur-hid"); c.style.removeProperty("display"); });
      return;
    }
    var sc = document.querySelector(".st-scroll");
    var tw = document.querySelector(".tt-scroll");
    if (!tw) {
      var allT = document.querySelectorAll(".route-content table");
      for (var q = 0; q < allT.length; q++) {
        if (/خصم الأكاديمية/.test(allT[q].textContent || "") && allT[q].offsetParent) { tw = allT[q].parentElement; break; }
      }
    }
    if (sc) {
      if (window.__nurCoreOn === undefined) window.__nurCoreOn = true;
      if (window.__nurCoreOn) sc.classList.add("nur-corecols"); else sc.classList.remove("nur-corecols");
      markTable(sc, CORE_STUD, !!window.__nurCoreOn);
    }
    if (tw) markTable(tw, CORE_TEACH, true);
    if (!sc || !sc.parentElement || document.getElementById("nur-cols-btn")) return;
    var b = document.createElement("button");
    b.id = "nur-cols-btn"; b.type = "button"; b.className = "nur-cols-btn";
    b.textContent = "كل الأعمدة";
    b.textContent = window.__nurCoreOn ? "كل الأعمدة" : "الأعمدة الأساسية";
    b.onclick = function () {
      window.__nurCoreOn = !window.__nurCoreOn;
      var on = window.__nurCoreOn;
      if (on) sc.classList.add("nur-corecols"); else sc.classList.remove("nur-corecols");
      markTable(sc, CORE_STUD, on);
      b.textContent = on ? "كل الأعمدة" : "الأعمدة الأساسية";
    };
    sc.parentElement.insertBefore(b, sc);
  }

  /* جداول المعلمين/الاشتراكات: على الموبايل بنشيل أي inline white-space ونفرض سطر واحد */
  function nowrapAll() {
    var mob = !isDesktop();
    var wraps = document.querySelectorAll(".tt-scroll, .st-scroll, .route-content table");
    for (var w = 0; w < wraps.length; w++) {
      var tbl = wraps[w].tagName === "TABLE" ? wraps[w] : wraps[w].querySelector("table");
      if (mob && tbl && !wraps[w].classList.contains("st-scroll")) {
        tbl.style.setProperty("width", "100%", "important");
        tbl.style.setProperty("min-width", "0", "important");
        tbl.style.setProperty("max-width", "none", "important");
        tbl.style.setProperty("table-layout", "fixed", "important");
      }
      var cells = wraps[w].querySelectorAll("th,td");
      for (var i = 0; i < cells.length; i++) {
        if (mob) {
          cells[i].style.setProperty("white-space", "nowrap", "important");
          cells[i].style.setProperty("min-width", "0", "important");
          cells[i].style.setProperty("max-width", "none", "important");
        }
      }
    }
  }

  function all() { add(); try { fixHeaderGap(); widths(); nowrapAll(); colsBtn(); } catch (e) { } }
  all();
  setInterval(all, 300);
  window.addEventListener("resize", all);
})();
