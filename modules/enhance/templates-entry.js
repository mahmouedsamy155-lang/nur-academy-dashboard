/* templates-entry.js — مدخل ظاهر لـ«قوالب الرسائل».
   الشاشة موجودة وبتشتغل (academy-templates.js) لكن مدخلها الوحيد تاب «نظام الأكاديمية»
   في شريط #/noor اللي بيسكرول — فالمستخدم مش بيلاقيه. هنا زرار واضح في #/academies
   بيفتح التاب نفسه (مفيش شاشة جديدة، مفيش نص جديد). */
(function () {
  "use strict";
  if (window.__nurTplEntry) return;
  window.__nurTplEntry = true;

  var css = document.createElement("style");
  css.id = "nur-tpl-entry-css";
  css.textContent =
    "#nur-tpl-bar{margin:0 0 12px;display:flex;gap:8px;flex-wrap:wrap}" +
    "#nur-tpl-bar button{height:44px;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #e3c158;" +
    "background:#fffdf8;color:#7a5c14;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px}";
  document.head.appendChild(css);

  function openTemplates() {
    if (!/^#\/noor/.test(location.hash || "")) location.hash = "#/noor";
    var tries = 0;
    (function find() {
      tries++;
      var tabs = [].slice.call(document.querySelectorAll('[role="tab"],button'));
      var t = tabs.filter(function (b) { return (b.textContent || "").trim() === "نظام الأكاديمية"; })[0];
      if (t) { t.click(); return; }
      if (tries < 25) setTimeout(find, 200);
    })();
  }

  function bar() {
    if (!/^#\/academies/.test(location.hash || "")) {
      var old = document.getElementById("nur-tpl-bar");
      if (old) old.remove();
      return;
    }
    var main = document.querySelector(".route-content") || document.querySelector("main");
    if (!main || document.getElementById("nur-tpl-bar")) return;
    var el = document.createElement("div");
    el.id = "nur-tpl-bar";
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "قوالب الرسائل";
    b.onclick = openTemplates;
    el.appendChild(b);
    var anchor = document.getElementById("nur-acnew-bar");
    if (anchor && anchor.parentNode === main) main.insertBefore(el, anchor.nextSibling);
    else main.insertBefore(el, main.firstChild);
  }

  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(bar, 180); })
    .observe(document.body, { childList: true, subtree: true });
  [700, 1600, 3000].forEach(function (d) { setTimeout(bar, d); });
  window.addEventListener("hashchange", function () { setTimeout(bar, 200); });
})();
