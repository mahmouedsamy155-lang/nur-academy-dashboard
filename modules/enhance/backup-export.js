/* backup-export.js — «تنزيل نسخة احتياطية»: ملف JSON واحد فيه كل الجداول،
   يتقرأ تاني بـ«استعادة نسخة» من غير أي تحويل. فيه تاريخ الإصدار ورقم البيلد. */
(function () {
  "use strict";
  if (window.__nurBackupExport) return;
  window.__nurBackupExport = true;

  function build() {
    var b = (document.querySelector("[data-build]") || {}).getAttribute
      ? document.querySelector("[data-build]").getAttribute("data-build") : "";
    return (window.__nurDB ? window.__nurDB() : Promise.reject(new Error("no db"))).then(function (db) {
      return new Promise(function (res, rej) {
        var out = {}, tx = db.transaction("rows", "readonly"), st = tx.objectStore("rows");
        var req = st.openCursor();
        req.onsuccess = function (e) {
          var c = e.target.result;
          if (!c) { res(out); return; }
          var r = c.value || {};
          if (r.table && r.value !== undefined) {
            (out[r.table] = out[r.table] || []).push(r.value);
          }
          c.continue();
        };
        req.onerror = function () { rej(req.error); };
      }).then(function (tables) {
        var payload = {
          app: "nur-academy-dashboard",
          build: b || "",
          exportedAt: new Date().toISOString(),
          exportedAtLocal: new Date().toLocaleString("ar-EG"),
          version: 1,
          data: tables
        };
        var counts = {};
        Object.keys(tables).forEach(function (k) { counts[k] = tables[k].length; });
        payload.counts = counts;
        return payload;
      });
    });
  }

  function fileName() {
    var d = new Date();
    function z(n) { return (n < 10 ? "0" : "") + n; }
    return "noor-backup-" + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + "-" +
      z(d.getHours()) + z(d.getMinutes()) + ".json";
  }

  function download() {
    build().then(function (payload) {
      var txt = JSON.stringify(payload, null, 1);
      var blob = new Blob([txt], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = fileName();
      document.body.appendChild(a); a.click();
      setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 4000);
      window.__nurLastExport = { at: payload.exportedAt, build: payload.build, counts: payload.counts };
      var line = document.getElementById("nur-bk-line");
      if (!line) {
        line = document.createElement("div"); line.id = "nur-bk-line";
        line.style.cssText = "font-size:12px;color:#2f6b3a;background:#eef8ee;border:1px solid #bfe3c6;border-radius:9px;padding:6px 8px;margin-top:6px;direction:rtl";
        var btn = document.getElementById("nur-bk-btn");
        if (btn && btn.parentNode) btn.parentNode.appendChild(line);
      }
      var total = 0; Object.keys(payload.counts).forEach(function (k) { total += payload.counts[k]; });
      line.textContent = "تم تنزيل النسخة: " + total + " سجل في " + Object.keys(payload.counts).length + " جدول — " + payload.exportedAtLocal;
    }).catch(function (e) {
      window.__nurBackupErr = String((e && e.message) || e);
      try { console.error("[backup] export", e); } catch (_) {}
    });
  }

  function attach() {
    if (document.getElementById("nur-bk-btn")) return;
    var target = null;
    var bs = document.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var x = (bs[i].textContent || "").replace(/\s+/g, " ").trim();
      if (x.indexOf("استعادة نسخة") === 0 || x.indexOf("استيراد") === 0) { target = bs[i]; break; }
    }
    if (!target || !target.parentNode) return;
    var b = document.createElement("button");
    b.id = "nur-bk-btn";
    b.type = "button";
    b.textContent = "تنزيل نسخة احتياطية";
    b.style.cssText = (target.getAttribute("style") || "") + ";margin-inline-start:8px";
    b.className = target.className || "";
    b.onclick = download;
    target.parentNode.insertBefore(b, target.nextSibling);
  }

  function tick() { try { attach(); } catch (e) { } }
  function soon() { setTimeout(tick, 800); }
  document.addEventListener("DOMContentLoaded", soon);
  window.addEventListener("hashchange", soon);
  var iv = setInterval(tick, 2500);
  setTimeout(function () { clearInterval(iv); }, 120000);
  window.__nurBackupExportRun = download;
  window.__nurBackupBuild = build;
})();
