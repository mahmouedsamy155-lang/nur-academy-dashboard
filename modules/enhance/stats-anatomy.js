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
    ".home-stats .stat-card .stat-label{font-size:11px!important;line-height:1.3!important;margin:0!important}",
    ".home-stats .stat-card .stat-number{font-size:16px!important;line-height:1.15!important;margin:1px 0 0!important;font-weight:700!important}",
    ".home-stats .stat-card .stat-hint{font-size:11px!important;line-height:1.25!important;margin:1px 0 0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}",
    ".home-stats .stat-card .min-w-0{min-width:0!important;overflow:hidden!important}"
  ].join("\n");
  function css() { if (document.getElementById("nur-stats-anat")) return; var s = document.createElement("style"); s.id = "nur-stats-anat"; s.textContent = CSS; document.head.appendChild(s); }
  css();
})();
