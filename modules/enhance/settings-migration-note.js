/* settings-migration-note.js — سطر واحد في الإعدادات يقول إن البيانات اتحوّلت، وعدد السجلات وتاريخها.
   بيقرا علامة الترحيل اللي كتبها legacy-migrate.js. مفيش كتابة، عرض بس. */
(function () {
  "use strict";
  if (window.__nurMigNote) return;
  window.__nurMigNote = true;

  var AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.getDate() + " " + AR[d.getMonth()] + " " + d.getFullYear();
  }

  function box(info) {
    var el = document.createElement("div");
    el.id = "nur-mig-note";
    el.style.cssText = "margin:12px 0;padding:12px 14px;border:1px solid #e6dcc3;border-radius:10px;background:#fbf7ec;color:#3d3527;font-size:13px;line-height:1.7";
    var n = info && typeof info.total === "number" ? info.total : 0;
    var when = info && info.at ? fmtDate(info.at) : "";
    el.textContent = "تم تحويل بياناتك: " + n + " سجل" + (when ? " · " + when : "");
    return el;
  }

  function onSettings() {
    var p = location.hash.replace(/^#/, "") || location.pathname;
    return /settings/.test(p);
  }

  function paint() {
    if (!onSettings()) return;
    if (document.getElementById("nur-mig-note")) return;
    var host = document.querySelector(".route-content") || document.querySelector("main");
    if (!host) return;
    if (!window.__nurDB) return;
    window.__nurDB().then(function (d) {
      try {
        var tx = d.transaction("rows", "readonly");
        var g = tx.objectStore("rows").get("meta:legacy-migrated-v1");
        g.onsuccess = function () {
          var row = g.result;
          if (!row || !row.value || !row.value.done) return;
          if (document.getElementById("nur-mig-note")) return;
          var host2 = document.querySelector(".route-content") || document.querySelector("main");
          if (!host2) return;
          host2.insertBefore(box(row.value.info), host2.firstChild);
        };
      } catch (e) { }
    }).catch(function () { });
  }

  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; try { paint(); } catch (e) { } }, 500); }
  window.addEventListener("hashchange", soon);
  window.addEventListener("nur-data-changed", soon);
  document.addEventListener("DOMContentLoaded", soon);
  setTimeout(soon, 1500);
  var mo = new MutationObserver(soon);
  setTimeout(function () { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) { } }, 1200);
})();
