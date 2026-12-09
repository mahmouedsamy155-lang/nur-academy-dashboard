/* students-compact.js — نسخة موبايل مدمجة لجدول الطلاب (زي جدول الاشتراكات المدمج):
   ٤ أعمدة على السطح (الطالب · الهاتف · ولي الأمر · الحالة) بعرض الكارت بالكامل،
   والضغط على الصف بيفتح كل الحقول (الوالدة، الجنسية، المحفوظ، البداية، الأكاديمية،
   المعلم، عدد الحصص، واتساب). الديسكتوب زي ما هو. */
(function () {
  "use strict";
  if (window.__nurStudCompact) return;
  window.__nurStudCompact = true;

  var CSS = [
    "#nur-stm{display:none;width:100%!important;max-width:100%!important;box-sizing:border-box;margin:6px 0 0;border-collapse:separate;border-spacing:0;table-layout:fixed;background:#fff;border:1px solid #ece2cb;border-radius:12px;overflow:hidden;font-size:12px}",
    "#nur-stm thead th{background:#fbf5e6;color:#6b5b34;font-weight:700;padding:8px 6px;border-bottom:1px solid #ece2cb;white-space:nowrap;font-size:11px;text-align:right}",
    "#nur-stm td,#nur-stm th{white-space:normal!important}",
    "#nur-stm col.c1{width:24%}#nur-stm col.c2{width:28%}#nur-stm col.c3{width:26%}#nur-stm col.c4{width:22%}",
    "#nur-stm th,#nur-stm td{box-sizing:border-box}",
    "#nur-stm tbody td{padding:8px 6px;border-bottom:1px solid #f4eddd;vertical-align:top;white-space:normal;word-break:break-word;overflow-wrap:anywhere;overflow:visible;text-overflow:clip}",
    "#nur-stm .nst-name{font-weight:700;color:#2b2419;font-size:12px}",
    "#nur-stm .nst-phone{direction:ltr;unicode-bidi:embed;text-align:right;font-size:10.5px;color:#4a4237;white-space:nowrap!important;font-variant-numeric:tabular-nums;letter-spacing:-.1px}",
    "#nur-stm .nst-badge{display:inline-block;padding:2px 6px;border-radius:999px;font-size:9.5px;white-space:normal;text-align:center;line-height:1.3;max-width:100%}",
    "#nur-stm .nst-on{background:#e7f6e9;color:#1d6b2c}",
    "#nur-stm .nst-off{background:#fdf0e3;color:#8a5514}",
    "#nur-stm .nst-end{background:#eee;color:#555}",
    "#nur-stm .nst-row{cursor:pointer}",
    "#nur-stm .nst-row.nst-open{background:#fdfaf1}",
    "#nur-stm tr.nst-closed{display:none!important}",
    "#nur-stm .nst-det>td{background:#fdfaf1;padding:0;border-bottom:1px solid #ece2cb}",
    "#nur-stm .nst-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;padding:10px 10px 12px}",
    "#nur-stm .nst-grid>div{font-size:11.5px;color:#3a3227;min-width:0}",
    "#nur-stm .nst-grid b{display:block;color:#8a7a55;font-weight:600;font-size:10px;margin-bottom:2px}",
    "#nur-stm .nst-wa{color:#1d6b2c;font-weight:700;text-decoration:none}",
    "@media(min-width:768px){#nur-students #nur-stm,#nur-stm{display:none!important}}",
    "@media(min-width:768px){#nur-students th:last-child,#nur-students td:last-child{min-width:104px!important}}",
    "@media(max-width:767px){#nur-students{padding-bottom:96px!important}}",
    "@media(max-width:767px){body.nur-stm-on .st-scroll{display:none!important}body.nur-stm-on #nur-stm{display:table!important}body.nur-stm-on #nur-acad-tbl,body.nur-stm-on .nur-acad-wrap,body.nur-stm-on .nur-tscroll:has(#nur-acad-tbl){display:none!important}}"
  ].join("");

  function style() {
    if (document.getElementById("nur-stm-css")) return;
    var s = document.createElement("style");
    s.id = "nur-stm-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function g(o) { for (var i = 1; i < arguments.length; i++) { var v = o && o[arguments[i]]; if (v !== undefined && v !== null && v !== "") return v; } return ""; }
  function num(v) { return window.__nurAr ? window.__nurAr(String(v)) : String(v); }
  function d10(v) { return String(v == null ? "" : v).slice(0, 10); }
  function clean(v) { var s = String(v == null ? "" : v).trim(); return (s && s !== "undefined" && s !== "null") ? s : ""; }

  var DATA = { students: [], teachers: [], academies: [], lessons: [] };

  function loadData(cb) {
    try {
      window.__nurDB().then(function (db) {
        var st = db.transaction("rows", "readonly").objectStore("rows");
        var q = st.getAll();
        q.onsuccess = function () {
          var rows = q.result || [];
          DATA = { students: [], teachers: [], academies: [], lessons: [] };
          rows.forEach(function (r) {
            var t = r.table || (r.key || "").split(":")[0];
            if (DATA[t] && r.value) DATA[t].push(r.value);
          });
          cb();
        };
        q.onerror = function () { cb(); };
      }).catch(function () { cb(); });
    } catch (e) { cb(); }
  }

  function statusOf(s) {
    var v = clean(g(s, "status", "state"));
    if (v === "active" || v === "نشط") return { txt: "نشط", cls: "nst-on" };
    if (v === "stopped" || v.indexOf("متوقف") === 0) return { txt: "متوقف مؤقتًا", cls: "nst-off" };
    if (v === "ended" || v.indexOf("منتهي") === 0) return { txt: "منتهي", cls: "nst-end" };
    return { txt: v || "نشط", cls: "nst-on" };
  }

  function nameOf(list, id, keys) {
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return clean(g.apply(null, [list[i]].concat(keys || ["name"])));
    return "";
  }

  function waLink(phone) {
    var p = String(phone || "").replace(/[^\d]/g, "");
    if (p.indexOf("00") === 0) p = p.slice(2);
    if (p.indexOf("0") === 0) p = "20" + p.slice(1);
    return p.length >= 8 ? "https://wa.me/" + p : "";
  }

  function sigOf(list) {
    var a = [];
    for (var i = 0; i < list.length; i++) a.push(String(list[i].id || "") + "|" + clean(g(list[i], "name", "full_name", "student_name")) + "|" + clean(g(list[i], "status", "state")) + "|" + clean(g(list[i], "phone", "student_phone", "mobile")) + "|" + clean(g(list[i], "guardian_name", "father", "father_name", "parent_name")));
    return a.length + "#" + a.join(";");
  }

  function build() {
    var sc = document.querySelector(".st-scroll");
    if (!sc || !sc.parentElement) return;
    var old = document.getElementById("nur-stm");
    var sig = sigOf(DATA.students);
    if (old && window.__nurStmSig === sig) { document.body.classList.add("nur-stm-on"); return; }
    window.__nurStmSig = sig;
    var wrap = sc.parentElement;

    var tb = ce("table"); tb.id = "nur-stm";
    var cg = ce("colgroup");
    ["c1", "c2", "c3", "c4"].forEach(function (c) { cg.appendChild(ce("col", c)); });
    tb.appendChild(cg);
    var thead = ce("thead"), hr = ce("tr");
    ["اسم الطالب", "الهاتف", "ولي الأمر", "الحالة"].forEach(function (t) { hr.appendChild(ce("th", null, t)); });
    thead.appendChild(hr); tb.appendChild(thead);
    var tbody = ce("tbody"); tb.appendChild(tbody);

    var list = DATA.students.slice();
    list.forEach(function (s) {
      var tr = ce("tr", "nst-row");
      tr.appendChild(ce("td", "nst-name", clean(g(s, "name", "full_name", "student_name")) || "—"));
      var ph = clean(g(s, "phone", "student_phone", "mobile"));
      var tdPh = ce("td", "nst-phone", ph || "—"); tr.appendChild(tdPh);
      tr.appendChild(ce("td", null, clean(g(s, "guardian_name", "father", "father_name", "parent_name")) || clean(g(s, "mother_name", "mother")) || "—"));
      var stt = statusOf(s);
      var tdS = ce("td"); tdS.appendChild(ce("span", "nst-badge " + stt.cls, stt.txt)); tr.appendChild(tdS);

      var det = ce("tr", "nst-det");
      var cell = ce("td"); cell.colSpan = 4;
      var grid = ce("div", "nst-grid");
      function field(label, val) {
        var d = ce("div"); d.appendChild(ce("b", null, label));
        d.appendChild(document.createTextNode(val || "—")); grid.appendChild(d);
      }
      field("ولي الأمر", clean(g(s, "guardian_name", "father", "father_name", "parent_name")));
      field("هاتف ولي الأمر", clean(g(s, "guardian_phone", "father_phone", "fatherPhone")));
      field("الوالدة", clean(g(s, "mother_name", "mother")));
      field("هاتف الوالدة", clean(g(s, "mother_phone", "motherPhone")));
      field("الجنسية", clean(g(s, "nationality")));
      field("المحفوظ", clean(g(s, "memorized", "memorization", "surah")));
      field("تاريخ البداية", d10(clean(g(s, "start_date", "startDate"))));
      var tl = clean(g(s, "total_lessons", "lessons_per_month", "lessonsPerMonth"));
      field("عدد الحصص", tl ? num(tl) : "—");
      field("الأكاديمية", nameOf(DATA.academies, g(s, "academy_id", "academyId"), ["name", "title"]));
      field("المعلم", nameOf(DATA.teachers, g(s, "teacher_id", "teacherId"), ["name", "full_name"]));
      var wa = waLink(ph);
      if (wa) { var w = ce("div"); w.appendChild(ce("b", null, "واتساب")); var a = ce("a", "nst-wa", "ابعت رسالة"); a.href = wa; a.target = "_blank"; a.rel = "noopener"; w.appendChild(a); grid.appendChild(w); }
      cell.appendChild(grid); det.appendChild(cell);
      det.classList.add("nst-closed");

      tr.addEventListener("click", function () {
        var open = !det.classList.contains("nst-closed");
        det.classList.toggle("nst-closed", open);
        tr.classList.toggle("nst-open", !open);
      });
      tbody.appendChild(tr);
      tbody.appendChild(det);
    });

    if (old && old.parentNode) old.parentNode.removeChild(old);
    wrap.insertBefore(tb, sc);
    function wrapCells() {
      var cs = tb.querySelectorAll("th,td");
      for (var i = 0; i < cs.length; i++) {
        if (cs[i].className === "nst-phone") { cs[i].style.setProperty("white-space", "nowrap", "important"); continue; }
        cs[i].style.setProperty("white-space", "normal", "important");
        cs[i].style.setProperty("overflow", "visible", "important");
        cs[i].style.setProperty("text-overflow", "clip", "important");
      }
    }
    wrapCells();
    tb.style.setProperty("table-layout", "fixed", "important");
    tb.style.setProperty("width", "100%", "important");
    tb.style.setProperty("min-width", "0", "important");
    tb.style.setProperty("max-width", "100%", "important");
    document.body.classList.add("nur-stm-on");
  }

  function sync() {
    style();
    /* التطبيق بيرسم جدول الطلاب بنفسه (١٤ عمود، سكرول أفقي زي القديم) — ساعتها
       مفيش داعي لجدول مضغوط تاني؛ كان بيتبدّل معاه ويسبب ثواني رسم. */
    var nat = document.querySelector(".route-content table.w-full");
    if (nat && nat.querySelectorAll("tbody tr").length > 3) { document.body.classList.remove("nur-stm-on"); return; }
    if (!document.querySelector(".st-scroll")) { document.body.classList.remove("nur-stm-on"); return; }
    loadData(function () { try { build(); } catch (e) { } });
  }

  var t = null;
  function sched() { clearTimeout(t); t = setTimeout(sync, 200); }
  function start() {
    sync();
    setInterval(sync, 2000);
    window.addEventListener("hashchange", sched);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
