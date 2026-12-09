/* tab-headings.js — عناوين التابات زي القديم */
(function () {
  "use strict";
  if (window.__nurTabHeads) return;
  window.__nurTabHeads = true;

  var RENAME = [
    [/^المعلمون/, "إدارة المعلمين"],
    [/^الطلاب/, "إدارة الطلاب"],
    [/^الاشتراكات/, "الاشتراكات"],
    [/^أسعار الحصص/, "أسعار الحصص حسب الدولة"],
    [/^الأكاديميات|^أكاديميات/, "أكاديميات أخرى"]
  ];

  function main() {
    var m = document.querySelector("main");
    return m && m.querySelectorAll("h1,h2,h3,h4").length ? m : document.body;
  }

  function rename() {
    var hs = main().querySelectorAll("h1,h2,h3,h4");
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      var t = (h.textContent || "").trim();
      if (!t || h.getAttribute("data-nurh") === t) continue;
      for (var j = 0; j < RENAME.length; j++) {
        if (RENAME[j][0].test(t)) {
          if (t !== RENAME[j][1]) {
            h.textContent = RENAME[j][1];
            h.setAttribute("data-nurh", RENAME[j][1]);
          }
          break;
        }
      }
    }
  }

  function hasText(t) {
    var els = main().querySelectorAll("h1,h2,h3,h4");
    for (var i = 0; i < els.length; i++) if ((els[i].textContent || "").trim() === t) return true;
    return false;
  }

  function ensureAcadHead() {
    if (location.hash.indexOf("academies") === -1) return;
    var card = null;
    var ins = main().querySelectorAll("input");
    for (var i = 0; i < ins.length; i++) {
      if ((ins[i].placeholder || "").indexOf("بحث") === 0) {
        card = ins[i].closest("div.rounded-xl");
        if (card) break;
      }
    }
    if (!card) return;
    var par = card.parentNode;
    var prev = card.previousElementSibling;
    if (prev && prev.classList && prev.classList.contains("nur-tab-head")) return;
    var olds = document.querySelectorAll("h3.nur-tab-head");
    for (var k = 0; k < olds.length; k++) olds[k].parentNode.removeChild(olds[k]);
    var h = document.createElement("h3");
    h.textContent = "إدارة الأكاديميات";
    h.className = "nur-tab-head";
    h.style.cssText = "font-family:Amiri,serif;font-size:17px;font-weight:700;margin:0 0 8px;color:#2b2419;text-align:right";
    card.parentNode.insertBefore(h, card);
  }
  function teachersCleanup() {
    if (!/noor/.test(location.hash)) return;
    var mine = document.querySelectorAll("input.nur-search");
    /* مانخفيش بحثنا غير لو التطبيق نفسه عنده خانة بحث ظاهرة (غير بتاعتنا) */
    var nativeSearch = [].slice.call(main().querySelectorAll("input")).some(function (x) {
      return !x.classList.contains("nur-search") && (x.placeholder || "").indexOf("بحث") === 0 && x.offsetParent;
    });
    if (!nativeSearch) mine = [];
    for (var i = 0; i < mine.length; i++) {
      var w = mine[i].closest("div.relative") || mine[i].parentNode;
      if (w && w.style.display !== "none") w.style.display = "none";
    }
    var tbl = main().querySelector("table");
    if (!tbl) return;
    var ths = tbl.querySelectorAll("thead th");
    for (var j = 0; j < ths.length; j++) {
      if ((ths[j].textContent || "").trim() === "تواصل") ths[j].style.width = "34px", ths[j].style.fontSize = "0px";
    }
  }
  function run() { try { rename(); ensureAcadHead(); teachersCleanup(); } catch (e) {} }
  var pend = false;
  function soon() {
    if (pend) return;
    pend = true;
    requestAnimationFrame(function () { pend = false; run(); });
  }
  try {
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
  setInterval(run, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 400); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
