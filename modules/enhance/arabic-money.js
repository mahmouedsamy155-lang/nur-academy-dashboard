/* arabic-money.js — أرقام الفلوس في كروت الإحصائيات بالأرقام العربية زي القديم: «٠ $»
   نطاق ضيّق: قيم كروت الإحصائيات اللي شكلها رقم + $. مبنلمسش أي رقم تاني في التطبيق. */
(function () {
  "use strict";
  if (window.__nurArabicMoney) return;
  window.__nurArabicMoney = true;
  var MAP = "٠١٢٣٤٥٦٧٨٩";
  var SEL = ".stat-number, p.truncate.text-base.font-bold.sm\\:text-xl";
  var RE = /^[\s\u00a0]*([0-9][0-9.,\u066b\u066c]*)[\s\u00a0]*\$$/;

  function conv(t) {
    var m = t.match(RE);
    if (!m) return null;
    var out = m[1].replace(/[0-9]/g, function (d) { return MAP[+d]; });
    return t.replace(m[1], out);
  }

  function run() {
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.children.length) continue;
      var t = el.textContent || "";
      if (!/[\$]/.test(t) || !/[0-9]/.test(t)) continue;
      var n = conv(t);
      if (n && n !== t) el.textContent = n;
    }
  }

  function sched() { setTimeout(function () { try { run(); } catch (e) { } }, 400); }
  setInterval(function () { try { run(); } catch (e) { } }, 1200);
  window.addEventListener("hashchange", sched);
  if (document.readyState !== "loading") sched(); else document.addEventListener("DOMContentLoaded", sched);
})();
