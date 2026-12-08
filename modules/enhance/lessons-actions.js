/* lessons-actions.js — «تقارير الحصص» جنب «حصة جديدة» في صف التطبيق نفسه (مش صف مكرر) */
(function () {
  "use strict";
  if (window.__nurLessonsActions) return;
  window.__nurLessonsActions = true;

  function shown(e) { if (!e || !e.getBoundingClientRect) return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function main() { return document.querySelector("main") || document.body; }

  function onLessons() {
    var h = location.hash || "";
    if (h.indexOf("#/noor") !== 0 && h.indexOf("#/academies") !== 0) return false;
    var ts = document.querySelectorAll("[role=tab]");
    for (var i = 0; i < ts.length; i++) {
      if ((ts[i].textContent || "").trim() === "الحصص" && ts[i].getAttribute("aria-selected") === "true") return true;
    }
    return false;
  }

  function appAdd() {
    var bs = main().querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var t = (bs[i].textContent || "").replace(/\s+/g, " ").trim();
      if (t === "حصة جديدة" && !bs[i].classList.contains("nur-reports-act") && shown(bs[i])) return bs[i];
    }
    return null;
  }

  function mk() {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "nur-reports-act";
    b.textContent = "تقارير الحصص";
    b.style.cssText = "height:34px!important;min-height:34px!important;padding:0 12px!important;border-radius:10px!important;font-family:inherit!important;font-size:12px!important;font-weight:700!important;cursor:pointer!important;margin-inline-start:8px!important;border:1px solid #e6dcc4!important;background:#fff!important;color:#6b5f47!important;flex:none!important;white-space:nowrap!important;line-height:1!important";
    b.onclick = function () { if (window.nurOpenLessonReports) window.nurOpenLessonReports(); };
    return b;
  }

  function drop(except) {
    var old = document.querySelectorAll(".nur-reports-act");
    for (var i = 0; i < old.length; i++) if (old[i] !== except && old[i].parentNode) old[i].parentNode.removeChild(old[i]);
  }

  function run() {
    if (!onLessons()) { drop(null); return; }
    var add = appAdd();
    if (!add) { drop(null); return; }
    var row = add.parentElement;
    if (!row) return;
    var mine = row.querySelector(".nur-reports-act");
    if (mine) {
      drop(mine);
      if (!(mine.textContent || "").trim()) mine.textContent = "تقارير الحصص";
      return;
    }
    drop(null);
    row.insertBefore(mk(), add.nextSibling);
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) {} }, 400); }
  function boot() {
    run();
    try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
