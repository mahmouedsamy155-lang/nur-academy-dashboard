/* parity-cuts.js — حاجات مش موجودة في القديم فبتتشال من واجهتنا (بند: «لو مش في القديم، متضيفهوش»).
   دلوقتي: زرار «تسجيل صرف» في شاشة الرواتب — القديم عنده «طباعة كشف راتب» بس. */
(function () {
  "use strict";
  if (window.__nurParityCuts) return;
  window.__nurParityCuts = true;
  var CUT = [/^تسجيل صرف$/];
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
      var on = /(^|\s)(bg-gold|bg-primary|active|selected|on)(\s|$)/.test(b.className || "") || b.getAttribute("aria-pressed") === "true" || b.getAttribute("data-state") === "active";
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.style.cssText += ";border-radius:999px;min-height:34px;padding:0 14px;font-family:inherit;font-size:12.5px;font-weight:600";
    }
  }
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function latinizeStr(t) {
    var out = "";
    for (var i = 0; i < t.length; i++) { var idx = AR.indexOf(t.charAt(i)); out += idx >= 0 ? String(idx) : t.charAt(i); }
    return out;
  }
  function forceLatinCounts() {
    var cards = document.querySelectorAll(".card-elegant");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (/[$€£]|ج\.م|ريال|دينار/.test(c.textContent || "")) continue;
      var nodes = c.querySelectorAll("p,span,div,strong,b");
      for (var j = 0; j < nodes.length; j++) {
        var e = nodes[j];
        if (e.children.length) continue;
        var t = e.textContent || "";
        if (!/[\u0660-\u0669]/.test(t)) continue;
        var v = latinizeStr(t);
        if (v !== t) e.textContent = v;
      }
    }
  }
  function latinCounts() {
    var cards = document.querySelectorAll(".card-elegant");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var txt = (c.innerText || "");
      if (/[$€£]|ج\.م|ريال|دينار/.test(txt)) continue;   /* كروت الفلوس تفضل عربي-هندي */
      var leaves = c.querySelectorAll("*");
      for (var j = 0; j < leaves.length; j++) {
        var e = leaves[j];
        if (e.children.length) continue;
        var t = e.textContent || "";
        if (!/[\u0660-\u0669]/.test(t)) continue;
        var out = "";
        for (var k = 0; k < t.length; k++) {
          var idx = AR.indexOf(t.charAt(k));
          out += idx >= 0 ? String(idx) : t.charAt(k);
        }
        if (out !== t) e.textContent = out;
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
    try { latinCounts(); } catch (e) { }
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
    try {
      new MutationObserver(function () { forceLatinCounts(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) { }
    setInterval(forceLatinCounts, 250);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
