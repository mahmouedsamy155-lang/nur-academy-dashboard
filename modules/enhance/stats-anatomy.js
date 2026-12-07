/* stats-anatomy.js — كروت الإحصاء زي القديم: مفيش أيقونات، ١١٤×٨٢ اللي ليه سطر شرح،
   و١١٤×٦٦ اللي لابل + رقم بس، والرقم جوّه الكارت. */
(function () {
  "use strict";
  if (window.__nurStatsAnatomy) return;
  window.__nurStatsAnatomy = true;
  var CSS = [
    ".home-stats .stat-card{height:82px!important;min-height:82px!important;max-height:82px!important;padding:7px 9px!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:0!important;overflow:hidden!important}",
    ".home-stats .stat-card:not(:has(.stat-hint)){height:66px!important;min-height:66px!important;max-height:66px!important}",
    ".home-stats .stat-card .stat-icon{display:none!important}",
    ".home-stats .stat-card .stat-label{font-size:11px!important;line-height:1.3!important;margin:0!important;white-space:nowrap!important;letter-spacing:-0.2px!important;font-weight:400!important}",
    ".home-stats .stat-card .stat-number{font-size:16px!important;line-height:1.15!important;margin:1px 0 0!important;font-weight:700!important;font-family:Tajawal,Cairo,system-ui,sans-serif!important}",
    ".home-stats .stat-card .stat-hint{font-size:11px!important;line-height:1.25!important;margin:1px 0 0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}",
    ".home-stats .stat-card .min-w-0{min-width:0!important;overflow:hidden!important}",
    ".command-dock-action{display:none!important}",
    ".route-content .card-elegant.items-center{height:82px!important;min-height:82px!important;max-height:82px!important;padding:5px 9px!important;overflow:hidden!important}",
    ".route-content .card-elegant.items-center p{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin:0!important}",
    ".route-content .card-elegant.items-center p:first-child{font-size:11px!important;line-height:1.3!important;font-weight:400!important}",
    ".route-content .card-elegant.items-center p+p{font-size:15px!important;line-height:1.05!important;font-weight:700!important;margin-top:1px!important}",
    ".nur-fab-rep{display:none!important}",
    ".nur-ov .route-content .card-elegant.items-center{height:134px!important;min-height:134px!important;max-height:134px!important;padding:10px 5px!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:4px!important;overflow:hidden!important}",
    ".nur-ov .route-content .card-elegant.items-center svg{width:20px!important;height:20px!important}",
    ".nur-ov .route-content .card-elegant.items-center .stat-icon{width:34px!important;height:34px!important;display:flex!important;align-items:center!important;justify-content:center!important}",
    ".nur-ov .route-content .card-elegant.items-center p:first-child{font-size:12px!important;height:34px!important;min-height:34px!important;display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;line-height:1.3!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;word-break:break-word!important;max-width:100%!important}",
    ".nur-ov .route-content .card-elegant.items-center > div.min-w-0{display:flex!important;flex-direction:column!important;flex:1 1 auto!important;width:100%!important;min-width:0!important}",
    ".nur-ov .route-content .card-elegant.items-center p+p{font-size:16px!important;line-height:1.15!important;font-weight:700!important;margin-top:auto!important}"
  ].join("\n");
  function css() { if (document.getElementById("nur-stats-anat")) return; var s = document.createElement("style"); s.id = "nur-stats-anat"; s.textContent = CSS; document.head.appendChild(s); }
  css();

  var ORDER = [
    ["الطلاب النشطون", 1], ["المعلمون النشطون", 2], ["الأكاديميات النشطة", 3],
    ["حصص اليوم", 4], ["أقرب حصة", 5], ["الأرباح المتوقعة اليوم", 6],
    ["أرباح اليوم", 7], ["أرباح الأسبوع", 8], ["أرباح الشهر", 9]
  ];
  function order() {
    var cards = document.querySelectorAll(".home-stats .stat-card");
    for (var i = 0; i < cards.length; i++) {
      var lab = cards[i].querySelector(".stat-label");
      var t = lab ? (lab.textContent || "").trim() : "";
      for (var j = 0; j < ORDER.length; j++) {
        if (t === ORDER[j][0]) { cards[i].style.setProperty("order", String(ORDER[j][1]), "important"); break; }
      }
    }
  }
  function ovClass() {
    var t = document.querySelector('.route-content button[role=tab][aria-selected="true"]');
    var on = t && (t.textContent || "").trim() === "نظرة عامة";
    document.documentElement.classList.toggle("nur-ov", !!on);
  }

  function strip() {
    ovClass();
    var dock = document.querySelectorAll(".command-dock-action, .command-dock");
    for (var di = 0; di < dock.length; di++) if (dock[di].parentNode) dock[di].parentNode.removeChild(dock[di]);
    var ic = document.querySelectorAll(".home-stats .stat-card .stat-icon");
    for (var i = 0; i < ic.length; i++) if (ic[i].parentNode) ic[i].parentNode.removeChild(ic[i]);
    var h = location.hash || "";
    if (h === "" || h === "#/" || h === "#/home") {
      var pg = document.querySelector(".home-page");
      if (pg) pg.style.setProperty("padding-bottom", "96px", "important");
    }
  }
  function watchOrder() {
    try {
      new MutationObserver(function () { order(); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "class"] });
    } catch (e) { }
  }
  function boot() { strip(); setInterval(strip, 1200); order(); watchOrder(); setInterval(order, 1200); window.addEventListener("hashchange", function () { setTimeout(order, 400); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
