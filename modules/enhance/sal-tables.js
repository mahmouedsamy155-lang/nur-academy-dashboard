/* sal-tables.js — البند ١: جداول #/salaries زي القديم، الرؤوس بترسم حتى والجدول فاضي.
   تاب «رواتب المعلمين» = ٩ أعمدة · «اشتراكات الطلاب» = ٩ · «أرباح الحصص» = ٨.
   والعنوان الفرعي فوق الجدول بيتغيّر مع التاب. */
(function () {
  "use strict";
  if (window.__nurSalTables) return;
  window.__nurSalTables = true;

  var COLS = {
    "رواتب المعلمين": ["المعلم", "الطالب", "تقدم حصص الطالب", "أجر الحصة", "إجمالي المستحق", "المصروف", "المتبقي", "السداد", "الإجراءات"],
    "اشتراكات الطلاب": ["الطالب", "الدورة", "الحصص المنفذة", "المستحق", "المدفوع", "المتبقي", "السداد", "البداية والنهاية", "الإجراءات"],
    "أرباح الحصص": ["التاريخ", "رقم الحصة المعتمد", "الطالب", "المعلم", "الأكاديمية", "الحضور", "أرباح الحصة", "مستحق المعلم"]
  };
  var SUB = {
    "رواتب المعلمين": "ملفات المعلمين واتفاقات الحصص",
    "اشتراكات الطلاب": "دورات اشتراكات الطلاب",
    "أرباح الحصص": "سجل الحضور المالي"
  };
  var CSS = [
    "#nur-salt{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}",
    "#nur-salt th{background:#faf6ec;color:#6b6355;font-weight:700;text-align:right;padding:8px;white-space:normal;border-bottom:1px solid #eee3ca}",
    "#nur-salt td{padding:8px;border-bottom:1px solid #f2ecdc;color:#3d3527;white-space:normal}",
    "#nur-salt .nst-empty{text-align:center;color:#8a7f66;padding:16px 0}",
    "#nur-salt-wrap{width:100%;overflow-x:auto}"
  ].join("\n");

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function leafWith(re) {
    var all = document.querySelectorAll(".route-content *");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length) continue;
      if (e.closest("[role=tablist]")) continue;
      if (re.test((e.textContent || "").trim())) return e;
    }
    return null;
  }

  function selTab() {
    var t = document.querySelector(".route-content [role=tab][aria-selected=true]");
    return t ? t.textContent.trim() : "";
  }

  function style() {
    if (document.getElementById("nur-salt-css")) return;
    var s = document.createElement("style"); s.id = "nur-salt-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function build(tab) {
    var wrap = ce("div", "nur-salt-wrap"); wrap.id = "nur-salt-wrap";
    var t = ce("table"); t.id = "nur-salt";
    t.setAttribute("data-nur-tab", tab);
    var thead = ce("thead"), tr = ce("tr");
    var cols = COLS[tab];
    for (var i = 0; i < cols.length; i++) tr.appendChild(ce("th", null, cols[i]));
    thead.appendChild(tr); t.appendChild(thead);
    var tbody = ce("tbody"), er = ce("tr"), td = ce("td", "nst-empty", "لا توجد بيانات بعد");
    td.colSpan = cols.length; er.appendChild(td); tbody.appendChild(er); t.appendChild(tbody);
    wrap.appendChild(t);
    var c = t.querySelectorAll("th,td");
    for (var k = 0; k < c.length; k++) {
      c[k].style.setProperty("padding-left", "6px", "important");
      c[k].style.setProperty("padding-right", "6px", "important");
    }
    return wrap;
  }

  function run() {
    var tab = selTab();
    if (!tab || !COLS[tab]) return;
    style();
    var head = leafWith(/^(رواتب المعلمين|اشتراكات الطلاب|أرباح الحصص|ملفات المعلمين واتفاقات الحصص|دورات اشتراكات الطلاب|سجل الحضور المالي|الحصص المحتسبة)$/);
    if (!head) return;
    if (head.textContent.trim() !== SUB[tab]) head.textContent = SUB[tab];
    var card = head.closest(".rounded-xl") || head.closest("div");
    if (!card) return;
    var cur = card.querySelector("#nur-salt-wrap");
    if (cur && cur.querySelector("#nur-salt").getAttribute("data-nur-tab") === tab) return;
    if (cur) cur.parentNode.removeChild(cur);
    card.appendChild(build(tab));
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200); }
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
