/* teachers-screen.js — شاشة «إدارة المعلمين» زي القديم:
   تولبار (بحث + لقطة + مشاركة + معلم جديد) + جدول ٩ أعمدة (660px داخل 358) + dialog «بيانات المعلم». */
(function () {
  "use strict";
  if (window.__nurTeachersScreen) return;
  window.__nurTeachersScreen = true;

  var S = { teachers: [], academies: [], lessons: [], salary: [], q: "", currency: "$" };
  var root = null, hidden = [], writing = false;

  var NS = "http://www.w3.org/2000/svg";
  function ico(kind) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    var paths = {
      camera: ["M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z", "M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
      share: ["M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7", "M16 6l-4-4-4 4", "M12 2v13"],
      plus: ["M5 12h14", "M12 5v14"],
      search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z", "M21 21l-4.3-4.3"],
      ed: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"],
      del: ["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6"],
      wa: ["M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5Z"]
    }[kind] || [];
    paths.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    if (p.length < 3) return String(d);
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return num(Number(p[2])) + " " + months[Number(p[1]) - 1] + " " + num(p[0]);
  }
  var NSTATUS = { active: "نشط", paused: "متوقف مؤقت", inactive: "متوقف", stopped: "متوقف مؤقت", archived: "مؤرشف" };

  function load() {
    return window.__nurDB().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          var rs = q.result || [];
          S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
          S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
          S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
          S.salary = rs.filter(function (r) { return r.table === "salaryRecords"; }).map(function (r) { return r.value; });
          var st = rs.filter(function (r) { return r.table === "settings"; })[0];
          S.currency = (st && st.value && st.value.currency) ? String(st.value.currency) : "$";
          res();
        };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function aName(id) { var a = S.academies.filter(function (x) { return String(x.id) === String(id); })[0]; return a ? a.name : "—"; }
  function lessonsOf(id) { return S.lessons.filter(function (l) { return tid(l) === String(id); }).length; }
  /* «عدد الحصص» زي القديم = الحصص اللي اتعملت فعلًا (حاضر أو غياب بأجر)،
     مش كل حصة متسجلة. نفس تصنيف lessons-pro.js بالظبط. */
  /* «الراتب المستحق» = نفس معادلة القديم (اتأكدت من كود التطبيق القديم):
       سجل مش اتفاق حصص → max(0, rate − deductions)
       سجل اتفاق        → max(0, مجموع استحقاقات الحصص − deductions)
     الاستحقاق بيتكوّن لكل حصة منفذة (حاضر أو غياب بأجر، مش تجريبية، مش ملغية)
     بشرط وجود سجل راتب مطابق: نفس الطالب + نفس الأكاديمية + from_date ≤ التاريخ ≤ to_date.
     لو أكتر من سجل مطابق: الأحدث from_date؛ ولو اتنين بنفس from_date → غامض ومش بيتحسب.
     خصم الأكاديمية مش داخل المعادلة. مفيش سالب. الفترة: كل التاريخ. */
  function d10(v) { return String(v == null ? "" : v).slice(0, 10); }
  /* الملفات الجاية من القديم camelCase والمحلي snake_case — بنقرا الشكلين. */
  function g(o) {
    for (var i = 1; i < arguments.length; i++) {
      var k = arguments[i];
      if (o && o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
    }
    return "";
  }
  function tid(o) { return String(g(o, "teacher_id", "teacherId")); }
  function sid(o) { return String(g(o, "student_id", "studentId")); }
  function aid(o) { return String(g(o, "academy_id", "academyId")); }
  function prate(o) { return Number(g(o, "per_lesson_rate", "perLessonRate", "rate")) || 0; }
  function salaryOf(x) {
    var recs = S.salary.filter(function (r) { return tid(r) === String(x.id); });
    if (!recs.length) return 0;
    var seen = {}, total = 0;
    recs.forEach(function (rec) {
      var ded = Number(g(rec, "deductions")) || 0;
      var agreement = g(rec, "finance_agreement", "financeAgreement");
      if (!(agreement === true || agreement === "true" || agreement === 1 || agreement === "1")) {
        total += Math.max(0, prate(rec) - ded);
        return;
      }
      var sum = 0;
      S.lessons.forEach(function (l) {
        if (tid(l) !== String(x.id)) return;
        if (g(l, "is_trial", "isTrial") === true || g(l, "is_trial", "isTrial") === "true") return;
        if (String(g(l, "status")) === "cancelled") return;
        var a = String(g(l, "attendance") || "none");
        var v = window.__nurAtt ? window.__nurAtt.normalize(a) : a;
        if (v !== "present" && v !== "absent_paid") return;
        if (sid(l) !== sid(rec)) return;
        if (aid(l) !== aid(rec)) return;
        var date = d10(g(l, "date", "lesson_date", "lessonDate"));
        var f = d10(g(rec, "from_date", "fromDate")), t = d10(g(rec, "to_date", "toDate"));
        if (f && date < f) return;
        if (t && date > t) return;
        var key = [g(l, "series_id", "seriesId") || l.id, sid(l), date, tid(l), aid(l)].join("|");
        if (seen[key]) return;
        seen[key] = 1;
        sum += prate(rec);
      });
      total += Math.max(0, sum - ded);
    });
    return total;
  }
  function money(v) { return num(String(Math.round(v))) + " " + S.currency; }
  /* مصدر واحد للحساب: تاب الرواتب بياخد نفس دالة عمود «الراتب المستحق». */
  window.__nurSalaryOf = function (id) { try { return salaryOf({ id: id }); } catch (e) { return 0; } };
  window.__nurSalaryMoney = function (v) { try { return money(v); } catch (e) { return String(v); } };
  window.__nurSalaryReady = function () { return S.teachers.length > 0 || S.salary.length > 0; };
  function lessonsDone(id) {
    var n = 0;
    for (var i = 0; i < S.lessons.length; i++) {
      var l = S.lessons[i];
      if (tid(l) !== String(id)) continue;
      if (String(l.status || "") === "cancelled") continue;
      var a = String(l.attendance || "none");
      var v = window.__nurAtt ? window.__nurAtt.normalize(a) : a;
      if (v === "present" || v === "absent_paid") n++;
    }
    return n;
  }

  var CSS = [
    ".nur-tt-on:has(#nur-teachers)>*:not(#nur-teachers):not(.nur-tabs-sticky){display:none!important}",
    "#nur-teachers{direction:rtl;margin-top:8px}",
    "#nur-teachers .tt-card{background:#fffdf8;border:1px solid #e9e0c9;border-radius:16px;padding:14px 0}",
    "#nur-teachers .tt-search{position:relative;width:100%;margin:0 14px 14px;width:calc(100% - 28px)}",
    "#nur-teachers .tt-search input{width:100%;height:46px;border:1px solid #e6dcc4;border-radius:12px;padding:0 40px 0 14px;font-size:13.5px;font-family:inherit;background:#fff;color:#5c5341}",
    "#nur-teachers .tt-search svg{position:absolute;top:50%;transform:translateY(-50%);right:14px;width:17px;height:17px;color:#a89a7c}",
    "#nur-teachers .tt-hd{display:flex;flex-direction:column;align-items:stretch;gap:6px;margin:0 14px 6px}",
    "#nur-teachers .tt-ttl{font-size:17px;font-weight:800;color:#3d3527;padding-top:6px}",
    "#nur-teachers .tt-actions{display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;gap:8px}",
    "#nur-teachers .tt-btn{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 8px;border-radius:11px;border:1px solid #e6dcc4;background:#fff;color:#6b5f47;font-size:12.5px;font-weight:600;font-family:inherit;cursor:pointer;min-width:0;flex:1 1 0;justify-content:center;white-space:nowrap}",
    "#nur-teachers .tt-btn svg{width:17px;height:17px}",
    "#nur-teachers .tt-add{background:linear-gradient(135deg,#c9a227,#b08d1d);border:1px solid #a8841a;color:#fffdf7}",
    "#nur-teachers .tt-scroll{overflow-x:auto;margin-top:12px}",
    "#nur-teachers table{display:table!important;width:auto!important;min-width:820px!important;table-layout:auto!important;border-collapse:collapse;font-size:12.5px}",
    "#nur-teachers thead{display:table-header-group!important}","#nur-teachers tbody{display:table-row-group!important}","#nur-teachers tr{display:table-row!important}","#nur-teachers th,#nur-teachers td{display:table-cell!important}","#nur-teachers colgroup{display:table-column-group!important}","#nur-teachers col{display:table-column!important}",
    "#nur-teachers th{background:#f7f1e3;color:#6b6152;font-weight:500;font-size:14px;line-height:1.3;padding:0 8px!important;height:46px!important;text-align:right!important;white-space:nowrap!important;border-bottom:1px solid #e9e0c9!important}",
    "#nur-teachers td{padding:0 8px!important;height:46px!important;border-bottom:1px solid #f0e8d4!important;color:#3d3527;white-space:nowrap!important;text-align:right!important}","#nur-teachers th,#nur-teachers td{border-right:1px solid rgb(239,230,210)!important}","#nur-teachers th:last-child,#nur-teachers td:last-child{border-right:0!important}","#nur-teachers .tt-acts{height:46px;display:flex;align-items:center;gap:10px}","#nur-teachers .tt-nm{height:46px;display:inline-flex;align-items:center;gap:8px}","#nur-teachers .tt-st{display:inline-block;padding:2px 8px;border-radius:999px;background:#f4efe2;color:#6b5f47;font-size:11.5px;font-weight:700;white-space:nowrap}",
    "#nur-teachers .tt-cnt{display:inline-flex;align-items:center;justify-content:center;color:#c9a13c}","#nur-teachers .tt-cnt svg{width:17px;height:17px}",
    "#nur-teachers .tt-nm{display:inline-flex;align-items:center;gap:8px}","#nur-teachers .tt-av{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fffdf7;font-size:12px;font-weight:700;flex:0 0 auto}","#nur-teachers .tt-nmtx{color:#a8841a;font-weight:700}","#nur-teachers td::before,#nur-teachers th::before{content:none!important;display:none!important}","#nur-teachers.nur-mtable-on table,#nur-teachers table.nur-mtable{display:table!important}","#nur-teachers td{display:table-cell!important}","#nur-teachers tr{display:table-row!important}","#nur-teachers tbody td{display:table-cell!important}",
    "#nur-teachers .tt-empty{padding:16px 14px;text-align:left;color:#8a7f6a;font-size:12.5px}",
    "#nur-teachers table{margin:0!important}",
    "#nur-teachers .tt-empty-row td{padding:14px 12px!important;text-align:center!important;color:#8a7f6a!important;font-size:12.5px}",
    "#nur-teachers .tt-sal{font-weight:800;color:#3d3527}",
    "#nur-teachers .tt-acts{display:flex;gap:10px}",
    "#nur-teachers .tt-acts button{background:none;border:0;padding:0;cursor:pointer;color:#c9a13c}",
    "#nur-teachers .tt-acts .tt-del{color:#d9534f}",
    "#nur-teachers .tt-acts svg{width:16px;height:16px}",
    ".ntf-ov{position:fixed;inset:0;background:rgba(30,26,18,.45);z-index:9500;display:flex;align-items:flex-end;justify-content:center}",
    ".ntf{position:relative;background:#fffdf8;width:100%;max-width:390px;max-height:calc(100vh - 100px);overflow:auto;border-radius:20px 20px 0 0;padding:16px;direction:rtl;font-family:inherit}",
    ".ntf h3{margin:0 0 12px;font-size:17px;font-weight:800;color:#3d3527;text-align:right;padding-left:34px}",
    ".ntf .x{position:absolute;top:12px;left:12px;width:30px;height:30px;border-radius:50%;border:1px solid #e6dcc4;background:#fff;color:#6b5f47;font-size:16px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}",
    ".ntf label{display:block;margin:12px 0 6px;font-size:13px;font-weight:700;color:#5c5341;text-align:right}",
    ".ntf input[type=text],.ntf input[type=tel],.ntf input[type=date],.ntf select,.ntf textarea{width:100%;border:1px solid #e6dcc4;border-radius:12px;padding:11px 12px;font-size:13.5px;font-family:inherit;background:#fff;color:#3d3527}",
    ".ntf input[type=file]{width:100%;font-size:12.5px;font-family:inherit;color:#6b5f47;background:#fff;border:1px solid #e6dcc4;border-radius:12px;padding:10px}",
    ".ntf .av-box{border:1px solid #efe6d2;border-radius:14px;padding:10px}",
    ".ntf .photo-btn{height:40px;border:1px solid #e6dcc4;border-radius:12px;background:#fff;color:#6b5f47;font:inherit;font-size:13px;width:100%;cursor:pointer}",
    ".ntf .photo-in{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}",
    ".ntf .photo-prev{display:none;width:64px;height:64px;border-radius:12px;object-fit:cover;margin-top:8px}",
    ".ntf .photo-prev.on{display:block}",
    ".nur-avt{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:2px solid #e2d7bd;overflow:hidden;flex:0 0 auto;font-size:12px;font-weight:700;line-height:1;box-sizing:border-box}",
    ".nur-avt img{width:100%;height:100%;object-fit:cover;display:block}",
    ".ntf .av-lbl{font-size:12.5px;font-weight:700;color:#6b5f47;margin:8px 0 6px;text-align:right}",
    ".ntf .av-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;justify-items:center}",
    ".ntf .av{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;overflow:hidden;border-radius:10px!important;border:0!important;display:block!important;cursor:pointer;padding:0!important;background:none!important;box-sizing:border-box}",
    ".ntf .av.on{box-shadow:0 0 0 2px #3d3527!important}",
    ".ntf .sw-box{border:1px solid #efe6d2;border-radius:14px;padding:10px}",
    ".ntf .sw-grid{display:grid;grid-template-columns:repeat(11,1fr);gap:6px;justify-items:center}",
    ".ntf button.ntf-sw{width:24px!important;height:24px!important;min-width:24px!important;max-width:24px!important;min-height:24px!important;max-height:24px!important;border-radius:50%!important;border:2px solid transparent!important;cursor:pointer;padding:0!important;display:block!important;box-shadow:none!important;background-clip:padding-box}",
    ".ntf button.ntf-sw.on{border-color:#3d3527!important;box-shadow:0 0 0 2px #fff inset!important}",
    ".ntf .row{display:flex;gap:10px;margin-top:18px}",
    ".ntf .row button{flex:1;height:46px;border-radius:12px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;border:1px solid #e6dcc4;background:#fff;color:#6b5f47}",
    ".ntf .row .save{background:linear-gradient(135deg,#c9a227,#b08d1d);border-color:#a8841a;color:#fffdf7}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-tt-css")) return;
    var s = document.createElement("style"); s.id = "nur-tt-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function activeTab() {
    var tabs = document.querySelectorAll('[role="tab"], .tab, button');
    for (var i = 0; i < tabs.length; i++) {
      var el = tabs[i];
      if (!el.offsetParent) continue;
      var t = (el.textContent || "").trim();
      if (t !== "المعلمون") continue;
      var on = el.getAttribute("aria-selected") === "true" ||
        /(^|\s)(active|selected|is-active|bg-primary|bg-\[)/.test(el.className || "") ||
        el.getAttribute("data-state") === "active";
      if (on) return t;
    }
    return "";
  }

  function hideContent(pn) {
    hidden = [];
    for (var i = 0; i < pn.children.length; i++) {
      var ch = pn.children[i];
      if (ch.id === "nur-teachers") continue;
      if (ch.classList && ch.classList.contains("nur-tabs-sticky")) continue;
      hidden.push([ch, ch.style.display]);
      ch.style.display = "none";
    }
  }
  function restore() {
    hidden.forEach(function (p) { if (p[0]) p[0].style.display = p[1] || ""; });
    hidden = [];
    var pn0 = document.querySelector(".route-content");
    if (pn0 && pn0.classList) pn0.classList.remove("nur-tt-on");
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  function render() {
    if (!root) return;
    writing = true; root.innerHTML = "";
    var card = ce("div", "tt-card");

    var search = ce("div", "tt-search");
    var inp = ce("input"); inp.type = "search"; inp.placeholder = "بحث...";
    inp.value = S.q;
    inp.oninput = function () { S.q = inp.value; render(); setTimeout(function () { var i2 = root.querySelector(".tt-search input"); if (i2) { i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); } }, 0); };
    search.appendChild(inp); search.appendChild(ico("search"));
    card.appendChild(search);

    var hd = ce("div", "tt-hd");
    hd.appendChild(ce("div", "tt-ttl", "إدارة المعلمين"));
    var acts = ce("div", "tt-actions");
    var shot = ce("button", "tt-btn"); shot.type = "button"; shot.appendChild(ico("camera")); shot.appendChild(document.createTextNode("لقطة شاشة"));
    var share = ce("button", "tt-btn"); share.type = "button"; share.appendChild(ico("share")); share.appendChild(document.createTextNode("مشاركة اللقطة"));
    var add = ce("button", "tt-btn tt-add"); add.type = "button"; add.appendChild(ico("plus")); add.appendChild(document.createTextNode("معلم جديد"));
    add.setAttribute("aria-label", "معلم جديد");
    add.onclick = function () { openForm(null); };
    acts.appendChild(shot); acts.appendChild(share); acts.appendChild(add);
    hd.appendChild(acts);
    card.appendChild(hd);

    var list = S.teachers.filter(function (t) {
      var q = S.q.trim();
      if (!q) return true;
      return (t.name || "").indexOf(q) >= 0 || String(t.phone || "").indexOf(q) >= 0;
    });

    var COLS = ["الاسم", "الهاتف", "الأكاديمية", "خصم الأكاديمية", "الانضمام", "الحالة", "عدد الحصص", "الراتب المستحق", "تواصل", "الإجراءات"];
    var sc = ce("div", "tt-scroll");
    var t = ce("table");
    var thead = ce("thead"), hr = ce("tr");
    COLS.forEach(function (c) { hr.appendChild(ce("th", null, c)); });
    thead.appendChild(hr); t.appendChild(thead);
    var tb = ce("tbody");
    list.forEach(function (x) {
      var tr = ce("tr");
      var nmTd = ce("td");
      var nmWrap = ce("div", "tt-nm");
      nmWrap.appendChild(avt(x, 26));
      var nmTx = ce("span", "tt-nmtx", x.name || "بدون اسم");
      if (x.color) nmTx.style.color = x.color;
      nmWrap.appendChild(nmTx);
      nmTd.appendChild(nmWrap); tr.appendChild(nmTd);
      tr.appendChild(ce("td", null, x.phone ? num(String(x.phone)) : "—"));
      var adisc = g(x, "academy_discount", "academyDiscount");
      tr.appendChild(ce("td", null, aName(aid(x))));
      tr.appendChild(ce("td", null, adisc !== "" ? num(String(adisc)) + "٪" : "—"));
      tr.appendChild(ce("td", null, fmtDate(g(x, "join_date", "joinDate", "created_at", "createdAt"))));
      var stTd = ce("td");
      stTd.appendChild(ce("span", "tt-st", NSTATUS[x.status] || "نشط"));
      tr.appendChild(stTd);
      tr.appendChild(ce("td", null, num(lessonsDone(x.id))));
      var sal = salaryOf(x);
      tr.appendChild(ce("td", "tt-sal", sal == null ? "—" : money(sal)));
      var ct = ce("td");
      var wa = ce("button", "tt-cnt"); wa.type = "button"; wa.setAttribute("aria-label", "تواصل");
      wa.appendChild(ico("wa")); ct.appendChild(wa); tr.appendChild(ct);
      var td = ce("td");
      var box = ce("div", "tt-acts");
      var ed = ce("button", "tt-ed"); ed.type = "button"; ed.setAttribute("aria-label", "تعديل"); ed.appendChild(ico("ed"));
      ed.onclick = function () { openForm(x); };
      var dl = ce("button", "tt-del"); dl.type = "button"; dl.setAttribute("aria-label", "حذف"); dl.appendChild(ico("del"));
      dl.onclick = function () {
        window.__nurAsk({ title: "حذف معلم", body: "حذف المعلم «" + (x.name || "") + "»؟", okText: "حذف", danger: true }).then(function (yes) {
          if (!yes) return;
          window.__nurDB().then(function (d) {
            var tx = d.transaction("rows", "readwrite");
            tx.objectStore("rows").delete("teachers:" + x.id);
            tx.oncomplete = function () { load().then(render); };
          });
        });
      };
      box.appendChild(ed); box.appendChild(dl); td.appendChild(box); tr.appendChild(td);
      tb.appendChild(tr);
    });
    /* الحالة الفاضية: صف واحد جوه الجسم بدل بلوك منفصل، عشان الجدول
       مايفضلش جسم مفتوح بفراغ طويل تحت الهيدر. */
    if (!list.length) {
      var er = ce("tr", "tt-empty-row"), etd = ce("td");
      etd.colSpan = COLS.length;
      etd.textContent = "لا توجد بيانات بعد";
      er.appendChild(etd); tb.appendChild(er);
    }
    t.appendChild(tb); sc.appendChild(t); card.appendChild(sc);
    root.appendChild(card);
    writing = false;
  }

  var SWATCHES = ["#c9a227","#b8860b","#d4af37","#e2b714","#f0c419","#a67c00","#8b5e00","#6b4f1d","#7f6a3c","#c2a878","#d9c7a3","#efe0bb",
    "#0f766e","#14b8a6","#2dd4bf","#0e7490","#06b6d4","#22d3ee",
    "#1d4ed8","#2563eb","#3b82f6","#60a5fa","#1e40af","#312e81",
    "#4c1d95","#6d28d9","#7c3aed","#a78bfa","#8b5cf6","#c084fc",
    "#9d174d","#be185d","#db2777","#ec4899","#f472b6","#f9a8d4",
    "#991b1b","#b91c1c","#dc2626","#ef4444","#f87171","#fca5a5",
    "#9a3412","#c2410c","#ea580c","#f97316","#fb923c","#fdba74",
    "#166534","#15803d","#16a34a","#22c55e","#4ade80","#86efac",
    "#365314","#4d7c0f","#65a30d","#84cc16","#a3e635","#bef264",
    "#334155","#475569","#64748b","#94a3b8",
    "#1f2937","#111827",
    "#78350f","#92400e","#a16207","#ca8a04","#eab308","#facc15"];
  var AV_BASE = "./assets/avatars/";
  function avFiles(prefix, n) { var a = []; for (var i = 1; i <= n; i++) a.push(AV_BASE + prefix + "-" + i + ".jpg"); return a; }
  var AV_GROUPS = [
    ["أولاد (٥–١٠ سنوات)", avFiles("av-kids-b", 5)],
    ["بنات (٥–١٠ سنوات)", avFiles("av-kids-g", 5)],
    ["أولاد (١٠–١٥ سنة)", avFiles("av-teen-b", 5)],
    ["بنات (١٠–١٥ سنة)", avFiles("av-teen-g", 5)],
    ["شباب (١٥–٢٥ سنة)", avFiles("av-youth-b", 5)],
    ["شابات (١٥–٢٥ سنة)", avFiles("av-youth-w", 5)],
    ["رجال (٢٥–٥٠ سنة)", avFiles("av-men", 5)],
    ["نساء (٢٥–٥٠ سنة)", avFiles("av-women", 5)],
    ["معلمون ومعلمات", avFiles("av-teachers", 10)],
    ["أكاديميات", avFiles("av-academies", 6)]
  ];

  /* دائرة الاسم زي القديم: صورة الطالب/المعلم، وإلا الصورة الرمزية، وإلا أول حرف على لون الشخص. */
  function avt(rec, size) {
    var s = size || 26;
    var sp = ce("span", "nur-avt");
    sp.style.width = s + "px"; sp.style.height = s + "px";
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

  function openForm(rec) {
    /* لو فيه نسخة قديمة مخفية (٠×٠) من الشيت، نشيلها ونفتح واحدة سليمة —
       الشرط القديم كان بيرجع بصمت لما يلاقي نسخة مخفية، فالشيت ماكانش بيفتح أصلاً */
    /* شيت واحد بس: نشيل أي نسخة سابقة (ظاهرة أو مخفية ٠×٠) قبل ما نفتح الجديد.
       النسخ المكررة هي اللي كانت بتخلي القياس يلاقي زرار حفظ ٠×٠. */
    var prevs = document.querySelectorAll(".ntf-ov");
    for (var pi = 0; pi < prevs.length; pi++) {
      if (prevs[pi].parentNode) prevs[pi].parentNode.removeChild(prevs[pi]);
    }
    css();
    var ov = ce("div", "ntf-ov");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "بيانات المعلم");
    var f = ce("div", "ntf");
    f.appendChild(ce("h3", null, "بيانات المعلم"));
    var xb = ce("button", "x", "×"); xb.type = "button"; xb.setAttribute("aria-label", "إغلاق"); f.appendChild(xb);
    var state = { avatar: (rec && rec.avatar) || "", color: (rec && rec.color) || "" };

    f.appendChild(ce("label", null, "صورة المعلم"));
    var photoBtn = ce("button", "photo-btn", "اختيار صورة"); photoBtn.type = "button";
    var photo = ce("input"); photo.type = "file"; photo.accept = "image/*"; photo.className = "photo-in";
    var photoPrev = ce("img"); photoPrev.className = "photo-prev";
    var photoData = (rec && rec.photo) || "";
    if (photoData) { photoPrev.src = photoData; photoPrev.classList.add("on"); }
    photoBtn.onclick = function () { photo.click(); };
    photo.onchange = function () {
      var fl = photo.files && photo.files[0];
      if (!fl) return;
      var r = new FileReader();
      r.onload = function () { photoData = String(r.result || ""); photoPrev.src = photoData; photoPrev.classList.add("on"); };
      r.readAsDataURL(fl);
    };
    f.appendChild(photoBtn); f.appendChild(photo); f.appendChild(photoPrev);

    f.appendChild(ce("label", null, "الصورة الرمزية للمعلم"));
    var box = ce("div", "av-box");
    AV_GROUPS.forEach(function (g, gi) {
      box.appendChild(ce("div", "av-lbl", g[0]));
      var grid = ce("div", "av-grid");
      for (var i = 0; i < g[1].length; i++) {
        var a = ce("button", "av"); a.type = "button";
        var im = ce("img"); im.src = g[1][i]; im.alt = g[0]; im.loading = "lazy";
        im.style.width = "44px"; im.style.height = "44px"; im.style.objectFit = "cover"; im.style.borderRadius = "10px"; im.style.display = "block";
        a.appendChild(im);
        a.setAttribute("data-v", gi + "-" + i);
        a.setAttribute("aria-label", g[0]);
        a.onclick = (function (v, el) {
          return function (e) {
            e.preventDefault();
            state.avatar = v;
            box.querySelectorAll(".av").forEach(function (x) { x.classList.remove("on"); });
            el.classList.add("on");
          };
        })(gi + "-" + i, a);
        if (state.avatar === gi + "-" + i) a.classList.add("on");
        grid.appendChild(a);
      }
      box.appendChild(grid);
    });
    f.appendChild(box);

    f.appendChild(ce("label", null, "لون المعلم"));
    var swb = ce("div", "sw-box");
    var sw = ce("div", "sw-grid");
    SWATCHES.forEach(function (c) {
      var b = ce("button", "ntf-sw"); b.type = "button"; b.style.background = c; b.setAttribute("data-c", c);
      b.setAttribute("aria-label", "لون");
      b.onclick = function (e) {
        e.preventDefault();
        state.color = c;
        sw.querySelectorAll(".ntf-sw").forEach(function (x) { x.classList.remove("on"); });
        e.currentTarget.classList.add("on");
      };
      if (state.color === c) b.classList.add("on");
      sw.appendChild(b);
    });
    swb.appendChild(sw); f.appendChild(swb);

    function field(lbl, id, type, val) {
      f.appendChild(ce("label", null, lbl));
      var i = ce("input"); i.id = id; i.type = type || "text"; if (val != null) i.value = val;
      f.appendChild(i); return i;
    }
    var name = field("الاسم", "ntf-name", "text", (rec && rec.name) || "");
    var phone = field("الهاتف", "ntf-phone", "tel", (rec && rec.phone) || "");
    f.appendChild(ce("label", null, "الأكاديمية"));
    var ac = ce("select"); ac.id = "ntf-ac";
    var o0 = ce("option", null, "اختر..."); o0.value = ""; ac.appendChild(o0);
    S.academies.forEach(function (a) { var o = ce("option", null, a.name || ""); o.value = a.id; ac.appendChild(o); });
    if (rec && rec.academy_id) ac.value = rec.academy_id;
    else {
      /* معلم جديد: مربوط افتراضيًا بالأكاديمية الحالية (وإلا قايمة المعلم في فورم الحصة تفضل فاضية) */
      var curA = "";
      try { curA = localStorage.getItem("nur.currentAcademy") || ""; } catch (e) { }
      if (!curA && S.academies.length === 1) curA = S.academies[0].id;
      if (curA) ac.value = curA;
    }
    f.appendChild(ac);
    var join = field("تاريخ الانضمام", "ntf-join", "date", (rec && (rec.join_date || "")) || "");
    f.appendChild(ce("label", null, "الحالة"));
    var st = ce("select"); st.id = "ntf-status";
    [["active", "نشط"], ["paused", "متوقف مؤقت"]].forEach(function (p) { var o = ce("option", null, p[1]); o.value = p[0]; st.appendChild(o); });
    st.value = (rec && rec.status) || "active";
    f.appendChild(st);
    f.appendChild(ce("label", null, "ملاحظات"));
    var notes = ce("textarea"); notes.id = "ntf-notes"; notes.rows = 3; notes.value = (rec && rec.notes) || "";
    f.appendChild(notes);

    var row = ce("div", "row");
    var cancel = ce("button", "cancel", "إلغاء");
    var ok = ce("button", "save", "حفظ");
    row.appendChild(cancel); row.appendChild(ok); f.appendChild(row);
    ov.appendChild(f); document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    cancel.onclick = close;
    xb.onclick = close;
    ov.onclick = function (e) { if (e.target === ov) close(); };
    ok.onclick = function () {
      var nm = (name.value || "").trim();
      if (!nm) { name.style.borderColor = "#d9534f"; name.focus(); return; }
      var v = {
        id: (rec && rec.id) || ("teacher-" + Date.now()),
        name: nm, phone: (phone.value || "").trim(),
        academy_id: ac.value || "", join_date: join.value || "",
        status: st.value || "active", notes: (notes.value || "").trim(),
        avatar: state.avatar, color: state.color, photo: photoData,
        salary: (rec && rec.salary) != null ? rec.salary : null,
        created_at: (rec && rec.created_at) || new Date().toISOString()
      };
      window.__nurDB().then(function (d) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({ key: "teachers:" + v.id, table: "teachers", value: v });
        tx.oncomplete = function () { close(); load().then(render); };
      });
    };
  }

  /* التطبيق عنده جدول معلمين فيه صفوف حقيقية؟ (جدولنا مستثنى) */
  function appTeachersTable() {
    var ts = document.querySelectorAll(".route-content table:not(#nur-teachers table)");
    for (var i = 0; i < ts.length; i++) {
      var trs = ts[i].querySelectorAll("tbody tr");
      for (var j = 0; j < trs.length; j++) {
        if ((trs[j].textContent || "").trim().length > 3) return true;
      }
    }
    return false;
  }

  var lastOn = false;
  var offTimer = null;
  function sync() {
    if (writing) return;
    var h = location.hash || "";
    var routeOk = h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0;
    var cur = activeTab();           /* "" لو الحالة مش مقروءة لحظيًا — منقلبش الواجهة */
    var pn = document.querySelector(".route-content");
    if (!routeOk || !pn) { lastOn = false; if (root || hidden.length) restore(); return; }
    if (!cur) {
      /* مش مقروءة لحظيًا: نستنى لحظة، وبعدين نتأكد إن تاب المعلمين فعلاً مختار
         وإلا نرجّع اللوحات — من غير كده التاب الجديد بيفضل مخفي = صفحة بيضا */
      if (!lastOn) return;
      clearTimeout(offTimer);
      offTimer = setTimeout(function () {
        if (activeTab() !== "المعلمون") { lastOn = false; restore(); }
      }, 350);
      return;
    }
    else lastOn = (cur === "المعلمون");
    if (!lastOn) { if (root || hidden.length) restore(); return; }
    /* التطبيق بيرسم جدول المعلمين بنفسه في ~٧٤ms. قبل كده كنا بنخفي لوحته
       ونبني جدولنا، فبين الاتنين كان التاب بيبقى فاضي ~٩٠٠ms (شكوى محمود).
       التطبيق هو المصدر: لو عنده صفوف حقيقية، موديولنا يقف برّه بالكامل. */
    if (appTeachersTable()) { lastOn = false; if (root || hidden.length) restore(); return; }
    css();
    if (pn.classList) pn.classList.add("nur-tt-on");
    if (root && root.parentNode === pn) return;
    if (!root) {
      hideContent(pn);
      root = ce("div"); root.id = "nur-teachers";
      pn.appendChild(root);
      load().then(render).catch(function () { render(); });
      return;
    }
    hideContent(pn);
    pn.appendChild(root);
  }

  function boot() {
    var t = null;
    new MutationObserver(function () { if (writing) return; clearTimeout(t); t = setTimeout(sync, 200); }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { setTimeout(sync, 250); });
    setInterval(sync, 1500);
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
