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
  /* /noor = صفحة الأكاديمية (١٠ تابات) زي القديم — مفيش تحويل للرئيسية. */
  var DIRECT = {};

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

  /* التاب في الهاش (#/noor/الطلاب): نشيله قبل الموجّه ونحفظه، وhash-tabs بيفتحه بعد الرسم. */
  var TABROUTES = { noor: 1, academies: 1, salaries: 1, calendar: 1 };
  function tabNow() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var i = h.indexOf("/");
    if (i < 0) return false;
    var r = h.slice(0, i), rest = h.slice(i + 1);
    if (!TABROUTES.hasOwnProperty(r) || !rest) return false;
    try { sessionStorage.setItem("nur-tab-" + r, rest); } catch (e) { /* محجوب */ }
    /* نفس السبب: أول تحميل لازم الهاش يبقى #/noor قبل ما الموجّه يشتغل،
       وإلا الراوت #/noor/الطلاب مش معروف عند الموجّه فيرمي المستخدم على #/home. */
    /* أول تحميل: replaceState بتحدّد الهاش فورًا قبل ما الموجّه يشتغل (وإلا
       #/noor/الطلاب مش معروف عنده فيرمي المستخدم على #/home). بعد كده
       (تاب اتضغط أو hash اتغير والتطبيق شغال) نسيب location.replace
       تطلق hashchange زي الأصل. */
    if (document.readyState === "loading") {
      try { history.replaceState(null, "", "#/" + r); return true; } catch (e) { /* محجوب */ }
    }
    location.replace("#/" + r);
    return true;
  }

  /* #/academy = نفس شاشة الأكاديمية في الموجّه (نفس الكومبوننت بالظبط)،
     بس موديولات التحسين كلها بتشتغل على #/noor بس — فاللي بيدخل من
     #/academy (زي لينك «عرض التفاصيل» في شاشة الأكاديميات) كان بيشوف
     نسخة ناقصة. بنوحّد الاتنين هنا قبل ما الموجّه يشوف الهاش،
     ومعاهم التاب: #/academy/الطلاب → #/noor/الطلاب. */
  function academyNow() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    if (h !== "academy" && h.indexOf("academy/") !== 0 && h.indexOf("academy?") !== 0) return false;
    var target = "#/noor" + h.slice(7);
    /* أول تحميل (قبل ما الموجّه يتنفّذ): replaceState بتحطّ الهاش فورًا وبشكل
       متزامن، فـ tabNow اللي بعدها بيشوفه. location.replace كانت بتتأجّل،
       فالهاش كان يوصل للموجّه لسه #/academy/الطلاب → راوت مش معروف → #/home. */
    try { history.replaceState(null, "", target); }
    catch (e) { location.replace(target); }
    return true;
  }

  function fix() {
    academyNow();          /* بيعيد كتابة الهاش فورًا، وبعدها tabNow بيشيل التاب زي #/noor/الطلاب */
    if (tabNow()) return;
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
