/* followbook-filters.js — البند ٤: كراسة المتابعة زي القديم:
   كارت فوق فيه «الأكاديمية» (سيلكتور، و«لا توجد خيارات» لما مفيش أكاديميات)
   و«الفترة» (خلال الأسبوع · خلال الشهر · فترة محددة) والافتراضي «خلال الأسبوع». */
(function () {
  "use strict";
  if (window.__nurFollowBookFilters) return;
  window.__nurFollowBookFilters = true;

  var PERIODS = ["خلال الأسبوع", "خلال الشهر", "فترة محددة"];
  var active = 0, acads = null, built = null;

  var CSS = [
    "#nur-fbf{background:#fff;border:1px solid #e6dcc4;border-radius:16px;padding:16px;margin:0 0 14px;display:flex;flex-direction:column;gap:10px}",
    "#nur-fbf .fbf-row{display:flex;flex-direction:column;gap:6px;align-items:flex-start}",
    "#nur-fbf .fbf-lab{font-size:13px;font-weight:700;color:#3d3527}",
    "#nur-fbf select{height:36px;border:1px solid #e2d7bd;border-radius:10px;background:#fff;color:#3d3527;font-family:inherit;font-size:13px;padding:0 10px;min-width:220px}",
    "#nur-fbf .fbf-pills{display:flex;gap:8px;flex-wrap:wrap}",
    "#nur-fbf .fbf-p{height:34px;padding:0 16px;border-radius:999px;border:1px solid #e2d7bd;background:#fff;color:#5c5341;font-family:inherit;font-size:13px;cursor:pointer}",
    "#nur-fbf .fbf-p[aria-pressed=true]{background:#b99a3e;border-color:#b99a3e;color:#fff;font-weight:700}"
  ].join("\n");

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function style() {
    if (document.getElementById("nur-fbf-css")) return;
    var s = document.createElement("style"); s.id = "nur-fbf-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function db() { return new Promise(function (res, rej) { var r = window.__nurDashReq(); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function loadAcads(cb) {
    if (acads) return cb(acads);
    db().then(function (d) {
      var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
      q.onsuccess = function () {
        var rows = q.result || [];
        acads = rows.filter(function (r) { return r && r.table === "academies" && r.value; }).map(function (r) { return r.value; });
        cb(acads);
      };
      q.onerror = function () { acads = []; cb(acads); };
    }).catch(function () { acads = []; cb(acads); });
  }

  function build(list) {
    var box = ce("div"); box.id = "nur-fbf";
    var r1 = ce("div", "fbf-row");
    r1.appendChild(ce("div", "fbf-lab", "الأكاديمية"));
    var sel = ce("select");
    if (!list.length) {
      sel.appendChild(new Option("لا توجد خيارات", ""));
      sel.disabled = true;
    } else {
      sel.appendChild(new Option("كل الأكاديميات", ""));
      list.forEach(function (a) { sel.appendChild(new Option(a.name || "بدون اسم", a.id)); });
    }
    r1.appendChild(sel);
    box.appendChild(r1);
    var r2 = ce("div", "fbf-row");
    r2.appendChild(ce("div", "fbf-lab", "الفترة"));
    var pills = ce("div", "fbf-pills");
    PERIODS.forEach(function (p, i) {
      var b = ce("button", "fbf-p", p);
      b.type = "button";
      b.setAttribute("aria-pressed", i === active ? "true" : "false");
      b.addEventListener("click", function () {
        active = i;
        var all = pills.querySelectorAll(".fbf-p");
        for (var k = 0; k < all.length; k++) all[k].setAttribute("aria-pressed", k === i ? "true" : "false");
      });
      pills.appendChild(b);
    });
    r2.appendChild(pills);
    box.appendChild(r2);
    return box;
  }

  function run() {
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    if (!/follow-up-book/.test(location.hash || "")) return;
    style();
    if (built && built.parentNode === rc) return;
    loadAcads(function (list) {
      if (built && built.parentNode) return;
      var box = build(list);
      built = box;
      rc.insertBefore(box, rc.firstChild);
    });
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200); }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { built = null; schedule(); });
    setInterval(schedule, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
