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
      return "أسبوع السبت " + dm(b) + "/" + b.getFullYear();
    }
    var n = new Date();
    var m0 = new Date(n.getFullYear(), n.getMonth() + offset, 1);
    return MONTHS[m0.getMonth()] + " " + m0.getFullYear();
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
      setS(bs[i], "font-size", "11.5px");
      setS(bs[i], "padding", "0 6px");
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
        el.setAttribute("data-keep-latin", "1");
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
      setS(add, "min-width", "98px");
      setS(add, "padding", "0 12px");
      setS(add, "height", "30px");
      setS(add, "background", "#8a6d3b");
      setS(add, "color", "#ffffff");
      setS(add, "border-radius", "10px");
      setS(add, "font-size", "11.5px");
      setS(add, "font-weight", "600");
      setS(add, "white-space", "nowrap");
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

  function apply() {
    if ((location.hash || "").indexOf("#/calendar") !== 0) return;
    if (mode === "day") {
      markTabs("يومي");
      decorateHeader(null);
      trimEarlySlots();
    } else {
      markTabs(mode === "week" ? "أسبوعي" : "شهري");
      decorateHeader(label());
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
