/* home-pro.js — تنفيذ ملاحظات فيديو الرئيسية:
   ١) إزالة زر «رسائل واتساب»  ٢) إزالة زر «أمر صوتي»
   ٣) تسع كروت إحصائية في شبكة ٣×٣ بالترتيب المطلوب
   ٤) لوحة الأدوات الاثنا عشر فوق الكروت
   ٥) إزالة أي سبينر تحميل عالق فوق الشاشة */
(function () {
  "use strict";
  if (window.__nurHomePro) return;
  window.__nurHomePro = true;

  var ORDER = [
    "الطلاب النشطون", "المعلمون النشطون", "الأكاديميات النشطة",
    "حصص اليوم", "أقرب حصة", "الأرباح المتوقعة اليوم",
    "أرباح اليوم", "أرباح الأسبوع", "أرباح الشهر"
  ];

  var CSS = [
    ".home-stats{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:.5rem!important}",
    ".home-stats .stat-card{padding:.6rem .5rem!important;min-height:0!important;border-radius:1.1rem!important;text-align:center}",
    ".home-stats .stat-card .stat-icon{width:30px!important;height:30px!important;padding:.3rem!important;margin:0 auto .35rem!important;border-radius:.75rem!important}",
    ".home-stats .stat-card .stat-icon svg{width:17px!important;height:17px!important}",
    ".home-stats .stat-label{font-size:.63rem!important;line-height:1.25!important;font-weight:600!important;display:block}",
    ".home-stats .stat-number{font-size:1.05rem!important;line-height:1.3!important;margin-top:.15rem!important;display:block}",
    ".home-stats .stat-hint{font-size:.55rem!important;line-height:1.2!important;margin-top:.15rem!important;opacity:.85}",
    "button.wa-fab{display:none!important}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("nur-home-pro-css")) return;
    var s = document.createElement("style");
    s.id = "nur-home-pro-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* شيل الزرار بالـCSS (button.wa-fab{display:none}) مش بـremoveChild:
     إزالة عنصر بيملكه React بتخلي React يعيد رسم الشاشة، وده كان بيعمل حلقة كل ~٠٫٩ث. */
  function killFab() { }

  function killMic() {
    var btns = document.querySelectorAll(".home-page button");
    for (var i = 0; i < btns.length; i++) {
      var t = (btns[i].textContent || "").trim();
      if (t.indexOf("أمر صوتي") > -1 && btns[i].parentNode) { btns[i].parentNode.removeChild(btns[i]); return; }
    }
  }

  function reorderStats() {
    var grid = document.querySelector(".home-stats");
    if (!grid) return;
    var cards = [].slice.call(grid.querySelectorAll(".stat-card"));
    if (cards.length < 2) return;
    var byLabel = {};
    cards.forEach(function (c) {
      var l = c.querySelector(".stat-label");
      var k = l ? (l.textContent || "").trim() : "";
      if (k) byLabel[k] = c;
    });
    var out = [];
    ORDER.forEach(function (k) { if (byLabel[k]) out.push(byLabel[k]); });
    cards.forEach(function (c) { if (out.indexOf(c) === -1) out.push(c); });
    var changed = out.some(function (c, i) { return cards[i] !== c; });
    if (!changed) return;
    out.forEach(function (c) { grid.appendChild(c); });
  }

  function toolsAboveStats() {
    var page = document.querySelector(".home-page");
    var stats = document.querySelector(".home-stats");
    if (!page || !stats) return;
    var tools = page.querySelector(".tools-grid");
    if (!tools) return;
    var section = tools.parentNode;
    while (section && section !== page && !String(section.className || "").match(/space-y/)) {
      section = section.parentNode;
    }
    if (!section || section === page) section = tools.parentNode;
    if (section === stats) return;
    if (stats.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_PRECEDING) return;
    stats.parentNode.insertBefore(section, stats);
  }

  function killStuckSpinner() {
    var spins = document.querySelectorAll(".animate-spin");
    for (var i = 0; i < spins.length; i++) {
      var s = spins[i];
      var host = s.parentElement;
      if (!host) continue;
      var cs = getComputedStyle(host);
      var overlay = (cs.position === "fixed" || cs.position === "absolute") && host.getBoundingClientRect().height > 80;
      if (overlay) host.style.display = "none";
    }
  }

  function run() {
    injectCss();
    killFab();
    killMic();
    toolsAboveStats();
    reorderStats();
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(run, 60); }

  function start() {
    run();
    setTimeout(killStuckSpinner, 1200);
    setTimeout(killStuckSpinner, 2600);
    var root = document.getElementById("root");
    if (!root) return;
    new MutationObserver(function () { schedule(); }).observe(root, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
