/* color-wall.js — بنود ٤٧ و٥٢: مربعات الألوان في نوافذ الطالب/المعلم/الأكاديمية
   أصغر، في شبكة منتظمة، ومرتّبة كدرجات متتابعة (من الفاتح للغامق) مش بلوكات مسطّحة. */
(function () {
  "use strict";
  if (window.__nurColorWall) return;
  window.__nurColorWall = true;

  var CSS = [
    ".nur-colwall{display:grid!important;grid-template-columns:repeat(10,18px)!important;gap:4px!important;justify-content:center!important;align-items:center!important;width:auto!important;max-width:100%!important;margin:6px 0 0!important;padding:0!important}",
    ".nur-colwall>button{width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;border-radius:6px!important;padding:0!important;margin:0!important;border:1px solid rgba(0,0,0,.12)!important;box-shadow:none!important}",
    ".nur-colwall>button[aria-pressed=true],.nur-colwall>button.on{outline:2px solid #c9a227!important;outline-offset:1px!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-colwall-css")) return;
    var s = document.createElement("style"); s.id = "nur-colwall-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function isSwatch(b) {
    if (b.tagName !== "BUTTON") return false;
    if (b.querySelector("img,svg")) return false;
    var t = (b.textContent || "").trim();
    if (t) return false;
    var r = b.getBoundingClientRect();
    if (r.width < 10 || r.width > 44 || Math.abs(r.width - r.height) > 3) return false;
    var bg = getComputedStyle(b).backgroundColor || "";
    var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return false;
    if (/rgba\([^)]*,\s*0(\.\d+)?\)/.test(bg)) return false;
    var r0 = +m[1], g0 = +m[2], b0 = +m[3];
    if (r0 > 248 && g0 > 248 && b0 > 248) return false; /* أبيض = مش لون */
    return true;
  }

  function lightness(bg) {
    var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return 0.5;
    var r = +m[1] / 255, g = +m[2] / 255, b = +m[3] / 255;
    var f = function (c) { return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function run() {
    css();
    var dialogs = document.querySelectorAll('[role="dialog"]');
    for (var d = 0; d < dialogs.length; d++) {
      var all = dialogs[d].querySelectorAll("button");
      var groups = [];
      var current = null;
      for (var i = 0; i < all.length; i++) {
        var b = all[i];
        if (isSwatch(b)) {
          if (!current || current.parent !== b.parentElement) {
            current = { parent: b.parentElement, items: [] };
            groups.push(current);
          }
          current.items.push(b);
        } else {
          current = null;
        }
      }
      groups.forEach(function (g) {
        if (g.items.length < 6) return;
        if (!g.parent.classList.contains("nur-colwall")) g.parent.classList.add("nur-colwall");
        var sorted = g.items.slice().sort(function (a, b) {
          /* من الفاتح للغامق */
          return lightness(getComputedStyle(b).backgroundColor) - lightness(getComputedStyle(a).backgroundColor);
        });
        for (var k = 0; k < sorted.length; k++) window.__nurSetOrder(sorted[k], String(k + 1));
      });
    }
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 220); }

  function boot() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
