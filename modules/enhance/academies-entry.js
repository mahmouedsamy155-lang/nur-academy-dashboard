/* academies-entry.js — ضمان إن «أكاديمية جديدة» موجودة دايمًا على شاشة أكاديميات،
   وتفتح شيت «بيانات الأكاديمية» الأصلي (مش فورم جديد).
   الزرار بتاعنا حامل ثابت بره حاوية الموديول اللي بتتعاد، وبيدوس على زرار التطبيق نفسه. */
(function () {
  "use strict";
  if (window.__nurAcadEntry) return;
  window.__nurAcadEntry = true;

  var CSS = ".nur-ae{display:flex;gap:8px;margin:8px 0 2px;flex-wrap:wrap}" +
    ".nur-ae button{border:1px solid #c9a227;background:#c9a227;color:#fff;border-radius:12px;padding:10px 14px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}" +
    ".nur-ae button.ghost{background:#fff;color:#96762F}";
  function css() {
    if (document.getElementById("nur-ae-css")) return;
    var s = document.createElement("style"); s.id = "nur-ae-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function tabByText(t) {
    return [].slice.call(document.querySelectorAll(".route-content [role=tab]")).filter(function (e) {
      return (e.textContent || "").trim() === t;
    })[0];
  }
  function appAdd() { return document.querySelector(".ac-btn.pri") || document.querySelector(".ac-btn"); }

  function openRich() {
    var b = appAdd();
    if (b) { b.click(); return; }
    var t = tabByText("الأكاديميات");
    if (!t) return;
    t.click();
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var b2 = appAdd();
      if (b2) { clearInterval(iv); b2.click(); return; }
      if (tries > 12) clearInterval(iv);
      else if (tries % 4 === 0) t.click();
    }, 250);
  }

  function run() {
    if (!/^#\/academies/.test(location.hash || "")) return;
    var root = document.querySelector(".route-content");
    if (!root) return;
    if (root.querySelector("[data-nur-ae]")) return;
    // Never duplicate the app's own button: if .ac-btn exists, drop our bar.
    if (document.querySelector(".ac-btn")) return;
    var bar = document.createElement("div");
    bar.className = "nur-ae";
    bar.setAttribute("data-nur-ae", "1");
    var add = document.createElement("button");
    add.type = "button"; add.textContent = "أكاديمية جديدة"; add.onclick = openRich;
    var mg = document.createElement("button");
    mg.type = "button"; mg.className = "ghost"; mg.textContent = "إدارة الأكاديميات";
    mg.onclick = function () { var t = tabByText("الأكاديميات"); if (t) t.click(); };
    bar.appendChild(add); bar.appendChild(mg);
    root.insertBefore(bar, root.firstChild);
  }

  function boot() {
    css();
    run();
    setInterval(run, 700);
    window.addEventListener("hashchange", function () { setTimeout(run, 200); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
