/* ============================================================
   students-table.js — جدول طلاب الأكاديميات (أكاديميات › الطلاب)
   القديم: نفس جدول الطلاب ١٣ عمودًا (بدون عمود «الحالة») + طالب جديد.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurStudentsTable) return;
  window.__nurStudentsTable = true;

  var S = { students: [], teachers: [], academies: [], lessons: [] };
  var root = null, hidden = [], writing = false, origAdd = null, editing = false;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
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
  function lessonCount(id) { return S.lessons.filter(function (l) { return l.student_id === id && (l.status === "done" || l.status === "completed"); }).length; }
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
    td.textContent = (s && s.name) || "—";
    return td;
  }

  var CSS = [
    "#nur-students{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-students .st-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin:0 0 10px}",
    "#nur-students .st-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12.5px;padding:9px 12px;min-height:40px;cursor:pointer}",
    "#nur-students .st-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-students .st-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-students .st-scroll{overflow-x:auto;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}","#nur-students .st-scroll::-webkit-scrollbar{height:8px}","#nur-students .st-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}","#nur-students .st-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    "#nur-students table{display:table!important;width:100%;border-collapse:collapse;font-size:12px;min-width:1080px}",
    "#nur-students thead{display:table-header-group!important}","#nur-students tbody{display:table-row-group!important}","#nur-students tr{display:table-row!important}","#nur-students th,#nur-students td{display:table-cell!important}",
    "#nur-students th{background:#fdfbf5;color:#7a7059;font-weight:600;text-align:right;padding:9px 8px;white-space:nowrap;border-bottom:1px solid #eee3ca}",
    "#nur-students td{padding:9px 8px;border-bottom:1px solid #f1e9d8;white-space:nowrap}",
    "#nur-students tr:last-child td{border-bottom:0}",
    "#nur-students th::before,#nur-students td::before{content:none!important;display:none!important}","#nur-students .st-name{font-weight:700;color:#2b2419}","#nur-students .st-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}",
    "#nur-students .st-hint{margin:6px 0 0;font-size:11.5px;color:#7a7059}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-students-css")) return;
    var st = ce("style"); st.id = "nur-students-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";
    var bar = ce("div", "st-bar");
    var ttl = ce("div");
    ttl.style.cssText = "font-size:13.5px;font-weight:700";
    ttl.textContent = "طلاب الأكاديميات (" + num(S.students.length) + ")";
    bar.appendChild(ttl);
    var add = ce("button", "st-btn pri", "طالب جديد");
    add.onclick = function () {
      if (origAdd && origAdd.isConnected && window.__nurOrigClick) window.__nurOrigClick(origAdd);
      else if (origAdd && origAdd.isConnected) origAdd.click();
      else location.hash = "#/students";
    };
    bar.appendChild(add);
    root.appendChild(bar);

    var card = ce("div", "st-card");
    var isEmpty = !S.students.length;
    var sc = ce("div", "st-scroll");
    var tb = ce("table");
    var thead = ce("thead"), tr = ce("tr");
    ["اسم الطالب", "رقم هاتف الطالب", "اسم الوالد", "هاتف الوالد", "اسم الوالدة", "هاتف الوالدة", "الأكاديمية", "المعلم", "الجنسية", "عدد الحصص", "المحفوظ", "تاريخ البداية", "الإجراءات"].forEach(function (h) { tr.appendChild(ce("th", null, h)); });
    thead.appendChild(tr); tb.appendChild(thead);
    var tbody = ce("tbody");
    if (isEmpty) {
      /* القديم: الأعمدة الثلاثة عشر تفضل ظاهرة والجدول فاضي */
    } else {
      S.students.forEach(function (s) {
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
        r.appendChild(ce("td", null, num(lessonCount(s.id))));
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
    card.appendChild(sc);
    if (isEmpty) card.appendChild(ce("div", "st-empty", "لا يوجد طلاب بعد. ابدأ بـ «طالب جديد»."));
    root.appendChild(card);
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
  function restore() {
    hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = h.disp; });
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
    if (root && root.parentNode === pn) return;
    restore();
    if (!origAdd) {
      var c = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (b) { return /طالب جديد/.test(b.textContent) && !b.closest('[id^="nur-"]'); })[0];
      if (c) origAdd = c;
    }
    injectCSS();
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      hidden.push({ el: ch, disp: ch.style.display });
      ch.style.display = "none";
    });
    root = ce("div"); root.id = "nur-students";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () {});
  }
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
