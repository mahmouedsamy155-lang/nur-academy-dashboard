/* digits-ar.js — طبقة الأرقام الوحيدة في التطبيق.
   القاعدة (زي التطبيق القديم): الأرقام كلها لاتينية — العدادات والمواعيد والنسب والفلوس بالدولار.
   استثناء واحد: صفحات المصحف والآيات MP3 والكراسة بيفضلوا زي ما هم (أرقام الآيات والصفحات).
   في التسميع: العدادات والتواريخ لاتيني زي باقي التطبيق، ونص المصحف وعلامات الآيات بس عربي (data-keep-arabic).
   كل مساعد تحويل في الموديولات بينده window.__nurAr، واللي بيرجّع النص زي ما هو. */
(function () {
  "use strict";
  if (window.__nurDigits) return;
  window.__nurDigits = true;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  /* صفحات المصحف: ممنوع نلمس أرقامها */
  var KEEP_PAGES = ["/tools/quran", "/tools/ayat-mp3", "/tools/tasmi"];

  function keepPage() {
    var h = location.hash || "";
    for (var i = 0; i < KEEP_PAGES.length; i++) if (h.indexOf(KEEP_PAGES[i]) > -1) return true;
    return false;
  }

  function latinize(s) {
    return String(s)
      .replace(/[٠-٩]+(?:[.,٫:][٠-٩]+)?/g, function (t) {
        return t.replace(/[٠-٩]/g, function (c) { return String(AR.indexOf(c)); });
      })
      .replace(/٪/g, "%");
  }

  /* صفحات المصحف بتفضل أرقامها عربي زي ما هي: بنحوّل فيها اللاتيني لعربي (نفس السلوك القديم). */
  function arabize(s) {
    /* الاختصارات اللاتينية اللي فيها رقم (MP3, MP4) تفضل لاتيني */
    var keep = [];
    var masked = String(s).replace(/[A-Za-z]+[0-9]+/g, function (t) {
      keep.push(t);
      return "\u0001" + (keep.length - 1) + "\u0001";
    });
    var out = masked.replace(/[0-9]+(?:[.,٫:][0-9]+)?/g, function (t) {
      return t === "0" ? t : t.replace(/[0-9]/g, function (c) { return AR[+c]; });
    });
    return out.replace(/\u0001(\d+)\u0001/g, function (_, i) { return keep[+i]; });
  }

  window.__nurAr = function (s) { return latinize(String(s)); };
  window.__nurLatin = latinize;
  window.__nurArabic = arabize;

  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, NOSCRIPT: 1 };
  var KEEP_SEL = "[data-keep-arabic],.mushaf,.mushaf-text,.quran-text,.ayah,.ayah-text";
  /* أجزاء في صفحات المصحف بتفضل لاتيني زي القديم (زي ترقيم فهرس السور) */
  var LATIN_SEL = "[data-keep-latin]";

  function node(n, arabicPage) {
    var p = n.parentNode;
    if (!p || SKIP[p.nodeName]) return;
    var v = n.nodeValue;
    if (!v) return;
    if (p.closest && p.closest(LATIN_SEL)) {
      if (/[٠-٩٪]/.test(v)) { var lv = latinize(v); if (lv !== v) n.nodeValue = lv; }
      return;
    }
    if (arabicPage || (p.closest && p.closest(KEEP_SEL))) {
      if (/[0-9]/.test(v)) { var av = arabize(v); if (av !== v) n.nodeValue = av; }
      return;
    }
    if (!/[٠-٩٪]/.test(v)) return;
    var nv = latinize(v);
    if (nv !== v) n.nodeValue = nv;
  }

  function walk(root, arabicPage) {
    if (!root) return;
    if (root.nodeType === 3) { node(root, arabicPage); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    var w = document.createTreeWalker(root, 4, null), n;
    while ((n = w.nextNode())) node(n, arabicPage);
    if (arabicPage) return;
    var ph = root.querySelectorAll ? root.querySelectorAll("[placeholder]") : [];
    for (var i = 0; i < ph.length; i++) {
      var a = ph[i].getAttribute("placeholder");
      if (a && /[٠-٩٪]/.test(a)) ph[i].setAttribute("placeholder", latinize(a));
    }
  }

  var pend = [], t = null;
  function flush() { t = null; var l = pend, ap = keepPage(); pend = []; for (var i = 0; i < l.length; i++) walk(l[i], ap); }
  function start() {
    walk(document.body, keepPage());
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === "characterData") pend.push(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) pend.push(m.addedNodes[j]);
      }
      if (!t) t = setTimeout(flush, 30);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
