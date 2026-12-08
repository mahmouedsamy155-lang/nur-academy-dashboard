/* ============================================================
   lessons-pro.js — تقرير الحصص بفترة من/إلى (قراءة فقط)
   يُحمَّل بسطر في index.html:
   <script src="./modules/enhance/lessons-pro.js" defer></script>
   بيضيف زر «تقرير الحصص» في تبويب الحصص (نور الدين) — من تاريخ/إلى تاريخ،
   فلتر معلم/طالب/حضور، عدادات، وقائمة الحصص، وتصدير CSV.
   لا يكتب أي بيانات — قراءة فقط من مخزن التطبيق (nur-dash).
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurLessonsPro) return;
  window.__nurLessonsPro = true;

  var DB = "nur-dash", STORE = "rows";
  var S = { rows: null, from: "", to: "", teacher: "", student: "", att: "", open: false };

  var el = {};

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function toAr(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function ymd(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (dd < 10 ? "0" + dd : dd); }
  function money(n) { return toAr(Number(n || 0).toLocaleString("en-US")) + " " + window.__nurCur(); }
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
    var headers = o.headers, rows = o.rows && o.rows.length ? o.rows : [headers.map(function (_, i) { return i === 0 ? "لا توجد حصص في هذه الفترة" : ""; })];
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
    ctx.beginPath(); ctx.arc(pad + 12, pad + 14, 11, 0, Math.PI * 2); ctx.fillStyle = "#dcb84e"; ctx.fill();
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
    return new Promise(function (res, rej) {
      cv.toBlob(function (b) { b ? res(b) : rej(new Error("no-blob")); }, "image/png");
    });
  }
  function onLessonsTab() {
    if ((location.hash || "").indexOf("#/noor") === -1) return false;
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) if (/حصة جديدة/.test(btns[i].textContent)) return true;
    return false;
  }

  var CSS = [
    ".lpx-fab{position:fixed;bottom:78px;inset-inline-end:16px;z-index:66;display:none;align-items:center;gap:6px;",
    "padding:10px 16px;border-radius:999px;background:#2a221a;color:#fff;border:0;font-family:Cairo,system-ui,sans-serif;",
    "font-size:13px;box-shadow:0 10px 26px -10px rgba(0,0,0,.5);cursor:pointer}",
    ".lpx-fab.on{display:inline-flex}",
    ".lpx-wrap{position:fixed;inset:0;z-index:68;display:none;align-items:flex-start;justify-content:center;background:rgba(20,26,21,.45);padding:18px;overflow:auto;font-family:Cairo,system-ui,sans-serif;direction:rtl}",
    ".lpx-wrap.on{display:flex}",
    ".lpx-card{background:#fff;color:#2b2419;border-radius:18px;width:min(860px,100%);padding:16px;box-shadow:0 24px 60px -24px rgba(0,0,0,.5)}",
    ".lpx-card h3{margin:0 0 8px;font-family:Amiri,serif;font-size:19px}",
    ".lpx-filters{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-bottom:10px}",
    ".lpx-f{display:flex;flex-direction:column;font-size:12px;color:#6b6255;gap:4px}",
    ".lpx-f input,.lpx-f select{padding:7px;border-radius:10px;border:1px solid #e6ddcb;font-family:inherit;font-size:13px;background:#fff;color:#2b2419}",
    ".lpx-btn{border:1px solid #e6ddcb;background:#fff;color:#2b2419;border-radius:10px;padding:8px 12px;font-size:13px;cursor:pointer;font-family:inherit}",
    ".lpx-btn.gold{background:#b8912f;border-color:#b8912f;color:#fff}",
    ".lpx-counters{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}",
    ".lpx-c{background:#faf6ec;border:1px solid #efe6d4;border-radius:12px;padding:8px 12px;font-size:12px;color:#6b6255}",
    "@media(max-width:639px){.lpx-counters{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:8px!important}.lpx-counters>.lpx-c{padding:8px 4px!important;text-align:center!important;font-size:11px!important}.lpx-counters>.lpx-c:nth-child(4){grid-column:1/-1!important}}",
    ".lpx-c b{display:block;font-size:17px;color:#2b2419;font-family:Amiri,serif}",
    ".lpx-table{width:100%;border-collapse:collapse;font-size:12px}",
    ".lpx-table th,.lpx-table td{border-bottom:1px solid #f0e8d8;padding:7px 6px;text-align:right;white-space:nowrap}",
    ".lpx-table th{color:#6b6255;font-weight:600}",
    ".lpx-empty{padding:16px;text-align:center;color:#6b6255;font-size:13px}"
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

  function dayOf(l) {
    var v = l.date || l.day || l.starts_at || l.start || l.created_at || "";
    return String(v).slice(0, 10);
  }
  var ATT = { present: "حاضر", absent: "غائب", absent_paid: "غياب بأجر", pending: "انتظار", paid_absent: "غياب بأجر", unpaid_absent: "غياب بدون أجر", waiting: "انتظار", none: "غير مسجل" };
  function attOf(l) { return String(l.attendance || "none"); }
  function attLabel(v) { return ATT[v] || "غير مسجل"; }
  function isCancelled(l) {
    return String(l.status || "") === "cancelled";
  }
  function isPresent(l) {
    var a = attOf(l);
    var v = window.__nurAtt ? window.__nurAtt.normalize(a) : a; return v === "present" || v === "absent_paid";
  }

  function build() {
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);

    var fab = ce("button", "lpx-fab", "📅 تقرير الحصص");
    fab.type = "button";
    fab.addEventListener("click", openPanel);
    el.fab = fab;
    document.body.appendChild(fab);

    var wrap = ce("div", "lpx-wrap");
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.classList.remove("on"); });
    el.wrap = wrap;
    document.body.appendChild(wrap);

    setInterval(function () { el.fab.classList.toggle("on", onLessonsTab()); }, 900);
  }

  function openPanel() {
    el.wrap.innerHTML = "";
    var card = ce("div", "lpx-card");
    card.appendChild(ce("h3", "", "تقرير الحصص"));
    var body = ce("div", "", "جارٍ قراءة البيانات…");
    card.appendChild(body);
    el.wrap.appendChild(card);
    el.wrap.classList.add("on");

    readRows().then(function (rows) {
      S.rows = group(rows);
      render(body);
    }).catch(function () {
      body.textContent = "تعذر قراءة بيانات التطبيق.";
    });
  }

  function render(body) {
    var g = S.rows || {};
    var lessons = (g.lessons || []).slice();
    var students = g.students || [], teachers = g.teachers || [];

    if (!S.from && !S.to) {
      var now = new Date();
      S.from = ymd(new Date(now.getFullYear(), now.getMonth(), 1));
      S.to = ymd(now);
    }

    body.innerHTML = "";

    var filters = ce("div", "lpx-filters");
    filters.appendChild(field("من تاريخ", "date", S.from, function (v) { S.from = v; }));
    filters.appendChild(field("إلى تاريخ", "date", S.to, function (v) { S.to = v; }));

    var selT = ce("select");
    selT.appendChild(opt("", "كل المعلمين"));
    teachers.forEach(function (t) { selT.appendChild(opt(t.id, t.name || "بدون اسم")); });
    selT.value = S.teacher;
    selT.addEventListener("change", function () { S.teacher = selT.value; });
    filters.appendChild(wrapField("المعلم", selT));

    var selS = ce("select");
    selS.appendChild(opt("", "كل الطلاب"));
    students.forEach(function (s) { selS.appendChild(opt(s.id, s.name || "بدون اسم")); });
    selS.value = S.student;
    selS.addEventListener("change", function () { S.student = selS.value; });
    filters.appendChild(wrapField("الطالب", selS));

    var selA = ce("select");
    [["", "كل حالات الحضور"], ["present", "حاضر"], ["absent", "غائب"], ["absent_paid", "غياب بأجر"], ["pending", "انتظار"], ["none", "غير مسجل"]].forEach(function (p) {
      selA.appendChild(opt(p[0], p[1]));
    });
    selA.value = S.att;
    selA.addEventListener("change", function () { S.att = selA.value; });
    filters.appendChild(wrapField("الحضور", selA));

    var apply = ce("button", "lpx-btn gold", "تطبيق");
    apply.type = "button";
    apply.addEventListener("click", function () { render(body); });
    filters.appendChild(apply);

    var close = ce("button", "lpx-btn", "إغلاق");
    close.type = "button";
    close.addEventListener("click", function () { el.wrap.classList.remove("on"); });
    filters.appendChild(close);
    body.appendChild(filters);

    var list = lessons.filter(function (l) {
      var d = dayOf(l);
      if (S.from && d && d < S.from) return false;
      if (S.to && d && d > S.to) return false;
      if (S.teacher && String(l.teacher_id || "") !== S.teacher) return false;
      if (S.student && String(l.student_id || "") !== S.student) return false;
      if (S.att && attOf(l) !== S.att) return false;
      return true;
    });

    var done = list.filter(isPresent).length;
    var cancelled = list.filter(isCancelled).length;
    var att = list.length ? Math.round((done / list.length) * 100) : 0;

    var counters = ce("div", "lpx-counters");
    [["عدد الحصص", toAr(list.length)], ["المنفذة", toAr(done)], ["الملغاة", toAr(cancelled)], ["نسبة الحضور", toAr(att) + "٪"]].forEach(function (p) {
      var c = ce("div", "lpx-c");
      c.appendChild(ce("b", "", p[1]));
      c.appendChild(document.createTextNode(p[0]));
      counters.appendChild(c);
    });
    body.appendChild(counters);

    if (!list.length) {
      body.appendChild(ce("div", "lpx-empty", "لا توجد حصص في هذه الفترة."));
      return;
    }

    var t = ce("table", "lpx-table");
    var thead = ce("thead");
    var hr = ce("tr");
    ["التاريخ", "الوقت", "الطالب", "المعلم", "المدة", "الحضور", "طريقة الحساب"].forEach(function (h) { hr.appendChild(ce("th", "", h)); });
    thead.appendChild(hr);
    t.appendChild(thead);

    var tb = ce("tbody");
    var nameOf = function (arr, id) {
      for (var i = 0; i < arr.length; i++) if (String(arr[i].id) === String(id)) return arr[i].name || "بدون اسم";
      return "—";
    };
    list.slice().sort(function (a, b) { return dayOf(a) < dayOf(b) ? 1 : -1; }).slice(0, 200).forEach(function (l) {
      var tr = ce("tr");
      tr.appendChild(ce("td", "", dayOf(l) || "—"));
      tr.appendChild(ce("td", "", String(l.start_time || l.time || "—").slice(0, 5)));
      tr.appendChild(ce("td", "", nameOf(students, l.student_id)));
      tr.appendChild(ce("td", "", nameOf(teachers, l.teacher_id)));
      tr.appendChild(ce("td", "", l.duration_min || l.duration || l.minutes ? toAr(l.duration_min || l.duration || l.minutes) + " د" : "—"));
      tr.appendChild(ce("td", "", attLabel(attOf(l))));
      tr.appendChild(ce("td", "", String(l.calc_method || l.calc || l.method || "بالساعة")));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    var scroll = ce("div");
    scroll.style.cssText = "overflow-x:auto;max-width:100%";
    scroll.appendChild(t);
    body.appendChild(scroll);

    var acts = ce("div", "lpx-filters");
    var csv = ce("button", "lpx-btn", "تصدير CSV");
    csv.type = "button";
    csv.addEventListener("click", function () {
      var lines = [["التاريخ", "الوقت", "الطالب", "المعلم", "المدة", "الحضور"].join(",")];
      list.forEach(function (l) {
        lines.push([dayOf(l), l.start_time || "", nameOf(students, l.student_id), nameOf(teachers, l.teacher_id), l.duration_min || "", attLabel(attOf(l))].join(","));
      });
      var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
      var a = ce("a");
      a.href = URL.createObjectURL(blob);
      a.download = "تقرير-الحصص-" + S.from + "_" + S.to + ".csv";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
    acts.appendChild(csv);

    var img = ce("button", "lpx-btn", "حفظ صورة");
    img.type = "button";
    img.addEventListener("click", function () {
      snapshot().then(function (b) { download(b, "تقرير-الحصص-" + S.from + "_" + S.to + ".png"); }).catch(function () {});
    });
    acts.appendChild(img);

    var wa = ce("button", "lpx-btn gold", "واتساب");
    wa.type = "button";
    wa.addEventListener("click", function () {
      var text = waText();
      snapshot().then(function (b) {
        var f = new File([b], "تقرير-الحصص.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: "تقرير الحصص", text: text }).catch(function () {
            download(b, "تقرير-الحصص.png"); window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
          });
        } else {
          download(b, "تقرير-الحصص.png");
          window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
        }
      }).catch(function () { window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank"); });
    });
    acts.appendChild(wa);

    body.appendChild(acts);

    function waText() {
      return "تقرير الحصص — من " + S.from + " إلى " + S.to + "\n" +
        "عدد الحصص: " + toAr(list.length) + "\n" +
        "المنفذة: " + toAr(done) + "\n" +
        "الملغاة: " + toAr(cancelled) + "\n" +
        "نسبة الحضور: " + toAr(att) + "%";
    }

    function snapshot() {
      var rows = list.slice().sort(function (a, b) { return dayOf(a) < dayOf(b) ? 1 : -1; }).slice(0, 60).map(function (l) {
        return [dayOf(l) || "—", String(l.start_time || "—").slice(0, 5), nameOf(students, l.student_id), nameOf(teachers, l.teacher_id), (l.duration_min ? toAr(l.duration_min) + " د" : "—"), attLabel(attOf(l))];
      });
      return tableToPng({
        title: "تقرير الحصص",
        subtitle: "من " + S.from + " إلى " + S.to + " · عدد " + toAr(list.length) + " · منفذة " + toAr(done) + " · ملغاة " + toAr(cancelled) + " · حضور " + toAr(att) + "%",
        headers: ["التاريخ", "الوقت", "الطالب", "المعلم", "المدة", "الحضور"],
        rows: rows
      });
    }
  }

  function field(label, type, val, onChange) {
    var w = ce("label", "lpx-f");
    w.appendChild(document.createTextNode(label));
    var i = ce("input");
    i.type = type;
    i.value = val || "";
    i.addEventListener("change", function () { onChange(i.value); });
    w.appendChild(i);
    return w;
  }
  function wrapField(label, node) {
    var w = ce("label", "lpx-f");
    w.appendChild(document.createTextNode(label));
    w.appendChild(node);
    return w;
  }
  function opt(v, label) {
    var o = ce("option", "", label);
    o.value = v;
    return o;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
