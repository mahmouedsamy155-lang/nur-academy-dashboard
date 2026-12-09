/* parity-cuts.js — حاجات مش موجودة في القديم فبتتشال من واجهتنا (بند: «لو مش في القديم، متضيفهوش»).
   ملاحظة: «تسجيل صرف» **موجود في القديم** (FinanceWorkspace: title:"تسجيل صرف" على صف المستحق
   → X("salary",…))، فاتشال من قائمة القص — كان بيخفي الزرار ٠×٠ ويمنع تسجيل صرف راتب. */
(function () {
  "use strict";
  if (window.__nurParityCuts) return;
  window.__nurParityCuts = true;
  var CUT = [];
  var CSS = [
    ".card-elegant .stat-label,.card-elegant [class*=label]{font-size:12px!important;font-weight:400!important;line-height:16.8px!important;min-height:34px!important;display:flex!important;align-items:center!important}",
    ".card-elegant .stat-value,.card-elegant [class*=value]{font-size:15px!important;font-weight:700!important;color:oklch(0.26 0.02 70)!important}",
    ".card-elegant .stat-icon{width:20px!important;height:20px!important;min-width:20px!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;color:#c9a227!important}",
    ".card-elegant .stat-icon svg{width:20px!important;height:20px!important}",
    ".card-elegant [class*=value],.card-elegant .stat-value,.nsc-num,.nur-ov [class*=value]{font-family:'Tajawal','Cairo','Segoe UI',system-ui,sans-serif!important}",
    "header img,img[alt=\"شعار\"],img[alt=\"logo\"]{object-fit:cover!important;object-position:center!important}",
    "header img{width:40px!important;height:48px!important;object-fit:contain!important}",
    "img.size-12[alt=\"شعار\"],img[alt=\"شعار\"].size-12{width:128px!important;height:144px!important;object-fit:contain!important}"
  ].join("\n");
  function css() {
    if (document.getElementById("nur-cuts-css")) return;
    var s = document.createElement("style"); s.id = "nur-cuts-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  var LOGO = "./assets/noor-logo.jpg";
  function swapLogo() {
    var imgs = document.querySelectorAll('header img,img[alt="شعار"]');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      var src = im.getAttribute("src") || "";
      if (src.indexOf("data:image") === 0 && im.getAttribute("data-nur-logo") !== "1") {
        im.setAttribute("data-nur-logo", "1");
        im.setAttribute("src", LOGO);
      }
    }
  }
  function calTabs() {
    var h = location.hash || "";
    if (h.indexOf("#/calendar") !== 0) return;
    var names = ["يومي", "أسبوعي", "شهري"];
    var bs = document.querySelectorAll(".route-content button");
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      var t = (b.textContent || "").trim();
      if (names.indexOf(t) < 0) continue;
      if (b.getAttribute("role") === "tab") continue;
      b.setAttribute("role", "tab");
      /* aria-selected ملك التطبيق — بنكتبهاش من عندنا، كانت بتخلي «يومي» مختار دائمًا
         فيفضل التقويم على العرض اليومي مهما ضغطت */
      if (!b.hasAttribute("aria-selected")) {
        var on = /(^|\s)(bg-gold|bg-primary|active|selected|on)(\s|$)/.test(b.className || "") || b.getAttribute("aria-pressed") === "true";
        if (on) b.setAttribute("aria-selected", "true");
      }
      b.style.cssText += ";border-radius:999px;min-height:34px;padding:0 14px;font-family:inherit;font-size:12.5px;font-weight:600";
    }
  }
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function latinizeStr(t) {
    var out = "";
    for (var i = 0; i < t.length; i++) { var idx = AR.indexOf(t.charAt(i)); out += idx >= 0 ? String(idx) : t.charAt(i); }
    return out;
  }
  function markLatinCounts() {
    var cards = document.querySelectorAll(".card-elegant");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (/[$€£]|ج\.م|ريال|دينار/.test(c.textContent || "")) continue;   /* الفلوس تفضل عربي-هندي */
      var ps = c.querySelectorAll("p,span");
      for (var j = 0; j < ps.length; j++) {
        var e = ps[j];
        if (e.children.length) continue;
        if (!/^[\s]*[\u0660-\u0669\d]+[\s]*$/.test(e.textContent || "")) continue;
        if (e.getAttribute("data-keep-latin") !== "1") {
          e.setAttribute("data-keep-latin", "1");
          var t0 = e.textContent || "";
          if (/[\u0660-\u0669]/.test(t0)) {
            var v0 = "";
            for (var k = 0; k < t0.length; k++) { var ix = "٠١٢٣٤٥٦٧٨٩".indexOf(t0.charAt(k)); v0 += ix >= 0 ? String(ix) : t0.charAt(k); }
            e.textContent = v0;
          }
        }
      }
    }
  }
  function fixLabels() {
    var els = document.querySelectorAll("h1,h2,h3,h4,span,div");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length) continue;
      var t = (e.textContent || "").trim();
      if (t === "أكاديميات أخرى") e.textContent = "أكاديميات";
    }
  }
  function run() {
    try { swapLogo(); } catch (e) { }
    try { fixLabels(); } catch (e) { }
    try { markLatinCounts(); } catch (e) { }
    try { calTabs(); } catch (e) { }
    var els = document.querySelectorAll('button,a,[role="button"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("data-nur-cut") === "1") continue;
      var t = (el.textContent || "").replace(/\s+/g, " ").trim();
      for (var k = 0; k < CUT.length; k++) {
        if (CUT[k].test(t)) { el.style.display = "none"; el.setAttribute("data-nur-cut", "1"); break; }
      }
    }
  }
  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    css(); run();
    setInterval(markLatinCounts, 1500);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
