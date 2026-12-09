/* empty-states.js — كارت «مفيش بيانات لسه» بدل الشاشة الفاضية.
   قاعدة الترتيب: الكارت بياخد مكان المحتوى الفاضي، مش يقف فوقه.
   الزرار بيستخدم زرار التطبيق نفسه بالاسم — ومفيش زرار مكرر على الشاشة. */
(function () {
  "use strict";
  if (window.__nurEmptyStates) return;
  window.__nurEmptyStates = true;

  var CSS = [
    ".nur-empty{background:#fffdf7;border:1px dashed #dcc98c;border-radius:16px;padding:18px 14px;margin:10px 0;text-align:center}",
    ".nur-empty h4{font-family:Amiri,serif;font-size:19px;margin:0 0 6px;color:#3b2e12}",
    ".nur-empty p{margin:0 0 12px;font-size:12.5px;color:#8a7550;line-height:1.6}",
    ".nur-empty .ne-act{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}",
    ".nur-empty .ne-btn{border:1px solid #c9a227;background:#c9a227;color:#fff;border-radius:12px;padding:10px 14px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}",
    ".nur-empty .ne-btn.ghost{background:#fff;color:#96762F}",
    ".nur-empty .ne-btn:active{transform:scale(.98)}"
  ].join("");
  function css() {
    if (document.getElementById("nur-empty-state-css")) return;
    var s = document.createElement("style");
    s.id = "nur-empty-state-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function rc() { return document.querySelector(".route-content"); }
  function activeTab() {
    var t = document.querySelector(".nur-tabs-sticky [aria-selected='true'], .nur-tabs-sticky .active, [role=tab][aria-selected='true']");
    return t ? (t.textContent || "").trim() : "";
  }
  function tableRows() { return document.querySelectorAll(".route-content table tbody tr").length; }
  function zeroStats() {
    var txt = (rc() || {}).innerText || "";
    var m = txt.match(/[٠-٩0-9]+/g) || [];
    var nums = m.map(function (x) { return x.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); });
    return nums.length > 0 && nums.every(function (n) { return n === "0"; });
  }
  function clickByLabel(re) {
    var b = [].slice.call(document.querySelectorAll("button,a,[role=button]")).filter(function (e) { return e.offsetParent; })
      .find(function (e) { return re.test(((e.getAttribute("aria-label") || "") + " " + (e.textContent || "")).trim()); });
    if (b) { b.click(); return true; }
    return false;
  }
  function card(title, text, actions) {
    var w = document.createElement("div");
    w.className = "nur-empty";
    w.setAttribute("data-nur-empty-state", "1");
    var h = document.createElement("h4"); h.textContent = title; w.appendChild(h);
    var p = document.createElement("p"); p.textContent = text; w.appendChild(p);
    if (actions && actions.length) {
      var row = document.createElement("div"); row.className = "ne-act";
      actions.forEach(function (a) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "ne-btn" + (a.ghost ? " ghost" : ""); b.textContent = a.label;
        b.onclick = function () { clickByLabel(a.find); };
        row.appendChild(b);
      });
      w.appendChild(row);
    }
    return w;
  }

  var hiddenEls = [], nullTicks = 0;
  function unhideAll() {
    hiddenEls.forEach(function (el) { try { el.style.display = ""; } catch (e) { } });
    hiddenEls = [];
  }
  function hideEl(el) {
    if (!el || !el.style || el === document.body) return;
    el.style.display = "none"; hiddenEls.push(el);
  }

  /* كارت بياخد مكان منطقة الجدول: يخفي البحث والأعمدة والجدول، ويسيب زرار التطبيق الأصلي هو الوحيد */
  function listPlan(root, sig, title, text, cta) {
    var tbl = root.querySelector("table");
    if (!tbl) return null;
    var wrap = tbl.parentElement;
    var hides = [wrap];
    var inps = [].slice.call(root.querySelectorAll('input[placeholder*="بحث"], input[type="search"]'));
    inps.forEach(function (e) { hides.push(e); if (e.parentElement) hides.push(e.parentElement); });
    var inp = inps[0];
    if (inp) {
      var row = inp.parentElement;
      for (var i = 0; i < 3 && row && row !== root; i++) {
        if (row.contains(tbl)) { row = row.parentElement; continue; }
        if (row.querySelectorAll("button").length) { hides.push(row); break; }
        row = row.parentElement;
      }
    }
    var cols = [].slice.call(root.querySelectorAll("button")).filter(function (b) { return /الأعمدة/.test(b.textContent || ""); })[0];
    if (cols && !cols.contains(tbl)) hides.push(cols);
    return {
      sig: sig + "|list", title: title, text: text,
      actions: cta ? [{ label: cta.label, find: cta.find }] : [],
      host: wrap.parentElement || root, before: wrap, hide: hides
    };
  }

  function plan() {
    var root = rc();
    if (!root) return null;
    var tab = activeTab();

    if (/نظرة عامة/.test(tab) && zeroStats()) {
      return {
        sig: "home|0",
        title: "مفيش بيانات لسه",
        text: "ابدأ بإضافة أول طالب أو معلم، وبعدها الحصص والرواتب هتتحسب لوحدها.",
        actions: [{ label: "طالب جديد", find: /طالب جديد/ }, { label: "معلم جديد", ghost: true, find: /معلم جديد/ }],
        host: root, before: root.firstChild
      };
    }
    if (/^الطلاب/.test(tab) && tableRows() === 0) {
      return listPlan(root, "students", "مفيش طلاب لسه", "أضف أول طالب بالأسم والرقم، وتقدر تسجّل له حصص واشتراكات.", { label: "طالب جديد", find: /طالب جديد/ });
    }
    if (/^المعلمون/.test(tab) && tableRows() === 0) {
      return listPlan(root, "teachers", "مفيش معلمين لسه", "أضف أول معلم، وبعدها تقدر تحدد له حصص ورواتب.", { label: "معلم جديد", find: /معلم جديد/ });
    }
    if (/^(الحصص|الاشتراكات|التقارير|الصور)/.test(tab) && tableRows() === 0 && !hasEmptyText(root)) {
      return {
        sig: "tab|" + tab,
        title: "مفيش بيانات في «" + tab + "» لسه",
        text: "أول ما تضيف طلاب ومعلمين وتحسب حصص، البيانات هتظهر هنا.",
        actions: [],
        host: root, before: root.firstChild
      };
    }
    return null;
  }

  function run() {
    var root = rc();
    if (!root) return;
    var p = null;
    try { p = plan(); } catch (e) { p = null; }

    var existing = root.querySelector("[data-nur-empty-state='1']");
    if (!p) {
      /* الراوتر بيعيد رسم الشاشة لثواني — منشيلش الكارت غير لو الحالة فضلت فاضية كذا لفة */
      nullTicks++;
      if (nullTicks < 6) return;
      if (existing) existing.parentNode.removeChild(existing);
      unhideAll();
      return;
    }
    nullTicks = 0;
    if (existing && existing.getAttribute("data-sig") === p.sig && p.host.contains(existing) && existing.nextElementSibling === p.before) return;
    if (existing) existing.parentNode.removeChild(existing);
    unhideAll();
    var c = card(p.title, p.text, p.actions);
    c.setAttribute("data-sig", p.sig);
    if (p.hide) (Array.isArray(p.hide) ? p.hide : [p.hide]).forEach(hideEl);
    p.host.insertBefore(c, p.before || null);
  }

  /* تاب الحصص: التطبيق عنده صندوق فاضي في مكان الجدول — بنسيب صندوقه وبس، ونضيف زرار «حصة جديدة» جواه */
  function lessonCta() {
    if (!/^الحصص/.test(activeTab())) return;
    var root = rc();
    if (!root) return;
    var leaf = [].slice.call(root.querySelectorAll("div,p,span")).filter(function (e) {
      return e.children.length === 0 && /لا توجد حصص مسجلة/.test((e.textContent || "").trim());
    })[0];
    if (!leaf) return;
    var box = leaf.parentElement;
    if (!box || box.querySelector("[data-nur-lesson-cta]")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("data-nur-lesson-cta", "1");
    b.textContent = "حصة جديدة";
    b.style.cssText = "margin-top:10px;border:1px solid #c9a227;background:#c9a227;color:#fff;border-radius:12px;padding:10px 16px;font-family:inherit;font-size:13px;font-weight:800";
    b.onclick = function () { clickByLabel(/حصة جديدة/); };
    box.appendChild(b);
  }

  function boot() {
    css();
    run();
    setInterval(function () { run(); lessonCta(); }, 700);
    window.addEventListener("hashchange", function () { setTimeout(run, 150); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
