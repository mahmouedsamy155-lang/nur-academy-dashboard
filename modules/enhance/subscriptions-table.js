/* ============================================================
   subscriptions-table.js — اشتراكات الطلاب (الطالب هو الصف)
   القديم (تبويب «الاشتراكات» في مساحة الأكاديميات): جدول الطلاب بأعمدة
   الطالب · الأكاديمية · المبلغ · الحالة · تاريخ الدفع · وسيلة الدفع،
   والحالة قائمة داخل الصف بثلاث قيم: مدفوع / متأخر / انتظار، تُكتب على الطالب نفسه.
   والبحث بالاسم + لقطة شاشة للجدول. تسجيل الدفعات نفسه مكانه شاشة الرواتب والاشتراكات.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurSubsTable) return;
  window.__nurSubsTable = true;

  var S = { students: [], academies: [], acadMode: false, q: "" };
  var root = null, hidden = [], writing = false;

  var STATUS = [["paid", "مدفوع"], ["late", "متأخر"], ["pending", "انتظار"]];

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
  function putRow(table, value) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({ key: table + ":" + value.id, table: table, value: value });
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  /* dd/mm/yyyy بأرقام عربية-هندية */
  function dshort(d) {
    var p = String(d || "").slice(0, 10).split("-");
    if (p.length < 3) return "—";
    return num(Number(p[2])) + "/" + num(Number(p[1])) + "/" + num(p[0]);
  }
  function methodLabel(m) {
    return { cash: "نقدي", wallet: "محفظة إلكترونية", bank: "تحويل بنكي", card: "بطاقة", instapay: "إنستاباي" }[m] || (m ? String(m) : "—");
  }
  function acadName(id) {
    var a = S.academies.filter(function (x) { return String(x.id) === String(id); })[0];
    return a ? (a.name || "—") : "—";
  }
  function statusOf(s) { return String(s.payment_status || s.paymentStatus || "pending"); }
  function feeOf(s) { return s.monthly_fee != null ? s.monthly_fee : s.monthlyFee; }
  function dateOf(s) { return s.pay_date || s.payDate; }
  function methodOf(s) { return s.pay_method || s.payMethod; }

  function load() {
    return allRows().then(function (rs) {
      S.students = rs.filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value; });
      S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
    });
  }

  var CSS = [
    "#nur-subs{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419;max-width:100%;box-sizing:border-box;width:100%!important;flex:1 1 100%!important;display:block!important}",
    "#nur-subs .sb-card,#nur-subs .sb-scroll{max-width:100%;width:100%!important;box-sizing:border-box;display:block!important}",
    "#nur-subs .sb-bar{max-width:100%}",
    "#nur-subs .sb-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}",
    "#nur-subs .sb-search{display:flex;align-items:center;gap:6px;border:1px solid #e2d7bd;background:#fff;border-radius:10px;padding:0 8px;min-height:40px;flex:1 1 160px;max-width:240px}",
    "#nur-subs .sb-search input{border:0;outline:0;background:transparent;font-family:inherit;font-size:13px;color:#2b2419;width:100%;min-height:38px}",
    "#nur-subs .sb-search svg{width:16px;height:16px;color:#7a7059;flex:0 0 auto}",
    "#nur-subs .sb-btn{border:1px solid #e2d7bd!important;background:#fff!important;color:#2b2419!important;border-radius:10px;font-family:inherit;font-size:12.5px;padding:0!important;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}",
    "#nur-subs .sb-btn svg{width:18px;height:18px}",
    "#nur-subs .sb-new{width:auto!important;min-width:0!important;padding:0 12px!important;gap:6px;font-size:12.5px;font-weight:700;background:#c9a227!important;border-color:#c9a227!important;color:#fff!important;display:inline-flex;align-items:center;justify-content:center}",
    "#nur-subs .sb-new svg{width:16px;height:16px}",
    "#nur-subs .sb-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-subs .sb-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}",
    "#nur-subs .sb-scroll::-webkit-scrollbar{height:8px}",
    "#nur-subs .sb-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}",
    "#nur-subs .sb-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    /* في قاعدة عامة على .route-content table بتفرض table-layout:auto !important، فبنغلبها بالـid */
    "#nur-subs table.nur-subs-tbl{width:100%!important;border-collapse:collapse;font-size:10px;table-layout:fixed!important;min-width:0!important;max-width:100%!important;margin:0!important}",
    "#nur-subs table.nur-subs-tbl th{height:auto!important;min-height:0!important;background:#fdfbf5;color:#7a7059;font-weight:700!important;text-align:center!important;padding:5px 1px!important;white-space:nowrap!important;border-bottom:1px solid #eee3ca;font-size:9px!important;line-height:1.3!important;overflow:hidden;text-overflow:ellipsis}",
    "#nur-subs table.nur-subs-tbl td{padding:5px 2px!important;border-bottom:1px solid #f1e9d8;white-space:nowrap!important;text-align:center!important;font-size:10px!important;line-height:1.3!important;overflow:hidden;text-overflow:ellipsis}",
    "#nur-subs table.nur-subs-tbl td:first-child{text-align:right;padding-right:4px}",
    "#nur-subs table.nur-subs-tbl td:last-child{padding:2px 0}",
    "#nur-subs table.nur-subs-tbl .sb-acts{display:flex;gap:2px;justify-content:center}",
    "#nur-subs table.nur-subs-tbl .sb-act{width:22px;height:22px;min-width:0;padding:0;border-radius:7px;font-size:0;border:1px solid #e2d7bd;background:#fff;color:#2b2419;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}",
    "#nur-subs table.nur-subs-tbl .sb-act svg{width:12px;height:12px}",
    "#nur-subs table.nur-subs-tbl .sb-st{font-size:9px;padding:3px 2px;min-height:0;border-radius:7px;width:100%}",
    "#nur-subs tr:last-child td{border-bottom:0}",
    "#nur-subs .sb-st{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12px;padding:5px 8px;min-height:34px;cursor:pointer}",
    "#nur-subs .sb-st.paid{background:#f7f1e3;border-color:#c9a227;color:#7a5c14;font-weight:700}",
    "#nur-subs .sb-st.late{background:#fdeaea;border-color:#e0b4b4;color:#9b2c2c;font-weight:700}",
    "#nur-subs .sb-st.pending{background:#f4f1ea;border-color:#e6dcc4;color:#5d5546;font-weight:700}",
    "body.nur-subs-on .route-content .nur-search-row{display:none!important}",
    "#nur-subs .sb-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}",
    "#nur-subs table.nur-subs-tbl td.sb-empty-cell{padding:18px 8px!important;text-align:center!important;color:#7a7059;font-size:12px!important}",
    ".sb-dlg{position:fixed;inset:0;z-index:140000;background:rgba(20,26,21,.45);display:flex;align-items:center;justify-content:center;padding:12px}",
    ".sb-dcard{background:#fffdf8;border:1px solid #e6dcc4;border-radius:16px;width:min(460px,calc(100vw - 24px));max-height:calc(100dvh - 40px);overflow:auto;padding:16px;box-shadow:0 24px 60px -24px rgba(0,0,0,.5);direction:rtl}",
    ".sb-dh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}",
    ".sb-dh h3{margin:0;font-family:Amiri,serif;font-size:18px;color:#2b2419}",
    ".sb-dx{width:32px;height:32px;border:1px solid #e2d7bd;background:#fff;border-radius:10px;font-size:16px;line-height:1;cursor:pointer;color:#2b2419}",
    ".sb-drow{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #f1e9d8;font-size:13px}",
    ".sb-drow:last-of-type{border-bottom:0}",
    ".sb-dk{color:#7a7059;flex:0 0 auto}",
    ".sb-dv{font-weight:600;color:#2b2419;text-align:left;word-break:break-word}",
    ".sb-dfoot{display:flex;gap:8px;margin-top:12px}",
    ".sb-dbtn{flex:1;min-height:42px;border-radius:12px;border:1px solid #e2d7bd;background:#fff;color:#2b2419;font-family:inherit;font-size:13px;cursor:pointer}",
    ".sb-dbtn.main{background:#c9a227;border-color:#c9a227;color:#fff;font-weight:700}",
    "#nur-subs .sb-toast{position:fixed;bottom:calc(env(safe-area-inset-bottom, 0px) + 88px);left:50%;transform:translateX(-50%);background:#fffdf8;border:1px solid #e3c158;color:#2b2419;border-radius:12px;padding:10px 16px;font-size:12.5px;box-shadow:0 12px 30px -12px rgba(0,0,0,.4);z-index:130000;direction:rtl;font-family:Cairo,system-ui,sans-serif}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-subs-css")) return;
    var st = ce("style"); st.id = "nur-subs-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function toast(msg) {
    var t = ce("div", "sb-toast", msg);
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2400);
  }

  function visibleStudents() {
    var list = S.students.slice();
    if (S.acadMode) list = list.filter(function (s) { return String(s.academy_id || "") !== "noor-academy"; });
    if (S.q) {
      var q = S.q.trim();
      list = list.filter(function (s) { return String(s.name || "").indexOf(q) !== -1; });
    }
    return list.sort(function (a, b) { return String(a.name || "").localeCompare(String(b.name || ""), "ar"); });
  }

  function setStatus(student, value) {
    var next = {};
    for (var k in student) if (Object.prototype.hasOwnProperty.call(student, k)) next[k] = student[k];
    next.payment_status = value;
    return putRow("students", next).then(function () {
      student.payment_status = value;
      toast("تم تحديث الحالة إلى «" + (STATUS.filter(function (x) { return x[0] === value; })[0] || [, ""])[1] + "»");
    }).catch(function () { toast("تعذّر حفظ الحالة"); });
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";

    var bar = ce("div", "sb-bar");
    var search = ce("label", "sb-search");
    search.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>';
    var inp = ce("input");
    inp.type = "search";
    inp.placeholder = "بحث...";
    inp.setAttribute("aria-label", "بحث");
    inp.value = S.q;
    inp.oninput = function () { S.q = inp.value; render(); };
    search.appendChild(inp);
    bar.appendChild(search);

    var add = ce("button", "sb-btn sb-new");
    add.type = "button";
    add.title = "اشتراك جديد"; add.setAttribute("aria-label", "اشتراك جديد");
    add.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg><span>اشتراك جديد</span>';
    add.onclick = function () {
      if (typeof window.__nurOpenStudentAdd === "function") { try { window.__nurOpenStudentAdd(); return; } catch (e) { } }
      if (typeof window.__nurAddStudent === "function") { try { window.__nurAddStudent(); return; } catch (e) { } }
      toast("افتح تبويب الطلاب وأضف الطالب من هناك");
    };
    bar.appendChild(add);

    var shot = ce("button", "sb-btn");
    shot.type = "button";
    shot.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2"/><path d="M16 4h2a2 2 0 0 1 2 2v2"/><path d="M20 16v2a2 2 0 0 1-2 2h-2"/><path d="M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.2"/></svg>';
    shot.title = "لقطة شاشة"; shot.setAttribute("aria-label", "لقطة شاشة");
    shot.onclick = function () { saveShot(); };
    bar.appendChild(shot);
    var share = ce("button", "sb-btn");
    share.type = "button";
    share.title = "مشاركة اللقطة"; share.setAttribute("aria-label", "مشاركة اللقطة");
    share.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>';
    share.onclick = function () { shareShot(); };
    bar.appendChild(share);
    root.appendChild(bar);

    var list = visibleStudents();
    var card = ce("div", "sb-card");
    {
      var sc = ce("div", "sb-scroll");
      var tb = ce("table", "nur-subs-tbl");
      /* الجدول بيفضل ظاهر حتى وهو فاضي (هيدر + صف «لا توجد بيانات») — مش بيانات التطبيق */
      tb.setAttribute("data-nur-keep", "1");
      var cg = ce("colgroup");
      [22, 12, 16, 17, 19, 14].forEach(function (w) {
        var c = ce("col"); c.style.width = w + "%"; cg.appendChild(c);
      });
      tb.appendChild(cg);
      var thead = ce("thead"), tr = ce("tr");
      /* القديم (شاشة الاشتراكات): الطالب · المبلغ · الحالة · تاريخ الدفع · وسيلة الدفع + إجراءات */
      ["الطالب", "المبلغ", "الحالة", "تاريخ الدفع", "وسيلة الدفع", "إجراءات"].forEach(function (h) {
        tr.appendChild(ce("th", null, h));
      });
      thead.appendChild(tr); tb.appendChild(thead);
      var tbody = ce("tbody");
      list.forEach(function (s) {
        var r = ce("tr");
        r.appendChild(ce("td", null, s.name || "—"));
        r.appendChild(ce("td", null, money(feeOf(s))));
        var tdS = ce("td");
        var sel = ce("select", "sb-st " + statusOf(s));
        sel.setAttribute("aria-label", "الحالة");
        STATUS.forEach(function (o) {
          var op = ce("option", null, o[1]);
          op.value = o[0];
          if (o[0] === statusOf(s)) op.selected = true;
          sel.appendChild(op);
        });
        sel.onchange = function () {
          var v = sel.value;
          sel.className = "sb-st " + v;
          setStatus(s, v);
        };
        tdS.appendChild(sel);
        r.appendChild(tdS);
        r.appendChild(ce("td", null, dshort(dateOf(s))));
        r.appendChild(ce("td", null, methodLabel(methodOf(s))));
        var tdA = ce("td");
        var box = ce("div", "sb-acts");
        var bEd = ce("button", "sb-act"); bEd.type = "button";
        bEd.title = "تعديل"; bEd.setAttribute("aria-label", "تعديل");
        bEd.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
        bEd.onclick = function (ev) { ev.stopPropagation(); openStudent(s); };
        var bPay = ce("button", "sb-act sb-pay"); bPay.type = "button";
        bPay.title = "دفعة"; bPay.setAttribute("aria-label", "دفعة");
        bPay.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20"/><path d="M12 14v4"/><path d="M10 16h4"/></svg>';
        bPay.onclick = function (ev) { ev.stopPropagation(); openStudent(s); };
        box.appendChild(bEd); box.appendChild(bPay); tdA.appendChild(box); r.appendChild(tdA);
        r.style.cursor = "pointer";
        r.addEventListener("click", function (ev) {
          if (ev.target && ev.target.closest && ev.target.closest(".sb-st")) return;
          openStudent(s);
        });
        tbody.appendChild(r);
      });
      if (!list.length) {
        var er2 = ce("tr"), ed = ce("td", "sb-empty-cell", S.q ? "لا يوجد طالب بهذا الاسم" : "لا توجد اشتراكات بعد");
        ed.colSpan = 6;
        er2.appendChild(ed); tbody.appendChild(er2);
      }
      tb.appendChild(tbody);
      sc.appendChild(tb);
      card.appendChild(sc);
    }
    root.appendChild(card);
    /* فيه موديول تاني بيحط سطر بحث وأزرار فوق نفس الشاشة — بنخفي المكرر
       ونسيب سطرنا (بحث + لقطة + مشاركة) */
    var dup = document.querySelector(".route-content .nur-search-row");
    if (dup && !dup.contains(root)) dup.style.setProperty("display", "none", "important");
    writing = false;
  }

  /* بيانات الطالب — تفتح من الصف نفسه، وبتفتح الطالب الصح مش أول واحد */
  function sheetRow(k, v) {
    var r = ce("div", "sb-drow");
    r.appendChild(ce("span", "sb-dk", k));
    var d = ce("span", "sb-dv", v == null || v === "" ? "—" : String(v));
    r.appendChild(d);
    return r;
  }
  function openStudent(s) {
    var dlg = ce("div", "sb-dlg");
    var card = ce("div", "sb-dcard");
    var h = ce("div", "sb-dh");
    h.appendChild(ce("h3", null, "بيانات الطالب"));
    var x = ce("button", "sb-dx", "✕");
    x.type = "button"; x.setAttribute("aria-label", "إغلاق");
    x.onclick = function () { dlg.remove(); };
    h.appendChild(x);
    card.appendChild(h);

    card.appendChild(sheetRow("الاسم", s.name));
    card.appendChild(sheetRow("الأكاديمية", acadName(s.academy_id)));
    card.appendChild(sheetRow("الهاتف", s.phone));
    card.appendChild(sheetRow("ولي الأمر", s.guardian_name));
    card.appendChild(sheetRow("هاتف ولي الأمر", s.guardian_phone));
    card.appendChild(sheetRow("الأم", s.mother_name));
    card.appendChild(sheetRow("هاتف الأم", s.mother_phone));
    card.appendChild(sheetRow("الجنسية", s.nationality));
    card.appendChild(sheetRow("المحفوظ", s.memorized));
    card.appendChild(sheetRow("الانضمام", dshort(s.joined_at || s.created_at)));
    card.appendChild(sheetRow("الاشتراك", money(feeOf(s))));
    var stLabel = (STATUS.filter(function (o) { return o[0] === statusOf(s); })[0] || [, "—"])[1];
    card.appendChild(sheetRow("الحالة", stLabel));
    card.appendChild(sheetRow("تاريخ الدفع", dshort(dateOf(s))));
    card.appendChild(sheetRow("وسيلة الدفع", methodLabel(methodOf(s))));

    var foot = ce("div", "sb-dfoot");
    var edit = ce("button", "sb-dbtn main", "تعديل");
    edit.type = "button";
    edit.onclick = function () { dlg.remove(); openStudentForm(s); };
    foot.appendChild(edit);
    var close = ce("button", "sb-dbtn", "إغلاق");
    close.type = "button";
    close.onclick = function () { dlg.remove(); };
    foot.appendChild(close);
    card.appendChild(foot);

    dlg.appendChild(card);
    dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.remove(); });
    document.body.appendChild(dlg);
  }

  /* نروح لتبويب الطلاب ونفتح استمارة الطالب نفسه: بنلاقي الصف اللي فيه اسمه
     في جدول التطبيق الأصلي، وندوس «تعديل» اللي جواه — مش أول زرار في الصفحة */
  function openStudentForm(s) {
    var name = String(s.name || "").trim();
    if (window.__nurOpenStudentForm && window.__nurOpenStudentForm(name)) return;
    toast("افتح تبويب الطلاب واختار «" + name + "» من الجدول");
  }

  /* لقطة شاشة للجدول كصورة PNG */
  function buildShot() {
    var tbl = root.querySelector("table");
    if (!tbl) return null;
    var grid = Array.prototype.slice.call(tbl.querySelectorAll("tr")).map(function (tr) {
      return Array.prototype.slice.call(tr.children).map(function (c) {
        var s = c.querySelector("select");
        return (s ? s.options[s.selectedIndex].text : (c.innerText || "")).trim().replace(/\s+/g, " ");
      });
    });
    var dpr = 2, pad = 24, cols = grid[0].length, W = Math.max(720, cols * 130 + pad * 2), rowH = 40;
    var H = pad + 52 + grid.length * rowH + pad;
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);
    x.fillStyle = "#fdfbf5"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#c9a227"; x.fillRect(0, 0, W, 6);
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    x.fillStyle = "#2b2419"; x.font = "700 19px Cairo, system-ui, sans-serif";
    x.fillText("اشتراكات الطلاب", W - pad, pad + 14);
    var step = (W - pad * 2) / cols;
    grid.forEach(function (row, ri) {
      var y = pad + 52 + ri * rowH;
      if (ri === 0) { x.fillStyle = "#faf6ec"; x.fillRect(pad, y, W - pad * 2, rowH); }
      row.forEach(function (cell, ci) {
        x.fillStyle = ri === 0 ? "#7a7059" : "#2b2419";
        x.font = (ri === 0 ? "600 " : "400 ") + "12.5px Cairo, system-ui, sans-serif";
        x.fillText(cell, W - pad - step * ci - 8, y + rowH / 2);
      });
      x.strokeStyle = "#efe6d4";
      x.beginPath(); x.moveTo(pad, y + rowH); x.lineTo(W - pad, y + rowH); x.stroke();
    });
    return cv;
  }
  var SHOT_FILE = "اشتراكات-الطلاب.png";
  function shotBlob() {
    return new Promise(function (res) {
      var cv = buildShot();
      if (!cv) return res(null);
      cv.toBlob(function (b) { res(b); }, "image/png");
    });
  }
  function saveShot() {
    shotBlob().then(function (b) {
      if (!b) { toast("لا يوجد ما يُحفظ"); return; }
      var u = URL.createObjectURL(b);
      var a = document.createElement("a");
      a.href = u; a.download = SHOT_FILE;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
      toast("تم حفظ الصورة");
    }).catch(function () { toast("تعذّر حفظ الصورة"); });
  }
  function shareShot() {
    shotBlob().then(function (b) {
      if (!b) { toast("لا يوجد ما يُشارك"); return; }
      var f = new File([b], SHOT_FILE, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        return navigator.share({ files: [f], title: "اشتراكات الطلاب" });
      }
      saveShot();
      return null;
    }).catch(function () { toast("تعذّرت المشاركة"); });
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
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
    document.body.classList.remove("nur-subs-on");
  }
  function sync() {
    if (writing) return;
    var h = location.hash || "";
    var on = activeTab() === "الاشتراكات" && (h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0);
    S.acadMode = h.indexOf("#/academies") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) return;
    restore();
    injectCSS();
    hideContent(pn, hidden);
    document.body.classList.add("nur-subs-on");
    root = ce("div"); root.id = "nur-subs";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () {});
  }
  /* موديول تاني بيضيف سطر بحث وأزرار فوق نفس الشاشة بعد ما إحنا بنرسم — بنشيله
     كل شوية، لأن عندنا سطرنا (بحث + لقطة + مشاركة) */
  function hideDup() {
    if (!root) return;
    var rows = document.querySelectorAll(".route-content .nur-search-row");
    for (var i = 0; i < rows.length; i++) {
      if (!rows[i].contains(root)) rows[i].style.setProperty("display", "none", "important");
    }
    /* الشاشة بتتحط جوه غلاف (.nur-hd) لموديول تاني، وده بيحط معاها عنوان وجدول
       مكررين — بنسيب شاشتنا بس */
    var par = root.parentElement;
    if (par && /nur-hd/.test(par.className || "")) {
      for (var j = 0; j < par.children.length; j++) {
        var ch = par.children[j];
        if (ch === root) continue;
        if (ch.style.display !== "none") ch.style.setProperty("display", "none", "important");
      }
    }
  }
  /* تفعيل التاب من الشريط مبيغيّرش الهاش، فالموديول ممكن يفضل شايف النود القديم
     ويرجع من غير رسم. الدالة دي بتمسح النود وتعيد البناء على النود الحالي. */
  window.__nurForceSync = window.__nurForceSync || {};
  window.__nurForceSync["nur-subs"] = function () {
    try {
      var old = document.getElementById("nur-subs");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      root = null;
      sync();
    } catch (e) { /* تجاهل */ }
  };
  function start() {
    var t = null;
    setInterval(hideDup, 900);
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
