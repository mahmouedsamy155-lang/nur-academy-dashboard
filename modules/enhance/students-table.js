/* ============================================================
   students-table.js — جدول طلاب الأكاديميات (أكاديميات › الطلاب)
   القديم: نفس جدول الطلاب ١٣ عمودًا (بدون عمود «الحالة») + طالب جديد.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurStudentsTable) return;
  window.__nurStudentsTable = true;

  var S = { students: [], teachers: [], academies: [], lessons: [], q: "" };
  var root = null, hidden = [], writing = false, origAdd = null, editing = false, guardT = null, hiddenDone = false;

  var NS = "http://www.w3.org/2000/svg";
  function ico(kind) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    var paths = {
      camera: ["M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z", "M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
      share: ["M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7", "M16 6l-4-4-4 4", "M12 2v13"],
      plus: ["M5 12h14", "M12 5v14"]
    }[kind] || [];
    paths.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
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
  function tName(id) { var t = S.teachers.filter(function (x) { return x.id === id; })[0]; return t ? t.name : "—"; }
  function aName(id) { var a = S.academies.filter(function (x) { return x.id === id; })[0]; return a ? a.name : "—"; }
  function lessonCount(id) { return S.lessons.filter(function (l) { return String(l.student_id) === String(id); }).length; }
  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    if (p.length < 3) return String(d);
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return num(Number(p[2])) + " " + months[Number(p[1]) - 1] + " " + num(p[0]);
  }
  function ph(v) { return v ? num(String(v)) : "—"; }
  /* خانة اسم الطالب — كانت منادية على دالة مش موجودة، فكانت الصفوف بتفشل ومبتترسمش */
  function nameCell(s) {
    var td = ce("td", "st-name");
    var nmWrap = ce("div", "st-nmwrap");
    nmWrap.appendChild(avt(s, 26));
    var nmTx = ce("span", "st-nmtx", (s && s.name) || "—");
    if (s && s.color) nmTx.style.color = s.color;
    nmWrap.appendChild(nmTx);
    td.appendChild(nmWrap);
    return td;
  }
  function avt(rec, size) {
    var sz = size || 26;
    var sp = ce("span", "nur-avt");
    sp.style.width = sz + "px"; sp.style.height = sz + "px";
    var color = (rec && rec.color) || "";
    sp.style.borderColor = color || "#e2d7bd";
    var src = (rec && rec.photo) || (rec && rec.avatar) || "";
    var isImg = src && (src.indexOf("data:") === 0 || src.indexOf("/") === 0 || src.indexOf("./") === 0 || src.indexOf("http") === 0);
    if (isImg) {
      var im = ce("img"); im.src = src; im.alt = ""; im.loading = "lazy"; sp.appendChild(im);
    } else {
      var ch = (rec && rec.avatar) ? rec.avatar : (((rec && rec.name) || "؟").trim().charAt(0) || "؟");
      sp.textContent = ch;
      if (!(rec && (rec.photo || rec.avatar))) { sp.style.background = color || "#c9a227"; sp.style.color = "#fffdf7"; }
    }
    return sp;
  }

  function matchQ(s, q) {
    if (!q) return true;
    var hay = [s.name, s.phone, s.guardian_name, s.guardian_phone, s.mother_name, s.mother_phone, s.nationality, s.memorized, aName(s.academy_id), tName(s.teacher_id)].join(" ").toLowerCase();
    return hay.indexOf(q.toLowerCase()) !== -1;
  }
  function stoast(msg) {
    var t = document.getElementById("nur-st-toast");
    if (!t) { t = ce("div"); t.id = "nur-st-toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "on";
    clearTimeout(t.__tm);
    t.__tm = setTimeout(function () { t.className = ""; }, 2200);
  }

  /* ===== كارت الطالب على الموبايل (مطابق للقديم) ===== */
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


  function appRowFor(name) {
    var tables = document.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      if (tables[i].closest(".st-scroll")) continue; /* جدولنا إحنا */
      var rows = tables[i].querySelectorAll("tbody tr");
      for (var r = 0; r < rows.length; r++) {
        var t = (rows[r].textContent || "").replace(/\s+/g, " ").trim();
        if (name && t.indexOf(String(name).trim()) > -1) return rows[r];
      }
    }
    return null;
  }
  function pickDeleteBtn(tr) {
    var bs = Array.prototype.slice.call(tr.querySelectorAll("button"));
    return bs.filter(function (b) {
      return !!b.querySelector(".text-destructive") || /حذف/.test(b.getAttribute("title") || "");
    })[0] || null;
  }

  function studentCard(s, idx) {
    var card = ce("div", "nsc");
    var av = ce("div", "nsc-av");
    var numB = ce("i", "nsc-num", num(String(idx)));
    card.appendChild(av); card.appendChild(numB);
    var nmRow = ce("div", "nsc-name");
    nmRow.appendChild(avt(s, 24));
    var nmTx2 = ce("span", "nsc-nmtx", s.name || "بدون اسم");
    if (s.color) nmTx2.style.color = s.color;
    nmRow.appendChild(nmTx2);
    card.appendChild(nmRow);
    var parts = [];
    parts.push("عدد الحصص " + num(String(lessonCount(s.id))));
    parts.push("المحفوظ: " + (s.memorized || "—"));
    parts.push("رقم هاتف الطالب " + (s.phone || "—"));
    card.appendChild(ce("div", "nsc-det", parts.join(" · ")));
    var meta = ce("div", "nsc-meta");
    if (s.nationality) {
      var nat = ce("span", "nsc-nat");
      nat.innerHTML = "الجنسية: " + s.nationality + " " + (NFLAG[s.nationality] || "");
      meta.appendChild(nat);
    }
    var st = String(s.status || "").toLowerCase();
    if (st) {
      meta.appendChild(ce("span", "nsc-lbl", "الحالة:"));
      meta.appendChild(ce("span", "nsc-st", NSTATUS[st] || s.status));
    }
    card.appendChild(meta);
    var acts = ce("div", "nsc-acts");
    var wa = ce("button", "nsc-wa"); wa.type = "button"; wa.innerHTML = NICON.wa;
    wa.onclick = function () { if (s.phone) window.open("https://wa.me/" + String(s.phone).replace(/[^0-9]/g, ""), "_blank"); };
    var ed = ce("button", "nsc-ed"); ed.type = "button"; ed.innerHTML = NICON.ed;
    ed.onclick = function () { if (window.__nurOpenStudentForm) window.__nurOpenStudentForm(s.name); };
    var del = ce("button", "nsc-del"); del.type = "button"; del.innerHTML = NICON.del;
    del.onclick = function () {
      if (window.__nurDeleteStudentByName) window.__nurDeleteStudentByName(s.name);
    };
    acts.appendChild(wa); acts.appendChild(ed); acts.appendChild(del);
    card.appendChild(acts);
    return card;
  }

  function buildCardList(list, heads) {
    var wrap = ce("div", "nsc-list");
    if (!list.length) return wrap;
    var i = 0;
    list.forEach(function (s) {
      (heads[s.id] || []).forEach(function (h) {
        wrap.appendChild(ce("div", h[0] === "st-sec" ? "nsc-sec" : "nsc-grp", h[1]));
      });
      i++;
      wrap.appendChild(studentCard(s, i));
    });
    return wrap;
  }

  function reportGrid() {
    var t = root.querySelector("table");
    if (!t) return [];
    var trs = Array.prototype.slice.call(t.querySelectorAll("tr"));
    var grid = trs.map(function (tr) {
      return Array.prototype.slice.call(tr.children).map(function (c) { return (c.innerText || "").trim().replace(/\s+/g, " "); });
    });
    var actionCol = -1;
    if (grid.length) for (var i = 0; i < grid[0].length; i++) if (/^الإجراءات$/.test(grid[0][i])) actionCol = i;
    if (actionCol >= 0) grid = grid.map(function (row) { return row.filter(function (_, i) { return i !== actionCol; }); });
    return grid;
  }
  function drawImage() {
    var grid = reportGrid();
    if (grid.length < 2) return Promise.resolve(null);
    var cols = grid[0].length, dpr = 2, pad = 24, W = Math.max(720, cols * 118 + pad * 2), rowH = 40;
    var H = pad + 54 + grid.length * rowH + pad;
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);
    x.fillStyle = "#fdfbf5"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#c9a227"; x.fillRect(0, 0, W, 6);
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    x.fillStyle = "#2b2419"; x.font = "700 20px Cairo, system-ui, sans-serif";
    x.fillText("طلاب الأكاديميات", W - pad, pad + 16);
    var colW = (W - pad * 2) / cols;
    grid.forEach(function (row, ri) {
      var y = pad + 54 + ri * rowH + rowH / 2;
      if (ri === 0) { x.fillStyle = "#f7f1e3"; x.fillRect(pad, y - rowH / 2, W - pad * 2, rowH); }
      row.forEach(function (cell, ci) {
        var cx = W - pad - ci * colW;
        x.fillStyle = ri === 0 ? "#7a5c14" : "#2b2419";
        x.font = (ri === 0 ? "700 " : "400 ") + "12.5px Cairo, system-ui, sans-serif";
        var txt = String(cell == null ? "" : cell);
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
  function saveShot() {
    drawImage().then(function (b) {
      if (!b) { stoast("لا يوجد ما يُحفظ"); return; }
      var u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = "طلاب-الأكاديميات.png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
      stoast("تم حفظ الصورة");
    }).catch(function () { stoast("تعذّر حفظ الصورة"); });
  }
  function shareShot() {
    drawImage().then(function (b) {
      if (!b) { stoast("لا يوجد ما يُشارك"); return; }
      var f = new File([b], "طلاب-الأكاديميات.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: "طلاب الأكاديميات" });
      saveShot();
      return null;
    }).catch(function () { stoast("تعذّرت المشاركة"); });
  }

  var CSS = [
    "#nur-students{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-students .st-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin:0 0 10px}",
    "#nur-students .st-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12.5px;padding:9px 12px;min-height:40px;cursor:pointer}",
    "#nur-students .st-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-students .st-card{position:relative;border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}"
    ,"#nur-students .st-card::after{content:\"\";position:absolute;top:0;bottom:0;left:0;width:34px;background:linear-gradient(to right,rgba(255,255,255,1),rgba(255,255,255,.85) 35%,rgba(255,255,255,0));pointer-events:none;z-index:4}"
    ,"#nur-students .st-card.at-end::after{opacity:0}"
    ,"#nur-students .st-card::before{content:\"\";position:absolute;top:0;bottom:0;right:0;width:34px;background:linear-gradient(to left,rgba(255,255,255,1),rgba(255,255,255,.85) 35%,rgba(255,255,255,0));pointer-events:none;z-index:4;opacity:0;transition:opacity 160ms}"
    ,"#nur-students .st-card:not(.at-start)::before{opacity:1}",
    "#nur-students .st-scroll{overflow-x:auto;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}","#nur-students .st-scroll::-webkit-scrollbar{height:8px}","#nur-students .st-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}","#nur-students .st-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    "#nur-students table{display:table!important;width:auto!important;border-collapse:collapse;font-size:12px;min-width:1015px!important;table-layout:auto!important}","@media(min-width:768px){#nur-students table{width:1015px!important;min-width:1015px!important;max-width:1015px!important}}","#nur-students thead{display:table-header-group!important}","#nur-students tbody{display:table-row-group!important}","#nur-students tr{display:table-row!important}","#nur-students th,#nur-students td{display:table-cell!important}","#nur-students th{padding:0 10px!important;height:44px;white-space:nowrap!important}","#nur-students td{padding:0 10px!important;height:48px;white-space:nowrap!important;border-bottom:1px solid #f0e8d4!important}","#nur-students th,#nur-students td{border-right:1px solid rgb(239,230,210)!important}","#nur-students th:last-child,#nur-students td:last-child{border-right:0!important}","#nur-students td::before,#nur-students th::before{content:none!important;display:none!important}",
    "#nur-students td[colspan]{text-align:right!important;padding-right:10px!important}","#nur-students .st-sec td{background:#efe4c8!important;color:#5d4712!important;font-weight:800!important;font-size:12.5px!important;text-align:right!important}","#nur-students .st-sec td .st-hdr,#nur-students .st-grp td .st-hdr{display:inline-block;position:sticky;right:12px}","#nur-students .st-grp td{background:#f7f1e3!important;color:#7a5c14!important;font-weight:700!important;font-size:12px!important;text-align:right!important}",,"@media(min-width:701px){#nur-students thead{display:table-header-group!important}#nur-students tbody{display:table-row-group!important}#nur-students tr{display:table-row!important}#nur-students th,#nur-students td{display:table-cell!important}}",
    "#nur-students table th,#nur-students table td{white-space:nowrap!important}"
    ,"#nur-students table th:first-child,#nur-students table td:first-child{min-width:150px}","#nur-students thead th:not(:first-child),#nur-students tbody td:not(:first-child){position:relative;z-index:0}","#nur-students table th:first-child,#nur-students table tr:not(.st-sec):not(.st-grp) td:first-child{position:sticky!important;right:0!important;z-index:12!important;background:#fffdf8!important;box-shadow:-8px 0 12px -10px rgba(0,0,0,.35)}"
    ,"#nur-students table th,#nur-students th{background:#fdfbf5;color:#7a7059;font-weight:600;text-align:right;padding:9px 10px!important;white-space:nowrap;border-bottom:1px solid #eee3ca;height:auto!important}",
    "#nur-students table td,#nur-students td{padding:9px 10px!important;border-bottom:1px solid #f1e9d8;white-space:nowrap}",
    "#nur-students tr:last-child td{border-bottom:0}"
    ,"#nur-students table th:first-child{background:#fdfbf5!important;z-index:3}"
    ,"#nur-students table td:first-child{background:#fff!important}",
    "#nur-students th::before,#nur-students td::before{content:none!important;display:none!important}","#nur-students .st-name{font-weight:700;color:#2b2419}","#nur-students .st-tools{display:flex;flex-wrap:nowrap;gap:6px;align-items:center;width:100%;min-width:0}"
    ,"#nur-students .st-tools .st-q{flex:1 1 auto;min-width:0;width:auto}"
    ,"#nur-students .st-ico{width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important;padding:0!important;font-size:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:10px!important;flex:none}"
    ,"#nur-students .st-ico svg{width:17px;height:17px}","#nur-students .st-q{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12.5px;padding:8px 10px;min-height:40px;width:180px}","#nur-students .st-btn:active{transform:scale(.97);transition:transform 160ms ease-out}","#nur-st-toast{position:fixed;left:50%;bottom:96px;transform:translateX(-50%) translateY(8px);background:#2b2419;color:#fff;font-family:Cairo,system-ui,sans-serif;font-size:12.5px;padding:9px 14px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity 160ms ease-out,transform 160ms ease-out;z-index:9999}","#nur-st-toast.on{opacity:1;transform:translateX(-50%) translateY(0)}","#nur-students .st-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}",
    "#nur-students .st-hint{margin:6px 0 0;font-size:11.5px;color:#7a7059}",
    ".nur-avt{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:2px solid #e2d7bd;overflow:hidden;flex:0 0 auto;font-size:12px;font-weight:700;line-height:1;box-sizing:border-box}",
    ".nur-avt img{width:100%;height:100%;object-fit:cover;display:block}",
    "#nur-students .st-nmwrap{display:inline-flex;align-items:center;gap:8px;min-width:0}",
    "#nur-students .st-nmtx{font-weight:700;color:#2b2419;white-space:nowrap}",
    ".nsc-name .nur-avt{vertical-align:middle;margin-inline-end:6px}",
      "@media(max-width:639px){",
    ".st-scroll{display:block!important;overflow-x:auto!important;max-width:100%!important}",
    ".st-hint{display:none!important}",
    ".route-content .st-card{background:transparent!important;border-color:transparent!important;box-shadow:none!important}",
    ".nsc-list{display:none!important}",
    ".nsc-sec{font-size:12.5px;font-weight:800;color:#8a6d1f;padding:10px 14px 0;white-space:normal!important;overflow:visible!important;line-height:1.6}",
    ".nsc-grp{font-size:11.5px;font-weight:700;color:#6b6252;padding:6px 14px 0;white-space:normal!important;overflow:visible!important;line-height:1.6}",
    ".nsc{position:relative;background:#fff;border:1px solid #ece3cf;border-radius:16px;padding:10px 12px 8px;box-shadow:0 1px 3px rgba(0,0,0,.04);direction:rtl}",
    ".nsc-av{position:absolute;left:36px;top:-21px;width:47px;height:47px;border-radius:999px;background:#f4f3ef;border:2px solid #ddd9d0}",
    ".nsc-num{position:absolute;top:6px;right:8px;width:22px;height:22px;border-radius:999px;background:linear-gradient(135deg,#e3c158,#c9a13c);color:#3a2f16;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff;font-style:normal}",
    ".nsc-name{font-size:13.5px;font-weight:800;color:#3d3527;margin:0 0 4px;padding:8px 32px 0 68px}",
    ".nsc-det{font-size:11px;color:#8a7f6a;line-height:1.5;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;letter-spacing:-0.1px;word-break:break-word}",
    ".nsc-meta{display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap}",
    ".nsc-nat{font-size:11.5px;color:#5c5341}",
    ".nsc-lbl{font-size:11.5px;color:#8a7f6a;margin-right:4px}",
    ".nsc-st{font-size:11px;font-weight:700;color:#8a6a1c;background:#f3ebcf;border:1px solid #e8dcbc;border-radius:6px;padding:2px 8px}",
    ".nsc-acts{display:flex;gap:14px;justify-content:flex-start;margin-top:6px;padding-top:6px;border-top:1px dashed #f0e8d4}",
    ".nsc-acts button{width:28px!important;height:28px!important;min-height:28px!important;max-height:28px!important;flex:0 0 28px!important;padding:0!important;border:0!important;background:transparent!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer}",
    ".nsc-acts button svg{width:15px!important;height:15px!important;display:block!important;stroke:currentColor!important}",
    ".nsc-acts .nsc-del{color:#d9534f}.nsc-acts .nsc-ed{color:#c9a13c}.nsc-acts .nsc-wa{color:#25a35a}",
    "}",
].join("");

  function injectCSS() {
    if (document.getElementById("nur-students-css")) return;
    var st = ce("style"); st.id = "nur-students-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* فتح استمارة «طالب جديد» بتاعة التطبيق — مستخدمة في زرار + وفي الحالة الفاضية */
  function openAdd() {
    if (origAdd && origAdd.isConnected && window.__nurOrigClick) window.__nurOrigClick(origAdd);
    else if (origAdd && origAdd.isConnected) origAdd.click();
    else location.hash = "#/students";
  }
  window.__nurAddStudent = openAdd;

  var lastSig = "";
  function render() {
    /* التطبيق بيرسم جدول الطلاب بنفسه (table.w-full) — يبقى هو المرجع، ومنبنيش جدول
       موازي ١٣ عمود. الجدولين كانوا بيتبدّلوا ورا بعض (١٤ عمود ← ١٣ ← ٤) = ثواني رسم. */
    if (document.querySelector(".route-content table.w-full")) {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = null;
      return;
    }
    if (!root) return;
    var sig = (activeTab() || "") + "|" + S.students.length + "|" +
      S.students.map(function (x) { return (x && x.id) + ":" + ((x && (x.status || x.attendance)) || ""); }).join(",");
    if (sig === lastSig && root.firstChild) return;
    lastSig = sig;
    writing = true;
    root.innerHTML = "";
    var bar = ce("div", "st-bar");
    var ttl = ce("div");
    ttl.style.cssText = "font-size:13.5px;font-weight:700";
    ttl.textContent = "طلاب الأكاديميات (" + num(S.students.length) + ")";
    bar.appendChild(ttl);
    var tools = ce("div", "st-tools");
    var q = ce("input", "st-q");
    q.type = "search";
    q.placeholder = "بحث سريع بالاسم أو الهاتف";
    q.value = S.q;
    q.setAttribute("aria-label", "بحث");
    q.oninput = function () {
      S.q = q.value;
      render();
      var again = root.querySelector(".st-q");
      if (again) { again.focus(); try { again.setSelectionRange(again.value.length, again.value.length); } catch (e) { } }
    };
    tools.appendChild(q);
    var shot = ce("button", "st-btn st-ico");
    shot.type = "button"; shot.title = "لقطة شاشة"; shot.setAttribute("aria-label", "لقطة شاشة");
    shot.appendChild(ico("camera"));
    shot.onclick = saveShot;
    tools.appendChild(shot);
    var share = ce("button", "st-btn st-ico");
    share.type = "button"; share.title = "مشاركة اللقطة"; share.setAttribute("aria-label", "مشاركة اللقطة");
    share.appendChild(ico("share"));
    share.onclick = shareShot;
    tools.appendChild(share);
    var add = ce("button", "st-btn pri st-ico");
    add.title = "طالب جديد"; add.setAttribute("aria-label", "طالب جديد");
    add.appendChild(ico("plus"));
    add.onclick = openAdd;
    tools.appendChild(add);
    bar.appendChild(tools);
    root.appendChild(bar);

    var card = ce("div", "st-card");
    var list = S.students.filter(function (s) { return matchQ(s, S.q); });
    var isEmpty = !list.length;
    var sc = ce("div", "st-scroll");
    var tb = ce("table");
    var thead = ce("thead"), tr = ce("tr");
    ["اسم الطالب", "رقم هاتف الطالب", "اسم الوالد", "هاتف الوالد", "اسم الوالدة", "هاتف الوالدة", "الأكاديمية", "المعلم", "الجنسية", "عدد الحصص", "المحفوظ", "تاريخ البداية", "الإجراءات"].forEach(function (h) { tr.appendChild(ce("th", null, h)); });
    thead.appendChild(tr); tb.appendChild(thead);
    var tbody = ce("tbody");
    /* بند ٥١: طلاب نور الدين مقسومين — أكاديميات نور الدين قسم، والأكاديميات الأخرى قسم،
       وجوه كل قسم تجميع بالمعلم. التقسيم بس وقت ما مفيش بحث (نتيجة البحث تفضل قائمة واحدة). */
    var heads = {};
    if (!isEmpty && !S.q) {
      var mainId = (S.academies[0] || {}).id;
      var rk = function (s) { return s.academy_id === mainId ? 0 : 1; };
      list.sort(function (a, b) {
        var d = rk(a) - rk(b);
        if (d) return d;
        var na = aName(a.academy_id), nb = aName(b.academy_id);
        if (na !== nb) return na.localeCompare(nb, "ar");
        var ta = tName(a.teacher_id), tb = tName(b.teacher_id);
        if (ta !== tb) return ta.localeCompare(tb, "ar");
        return (a.name || "").localeCompare(b.name || "", "ar");
      });
      var counts = {};
      list.forEach(function (s) {
        var k = (s.academy_id || "") + "|" + (s.teacher_id || "");
        counts[k] = (counts[k] || 0) + 1;
      });
      var lastSec = null, lastKey = null;
      list.forEach(function (s) {
        var arr = [];
        var sec = rk(s) === 0 ? "main" : "other";
        if (sec !== lastSec) {
          arr.push(["st-sec", sec === "main" ? "أكاديميات نور الدين" : "الأكاديميات الأخرى"]);
          lastSec = sec; lastKey = null;
        }
        var key = (s.academy_id || "") + "|" + (s.teacher_id || "");
        if (key !== lastKey) {
          var acLbl = s.academy_id ? aName(s.academy_id) : "بدون أكاديمية";
          arr.push(["st-grp", acLbl + (s.teacher_id ? " · " + tName(s.teacher_id) : "") + " (" + num(String(counts[key])) + ")"]);
          lastKey = key;
        }
        heads[s.id] = arr;
      });
    }
    if (isEmpty) {
      /* القديم: الأعمدة الثلاثة عشر تفضل ظاهرة والجدول فاضي */
    } else {
      list.forEach(function (s) {
        (heads[s.id] || []).forEach(function (h) {
          var trh = ce("tr", h[0]);
          var tdh = ce("td");
          tdh.setAttribute("colspan", "13");
          tdh.appendChild(ce("span", "st-hdr", h[1]));
          trh.appendChild(tdh);
          tbody.appendChild(trh);
        });
        var r = ce("tr");
        var tdName = ce("td"); tdName.appendChild(nameCell(s)); r.appendChild(tdName);
        var p1 = ce("td"); p1.dir = "ltr"; p1.textContent = ph(s.phone); r.appendChild(p1);
        r.appendChild(ce("td", null, s.guardian_name || "—"));
        var p2 = ce("td"); p2.dir = "ltr"; p2.textContent = ph(s.guardian_phone); r.appendChild(p2);
        r.appendChild(ce("td", null, s.mother_name || "—"));
        var p3 = ce("td"); p3.dir = "ltr"; p3.textContent = ph(s.mother_phone); r.appendChild(p3);
        r.appendChild(ce("td", null, aName(s.academy_id)));
        r.appendChild(ce("td", null, tName(s.teacher_id)));
        r.appendChild(ce("td", null, s.nationality || "—"));
        var lcN = lessonCount(s.id);
        r.appendChild(ce("td", null, lcN > 0 ? num(String(lcN)) : "—"));
        r.appendChild(ce("td", null, s.memorized || "—"));
        r.appendChild(ce("td", null, fmtDate(s.joined_at || s.created_at)));
        var tdA = ce("td");
        var ed = ce("button", "st-btn", "تعديل");
        ed.style.minHeight = "32px"; ed.style.padding = "4px 10px"; ed.style.fontSize = "11.5px";
        ed.onclick = function () {
          if (window.__nurOpenStudentForm) window.__nurOpenStudentForm(s.name);
        };
        tdA.appendChild(ed); r.appendChild(tdA);
        tbody.appendChild(r);
      });
    }
    tb.appendChild(tbody);
    sc.appendChild(tb);
    sc.scrollLeft = 0;
    sc.onscroll = function () {
      var max = sc.scrollWidth - sc.clientWidth;
      var pos = Math.abs(sc.scrollLeft);
      card.classList.toggle("at-end", pos >= max - 4);
      card.classList.toggle("at-start", pos <= 4);
    };
    card.appendChild(sc);
    card.appendChild(buildCardList(list, heads));
    if (isEmpty) {
      var emp = ce("div", "st-empty");
      if (S.q) emp.textContent = "لا يوجد طالب مطابق للبحث";
      else {
        emp.appendChild(ce("span", null, "لا يوجد طلاب بعد. ابدأ بـ "));
        var empBtn = ce("button", "st-btn pri", "طالب جديد");
        empBtn.type = "button";
        empBtn.style.cssText = "min-height:34px;padding:5px 14px;font-size:12.5px;margin:0 4px";
        empBtn.onclick = openAdd;
        emp.appendChild(empBtn);
      }
      card.appendChild(emp);
    }
    root.appendChild(card);
    var hint = ce("p", "st-hint", "اسحب الجدول أفقيًا لبقية الأعمدة");
    root.appendChild(hint);
    writing = false;
  }

  /* زرار تعديل الصف في جدول التطبيق الأصلي أيقونة قلم من غير نص، فبنختاره
     بأنه الزرار اللي مالوش title ومش بيحمل أيقونة الحذف الحمراء */
  function pickEditBtn(tr) {
    var btns = Array.prototype.slice.call(tr.querySelectorAll("button"));
    var pick = btns.filter(function (b) {
      if (b.getAttribute("title")) return false;
      if (b.querySelector(".text-destructive")) return false;
      if (/واتساب/.test(b.getAttribute("aria-label") || "")) return false;
      return true;
    })[0];
    return pick || null;
  }
  function tryClickEdit(name) {
    /* استمارة التطبيق نفسه بتترسم جوه محتوى الصفحة، فلازم نشيل جدولنا
       ونرجّع محتوى الصفحة الأصلي قبل ما ندوس «تعديل»، وإلا الاستمارة تتخفي */
    if (root) { restore(); editing = true; }
    var rows = Array.prototype.slice.call(document.querySelectorAll(".route-content tr"));
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      if (tr.closest("#nur-students") || tr.closest("#nur-subs")) continue;
      if ((tr.textContent || "").indexOf(name) === -1) continue;
      var b = pickEditBtn(tr);
      if (b) { b.click(); return true; }
    }
    return false;
  }
  /* فتح استمارة الطالب الأصلية بالاسم — ولو الجدول الأصلي مش في الصفحة
     (زي لما نكون في الاشتراكات) بنروح لتبويب الطلاب الأول وبعدين ندوس */
  window.__nurRefreshStudents = function () { try { load().then(render).catch(function () { }); } catch (e) { } };

  function dbDel(key) {
    return window.__nurDB().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").delete(key);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }

  window.__nurDeleteStudentByName = function (name) {
    if (!window.confirm("حذف الطالب «" + (name || "") + "»؟")) return false;
    var st = null;
    for (var i = 0; i < S.students.length; i++) if (S.students[i].name === name) { st = S.students[i]; break; }
    if (st && st.id) {
      dbDel("students:" + st.id).then(function (ok) {
        if (!ok) return;
        try { window.__nurRefreshStudents && window.__nurRefreshStudents(); } catch (e) { }
        try { window.__nurRefreshHomeStudents && window.__nurRefreshHomeStudents(); } catch (e) { }
      });
      return true;
    }
    var row = appRowFor(name);
    var b = row ? pickDeleteBtn(row) : null;
    if (b) { b.click(); return true; }
    try { alert("مسار الحذف غير متاح"); } catch (e) { }
    return false;
  };

  window.__nurOpenStudentForm = function (name) {
    var n = String(name || "").trim();
    if (!n) return false;
    if (tryClickEdit(n)) return true;
    if (location.hash.indexOf("#/noor") !== 0) location.hash = "#/noor";
    setTimeout(function () {
      var tab = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (b) {
        return (b.textContent || "").trim() === "الطلاب" && !b.closest('[id^="nur-"]');
      })[0];
      if (tab) tab.click();
      setTimeout(function () { tryClickEdit(n); }, 800);
    }, 400);
    return true;
  };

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
      if (ch === root || (ch.id || "").indexOf("nur-") === 0) return;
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

  /* صفوف ظاهرة = موجودة في الـDOM وارتفاعها أكبر من صفر (مش مخفية بـdisplay أو ارتفاع ٠) */
  function visibleRows(t) {
    var n = 0, rows = t.querySelectorAll("tbody tr");
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.getBoundingClientRect().height > 0) n++;
    }
    return n;
  }
  /* حارس دوري خفيف: بيقرأ ارتفاع الصفوف بس (من غير أي كتابة في الـDOM)،
     ولو التطبيق مبقى بيرسم صفوف ظاهرة بنبني جدولنا في نفس اللحظة. */
  function armGuard(ms) {
    if (guardT) return;
    guardT = setTimeout(function () { guardT = null; try { sync(); } catch (e) { } }, ms);
  }
  function restore() {
    if (guardT) { clearTimeout(guardT); guardT = null; }
    hiddenDone = false;
    hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = (h.disp === "none" ? "" : h.disp); });
    hidden = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  function sync() {
    if (writing) return;
    if (editing) {
      if (!document.querySelector('.route-content [role="dialog"]')) editing = false;
      else return;
    }
    var h = location.hash || "";
    var on = activeTab() === "الطلاب" && (h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0);
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    /* قرار: جدول التطبيق هو الجدول — لو بيرسم صفوف حقيقية منبنيش جدول موازي،
       وبنشيل جدولنا من الـDOM (كان بيبقى جدول مخفي بيتعملّه رندر على الفاضي). */
    var nat = pn.querySelector("table.w-full");
    if (nat && visibleRows(nat) > 0) {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = null;
      if (nat.style.display) nat.style.removeProperty("display");
      var box = nat.closest(".overflow-x-auto") || nat.parentElement;
      if (box && box.style && box.style.display) box.style.removeProperty("display");
      /* حارس الظهور: بنشيل جدولنا بس لما التطبيق بيرسم صفوف ظاهرة فعلاً.
         لو الصفوف اختفت بعدين (راوت/تحميل/فشل) بنرجع جدولنا في نفس اللحظة. */
      armGuard(1500);
      return;
    }
    if (root && root.parentNode === pn) return;
    restore();
    if (!origAdd) {
      var c = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (b) { return /طالب جديد/.test(b.textContent) && !b.closest('[id^="nur-"]'); })[0];
      if (c) origAdd = c;
    }
    injectCSS();
    root = ce("div"); root.id = "nur-students";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    /* حالة تحميل صريحة لحد ما الستور يخلص — مش ليستة فاضية */
    var loadBox = ce("div", "st-loading", "بيتم التحميل…");
    loadBox.style.cssText = "padding:28px 12px;text-align:center;color:#8a7f6a;font-size:13px";
    root.appendChild(loadBox);
    /* مش بنخفي محتوى التطبيق غير لما جدولنا يبقى فيه صفوف ظاهرة فعلًا.
       لو مفيش صفوف (بيانات لسه/فشل)، بنشيل جدولنا ونسيب شاشة التطبيق زي ما هي
       — الصفحة الفاضية أسوأ من التكرار. */
    function settle() {
      if (!root || root.parentNode !== pn) return;
      var shown = root.querySelectorAll("table tbody tr").length;
      if (shown > 0) { if (!hiddenDone) { hideContent(pn, hidden); hiddenDone = true; } }
      else { restore(); }
    }
    /* نرندر على طول — وأي داتا توصل بعدين (hydration) بتعمل re-render */
    var firstN = -1;
    load().then(function () {
      firstN = S.students.length;
      render(); settle();
      [300, 800, 1500, 2500, 4000].forEach(function (ms) {
        setTimeout(function () {
          load().then(function () {
            if (S.students.length !== firstN && root) { firstN = S.students.length; render(); settle(); }
          }).catch(function () { });
        }, ms);
      });
    }).catch(function () { render(); settle(); });
    /* حارس: لو «بيتم التحميل…» لسه ظاهر بعد ٢٫٥ث (قاعدة البيانات بطيئة/اتأخرت) نعيد المحاولة ونرسم،
       بدل ما يفضل عالق. بيتكرر لحد ٣ مرات. */
    (function guard(n) {
      setTimeout(function () {
        if (!root || !root.querySelector(".st-loading")) return;
        load().then(function () { render(); settle(); }, function () { render(); settle(); });
        if (n < 3) guard(n + 1);
      }, 2500);
    })(1);
  }
  /* تفعيل التاب من الشريط مبيغيّرش الهاش، فالموديول ممكن يفضل شايف النود القديم
     ويرجع من غير رسم. الدالة دي بتمسح النود وتعيد البناء على النود الحالي. */
  window.__nurForceSync = window.__nurForceSync || {};
  window.__nurForceSync["nur-students"] = function () {
    try {
      var old = document.getElementById("nur-students");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      root = null;
      sync();
    } catch (e) { try { console.warn("[nur-students] sync error", e && e.message); } catch (_) { } }
  };
  window.__nurStudentsDebug = function () {
    var h = location.hash || "";
    var pn = document.querySelector(".route-content");
    var nat = pn ? pn.querySelector("table.w-full") : null;
    var sels = Array.prototype.slice.call(document.querySelectorAll('button[aria-selected="true"]')).map(function (b) { return (b.textContent || "").trim(); });
    return {
      hash: h, tab: activeTab(), sels: sels,
      hasPn: !!pn, pns: document.querySelectorAll(".route-content").length,
      nat: !!nat, natRows: nat ? nat.querySelectorAll("tbody tr").length : -1,
      natVis: nat ? visibleRows(nat) : -1,
      root: !!root, hiddenN: hidden.length, editing: editing, writing: writing
    };
  };
  function start() {
    var t = null;
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
