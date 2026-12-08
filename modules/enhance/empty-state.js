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
      /* أسعار الحصص بس (مش أي جدول شايل نفس الكلاس): الستة أعمدة يدخلوا شاشة الموبايل */
      ".route-content table[data-nur-prices='1']{table-layout:fixed !important;width:100% !important}",
      ".route-content table[data-nur-prices='1'] th,.route-content table[data-nur-prices='1'] td{padding:4px 2px !important;font-size:10px !important;line-height:1.3 !important;white-space:normal !important;overflow-wrap:anywhere;text-align:center !important}",
      /* أزرار الإجراءات تبقى مضغوطة عشان تدخل العمود */
      ".route-content table[data-nur-prices='1'] td:last-child{display:flex;gap:2px;justify-content:center;align-items:center;padding:2px 0 !important}",
      ".route-content table[data-nur-prices='1'] td:last-child button{width:20px;height:20px;min-width:0;padding:0;margin:0;display:inline-flex;align-items:center;justify-content:center}",
      ".route-content table[data-nur-prices='1'] td:last-child button svg{width:12px;height:12px}",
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
    tb.style.setProperty("table-layout", "fixed", "important");
    tb.style.setProperty("width", "100%", "important");
    tb.style.setProperty("max-width", "100%", "important");
    tb.style.setProperty("min-width", "0", "important");
    /* الهوامش الكبيرة على الجدول هي اللي كانت بتعمل الفراغ الأبيض تحت الصفوف */
    tb.style.setProperty("margin", "0", "important");
    /* الحاوية اللي حوالين الجدول بتاخد ارتفاع ثابت من التطبيق فبتسيب فراغ كبير تحته */
    var wr = tb.parentElement;
    if (wr && /overflow-x-auto/.test(wr.className || "")) {
      wr.style.setProperty("height", "auto", "important");
      wr.style.setProperty("max-height", "none", "important");
      wr.style.setProperty("min-height", "0", "important");
    }
    var cells = tb.querySelectorAll("th,td");
    for (var ci = 0; ci < cells.length; ci++) {
      cells[ci].style.setProperty("padding", "4px 1px", "important");
      cells[ci].style.setProperty("font-size", "9.5px", "important");
      cells[ci].style.setProperty("line-height", "1.3", "important");
      cells[ci].style.setProperty("white-space", "nowrap", "important");
      cells[ci].style.setProperty("text-align", "center", "important");
      cells[ci].style.setProperty("overflow-wrap", "anywhere", "important");
    }
    var heads = tb.querySelectorAll("thead th");
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i], tx = (h.textContent || "").trim();
      var m = tx.match(/^(باقة\s*[٠-٩0-9]+)\s*\(([٠-٩0-9]+)\s*حصص?\)$/);
      if (m) h.textContent = m[1] + " (" + m[2] + ")";
      else if (/^الإجراءات$/.test(tx)) h.textContent = "إجراءات";
    }
    var cols = tb.querySelectorAll("thead th").length;
    if (!cols) return;
    var cg = tb.querySelector("colgroup");
    if (!cg) { cg = document.createElement("colgroup"); tb.insertBefore(cg, tb.firstChild); }
    if (cg.children.length !== cols) {
      cg.innerHTML = "";
      for (var j = 0; j < cols; j++) {
        var c = document.createElement("col");
        var isFirst = j === 0, isLast = j === cols - 1;
        c.style.width = isFirst ? "26%" : (isLast ? "16%" : (58 / (cols - 2)) + "%");
        cg.appendChild(c);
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
      if (tb.hasAttribute("data-nur-keep")) { tb.removeAttribute("data-nur-empty"); tb.removeAttribute("data-nur-nohead"); continue; }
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
