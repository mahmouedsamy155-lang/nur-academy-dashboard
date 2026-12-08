/* sal-compare.js — تاب «الرواتب والمقارنة» في #/academies زي القديم بالحرف:
   كارت لكل أكاديمية (شبكة ١ / ٢ / ٣) فيه: اللوجو + الاسم · «عدد الحصص: N» · إجمالي الراتب ذهبي 24px · زر «طباعة كشف راتب».
   وتحتهم كارت المقارنة: عنوان + سطر لكل أكاديمية (اسم + إجمالي + شريط نسبة بلون الأكاديمية) + «الإجمالي: X $».
   مفيش جدول ومفيش أيقونات. */
(function () {
  "use strict";
  if (window.__nurSalCompare) return;
  window.__nurSalCompare = true;

  var S = { acads: [], teachers: [], lessons: [] };
  var root = null, hidden = [], writing = false;

  var CSS = [
    "#nur-salcomp{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-salcomp .sc-grid{display:grid;grid-template-columns:1fr;gap:16px}",
    "@media(min-width:768px){#nur-salcomp .sc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}",
    "@media(min-width:1280px){#nur-salcomp .sc-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}",
    "#nur-salcomp .sc-card{background:#fff;border:1px solid #e6dcc4;border-radius:16px;padding:20px;box-shadow:0 8px 24px -22px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:8px}",
    "#nur-salcomp .sc-hd{display:flex;align-items:center;gap:8px;min-width:0}",
    "#nur-salcomp .sc-logo{width:32px;height:32px;border-radius:8px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px;overflow:hidden}",
    "#nur-salcomp .sc-logo img{width:100%;height:100%;object-fit:cover}",
    "#nur-salcomp .sc-name{font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#nur-salcomp .sc-sub{font-size:12px;color:#7a7059}",
    "#nur-salcomp .sc-total{font-size:24px;font-weight:700;color:#a8891f;line-height:1.2}",
    "#nur-salcomp .sc-print{align-self:flex-start;margin-top:4px;border:1px solid #d9cbaa;background:#fff;color:#5c5341;border-radius:10px;padding:7px 12px;font-family:inherit;font-size:12px;cursor:pointer}",
    "#nur-salcomp .sc-cmp{margin-top:16px;background:#fff;border:1px solid #e6dcc4;border-radius:16px;padding:20px}",
    "#nur-salcomp .sc-cmp h3{margin:0 0 12px;font-size:16px;font-weight:700;color:#2b2419}",
    "#nur-salcomp .sc-row{padding:8px 0}",
    "#nur-salcomp .sc-rowtop{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;margin-bottom:6px}",
    "#nur-salcomp .sc-amt{font-weight:700;color:#5c5341;white-space:nowrap}",
    "#nur-salcomp .sc-bar{height:8px;border-radius:999px;background:#f1e9d8;overflow:hidden}",
    "#nur-salcomp .sc-fill{height:100%;border-radius:999px}",
    "#nur-salcomp .sc-sum{margin-top:14px;font-size:18px;font-weight:700;color:#2b2419}",
    "#nur-salcomp .sc-empty{padding:18px 4px;color:#7a7059;font-size:13px}"
  ].join("\n");

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function money(v) { return num(Math.round(Number(v) || 0)) + " " + window.__nurCur(); }
  function db() { return new Promise(function (res, rej) { var r = window.__nurDashReq(); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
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
      S.acads = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
    });
  }

  var PALETTE = ["#c9a227", "#7f9d6a", "#a2674f", "#5c7d9a", "#9a6a9a", "#b08948"];
  function colorOf(a, i) { return a.color || PALETTE[i % PALETTE.length]; }
  function executed(l) {
    var s = String(l.attendance || l.status || "").toLowerCase();
    return s !== "absent" && s !== "cancelled" && s !== "canceled";
  }
  function rateOf(teacherId) {
    var t = S.teachers.filter(function (x) { return String(x.id) === String(teacherId); })[0];
    if (!t) return 0;
    return Number(t.hour_rate || t.hourRate || t.lesson_rate || t.salary || 0) || 0;
  }
  function stats() {
    return S.acads.map(function (a, i) {
      var ls = S.lessons.filter(function (l) { return String(l.academy_id || "") === String(a.id) && executed(l); });
      var total = ls.reduce(function (s, l) { return s + (Number(l.price || l.amount || 0) || rateOf(l.teacher_id)); }, 0);
      return { a: a, i: i, color: colorOf(a, i), count: ls.length, total: total };
    });
  }

  function injectCSS() { if (document.getElementById("nur-salcomp-css")) return; var s = ce("style"); s.id = "nur-salcomp-css"; s.textContent = CSS; document.head.appendChild(s); }

  function printSlip(row) {
    var w = window.open("", "_blank");
    if (!w) return;
    var name = row.a.name || "بدون اسم";
    w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>كشف راتب — ' + name + '</title>' +
      '<style>body{font-family:Cairo,system-ui,sans-serif;padding:32px;color:#2b2419}h1{font-size:20px;margin:0 0 16px}' +
      'table{width:100%;border-collapse:collapse;font-size:14px}td{padding:10px 6px;border-bottom:1px solid #eee3ca}' +
      'td:last-child{text-align:left;font-weight:700}</style></head><body>' +
      '<h1>كشف راتب — ' + name + '</h1><table>' +
      '<tr><td>عدد الحصص المنفذة</td><td>' + num(row.count) + '</td></tr>' +
      '<tr><td>إجمالي الراتب</td><td>' + money(row.total) + '</td></tr>' +
      '</table></body></html>');
    w.document.close();
    setTimeout(function () { try { w.print(); } catch (e) { } }, 300);
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";
    var rows = stats();
    var total = rows.reduce(function (s, r) { return s + r.total; }, 0);

    var grid = ce("div", "sc-grid");
    if (!rows.length) {
      var empty = ce("div", "sc-card");
      empty.appendChild(ce("div", "sc-empty", "لا توجد أكاديميات بعد."));
      grid.appendChild(empty);
    }
    rows.forEach(function (row) {
      var card = ce("div", "sc-card");
      var hd = ce("div", "sc-hd");
      var logo = ce("span", "sc-logo");
      var pic = row.a.avatar || row.a.logo_url || "";
      if (pic) { var im = ce("img"); im.src = pic; im.alt = ""; logo.appendChild(im); }
      else { logo.style.background = row.color; logo.textContent = String(row.a.name || "؟").trim().charAt(0); }
      hd.appendChild(logo);
      hd.appendChild(ce("span", "sc-name", row.a.name || "بدون اسم"));
      card.appendChild(hd);
      card.appendChild(ce("div", "sc-sub", "عدد الحصص: " + num(row.count)));
      card.appendChild(ce("div", "sc-total", money(row.total)));
      var pb = ce("button", "sc-print", "طباعة كشف راتب");
      pb.type = "button";
      pb.onclick = function () { printSlip(row); };
      card.appendChild(pb);
      grid.appendChild(card);
    });
    root.appendChild(grid);

    var cmp = ce("div", "sc-cmp");
    cmp.appendChild(ce("h3", null, "مقارنة الرواتب بين الأكاديميات"));
    rows.forEach(function (row) {
      var line = ce("div", "sc-row");
      var top = ce("div", "sc-rowtop");
      top.appendChild(ce("span", null, row.a.name || "بدون اسم"));
      top.appendChild(ce("span", "sc-amt", money(row.total)));
      line.appendChild(top);
      var bar = ce("div", "sc-bar");
      var fill = ce("div", "sc-fill");
      var pct = total > 0 ? Math.round((row.total / total) * 100) : 0;
      fill.style.width = pct + "%";
      fill.style.background = row.color;
      bar.appendChild(fill);
      line.appendChild(bar);
      cmp.appendChild(line);
    });
    cmp.appendChild(ce("div", "sc-sum", "الإجمالي: " + money(total)));
    root.appendChild(cmp);

    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('.route-content button[role=tab][aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }
  function hideContent(pn, hidden) {
    var tl = pn.querySelector('[role="tablist"]');
    var keep = tl ? (tl.closest(".mb-3") || tl.parentElement) : null;
    var targets = [];
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      if (ch.classList && ch.classList.contains("nur-acbar")) return;
      if (keep && (ch === keep || ch.contains(keep))) {
        Array.prototype.slice.call(ch.children).forEach(function (sib) {
          if (sib === keep || sib.contains(keep)) return;
          if (getComputedStyle(sib).display === "none") return;
          targets.push(sib);
        });
      } else {
        if (getComputedStyle(ch).display === "none") return;
        targets.push(ch);
      }
    });
    targets.forEach(function (t) { hidden.push({ el: t, disp: t.style.display }); t.style.display = "none"; });
  }
  function restore() {
    hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = (h.disp === "none" ? "" : h.disp); });
    hidden = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  function sync() {
    if (writing) return;
    var h = location.hash || "";
    var on = activeTab() === "الرواتب والمقارنة" && h.indexOf("#/academies") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) return;
    restore();
    injectCSS();
    hideContent(pn, hidden);
    root = ce("div"); root.id = "nur-salcomp";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () { });
  }

  function start() {
    var t = null;
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
