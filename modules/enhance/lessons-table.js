/* ============================================================
   lessons-table.js — جدول الحصص بشكل التطبيق القديم
   القديم: فلاتر (هذا الأسبوع · كل المعلمين · كل الطلاب) + زر حصة جديدة
   + زر تقارير الحصص + جدول: التاريخ · بداية الحصة · انتهاء الحصة · المعلم ·
   الطالب · الحصة/الباقة · المدة · الحساب · الحضور · القيمة · إجراءات.
   الموديول بيستبدل محتوى تبويب «الحصص» بالشكل ده، وبيقرأ الحصص من IndexedDB.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurLessonsTable) return;
  window.__nurLessonsTable = true;

  var S = { period: "week", teacher: "", student: "", lessons: [], teachers: [], students: [], academies: [], acadMode: false };
  var root = null, hidden = [], writing = false, origAdd = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }
  function money(v) { return num(Math.round(Number(v) || 0)) + " ج.م"; }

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
      S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
    });
  }

  function tName(id) { var t = S.teachers.filter(function (x) { return x.id === id; })[0]; return t ? t.name : "—"; }
  function aName(id) { var a = (S.academies || []).filter(function (x) { return x.id === id; })[0]; return a ? a.name : "—"; }
  function sName(id) { var t = S.students.filter(function (x) { return x.id === id; })[0]; return t ? t.name : "—"; }

  function endTime(start, mins) {
    if (!start) return "—";
    var p = String(start).split(":");
    var m = Number(p[0]) * 60 + Number(p[1]) + (Number(mins) || 0);
    m = ((m % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  }
  function fmtTime(t) {
    if (!t) return "—";
    var p = String(t).split(":"), h = Number(p[0]), mi = Number(p[1]);
    var suffix = h < 12 ? "ص" : "م";
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return num(h12) + ":" + num(pad(mi)) + " " + suffix;
  }
  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return num(Number(p[2])) + " " + months[Number(p[1]) - 1] + " " + num(p[0]);
  }
  function attLabel(a) {
    return { present: "حاضر", absent: "غائب", paid_absent: "غائب مدفوع", none: "غير مسجل" }[a] || "غير مسجل";
  }
  function calcLabel(c) { return c === "package" ? "بالباقة" : c === "free" ? "مجانية" : "بالساعة"; }

  function weekStart() {
    var d = new Date();
    var diff = (d.getDay() + 1) % 7; /* الأسبوع يبدأ السبت */
    d.setDate(d.getDate() - diff);
    return d;
  }
  function inPeriod(l) {
    if (S.period === "all") return true;
    var d = new Date(String(l.date) + "T00:00:00");
    if (S.period === "week") return d >= weekStart();
    if (S.period === "month") { var n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); }
    return true;
  }

  var CSS = [
    "#nur-lessons{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-lessons .lt-bar{display:flex;flex-wrap:nowrap;gap:4px;align-items:center;margin:0 0 10px;padding-bottom:2px}",
    "#nur-lessons select,#nur-lessons .lt-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:11px;padding:6px 7px;min-height:34px;cursor:pointer;white-space:nowrap;flex:0 0 auto;max-width:96px;text-overflow:ellipsis;overflow:hidden}",
    "#nur-lessons .lt-btn.pri{background:#ac822a;border-color:#ac822a;color:#fff}",
    "#nur-lessons .lt-seg{display:inline-flex;border:1px solid #e2d7bd;border-radius:10px;overflow:hidden;background:#fff}",
    "#nur-lessons .lt-seg button{border:0;background:transparent;font-family:inherit;font-size:10.5px;padding:6px 6px;min-height:34px;cursor:pointer;color:#5c5340;white-space:nowrap}",
    "#nur-lessons .lt-seg button.on{background:#f7f1e3;color:#7a5c14;font-weight:700}",
    "#nur-lessons .lt-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-lessons .lt-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}","#nur-lessons .lt-scroll::-webkit-scrollbar{height:8px}","#nur-lessons .lt-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}","#nur-lessons .lt-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    "#nur-lessons table{width:100%;border-collapse:collapse;font-size:12px;min-width:860px}",
    "#nur-lessons th{background:#fdfbf5;color:#7a7059;font-weight:600;text-align:right;padding:9px 8px;white-space:nowrap;border-bottom:1px solid #eee3ca}",
    "#nur-lessons td{padding:9px 8px;border-bottom:1px solid #f1e9d8;white-space:nowrap}",
    "#nur-lessons tr:last-child td{border-bottom:0}",
    "#nur-lessons .lt-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11px}",
    "#nur-lessons .lt-badge.ok{background:#eaf5ec;color:#1f6b3a}",
    "#nur-lessons .lt-badge.mut{background:#f4f1ea;color:#7a7059}",
    "#nur-lessons .lt-badge.gold{background:#f7f1e3;color:#7a5c14}",
    "#nur-lessons .lt-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}",
    "#nur-lessons .lt-note{margin:8px 0 0;font-size:11.5px;color:#7a7059}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-lessons-css")) return;
    var st = ce("style"); st.id = "nur-lessons-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";

    var bar = ce("div", "lt-bar");
    var seg = ce("div", "lt-seg");
    [["week", "هذا الأسبوع"], ["month", "هذا الشهر"], ["all", "كل الفترة"]].forEach(function (p) {
      var b = ce("button", S.period === p[0] ? "on" : null, p[1]);
      b.onclick = function () { S.period = p[0]; render(); };
      seg.appendChild(b);
    });
    bar.appendChild(seg);

    var ts = ce("select");
    ts.appendChild(ce("option", null, "كل المعلمين"));
    ts.firstChild.value = "";
    S.teachers.forEach(function (t) {
      var o = ce("option", null, t.name); o.value = t.id; ts.appendChild(o);
    });
    ts.value = S.teacher;
    ts.onchange = function () { S.teacher = ts.value; render(); };
    bar.appendChild(ts);

    var ss = ce("select");
    ss.appendChild(ce("option", null, "كل الطلاب"));
    ss.firstChild.value = "";
    S.students.forEach(function (t) {
      var o = ce("option", null, t.name); o.value = t.id; ss.appendChild(o);
    });
    ss.value = S.student;
    ss.onchange = function () { S.student = ss.value; render(); };
    bar.appendChild(ss);

    var add = ce("button", "lt-btn pri", "حصة جديدة");
    add.onclick = function () {
      if (origAdd && origAdd.isConnected && window.__nurOrigClick) window.__nurOrigClick(origAdd);
      else if (origAdd && origAdd.isConnected) origAdd.click();
      else location.hash = "#/calendar";
    };
    bar.appendChild(add);

    var rep = ce("button", "lt-btn", "تقارير الحصص");
    rep.onclick = function () { location.hash = "#/tools/reports"; };
    bar.appendChild(rep);
    root.appendChild(bar);

    var rows = S.lessons.filter(function (l) {
      return inPeriod(l) && (!S.teacher || l.teacher_id === S.teacher) && (!S.student || l.student_id === S.student);
    }).sort(function (a, b) {
      var x = String(a.date || "") + String(a.start_time || ""), y = String(b.date || "") + String(b.start_time || "");
      return y.localeCompare(x);
    });

    var card = ce("div", "lt-card");
    if (!rows.length) {
      card.appendChild(ce("div", "lt-empty", "لا توجد حصص في هذا الاختيار."));
    } else {
      var sc = ce("div", "lt-scroll");
      var tb = ce("table");
      var thead = ce("thead"), tr = ce("tr");
      var heads = ["التاريخ", "بداية الحصة", "انتهاء الحصة", "المعلم"];
      if (S.acadMode) heads.push("الأكاديمية");
      heads = heads.concat(["الطالب", "الحصة/الباقة", "المدة", "الحساب", "الحضور", "القيمة", "إجراءات"]);
      heads.forEach(function (h) {
        tr.appendChild(ce("th", null, h));
      });
      thead.appendChild(tr); tb.appendChild(thead);
      var tbody = ce("tbody");
      rows.forEach(function (l) {
        var r = ce("tr");
        r.appendChild(ce("td", null, fmtDate(l.date)));
        r.appendChild(ce("td", null, fmtTime(l.start_time)));
        r.appendChild(ce("td", null, fmtTime(endTime(l.start_time, l.duration_min))));
        r.appendChild(ce("td", null, tName(l.teacher_id)));
        if (S.acadMode) r.appendChild(ce("td", null, aName(l.academy_id)));
        r.appendChild(ce("td", null, sName(l.student_id)));
        r.appendChild(ce("td", null, l.calc_method === "package" ? "باقة" : "حصة"));
        r.appendChild(ce("td", null, num(Number(l.duration_min) || 0) + " د"));
        r.appendChild(ce("td", null, calcLabel(l.calc_method)));
        var tdA = ce("td");
        var done = l.status === "done" || l.status === "completed";
        var bd = ce("span", "lt-badge " + (done ? "ok" : "mut"), attLabel(l.attendance));
        tdA.appendChild(bd); r.appendChild(tdA);
        r.appendChild(ce("td", null, money(l.price)));
        var tdE = ce("td");
        var ed = ce("button", "lt-btn", "تعديل");
        ed.style.minHeight = "32px"; ed.style.padding = "4px 10px"; ed.style.fontSize = "11.5px";
        ed.onclick = function () {
          var found = null;
          document.querySelectorAll(".route-content button").forEach(function (b) {
            if (b === ed) return;
            if (/تعديل|حذف/.test(b.textContent) && b.offsetParent !== null) { if (!found) found = b; }
          });
          if (found) found.click(); else location.hash = "#/calendar";
        };
        tdE.appendChild(ed); r.appendChild(tdE);
        tbody.appendChild(r);
      });
      tb.appendChild(tbody);
      sc.appendChild(tb);
      card.appendChild(sc);
    }
    root.appendChild(card);
    var hint=ce("p","lt-note","اسحب الجدول أفقيًا لعرض بقية الأعمدة.");hint.style.margin="6px 0 0";root.appendChild(hint);
    root.appendChild(ce("p", "lt-note", "الحصص المتكررة تُسجَّل مرة واحدة لكل موعد، وتعديل أي حصة لا يغيّر الحصص السابقة."));
    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }

  function restore() {
    hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = h.disp; });
    hidden = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  function sync() {
    if (writing) return;
    var h = location.hash || "";
    var on = activeTab() === "الحصص" && (h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0);
    S.acadMode = h.indexOf("#/academies") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) return;
    restore();
    if (!origAdd) {
      var cand = Array.prototype.slice.call(document.querySelectorAll(".route-content button")).filter(function (b) { return /حصة جديدة/.test(b.textContent) && !b.closest('[id^="nur-"]'); })[0];
      if (cand) origAdd = cand;
    }
    injectCSS();
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      hidden.push({ el: ch, disp: ch.style.display });
      ch.style.display = "none";
    });
    root = ce("div"); root.id = "nur-lessons";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () {});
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
