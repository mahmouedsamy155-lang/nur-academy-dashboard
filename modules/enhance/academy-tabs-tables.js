/* academy-tabs-tables.js — تابات صفحة الأكاديمية (#/academies) زي القديم (/noor):
   كل تاب بيرسم عنوانه وجدوله برؤوسه حتى وهو فاضي، بالأعمدة والترتيب بتاع القديم. */
(function () {
  "use strict";
  if (window.__nurAcadTabTables) return;
  window.__nurAcadTabTables = true;

  var SPEC = {
    "الأكاديميات": { title: "إدارة الأكاديميات", empty: "لا توجد بيانات بعد",
      cols: ["اللوجو", "الاسم", "الهاتف", "سعر الساعة", "الباقة", "الانضمام", "التواصل", "الحالة", "الراتب المستحق", "الإجراءات"] },
    "الطلاب": { title: "طلاب الأكاديميات", empty: "لا توجد بيانات بعد",
      cols: ["اسم الطالب", "رقم هاتف الطالب", "اسم الوالد", "هاتف الوالد", "اسم الوالدة", "هاتف الوالدة", "الأكاديمية", "المعلم", "الجنسية", "عدد الحصص", "المحفوظ", "تاريخ البداية", "الإجراءات"] },
    "الحصص": { title: "تسجيل الحصص (٠ حصة معروضة)", empty: "لا توجد حصص مسجلة",
      cols: ["التاريخ", "بداية الحصة", "انتهاء الحصة", "الأكاديمية", "الطالب", "الحصة / الباقة", "المدة", "الحساب", "الحضور", "القيمة", "إجراءات"] },
    "الاشتراكات": { title: "اشتراكات الطلاب", empty: "لا توجد بيانات بعد",
      cols: ["الطالب", "الأكاديمية", "المبلغ", "الحالة", "تاريخ الدفع", "وسيلة الدفع", "الإجراءات"] }
  };

  var CSS = [
    "#nur-acad-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}",
    "#nur-acad-tbl th{background:#f7f1e3;color:#6b6152;font-weight:500;font-size:14px;text-align:right;padding:0 8px;height:44px;white-space:normal;border-right:1px solid #efe6d2}",
    "#nur-acad-tbl td{padding:0 8px;height:46px;border-top:1px solid #f2ecdc;color:#3d3527;white-space:normal;text-align:right}",
    "#nur-acad-tbl th:last-child,#nur-acad-tbl td:last-child{border-right:0}",
    "#nur-acad-tbl .nat-empty{text-align:center;color:#8a7f66;height:60px}",
    "#nur-acad-h{font-size:16px;font-weight:700;color:#2b2419;margin:0 0 6px}",
    "#nur-acad-wrap{overflow-x:auto;width:100%}"
  ].join("\n");

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function style() {
    if (document.getElementById("nur-acad-css")) return;
    var s = document.createElement("style"); s.id = "nur-acad-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function selTab() {
    var t = document.querySelector('.route-content [role=tab][aria-selected="true"]');
    return t ? t.textContent.trim().replace(/\s*\(.*$/, "") : "";
  }
  function cardFor() {
    var cards = document.querySelectorAll(".route-content .rounded-xl");
    var best = null;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.querySelector("[role=tablist]")) continue;
      if ((c.innerText || "").trim().length < 3) continue;
      best = c;
    }
    return best;
  }

  function build(spec) {
    var wrap = ce("div"); wrap.id = "nur-acad-wrap";
    var h = ce("div", null, spec.title); h.id = "nur-acad-h";
    var t = ce("table"); t.id = "nur-acad-tbl"; t.setAttribute("data-nur-acad", "1");
    var thead = ce("thead"), tr = ce("tr");
    spec.cols.forEach(function (c) { tr.appendChild(ce("th", null, c)); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = ce("tbody"), er = ce("tr"), td = ce("td", "nat-empty", spec.empty);
    td.colSpan = spec.cols.length; er.appendChild(td); tb.appendChild(er); t.appendChild(tb);
    wrap.appendChild(h); wrap.appendChild(t);
    return wrap;
  }

  function run() {
    var tab = selTab();
    var spec = SPEC[tab];
    if (!spec) return;
    style();
    var card = cardFor();
    if (!card) return;
    var cur = card.querySelector("#nur-acad-wrap");
    if (cur && cur.getAttribute("data-tab") === tab) return;
    if (cur) cur.parentNode.removeChild(cur);
    var box = build(spec);
    box.setAttribute("data-tab", tab);
    card.appendChild(box);
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    setInterval(schedule, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
