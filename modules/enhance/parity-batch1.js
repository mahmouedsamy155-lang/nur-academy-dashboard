/* parity-batch1.js — دفعة تطابق مع القديم:
   ١) عناوين: «الآيات MP3» ← «الآيات إلى MP3» · «شهادة التقدير» ← «شهادات التقدير».
   ٢) المهام: ترتيب الأزرار القديم = الأقسام · السجل · مهمة جديدة.
   ٣) كارت «حصص اليوم» في الرئيسية: القديم رقم بس، من غير شرطة تحته. */
(function () {
  "use strict";
  if (window.__nurParityBatch1) return;
  window.__nurParityBatch1 = true;

  var TITLES = {
    "الآيات MP3": "الآيات إلى MP3",
    "شهادة التقدير": "شهادات التقدير"
  };

  function fixTitles() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n, hits = [];
    while ((n = w.nextNode())) {
      var t = (n.nodeValue || "").trim();
      if (TITLES.hasOwnProperty(t)) hits.push(n);
    }
    for (var i = 0; i < hits.length; i++) {
      var node = hits[i];
      node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), TITLES[node.nodeValue.trim()]);
    }
  }

  function fixTasks() {
    var act = document.querySelector(".route-content .nur-hd-act");
    if (!act) return;
    var add = act.querySelector(".nur-add2");
    var others = [].slice.call(act.children).filter(function (b) { return b !== add; });
    if (!add || others.length < 2) return;
    /* القديم: الأقسام · السجل · مهمة جديدة */
    var order = others.concat([add]);
    var sig = order.map(function (b) { return b.textContent.trim(); }).join("|");
    if (act.getAttribute("data-nur-order") === sig && act.lastElementChild === add) return;
    for (var i = 0; i < order.length; i++) act.appendChild(order[i]);
    act.setAttribute("data-nur-order", sig);
  }

  function fixTodayHint() {
    var cards = document.querySelectorAll(".home-stats .stat-card");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var lab = c.querySelector(".stat-label");
      if (!lab || !/حصص اليوم/.test(lab.textContent || "")) continue;
      var hint = c.querySelector(".stat-hint");
      if (hint && hint.style.display !== "none") hint.style.setProperty("display", "none", "important");
    }
  }

  function run() {
    try { fixTitles(); } catch (e) { }
    try { fixTasks(); } catch (e) { }
    try { fixTodayHint(); } catch (e) { }
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; run(); }, 200);
  }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
