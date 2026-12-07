/* reports-fab.js — زرار «التقارير» العايم فوق يمين زي القديم (الطلاب · الحصص · الأسعار)
   + تصغير صف جدول «أسعار الحصص» لـ48px زي القديم. */
(function () {
  "use strict";
  if (window.__nurReportsFab) return;
  window.__nurReportsFab = true;

  var CSS = [
    "@media(max-width:700px){",
    ".nur-fab-rep{position:fixed;top:8px;right:10px;z-index:60;display:none;align-items:center;justify-content:center;gap:5px;width:88px!important;height:35px!important;min-height:35px!important;max-height:35px!important;padding:0 8px;",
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
    var strip = rc && rc.querySelector(".nur-tabs-sticky");
    if (strip && btn.classList.contains("on")) {
      var top = Math.round(strip.getBoundingClientRect().bottom + 8);
      btn.style.setProperty("top", top + "px", "important");
      var sib = strip.nextElementSibling;
      if (sib) sib.style.setProperty("margin-top", "62px", "important");
    }
    // لو الزرار واقف فوق أي نص، ننزّل الحاوية اللي فيها النص
    var fr = btn.getBoundingClientRect();
    var probes = [[fr.left + fr.width / 2, fr.bottom + 3], [fr.left + 6, fr.bottom + 3], [fr.right - 6, fr.bottom + 3]];
    for (var pi = 0; pi < probes.length; pi++) {
      var stack = document.elementsFromPoint(probes[pi][0], probes[pi][1]) || [];
      for (var si = 0; si < stack.length; si++) {
        var el3 = stack[si];
        if (!el3 || el3 === btn || el3.contains(btn)) continue;
        var txt = (el3.textContent || "").trim();
        if (!txt || el3.children.length > 3) continue;
        if (el3.getAttribute("data-fabpad")) break;
        el3.setAttribute("data-fabpad", "1");
        var pad2 = Math.round(fr.bottom - el3.getBoundingClientRect().top) + 10;
        if (pad2 > 0) el3.style.setProperty("padding-top", pad2 + "px", "important");
        break;
      }
    }

    // شرائح العدادات: القديم 17px / fs10 بدل 22px / fs12
    var chips = document.querySelectorAll(".route-content *");
    for (var ci = 0; ci < chips.length; ci++) {
      var el2 = chips[ci];
      if (el2.children.length > 0) continue;
      var cs2 = getComputedStyle(el2);
      if (parseFloat(cs2.fontSize) !== 12 || cs2.lineHeight !== "16px") continue;
      var hh = Math.round(el2.getBoundingClientRect().height);
      if (hh < 18 || hh > 24) continue;
      el2.style.setProperty("font-size", "10px", "important");
      el2.style.setProperty("line-height", "15px", "important");
      el2.style.setProperty("padding", "1px 8px", "important");
      el2.style.setProperty("height", "17px", "important");
      el2.style.setProperty("min-height", "17px", "important");
      el2.style.setProperty("max-height", "17px", "important");
      el2.style.setProperty("display", "inline-flex", "important");
      el2.style.setProperty("align-items", "center", "important");
      el2.style.setProperty("background-color", "#F3EBCF", "important");
    }

    // شريحة «نسبة الحضور»: لون القديم #F3EBCF بدل #F0E5C0
    var all = document.querySelectorAll(".route-content *");
    for (var k = 0; k < all.length; k++) {
      var el = all[k];
      if (el.children.length > 1) continue;
      if (getComputedStyle(el).backgroundColor === "rgb(240, 229, 192)") el.style.setProperty("background-color", "#F3EBCF", "important");
    }

    var t = document.querySelector(".route-content table");
    if (t && s.prices) t.classList.add("nur-price-tbl");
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
