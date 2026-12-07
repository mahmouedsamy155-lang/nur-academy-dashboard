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
  var KEEP_PAGES = ["/tools/quran", "/tools/tasmi"];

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
    var keep = [];
    function stash(t) { keep.push(t); return "\u0001" + String.fromCharCode(0xE000 + keep.length - 1) + "\u0001"; }
    /* التليفونات وأكواد زي MP3/MP4 تفضل لاتيني */
    var masked = String(s)
      .replace(/\+?[0-9][0-9\s\-]{5,}[0-9]/g, function (t) {
        return (t.match(/[0-9]/g) || []).length >= 7 ? stash(t) : t;
      })
      .replace(/[A-Za-z]+[0-9]+/g, stash);
    var out = masked.replace(/[0-9]+(?:[.,٫:][0-9]+)?/g, function (t) {
      return t.replace(/[0-9]/g, function (c) { return AR[+c]; });
    });
    return out.replace(/\u0001([\uE000-\uF8FF])\u0001/g, function (_, ch) {
      return keep[ch.charCodeAt(0) - 0xE000];
    });
  }

  window.__nurAr = function (s) { return arabize(String(s)).replace(/%/g, "٪"); };
  window.__nurLatin = latinize;
  window.__nurArabic = arabize;

  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, NOSCRIPT: 1 };
  var KEEP_SEL = "[data-keep-arabic],.mushaf,.mushaf-text,.quran-text,.ayah,.ayah-text";
  /* أجزاء في صفحات المصحف بتفضل لاتيني زي القديم (زي ترقيم فهرس السور) */
  var LATIN_SEL = "[data-keep-latin]";
  /* صفحات الأب طلب إنها تفضل لاتيني بالكامل (الآيات MP3) */
  var LATIN_PAGES = ["/tools/ayat-mp3"];
  function latinPage() {
    var h = location.hash || "";
    for (var i = 0; i < LATIN_PAGES.length; i++) if (h.indexOf(LATIN_PAGES[i]) > -1) return true;
    return false;
  }
  /* التواريخ والأوقات زي القديم بالظبط: ar-EG بأرقام عربي-هندي (٦ ديسمبر ٢٠٢٦ · ٧:٠٠ م).
     باقي الأرقام (العدادات والفلوس والنسب) تفضل لاتيني. */
  var MONTHS = "(?:يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)";
  var DATE_TIME = new RegExp(
    "\\d{1,2}\\s*" + MONTHS + "\\s*\\d{2,4}" +          /* ٦ ديسمبر ٢٠٢٦ */
    "|" + MONTHS + "\\s*\\d{2,4}" +                        /* ديسمبر ٢٠٢٦ */
    "|\\d{1,2}:\\d{2}" +                                   /* ٧:٠٠ */
    "|\\d{1,4}/\\d{1,2}/\\d{1,4}" +                      /* ٦/١٢/٢٠٢٦ */
    "|\\d{4}-\\d{2}-\\d{2}", "g");
  function ensureFont() {
    if (document.getElementById("nur-dt-font")) return;
    var l = document.createElement("link");
    l.id = "nur-dt-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap";
    document.head.appendChild(l);
    var st = document.createElement("style"); st.id = "nur-dt-css";
    st.textContent = ".nur-dt{font-family:Tajawal,Thmanyah Sans,Cairo,sans-serif!important}";
    document.head.appendChild(st);
  }
  /* خط التطبيق (Cairo) بيرسم الصفر العربي-هندي نقطة، فالتواريخ والأوقات بترجع لاتيني
     لحد ما خط القديم (Thmanyah Sans / Tajawal) يبقى هو خط التطبيق. */
  var DATES_LATIN = false;
  function arabizeDates(s) {
    if (DATES_LATIN) return String(s);
    return String(s).replace(DATE_TIME, function (t) { return arabize(t); });
  }

  function node(n, arabicPage) {
    var p = n.parentNode;
    if (!p || SKIP[p.nodeName]) return;
    var v = n.nodeValue;
    if (!v) return;
    if (p.closest && p.closest(LATIN_SEL)) {
      if (/[٠-٩٪]/.test(v)) { var lv = latinize(v); if (lv !== v) n.nodeValue = lv; }
      return;
    }
    /* الفلوس والسنة عربي-هندي زي القديم: «٠ $» و«٢٠٢٦» */
    var isMoney = /^[\s\u00a0]*[0-9\u0660-\u0669.,]+[\s\u00a0]*\$$/.test(v);
    if (!isMoney && p.parentNode && /^[\s\u00a0]*[0-9\u0660-\u0669.,]+[\s\u00a0]*$/.test(v)) {
      var pt = (p.parentNode.textContent || "").trim();
      if (/\$$/.test(pt) && pt.length < 24) isMoney = true;
    }
    var isYear = /^[12][0-9]{3}$/.test(v.trim()) && p.closest && p.closest("select,option,[role=option]");
    if (isMoney || isYear) {
      var av0 = v.replace(/[0-9]/g, function (c) { return AR[+c]; });
      if (av0 !== v) n.nodeValue = av0;
      return;
    }
    if (arabicPage || (p.closest && p.closest(KEEP_SEL))) {
      if (/[0-9]/.test(v)) { var av = arabize(v); if (av !== v) n.nodeValue = av; }
      return;
    }
    if (latinPage()) {
      if (/[٠-٩٪]/.test(v)) { var lv2 = latinize(v); if (lv2 !== v) n.nodeValue = lv2; }
      return;
    }
    /* كروت «نظرة عامة»: كروت العدّ بأرقام لاتينية زي القديم (0 مش ٠)، والفلوس تفضل عربي-هندي */
    if (p.closest && p.closest(".card-elegant")) {
      if (/[٠-٩٪]/.test(v)) { var lv3 = latinize(v); if (lv3 !== v) n.nodeValue = lv3; }
      return;
    }
    /* القاعدة الجديدة زي القديم: كل الأرقام عربي-هندي (مع استثناء التليفونات والـMP3) */
    var dv = arabize(v).replace(/%/g, "٪");
    if (dv !== v) {
      n.nodeValue = dv;
      if (p.classList && !p.classList.contains("nur-dt")) { ensureFont(); p.classList.add("nur-dt"); }
    }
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
