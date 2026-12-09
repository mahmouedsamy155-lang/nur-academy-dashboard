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

  function screens() {
    var t = (document.querySelector(".route-content") || document.body).innerText || "";
    return {
      prices: /أسعار الحصص/.test(t),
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
    var sig = location.hash + "|" + innerWidth + "x" + innerHeight + "|" + (rc ? rc.getElementsByTagName("*").length : 0) + "|" + (btn.className || "");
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
      /* وأي نص واقف تحت الزرار ننزّل نصه لتحت (padding على العنصر نفسه) */
      for (var it = 0; it < 3; it++) {
        var fr = btn.getBoundingClientRect();
        var moved = false;
        var cand = document.querySelectorAll(".route-content *");
        for (var ci = 0; ci < cand.length; ci++) {
          var el2 = cand[ci];
          if (el2 === btn || btn.contains(el2) || el2.contains(btn)) continue;
          if (el2.children.length > 2) continue;
          var tx = (el2.textContent || "").trim();
          if (!tx || tx.length > 60) continue;
          var r2 = el2.getBoundingClientRect();
          if (!r2.width || !r2.height || r2.height > 60) continue;
          if (r2.right < fr.left || r2.left > fr.right || r2.bottom < fr.top || r2.top > fr.bottom) continue;
          var need = Math.round(fr.bottom - r2.top) + 10;
          if (need <= 0) continue;
          var prev = parseFloat(el2.style.marginTop) || 0;
          el2.style.setProperty("margin-top", (prev + need) + "px", "important");
          moved = true;
        }
        if (!moved) break;
      }
    }
    // شريحة «نسبة الحضور»: لون القديم #F3EBCF بدل #F0E5C0
    var all = document.querySelectorAll(".route-content *");
    for (var k = 0; k < all.length; k++) {
      var el = all[k];
      if (el.children.length > 1) continue;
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
