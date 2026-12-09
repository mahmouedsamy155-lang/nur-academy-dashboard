/* sal-filters.js — القديم بيعرض فلاتر «الشهر · من · إلى» و«جميع الأكاديميات/المعلمين/الطلاب/كل حالات السداد»
   مفتوحة على الصفحة. عندنا نفس الفلاتر موجودة جوه <details> مقفول («تصفية متقدمة»)،
   فبنفتحه عشان كل الفلاتر تبان زي القديم — من غير ما نبني فلتر جديد. */
(function () {
  "use strict";
  if (window.__nurSalFilters) return;
  window.__nurSalFilters = true;

  function onSalaries() {
    return (location.hash || "").indexOf("salaries") > -1;
  }

  /* ترتيب الصفحة زي القديم: التابات → أزرار «تحديد آخر حصة/طباعة/تحديث…» → الفلاتر
     → كروت الإحصائيات → «اختر المعلم» + «السجلات الموقوفة» → الجدول.
     بنعمل ده بـ flex order على الحاوية نفسها — من غير ما نحرّك أي عنصر React. */
  function css() {
    if (document.getElementById("nur-salf-css")) return;
    var st = document.createElement("style"); st.id = "nur-salf-css";
    st.textContent = [
      ".route-content input[type='date']{direction:ltr;text-align:right;font-family:inherit;font-size:13px}",
      /* النافذة فوق الهيدر والتابات والشريط السفلي */
      "div[role='dialog'],div[role='dialog'] *{z-index:auto}",
      ".nur-dlg-overlay{position:fixed!important;inset:0!important;z-index:2147483000!important}",
      /* القديم ماعندهوش «تصفية متقدمة» — الفلاتر الأربعة ظاهرة دايمًا في شبكة عمودين */
      ".route-content details>summary{display:none!important}",
      ".route-content details{border:0!important;background:transparent!important;padding:0!important;margin:0!important}",
      ".nur-salx-new{position:static!important;display:inline-flex!important;align-items:center!important;margin:8px 0 0!important;order:0!important}",
      ".nur-salf-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;width:100%!important}",
      ".nur-salf-grid label{font-size:11px!important}",
      ".nur-salf-grid select,.nur-salf-grid input,.nur-salf-grid button{height:36px!important;font-size:12.5px!important}"
    ].join("");
    document.head.appendChild(st);
  }

  function order(wrap) {
    if (!wrap) return;
    if (wrap.style.display !== "flex") {
      wrap.style.display = "flex";
      wrap.style.flexDirection = "column";
      wrap.style.width = "100%";
    }
    var kids = wrap.children, tabs = null, kpis = null, filters = null, mid = null, table = null, bottom = null;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i], t = (k.innerText || "");
      if (/رواتب المعلمين/.test(t) && /أرباح الحصص/.test(t) && k.querySelector("button")) tabs = k;
      else if (/إجمالي اشتراكات الطلاب/.test(t)) kpis = k;
      else if (k.querySelector("details")) filters = k;
      else if (/تصفية متقدمة|الشهر/.test(t) && k.querySelector("select")) filters = k;
      else if (/اختر المعلم لعرض طلابه/.test(t)) mid = k;
      else if (k.querySelector("table")) table = k;
      else if (/تحديد آخر حصة وصل إليها الطالب/.test(t)) bottom = k;
    }
    if (tabs) window.__nurSetOrder(tabs, 1);
    if (bottom) window.__nurSetOrder(bottom, 2);
    if (filters) window.__nurSetOrder(filters, 3);
    if (kpis) window.__nurSetOrder(kpis, 4);
    if (mid) window.__nurSetOrder(mid, 5);
    if (table) window.__nurSetOrder(table, 6);
  }

  /* عنوان نافذة «دورة اشتراك جديدة» في القديم «دورة اشتراك الطالب» */
  function retitleDialog() {
    var d = document.querySelector('[role="dialog"]');
    if (!d) return;
    var hs = d.querySelectorAll("h1,h2,h3");
    for (var i = 0; i < hs.length; i++) {
      var t = (hs[i].textContent || "").trim();
      if (t === "تسجيل دفع الاشتراك") { hs[i].textContent = "دورة اشتراك الطالب"; return; }
    }
  }

  function markOverlay() {
    var d = document.querySelector("div[role='dialog']");
    if (!d) return;
    var ov = d.parentElement;
    if (ov && ov !== document.body && !ov.classList.contains("nur-dlg-overlay")) ov.classList.add("nur-dlg-overlay");
  }

  /* شبكة عمودين حوالين الأربعة — بنلاقي الحاوية اللي جوّاها أكتر عناصر فيها select/input */
  function compactFilters(rc) {
    var ds = rc.querySelectorAll("details");
    for (var i = 0; i < ds.length; i++) {
      var best = null, bestN = 0;
      var all = ds[i].querySelectorAll("div");
      for (var j = 0; j < all.length; j++) {
        var el = all[j], n = 0;
        for (var c = 0; c < el.children.length; c++) {
          if (el.children[c].querySelector("select,input,button[role='combobox']")) n++;
        }
        if (n > bestN) { bestN = n; best = el; }
      }
      if (best && bestN >= 2) {
        best.classList.add("nur-salf-grid");
        best.style.setProperty("display", "grid", "important");
        best.style.setProperty("grid-template-columns", "repeat(2,minmax(0,1fr))", "important");
        best.style.setProperty("gap", "8px", "important");
      }
    }
  }

  /* أكاديمية نور الدين تتحدد افتراضيًا في نافذة الدورة زي القديم */
  /* تصحيحات نافذة «دورة اشتراك الطالب» زي القديم:
     placeholder «اختر...» · نوع الاشتراك يبدأ «باقة» · بداية الدورة بتاريخ النهارده ·
     الزرار «تأكيد بيانات الدورة». */
  var dlgDone = null;
  function fixDialog() {
    var d = document.querySelector("div[role='dialog']");
    if (!d) { dlgDone = null; return; }
    if (dlgDone === d) return;
    dlgDone = d;

    /* ١) placeholder */
    var cbs = d.querySelectorAll("button[role='combobox']");
    for (var i = 0; i < cbs.length; i++) {
      var t = (cbs[i].textContent || "").trim();
      if (t === "—" || t === "-" || t === "اختر الطالب") cbs[i].textContent = "اختر...";
    }

    /* ٢) نوع الاشتراك يبدأ «باقة» */
    var sub = null;
    for (var k = 0; k < cbs.length; k++) if (/شهري/.test(cbs[k].textContent || "")) sub = cbs[k];
    if (sub) {
      sub.click();
      setTimeout(function () {
        var opts = document.querySelectorAll("[role='option']");
        for (var o = 0; o < opts.length; o++) {
          if (/باقة/.test(opts[o].textContent || "")) { opts[o].click(); return; }
        }
      }, 260);
    }

    /* ٣) بداية الدورة = تاريخ النهارده */
    var labs = d.querySelectorAll("label");
    for (var L = 0; L < labs.length; L++) {
      if (!/بداية الدورة/.test(labs[L].textContent || "")) continue;
      var box = labs[L].parentElement;
      var inp = box && box.querySelector("input[type='date']");
      if (!inp || inp.value) break;
      var now = new Date();
      var iso = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
      var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, iso);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      break;
    }

    /* ٤) زرار الحفظ باسم القديم */
    var btns = d.querySelectorAll("button");
    for (var x = 0; x < btns.length; x++) {
      if ((btns[x].textContent || "").trim() === "حفظ") { btns[x].textContent = "تأكيد بيانات الدورة"; break; }
    }
  }

  /* «الأكاديمية» عندنا dropdown مخصص (button[role=combobox]) — مش بنفتحه برمجيًا:
     الضغط البرمجي بيفتح ويقفل القائمة وبيتعارض مع ضغطة المستخدم. بنسيب الاختيار ليه. */

  /* كروت الإحصاء ٣ في الصف × ٢ زي القديم + «المحصل» من غير شدّة زي القديم */
  function kpiGrid(rc) {
    var w = rc.children[0];
    if (!w) return;
    for (var i = 0; i < w.children.length; i++) {
      var k = w.children[i];
      var t = k.innerText || "";
      if (t.indexOf("إجمالي اشتراكات الطلاب") === -1 || !k.children.length) continue;
      if (k.children.length < 6) continue;
      if (getComputedStyle(k).display !== "grid") continue;
      k.style.setProperty("display", "grid", "important");
      k.style.setProperty("grid-template-columns", "repeat(3,minmax(0,1fr))", "important");
      k.style.setProperty("gap", "6px", "important");
      var labels = k.querySelectorAll("*");
      for (var j = 0; j < labels.length; j++) {
        if (labels[j].children.length) continue;
        var tx = (labels[j].textContent || "").trim();
        if (tx === "المحصّل من الطلاب") labels[j].textContent = "المحصل من الطلاب";
      }
      return;
    }
  }

  function run() {
    if (!onSalaries()) return;
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    css();
    var ds = rc.querySelectorAll("details");
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].hasAttribute("open")) continue;
      /* بس التفاصيل اللي فيها فلاتر (من/إلى) */
      if (!ds[i].querySelector("input[type='date']")) continue;
      ds[i].setAttribute("open", "");
    }
    order(rc.children[0]);
    retitleDialog();
    markOverlay();
    fixDialog();
    kpiGrid(rc);
    compactFilters(rc);
  }

  setInterval(run, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 500); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
