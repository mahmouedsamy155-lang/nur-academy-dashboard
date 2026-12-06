/* students-cards.js — شكل كروت لجدول الطلاب على الموبايل (تحت ٦٤٠px).
   الجدول نفسه بيفضل كما هو على الشاشات الكبيرة (١٤ عمود زي الأصل).
   الكارت: الاسم + الأكاديمية/المعلم فوق، ثم الوالد والوالدة وأرقامهم كروابط واتساب، ثم الأعداد. */
(function () {
  "use strict";
  var CSS = [
    "@media (max-width:639px){",
    "table.nur-scards{border-collapse:separate;border-spacing:0}",
    "table.nur-scards thead{display:none}",
    "table.nur-scards tbody{display:flex;flex-direction:column;gap:10px}",
    "table.nur-scards tr{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;border:1px solid var(--border,#e3ce92);border-radius:14px;padding:12px;background:var(--card,#fff)}",
    "table.nur-scards td{display:block;padding:0!important;border:0!important;white-space:normal!important;font-size:12px;line-height:1.6;width:auto}",
    "table.nur-scards td[data-l]:not(.nur-empty)::before{content:attr(data-l) \": \";color:var(--muted-foreground,#625c4e);font-size:11px}",
    "table.nur-scards td.nur-empty{display:none}",
    "table.nur-scards td:nth-child(1){order:1;width:100%;font-weight:700;font-size:15px;margin-bottom:2px}",
    "table.nur-scards td:nth-child(7){order:2;width:100%;color:var(--muted-foreground,#625c4e);font-size:11px}",
    "table.nur-scards td:nth-child(8){order:3;width:100%;color:var(--muted-foreground,#625c4e);font-size:11px;margin-bottom:4px}",
    "table.nur-scards td:nth-child(3),table.nur-scards td:nth-child(5){order:4;width:calc(50% - 6px)}",
    "table.nur-scards td:nth-child(4),table.nur-scards td:nth-child(6){order:5;width:calc(50% - 6px);margin-bottom:2px}",
    "table.nur-scards td:nth-child(10),table.nur-scards td:nth-child(11),table.nur-scards td:nth-child(12){order:6;margin-top:4px}",
    "table.nur-scards td:nth-child(2),table.nur-scards td:nth-child(9),table.nur-scards td:nth-child(13),table.nur-scards td:nth-child(14){order:7;margin-top:6px}",
    "table.nur-scards td:nth-child(14){width:100%;display:flex;gap:6px}",
    "table.nur-scards a.nur-wa{color:#0f766e;text-decoration:underline}",
    "table.nur-scards.nur-strip tbody{flex-direction:row;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;padding:2px 2px 12px;scrollbar-width:none;-webkit-overflow-scrolling:touch}",
    "table.nur-scards.nur-strip tbody::-webkit-scrollbar{display:none}",
    "table.nur-scards.nur-strip tr{flex:0 0 80%;scroll-snap-align:start;scroll-margin-inline:2px;box-shadow:var(--shadow-soft,0 4px 14px #0001)}",
    "}"
  ].join("");

  function wa(p) {
    var d = String(p || "").replace(/[٠-٩]/g, function (x) { return "٠١٢٣٤٥٦٧٨٩".indexOf(x); }).replace(/\D/g, "");
    if (d.length < 8) return null;
    if (/^01\d{9}$/.test(d)) return "https://wa.me/20" + d.slice(1);
    if (/^1\d{9}$/.test(d)) return "https://wa.me/20" + d;
    if (d.indexOf("00") === 0) return "https://wa.me/" + d.slice(2);
    return "https://wa.me/" + d;
  }

  function enhance() {
    var tables = document.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      var head = t.querySelector("thead tr");
      if (!head) continue;
      var hs = [].map.call(head.children, function (th) { return (th.textContent || "").trim(); });
      if (hs.indexOf("هاتف الوالدة") === -1) continue;
      t.classList.add("nur-scards"); t.classList.toggle("nur-strip", /^#?\/?(home)?\/?$/.test(location.hash));
      var rows = t.querySelectorAll("tbody tr");
      for (var r = 0; r < rows.length; r++) {
        var tds = rows[r].children;
        for (var c = 0; c < tds.length; c++) {
          var td = tds[c];
          var label = hs[c] || "";
          if (label && label !== "الإجراءات" && c !== 0) td.setAttribute("data-l", label);
          var txt = (td.textContent || "").trim();
          if (!txt || txt === "—") td.classList.add("nur-empty");
          if ((c === 3 || c === 5) && !td.querySelector("a") && txt && txt !== "—") {
            var url = wa(txt);
            if (url) {
              var a = document.createElement("a");
              a.className = "nur-wa";
              a.href = url;
              a.target = "_blank";
              a.rel = "noreferrer";
              a.setAttribute("dir", "ltr");
              a.textContent = txt;
              td.textContent = "";
              td.appendChild(a);
            }
          }
        }
      }
    }
  }

  function boot() {
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    enhance();
    var mo = new MutationObserver(function () { enhance(); });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { setTimeout(enhance, 300); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
