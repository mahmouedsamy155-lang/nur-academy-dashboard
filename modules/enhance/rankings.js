/* ============================================================
   rankings.js — لوحة «التقارير»: أكثر المعلمين نشاطًا وأكثر الطلاب التزامًا
   القديم كان فيه قائمتين مرتبتين بالشهر الحالي. الموديول بيضيفهم فوق تبويب
   «التقارير» في نور الدين ويسيب كروت التقارير القديمة زي ما هي.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurRankings) return;
  window.__nurRankings = true;

  var S = { lessons: [], teachers: [], students: [] };
  var root = null, writing = false;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function allRows() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function load() {
    return allRows().then(function (rs) {
      S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.students = rs.filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value; });
    });
  }
  function thisMonth(l) {
    var d = new Date(String(l.date) + "T00:00:00"), n = new Date();
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
  }

  var CSS = [
    "#nur-rank{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419;margin:0 0 12px}",
    "#nur-rank .rk-grid{display:grid;gap:10px;grid-template-columns:1fr}",
    "@media(min-width:760px){#nur-rank .rk-grid{grid-template-columns:1fr 1fr}}",
    "#nur-rank .rk-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;padding:12px 13px;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-rank h3{margin:0 0 2px;font-size:14px;font-weight:700}",
    "#nur-rank .rk-sub{font-size:11.5px;color:#7a7059;margin:0 0 9px}",
    "#nur-rank .rk-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #f1e9d8}",
    "#nur-rank .rk-row:last-child{border-bottom:0}",
    "#nur-rank .rk-n{width:20px;height:20px;border-radius:50%;background:#f7f1e3;color:#7a5c14;font-size:11px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}",
    "#nur-rank .rk-name{font-size:12.5px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#nur-rank .rk-val{font-size:11.5px;color:#7a5c14;font-weight:700;flex:0 0 auto}",
    "#nur-rank .rk-bar{height:5px;border-radius:999px;background:#f1e9d8;flex:0 0 62px;overflow:hidden}",
    "#nur-rank .rk-bar i{display:block;height:100%;background:#ac822a;border-radius:999px}",
    "#nur-rank .rk-empty{font-size:12px;color:#7a7059;padding:8px 0}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-rank-css")) return;
    var st = ce("style"); st.id = "nur-rank-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function list(title, sub, rows, unit) {
    var card = ce("div", "rk-card");
    card.appendChild(ce("h3", null, title));
    card.appendChild(ce("p", "rk-sub", sub));
    if (!rows.length) { card.appendChild(ce("p", "rk-empty", "لا توجد بيانات هذا الشهر بعد.")); return card; }
    var max = rows[0].v || 1;
    rows.slice(0, 5).forEach(function (r, i) {
      var row = ce("div", "rk-row");
      row.appendChild(ce("span", "rk-n", num(i + 1)));
      row.appendChild(ce("span", "rk-name", r.name));
      var bar = ce("span", "rk-bar");
      var fill = ce("i"); fill.style.width = Math.max(6, Math.round((r.v / max) * 100)) + "%";
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(ce("span", "rk-val", num(r.v) + " " + unit));
      card.appendChild(row);
    });
    return card;
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";
    var month = S.lessons.filter(thisMonth);
    var tMap = {}, sMap = {};
    month.forEach(function (l) {
      if (l.teacher_id) tMap[l.teacher_id] = (tMap[l.teacher_id] || 0) + 1;
      if (l.student_id) {
        var o = sMap[l.student_id] || { total: 0, ok: 0 };
        o.total++;
        if (l.attendance === "present" || l.attendance === "paid_absent") o.ok++;
        sMap[l.student_id] = o;
      }
    });
    var tRows = Object.keys(tMap).map(function (id) {
      var t = S.teachers.filter(function (x) { return x.id === id; })[0];
      return { name: t ? t.name : "—", v: tMap[id] };
    }).sort(function (a, b) { return b.v - a.v; });
    var sRows = Object.keys(sMap).filter(function (id) { return sMap[id].total > 0; }).map(function (id) {
      var s = S.students.filter(function (x) { return x.id === id; })[0];
      return { name: s ? s.name : "—", v: Math.round((sMap[id].ok / sMap[id].total) * 100) };
    }).sort(function (a, b) { return b.v - a.v; });

    var grid = ce("div", "rk-grid");
    grid.appendChild(list("أكثر المعلمين نشاطًا", "عدد الحصص المسجلة هذا الشهر", tRows, "حصة"));
    grid.appendChild(list("أكثر الطلاب التزامًا", "نسبة الحضور هذا الشهر", sRows, "%"));
    root.appendChild(grid);
    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }
  function sync() {
    if (writing) return;
    var tabs = Array.prototype.slice.call(document.querySelectorAll('button[aria-selected="true"]'));
    var on = tabs.some(function (b) { return (b.textContent || "").trim() === "التقارير"; }) && (location.hash || "").indexOf("#/noor") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root && root.parentNode) { root.parentNode.removeChild(root); root = null; } return; }
    if (root && root.parentNode === pn) return;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    injectCSS();
    root = ce("div"); root.id = "nur-rank";
    pn.insertBefore(root, pn.firstChild);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () {});
  }
  function start() {
    var t = null;
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
