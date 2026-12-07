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
  var S = { students: [], teachers: [], academies: [], lessons: [], sig: "" };
  var host = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function db() { return new Promise(function (res, rej) { window.__nurDB().then(res, rej); }); }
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
      S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
    });
  }
  function nm(list, id) { var x = list.filter(function (v) { return v.id === id; })[0]; return x ? (x.name || "") : ""; }


  /* كارت الطالب على الموبايل — نفس مكوّن شاشة الطلاب */
  var NSTATUS = { paused: "متوقف مؤقت", active: "نشط", inactive: "متوقف", stopped: "متوقف مؤقت", archived: "مؤرشف", pending: "قيد الانتظار" };
  var NFLAG = {
    "مصري": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="2" fill="#fff"/><rect width="3" height="0.667" fill="#ce1126"/><rect y="1.333" width="3" height="0.667" fill="#000"/><circle cx="1.5" cy="1" r="0.22" fill="#c09300"/></svg>',
    "سعودي": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="2" fill="#006c35"/></svg>',
    "سوداني": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="2" fill="#fff"/><rect width="3" height="0.667" fill="#d21034"/><rect y="1.333" width="3" height="0.667" fill="#000"/><path d="M0 0 L1.2 1 L0 2 Z" fill="#007229"/></svg>',
    "يمني": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="0.667" fill="#ce1126"/><rect y="0.667" width="3" height="0.667" fill="#fff"/><rect y="1.333" width="3" height="0.667" fill="#000"/></svg>'
  };
  var NICON = {
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5Z"/></svg>',
    ed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>'
  };
  function hsCard(st, idx) {
    var c = ce("div", "nsc");
    c.appendChild(ce("div", "nsc-av"));
    c.appendChild(ce("i", "nsc-num", num(String(idx))));
    c.appendChild(ce("div", "nsc-name", st.name || "بدون اسم"));
    var cnt = st.lessons != null ? st.lessons : S.lessons.filter(function (l) { return String(l.student_id) === String(st.id); }).length;
    /* كل ليبل+قيمة في سطر لوحده — مش نص متواصل */
    var det = ce("div", "nsc-det");
    [["عدد الحصص", num(String(cnt))], ["المحفوظ", st.memorized || "—"], ["هاتف الطالب", st.phone ? num(st.phone) : "—"]].forEach(function (kv) {
      var line = ce("div", "nsc-line");
      line.appendChild(ce("span", "nsc-k", kv[0] + ":"));
      line.appendChild(ce("span", "nsc-v", kv[1]));
      det.appendChild(line);
    });
    c.appendChild(det);
    var meta = ce("div", "nsc-meta");
    if (st.nationality) {
      var n = ce("span", "nsc-nat");
      n.innerHTML = "الجنسية: " + st.nationality + " " + (NFLAG[st.nationality] || "");
      meta.appendChild(n);
    }
    var sv = String(st.status || "").toLowerCase();
    if (sv) {
      meta.appendChild(ce("span", "nsc-lbl", "الحالة:"));
      meta.appendChild(ce("span", "nsc-st", NSTATUS[sv] || st.status));
    }
    c.appendChild(meta);
    var acts = ce("div", "nsc-acts");
    var wa = ce("button", "nsc-wa"); wa.type = "button"; wa.innerHTML = NICON.wa;
    wa.onclick = function () { if (st.phone) window.open("https://wa.me/" + String(st.phone).replace(/[^0-9]/g, ""), "_blank"); };
    var ed = ce("button", "nsc-ed"); ed.type = "button"; ed.innerHTML = NICON.ed;
    ed.onclick = function () {
      if (window.__nurOpenStudentForm) { window.__nurOpenStudentForm(st.name); return; }
      location.hash = "#/academy";
    };
    var dl = ce("button", "nsc-del"); dl.type = "button"; dl.innerHTML = NICON.del;
    dl.onclick = function () {
      if (!window.__nurDeleteStudentByName) { alert("مسار الحذف غير متاح في التطبيق"); return; }
      window.__nurDeleteStudentByName(st.name);
    };
    acts.appendChild(wa); acts.appendChild(ed); acts.appendChild(dl);
    c.appendChild(acts);
    return c;
  }

  window.__nurRefreshHomeStudents = function () { try { load().then(render).catch(function () { }); } catch (e) { } };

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
      /* الخانة الفاضية تبقى «—» زي جدول التطبيق التاني */
      cells.forEach(function (v) { var td = ce("td", null, (v === "" || v == null) ? "—" : v); td.style.setProperty("white-space", "nowrap", "important"); r.appendChild(td); });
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
    var cl = ce("div", "nur-hs-list");
    S.students.forEach(function (st, i) { cl.appendChild(hsCard(st, i + 1)); });
    host.appendChild(cl);
  }

  function css() {
    if (document.getElementById("nur-hs-css")) return;
    var st = ce("style"); st.id = "nur-hs-css";
    st.textContent = [
      ".nur-hs{background:#fff;border:1px solid #e6dcc4;border-radius:18px;padding:14px;margin:14px 0}",
      "@media(max-width:639px){.nur-hs{background:transparent!important;border:0!important;padding:0!important}.nur-hs-wrap{display:none!important}.nur-hs-list{display:flex!important;flex-direction:column!important;gap:14px!important;margin:28px 0 8px}",
      ".nsc{position:relative;background:#fff;border:1px solid #ece3cf;border-radius:16px;padding:10px 12px 8px;box-shadow:0 1px 3px rgba(0,0,0,.04);direction:rtl}",
      ".nsc-av{position:absolute;left:36px;top:-21px;width:47px;height:47px;border-radius:999px;background:#f4f3ef;border:2px solid #ddd9d0}",
      ".nsc-num{position:absolute;top:6px;right:8px;width:22px;height:22px;border-radius:999px;background:linear-gradient(135deg,#e3c158,#c9a13c);color:#3a2f16;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff;font-style:normal}",
      ".nsc-name{font-size:13.5px;font-weight:800;color:#3d3527;margin:0 0 4px;padding:8px 32px 0 68px}",
      ".nsc-det{font-size:11px;color:#8a7f6a;line-height:1.5;white-space:normal!important;letter-spacing:-0.1px;word-break:break-word}",
      ".nur-hs-list{display:none}",".nsc-line{display:flex;align-items:baseline;gap:6px;padding:1px 0}",".nsc-k{color:#8a7f6a;flex:0 0 auto}",".nsc-v{color:#3d3527;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis}",".nsc-meta{display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap}",
      ".nsc-nat{font-size:11.5px;color:#5c5341}.nsc-lbl{font-size:11.5px;color:#8a7f6a;margin-right:4px}",
      ".nsc-st{font-size:11px;font-weight:700;color:#8a6a1c;background:#f3ebcf;border:1px solid #e8dcbc;border-radius:6px;padding:2px 8px}",
      ".nsc-acts{display:flex;gap:14px;justify-content:flex-start;margin-top:6px;padding-top:6px;border-top:1px dashed #f0e8d4}",
      ".nsc-acts button{width:28px!important;height:28px!important;min-height:28px!important;max-height:28px!important;flex:0 0 28px!important;padding:0!important;border:0!important;background:transparent!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer}",
      ".nsc-acts button svg{width:15px!important;height:15px!important;display:block!important;stroke:currentColor!important}",
      ".nsc-acts .nsc-del{color:#d9534f}.nsc-acts .nsc-ed{color:#c9a13c}.nsc-acts .nsc-wa{color:#25a35a}}",
      ".nur-hs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}",
      ".nur-hs-title{margin:0;font-size:15px;font-weight:800;color:#3d3527}",
      ".nur-hs-acts{display:flex;gap:6px}",
      ".nur-hs-add{height:32px;min-height:32px;border-radius:10px;border:1px solid #e2d7bd;background:#f7f1e3;color:#7a5c14;font-size:12px;font-weight:700;padding:0 12px;cursor:pointer}",
      ".nur-hs-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}",
      ".nur-hs-table{display:table!important;width:100%;border-collapse:collapse;min-width:920px;font-size:12px}","@media(min-width:768px){.nur-hs-table{width:1015px!important;min-width:1015px!important;max-width:1015px!important}}",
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

    if (document.querySelector(".nur-hs")) { host = document.querySelector(".nur-hs"); return; }
    var anchor = null;
    if (general) { anchor = general; for (var i = 0; i < 2; i++) anchor = anchor.parentElement || anchor; }
    else if (logHead) { anchor = logHead; for (var k = 0; k < 2; k++) anchor = anchor.parentElement || anchor; }
    if (!anchor || !anchor.parentElement) return;
    var card = ce("div", "nur-hs");
    anchor.parentElement.insertBefore(card, anchor.nextSibling);
    host = card; S.sig = "";
    var tries = 0;
    (function attempt() {
      load().then(function () {
        if (!S.students.length && tries < 6) { tries++; setTimeout(attempt, 400); return; }
        render();
      }).catch(function () { if (tries < 12) { tries++; setTimeout(attempt, 500); } });
    })();
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(function () { css(); run(); }, 150); }

  function renameOnly() {
    var hs = document.querySelectorAll("h1,h2,h3,h4");
    for (var i = 0; i < hs.length; i++) {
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
