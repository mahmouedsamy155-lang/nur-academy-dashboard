/* students-status-col.js — عمود «الحالة» في جدول الطلاب على الديسكتوب
   جدول التطبيق ١٣ عمود ومفيهوش حالة الطالب، فبنضيف خلية هيدر وخلايا صفوف
   بقيمة الحالة من نفس بيانات الطالب (بالهاتف/الاسم). بيتنفذ على الديسكتوب بس،
   والجدول المدمج على الموبايل عنده العمود أصلًا. */
(function () {
  "use strict";
  if (window.__nurStudStatusCol) return;
  window.__nurStudStatusCol = true;

  var CSS = [
    "#nur-students th.nur-st-th{white-space:nowrap!important}",
    "#nur-students td.nur-st-td{white-space:nowrap!important}",
    ".nur-st-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap}",
    ".nur-st-on{background:#e7f6e9;color:#1d6b2c}",
    ".nur-st-off{background:#fdf0e3;color:#8a5514}",
    ".nur-st-end{background:#eee;color:#555}"
  ].join("");

  function css() {
    if (document.getElementById("nur-st-col-css")) return;
    var s = document.createElement("style");
    s.id = "nur-st-col-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function g(o) { for (var i = 1; i < arguments.length; i++) { var v = o && o[arguments[i]]; if (v !== undefined && v !== null && v !== "") return v; } return ""; }
  function digits(v) { return String(v == null ? "" : v).replace(/[^\d]/g, ""); }
  function norm(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim(); }

  var MAP = { byPhone: {}, byName: {} };

  function loadStudents(cb) {
    try {
      window.__nurDB().then(function (d) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          MAP = { byPhone: {}, byName: {} };
          (q.result || []).forEach(function (r) {
            if (!r || r.table !== "students" || !r.value) return;
            var s = r.value;
            var st = String(g(s, "status", "state") || "").trim();
            var ph = digits(g(s, "phone", "student_phone", "mobile"));
            var nm = norm(g(s, "name", "full_name", "student_name"));
            if (ph) MAP.byPhone[ph] = st;
            if (nm) MAP.byName[nm] = st;
          });
          cb();
        };
        q.onerror = function () { cb(); };
      }).catch(function () { cb(); });
    } catch (e) { cb(); }
  }

  function badge(status) {
    var v = String(status || "").trim();
    var span = document.createElement("span");
    span.className = "nur-st-badge";
    if (!v) { span.textContent = "—"; span.className = "nur-st-badge"; return span; }
    if (v === "active" || v === "نشط") { span.classList.add("nur-st-on"); span.textContent = "نشط"; return span; }
    if (v === "stopped" || v.indexOf("متوقف") === 0) { span.classList.add("nur-st-off"); span.textContent = "متوقف مؤقتًا"; return span; }
    if (v === "ended" || v.indexOf("منتهي") === 0) { span.classList.add("nur-st-end"); span.textContent = "منتهي"; return span; }
    span.classList.add("nur-st-on"); span.textContent = v; return span;
  }

  function statusOfRow(tr) {
    var cells = tr.children;
    if (cells.length < 2) return "";
    var ph = digits(cells[1].textContent);
    if (ph && MAP.byPhone[ph] !== undefined) return MAP.byPhone[ph];
    var nm = norm(cells[0].textContent);
    if (nm && MAP.byName[nm] !== undefined) return MAP.byName[nm];
    return "";
  }

  function run() {
    if (window.innerWidth < 768) return;
    var sc = document.querySelector(".st-scroll");
    if (!sc) return;
    var t = sc.querySelector("table");
    if (!t) return;
    css();

    var headRow = t.querySelector("thead tr");
    if (!headRow) return;
    var heads = headRow.children;
    /* لو fixHeaderGap سبقنا وحطّ هيدر «الحالة» بنكمّله بدل ما نكرّره */
    var gapTh = headRow.querySelector("[data-nur-gap]");
    if (gapTh && !gapTh.classList.contains("nur-st-th")) {
      gapTh.classList.add("nur-st-th");
      gapTh.textContent = "الحالة";
    }
    /* بنشتغل على الجدول الأصلي بس: ١٣ عمود وآخر واحد إجراءات */
    if (heads.length !== 13 && !gapTh) return;
    var lastHead = heads[heads.length - 1];
    if (!/الإجراءات|تعديل|إجراء/.test((lastHead.textContent || "").trim()) && heads.length === 13 && !headRow.querySelector(".nur-st-th")) {
      /* لو الهيدر مش إجراءات، منضيفش عشان منكسرش جدول تاني */
      if (!/الإجراءات/.test((lastHead.textContent || "").trim())) return;
    }
    if (!headRow.querySelector(".nur-st-th")) {
      var th = document.createElement("th");
      th.className = "nur-st-th";
      th.setAttribute("data-nur-gap", "1");
      th.textContent = "الحالة";
      headRow.insertBefore(th, lastHead);
    }

    var rows = t.querySelectorAll("tbody tr");
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      if (tr.children.length !== 14) {
        if (tr.children.length !== 13) continue; /* صف مجموعة أو غيره */
        var last = tr.children[tr.children.length - 1];
        var td = document.createElement("td");
        td.className = "nur-st-td";
        td.appendChild(badge(statusOfRow(tr)));
        tr.insertBefore(td, last);
      }
    }
  }

  var loaded = false;
  function boot() {
    loadStudents(function () {
      loaded = true;
      try { run(); } catch (e) { }
    });
    var tickRun = function () { try { if (!loaded) return; run(); } catch (e) { } };
    var tickLoad = function () { loadStudents(function () { try { run(); } catch (e) { } }); };
    if (window.__nurTick) {
      window.__nurTick(tickRun, 1200, ["#/noor", "#/academies"]);
      window.__nurTick(tickLoad, 15000, ["#/noor", "#/academies"]);
    } else { setInterval(tickRun, 1200); setInterval(tickLoad, 15000); }
    window.addEventListener("resize", function () { setTimeout(function () { try { run(); } catch (e) { } }, 200); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
