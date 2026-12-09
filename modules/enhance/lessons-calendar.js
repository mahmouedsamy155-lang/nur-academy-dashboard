/* lessons-calendar.js — تاب «الحصص»: تقويم زي القديم (يومي/أسبوعي/شهري) + ديالوج «حصة».
   مصدر واحد للبيانات: جدول lessons في التطبيق (نفس صفوف اللي القايمة والتقويم بيقروا منها).
   الحفظ بيولّد صف لكل تاريخ في السلسلة بنفس series_id — فالتقويم والجدول والحضور كلهم بيقروا نفس الصفوف. */
(function () {
  "use strict";
  if (window.__nurLessonsCal) return;
  window.__nurLessonsCal = true;

  var S = { mode: "day", anchor: new Date(), academy: "", teacher: "", student: "", filter: false };
  var DB = { lessons: [], academies: [], teachers: [], students: [] };
  var ROWS = [];
  var loaded = false;

  var CSS = [
    "body.nur-cal-own main > *:not(#nur-cal-wrap){display:none!important}",
    "#nur-cal-wrap{direction:rtl;padding:12px 14px 90px;font-family:Cairo,system-ui,sans-serif;color:#243024}",
    "#nur-cal-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}",
    "#nur-cal-nav{display:flex;align-items:center;gap:6px}",
    "#nur-cal-nav .arw{width:34px;height:34px;border:1px solid #e6dcc3;background:#fbf7ec;border-radius:9px;font-size:16px;font-weight:800;color:#3d3527;cursor:pointer;line-height:1}",
    "#nur-cal-title{min-width:170px;text-align:center;font-weight:800;font-size:15px}",
    "#nur-cal-modes{display:flex;align-items:center;gap:6px}",
    "#nur-cal-modes button{padding:8px 12px;border:1px solid #e6dcc3;background:#fbf7ec;border-radius:9px;font-size:12.5px;font-weight:700;color:#6b6355;cursor:pointer}",
    "#nur-cal-modes button.on{background:var(--gold,#c9a227);color:var(--gold-foreground,#2a2415);border-color:var(--gold,#c9a227)}",
    "#nur-cal-modes button.act{background:#fff}",
    "#nur-les-dlg .echo{display:block;margin:-2px 0 6px;font-size:11.5px;line-height:1.8;color:#8a7f6a;overflow:visible;white-space:normal}",
    "#nur-les-dlg .box h3{padding-inline-end:44px;margin-inline-end:0;line-height:1.5}",
    "#nur-cal-filter{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;padding:10px;border:1px solid #eee3ca;background:#fff;border-radius:10px;margin-bottom:10px}",
    "#nur-cal-filter label{display:block;font-size:11px;color:#8a8172;margin-bottom:4px}",
    "#nur-cal-filter select{width:100%;padding:8px;border:1px solid #e6dcc3;border-radius:8px;font-size:12.5px;background:#fff}",
    "#nur-cal-wrap .slots{border:1px solid #e6dcc3;border-radius:12px;overflow:hidden;background:#fff}",
    "#nur-cal-wrap .slot{display:flex;align-items:stretch;gap:10px;padding:6px 8px;border-bottom:1px solid #f2ecdc}",
    "#nur-cal-wrap .slot:last-child{border-bottom:0}",
    "#nur-cal-wrap .slot .t{width:82px;flex:0 0 82px;border:1px solid #eee3ca;background:#fbf7ec;border-radius:8px;font-size:11.5px;font-weight:800;color:#5b5344;cursor:pointer;padding:5px 0}",
    "#nur-cal-wrap .slot .body{flex:1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:28px}",
    "#nur-cal-wrap .free{font-size:11.5px;color:#8a8172}",
    "#nur-cal-wrap .les{display:flex;align-items:center;gap:8px;border:1px solid #e6dcc3;border-inline-start:3px solid var(--gold,#c9a227);border-radius:9px;padding:5px 9px;background:#fffdf7;font-size:12px;cursor:pointer;text-align:right}",
    "#nur-cal-wrap .les b{font-weight:800}",
    "#nur-cal-wrap .les small{color:#8a8172;font-size:10.5px}",
    "#nur-cal-wrap .chip{padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700}",
    "#nur-cal-wrap .c-present{background:#e6f3e8;color:#1f6b34}",
    "#nur-cal-wrap .c-absent{background:#fbe6e4;color:#a12b20}",
    "#nur-cal-wrap .c-wait{background:#fdf1d8;color:#8a5a10}",
    "#nur-cal-wrap .c-none{background:#f0ece1;color:#6b6355}",
    "#nur-cal-wrap .week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}",
    "#nur-cal-wrap .wday{border:1px solid #e6dcc3;border-radius:10px;background:#fff;padding:8px;min-height:120px}",
    "#nur-cal-wrap .wday h4{margin:0 0 6px;font-size:12px;color:#6b6355}",
    "#nur-cal-wrap .wday .les{margin-bottom:6px;display:block}",
    "#nur-cal-wrap .month{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}",
    "#nur-cal-wrap .mcell{border:1px solid #eee3ca;border-radius:9px;background:#fff;min-height:76px;padding:6px;font-size:11px}",
    "#nur-cal-wrap .mcell.today{border-color:var(--gold,#c9a227);box-shadow:0 0 0 2px #f6ecc9 inset}",
    "#nur-cal-wrap .mcell .d{font-weight:800;color:#6b6355;margin-bottom:4px}",
    "#nur-cal-wrap .mcell .dot{display:block;color:#3d3527;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#nur-cal-wrap .empty{padding:26px;text-align:center;color:#8a8172;font-size:12.5px;background:#fff;border:1px dashed #e6dcc3;border-radius:10px}",
    "#nur-les-dlg{position:fixed;inset:0;background:rgba(20,25,20,.45);display:none;align-items:flex-start;justify-content:center;z-index:9999;padding:14px;overflow:auto}",
    "#nur-les-dlg.on{display:flex}",
    "#nur-les-dlg .box{background:#fff;border-radius:14px;padding:14px 14px 12px;width:min(560px,96vw);max-height:calc(100vh - 28px);display:flex;flex-direction:column;overflow:hidden;position:relative;margin:auto}",
    "#nur-les-dlg .dbody{flex:1 1 auto;overflow-y:auto;overflow-x:hidden;min-height:0;-webkit-overflow-scrolling:touch}",
    "#nur-les-dlg .foot{position:static!important;flex:0 0 auto}",
    "#nur-les-dlg h3{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#nur-les-dlg .x{width:32px!important;height:32px!important;min-height:32px!important;top:10px;inset-inline-end:10px}",
    "#nur-les-dlg .sw button{width:44px!important;height:24px!important;min-height:24px!important;padding:0}",
    "#nur-les-dlg .sw button i{background:#fffdf7;border:1px solid #c9a227;box-shadow:0 1px 2px rgba(0,0,0,.25)}",
    "#nur-cal-wrap .dlist{display:flex;flex-direction:column;gap:8px}",
    "#nur-cal-wrap .dcard{border:1px solid #e6dcc3;border-radius:12px;background:#fff;padding:10px}",
    "#nur-cal-wrap .dhead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}",
    "#nur-cal-wrap .dtitle{font-size:12.5px;font-weight:800;color:#3d3527}",
    "#nur-cal-wrap .plus{width:32px;height:32px;flex:0 0 32px;border:1px solid #e6dcc3;background:#fbf7ec;border-radius:9px;font-size:18px;font-weight:800;line-height:1;color:#3d3527;cursor:pointer}",
    "#nur-cal-wrap .dcard .les{width:100%;margin-bottom:6px;display:flex;flex-wrap:wrap;gap:5px}",
    "#nur-cal-wrap .les .sep{color:#c9b98f;font-weight:800}",
    "#nur-les-dlg .fmsg{display:block;color:#a12b20;font-size:11px;font-weight:800;margin:2px 0 0}",
    "#nur-les-dlg .foot button.lock{opacity:.55}",
    "#nur-cal-wrap .monthwrap{overflow-x:auto;-webkit-overflow-scrolling:touch}",
    "#nur-cal-wrap .mhead{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-bottom:4px}",
    "#nur-cal-wrap .mhead span{font-size:10.5px;font-weight:800;color:#8a8172;text-align:center;white-space:nowrap;overflow:hidden}",
    "#nur-cal-wrap .mcell{min-width:0}",
    "#nur-cal-wrap .mcell .dot{max-width:100%;overflow:hidden;text-overflow:ellipsis}",
    /* الموبايل: شريط الأدوات يلف بدل ما يطلع برة الشاشة، والأسبوع والشهر يسحروا أفقيًا بعمود مقروء */
    "@media (max-width:480px){#nur-cal-wrap{padding:10px 10px 90px}#nur-cal-head{flex-direction:column;align-items:stretch;gap:6px}#nur-cal-nav{justify-content:space-between}#nur-cal-title{min-width:0;flex:1 1 auto;font-size:13.5px}#nur-cal-modes{flex-wrap:wrap;gap:5px;justify-content:space-between}#nur-cal-modes button{padding:7px 9px;font-size:12px;flex:1 1 auto;min-width:0}}",
    "@media (max-width:640px){#nur-cal-wrap .week{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:132px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:6px}#nur-cal-wrap .wday{min-height:140px;min-width:0}#nur-cal-wrap .wday h4{font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#nur-cal-wrap .wday .les{white-space:normal;word-break:break-word}#nur-cal-wrap .monthwrap .month{grid-template-columns:repeat(7,64px);width:max-content}#nur-cal-wrap .monthwrap .mhead{grid-template-columns:repeat(7,64px);width:max-content}#nur-cal-wrap .mcell{min-height:86px}}",
    "#nur-les-dlg h3{margin:0 0 4px;font-size:15px;padding-inline-end:34px}",
    "#nur-les-dlg .x{position:absolute;top:10px;inset-inline-end:10px;width:30px;height:30px;border-radius:8px;border:1px solid #e6dcc3;background:#fbf7ec;font-size:15px;font-weight:800;color:#6b6355;cursor:pointer;line-height:1}",
    "#nur-les-dlg label{display:block;font-size:11.5px;color:#6b6355;margin:6px 0 3px;overflow:visible}",
    "#nur-les-dlg input,#nur-les-dlg select,#nur-les-dlg textarea{width:100%;padding:7px;border:1px solid #e6dcc3;border-radius:8px;font-size:12.5px;font-family:inherit;background:#fff}",
    "#nur-les-dlg textarea{min-height:52px;resize:vertical}",
    "#nur-les-dlg .wd{display:flex;flex-wrap:wrap;gap:5px}",
    "#nur-les-dlg .wd button{padding:6px 9px;border:1px solid #e6dcc3;border-radius:999px;background:#fbf7ec;font-size:11.5px;font-weight:700;color:#6b6355;cursor:pointer}",
    "#nur-les-dlg .wd button.on{background:var(--gold,#c9a227);color:var(--gold-foreground,#2a2415);border-color:var(--gold,#c9a227)}",
    "#nur-les-dlg .sw{display:flex;align-items:center;gap:8px;margin-top:6px}",
    "#nur-les-dlg .sw button{width:44px;height:24px;border-radius:999px;border:1px solid #e6dcc3;background:#f0ece1;position:relative;cursor:pointer}",
    "#nur-les-dlg .sw button i{position:absolute;top:2px;inset-inline-start:2px;width:18px;height:18px;border-radius:50%;background:#fff;border:1px solid #e0d6bd;transition:none}",
    "#nur-les-dlg .sw button.on{background:var(--gold,#c9a227);border-color:var(--gold,#c9a227)}",
    "#nur-les-dlg .sw button.on i{inset-inline-start:22px}",
    "#nur-les-dlg .foot{display:flex;gap:8px;margin-top:10px;position:sticky;bottom:-12px;background:#fff;padding:8px 0 4px;border-top:1px solid #f0e9d8}",
    "#nur-les-dlg .foot button{flex:1;padding:10px;border-radius:9px;border:1px solid #e6dcc3;background:#fbf7ec;font-weight:800;font-size:13px;cursor:pointer}",
    "#nur-les-dlg .foot button.go{background:var(--gold,#c9a227);color:var(--gold-foreground,#2a2415);border-color:var(--gold,#c9a227)}",
    "#nur-les-dlg .del{width:100%;margin-top:8px;padding:9px;border-radius:9px;border:1px solid #f0c9c4;background:#fdf3f2;color:#a12b20;font-weight:800;font-size:12.5px;cursor:pointer}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-cal-css")) return;
    var s = document.createElement("style");
    s.id = "nur-cal-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
  function parseIso(s) {
    var p = String(s || "").slice(0, 10).split("-");
    if (p.length < 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function sameDay(a, b) { return a && b && iso(a) === iso(b); }
  var DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var WD_ORDER = [6, 0, 1, 2, 3, 4, 5];  /* السبت · الأحد · الاثنين · الثلاثاء · الأربعاء · الخميس · الجمعة */
  function ar(n) { return Number(n).toLocaleString("ar-EG", { useGrouping: false }); }
  function hm(t) {
    var p = String(t || "").split(":");
    var h = Number(p[0]), m = Number(p[1] || 0);
    if (!isFinite(h)) return "—";
    var suf = h < 12 ? "ص" : "م";
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(p2(h12)) + ":" + ar(p2(m)) + " " + suf;
  }
  function toMin(t) { var p = String(t || "").split(":"); return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0); }
  function fromMin(m) { m = ((m % 1440) + 1440) % 1440; return p2(Math.floor(m / 60)) + ":" + p2(m % 60); }

  var SLOTS = (function () {
    var out = [];
    for (var m = 10 * 60; m <= 19 * 60; m += 30) out.push(fromMin(m));
    return out;
  })();

  function onCal() { return /^\/calendar/.test((location.hash || "").replace(/^#/, "") || location.pathname); }

  /* ---------- بيانات ---------- */
  function norm(l) {
    var t = l.time || l.start_time || l.startTime || "";
    var dur = Number(l.duration || l.duration_min || l.durationMin || 0);
    if (!dur && l.end_time) dur = toMin(l.end_time) - toMin(t);
    if (!dur) dur = 30;
    return {
      raw: l, id: l.id, seriesId: l.series_id || l.seriesId || l.id,
      date: String(l.date || "").slice(0, 10), time: t, endTime: l.end_time || fromMin(toMin(t) + dur),
      duration: dur,
      academyId: l.academy_id || l.academyId || "", teacherId: l.teacher_id || l.teacherId || "",
      studentId: l.student_id || l.studentId || "",
      attendance: l.attendance || "none",
      trial: !!(l.trial || l.is_trial),
      kind: l.kind || (l.is_trial ? "trial" : "normal"),
      billing: l.billing || "package",
      repeat: l.repeat || "none",
      weekdays: Array.isArray(l.weekdays) ? l.weekdays.map(Number) : [],
      until: String(l.until || "").slice(0, 10),
      notes: l.notes || ""
    };
  }

  function load() {
    return window.__nurDB().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction("rows", "readonly");
        var st = tx.objectStore("rows");
        var rq = st.getAll();
        rq.onsuccess = function () {
          ROWS = rq.result || [];
          var by = { lessons: [], academies: [], teachers: [], students: [] };
          ROWS.forEach(function (r) {
            if (by[r.table]) by[r.table].push(r.value);
          });
          DB = by;
          DB.lessons = by.lessons.map(norm);
          loaded = true;
          res(true);
        };
        rq.onerror = function () { res(false); };
      });
    });
  }

  function nameOf(list, id) {
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return list[i].name || list[i].id;
    return "";
  }
  function academyOf(l) { return l.academyId || (DB.students.filter(function (s) { return s.id === l.studentId; })[0] || {}).academy_id || ""; }
  function teacherOf(l) { return l.teacherId || (DB.students.filter(function (s) { return s.id === l.studentId; })[0] || {}).teacher_id || ""; }

  function visible() {
    return DB.lessons.filter(function (l) {
      if (S.academy && academyOf(l) !== S.academy) return false;
      if (S.teacher && teacherOf(l) !== S.teacher) return false;
      if (S.student && l.studentId !== S.student) return false;
      return true;
    });
  }
  function lessonsOn(d) {
    var k = iso(d);
    return visible().filter(function (l) { return l.date === k; })
      .sort(function (a, b) { return toMin(a.time) - toMin(b.time); });
  }

  function chip(l) {
    var map = {
      present: ["حاضر", "c-present"], paid_absent: ["غياب بأجر", "c-absent"], absent_paid: ["غياب بأجر", "c-absent"],
      unpaid_absent: ["غياب بدون أجر", "c-absent"], absent: ["غياب بدون أجر", "c-absent"],
      waiting: ["انتظار", "c-wait"], pending: ["انتظار", "c-wait"], none: ["غير مسجل", "c-none"], "": ["غير مسجل", "c-none"]
    };
    var m = map[l.attendance] || ["غير مسجل", "c-none"];
    return el("span", "chip " + m[1], m[0]);
  }

  function lessonCard(l) {
    var b = el("button", "les");
    b.type = "button";
    /* الوقت مرة واحدة بس وبعده « · » بين كل جزء */
    b.appendChild(el("b", null, hm(l.time)));
    b.appendChild(el("span", "sep", "·"));
    b.appendChild(el("span", null, nameOf(DB.students, l.studentId) || "—"));
    var acName = nameOf(DB.academies, academyOf(l)) || nameOf(DB.teachers, teacherOf(l)) || "";
    if (acName) { b.appendChild(el("span", "sep", "·")); b.appendChild(el("small", null, acName)); }
    b.appendChild(el("span", "sep", "·"));
    b.appendChild(chip(l));
    if (l.trial) b.appendChild(el("small", null, "تجريبية"));
    b.onclick = function (ev) { ev.stopPropagation(); lessonDialog(l, true); };
    return b;
  }

  /* ---------- رسم ---------- */
  function title() {
    if (S.mode === "month") return MONTHS[S.anchor.getMonth()] + " " + ar(S.anchor.getFullYear());
    if (S.mode === "week") { var w = startOfWeek(S.anchor); return "أسبوع " + ar(w.getDate()) + "/" + ar(w.getMonth() + 1) + "/" + ar(w.getFullYear()); }
    return DAYS[S.anchor.getDay()] + " " + ar(S.anchor.getDate()) + "/" + ar(S.anchor.getMonth() + 1) + "/" + ar(S.anchor.getFullYear());
  }

  function shift(n) {
    if (S.mode === "month") S.anchor = new Date(S.anchor.getFullYear(), S.anchor.getMonth() + n, 1);
    else if (S.mode === "week") S.anchor = addDays(S.anchor, 7 * n);
    else S.anchor = addDays(S.anchor, n);
    render();
  }

  function startOfWeek(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var diff = (x.getDay() + 1) % 7;      /* السبت بداية الأسبوع */
    return addDays(x, -diff);
  }

  function render() {
    css();
    document.body.classList.add("nur-cal-own");
    var old = document.getElementById("nur-cal-wrap");
    if (old) old.remove();
    var wrap = el("div"); wrap.id = "nur-cal-wrap";
    var host = document.querySelector("main") || document.body;

    var head = el("div"); head.id = "nur-cal-head";
    var nav = el("div"); nav.id = "nur-cal-nav";
    var prev = el("button", "arw", "‹"); prev.setAttribute("aria-label", "السابق"); prev.onclick = function () { shift(-1); };
    var next = el("button", "arw", "›"); next.setAttribute("aria-label", "التالي"); next.onclick = function () { shift(1); };
    var ttl = el("div", null, title()); ttl.id = "nur-cal-title";
    nav.appendChild(prev); nav.appendChild(ttl); nav.appendChild(next);
    head.appendChild(nav);

    var modes = el("div"); modes.id = "nur-cal-modes";
    [["day", "يومي"], ["week", "أسبوعي"], ["month", "شهري"]].forEach(function (m) {
      var b = el("button", S.mode === m[0] ? "on" : "", m[1]);
      b.onclick = function () { S.mode = m[0]; render(); };
      modes.appendChild(b);
    });
    var bToday = el("button", "act", "اليوم");
    bToday.onclick = function () { S.anchor = new Date(); render(); };
    var bFilter = el("button", S.filter ? "on" : "act", "فلتر");
    bFilter.onclick = function () { S.filter = !S.filter; render(); };
    var bAdd = el("button", "on", "إضافة حصة");
    bAdd.onclick = function () { lessonDialog(null, false); };
    modes.appendChild(bToday); modes.appendChild(bFilter); modes.appendChild(bAdd);
    head.appendChild(modes);
    wrap.appendChild(head);

    if (S.filter) wrap.appendChild(filterCard());

    if (S.mode === "day") wrap.appendChild(dayView());
    else if (S.mode === "week") wrap.appendChild(isNarrow() ? weekList() : weekView());
    else wrap.appendChild(isNarrow() ? monthList() : monthView());

    host.appendChild(wrap);
  }

  function filterCard() {
    var f = el("div"); f.id = "nur-cal-filter";
    function pick(label, items, key, allLabel) {
      var d = el("div");
      d.appendChild(el("label", null, label));
      var s = el("select");
      var o0 = el("option", null, allLabel); o0.value = ""; s.appendChild(o0);
      items.forEach(function (it) {
        var o = el("option", null, it.name || it.id); o.value = it.id;
        if (String(S[key]) === String(it.id)) o.selected = true;
        s.appendChild(o);
      });
      s.onchange = function () { S[key] = s.value; render(); };
      d.appendChild(s);
      return d;
    }
    f.appendChild(pick("الأكاديمية", DB.academies, "academy", "كل الأكاديميات"));
    var teachers = DB.teachers.filter(function (t) { return !S.academy || (t.academy_id || t.academyId) === S.academy; });
    f.appendChild(pick("المعلم", teachers, "teacher", "كل المعلمين"));
    var students = DB.students.filter(function (s) {
      if (S.academy && (s.academy_id || s.academyId) !== S.academy) return false;
      if (S.teacher && (s.teacher_id || s.teacherId) !== S.teacher) return false;
      return true;
    });
    f.appendChild(pick("الطالب", students, "student", "كل الطلاب"));
    return f;
  }

  function dayView() {
    var list = lessonsOn(S.anchor);
    var box = el("div", "slots");
    SLOTS.forEach(function (slot) {
      var row = el("div", "slot");
      var b = el("button", "t", hm(slot));
      b.title = "إضافة حصة في هذا الوقت";
      b.onclick = function () { lessonDialog({ date: iso(S.anchor), time: slot }, false); };
      row.appendChild(b);
      var body = el("div", "body");
      var here = list.filter(function (l) { return Math.floor(toMin(l.time) / 30) === Math.floor(toMin(slot) / 30); });
      if (!here.length) body.appendChild(el("span", "free", "متاح"));
      else here.forEach(function (l) { body.appendChild(lessonCard(l)); });
      /* الخانة كلها قابلة للضغط: فاضية → إضافة حصة بالتاريخ والوقت بتاع الخانة */
      body.style.cursor = "pointer";
      body.onclick = function (ev) {
        var t = ev.target;
        if (t && t.closest && t.closest("button.les")) return;
        lessonDialog({ date: iso(S.anchor), time: slot }, false);
      };
      row.appendChild(body);
      box.appendChild(row);
    });
    return box;
  }

  function weekView() {
    var start = startOfWeek(S.anchor);
    var g = el("div", "week");
    for (var i = 0; i < 7; i++) {
      var d = addDays(start, i);
      var c = el("div", "wday");
      c.appendChild(el("h4", null, DAYS[d.getDay()] + " " + ar(d.getDate()) + "/" + ar(d.getMonth() + 1)));
      var ls = lessonsOn(d);
      if (!ls.length) c.appendChild(el("span", "free", "لا توجد حصص"));
      else ls.forEach(function (l) { c.appendChild(lessonCard(l)); });
      g.appendChild(c);
    }
    return g;
  }

  /* الموبايل زي القديم: كروت أيام تحت بعض بعرض الشاشة، كل كارت فيه التاريخ و«+» */
  function isNarrow() { try { return window.matchMedia("(max-width:700px)").matches; } catch (e) { return window.innerWidth <= 700; } }
  function dayCardRow(d) {
    var card = el("div", "dcard");
    var hd = el("div", "dhead");
    hd.appendChild(el("span", "dtitle", DAYS[d.getDay()] + " " + ar(d.getDate()) + "/" + ar(d.getMonth() + 1)));
    var plus = el("button", "plus", "+");
    plus.type = "button";
    plus.setAttribute("aria-label", "إضافة حصة في " + DAYS[d.getDay()] + " " + ar(d.getDate()) + "/" + ar(d.getMonth() + 1));
    plus.onclick = function () { lessonDialog({ date: iso(d), time: "16:00" }, false); };
    hd.appendChild(plus);
    card.appendChild(hd);
    var ls = lessonsOn(d);
    if (!ls.length) card.appendChild(el("span", "free", "لا توجد حصص"));
    else ls.forEach(function (l) { card.appendChild(lessonCard(l)); });
    return card;
  }
  function weekList() {
    var st = startOfWeek(S.anchor), box = el("div", "dlist");
    for (var i = 0; i < 7; i++) box.appendChild(dayCardRow(addDays(st, i)));
    return box;
  }
  function monthList() {
    var y = S.anchor.getFullYear(), m = S.anchor.getMonth(), days = new Date(y, m + 1, 0).getDate();
    var box = el("div", "dlist");
    for (var d = 1; d <= days; d++) box.appendChild(dayCardRow(new Date(y, m, d)));
    return box;
  }

  function monthView() {
    var y = S.anchor.getFullYear(), m = S.anchor.getMonth();
    var first = new Date(y, m, 1);
    var lead = (first.getDay() + 1) % 7;
    var days = new Date(y, m + 1, 0).getDate();
    var wrapM = el("div", "monthwrap");
    var mhead = el("div", "mhead");
    WD_ORDER.forEach(function (n) { mhead.appendChild(el("span", null, DAYS[n])); });
    wrapM.appendChild(mhead);
    var g = el("div", "month");
    for (var i = 0; i < lead; i++) g.appendChild(el("div", "mcell"));
    var today = new Date();
    for (var day = 1; day <= days; day++) {
      var d = new Date(y, m, day);
      var c = el("div", "mcell" + (sameDay(d, today) ? " today" : ""));
      c.appendChild(el("div", "d", ar(day)));
      var ls = lessonsOn(d);
      ls.slice(0, 3).forEach(function (l) {
        var b = el("button", "dot", hm(l.time) + " · " + (nameOf(DB.students, l.studentId) || "—"));
        b.style.cssText = "border:0;background:none;padding:0;font-size:10.5px;cursor:pointer;color:#3d3527";
        b.onclick = function () { lessonDialog(l, true); };
        c.appendChild(b);
      });
      if (ls.length > 3) c.appendChild(el("small", null, "+" + ar(ls.length - 3)));
      g.appendChild(c);
    }
    wrapM.appendChild(g);
    return wrapM;
  }

  /* ---------- ديالوج «حصة» ---------- */
  var MAXDATES = 200;
  function repeatDates(base) {
    var start = parseIso(base.date);
    if (!start) return [];
    var rep = String(base.repeat || "none");
    var first = iso(start);
    if (rep === "none" || !rep) return [first];
    var until = parseIso(base.until);
    var limit = until || (function () {
      var e = new Date(start.getTime());
      if (rep === "daily") e.setDate(e.getDate() + 29);
      else if (rep === "weekly") e.setDate(e.getDate() + 8 * 7);
      else e.setMonth(e.getMonth() + 12);
      return e;
    })();
    var out = [], guard = 0;
    if (rep === "daily") {
      var d = new Date(start.getTime());
      while (d <= limit && out.length < MAXDATES && guard++ < 4000) { out.push(iso(d)); d.setDate(d.getDate() + 1); }
      return out;
    }
    if (rep === "weekly") {
      var wd = (base.weekdays || []).map(Number).filter(function (n) { return n >= 0 && n <= 6; });
      if (!wd.length) wd = [start.getDay()];
      var c = new Date(start.getTime());
      while (c <= limit && out.length < MAXDATES && guard++ < 4000) {
        if (wd.indexOf(c.getDay()) > -1) out.push(iso(c));
        c.setDate(c.getDate() + 1);
      }
      return out.length ? out : [first];
    }
    if (rep === "monthly") {
      var m = new Date(start.getTime());
      while (m <= limit && out.length < MAXDATES && guard++ < 4000) { out.push(iso(m)); m.setMonth(m.getMonth() + 1); }
      return out;
    }
    return [first];
  }

  function dialog(titleText, build) {
    var d = document.getElementById("nur-les-dlg");
    if (d) d.remove();
    d = el("div"); d.id = "nur-les-dlg"; d.className = "on";
    var box = el("div", "box");
    var x = el("button", "x", "✕");
    x.setAttribute("aria-label", "إغلاق");
    x.onclick = function () { d.remove(); };
    box.appendChild(x);
    box.appendChild(el("h3", null, titleText));
    build(box, function () { d.remove(); });
    /* المحتوى في حاوية بتسكرول لوحدها والفوتر تحت ثابت —
       قبل كده صف «أيام الأسبوع» كان بيتدفن تحت زرار الحفظ والضغط بيرجع على الفوتر */
    var bodyEl = el("div", "dbody"), footEl = null;
    [].slice.call(box.children).forEach(function (c) {
      if (c.classList.contains("x") || c.tagName === "H3") return;
      if (c.classList.contains("foot")) { footEl = c; return; }
      bodyEl.appendChild(c);
    });
    box.appendChild(bodyEl);
    if (footEl) box.appendChild(footEl);
    d.appendChild(box);
    d.onclick = function (e) { if (e.target === d) d.remove(); };
    document.body.appendChild(d);
    return d;
  }

  function saveRows(rows) {
    return window.__nurDB().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        rows.forEach(function (r) { st.put(r); });
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    });
  }
  function deleteRows(keys) {
    return window.__nurDB().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        keys.forEach(function (k) { st.delete(k); });
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    });
  }

  function siblingsOf(l) {
    var sid = l.seriesId || l.id;
    return DB.lessons.filter(function (x) { return (x.seriesId || x.id) === sid; });
  }

  function lessonDialog(seed, isEdit) {
    var cur = seed && seed.raw ? seed : null;
    var base = isEdit && cur ? cur : null;
    var start = seed && seed.date ? seed.date : iso(new Date());
    var time0 = seed && seed.time ? seed.time : "16:00";

    dialog("حصة", function (box, close) {
      function field(label) { var l = el("label", null, label); box.appendChild(l); return l; }
      var academySel, teacherSel, studentSel;

      var dIn = el("input"); dIn.type = "date"; dIn.value = base ? base.date : start;
      var tIn = el("input"); tIn.type = "time"; tIn.value = base ? base.time : time0;
      var eIn = el("input"); eIn.type = "time";
      eIn.value = base ? (base.endTime || fromMin(toMin(base.time) + base.duration)) : fromMin(toMin(time0) + 30);

      academySel = el("select");
      var a0 = el("option", null, "اختر..."); a0.value = ""; academySel.appendChild(a0);
      DB.academies.forEach(function (a) {
        var o = el("option", null, a.name || a.id); o.value = a.id;
        if (base && academyOf(base) === a.id) o.selected = true;
        academySel.appendChild(o);
      });

      teacherSel = el("select");
      studentSel = el("select");

      function fillTeachers() {
        var ac = academySel.value;
        var list = DB.teachers.filter(function (t) { return !ac || (t.academy_id || t.academyId) === ac; });
        teacherSel.innerHTML = "";
        var o0 = el("option", null, "اختر..."); o0.value = ""; teacherSel.appendChild(o0);
        list.forEach(function (t) {
          var o = el("option", null, t.name || t.id); o.value = t.id;
          if (base && teacherOf(base) === t.id) o.selected = true;
          teacherSel.appendChild(o);
        });
        fillStudents();
      }
      function fillStudents() {
        var ac = academySel.value, te = teacherSel.value;
        var list = DB.students.filter(function (s) {
          if (ac && (s.academy_id || s.academyId) !== ac) return false;
          if (te && (s.teacher_id || s.teacherId) !== te) return false;
          return true;
        });
        studentSel.innerHTML = "";
        var o0 = el("option", null, "اختر..."); o0.value = ""; studentSel.appendChild(o0);
        list.forEach(function (s) {
          var o = el("option", null, s.name || s.id); o.value = s.id;
          if (base && base.studentId === s.id) o.selected = true;
          studentSel.appendChild(o);
        });
      }
      academySel.onchange = fillTeachers;
      teacherSel.onchange = fillStudents;
      fillTeachers();

      var durIn = el("input"); durIn.type = "number"; durIn.min = "1"; durIn.step = "1";
      durIn.value = String(base ? base.duration : 30);

      var bill = el("select");
      [["hour", "بالساعة"], ["package", "بالباقة"], ["week", "بالأسبوع"], ["month", "بالشهر"]].forEach(function (p) {
        var o = el("option", null, p[1]); o.value = p[0];
        if ((base ? base.billing : "package") === p[0]) o.selected = true;
        bill.appendChild(o);
      });

      var rep = el("select");
      [["none", "بدون"], ["daily", "يومي"], ["weekly", "أسبوعي"], ["monthly", "شهري"]].forEach(function (p) {
        var o = el("option", null, p[1]); o.value = p[0];
        if ((base ? base.repeat : "weekly") === p[0]) o.selected = true;
        rep.appendChild(o);
      });

      var wdWrap = el("div", "wd");
      var picked = (base && base.weekdays && base.weekdays.length) ? base.weekdays.slice() : [];
      WD_ORDER.forEach(function (n) {
        var b = el("button", picked.indexOf(n) > -1 ? "on" : "", DAYS[n]);
        b.type = "button";
        b.onclick = function () {
          var i = picked.indexOf(n);
          if (i > -1) picked.splice(i, 1); else picked.push(n);
          b.className = picked.indexOf(n) > -1 ? "on" : "";
        };
        wdWrap.appendChild(b);
      });

      var untilIn = el("input"); untilIn.type = "date"; untilIn.value = base ? (base.until || "") : "";

      var swWrap = el("div", "sw");
      var trial = !!(base && base.trial);
      var sw = el("button", trial ? "on" : "");
      sw.type = "button"; sw.setAttribute("aria-label", "حصة تجريبية");
      sw.appendChild(el("i"));
      var swTxt = el("span", null, trial ? "نعم" : "لا");
      sw.onclick = function () {
        trial = !trial;
        sw.className = trial ? "on" : "";
        swTxt.textContent = trial ? "نعم" : "لا";
      };
      swWrap.appendChild(sw); swWrap.appendChild(swTxt);

      var notes = el("textarea"); notes.value = base ? base.notes : "";

      /* ترتيب الحقول زي القديم بالحرف */
      field("الأكاديمية"); box.appendChild(academySel);
      field("المعلم (المرتبطون بالأكاديمية)"); box.appendChild(teacherSel);
      field("الطالب (المرتبطون بالمعلم هنا)"); box.appendChild(studentSel);
      var dEcho = el("small", "echo"); var tEcho = el("small", "echo"); var durEcho = el("small", "echo");
      field("التاريخ"); box.appendChild(dIn); box.appendChild(dEcho);
      field("الوقت"); box.appendChild(tIn); box.appendChild(tEcho);
      field("المدة"); box.appendChild(durIn); box.appendChild(durEcho);
      /* صدى بالأرقام العربي جنب الحقول الأصلية (منتقي التاريخ/الوقت بيرسم أرقام لاتيني دايمًا) */
      function arDate(v) {
        var m = String(v || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return "";
        var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return DAYS[d.getDay()] + " " + ar(d.getDate()) + " " + MONTHS[d.getMonth()] + " " + ar(d.getFullYear());
      }
      function syncEcho() {
        dEcho.textContent = arDate(dIn.value);
        tEcho.textContent = tIn.value ? hm(tIn.value) : "";
        durEcho.textContent = durIn.value ? ar(durIn.value) + " دقيقة" : "";
      }
      dIn.onchange = syncEcho; tIn.onchange = function () { syncEndFromDur(); syncEcho(); };
      durIn.oninput = function () { syncEndFromDur(); syncEcho(); };
      syncEcho();
      field("طريقة الحساب"); box.appendChild(bill);
      field("التكرار"); box.appendChild(rep);
      var wdLabel = field("أيام الأسبوع"); box.appendChild(wdWrap);
      var untilLabel = field("حتى تاريخ"); box.appendChild(untilIn);
      field("حصة تجريبية"); box.appendChild(swWrap);
      field("ملاحظات"); box.appendChild(notes);

      /* أيام الأسبوع و«حتى تاريخ» بيظهروا بس لما التكرار أسبوعي/يومي/شهري (مش «بدون») */
      function syncRep() {
        var weekly = rep.value === "weekly";
        wdLabel.style.display = weekly ? "" : "none";
        wdWrap.style.display = weekly ? "" : "none";
        var rep2 = rep.value !== "none";
        untilLabel.style.display = rep2 ? "" : "none";
        untilIn.style.display = rep2 ? "" : "none";
      }
      rep.onchange = syncRep;
      syncRep();

      function syncEnd() {
        var s = toMin(tIn.value), e = toMin(eIn.value);
        if (e > s) durIn.value = String(e - s);
      }
      function syncEndFromDur() {
        var s = toMin(tIn.value), d = Number(durIn.value) || 30;
        eIn.value = fromMin(s + d);
      }
      eIn.onchange = syncEnd;

      var foot = el("div", "foot");
      var cancel = el("button", null, "إلغاء"); cancel.type = "button"; cancel.onclick = close;
      var go = el("button", "go", "حفظ"); go.type = "button";
      foot.appendChild(cancel); foot.appendChild(go);
      box.appendChild(foot);

      /* ممنوع نحفظ حصة من غير أكاديمية ومعلم وطالب وتاريخ ووقت (القديم كان بيقفل في سكوت) */
      function missingList() {
        var out = [];
        if (!academySel.value) out.push(academySel);
        if (!teacherSel.value) out.push(teacherSel);
        if (!studentSel.value) out.push(studentSel);
        if (!dIn.value) out.push(dIn);
        if (!tIn.value) out.push(tIn);
        return out;
      }
      function syncGo() {
        var bad = missingList().length > 0;
        go.classList.toggle("lock", bad);
        go.setAttribute("aria-disabled", bad ? "true" : "false");
      }
      [academySel, teacherSel, studentSel, dIn, tIn].forEach(function (n) {
        n.addEventListener("change", syncGo); n.addEventListener("input", syncGo);
      });
      syncGo();

      go.onclick = function () {
        var miss = missingList();
        if (miss.length) {
          [].slice.call(box.querySelectorAll(".fmsg")).forEach(function (m) { m.remove(); });
          miss.forEach(function (n) {
            var m = el("small", "fmsg", "مطلوب");
            if (n.parentNode) n.parentNode.insertBefore(m, n.nextSibling);
          });
          try { miss[0].scrollIntoView({ block: "center" }); } catch (e) {}
          return;
        }
        var payload = {
          academy_id: academySel.value || null,
          teacher_id: teacherSel.value || null,
          student_id: studentSel.value || null,
          date: dIn.value,
          start_time: tIn.value,
          time: tIn.value,
          end_time: eIn.value || "",
          duration: Number(durIn.value) || 30,
          duration_min: Number(durIn.value) || 30,
          billing: bill.value,
          calc_method: bill.value === "hour" ? "بالساعة" : bill.value === "package" ? "بالباقة" : bill.value === "week" ? "بالأسبوع" : "بالشهر",
          kind: trial ? "trial" : "normal",
          repeat: rep.value,
          weekdays: picked.slice(),
          until: untilIn.value || "",
          trial: trial,
          is_trial: trial,
          notes: notes.value || ""
        };
        if (isEdit && base) {
          var sibs = siblingsOf(base);
          if (sibs.length > 1) { askScope("حفظ", function (all) { doSave(payload, all); }); return; }
          doSave(payload, false);
          return;
        }
        doSave(payload, false);
      };

      function askScope(action, cb) {
        dialog("تعديل السلسلة", function (b2, close2) {
          b2.appendChild(el("p", null, "الحصة دي بس ولا السلسلة كلها؟"));
          var f2 = el("div", "foot");
          var only = el("button", null, "الحصة دي بس"); only.type = "button";
          var all = el("button", "go", "السلسلة كلها"); all.type = "button";
          only.onclick = function () { close2(); cb(false); };
          all.onclick = function () { close2(); cb(true); };
          f2.appendChild(only); f2.appendChild(all);
          b2.appendChild(f2);
        });
      }

      function doSave(payload, wholeSeries) {
        if (isEdit && base) {
          var sibs = siblingsOf(base);
          if (wholeSeries) {
            var keepDate = base.date;
            var rows = sibs.map(function (x) {
              var v = Object.assign({}, x.raw, payload, {
                id: x.id, series_id: x.seriesId || x.id,
                date: x.date === keepDate ? payload.date : x.date,
                repeat: x.id === base.id ? payload.repeat : "none",
                weekdays: x.id === base.id ? payload.weekdays : [],
                until: x.id === base.id ? payload.until : "",
                time: x.date === keepDate ? payload.time : x.time,
                start_time: x.date === keepDate ? payload.time : (x.time || x.raw.start_time),
                end_time: x.date === keepDate ? payload.end_time : x.raw.end_time,
                duration: x.date === keepDate ? payload.duration : (x.duration || 30),
                duration_min: x.date === keepDate ? payload.duration : (x.duration || 30)
              });
              return { key: "lessons:" + x.id, table: "lessons", value: v };
            });
            saveRows(rows).then(function () { close(); setTimeout(reload, 200); });
            return;
          }
          var v1 = Object.assign({}, base.raw, payload, { id: base.id, series_id: base.seriesId || base.id });
          saveRows([{ key: "lessons:" + base.id, table: "lessons", value: v1 }])
            .then(function () { close(); setTimeout(reload, 200); });
          return;
        }
        var dates = repeatDates(payload);
        if (!dates.length) dates = [payload.date];
        if (dates.length === 1) {
          var id1 = "lesson-" + Date.now();
          saveRows([{ key: "lessons:" + id1, table: "lessons", value: Object.assign({}, payload, { id: id1, series_id: id1, attendance: "none" }) }])
            .then(function () { close(); setTimeout(reload, 200); });
          return;
        }
        var sid = "lesson-" + Date.now();
        var rowsOut = dates.map(function (d, i) {
          var id = i === 0 ? sid : sid + "-" + i;
          return {
            key: "lessons:" + id, table: "lessons",
            value: Object.assign({}, payload, {
              id: id, date: d, series_id: sid,
              repeat: i === 0 ? payload.repeat : "none",
              weekdays: i === 0 ? payload.weekdays : [],
              until: i === 0 ? payload.until : "",
              attendance: "none"
            })
          };
        });
        saveRows(rowsOut).then(function () { close(); setTimeout(reload, 200); });
      }

      if (isEdit && base) {
        var del = el("button", "del", "حذف الحصة");
        del.type = "button";
        del.onclick = function () {
          var sibs = siblingsOf(base);
          function doDel(all) {
            var keys = (all ? sibs : [base]).map(function (x) { return "lessons:" + x.id; });
            deleteRows(keys).then(function () { close(); setTimeout(reload, 200); });
          }
          if (sibs.length > 1) { askScope("حذف", doDel); return; }
          doDel(false);
        };
        box.appendChild(del);
      }
    });
  }

  /* ---------- تشغيل ---------- */
  function reload() {
    if (!onCal()) { document.body.classList.remove("nur-cal-own"); return; }
    load().then(function () { render(); }).catch(function () { });
  }

  var tmr = null;
  function soon() { if (tmr) return; tmr = setTimeout(function () { tmr = null; try { reload(); } catch (e) { } }, 300); }

  function boot() {
    if (!window.__nurDB) { setTimeout(boot, 400); return; }
    window.addEventListener("hashchange", soon);
    window.addEventListener("nur-data-changed", soon);
    setTimeout(soon, 900);
  }
  boot();

  window.__nurCalRender = reload;
})();
