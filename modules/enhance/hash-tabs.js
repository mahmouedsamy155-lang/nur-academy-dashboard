/* hash-tabs.js — التاب حالة داخلية. بنقرا الهاش عند التحميل بس، ومبنكتبش فيه أبدًا.
   (الكتابة في الهاش كانت بتخلّي الموجّه يشوف مسار مش معروف فيفضّي الشاشة،
   والباك يرجع لهاش فاضي.) */
(function () {
  "use strict";
  if (window.__nurHashTabs) return;
  window.__nurHashTabs = true;

  var ROUTES = { noor: 1, academies: 1, salaries: 1, calendar: 1 };
  var busy = false, cancelled = false, timer = null;

  function routeOf() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/");
    return { route: (parts[0] || "home").trim(), tab: parts.slice(1).join("/") };
  }
  function liveTabs() {
    return [].slice.call(document.querySelectorAll('[role=tab],button[aria-selected]')).filter(function (b) {
      return b.offsetParent;
    });
  }
  function decode(name) {
    try { return decodeURIComponent(name).trim(); } catch (e) { return String(name || "").trim(); }
  }
  function applyTab(name) {
    if (!name) return false;
    var want = decode(name), ts = liveTabs();
    for (var i = 0; i < ts.length; i++) {
      if ((ts[i].textContent || "").trim() === want) {
        if (ts[i].getAttribute("aria-selected") === "true") return true;
        if (!busy) {
          busy = true;
          try { ts[i].click(); } catch (e) { /* تجاهل */ }
          setTimeout(function () { busy = false; }, 500);
        }
        return false;
      }
    }
    return false;
  }
  function stashName(route) {
    try { return sessionStorage.getItem("nur-tab-" + route); } catch (e) { return null; }
  }
  function setStash(route, label) {
    try { sessionStorage.setItem("nur-tab-" + route, label); } catch (e) { /* محجوب */ }
  }
  /* استرجاع محدود بالوقت (٨ ثواني كحد أقصى)، وبيقف فورًا لو المستخدم دوس
     أي تاب بنفسه أو التاب اتأكد مفتوح. */
  function restore(name) {
    if (!name) return;
    var start = Date.now(), good = 0;
    clearTimeout(timer);
    cancelled = false;
    (function step() {
      if (cancelled) return;
      if (applyTab(name)) { if (++good >= 2) return; }
      else good = 0;
      if (Date.now() - start > 8000) return;
      timer = setTimeout(step, 250);
    })();
  }
  function wanted() {
    var r = routeOf();
    if (!ROUTES[r.route]) return null;
    return { route: r.route, tab: r.tab ? decode(r.tab) : stashName(r.route) };
  }
  /* سجل واحد إضافي بنفس المسار: عشان زرار الباك ميطّلعش بره التطبيق على صفحة بيضا.
     الباك بيستهلكه ويفضل على نفس التاب بنفس الجدول. */
  function guardHistory() {
    try {
      if (history.state && history.state.__nurGuard) return;
      history.pushState({ __nurGuard: 1 }, "", location.href);
    } catch (e) { /* تجاهل */ }
  }
  function boot() {
    guardHistory();
    var w = wanted();
    if (w && w.tab) restore(w.tab);
  }

  document.addEventListener("click", function (ev) {
    if (busy) return;
    var b = ev.target && ev.target.closest ? ev.target.closest('[role=tab],button[aria-selected]') : null;
    if (!b || !b.offsetParent) return;
    var r = routeOf();
    if (!ROUTES[r.route]) return;
    var label = (b.textContent || "").trim();
    if (!label || label.length > 40) return;
    cancelled = true;              /* المستخدم اختار بنفسه — بلاش نعارضه */
    clearTimeout(timer);
    setStash(r.route, label);      /* الهاش مايتلمسش */
    /* من غير كتابة في الهاش مفيش hashchange، والموديولات بترسم على الحدث ده —
       فبنبعته إحنا عشان الجداول ترسم من جديد بعد ما التاب يفتح. */
    /* ننادي دوال الرسم نفسها صريحة — الأحداث لوحدها مش كفاية */
    [250, 800, 1600].forEach(function (d) {
      setTimeout(function () {
        try {
          var fs = window.__nurForceSync || {};
          if (fs["nur-students"]) fs["nur-students"]();
          if (fs["nur-lessons"]) fs["nur-lessons"]();
          if (fs["nur-subs"]) fs["nur-subs"]();
          if (window.__nurRefreshHomeStudents) window.__nurRefreshHomeStudents();
        } catch (e) { /* تجاهل */ }
      }, d);
    });
    [120, 500, 1200].forEach(function (d) {
      setTimeout(function () {
        try { window.dispatchEvent(new HashChangeEvent("hashchange")); }
        catch (e) { try { window.dispatchEvent(new Event("hashchange")); } catch (e2) { /* تجاهل */ } }
      }, d);
    });
  }, true);

  window.addEventListener("hashchange", function () { setTimeout(boot, 300); });
  window.addEventListener("popstate", function () { setTimeout(boot, 300); });
  document.addEventListener("DOMContentLoaded", boot);
  boot();
  setTimeout(boot, 1500);
})();
