/* ============================================================
   quran-page.js — صفحة القرآن بنفس شكل النسخة القديمة
   (المرجع: project-8dc252.lovable.app/quran)
   يُحمَّل بسطر واحد في index.html:
   <script src="./modules/enhance/quran-page.js" defer></script>

   الصفحة: فهرس السور + رقم صفحة + انتقال · اختيار القارئ وتلاوة الصفحة
   · ورقة مصحف بإطار ذهبي مزدوج · التالية/صفحة/السابقة · أدوات السبورة
   والتكبير/التصغير · حفظ آخر صفحة وقارئ على الجهاز.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurQuranPage) return;
  window.__nurQuranPage = true;

  var ROUTE = /^#\/tools\/quran/;
  var LS_PAGE = "noor-mushaf-page";
  var LS_RECITER = "noor-mp3-reciter";
  var MAX_PAGE = 604;
  var BASE_FONT = 21; /* px — نفس مقاس ورقة المصحف على الموبايل */

  /* قائمة القرّاء: نفس الخمسة في النسخة القديمة بنفس الترتيب، وبعدهم قرّاء التطبيق الحالي */
  var RECITERS = [
    { id: "minshawi-teacher", name: "محمد صديق المنشاوي (المصحف المعلم)" },
    { id: "ar.alafasy", name: "مشاري العفاسي" },
    { id: "ar.husary", name: "محمود خليل الحصري" },
    { id: "ar.minshawi", name: "محمد صديق المنشاوي" },
    { id: "ar.abdulbasitmurattal", name: "عبد الباسط عبد الصمد" },
    { id: "ar.husarymujawwad", name: "الحصري (مجوّد)" },
    { id: "ar.shaatree", name: "أبو بكر الشاطري" },
    { id: "ar.mahermuaiqly", name: "ماهر المعيقلي" },
    { id: "ar.saoodshuraym", name: "سعود الشريم" }
  ];

  /* ---------------- الحالة ---------------- */
  var S = {
    page: 1,
    scale: 1,
    reciter: "ar.husary",
    pen: false,
    tool: "rect",
    selected: null,
    marks: {},
    ayahs: [],
    active: null,
    playing: false,
    loadingAudio: false,
    queue: [],
    idx: 0,
    audio: null
  };

  var DATA = { pages: null, surahs: null, offsets: null, promise: null };
  var root = null;
  var built = false;
  var el = {};
  var toastTimer = 0;

  function ce(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function arNum(n) {
    try {
      return Number(n).toLocaleString("ar-EG", { useGrouping: false });
    } catch (e) {
      return String(n);
    }
  }
  function num(v) {
    var s = String(v == null ? "" : v)
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); })
      .trim();
    return Number(s) || 0;
  }

  /* ---------------- البيانات ---------------- */
  function loadData() {
    if (DATA.promise) return DATA.promise;
    DATA.promise = fetch("./quran-pages.json")
      .then(function (r) { return r.json(); })
      .then(function (pages) {
        return fetch("./quran-parts/manifest.json")
          .then(function (r) { return r.json(); })
          .then(function (m) {
            var parts = (m && m.parts) || [];
            return Promise.all(parts.map(function (p) {
              return fetch("./quran-parts/" + p).then(function (r) { return r.json(); });
            }));
          })
          .then(function (lists) {
            var all = [];
            lists.forEach(function (l) { l.forEach(function (s) { all.push(s); }); });
            all.sort(function (a, b) { return a.n - b.n; });
            DATA.pages = pages;
            DATA.surahs = all;
            DATA.offsets = {};
            var acc = 0;
            all.forEach(function (s) { DATA.offsets[s.n] = acc; acc += s.ayahs.length; });
            return DATA;
          });
      })
      .catch(function (e) {
        DATA.promise = null;
        throw e;
      });
    return DATA.promise;
  }

  function pageAyahs(page) {
    var ranges = (DATA.pages && DATA.pages[String(page)]) || [];
    var out = [];
    ranges.forEach(function (r) {
      var s = DATA.surahs[r[0] - 1];
      if (!s) return;
      for (var a = r[1]; a <= r[2]; a++) {
        var text = s.ayahs[a - 1];
        if (text == null) continue;
        out.push({
          surah: s.n,
          surahName: s.name,
          ayah: a,
          text: text,
          global: (DATA.offsets[s.n] || 0) + a
        });
      }
    });
    return out;
  }

  function surahFirstPage(n) {
    for (var p = 1; p <= MAX_PAGE; p++) {
      var r = (DATA.pages && DATA.pages[String(p)]) || [];
      for (var i = 0; i < r.length; i++) {
        if (r[i][0] === n && r[i][1] === 1) return p;
      }
    }
    return 1;
  }

  /* ---------------- التنسيقات ---------------- */
  var CSS = [
    /* الحاوية */
    ".nq{direction:rtl;color:oklch(26% .02 70);font-family:Tajawal,Cairo,system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;",
    "-webkit-font-smoothing:antialiased}",
    ".nq-wrap{max-width:42rem;margin:0 auto;display:flex;flex-direction:column;gap:12px}",
    "main.nq-on > .route-content{display:none}",
    "main:not(.nq-on) > #nur-quran-page{display:none}",
    "main.app-main.nq-on{padding:16px 16px 148px}",
    "html.nq-on .qrp-bar{display:none!important}",

    /* الكروت */
    ".nq-card{background:oklch(100% 0 0);border:1px solid oklch(90% .022 85);border-radius:1.15rem;",
    "box-shadow:0 8px 24px -12px oklch(50% .06 75/.35)}",
    ".nq-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px}",

    /* القوائم المنسدلة (شكل الزرار) */
    ".nq-select{flex:1 1 auto;min-width:0;min-height:44px;display:flex;align-items:center;justify-content:space-between;",
    "gap:8px;border:1px solid oklch(90% .022 85);border-radius:.9rem;background:#fff;padding:8px 14px;",
    "font-family:inherit;font-size:14px;line-height:1.5;font-weight:500;color:inherit;text-align:start;cursor:pointer;",
    "box-shadow:0 1px 3px 0 rgba(0,0,0,.1),0 1px 2px -1px rgba(0,0,0,.1);transition:border-color .15s,box-shadow .15s}",
    ".nq-select:focus-visible{outline:none;border-color:oklch(68% .11 80);box-shadow:0 0 0 3px oklch(68% .11 80/.25)}",
    ".nq-select > span{min-width:0;white-space:normal;overflow-wrap:break-word}",
    ".nq-select > svg{width:16px;height:16px;flex:none;color:oklch(68% .11 80)}",

    /* الفورم والأزرار */
    ".nq-form{display:flex;align-items:center;gap:4px;margin:0}",
    ".nq-input{height:36px;width:80px;border:1px solid oklch(90% .022 85);border-radius:.775rem;background:transparent;",
    "color:inherit;padding:4px 12px;font-family:inherit;font-size:16px;line-height:1.5;box-shadow:0 1px 2px 0 rgba(0,0,0,.05)}",
    ".nq-input:focus-visible{outline:none;border-color:oklch(68% .11 80);box-shadow:0 0 0 3px oklch(68% .11 80/.25)}",
    ".nq-input::-webkit-outer-spin-button,.nq-input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}",
    ".nq-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:32px;padding:0 12px;",
    "font-family:inherit;font-size:12px;line-height:1.35;font-weight:500;color:inherit;background:oklch(98.5% .008 85);",
    "border:1px solid oklch(90% .022 85);border-radius:.775rem;cursor:pointer;white-space:nowrap;",
    "box-shadow:0 1px 3px 0 rgba(0,0,0,.1),0 1px 2px -1px rgba(0,0,0,.1);transition:background .15s,color .15s,border-color .15s}",
    ".nq-btn:hover:not(:disabled){background:oklch(93% .035 85)}",
    ".nq-btn:disabled{opacity:.5;cursor:not-allowed}",
    ".nq-btn svg{width:16px;height:16px}",
    ".nq-icon{width:36px;height:36px;padding:0;flex:none}",
    ".nq-icon svg{width:16px;height:16px}",
    ".nq-row{display:flex;align-items:center;gap:8px}",

    /* ورقة المصحف */
    ".nq-sheet{position:relative;border:3px double oklch(74% .12 82);padding:8px;overflow:hidden}",
    ".nq-text{font-family:Amiri,'Amiri Quran',serif;font-size:inherit;line-height:1.95;text-align:justify;",
    "text-justify:inter-word;text-align-last:start;letter-spacing:0;word-spacing:0;overflow-wrap:normal;color:oklch(26% .02 70)}",
    ".nq-word{white-space:nowrap}",
    ".nq-text [data-active='true']{background:oklch(90% .06 85);border-radius:3px}",
    ".nq-band{display:block;margin:8px 0;padding:4px 0;border:1px solid oklch(68% .11 80/.4);border-radius:.9rem;",
    "background:oklch(93% .035 85);color:oklch(68% .11 80);text-align:center;font-size:.857em;line-height:1.556em;font-weight:700}",
    ".nq-num{color:oklch(68% .11 80)}",
    ".nq-loading{padding:80px 0;text-align:center;color:oklch(52% .028 75);font-size:14px}",

    /* شريط التنقل بين الصفحات */
    ".nq-nav{margin-top:12px;display:flex;align-items:center;justify-content:space-between;padding-left:56px}",
    ".nq-pill{border-radius:9999px;background:oklch(93% .035 85);padding:4px 16px;font-size:14px;line-height:20px;font-weight:700}",
    ".nq-note{margin:0;text-align:center;font-size:12px;line-height:16px;color:oklch(52% .028 75)}",

    /* أدوات السبورة والتكبير */
    ".nq-tools{position:fixed;bottom:144px;left:12px;z-index:40;display:none;flex-direction:column;align-items:center;",
    "gap:4px;padding:4px;border:1px solid oklch(90% .022 85);border-radius:1.4rem;background:rgba(255,255,255,.95);",
    "backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 8px 24px -12px oklch(50% .06 75/.35)}",
    ".nq-tools.on{display:flex}",
    ".nq-tools .nq-icon{border-radius:.775rem}",
    ".nq-tool-on{background:oklch(68% .11 80)!important;border-color:oklch(68% .11 80)!important;color:oklch(99% .006 85)!important}",
    ".nq-sep{display:block;width:24px;height:1px;margin:2px 0;background:oklch(90% .022 85)}",
    ".nq-dot{width:20px;height:20px;border-radius:9999px;border:2px solid oklch(26% .02 70);background:#d62828}",
    ".nq-hint{margin:0 0 8px;text-align:center;font-size:12px;line-height:16px;color:oklch(57.7% .21 27.325)}",

    /* طبقة الرسم */
    ".nq-marks{position:absolute;inset:0;width:100%;height:100%;touch-action:none}",
    ".nq-marks.is-off{pointer-events:none}",

    /* القائمة المنسدلة */
    ".nq-menu{position:fixed;z-index:90;display:flex;flex-direction:column;gap:2px;padding:4px;overflow-y:auto;",
    "background:#fff;border:1px solid oklch(90% .022 85);border-radius:.9rem;",
    "box-shadow:0 18px 40px -18px rgba(42,34,26,.35),0 2px 6px rgba(42,34,26,.08);",
    "animation:nqMenu .12s ease-out}",
    "@keyframes nqMenu{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}",
    ".nq-opt{position:relative;display:flex;align-items:center;min-height:44px;padding:8px 12px;padding-inline-end:36px;",
    "border-radius:.775rem;font-size:14px;line-height:1.4;text-align:start;cursor:pointer;white-space:normal}",
    ".nq-opt:hover,.nq-opt:focus-visible{background:oklch(96% .014 85);outline:none}",
    ".nq-opt[aria-selected='true']{background:oklch(93% .035 85)}",
    ".nq-opt > svg{position:absolute;inset-inline-end:10px;top:50%;transform:translateY(-50%);width:16px;height:16px}",
    ".nq-opt[data-empty='true']{color:oklch(52% .028 75)}",

    /* التنبيه */
    ".nq-toast{position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:95;background:#2a221a;color:#fff;",
    "padding:10px 16px;border-radius:10px;font-family:Tajawal,Cairo,system-ui,sans-serif;font-size:13px;",
    "box-shadow:0 12px 30px -12px rgba(0,0,0,.45);max-width:88vw;text-align:center;opacity:0;transition:opacity .2s}",
    ".nq-toast.on{opacity:1}",

    /* تغلّب على قواعد الشل العامة (min-height:44px وحواف الحقول) */
    "#nur-quran-page .nq-input{height:36px;min-height:36px;border-radius:.775rem}",
    "#nur-quran-page .nq-select{border-radius:.9rem}",
    "#nur-quran-page .nq-btn{height:32px;min-height:32px;border-radius:.775rem}",
    "#nur-quran-page .nq-btn.nq-icon{width:36px;height:36px;min-height:36px;padding:0}",
    "body > .nq-tools .nq-btn{width:36px;min-width:0;height:36px;min-height:36px;padding:0;border-radius:.775rem}",
    "#nur-quran-page .nq-input::placeholder{color:oklch(52% .028 75);opacity:1}"
  ].join("\n");

  /* أيقونات lucide — نفس أيقونات النسخة القديمة */
  var ICON = {
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    pencil:
      '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    zoomIn:
      '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
    zoomOut:
      '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>',
    square: '<rect x="3" y="3" width="18" height="18" rx="2"/>',
    penLine:
      '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    undo:
      '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    trash:
      '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };

  function icon(name, cls) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    if (cls) svg.setAttribute("class", cls);
    svg.innerHTML = ICON[name] || "";
    return svg;
  }

  /* ---------------- التنبيه ---------------- */
  function toast(msg) {
    if (!el.toast) {
      el.toast = ce("div", "nq-toast");
      document.body.appendChild(el.toast);
    }
    el.toast.textContent = msg;
    el.toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (el.toast) el.toast.classList.remove("on");
    }, 2400);
  }

  /* ---------------- القوائم المنسدلة ---------------- */
  var openMenu = null;

  function closeMenu() {
    if (!openMenu) return;
    var m = openMenu;
    openMenu = null;
    if (m.node && m.node.parentNode) m.node.parentNode.removeChild(m.node);
    if (m.trigger) m.trigger.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", m.onOutside, true);
    document.removeEventListener("keydown", m.onKey);
    window.removeEventListener("resize", m.place);
    window.removeEventListener("scroll", m.place, true);
  }

  function showMenu(trigger, options, current, onPick, keepLatin) {
    closeMenu();
    var node = ce("div", "nq-menu");
    node.setAttribute("role", "listbox");
    node.setAttribute("dir", "rtl");
    options.forEach(function (opt) {
      var item = ce("button", "nq-opt");
      item.type = "button";
      item.setAttribute("role", "option");
      if (keepLatin) item.setAttribute("data-keep-latin", "");
      item.setAttribute("aria-selected", String(String(opt.value) === String(current)));
      if (opt.value === "") item.setAttribute("data-empty", "true");
      item.appendChild(document.createTextNode(opt.label));
      if (String(opt.value) === String(current)) item.appendChild(icon("check"));
      item.addEventListener("click", function (e) {
        e.stopPropagation();
        closeMenu();
        onPick(opt.value);
      });
      node.appendChild(item);
    });
    document.body.appendChild(node);

    var place = function () {
      var r = trigger.getBoundingClientRect();
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var width = Math.max(r.width, 200);
      width = Math.min(width, vw - 32);
      var left = Math.max(16, Math.min(r.right - width, vw - width - 16));
      var top = r.bottom + 4;
      var maxH = Math.max(160, vh - top - 16);
      node.style.width = width + "px";
      node.style.left = left + "px";
      node.style.top = top + "px";
      node.style.maxHeight = Math.min(maxH, 420) + "px";
    };
    place();

    var onOutside = function (e) {
      if (node.contains(e.target) || trigger.contains(e.target)) return;
      closeMenu();
    };
    var onKey = function (e) {
      if (e.key === "Escape") {
        closeMenu();
        trigger.focus();
      }
    };
    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    trigger.setAttribute("aria-expanded", "true");
    openMenu = {
      node: node,
      trigger: trigger,
      onOutside: onOutside,
      onKey: onKey,
      place: place
    };
  }

  /* ---------------- بناء الصفحة ---------------- */
  function build() {
    if (built) return;
    built = true;

    if (!document.getElementById("nur-quran-css")) {
      var st = ce("style");
      st.id = "nur-quran-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }

    var wrap = ce("div", "nq-wrap");

    /* 1) فهرس السور + رقم الصفحة */
    var card1 = ce("div", "nq-card nq-bar");
    var surahBtn = ce("button", "nq-select");
    surahBtn.type = "button";
    surahBtn.setAttribute("role", "combobox");
    surahBtn.setAttribute("aria-expanded", "false");
    surahBtn.setAttribute("aria-label", "فهرس السور");
    surahBtn.appendChild(ce("span", null, "فهرس السور")).setAttribute("data-keep-latin", "");
    surahBtn.appendChild(icon("chevronDown"));
    surahBtn.addEventListener("click", function () {
      var list = [{ value: "", label: "فهرس السور" }];
      (DATA.surahs || []).forEach(function (s) {
        list.push({ value: s.n, label: s.n + ". " + s.name });
      });
      var cur = S.ayahs[0] ? S.ayahs[0].surah : "";
      showMenu(surahBtn, list, cur, function (v) {
        if (!v) return;
        var target = surahFirstPage(Number(v));
        goPage(target);
      }, true);
    });
    el.surahBtn = surahBtn;

    var form = ce("form", "nq-form");
    var input = ce("input", "nq-input");
    input.type = "number";
    input.min = "1";
    input.max = String(MAX_PAGE);
    input.placeholder = "صفحة";
    input.setAttribute("aria-label", "رقم الصفحة");
    input.setAttribute("inputmode", "numeric");
    var goBtn = ce("button", "nq-btn", "انتقال");
    goBtn.type = "submit";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = num(input.value);
      input.value = "";
      if (v) goPage(v);
    });
    form.appendChild(input);
    form.appendChild(goBtn);
    el.input = input;

    card1.appendChild(surahBtn);
    card1.appendChild(form);

    /* 2) القارئ + التلاوة */
    var row = ce("div", "nq-row");
    var recBtn = ce("button", "nq-select");
    recBtn.type = "button";
    recBtn.setAttribute("role", "combobox");
    recBtn.setAttribute("aria-expanded", "false");
    recBtn.setAttribute("aria-label", "القارئ");
    recBtn.appendChild(ce("span", null, reciterName(S.reciter)));
    recBtn.appendChild(icon("chevronDown"));
    recBtn.addEventListener("click", function () {
      var list = RECITERS.map(function (r) { return { value: r.id, label: r.name }; });
      showMenu(recBtn, list, S.reciter, function (v) {
        if (!v || v === S.reciter) return;
        S.reciter = v;
        try { localStorage.setItem(LS_RECITER, v); } catch (e) {}
        recBtn.firstChild.textContent = reciterName(v);
        if (S.playing) stopAudio();
      });
    });
    el.recBtn = recBtn;

    var playBtn = ce("button", "nq-btn nq-icon");
    playBtn.type = "button";
    playBtn.setAttribute("aria-label", "تشغيل تلاوة الصفحة");
    playBtn.appendChild(icon("play"));
    playBtn.addEventListener("click", function () {
      if (S.playing) stopAudio();
      else startAudio();
    });
    el.playBtn = playBtn;

    row.appendChild(recBtn);
    row.appendChild(playBtn);

    /* 3) ورقة المصحف */
    var card2 = ce("div", "nq-card");
    card2.style.padding = "12px";
    card2.style.position = "relative";

    var hint = ce("p", "nq-hint", "تم اختيار رسم — اضغط زر الحذف لإزالته");
    hint.style.display = "none";
    el.hint = hint;

    var sheetWrap = ce("div");
    sheetWrap.style.minWidth = "0";
    var scaleWrap = ce("div");
    scaleWrap.style.width = "100%";
    scaleWrap.style.fontSize = "calc(" + BASE_FONT + "px * 1)";
    el.scaleWrap = scaleWrap;

    var sheet = ce("div", "nq-sheet");
    el.sheet = sheet;

    var text = ce("div", "nq-text");
    text.setAttribute("dir", "rtl");
    el.text = text;
    sheet.appendChild(text);

    var marks = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    marks.setAttribute("class", "nq-marks is-off");
    marks.setAttribute("preserveAspectRatio", "none");
    el.marks = marks;
    bindDrawing(marks, sheet);
    sheet.appendChild(marks);

    scaleWrap.appendChild(sheet);
    sheetWrap.appendChild(scaleWrap);

    /* شريط التنقل */
    var nav = ce("div", "nq-nav");
    var next = ce("button", "nq-btn");
    next.type = "button";
    next.appendChild(icon("chevronRight"));
    next.appendChild(document.createTextNode("التالية"));
    next.addEventListener("click", function () { goPage(S.page + 1); });
    var pill = ce("span", "nq-pill", "صفحة " + arNum(S.page));
    var prev = ce("button", "nq-btn");
    prev.type = "button";
    prev.appendChild(document.createTextNode("السابقة"));
    prev.appendChild(icon("chevronLeft"));
    prev.addEventListener("click", function () { goPage(S.page - 1); });
    el.next = next;
    el.prev = prev;
    el.pill = pill;
    nav.appendChild(next);
    nav.appendChild(pill);
    nav.appendChild(prev);

    card2.appendChild(hint);
    card2.appendChild(sheetWrap);
    card2.appendChild(nav);

    /* 4) الملاحظة */
    var note = ce(
      "p",
      "nq-note",
      "النص بالرسم العثماني برواية حفص عن عاصم وفق ترقيم صفحات مصحف المدينة، محفوظ داخل التطبيق (المصدر: Tanzil)."
    );

    wrap.appendChild(card1);
    wrap.appendChild(row);
    wrap.appendChild(card2);
    wrap.appendChild(note);

    /* أدوات السبورة والتكبير — ثابتة على الشمال */
    var tools = ce("div", "nq-tools");
    el.tools = tools;

    var penBtn = ce("button", "nq-btn nq-icon");
    penBtn.type = "button";
    penBtn.setAttribute("aria-label", "أدوات السبورة");
    penBtn.appendChild(icon("pencil"));
    penBtn.addEventListener("click", function () {
      S.pen = !S.pen;
      S.selected = null;
      if (!S.pen) S.selected = null;
      renderTools();
      renderMarks();
    });
    el.penBtn = penBtn;

    el.extra = ce("div");
    el.extra.style.display = "none";
    el.extra.style.flexDirection = "column";
    el.extra.style.alignItems = "center";
    el.extra.style.gap = "4px";

    var dot = ce("span", "nq-dot");
    dot.title = "اللون الأحمر";

    var rectBtn = ce("button", "nq-btn nq-icon");
    rectBtn.type = "button";
    rectBtn.setAttribute("aria-label", "مربع أو مستطيل");
    rectBtn.appendChild(icon("square"));
    rectBtn.addEventListener("click", function () {
      S.tool = "rect";
      renderTools();
    });

    var freeBtn = ce("button", "nq-btn nq-icon");
    freeBtn.type = "button";
    freeBtn.setAttribute("aria-label", "تحديد حر");
    freeBtn.appendChild(icon("penLine"));
    freeBtn.addEventListener("click", function () {
      S.tool = "pen";
      renderTools();
    });

    var undoBtn = ce("button", "nq-btn nq-icon");
    undoBtn.type = "button";
    undoBtn.setAttribute("aria-label", "تراجع");
    undoBtn.appendChild(icon("undo"));
    undoBtn.addEventListener("click", function () {
      var list = S.marks[S.page] || [];
      list.pop();
      S.marks[S.page] = list;
      S.selected = null;
      renderMarks();
      renderTools();
    });

    var delBtn = ce("button", "nq-btn nq-icon");
    delBtn.type = "button";
    delBtn.setAttribute("aria-label", "حذف التحديد المختار");
    delBtn.title = "اضغط على رسم ثم احذفه";
    delBtn.appendChild(icon("trash"));
    delBtn.addEventListener("click", function () {
      if (!S.selected) return;
      var list = (S.marks[S.page] || []).filter(function (m) { return m.id !== S.selected; });
      S.marks[S.page] = list;
      S.selected = null;
      renderMarks();
      renderTools();
    });
    el.rectBtn = rectBtn;
    el.freeBtn = freeBtn;
    el.delBtn = delBtn;

    var sep = ce("span", "nq-sep");

    var zoomIn = ce("button", "nq-btn nq-icon");
    zoomIn.type = "button";
    zoomIn.setAttribute("aria-label", "تكبير");
    zoomIn.appendChild(icon("zoomIn"));
    zoomIn.addEventListener("click", function () {
      S.scale = Math.min(2, Math.round((S.scale + 0.25) * 100) / 100);
      applyScale();
      renderTools();
    });

    var zoomOut = ce("button", "nq-btn nq-icon");
    zoomOut.type = "button";
    zoomOut.setAttribute("aria-label", "تصغير");
    zoomOut.appendChild(icon("zoomOut"));
    zoomOut.addEventListener("click", function () {
      S.scale = Math.max(0.75, Math.round((S.scale - 0.25) * 100) / 100);
      applyScale();
      renderTools();
    });
    el.zoomIn = zoomIn;
    el.zoomOut = zoomOut;

    el.extra.appendChild(dot);
    el.extra.appendChild(rectBtn);
    el.extra.appendChild(freeBtn);
    el.extra.appendChild(undoBtn);
    el.extra.appendChild(delBtn);

    tools.appendChild(penBtn);
    tools.appendChild(el.extra);
    tools.appendChild(sep);
    tools.appendChild(zoomIn);
    tools.appendChild(zoomOut);

    root.appendChild(wrap);
    /* الأدوات بره الحاوية: الحاوية عليها transform فبتكسر position:fixed */
    document.body.appendChild(tools);
    if (ROUTE.test(location.hash || "")) tools.classList.add("on");
    renderTools();
  }

  function reciterName(id) {
    for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i].id === id) return RECITERS[i].name;
    return RECITERS[2].name;
  }

  function applyScale() {
    if (el.scaleWrap) el.scaleWrap.style.fontSize = "calc(" + BASE_FONT + "px * " + S.scale + ")";
  }

  function renderTools() {
    if (!el.penBtn) return;
    el.penBtn.setAttribute("aria-label", S.pen ? "إخفاء أدوات السبورة" : "أدوات السبورة");
    el.penBtn.innerHTML = "";
    el.penBtn.appendChild(icon(S.pen ? "x" : "pencil"));
    el.penBtn.classList.toggle("nq-tool-on", S.pen);
    el.extra.style.display = S.pen ? "flex" : "none";
    el.rectBtn.classList.toggle("nq-tool-on", S.tool === "rect");
    el.freeBtn.classList.toggle("nq-tool-on", S.tool === "pen");
    el.delBtn.disabled = !S.selected;
    el.delBtn.classList.toggle("nq-tool-on", !!S.selected);
    el.zoomIn.disabled = S.scale >= 2;
    el.zoomOut.disabled = S.scale <= 0.75;
    if (el.hint) el.hint.style.display = S.selected ? "block" : "none";
    if (el.marks) el.marks.classList.toggle("is-off", !S.pen);
    if (el.next) el.next.disabled = S.page >= MAX_PAGE;
    if (el.prev) el.prev.disabled = S.page <= 1;
    if (el.pill) el.pill.textContent = "صفحة " + arNum(S.page);
  }

  /* ---------------- نص المصحف ---------------- */
  function renderText(ayahs) {
    if (!el.text) return;
    el.text.innerHTML = "";
    var frag = document.createDocumentFragment();
    ayahs.forEach(function (ay) {
      var sp = ce("span");
      sp.setAttribute("data-ayah", ay.surah + ":" + ay.ayah);
      if (S.active === ay.surah + ":" + ay.ayah) sp.setAttribute("data-active", "true");

      if (ay.ayah === 1) {
        var band = ce("span", "nq-band", ay.surahName);
        sp.appendChild(band);
      }

      var body = ay.text.replace(/^\uFEFF/, "");
      body.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) {
          sp.appendChild(document.createTextNode(w));
          return;
        }
        var ws = ce("span", "nq-word", w);
        ws.setAttribute("data-quran-word", "true");
        sp.appendChild(ws);
      });

      sp.appendChild(document.createTextNode(" "));
      sp.appendChild(ce("span", "nq-num", "﴿" + arNum(ay.ayah) + "﴾"));
      sp.appendChild(document.createTextNode(" "));
      frag.appendChild(sp);
    });
    el.text.appendChild(frag);
    resizeMarks();
  }

  function setActive(key) {
    S.active = key || null;
    if (!el.text) return;
    var spans = el.text.querySelectorAll("[data-ayah]");
    for (var i = 0; i < spans.length; i++) {
      if (spans[i].getAttribute("data-ayah") === S.active) spans[i].setAttribute("data-active", "true");
      else spans[i].removeAttribute("data-active");
    }
  }

  /* ---------------- الصفحة ---------------- */
  function goPage(p) {
    var next = Math.min(MAX_PAGE, Math.max(1, Math.round(Number(p) || 1)));
    if (next === S.page && S.ayahs.length) {
      renderTools();
      return;
    }
    S.page = next;
    try { localStorage.setItem(LS_PAGE, String(next)); } catch (e) {}
    stopAudio();
    S.selected = null;
    renderTools();
    loadPage();
  }

  function loadPage() {
    if (!el.text) return;
    if (!DATA.pages) {
      el.text.innerHTML = "";
      el.text.appendChild(ce("p", "nq-loading", "جاري تحميل الصفحة…"));
      return;
    }
    S.ayahs = pageAyahs(S.page);
    if (!S.ayahs.length) {
      el.text.innerHTML = "";
      el.text.appendChild(ce("p", "nq-loading", "جاري تحميل الصفحة…"));
      return;
    }
    renderText(S.ayahs);
    if (el.surahBtn) el.surahBtn.firstChild.textContent = S.ayahs[0].surah + ". " + S.ayahs[0].surahName;
    renderTools();
  }

  /* ---------------- الرسم على الصفحة ---------------- */
  function sheetPoint(sheet, ev) {
    var r = sheet.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * 1000, ((ev.clientY - r.top) / r.width) * 1000];
  }

  function resizeMarks() {
    if (!el.marks || !el.sheet) return;
    var w = el.sheet.clientWidth || 1;
    var h = el.sheet.clientHeight || 1;
    el.marks.setAttribute("viewBox", "0 0 1000 " + (h / w) * 1000);
  }

  function renderMarks() {
    if (!el.marks) return;
    var list = S.marks[S.page] || [];
    el.marks.innerHTML = "";
    list.forEach(function (m) {
      var color = m.id === S.selected ? "#f59e0b" : m.color || "#d62828";
      var node;
      if (m.tool === "pen") {
        node = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
        node.setAttribute("points", m.pts.map(function (p) { return p.join(","); }).join(" "));
        node.setAttribute("fill", "none");
        node.setAttribute("stroke", color);
        node.setAttribute("stroke-width", "4");
        node.setAttribute("stroke-linecap", "round");
        node.setAttribute("stroke-linejoin", "round");
      } else {
        var a = m.pts[0];
        var b = m.pts[m.pts.length - 1];
        node = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        node.setAttribute("x", String(Math.min(a[0], b[0])));
        node.setAttribute("y", String(Math.min(a[1], b[1])));
        node.setAttribute("width", String(Math.abs(a[0] - b[0])));
        node.setAttribute("height", String(Math.abs(a[1] - b[1])));
        node.setAttribute("rx", "6");
        node.setAttribute("fill", "transparent");
        node.setAttribute("stroke", color);
        node.setAttribute("stroke-width", "4");
      }
      node.style.pointerEvents = "stroke";
      node.style.cursor = "pointer";
      node.addEventListener("pointerdown", function (e) {
        if (!S.pen) return;
        e.stopPropagation();
        S.selected = m.id;
        renderMarks();
        renderTools();
      });
      el.marks.appendChild(node);
    });
    resizeMarks();
  }

  function bindDrawing(svg, sheet) {
    var draft = null;
    svg.addEventListener("pointerdown", function (e) {
      if (!S.pen) return;
      e.preventDefault();
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      var p = sheetPoint(sheet, e);
      draft = {
        id: "m" + Date.now() + Math.random().toString(36).slice(2, 7),
        tool: S.tool,
        color: "#d62828",
        pts: [p, p]
      };
      S.selected = null;
      renderTools();
    });
    svg.addEventListener("pointermove", function (e) {
      if (!draft) return;
      var p = sheetPoint(sheet, e);
      if (draft.tool === "pen") draft.pts.push(p);
      else draft.pts = [draft.pts[0], p];
      renderMarks();
      var color = "#d62828";
      var node;
      if (draft.tool === "pen") {
        node = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
        node.setAttribute("points", draft.pts.map(function (q) { return q.join(","); }).join(" "));
        node.setAttribute("fill", "none");
      } else {
        var a = draft.pts[0];
        var b = draft.pts[draft.pts.length - 1];
        node = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        node.setAttribute("x", String(Math.min(a[0], b[0])));
        node.setAttribute("y", String(Math.min(a[1], b[1])));
        node.setAttribute("width", String(Math.abs(a[0] - b[0])));
        node.setAttribute("height", String(Math.abs(a[1] - b[1])));
        node.setAttribute("rx", "6");
        node.setAttribute("fill", "transparent");
      }
      node.setAttribute("stroke", color);
      node.setAttribute("stroke-width", "4");
      node.setAttribute("stroke-linecap", "round");
      node.setAttribute("stroke-linejoin", "round");
      node.style.pointerEvents = "none";
      svg.appendChild(node);
    });
    var finish = function () {
      if (!draft) return;
      var d = draft;
      draft = null;
      var a = d.pts[0];
      var b = d.pts[d.pts.length - 1];
      var dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      var keep = d.tool === "pen" ? d.pts.length > 2 : dist > 8;
      if (keep) {
        S.marks[S.page] = (S.marks[S.page] || []).concat([d]);
      }
      renderMarks();
    };
    svg.addEventListener("pointerup", finish);
    svg.addEventListener("pointercancel", function () {
      draft = null;
      renderMarks();
    });
  }

  /* ---------------- التلاوة ---------------- */
  function pad3(n) {
    return String(n).padStart(3, "0");
  }
  function audioUrl(ay) {
    if (S.reciter === "minshawi-teacher") {
      return (
        "https://everyayah.com/data/Minshawy_Teacher_128kbps/" + pad3(ay.surah) + pad3(ay.ayah) + ".mp3"
      );
    }
    return "https://cdn.islamic.network/quran/audio/128/" + S.reciter + "/" + ay.global + ".mp3";
  }

  function setPlayIcon(playing) {
    if (!el.playBtn) return;
    el.playBtn.innerHTML = "";
    el.playBtn.appendChild(icon(playing ? "pause" : "play"));
    el.playBtn.setAttribute("aria-label", playing ? "إيقاف التلاوة" : "تشغيل تلاوة الصفحة");
  }

  function startAudio() {
    if (!S.ayahs.length) {
      toast("لا توجد آيات في الصفحة");
      return;
    }
    S.queue = S.ayahs.slice();
    S.playing = true;
    S.loadingAudio = true;
    setPlayIcon(true);
    playAt(0);
    S.loadingAudio = false;
  }

  function playAt(i) {
    if (!S.playing) return;
    if (i >= S.queue.length) {
      stopAudio();
      return;
    }
    S.idx = i;
    var ay = S.queue[i];
    if (!S.audio) {
      S.audio = new Audio();
      S.audio.preload = "none";
    }
    var audio = S.audio;
    audio.onended = function () {
      playAt(i + 1);
    };
    audio.onerror = function () {
      if (!S.playing) return;
      toast("تعذر تشغيل التلاوة");
      stopAudio();
    };
    audio.src = audioUrl(ay);
    setActive(ay.surah + ":" + ay.ayah);
    var pr = audio.play();
    if (pr && pr.catch) {
      pr.catch(function () {
        if (!S.playing) return;
        toast("تعذر تشغيل التلاوة");
        stopAudio();
      });
    }
  }

  function stopAudio() {
    S.playing = false;
    if (S.audio) {
      try { S.audio.pause(); } catch (e) {}
      S.audio.onended = null;
      S.audio.onerror = null;
    }
    setPlayIcon(false);
    setActive(null);
  }

  /* ---------------- التركيب في المسار ---------------- */
  function ensureMounted() {
    var main = document.querySelector("main.app-main") || document.querySelector("main");
    if (!main) return false;
    if (!root) {
      root = ce("div", "nq");
      root.id = "nur-quran-page";
    }
    if (root.parentNode !== main) main.appendChild(root);
    document.documentElement.classList.add("nq-on");
    main.classList.add("nq-on");
    if (!built) build();
    return true;
  }

  function hideOwned() {
    document.documentElement.classList.remove("nq-on");
    if (el.tools) el.tools.classList.remove("on");
    var mains = document.querySelectorAll("main.nq-on");
    for (var i = 0; i < mains.length; i++) mains[i].classList.remove("nq-on");
  }

  /* نسيب شاشة القرآن القديمة في الـbundle ما ترسمش جوه #quran المخفي */
  function stubLegacyReader() {
    window.createQuranReader = function () {
      return {};
    };
    var host = document.getElementById("quran");
    if (host) {
      host.classList.remove("qr");
      if (host.children.length) host.innerHTML = "";
    }
  }

  function sync() {
    var on = ROUTE.test(location.hash || "");
    if (!on) {
      hideOwned();
      stopAudio();
      closeMenu();
      return;
    }
    stubLegacyReader();
    if (el.tools) el.tools.classList.add("on");
    if (!ensureMounted()) return;
    if (!DATA.pages) {
      loadData()
        .then(function () {
          if (!ROUTE.test(location.hash || "")) return;
          loadPage();
        })
        .catch(function () {
          toast("تعذر تحميل المصحف — تحقق من الاتصال");
        });
      loadPage();
      return;
    }
    if (!S.ayahs.length) loadPage();
  }

  function boot() {
    try {
      S.reciter = localStorage.getItem(LS_RECITER) || S.reciter;
    } catch (e) {}
    var saved = 0;
    try { saved = Number(localStorage.getItem(LS_PAGE)) || 0; } catch (e) {}
    if (saved >= 1 && saved <= MAX_PAGE) S.page = saved;
    if (!reciterName(S.reciter)) S.reciter = "ar.husary";

    window.addEventListener("hashchange", function () {
      sync();
    });
    sync();

    /* React بيرسم الشل بعد شوية — بنحاول لحد ما <main> يظهر */
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var on = ROUTE.test(location.hash || "");
      if (on && !(root && root.parentNode)) sync();
      if ((root && root.parentNode) || tries > 60 || !on) clearInterval(timer);
    }, 250);

    /* لو React أعاد تركيب الصفحة أو غيّر المسار، نرجع نضبط حالتنا */
    var appRoot = document.getElementById("root");
    if (appRoot && window.MutationObserver) {
      var pending = 0;
      new MutationObserver(function () {
        clearTimeout(pending);
        pending = setTimeout(sync, 30);
      }).observe(appRoot, { childList: true, subtree: false });
    }
    window.addEventListener("resize", resizeMarks);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
