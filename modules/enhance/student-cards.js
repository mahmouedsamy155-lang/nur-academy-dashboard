/* student-cards.js — كارت الطالب على الموبايل زي القديم
   CSS grid على نفس صف الجدول (مفيش عناصر بتتنقل، فمفيش أي هاندلر بيتكسر)
   + ترجمة حالة الطالب للعربي + علم الجنسية. */
(function () {
  "use strict";
  if (window.__nurStudentCards) return;
  window.__nurStudentCards = true;

  var STATUS = { paused: "متوقف مؤقت", active: "نشط", inactive: "متوقف", stopped: "متوقف مؤقت", archived: "مؤرشف", pending: "قيد الانتظار" };
  var FLAG = { "مصري": "🇪🇬", "سعودي": "🇸🇦", "سوداني": "🇸🇩", "يمني": "🇾🇪", "ليبي": "🇱🇾", "أردني": "🇯🇴", "سوري": "🇸🇾", "فلسطيني": "🇵🇸", "مغربي": "🇲🇦", "جزائري": "🇩🇿", "تونسي": "🇹🇳", "عراقي": "🇮🇶", "كويتي": "🇰🇼", "إماراتي": "🇦🇪", "قطري": "🇶🇦", "بحريني": "🇧🇭", "عماني": "🇴🇲", "موريتاني": "🇲🇷" };

  var CSS = [
    "@media(max-width:700px){",
    "table.nur-scards{display:block!important;width:100%!important;border:0!important;background:transparent!important}",
    "table.nur-scards thead{display:none!important}",
    "table.nur-scards tbody{display:block!important}",
    "table.nur-scards tbody tr{position:relative;display:grid!important;grid-template-columns:auto auto 1fr;",
    "grid-template-areas:'name name name' 'det1 det2 det3' 'nat nat st' 'act act act';align-items:center;gap:6px 10px;",
    "background:#fff;border:1px solid #ece3cf!important;border-radius:16px!important;padding:14px 16px!important;margin:0 0 12px!important;",
    "counter-increment:nsc;box-shadow:0 1px 2px rgba(0,0,0,.03)}",
    "table.nur-scards tbody tr::before{content:counter(nsc,arabic-indic);position:absolute;top:11px;right:11px;width:18px;height:18px;",
    "border-radius:999px;background:linear-gradient(135deg,#e3c158,#c9a13c);color:#3a2f16;font-size:10px;font-weight:800;",
    "display:flex;align-items:center;justify-content:center;line-height:1}",
    "table.nur-scards tbody tr>td{display:block!important;border:0!important;padding:0!important;white-space:normal!important;min-width:0!important;color:#3d3527;background:transparent!important}",
    "table.nur-scards tbody tr>td::before{content:none!important;display:none!important}",
    "table.nur-scards tbody tr>td:nth-child(1){grid-area:name;font-size:15px;font-weight:800;line-height:1.6}",
    "table.nur-scards tbody tr>td:nth-child(10){grid-area:det1;font-size:12px;color:#8a7f6a}",
    "table.nur-scards tbody tr>td:nth-child(11){grid-area:det2;font-size:12px;color:#8a7f6a}",
    "table.nur-scards tbody tr>td:nth-child(2){grid-area:det3;font-size:12px;color:#8a7f6a;direction:ltr;text-align:right}",
    "table.nur-scards tbody tr>td:nth-child(10)::before{content:'عدد الحصص '!important;display:inline!important}",
    "table.nur-scards tbody tr>td:nth-child(11)::before{content:'المحفوظ: '!important;display:inline!important}",
    "table.nur-scards tbody tr>td:nth-child(2)::before{content:'رقم هاتف الطالب '!important;display:inline!important;direction:rtl}",
    "table.nur-scards tbody tr>td:nth-child(9){grid-area:nat;font-size:12px;color:#5c5341}",
    "table.nur-scards tbody tr>td:nth-child(9)::before{content:'الجنسية: '!important;display:inline!important;color:#8a7f6a}",
    "table.nur-scards tbody tr>td:nth-child(13){grid-area:st;font-size:12px;text-align:left}",
    "table.nur-scards tbody tr>td:nth-child(13)::before{content:'الحالة: '!important;display:inline!important;color:#8a7f6a;font-weight:600}",
    "table.nur-scards tbody tr>td:nth-child(14){grid-area:act;justify-self:stretch;text-align:left;margin-top:2px}",
    "table.nur-scards tbody tr>td:nth-child(14)>div{justify-content:flex-end}",
    "table.nur-scards tbody tr>td:nth-child(10)::after{content:' · '!important;display:inline!important;color:#c9bda3}",
    "table.nur-scards tbody tr>td:nth-child(11)::after{content:' · '!important;display:inline!important;color:#c9bda3}",
    "table.nur-scards tbody tr>td:nth-child(3),table.nur-scards tbody tr>td:nth-child(4),",
    "table.nur-scards tbody tr>td:nth-child(5),table.nur-scards tbody tr>td:nth-child(6),",
    "table.nur-scards tbody tr>td:nth-child(7),table.nur-scards tbody tr>td:nth-child(8),",
    "table.nur-scards tbody tr>td:nth-child(12){display:none!important}",
    "}"
  ].join("");

  function css() {
    if (document.getElementById("nur-scards-css")) return;
    var s = document.createElement("style");
    s.id = "nur-scards-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function fix(td, kind) {
    if (!td || td.getAttribute("data-nsc") === "1") return;
    var t = (td.textContent || "").trim();
    if (kind === "status") {
      var k = t.toLowerCase();
      if (STATUS[k]) { td.textContent = STATUS[k]; td.setAttribute("data-nsc", "1"); }
    } else if (kind === "nat" && t && !/[\u{1F1E6}-\u{1F1FF}]/u.test(t)) {
      var f = FLAG[t];
      if (f) { td.textContent = f + " " + t; td.setAttribute("data-nsc", "1"); }
    }
  }

  function run() {
    css();
    var tables = document.querySelectorAll("table.nur-scards");
    for (var i = 0; i < tables.length; i++) {
      var rows = tables[i].querySelectorAll("tbody tr");
      for (var r = 0; r < rows.length; r++) {
        var c = rows[r].children;
        fix(c[12], "status");
        fix(c[8], "nat");
      }
    }
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
