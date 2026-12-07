/* calendar-views.js — التقويم: يومي · أسبوعي · شهري (زي القديم)
   التطبيق عندنا زرار «أسبوعي/شهري» مش بيغيّر حاجة، فبنسحب العرض من عندنا. */
(function () {
  "use strict";
  if (window.__nurCalViews) return;
  window.__nurCalViews = true;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[Number(d)]; }); }
  function shown(e) { if (!e || !e.getBoundingClientRect) return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function rc() { return document.querySelector(".route-content"); }
  var DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  var SLOTS = (function () {
    var out = [];
    for (var m = 10 * 60; m <= 25 * 60 + 30; m += 30) {
      var mm = m % 1440, h24 = Math.floor(mm / 60), min = mm % 60;
      var ap = h24 < 12 ? "صباحًا" : "مساءً";
      var h12 = h24 % 12; if (h12 === 0) h12 = 12;
      out.push(ar(h12) + ":" + (min === 0 ? "٠٠" : ar(min)) + " " + ap);
    }
    return out;
  })();

  var mode = "day";
  var lastRender = 0;   /* day | week | month */

  function saturdayOf(d) {
    var x = new Date(d.getTime());
    var diff = (x.getDay() + 1) % 7;     /* السبت = 0 */
    x.setDate(x.getDate() - diff);
    return x;
  }
  function dm(d) { return ar(d.getDate()) + "/" + ar(d.getMonth() + 1); }
  function ymd(d) { return d.getFullYear() + "/" + ar(d.getMonth() + 1) + "/" + ar(d.getDate()); }

  function card(titleText, sub) {
    var c = document.createElement("div");
    c.style.cssText = "background:#fff;border:1px solid #efe6d2;border-radius:14px;padding:12px;margin:10px 0";
    if (titleText) {
      var h = document.createElement("h3");
      h.textContent = titleText;
      h.setAttribute("data-keep-latin", "1");
      h.style.cssText = "font-size:14px;font-weight:700;color:#2b2419;margin:0 0 8px";
      c.appendChild(h);
    }
    if (sub) {
      var s = document.createElement("div");
      s.textContent = sub;
      s.style.cssText = "font-size:12px;color:#8a7f66;margin:-4px 0 8px";
      c.appendChild(s);
    }
    return c;
  }

  function slotGrid() {
    var g = document.createElement("div");
    g.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:6px";
    SLOTS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.style.cssText = "display:flex;justify-content:space-between;align-items:center;height:34px;padding:0 10px;border:1px solid #efe6d2;border-radius:9px;background:#fff;font-family:inherit;font-size:12px;color:#3d3527";
      b.textContent = s;
      var f = document.createElement("span");
      f.textContent = "متاح";
      f.style.cssText = "font-size:11px;color:#8a7f66";
      b.appendChild(f);
      b.onclick = function () { openNew(); };
      g.appendChild(b);
    });
    return g;
  }

  function openNew() {
    var btns = document.querySelectorAll(".route-content button");
    for (var i = 0; i < btns.length; i++) {
      if ((btns[i].textContent || "").trim() === "+" && shown(btns[i])) { btns[i].click(); return; }
    }
  }

  function titleEl(txt) {
    var h = document.createElement("div");
    h.textContent = txt;
    h.style.cssText = "font-size:14.5px;font-weight:700;color:#2b2419;margin:2px 0 10px;text-align:start";
    return h;
  }

  function addBar() {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "إضافة حصة";
    b.style.cssText = "height:36px;padding:0 18px;border:0;border-radius:12px;background:#8a6d3b;color:#fff;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;margin:2px 0 12px";
    b.onclick = openNew;
    return b;
  }

  function dayCard(label, sub) {
    var c = document.createElement("div");
    c.style.cssText = "position:relative;background:#fffdf7;border:1px solid #efe6d2;border-radius:16px;min-height:210px;padding:12px;margin-bottom:10px";
    var plus = document.createElement("button");
    plus.type = "button"; plus.textContent = "+";
    plus.style.cssText = "position:absolute;inset-inline-end:12px;top:10px;width:26px;height:26px;border:0;background:transparent;color:#8a7f66;font-size:20px;line-height:1;cursor:pointer";
    plus.onclick = openNew;
    var t = document.createElement("div");
    t.textContent = label + " " + sub;
    t.style.cssText = "font-size:13.5px;font-weight:600;color:#2b2419;text-align:start";
    c.appendChild(plus); c.appendChild(t);
    return c;
  }

  function weekView() {
    var box = document.createElement("div");
    box.id = "nur-cal-view";
    var sat = saturdayOf(new Date());
    for (var i = 0; i < 7; i++) {
      var d = new Date(sat.getTime()); d.setDate(d.getDate() + i);
      box.appendChild(dayCard(DAYS[i], dm(d)));
    }
    return box;
  }

  function monthView() {
    var box = document.createElement("div");
    box.id = "nur-cal-view";
    var now = new Date();
    var first = new Date(now.getFullYear(), now.getMonth(), 1);
    var days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    for (var i = 0; i < days; i++) {
      var d = new Date(first.getTime()); d.setDate(d.getDate() + i);
      box.appendChild(dayCard(DAYS[(d.getDay() + 1) % 7], dm(d)));
    }
    return box;
  }

  function ensureCss() {
    if (document.getElementById("nur-cal-css")) return;
    var st = document.createElement("style");
    st.id = "nur-cal-css";
    st.textContent = ".nur-cal-alt .route-content [data-nur-hidden='1']{display:none !important}" +
      ".nur-cal-alt .route-content button[aria-label='إضافة حصة']{display:none !important}";
    document.head.appendChild(st);
  }

  function hideAppViews(on) {
    var host = rc();
    if (!host) return;
    ensureCss();
    if (!on) { document.documentElement.classList.remove("nur-cal-alt"); }
    else document.documentElement.classList.add("nur-cal-alt");
    var wrap = null;
    var kids = [].slice.call(host.children);
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].id === "nur-cal-view") continue;
      if (kids[i].querySelector && kids[i].querySelector('[role="tab"]')) { wrap = kids[i]; break; }
    }
    if (!wrap) return;
    [].slice.call(wrap.children).forEach(function (c) {
      if (c.querySelector && c.querySelector('[role="tab"]')) return;   /* شريط التابات */
      if (on) c.setAttribute("data-nur-hidden", "1");
      else if (c.getAttribute("data-nur-hidden") === "1") c.removeAttribute("data-nur-hidden");
    });
  }

  function label() {
    if (mode === "week") {
      var b = saturdayOf(new Date()); b.setDate(b.getDate() + offset * 7);
      return "أسبوع السبت " + dm(b) + "/" + b.getFullYear();
    }
    var n = new Date(); var m0 = new Date(n.getFullYear(), n.getMonth() + offset, 1);
    return MONTHS[m0.getMonth()] + " " + m0.getFullYear();
  }

  function applyChrome() {
    hideAppViews(true);
    markTabs(mode === "week" ? "أسبوعي" : "شهري");
    decorateHeader(label());
  }

  function rehide() {
    if (mode === "day") return;
    setTimeout(function () { if (mode !== "day") applyChrome(); }, 500);
    setTimeout(function () { if (mode !== "day") applyChrome(); }, 1400);
  }

  /* العرض اليومي: ساعات العمل تبدأ ١٠:٠٠ صباحًا زي القديم (مش ١٢:٠٠ صباحًا) */
  function trimEarlySlots() {
    var host = rc();
    if (!host) return;
    var re = /^(\d{1,2}|[٠-٩]{1,2}):([٠-٥]{2}|\d{2})\s*(صباحًا|مساءً)$/;
    var all = host.querySelectorAll("button,div,span");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length > 1) continue;
      var t = (e.textContent || "").trim();
      var m = t.match(re);
      if (!m) continue;
      if (e.getAttribute("data-nur-trim") === "1") continue;
      var h = Number(String(m[1]).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }));
      var isAm = m[3] === "صباحًا";
      var early = isAm && h !== 12 && h < 10;
      if (early) { e.setAttribute("data-nur-trim", "1"); e.style.setProperty("display", "none", "important"); }
    }
  }

  function markTabs(active) {
    var host = rc();
    if (!host) return;
    var bs = host.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var t = (bs[i].textContent || "").trim();
      if (t !== "يومي" && t !== "أسبوعي" && t !== "شهري") continue;
      var on = t === active;
      bs[i].setAttribute("aria-selected", on ? "true" : "false");
      bs[i].style.setProperty("background", on ? "#ffffff" : "#f0e8d6", "important");
      bs[i].style.setProperty("color", on ? "#2b2419" : "#6b5f47", "important");
      bs[i].style.setProperty("box-shadow", on ? "0 1px 3px rgba(0,0,0,.12)" : "none", "important");
      bs[i].style.setProperty("font-size", "11.5px", "important");
      bs[i].style.setProperty("padding", "0 6px", "important");
      bs[i].style.setProperty("min-width", "0", "important");
      bs[i].style.setProperty("height", "30px", "important");
    }
  }

  function decorateHeader(text) {
    var host = rc();
    if (!host) return;
    var card = null, kids = [].slice.call(host.children);
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].id === "nur-cal-view") continue;
      if (kids[i].querySelector && kids[i].querySelector('[role="tab"]')) { card = kids[i]; break; }
    }
    if (!card) return;
    var el = card.querySelector("[data-nur-date]");
    if (!el) {
      var re = /^(السبت|الأحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|أسبوع|يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)/;
      var leaves = card.querySelectorAll("div,span,p,h1,h2,h3");
      for (var j = 0; j < leaves.length; j++) {
        var e = leaves[j];
        if (e.children.length) continue;
        var t = (e.textContent || "").trim();
        if (!t || t.length > 40) continue;
        if (!re.test(t)) continue;
        if (/^\d/.test(t)) continue;
        el = e; el.setAttribute("data-nur-date", "1");
        el.setAttribute("data-nur-orig", t);
        break;
      }
    }
    if (el) {
      var want = text || el.getAttribute("data-nur-orig");
      if ((el.textContent || "").trim() !== want) { el.textContent = want; el.setAttribute("data-keep-latin", "1"); }
    }
    var fl = card.querySelectorAll("button");
    for (var q = 0; q < fl.length; q++) {
      if (((fl[q].textContent || "").trim()) === "فلتر") {
        fl[q].style.setProperty("font-size", "11.5px", "important");
        fl[q].style.setProperty("padding", "0 8px", "important");
        fl[q].style.setProperty("height", "30px", "important");
      }
    }
    var addBtn = card.querySelector('button[aria-label="إضافة حصة"]');
    if (!addBtn) {
      var bs = card.querySelectorAll("button");
      for (var k = 0; k < bs.length; k++) {
        if (((bs[k].textContent || "").trim()) === "إضافة حصة") { addBtn = bs[k]; break; }
      }
    }
    if (addBtn) {
      if (!addBtn.getAttribute("data-nur-orig")) addBtn.setAttribute("data-nur-orig", addBtn.innerHTML);
      if (text) {
        addBtn.style.setProperty("display", "none", "important");
      } else {
        addBtn.style.removeProperty("display");
        if (addBtn.getAttribute("data-nur-orig")) addBtn.innerHTML = addBtn.getAttribute("data-nur-orig");
        ["width", "min-width", "padding", "height", "background", "color", "border-radius", "font-size", "font-weight", "white-space"].forEach(function (pp) { addBtn.style.removeProperty(pp); });
      }
    }
  }

  function header(title, back, fwd) {
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:8px;margin:6px 0 10px";
    var b1 = document.createElement("button"); b1.type = "button"; b1.textContent = "‹";
    b1.style.cssText = "width:34px;height:34px;border-radius:10px;border:1px solid #e6dcc4;background:#fff;font-size:18px;color:#6b5f47;cursor:pointer";
    var t = document.createElement("div"); t.textContent = title;
    t.setAttribute("data-keep-latin", "1");
    t.style.cssText = "flex:1;text-align:center;font-size:15px;font-weight:700;color:#2b2419";
    var b2 = document.createElement("button"); b2.type = "button"; b2.textContent = "›";
    b2.style.cssText = b1.style.cssText;
    b1.onclick = back; b2.onclick = fwd;
    bar.appendChild(b1); bar.appendChild(t); bar.appendChild(b2);
    return bar;
  }

  var offset = 0;   /* تنقّل بالأسابيع/الشهور */

  function render() {
    lastRender = Date.now();
    var host = rc();
    if (!host) return;
    if ((location.hash || "").indexOf("#/calendar") !== 0) return;
    var old = document.getElementById("nur-cal-view");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (mode === "day") { hideAppViews(false); trimEarlySlots(); markTabs("يومي"); decorateHeader(null); return; }
    hideAppViews(true);
    markTabs(mode === "week" ? "أسبوعي" : "شهري");
    var box = document.createElement("div");
    box.id = "nur-cal-view";
    if (mode === "week") {
      var base = saturdayOf(new Date());
      base.setDate(base.getDate() + offset * 7);
      decorateHeader("أسبوع السبت " + dm(base) + "/" + base.getFullYear());
      box.appendChild(addBar());
      for (var i = 0; i < 7; i++) {
        var d = new Date(base.getTime()); d.setDate(d.getDate() + i);
        box.appendChild(dayCard(DAYS[i], dm(d)));
      }
      box.appendChild(titleEl("المواعيد المتاحة هذا الأسبوع"));
      box.appendChild(slotGrid());
    } else {
      var now = new Date();
      var m0 = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      decorateHeader(MONTHS[m0.getMonth()] + " " + m0.getFullYear());
      box.appendChild(addBar());
      var days = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate();
      for (var j = 0; j < days; j++) {
        var dd = new Date(m0.getTime()); dd.setDate(dd.getDate() + j);
        box.appendChild(dayCard(DAYS[(dd.getDay() + 1) % 7], dm(dd)));
      }
    }
    host.appendChild(box);
    rehide();
  }

  function bindTabs() {
    var host = rc();
    if (!host) return;
    var bs = host.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var t = (bs[i].textContent || "").trim();
      if (t !== "يومي" && t !== "أسبوعي" && t !== "شهري") continue;
      if (bs[i].getAttribute("data-nur-cv") === "1") continue;
      bs[i].setAttribute("data-nur-cv", "1");
      (function (btn, label) {
        btn.addEventListener("click", function () {
          mode = label === "أسبوعي" ? "week" : (label === "شهري" ? "month" : "day");
          setTimeout(render, 60);
          setTimeout(render, 400);
        }, true);
      })(bs[i], t);
    }
  }

  var t = null;
  function schedule() {
    if (t) return;
    t = setTimeout(function () {
      t = null;
      try { bindTabs(); if (mode !== "day" && Date.now() - lastRender > 700) render(); } catch (e) { }
    }, 400);
  }
  function boot() {
    bindTabs(); render();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { mode = "day"; setTimeout(render, 300); });
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
