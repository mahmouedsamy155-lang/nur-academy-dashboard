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
      "[role='tablist']{-webkit-mask-image:linear-gradient(to left,transparent 0,#000 42px,#000 calc(100% - 42px),transparent 100%);mask-image:linear-gradient(to left,transparent 0,#000 42px,#000 calc(100% - 42px),transparent 100%);scroll-behavior:smooth}",
      "[role='tablist']::-webkit-scrollbar{display:none}"
    ].join("");
    document.head.appendChild(st);
  }

  function run() {
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    css();
    var outsideMsg = false;
    var leaves = rc.querySelectorAll("*");
    for (var i = 0; i < leaves.length; i++) {
      var e = leaves[i];
      var s2 = (e.textContent || "").trim();
      if (s2.indexOf("لا توجد") !== 0 || s2.length > 30) continue;
      if (e.closest("table")) continue;
      outsideMsg = true;
      break;
    }
    if (outsideMsg) {
      for (var q = 0; q < leaves.length; q++) {
        var el = leaves[q];
        var sq = (el.textContent || "").trim();
        if (sq.indexOf("لا توجد") !== 0 || sq.length > 30) continue;
        if (el.closest("table")) el.style.setProperty("display", "none", "important");
      }
    }
    var tables = rc.querySelectorAll("table");
    for (var t = 0; t < tables.length; t++) {
      var tb = tables[t];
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
