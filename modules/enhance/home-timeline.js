/* home-timeline.js — بند ٤٢: السجل الزمني في الرئيسية = آخر خمس حاجات بس،
   وكل سطر يقول عمل إيه على مين. بنقرا نفس جدول activity اللي التطبيق بيقرا منه. */
(function () {
  "use strict";
  if (window.__nurHomeTimeline) return;
  window.__nurHomeTimeline = true;

  var LIMIT = 5;
  var CSS = [
    ".nur-tl{display:flex!important;flex-direction:column!important;gap:6px!important;padding:4px 0 0!important}",
    ".nur-tl-row{display:flex;align-items:flex-start;gap:8px;border:1px solid var(--border);border-radius:10px;padding:8px 10px;background:#fff}",
    ".nur-tl-ic{width:24px;height:24px;border-radius:9999px;background:rgba(201,162,39,.14);color:#8a6d1f;display:inline-flex;align-items:center;justify-content:center;flex:none;font-size:11px;font-weight:700}",
    ".nur-tl-t{font-size:12.5px;font-weight:600;color:var(--foreground);line-height:1.35}",
    ".nur-tl-d{font-size:10.5px;color:var(--muted-foreground);margin-top:1px}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-tl-css")) return;
    var s = document.createElement("style"); s.id = "nur-tl-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function loadActivity() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          var rows = (q.result || []).filter(function (r) { return r.table === "activity"; }).map(function (r) { return r.value || {}; });
          rows.sort(function (a, b) { return String(b.at || "").localeCompare(String(a.at || "")); });
          res(rows.slice(0, LIMIT));
        };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  var MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  /* أرقام لاتينية دايمًا في السجل والتواريخ — القاعدة: عربي بس جوه المصحف والتسميع وMP3 */
  function fmt(at) {
    if (!at) return "";
    var d = new Date(at);
    if (isNaN(d.getTime())) return String(at);
    var h = d.getHours(), m = d.getMinutes();
    var hh = h % 12; if (hh === 0) hh = 12;
    var mm = (m < 10 ? "0" : "") + m;
    return d.getDate() + " " + MONTHS[d.getMonth()] + " · " + hh + ":" + mm + " " + (h < 12 ? "ص" : "م");
  }
  function iconFor(t) {
    if (/حضور/.test(t)) return "ح";
    if (/غياب/.test(t)) return "غ";
    if (/طالب/.test(t)) return "ط";
    if (/معلم/.test(t)) return "م";
    if (/حصة/.test(t)) return "ة";
    return "•";
  }

  var host = null, sig = "";

  function hideAppList(card, h) {
    var kids = card.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.id === "nur-tl-box") continue;
      if (k.contains(h)) continue;
      k.style.setProperty("display", "none", "important");
    }
  }

  function run() {
    var h = null, els = document.querySelectorAll(".home-page *");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length === 0 && ((e.textContent || "").trim() === "السجل الزمني")) { h = e; break; }
    }
    if (!h) return;
    var card = h.closest("div.rounded-xl");
    if (!card) return;
    loadActivity().then(function (rows) {
      if (!rows.length) return;
      var s = JSON.stringify(rows.map(function (r) { return [r.id, r.at, r.action]; }));
      var box = card.querySelector("#nur-tl-box");
      if (s !== sig || !box) {
        sig = s;
        if (box) box.parentNode.removeChild(box);
        box = ce("div", "nur-tl");
        box.id = "nur-tl-box";
        rows.forEach(function (r) {
          var t = String(r.action || r.label || "").trim();
          var row = ce("div", "nur-tl-row");
          row.appendChild(ce("span", "nur-tl-ic", iconFor(t)));
          var body = ce("div");
          body.appendChild(ce("div", "nur-tl-t", t || "نشاط"));
          var sub = [r.entity ? String(r.entity) : "", fmt(r.at)].filter(Boolean).join(" · ");
          if (sub) body.appendChild(ce("div", "nur-tl-d", sub));
          row.appendChild(body);
          box.appendChild(row);
        });
        card.appendChild(box);
      }
      hideAppList(card, h);
    }).catch(function () { });
  }

  var p = null;
  function schedule() { if (p) return; p = setTimeout(function () { p = null; try { run(); } catch (e) { } }, 250); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
