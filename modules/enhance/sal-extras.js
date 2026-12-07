/* sal-extras.js — تكملة `/salaries` زي القديم:
   ١) زرار «+ دورة اشتراك جديدة» في قسم «دورات اشتراكات الطلاب»
      (بيفتح نفس نافذة التطبيق «تسجيل دفع الاشتراك» اللي فيها كل حقول الدورة).
   ٢) سطر «الحصص المحتسبة ٠» تحت «إجمالي أرباح الحصص» في تاب «أرباح الحصص». */
(function () {
  "use strict";
  if (window.__nurSalExtras) return;
  window.__nurSalExtras = true;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function shown(e) { return !!(e && e.offsetParent); }
  function onSalaries() { return (location.hash || "").indexOf("#/salaries") === 0; }

  function css() {
    if (document.getElementById("nur-salx-css")) return;
    var st = ce("style"); st.id = "nur-salx-css";
    st.textContent = [
      ".nur-salx-new{height:36px;min-height:36px;white-space:nowrap;border-radius:10px;border:1px solid #c9a227;background:#c9a227;color:#fff;font-family:inherit;font-size:12.5px;font-weight:700;padding:0 12px;cursor:pointer}",
      ".nur-salx-count{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 2px 0;font-size:13px;color:#3d3527;font-weight:600}",
      ".nur-salx-count b{font-weight:800;color:#8a6d1f}"
    ].join("");
    document.head.appendChild(st);
  }

  function addCycleButton() {
    if (document.querySelector(".nur-salx-new")) return;
    var anchor = null, bs = document.querySelectorAll(".route-content button");
    for (var i = 0; i < bs.length; i++) {
      if (shown(bs[i]) && (bs[i].textContent || "").trim() === "مشاركة اللقطة") { anchor = bs[i]; break; }
    }
    if (!anchor || !anchor.parentNode) return;
    var b = ce("button", "nur-salx-new", "+ دورة اشتراك جديدة");
    b.type = "button";
    b.onclick = function () {
      var all = document.querySelectorAll(".route-content button");
      for (var k = 0; k < all.length; k++) {
        if (shown(all[k]) && (all[k].textContent || "").trim() === "تسجيل دفع الاشتراك") { all[k].click(); return; }
      }
      for (var j = 0; j < all.length; j++) {
        if (shown(all[j]) && (all[j].textContent || "").trim() === "تحديد قيمة الاشتراك") { all[j].click(); return; }
      }
    };
    anchor.parentNode.insertBefore(b, anchor.nextSibling);
  }

  function addCountLine() {
    if (document.querySelector(".nur-salx-count")) return;
    var tbl = document.querySelector(".route-content table");
    if (!tbl) return;
    var rows = 0, trs = tbl.querySelectorAll("tbody tr");
    for (var r = 0; r < trs.length; r++) {
      var t = (trs[r].textContent || "").trim();
      if (t && t.indexOf("لا توجد") !== 0 && trs[r].querySelectorAll("td").length > 1) rows++;
    }
    var box = ce("div", "nur-salx-count");
    var lab = ce("span", null, "الحصص المحتسبة");
    var val = ce("b", null, num(rows));
    box.appendChild(lab); box.appendChild(val);
    /* جوه كارت «إجمالي أرباح الحصص» نفسه — مفيش قص */
    var tot = null, els = document.querySelectorAll(".route-content *");
    for (var i = 0; i < els.length; i++) {
      if (els[i].children.length) continue;
      if ((els[i].textContent || "").trim() === "إجمالي أرباح الحصص") { tot = els[i]; break; }
    }
    var host = tot ? (tot.closest("div.rounded-xl") || tot.parentNode) : null;
    if (host) host.appendChild(box);
    else {
      var card = tbl.closest("div.rounded-xl") || tbl;
      if (card && card.parentNode) card.parentNode.insertBefore(box, card.nextSibling);
    }
  }

  function run() {
    if (!onSalaries()) return;
    if (!document.querySelector(".route-content")) return;
    css();
    var txt = (document.querySelector(".route-content") || {}).innerText || "";
    if (/دورات اشتراكات الطلاب/.test(txt)) addCycleButton();
    /* سطر «الحصص المحتسبة» لسه مش مظبوط (بيتقص/بيتداخل مع إعادة رسم التطبيق) — متشال لحد ما يتظبط */
  }

  setInterval(run, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 500); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
