/* lessons-filters.js — صف فلتر تاب الحصص زي القديم: «هذا الأسبوع» · «كل المعلمين» · «كل الطلاب» */
(function () {
  "use strict";
  if (window.__nurLessFilters) return;
  window.__nurLessFilters = true;
  var picked = false;

  function main() { return document.querySelector("main") || document.body; }

  function btn(t) {
    var bs = main().querySelectorAll("button[role=combobox]");
    for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || "").trim() === t) return bs[i];
    return null;
  }

  function wrapOf(b) {
    if (!b) return null;
    var par = b.parentElement;
    if (par && par.querySelectorAll("button[role=combobox]").length === 1) return par;
    return b.closest("div[class*='grid']") || par;
  }

  function hide(b) {
    var w = wrapOf(b);
    if (w && w.style.display !== "none") w.style.display = "none";
  }

  function pickWeek() {
    if (picked) return;
    var period = btn("كل الفترة") || btn("آخر ٧ أيام");
    if (!period) return;
    if ((period.textContent || "").trim() === "آخر ٧ أيام") { picked = true; return; }
    picked = true;
    period.click();
    setTimeout(function () {
      var opts = document.querySelectorAll("[role=option]");
      for (var i = 0; i < opts.length; i++) {
        if ((opts[i].textContent || "").trim() === "آخر ٧ أيام") { opts[i].click(); break; }
      }
    }, 500);
  }

  function run() {
    if (location.hash.indexOf("noor") === -1) return;
    var academy = btn("كل الأكاديميات");
    var att = btn("كل حالات الحضور");
    hide(academy); hide(att);
    pickWeek();
    var grid = null;
    var any = btn("كل المعلمين");
    if (any) grid = any.closest("div[class*='grid']");
    if (grid && grid.style.gridTemplateColumns !== "repeat(3, 1fr)") {
      grid.style.gridTemplateColumns = "repeat(3, 1fr)";
    }
    var period = btn("آخر ٧ أيام") || btn("هذا الأسبوع");
    if (period) {
      var w = wrapOf(period);
      if (w) { window.__nurSetOrder(w, "-1"); }
      if (!period.classList.contains("nur-week")) {
        period.classList.add("nur-week");
        var st = document.getElementById("nur-week-css");
        if (!st) {
          st = document.createElement("style");
          st.id = "nur-week-css";
          st.textContent = ".nur-week{position:relative}.nur-week>*{opacity:0!important}.nur-week::after{content:\"هذا الأسبوع\";position:absolute;inset:0;display:flex;align-items:center;padding:0 12px;font-size:14px;font-weight:600;color:#2b2419}";
          document.head.appendChild(st);
        }
      }
    }
  }

  var pend = false;
  function soon() { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; run(); }); }
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  setInterval(run, 1500);
  window.addEventListener("hashchange", function () { setTimeout(run, 400); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
