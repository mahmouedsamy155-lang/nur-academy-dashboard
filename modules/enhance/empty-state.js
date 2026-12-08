/* empty-state.js — حالة فاضية واحدة: لو الجدول مفيهوش صفوف بيانات، الجدول يختفي
   (كان بيظهر هيدر معلّق + رسالة «لا توجد بيانات بعد» مرتين).
   وكمان شريط التابات بيدخل الشاشة بنضافة (تدرّج خفيف على الطرفين). */
(function () {
  "use strict";
  if (window.__nurEmptyState) return;
  window.__nurEmptyState = true;

  function css() {
    if (document.getElementById("nur-empty-css")) return;
    var st = document.createElement("style");
    st.id = "nur-empty-css";
    st.textContent = [
      ".route-content table[data-nur-empty='1']{display:none !important}",
      ".route-content table[data-nur-nohead='1'] thead{display:none !important}",
      /* أسعار الحصص: أعمدة بعرض مقروء (الأرقام كاملة) والجدول بيتسحب أفقيًا زي القديم */
      ".route-content table[data-nur-prices='1']{table-layout:auto !important;width:auto !important;min-width:560px !important;max-width:none !important}",
      ".route-content table[data-nur-prices='1'] th,.route-content table[data-nur-prices='1'] td{padding:8px 6px !important;font-size:11.5px !important;line-height:1.35 !important;white-space:nowrap !important;text-align:center !important;overflow:visible !important;text-overflow:clip !important}",
      ".route-content table[data-nur-prices='1'] th{font-size:11px !important}",
      ".nur-mask{-webkit-mask-image:linear-gradient(to left,transparent 0,#000 84px,#000 calc(100% - 84px),transparent 100%);mask-image:linear-gradient(to left,transparent 0,#000 84px,#000 calc(100% - 84px),transparent 100%);scroll-behavior:smooth;scroll-snap-type:x proximity}",
      ".nur-mask>*{scroll-snap-align:center;font-size:11.5px!important;padding-inline:10px!important}",
      ".nur-mask::-webkit-scrollbar{display:none}"
    ].join("");
    document.head.appendChild(st);
  }

  /* كلاس nur-price-tbl مستخدم في التطبيق على جداول تانية (جدول الطلاب ١٣ عمود!)،
     فبنعرف جدول أسعار الحصص من رؤوسه نفسها */
  function isPrices(tb) {
    var ths = tb.querySelectorAll("thead th");
    if (ths.length !== 6) return false;
    if ((ths[0].textContent || "").trim() !== "الدولة") return false;
    for (var i = 1; i < ths.length - 1; i++) {
      if (!/^باقة/.test((ths[i].textContent || "").trim())) return false;
    }
    return true;
  }

  /* أسماء الباقات تبقى قصيرة عشان الستة أعمدة يدخلوا ٣٩٠px.
     بنكتب الأنماط inline لأن كلاسات التطبيق بتغلب الستايل شيت. */
  function fitPrices(tb) {
    tb.setAttribute("data-nur-prices", "1");
    /* أسماء الباقات تبقى قصيرة عشان الهيدر يفضل سطر واحد */
    var heads = tb.querySelectorAll("thead th");
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i], tx = (h.textContent || "").trim();
      var m = tx.match(/^(باقة\s*[٠-٩0-9]+)\s*\(([٠-٩0-9]+)\s*حصص?\)$/);
      if (m) h.textContent = m[1] + " (" + m[2] + ")";
      else if (/^الإجراءات$/.test(tx)) h.textContent = "إجراءات";
    }
    /* عرض مقروء لكل عمود: الدولة أوسع، الباقات ~١١٠px، الإجراءات تكفي الزراير */
    var n = heads.length;
    for (var k = 0; k < n; k++) {
      var w = (k === 0) ? 96 : (k === n - 1 ? 132 : 112);
      heads[k].style.setProperty("min-width", w + "px", "important");
    }
    /* الهوامش الكبيرة على الجدول هي اللي كانت بتعمل الفراغ الأبيض تحت الصفوف */
    tb.style.setProperty("margin", "0", "important");
    var wr = tb.parentElement;
    if (wr) {
      wr.style.setProperty("overflow-x", "auto", "important");
      wr.style.setProperty("-webkit-overflow-scrolling", "touch", "important");
      wr.style.setProperty("touch-action", "pan-x pan-y", "important");
      wr.style.setProperty("height", "auto", "important");
      wr.style.setProperty("max-height", "none", "important");
      wr.style.setProperty("min-height", "0", "important");
      /* السحب بالإصبع: بنحرك الجدول بإيدينا لأن السكرول الأصلي مش بيستجيب هنا */
      if (!wr.__nurDrag) {
        wr.__nurDrag = true;
        var sx = 0, sl = 0, dragging = false;
        wr.addEventListener("touchstart", function (e) {
          if (e.touches.length !== 1) return;
          dragging = true; sx = e.touches[0].clientX; sl = wr.scrollLeft;
        }, { passive: true });
        wr.addEventListener("touchmove", function (e) {
          if (!dragging || e.touches.length !== 1) return;
          var dx = e.touches[0].clientX - sx;
          if (Math.abs(dx) < 3) return;
          /* RTL: السكرول من اليمين للشمال، فالإشارة معاكسة */
          wr.scrollLeft = sl + dx;
          if (e.cancelable) e.preventDefault();
        }, { passive: false });
        wr.addEventListener("touchend", function () { dragging = false; }, { passive: true });
        wr.addEventListener("touchcancel", function () { dragging = false; }, { passive: true });
      }
    }
  }

  function run() {
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    css();
    /* التدرّج لشريط التابات الطويل بس (تابات /noor) — مش لتابات صغيرة زي الرئيسية */
    var tls = rc.querySelectorAll("[role='tablist']");
    for (var i2 = 0; i2 < tls.length; i2++) {
      if (tls[i2].children.length > 5) tls[i2].classList.add("nur-mask");
      else tls[i2].classList.remove("nur-mask");
    }
    /* رسالة الفاضي بتاعة التطبيق ممكن تكون عقدة نص لوحدها جوه الكارت (مش عنصر)،
       فبنلف على عُقد النص. لو لقيناها برّه جدول، الجدول بتاعنا يختفي ونخلّي رسالتها. */
    var outsideMsg = false;
    var tw = document.createTreeWalker(rc, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = tw.nextNode())) {
      var tv = (node.nodeValue || "").trim();
      if (tv.indexOf("لا توجد") !== 0 || tv.length > 30) continue;
      if (node.parentElement && node.parentElement.closest("table")) continue;
      outsideMsg = true;
      break;
    }
    var tables = rc.querySelectorAll("table:not(.nur-hs-table)");
    for (var t = 0; t < tables.length; t++) {
      var tb = tables[t];
      /* جداول من عندنا (الاشتراكات) لازم هيدرها يفضل ظاهر حتى وهي فاضية */
      if (tb.hasAttribute("data-nur-keep") || /nur-subs-tbl/.test(tb.className || "")) {
        tb.removeAttribute("data-nur-empty"); tb.removeAttribute("data-nur-nohead"); continue;
      }
      var keepHead = isPrices(tb);
      if (!keepHead) tb.removeAttribute("data-nur-prices");
      var rows = tb.querySelectorAll("tbody tr");
      var dataRows = 0;
      for (var r = 0; r < rows.length; r++) {
        var tds = rows[r].querySelectorAll("td");
        if (!tds.length) continue;
        if (tds.length === 1) {
          var tx = (tds[0].textContent || "").trim();
          if (tds[0].hasAttribute("colspan") || tx.indexOf("لا توجد") > -1 || tx === "") continue;
        }
        dataRows++;
      }
      if (keepHead) {
        /* أسعار الحصص: الهيدر جزء من الشاشة في التطبيق القديم، فمينفعش يتخفي —
           بيسيب صف «لا توجد بيانات بعد» اللي جوه الجدول زي ما هو */
        tb.removeAttribute("data-nur-empty");
        tb.removeAttribute("data-nur-nohead");
        fitPrices(tb);
        continue;
      }
      if (dataRows === 0 && outsideMsg) {
        tb.setAttribute("data-nur-empty", "1");
        tb.removeAttribute("data-nur-nohead");
      } else if (dataRows === 0) {
        tb.removeAttribute("data-nur-empty");
        if (tb.querySelector("thead")) tb.setAttribute("data-nur-nohead", "1");
      } else {
        tb.removeAttribute("data-nur-empty");
        tb.removeAttribute("data-nur-nohead");
      }
    }
  }

  setInterval(function () {
    if (!(location.hash || "").match(/^#\//)) return;
    run();
  }, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 600); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
