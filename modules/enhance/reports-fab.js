/* reports-fab.js — زرار «التقارير» العايم فوق يمين زي القديم (الطلاب · الحصص · الأسعار)
   + تصغير صف جدول «أسعار الحصص» لـ48px زي القديم. */
(function () {
  "use strict";
  if (window.__nurReportsFab) return;
  window.__nurReportsFab = true;

  var CSS = [
    "@media(max-width:700px){",
    ".nur-fab-rep{position:fixed;top:auto;bottom:82px;right:12px;z-index:60;display:none;align-items:center;justify-content:center;gap:5px;width:88px!important;height:35px!important;min-height:35px!important;max-height:35px!important;padding:0 8px;",
    "border:0;border-radius:999px;background:linear-gradient(135deg,#e8c968,#c9a13c);color:#3a2f16;font-size:12px;font-weight:800;line-height:1;",
    "box-shadow:0 4px 12px rgba(201,161,60,.32);cursor:pointer}",
    ".nur-fab-rep.on{display:inline-flex}",
    ".nur-fab-rep svg{width:14px;height:14px;flex:0 0 auto}",
    "table.nur-price-tbl td{height:48px!important;padding:0 8px!important;vertical-align:middle!important}",
    "table.nur-price-tbl tbody tr{height:48px!important}",
    "}"
  ].join("");

  function css() {
    if (document.getElementById("nur-fab-css")) return;
    var s = document.createElement("style");
    s.id = "nur-fab-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* التاب النشط بدل innerText على الصفحة كلها: innerText بيفرض layout على شجرة كاملة
     (كان أغلى بند في البروفايل مع ٣٢٧ صف). */
  function screens() {
    var act = document.querySelector('.route-content [role=tab][aria-selected="true"]');
    var t = act ? (act.textContent || "").trim() : "";
    if (!t) {
      var rc = document.querySelector(".route-content") || document.body;
      t = (rc.textContent || "").slice(0, 600);
    }
    return {
      prices: t.indexOf("أسعار الحصص") > -1,
      show: /الطلاب|الحصص|أسعار الحصص/.test(t)
    };
  }

  function run() {
    css();
    var s = screens();
    var btn = document.querySelector(".nur-fab-rep");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nur-fab-rep";
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 20V12"/><path d="M12 20V6"/><path d="M19 20v-4"/></svg><span>التقارير</span>';
      btn.onclick = function () {
        var bs = [].slice.call(document.querySelectorAll('button,[role=tab],a'));
        for (var i = 0; i < bs.length; i++) {
          if ((bs[i].textContent || "").trim() === "التقارير") { bs[i].click(); return; }
        }
      };
      document.body.appendChild(btn);
    }
    if (s.show) btn.classList.add("on"); else btn.classList.remove("on");
    // مكان الزرار تحت شريط التابات + مساحة فوق المحتوى عشان العنوان ميتغطاش
    var rc = document.querySelector(".route-content");
    /* المسح الثقيل (كل عناصر الصفحة + getBoundingClientRect/getComputedStyle) بيتعمل بس لما الصفحة تتغيّر فعلاً —
       كان بيشتغل كل ٢٥٠ms–١٨٠٠ms ويحتل أعلى بند في البروفايل. */
    /* من غير عدد العناصر: العدّاد كان بيتغيّر مع كل رسمة فالمسح التقيل كان بيعيد نفسه
       عشرات المرات في التحميل الواحد. */
    var sig = location.hash + "|" + innerWidth + "x" + innerHeight + "|" + (btn.className || "");
    if (sig === window.__nurFabSig) return;
    window.__nurFabSig = sig;
    var strip = rc && rc.querySelector(".nur-tabs-sticky");
    if (btn.classList.contains("on") && !strip) {
      btn.style.setProperty("bottom", "auto", "important");
      btn.style.setProperty("top", "8px", "important");
      btn.style.setProperty("right", "12px", "important");
    }
    if (strip && btn.classList.contains("on")) {
      /* الزرار فوق يمين تحت شريط التابات زي القديم */
      btn.style.setProperty("bottom", "auto", "important");
      btn.style.setProperty("top", Math.round(strip.getBoundingClientRect().bottom + 8) + "px", "important");
      btn.style.setProperty("right", "12px", "important");
      /* أي نص واقف تحت الزرار ننزّله لتحت. بدل ما نلف على كل عناصر الصفحة
         (querySelectorAll("*") + rect لكل واحد = أغلى جزء في الموديول)،
         بنسأل elementFromPoint عن اللي تحت الزرار بالظبط. */
      var fr = btn.getBoundingClientRect();
      var probes = [
        [Math.round(fr.left + fr.width / 2), Math.round(fr.bottom - 4)],
        [Math.round(fr.left + fr.width / 2), Math.round(fr.top + 4)]
      ];
      for (var pi = 0; pi < probes.length; pi++) {
        var under = document.elementFromPoint(probes[pi][0], probes[pi][1]);
        if (!under || under === btn || btn.contains(under)) continue;
        var host = under;
        for (var up = 0; up < 4 && host && host !== document.body; up++) {
          if (host.children.length <= 2) {
            var tx2 = (host.textContent || "").trim();
            if (tx2 && tx2.length <= 60) {
              var r2 = host.getBoundingClientRect();
              var need = Math.round(fr.bottom - r2.top) + 10;
              if (need > 0) {
                var prev = parseFloat(host.style.marginTop) || 0;
                host.style.setProperty("margin-top", (prev + need) + "px", "important");
              }
              break;
            }
          }
          host = host.parentElement;
        }
      }
    }
    // شريحة «نسبة الحضور»: لون القديم #F3EBCF بدل #F0E5C0
    // بنختار الشريحة بالنص الأول، وبعدين نسأل getComputedStyle عليها لوحدها —
    // قبل كده كان getComputedStyle على كل عنصر في الصفحة.
    var chips = document.querySelectorAll(".route-content span");
    for (var k = 0; k < chips.length; k++) {
      var el = chips[k];
      if (el.children.length) continue;
      if ((el.textContent || "").indexOf("نسبة الحضور") !== 0) continue;
      if (getComputedStyle(el).backgroundColor === "rgb(240, 229, 192)") el.style.setProperty("background-color", "#F3EBCF", "important");
    }

    /* الكلاس ده لجدول أسعار الحصص بس — مش لأول جدول في الصفحة */
    if (s.prices) {
      var tbs = document.querySelectorAll(".route-content table");
      for (var ti = 0; ti < tbs.length; ti++) {
        var ths = tbs[ti].querySelectorAll("thead th");
        if (ths.length !== 6) continue;
        if ((ths[0].textContent || "").trim() !== "الدولة") continue;
        tbs[ti].classList.add("nur-price-tbl");
      }
    }
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
