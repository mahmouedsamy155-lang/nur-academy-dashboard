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
      "[role='tablist']{-webkit-mask-image:linear-gradient(to left,transparent 0,#000 42px,#000 calc(100% - 42px),transparent 100%);mask-image:linear-gradient(to left,transparent 0,#000 42px,#000 calc(100% - 42px),transparent 100%);scroll-behavior:smooth}",
      "[role='tablist']::-webkit-scrollbar{display:none}"
    ].join("");
    document.head.appendChild(st);
  }

  function run() {
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    css();
    var tables = rc.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      var rows = t.querySelectorAll("tbody tr");
      var dataRows = 0;
      for (var j = 0; j < rows.length; j++) {
        var tds = rows[j].querySelectorAll("td");
        if (!tds.length) continue;
        if (tds.length === 1) {
          var cell = tds[0];
          var tx = (cell.textContent || "").trim();
          if (cell.hasAttribute("colspan") || tx.indexOf("لا توجد") > -1 || tx === "") continue;
        }
        dataRows++;
      }
      if (dataRows === 0) t.setAttribute("data-nur-empty", "1");
      else t.removeAttribute("data-nur-empty");
    }
    /* رسالة «لا توجد بيانات بعد» مرة واحدة */
    var seen = false;
    var all = rc.querySelectorAll("div,p,span,td");
    for (var k = 0; k < all.length; k++) {
      var e = all[k];
      if (e.children.length) continue;
      var tx = (e.textContent || "").trim();
      if (tx.indexOf("لا توجد بيانات بعد") !== 0) continue;
      if (!seen) { seen = true; e.removeAttribute("data-nur-dup"); continue; }
      e.setAttribute("data-nur-dup", "1");
      e.style.setProperty("display", "none", "important");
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
