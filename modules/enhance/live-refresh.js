/* live-refresh.js — أي كتابة (إضافة/تعديل/حذف) في مخزن rows تحدّث الشاشة فورًا.
   بدل الـpolling على عدّاد الجداول: بنلفّ put/add/delete/clear، ولما الترانزاكشن تخلص
   بنعمل تبديل تاب سريع (تاب تاني ← نفس التاب) عشان كل الموديولات تعيد القراءة. بدون reload. */
(function () {
  "use strict";
  if (window.__nurLiveRefresh) return;
  window.__nurLiveRefresh = true;
  var T0 = Date.now(), timer = null, busy = false, dirty = false, IGN = { activity: 1 };

  function tabs() {
    var all = [].slice.call(document.querySelectorAll('.route-content [role=tab]'));
    return all.filter(function (b) { return b.offsetParent !== null; });
  }
  function active(ts) {
    for (var i = 0; i < ts.length; i++) if (ts[i].getAttribute("aria-selected") === "true" || ts[i].getAttribute("data-state") === "active") return ts[i];
    return null;
  }
  function dialogOpen() { return !!document.querySelector('[role="dialog"]'); }
  function curTabName() { var c = active(tabs()); return c ? (c.textContent || "").trim() : ""; }
  function tabByName(n) {
    var ts = tabs();
    for (var i = 0; i < ts.length; i++) if ((ts[i].textContent || "").trim() === n) return ts[i];
    return null;
  }
  var tries = 0;
  function flip() {
    if (busy) { dirty = true; return; }
    busy = true;
    var done = function () {
      try { window.dispatchEvent(new CustomEvent("nur-data-changed")); } catch (e) { }
      try {
        var fs = window.__nurForceSync || {};
        Object.keys(fs).forEach(function (k) { try { fs[k](); } catch (e) { } });
        ["__nurRefreshStudents", "__nurRefreshHomeStudents"].forEach(function (k) { try { if (typeof window[k] === "function") window[k](); } catch (e) { } });
      } catch (e) { }
      busy = false;
      if (dirty) { dirty = false; schedule(); }
    };
    try {
      var r = typeof window.__nurReload === "function" ? window.__nurReload() : null;
      if (r && r.then) r.then(function () { setTimeout(done, 60); }, done); else setTimeout(done, 60);
    } catch (e) { done(); }
  }
  function schedule() { 
    if (Date.now() - T0 < 2500) return;
    clearTimeout(timer);
    timer = setTimeout(flip, 150);
  }
  function note(store, table) {
    if (!store || store.name !== "rows") return;
    if (table && IGN[table]) return;
    var tx = store.transaction;
    if (tx.__nurLR) return;
    tx.__nurLR = true;
    tx.addEventListener("complete", schedule);
  }
  var P = IDBObjectStore.prototype;
  ["put", "add"].forEach(function (m) {
    var o = P[m];
    P[m] = function (v) { try { note(this, v && v.table); } catch (e) { } return o.apply(this, arguments); };
  });
  ["delete", "clear"].forEach(function (m) {
    var o = P[m];
    P[m] = function () { try { note(this, null); } catch (e) { } return o.apply(this, arguments); };
  });
})();
