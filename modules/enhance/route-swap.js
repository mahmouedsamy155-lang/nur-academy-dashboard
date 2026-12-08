/* route-swap.js — الهيدر والجسم يتبدّلوا مع بعض.
   المشكلة (بالقياس مع CPU throttling): أول ما الـhash يتغيّر، الهيدر والبار
   السفلي بيتغيّروا فورًا، والجسم بيفضل شايل محتوى الصفحة القديمة لحد ما الراوت
   الجديد يرسم — الهيدر سبق الجسم ١.٦ ثانية على 20x.
   الحل: أول ما الهيدر يتغيّر لاسم الراوت الجديد، نخفي الجسم لحد ما محتواه يبقى
   هو محتوى الراوت الجديد (بيبقى فيه نفس عنوان الهيدر)، وبعدها نظهره. لو الهيدر
   نفسه لسه قديم، مفيش تعارض والسايت بيفضل ظاهر عادي. سقف ١.٦ ثانية. */
(function () {
  "use strict";
  if (window.__nurRouteSwap) return;
  window.__nurRouteSwap = true;

  var CSS = "html.nur-swapping .route-content{opacity:0!important}";

  function css() {
    if (document.getElementById("nur-swap-css")) return;
    var s = document.createElement("style");
    s.id = "nur-swap-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function headText() {
    var hs = document.querySelectorAll("h1,h2");
    for (var i = 0; i < hs.length; i++) if (hs[i].offsetParent) return (hs[i].textContent || "").trim();
    return "";
  }
  function bodyText() {
    var rc = document.querySelector(".route-content");
    return rc ? (rc.innerText || "").replace(/\s+/g, " ") : "";
  }
  /* في الفترة القصيرة اللي الجسم فيها مخفي، بنحط سطح هادي بلون الصفحة
     مكانه — من غير أي كلام — عشان تبان تحميل، مش صفحة بتفضى. */
  var ph = null;
  function hide() {
    document.documentElement.classList.add("nur-swapping");
    var rc = document.querySelector(".route-content");
    if (!rc || ph) return;
    var r = rc.getBoundingClientRect();
    ph = document.createElement("div");
    ph.setAttribute("data-nur-ph", "1");
    ph.style.cssText = "position:fixed;left:" + Math.max(0, r.left) + "px;top:" + Math.max(0, r.top) +
      "px;width:" + r.width + "px;height:" + Math.max(0, Math.min(r.height, window.innerHeight - r.top)) +
      "px;background:#fbf8f0;z-index:3;pointer-events:none;";
    document.body.appendChild(ph);
  }
  function show() {
    document.documentElement.classList.remove("nur-swapping");
    if (ph && ph.parentNode) ph.parentNode.removeChild(ph);
    ph = null;
  }

  var lastHash = location.hash, poll = null, guard = null;

  function stop() {
    clearInterval(poll); poll = null;
    clearTimeout(guard); guard = null;
    show();
  }

  function begin() {
    var head0 = headText();
    var old = bodyText().slice(0, 30);
    var gone = 0;
    stop();
    /* بنخفي الجسم من أول لحظة التنقّل: أسوأ حاجة سكوت قصير، مش محتوى صفحة
       قديمة تحت هيدر صفحة جديدة. */
    hide();
    poll = setInterval(function () {
      var b = bodyText();
      /* كلام الصفحة القديمة اختفى؟ لازم يفضل غايب دورتين ورا بعض
         (التطبيق بيعيد الرسم وبيغيّر سطر لحظة) */
      if (old && b.indexOf(old) === -1) { gone++; } else { gone = 0; }
      if (gone >= 2 || !b) stop();
    }, 40);
    guard = setTimeout(stop, 2400);
  }

  function seg(h) { var p = (h || "").replace(/^#\/?/, "").split("/"); return p[0] || "home"; }

  function check() {
    if (location.hash === lastHash) return;
    var from = seg(lastHash), to = seg(location.hash);
    lastHash = location.hash;
    /* تبديل تاب جوه نفس الراوت مش تنقّل: الجسم مابيتغيّرش فيه هيدر جديد،
       فمفيش داعي نخفيه — إخفاؤه كان بيسيب الشاشة فاضية ثواني. */
    if (from === to) return;
    begin();
  }

  window.addEventListener("hashchange", check);
  /* الضغطة نفسها: بنخفي قبل ما الراوتر يشتغل، عشان مفيش فريم واحد
     الهيدر فيه جديد والجسم قديم. */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("#/") !== 0) return;
    if (href === location.hash) return;
    hide();
  }, true);
  setInterval(check, 120);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", css);
  else css();
})();
