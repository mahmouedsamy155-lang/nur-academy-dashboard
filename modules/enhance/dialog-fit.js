/* dialog-fit.js — كل ديالوج في التطبيق لازم يقعد جوه الشاشة: عرضها، وطولها،
   وزرار الحفظ بتاعه داخل الفيوبورت دايماً (على ٣٦٠px وعلى ٧٢٠px).
   السبب الجذري: ديالوجات التطبيق بتتقاس على حاوية أعرض من الشاشة، فبتطلع
   بإحداثيات سالبة (x = -402) وبطول أكبر من الشاشة (y = 1509)، فالزرار مش بيتلمس. */
(function () {
  "use strict";
  if (window.__nurDialogFit) return;
  window.__nurDialogFit = true;

  var CSS = [
    /* الإطار: مثبّت في الشاشة، متمركز، وبعرض الشاشة ناقص هامش */
    '[role="dialog"]{position:fixed!important;inset:0!important;margin:auto!important;transform:none!important;' +
      'width:min(100vw - 20px,672px)!important;max-width:calc(100vw - 20px)!important;' +
      'max-height:calc(100dvh - 20px)!important;overflow-y:auto!important;overflow-x:hidden!important;' +
      'box-sizing:border-box!important;z-index:99990!important}',
    /* المحتوى الداخلي ميتعداش الإطار */
    '[role="dialog"] *{max-width:100%!important;box-sizing:border-box}',
    '[role="dialog"] table{width:100%!important}',
    /* الفوتر: ثابت أسفل الديالوج، والزرار بعرض الشاشة */
    '[role="dialog"] .nur-dlgfoot,[role="dialog"] div.flex.justify-end{position:sticky!important;bottom:0!important;' +
      'background:#fffdf8!important;padding:8px 0 calc(8px + env(safe-area-inset-bottom,0px))!important;' +
      'margin-top:8px!important;z-index:2!important;display:flex!important;flex-wrap:wrap!important;gap:8px!important}',
    '[role="dialog"] .nur-dlgfoot>button,[role="dialog"] div.flex.justify-end>button{min-height:44px!important}',
    '@media(max-width:560px){[role="dialog"] .nur-dlgfoot>button,[role="dialog"] div.flex.justify-end>button{flex:1 1 100%!important;width:100%!important}}',
    /* الخلفية: مفيش محتوى الشاشة اللي ورا الديالوج بيبان من جواه */
    '[role="dialog"]{background-clip:padding-box}'
  ].join("");

  function inject() {
    if (document.getElementById("nur-dialog-fit-css")) return;
    var st = document.createElement("style");
    st.id = "nur-dialog-fit-css";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* بعد أي فتح: اتأكد إن زرار الحفظ جوه الشاشة فعلاً، ولو لأ قرّب له */
  function fit() {
    var dlg = document.querySelector('[role="dialog"]');
    if (!dlg) return;
    var r = dlg.getBoundingClientRect();
    if (r.width > window.innerWidth || r.left < 0) {
      dlg.style.setProperty("position", "fixed", "important");
      dlg.style.setProperty("left", "0", "important");
      dlg.style.setProperty("right", "0", "important");
      dlg.style.setProperty("margin", "auto", "important");
      dlg.style.setProperty("transform", "none", "important");
    }
    /* أي حقل لازم يفضل قابل للسكرول لحد ما يبان كامل بين الهيدر والفوتر */
    var hdrH = 0, ftH = 0;
    var sh = dlg.querySelector('[class*="sticky"]');
    if (sh && sh.getBoundingClientRect().height < 200) hdrH = Math.round(sh.getBoundingClientRect().height);
    var fEl = dlg.querySelector(".nur-dlgfoot, div.flex.justify-end");
    if (fEl) ftH = Math.round(fEl.getBoundingClientRect().height);
    [].slice.call(dlg.querySelectorAll("input,textarea,select,[role=combobox]")).forEach(function (f) {
      f.style.setProperty("scroll-margin-top", (hdrH + 16) + "px", "important");
      f.style.setProperty("scroll-margin-bottom", (ftH + 16) + "px", "important");
    });
    /* هيدر ثابت جوّه الشيت بيغطي أول حقول — المحتوى ياخد padding-top بقده + ١٦ */
    var hdr = null;
    var kids = [].slice.call(dlg.children);
    for (var i = 0; i < kids.length; i++) {
      var cs = getComputedStyle(kids[i]);
      if ((cs.position === "sticky" || cs.position === "fixed") && kids[i].getBoundingClientRect().height < 200) { hdr = kids[i]; break; }
    }
    if (hdr) {
      var hh = Math.round(hdr.getBoundingClientRect().height) || 0;
      var firstContent = kids.filter(function (k) { return k !== hdr && k.tagName !== "STYLE" && k.tagName !== "SCRIPT"; })[0];
      if (firstContent && hh) firstContent.style.setProperty("padding-top", (hh + 16) + "px", "important");
    }
    /* الحاوية اللي شايلة الديالوج (fixed inset-0 z-50) لازم تعلو على أي شريط sticky في الصفحة،
       وإلا التابات بترسم فوق الشيت (شوفناها في #/finance) */
    var host = dlg.parentElement;
    while (host && host !== document.body && getComputedStyle(host).position !== "fixed") host = host.parentElement;
    if (host && host !== document.body) host.style.setProperty("z-index", "99995", "important");
    var btns = [].slice.call(dlg.querySelectorAll("button"));
    /* الفوتر: أي حاوية فيها زرار «إلغاء» + زرار تاني = فوتر الديالوج */
    var cancel = btns.filter(function (b) { return /^(إلغاء|رجوع|إغلاق)$/.test((b.textContent || "").trim()); })[0];
    var foot = cancel && cancel.parentElement;
    if (foot && foot.children.length >= 2 && foot !== dlg) {
      foot.style.setProperty("display", "flex", "important");
      foot.style.setProperty("flex-direction", "column", "important");
      foot.style.setProperty("gap", "8px", "important");
      foot.style.setProperty("position", "sticky", "important");
      foot.style.setProperty("bottom", "0", "important");
      foot.style.setProperty("background", "#fffdf8", "important");
      foot.style.setProperty("border-top", "1px solid #eee3ca", "important");
      foot.style.setProperty("box-shadow", "0 -8px 16px -14px rgba(0,0,0,.5)", "important");
      foot.style.setProperty("padding", "8px 0 calc(8px + env(safe-area-inset-bottom,0px))", "important");
      foot.style.setProperty("width", "100%", "important");
      foot.style.setProperty("z-index", "3", "important");
      /* المحتوى لازم ياخد padding-bottom بقده الفوتر، وإلا آخر الحقول بتتدفن تحته */
      var fh = foot.getBoundingClientRect().height || 0;
      dlg.style.setProperty("padding-bottom", "0px", "important");
      [].slice.call(foot.children).forEach(function (c) {
        c.style.setProperty("width", "100%", "important");
        c.style.setProperty("flex", "0 0 auto", "important");
        c.style.setProperty("height", "44px", "important");
        c.style.setProperty("min-height", "44px", "important");
      });
      /* المسافة تتحط على المحتوى اللي قبل الفوتر (مش على الإطار) وبعد ما نقيس الفوتر نهائيًا */
      var fh2 = Math.round(foot.getBoundingClientRect().height) || 0;
      var content = foot.previousElementSibling;
      if (content && fh2) {
        content.style.setProperty("padding-bottom", (fh2 + 16) + "px", "important");
        dlg.style.setProperty("scroll-padding-bottom", (fh2 + 16) + "px", "important");
      }
    }
    var save = btns.filter(function (b) {
      return /^(حفظ|حفظ البيانات|حفظ لقطة البيانات|حفظ التعديلات|إضافة|تأكيد)$/.test((b.textContent || "").trim());
    })[0];
    if (!save) return;
    var sr = save.getBoundingClientRect();
    var outside = sr.left < 0 || sr.right > window.innerWidth + 1 || sr.bottom > window.innerHeight + 1 || sr.top < 0;
    if (outside) {
      var foot = save.parentElement;
      if (foot) {
        foot.style.setProperty("position", "sticky", "important");
        foot.style.setProperty("bottom", "0", "important");
        foot.style.setProperty("background", "#fffdf8", "important");
      }
      try { save.scrollIntoView({ block: "nearest" }); } catch (e) { }
    }
  }

  /* شيتات التطبيق الداخلية بتاعتنا (.ntf/.nsf/.nur-mo-p): نفس المعالجة —
     الفوتر يلزق تحت والمحتوى ياخد مسافة بقده، وإلا زرار الحفظ بيبقى على بعد ١٢٠٠px */
  function fixSheet(box) {
    if (!box || box.__nurFit) return;
    box.__nurFit = true;
    var btns = [].slice.call(box.querySelectorAll("button"));
    var cancel = btns.filter(function (b) { return /^(إلغاء|رجوع|إغلاق)$/.test((b.textContent || "").trim()); })[0];
    var save = btns.filter(function (b) { return /^(حفظ|حفظ البيانات|حفظ التعديلات|إضافة)$/.test((b.textContent || "").trim()); })[0];
    var foot = (cancel && cancel.parentElement) || (save && save.parentElement);
    if (!foot || foot === box || foot.children.length < 2) return;
    foot.style.setProperty("display", "flex", "important");
    foot.style.setProperty("flex-direction", "column", "important");
    foot.style.setProperty("gap", "8px", "important");
    foot.style.setProperty("position", "sticky", "important");
    foot.style.setProperty("bottom", "0", "important");
    foot.style.setProperty("background", "#fffdf8", "important");
    foot.style.setProperty("border-top", "1px solid #eee3ca", "important");
    foot.style.setProperty("padding", "8px 0 calc(8px + env(safe-area-inset-bottom,0px))", "important");
    foot.style.setProperty("z-index", "5", "important");
    [].slice.call(foot.children).forEach(function (c) {
      c.style.setProperty("width", "100%", "important");
      c.style.setProperty("flex", "0 0 auto", "important");
      c.style.setProperty("min-height", "44px", "important");
    });
    var content = foot.previousElementSibling;
    var fh = Math.round(foot.getBoundingClientRect().height) || 0;
    if (content && fh) content.style.setProperty("padding-bottom", (fh + 16) + "px", "important");
    try { save && save.scrollIntoView({ block: "nearest" }); } catch (e) { }
  }

  function start() {
    inject();
    /* مرة واحدة لكل ديالوج بيفتح — ممنوع أي حلقة رسم أو سكرول متكرر:
       الرسم المتكرر كان بيعيد ضبط السكرول فتبان الحقول كأنها بتتمسح */
    var last = null;
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var dlg = document.querySelector('[role="dialog"]');
        if (dlg !== last) { last = dlg; if (dlg) fit(); }
        var box = document.querySelector(".ntf-ov .ntf, .nsf-ov .nsf, .ntf-ov > div, .nsf-ov > div");
        if (box && !box.__nurFit) fixSheet(box);
      }, 150);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
