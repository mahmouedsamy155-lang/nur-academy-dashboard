/* route-aliases.js — روابط الأدوات القديمة (#/quran) تتحول لروابط التطبيق (#/tools/quran)
   عشان أي لينك جاي من التطبيق الأصلي ما يوقّعش المستخدم على الرئيسية.
   بيشتغل قبل تحميل التطبيق، وبيعيد المحاولة لو الموجّه ودّى المستخدم للرئيسية الأول. */
(function () {
  "use strict";
  var MAP = {
    quran: "quran", whiteboard: "whiteboard", book: "book",
    "follow-up": "follow-up", "follow-up-book": "follow-up-book",
    tasks: "tasks", games: "games", tasmi: "tasmi", links: "links",
    "ayat-mp3": "ayat-mp3", "video-maker": "video-maker",
    certificates: "certificates", "lesson-counts": "links"
  };
  var KEY = "nur-alias-target";
  /* القديم: /noor = الرئيسية (صفر تابات). عندنا بنوجّهها للرئيسية بنفس المحتوى. */
  var DIRECT = { noor: "home" };

  function slugNow() {
    var h = (location.hash || "").replace(/^#\/?/, "").replace(/\/+$/, "");
    if (!h || h.indexOf("tools/") === 0) return null;
    var slug = h.split("?")[0].split("/")[0];
    return MAP.hasOwnProperty(slug) ? MAP[slug] : null;
  }

  function directNow() {
    var raw = location.hash || "";
    if (raw.indexOf("?") >= 0) return null;   /* #/noor?t=... = شاشة تاب معيّن، مش الرئيسية */
    var h = raw.replace(/^#\/?/, "").replace(/\/+$/, "");
    var slug = h.split("?")[0].split("/")[0];
    return DIRECT.hasOwnProperty(slug) ? DIRECT[slug] : null;
  }

  function fix() {
    var d = directNow();
    if (d) { location.replace("#/" + d); return; }
    var target = slugNow();
    if (!target) return;
    try { sessionStorage.setItem(KEY, target); } catch (e) { /* محجوب */ }
    location.replace("#/tools/" + target);
  }

  function retry() {
    var target = null;
    try { target = sessionStorage.getItem(KEY); } catch (e) { /* محجوب */ }
    if (!target) return;
    var h = (location.hash || "").replace(/^#\/?/, "");
    if (h === "" || h === "home") location.replace("#/tools/" + target);
    else if (h.indexOf("tools/") === 0) { try { sessionStorage.removeItem(KEY); } catch (e) { /* محجوب */ } }
  }

  fix();
  window.addEventListener("hashchange", fix);
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(retry, 350);
    setTimeout(retry, 1400);
  });
})();
