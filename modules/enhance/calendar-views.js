/* calendar-views.js — التقويم: بنسيب عرض التطبيق هو اللي يظهر (هو مطابق للقديم)،
   وإحنا بس بنظبط: تسمية الهيدر (أسبوع السبت … / ديسمبر …) + المؤشر الأبيض على التاب
   + زرار «إضافة حصة» بنص واضح + بداية اليومي ١٠:٠٠ ص. مفيش كروت ولا إخفاء لعرض التطبيق. */
(function () {
  "use strict";
  if (window.__nurCalViews) return;
  window.__nurCalViews = true;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[Number(d)]; }); }
  function rc() { return document.querySelector(".route-content"); }
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  var mode = "day";
  var offset = 0;
  var slotMode = "day";   /* التابات الصغيرة جوه سكشن المواعيد: اليوم / الأسبوع / الشهر */

  function saturdayOf(d) {
    var x = new Date(d.getTime());
    x.setDate(x.getDate() - ((x.getDay() + 1) % 7));
    return x;
  }
  function dm(d) { return ar(d.getDate()) + "/" + ar(d.getMonth() + 1); }

  function card() {
    var host = rc();
    if (!host) return null;
    var kids = [].slice.call(host.children);
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].querySelector && kids[i].querySelector('[role="tab"]')) return kids[i];
    }
    return null;
  }

  function label() {
    if (mode === "week") {
      var b = saturdayOf(new Date());
      b.setDate(b.getDate() + offset * 7);
      return "أسبوع السبت " + dm(b) + "/" + ar(b.getFullYear());
    }
    var n = new Date();
    var m0 = new Date(n.getFullYear(), n.getMonth() + offset, 1);
    return MONTHS[m0.getMonth()] + " " + ar(m0.getFullYear());
  }

  function markTabs(active) {
    var c = card();
    if (!c) return;
    var bs = c.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var t = (bs[i].textContent || "").trim();
      if (t !== "يومي" && t !== "أسبوعي" && t !== "شهري") continue;
      var on = t === active;
      if (bs[i].getAttribute("aria-selected") !== (on ? "true" : "false")) bs[i].setAttribute("aria-selected", on ? "true" : "false");
      setS(bs[i], "background", on ? "#ffffff" : "#f0e8d6");
      setS(bs[i], "color", on ? "#2b2419" : "#6b5f47");
      setS(bs[i], "box-shadow", on ? "0 1px 3px rgba(0,0,0,.12)" : "none");
      setS(bs[i], "font-size", "11px");
      setS(bs[i], "padding", "0 5px");
      setS(bs[i], "min-width", "0");
      setS(bs[i], "height", "30px");
    }
    var fl = c.querySelectorAll("button");
    for (var j = 0; j < fl.length; j++) {
      if ((fl[j].textContent || "").trim() !== "فلتر") continue;
      setS(fl[j], "font-size", "11.5px");
      setS(fl[j], "padding", "0 8px");
      setS(fl[j], "height", "30px");
    }
  }

  function setS(e, k, v) {
    if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v, "important");
  }

  function decorateHeader(text) {
    var c = card();
    if (!c) return;
    var el = c.querySelector("[data-nur-date]");
    if (!el) {
      var re = /^(السبت|الأحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|أسبوع|يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)/;
      var leaves = c.querySelectorAll("div,span,p,h1,h2,h3");
      for (var i = 0; i < leaves.length; i++) {
        var e = leaves[i];
        if (e.children.length) continue;
        var t = (e.textContent || "").trim();
        if (!t || t.length > 40 || /^[0-9٠-٩]/.test(t) || !re.test(t)) continue;
        el = e;
        el.setAttribute("data-nur-date", "1");
        el.setAttribute("data-nur-orig", t);
        break;
      }
    }
    if (el) {
      if (text) {
        if ((el.textContent || "").trim() !== text) el.textContent = text;
      } else {
        var orig = el.getAttribute("data-nur-orig");
        if (orig) {
          el.removeAttribute("data-keep-latin");
          if ((el.textContent || "").trim() !== orig) el.textContent = orig;
        }
      }
    }

    var add = c.querySelector('button[aria-label="إضافة حصة"]');
    if (add) {
      if (!add.getAttribute("data-nur-orig")) add.setAttribute("data-nur-orig", add.innerHTML);
      if ((add.textContent || "").trim() !== "إضافة حصة") add.textContent = "إضافة حصة";
      add.setAttribute("data-keep-latin", "1");
      setS(add, "width", "auto");
      setS(add, "min-width", "92px");
      setS(add, "padding", "0 10px");
      setS(add, "height", "30px");
      setS(add, "background", "#8a6d3b");
      setS(add, "color", "#ffffff");
      setS(add, "border-radius", "10px");
      setS(add, "font-size", "11.5px");
      setS(add, "font-weight", "600");
      setS(add, "white-space", "nowrap");
      setS(add, "overflow", "visible");
      var row = add.parentElement;
      if (row) {
        setS(row, "height", "auto");
        setS(row, "min-height", "30px");
        setS(row, "overflow", "visible");
        setS(row, "row-gap", "6px");
        setS(row, "flex-wrap", "wrap");
      }
    }
  }

  /* اليومي: ساعات العمل تبدأ ١٠:٠٠ صباحًا زي القديم */
  function trimEarlySlots() {
    var host = rc();
    if (!host) return;
    var re = /^([0-9]{1,2}|[٠-٩]{1,2}):([٠-٥]{2}|[0-9]{2})\s*(صباحًا|مساءً)$/;
    var all = host.querySelectorAll("button,div,span");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length > 1) continue;
      var t = (e.textContent || "").trim();
      var m = t.match(re);
      if (!m) continue;
      var hh = m[1].replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); });
      var h24 = Number(hh);
      var pm = m[3] === "مساءً";
      if (pm && h24 !== 12) h24 += 12;
      if (!pm && h24 === 12) h24 = 0;
      if (h24 < 10 && e.getAttribute("data-nur-trim") !== "1") {
        e.setAttribute("data-nur-trim", "1");
        e.style.setProperty("display", "none", "important");
      }
    }
  }

  function openNewAt(iso) {
    var add = document.querySelector('button[aria-label="إضافة حصة"]');
    if (add) add.click();
    setTimeout(function () {
      var d = document.querySelector('[role="dialog"]') || document;
      var inp = d.querySelector('input[type="date"]');
      if (!inp) return;
      var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, iso);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
    }, 450);
  }

  /* الشهري: «+» صغير جوه كل خلية يوم يفتح إضافة حصة بتاريخ اليوم ده */
  function monthPlus() {
    var c = card();
    if (!c) return;
    var now = new Date();
    var y = now.getFullYear(), mo = now.getMonth();
    var list = [];
    var all = c.querySelectorAll("div,span");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length) continue;
      var t = (e.textContent || "").trim();
      if (!/^[٠-٩]{1,2}$/.test(t)) continue;
      var cell = e.parentElement;
      if (!cell || (cell.innerText || "").trim() !== t) continue;
      list.push(cell);
    }
    var offset = new Date(y, mo, 1).getDay();   /* الشبكة تبدأ الأحد */
    for (var k = 0; k < list.length; k++) {
      var cl = list[k];
      if (cl.querySelector(".nur-day-plus")) continue;
      var d = new Date(y, mo, 1 - offset + k);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nur-day-plus";
      btn.textContent = "+";
      btn.style.cssText = "display:block;margin:2px auto 0;width:22px;height:22px;border:0;border-radius:8px;background:#f3ecdc;color:#8a6d3b;font-size:15px;line-height:1;cursor:pointer";
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      (function (dt) { btn.onclick = function (ev) { ev.stopPropagation(); openNewAt(dt); }; })(iso);
      cl.appendChild(btn);
    }
  }

  function sectionTitle() {
    var rc2 = rc();
    if (!rc2) return;
    var act = null;
    var smalls = [].slice.call(rc2.querySelectorAll("button")).filter(function (b) {
      var t = (b.textContent || "").trim();
      return t === "اليوم" || t === "الأسبوع" || t === "الشهر";
    });
    for (var i = 0; i < smalls.length; i++) {
      if (/201,\s*162,\s*39/.test(getComputedStyle(smalls[i]).backgroundColor)) act = (smalls[i].textContent || "").trim();
    }
    if (!act) act = "اليوم";
    var map = { "اليوم": "المواعيد المتاحة اليوم", "الأسبوع": "المواعيد المتاحة هذا الأسبوع", "الشهر": "المواعيد المتاحة هذا الشهر" };
    var want = map[act];
    var all = rc2.querySelectorAll("div,h3,h2,span,p");
    for (var j = 0; j < all.length; j++) {
      var e = all[j];
      if (e.children.length) continue;
      var t = (e.textContent || "").trim();
      if (t.indexOf("المواعيد المتاحة") !== 0 || t.length > 40) continue;
      if (t !== want) e.textContent = want;
      return;
    }
  }

  function apply() {
    if ((location.hash || "").indexOf("#/calendar") !== 0) return;
    if (mode === "day") {
      markTabs("يومي");
      decorateHeader(null);
      trimEarlySlots();
      sectionTitle();
    } else {
      markTabs(mode === "week" ? "أسبوعي" : "شهري");
      decorateHeader(label());
      if (mode === "month") monthPlus();
      sectionTitle();
    }
  }

  function bindTabs() {
    var c = card();
    if (!c) return;
    var bs = c.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var t = (bs[i].textContent || "").trim();
      if (t !== "يومي" && t !== "أسبوعي" && t !== "شهري") continue;
      if (bs[i].getAttribute("data-nur-cv") === "1") continue;
      bs[i].setAttribute("data-nur-cv", "1");
      (function (btn, lab) {
        btn.addEventListener("click", function () {
          mode = lab === "أسبوعي" ? "week" : (lab === "شهري" ? "month" : "day");
          offset = 0;
          setTimeout(apply, 80);
          setTimeout(apply, 450);
          setTimeout(apply, 1200);
        }, true);
      })(bs[i], t);
    }
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!b) return;
    var t = (b.textContent || "").trim();
    if (t === "اليوم") slotMode = "day";
    else if (t === "الأسبوع") slotMode = "week";
    else if (t === "الشهر") slotMode = "month";
    else return;
    setTimeout(sectionTitle, 120);
    setTimeout(sectionTitle, 600);
  }, true);

  var timer = null;
  function boot() {
    bindTabs();
    apply();
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if ((location.hash || "").indexOf("#/calendar") !== 0) return;
      bindTabs();
      apply();
    }, 900);
    window.addEventListener("hashchange", function () { mode = "day"; offset = 0; setTimeout(apply, 300); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
