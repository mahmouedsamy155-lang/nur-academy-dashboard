/* demo-cleanup.js — تنظيف البيانات التجريبية اللي اتزرعت أثناء اختباراتي.
   مفيش أي زرع ولا حذف تلقائي: الزرار بيعدّ الصفوف اللي عليها بصمة الزرع
   (معرّفات ac1/t1/s<n>/sub<n>/L<n> مع أسماء «طالب n»/«معلم n») وبيوري العدد،
   والحذف بيحصل بس بعد تأكيد المستخدم. */
(function () {
  "use strict";
  if (window.__nurDemoCleanup) return;
  window.__nurDemoCleanup = true;

  var DIG = "[0-9\u0660-\u0669]";
  var RE_STU_NAME = new RegExp("^طالب\\s*" + DIG + "+$");
  var RE_TEA_NAME = new RegExp("^معلم\\s*" + DIG + "+$");

  function db() { return new Promise(function (res, rej) { window.__nurDB().then(res, rej); }); }

  function isSeed(r) {
    if (!r || !r.value) return false;
    var v = r.value, id = String(v.id || "");
    var t = r.table;
    if (t === "academies") return id === "ac1";
    if (t === "teachers") return id === "t1" && RE_TEA_NAME.test(String(v.name || ""));
    if (t === "students") return /^s\d+$/.test(id) && RE_STU_NAME.test(String(v.name || ""));
    if (t === "subscriptions") return /^sub\d+$/.test(id) && /^s\d+$/.test(String(v.student_id || ""));
    if (t === "lessons") return /^L\d+$/.test(id) && /^s\d+$/.test(String(v.student_id || ""));
    return false;
  }

  function scan() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readonly");
        var q = tx.objectStore("rows").getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }

  function removeKeys(keys) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        keys.forEach(function (k) { st.delete(k); });
        tx.oncomplete = function () { res(keys.length); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function run() {
    scan().then(function (rows) {
      var hit = rows.filter(isSeed);
      if (!hit.length) {
        alert("مفيش صفوف تجريبية في الجهاز.");
        return;
      }
      var byTable = {};
      hit.forEach(function (r) { byTable[r.table] = (byTable[r.table] || 0) + 1; });
      var lines = Object.keys(byTable).map(function (k) { return k + ": " + byTable[k]; }).join("\n");
      if (!confirm("هيتم مسح " + hit.length + " صف تجريبي بس:\n" + lines + "\n\nباقي بياناتك مش هتتلمس. نكمّل؟")) return;
      removeKeys(hit.map(function (r) { return r.key; })).then(function (n) {
        alert("اتمسح " + n + " صف تجريبي. الصفحة هتعيد التحميل.");
        location.reload();
      }, function (e) {
        alert("حصل خطأ أثناء المسح: " + (e && e.message ? e.message : e));
      });
    }, function (e) {
      alert("مش قادر أقرأ قاعدة البيانات: " + (e && e.message ? e.message : e));
    });
  }

  function place() {
    if (document.getElementById("nur-demo-cleanup")) return;
    var btns = Array.prototype.slice.call(document.querySelectorAll("button"));
    var anchor = btns.filter(function (b) {
      var t = (b.textContent || "").replace(/\s+/g, " ").trim();
      return t.indexOf("حفظ نسخة") === 0 && !b.closest("#nur-demo-cleanup");
    })[0];
    if (!anchor || !anchor.parentNode) return;
    var b = document.createElement("button");
    b.id = "nur-demo-cleanup";
    b.type = "button";
    b.textContent = "مسح البيانات التجريبية";
    b.style.cssText = "margin-top:10px;padding:9px 14px;border-radius:10px;border:1px solid #d9a3a3;" +
      "background:#fff5f5;color:#a33;font-size:13px;font-weight:600;cursor:pointer";
    b.addEventListener("click", function (ev) { ev.preventDefault(); run(); });
    anchor.parentNode.insertBefore(b, anchor.nextSibling);
  }

  var t = null;
  new MutationObserver(function () {
    clearTimeout(t); t = setTimeout(place, 300);
  }).observe(document.body, { childList: true, subtree: true });
  setTimeout(place, 1500);
})();
