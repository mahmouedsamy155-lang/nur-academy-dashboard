/* noor-students-groups.js — بند ٥١: طلاب نور الدين مقسومين
   أكاديميات نور الدين في قسم، والأكاديميات الأخرى في قسم، وجوه كل قسم تجميع بالمعلم. */
(function () {
  "use strict";
  if (window.__nurStuGroups) return;
  window.__nurStuGroups = true;

  var CSS = [
    ".nur-sg{margin-top:8px;display:flex;flex-direction:column;gap:8px}",
    ".nur-sg-sec{font-size:12.5px;font-weight:800;color:#8a6d1f;padding:8px 2px 0}",
    ".nur-sg-teach{font-size:11.5px;font-weight:700;color:#6b6252;padding:6px 2px 0}",
    ".nur-sg-row{display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:12px;padding:9px 12px;background:#fff}",
    ".nur-sg-av{width:28px;height:28px;border-radius:9999px;background:rgba(201,162,39,.14);color:#8a6d1f;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:none}",
    ".nur-sg-n{font-size:13.5px;font-weight:700}",
    ".nur-sg-m{font-size:11px;color:var(--muted-foreground);margin-top:2px}",
    ".nur-sg-hide{display:none!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-sg-css")) return;
    var s = document.createElement("style"); s.id = "nur-sg-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function all() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          var rows = q.result || [];
          var pick = function (t) { return rows.filter(function (r) { return r.table === t; }).map(function (r) { return r.value || {}; }); };
          res({ students: pick("students"), teachers: pick("teachers"), academies: pick("academies") });
        };
        q.onerror = function () { rej(q.error); };
      });
    });
  }

  function onStudentsTab() {
    var tabs = document.querySelectorAll("button[role=tab]");
    for (var i = 0; i < tabs.length; i++) {
      if ((tabs[i].textContent || "").trim() === "الطلاب" && tabs[i].getAttribute("aria-selected") === "true") return true;
    }
    return false;
  }

  function build(D) {
    var box = ce("div", "nur-sg");
    var mainAcad = (D.academies[0] || {}).id;
    var groups = { main: [], other: [] };
    D.students.forEach(function (s) {
      (s.academy_id === mainAcad ? groups.main : groups.other).push(s);
    });
    [["أكاديميات نور الدين", groups.main], ["الأكاديميات الأخرى", groups.other]].forEach(function (g) {
      if (!g[1].length) return;
      box.appendChild(ce("div", "nur-sg-sec", g[0] + " (" + g[1].length + ")"));
      var byTeacher = {};
      g[1].forEach(function (s) {
        var key = s.teacher_id || "";
        (byTeacher[key] = byTeacher[key] || []).push(s);
      });
      Object.keys(byTeacher).forEach(function (tid) {
        var t = D.teachers.filter(function (x) { return x.id === tid; })[0];
        box.appendChild(ce("div", "nur-sg-teach", "معلم: " + (t ? (t.name || "") : "بدون معلم")));
        byTeacher[tid].forEach(function (s) {
          var row = ce("div", "nur-sg-row");
          row.appendChild(ce("span", "nur-sg-av", (s.name || "؟").replace(/^(الشيخ|الأستاذ|أستاذ)\s*/, "").trim().charAt(0) || "؟"));
          var body = ce("div");
          body.appendChild(ce("div", "nur-sg-n", s.name || "بدون اسم"));
          body.appendChild(ce("div", "nur-sg-m", [s.phone || "", s.memorized || ""].filter(Boolean).join(" · ")));
          row.appendChild(body);
          box.appendChild(row);
        });
      });
    });
    return box;
  }

  function pickTable() {
    var ts = document.querySelectorAll("main table");
    for (var i = 0; i < ts.length; i++) {
      var r = ts[i].getBoundingClientRect();
      if (ts[i].offsetParent !== null && !ts[i].classList.contains("nur-sg-hide")) return ts[i];
      if (r.width > 0 && r.height > 0) return ts[i];
      if (ts[i].classList.contains("nur-sg-hide") && ts[i].offsetParent !== null) return ts[i];
    }
    return null;
  }

  function run() {
    var old = document.getElementById("nur-sg");
    if (!onStudentsTab()) {
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var hs = document.querySelectorAll(".nur-sg-hide");
      for (var i = 0; i < hs.length; i++) hs[i].classList.remove("nur-sg-hide");
      return;
    }
    var table = pickTable();
    if (!table) return;
    all().then(function (D) {
      var sig = D.students.length + "|" + D.students.map(function (s) { return s.id + (s.teacher_id || "") + (s.academy_id || ""); }).join(",");
      table.classList.add("nur-sg-hide");
      var wrap = table.closest(".nur-tscroll") || table.parentElement;
      if (wrap && wrap !== table) wrap.classList.add("nur-sg-hide");
      if (old && old.getAttribute("data-sig") === sig) return;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var box = build(D);
      box.id = "nur-sg";
      box.setAttribute("data-sig", sig);
      var host = table.closest(".nur-tscroll") || table.parentElement;
      (host.parentElement || host).insertBefore(box, host.nextSibling);
    }).catch(function () { });
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
