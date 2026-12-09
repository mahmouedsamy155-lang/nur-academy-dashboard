/* perf-tick.js — جدولة واحدة لكل موديولات التحسين بدل setInterval لكل واحد. */
(function () {
  "use strict";
  if (window.__nurTick) return;
  var loops = [];
  function tick(fn, ms, routes) {
    var last = 0, lastVer = -1, misses = 0;
    loops.push(function () {
      var h = location.hash || "";
      if (routes && routes.length) {
        var ok = false;
        for (var i = 0; i < routes.length; i++) if (h.indexOf(routes[i]) === 0) { ok = true; break; }
        if (!ok) return;
      }
      if (document.visibilityState === "hidden") return;
      var now = Date.now();
      if (now - last < ms) return;
      var ver = (window.__nurPerfGuard && window.__nurPerfGuard.ver) || 0;
      if (ver === lastVer) { misses++; if (misses < 6) return; }
      misses = 0; last = now; lastVer = ver;
      try { fn(); } catch (e) { }
    });
  }
  function loop() {
    for (var i = 0; i < loops.length; i++) loops[i]();
    setTimeout(loop, 350);
  }
  window.__nurTick = tick;
  setTimeout(loop, 600);
})();
