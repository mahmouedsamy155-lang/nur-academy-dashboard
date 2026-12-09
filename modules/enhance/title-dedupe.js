/* title-dedupe.js — شبكة أمان للعناوين المتكررة.
   عدة موديولات بتضيف عنوان التاب («إدارة الطلاب» / «إدارة المعلمين» / «تسجيل الحصص (٠ حصة معروضة)»)
   وكل واحد بينضّف التاني بعد لحظة، فعلى جهاز بطيء كان العنوان بيظهر ٢–٦ مرات فوق بعض.
   الأصل بيعرض عنوان واحد للتاب. لو ظهر أكتر من عنوان بنفس النص بنخلّي واحد بس ونخفي الباقي،
   ولو الباقي اتشال بنرجّع واحد. */
(function () {
  "use strict";
  if (window.__nurTitleDedupe) return;
  window.__nurTitleDedupe = true;
  var RE = /^(إدارة الطلاب|إدارة المعلمين|تسجيل الحصص|الاشتراكات|الرواتب|إدارة الأكاديميات|الرواتب والاشتراكات|رواتب المعلمين|اشتراكات الطلاب|أرباح الحصص|القرآن|السبورة|الكتاب|تقرير المتابعة|أكاديمية نور الدين|الأكاديميات|التقويم|الإعدادات|الرئيسية)(\s*\([^)]*\))?$/;
  function shown(e) { return !!(e.offsetParent || e.getClientRects().length) && e.getAttribute("data-nur-dup") !== "1"; }
  function run() {
    var rc = document.body;
    if (!rc) return;
    var all = rc.querySelectorAll("h1,h2,h3,h4,[class*=ttl],[class*=head],[class*=title],[class*=count],#nur-acad-h");
    var groups = {}, i;
    for (i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.closest("table,button,[role=tab],[role=dialog],nav")) continue;
      var t = (e.textContent || "").trim();
      if (t.length > 40 || !RE.test(t)) continue;
      /* الأعمق بس: لو فيه ابن بنفس النص بنتجاهل الأب */
      var inner = false;
      for (var c = 0; c < e.children.length; c++) { if (RE.test((e.children[c].textContent || "").trim())) { inner = true; break; } }
      if (inner) continue;
      var base = t.replace(/\s*\(.*$/, "");
      (groups[base] = groups[base] || []).push(e);
    }
    Object.keys(groups).forEach(function (k) {
      var g = groups[k];
      var vis = g.filter(function (e) { return e.getAttribute("data-nur-dup") !== "1" && (e.offsetParent || e.getClientRects().length); });
      if (vis.length > 1) {
        /* نحتفظ بالأولوية لعنصر عنده class (بتاع موديول/الأصل) وبعدين ترتيب الـDOM */
        var keep = vis.filter(function (e) { return (e.getAttribute("class") || "").trim(); })[0] || vis[0];
        vis.forEach(function (e) {
          if (e === keep) return;
          if (!(e.getAttribute("data-nur-dup") === "1" && e.style.getPropertyValue("display") === "none")) {
            e.setAttribute("data-nur-dup", "1");
            e.style.setProperty("display", "none", "important");
          }
        });
      } else if (vis.length === 0) {
        var m = g.filter(function (e) { return e.getAttribute("data-nur-dup") === "1" && e.isConnected; })[0];
        if (m) { m.removeAttribute("data-nur-dup"); m.style.removeProperty("display"); }
      }
    });
  }
  var pend = false;
  function soon() { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; try { run(); } catch (e) { } }); }
  var last = 0, trail = 0;
  function boot() {
    /* Observer أصلي: بيشتغل قبل الرسم في نفس الإطار (الملفّف بيتأخر إطار) */
    new (window.__NativeMO || MutationObserver)(function (recs) {
      /* تغييرات جوه الجداول مالهاش علاقة بالعناوين */
      var rel = false;
      for (var q = 0; q < recs.length; q++) { var tg = recs[q].target; var el = tg.nodeType === 1 ? tg : tg.parentElement; if (el && !el.closest("table")) { rel = true; break; } }
      if (!rel) return;
      /* أول تغيير يتنفّذ فوراً (قبل الرسم)، والباقي مجمّع كل ٨٠ms كحد أقصى */
      var now = Date.now();
      if (true) { last = now; try { run(); } catch (e) { } }
      else if (!trail) trail = setTimeout(function () { trail = 0; last = Date.now(); try { run(); } catch (e) { } }, 80);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("hashchange", soon);
    soon();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
