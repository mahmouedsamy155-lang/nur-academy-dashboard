/* تقارير الحصص — نافذة التقرير كما في التطبيق القديم
   القديم: زر «تقارير الحصص» يفتح نافذة: الفترة (هذا الأسبوع / هذا الشهر / فترة مخصصة)،
   الأكاديمية، المعلم، اختيار الطلاب، أقسام لكل طالب مع جدول الحصص واستبعاد حصة من التقرير،
   إجمالي الدقائق لكل طالب، وشريط إجمالي (عدد الحصص · الدقائق · الوقت)، وحفظ الصورة ومشاركتها.
   ونضيف نحن: تقرير الحضور والغياب · الرواتب والمستحقات · التسميع والأخطاء داخل النافذة نفسها. */
(function () {
  if (window.__nurReportsDialog) return;
  window.__nurReportsDialog = true;

  var DB = "nur-dash", STORE = "rows";
  var WEEK = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  var S = {
    period: "month", from: "", to: "", academy: "", teacher: "",
    students: [], excluded: {}, view: "lessons", busy: false,
    data: null, wrap: null, card: null, body: null, block: null
  };

  /* ---------- أدوات ---------- */
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function money(n) { return num(Math.round(Number(n || 0))) + " ج.م"; }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    if (p.length < 3) return "—";
    return num(Number(p[2])) + " " + MONTHS[Number(p[1]) - 1] + " " + num(p[0]);
  }
  /* dd/mm/yyyy بأرقام عربية-هندية — كما في القديم */
  function dshort(d) {
    var p = String(d || "").slice(0, 10).split("-");
    if (p.length < 3) return "—";
    return num(Number(p[2])) + "/" + num(Number(p[1])) + "/" + num(p[0]);
  }
  function weekday(d) {
    var p = String(d || "").slice(0, 10).split("-");
    if (p.length < 3) return "—";
    var dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return WEEK[dt.getDay()] || "—";
  }
  /* القديم: 0 دقيقة · ساعة واحدة · ساعتان · N ساعات (حتى ١٠) · N ساعة · و«N دقيقة» */
  function human(mins) {
    var m = Number(mins) || 0, t = Math.floor(m / 60), n = m % 60;
    var h = t === 0 ? "" : t === 1 ? "ساعة واحدة" : t === 2 ? "ساعتان" : t <= 10 ? num(t) + " ساعات" : num(t) + " ساعة";
    var mm = n === 0 ? "" : num(n) + " دقيقة";
    if (h && mm) return h + " و" + mm;
    return h || mm || "٠ دقيقة";
  }
  function fv(o, a, b) { if (!o) return null; var v = o[a]; if (v !== undefined && v !== null && v !== "") return v; return o[b]; }
  function nOf(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function nameIn(arr, id) { for (var i = 0; i < (arr || []).length; i++) if (String(arr[i].id) === String(id)) return arr[i].name || "—"; return "—"; }

  /* ---------- قراءة البيانات ---------- */
  function readRows() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB);
      r.onsuccess = function () {
        var db = r.result;
        if (!db.objectStoreNames.contains(STORE)) return res([]);
        var t = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
        t.onsuccess = function () { res(t.result || []); };
        t.onerror = function () { rej(t.error); };
      };
      r.onerror = function () { rej(r.error); };
    });
  }
  function group(rows) {
    var g = { lessons: [], students: [], teachers: [], academies: [], subscriptions: [], salaries: [], tasmi: [] };
    (rows || []).forEach(function (r) {
      var tbl = r.table || String(r.key || "").split(":")[0];
      if (!tbl || !g[tbl]) return;
      g[tbl].push(r.value || r);
    });
    return g;
  }

  /* ---------- الفترة ---------- */
  function periodRange() {
    var now = new Date();
    if (S.period === "week") {
      var d = new Date(now); d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); /* الأسبوع يبدأ السبت */
      return { from: ymd(d), to: ymd(now), label: "هذا الأسبوع" };
    }
    if (S.period === "month") return { from: ymd(new Date(now.getFullYear(), now.getMonth(), 1)), to: ymd(now), label: "هذا الشهر" };
    if (S.period === "all") return { from: "0000-01-01", to: "9999-12-31", label: "كل الفترة" };
    return { from: S.from || "0000-01-01", to: S.to || "9999-12-31", label: "فترة مخصصة" };
  }
  function inRange(d, r) {
    d = String(d || "").slice(0, 10);
    if (!d) return false;
    return d >= r.from && d <= r.to;
  }

  /* ---------- الحضور ---------- */
  function attOf(l) {
    var a = fv(l, "attendance", "att") || fv(l, "status", "state") || "";
    a = String(a);
    if (a === "paid_absent") a = "absent_paid";
    return a;
  }
  function attLabel(a) {
    return { present: "حاضر", absent: "غائب", absent_paid: "غياب بأجر", pending: "انتظار" }[a] || "—";
  }
  function isCounted(l) { var a = attOf(l); return a === "present" || a === "absent_paid"; }

  /* ---------- الحسابات ---------- */
  function monthlyOf(s) { return nOf(fv(s, "monthly_fee", "monthlyFee")); }
  function customOf(s) { return nOf(fv(s, "custom_price", "customPrice")); }
  function lessonPriceOf(s) { return nOf(fv(s, "price_per_lesson", "lessonPrice")); }
  function perMonthOf(s) { var n = nOf(fv(s, "lessons_per_month", "lessonsPerMonth")); return n > 0 ? n : 8; }
  function academyOfStudent(id) { var s = findById(S.data.students, id); return s ? String(fv(s, "academy_id", "academyId") || "") : ""; }
  function findById(arr, id) { for (var i = 0; i < (arr || []).length; i++) if (String(arr[i].id) === String(id)) return arr[i]; return null; }
  function isNoor(l) {
    var a = String(fv(l, "academy_id", "academyId") || "");
    return !a || a === "noor-academy";
  }
  function revenueOf(l) {
    var s = findById(S.data.students, fv(l, "student_id", "studentId"));
    if (!s) return 0;
    if (isNoor(l)) { var c = customOf(s); return c > 0 ? c : monthlyOf(s) / perMonthOf(s); }
    var p = lessonPriceOf(s);
    return p > 0 ? p : customOf(s);
  }
  function teacherDueOf(l) {
    var t = findById(S.data.teachers, fv(l, "teacher_id", "teacherId"));
    if (!t) return 0;
    var share = nOf(fv(t, "share_percent", "sharePercent"));
    return revenueOf(l) * (share > 0 ? share / 100 : 1);
  }

  function scopedLessons() {
    var r = periodRange();
    return S.data.lessons.filter(function (l) {
      if (!inRange(l.date, r)) return false;
      if (S.academy && String(fv(l, "academy_id", "academyId") || "") !== S.academy) return false;
      if (S.teacher && String(fv(l, "teacher_id", "teacherId") || "") !== S.teacher) return false;
      return true;
    });
  }
  function keyOf(l, i) { return String(l.id || "") + "@" + String(l.date || "") + "#" + i; }

  /* ---------- بناء الأقسام ---------- */
  function lessonsReport() {
    var all = scopedLessons();
    var pick = S.students;
    var list = pick.length ? all.filter(function (l) { return pick.indexOf(String(fv(l, "student_id", "studentId"))) !== -1; }) : all;
    var groups = [], byStudent = {};
    list.forEach(function (l, i) {
      var sid = String(fv(l, "student_id", "studentId") || "");
      if (!byStudent[sid]) { byStudent[sid] = { studentId: sid, items: [] }; groups.push(byStudent[sid]); }
      byStudent[sid].items.push({ lesson: l, key: keyOf(l, i) });
    });
    groups.forEach(function (g) {
      g.items.sort(function (a, b) {
        return (String(a.lesson.date || "") + String(fv(a.lesson, "start_time", "time") || "")).localeCompare(String(b.lesson.date || "") + String(fv(b.lesson, "start_time", "time") || ""));
      });
      var vis = g.items.filter(function (it) { return !S.excluded[it.key]; });
      g.visible = vis.length;
      g.count = vis.length;
      g.minutes = vis.reduce(function (a, it) { return a + nOf(fv(it.lesson, "duration_min", "duration")); }, 0);
    });
    var excludedCount = Object.keys(S.excluded).filter(function (k) { return S.excluded[k]; }).length;
    return {
      groups: groups,
      count: groups.reduce(function (a, g) { return a + g.count; }, 0),
      minutes: groups.reduce(function (a, g) { return a + g.minutes; }, 0),
      excluded: excludedCount
    };
  }

  function attendanceReport() {
    var r = periodRange();
    var L = scopedLessons();
    var per = S.data.students.filter(function (s) { return !S.academy || String(fv(s, "academy_id", "academyId") || "") === S.academy; }).map(function (s) {
      var mine = L.filter(function (l) { return String(fv(l, "student_id", "studentId")) === String(s.id); });
      var c = { present: 0, absent_paid: 0, absent: 0, pending: 0, none: 0 };
      mine.forEach(function (l) { var a = attOf(l); c[a] = (c[a] || 0) + 1; });
      return { name: s.name || "—", n: mine.length, c: c };
    }).filter(function (x) { return x.n > 0; });
    var total = per.reduce(function (a, x) { return a + x.n; }, 0);
    var counted = per.reduce(function (a, x) { return a + x.c.present + x.c.absent_paid; }, 0);
    return {
      counters: [["إجمالي الحصص", num(total)], ["المحتسبة", num(counted)], ["نسبة الحضور", num(pct(counted, total)) + "٪"], ["عدد الطلاب", num(per.length)]],
      headers: ["الطالب", "حاضر", "غياب بأجر", "غياب بدون أجر", "انتظار", "غير مسجل", "الإجمالي", "نسبة الحضور"],
      rows: per.map(function (x) {
        return [x.name, num(x.c.present), num(x.c.absent_paid), num(x.c.absent), num(x.c.pending), num(x.c.none), num(x.n), num(pct(x.c.present + x.c.absent_paid, x.n)) + "٪"];
      })
    };
  }

  function salaryReport() {
    var L = scopedLessons();
    var ts = S.data.teachers.filter(function (t) { return !S.teacher || String(t.id) === S.teacher; });
    var rows = ts.map(function (t) {
      var own = L.filter(function (l) { return String(fv(l, "teacher_id", "teacherId")) === String(t.id) && isCounted(l); });
      var due = own.reduce(function (a, l) { return a + teacherDueOf(l); }, 0);
      var paid = S.data.salaries.filter(function (s) { return String(fv(s, "teacher_id", "teacherId")) === String(t.id); }).reduce(function (a, s) { return a + nOf(s.paid); }, 0);
      return [t.name || "—", num(own.length), money(due), money(paid), money(Math.max(0, due - paid))];
    });
    var totalDue = ts.reduce(function (a, t) {
      return a + L.filter(function (l) { return String(fv(l, "teacher_id", "teacherId")) === String(t.id) && isCounted(l); }).reduce(function (s, l) { return s + teacherDueOf(l); }, 0);
    }, 0);
    return {
      counters: [["عدد المعلمين", num(ts.length)], ["إجمالي المستحق", money(totalDue)]],
      headers: ["المعلم", "حصص محتسبة", "المستحق", "المصروف", "المتبقي"],
      rows: rows
    };
  }

  function tasmiReport() {
    var r = periodRange();
    var T = S.data.tasmi.filter(function (t) {
      if (!inRange(t.date, r)) return false;
      if (S.teacher) return false;
      if (S.academy) {
        var st = findById(S.data.students, fv(t, "student_id", "studentId"));
        if (!st || String(fv(st, "academy_id", "academyId") || "") !== S.academy) return false;
      }
      return true;
    });
    var errs = T.reduce(function (a, t) { return a + (t.errors ? t.errors.length : nOf(t.errors_count)); }, 0);
    var avg = T.length ? Math.round(T.reduce(function (a, t) { return a + nOf(t.score); }, 0) / T.length) : 0;
    return {
      counters: [["عدد الجلسات", num(T.length)], ["متوسط الدرجة", num(avg)], ["إجمالي الأخطاء", num(errs)]],
      headers: ["التاريخ", "الطالب", "الدرجة", "التقييم", "الأخطاء", "نوع الواجب"],
      rows: T.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); }).map(function (t) {
        return [fmtDate(t.date), nameIn(S.data.students, fv(t, "student_id", "studentId")), num(t.score == null ? "—" : t.score), t.rating || "—",
          num(t.errors ? t.errors.length : nOf(t.errors_count)), t.hw_type || "—"];
      })
    };
  }

  /* ---------- واجهة ---------- */
  var CSS = [
    ".nrd-hd-tools{display:flex;align-items:center;gap:6px;margin-inline-start:auto}",
    ".nrd-vsel{border:1px solid #e2d7bd;background:#fff;color:#5c5340;border-radius:10px;padding:6px 8px;font-family:inherit;font-size:11.5px;min-height:38px;max-width:150px}",
    ".nrd-ov{position:fixed;inset:0;z-index:120000;display:flex;align-items:flex-start;justify-content:center;background:rgba(23,20,15,.5);padding:16px 10px 96px;overflow:auto;direction:rtl;font-family:Cairo,system-ui,sans-serif}",
    ".nrd-card{background:#fffdf8;color:#2b2419;border:1px solid #e6dcc4;border-radius:18px;width:min(760px,100%);box-shadow:0 24px 60px -22px rgba(0,0,0,.55);overflow:hidden;display:flex;flex-direction:column;max-height:calc(100dvh - 112px)}",
    ".nrd-hd{display:flex;align-items:flex-start;gap:8px;padding:14px 16px 10px;border-bottom:1px solid #f0e8d8;background:#fffdf8;position:sticky;top:0;z-index:2}",
    ".nrd-hd h2{margin:0;font-size:17px;font-weight:700}",
    ".nrd-hd p{margin:3px 0 0;font-size:12px;color:#6b6255}",
    ".nrd-x{margin-inline-start:auto;border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;min-width:40px;min-height:40px;font-size:16px;cursor:pointer;font-family:inherit}",
    ".nrd-bd{padding:12px 16px 16px;overflow:auto}",
    ".nrd-grid{display:grid;grid-template-columns:1fr;gap:10px}",
    "@media(min-width:640px){.nrd-grid{grid-template-columns:1fr 1fr}}",
    ".nrd-f{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#6b6255}",
    ".nrd-f select,.nrd-f input{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:13px;padding:8px 10px;min-height:40px}",
    ".nrd-fs{border:1px solid #e6dcc4;border-radius:12px;padding:10px;margin:10px 0 0}",
    ".nrd-fs legend{font-size:13px;font-weight:700;padding:0 6px}",
    ".nrd-students{display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:150px;overflow:auto;margin-top:6px}",
    ".nrd-chk{display:flex;align-items:center;gap:6px;min-height:34px;font-size:13px;color:#2b2419}",
    ".nrd-chk input[type=checkbox]{accent-color:#ac822a;width:18px;height:18px;cursor:pointer}",
    ".nrd-acts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}",
    ".nrd-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;padding:9px 14px;font-size:12.5px;font-family:inherit;cursor:pointer;min-height:42px}",
    ".nrd-btn:disabled{opacity:.55;cursor:default}",
    ".nrd-warn{margin:10px 0 0;font-size:12.5px;color:#9b2c2c}",
    ".nrd-note{margin:10px 0 0;font-size:12.5px;color:#6b6255}",
    ".nrd-link{border:0;background:none;color:#ac822a;font-family:inherit;font-size:12.5px;cursor:pointer;padding:0 4px;text-decoration:underline}",
    ".nrd-rep{margin-top:14px;border-top:1px solid #f0e8d8;padding-top:12px}",
    ".nrd-rep h3{margin:0 0 6px;text-align:center;font-size:16px;font-weight:700;color:#ac822a}",
    ".nrd-meta{text-align:center;font-size:12.5px;color:#5d5546;line-height:1.9;margin-bottom:10px}",
    ".nrd-sec{border:1px solid #ac822a66;border-radius:12px;padding:10px;margin-bottom:10px}",
    ".nrd-sec.off{opacity:.6}",
    ".nrd-sec-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px}",
    ".nrd-sec-hd h4{margin:0;font-size:14px;font-weight:700;color:#ac822a}",
    ".nrd-sec-hd span{font-size:12px;color:#5d5546}",
    ".nrd-tblwrap{overflow-x:auto}",
    ".nrd-tbl{width:100%;border-collapse:collapse;font-size:11.5px}",
    ".nrd-tbl th,.nrd-tbl td{border:1px solid #e6dcc4;padding:6px 5px;text-align:right;white-space:nowrap}",
    ".nrd-tbl th{background:#fdfbf5;color:#6b6255;font-weight:600}",
    ".nrd-tbl tr.exc td{opacity:.45;text-decoration:line-through}",
    ".nrd-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11px;background:#f4f1ea;color:#7a7059}",
    ".nrd-badge.present{background:#f7f1e3;color:#7a5c14}",
    ".nrd-badge.absent{background:#fdeaea;color:#9b2c2c}",
    ".nrd-badge.absent_paid{background:#f4f1ea;color:#5d5546}",
    ".nrd-badge.pending{background:#eef2f7;color:#3d5573}",
    ".nrd-eye{border:1px solid #e2d7bd;background:#fff;color:#5d5546;border-radius:8px;width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}",
    ".nrd-eye svg{width:16px;height:16px}",
    ".nrd-eye.off{background:#f7f1e3;border-color:#ac822a;color:#7a5c14}",
    ".nrd-min{margin:8px 0 0;background:#faf6ec;border-radius:10px;padding:7px 10px;font-size:12.5px;font-weight:600;color:#5d5546}",
    ".nrd-sum{display:grid;grid-template-columns:1fr;gap:8px;border:2px solid #ac822a;border-radius:12px;padding:10px;text-align:center;margin-top:10px}",
    "@media(min-width:640px){.nrd-sum{grid-template-columns:repeat(3,1fr)}}",
    ".nrd-sum p{margin:0}",
    ".nrd-sum .k{font-size:11.5px;color:#6b6255}",
    ".nrd-sum .v{font-size:16px;font-weight:700}",
    ".nrd-empty{padding:22px;text-align:center;color:#6b6255;font-size:13px}",
    ".nrd-counts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}",
    ".nrd-count{background:#faf6ec;border:1px solid #efe6d4;border-radius:10px;padding:7px 11px;font-size:12px;color:#6b6255}",
    ".nrd-count b{display:block;font-size:16px;color:#2b2419}",
    ".nrd-toast{position:fixed;bottom:calc(env(safe-area-inset-bottom, 0px) + 88px);left:50%;transform:translateX(-50%);background:#fffdf8;border:1px solid #d4af37;color:#2b2419;border-radius:12px;padding:10px 16px;font-size:12.5px;box-shadow:0 12px 30px -12px rgba(0,0,0,.4);z-index:130000;direction:rtl;font-family:Cairo,system-ui,sans-serif}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-reports-css")) return;
    var st = ce("style"); st.id = "nur-reports-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function toast(msg) {
    var t = ce("div", "nrd-toast", msg);
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
  }

  function scopeLabel() {
    if (S.academy) return nameIn(S.data.academies, S.academy);
    return "جميع الأكاديميات";
  }

  function el(tag, cls, text, parent) { var n = ce(tag, cls, text); if (parent) parent.appendChild(n); return n; }

  function renderControls(bd) {
    var grid = el("div", "nrd-grid", null, bd);

    var f1 = el("label", "nrd-f", "الفترة الزمنية", grid);
    var sel = ce("select");
    [["week", "هذا الأسبوع"], ["month", "هذا الشهر"], ["custom", "فترة مخصصة"], ["all", "كل الفترة"]].forEach(function (o) {
      var op = ce("option", null, o[1]); op.value = o[0]; if (S.period === o[0]) op.selected = true; sel.appendChild(op);
    });
    sel.setAttribute("aria-label", "فترة التقرير");
    sel.onchange = function () { S.period = sel.value; if (S.period === "custom" && !S.from) { var r = periodRange(); S.from = ymd(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); S.to = ymd(new Date()); } draw(); };
    f1.appendChild(sel);

    var f2 = el("label", "nrd-f", "الأكاديمية", grid);
    var ac = ce("select"); ac.setAttribute("aria-label", "أكاديمية التقرير");
    var oAll = ce("option", null, "جميع الأكاديميات"); oAll.value = ""; ac.appendChild(oAll);
    S.data.academies.forEach(function (a) {
      var op = ce("option", null, a.name || "—"); op.value = a.id; if (S.academy === String(a.id)) op.selected = true; ac.appendChild(op);
    });
    ac.onchange = function () { S.academy = ac.value; S.teacher = ""; S.students = []; draw(); };
    f2.appendChild(ac);

    var f3 = el("label", "nrd-f", "المعلم", grid);
    var ts = ce("select"); ts.setAttribute("aria-label", "معلم التقرير");
    var oT = ce("option", null, "كل المعلمين"); oT.value = ""; ts.appendChild(oT);
    S.data.teachers.forEach(function (t) {
      var op = ce("option", null, t.name || "—"); op.value = t.id; if (S.teacher === String(t.id)) op.selected = true; ts.appendChild(op);
    });
    ts.onchange = function () { S.teacher = ts.value; S.students = []; draw(); };
    f3.appendChild(ts);

    if (S.period === "custom") {
      var f4 = el("label", "nrd-f", "من تاريخ", grid);
      var d1 = ce("input"); d1.type = "date"; d1.value = S.from; d1.setAttribute("aria-label", "من تاريخ التقرير");
      d1.onchange = function () { S.from = d1.value; draw(); };
      f4.appendChild(d1);
      var f5 = el("label", "nrd-f", "إلى تاريخ", grid);
      var d2 = ce("input"); d2.type = "date"; d2.value = S.to; d2.setAttribute("aria-label", "إلى تاريخ التقرير");
      d2.onchange = function () { S.to = d2.value; draw(); };
      f5.appendChild(d2);
    }

    /* الطلاب */
    var fs = el("fieldset", "nrd-fs", null, bd);
    el("legend", null, "الطلاب", fs);
    var r = periodRange();
    var inScope = S.data.students.filter(function (s) {
      if (S.academy && String(fv(s, "academy_id", "academyId") || "") !== S.academy) return false;
      return true;
    });
    var allLbl = el("label", "nrd-chk", null, fs);
    var allChk = ce("input"); allChk.type = "checkbox"; allChk.checked = !S.students.length;
    allChk.onchange = function () { S.students = []; draw(); };
    allLbl.appendChild(allChk); allLbl.appendChild(document.createTextNode("كل الطلاب"));
    var list = el("div", "nrd-students", null, fs);
    inScope.forEach(function (s) {
      var l = el("label", "nrd-chk", null, list);
      var c = ce("input"); c.type = "checkbox"; c.checked = S.students.indexOf(String(s.id)) !== -1;
      c.onchange = function () {
        var id = String(s.id), i = S.students.indexOf(id);
        if (c.checked && i === -1) S.students.push(id);
        if (!c.checked && i !== -1) S.students.splice(i, 1);
        draw();
      };
      l.appendChild(c); l.appendChild(document.createTextNode(s.name || "—"));
    });

    if (S.period === "custom" && S.from && S.to && S.from > S.to) {
      el("p", "nrd-warn", "تاريخ البداية يجب ألا يكون بعد تاريخ النهاية", bd);
    }
  }

  function renderLessons(bd) {
    var rep = lessonsReport();
    var r = periodRange();

    var acts = el("div", "nrd-acts", null, bd);
    var save = el("button", "nrd-btn", "حفظ الصورة", acts); save.type = "button";
    var share = el("button", "nrd-btn", "مشاركة الصورة عبر واتساب", acts); share.type = "button";
    save.disabled = share.disabled = S.busy || !rep.count;
    save.onclick = function () { exportImage(false); };
    share.onclick = function () { exportImage(true); };

    if (rep.excluded) {
      var note = el("p", "nrd-note", "حصص مستبعدة من التقرير والإجمالي: " + num(rep.excluded) + " — تبقى محفوظة في سجل الحصص دون تغيير. ", bd);
      var showAll = el("button", "nrd-link", "إظهار الكل", note);
      showAll.type = "button";
      showAll.onclick = function () { S.excluded = {}; draw(); };
    }

    var block = el("div", "nrd-rep", null, bd);
    block.dir = "rtl";
    el("h3", null, "تقارير الحصص", block);
    var meta = el("div", "nrd-meta", null, block);
    el("p", null, scopeLabel(), meta);
    el("p", null, fmtDate(r.from) + " — " + fmtDate(r.to), meta);
    el("p", null, "المعلم: " + (S.teacher ? nameIn(S.data.teachers, S.teacher) : "كل المعلمين"), meta);

    if (!rep.groups.length) { el("p", "nrd-empty", "لا توجد حصص أو بيانات مطابقة", block); return; }

    rep.groups.forEach(function (g) {
      var sec = el("section", "nrd-sec" + (g.count ? "" : " off"), null, block);
      var hd = el("div", "nrd-sec-hd", null, sec);
      el("h4", null, nameIn(S.data.students, g.studentId) || "طالب", hd);
      el("span", null, "عدد الحصص: " + num(g.count), hd);

      var wrap = el("div", "nrd-tblwrap", null, sec);
      var tbl = el("table", "nrd-tbl", null, wrap);
      var thead = el("thead", null, null, tbl), tr = el("tr", null, null, thead);
      ["#", "اليوم", "التاريخ", "المدة", "حالة الحضور"].forEach(function (h) { el("th", null, h, tr); });
      var thAct = el("th", "nrd-noprint", "في التقرير", tr);
      thAct.className = "nrd-noprint";

      var tbody = el("tbody", null, null, tbl);
      var shown = 0;
      g.items.forEach(function (it) {
        var exc = !!S.excluded[it.key];
        var row = el("tr", exc ? "exc" : "", null, tbody);
        if (!exc) shown++;
        el("td", null, exc ? "—" : num(shown), row);
        el("td", null, weekday(it.lesson.date), row);
        el("td", null, dshort(it.lesson.date), row);
        el("td", null, num(nOf(fv(it.lesson, "duration_min", "duration"))) + " دقيقة", row);
        var tdA = el("td", null, null, row);
        var a = attOf(it.lesson);
        var badge = el("span", "nrd-badge " + a, a === "absent" ? "غياب بدون أجر" : attLabel(a), tdA);
        badge.setAttribute("data-attendance", a || "unrecorded");
        var tdT = el("td", "nrd-noprint", null, row);
        var label = exc ? "إظهار الحصة واحتسابها" : "استبعاد الحصة من التقرير";
        var btn = el("button", "nrd-eye" + (exc ? " off" : ""), null, tdT);
        btn.type = "button";
        btn.innerHTML = exc
          ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 3 18 18"/><path d="M10.6 5.2A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4"/><path d="M6.3 6.4A16.8 16.8 0 0 0 2 12s3.6 7 10 7a10.8 10.8 0 0 0 4.2-.8"/></svg>';
        btn.setAttribute("aria-label", label);
        btn.setAttribute("title", label);
        btn.setAttribute("aria-pressed", exc ? "true" : "false");
        btn.onclick = function () { if (exc) delete S.excluded[it.key]; else S.excluded[it.key] = true; draw(); };
      });

      el("p", "nrd-min", "إجمالي الدقائق: " + num(g.minutes) + " دقيقة — " + human(g.minutes), sec);
    });

    var sum = el("div", "nrd-sum", null, block);
    [["إجمالي عدد الحصص", num(rep.count)], ["إجمالي الدقائق", num(rep.minutes) + " دقيقة"], ["إجمالي الوقت", human(rep.minutes)]].forEach(function (x) {
      var d = el("div", null, null, sum);
      el("p", "k", x[0], d);
      el("p", "v", x[1], d);
    });
  }

  function renderTableReport(bd, title, rep) {
    var block = el("div", "nrd-rep", null, bd);
    block.dir = "rtl";
    el("h3", null, title, block);
    var counts = el("div", "nrd-counts", null, block);
    (rep.counters || []).forEach(function (c) {
      var d = el("div", "nrd-count", c[0], counts);
      el("b", null, c[1], d);
    });
    if (!rep.rows.length) { el("p", "nrd-empty", "لا توجد بيانات في هذه الفترة", block); return; }
    var wrap = el("div", "nrd-tblwrap", null, block);
    var tbl = el("table", "nrd-tbl", null, wrap);
    var thead = el("thead", null, null, tbl), tr = el("tr", null, null, thead);
    rep.headers.forEach(function (h) { el("th", null, h, tr); });
    var tbody = el("tbody", null, null, tbl);
    rep.rows.forEach(function (r) {
      var row = el("tr", null, null, tbody);
      r.forEach(function (cell) { el("td", null, String(cell), row); });
    });
  }

  var VIEWS = [["lessons", "تقارير الحصص"], ["attendance", "الحضور والغياب"], ["salary", "الرواتب والمستحقات"], ["tasmi", "التسميع والأخطاء"]];

  function draw() {
    if (!S.body) return;
    S.body.innerHTML = "";
    renderControls(S.body);
    if (S.view === "lessons") renderLessons(S.body);
    else if (S.view === "attendance") renderTableReport(S.body, "تقرير الحضور والغياب", attendanceReport());
    else if (S.view === "salary") renderTableReport(S.body, "تقرير الرواتب والمستحقات", salaryReport());
    else renderTableReport(S.body, "تقرير التسميع والأخطاء", tasmiReport());
  }

  /* ---------- صورة التقرير ---------- */
  function reportBlock() { return S.card ? S.card.querySelector(".nrd-rep") : null; }

  function exportImage(share) {
    var blk = reportBlock();
    if (!blk) return;
    var r = periodRange();
    var name = "تقارير-الحصص-" + (S.period === "custom" ? r.from + "-" + r.to : r.label) + ".png";
    S.busy = true;
    toast("جارٍ تجهيز الصورة…");
    buildCanvas(blk).then(function (blob) {
      S.busy = false;
      if (!blob) { toast("لا يوجد ما يُحفظ"); return; }
      if (share) {
        var file = new File([blob], name, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file], title: "تقارير الحصص" }).then(function () { toast("تمت المشاركة"); })
            .catch(function () { downloadBlob(blob, name); });
        }
        downloadBlob(blob, name); toast("المشاركة غير متاحة هنا؛ تم تنزيل الصورة");
        return;
      }
      downloadBlob(blob, name);
      toast("تم حفظ الصورة");
    }).catch(function () { S.busy = false; toast("تعذّر حفظ الصورة"); });
  }
  function downloadBlob(blob, name) {
    var u = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = u; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  }

  /* صورة من الجدول: عنوان + البيانات + الأقسام، بلا أزرار */
  function buildCanvas(blk) {
    var clone = blk.cloneNode(true);
    Array.prototype.slice.call(clone.querySelectorAll(".nrd-noprint, button")).forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    var dpr = 2, pad = 24, W = 760;
    var rows = [];
    Array.prototype.slice.call(clone.querySelectorAll(".nrd-sec")).forEach(function (sec) {
      var nameEl = sec.querySelector("h4"), cntEl = sec.querySelector(".nrd-sec-hd span");
      rows.push({ type: "head", name: nameEl ? nameEl.textContent : "", count: cntEl ? cntEl.textContent : "" });
      Array.prototype.slice.call(sec.querySelectorAll("table tr")).forEach(function (tr) {
        rows.push({ type: "row", cells: Array.prototype.slice.call(tr.children).map(function (c) { return (c.textContent || "").trim(); }) });
      });
      var minEl = sec.querySelector(".nrd-min");
      if (minEl) rows.push({ type: "min", text: minEl.textContent });
    });
    var sumEls = Array.prototype.slice.call(clone.querySelectorAll(".nrd-sum > div")).map(function (d) {
      var k = d.querySelector(".k"), v = d.querySelector(".v");
      return { k: k ? k.textContent : "", v: v ? v.textContent : "" };
    });
    var metaEls = Array.prototype.slice.call(clone.querySelectorAll(".nrd-meta p")).map(function (p) { return p.textContent; });

    var headH = 34, rowH = 30, secH = 30, minH = 28, sumH = sumEls.length ? 56 : 0, topH = 62 + metaEls.length * 20;
    var H = pad + topH + rows.reduce(function (a, r) { return a + (r.type === "row" ? rowH : r.type === "head" ? secH : minH); }, 0) + sumH + pad;
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);
    x.fillStyle = "#fdfbf5"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#ac822a"; x.fillRect(0, 0, W, 6);
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    x.fillStyle = "#ac822a"; x.font = "700 20px Cairo, system-ui, sans-serif";
    x.fillText("تقارير الحصص", W - pad, pad + 14);
    var y = pad + 40;
    x.fillStyle = "#5d5546"; x.font = "400 13px Cairo, system-ui, sans-serif";
    metaEls.forEach(function (t) { x.fillText(t, W - pad, y); y += 20; });
    y = pad + topH;

    rows.forEach(function (r) {
      if (r.type === "head") {
        x.fillStyle = "#2b2419"; x.font = "700 15px Cairo, system-ui, sans-serif";
        x.fillText(r.name, W - pad, y + 14);
        x.textAlign = "left";
        x.fillStyle = "#5d5546"; x.font = "400 13px Cairo, system-ui, sans-serif";
        x.fillText(r.count, pad, y + 14);
        x.textAlign = "right";
        y += secH;
      } else if (r.type === "min") {
        x.fillStyle = "#faf6ec"; x.fillRect(pad, y, W - pad * 2, minH - 6);
        x.fillStyle = "#5d5546"; x.font = "600 12.5px Cairo, system-ui, sans-serif";
        x.fillText(r.text, W - pad - 8, y + (minH - 6) / 2);
        y += minH;
      } else {
        var cols = r.cells.length || 1;
        var step = (W - pad * 2) / cols;
        r.cells.forEach(function (c, i) {
          x.fillStyle = "#2b2419"; x.font = (i === 0 ? "600 " : "400 ") + "12.5px Cairo, system-ui, sans-serif";
          x.fillText(c, W - pad - step * i - 6, y + rowH / 2);
        });
        x.strokeStyle = "#efe6d4"; x.beginPath(); x.moveTo(pad, y + rowH); x.lineTo(W - pad, y + rowH); x.stroke();
        y += rowH;
      }
    });

    if (sumEls.length) {
      x.strokeStyle = "#ac822a"; x.lineWidth = 2;
      x.strokeRect(pad, y + 6, W - pad * 2, sumH - 12);
      var cw = (W - pad * 2) / sumEls.length;
      sumEls.forEach(function (s, i) {
        var cx = W - pad - cw * i - cw / 2;
        x.textAlign = "center";
        x.fillStyle = "#6b6255"; x.font = "400 11.5px Cairo, system-ui, sans-serif";
        x.fillText(s.k, cx, y + 22);
        x.fillStyle = "#2b2419"; x.font = "700 15px Cairo, system-ui, sans-serif";
        x.fillText(s.v, cx, y + 40);
      });
      x.textAlign = "right";
    }

    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, "image/png"); });
  }

  /* ---------- فتح/إغلاق ---------- */
  function close() {
    document.removeEventListener("keydown", onKey);
    if (S.wrap && S.wrap.parentNode) S.wrap.parentNode.removeChild(S.wrap);
    S.wrap = S.card = S.body = null;
  }
  function onKey(e) { if (e.key === "Escape") close(); }

  function open(opts) {
    opts = opts || {};
    injectCSS();
    close();
    S.view = opts.view || "lessons";
    S.academy = opts.academy || "";
    var ov = ce("div", "nrd-ov");
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    var card = ce("div", "nrd-card");
    ov.appendChild(card);
    document.body.appendChild(ov);
    S.wrap = ov; S.card = card;
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", onKey);

    var hd = el("div", "nrd-hd", null, card);
    var hwrap = el("div", null, null, hd);
    el("h2", null, "تقارير الحصص", hwrap);
    var sub = el("p", null, "جارٍ قراءة البيانات…", hwrap);
    var tools = el("div", "nrd-hd-tools", null, hd);
    var vsel = ce("select", "nrd-vsel");
    vsel.setAttribute("aria-label", "نوع التقرير");
    VIEWS.forEach(function (v) {
      var o = ce("option", null, v[1]); o.value = v[0];
      if (S.view === v[0]) o.selected = true;
      vsel.appendChild(o);
    });
    vsel.onchange = function () { S.view = vsel.value; draw(); };
    tools.appendChild(vsel);
    var x = el("button", "nrd-x", "✕", tools);
    x.type = "button"; x.setAttribute("aria-label", "إغلاق");
    x.onclick = close;

    var bd = el("div", "nrd-bd", null, card);
    S.body = bd;

    readRows().then(function (rows) {
      S.data = group(rows);
      sub.textContent = scopeLabel();
      draw();
    }).catch(function (err) {
      if (window.console) console.error("nrd:", err);
      bd.textContent = "تعذر قراءة بيانات التطبيق.";
    });
  }

  window.nurOpenLessonReports = open;
})();
