/* sal-filters.js — القديم بيعرض فلاتر «الشهر · من · إلى» و«جميع الأكاديميات/المعلمين/الطلاب/كل حالات السداد»
   مفتوحة على الصفحة. عندنا نفس الفلاتر موجودة جوه <details> مقفول («تصفية متقدمة»)،
   فبنفتحه عشان كل الفلاتر تبان زي القديم — من غير ما نبني فلتر جديد. */
(function () {
  "use strict";
  if (window.__nurSalFilters) return;
  window.__nurSalFilters = true;

  function onSalaries() {
    return (location.hash || "").indexOf("#/salaries") === 0;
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
      /* فلاتر متقدمة مضغوطة في عمودين */
      ".nur-salf-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}",
      ".nur-salf-grid label{font-size:11px!important}",
      ".nur-salf-grid select,.nur-salf-grid input{height:34px!important;font-size:12.5px!important}"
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
    if (tabs) tabs.style.order = 1;
    if (bottom) bottom.style.order = 2;
    if (filters) filters.style.order = 3;
    if (kpis) kpis.style.order = 4;
    if (mid) mid.style.order = 5;
    if (table) table.style.order = 6;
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

  function compactFilters(rc) {
    var ds = rc.querySelectorAll("details");
    for (var i = 0; i < ds.length; i++) {
      var g = ds[i].querySelector(".grid");
      if (g && !g.classList.contains("nur-salf-grid")) g.classList.add("nur-salf-grid");
    }
  }

  /* أكاديمية نور الدين تتحدد افتراضيًا في نافذة الدورة زي القديم */
  function prefillAcademy() {
    var d = document.querySelector("div[role='dialog']");
    if (!d) return;
    var sels = d.querySelectorAll("select");
    for (var i = 0; i < sels.length; i++) {
      var sel = sels[i];
      var lab = sel.closest("div");
      var name = ((lab && lab.innerText) || "").trim();
      if (name.indexOf("الأكاديمية") === -1) continue;
      if (sel.value) return;
      for (var o = 0; o < sel.options.length; o++) {
        var t = (sel.options[o].textContent || "").trim();
        if (/نور الدين/.test(t)) {
          sel.value = sel.options[o].value;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return;
        }
      }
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
    compactFilters(rc);
    prefillAcademy();
  }

  setInterval(run, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 500); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
