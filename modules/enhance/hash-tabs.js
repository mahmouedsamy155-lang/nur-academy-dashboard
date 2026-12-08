/* hash-tabs.js — التاب في الهاش زي القديم: #/noor/الطلاب
   عشان الـreload والـback يفضلوا على نفس التاب. */
(function () {
  "use strict";
  if (window.__nurHashTabs) return;
  window.__nurHashTabs = true;

  var ROUTES = { noor: 1, academies: 1, salaries: 1, calendar: 1 };
  var busy = false;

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
  function applyTab(name) {
    if (!name) return false;
    var want;
    try { want = decodeURIComponent(name).trim(); } catch (e) { want = name.trim(); }
    var ts = liveTabs();
    for (var i = 0; i < ts.length; i++) {
      var t = (ts[i].textContent || "").trim();
      if (t === want) {
        if (ts[i].getAttribute("aria-selected") === "true") return true;
        /* الكليك لوحده مش دليل إن التاب فتح: التطبيق بيرسم تاني وممكن يرجّع
           التاب الافتراضي — عشان كده بنرجّع false ونعيد المحاولة لحد ما
           aria-selected يتأكد، وبعدها بس بنمسح التاب المحفوظ. */
        if (!busy) {
          busy = true;
          try { ts[i].click(); } catch (e) { /* تجاهل */ }
          setTimeout(function () { busy = false; }, 600);
        }
        return false;
      }
    }
    return false;
  }
  function takeStash(route) {   /* peek: بنمسحه بس بعد ما التاب يفتح فعلاً */
    try { return sessionStorage.getItem("nur-tab-" + route); } catch (e) { return null; }
  }
  function clearStash(route) {
    try { sessionStorage.removeItem("nur-tab-" + route); } catch (e) { /* محجوب */ }
  }
  /* التاب المطلوب بيتأكد مش مرة واحدة: التطبيق بيرسم تاني بعد أول كليك
     ويرجّع التاب الافتراضي، فالمرة الواحدة كانت بتخلّي الريفريش/الفتح
     البارد يرجع لـ«نظرة عامة». بنعيد التأكيد لحد ما التاب يفضل مفتوح
     ٣ مرات ورا بعض، وبعدها بس بنمسح التاب المحفوظ. */
  function tryApply() {
    var r = routeOf();
    if (ROUTES[r.route] && !r.tab) { var st = takeStash(r.route); if (st) r.tab = st; }
    if (!ROUTES[r.route] || !r.tab) return;
    var want = r.tab;
    var tries = 0, good = 0;
    (function loop() {
      var cur = routeOf();
      if (!ROUTES[cur.route]) return;
      var name = cur.tab || want;
      if (applyTab(name)) {
        if (++good >= 2) { clearStash(cur.route); return; }
      } else {
        good = 0;
      }
      if (++tries < 60) setTimeout(loop, 200);
    })();
  }
  function setHash(route, label) {
    var want = "#/" + route + "/" + encodeURIComponent(label);
    if (location.hash === want) return;
    try { history.replaceState(null, "", want); } catch (e) { /* تجاهل */ }
  }

  document.addEventListener("click", function (ev) {
    if (busy) return;
    var b = ev.target && ev.target.closest ? ev.target.closest('[role=tab],button[aria-selected]') : null;
    if (!b || !b.offsetParent) return;
    var r = routeOf();
    if (!ROUTES[r.route]) return;
    var label = (b.textContent || "").trim();
    if (!label || label.length > 40) return;
    setTimeout(function () { setHash(r.route, label); }, 80);
  }, true);

  window.addEventListener("hashchange", function () { setTimeout(tryApply, 500); });
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(tryApply, 700);
    setTimeout(tryApply, 2000);
  });
  setTimeout(tryApply, 900);
})();
