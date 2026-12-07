/* lessons-actions.js — أزرار «حصة جديدة» و«تقارير الحصص» في تاب الحصص
   (القديم عنده الاتنين في #/noor و#/academies، وإحنا كانوا ناقصين). */
(function () {
  "use strict";
  if (window.__nurLessonsActions) return;
  window.__nurLessonsActions = true;

  function shown(e) { if (!e || !e.getBoundingClientRect) return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function onLessons() {
    var h = location.hash || "";
    if (h.indexOf("#/noor") !== 0 && h.indexOf("#/academies") !== 0) return false;
    var ts = document.querySelectorAll("[role=tab]");
    for (var i = 0; i < ts.length; i++) {
      if ((ts[i].textContent || "").trim() === "الحصص" && ts[i].getAttribute("aria-selected") === "true") return true;
    }
    return false;
  }
  function addLesson() {
    location.hash = "#/calendar";
    setTimeout(function () {
      var btns = document.querySelectorAll(".route-content button");
      for (var i = 0; i < btns.length; i++) {
        if ((btns[i].textContent || "").trim() === "+" && shown(btns[i])) { btns[i].click(); return; }
      }
    }, 900);
  }
  function mk(text, primary, fn) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "nur-lesson-act";
    b.textContent = text;
    b.style.cssText = "height:34px;padding:0 14px;border-radius:10px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;margin-inline-start:8px;" +
      (primary ? "border:1px solid #c9a227;background:#c9a227;color:#fff" : "border:1px solid #e6dcc4;background:#fff;color:#6b5f47");
    b.onclick = fn;
    return b;
  }
  function run() {
    if (!onLessons()) {
      var old = document.querySelectorAll(".nur-lesson-act");
      for (var q = 0; q < old.length; q++) if (old[q].parentNode) old[q].parentNode.removeChild(old[q]);
      return;
    }
    var have = document.querySelectorAll(".nur-lesson-act");
    if (have.length >= 2) {
      /* بعض الموديولات بتفضّي نص الأزرار — بنرجّعه */
      if (!(have[0].textContent || "").trim()) have[0].textContent = "حصة جديدة";
      if (!(have[1].textContent || "").trim()) have[1].textContent = "تقارير الحصص";
      return;
    }
    for (var z = 0; z < have.length; z++) if (have[z].parentNode) have[z].parentNode.removeChild(have[z]);
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    var anchor = null;
    var all = rc.querySelectorAll("button");
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || "").trim();
      if (shown(all[i]) && (t === "لقطة شاشة" || t === "فلتر")) { anchor = all[i]; break; }
    }
    if (!anchor) return;
    anchor.parentNode.insertBefore(mk("حصة جديدة", true, addLesson), anchor);
    anchor.parentNode.insertBefore(mk("تقارير الحصص", false, function () {
      if (window.nurOpenLessonReports) window.nurOpenLessonReports();
    }), anchor);
  }
  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 400); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
