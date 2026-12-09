/* finance-legacy-screen.js — شاشة «الرواتب والاشتراكات» زي القديم بالحرف.
   المحرك في finance-engine.js (نفس معادلات كود القديم). الشاشة بتقرا جداولنا وبتكتب فيها.
   الشاشة دي بتحل محل شاشة المالية الحالية (مصدر أرقام واحد). */
(function () {
  "use strict";
  if (window.__nurFinScreen) return;
  window.__nurFinScreen = true;

  var E = null;
  var S = { tab: "salaries", academy: "", teacher: "", student: "", payment: "", q: "" };
  var HASHED = false;
  var DATA = null, RAW = null, K = null;

  var CSS = [
    "body.nur-fin-own main > *:not(#nur-fin-wrap){display:none!important}",
    "#nur-fin-wrap{direction:rtl;padding:12px 14px 90px;font-family:Cairo,system-ui,sans-serif;color:#243024}",
    "#nur-fin-wrap h2{font-size:18px;font-weight:800;margin:0 0 10px}",
    "#nur-fin-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}",
    "#nur-fin-tabs button{padding:10px 6px;border:1px solid #e6dcc3;background:#fbf7ec;border-radius:10px;font-size:13px;font-weight:700;color:#6b6355}",
    "#nur-fin-tabs button.on{background:var(--gold,#c9a227);color:var(--gold-foreground,#2a2415);border-color:var(--gold,#c9a227);box-shadow:0 6px 16px -10px #c9a227}",
    ".nur-fin-tools{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}",
    ".nur-fin-tools button{padding:8px 12px;border:1px solid #e6dcc3;background:#fbf7ec;border-radius:9px;font-size:12.5px;font-weight:700;color:#3d3527}",
    ".nur-fin-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;padding:10px 0;border-top:1px solid #eee3ca;border-bottom:1px solid #eee3ca;margin-bottom:12px}",
    ".nur-fin-filters label{display:block;font-size:11px;color:#8a8172;margin-bottom:4px}",
    ".nur-fin-filters select{width:100%;padding:8px;border:1px solid #e6dcc3;border-radius:8px;background:#fff;font-size:12.5px}",
    ".nur-fin-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}",
    ".nur-fin-cards div{border:1px solid #e6dcc3;border-radius:10px;background:#fff;padding:10px 8px}",
    ".nur-fin-cards p{font-size:11px;color:#8a8172;margin:0 0 6px;min-height:28px}",
    ".nur-fin-cards b{font-size:14px;display:block}",
    "#nur-fin-wrap table{width:100%;border-collapse:collapse;font-size:11.5px;background:#fff;border:1px solid #e6dcc3;border-radius:10px;overflow:hidden}",
    "#nur-fin-wrap th{background:#faf6ec;color:#6b6355;font-size:10.5px;padding:8px 6px;text-align:right;border-bottom:1px solid #eee3ca;white-space:nowrap}",
    "#nur-fin-wrap td{padding:8px 6px;border-bottom:1px solid #f2ecdc;white-space:nowrap}",
    "#nur-fin-wrap .nur-fin-err{background:#fff4f2;color:#b42318;border:1px solid #f5c2bd;border-radius:10px;padding:8px 10px;font-size:12px;margin:8px 0;direction:rtl}",
    "#nur-fin-wrap td small{display:block;color:#8a8172;font-size:10px}",
    ".nur-fin-st{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10.5px;font-weight:700}",
    ".nur-fin-paid{background:#e6f3e8;color:#1f6b34}.nur-fin-partial{background:#fdf1d8;color:#8a5a10}.nur-fin-unpaid{background:#fbe6e4;color:#a12b20}",
    ".nur-fin-empty{padding:22px;text-align:center;color:#8a8172;font-size:12.5px;background:#fff;border:1px dashed #e6dcc3;border-radius:10px}",
    ".nur-fin-act{padding:6px 9px;border:1px solid #e6dcc3;background:#fbf7ec;border-radius:8px;font-size:11px;font-weight:700;color:#3d3527;white-space:nowrap}",
    ".nur-fin-act:hover{background:var(--gold,#c9a227);color:var(--gold-foreground,#2a2415);border-color:var(--gold,#c9a227)}",
    ".nur-fin-sum{background:#faf6ec;border:1px solid #eee3ca;border-radius:9px;padding:8px 10px;font-size:12px;color:#4a4433;margin:2px 0 6px;line-height:1.6}",
    "#nur-fin-dlg{position:fixed;inset:0;background:rgba(20,25,20,.45);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px}",
    "#nur-fin-dlg.on{display:flex}",
    "#nur-fin-dlg .box{background:#fff;border-radius:14px;padding:16px;width:min(520px,96vw);max-height:86vh;overflow:auto}",
    "#nur-fin-dlg .box.wide{width:min(900px,96vw)}",
    "#nur-fin-dlg h3{margin:0 0 12px;font-size:15px}",
    "#nur-fin-dlg label{display:block;font-size:11.5px;color:#6b6355;margin:8px 0 4px}",
    "#nur-fin-dlg input,#nur-fin-dlg select{width:100%;padding:9px;border:1px solid #e6dcc3;border-radius:8px;font-size:13px}",
    "#nur-fin-dlg textarea{width:100%;padding:9px;border:1px solid #e6dcc3;border-radius:8px;font-size:13px;font-family:inherit;min-height:74px;resize:vertical}",
    "#nur-fin-dlg .row{display:flex;gap:8px;margin-top:14px}",
    "#nur-fin-dlg button{flex:1;padding:11px;border-radius:9px;border:1px solid #e6dcc3;background:#fbf7ec;font-weight:700;font-size:13px}",
    "#nur-fin-dlg button.go{background:var(--gold,#c9a227);color:var(--gold-foreground,#2a2415);border-color:var(--gold,#c9a227)}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-fin-css")) return;
    var s = document.createElement("style");
    s.id = "nur-fin-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function onFin() {
    var p = (location.hash || "").replace(/^#/, "") || location.pathname;
    return /^\/salaries/.test(p) || /\/salaries/.test(p);
  }
  function tabFromHash() {
    var m = /^#?\/salaries\/([a-z]+)/.exec(location.hash || "");
    var t = m ? m[1] : "";
    return (t === "subscriptions" || t === "earnings" || t === "salaries") ? t : "";
  }

  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function opt(list, val, label) {
    var o = el("option", null, label);
    o.value = val;
    if (String(S[val]) === String(list)) o.selected = true;
    return o;
  }

  function personName(list, id, keys) {
    for (var i = 0; i < (list || []).length; i++) {
      if (String(list[i].id) === String(id)) {
        for (var j = 0; j < keys.length; j++) { if (list[i][keys[j]]) return list[i][keys[j]]; }
      }
    }
    return "";
  }

  function statusChip(st) {
    var map = { paid: ["مدفوع", "paid"], partial: ["مدفوع جزئيًا", "partial"], unpaid: ["لم يدفع", "unpaid"] };
    var m = map[st] || ["—", "unpaid"];
    return el("span", "nur-fin-st nur-fin-" + m[1], m[0]);
  }

  /* ---------- رسم ---------- */
  function render() {
    try { renderInner(); } catch (e) {
      window.__nurFinErr = String((e && e.message) || e);
      try { console.error("[finance] render", e); } catch (_) {}
      var w = document.getElementById("nur-fin-wrap");
      if (!w) { w = el("div"); w.id = "nur-fin-wrap"; (document.querySelector("main") || document.body).appendChild(w); }
      if (!w.querySelector(".nur-fin-err")) {
        w.appendChild(el("div", "nur-fin-err", "تعذر عرض جزء من الشاشة: " + window.__nurFinErr));
      }
    }
  }

  function renderInner() {
    css();
    document.body.classList.add("nur-fin-own");
    var old = document.getElementById("nur-fin-wrap");
    if (old) old.remove();
    var wrap = el("div"); wrap.id = "nur-fin-wrap";
    var host = document.querySelector("main") || document.body;
    host.appendChild(wrap);

    wrap.appendChild(el("h2", null, "الرواتب والاشتراكات"));

    var tabs = el("div"); tabs.id = "nur-fin-tabs";
    [["salaries", "رواتب المعلمين"], ["subscriptions", "اشتراكات الطلاب"], ["earnings", "أرباح الحصص"]].forEach(function (t) {
      var b = el("button", S.tab === t[0] ? "on" : "", t[1]);
      b.onclick = function () { S.tab = t[0]; render(); };
      tabs.appendChild(b);
    });
    wrap.appendChild(tabs);

    var tools = el("div", "nur-fin-tools");
    var bPay = el("button", null, "تسجيل دفعة");
    bPay.onclick = function () { payDialog("subscription", null); };
    var bSal = el("button", null, "تسجيل صرف");
    bSal.onclick = function () { payDialog("salary", null); };
    var bLog = el("button", null, "سجل الدفعات");
    bLog.onclick = function () { paymentsLog(); };
    var bAdj = el("button", null, "تحديد آخر حصة وصل إليها الطالب");
    bAdj.onclick = function () { adjustDialog(); };
    var bAud = el("button", null, "سجل التعديلات المالية");
    bAud.onclick = function () { auditDialog(); };
    [bPay, bSal, bLog, bAdj, bAud].forEach(function (b) { tools.appendChild(b); });
    wrap.appendChild(tools);

    /* فلاتر */
    var f = el("div", "nur-fin-filters");
    function sel(label, key, items, allLabel, nameKeys) {
      var d = el("div");
      d.appendChild(el("label", null, label));
      var s = el("select");
      var o0 = el("option", null, allLabel); o0.value = ""; if (!S[key]) o0.selected = true; s.appendChild(o0);
      items.forEach(function (it) {
        var o = el("option", null, personName([it], it.id, nameKeys) || it.name || it.id);
        o.value = it.id; if (String(S[key]) === String(it.id)) o.selected = true;
        s.appendChild(o);
      });
      s.onchange = function () { S[key] = s.value; render(); };
      d.appendChild(s);
      return d;
    }
    f.appendChild(sel("الأكاديمية", "academy", DATA.academies, "جميع الأكاديميات", ["name"]));
    f.appendChild(sel("المعلم", "teacher", DATA.teachers, "جميع المعلمين", ["name"]));
    f.appendChild(sel("الطالب", "student", DATA.students, "جميع الطلاب", ["name"]));
    (function () {
      var d = el("div");
      d.appendChild(el("label", null, "حالة السداد"));
      var s = el("select");
      [["", "كل حالات السداد"], ["paid", "مدفوع"], ["partial", "مدفوع جزئيًا"], ["unpaid", "لم يدفع"]].forEach(function (p) {
        var o = el("option", null, p[1]); o.value = p[0]; if (S.payment === p[0]) o.selected = true; s.appendChild(o);
      });
      s.onchange = function () { S.payment = s.value; render(); };
      d.appendChild(s); f.appendChild(d);
    })();
    wrap.appendChild(f);

    /* الكروت الستة */
    var cards = el("div", "nur-fin-cards");
    [["إجمالي اشتراكات الطلاب", K.totals.subscription],
     ["المحصّل من الطلاب", K.totals.collected],
     ["المتبقي على الطلاب", K.totals.studentDue],
     ["إجمالي مستحقات المعلمين", K.totals.salary],
     ["الرواتب المسددة", K.totals.disbursed],
     ["المتبقي للمعلمين", K.totals.teacherDue]].forEach(function (c) {
      var d = el("div");
      d.appendChild(el("p", null, c[0]));
      d.appendChild(el("b", null, E.money(c[1])));
      cards.appendChild(d);
    });
    wrap.appendChild(cards);

    section("الجداول", function () {
      if (S.tab === "subscriptions") { wrap.appendChild(subsBar()); wrap.appendChild(subsTable()); }
      else if (S.tab === "salaries") wrap.appendChild(salariesTable());
      else wrap.appendChild(earningsTable());
    });
  }

  function empty(txt) { return el("div", "nur-fin-empty", txt); }

  function section(label, fn) {
    try { fn(); } catch (e) {
      window.__nurFinErr = String((e && e.message) || e);
      try { console.error("[finance] " + label, e); } catch (_) {}
      var w = document.getElementById("nur-fin-wrap");
      if (w) w.appendChild(el("div", "nur-fin-err", "تعذر عرض " + label + ": " + window.__nurFinErr));
    }
  }

  function subsBar() {
    var bar = el("div", "nur-fin-tools");
    var q = el("input");
    q.type = "search"; q.placeholder = "بحث..."; q.value = S.q || "";
    q.style.cssText = "flex:1;min-width:140px;padding:8px 10px;border:1px solid #e6dcc3;border-radius:9px;font-size:12.5px;font-family:inherit";
    var tmr = null;
    q.oninput = function () {
      clearTimeout(tmr);
      tmr = setTimeout(function () { S.q = q.value; render(); var again = document.querySelector("#nur-fin-subs-q"); if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); } }, 250);
    };
    q.id = "nur-fin-subs-q";
    var bNew = el("button", null, "اشتراك جديد");
    bNew.onclick = function () { subDialog(); };
    var bRef = el("button", null, "تحديث");
    bRef.onclick = function () { reload(); };
    bar.appendChild(q); bar.appendChild(bNew); bar.appendChild(bRef);
    return bar;
  }

  function subsTable() {
    var list = K.subs.filter(function (x) {
      if (!S.q) return true;
      var q = S.q.trim();
      if (!q) return true;
      var nm = (x.student && x.student.name) || "";
      var ph = (x.student && (x.student.phone || x.student.guardian_phone)) || "";
      return nm.indexOf(q) > -1 || String(ph).indexOf(q) > -1;
    });
    if (!K.subs.length) return empty("لا يوجد طلاب مطابقون للتصفية");
    if (!list.length) return empty("لا يوجد طالب بهذا الاسم");
    var t = el("table"), th = el("tr");
    ["الطالب", "الدورة", "الحصص المنفذة", "المستحق", "المدفوع", "المتبقي", "السداد", "البداية والنهاية", "الإجراءات"].forEach(function (h) { th.appendChild(el("th", null, h)); });
    var head = el("thead"); head.appendChild(th); t.appendChild(head);
    var body = el("tbody");
    list.forEach(function (x) {
      var tr = el("tr");
      var c1 = el("td"); c1.appendChild(el("b", null, (x.student && x.student.name) || "—"));
      c1.appendChild(el("small", null, personName(DATA.academies, x.academyId, ["name"]) + " · " + personName(DATA.teachers, x.teacherId, ["name"])));
      tr.appendChild(c1);
      var c2 = el("td"); c2.appendChild(el("span", null, (x.record.kind === "month" ? "شهري " : x.record.kind === "hour" ? "بالساعة " : "باقة ") + (x.record.cycleNumber || 1)));
      tr.appendChild(c2);
      tr.appendChild(el("td", null, x.executed + "/" + x.record.lessons));
      tr.appendChild(el("td", null, E.money(x.record.amount)));
      tr.appendChild(el("td", null, E.money(x.paid)));
      var c6 = el("td"); c6.appendChild(el("b", null, E.money(x.due))); tr.appendChild(c6);
      var c7 = el("td"); c7.appendChild(statusChip(x.status)); tr.appendChild(c7);
      tr.appendChild(el("td", null, E.dstr(x.record.startDate) + " — " + (x.end ? E.dstr(x.end) : "مفتوحة")));
      var cA = el("td");
      var bP = el("button", "nur-fin-act", "تسجيل دفعة");
      bP.setAttribute("aria-label", "تسجيل دفعة " + ((x.student && x.student.name) || ""));
      bP.onclick = function () { payDialog("subscription", x); };
      cA.appendChild(bP); tr.appendChild(cA);
      body.appendChild(tr);
    });
    t.appendChild(body);
    return t;
  }

  function salariesTable() {
    if (!K.salaries.length) return empty("لا يوجد معلمون مطابقون للتصفية");
    var t = el("table"), th = el("tr");
    ["المعلم", "الطالب", "تقدم حصص الطالب", "حصص محتسبة", "أجر الحصة", "إجمالي المستحق", "المصروف", "المتبقي", "السداد", "الإجراءات"].forEach(function (h) { th.appendChild(el("th", null, h)); });
    var head = el("thead"); head.appendChild(th); t.appendChild(head);
    var body = el("tbody");
    K.salaries.forEach(function (x) {
      var tr = el("tr");
      var c1 = el("td"); c1.appendChild(el("b", null, personName(DATA.teachers, x.record.teacherId, ["name"]) || "—"));
      c1.appendChild(el("small", null, personName(DATA.academies, x.academyId, ["name"])));
      tr.appendChild(c1);
      tr.appendChild(el("td", null, personName(DATA.students, x.record.studentId, ["name"]) || "—"));
      var c3 = el("td");
      c3.appendChild(el("span", null, x.progress.executed + "/" + ((x.cycle && x.cycle.lessons) || x.record.lessons)));
      c3.appendChild(el("small", null, "مستحقات " + x.count + " حصة مسجلة"));
      tr.appendChild(c3);
      tr.appendChild(el("td", null, String(E.num(x.count))));
      var cRate = el("td");
      cRate.appendChild(el("span", null, E.money(x.record.perLessonRate)));
      if (!x.record.financeAgreement) cRate.appendChild(el("small", null, "سجل سابق"));
      tr.appendChild(cRate);
      tr.appendChild(el("td", null, E.money(x.total)));
      tr.appendChild(el("td", null, E.money(x.paid)));
      var c7 = el("td"); c7.appendChild(el("b", null, E.money(x.due))); tr.appendChild(c7);
      var c8 = el("td"); c8.appendChild(statusChip(x.status)); tr.appendChild(c8);
      var cA2 = el("td");
      var bS = el("button", "nur-fin-act", "تسجيل صرف");
      bS.setAttribute("aria-label", "تسجيل صرف " + (personName(DATA.teachers, x.record.teacherId, ["name"]) || ""));
      bS.onclick = function () { payDialog("salary", x); };
      cA2.appendChild(bS); tr.appendChild(cA2);
      body.appendChild(tr);
    });
    t.appendChild(body);
    return t;
  }

  function earningsTable() {
    if (!K.occurrences.length) return empty("لا توجد حصص محتسبة");
    var t = el("table"), th = el("tr");
    ["التاريخ", "الطالب", "المعلم", "الأكاديمية", "الحضور", "مستحق المعلم"].forEach(function (h) { th.appendChild(el("th", null, h)); });
    var head = el("thead"); head.appendChild(th); t.appendChild(head);
    var body = el("tbody");
    var attMap = { present: "حاضر", absent_paid: "غياب بأجر", absent: "غياب بدون أجر", pending: "انتظار" };
    K.occurrences.forEach(function (o) {
      var tr = el("tr");
      tr.appendChild(el("td", null, E.dstr(o.date)));
      tr.appendChild(el("td", null, personName(DATA.students, o.lesson.studentId, ["name"]) || "—"));
      tr.appendChild(el("td", null, personName(DATA.teachers, o.lesson.teacherId, ["name"]) || "—"));
      tr.appendChild(el("td", null, personName(DATA.academies, o.lesson.academyId, ["name"]) || "—"));
      tr.appendChild(el("td", null, attMap[o.attendance] || "—"));
      tr.appendChild(el("td", null, E.money(o.teacherEarned)));
      body.appendChild(tr);
    });
    t.appendChild(body);
    return t;
  }

  /* ---------- الديالوجات ---------- */
  function dialog(title, build, wide) {
    var d = document.getElementById("nur-fin-dlg");
    if (d) d.remove();
    d = el("div"); d.id = "nur-fin-dlg"; d.className = "on";
    var box = el("div", wide ? "box wide" : "box");
    box.appendChild(el("h3", null, title));
    build(box, function () { d.remove(); });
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

  function adjustDialog() {
    dialog("تحديد آخر حصة وصل إليها الطالب", function (box, close) {
      var st = el("select");
      var all = el("option", null, "— اختر الطالب —"); all.value = ""; st.appendChild(all);
      DATA.students.forEach(function (s) {
        var o = el("option", null, (s.name || s.id) + " · " + (personName(DATA.academies, s.academy_id || s.academyId, ["name"]) || "دون أكاديمية"));
        o.value = s.id; st.appendChild(o);
      });
      box.appendChild(el("label", null, "الطالب")); box.appendChild(st);
      var subs = el("select"); box.appendChild(el("label", null, "الدورة")); box.appendChild(subs);
      var numI = el("input"); numI.type = "number"; numI.min = "0"; numI.value = "0";
      box.appendChild(el("label", null, "آخر حصة وصل إليها (رقم)")); box.appendChild(numI);
      var actor = el("input"); actor.value = "مستخدم التطبيق";
      box.appendChild(el("label", null, "اسم منفّذ التعديل")); box.appendChild(actor);

      function fillSubs() {
        subs.innerHTML = "";
        var list = DATA.subscriptions.filter(function (s) { return String(s.student_id || s.studentId) === String(st.value); });
        if (!list.length) { var o = el("option", null, "لا توجد دورات لهذا الطالب"); o.value = ""; subs.appendChild(o); return; }
        list.forEach(function (s) {
          var o = el("option", null, "دورة " + (s.cycleNumber || 1) + " · " + E.dstr(s.start_date || s.startDate));
          o.value = s.id; subs.appendChild(o);
        });
        var cur = subs.value;
        var info = E.subInfo(DATA2, DATA.subscriptions.filter(function (s) { return s.id === cur; })[0] || {});
        numI.value = info.executed != null ? info.executed : 0;
      }
      st.onchange = fillSubs;
      subs.onchange = function () {
        var s = DATA.subscriptions.filter(function (x) { return x.id === subs.value; })[0];
        if (s) numI.value = E.subInfo(DATA2, s).executed;
      };
      fillSubs();

      var row = el("div", "row");
      var cancel = el("button", null, "إلغاء"); cancel.onclick = close;
      var go = el("button", "go", "حفظ التعديل");
      go.onclick = function () {
        var s = DATA.subscriptions.filter(function (x) { return x.id === subs.value; })[0];
        if (!st.value || !s) return;
        var info = E.subInfo(DATA2, s);
        var student = DATA.students.filter(function (x) { return x.id === st.value; })[0] || {};
        var academyId = s.academy_id || s.academyId || student.academy_id || student.academyId || "";
        var base = E.occurrences(DATA2).filter(function (o) {
          return o.lesson.studentId === st.value && (!academyId || o.lesson.academyId === academyId) &&
            o.subscriptionId === s.id && !o.lesson.trial && (o.attendance === "present" || o.attendance === "absent_paid");
        }).map(function (o) { return E.keyOf(o.lesson, o.date); });
        var id = "adj-" + Date.now();
        var payload = {
          key: "adjustments:" + id, table: "adjustments",
          value: {
            id: id, student_id: st.value, academy_id: academyId, subscription_id: s.id,
            executed: Number(numI.value) || 0, actor: actor.value || "مستخدم التطبيق",
            date: new Date().toISOString().slice(0, 10),
            baseline_keys: JSON.stringify(base), archived_keys: JSON.stringify(base),
            created_at: new Date().toISOString(), source: "app"
          }
        };
        var auditId = "aud-" + Date.now();
        var audit = {
          key: "audit:" + auditId, table: "audit",
          value: {
            id: auditId, record_id: s.id, action: "تحديد آخر حصة وصل إليها الطالب",
            at: new Date().toISOString(), actor: actor.value || "مستخدم التطبيق",
            before: JSON.stringify({ executed: info.executed }), after: JSON.stringify({ executed: Number(numI.value) || 0 }),
            source: "app"
          }
        };
        saveRows([payload, audit]).then(function () { close(); setTimeout(reload, 300); });
      };
      row.appendChild(cancel); row.appendChild(go);
      box.appendChild(row);
    });
  }

  function auditDialog() {
    dialog("سجل التعديلات المالية", function (box, close) {
      if (!DATA.audit.length) { box.appendChild(empty("لا توجد تعديلات مسجلة")); }
      else {
        var t = el("table"), th = el("tr");
        ["التاريخ", "الإجراء", "المنفّذ"].forEach(function (h) { th.appendChild(el("th", null, h)); });
        var head = el("thead"); head.appendChild(th); t.appendChild(head);
        var body = el("tbody");
        DATA.audit.slice().reverse().forEach(function (a) {
          var tr = el("tr");
          tr.appendChild(el("td", null, E.dstr(a.at)));
          tr.appendChild(el("td", null, a.action || "—"));
          tr.appendChild(el("td", null, a.actor || "—"));
          body.appendChild(tr);
        });
        t.appendChild(body); box.appendChild(t);
      }
      var row = el("div", "row");
      var ok = el("button", "go", "إغلاق"); ok.onclick = close;
      row.appendChild(ok); box.appendChild(row);
    });
  }

  /* ---------- تسجيل الدفعة / الصرف + سجل الدفعات ---------- */
  function todayIso() { return new Date().toISOString().slice(0, 10); }

  function kindTitle(kind) { return kind === "salary" ? "تسجيل صرف راتب" : "تسجيل دفعة اشتراك"; }
  function kindName(kind) { return kind === "salary" ? "صرف راتب" : "تحصيل اشتراك"; }

  function subName(x) {
    return ((x.student && x.student.name) || personName(DATA.students, x.record.studentId, ["name"]) || "—") +
      " · " + (personName(DATA.academies, x.academyId, ["name"]) || "دون أكاديمية") + " · " +
      (x.record.kind === "month" ? "شهري " : x.record.kind === "hour" ? "بالساعة " : "باقة ") + (x.record.cycleNumber || 1);
  }
  function salName(x) {
    return (personName(DATA.teachers, x.record.teacherId, ["name"]) || "—") + " · " +
      (personName(DATA.students, x.record.studentId, ["name"]) || "—") + " · " +
      (personName(DATA.academies, x.academyId, ["name"]) || "دون أكاديمية");
  }
  function rowName(kind, x) { return kind === "salary" ? salName(x) : subName(x); }

  function payDialog(kind, row) {
    var items = kind === "salary" ? K.salaries : K.subs;
    if (!items.length) { window.__nurSay({ body: "مفيش " + (kind === "salary" ? "اتفاقات أجر" : "اشتراكات") + " مطابقة للتصفية" }); return; }
    dialog(kindTitle(kind), function (box, close) {
      var cur = row || items[0];
      var sum = el("div", "nur-fin-sum", rowName(kind, cur) + " — المتبقي " + E.money(cur.due));

      if (!row) {
        var pick = el("select");
        items.forEach(function (x) {
          var o = el("option", null, rowName(kind, x) + " · متبقي " + E.money(x.due));
          o.value = x.record.id; pick.appendChild(o);
        });
        box.appendChild(el("label", null, kind === "salary" ? "المعلم والطالب" : "الطالب والدورة"));
        box.appendChild(pick);
        pick.onchange = function () {
          cur = items.filter(function (x) { return String(x.record.id) === String(pick.value); })[0] || items[0];
          sum.textContent = rowName(kind, cur) + " — المتبقي " + E.money(cur.due);
          amt.value = String(E.num(cur.due));
        };
      }
      box.appendChild(sum);

      var amt = el("input"); amt.type = "number"; amt.min = "0"; amt.step = "any";
      amt.value = String(E.num(cur.due));
      box.appendChild(el("label", null, "المبلغ المدفوع فعليًا")); box.appendChild(amt);

      var dt = el("input"); dt.type = "date"; dt.value = todayIso();
      box.appendChild(el("label", null, "تاريخ الدفع")); box.appendChild(dt);

      var mth = el("input"); mth.value = "كاش";
      box.appendChild(el("label", null, "طريقة الدفع")); box.appendChild(mth);

      var actor = el("input"); actor.value = "مستخدم التطبيق";
      box.appendChild(el("label", null, "اسم مسجل الدفع")); box.appendChild(actor);

      var notes = el("textarea"); notes.rows = 3;
      box.appendChild(el("label", null, "ملاحظات")); box.appendChild(notes);

      var rowB = el("div", "row");
      var cancel = el("button", null, "إلغاء"); cancel.onclick = close;
      var go = el("button", "go", kind === "salary" ? "حفظ الصرف" : "حفظ الدفعة");
      go.onclick = function () {
        var amount = E.num(amt.value);
        if (!cur || !(amount > 0)) { window.__nurSay({ body: "اكتب مبلغ أكبر من صفر" }); return; }
        var id = "pay-" + Date.now();
        var now = new Date().toISOString();
        var pay = {
          id: id, target: kind, recordId: cur.record.id, record_id: cur.record.id,
          amount: amount, date: dt.value || todayIso(), method: mth.value || "كاش",
          notes: notes.value || "", actor: actor.value || "مستخدم التطبيق",
          kind: kindName(kind), source: "app", created_at: now, createdAt: now
        };
        var auditId = "aud-" + Date.now();
        var audit = {
          id: auditId, record_id: cur.record.id, action: kindTitle(kind), at: now,
          actor: pay.actor, before: JSON.stringify({ paid: cur.paid, due: cur.due }),
          after: JSON.stringify({ amount: amount }), source: "app"
        };
        saveRows([
          { key: "payments:" + id, table: "payments", value: pay },
          { key: "audit:" + auditId, table: "audit", value: audit }
        ]).then(function () { close(); setTimeout(reload, 250); });
      };
      rowB.appendChild(cancel); rowB.appendChild(go);
      box.appendChild(rowB);
    });
  }

  function payTargetName(p) {
    if (p.target === "salary") {
      var r = DATA.salaryRecords.filter(function (x) { return String(x.id) === String(p.recordId); })[0];
      if (!r) return "—";
      return (personName(DATA.teachers, r.teacherId, ["name"]) || "—") + " · " + (personName(DATA.students, r.studentId, ["name"]) || "—");
    }
    var s = DATA.subscriptions.filter(function (x) { return String(x.id) === String(p.recordId); })[0];
    if (!s) return "—";
    return (personName(DATA.students, s.studentId, ["name"]) || "—") + " · " +
      (personName(DATA.academies, s.academyId, ["name"]) || "دون أكاديمية");
  }

  function editPayment(p, after) {
    dialog("تعديل الدفعة", function (box, close) {
      box.appendChild(el("div", "nur-fin-sum", (p.target === "salary" ? "صرف راتب" : "تحصيل اشتراك") + " · " + payTargetName(p)));
      var amt = el("input"); amt.type = "number"; amt.min = "0"; amt.step = "any"; amt.value = String(E.num(p.amount));
      box.appendChild(el("label", null, "المبلغ المدفوع فعليًا")); box.appendChild(amt);
      var dt = el("input"); dt.type = "date"; dt.value = String(p.date || todayIso()).slice(0, 10);
      box.appendChild(el("label", null, "تاريخ الدفع")); box.appendChild(dt);
      var mth = el("input"); mth.value = p.method || "كاش";
      box.appendChild(el("label", null, "طريقة الدفع")); box.appendChild(mth);
      var notes = el("textarea"); notes.rows = 3; notes.value = p.notes || "";
      box.appendChild(el("label", null, "ملاحظات")); box.appendChild(notes);
      var rowB = el("div", "row");
      var cancel = el("button", null, "إلغاء"); cancel.onclick = close;
      var go = el("button", "go", "حفظ التعديل");
      go.onclick = function () {
        var amount = E.num(amt.value);
        if (!(amount > 0)) { window.__nurSay({ body: "اكتب مبلغ أكبر من صفر" }); return; }
        var now = new Date().toISOString();
        var next = Object.assign({}, p, {
          amount: amount, date: dt.value || todayIso(), method: mth.value || "كاش",
          notes: notes.value || "", updated_at: now, updatedAt: now
        });
        next.recordId = next.recordId || next.record_id;
        next.record_id = next.recordId;
        var auditId = "aud-" + Date.now();
        var audit = {
          id: auditId, record_id: next.recordId, action: "تعديل دفعة", at: now,
          actor: next.actor || "مستخدم التطبيق",
          before: JSON.stringify({ amount: E.num(p.amount), date: p.date, method: p.method }),
          after: JSON.stringify({ amount: amount, date: next.date, method: next.method }), source: "app"
        };
        saveRows([
          { key: "payments:" + p.id, table: "payments", value: next },
          { key: "audit:" + auditId, table: "audit", value: audit }
        ]).then(function () { close(); if (after) after(); setTimeout(reload, 250); });
      };
      rowB.appendChild(cancel); rowB.appendChild(go);
      box.appendChild(rowB);
    });
  }

  function paymentsLog() {
    dialog("سجل الدفعات", function (box, close) {
      var list = DATA.payments.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      if (!list.length) box.appendChild(empty("لا توجد دفعات مسجلة"));
      else {
        var t = el("table"), th = el("tr");
        ["التاريخ", "النوع", "الجهة", "المبلغ", "الطريقة", "المنفّذ", "ملاحظات", "إجراء"].forEach(function (h) { th.appendChild(el("th", null, h)); });
        var head = el("thead"); head.appendChild(th); t.appendChild(head);
        var body = el("tbody");
        list.forEach(function (p) {
          var tr = el("tr");
          tr.appendChild(el("td", null, E.dstr(p.date)));
          tr.appendChild(el("td", null, p.target === "salary" ? "صرف راتب" : "تحصيل اشتراك"));
          tr.appendChild(el("td", null, payTargetName(p)));
          tr.appendChild(el("td", null, E.money(p.amount)));
          tr.appendChild(el("td", null, p.method || "—"));
          tr.appendChild(el("td", null, p.actor || "—"));
          tr.appendChild(el("td", null, p.notes || "—"));
          var cA = el("td");
          var bE = el("button", "nur-fin-act", "تعديل");
          bE.onclick = function () { editPayment(p, function () { setTimeout(paymentsLog, 400); }); };
          cA.appendChild(bE); tr.appendChild(cA);
          body.appendChild(tr);
        });
        t.appendChild(body); box.appendChild(t);
      }
      var row = el("div", "row");
      var ok = el("button", "go", "إغلاق"); ok.onclick = close;
      row.appendChild(ok); box.appendChild(row);
    }, true);
  }

  /* ---------- اشتراك جديد (نفس حقول القديم: دورة اشتراك الطالب) ---------- */
  function subDialog() {
    dialog("دورة اشتراك الطالب", function (box, close) {
      function field(t) { box.appendChild(el("label", null, t)); }
      var acSel = el("select");
      var o0 = el("option", null, "اختر..."); o0.value = ""; acSel.appendChild(o0);
      DATA.academies.forEach(function (a) { var o = el("option", null, a.name || a.id); o.value = a.id; acSel.appendChild(o); });
      field("الأكاديمية"); box.appendChild(acSel);

      var teSel = el("select");
      field("المعلم (المرتبطون بالأكاديمية)"); box.appendChild(teSel);

      var stSel = el("select");
      field("الطالب (المرتبطون بالمعلم هنا)"); box.appendChild(stSel);

      function fillT() {
        teSel.innerHTML = "";
        var z = el("option", null, "اختر..."); z.value = ""; teSel.appendChild(z);
        DATA.teachers.filter(function (t) { return !acSel.value || t.academyId === acSel.value; }).forEach(function (t) {
          var o = el("option", null, t.name || t.id); o.value = t.id; teSel.appendChild(o);
        });
        fillS();
      }
      function fillS() {
        stSel.innerHTML = "";
        var z = el("option", null, "اختر..."); z.value = ""; stSel.appendChild(z);
        DATA.students.filter(function (x) {
          if (acSel.value && x.academyId !== acSel.value) return false;
          if (teSel.value && x.teacherId !== teSel.value) return false;
          return true;
        }).forEach(function (x) { var o = el("option", null, x.name || x.id); o.value = x.id; stSel.appendChild(o); });
      }
      acSel.onchange = fillT; teSel.onchange = fillS; fillT();

      var kind = el("select");
      [["package", "باقة"], ["month", "شهري"], ["hour", "بالساعة"]].forEach(function (k) {
        var o = el("option", null, k[1]); o.value = k[0]; kind.appendChild(o);
      });
      field("نوع الاشتراك"); box.appendChild(kind);

      var lessons = el("input"); lessons.type = "number"; lessons.min = "1"; lessons.value = "8";
      field("عدد الحصص المتفق عليها"); box.appendChild(lessons);

      var amount = el("input"); amount.type = "number"; amount.min = "0"; amount.value = "0";
      field("قيمة الاشتراك"); box.appendChild(amount);

      var startD = el("input"); startD.type = "date"; startD.value = todayIso();
      field("بداية الدورة"); box.appendChild(startD);

      var endD = el("input"); endD.type = "date";
      field("نهاية الدورة (اختياري)"); box.appendChild(endD);

      field("تأكيد بيانات الدورة");
      var swWrap = el("div", "nur-fin-tools");
      var confirmed = true;
      var sw = el("button", null, "نعم");
      sw.style.cssText = "max-width:90px";
      sw.onclick = function () { confirmed = !confirmed; sw.textContent = confirmed ? "نعم" : "لا"; };
      swWrap.appendChild(sw); box.appendChild(swWrap);

      var notes = el("textarea"); notes.rows = 2;
      field("ملاحظات"); box.appendChild(notes);

      var row = el("div", "row");
      var cancel = el("button", null, "إلغاء"); cancel.onclick = close;
      var go = el("button", "go", "حفظ الدورة");
      go.onclick = function () {
        if (!stSel.value) { window.__nurSay({ body: "اختر الطالب" }); return; }
        var id = "sub-" + Date.now();
        var v = {
          id: id, student_id: stSel.value, teacher_id: teSel.value || null, academy_id: acSel.value || null,
          kind: kind.value, lessons: E.num(lessons.value), amount: E.num(amount.value),
          start_date: startD.value || todayIso(), end_date: endD.value || "",
          paid: 0, confirmed: confirmed, notes: notes.value || "",
          financeManaged: true, cycleNumber: 1, source: "app", created_at: new Date().toISOString()
        };
        saveRows([{ key: "subscriptions:" + id, table: "subscriptions", value: v }])
          .then(function () { close(); setTimeout(reload, 250); });
      };
      row.appendChild(cancel); row.appendChild(go);
      box.appendChild(row);
    });
  }

  /* ---------- تحميل ---------- */
  var DATA2 = null;

  function reload() {
    if (!onFin()) {
      document.body.classList.remove("nur-fin-own");
      var oldWrap = document.getElementById("nur-fin-wrap");
      if (oldWrap) oldWrap.remove();
      return;
    }
    var ht = tabFromHash();
    if (ht) S.tab = ht;
    E.loadRows().then(function (t) {
      RAW = t;
      try {
        DATA = E.shape(t);
        DATA2 = DATA;
        K = E.compute(DATA, { academy: S.academy, teacher: S.teacher, student: S.student, payment: S.payment });
        window.__nurFinCounts = {
          students: (DATA.students || []).length, teachers: (DATA.teachers || []).length,
          subs: (DATA.subscriptions || []).length, salaries: (DATA.salaryRecords || []).length,
          agreements: (DATA.agreements || []).length, lessons: (DATA.lessons || []).length,
          payments: (DATA.payments || []).length, charges: (DATA.charges || []).length
        };
        try { console.log("[finance] counts", JSON.stringify(window.__nurFinCounts)); } catch (_) {}
      } catch (e) {
        window.__nurFinErr = "shape/compute: " + String((e && e.message) || e);
        try { console.error("[finance] shape/compute", e); } catch (_) {}
        DATA = DATA || { students: [], teachers: [], academies: [], subscriptions: [], salaryRecords: [],
          lessons: [], prices: [], links: [], payments: [], charges: [], adjustments: [], agreements: [] };
        K = { subs: [], salaries: [], occurrences: [], totals: { subscription: 0, collected: 0, studentDue: 0, salary: 0, disbursed: 0, teacherDue: 0 } };
      }
      render();
    }).catch(function (e) {
      window.__nurFinErr = "loadRows: " + String((e && e.message) || e);
      try { console.error("[finance] loadRows", e); } catch (_) {}
      render();
    });
  }

  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; try { reload(); } catch (e) { } }, 350); }

  /* شاشة مالية واحدة بس: مسار المالية القديم بيحوّل على شاشتنا */
  function guardFinance() {
    if (/^#\/finance(\/|$)/.test(location.hash || "")) {
      location.replace(location.pathname + location.search + "#/salaries");
      return true;
    }
    return false;
  }

  function boot() {
    if (!window.__nurFinanceEngine || !window.__nurDB) { setTimeout(boot, 400); return; }
    E = window.__nurFinanceEngine;
    window.addEventListener("hashchange", function () { if (!guardFinance()) soon(); });
    window.addEventListener("nur-data-changed", soon);
    if (!guardFinance()) setTimeout(soon, 800);
  }
  boot();

  window.__nurFinRender = reload;
  window.__nurFinOpenPay = function (kind) { payDialog(kind === "salary" ? "salary" : "subscription", null); };
})();
