/* empty-states.js — كارت «مفيش بيانات لسه» بدل شاشة فاضية، مع أزرار سريعة.
   بيقرا الشاشة الحالية من التاب النشط، وبيستخدم أزرار التطبيق نفسها (مش بيخترع منطق). */
(function () {
  "use strict";
  if (window.__nurEmptyStates) return;
  window.__nurEmptyStates = true;

  var CSS = [
    ".nur-empty{background:#fffdf7;border:1px dashed #dcc98c;border-radius:16px;padding:16px 14px;margin:12px;text-align:center}",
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

  function activeTab() {
    var t = document.querySelector(".nur-tabs-sticky [aria-selected='true'], .nur-tabs-sticky .active, [role=tab][aria-selected='true']");
    return t ? (t.textContent || "").trim() : "";
  }
  function rc() { return document.querySelector(".route-content"); }
  function rows() { return document.querySelectorAll(".route-content table tbody tr").length; }
  function zeroStats() {
    var nums = [];
    document.querySelectorAll(".route-content .nsc, .route-content [class*=stat], .route-content .card").forEach(function () {});
    var txt = (document.querySelector(".route-content") || {}).innerText || "";
    var m = txt.match(/[٠-٩0-9]+/g) || [];
    nums = m.map(function (x) { return x.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); });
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
        b.onclick = function () { if (!clickByLabel(a.find)) { /* مفيش زر مطابق: منعملش حاجة */ } };
        row.appendChild(b);
      });
      w.appendChild(row);
    }
    return w;
  }

  var lastKey = "";
  function run() {
    var root = rc();
    if (!root) return;
    var tab = activeTab();
    var key = tab + "|" + rows() + "|" + root.innerText.length;
    var existing = root.querySelector("[data-nur-empty-state='1']");
    if (existing) existing.parentNode.removeChild(existing);

    var plan = null;
    if (/نظرة عامة/.test(tab) && zeroStats()) {
      plan = {
        title: "مفيش بيانات لسه",
        text: "ابدأ بإضافة أول طالب أو معلم، وبعدها الحصص والرواتب هتتحسب لوحدها.",
        actions: [{ label: "طالب جديد", find: /طالب جديد/ }, { label: "معلم جديد", ghost: true, find: /معلم جديد/ }]
      };
    } else if (/^الطلاب/.test(tab) && rows() === 0 && !/لا يوجد|مفيش/.test(root.innerText || "")) {
      plan = { title: "مفيش طلاب لسه", text: "أضف أول طالب بالأسم والرقم، وتقدر تسجّل له حصص واشتراكات.", actions: [{ label: "طالب جديد", find: /طالب جديد/ }] };
    } else if (/^المعلمون/.test(tab) && rows() === 0 && !/لا يوجد|مفيش/.test(root.innerText || "")) {
      plan = { title: "مفيش معلمين لسه", text: "أضف أول معلم، وبعدها تقدر تحدد له حصص ورواتب.", actions: [{ label: "معلم جديد", find: /معلم جديد/ }] };
    } else if (/^(الحصص|الرواتب|الاشتراكات|التقارير|الصور)/.test(tab) && rows() === 0 && !/الرواتب/.test(tab) && !/لا يوجد|مفيش/.test(root.innerText || "")) {
      plan = { title: "مفيش بيانات في «" + tab + "» لسه", text: "أول ما تضيف طلاب ومعلمين وتحسب حصص، البيانات هتظهر هنا.", actions: [] };
    }
    if (!plan || key === lastKey) { if (!plan) lastKey = key; return; }
    lastKey = key;
    var c = card(plan.title, plan.text, plan.actions);
    root.insertBefore(c, root.firstChild);
  }

  function boot() {
    css();
    run();
    setInterval(run, 700);
    window.addEventListener("hashchange", function () { lastKey = ""; setTimeout(run, 200); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
