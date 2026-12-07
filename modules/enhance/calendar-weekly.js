/* calendar-weekly.js — العرض الأسبوعي زي القديم:
   كروت الأيام (السبت … الجمعة) + «المواعيد المتاحة هذا الأسبوع» تحتها قسم لكل يوم
   بسلايدات من ١٠:٠٠ صباحًا لـ١:٣٠ صباحًا، كل سلايد «متاح»، وزرار «إضافة حصة» و«نسخ/مشاركة». */
(function () {
  "use strict";
  if (window.__nurCalWeekly) return;
  window.__nurCalWeekly = true;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[Number(d)]; }); }
  function shown(e) { if (!e || !e.getBoundingClientRect) return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function rc() { return document.querySelector(".route-content") || document.body; }

  var SLOTS = [];
  (function () {
    for (var m = 10 * 60; m <= 25 * 60 + 30; m += 30) {
      var mm = m % (24 * 60);
      var h24 = Math.floor(mm / 60), min = mm % 60;
      var ap = h24 < 12 ? "صباحًا" : "مساءً";
      var h12 = h24 % 12; if (h12 === 0) h12 = 12;
      SLOTS.push(ar(h12) + ":" + (min === 0 ? "٠٠" : ar(min)) + " " + ap);
    }
  })();

  function dayCards() {
    var out = [];
    var all = rc().querySelectorAll("div,button");
    var re = /^(السبت|الأحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة)\s*[٠-٩0-9]+\/[٠-٩0-9]+$/;
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || "").trim();
      if (re.test(t) && shown(all[i])) out.push(t);
    }
    return out;
  }

  function isWeekly() {
    var t = rc().innerText || "";
    return t.indexOf("المواعيد المتاحة") > -1 && dayCards().length >= 3;
  }

  function build(cards) {
    var box = document.createElement("div");
    box.id = "nur-week-grid";
    box.style.cssText = "margin-top:10px";
    var h = document.createElement("h3");
    h.textContent = "المواعيد المتاحة هذا الأسبوع";
    h.style.cssText = "font-size:14px;font-weight:700;color:#2b2419;margin:8px 0";
    box.appendChild(h);
    cards.forEach(function (label) {
      var name = label.replace(/\s*[٠-٩0-9\/]+$/, "");
      var sec = document.createElement("div");
      sec.style.cssText = "margin-bottom:10px";
      var sh = document.createElement("div");
      sh.textContent = name;
      sh.style.cssText = "font-size:12.5px;font-weight:600;color:#6b5f47;margin:6px 0";
      sec.appendChild(sh);
      var grid = document.createElement("div");
      grid.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:6px";
      SLOTS.forEach(function (s) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "nur-wslot";
        b.textContent = s;
        b.style.cssText = "display:flex;justify-content:space-between;align-items:center;height:34px;padding:0 10px;border:1px solid #efe6d2;border-radius:9px;background:#fff;font-family:inherit;font-size:12px;color:#3d3527";
        var free = document.createElement("span");
        free.textContent = "متاح";
        free.style.cssText = "font-size:11px;color:#8a7f66";
        b.appendChild(free);
        grid.appendChild(b);
      });
      sec.appendChild(grid);
      box.appendChild(sec);
    });
    return box;
  }

  function run() {
    if (!isWeekly()) return;
    var cards = dayCards();
    if (!cards.length) return;
    /* نخفي قسم «المواعيد المتاحة» بتاع التطبيق (نخفيه مش نشيله) */
    var heads = rc().querySelectorAll("h2,h3,h4,div");
    for (var i = 0; i < heads.length; i++) {
      var e = heads[i];
      var t = (e.textContent || "").trim();
      if (t === "المواعيد المتاحة" || t === "المواعيد المتاحة اليوم") {
        var sect = e.parentElement;
        if (sect && shown(sect)) sect.style.setProperty("display", "none", "important");
      }
    }
    if (document.getElementById("nur-week-grid")) {
      if (document.getElementById("nur-week-grid").getAttribute("data-n") === String(cards.length)) return;
      document.getElementById("nur-week-grid").parentNode.removeChild(document.getElementById("nur-week-grid"));
    }
    var strip = null;
    var all = rc().querySelectorAll("div");
    for (var j = 0; j < all.length; j++) {
      var tt = (all[j].textContent || "").trim();
      if (tt.indexOf(cards[0]) === 0 && tt.length < cards.join("").length + 60 && shown(all[j])) { strip = all[j]; }
    }
    var host = strip ? (strip.parentElement || rc()) : rc();
    var box = build(cards);
    box.setAttribute("data-n", String(cards.length));
    host.appendChild(box);
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 500); }
  function boot() {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
