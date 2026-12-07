/* student-counters.js — أرقام الطلاب في الكروت تتحسب من نفس المخزن اللي الكروت بتقرأ منه،
   عشان الشيب «نشط» والعداد «النشطون» ما يتناقضوش. */
(function () {
  "use strict";
  if (window.__nurStuCounters) return;
  window.__nurStuCounters = true;

  function ar(n) { return window.__nurAr ? window.__nurAr(String(n)) : String(n); }

  function read() {
    return new Promise(function (res) {
      var rq = indexedDB.open("nur-dash");
      rq.onsuccess = function () {
        var q = rq.result.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          var st = (q.result || []).filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value || {}; });
          var active = 0, paused = 0;
          st.forEach(function (s) {
            var v = String(s.status || "").toLowerCase();
            if (v === "paused" || v === "inactive" || v === "stopped" || v === "archived") paused++;
            else if (v === "" || v === "active" || v === "pending") active++;
          });
          res({ total: st.length, active: active, paused: paused });
        };
        q.onerror = function () { res(null); };
      };
      rq.onerror = function () { res(null); };
    });
  }

  function setText(el, txt) {
    if (!el) return;
    if ((el.textContent || "").trim() !== txt) el.textContent = txt;
  }

  function apply(c) {
    if (!c) return;
    var cards = document.querySelectorAll(".route-content .card-elegant, .home-stats .stat-card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var ps = card.querySelectorAll("p");
      if (!ps.length) continue;
      var lab = (ps[0].textContent || "").trim();
      var numEl = null, hintEl = null;
      for (var j = 1; j < ps.length; j++) {
        if (!numEl) numEl = ps[j];
        else if (!hintEl) hintEl = ps[j];
      }
      if (!numEl) continue;
      if (lab === "عدد الطلاب") setText(numEl, ar(c.total));
      else if (lab === "الطلاب النشطون") { setText(numEl, ar(c.active)); if (hintEl) setText(hintEl, "متوقف: " + ar(c.paused)); }
      else if (lab === "الطلاب المتوقفون") setText(numEl, ar(c.paused));
    }
  }

  function run() {
    if (!/^#\/noor|^#\/home|^$|^#\/$/.test(location.hash || "")) return;
    read().then(function (c) { if (c) apply(c); });
  }

  function boot() {
    run();
    setInterval(run, 2000);
    window.addEventListener("hashchange", function () { setTimeout(run, 500); });
    try { new MutationObserver(function () { queueMicrotask(run); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
