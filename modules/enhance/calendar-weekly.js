/* calendar-weekly.js — التقويم الأسبوعي زي القديم:
   سلايدات من ١٠:٠٠ صباحًا لحد ١:٣٠ صباحًا · «متاح» جانب كل سلايد فاضي ·
   عنوان «المواعيد المتاحة اليوم» · زرار «إضافة حصة» · «نسخ» و«مشاركة» · سطور الشرح. */
(function () {
  "use strict";
  if (window.__nurCalWeekly) return;
  window.__nurCalWeekly = true;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function toEn(s) { return String(s).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }); }
  function shown(e) { var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function slotMinutes(t) {
    var m = toEn(t).match(/^(\d{1,2}):(\d{2})\s*(صباحًا|مساءً)$/);
    if (!m) return null;
    var h = Number(m[1]) % 12;
    if (m[3] === "مساءً") h += 12;
    if (m[3] === "صباحًا" && Number(m[1]) === 12) h = 0;
    return h * 60 + Number(m[2]);
  }
  var FROM = 10 * 60;          /* ١٠:٠٠ صباحًا */
  var TO = 25 * 60 + 30;       /* ١:٣٠ صباحًا من اليوم التالي */

  function slotButtons() {
    var rc = document.querySelector(".route-content") || document.body;
    var out = [];
    var all = rc.querySelectorAll("button");
    for (var i = 0; i < all.length; i++) {
      if (!shown(all[i])) continue;
      if (slotMinutes((all[i].textContent || "").trim()) === null) continue;
      out.push(all[i]);
    }
    return out;
  }

  function inRange(btn) {
    var m = slotMinutes((btn.textContent || "").trim());
    if (m === null) return true;
    if (m < FROM) m += 24 * 60;   /* ١٢:٠٠ صباحًا … ٩:٣٠ صباحًا = بعد منتصف الليل */
    return m >= FROM && m <= TO;
  }

  function run() {
    var slots = slotButtons();
    if (!slots.length) return;

    /* ١) مدى الساعات */
    slots.forEach(function (b) {
      var keep = inRange(b);
      b.style.setProperty("display", keep ? "" : "none", keep ? "" : "important");
      if (!keep) return;
      /* ٢) «متاح» جانب السلايد الفاضي */
      if (b.querySelector(".nur-slot-free")) return;
      var txt = (b.textContent || "").trim();
      if (/متاح|محجوز|حصة/.test(txt)) return;
      var s = document.createElement("span");
      s.className = "nur-slot-free";
      s.textContent = "متاح";
      s.style.cssText = "margin-inline-start:6px;font-size:11px;color:#8a7f66";
      b.appendChild(s);
    });

    /* ٣) عنوان القسم */
    var rc = document.querySelector(".route-content") || document.body;
    var heads = rc.querySelectorAll("h2,h3,h4");
    for (var i = 0; i < heads.length; i++) {
      var t = (heads[i].textContent || "").trim();
      if (t === "المواعيد المتاحة") { heads[i].textContent = "المواعيد المتاحة اليوم"; break; }
    }

    /* ٤) زرار «إضافة حصة» جانب «فلتر» */
    var btns = rc.querySelectorAll("button");
    var filterBtn = null;
    for (var j = 0; j < btns.length; j++) {
      if (shown(btns[j]) && (btns[j].textContent || "").trim() === "فلتر") { filterBtn = btns[j]; break; }
    }
    if (filterBtn && !document.getElementById("nur-add-lesson")) {
      var add = document.createElement("button");
      add.id = "nur-add-lesson";
      add.type = "button";
      add.textContent = "إضافة حصة";
      add.style.cssText = "height:34px;padding:0 14px;border-radius:10px;border:1px solid #c9a227;background:#c9a227;color:#fff;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;margin-inline-start:8px";
      add.onclick = function () {
        var plus = null;
        var cands = document.querySelectorAll(".route-content button");
        for (var k = 0; k < cands.length; k++) { if ((cands[k].textContent || "").trim() === "+" && shown(cands[k])) { plus = cands[k]; break; } }
        if (plus) plus.click();
      };
      filterBtn.parentNode.insertBefore(add, filterBtn.nextSibling);
    }

    /* ٥) نسخ · مشاركة + سطور الشرح تحت القسم */
    if (!document.getElementById("nur-cal-foot")) {
      var anchor = slots[slots.length - 1].closest("section,div");
      var foot = document.createElement("div");
      foot.id = "nur-cal-foot";
      foot.style.cssText = "margin:10px 0 4px;font-size:11.5px;color:#8a7f66;line-height:1.9";
      foot.innerHTML = '<div style="display:flex;gap:8px;margin-bottom:8px">' +
        '<button type="button" class="nur-cal-copy" style="height:32px;padding:0 14px;border-radius:9px;border:1px solid #e6dcc4;background:#fff;font-family:inherit;font-size:12px;font-weight:600;color:#6b5f47;cursor:pointer">نسخ</button>' +
        '<button type="button" class="nur-cal-share" style="height:32px;padding:0 14px;border-radius:9px;border:1px solid #e6dcc4;background:#fff;font-family:inherit;font-size:12px;font-weight:600;color:#6b5f47;cursor:pointer">مشاركة</button>' +
        "</div>" +
        "<div>العرض اليومي يظهر الساعات المتاحة من ١٠ صباحًا حتى ١ صباحًا؛ انقر على الساعة لإضافة حصة فيها.</div>" +
        "<div>انقر على «+» أو انقر نقرًا مزدوجًا على اليوم لإضافة حصة، وانقر على الحصة لتعديلها.</div>" +
        "<div>يمكن تسجيل الحضور أو الغياب مباشرة من التقويم.</div>" +
        "<div>بيانات الطلاب والمعلمين والأكاديميات تُحدَّث في التقويم تلقائيًا.</div>";
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(foot, anchor.nextSibling);
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 400); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
