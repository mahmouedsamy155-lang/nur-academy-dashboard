/* ============================================================
   reports-pro.js — مكتبة تقارير في تبويب «التقارير» (قراءة فقط)
   يُحمَّل بسطر في index.html:
   <script src="./modules/enhance/reports-pro.js" defer></script>
   ستة تقارير: الحصص بفترة، الحضور والغياب، الرواتب والمستحقات،
   التسميع والأخطاء، اشتراكات الطلاب، أداء المعلمين.
   كل تقرير بفترة من/إلى + فلتر أكاديمية/معلم + CSV + صورة + واتساب.
   لا يكتب أي بيانات — قراءة فقط من مخزن التطبيق (nur-dash).
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurReportsPro) return;
  window.__nurReportsPro = true;

  var DB = "nur-dash", STORE = "rows";
  var S = { rows: null, report: "lessons", from: "", to: "", academy: "", teacher: "", open: false };
  var el = {};

  var ATT = { present: "حاضر", paid_absent: "غياب بأجر", unpaid_absent: "غياب بدون أجر", waiting: "انتظار", none: "غير مسجل" };
  function attLabel(v) { return ATT[v] || "غير مسجل"; }

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }
  function ymd(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (dd < 10 ? "0" + dd : dd); }
  function money(n) { return toAr(Math.round(Number(n || 0))) + " ج.م"; }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function fit(ctx, text, maxWidth) {
    if (!text) return "";
    if (ctx.measureText(text).width <= maxWidth) return text;
    var out = text;
    while (out.length > 1 && ctx.measureText(out + "…").width > maxWidth) out = out.slice(0, -1);
    return out + "…";
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function tableToPng(o) {
    var scale = 2, colW = 150, rowH = 34, headH = 40, pad = 28;
    var headers = o.headers, rows = o.rows && o.rows.length ? o.rows : [headers.map(function (_, i) { return i === 0 ? "لا توجد بيانات في هذه الفترة" : ""; })];
    var width = Math.max(820, pad * 2 + headers.length * colW);
    var height = pad * 2 + 66 + headH + rows.length * rowH;
    var cv = document.createElement("canvas");
    cv.width = width * scale; cv.height = height * scale;
    var ctx = cv.getContext("2d");
    if (!ctx) return Promise.reject(new Error("no-canvas"));
    ctx.scale(scale, scale);
    ctx.direction = "rtl";
    ctx.textBaseline = "middle";
    var font = function (size, weight) { return (weight || "400") + " " + size + 'px "Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif'; };
    ctx.fillStyle = "#fdfaf4"; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#2a221a"; ctx.font = font(21, "700"); ctx.textAlign = "right";
    ctx.fillText(o.title, width - pad, pad + 14);
    if (o.subtitle) { ctx.fillStyle = "#8a7f70"; ctx.font = font(12); ctx.fillText(o.subtitle, width - pad, pad + 38); }
    ctx.beginPath(); ctx.arc(pad + 12, pad + 14, 11, 0, Math.PI * 2); ctx.fillStyle = "#d0a348"; ctx.fill();
    var top = pad + 66, tw = width - pad * 2;
    ctx.fillStyle = "#f6efe1"; ctx.fillRect(pad, top, tw, headH);
    ctx.strokeStyle = "#e5ddce"; ctx.lineWidth = 1; ctx.strokeRect(pad, top, tw, headH);
    ctx.fillStyle = "#6b5f4d"; ctx.font = font(12, "600"); ctx.textAlign = "center";
    var step = tw / headers.length;
    headers.forEach(function (h, i) { ctx.fillText(fit(ctx, h, step - 10), pad + tw - step * i - step / 2, top + headH / 2); });
    rows.forEach(function (r, ri) {
      var y = top + headH + ri * rowH;
      ctx.fillStyle = ri % 2 === 0 ? "#fffdf8" : "#fbf6ea"; ctx.fillRect(pad, y, tw, rowH);
      ctx.strokeStyle = "#eee5d5"; ctx.strokeRect(pad, y, tw, rowH);
      ctx.fillStyle = "#2a221a"; ctx.font = font(12);
      headers.forEach(function (_, ci) {
        ctx.fillText(fit(ctx, r[ci] == null ? "" : String(r[ci]), step - 10), pad + tw - step * ci - step / 2, y + rowH / 2);
      });
    });
    ctx.fillStyle = "#8a7f70"; ctx.font = font(11); ctx.textAlign = "right";
    ctx.fillText("نور الدين — إدارة الحصص والأكاديميات", width - pad, top + headH + rows.length * rowH + 20);
    return new Promise(function (res, rej) { cv.toBlob(function (b) { b ? res(b) : rej(new Error("no-blob")); }, "image/png"); });
  }

  function onReportsTab() {
    var h = location.hash || "";
    return h.indexOf("#/noor") !== -1;
  }

  var CSS = [
    ".rpx-fab{position:fixed;bottom:78px;inset-inline-start:16px;z-index:66;display:none;align-items:center;gap:6px;",
    "padding:10px 16px;border-radius:999px;background:#2a221a;color:#fff;border:0;font-family:Cairo,system-ui,sans-serif;",
    "font-size:13px;box-shadow:0 10px 26px -10px rgba(0,0,0,.5);cursor:pointer}",
    ".rpx-fab.on{display:inline-flex}",
    ".rpx-wrap{position:fixed;inset:0;z-index:69;display:none;align-items:flex-start;justify-content:center;background:rgba(20,26,21,.45);padding:18px;overflow:auto;font-family:Cairo,system-ui,sans-serif;direction:rtl}",
    ".rpx-wrap.on{display:flex}",
    ".rpx-card{background:#fff;color:#2b2419;border-radius:18px;width:min(880px,100%);padding:16px;box-shadow:0 24px 60px -24px rgba(0,0,0,.5)}",
    ".rpx-card h3{margin:0 0 8px;font-family:Amiri,serif;font-size:19px}",
    ".rpx-filters{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-bottom:10px}",
    ".rpx-f{display:flex;flex-direction:column;font-size:12px;color:#6b6255;gap:4px}",
    ".rpx-f input,.rpx-f select{padding:7px;border-radius:10px;border:1px solid #e6ddcb;font-family:inherit;font-size:13px;background:#fff;color:#2b2419}",
    ".rpx-btn{border:1px solid #e6ddcb;background:#fff;color:#2b2419;border-radius:10px;padding:8px 12px;font-size:13px;cursor:pointer;font-family:inherit}",
    ".rpx-btn.gold{background:#bc9041;border-color:#bc9041;color:#fff}",
    ".rpx-counters{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}",
    ".rpx-c{background:#faf6ec;border:1px solid #efe6d4;border-radius:12px;padding:8px 12px;font-size:12px;color:#6b6255}",
    ".rpx-c b{display:block;font-size:17px;color:#2b2419;font-family:Amiri,serif}",
    ".rpx-table{width:100%;border-collapse:collapse;font-size:12px}",
    ".rpx-table th,.rpx-table td{border-bottom:1px solid #f0e8d8;padding:7px 6px;text-align:right;white-space:nowrap}",
    ".rpx-table th{color:#6b6255;font-weight:600}",
    ".rpx-empty{padding:16px;text-align:center;color:#6b6255;font-size:13px}"
  ].join("\n");

  function openDb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB);
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function readRows() {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        if (!db.objectStoreNames.contains(STORE)) return res([]);
        var t = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
        t.onsuccess = function () { res(t.result || []); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function group(rows) {
    var g = {};
    rows.forEach(function (r) {
      var tbl = r.table || String(r.key || "").split(":")[0];
      if (!tbl) return;
      (g[tbl] = g[tbl] || []).push(r.value || r);
    });
    return g;
  }

  var REPORTS = [
    ["lessons", "تقرير الحصص بفترة"],
    ["attendance", "الحضور والغياب"],
    ["salary", "الرواتب والمستحقات"],
    ["tasmi", "التسميع والأخطاء"],
    ["subs", "اشتراكات الطلاب"],
    ["teachers", "أداء المعلمين"]
  ];

  function build() {
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);
    var alignedStyle = document.createElement("style"); alignedStyle.textContent = "\n.rpx-fab{position:static;inset:auto;min-height:44px;margin:0 0 12px;padding:10px 16px;gap:8px;background:var(--primary,#c9a227);color:var(--primary-foreground,#2a2415);border:1px solid var(--border,#e3ce92);box-shadow:0 4px 12px #57441912;font:600 14px var(--font-sans,Tajawal,sans-serif)}\n.rpx-fab svg{width:18px;height:18px;flex-shrink:0}\n.rpx-wrap{box-sizing:border-box;padding:16px 12px 90px;overscroll-behavior:contain;background:#17140f66}\n.rpx-card{box-sizing:border-box;max-width:100%;min-width:0;background:var(--card,#fff);color:var(--foreground,#2a2415);border:1px solid var(--border,#e3ce92);border-radius:var(--radius,1rem);font-family:var(--font-sans,Tajawal,sans-serif);overflow-x:auto;box-shadow:0 20px 60px #342b1926}\n.rpx-card h3{font-family:inherit;font-weight:700}\n.rpx-card button,.rpx-card input,.rpx-card select,.rpx-card textarea{box-sizing:border-box;min-height:44px;max-width:100%;font:inherit;border-color:var(--border,#e3ce92);color:var(--foreground,#2a2415);background:var(--card,#fff);border-radius:12px}\n.rpx-card button{cursor:pointer;touch-action:manipulation}\n.rpx-card .gold,.rpx-card .green{background:var(--primary,#c9a227);color:var(--primary-foreground,#2a2415);border-color:var(--border,#e3ce92)}\n.rpx-card button:focus-visible,.rpx-fab:focus-visible,.rpx-card input:focus-visible,.rpx-card select:focus-visible,.rpx-card textarea:focus-visible{outline:3px solid var(--primary,#c9a227);outline-offset:2px}\n.rpx-card .rpx-hint,.rpx-card .rpx-sub{color:var(--foreground,#51452f);line-height:1.7}\n.rpx-card button,.rpx-fab{transition:transform 120ms ease,box-shadow 150ms ease,background-color 150ms ease}\n.rpx-card button:active,.rpx-fab:active{transform:scale(.97)}\n.rpx-wrap.on .rpx-card{animation:module-in 160ms ease-out}\n@keyframes module-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}\n@media(prefers-reduced-motion:reduce){.rpx-wrap.on .rpx-card{animation:none}.rpx-card button,.rpx-fab{transition:none}.rpx-card button:active,.rpx-fab:active{transform:none}}\n@media(max-width:480px){.rpx-filters{display:grid;grid-template-columns:1fr 1fr}.rpx-filters .rpx-f{width:100%}.rpx-filters .rpx-f:first-child{grid-column:1/-1}.rpx-grid{grid-template-columns:1fr}.rpx-filters{align-items:stretch}.rpx-f{flex:1 1 130px;min-width:0}.rpx-row{flex-direction:column}.rpx-row select,.rpx-row input,.rpx-row textarea{width:100%;min-width:0}.rpx-actions{flex-wrap:wrap}.rpx-opt b{font-size:20px}.rpx-card .rpx-sub{font-size:13px}}\n"; document.head.appendChild(alignedStyle);


    var fab = ce("button", "rpx-fab", "التقارير");
    fab.type = "button";
    fab.addEventListener("click", openPanel);
    el.fab = fab; window.addEventListener("hashchange",function(){if(el.wrap)el.wrap.classList.remove("on");}); var icon=document.createElementNS("http://www.w3.org/2000/svg","svg");icon.setAttribute("viewBox","0 0 24 24");icon.setAttribute("fill","none");icon.setAttribute("stroke","currentColor");icon.setAttribute("stroke-width","1.8");icon.setAttribute("stroke-linecap","round");icon.setAttribute("stroke-linejoin","round");icon.setAttribute("aria-hidden","true");var path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d","M4 20h16M7 16v-5M12 16V4M17 16V8");icon.appendChild(path);fab.prepend(icon);
    document.body.appendChild(fab);

    var wrap = ce("div", "rpx-wrap");
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.classList.remove("on"); });
    el.wrap = wrap;
    document.body.appendChild(wrap);

    setInterval(function () { el.fab.classList.toggle("on", onReportsTab()); var host=document.querySelector("main"); if(host && el.fab.classList.contains("on") && (el.fab.parentElement!==host || host.lastElementChild!==el.fab)) host.appendChild(el.fab); }, 900);
  }

  function openPanel() {
    el.wrap.innerHTML = "";
    var card = ce("div", "rpx-card");
    card.appendChild(ce("h3", "", "مركز التقارير"));
    var body = ce("div", "", "جارٍ قراءة البيانات…");
    card.appendChild(body);
    el.wrap.appendChild(card);
    el.wrap.classList.add("on");
    readRows().then(function (rows) {
      S.rows = group(rows);
      render(body);
    }).catch(function (err) { if (window.console) console.error("rpx:", err && (err.stack || err.message || err)); body.textContent = "تعذر قراءة بيانات التطبيق."; });
  }

  function nameIn(arr, id) {
    for (var i = 0; i < arr.length; i++) if (String(arr[i].id) === String(id)) return arr[i].name || "—";
    return "—";
  }

  /* ---------- قراءة حقول القديم والجديد معًا + معادلات التطبيق القديم ---------- */
  function fv(o, a, b) { var v = o ? o[a] : null; if (v !== undefined && v !== null && v !== "") return v; return o ? o[b] : null; }
  function academyIdOf(l) { return fv(l, "academy_id", "academyId"); }
  function teacherIdOf(l) { return fv(l, "teacher_id", "teacherId"); }
  function studentIdOf(l) { return fv(l, "student_id", "studentId"); }
  function timeOf(l) { return fv(l, "start_time", "time"); }
  function durationOf(l) { return Number(fv(l, "duration_min", "duration") || 0); }
  function attOf(l) {
    var a = String((l && l.attendance) || "");
    if (a === "absent_paid") return "paid_absent";
    if (a === "absent") return "unpaid_absent";
    return a || "none";
  }
  function isCountedAtt(l) { var a = attOf(l); return a === "present" || a === "paid_absent"; }
  function isTrial(l) { return !!(l && (l.is_trial || l.trial)); }
  function numOf(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function lessonPriceOf(s) { return numOf(fv(s, "price_per_lesson", "lessonPrice")); }
  function customOf(s) { return numOf(fv(s, "custom_price", "customPrice")); }
  function monthlyOf(s) { return numOf(fv(s, "monthly_fee", "monthlyFee")); }
  function perMonthOf(s) { var n = numOf(fv(s, "lessons_per_month", "lessonsPerMonth")); return n > 0 ? n : 8; }
  function noorPrice(s) { return customOf(s) > 0 ? customOf(s) : monthlyOf(s) / perMonthOf(s); }
  function isNoor(l, academy) {
    return String((l && l.scope) || "") === "noor" || !!(academy && (academy.is_main || /نور الدين/.test(String(academy.name || ""))));
  }
  function datePriceOf(l) {
    var map = l && l.priceMap, d = String((l && l.date) || "");
    if (map && map[d] != null && numOf(map[d]) > 0) return numOf(map[d]);
    return numOf(l && l.price);
  }
  function revenueOf(l, students, academies) {
    if (isTrial(l) || !isCountedAtt(l)) return 0;
    var dp = datePriceOf(l); if (dp > 0) return dp;
    var s = null; for (var i = 0; i < students.length; i++) if (String(students[i].id) === String(studentIdOf(l))) s = students[i];
    var sp = lessonPriceOf(s); if (sp > 0) return sp;
    var a = null; for (var j = 0; j < academies.length; j++) if (String(academies[j].id) === String(academyIdOf(l))) a = academies[j];
    if (isNoor(l, a)) return noorPrice(s);
    var hourly = numOf(fv(a, "hourly_price", "hourlyRate"));
    var pkgPrice = numOf(fv(a, "package_price", "packagePrice"));
    var pkgLessons = numOf(fv(a, "package_lessons", "packageLessons"));
    var billing = String(fv(l, "calc_method", "billing") || "");
    if (/hour|ساعة/i.test(billing)) return durationOf(l) / 60 * hourly;
    return pkgLessons > 0 ? pkgPrice / pkgLessons : 0;
  }
  function teacherDueOf(l, t) {
    if (isTrial(l) || !isCountedAtt(l)) return 0;
    var rate = numOf(fv(l, "teacher_rate", "perLessonRate"));
    if (rate > 0) return rate;
    return numOf(fv(t, "rate_per_lesson", "rate"));
  }

  function compute(g) {
    var lessons = (g.lessons || []).slice();
    var students = g.students || [], teachers = g.teachers || [], academies = g.academies || [];
    var tasmi = g.tasmi || [], subs = g.subscriptions || [], salaries = g.salaries || [];

    if (!S.from && !S.to) {
      var now = new Date();
      S.from = ymd(new Date(now.getFullYear(), now.getMonth(), 1));
      S.to = ymd(now);
    }
    var inRange = function (d) {
      d = String(d || "").slice(0, 10);
      if (!d) return false;
      if (S.from && d < S.from) return false;
      if (S.to && d > S.to) return false;
      return true;
    };
    var L = lessons.filter(function (l) {
      if (!inRange(l.date)) return false;
      if (S.academy && String(academyIdOf(l) || "") !== S.academy) return false;
      if (S.teacher && String(teacherIdOf(l) || "") !== S.teacher) return false;
      return true;
    });

    if (S.report === "lessons") {
      var done = L.filter(isCountedAtt).length;
      var canc = L.filter(function (l) { return String(l.status || "") === "cancelled"; }).length;
      var sum = L.reduce(function (s, l) { return s + revenueOf(l, students, academies); }, 0);
      return {
        title: "تقرير الحصص بفترة",
        counters: [["عدد الحصص", toAr(L.length)], ["المنفذة", toAr(done)], ["الملغاة", toAr(canc)], ["نسبة الحضور", toAr(pct(done, L.length)) + "٪"], ["إجمالي الأسعار", money(sum)]],
        headers: ["التاريخ", "الوقت", "الطالب", "المعلم", "الأكاديمية", "المدة", "الحضور", "السعر"],
        rows: L.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); }).map(function (l) {
          return [l.date || "—", String(timeOf(l) || "—").slice(0, 5), nameIn(students, studentIdOf(l)), nameIn(teachers, teacherIdOf(l)),
            nameIn(academies, academyIdOf(l)), durationOf(l) ? toAr(durationOf(l)) + " د" : "—", attLabel(attOf(l)), money(revenueOf(l, students, academies))];
        })
      };
    }

    if (S.report === "attendance") {
      var per = students.filter(function (s) { return !S.academy || String(fv(s, "academy_id", "academyId") || "") === S.academy; }).map(function (s) {
        var mine = L.filter(function (l) { return String(studentIdOf(l)) === String(s.id); });
        var c = { present: 0, paid_absent: 0, unpaid_absent: 0, waiting: 0, none: 0 };
        mine.forEach(function (l) { c[attOf(l)] = (c[attOf(l)] || 0) + 1; });
        return { name: s.name || "—", n: mine.length, c: c };
      }).filter(function (r) { return r.n > 0; });
      var total = per.reduce(function (a, r) { return a + r.n; }, 0);
      var counted = per.reduce(function (a, r) { return a + r.c.present + r.c.paid_absent; }, 0);
      return {
        title: "تقرير الحضور والغياب",
        counters: [["إجمالي الحصص", toAr(total)], ["المحتسبة", toAr(counted)], ["نسبة الحضور", toAr(pct(counted, total)) + "٪"], ["عدد الطلاب", toAr(per.length)]],
        headers: ["الطالب", "حاضر", "غياب بأجر", "غياب بدون أجر", "انتظار", "غير مسجل", "الإجمالي", "نسبة الحضور"],
        rows: per.map(function (r) {
          return [r.name, toAr(r.c.present), toAr(r.c.paid_absent), toAr(r.c.unpaid_absent), toAr(r.c.waiting), toAr(r.c.none), toAr(r.n), toAr(pct(r.c.present + r.c.paid_absent, r.n)) + "٪"];
        })
      };
    }

    if (S.report === "salary") {
      var ts = teachers.filter(function (t) { return !S.teacher || String(t.id) === S.teacher; });
      var rows = ts.map(function (t) {
        var own = L.filter(function (l) { return String(teacherIdOf(l)) === String(t.id) && isCountedAtt(l); });
        var due = own.reduce(function (s, l) { return s + teacherDueOf(l, t); }, 0);
        var paid = salaries.filter(function (s) { return String(fv(s, "teacher_id", "teacherId")) === String(t.id); }).reduce(function (a, s) { return a + Number(s.paid || 0); }, 0);
        return [t.name || "—", toAr(own.length), money(due), money(paid), money(Math.max(0, due - paid))];
      });
      var totalDue = ts.reduce(function (a, t) {
        return a + L.filter(function (l) { return String(teacherIdOf(l)) === String(t.id) && isCountedAtt(l); })
          .reduce(function (s, l) { return s + teacherDueOf(l, t); }, 0);
      }, 0);
      return {
        title: "تقرير الرواتب والمستحقات",
        counters: [["عدد المعلمين", toAr(ts.length)], ["إجمالي المستحق", money(totalDue)]],
        headers: ["المعلم", "حصص محتسبة", "المستحق", "المصروف", "المتبقي"],
        rows: rows
      };
    }

    if (S.report === "tasmi") {
      var T = tasmi.filter(function (t) {
        if (!inRange(t.date)) return false;
        if (S.teacher) return false;
        if (S.academy) {
          var st = null;
          for (var i = 0; i < students.length; i++) if (String(students[i].id) === String(studentIdOf(t))) st = students[i];
          if (!st || String(fv(st, "academy_id", "academyId") || "") !== S.academy) return false;
        }
        return true;
      });
      var errs = T.reduce(function (a, t) { return a + (t.errors ? t.errors.length : Number(t.errors_count || 0)); }, 0);
      var avg = T.length ? Math.round(T.reduce(function (a, t) { return a + Number(t.score || 0); }, 0) / T.length) : 0;
      return {
        title: "تقرير التسميع والأخطاء",
        counters: [["عدد الجلسات", toAr(T.length)], ["متوسط الدرجة", toAr(avg)], ["إجمالي الأخطاء", toAr(errs)]],
        headers: ["التاريخ", "الطالب", "الدرجة", "التقييم", "الأخطاء", "نوع الواجب"],
        rows: T.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); }).map(function (t) {
          return [t.date || "—", nameIn(students, t.student_id), toAr(t.score == null ? "—" : t.score), t.rating || "—",
            toAr(t.errors ? t.errors.length : (t.errors_count || 0)), t.hw_type || "—"];
        })
      };
    }

    if (S.report === "subs") {
      var now2 = new Date();
      var SS = subs.filter(function (s) {
        var m = Number(s.month || 0), y = Number(s.year || 0);
        if (m && y) {
          var d = y + "-" + (m < 10 ? "0" + m : m) + "-01";
          if (S.from && d < S.from.slice(0, 7) + "-01") return false;
          if (S.to && d > S.to) return false;
        }
        return true;
      }).map(function (s) {
        var st = null;
        for (var i = 0; i < students.length; i++) if (String(students[i].id) === String(studentIdOf(s))) st = students[i];
        if (S.academy && (!st || String(fv(st, "academy_id", "academyId") || "") !== S.academy)) return null;
        var fee = Number(s.amount || (st && monthlyOf(st)) || 0);
        var paid = Number(s.paid || 0);
        return [st ? st.name || "—" : "—", toAr(s.month || "—") + "/" + toAr(s.year || "—"), money(fee), money(paid), money(Math.max(0, fee - paid)),
          paid >= fee ? "مسدد" : paid > 0 ? "جزئي" : "غير مسدد"];
      }).filter(Boolean);
      return {
        title: "تقرير اشتراكات الطلاب",
        counters: [["عدد الاشتراكات", toAr(SS.length)], ["غير المسدد", toAr(SS.filter(function (r) { return r[5] === "غير مسدد"; }).length)]],
        headers: ["الطالب", "الشهر", "المطلوب", "المدفوع", "المتبقي", "الحالة"],
        rows: SS
      };
    }

    // أداء المعلمين
    var perf = teachers.filter(function (t) { return !S.teacher || String(t.id) === S.teacher; }).map(function (t) {
      var mine = L.filter(function (l) { return String(teacherIdOf(l)) === String(t.id); });
      var done = mine.filter(isCountedAtt).length;
      var canc = mine.filter(function (l) { return String(l.status || "") === "cancelled"; }).length;
      var studs = {};
      mine.forEach(function (l) { if (studentIdOf(l)) studs[studentIdOf(l)] = 1; });
      return [t.name || "—", toAr(mine.length), toAr(done), toAr(canc), toAr(pct(done, mine.length)) + "٪", toAr(Object.keys(studs).length)];
    });
    return {
      title: "تقرير أداء المعلمين",
      counters: [["عدد المعلمين", toAr(perf.length)], ["إجمالي الحصص", toAr(L.length)]],
      headers: ["المعلم", "الحصص", "المنفذة", "الملغاة", "نسبة الحضور", "عدد الطلاب"],
      rows: perf
    };
  }

  function render(body) {
    var g = S.rows || {};
    var students = g.students || [], teachers = g.teachers || [], academies = g.academies || [];
    body.innerHTML = "";

    var filters = ce("div", "rpx-filters");
    var selR = ce("select");
    REPORTS.forEach(function (r) { var o = ce("option", null, r[1]); o.value = r[0]; selR.appendChild(o); });
    selR.value = S.report;
    selR.addEventListener("change", function () { S.report = selR.value; render(body); });
    filters.appendChild(wrapField("التقرير", selR));

    filters.appendChild(field("من تاريخ", "date", S.from, function (v) { S.from = v; }));
    filters.appendChild(field("إلى تاريخ", "date", S.to, function (v) { S.to = v; }));

    var selA = ce("select");
    selA.appendChild(opt("", "كل الأكاديميات"));
    academies.forEach(function (a) { selA.appendChild(opt(a.id, a.name || "بدون اسم")); });
    selA.value = S.academy;
    selA.addEventListener("change", function () { S.academy = selA.value; });
    filters.appendChild(wrapField("الأكاديمية", selA));

    var selT = ce("select");
    selT.appendChild(opt("", "كل المعلمين"));
    teachers.forEach(function (t) { selT.appendChild(opt(t.id, t.name || "بدون اسم")); });
    selT.value = S.teacher;
    selT.addEventListener("change", function () { S.teacher = selT.value; });
    filters.appendChild(wrapField("المعلم", selT));

    var apply = ce("button", "rpx-btn gold", "تطبيق");
    apply.type = "button";
    apply.addEventListener("click", function () { render(body); });
    filters.appendChild(apply);
    var close = ce("button", "rpx-btn", "إغلاق");
    close.type = "button";
    close.addEventListener("click", function () { el.wrap.classList.remove("on"); });
    filters.appendChild(close);
    body.appendChild(filters);

    var r = compute(g);

    var counters = ce("div", "rpx-counters");
    r.counters.forEach(function (p) {
      var c = ce("div", "rpx-c");
      c.appendChild(ce("b", "", p[1]));
      c.appendChild(document.createTextNode(p[0]));
      counters.appendChild(c);
    });
    body.appendChild(counters);

    if (!r.rows.length) {
      body.appendChild(ce("div", "rpx-empty", "لا توجد بيانات في هذه الفترة."));
    } else {
      var t = ce("table", "rpx-table");
      var thead = ce("thead"), hr = ce("tr");
      r.headers.forEach(function (h) { hr.appendChild(ce("th", "", h)); });
      thead.appendChild(hr); t.appendChild(thead);
      var tb = ce("tbody");
      r.rows.slice(0, 200).forEach(function (row) {
        var tr = ce("tr");
        row.forEach(function (v) { tr.appendChild(ce("td", "", String(v))); });
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      var scroll = ce("div");
      scroll.style.cssText = "overflow-x:auto;max-width:100%";
      scroll.appendChild(t);
      body.appendChild(scroll);
    }

    var acts = ce("div", "rpx-filters");
    var csv = ce("button", "rpx-btn", "تصدير CSV");
    csv.type = "button";
    csv.addEventListener("click", function () {
      var lines = [r.headers.join(",")].concat(r.rows.map(function (row) { return row.join(","); }));
      var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
      download(blob, r.title + "-" + S.from + "_" + S.to + ".csv");
    });
    acts.appendChild(csv);

    var img = ce("button", "rpx-btn", "حفظ صورة");
    img.type = "button";
    img.addEventListener("click", function () {
      snapshot(r).then(function (b) { download(b, r.title + ".png"); }).catch(function () {});
    });
    acts.appendChild(img);

    var wa = ce("button", "rpx-btn gold", "واتساب");
    wa.type = "button";
    wa.addEventListener("click", function () {
      var text = r.title + " — من " + S.from + " إلى " + S.to + "\n" +
        r.counters.map(function (p) { return p[0] + ": " + p[1]; }).join("\n");
      snapshot(r).then(function (b) {
        var f = new File([b], r.title + ".png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: r.title, text: text }).catch(function () {
            download(b, r.title + ".png"); window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
          });
        } else {
          download(b, r.title + ".png");
          window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
        }
      }).catch(function () { window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank"); });
    });
    acts.appendChild(wa);
    body.appendChild(acts);

    function snapshot(r) {
      return tableToPng({
        title: r.title,
        subtitle: "من " + S.from + " إلى " + S.to + " · " + r.counters.map(function (p) { return p[0] + " " + p[1]; }).join(" · "),
        headers: r.headers,
        rows: r.rows.slice(0, 60)
      });
    }
  }

  function field(label, type, val, onChange) {
    var w = ce("label", "rpx-f");
    w.appendChild(document.createTextNode(label));
    var i = ce("input");
    i.type = type;
    i.value = val || "";
    i.addEventListener("change", function () { onChange(i.value); });
    w.appendChild(i);
    return w;
  }
  function wrapField(label, node) {
    var w = ce("label", "rpx-f");
    w.appendChild(document.createTextNode(label));
    w.appendChild(node);
    return w;
  }
  function opt(v, label) { var o = ce("option", null, label); o.value = v; return o; }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
