/* ============================================================
   home-students-card.js — قسم «بيانات الطلاب» في الرئيسية زي القديم
   القديم: كارت فيه «بيانات الطلاب» + لقطة شاشة / مشاركة اللقطة / طالب جديد
   + جدول: اسم الطالب · رقم هاتف الطالب · اسم الوالد · هاتف الوالد · اسم الوالدة ·
   هاتف الوالدة · الأكاديمية · المعلم · الجنسية · عدد الحصص · المحفوظ · تاريخ البداية · الإجراءات
   وكمان بيسمّي قسم «البيانات العامة» بـ«البيانات العامة للطلاب» زي القديم.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurHomeStudents) return;
  window.__nurHomeStudents = true;

  var COLS = ["اسم الطالب", "رقم هاتف الطالب", "اسم الوالد", "هاتف الوالد", "اسم الوالدة", "هاتف الوالدة", "الأكاديمية", "المعلم", "الجنسية", "عدد الحصص", "المحفوظ", "تاريخ البداية", "الإجراءات"];
  var S = { students: [], teachers: [], academies: [], sig: "" };
  var host = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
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
      S.students = rs.filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
    });
  }
  function nm(list, id) { var x = list.filter(function (v) { return v.id === id; })[0]; return x ? (x.name || "") : ""; }

  function render() {
    if (!host) return;
    var sig = JSON.stringify(S.students.map(function (s) { return [s.id, s.name, s.phone]; }));
    if (sig === S.sig && host.querySelector("table")) return;
    S.sig = sig;
    host.innerHTML = "";

    var head = ce("div", "nur-hs-head");
    head.appendChild(ce("h3", "nur-hs-title", "بيانات الطلاب"));
    var acts = ce("div", "nur-hs-acts");
    var add = ce("button", "nur-hs-add", "طالب جديد");
    add.type = "button";
    add.onclick = function () {
      var b = [].slice.call(document.querySelectorAll("button")).filter(function (x) { return /طالب جديد/.test(x.textContent) && !x.classList.contains("nur-hs-add"); })[0];
      if (b) { b.click(); return; }
      location.hash = "#/academy";
    };
    acts.appendChild(add);
    head.appendChild(acts);
    host.appendChild(head);

    if (!S.students.length) {
      host.appendChild(ce("div", "nur-hs-empty", "لا توجد بيانات بعد"));
      return;
    }
    var wrap = ce("div", "nur-hs-wrap");
    var tbl = ce("table", "nur-hs-table");
    var thead = ce("thead"); var tr = ce("tr");
    COLS.forEach(function (c) { var th = ce("th", null, c); th.style.setProperty("white-space", "nowrap", "important"); tr.appendChild(th); });
    thead.appendChild(tr); tbl.appendChild(thead);
    var tbody = ce("tbody");
    S.students.forEach(function (s) {
      var r = ce("tr");
      var cells = [s.name || "", s.phone || "", s.guardian_name || "", s.guardian_phone || "", s.mother_name || "", s.mother_phone || "", nm(S.academies, s.academy_id), nm(S.teachers, s.teacher_id), s.nationality || "", s.total_lessons != null ? num(s.total_lessons) : "", s.memorized || "", s.start_date || ""];
      cells.forEach(function (v) { var td = ce("td", null, v); td.style.setProperty("white-space", "nowrap", "important"); r.appendChild(td); });
      var act = ce("td", "nur-hs-actions");
      var ed = ce("button", "nur-hs-ic", "تعديل"); ed.type = "button";
      ed.onclick = function () { location.hash = "#/academy"; };
      act.appendChild(ed);
      r.appendChild(act);
      tbody.appendChild(r);
    });
    tbl.appendChild(tbody);
    wrap.appendChild(tbl);
    host.appendChild(wrap);
  }

  function css() {
    if (document.getElementById("nur-hs-css")) return;
    var st = ce("style"); st.id = "nur-hs-css";
    st.textContent = [
      ".nur-hs{background:#fff;border:1px solid #e6dcc4;border-radius:18px;padding:14px;margin:14px 0}",
      ".nur-hs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}",
      ".nur-hs-title{margin:0;font-size:15px;font-weight:800;color:#3d3527}",
      ".nur-hs-acts{display:flex;gap:6px}",
      ".nur-hs-add{height:32px;min-height:32px;border-radius:10px;border:1px solid #e2d7bd;background:#f7f1e3;color:#7a5c14;font-size:12px;font-weight:700;padding:0 12px;cursor:pointer}",
      ".nur-hs-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}",
      ".nur-hs-table{display:table!important;width:100%;border-collapse:collapse;min-width:920px;font-size:12px}",
      ".nur-hs-table thead{display:table-header-group!important}.nur-hs-table tbody{display:table-row-group!important}.nur-hs-table tr{display:table-row!important}.nur-hs-table th{display:table-cell!important;background:#faf6ec;color:#6b6355;font-weight:700;text-align:right;padding:8px;white-space:nowrap;border-bottom:1px solid #eee3ca}",
      ".nur-hs-table td{display:table-cell!important;padding:8px;border-bottom:1px solid #f2ecdc;color:#3d3527;white-space:nowrap}",
      ".nur-hs-actions{text-align:center}",
      ".nur-hs-ic{height:28px;min-height:28px;border-radius:8px;border:1px solid #e2d7bd;background:#fff;font-size:11px;padding:0 8px;cursor:pointer;color:#7a5a2a}",
      ".nur-hs-table td::before,.nur-hs-table th::before{content:none!important;display:none!important}.nur-hs-table td,.nur-hs-table th{white-space:nowrap!important;min-width:96px;padding:8px 14px}.nur-hs-table td:first-child,.nur-hs-table th:first-child{min-width:150px}.nur-hs-empty{color:#8a7f66;font-size:13px;text-align:center;padding:16px 0}"
    ].join("");
    document.head.appendChild(st);
  }

  function run() {
    var hs = [].slice.call(document.querySelectorAll("h1,h2,h3,h4"));
    var general = null, logHead = null;
    hs.forEach(function (h) {
      var t = (h.textContent || "").trim();
      if (t === "البيانات العامة" || t === "البيانات العامة للطلاب") general = h;
      if (t === "السجل الزمني") logHead = h;
    });
    if (general && general.textContent.trim() !== "البيانات العامة للطلاب") general.textContent = "البيانات العامة للطلاب";

    if (document.querySelector(".nur-hs")) { host = document.querySelector(".nur-hs"); return; }
    var anchor = null;
    if (general) { anchor = general; for (var i = 0; i < 2; i++) anchor = anchor.parentElement || anchor; }
    else if (logHead) { anchor = logHead; for (var k = 0; k < 2; k++) anchor = anchor.parentElement || anchor; }
    if (!anchor || !anchor.parentElement) return;
    var card = ce("div", "nur-hs");
    anchor.parentElement.insertBefore(card, anchor.nextSibling);
    host = card; S.sig = "";
    load().then(render);
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(function () { css(); run(); }, 150); }

  function renameOnly() {
    var hs = document.querySelectorAll("h1,h2,h3,h4");
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || "").trim() === "البيانات العامة") { hs[i].textContent = "البيانات العامة للطلاب"; return; }
    }
  }

  function start() {
    css(); run();
    var n = 0;
    var iv = setInterval(function () { renameOnly(); if (++n > 30) clearInterval(iv); }, 500);
    setTimeout(function () { css(); run(); }, 900);
    setTimeout(function () { css(); run(); }, 2400);
    var root = document.getElementById("root");
    if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
