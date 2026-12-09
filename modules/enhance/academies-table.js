/* ============================================================
   academies-table.js — جدول الأكاديميات بشكل التطبيق القديم
   القديم: إدارة الأكاديميات + أكاديمية جديدة + جدول:
   اللوجو · الاسم · الهاتف · سعر الساعة · الباقة · الانضمام · التواصل ·
   الحالة · الراتب المستحق · الإجراءات.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurAcademiesTable) return;
  window.__nurAcademiesTable = true;

  var S = { acads: [], teachers: [], lessons: [], students: [] };
  var root = null, hidden = [], writing = false, origAdd = null;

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
  function load() {
    return allRows().then(function (rs) {
      S.acads = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
      S.students = rs.filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value; });
    });
  }
  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    if (p.length < 3) return String(d);
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return num(Number(p[2])) + " " + months[Number(p[1]) - 1] + " " + num(p[0]);
  }
  function salaryDue(academyId) {
    var tmap = {};
    S.teachers.forEach(function (t) { tmap[t.id] = Number(t.rate_per_lesson) || 0; });
    return S.lessons.filter(function (l) {
      return l.academy_id === academyId && (l.status === "done" || l.status === "completed");
    }).reduce(function (a, l) { return a + (tmap[l.teacher_id] || 0); }, 0);
  }

  var CSS = [
    "#nur-acads{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-acads .ac-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin:0 0 10px}",
    "#nur-acads .ac-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12.5px;padding:9px 12px;min-height:40px;cursor:pointer}",
    "#nur-acads .ac-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-acads .ac-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-acads .ac-scroll{overflow-x:auto;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}","#nur-acads .ac-scroll::-webkit-scrollbar{height:8px}","#nur-acads .ac-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}","#nur-acads .ac-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    "#nur-acads table{width:100%;border-collapse:collapse;font-size:12px;min-width:820px}",
    "#nur-acads th{background:#fdfbf5;color:#7a7059;font-weight:600;text-align:right;padding:9px 8px;white-space:nowrap;border-bottom:1px solid #eee3ca}",
    "#nur-acads td{padding:9px 8px;border-bottom:1px solid #f1e9d8;white-space:nowrap;vertical-align:middle}",
    "#nur-acads tr:last-child td{border-bottom:0}",
    "#nur-acads .ac-logo{width:34px;height:34px;border-radius:999px;border:2px solid transparent;object-fit:cover;background:#f4efe2;display:inline-flex;align-items:center;justify-content:center;font-size:13px;color:#7a5c14;font-weight:700;overflow:hidden}",
    "#nur-acads .ac-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11px;background:#eaf5ec;color:#1f6b3a}",
    "#nur-acads .ac-badge.off{background:#f4f1ea;color:#7a7059}",
    "#nur-acads .ac-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}",
    "#nur-acads .ac-hint{margin:6px 0 0;font-size:11.5px;color:#7a7059}",
    "#nur-acads .ac-pill{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border-radius:8px;background:rgba(31,107,58,.12);color:#1f6b3a;font-size:11.5px;font-weight:600;border:0;cursor:pointer;font-family:inherit}",
    "#nur-acads .ac-pill:hover{background:rgba(31,107,58,.2)}",
    "#nur-acads .ac-pill svg{width:14px;height:14px}",
    "#nur-acads .ac-ico{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:#f4efe2;color:#7a7059;border:0;cursor:pointer;padding:0}",
    "#nur-acads .ac-ico:hover{background:#ece3cd;color:#2b2419}",
    "#nur-acads .ac-ico svg{width:15px;height:15px}",
    "#nur-acads .ac-ico.del{color:#9b2c2c}",
    "#nur-acads .ac-ico.del:hover{background:#f7e7e5}",
    ".nur-mo{position:fixed;inset:0;background:rgba(43,36,25,.45);z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:Cairo,system-ui,sans-serif}",
    ".nur-mo-p{background:#fffdf8;border:1px solid #e6dcc4;border-radius:16px;box-shadow:0 24px 60px -20px rgba(0,0,0,.5);width:100%;max-width:672px;max-height:88vh;overflow-y:auto;padding:18px}",
    ".nur-mo-h{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 0 12px}",
    ".nur-mo-t{font-size:16px;font-weight:700;color:#2b2419;margin:0}",
    ".nur-mo-x{width:30px;height:30px;border-radius:9px;border:0;background:#f4efe2;color:#7a7059;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}",
    ".nur-mo-x svg{width:15px;height:15px}",
    ".nur-dt{background:#fdfbf5;border-radius:12px;padding:12px}",
    ".nur-dt-g{display:grid;grid-template-columns:1fr;gap:8px;margin:12px 0 0}",
    "@media(min-width:560px){.nur-dt-g{grid-template-columns:1fr 1fr}}",
    ".nur-dt-c{border:1px solid #eee3ca;border-radius:10px;padding:8px 10px;background:#fff}",
    ".nur-dt-l{margin:0 0 2px;font-size:11.5px;color:#7a7059}",
    ".nur-dt-v{margin:0;font-size:13.5px;font-weight:600;color:#2b2419;word-break:break-word;line-height:1.6}",
    ".nur-mo-f{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}",
    ".nur-b{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;padding:9px 14px;font-size:12.5px;font-family:inherit;cursor:pointer;min-height:40px;display:inline-flex;align-items:center;gap:6px}",
    ".nur-b svg{width:15px;height:15px}",
    ".nur-b.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    ".nur-b.dan{background:#9b2c2c;border-color:#9b2c2c;color:#fff}",
    ".nur-b:disabled{opacity:.6;cursor:default}",
    ".nur-sheet-opt{display:flex;align-items:center;gap:10px;border:1px solid #eee3ca;background:#fff;border-radius:12px;padding:11px 12px;font-size:13px;font-weight:600;color:#2b2419;font-family:inherit;cursor:pointer;text-align:right;width:100%}",
    ".nur-sheet-opt:hover{background:#faf5e8}",
    ".nur-toast{position:fixed;bottom:calc(env(safe-area-inset-bottom, 0px) + 88px);left:50%;transform:translateX(-50%);background:#fffdf8;border:1px solid #e3c158;color:#2b2419;border-radius:12px;padding:10px 16px;font-size:12.5px;box-shadow:0 12px 30px -12px rgba(0,0,0,.4);z-index:100000;direction:rtl;font-family:Cairo,system-ui,sans-serif}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-acads-css")) return;
    var st = ce("style"); st.id = "nur-acads-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  var ICON = {
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>'
  };

  function toast(msg) {
    var t = ce("div", "nur-toast", msg);
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
  }

  function overlay(panel) {
    var ov = ce("div", "nur-mo");
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.appendChild(panel);
    document.body.appendChild(ov);
    function onKey(e) { if (e.key === "Escape") close(); }
    function close() {
      document.removeEventListener("keydown", onKey);
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", onKey);
    ov.__close = close;
    return ov;
  }

  function panel(w) {
    var p = ce("div", "nur-mo-p");
    if (w) p.style.maxWidth = w;
    return p;
  }

  function head(titleText, ov) {
    var h = ce("div", "nur-mo-h");
    h.appendChild(ce("div", "nur-mo-t", titleText));
    var x = ce("button", "nur-mo-x");
    x.innerHTML = ICON.x;
    x.setAttribute("aria-label", "إغلاق");
    x.onclick = function () { ov.__close(); };
    h.appendChild(x);
    return h;
  }

  function digitsOf(p) {
    var d = String(p || "").replace(/\D/g, "");
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.charAt(0) === "0") d = "20" + d.slice(1);
    return d;
  }
  function waLink(pkg, n) {
    var web = "https://wa.me/" + n;
    return /android/i.test(navigator.userAgent)
      ? "intent://send/?phone=" + n + "#Intent;scheme=whatsapp;package=" + pkg + ";S.browser_fallback_url=" + encodeURIComponent(web) + ";end"
      : web;
  }

  // تواصل — the old app's phone sheet: اتصال · رسالة نصية · واتساب · واتساب بيزنس · تيليجرام
  function contactSheet(a) {
    var n = digitsOf(a.phone);
    if (!n || n.length < 8) { toast("رقم الهاتف غير صالح"); return; }
    var p = panel("420px");
    var ov = overlay(p);
    p.insertBefore(head("تواصل مع " + String(a.phone || ""), ov), p.firstChild);
    var box = ce("div"); box.style.cssText = "display:grid;gap:8px;margin:10px 0 0";
    [
      ["📞 اتصال", "tel:+" + n],
      ["💬 رسالة نصية", "sms:+" + n],
      ["🟢 واتساب", waLink("com.whatsapp", n)],
      ["🟢 واتساب بيزنس", waLink("com.whatsapp.w4b", n)],
      ["✈️ تيليجرام", "https://t.me/+" + n]
    ].forEach(function (o) {
      var b = ce("button", "nur-sheet-opt", o[0]);
      b.onclick = function () { window.location.href = o[1]; };
      box.appendChild(b);
    });
    p.appendChild(box);
  }

  function shareRecord(a) {
    var text = "الأكاديمية: " + (a.name || "بدون اسم") + "\nالهاتف: " + (a.phone || "—");
    if (navigator.share) {
      navigator.share({ title: "بيانات أكاديمية", text: text }).catch(function () { });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { toast("تم نسخ البيانات"); }).catch(function () { toast("تعذّرت المشاركة"); });
    } else toast("تعذّرت المشاركة");
  }

  function statusLabel(a) {
    var s = String(a.status || "");
    if (s === "active") return "نشط";
    if (s === "paused") return "متوقف مؤقتًا";
    if (s === "ended") return "منتهي";
    if (a.active === false) return "متوقف مؤقتًا";
    return s || "نشط";
  }

  // الصفوف بنفس ترتيب القديم (De في routes): الاسم · الهاتف · سعر الساعة · سعر الباقة ·
  // عدد حصص الباقة · تاريخ الانضمام · الحالة · وسيلة التواصل · نظام الحلقة · الشروط ·
  // عدد الطلاب · عدد المعلمين
  function detailRows(a) {
    var st = S.students.filter(function (s) { return s.academy_id === a.id; }).length;
    var tc = S.teachers.filter(function (t) { return t.academy_id === a.id; }).length;
    return [
      ["الاسم", a.name || "بدون اسم"],
      ["الهاتف", a.phone ? num(a.phone) : "—", "phone"],
      ["سعر الساعة", a.hourly_price ? money(a.hourly_price) : "—"],
      ["سعر الباقة", a.package_price ? money(a.package_price) : "—"],
      ["عدد حصص الباقة", a.package_lessons ? num(a.package_lessons) : "—"],
      ["تاريخ الانضمام", fmtDate(a.joined_at)],
      ["الحالة", statusLabel(a)],
      ["وسيلة التواصل", a.contact_program || "—"],
      ["نظام الحلقة", a.halaqa_system || "—"],
      ["الشروط", a.academy_terms || "—"],
      ["عدد الطلاب", num(st)],
      ["عدد المعلمين", num(tc)]
    ];
  }

  function openEditor(a) {
    // open the app's own academy form for THIS record (old app: onEdit(e) in its DataTable)
    var nm = String(a.name || "").trim();
    var tbl = document.querySelector("#root table.nur-acad") || document.querySelector("table.nur-acad");
    var target = null;
    if (tbl) {
      var rows = Array.prototype.slice.call(tbl.querySelectorAll("tbody tr"));
      var idx = -1;
      for (var q = 0; q < S.acads.length; q++) { if (S.acads[q].id === a.id) { idx = q; break; } }
      var row = (idx >= 0 && rows[idx] && (rows[idx].innerText || "").indexOf(nm) >= 0)
        ? rows[idx]
        : rows.filter(function (r) { return (r.innerText || "").indexOf(nm) >= 0; })[0];
      if (row) {
        var bs = Array.prototype.slice.call(row.querySelectorAll("button"));
        var pencil = bs.filter(function (b) { return b.querySelector("svg") && !(b.textContent || "").trim(); });
        target = pencil[0] || bs[bs.length - 1];
      }
    }
    if (target) target.click();
    else location.hash = "#/academies";
  }

  // عرض التفاصيل — the old app opens a read-only dialog (Le):
  // title = name, subtitle «بيانات الأكاديمية», label/value grid, footer: تعديل · حفظ لقطة البيانات · مشاركة اللقطة
  function detailsDialog(a) {
    var p = panel("672px");
    var ov = overlay(p);
    p.insertBefore(head(String(a.name || "بدون اسم"), ov), p.firstChild);
    var body = ce("div", "nur-dt");
    var big = ce("p"); big.style.cssText = "margin:0;font-size:17px;font-weight:700;color:#2b2419";
    big.textContent = String(a.name || "بدون اسم");
    var sub = ce("p"); sub.style.cssText = "margin:2px 0 0;font-size:12.5px;color:#7a7059";
    sub.textContent = "بيانات الأكاديمية";
    body.appendChild(big); body.appendChild(sub);
    var g = ce("div", "nur-dt-g");
    detailRows(a).forEach(function (r) {
      var c = ce("div", "nur-dt-c");
      c.appendChild(ce("p", "nur-dt-l", r[0]));
      var v = ce("p", "nur-dt-v");
      if (r[2] === "phone" && a.phone) {
        v.dir = "ltr";
        v.style.textAlign = "right";
        var ln = ce("a", null, num(a.phone));
        ln.href = "tel:+" + digitsOf(a.phone);
        ln.style.color = "#c9a227";
        v.appendChild(ln);
      } else v.textContent = r[1];
      c.appendChild(v);
      g.appendChild(c);
    });
    body.appendChild(g);
    p.appendChild(body);
    var f = ce("div", "nur-mo-f");
    var bEdit = ce("button", "nur-b pri"); bEdit.innerHTML = ICON.pen + "<span>تعديل</span>";
    var bSave = ce("button", "nur-b"); bSave.innerHTML = ICON.save + "<span>حفظ لقطة البيانات</span>";
    var bShare = ce("button", "nur-b"); bShare.innerHTML = ICON.share + "<span>مشاركة اللقطة</span>";
    bEdit.onclick = function () { ov.__close(); setTimeout(function () { openEditor(a); }, 60); };
    bSave.onclick = function () { saveSnapshot(a); };
    bShare.onclick = function () { shareSnapshot(a); };
    f.appendChild(bEdit); f.appendChild(bSave); f.appendChild(bShare);
    p.appendChild(f);
  }

  // حذف — the old app's ConfirmDelete: «تأكيد الحذف» / «سيتم حذف <الاسم> نهائيًا ولا يمكن التراجع. هل أنت متأكد؟» / «نعم، احذف» + «إلغاء»
  function askDelete(a) {
    var name = String(a.name || "").trim() || "هذا العنصر";
    var p = panel("440px");
    p.style.padding = "20px";
    var ov = overlay(p);
    p.appendChild(ce("div", "nur-mo-t", "تأكيد الحذف"));
    var d = ce("p");
    d.style.cssText = "margin:10px 0 0;font-size:13px;line-height:1.8;color:#5d5546";
    d.textContent = "سيتم حذف " + name + " نهائيًا ولا يمكن التراجع. هل أنت متأكد؟";
    p.appendChild(d);
    var f = ce("div", "nur-mo-f");
    f.style.marginTop = "16px";
    var yes = ce("button", "nur-b dan", "نعم، احذف");
    var no = ce("button", "nur-b", "إلغاء");
    f.appendChild(yes); f.appendChild(no);
    p.appendChild(f);
    no.onclick = function () { ov.__close(); };
    setTimeout(function () { try { no.focus(); } catch (e) { } }, 30);
    yes.onclick = function () {
      yes.disabled = true;
      removeAcademy(a).then(function () {
        ov.__close();
        load().then(render).catch(function () { });
      }).catch(function () {
        yes.disabled = false;
        toast("تعذّر الحذف");
      });
    };
  }

  function removeAcademy(a) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").delete("academies:" + a.id);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error); };
      });
    });
  }

  function snapName(a) {
    var n = String(a.name || "تفاصيل").replace(/[\\/:*?"<>|]/g, "").trim() || "تفاصيل";
    return n + ".png";
  }
  function drawSnapshot(a) {
    var rows = detailRows(a);
    var dpr = 2, W = 760, pad = 28, colW = (W - pad * 2 - 16) / 2, rowH = 64;
    var nRows = Math.ceil(rows.length / 2);
    var H = pad + 74 + nRows * rowH + pad - 8;
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);
    x.fillStyle = "#fdfbf5"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#c9a227"; x.fillRect(0, 0, W, 6);
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "alphabetic";
    x.fillStyle = "#2b2419"; x.font = "700 22px Cairo, system-ui, sans-serif";
    x.fillText(String(a.name || "بدون اسم"), W - pad, pad + 22);
    x.fillStyle = "#7a7059"; x.font = "400 13px Cairo, system-ui, sans-serif";
    x.fillText("بيانات الأكاديمية", W - pad, pad + 46);
    function fit(s, max) {
      s = String(s);
      if (x.measureText(s).width <= max) return s;
      while (s.length > 1 && x.measureText(s + "…").width > max) s = s.slice(0, -1);
      return s + "…";
    }
    rows.forEach(function (r, i) {
      var col = i % 2, idx = (i - col) / 2;
      var cx = W - pad - col * (colW + 16);
      var cy = pad + 66 + idx * rowH;
      var bx = cx - colW, by = cy, bw = colW, bh = rowH - 12, rr = 10;
      x.beginPath();
      x.moveTo(bx + rr, by);
      x.lineTo(bx + bw - rr, by); x.quadraticCurveTo(bx + bw, by, bx + bw, by + rr);
      x.lineTo(bx + bw, by + bh - rr); x.quadraticCurveTo(bx + bw, by + bh, bx + bw - rr, by + bh);
      x.lineTo(bx + rr, by + bh); x.quadraticCurveTo(bx, by + bh, bx, by + bh - rr);
      x.lineTo(bx, by + rr); x.quadraticCurveTo(bx, by, bx + rr, by);
      x.closePath();
      x.fillStyle = "#fff"; x.fill();
      x.strokeStyle = "#eee3ca"; x.lineWidth = 1; x.stroke();
      x.fillStyle = "#7a7059"; x.font = "400 11.5px Cairo, system-ui, sans-serif";
      x.fillText(fit(r[0], colW - 24), cx - 12, cy + 18);
      x.fillStyle = "#2b2419"; x.font = "600 14px Cairo, system-ui, sans-serif";
      x.fillText(fit(r[1], colW - 24), cx - 12, cy + 40);
    });
    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, "image/png"); });
  }
  function downloadBlob(b, name) {
    var u = URL.createObjectURL(b);
    var a = document.createElement("a");
    a.href = u; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  }
  function saveSnapshot(a) {
    drawSnapshot(a).then(function (b) {
      if (!b) throw new Error("no blob");
      downloadBlob(b, snapName(a));
      toast("تم حفظ لقطة البيانات على الجهاز");
    }).catch(function () { toast("تعذّر حفظ اللقطة"); });
  }
  function shareSnapshot(a) {
    drawSnapshot(a).then(function (b) {
      if (!b) throw new Error("no blob");
      var file = new File([b], snapName(a), { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: String(a.name || "بيانات الأكاديمية") });
      }
      downloadBlob(b, snapName(a));
      return null;
    }).catch(function () { toast("تعذّرت مشاركة اللقطة"); });
  }

  function render() {
    /* الحاوية ممكن تكون اتشالت وهي لسه بتحمّل (restore) — نعيد بناءها بدل ما نرجع من غير رسم */
    if (!root) {
      var pn2 = document.querySelector(".route-content");
      var on2 = activeTab() === "الأكاديميات" && (location.hash || "").indexOf("#/academies") === 0;
      if (!pn2 || !on2) return;
      root = ce("div"); root.id = "nur-acads";
      pn2.appendChild(root);
    }
    if (document.querySelector('[role="dialog"]')) return;
    writing = true;
    root.innerHTML = "";
    var bar = ce("div", "ac-bar");
    var ttl = ce("div");
    ttl.style.cssText = "font-size:13.5px;font-weight:700";
    ttl.textContent = "إدارة الأكاديميات (" + num(S.acads.length) + ")";
    bar.appendChild(ttl);
    var add = ce("button", "ac-btn pri", "أكاديمية جديدة");
    add.onclick = function () {
      if (origAdd && origAdd.isConnected && window.__nurOrigClick) window.__nurOrigClick(origAdd);
      else if (origAdd && origAdd.isConnected) origAdd.click();
      else location.hash = "#/academies";
    };
    bar.appendChild(add);
    root.appendChild(bar);

    var card = ce("div", "ac-card");
    if (!S.acads.length) {
      card.appendChild(ce("div", "ac-empty", "لا توجد أكاديميات بعد. ابدأ بـ «أكاديمية جديدة»."));
    } else {
      var sc = ce("div", "ac-scroll");
      var tb = ce("table");
      var thead = ce("thead"), tr = ce("tr");
      /* القديم (مقاس من الباندل): ١٠ أعمدة — «التواصل» فيه اسم برنامج التواصل + زرار الاتصال، مفيش عمود «تواصل» منفصل */
      ["اللوجو", "الاسم", "الهاتف", "سعر الساعة", "الباقة", "الانضمام", "التواصل", "الحالة", "الراتب المستحق", "الإجراءات"].forEach(function (h) { tr.appendChild(ce("th", null, h)); });
      thead.appendChild(tr); tb.appendChild(thead);
      var tbody = ce("tbody");
      S.acads.forEach(function (a) {
        var r = ce("tr");
        var tdL = ce("td");
        var col = a.color || "#c9a227";
        var pic = a.avatar || a.logo_url || "";
        var logo = ce("span", "ac-logo");
        logo.style.borderColor = col;
        logo.style.background = pic ? "transparent" : col;
        logo.style.color = pic ? "" : "#fff";
        if (pic) { var im = ce("img"); im.src = pic; im.alt = ""; im.style.cssText = "width:100%;height:100%;object-fit:cover"; logo.appendChild(im); }
        else logo.textContent = String(a.name || "؟").trim().charAt(0);
        tdL.appendChild(logo); r.appendChild(tdL);
        var tdN = ce("td", null, a.name || "—");
        if (a.color) tdN.style.color = a.color;
        r.appendChild(tdN);
        var tdP = ce("td"); tdP.dir = "ltr"; tdP.textContent = a.phone ? num(a.phone) : "—"; r.appendChild(tdP);
        r.appendChild(ce("td", null, a.hourly_price ? money(a.hourly_price) : "—"));
        r.appendChild(ce("td", null, a.package_price ? money(a.package_price) + (a.package_lessons ? " / " + num(a.package_lessons) + " حصة" : "") : "—"));
        r.appendChild(ce("td", null, fmtDate(a.joined_at || a.created_at)));
        // التواصل — عمود واحد زي القديم: اسم برنامج التواصل + زرار الاتصال + المشاركة
        var tdC = ce("td");
        var wrapC = ce("span"); wrapC.style.cssText = "display:inline-flex;align-items:center;gap:4px";
        if (a.contact_program) wrapC.appendChild(ce("span", null, a.contact_program));
        if (a.phone) {
          var pill = ce("button", "ac-pill");
          pill.innerHTML = ICON.phone + "<span>تواصل</span>";
          pill.title = "تواصل مع الرقم";
          pill.setAttribute("aria-label", "تواصل مع " + a.phone);
          pill.onclick = function () { contactSheet(a); };
          wrapC.appendChild(pill);
        }
        var shB = ce("button", "ac-ico");
        shB.innerHTML = ICON.share;
        shB.title = "مشاركة عبر تطبيقات الجهاز";
        shB.setAttribute("aria-label", "مشاركة");
        shB.onclick = function () { shareRecord(a); };
        wrapC.appendChild(shB);
        tdC.appendChild(wrapC); r.appendChild(tdC);
        var tdS = ce("td");
        var on = a.active !== false && a.status !== "متوقف";
        tdS.appendChild(ce("span", "ac-badge" + (on ? "" : " off"), on ? "نشط" : "متوقف"));
        r.appendChild(tdS);
        r.appendChild(ce("td", null, money(salaryDue(a.id))));
        var tdA = ce("td");
        var act = ce("div"); act.style.cssText = "display:flex;align-items:center;gap:4px";
        // old app's DataTable order: عرض التفاصيل · تعديل · حذف
        var bView = ce("button", "ac-ico");
        bView.innerHTML = ICON.eye; bView.title = "عرض التفاصيل"; bView.setAttribute("aria-label", "عرض التفاصيل");
        bView.onclick = function () { detailsDialog(a); };
        var bEdit = ce("button", "ac-ico");
        bEdit.innerHTML = ICON.pen; bEdit.title = "تعديل"; bEdit.setAttribute("aria-label", "تعديل");
        bEdit.onclick = function () { openEditor(a); };
        var bDel = ce("button", "ac-ico del");
        bDel.innerHTML = ICON.trash; bDel.title = "حذف"; bDel.setAttribute("aria-label", "حذف");
        bDel.onclick = function () { askDelete(a); };
        act.appendChild(bView); act.appendChild(bEdit); act.appendChild(bDel);
        tdA.appendChild(act); r.appendChild(tdA);
        tbody.appendChild(r);
      });
      tb.appendChild(tbody);
      sc.appendChild(tb);
      card.appendChild(sc);

    }
    root.appendChild(card);
    root.appendChild(ce("p", "ac-hint", "الراتب المستحق = مجموع أجر الحصص المنفذة لمعلمي الأكاديمية هذا الشهر."));
    writing = false;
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
  var hadDialog = false;
  function sync() {
    if (writing) return;
    if (document.querySelector('[role="dialog"]')) { hadDialog = true; return; }
    var on = activeTab() === "الأكاديميات" && (location.hash || "").indexOf("#/academies") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) {
      if (hadDialog) { hadDialog = false; load().then(render).catch(function () { }); }
      /* لو الحاوية فاضية (سبق إن اتعملت قبل ما البيانات توصل) نرسمها فورًا */
      else if (!root.querySelector(".ac-bar")) load().then(render).catch(function () { });
      return;
    }
    restore();
    if (!origAdd) {
      var c = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (b) { return /^(أكاديمية جديدة|إضافة أكاديمية|أكاديمية)$/.test(b.textContent.trim()) && !b.closest('[id^="nur-"]'); })[0];
      if (c) origAdd = c;
    }
    injectCSS();
    hideContent(pn, hidden);
    root = ce("div"); root.id = "nur-acads";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    try { render(); } catch (e) { }
    load().then(render).catch(function () { });
  }
  function start() {
    var t = null;
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 900);
    /* شبكة أمان: المراقب بيسكت لو مفيش تغييرات، فبنعيد المحاولة كل فترة لحد ما الشاشة تتركب كاملة */
    setInterval(sync, 800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
