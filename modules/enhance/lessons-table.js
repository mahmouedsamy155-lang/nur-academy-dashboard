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

  var S = { period: "week", teacher: "", student: "", academy: (function () { try { return localStorage.getItem("nur.currentAcademy") || ""; } catch (e) { return ""; } })(), from: "", to: "", lessons: [], teachers: [], students: [], academies: [], acadMode: false };
  var root = null, hidden = [], writing = false, origAdd = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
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
      S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.students = rs.filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value; });
      S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
    });
  }

  function acName(academyId, teacherId) {
    var n = aName(academyId);
    if (n) return n;
    var t = S.teachers.filter(function (x) { return x.id === teacherId; })[0];
    if (t && t.academy_id) { var n2 = aName(t.academy_id); if (n2) return n2; }
    return "—";
  }
  /* حصة مستوردة بحقول ناقصة: «غير محدد» أوضح من شرطة فاضية */
  function tName(id) { var t = S.teachers.filter(function (x) { return x.id === id; })[0]; return t ? (t.name || "غير محدد") : "غير محدد"; }
  function aName(id) { var a = (S.academies || []).filter(function (x) { return x.id === id; })[0]; return a ? (a.name || "غير محدد") : "غير محدد"; }
  function sName(id) { var t = S.students.filter(function (x) { return x.id === id; })[0]; return t ? (t.name || "غير محدد") : "غير محدد"; }

  function endTime(start, mins) {
    if (!start) return "";
    var p = String(start).split(":");
    if (String(start).indexOf(":") < 0 || !isFinite(Number(p[0])) || !isFinite(Number(p[1]))) return "";
    var m = Number(p[0]) * 60 + Number(p[1]) + (Number(mins) || 0);
    m = ((m % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  }
  var MCSS = [
    "#nur-lessons .lt-card-m{border:0;background:transparent;box-shadow:none;overflow:visible}",
    "#nur-lessons .lt-cards{display:flex;flex-direction:column;gap:10px}",
    "#nur-lessons .lt-mcard{border:1px solid #e6dcc4;border-radius:14px;background:#fff;padding:10px 12px;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-lessons .lt-mcard-top{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid #f2ecdc;padding-bottom:6px;margin-bottom:6px}",
    "#nur-lessons .lt-mdate{font-weight:700;color:#2b2419;font-size:13px}",
    "#nur-lessons .lt-mtime{color:#6b6252;font-size:12px;direction:ltr}",
    "#nur-lessons .lt-mrow{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 0;font-size:12px}",
    "#nur-lessons .lt-mk{color:#8a7f66}",
    "#nur-lessons .lt-mv{color:#2b2419;font-weight:600}",
    "#nur-lessons .lt-mact{display:flex;gap:6px;justify-content:flex-start;margin-top:6px}",
    "#nur-lessons .lt-mempty{text-align:center;color:#8a7f66;padding:18px 0}"
  ].join("\n");
  function mcss() {
    if (document.getElementById("nur-lt-mcss")) return;
    var st = document.createElement("style"); st.id = "nur-lt-mcss"; st.textContent = MCSS; document.head.appendChild(st);
  }
  /* الحقول الزمنية بأي اسم جاي من ملف القديم: time/startTime/from · endTime/to */
  function tStart(l) {
    var v = l.start_time || l.time || l.startTime || l.start || l.from || l.hour || "";
    v = String(v || "").trim();
    /* وقت مكتوب كساعات بس (17) أو «5:00 PM» */
    if (/^[0-9]{1,2}$/.test(v)) v = (v.length < 2 ? "0" + v : v) + ":00";
    var pm = /pm|م\s*$/i.test(v);
    var m = v.match(/^([0-9]{1,2})[:.]([0-9]{2})/);
    if (m && pm && Number(m[1]) < 12) v = (Number(m[1]) + 12) + ":" + m[2];
    return v;
  }
  function tEndRaw(l) {
    var v = l.end_time || l.endTime || l.end || l.to || "";
    return String(v || "").trim();
  }
  function durOf(l) {
    var d = (l.duration_min != null ? l.duration_min : (l.duration != null ? l.duration : l.minutes));
    var n = Number(d);
    return isFinite(n) && n > 0 ? n : 0;
  }
  /* النهاية: من الحقل لو موجود، وإلا البداية + المدة */
  function endOf(l) {
    var e = tEndRaw(l);
    if (e) return e;
    var st = tStart(l);
    if (!st) return "";
    return endTime(st, durOf(l));
  }
  function isPhone() { return !!(window.matchMedia && window.matchMedia("(max-width:520px)").matches); }
  /* على الموبايل البدء والانتهاء في خلية واحدة: «11:00 – 11:45 ص» */
  function fmtRange(a, b) {
    if (!a && !b) return "غير محدد";
    var s1 = fmtTime(a), e1 = fmtTime(b);
    if (!a) return e1;
    if (!b) return s1;
    var sa = s1.split(" "), ea = e1.split(" ");
    /* عزل ثنائي الاتجاه: «11:00–11:45» تفضل بترتيبها اللاتيني جوه نص عربي */
    var LRI = "\u2066", PDI = "\u2069";
    if (sa.length > 1 && ea.length > 1 && sa[sa.length - 1] === ea[ea.length - 1]) {
      return LRI + sa[0] + "–" + ea[0] + PDI + " " + ea[ea.length - 1];
    }
    return LRI + s1 + "–" + e1 + PDI;
  }

  function fmtTime(t) {
    if (!t) return "غير محدد";
    var p = String(t).split(":"), h = Number(p[0]), mi = Number(p[1]);
    /* وقت ناقص أو بايظ ما يطلعش «NaN:NaN» أبدًا */
    if (!isFinite(h) || !isFinite(mi) || String(t).indexOf(":") < 0) return "غير محدد";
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
  // القديم: حاضر · غائب · غياب بأجر · انتظار  (present / absent / absent_paid / pending)
  function attLabel(a) {
    return { present: "حاضر", absent: "غائب", unpaid_absent: "غائب", absent_paid: "غياب باجر", paid_absent: "غياب باجر", pending: "انتظار", waiting: "انتظار" }[a] || "—";
  }
  /* حالة الحضور بتتحفظ في نفس سجل الحصة (lessons:<id>) وبعدها بنعيد الرسم */
  function setAtt(l, val) {
    db().then(function (d) {
      var tx = d.transaction("rows", "readwrite");
      var rec = { key: "lessons:" + l.id, table: "lessons", value: l };
      rec.value.attendance = val || "";
      tx.objectStore("rows").put(rec);
      tx.oncomplete = function () { l.attendance = val || ""; render(); };
    });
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
    if (S.period === "custom") {
      if (S.from && String(l.date) < S.from) return false;
      if (S.to && String(l.date) > S.to) return false;
      return true;
    }
    return true;
  }
  function hhmm(mins) {
    var m = Math.max(0, Math.round(Number(mins) || 0));
    return num(pad(Math.floor(m / 60))) + ":" + num(pad(m % 60));
  }

  var CSS = [
    "#nur-lessons{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-lessons .lt-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}","@media(min-width:720px){#nur-lessons .lt-bar{flex-wrap:nowrap}}",
    "#nur-lessons select,#nur-lessons .lt-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12px;padding:8px 10px;min-height:38px;cursor:pointer;white-space:nowrap;flex:0 0 auto}",
    "#nur-lessons .lt-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-lessons .lt-acts{display:flex;align-items:center;gap:6px;margin:0 0 8px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}",
    "#nur-lessons .lt-acts::-webkit-scrollbar{display:none}",
    "#nur-lessons .lt-acts .lt-btn{flex:none}",
    "#nur-lessons .lt-acts .lt-ico2{width:34px!important;height:34px!important;min-height:34px!important;padding:0!important;display:inline-flex!important;align-items:center;justify-content:center;font-size:0!important;gap:0!important;flex:none}",
    "#nur-lessons .lt-acts .lt-ico2 svg{width:17px;height:17px}",
    "#nur-lessons .lt-filters{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}",
    "#nur-lessons .lt-tabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;background:var(--muted,#f4efe2);border-radius:12.4px;padding:4px;height:36px;margin:0 0 8px}",
    "#nur-lessons .lt-tabs::-webkit-scrollbar{display:none}",
    "#nur-lessons .lt-tabs button{flex:none;height:28px;padding:0 10px;border-radius:12.4px;font-size:12px;font-weight:600;background:transparent;border:0;color:#6b6252}",
    "#nur-lessons .lt-tabs button.on{background:#fff;color:#2f2a1e;box-shadow:0 1px 2px rgba(0,0,0,.06)}",
    "#nur-lessons .lt-fsel{display:grid;grid-template-columns:1fr;gap:6px;width:100%}",
    "#nur-lessons .lt-chips{display:flex;flex-wrap:wrap;gap:4px;background:var(--muted,#f4efe2);border-radius:12.4px;padding:4px;width:100%}",
    "#nur-lessons .lt-chips button{flex:0 0 auto;height:28px;padding:0 10px;border-radius:12.4px;font-size:12px;font-weight:600;background:transparent;border:0;color:#6b6252;font-family:inherit;cursor:pointer;white-space:nowrap}",
    "#nur-lessons .lt-chips button.on{background:#fff;color:#2f2a1e;box-shadow:0 1px 2px rgba(0,0,0,.06)}",
    "@media(min-width:900px){#nur-lessons .lt-fsel{grid-template-columns:repeat(3,minmax(0,1fr))}}",
    "@media(min-width:1100px){#nur-lessons .lt-filters{flex-wrap:nowrap}#nur-lessons .lt-fsel{display:flex;width:auto;flex:1 1 auto;min-width:0;gap:6px;flex-wrap:nowrap;overflow-x:auto}#nur-lessons .lt-chips{width:auto;flex:0 0 auto}}",
    "#nur-lessons .lt-fsel select{width:100%;min-width:0;height:36px;border:1px solid #e2d7bd;border-radius:10px;background:#fff;font-family:inherit;font-size:11.5px;color:#2b2419;padding:0 6px}",
    "#nur-lessons .lt-card table th:nth-child(9),#nur-lessons .lt-card table td:nth-child(9){position:static;z-index:auto;background:#fffdf8;min-width:126px;white-space:nowrap}",
    "#nur-lessons .lt-card table th:nth-child(5),#nur-lessons .lt-card table td:nth-child(5){position:static;z-index:auto;background:#fffdf8;min-width:112px;white-space:nowrap}",
    "#nur-lessons .lt-card table th:nth-child(9),#nur-lessons .lt-card table th:nth-child(5){background:#faf6ec!important;z-index:12!important;color:#6b6252!important}",
    "#nur-lessons .lt-seg{display:inline-flex;border:1px solid #e2d7bd;border-radius:10px;overflow:hidden;background:#fff}",
    "#nur-lessons .lt-seg button{border:0;background:transparent;font-family:inherit;font-size:12px;padding:8px 10px;min-height:38px;cursor:pointer;color:#5c5340;white-space:nowrap}",
    "#nur-lessons .lt-seg button.on{background:#f7f1e3;color:#7a5c14;font-weight:700}",
    "#nur-lessons .lt-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-lessons .lt-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}","#nur-lessons .lt-scroll::-webkit-scrollbar{height:8px}","#nur-lessons .lt-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}","#nur-lessons .lt-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    "#nur-lessons table{width:100%;border-collapse:collapse;font-size:12px;min-width:860px}",
    "#nur-lessons .lt-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 10px;flex-wrap:nowrap}",
    "#nur-lessons .lt-accard{display:flex;align-items:center;gap:8px;border:1px solid #e6dcc4;background:#fffdf8;border-radius:12px;padding:6px 10px;flex:0 1 auto;min-width:0}",
    "#nur-lessons .lt-aclbl{font-size:11.5px;color:#7a7059}",
    "#nur-lessons .lt-count{font-size:11.5px;color:#7a7059;white-space:nowrap;flex:0 0 auto}",
    "#nur-lessons .lt-chips-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}",
    "#nur-lessons .lt-chip{height:36px;border:1px solid #e6dcc4;background:#fff;color:#5c5341;border-radius:999px;padding:0 14px;font-size:12.5px;font-family:inherit;cursor:pointer;appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,#a89a7c 50%),linear-gradient(135deg,#a89a7c 50%,transparent 50%);background-position:calc(0% + 12px) 16px,calc(0% + 17px) 16px;background-size:5px 5px,5px 5px;background-repeat:no-repeat;padding-left:30px}",
    "#nur-lessons .lt-chip.lt-pri{background:#c9a227!important;border-color:#a8841a;color:#fffdf7!important;background-image:none!important;padding-left:14px;font-weight:700}",
    "#nur-lessons .lt-chip.lt-out{background:#fff;border-color:#c9a227;color:#8a6d1f;background-image:none;padding-left:14px;font-weight:700}",
    "#nur-lessons th{background:#fdfbf5;color:#7a7059;font-weight:600;text-align:right;padding:9px 8px;white-space:nowrap;border-bottom:1px solid #eee3ca}",
    "#nur-lessons td{padding:9px 8px;border-bottom:1px solid #f1e9d8;white-space:nowrap}",
    "#nur-lessons tr:last-child td{border-bottom:0}",
    "#nur-lessons .lt-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11px}",
    "#nur-lessons .lt-badge.ok{background:#eaf5ec;color:#1f6b3a}",
    "#nur-lessons .lt-badge.mut{background:#f4f1ea;color:#7a7059}",
    "#nur-lessons .lt-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 8px}",
    "#nur-lessons .lt-title{font-size:18px;font-weight:700;color:#2b2419;margin:0}",
    "#nur-lessons .lt-att{display:flex;align-items:center;gap:4px}",
    "#nur-lessons .lt-attb{width:27px!important;min-width:27px!important;max-width:27px!important;height:27px!important;min-height:27px!important;max-height:27px!important;border-radius:999px;border:1px solid #e2d7bd;background:#fff;color:#8a7a55;display:inline-flex;align-items:center;justify-content:center;padding:0;flex:none}",
    "#nur-lessons .lt-attb svg{width:14px;height:14px}",
    "#nur-lessons .lt-attb.on{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-lessons .lt-attb.ok.on{background:#2f7d5b;border-color:#2f7d5b}",
    "#nur-lessons .lt-attb.bad.on{background:#b4463a;border-color:#b4463a}",
    "#nur-lessons .lt-badge.gold{background:#f7f1e3;color:#7a5c14}",
    "#nur-lessons .lt-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}","#nur-lessons .lt-emptyrow td{padding:24px 14px;text-align:center;color:#7a7059;font-size:13px;font-weight:600}",
    "#nur-lessons .lt-note{margin:8px 0 0;font-size:11.5px;color:#7a7059}",
    "#nur-lessons input[type=date]{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12px;padding:7px 8px;min-height:38px}",
    "#nur-lessons .lt-ico{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:#f4efe2;color:#7a7059;border:0;cursor:pointer;padding:0}",
    "#nur-lessons .lt-ico:hover{background:#ece3cd;color:#2b2419}",
    "#nur-lessons .lt-ico svg{width:15px;height:15px}",
    "#nur-lessons .lt-ico.del{color:#9b2c2c}","#nur-lessons .lt-ico.del:hover{background:#f7e7e5}",
    "#nur-lessons .lt-ico.warn{color:#8a5a00}","#nur-lessons .lt-ico.warn:hover{background:#f8efdc}",
    "#nur-lessons .lt-sum{display:grid;grid-template-columns:1fr;gap:8px;border:2px solid #c9a227;border-radius:12px;padding:10px;text-align:center;margin:10px 0 0}",
    "@media(min-width:640px){#nur-lessons .lt-sum{grid-template-columns:repeat(3,1fr)}}",
    "#nur-lessons .lt-sum-l{margin:0;font-size:11.5px;color:#7a7059}",
    "#nur-lessons .lt-sum-v{margin:2px 0 0;font-size:15px;font-weight:700;color:#2b2419}",
    ".nur-lmo{position:fixed;inset:0;background:rgba(43,36,25,.45);z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:Cairo,system-ui,sans-serif}",
    ".nur-lmo-p{background:#fffdf8;border:1px solid #e6dcc4;border-radius:16px;box-shadow:0 24px 60px -20px rgba(0,0,0,.5);width:100%;max-width:440px;padding:20px}",
    ".nur-lmo-t{margin:0;font-size:16px;font-weight:700;color:#2b2419}",
    ".nur-lmo-b{margin:10px 0 0;font-size:13px;line-height:1.8;color:#5d5546}",
    ".nur-lmo-f{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0}",
    "#nur-lessons .lt-form{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}",
    "#nur-lessons .lt-f{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#6b6252;min-width:0}",
    "#nur-lessons .lt-f input,#nur-lessons .lt-f select{height:36px;border:1px solid #e2d7bd;border-radius:9px;padding:0 8px;font-family:inherit;font-size:13px;background:#fff;color:#2b2419;min-width:0;width:100%}",
    ".nur-lb{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;padding:9px 14px;font-size:12.5px;font-family:inherit;cursor:pointer;min-height:40px}",
    ".nur-lb.dan{background:#9b2c2c;border-color:#9b2c2c;color:#fff}",
    ".nur-lb:disabled{opacity:.6;cursor:default}",
    ".nur-ltoast{position:fixed;bottom:calc(env(safe-area-inset-bottom, 0px) + 88px);left:50%;transform:translateX(-50%);background:#fffdf8;border:1px solid #e3c158;color:#2b2419;border-radius:12px;padding:10px 16px;font-size:12.5px;box-shadow:0 12px 30px -12px rgba(0,0,0,.4);z-index:100000;direction:rtl;font-family:Cairo,system-ui,sans-serif}",
    "@media(max-width:520px){",
    "  #nur-lessons table{font-size:11px!important}",
    "  #nur-lessons .lt-att{gap:3px!important}",
    "  #nur-lessons .lt-card table td:nth-child(9),#nur-lessons .lt-card table th:nth-child(9){width:100px!important;max-width:100px!important;min-width:100px!important}",
    "  #nur-lessons .lt-card table th,#nur-lessons .lt-card table td{padding-left:6px!important;padding-right:6px!important}",
    "  #nur-lessons .lt-attb{width:20px!important;min-width:20px!important;max-width:20px!important;height:20px!important;min-height:20px!important;max-height:20px!important}",
    "  #nur-lessons .lt-attb svg{width:12px!important;height:12px!important}",

    "  #nur-lessons .lt-card table td:nth-child(5),#nur-lessons .lt-card table th:nth-child(5){width:104px!important;min-width:104px!important;max-width:104px!important;overflow:hidden}",
    "}",
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-lessons-css")) return;
    var st = ce("style"); st.id = "nur-lessons-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  var ICON = {
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    xmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.6-.9-1.7-1.5-3-1.5-1.9 0-3 .9-3 2s1.1 1.7 3 2 3 .9 3 2-1.1 2-3 2c-1.3 0-2.4-.6-3-1.5"/><path d="M12 6v12"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    calX: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="m17 22 5-5"/><path d="m17 17 5 5"/></svg>'
  };

  function ltoast(msg) {
    var t = ce("div", "nur-ltoast", msg);
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
  }

  /* تعديل الحصة: بنسأل الأول «هذه الحصة فقط» ولا «هذه والحصص القادمة»، وبعدها فورم صغير بيحفظ في السجل.
     مفيش تحويل للتقويم زي الأول. */
  function askEditScope(l) {
    var repeating = !!(l.series_id || (l.repeat && l.repeat !== "none"));
    if (!repeating) { openEditForm(l, false); return; }
    var p = ce("div", "nur-lmo-p"), ov = ce("div", "nur-lmo");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.appendChild(p); document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    p.appendChild(ce("p", "nur-lmo-t", "تعديل حصة متكررة"));
    p.appendChild(ce("p", "nur-lmo-b", "الحصة دي جزء من سلسلة. تحب تعدّل إيه؟"));
    var f = ce("div", "nur-lmo-f");
    var one = ce("button", "nur-lb pri", "هذه الحصة فقط");
    var all = ce("button", "nur-lb", "هذه والحصص القادمة");
    var no = ce("button", "nur-lb", "إلغاء");
    f.appendChild(one); f.appendChild(all); f.appendChild(no); p.appendChild(f);
    no.onclick = close;
    one.onclick = function () { close(); openEditForm(l, false); };
    all.onclick = function () { close(); openEditForm(l, true); };
  }

  function openEditForm(l, applyAll) {
    var p = ce("div", "nur-lmo-p"), ov = ce("div", "nur-lmo");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.appendChild(p); document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    p.appendChild(ce("p", "nur-lmo-t", "تعديل الحصة" + (applyAll ? " والحصص القادمة" : "")));
    var form = ce("div", "lt-form");
    function field(label, el) {
      var w = ce("label", "lt-f");
      w.appendChild(ce("span", null, label));
      w.appendChild(el);
      form.appendChild(w);
      return el;
    }
    var d = document.createElement("input"); d.type = "date"; d.value = String(l.date || "").slice(0, 10);
    var t = document.createElement("input"); t.type = "time"; t.value = String(l.start_time || "").slice(0, 5);
    var du = document.createElement("input"); du.type = "number"; du.min = "5"; du.step = "5"; du.value = Number(l.duration_min) || 60;
    var pr = document.createElement("input"); pr.type = "number"; pr.min = "0"; pr.step = "0.5"; pr.value = Number(l.price) || 0;
    var at = document.createElement("select");
    [["present", "حاضر"], ["absent", "غائب"], ["absent_paid", "غياب بأجر"], ["pending", "انتظار"], ["", "غير مسجل"]].forEach(function (o) {
      var op = document.createElement("option");
      op.value = o[0]; op.textContent = o[1];
      if ((window.__nurAtt ? window.__nurAtt.normalize(l.attendance) : l.attendance) === o[0]) op.selected = true;
      at.appendChild(op);
    });
    field("التاريخ", d); field("بداية الحصة", t); field("المدة (دقيقة)", du); field("الحضور", at); field("القيمة", pr);
    p.appendChild(form);
    var f = ce("div", "nur-lmo-f");
    var save = ce("button", "nur-lb pri", "حفظ");
    var no = ce("button", "nur-lb", "إلغاء");
    f.appendChild(save); f.appendChild(no); p.appendChild(f);
    no.onclick = close;
    save.onclick = function () {
      save.disabled = true;
      saveEdit(l, {
        date: d.value, start_time: t.value,
        duration_min: Number(du.value) || 0, price: Number(pr.value) || 0,
        attendance: at.value
      }, applyAll).then(function () {
        close();
        load().then(render).catch(function () { });
      }).catch(function () { save.disabled = false; ltoast("تعذّر الحفظ"); });
    };
  }

  function saveEdit(l, patch, applyAll) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        if (applyAll && l.series_id) {
          var q = st.getAll();
          q.onsuccess = function () {
            (q.result || []).forEach(function (row) {
              if (row.table === "lessons" && row.value && row.value.series_id === l.series_id &&
                  String(row.value.date || "") >= String(l.date || "")) {
                var v = row.value;
                v.start_time = patch.start_time;
                v.duration_min = patch.duration_min;
                v.price = patch.price;
                st.put({ key: row.key, table: "lessons", value: v });
              }
            });
            tx.oncomplete = function () { res(true); };
          };
        } else {
          l.date = patch.date;
          l.start_time = patch.start_time;
          l.duration_min = patch.duration_min;
          l.price = patch.price;
          l.attendance = patch.attendance;
          st.put({ key: "lessons:" + l.id, table: "lessons", value: l });
          tx.oncomplete = function () { res(true); };
        }
      });
    });
  }

  function openEditor() {
    var found = null;
    Array.prototype.slice.call(document.querySelectorAll(".route-content button")).forEach(function (b) {
      if (b.closest("#nur-lessons")) return;
      if (b.title === "تعديل" || /^تعديل$/.test((b.textContent || "").trim())) {
        if (b.offsetParent !== null && !found) found = b;
      }
    });
    if (found) found.click(); else location.hash = "#/calendar";
  }

  function removeLesson(l, onlyThis) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        if (!onlyThis && l.series_id) {
          var q = st.getAll();
          q.onsuccess = function () {
            (q.result || []).forEach(function (row) {
              if (row.table === "lessons" && row.value && row.value.series_id === l.series_id) st.delete(row.key);
            });
          };
        }
        st.delete("lessons:" + l.id);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error); };
      });
    });
  }

  // القديم: ConfirmDelete — «تأكيد الحذف» / «سيتم حذف <الاسم> نهائيًا ولا يمكن التراجع. هل أنت متأكد؟» / «نعم، احذف» + «إلغاء»
  function askDeleteLesson(l, onlyThis) {
    var label = "حصة " + fmtDate(l.date) + (onlyThis ? " فقط" : "");
    var p = ce("div", "nur-lmo-p");
    var ov = ce("div", "nur-lmo");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.appendChild(p); document.body.appendChild(ov);
    function close() { document.removeEventListener("keydown", onKey); if (ov.parentNode) ov.parentNode.removeChild(ov); }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    p.appendChild(ce("p", "nur-lmo-t", "تأكيد الحذف"));
    p.appendChild(ce("p", "nur-lmo-b", "سيتم حذف " + label + " نهائيًا ولا يمكن التراجع. هل أنت متأكد؟"));
    var f = ce("div", "nur-lmo-f");
    var yes = ce("button", "nur-lb dan", "نعم، احذف");
    var no = ce("button", "nur-lb", "إلغاء");
    f.appendChild(yes); f.appendChild(no); p.appendChild(f);
    no.onclick = close;
    setTimeout(function () { try { no.focus(); } catch (e) { } }, 30);
    yes.onclick = function () {
      yes.disabled = true;
      removeLesson(l, onlyThis).then(function () {
        close();
        load().then(render).catch(function () { });
      }).catch(function () { yes.disabled = false; ltoast("تعذّر الحذف"); });
    };
  }

  function reportGrid() {
    var trs = Array.prototype.slice.call(root.querySelectorAll("table tr"));
    var grid = trs.map(function (tr) {
      return Array.prototype.slice.call(tr.children).map(function (c) { return (c.innerText || "").trim().replace(/\s+/g, " "); });
    });
    // عمود الإجراءات لا معنى له في صورة تُطبع أو تُرسل — يُستبعد من الصورة
    var actionCol = -1;
    if (grid.length) {
      for (var i = 0; i < grid[0].length; i++) if (/^إجراءات$/.test(grid[0][i])) actionCol = i;
    }
    if (actionCol >= 0) grid = grid.map(function (row) { return row.filter(function (_, i) { return i !== actionCol; }); });
    return grid;
  }
  function reportName() {
    var from = S.from || "البداية", to = S.to || "الآن";
    if (S.period === "week") from = "هذا-الأسبوع";
    if (S.period === "month") from = "هذا-الشهر";
    if (S.period === "all") from = "كل-الفترة";
    return "تقارير-الحصص-" + from + (S.period === "custom" ? "-" + to : "") + ".png";
  }
  function drawReport() {
    var grid = reportGrid();
    if (!grid.length) return Promise.resolve(null);
    var cols = grid[0].length;
    var dpr = 2, pad = 24, W = Math.max(720, cols * 118 + pad * 2), rowH = 40;
    var H = pad + 54 + grid.length * rowH + pad;
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);
    x.fillStyle = "#fdfbf5"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#c9a227"; x.fillRect(0, 0, W, 6);
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    x.fillStyle = "#2b2419"; x.font = "700 20px Cairo, system-ui, sans-serif";
    x.fillText("تقارير الحصص", W - pad, pad + 16);
    var colW = (W - pad * 2) / cols;
    grid.forEach(function (row, ri) {
      var y = pad + 54 + ri * rowH + rowH / 2;
      if (ri === 0) { x.fillStyle = "#f7f1e3"; x.fillRect(pad, y - rowH / 2, W - pad * 2, rowH); }
      row.forEach(function (cell, ci) {
        var cx = W - pad - ci * colW;
        x.fillStyle = ri === 0 ? "#7a5c14" : "#2b2419";
        x.font = (ri === 0 ? "700 " : "400 ") + "12.5px Cairo, system-ui, sans-serif";
        var txt = String(cell);
        if (x.measureText(txt).width > colW - 12) {
          while (txt.length > 1 && x.measureText(txt + "…").width > colW - 12) txt = txt.slice(0, -1);
          txt = txt + "…";
        }
        x.fillText(txt, cx - 6, y);
      });
      x.strokeStyle = "#f1e9d8"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(pad, y + rowH / 2); x.lineTo(W - pad, y + rowH / 2); x.stroke();
    });
    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, "image/png"); });
  }
  function saveReportImage() {
    drawReport().then(function (b) {
      if (!b) { ltoast("لا يوجد ما يُحفظ"); return; }
      var u = URL.createObjectURL(b);
      var a = document.createElement("a");
      a.href = u; a.download = reportName();
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
      ltoast("تم حفظ الصورة");
    }).catch(function () { ltoast("تعذّر حفظ الصورة"); });
  }
  function shareReportImage() {
    drawReport().then(function (b) {
      if (!b) { ltoast("لا يوجد ما يُشارك"); return; }
      var file = new File([b], reportName(), { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: "تقارير الحصص" });
      }
      var u = URL.createObjectURL(b);
      var a = document.createElement("a");
      a.href = u; a.download = reportName();
      a.click();
      setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
      ltoast("تم تنزيل الصورة — المشاركة غير مدعومة على هذا المتصفح");
      return null;
    }).catch(function () { ltoast("تعذّرت المشاركة"); });
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";

    /* شريط التبويبات: بنعمله بنفسنا فوق الجدول (بند ٦١) لأن المحتوى الأصلي مخفي */
    try {
      var srcStrip = document.querySelector('.route-content button[role=tab]');
      var srcWrapVis = srcStrip ? srcStrip.closest('[role=tablist]') : null;
      if (srcWrapVis && srcWrapVis.offsetParent === null) srcWrapVis = null;
      if (srcWrapVis) srcStrip = null;
      if (srcStrip) {
        var stripWrap = srcStrip.parentElement.parentElement;
        var bar = ce("div", "lt-tabs");
        var srcBtns = stripWrap.querySelectorAll("button[role=tab]");
        for (var ti = 0; ti < srcBtns.length; ti++) {
          (function (src) {
            var tb2 = ce("button", src.getAttribute("aria-selected") === "true" ? "on" : null, (src.textContent || "").trim());
            tb2.onclick = function () { src.click(); };
            bar.appendChild(tb2);
          })(srcBtns[ti]);
        }
        root.appendChild(bar);
      }
    } catch (e) { }

    var hd = ce("div", "lt-hd");
    hd.appendChild(ce("h3", "lt-title", "الحصص (" + num((S.lessons || []).length) + ")"));
    root.appendChild(hd);

    /* شيبس بليبل زي القديم: كارت «الأكاديمية الحالية» + «تسجيل الحصص (N)» + سطر شيبس */
    var head = ce("div", "lt-head");
    head.appendChild(ce("div", "lt-count", "تسجيل الحصص (" + num(S.lessons.length) + " حصة معروضة)"));
    root.appendChild(head);

    var chips = ce("div", "lt-chips-row");
    var perSel = ce("select", "lt-chip");
    [["week", "هذا الأسبوع"], ["month", "هذا الشهر"], ["custom", "فترة مخصصة"]].forEach(function (p2) {
      var o = ce("option", null, p2[1]); o.value = p2[0]; if (S.period === p2[0]) o.selected = true; perSel.appendChild(o);
    });
    perSel.onchange = function () { S.period = perSel.value; render(); };
    chips.appendChild(perSel);

    var acSel2 = ce("select", "lt-chip");
    var oAll2 = ce("option", null, "كل الأكاديميات"); oAll2.value = ""; acSel2.appendChild(oAll2);
    (S.academies || []).forEach(function (a) { var o = ce("option", null, a.name || "بدون اسم"); o.value = a.id; acSel2.appendChild(o); });
    acSel2.value = S.academy || "";
    acSel2.onchange = function () { S.academy = acSel2.value; try { localStorage.setItem("nur.currentAcademy", S.academy || ""); } catch (e) { } render(); };
    chips.appendChild(acSel2);

    var stSel = ce("select", "lt-chip");
    var oAll3 = ce("option", null, "كل الطلاب"); oAll3.value = ""; stSel.appendChild(oAll3);
    (S.students || []).forEach(function (t) { var o = ce("option", null, t.name || "بدون اسم"); o.value = t.id; stSel.appendChild(o); });
    stSel.value = S.student || "";
    stSel.onchange = function () { S.student = stSel.value; render(); };
    chips.appendChild(stSel);

    var add = ce("button", "lt-chip lt-pri", "+ حصة جديدة");
    add.onclick = function () {
      revealApp();
      var vis = Array.prototype.slice.call(document.querySelectorAll(".route-content button")).filter(function (b) {
        return /حصة جديدة/.test(b.textContent || "") && !b.closest('[id^="nur-"]') && b.offsetParent !== null;
      })[0];
      var target = vis || origAdd;
      if (target && target.isConnected && window.__nurOrigClick) window.__nurOrigClick(target);
      else if (target && target.isConnected) target.click();
      else {
        /* مفيش زرار في التطبيق: نروح التقويم ونفتح فورم «إضافة حصة» بنفسنا —
           بدل ما نرمي المستخدم على شاشة التقويم ويقف (شكوى محمود) */
        hideApp(); location.hash = "#/calendar";
        var tries = 0;
        var iv = setInterval(function () {
          tries++;
          var b2 = Array.prototype.slice.call(document.querySelectorAll("button,[role=button]")).filter(function (x) {
            return x.offsetParent && /^(إضافة حصة|حصة جديدة)$/.test((x.textContent || "").trim());
          })[0];
          if (b2) { clearInterval(iv); b2.click(); return; }
          if (tries > 16) clearInterval(iv);
        }, 220);
        return;
      }
      watchDialog();
    };
    chips.appendChild(add);

    var rep = ce("button", "lt-chip lt-out", "تقارير الحصص");
    rep.onclick = function () {
      if (window.nurOpenLessonReports) { window.nurOpenLessonReports({ academy: S.acadMode ? (S.academy || "") : "" }); return; }
      location.hash = "#/tools/reports";
    };
    chips.appendChild(rep);
    root.appendChild(chips);

    var rows = S.lessons.filter(function (l) {
      return inPeriod(l) && (!S.teacher || l.teacher_id === S.teacher) && (!S.student || l.student_id === S.student)
        && (!S.academy || l.academy_id === S.academy);
    }).sort(function (a, b) {
      var x = String(a.date || "") + tStart(a), y = String(b.date || "") + tStart(b);
      return y.localeCompare(x);
    });

    /* ---- موبايل: كارت لكل حصة بدل جدول ١١ عمود (كان بيطلع بره الشاشة) ---- */
    if (isPhone()) {
      mcss();
      var listWrap = ce("div", "lt-cards");
      if (!rows.length) listWrap.appendChild(ce("div", "lt-mempty", "لا توجد حصص مسجلة"));
      rows.forEach(function (l) {
        var cd = ce("div", "lt-mcard");
        var top = ce("div", "lt-mcard-top");
        top.appendChild(ce("span", "lt-mdate", fmtDate(l.date)));
        top.appendChild(ce("span", "lt-mtime", fmtRange(tStart(l), endOf(l))));
        cd.appendChild(top);
        [["المعلم", tName(l.teacher_id)], ["الطالب", sName(l.student_id)],
         ["المدة", durOf(l) ? num(durOf(l)) + " د" : "غير محدد"],
         ["الحساب", calcLabel(l.calc_method)], ["القيمة", money(l.price)]].forEach(function (kv) {
          var rw = ce("div", "lt-mrow");
          rw.appendChild(ce("span", "lt-mk", kv[0]));
          rw.appendChild(ce("span", "lt-mv", kv[1]));
          cd.appendChild(rw);
        });
        var rowA = ce("div", "lt-mrow");
        rowA.appendChild(ce("span", "lt-mk", "الحضور"));
        var wrapA2 = ce("div", "lt-att");
        [["present", "حاضر", ICON.check, "ok"],
         ["absent", "غائب", ICON.xmark, "bad"],
         ["absent_paid", "غياب بأجر", ICON.cash, ""],
         ["pending", "انتظار", ICON.clock, ""]].forEach(function (o) {
          var on = (window.__nurAtt ? window.__nurAtt.normalize(l.attendance) : l.attendance) === o[0];
          var b2 = ce("button", "lt-attb" + (o[3] ? " " + o[3] : "") + (on ? " on" : ""));
          b2.innerHTML = o[2];
          b2.title = o[1]; b2.setAttribute("aria-label", o[1]);
          b2.setAttribute("aria-pressed", on ? "true" : "false");
          b2.onclick = function () { setAtt(l, on ? "" : o[0]); };
          wrapA2.appendChild(b2);
        });
        rowA.appendChild(wrapA2);
        cd.appendChild(rowA);
        var actM = ce("div", "lt-mact");
        var ed2 = ce("button", "lt-ico"); ed2.innerHTML = ICON.pen;
        ed2.title = "تعديل"; ed2.setAttribute("aria-label", "تعديل");
        ed2.onclick = function () { askEditScope(l); };
        actM.appendChild(ed2);
        var dl2 = ce("button", "lt-ico del"); dl2.innerHTML = ICON.trash;
        dl2.title = "حذف"; dl2.setAttribute("aria-label", "حذف");
        dl2.onclick = function () { askDeleteLesson(l, false); };
        actM.appendChild(dl2);
        cd.appendChild(actM);
        listWrap.appendChild(cd);
      });
      var mcard = ce("div", "lt-card lt-card-m");
      mcard.appendChild(listWrap);
      root.appendChild(mcard);
      root.appendChild(ce("p", "lt-note", "الحصص المتكررة تُعرض تلقائيًا في كل أيامها، ويمكن تعديل حالة الحضور لكل يوم على حدة."));
      writing = false;
      return;
    }

    var card = ce("div", "lt-card");
    var sc = ce("div", "lt-scroll");
    var tb = ce("table");
    var thead = ce("thead"), tr = ce("tr");
    // القديم: التاريخ · بداية الحصة · انتهاء الحصة · المعلم · الطالب · الحصة/الباقة · المدة · الحساب · الحضور · القيمة · إجراءات
    var heads = ["التاريخ", "بداية الحصة", "انتهاء الحصة", "الأكاديمية", "الطالب", "الحصة / الباقة", "المدة", "الحساب", "الحضور", "القيمة", "إجراءات"];
    heads.forEach(function (h) {
      tr.appendChild(ce("th", null, h));
    });
    thead.appendChild(tr); tb.appendChild(thead);
    var tbody = ce("tbody");
    var isEmpty = !rows.length;
    if (isEmpty) {
      // القديم: الأحد عشر عنوانًا تفضل ظاهرة والجدول فاضي
    } else {
      rows.forEach(function (l) {
        var r = ce("tr");
        r.appendChild(ce("td", null, fmtDate(l.date)));
        var endT = endOf(l);
        r.appendChild(ce("td", null, fmtTime(tStart(l))));
        r.appendChild(ce("td", null, fmtTime(endT)));
        r.appendChild(ce("td", null, acName(l.academy_id, l.teacher_id)));
        r.appendChild(ce("td", null, sName(l.student_id)));
        r.appendChild(ce("td", null, l.calc_method === "package" ? "باقة" : "حصة"));
        r.appendChild(ce("td", null, durOf(l) ? num(durOf(l)) + " د" : "غير محدد"));
        r.appendChild(ce("td", null, calcLabel(l.calc_method)));
        var tdA = ce("td");
        var wrapA = ce("div", "lt-att");
        [["present", "حاضر", ICON.check, "ok"],
         ["absent", "غائب", ICON.xmark, "bad"],
         ["absent_paid", "غياب بأجر", ICON.cash, ""],
         ["pending", "انتظار", ICON.clock, ""]].forEach(function (o) {
          var on = (window.__nurAtt ? window.__nurAtt.normalize(l.attendance) : l.attendance) === o[0];
          var b = ce("button", "lt-attb" + (o[3] ? " " + o[3] : "") + (on ? " on" : ""));
          b.innerHTML = o[2];
          b.title = o[1];
          b.setAttribute("aria-label", o[1]);
          b.setAttribute("aria-pressed", on ? "true" : "false");
          b.onclick = function () { setAtt(l, on ? "" : o[0]); };
          wrapA.appendChild(b);
        });
        tdA.appendChild(wrapA); r.appendChild(tdA);
        r.appendChild(ce("td", null, money(l.price)));
        var tdE = ce("td");
        var act = ce("div"); act.style.cssText = "display:flex;align-items:center;gap:4px";
        var ed = ce("button", "lt-ico"); ed.innerHTML = ICON.pen;
        ed.title = "تعديل"; ed.setAttribute("aria-label", "تعديل");
        ed.onclick = function () { askEditScope(l); };
        act.appendChild(ed);
        var repeating = l.repeat && l.repeat !== "none";
        if (repeating) {
          var od = ce("button", "lt-ico warn"); od.innerHTML = ICON.calX;
          od.title = "حذف هذه الحصة فقط"; od.setAttribute("aria-label", "حذف هذه الحصة فقط");
          od.onclick = function () { askDeleteLesson(l, true); };
          act.appendChild(od);
        }
        var dl = ce("button", "lt-ico del"); dl.innerHTML = ICON.trash;
        dl.title = "حذف"; dl.setAttribute("aria-label", "حذف");
        dl.onclick = function () { askDeleteLesson(l, false); };
        act.appendChild(dl);
        tdE.appendChild(act); r.appendChild(tdE);
        tbody.appendChild(r);
      });
    }
    tb.appendChild(tbody);
    sc.appendChild(tb);
    card.appendChild(sc);
    if (isEmpty) card.appendChild(ce("div", "lt-empty", "لا توجد حصص مسجلة"));
    root.appendChild(card);
    /* عمود الحضور مثبّت على الشمال، وعمود الاسم بيلزق جنبه بالعرض الحقيقي */
    try {
      var tEl = card.querySelector("table");
      var aTd = card.querySelector("tbody tr td:nth-child(9)");
      if (tEl && aTd) tEl.style.setProperty("--nur-att-w", Math.round(aTd.getBoundingClientRect().width) + "px");
    } catch (e) { }

    // القديم: شريط تحت الجدول — إجمالي عدد الحصص · إجمالي الدقائق · إجمالي الوقت
    var totalMin = rows.reduce(function (a, l) { return a + durOf(l); }, 0);
    /* بطاقة الإجماليات الذهبية كانت إضافة منّا؛ التطبيق القديم ما فيهاش — اتشالت */

    root.appendChild(ce("p", "lt-note", "الحصص المتكررة تُعرض تلقائيًا في كل أيامها، ويمكن تعديل حالة الحضور لكل يوم على حدة."));
    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }

  /* نافذة «حصة جديدة» بتترسم جوه لوحة التطبيق اللي بنخفيها، فبتطلع مش باينة.
     بنكشف اللوحة وقت فتح النافذة ونخفيها تاني أول ما تقفل. */
  function revealApp() { hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = h.disp || ""; }); }
  function hideApp() { hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = "none"; }); }
  function watchDialog() {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var open = document.querySelector('[role="dialog"], div.fixed.inset-0.z-50');
      if (!open && tries > 3) { clearInterval(iv); hideApp(); }
      if (tries > 400) clearInterval(iv);
    }, 250);
  }


  /* بنخفي محتوى الشاشة ونسيب شريط التابات ظاهر: لو التاب ليست جوّه الكارت،
     بنخفي إخواتها جوّه الكارت مش الكارت كله (وإلا المحتوى الأصلي بيفضل ظاهر تحت بتاعنا). */
  function hideContent(pn, hidden) {
    var tl = pn.querySelector('[role="tablist"]');
    var keep = tl ? (tl.closest(".mb-3") || tl.parentElement) : null;
    var targets = [];
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      if (ch.classList && ch.classList.contains("nur-acbar")) return;   /* كارت «الأكاديمية الحالية» مشترك، ميتخفيش */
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

  /* التطبيق عنده كارت حصص؟ (جدول أو عنوان «تسجيل الحصص») — حتى لو فاضي */
  function appHasLessonsCard(pn) {
    if (document.querySelector(".route-content table:not(#nur-lessons table)")) return true;
    var nodes = pn.querySelectorAll("h1,h2,h3,h4,span,p,div");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest("#nur-lessons")) continue;
      if (el.children.length > 1) continue;
      if ((el.textContent || "").indexOf("تسجيل الحصص") === 0) return true;
    }
    return false;
  }

  function sync() {
    if (writing) return;
    var h = location.hash || "";
    var acad = h.indexOf("#/academy") === 0;
    var on = activeTab() === "الحصص" && (h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0 || acad);
    S.acadMode = h.indexOf("#/academies") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    /* التطبيق بيرسم كارت الحصص بنفسه (عنوان «تسجيل الحصص» + جدوله + فلتره + شرائحه).
       ده المصدر الوحيد: موديولنا بيقف برّه بالكامل — مفيش هيدر ولا شيبس ولا فلتر ولا جدول
       موازي، حتى لو كارت التطبيق فاضي (٠ حصة معروضة). قبل كده كنا بنقف بس لما الجدول
       فيه >٣ صفوف، فمع فلتر فترة فاضي كان جدولنا بيفضل شغال = واجهتين وأرقام متناقضة. */
    if (appHasLessonsCard(pn)) {
      if (root || hidden.length) restore();
      return;
    }
    if (root && root.parentNode === pn) return;
    restore();
    if (!origAdd) {
      var cand = Array.prototype.slice.call(document.querySelectorAll(".route-content button")).filter(function (b) { return /حصة جديدة/.test(b.textContent) && !b.closest('[id^="nur-"]'); })[0];
      if (cand) origAdd = cand;
    }
    injectCSS();
    if (acad) {
      /* على #/academy شريط التابات جوّه نفس الحاوية، فبنخفي كارت الحصص بس وبنحط جدولنا مكانه */
      var strip = pn.querySelector(".mb-3");
      var host = strip ? strip.parentNode : pn;
      var card = null;
      Array.prototype.slice.call(host.children).forEach(function (ch) {
        if (!card && ch !== strip && !ch.id) card = ch;
      });
      if (card) { hidden.push({ el: card, disp: card.style.display }); card.style.display = "none"; }
      root = ce("div"); root.id = "nur-lessons";
      host.appendChild(root);
    } else {
      /* مهم: شريط التابات بتاع التطبيق لازم يفضل ظاهر وشغّال، وإلا أي تاب تاني بيبقى مش قابل للوصول.
         بنخفي كارت المحتوى بس (اللي تحت الشريط) ونسيب الشريط. */
      root = ce("div"); root.id = "nur-lessons";
      pn.appendChild(root);
    }
    writing = true; root.innerHTML = ""; writing = false;
    /* نخفي كارت التطبيق بعد ما الداتا تجه ونرسم — مش قبلها. كان بيخفي فورًا
       والجدول بيتأخر ثواني على الموبايل، فيبقى التاب فاضي في النص. */
    var hideLater = !acad;
    if (hideLater) { try { root.style.visibility = "hidden"; } catch (e) { } }
    load().then(function (s) {
      render(s);
      if (hideLater) {
        /* الرسم خلص: نخفي كارت التطبيق ونظهر جدولنا في نفس اللحظة — مفيش وقت فاضي */
        try { hideContent(pn, hidden); } catch (e) { }
        try { root.style.visibility = ""; } catch (e) { }
      }
    }).catch(function () { try { root.style.visibility = ""; } catch (e) { } });
  }

  /* تفعيل التاب من الشريط مبيغيّرش الهاش، فالموديول ممكن يفضل شايف النود القديم
     ويرجع من غير رسم. الدالة دي بتمسح النود وتعيد البناء على النود الحالي. */
  window.__nurForceSync = window.__nurForceSync || {};
  window.__nurForceSync["nur-lessons"] = function () {
    try {
      var old = document.getElementById("nur-lessons");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      root = null;
      sync();
    } catch (e) { /* تجاهل */ }
  };
  function start() {
    /* كارت «الأكاديمية الحالية» فوق شريط التابات هو المصدر: أي تغيير فيه بيوصل هنا */
    window.__nurSetAcademy = function (id) { S.academy = id || ""; if (root) { try { render(); } catch (e) { } } };
    window.addEventListener("nur:academy", function (e) { window.__nurSetAcademy(e && e.detail ? e.detail.id : ""); });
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
