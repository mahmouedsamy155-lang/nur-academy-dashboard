/* ============================================================
   board-pro.js — السبورة الكاملة (موديول مستقل، لا يلمس app.js)
   يُحمَّل بسطر واحد في index.html:
   <script src="./modules/enhance/board-pro.js" defer></script>
   يظهر تلقائيًا عند فتح #/tools/whiteboard، وبيغطي السبورة البسيطة.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurBoardPro) return;
  window.__nurBoardPro = true;

  var ROUTE = "#/tools/whiteboard";
  var LS_KEY = "nurboard-pro-v1";
  var LS_ON = "nurboard-pro-enabled";
  var COLORS = ["#1d4ed8", "#15803d", "#dc2626", "#c9a227", "#8b5a2b", "#4a2c17", "#111111", "#86efac", "#f472b6", "#38bdf8", "#facc15", "#8b5cf6"];
  var MAX_PAGES = 40;
  var PAPER = "#FDFBF3";
  var PH = 800;

  var S = {
    pages: [],
    noGrid: [],
    pdfTags: [],
    vids: {},
    z: 1, px: 0, py: 0,
    i: 0,
    color: "#111111",
    width: 4,
    eraser: false,
    tool: "pen",
    selVid: null,
    bar: { dock: "left", layout: "2", size: "md", hidden: false },
    grid: true,
    dark: false,
    focus: false,
    enabled: true,
    undo: [],
    redo: [],
    drawing: false,
    v: 0,
    dirty: false,
    paperW: 0, paperH: 0
  };

  /* خطوط الصفحات كعناصر (مرحلة 2): كل صفحة ليها مصفوفة خطوط في إحداثيات
     1200×800. الصورة لسه هي اللي بتترسم، والخطوط بتتسجل معاها في الملف. */
  var strokes = [];
  function strokesOf(i) { if (!strokes[i]) strokes[i] = []; return strokes[i]; }
  function fitStrokes() {
    while (strokes.length < S.pages.length) strokes.push([]);
    if (strokes.length > S.pages.length) strokes.length = S.pages.length;
  }
  function pagePt(p) {
    var c = el.canvas;
    var k = 1200 / (c ? c.width : 1200);
    return { x: Math.round(p.x * k), y: Math.round(p.y * k) };
  }

  var el = {}; // عناصر الواجهة
  var surahs = null; // قائمة السور بعد التحميل
  var partsCache = {};

  /* ---------- أدوات صغيرة ---------- */
  function ce(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function btn(label, title, fn, cls) {
    var b = ce("button", "bp-btn " + (cls || ""), label);
    b.type = "button";
    if (title) { b.title = title; b.setAttribute("aria-label", title); }
    b.addEventListener("click", fn);
    return b;
  }
  function toast(msg) {
    var t = ce("div", "bp-toast", msg);
    el.root.appendChild(t);
    setTimeout(function () { t.classList.add("out"); }, 1600);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
  }
  function newPage(w, h) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var x = c.getContext("2d");
    x.fillStyle = PAPER;
    x.fillRect(0, 0, w, h);
    return c.toDataURL("image/png");
  }

  /* ---------- التنسيق ---------- */
  var CSS = [
    ".bp-overlay{position:fixed;inset:0;z-index:70;display:none;flex-direction:column;background:#FBFBF6;color:#243024;font-family:Cairo,system-ui,sans-serif}",
    ".bp-overlay.on{display:flex}",
    /* الكانفس القديم بتاع صفحة الأدوات بيفضل في الـDOM تحت السبورة — بيتخفي
       وقت ما السبورة مفتوحة عشان مفيش كانفس ميت مرئي. */
    "body.nur-on-board .route-content canvas{visibility:hidden!important}",
    ".bp-overlay.dark{background:#141a15;color:#e8efe8}",
    ".bp-head{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid rgba(0,0,0,.08);background:#fff}",
    ".bp-overlay.dark .bp-head{background:#1b231c;border-color:rgba(255,255,255,.08)}",
    ".bp-title{font-family:Amiri,serif;font-size:18px;font-weight:700;margin-inline-end:auto}",
    ".bp-btn{white-space:nowrap;flex:none;border:1px solid rgba(0,0,0,.14);background:#fff;color:inherit;border-radius:10px;padding:7px 11px;font-size:13px;cursor:pointer;font-family:inherit;line-height:1.2}",
    ".bp-btn:hover{background:rgba(183,138,46,.12)}",
    ".bp-btn.on{background:#B78A2E;border-color:#B78A2E;color:#fff}",
    ".bp-overlay.dark .bp-btn{background:#232d24;border-color:rgba(255,255,255,.14)}",
    ".bp-tools{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid rgba(0,0,0,.08);background:#fff}",
    ".bp-overlay.dark .bp-tools{background:#1b231c;border-color:rgba(255,255,255,.08)}",
    ".bp-sw{flex:none;width:24px;height:24px;border-radius:999px;border:2px solid rgba(0,0,0,.15);cursor:pointer;padding:0}",
    ".bp-sw.on{box-shadow:0 0 0 3px #C9A227}",
    ".bp-sep{width:1px;height:22px;background:rgba(0,0,0,.12);margin:0 4px}",
    /* أزرار أيقونات كما في القديم: مربع ٣٢px، نشِط = خلفية ذهبية */
    ".bp-ib{width:32px;height:32px;padding:0;display:grid;place-items:center;border:0;background:transparent;border-radius:7px;color:inherit}",
    ".bp-ib:hover{background:rgba(183,138,46,.14)}",
    ".bp-ib.on{background:#B78A2E;color:#fff}",
    ".bp-ib.danger{color:#b3261e}",
    ".bp-ib.accent{background:rgba(183,138,46,.16);color:#8a6d2f}",
    ".bp-ic{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}",
    ".bp-dot{width:28px;height:28px;padding:0;border:0;background:transparent;display:grid;place-items:center;border-radius:8px}",
    ".bp-overlay .bp-tools .bp-ib{width:30px;height:30px;min-width:30px;min-height:30px;max-width:30px;max-height:30px;border-radius:6px}",
    ".bp-overlay .bp-tools .bp-ic{width:16px;height:16px}",
    ".bp-overlay .bp-tools .bp-dot{width:26px;height:26px;min-width:26px;min-height:26px;max-width:26px;max-height:26px;border-radius:7px}",
    ".bp-overlay .bp-tools .bp-sw{width:20px;height:20px;min-width:20px;min-height:20px;max-width:20px;max-height:20px;border-width:1.5px}",
    /* على اللمس: أهداف ≥٤٤px (القلم والممحاة والأحجام والألوان) */
    "@media (pointer:coarse),(max-width:767px){.bp-overlay .bp-tools .bp-ib{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;max-width:none!important;max-height:none!important;border-radius:10px!important}.bp-overlay .bp-tools .bp-dot{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;max-width:none!important;max-height:none!important}.bp-overlay .bp-tools .bp-sw{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;max-width:44px!important;max-height:44px!important}.bp-head .bp-ib{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}}",
    /* على اللمس: أعمدة الشبكة بعرض الهدف ٤٤px حتى لا تتراكب الأزرار داخل أعمدة ٣٠px */
    "@media (pointer:coarse),(max-width:767px){.bp-overlay[data-dock='left'][data-layout='1'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='1'] .bp-tools{grid-template-columns:44px!important;gap:4px!important}.bp-overlay[data-dock='left'][data-layout='2'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='2'] .bp-tools{grid-template-columns:repeat(2,44px)!important;gap:4px!important}.bp-overlay[data-dock='left'][data-layout='3'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='3'] .bp-tools{grid-template-columns:repeat(3,44px)!important;gap:4px!important}.bp-overlay[data-dock='left'][data-layout='grid'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='grid'] .bp-tools{grid-template-columns:repeat(2,44px)!important;gap:4px!important}.bp-overlay .bp-tools .bp-menu>summary.bp-lab{min-width:44px!important;width:44px!important;height:44px!important;min-height:44px!important;padding:1px!important}.bp-overlay .bp-tools .bp-menu>summary.bp-lab span{font-size:9px!important}}",
    ".bp-cbar{display:none}",
    "@media (pointer:coarse),(max-width:767px){.bp-cbar{display:flex;position:fixed;left:0;right:0;z-index:91;justify-content:center;gap:2px;padding:4px 2px;background:#fff;border-top:1px solid rgba(0,0,0,.1);box-shadow:0 -6px 14px -12px rgba(0,0,0,.4)}.bp-cbar.wrap{flex-wrap:wrap}.bp-cbar .bp-cb{width:44px;height:44px;padding:0;border:0;background:transparent;display:grid;place-items:center;border-radius:10px}.bp-cbar .bp-cb i{display:block;width:26px;height:26px;border-radius:999px;border:1px solid rgba(0,0,0,.18)}.bp-cbar .bp-cb.on{background:rgba(183,138,46,.2);box-shadow:inset 0 0 0 1px #B78A2E}.bp-cbar .bp-cb.more{font-family:inherit;font-size:11px;font-weight:800;color:#8a6d2f;background:rgba(183,138,46,.12);border:1px solid rgba(183,138,46,.35)}.bp-overlay[data-dock='bottom'] .bp-tools .bp-sw{display:none!important}}",
    ".bp-overlay[data-dock='bottom'] .bp-tools .bp-primary{order:-3!important}.bp-overlay[data-dock='bottom'] .bp-tools .bp-sw{order:-2!important}.bp-overlay[data-dock='bottom'] .bp-tools .bp-dot{order:-1!important}.bp-overlay[data-dock='bottom'] .bp-tools .bp-sep{order:0!important}}",
    ".bp-dot i{display:block;border-radius:999px;background:currentColor}",
    /* النقط كانت شفافة لأن currentColor كان transparent — لون صريح */
    ".bp-overlay .bp-tools .bp-dot{color:#243024}",
    ".bp-overlay.dark .bp-tools .bp-dot{color:#e8efe8}",
    ".bp-dot.on{background:rgba(183,138,46,.2);box-shadow:inset 0 0 0 1px #B78A2E;color:#243024}",
    ".bp-overlay.dark .bp-dot.on{color:#e8efe8}",
    ".bp-toggle{position:relative;width:44px;height:26px;border-radius:999px;background:rgba(0,0,0,.18);border:0;padding:0;flex:none;cursor:pointer;transition:background .18s}",
    ".bp-toggle::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:inset-inline-start .18s}",
    ".bp-toggle.on{background:#B78A2E}",
    ".bp-toggle.on::after{inset-inline-start:21px}",
    ".bp-preview{margin:8px 0;border:1px solid rgba(0,0,0,.16);border-radius:12px;overflow:auto;max-height:50dvh;background:#fff;flex:0 0 auto}",
    ".bp-book{position:fixed;top:56px;inset-inline-start:8px;width:min(50vw,210px);height:min(58vh,520px);z-index:190;background:#fffdf7;border:1px solid #e3d9c4;border-radius:14px;box-shadow:0 18px 40px -18px rgba(0,0,0,.35);display:flex;flex-direction:column;overflow:hidden;direction:rtl}",
    ".bp-book-frame{flex:1;width:100%;border:0;background:#fff;-webkit-overflow-scrolling:touch}",
    ".bp-book-head{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #eee2c8;font:700 13px/1.2 Cairo,system-ui,sans-serif;color:#3b2e12}",
    ".bp-book-page{margin-inline-start:auto;color:#8a7550;font-weight:600;font-size:11px}",
    ".bp-book-body{flex:1;overflow:auto;padding:8px;font:15px/1.9 Amiri,serif;text-align:justify;text-align-last:start;color:#111}",
    ".bp-book-body div{font-size:13px!important;margin:4px 0!important;padding:4px!important}",
    ".bp-book-bar{display:flex;gap:6px;padding:8px;border-top:1px solid #eee2c8}",
    ".bp-book-bar .bp-btn{flex:1;font-size:12px;padding:7px 4px}",
    ".bp-mushaf{width:1200px;padding:32px;box-sizing:border-box;background:#fff;color:#111;font:52px/1.9 'Amiri Quran',Amiri,serif;text-align:justify;text-align-last:start;text-justify:inter-word}",
    ".bp-pagebar{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:10px}",
    ".bp-pdfbar>*{flex:none;white-space:nowrap}",
    ".bp-paper{position:absolute;top:12px;left:0;transform-origin:0 0;will-change:transform}",
    ".bp-vids{position:absolute;inset:0;pointer-events:none}",
    ".bp-vids .bp-vwrap{pointer-events:auto}",
    ".bp-vids video{position:absolute;pointer-events:auto;border-radius:8px;background:#000;box-shadow:0 8px 22px -10px rgba(0,0,0,.55)}",
    ".bp-pdfbar{display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:2px;border-top:1px solid rgba(0,0,0,.10);background:rgba(183,138,46,.10);padding:4px 6px;font-size:11.5px;overflow:hidden}",
    ".bp-pdfbar .bp-ic{width:16px;height:16px;color:#c9a227}",
    ".bp-pdfname{max-width:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}",
    ".bp-pdfnum{height:26px;width:38px;border:1px solid rgba(0,0,0,.16);border-radius:8px;background:#fff;text-align:center;font:inherit;font-weight:700}",
    ".bp-pdftotal{font-weight:700;opacity:.8}",
    ".bp-pdfnote{opacity:.7}",
    ".bp-pdfbar .bp-btn.bp-danger{color:#b3261e;border-color:rgba(179,38,30,.4);background:#fff;border-radius:8px;padding:3px 5px;font-size:11px;line-height:1.1}",
    ".bp-pdfbar .bp-ib{width:28px;height:28px;padding:0}",
    ".bp-pagebar .bp-btn:disabled{opacity:.45}",
    ".bp-legend{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 8px}",
    ".bp-chip{display:inline-flex;align-items:center;gap:5px;border:1px solid rgba(0,0,0,.14);border-radius:8px;padding:3px 8px;font-size:11.5px;background:#fff}",
    ".bp-chip i{width:8px;height:8px;border-radius:999px;display:block;flex:none}",
    ".bp-menu{position:relative}",
    /* قائمة «إدراج» لازم تطلع فوق الكانفس: شريط الأدوات كان z-index 20 والكانفس بيرسم فوقه */
    ".bp-overlay .bp-tools{z-index:120!important;overflow:visible!important}",
    ".bp-overlay .bp-menu>div{z-index:130!important}",
    ".bp-overlay .bp-tools .bp-menu>summary.bp-lab{row-gap:2px!important;line-height:1!important}",
    ".bp-overlay .bp-tools .bp-menu>summary.bp-lab svg{width:18px!important;height:18px!important;flex:0 0 auto}",
    ".bp-menu>summary{list-style:none;cursor:pointer}",
    ".bp-menu>summary::-webkit-details-marker{display:none}",
    ".bp-menu>div{position:absolute;z-index:60;top:calc(100% + 4px);inset-inline-start:0;width:max-content;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:12px;box-shadow:0 14px 30px -14px rgba(0,0,0,.4);padding:4px}",
    ".bp-menu>div button{display:block;width:100%;text-align:right;white-space:nowrap;background:none;border:0;padding:8px 10px;font:inherit;font-size:13px;border-radius:8px;color:inherit;cursor:pointer}",
    ".bp-menu>div button:hover{background:rgba(183,138,46,.12)}",
    /* الشريط العلوي/السفلي */
    ".bp-overlay[data-dock='top'][data-layout='1'] .bp-tools,.bp-overlay[data-dock='bottom'][data-layout='1'] .bp-tools{flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;box-shadow:inset -18px 0 14px -14px rgba(0,0,0,.3),inset 18px 0 14px -14px rgba(0,0,0,.3)}",
    ".bp-overlay[data-dock='top'][data-layout='1'] .bp-tools::-webkit-scrollbar,.bp-overlay[data-dock='bottom'][data-layout='1'] .bp-tools::-webkit-scrollbar{height:0}",
    ".bp-overlay[data-dock='top'][data-layout='2'] .bp-tools,.bp-overlay[data-dock='bottom'][data-layout='2'] .bp-tools{display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,min-content);grid-auto-columns:min-content;justify-content:start;overflow-x:auto}",
    ".bp-overlay[data-dock='top'][data-layout='3'] .bp-tools,.bp-overlay[data-dock='bottom'][data-layout='3'] .bp-tools{display:grid;grid-auto-flow:column;grid-template-rows:repeat(3,min-content);grid-auto-columns:min-content;justify-content:start;overflow-x:auto}",
    ".bp-overlay[data-dock='top'][data-layout='grid'] .bp-tools,.bp-overlay[data-dock='bottom'][data-layout='grid'] .bp-tools{flex-wrap:wrap!important;overflow:visible!important}",
    ".bp-overlay[data-size='sm'] .bp-tools .bp-sw{width:20px;height:20px}",
    ".bp-overlay[data-dock='float'] .bp-tools{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:80;max-width:calc(100vw - 20px);border:1px solid rgba(0,0,0,.12);border-radius:14px;box-shadow:0 14px 34px -14px rgba(0,0,0,.45);padding:8px}",
    ".bp-overlay[data-dock='left'] .bp-tools,.bp-overlay[data-dock='right'] .bp-tools{position:absolute;top:52px;bottom:52px;z-index:20;display:grid;grid-auto-rows:min-content;align-content:start;justify-content:center;gap:3px;padding:5px;overflow-y:auto;border-radius:12px;box-shadow:0 10px 26px -14px rgba(0,0,0,.4);background:#fff}",
    ".bp-overlay.dark[data-dock='left'] .bp-tools,.bp-overlay.dark[data-dock='right'] .bp-tools{background:#1b231c}",
    ".bp-overlay[data-dock='left'][data-layout='1'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='1'] .bp-tools{grid-template-columns:30px}",
    ".bp-overlay[data-dock='left'][data-layout='2'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='2'] .bp-tools{grid-template-columns:repeat(2,30px)}",
    ".bp-overlay[data-dock='left'][data-layout='3'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='3'] .bp-tools{grid-template-columns:repeat(3,30px)}",
    ".bp-overlay[data-dock='left'][data-layout='grid'] .bp-tools,.bp-overlay[data-dock='right'][data-layout='grid'] .bp-tools{grid-template-columns:repeat(2,minmax(0,1fr))}",
    ".bp-overlay[data-dock='left'] .bp-menu>div{inset-inline-start:auto;left:calc(100% + 6px);top:0}",
    /* زر «إدراج» بنص ظاهر: على ٣٩٠px الرف عمود ٧٣px وأيقونة ٣٠px لوحدها مش بتتلاقى */
    ".bp-overlay .bp-tools .bp-menu>summary.bp-lab{width:auto;min-width:60px;max-width:none;height:40px;min-height:40px;padding:2px 4px;gap:1px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(183,138,46,.14);border:1px solid rgba(183,138,46,.35)}",
    ".bp-overlay .bp-tools .bp-menu>summary.bp-lab span{font-size:10.5px;font-weight:800;line-height:1;white-space:nowrap}",
    ".bp-overlay[data-dock='right'] .bp-menu>div{inset-inline-start:auto;right:calc(100% + 6px);top:0}",
    ".bp-overlay[data-dock='left'] .bp-tools .bp-sep,.bp-overlay[data-dock='right'] .bp-tools .bp-sep{grid-column:1/-1;width:auto;height:1px;margin:2px 6px}",
    ".bp-overlay[data-dock='left'] .bp-tools .bp-sw,.bp-overlay[data-dock='right'] .bp-tools .bp-sw{width:24px;height:24px;justify-self:center}",
    ".bp-overlay[data-dock='left'] .bp-tools .bp-dot,.bp-overlay[data-dock='right'] .bp-tools .bp-dot{justify-self:center}",
    ".bp-overlay[data-dock='left'] .bp-tools{left:8px}",
    ".bp-overlay[data-dock='right'] .bp-tools{right:8px}",
    ".bp-overlay[data-dock='left'] .bp-tools .bp-btn,.bp-overlay[data-dock='right'] .bp-tools .bp-btn{width:100%;text-align:right}",
    ".bp-bar-opt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}",
    ".bp-bar-opt button{border:1px solid rgba(0,0,0,.14);background:#fff;color:inherit;border-radius:9px;padding:7px 4px;font-size:12px;font-family:inherit;cursor:pointer}",
    ".bp-bar-opt button.on{border-color:#B78A2E;background:rgba(183,138,46,.14);font-weight:700}",
    ".bp-stage{flex:1;position:relative;overflow:auto;padding:0;display:block;background:#EFEDE4}",
    ".bp-canvas{display:block;background:#FDFBF3;border-radius:2px;box-shadow:0 1px 3px rgba(0,0,0,.14),0 8px 22px rgba(0,0,0,.08);outline:1px solid rgba(36,48,36,.16);touch-action:none;max-width:none}",
    ".bp-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0;padding:4px 2px;font-size:12px;border-top:1px solid rgba(0,0,0,.08);background:#fff}",
    ".bp-foot span{white-space:nowrap}",
    ".bp-foot .bp-ib{width:26px;height:26px;min-width:0;min-height:0;padding:0}",
    ".bp-foot .bp-del{color:#b3261e}",
    ".bp-count{font-weight:700;min-width:34px;text-align:center;font-size:12px}",
    ".bp-sel{font:inherit;font-size:12px;font-weight:700;height:26px;min-height:0;line-height:24px;padding:0 1px;border:1px solid rgba(0,0,0,.14);border-radius:6px;background:#fff;color:inherit;text-align:center;width:38px;min-width:38px;max-width:78px;-webkit-appearance:none;appearance:none;text-align-last:center}",
    ".bp-overlay.dark .bp-sel{background:#1b231c;border-color:rgba(255,255,255,.18)}",
    ".bp-cert-wrap{position:relative;width:100%;max-width:100%;overflow:hidden;border-radius:10px;border:1px solid rgba(0,0,0,.12);background:#EFEDE4}",
    ".bp-cert-surface{position:absolute;top:0;right:0;width:1000px;height:707px;transform-origin:top right;direction:rtl;user-select:none;touch-action:none}",
    ".bp-cert-frame{position:absolute;inset:16px;border:6px double #c9a227;border-radius:2px;pointer-events:none}",
    ".bp-cert-frame2{position:absolute;inset:32px;border:2px solid rgba(201,162,39,.53);border-radius:2px;pointer-events:none}",
    ".bp-cert-item{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;padding:0 8px;cursor:move;line-height:1.2}",
    ".bp-cert-item.on{outline:2px dashed #2c9cd6;outline-offset:2px}",
    ".bp-cert-hint{font-size:12px;opacity:.7;margin:8px 0 6px}",
    ".bp-cert-editor{display:flex;flex-direction:column;gap:8px;margin-bottom:8px}",
    ".bp-cert-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}",
    ".bp-cert-fld{display:flex;flex-direction:column;gap:3px;flex:1 1 120px;min-width:0}",
    ".bp-cert-lab{font-size:12px;font-weight:700;opacity:.8}",
    ".bp-cert-input{width:100%;height:32px;padding:0 8px;border:1px solid rgba(0,0,0,.18);border-radius:8px;font:inherit;font-size:13px}",
    ".bp-cert-font{width:100%;min-width:0;height:32px}",
    ".bp-cert-range{flex:1;min-width:0}",
    ".bp-cert-sz{width:32px;height:32px;padding:0;font-size:16px;line-height:1}",
    ".bp-cert-dot{width:24px;height:24px;border-radius:50%;border:1px solid rgba(0,0,0,.18);padding:0}",
    ".bp-cert-dot.on{box-shadow:0 0 0 2px #B78A2E}",
    ".bp-cert-grad{width:44px;height:26px;border-radius:6px;border:1px solid rgba(0,0,0,.18);padding:0}",
    ".bp-cert-grad.on{box-shadow:0 0 0 2px #B78A2E}",
    ".bp-cert-none{height:26px;font-size:12px;padding:0 8px}",
    ".bp-cert-color{width:44px;height:32px;padding:0;border:1px solid rgba(0,0,0,.18);border-radius:8px;background:#fff}",
    ".bp-cert-act{width:32px;height:32px;padding:0;font-size:13px}",
    ".bp-cert-tools{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}",
    ".bp-cert-sections{display:flex;flex-direction:column;gap:6px;margin-top:10px}",
    ".bp-cert-sec{font-size:12.5px;font-weight:700;margin:6px 0 0;opacity:.85}",
    ".bp-cert-tplrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
    ".bp-cert-tpl{width:96px;height:64px;padding:0;overflow:hidden;font-size:11.5px;line-height:1.2;white-space:normal}",
    ".bp-cert-tpl.on{box-shadow:0 0 0 2px #B78A2E}",
    ".bp-cert-tpl img{width:100%;height:100%;object-fit:cover;display:block}",
    ".bp-cert-tplbox{position:relative}",
    ".bp-cert-tpldel{position:absolute;top:-6px;left:-6px;width:20px;height:20px;border-radius:50%;border:0;background:#b3261e;color:#fff;font-size:11px;line-height:1;padding:0}",
    ".bp-cert-note{font-size:11.5px;opacity:.65}",
    ".bp-cert-hist{display:flex;flex-direction:column;gap:6px;max-height:180px;overflow:auto}",
    ".bp-cert-hrow{display:flex;align-items:center;gap:6px;border:1px solid rgba(0,0,0,.12);border-radius:10px;padding:4px 8px;font-size:12.5px}",
    ".bp-cert-hname{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".bp-cert-hdate{font-size:11.5px;opacity:.65}",
    ".bp-cert-hopen{height:28px;font-size:12px;padding:0 8px}",
    ".bp-cert-hdel{width:28px;height:28px;padding:0;color:#b3261e}",
    ".bp-cert-bg{width:48px;height:32px;border-radius:6px;border:1px solid rgba(0,0,0,.18);padding:0}",
    ".bp-cert-bg.on{box-shadow:0 0 0 2px #B78A2E}",
    ".bp-vwrap{position:absolute;z-index:5;border-radius:8px;overflow:hidden}",
    ".bp-vwrap.on{outline:2px dashed #2c9cd6;outline-offset:2px;overflow:visible}",
    ".bp-vhandle{position:absolute;left:-8px;bottom:-8px;width:18px;height:18px;border-radius:5px;background:#2c9cd6;border:2px solid #fff;touch-action:none}",
    ".bp-grip{display:grid;place-items:center;width:26px;height:26px;flex:none;border-radius:6px;color:rgba(36,48,36,.55);cursor:grab;touch-action:none}",
    ".bp-grip:active{cursor:grabbing}",
    ".bp-grip .bp-ic{width:16px;height:16px}",
    ".bp-grp{display:flex;align-items:center;gap:1px}",
    ".bp-mp3desc{font-size:12.5px;opacity:.75;margin:0 0 8px}",
    ".bp-mp3row{flex-wrap:wrap}",
    ".bp-mp3row .bp-field{flex:1 1 120px}",
    ".bp-mp3sec{font-size:13px;font-weight:700;margin:12px 0 6px}",
    ".bp-mp3chips{display:flex;flex-wrap:wrap;gap:6px}",
    ".bp-chip2{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(188,144,65,.45);background:#fdfaf4;border-radius:999px;padding:4px 10px;font-size:12px}",
    ".bp-chip2 button{border:0;background:none;color:#8a7f70;cursor:pointer;font-size:14px;line-height:1;padding:0}",
    ".bp-mp3empty{font-size:12.5px;opacity:.6}",
    ".bp-mp3acts{flex-wrap:wrap;justify-content:flex-start;gap:6px;margin-top:10px}",
    ".bp-mp3prog{font-size:12px;font-weight:700;color:#c9a227}",
    ".bp-mp3audio audio{height:34px;max-width:100%}",
    ".bp-mp3note{font-size:11px;opacity:.6;margin:8px 0 0}",
    ".bp-mp3list{margin-top:8px}",
    ".bp-grp .bp-ib{width:26px;height:26px;padding:0}",
    ".bp-zoom{font-weight:700;min-width:40px;text-align:center;font-size:12px;font-variant-numeric:tabular-nums}",
    ".bp-overlay.dark .bp-foot{background:#1b231c;border-color:rgba(255,255,255,.08)}",
    ".bp-modal{position:absolute;inset:0;background:rgba(20,26,21,.45);display:none;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;z-index:200}",
    ".bp-modal.on{display:flex}",
    ".bp-card{background:#fff;color:#243024;border-radius:16px;padding:16px;width:min(520px,calc(100vw - 24px));max-width:100%;box-sizing:border-box;max-height:calc(100dvh - 24px);overflow:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;box-shadow:0 20px 50px -20px rgba(0,0,0,.5)}",
    ".bp-card h3{margin:0 0 10px;font-family:Amiri,serif;font-size:18px}",
    ".bp-field{display:block;margin:8px 0;font-size:13px}",
    ".bp-field select,.bp-field input{width:100%;margin-top:4px;padding:8px;border-radius:10px;border:1px solid rgba(0,0,0,.16);font-family:inherit;font-size:13px;background:#fff;color:#243024}",
    ".bp-row{display:flex;gap:8px}.bp-row>*{flex:1}",
    ".bp-actions{display:flex;gap:8px;justify-content:flex-start;margin-top:12px}",
    ".bp-legend{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}",
    ".bp-chip{display:inline-flex;align-items:center;gap:5px;font-size:11px;border:1px solid rgba(0,0,0,.12);border-radius:999px;padding:3px 8px;background:#fff}",
    ".bp-chip i{width:9px;height:9px;border-radius:999px;display:inline-block}",
    ".bp-toast{position:absolute;bottom:calc(84px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);z-index:260;background:#fff;color:#243024;border:1px solid rgba(183,138,46,.45);padding:10px 16px;border-radius:12px;font-size:13px;max-width:calc(100vw - 32px);text-align:center;box-shadow:0 14px 30px -16px rgba(0,0,0,.35);opacity:1;transition:opacity .4s}",
    ".bp-toast.out{opacity:0}",
    ".bp-focus .bp-head,.bp-focus .bp-tools,.bp-focus .bp-foot{display:none}",
    ".bp-title{flex:none}",".bp-foot{padding:4px}",".bp-hint{font-size:11px;opacity:.6;padding:0 12px 6px}"
  ].join("\n");

  /* ---------- بناء الواجهة ---------- */
  /* ---------- تخصيص شريط الأدوات (القديم: المكان · الترتيب · الحجم) ---------- */
  var BAR_KEY = "nur.board.bar";
  function barLoad() {
    try {
      var raw = localStorage.getItem(BAR_KEY);
      if (!raw) { if (window.innerWidth < 640) S.bar.size = "sm"; if (window.matchMedia && window.matchMedia("(pointer:coarse)").matches) S.bar.dock = "bottom"; return; }
      var d = JSON.parse(raw);
      if (d && typeof d === "object") {
        S.bar = { dock: d.dock || "left", layout: d.layout || "2", size: d.size || "md", hidden: !!d.hidden };
      }
    } catch (e) {}
  }
  function barSave() { try { localStorage.setItem(BAR_KEY, JSON.stringify(S.bar)); } catch (e) {} }
  function railInset() {
    if (!el.tools || S.bar.hidden) return 0;
    if (S.bar.dock !== "left" && S.bar.dock !== "right") return 0;
    return el.tools.offsetWidth + 8;
  }
  /* كل سطح سفلي يقعد جانب الرف، ما يركبش فوقه */
  function placeCbar() {
    if (!el.cbar || !el.tools) return;
    var tr = el.tools.getBoundingClientRect();
    var bottom = Math.max(0, Math.round(window.innerHeight - tr.top));
    el.cbar.style.bottom = bottom + "px";
  }
  function layoutBars() {
    var inset = railInset();
    var ml = S.bar.dock === "left" ? inset + "px" : "0px";
    var mr = S.bar.dock === "right" ? inset + "px" : "0px";
    [el.foot, el.pdfBar].forEach(function (n) {
      if (!n) return;
      n.style.marginLeft = ml;
      n.style.marginRight = mr;
    });
    if (el.stage) {
      el.stage.style.paddingLeft = S.bar.dock === "left" ? inset + "px" : "0px";
      el.stage.style.paddingRight = S.bar.dock === "right" ? inset + "px" : "0px";
    }
    placeCbar();
  }
  function applyBar() {
    var root = el.root, tools = el.tools;
    if (!root || !tools) return;
    root.dataset.dock = S.bar.dock;
    root.dataset.layout = S.bar.layout;
    root.dataset.size = S.bar.size;
    tools.style.display = S.bar.hidden ? "none" : "";
    if (el.btnToolsRestore) el.btnToolsRestore.style.display = S.bar.hidden ? "" : "none";
    if (S.bar.dock === "bottom" && el.foot) root.insertBefore(tools, el.foot);
    else if (el.stage) root.insertBefore(tools, el.stage);
    /* لا نغيّر position الجذر: الغلاف ثابت ملء الشاشة، والرف يُثبَّت داخله بـ absolute */
    layoutBars();
    if (el.stage && el.canvas) {
      try { resizeCanvas(); } catch (e) { if (window.console) console.error("bp-applybar-resize", e); }
    }
  }
  function openBarConfig() {
    var m = el.modal;
    m.innerHTML = "";
    var card = ce("div", "bp-card");
    card.appendChild(ce("h3", "", "الإضافات"));

    function group(title, items, cur, onPick) {
      var p = ce("p", "", title);
      p.style.cssText = "margin:10px 0 4px;font-size:12.5px;font-weight:700";
      card.appendChild(p);
      var g = ce("div", "bp-bar-opt");
      items.forEach(function (it) {
        var b = ce("button", it[0] === cur ? "on" : "", it[1]);
        b.type = "button";
        b.onclick = function () { onPick(it[0]); m.classList.remove("on"); openBarConfig(); };
        g.appendChild(b);
      });
      card.appendChild(g);
    }
    group("المكان", [["top", "أعلى"], ["bottom", "أسفل"], ["right", "يمين"], ["left", "يسار"], ["float", "عائم"]], S.bar.dock, function (v) { S.bar.dock = v; S.bar.hidden = false; barSave(); applyBar(); });
    group("الترتيب", [["1", "صف واحد"], ["2", "صفان"], ["3", "٣ صفوف"], ["grid", "شبكة"]], S.bar.layout, function (v) { S.bar.layout = v; barSave(); applyBar(); });

    var p3 = ce("p", "", "الحجم");
    p3.style.cssText = "margin:10px 0 4px;font-size:12.5px;font-weight:700";
    card.appendChild(p3);
    var g3 = ce("div", "bp-bar-opt");
    var bSmall = ce("button", "", "تصغير −");
    bSmall.type = "button";
    bSmall.onclick = function () { S.bar.size = "sm"; barSave(); applyBar(); m.classList.remove("on"); openBarConfig(); };
    var bBig = ce("button", "", "تكبير +");
    bBig.type = "button";
    bBig.onclick = function () { S.bar.size = "md"; barSave(); applyBar(); m.classList.remove("on"); openBarConfig(); };
    var bHide = ce("button", "", "إخفاء");
    bHide.type = "button";
    bHide.onclick = function () { S.bar.hidden = true; barSave(); applyBar(); m.classList.remove("on"); };
    g3.appendChild(bSmall); g3.appendChild(bBig); g3.appendChild(bHide);
    card.appendChild(g3);

    var row = ce("div", "bp-row");
    var close = btn("إغلاق ✕", "إغلاق", function () { m.classList.remove("on"); });
    row.appendChild(close);
    card.appendChild(row);
    m.appendChild(card);
    m.classList.add("on");
  }

  /* ---------- أيقونات الشريط (نفس ترتيب القديم) ---------- */
  var ICON = {
    pen: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
    eraser: '<path d="m7 21-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    circle: '<circle cx="12" cy="12" r="9"/>',
    rect: '<rect x="3" y="5" width="18" height="14" rx="2"/>',
    arrow: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    text: '<path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
    folder: '<path d="m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    sliders: '<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6"/><path d="M9 8h6"/><path d="M17 16h6"/>',
    grid: '<path d="M3 3h7v7H3z"/><path d="M14 3h7v7h-7z"/><path d="M14 14h7v7h-7z"/><path d="M3 14h7v7H3z"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8"/>',
    focus: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/>',
    home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21V12h6v9"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    prev: '<path d="m15 18-6-6 6-6"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    zoomIn: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6"/><path d="M8 11h6"/>',
    zoomOut: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M8 11h6"/>',
    center: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/>',
    fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    select: '<path d="M4 3l7 17 2.5-6.5L20 11z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    line: '<path d="M5 19 19 5"/>',
    grip: '<path d="M9 5h.01"/><path d="M9 12h.01"/><path d="M9 19h.01"/><path d="M15 5h.01"/><path d="M15 12h.01"/><path d="M15 19h.01"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
  };
  function ico(name) {
    var b = ce("button", "bp-btn bp-ib");
    b.type = "button";
    b.innerHTML = '<svg class="bp-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>';
    return b;
  }
  function ib(name, label, fn, extra) {
    var b = ico(name);
    b.title = label;
    b.setAttribute("aria-label", label);
    if (extra) b.classList.add(extra);
    b.onclick = fn;
    return b;
  }
  function menu(name, label, items) {
    var d = ce("details", "bp-menu");
    var sm = document.createElement("summary");
    sm.className = "bp-btn bp-ib";
    sm.title = label;
    sm.setAttribute("aria-label", label);
    sm.innerHTML = '<svg class="bp-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>';
    d.appendChild(sm);
    var box = ce("div");
    items.forEach(function (it) {
      var b = ce("button", "", it[0]);
      b.type = "button";
      if (it[2] === "off") {
        /* بند لسه مش جاهز: يفضل ظاهر زي القديم ومقفول، مش يختفي */
        b.disabled = true;
        b.setAttribute("aria-disabled", "true");
        b.style.opacity = "0.45";
        b.style.cursor = "default";
        b.title = "قريبًا";
      } else {
        b.onclick = function () { d.removeAttribute("open"); it[1](); };
      }
      box.appendChild(b);
    });
    d.appendChild(box);
    /* بنود القائمة مش بتفضل في الـDOM وهي مقفولة: بتتحوّل لـfragment وترجع عند الفتح */
    var keep = document.createDocumentFragment();
    while (box.firstChild) keep.appendChild(box.firstChild);
    d.addEventListener("toggle", function () {
      if (d.open) { while (keep.firstChild) box.appendChild(keep.firstChild); }
      else { while (box.firstChild) keep.appendChild(box.firstChild); }
    });
    return d;
  }

  function build() {
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);

    var root = ce("div", "bp-overlay");
    root.dir = "rtl";
    el.root = root;

    var head = ce("div", "bp-head");
    el.head = head;
    el.title = ce("div", "bp-title", "سبورة نور الدين");
    head.appendChild(el.title);

    /* القديم: الإدراج والحفظ والتصدير كلها في شريط الأدوات، مش في العنوان.
       العنوان أزرار أيقونات بعناوين، عشان مايتقصّش منه زرار على الموبايل */
    el.btnGrid = ib("grid", "شبكة", function () { S.grid = !S.grid; sync(); });
    head.appendChild(el.btnGrid);
    el.btnDark = ib("moon", "وضع ليلي", function () { S.dark = !S.dark; sync(); });
    head.appendChild(el.btnDark);
    el.btnFocus = ib("focus", "وضع التركيز", function () { S.focus = !S.focus; sync(); });
    head.appendChild(el.btnFocus);
    head.appendChild(ib("home", "العودة إلى الرئيسية", function () { location.hash = "#/home"; }));
    el.btnToolsRestore = ib("sliders", "فتح الأدوات", function () { S.bar.hidden = false; barSave(); applyBar(); });
    el.btnToolsRestore.style.display = "none";
    head.appendChild(el.btnToolsRestore);
    head.appendChild(ib("x", "إغلاق السبورة الكاملة", function () { S.enabled = false; sync(); }));
    root.appendChild(head);

    var tools = ce("div", "bp-tools");
    el.tools = tools;

    /* زي القديم: مقبض تسحب منه الشريط نفسه وتغيّر مكانه */
    var grip = ce("span", "bp-grip");
    grip.setAttribute("role", "button");
    grip.setAttribute("aria-label", "اسحب لتغيير مكان الأدوات");
    grip.title = "اسحب لتغيير مكان الأدوات";
    grip.innerHTML = '<svg class="bp-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON.grip + '</svg>';
    grip.addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      var r = root.getBoundingClientRect();
      function mv(e2) {
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e2.clientX - cx, dy = e2.clientY - cy;
        grip.dataset.want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "bottom" : "top");
        grip.style.opacity = ".6";
      }
      function up() {
        window.removeEventListener("pointermove", mv);
        window.removeEventListener("pointerup", up);
        grip.style.opacity = "";
        var want = grip.dataset.want;
        if (want && want !== S.bar.dock) {
          S.bar.dock = want; S.bar.hidden = false; barSave(); applyBar();
          toast("اتغيّر مكان الأدوات");
        }
      }
      window.addEventListener("pointermove", mv);
      window.addEventListener("pointerup", up);
    });
    tools.appendChild(grip);

    /* أدوات الرسم أولًا — بنفس ترتيب القديم (قلم · ممحاة · دائرة · مستطيل · سهم · نص) */
    [["pen", "pen", "قلم"], ["eraser", "eraser", "ممحاة"], ["hand", "hand", "يد (تحريك)"], ["select", "select", "تحديد"],
     ["line", "line", "خط"], ["arrow", "arrow", "سهم"], ["circle", "circle", "دائرة"],
     ["rect", "rect", "مستطيل"], ["text", "text", "نص"]].forEach(function (t) {
      var b = ib(t[1], t[2], function () {
        if (t[0] === "eraser") { S.tool = "pen"; S.eraser = true; }
        else { S.tool = t[0]; S.eraser = false; }
        sync();
      });
      if (t[0] === "eraser") el.btnEraser = b; else b.dataset.tool = t[0];
      tools.appendChild(b);
    });
    tools.appendChild(ce("span", "bp-sep"));
    tools.appendChild(ib("undo", "تراجع (Ctrl+Z)", undo));
    tools.appendChild(ib("redo", "إعادة (Ctrl+Y)", redo));
    tools.appendChild(ib("copy", "نسخ العنصر", copySel));
    tools.appendChild(ib("trash", "حذف العنصر", delSel, "bp-del"));
    tools.appendChild(ce("span", "bp-sep"));

    var addM = menu("plus", "إدراج", [
      ["إدراج صورة من الجهاز", insertImage],
      ["إدراج فيديو من الجهاز", insertVideo],
      ["إضافة ملف PDF", insertPdf],
      ["إدراج صفحة من القرآن الكريم", openQuranPage],
      ["إدراج آيات", openQuran],
      ["تحويل الآيات إلى MP3", openAyatMp3],
      ["محرر شهادات التقدير", openCert],
      ["فتح الكتاب بجانب السبورة", openBookBeside]
    ]);
    var addSum = addM.querySelector("summary");
    addSum.classList.add("accent", "bp-lab");
    /* الليبل «إدراج» اتشال — كان متراكب على زرار إضافة الصفحة */
    /* «MP3» بخط لاتيني زي القديم — مانسيبش محوّل الأرقام يغيّرها */
    Array.prototype.forEach.call(addM.querySelectorAll("div button"), function (b) {
      if (b.textContent.indexOf("تحويل الآيات") === 0) {
        b.setAttribute("data-keep-latin", "1");
        b.textContent = "تحويل الآيات إلى MP3";
      }
    });
    tools.appendChild(addM);

    /* الأزرار الأساسية: مثبّتة أول الشريط على اللمس (حفظ · فتح · مسح) */
    var bSave = ib("save", "حفظ ملف السبورة (Ctrl+S)", saveFile); bSave.classList.add("bp-primary");
    tools.appendChild(bSave);
    var bOpen = ib("folder", "فتح ملف سبورة", openFile); bOpen.classList.add("bp-primary");
    tools.appendChild(bOpen);
    tools.appendChild(menu("download", "تصدير", [
      ["صورة الصفحة الحالية", exportPage],
      ["صور كل الصفحات", exportAll]
    ]));
    var bClear = ib("trash", "مسح الصفحة", clearPage, "danger"); bClear.classList.add("bp-primary");
    tools.appendChild(bClear);
    tools.appendChild(ce("span", "bp-sep"));

    /* الأحجام: نقاط مثل القديم، العنوان «حجم N» */
    [2, 4, 7, 12, 20].forEach(function (w) {
      var b = ce("button", "bp-btn bp-dot");
      b.type = "button";
      b.dataset.w = w;
      b.title = "حجم " + w;
      b.setAttribute("aria-label", "حجم " + w);
      var dot = ce("i");
      var d = Math.min(18, w + 2); /* زي القديم بالحرف: Math.min(18, w+2) */
      dot.style.width = d + "px"; dot.style.height = d + "px";
      /* لون النقطة صريح — currentColor من الـCSS كان بيطلع شفاف */
      dot.style.background = "currentColor";
      b.appendChild(dot);
      b.onclick = function () { S.width = w; S.eraser = false; sync(); };
      tools.appendChild(b);
    });
    tools.appendChild(ce("span", "bp-sep"));

    COLORS.forEach(function (c) {
      var b = ce("button", "bp-sw");
      b.type = "button"; b.style.background = c; b.dataset.c = c;
      b.title = "لون"; b.setAttribute("aria-label", "لون " + c);
      b.addEventListener("click", function () { S.color = c; S.eraser = false; sync(); });
      tools.appendChild(b);
    });
    /* «لون مخصص» زي القديم: دايرة قوس قزح والـinput مخفي جواها */
    var customWrap = ce("label", "bp-sw bp-rain");
    customWrap.title = "لون مخصص"; customWrap.setAttribute("aria-label", "لون مخصص");
    customWrap.style.background = "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)";
    customWrap.style.position = "relative"; customWrap.style.overflow = "hidden";
    customWrap.style.display = "block"; customWrap.style.cursor = "pointer";
    var custom = ce("input");
    custom.type = "color"; custom.value = "#2B2B2B";
    custom.style.position = "absolute"; custom.style.inset = "0";
    custom.style.width = "100%"; custom.style.height = "100%";
    custom.style.opacity = "0"; custom.style.padding = "0"; custom.style.border = "0"; custom.style.cursor = "pointer";
    custom.addEventListener("input", function () { S.color = custom.value; S.eraser = false; sync(); });
    customWrap.appendChild(custom);
    tools.appendChild(customWrap);

    tools.appendChild(ce("span", "bp-sep"));
    tools.appendChild(ib("sliders", "الإضافات", openBarConfig));
    root.appendChild(tools);

    /* tooltip حقيقي بالعربي على أدوات الشريط — الـtitle لوحده مش بيبان على اللمس */
    var tip = ce("div", "bp-tip");
    tip.style.cssText = "position:fixed;z-index:400;pointer-events:none;background:#2b2415;color:#fffdf7;font:800 11.5px Cairo,system-ui,sans-serif;padding:4px 8px;border-radius:7px;box-shadow:0 6px 16px -8px rgba(0,0,0,.5);opacity:0;transition:opacity .12s;white-space:nowrap";
    root.appendChild(tip);
    function tipHide() { tip.style.opacity = "0"; }
    function tipShow(t) {
      var label = t.getAttribute("aria-label") || t.title || "";
      if (!label) return;
      tip.textContent = label;
      var r = t.getBoundingClientRect();
      tip.style.opacity = "1";
      var tw = tip.offsetWidth, th = tip.offsetHeight;
      var x = r.right + 8, y = r.top + (r.height - th) / 2;
      if (x + tw > window.innerWidth - 6) x = r.left - tw - 8;
      if (x < 6) x = 6;
      if (y < 6) y = 6;
      if (y + th > window.innerHeight - 6) y = window.innerHeight - th - 6;
      tip.style.left = Math.round(x) + "px";
      tip.style.top = Math.round(y) + "px";
    }
    /* تفويض على الجذر: يغطي أزرار الشريط والفوتر وأي أداة بتتضاف بعدين */
    var TIPSEL = ".bp-tools button, .bp-tools summary, .bp-foot button, .bp-head button";
    root.addEventListener("mouseover", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(TIPSEL) : null;
      if (t && root.contains(t)) tipShow(t); else tipHide();
    });
    root.addEventListener("mouseout", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(TIPSEL) : null;
      if (t) tipHide();
    });
    root.addEventListener("focusin", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(TIPSEL) : null;
      if (t) tipShow(t);
    });
    root.addEventListener("focusout", tipHide);
    root.addEventListener("pointerdown", tipHide);

    /* شريط ألوان مثبّت فوق شريط الأدوات على اللمس: ٧ ألوان ظاهرة + «المزيد» */
    var cbar = ce("div", "bp-cbar");
    var moreBtn = null;
    function cbarBuild(expanded) {
      cbar.innerHTML = "";
      var list = expanded ? COLORS : COLORS.slice(0, 6);
      list.forEach(function (c) {
        var b = ce("button", "bp-cb" + (S.color === c ? " on" : ""));
        b.type = "button"; b.title = "لون " + c; b.setAttribute("aria-label", "لون " + c);
        var i = ce("i"); i.style.background = c; b.appendChild(i);
        b.onclick = function () { S.color = c; S.eraser = false; sync(); cbarBuild(cbar.classList.contains("wrap")); };
        cbar.appendChild(b);
      });
      var rb = ce("button", "bp-cb"); rb.type = "button"; rb.title = "لون مخصص";
      rb.setAttribute("aria-label", "لون مخصص"); rb.style.position = "relative";
      var ri = ce("i"); ri.style.background = "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)"; rb.appendChild(ri);
      var rin = ce("input"); rin.type = "color"; rin.value = "#2B2B2B";
      rin.style.position = "absolute"; rin.style.inset = "0"; rin.style.width = "100%"; rin.style.height = "100%";
      rin.style.opacity = "0"; rin.style.padding = "0"; rin.style.border = "0";
      rin.addEventListener("input", function () { S.color = rin.value; S.eraser = false; sync(); });
      rb.appendChild(rin); cbar.appendChild(rb);
      if (!expanded) {
        var m = ce("button", "bp-cb more");
        m.type = "button"; m.textContent = "المزيد"; m.setAttribute("aria-label", "المزيد من الألوان");
        m.onclick = function () { cbar.classList.add("wrap"); cbarBuild(true); };
        cbar.appendChild(m);
      }
    }
    cbarBuild(false);
    el.cbar = cbar;
    root.appendChild(cbar);

    var stage = ce("div", "bp-stage");
    el.stage = stage;
    var paper = ce("div", "bp-paper");
    el.paper = paper;
    var canvas = ce("canvas", "bp-canvas");
    el.canvas = canvas;
    paper.appendChild(canvas);
    el.vids = ce("div", "bp-vids");
    paper.appendChild(el.vids);
    stage.appendChild(paper);
    root.appendChild(stage);

    var foot = ce("div", "bp-foot");
    el.foot = foot;
    var pgGroup = ce("div", "bp-grp");
    foot.appendChild(pgGroup);
    pgGroup.appendChild(ib("next", "الصفحة السابقة", function () { go(-1); }));
    el.pageSel = ce("select", "bp-sel");
    el.pageSel.setAttribute("data-keep-latin", "1");
    el.pageSel.title = "الانتقال إلى صفحة";
    el.pageSel.setAttribute("aria-label", "الانتقال إلى صفحة");
    el.pageSel.style.direction = "ltr";
    el.pageSel.style.unicodeBidi = "isolate";
    el.pageSel.addEventListener("change", function () { goTo(Number(el.pageSel.value)); });
    pgGroup.appendChild(el.pageSel);
    pgGroup.appendChild(ib("prev", "الصفحة التالية", function () { go(1); }));
    pgGroup.appendChild(ib("plus", "إضافة صفحة", addPage));
    pgGroup.appendChild(ib("trash", "حذف الصفحة", delPage, "bp-del"));
    var zgGroup = ce("div", "bp-grp");
    foot.appendChild(zgGroup);
    zgGroup.appendChild(ib("zoomOut", "تصغير", function () { zoomAt(1 / 1.2); }));
    el.zoomLabel = ce("span", "bp-zoom", "100%");
    el.zoomLabel.setAttribute("data-keep-latin", "1");
    zgGroup.appendChild(el.zoomLabel);
    zgGroup.appendChild(ib("zoomIn", "تكبير", function () { zoomAt(1.2); }));
    zgGroup.appendChild(ib("center", "إعادة التمركز", centerView));
    zgGroup.appendChild(ib("fit", "إعادة ضبط العرض", resetView));
    root.appendChild(foot);

    var modal = ce("div", "bp-modal");
    el.modal = modal;
    root.appendChild(modal);

    document.body.appendChild(root);
    bindCanvas();
    bindKeys();
    if (el.stage) el.stage.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType !== "touch" || S.z <= 1) return;
      var sx = ev.clientX, sy = ev.clientY, px0 = S.px, py0 = S.py, moved = false;
      function mv(e2) {
        var dx = e2.clientX - sx, dy = e2.clientY - sy;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        moved = true;
        S.px = px0 + dx; S.py = py0 + dy; applyZoom();
      }
      function up() {
        window.removeEventListener("pointermove", mv);
        window.removeEventListener("pointerup", up);
      }
      window.addEventListener("pointermove", mv);
      window.addEventListener("pointerup", up);
    }, { passive: true });
    if (el.stage) el.stage.addEventListener("wheel", function (ev) {
      ev.preventDefault();
      if (ev.ctrlKey || ev.metaKey) zoomAt(ev.deltaY < 0 ? 1.1 : 1 / 1.1, ev.clientX, ev.clientY);
      else { S.px -= ev.deltaX; S.py -= ev.deltaY; applyZoom(); }
    }, { passive: false });
    window.addEventListener("resize", function () { resizeCanvas(); layoutBars(); });
    window.addEventListener("hashchange", sync);
    setInterval(sync, 800);

    loadAuto();
    barLoad();
    applyBar();
    sync();
    try { resizeCanvas(); } catch (e) { if (window.console) console.error("bp-init-resize", e); }
    try { label(); } catch (e) { if (window.console) console.error("bp-init-label", e); }
    renderVideos();
  }

  /* ---------- إظهار/إخفاء ---------- */
  function onRoute() { return (location.hash || "").indexOf(ROUTE) !== -1; }
  function sync() {
    if (!onRoute()) S.enabled = true;
    if (el.canvas && el.canvas.width && S.grid !== el._gridWas) {
      el._gridWas = S.grid;
      redraw();
    }
    var show = onRoute() && S.enabled;
    el.root.classList.toggle("on", show);
    el.root.classList.toggle("dark", S.dark);
    el.root.classList.toggle("bp-focus", S.focus);
    el.canvas.classList.toggle("grid", S.grid);
    el.btnGrid.classList.toggle("on", S.grid);
    el.btnDark.classList.toggle("on", S.dark);
    el.btnFocus.classList.toggle("on", S.focus);
    el.btnEraser.classList.toggle("on", S.eraser);
    Array.prototype.forEach.call(el.root.querySelectorAll(".bp-sw[data-c]"), function (b) {
      b.classList.toggle("on", !S.eraser && b.dataset.c === S.color);
    });
    Array.prototype.forEach.call(el.root.querySelectorAll(".bp-btn[data-tool]"), function (b) {
      b.classList.toggle("on", !S.eraser && S.tool === b.dataset.tool);
    });
    Array.prototype.forEach.call(el.root.querySelectorAll(".bp-btn[data-w]"), function (b) {
      b.classList.toggle("on", !S.eraser && Number(b.dataset.w) === S.width);
    });
    if (show) {
      var st = el.stage || el.canvas.parentNode;
      var w = st ? st.clientWidth : 0;
      var dpr = window.devicePixelRatio || 1;
      /* عرض الورقة هو w-16 مش w — الفرق ده كان بيخلّي الشرط يتحقق كل ٨٠٠ms،
         وكل مرة بيعيد ضبط الكانفس ويمسح الخط اللي تحت الإيد */
      /* بنقارن مقاس المسرح اللي اتضبط عليه الكانفس آخر مرة — أي مقارنة تانية
         (زي عرض الورقة أو w*dpr) بتفضل غلط فتعيد الضبط كل ٨٠٠ms وتمسح الخط */
      var sh2 = st ? st.clientHeight : 0;
      var changed = (Math.abs(w - (el._stageW || 0)) > 1) || (Math.abs(sh2 - (el._stageH || 0)) > 1);
      if (w && !S.drawing && changed) {
        el._lastW = w;
        try { resizeCanvas(); } catch (e) { if (window.console) console.error("bp-sync-resize", e); }
      }
    }
  }

  /* ---------- الصفحات ---------- */
  function cur() { return S.pages[S.i]; }

  /* ---------- تكبير/تصغير — نفس حساب القديم ---------- */
  function applyZoom() {
    if (!el.paper) return;
    el.paper.style.transform = "translate(" + S.px + "px," + S.py + "px) scale(" + S.z + ")";
    if (el.zoomLabel) el.zoomLabel.textContent = Math.round(S.z * 100) + "%";
  }
  function baseOffset() {
    var bx = 0, by = 0;
    if (el.paper) {
      bx = parseFloat(el.paper.style.left) || 0;
      by = parseFloat(el.paper.style.top) || 0;
    }
    return { bx: bx, by: by };
  }
  function zoomAt(f, cx, cy) {
    var st = el.stage; if (!st) return;
    var r = st.getBoundingClientRect();
    var ax = cx == null ? r.left + r.width / 2 : cx;
    var ay = cy == null ? r.top + r.height / 2 : cy;
    var nz = Math.min(8, Math.max(0.1, S.z * f));
    var rx = ax - r.left, ry = ay - r.top;
    var o = baseOffset();
    S.px = rx - o.bx - (rx - o.bx - S.px) / S.z * nz;
    S.py = ry - o.by - (ry - o.by - S.py) / S.z * nz;
    S.z = nz;
    applyZoom();
  }
  function resetView() { S.z = 1; S.px = 0; S.py = 0; applyZoom(); }
  function centerView() {
    var st = el.stage; if (!st || !el.paper) return resetView();
    var o = baseOffset();
    var pw = el.paper.offsetWidth || el.canvas.clientWidth, ph = el.paper.offsetHeight || el.canvas.clientHeight;
    var cst = window.getComputedStyle(st);
    var padL = parseFloat(cst.paddingLeft) || 0, padR = parseFloat(cst.paddingRight) || 0;
    S.px = (st.clientWidth - padL - padR - pw * S.z) / 2 - o.bx + padL;
    S.py = (st.clientHeight - ph * S.z) / 2 - o.by;
    applyZoom();
  }
  function resizeCanvas() {
    /* إعادة الضبط بتعمل canvas.width = … وده بيمسح اللوحة كلها.
       ممنوع يحصل وإحنا بنرسم. */
    if (S.drawing) return;
    var stage = el.stage || el.canvas.parentNode;
    var pad = 0;
    if (el.stage) {
      var cst = window.getComputedStyle(el.stage);
      pad = (parseFloat(cst.paddingLeft) || 0) + (parseFloat(cst.paddingRight) || 0);
    }
    var sw = (stage.clientWidth - pad) || window.innerWidth, sh = stage.clientHeight || window.innerHeight - 120;
    if (!S.pages.length) { S.pages.push(blankSrc()); S.pdfTags.push(null); S.noGrid.push(false); }
    /* الصفحة بتملا المساحة كلها تحت الشريط — مش مستطيل ٣:٢ في النص */
    /* ٨px فراغ على كل ناحية: الورقة كانت بتلزق في حد الشاشة فبتبان مقصوصة من اليمين */
    var w = Math.max(160, sw - 16);
    var h = Math.max(220, Math.round(sh - 16));
    S.paperW = w; S.paperH = h;
    el.canvas.style.width = w + "px";
    el.canvas.style.height = h + "px";
    el.canvas.width = Math.round(w * (window.devicePixelRatio || 1));
    el.canvas.height = Math.round(h * (window.devicePixelRatio || 1));
    if (el.paper) {
      el.paper.style.left = "8px";
      el.paper.style.width = w + "px";
      el.paper.style.height = h + "px";
      var padL = 0;
      if (el.stage) padL = parseFloat(window.getComputedStyle(el.stage).paddingLeft) || 0;
      el.paper.style.left = Math.round(padL + Math.max(0, (sw - w) / 2)) + "px";
    }
    el._stageW = stage.clientWidth;
    el._stageH = stage.clientHeight;
    redraw();
    renderVideos();
    applyZoom();
    layoutBars();
  }
  /* ارتفاع الصفحة بوحدات ١٢٠٠ عرض (بيتبع مقاس الشاشة) */
  function pageUnitsH() {
    var w = S.paperW || 1200, h = S.paperH || PH;
    return Math.max(PH, Math.round(1200 * h / w));
  }
  var blankCache = {};
  function blankSrc() {
    var H = pageUnitsH();
    if (!blankCache[H]) {
      var c = document.createElement("canvas");
      c.width = 1200; c.height = H;
      var x = c.getContext("2d");
      x.fillStyle = PAPER; x.fillRect(0, 0, 1200, H);
      blankCache[H] = c.toDataURL("image/png");
    }
    return blankCache[H];
  }
  var plainCache = {};
  function isPlainPaper(src) {
    if (plainCache[src] !== undefined) return plainCache[src];
    plainCache[src] = false;
    var im = getImg(src);
    var test = function () {
      try {
        var c = document.createElement("canvas"); c.width = 8; c.height = 8;
        var x = c.getContext("2d"); x.drawImage(im, 0, 0, 8, 8);
        var d = x.getImageData(0, 0, 8, 8).data, ok = true;
        for (var i = 0; i < d.length; i += 4) {
          if (Math.abs(d[i] - 253) > 6 || Math.abs(d[i + 1] - 251) > 6 || Math.abs(d[i + 2] - 243) > 6) { ok = false; break; }
        }
        plainCache[src] = ok;
      } catch (e) { plainCache[src] = false; }
    };
    if (im.complete && im.naturalWidth) test(); else im.addEventListener("load", function () { test(); redraw(); }, { once: true });
    return plainCache[src];
  }
  var imgCache = {};
  function getImg(src) {
    if (!imgCache[src]) { var im = new Image(); im.src = src; imgCache[src] = im; }
    return imgCache[src];
  }
  function paintGridRect(ctx, x0, y0, x1, y1) {
    if (!S.grid) return;
    var dpr = window.devicePixelRatio || 1;
    var step = Math.max(8, Math.round(18 * dpr));
    var r = Math.max(0.8, 1.1 * dpr);
    ctx.save();
    ctx.fillStyle = "rgba(36,48,36,.16)";
    var gx = Math.max(step / 2, Math.floor(x0 / step) * step + step / 2);
    var gy = Math.max(step / 2, Math.floor(y0 / step) * step + step / 2);
    for (var x = gx; x <= x1; x += step) {
      for (var y = gy; y <= y1; y += step) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      }
    }
    ctx.restore();
  }
  function paintGrid(ctx, W, H) {
    if (!S.grid) return;
    var dpr = window.devicePixelRatio || 1;
    var step = Math.max(8, Math.round(18 * dpr));
    var r = Math.max(0.8, 1.1 * dpr);
    ctx.save();
    ctx.fillStyle = "rgba(36,48,36,.16)";
    for (var x = step / 2; x < W; x += step) {
      for (var y = step / 2; y < H; y += step) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      }
    }
    ctx.restore();
  }
  function redraw() {
    /* ممنوع نمسح اللوحة وإحنا بنرسم — ده كان بيقطع الخط في نص السحبة */
    if (S.drawing) return;
    var ctx = el.canvas.getContext("2d");
    var W = el.canvas.width, H = el.canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
    if (!cur()) return;
    var v = S.v;
    var src = cur();
    if (src === blankSrc()) { if (!S.noGrid[S.i]) paintGrid(ctx, W, H); return; }
    /* isPlainPaper كانت بتغلط مع الخطوط الرفيعة فالصفحة بترجع فاضية بعد التراجع */
    var img = getImg(src);
    var paint = function (im) {
      if (v !== S.v) return; // المستخدم بدأ يرسم — منمسحش شغله
      var c2 = el.canvas.getContext("2d");
      c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.fillStyle = PAPER;
      c2.fillRect(0, 0, W, H);
      if (!S.noGrid[S.i]) paintGrid(c2, W, H);
      var ih = (im.naturalHeight && im.naturalWidth) ? Math.round(W * im.naturalHeight / im.naturalWidth) : H;
      c2.drawImage(im, 0, 0, W, ih);
    };
    if (img.complete && img.naturalWidth) {
      paint(img);
    } else {
      img.onload = function () { paint(img); };
      if (!S.noGrid[S.i]) paintGrid(ctx, W, H);
    }
  }
  function go(d) {
    var n = S.i + d;
    if (n < 0 || n >= S.pages.length) return;
    S.i = n; redraw(); label();
  }
  function goTo(n) {
    if (!(n >= 0 && n < S.pages.length) || n === S.i) { label(); return; }
    S.i = n; redraw(); label();
  }
  function addPage() {
    if (S.pages.length >= MAX_PAGES) return toast("الحد " + MAX_PAGES + " صفحات");
    S.pages.push(blankSrc());
    S.pdfTags.push(null);
    S.noGrid.push(false);
    strokes.push([]);
    S.i = S.pages.length - 1;
    redraw(); label(); autosave();
  }
  async function delPage() {
    if (S.pages.length <= 1) return toast("لازم تفضل صفحة واحدة على الأقل");
    if (!(await window.__nurAsk({ title: "حذف صفحة", body: "حذف هذه الصفحة؟", okText: "حذف", danger: true }))) return;
    S.pages.splice(S.i, 1);
    S.pdfTags.splice(S.i, 1);
    S.noGrid.splice(S.i, 1);
    strokes.splice(S.i, 1);
    S.i = Math.max(0, S.i - 1);
    redraw(); label(); autosave();
  }
  function label() {
    if (el.pageSel) {
      var want = String(S.i);
      if (!S.pages.length) {
        el.pageSel.textContent = "";
        var only = document.createElement("option");
        only.value = "0"; only.textContent = "1 / 1";
        el.pageSel.appendChild(only);
        el.pageSel.value = "0";
        renderPdfBar(); renderVideos();
        return;
      }
      if (el.pageSel.options.length !== S.pages.length) {
        el.pageSel.textContent = "";
        for (var k = 0; k < S.pages.length; k++) {
          var op = document.createElement("option");
          op.value = String(k);
          op.textContent = (k + 1) + " / " + S.pages.length;
          el.pageSel.appendChild(op);
        }
      } else {
        for (var k2 = 0; k2 < S.pages.length; k2++) {
          var t = (k2 + 1) + " / " + S.pages.length;
          if (el.pageSel.options[k2].textContent !== t) el.pageSel.options[k2].textContent = t;
        }
      }
      el.pageSel.value = want;
    }
    renderPdfBar();
    renderVideos();
  }

  /* ---------- الرسم ---------- */
  function pos(ev) {
    var r = el.canvas.getBoundingClientRect();
    var sx = el.canvas.width / r.width, sy = el.canvas.height / r.height;
    return { x: (ev.clientX - r.left) * sx, y: (ev.clientY - r.top) * sy };
  }
  function bindCanvas() {
    var c = el.canvas, ctx = c.getContext("2d");
    var last = null;
    var shape = null, snap = null;
    var stroke = null;
    c.addEventListener("pointerdown", function (ev) {
      if (!cur()) return;
      try { c.setPointerCapture(ev.pointerId); } catch (e) {}
      var p = pos(ev);
      if (S.tool === "text") { openText(p); return; }
      if (S.tool === "select") {
        S.selVid = null; renderVideos();
        toast("مفيش عنصر تحت إيدك. دوس على عنصر عشان تحدده.");
        return;
      }
      if (S.tool === "hand") {
        var hx = ev.clientX, hy = ev.clientY, px0 = S.px, py0 = S.py;
        function hm(e2) { S.px = px0 + (e2.clientX - hx); S.py = py0 + (e2.clientY - hy); applyZoom(); }
        function hu() { window.removeEventListener("pointermove", hm); window.removeEventListener("pointerup", hu); }
        window.addEventListener("pointermove", hm);
        window.addEventListener("pointerup", hu);
        return;
      }
      S.drawing = true;
      pushUndo();
      if (S.tool === "pen" || S.eraser) {
        last = p;
        stroke = { t: S.eraser ? "eraser" : "pen", color: S.color, w: S.width, pts: [pagePt(p)] };
        drawSeg(p, p);
        return;
      }
      shape = { a: p, b: p };
      snap = document.createElement("canvas");
      snap.width = c.width; snap.height = c.height;
      snap.getContext("2d").drawImage(c, 0, 0);
    });
    c.addEventListener("pointermove", function (ev) {
      if (!S.drawing) return;
      if (S.tool === "pen" || S.eraser) {
        /* النقط الوسيطة اللي المتصفح بيجمّعها — من غيرها الخط بيطلع متقطع */
        var evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : null;
        if (!evs || !evs.length) evs = [ev];
        for (var i = 0; i < evs.length; i++) {
          var pp = pos(evs[i]);
          drawSeg(last, pp); last = pp;
          if (stroke) stroke.pts.push(pagePt(pp));
        }
        return;
      }
      var p = pos(ev);
      if (shape) { shape.b = p; drawShapePreview(); }
    });
    function drawShapePreview() {
      if (!shape || !snap) return;
      S.v++;
      var g = c.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(snap, 0, 0);
      drawShape(g, shape.a, shape.b);
    }
    function drawShape(g, a, b) {
      var scale = c.width / Math.max(1, c.clientWidth || 1);
      g.save();
      g.lineCap = "round"; g.lineJoin = "round";
      g.lineWidth = S.width * scale;
      g.strokeStyle = S.color;
      if (S.tool === "line") {
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      } else if (S.tool === "circle") {
        var cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        var rx = Math.abs(b.x - a.x) / 2, ry = Math.abs(b.y - a.y) / 2;
        g.beginPath(); g.ellipse(cx, cy, Math.max(rx, 1), Math.max(ry, 1), 0, 0, Math.PI * 2); g.stroke();
      } else if (S.tool === "rect") {
        g.strokeRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
      } else if (S.tool === "arrow") {
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        var ang = Math.atan2(b.y - a.y, b.x - a.x);
        var head = Math.max(12 * scale, S.width * scale * 4);
        g.beginPath();
        g.moveTo(b.x, b.y);
        g.lineTo(b.x - head * Math.cos(ang - Math.PI / 7), b.y - head * Math.sin(ang - Math.PI / 7));
        g.moveTo(b.x, b.y);
        g.lineTo(b.x - head * Math.cos(ang + Math.PI / 7), b.y - head * Math.sin(ang + Math.PI / 7));
        g.stroke();
      }
      g.restore();
    }
    function openText(p) {
      /* تحرير مباشر على الكانفس: Enter أو ضغط برّه يثبّت النص، Escape يلغي */
      if (el.editor) return;
      var paper = el.paper || c.parentNode;
      var box = ce("div", "bp-textedit");
      box.contentEditable = "true";
      box.dir = "auto";
      box.spellcheck = false;
      var cr = c.getBoundingClientRect(), pr = paper.getBoundingClientRect();
      var fpx = Math.max(18, S.width * 8) * (cr.width / c.width);
      box.style.cssText = "position:absolute;z-index:9;min-width:48px;min-height:" + Math.round(fpx * 1.3) + "px;outline:2px dashed rgba(183,138,46,.8);background:rgba(255,255,255,.9);color:" + S.color +
        ";font:600 " + fpx + "px Cairo, system-ui, sans-serif;padding:2px 4px;border-radius:4px;white-space:pre;direction:rtl;text-align:right";
      box.style.left = Math.round(cr.left - pr.left + p.x - 4) + "px";
      box.style.top = Math.round(cr.top - pr.top + p.y - fpx) + "px";
      paper.appendChild(box);
      el.editor = box;
      setTimeout(function () { try { box.focus(); } catch (e) {} }, 30);
      var closed = false;
      function done(save) {
        if (closed) return;
        closed = true;
        var txt = (box.textContent || "").replace(/\s+$/, "");
        if (el.editor === box) el.editor = null;
        box.remove();
        if (!save || !txt) return;
        pushUndo();
        var g = c.getContext("2d");
        var sc = c.width / 1200;
        g.save();
        g.fillStyle = S.color;
        g.direction = "rtl";
        g.textAlign = "right";
        g.textBaseline = "alphabetic";
        g.font = "600 " + Math.max(18, S.width * 8) * sc + "px Cairo, system-ui, sans-serif";
        g.fillText(txt, p.x, p.y);
        g.restore();
        persist();
        toast("تم تثبيت النص");
      }
      box.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); done(true); }
        else if (e.key === "Escape") { e.preventDefault(); done(false); }
      });
      box.addEventListener("blur", function () { done(true); });
    }
    function commitShape() {
      if (!shape) return;
      var t = S.tool;
      if (t !== "line" && t !== "arrow" && t !== "circle" && t !== "rect") return;
      strokesOf(S.i).push({ t: t, color: S.color, w: S.width, a: pagePt(shape.a), b: pagePt(shape.b) });
    }
    c.addEventListener("pointerup", function () {
      if (!S.drawing) return;
      if (shape) { drawShapePreview(); commitShape(); }
      if (stroke && stroke.pts.length) { strokesOf(S.i).push(stroke); }
      stroke = null;
      S.drawing = false;
      shape = null; snap = null;
      persist();
    });
    c.addEventListener("pointercancel", function () {
      if (!S.drawing) return;
      stroke = null;
      S.drawing = false; shape = null; snap = null; persist();
    });
    function drawSeg(a, b) {
      S.v++;
      var ctx2 = c.getContext("2d");
      /* سمك الخط بوحدات الشاشة: c.width بيكسل جهاز، clientWidth بيكسل CSS */
      var scale = c.width / Math.max(1, c.clientWidth || 1);
      ctx2.save();
      ctx2.lineCap = "round";
      ctx2.lineJoin = "round";
      ctx2.lineWidth = (S.eraser ? S.width * 4 : S.width) * scale;
      if (S.eraser) {
        /* الممحاة بتمسح باللون الورق نفسه (مش أبيض) وبعدها بترجّع نقط
           الشبكة اللي عدّت عليها، فمافيش شريط أبيض ولا شبكة ممسوحة */
        ctx2.strokeStyle = PAPER;
      } else {
        ctx2.strokeStyle = S.color;
      }
      ctx2.beginPath();
      ctx2.moveTo(a.x, a.y);
      ctx2.lineTo(b.x + 0.01, b.y + 0.01);
      ctx2.stroke();
      if (S.eraser) {
        var m = ctx2.lineWidth / 2 + 2;
        paintGridRect(ctx2,
          Math.min(a.x, b.x) - m, Math.min(a.y, b.y) - m,
          Math.max(a.x, b.x) + m, Math.max(a.y, b.y) + m);
      }
      ctx2.restore();
    }
  }
  function persist() {
    if (!cur()) return;
    /* بنخزّن الورقة كلها بارتفاعها الحالي، مش نافذة ١٢٠٠×٨٠٠ */
    var H = pageUnitsH();
    var tmp = document.createElement("canvas");
    tmp.width = 1200; tmp.height = H;
    var x = tmp.getContext("2d");
    x.fillStyle = PAPER; x.fillRect(0, 0, 1200, H);
    /* بناخد اللي على الشاشة زي ما هو. الـredraw هنا كان بيرسم الصفحة من
       الصورة القديمة قبل النسخ، فالخط الجديد كان بيتمسح قبل ما يتخزن. */
    x.drawImage(el.canvas, 0, 0, 1200, H);
    S.pages[S.i] = tmp.toDataURL("image/png");
    autosave();
  }
  function snapPage() { return { img: cur(), st: (strokes[S.i] || []).slice() }; }
  function pushUndo() {
    if (!cur()) return;
    S.undo.push(snapPage());
    if (S.undo.length > 15) S.undo.shift();
    S.redo.length = 0;
  }
  function undo() {
    if (!S.undo.length) return;
    S.redo.push(snapPage());
    var u = S.undo.pop();
    S.pages[S.i] = u.img; strokes[S.i] = u.st || [];
    redraw(); autosave();
  }
  function redo() {
    if (!S.redo.length) return;
    S.undo.push(snapPage());
    var u = S.redo.pop();
    S.pages[S.i] = u.img; strokes[S.i] = u.st || [];
    redraw(); autosave();
  }
  async function clearPage() {
    if (!cur()) return;
    if (!(await window.__nurAsk({ title: "مسح الصفحة", body: "مسح كل محتوى الصفحة؟", okText: "مسح", danger: true }))) return;
    pushUndo();
    S.pages[S.i] = blankSrc();
    strokes[S.i] = [];
    redraw(); autosave();
  }

  /* ---------- إدراج صورة ---------- */
  function insertImage() {
    var inp = ce("input");
    inp.type = "file"; inp.accept = "image/*";
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          pushUndo();
          S.v++;
          var ctx = el.canvas.getContext("2d");
          var W = el.canvas.width, H = el.canvas.height;
          var r = Math.min(W / img.width, H / img.height, 1);
          var w = img.width * r, h = img.height * r;
          ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
          persist();
          toast("تم إدراج الصورة");
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(f);
    });
    inp.click();
  }

  /* ---------- طباعة ---------- */
  function printAll() {
    var w = window.open("", "_blank");
    if (!w) return toast("المتصفح منع نافذة الطباعة");
    var imgs = S.pages.map(function (src) {
      return '<div style="page-break-after:always"><img src="' + src + '" style="width:100%;display:block"></div>';
    }).join("");
    w.document.write('<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>سبورة نور الدين</title>' +
      '<style>@page{size:A4 landscape;margin:8mm}body{margin:0;background:#fff}img{width:100%}</style></head><body>' + imgs + '</body></html>');
    w.document.close();
    w.focus();
    setTimeout(function () { try { w.print(); } catch (e) {} }, 700);
    toast("جاري تجهيز الطباعة");
  }

  /* ---------- إدراج PDF ---------- */
  var pdfLib = null;
  function loadPdfLib(cb) {
    if (pdfLib) return cb(pdfLib);
    if (window.pdfjsLib) { pdfLib = window.pdfjsLib; return cb(pdfLib); }
    var sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js";
    sc.onload = function () {
      if (!window.pdfjsLib) return toast("تعذر تحميل قارئ PDF");
      try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"; } catch (e) {}
      pdfLib = window.pdfjsLib;
      cb(pdfLib);
    };
    sc.onerror = function () { toast("تعذر تحميل قارئ PDF (محتاج إنترنت أول مرة)"); };
    document.head.appendChild(sc);
  }
  function pdfCur() { return S.pdfTags[S.i] || null; }
  function pdfGo(n) {
    var c = pdfCur(); if (!c) return;
    var t = Math.min(c.total, Math.max(1, n));
    for (var i = 0; i < S.pdfTags.length; i++) {
      var g = S.pdfTags[i];
      if (g && g.id === c.id && g.n === t) { S.i = i; redraw(); label(); autosave(); return; }
    }
  }
  function pdfCount(id) {
    var n = 0;
    for (var i = 0; i < S.pdfTags.length; i++) { var g = S.pdfTags[i]; if (g && g.id === id) n++; }
    return n;
  }
  async function removePdf() {
    var c = pdfCur(); if (!c) return;
    if (!(await window.__nurAsk({ title: "إزالة PDF", body: "إزالة ملف PDF من السبورة؟", okText: "إزالة", danger: true }))) return;
    var keep = [], kt = [], ks = [], first = null;
    for (var i = 0; i < S.pages.length; i++) {
      var g = S.pdfTags[i];
      if (g && g.id === c.id) { if (first === null) first = keep.length; continue; }
      keep.push(S.pages[i]); kt.push(g || null); ks.push(strokes[i] || []);
    }
    if (!keep.length) { keep.push(newPage(1200, PH)); kt.push(null); ks.push([]); first = 0; }
    S.pages = keep; S.pdfTags = kt; strokes = ks;
    S.i = Math.max(0, Math.min(first === null ? 0 : first, keep.length - 1));
    redraw(); label(); autosave();
    toast("تم إزالة ملف PDF");
  }
  function buildPdfBar() {
    if (el.pdfBar) return el.pdfBar;
    var bar = ce("div", "bp-pdfbar");
    var ic = ce("span", "bp-pdficon");
    ic.innerHTML = '<svg class="bp-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON.file + "</svg>";
    bar.appendChild(ic);
    el.pdfName = ce("span", "bp-pdfname");
    bar.appendChild(el.pdfName);
    bar.appendChild(ib("next", "صفحة PDF السابقة", function () { var c = pdfCur(); if (c) pdfGo(c.n - 1); }));
    el.pdfNum = ce("input", "bp-pdfnum");
    el.pdfNum.type = "text"; el.pdfNum.inputMode = "numeric";
    el.pdfNum.title = "رقم صفحة PDF";
    el.pdfNum.setAttribute("aria-label", "رقم صفحة PDF");
    el.pdfNum.addEventListener("keydown", function (e) { if (e.key === "Enter") el.pdfNum.blur(); });
    el.pdfNum.addEventListener("blur", function () {
      var c = pdfCur(); if (!c) return;
      var raw = String(el.pdfNum.value).replace(/[\u0660-\u0669]/g, function (d) { return String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d)); });
      var t = parseInt(raw, 10);
      if (t >= 1 && t <= c.total) pdfGo(t);
      else { el.pdfNum.value = String(c.n); toast("اكتب رقمًا من 1 إلى " + c.total); }
    });
    bar.appendChild(el.pdfNum);
    el.pdfTotal = ce("span", "bp-pdftotal");
    el.pdfTotal.setAttribute("data-keep-latin", "1");
    bar.appendChild(el.pdfTotal);
    bar.appendChild(ib("prev", "صفحة PDF التالية", function () { var c = pdfCur(); if (c) pdfGo(c.n + 1); }));
    bar.appendChild(ib("fit", "ملاءمة الصفحة للشاشة", function () { resizeCanvas(); }));
    bar.appendChild(btn("إزالة ملف PDF", "إزالة ملف PDF", removePdf, "bp-danger"));
    el.pdfGone = ce("span", "bp-pdfnote", "(بعض الصفحات حُذفت)");
    bar.appendChild(el.pdfGone);
    bar.style.display = "none";
    el.pdfBar = bar;
    return bar;
  }
  function renderPdfBar() {
    var bar = buildPdfBar();
    var c = pdfCur();
    if (!c) { bar.style.display = "none"; return; }
    if (!bar.parentNode && el.foot && el.foot.parentNode) el.foot.parentNode.insertBefore(bar, el.foot);
    bar.style.display = "";
    el.pdfName.textContent = c.name; el.pdfName.title = c.name;
    if (document.activeElement !== el.pdfNum) el.pdfNum.value = String(c.n);
    el.pdfTotal.textContent = "/ " + c.total;
    el.pdfGone.style.display = pdfCount(c.id) < c.total ? "" : "none";
    layoutBars();
  }
  function insertPdf() {
    var inp = ce("input");
    inp.type = "file"; inp.accept = "application/pdf";
    inp.style.position = "fixed"; inp.style.left = "-9999px"; inp.style.top = "0";
    document.body.appendChild(inp);
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      if (!(f.type === "application/pdf" || /\.pdf$/i.test(f.name))) return toast("الملف المختار ليس ملف PDF");
      toast("جاري قراءة الملف…");
      loadPdfLib(function (lib) {
        var fr = new FileReader();
        fr.onload = function () {
          lib.getDocument({ data: new Uint8Array(fr.result) }).promise.then(function (doc) {
            var id = "pdf" + Date.now();
            var total = doc.numPages;
            var room = Math.max(0, MAX_PAGES - S.pages.length);
            var n = Math.min(total, room);
            if (!n) return toast("الحد " + MAX_PAGES + " صفحات");
            var out = [];
            var chain = Promise.resolve();
            for (var i = 1; i <= n; i++) (function (pg) {
              chain = chain.then(function () {
                return doc.getPage(pg).then(function (page) {
                  var vp = page.getViewport({ scale: 1 });
                  var k = Math.min(2, 1200 / vp.width);
                  var v2 = page.getViewport({ scale: k });
                  var cv = document.createElement("canvas");
                  cv.width = Math.round(v2.width); cv.height = Math.round(v2.height);
                  return page.render({ canvasContext: cv.getContext("2d"), viewport: v2 }).promise.then(function () {
                    return new Promise(function (res) {
                      var im = new Image();
                      im.onload = function () {
                        var base = document.createElement("canvas");
                        base.width = 1200; base.height = PH;
                        var bx = base.getContext("2d");
                        bx.fillStyle = "#fff"; bx.fillRect(0, 0, 1200, PH);
                        /* الصفحة تتقصر على المساحة اللي جانب الرف، زي بلوك الآيات */
                        var railCss = railInset();
                        var stageCss = (el.stage && el.stage.clientWidth) || window.innerWidth;
                        var railPage = Math.round(railCss / Math.max(1, stageCss) * 1200);
                        var areaW = S.bar.dock === "left" ? 1200 - railPage : 1200;
                        var areaX = S.bar.dock === "left" ? railPage : 0;
                        var r = Math.min(areaW / im.width, PH / im.height, 1);
                        var w2 = im.width * r, h2 = im.height * r;
                        bx.drawImage(im, areaX + (areaW - w2) / 2, (PH - h2) / 2, w2, h2);
                        res({ src: base.toDataURL("image/png"), tag: { id: id, n: pg, total: total, name: f.name } });
                      };
                      im.src = cv.toDataURL("image/png");
                    });
                  });
                }).then(function (o) { out.push(o); });
              });
            })(i);
            chain.then(function () { }).catch(function(){});
            chain.then(function () {
              if (!out.length) return toast("تعذر قراءة ملف PDF");
              var at = S.i + 1;
              S.pages.splice.apply(S.pages, [at, 0].concat(out.map(function (o) { return o.src; })));
              S.pdfTags.splice.apply(S.pdfTags, [at, 0].concat(out.map(function (o) { return o.tag; })));
              strokes.splice.apply(strokes, [at, 0].concat(out.map(function () { return []; })));
              S.i = at;
              redraw(); label(); autosave();
              toast("تم فتح «" + f.name + "» (" + n + " صفحة)");
            }).catch(function () { toast("تعذر فتح ملف PDF — تأكد أن الملف سليم وغير محمي بكلمة مرور"); });
          }).catch(function () { toast("تعذر فتح ملف PDF — تأكد أن الملف سليم وغير محمي بكلمة مرور"); });
        };
        fr.readAsArrayBuffer(f);
      });
    });
    inp.click();
  }

  /* ---------- تحويل الآيات إلى MP3 ---------- */
  var MP3_RECITERS = [{ id: "Minshawy_Teacher_128kbps", name: "محمد صديق المنشاوي (المصحف المعلم)" }];
  function pad3(n) { var t = String(n); while (t.length < 3) t = "0" + t; return t; }
  function openAyatMp3() {
    var m = el.modal;
    m.innerHTML = "";
    var card = ce("div", "bp-card");
    var ttl = ce("h3", "", "الآيات MP3");
    ttl.setAttribute("data-keep-latin", "1");
    card.appendChild(ttl);
    var desc = ce("p", "bp-mp3desc", "تحويل الآيات القرآنية إلى ملفات صوتية MP3 لإرسالها للطلاب.");
    desc.setAttribute("data-keep-latin", "1");
    card.appendChild(desc);

    var row = ce("div", "bp-row bp-mp3row");
    var fS = ce("label", "bp-field", "السورة");
    var sel = ce("select");
    sel.innerHTML = "<option>…</option>";
    fS.appendChild(sel);
    var fFrom = ce("label", "bp-field", "من آية");
    var inFrom = ce("input"); inFrom.type = "number"; inFrom.min = 1; inFrom.value = "1";
    fFrom.appendChild(inFrom);
    var fTo = ce("label", "bp-field", "إلى آية");
    var inTo = ce("input"); inTo.type = "number"; inTo.min = 1; inTo.value = "3";
    fTo.appendChild(inTo);
    var fR = ce("label", "bp-field", "القارئ");
    var selR = ce("select");
    MP3_RECITERS.forEach(function (r) { var o = ce("option", "", r.name); o.value = r.id; selR.appendChild(o); });
    fR.appendChild(selR);
    [fS, fFrom, fTo, fR].forEach(function (f) { row.appendChild(f); });
    card.appendChild(row);

    var addBtn = btn("إضافة الآيات", "إضافة الآيات", function () { addSel(); });
    card.appendChild(addBtn);

    var picked = [];
    var listBox = ce("div", "bp-mp3list");
    card.appendChild(listBox);

    var acts = ce("div", "bp-pagebar bp-mp3acts");
    var makeBtn = btn("إنشاء ملف MP3", "إنشاء ملف MP3", function () { make(); });
    makeBtn.setAttribute("data-keep-latin", "1");
    acts.appendChild(makeBtn);
    var prog = ce("span", "bp-mp3prog");
    acts.appendChild(prog);
    var audioWrap = ce("div", "bp-mp3audio");
    acts.appendChild(audioWrap);
    var dlBtn = btn("تنزيل", "تنزيل", function () { if (blob) saveBlob(blob, fileName()); });
    var shareBtn = btn("مشاركة", "مشاركة", function () { share(); });
    dlBtn.style.display = "none"; shareBtn.style.display = "none";
    acts.appendChild(dlBtn); acts.appendChild(shareBtn);
    card.appendChild(acts);

    var note = ce("p", "bp-mp3note");
    card.appendChild(note);

    var foot = ce("div", "bp-pagebar");
    foot.appendChild(btn("إغلاق", "إغلاق", function () { m.classList.remove("on"); }));
    card.appendChild(foot);

    m.appendChild(card);
    m.classList.add("on");

    var blob = null, url = null, surahList = null, busy = false;

    loadSurahs(function (list) {
      surahList = list;
      sel.innerHTML = "";
      list.forEach(function (s) {
        var o = ce("option", "", s.name);
        o.value = String(s.n);
        sel.appendChild(o);
      });
      renderList();
    });

    function nameOf(n) {
      if (!surahList) return "سورة " + n;
      for (var i = 0; i < surahList.length; i++) if (surahList[i].n === n) return surahList[i].name;
      return "سورة " + n;
    }
    function countOf(n) {
      if (!surahList) return 0;
      for (var i = 0; i < surahList.length; i++) if (surahList[i].n === n) return (surahList[i].ayahs || []).length;
      return 0;
    }
    function renderList() {
      listBox.innerHTML = "";
      var total = picked.reduce(function (a, p) { return a + (p.to - p.from + 1); }, 0);
      listBox.appendChild(ce("p", "bp-mp3sec", "الآيات المختارة (" + toAr(total) + ")"));
      if (!picked.length) listBox.appendChild(ce("p", "bp-mp3empty", "لم تختر آيات بعد"));
      else {
        var wrap = ce("div", "bp-mp3chips");
        picked.forEach(function (p, i) {
          var chip = ce("span", "bp-chip2");
          chip.appendChild(document.createTextNode(nameOf(p.surah) + " · الآية " + toAr(p.from) + (p.to !== p.from ? "-" + toAr(p.to) : "")));
          var x = ce("button", "", "✕");
          x.type = "button"; x.setAttribute("aria-label", "حذف");
          x.onclick = function () { picked.splice(i, 1); reset(); renderList(); };
          chip.appendChild(x);
          wrap.appendChild(chip);
        });
        listBox.appendChild(wrap);
      }
      note.textContent = "الملف بيتجمع على جهازك من تلاوة الشيخ المنشاوي، وبيتحفظ عندك بس. اسم الملف: ";
      var fnSpan = ce("span", "", fileName());
      fnSpan.setAttribute("data-keep-latin", "1");
      note.appendChild(fnSpan);
    }
    function reset() {
      blob = null;
      if (url) { URL.revokeObjectURL(url); url = null; }
      audioWrap.innerHTML = ""; prog.textContent = "";
      dlBtn.style.display = "none"; shareBtn.style.display = "none";
    }
    function fileName() {
      var a = picked[0], z = picked[picked.length - 1];
      var nm = a ? nameOf(a.surah).replace(/سُورَةُ\s*/g, "") : "اختيار";
      return "آيات-" + nm + "-" + toAr(a ? a.from : "") + "-" + toAr(z ? z.to : "") + ".mp3";
    }
    function addSel() {
      var sn = Number(sel.value), a = Number(inFrom.value), b = Number(inTo.value);
      if (!sn) return toast("اختر السورة");
      if (!a || !b || a < 1 || a > b || b > countOf(sn)) return toast("راجع أرقام الآيات");
      picked.push({ surah: sn, from: a, to: b });
      reset(); renderList();
    }
    function saveBlob(bl, name) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(bl); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }
    function share() {
      if (!blob) return;
      var f = new File([blob], fileName(), { type: "audio/mpeg" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], title: "آيات" }).catch(function () {});
      } else saveBlob(blob, fileName());
    }
    function make() {
      if (busy) return;
      if (!picked.length) return toast("اختر الآيات الأول");
      var ids = [];
      picked.forEach(function (p) { for (var a = p.from; a <= p.to; a++) ids.push(pad3(p.surah) + pad3(a)); });
      var reciter = selR.value || MP3_RECITERS[0].id;
      busy = true; makeBtn.disabled = true; reset();
      var parts = [];
      (function step(i) {
        if (i >= ids.length) {
          blob = new Blob(parts, { type: "audio/mpeg" });
          url = URL.createObjectURL(blob);
          var au = document.createElement("audio");
          au.controls = true; au.src = url;
          audioWrap.innerHTML = ""; audioWrap.appendChild(au);
          prog.textContent = "";
          dlBtn.style.display = ""; shareBtn.style.display = "";
          busy = false; makeBtn.disabled = false;
          toast("تم إنشاء ملف MP3");
          return;
        }
        prog.textContent = "جاري تجهيز " + toAr(i + 1) + " من " + toAr(ids.length);
        fetch("https://everyayah.com/data/" + reciter + "/" + ids[i] + ".mp3").then(function (r) {
          if (!r.ok) throw new Error("audio");
          return r.arrayBuffer();
        }).then(function (buf) {
          parts.push(buf); step(i + 1);
        }).catch(function () {
          prog.textContent = "";
          busy = false; makeBtn.disabled = false;
          toast("تعذّر تحميل التلاوة. اتأكد من الإنترنت وجرب تاني.");
        });
      })(0);
    }
    renderList();
  }

  /* ---------- فيديو: عنصر حي فوق الصفحة، زي القديم ---------- */
  var VDB = null;
  function vdb(cb) {
    if (VDB) return cb(VDB);
    var rq = indexedDB.open("nurboard-videos", 1);
    rq.onupgradeneeded = function () { rq.result.createObjectStore("v"); };
    rq.onsuccess = function () { VDB = rq.result; cb(VDB); };
    rq.onerror = function () { toast("تعذر حفظ الفيديو على الجهاز"); };
  }
  function vPut(id, blob, cb) {
    vdb(function (db) {
      var tx = db.transaction("v", "readwrite");
      tx.objectStore("v").put(blob, id);
      tx.oncomplete = function () { if (cb) cb(); };
      tx.onerror = function () { toast("تعذر حفظ الفيديو على الجهاز"); };
    });
  }
  function vGet(id, cb) {
    vdb(function (db) {
      var r = db.transaction("v", "readonly").objectStore("v").get(id);
      r.onsuccess = function () { cb(r.result || null); };
      r.onerror = function () { cb(null); };
    });
  }
  function renderVideos() {
    if (!el.vids) return;
    el.vids.innerHTML = "";
    var list = S.vids[S.i] || [];
    var cw = el.canvas.clientWidth || 1, chh = el.canvas.clientHeight || 1;
    var selecting = S.tool === "select";
    list.forEach(function (v) {
      var wrap = ce("div", "bp-vwrap" + (S.selVid === v.id ? " on" : ""));
      wrap.style.left = (v.x / 1200 * cw) + "px";
      wrap.style.top = (v.y / PH * chh) + "px";
      wrap.style.width = (v.w / 1200 * cw) + "px";
      wrap.style.height = (v.h / PH * chh) + "px";
      var vid = document.createElement("video");
      vid.controls = selecting ? false : true;
      vid.playsInline = true; vid.preload = "metadata";
      vGet(v.id, function (blob) {
        if (!blob) return;
        vid.src = URL.createObjectURL(blob);
      });
      vid.style.width = "100%"; vid.style.height = "100%";
      if (selecting) vid.style.pointerEvents = "none";
      wrap.appendChild(vid);
      if (selecting) {
        wrap.addEventListener("pointerdown", function (ev) {
          ev.stopPropagation();
          S.selVid = v.id;
          renderVideos();
          var sx = ev.clientX, sy = ev.clientY, ox = v.x, oy = v.y;
          function mv(e2) {
            v.x = ox + (e2.clientX - sx) * (1200 / cw);
            v.y = oy + (e2.clientY - sy) * (PH / chh);
            wrap.style.left = (v.x / 1200 * cw) + "px";
            wrap.style.top = (v.y / PH * chh) + "px";
          }
          function up() { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); autosave(); }
          window.addEventListener("pointermove", mv);
          window.addEventListener("pointerup", up);
        });
        if (S.selVid === v.id) {
          var hd = ce("div", "bp-vhandle");
          hd.title = "تغيير الحجم";
          hd.addEventListener("pointerdown", function (ev) {
            ev.stopPropagation();
            var sx = ev.clientX, sy = ev.clientY, ow = v.w, oh = v.h;
            function mv(e2) {
              v.w = Math.max(80, ow + (e2.clientX - sx) * (1200 / cw));
              v.h = Math.max(60, oh + (e2.clientY - sy) * (PH / chh));
              wrap.style.width = (v.w / 1200 * cw) + "px";
              wrap.style.height = (v.h / PH * chh) + "px";
            }
            function up() { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); autosave(); }
            window.addEventListener("pointermove", mv);
            window.addEventListener("pointerup", up);
          });
          wrap.appendChild(hd);
        }
      }
      el.vids.appendChild(wrap);
    });
  }
  function selVidObj() {
    var list = S.vids[S.i] || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === S.selVid) return list[i];
    return null;
  }
  function copySel() {
    var v = selVidObj();
    if (!v) { toast("اختار عنصر الأول (فعّل «تحديد» ودوس عليه)."); return; }
    var c = { id: v.id, x: v.x + 40, y: v.y + 40, w: v.w, h: v.h };
    var nid = "v" + Date.now();
    vGet(v.id, function (blob) {
      if (blob) vPut(nid, blob, function () { c.id = nid; finishCopy(); });
      else finishCopy();
    });
    function finishCopy() {
      S.vids[S.i].push(c);
      S.selVid = c.id;
      renderVideos(); autosave();
      toast("تم نسخ العنصر");
    }
  }
  function delSel() {
    var v = selVidObj();
    if (!v) { toast("اختار عنصر الأول (فعّل «تحديد» ودوس عليه)."); return; }
    S.vids[S.i] = (S.vids[S.i] || []).filter(function (x) { return x.id !== v.id; });
    S.selVid = null;
    renderVideos(); autosave();
    toast("تم حذف العنصر");
  }
  function insertVideo() {
    var inp = ce("input");
    inp.type = "file"; inp.accept = "video/*";
    inp.style.position = "fixed"; inp.style.left = "-9999px"; inp.style.top = "0";
    document.body.appendChild(inp);
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var id = "v" + Date.now();
      vPut(id, f, function () {
        var cw = el.canvas.clientWidth || window.innerWidth;
        var scale = 1200 / cw;
        var w = Math.min(480, cw * 0.7) * scale;
        var h = w * 9 / 16;
        var x0 = Math.round(railInset() * scale);
        var x = x0 + (1200 - x0 - w) / 2;
        var y = Math.max(8 * scale, (PH - h) / 2);
        if (!S.vids[S.i]) S.vids[S.i] = [];
        S.vids[S.i].push({ id: id, x: x, y: y, w: w, h: h });
        renderVideos(); autosave();
        toast("تم إدراج الفيديو");
      });
    });
    inp.click();
  }

  /* ---------- القرآن ---------- */
  function loadSurahs(cb) {
    if (surahs) return cb(surahs);
    fetch("./quran-parts/manifest.json").then(function (r) { return r.json(); }).then(function (m) {
      var jobs = (m.parts || []).map(function (p) {
        return fetch("./quran-parts/" + p).then(function (r) { return r.json(); });
      });
      return Promise.all(jobs);
    }).then(function (lists) {
      surahs = [];
      lists.forEach(function (l) { l.forEach(function (s) { surahs.push(s); }); });
      surahs.sort(function (a, b) { return a.n - b.n; });
      cb(surahs);
    }).catch(function () { toast("تعذر تحميل فهرس السور"); });
  }

  function openQuran() {
    var m = el.modal;
    m.innerHTML = "";
    var card = ce("div", "bp-card");
    card.appendChild(ce("h3", "", "إدراج آيات"));

    var fS = ce("label", "bp-field", "السورة");
    var sel = ce("select");
    sel.innerHTML = "<option>جارٍ التحميل…</option>";
    fS.appendChild(sel);
    card.appendChild(fS);

    var row = ce("div", "bp-row");
    var fA = ce("label", "bp-field", "من آية");
    var inA = ce("input"); inA.type = "number"; inA.min = 1; inA.value = 1;
    fA.appendChild(inA); row.appendChild(fA);
    var fB = ce("label", "bp-field", "إلى آية");
    var inB = ce("input"); inB.type = "number"; inB.min = 1; inB.value = 7;
    fB.appendChild(inB); row.appendChild(fB);
    card.appendChild(row);

    /* القديم: صف واحد «تلوين أحكام التجويد» بمفتاح، وتحته المفتاح لو التلوين شغال */
    var taj = false;
    var tRow = ce("div");
    tRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 6px";
    tRow.appendChild(ce("span", "", "تلوين أحكام التجويد"));
    var tBtn = ce("button", "bp-toggle");
    tBtn.type = "button";
    tBtn.title = "تلوين أحكام التجويد";
    tBtn.setAttribute("aria-label", "تلوين أحكام التجويد");
    tRow.appendChild(tBtn);
    card.appendChild(tRow);

    var lg = ce("div", "bp-legend");
    lg.style.display = "none";
    Object.keys(TAJ).forEach(function (k) {
      if (k === "s" || k === "b") return; /* القديم: مش بيتعرضوا في المفتاح */
      var chip = ce("span", "bp-chip");
      var dot = ce("i");
      dot.style.background = TAJ[k].c;
      chip.appendChild(dot);
      chip.appendChild(document.createTextNode(TAJ[k].n));
      lg.appendChild(chip);
    });
    card.appendChild(lg);
    tBtn.onclick = function () {
      taj = !taj;
      tBtn.classList.toggle("on", taj);
      lg.style.display = taj ? "" : "none";
    };

    var acts = ce("div", "bp-actions");
    var insBtn = btn("إدراج في السبورة", "إدراج", function () {
      var s = surahs ? surahs[Number(sel.value)] : null;
      if (!s) return toast("اختر السورة");
      var from = Math.max(1, Number(inA.value) || 1);
      var to = Math.min(s.ayahs.length, Number(inB.value) || from);
      if (to < from) { var t = from; from = to; to = t; }
      var count = to - from + 1;
      if (count > 40) return toast("الحد الأقصى ٤٠ آية في المرة");
      if (!taj) { drawAyahs(s, from, to, null); m.classList.remove("on"); return; }
      insBtn.disabled = true;
      var was = insBtn.textContent;
      insBtn.textContent = "جارٍ التحميل...";
      fetchTajweed(s.n, from, count, function (list) {
        insBtn.disabled = false;
        insBtn.textContent = was;
        if (!list) toast("تعذر جلب التلوين — تم الإدراج بدون تلوين");
        drawAyahs(s, from, to, list);
        m.classList.remove("on");
      });
    });
    acts.appendChild(insBtn);
    acts.appendChild(btn("إلغاء", "إلغاء", function () { m.classList.remove("on"); }));
    card.appendChild(acts);
    m.appendChild(card);
    m.classList.add("on");

    loadSurahs(function (list) {
      sel.innerHTML = "";
      list.forEach(function (s, i) {
        var o = ce("option", "", s.n + ". " + s.name);
        o.value = String(i);
        sel.appendChild(o);
      });
      sel.value = "0";
      inB.value = list[0] ? list[0].ayahs.length : 7;
      sel.addEventListener("change", function () {
        var s2 = list[Number(sel.value)];
        inA.value = 1; inB.value = s2 ? s2.ayahs.length : 1;
      });
    });
  }

  /* القديم: طبعة quran-tajweed بأكواد ثابتة — نفس الأكواد ونفس الألوان حرفيًا */
  var TAJ = {
    h: { n: "همزة الوصل", c: "#9ca3af" },
    s: { n: "حرف لا يُنطق", c: "#9ca3af" },
    l: { n: "اللام الشمسية", c: "#9ca3af" },
    n: { n: "مد طبيعي", c: "#a16207" },
    p: { n: "مد جائز", c: "#ea580c" },
    o: { n: "مد واجب", c: "#dc2626" },
    m: { n: "مد لازم", c: "#7f1d1d" },
    q: { n: "القلقلة", c: "#0284c7" },
    f: { n: "الإخفاء", c: "#9333ea" },
    c: { n: "الإخفاء الشفوي", c: "#c026d3" },
    i: { n: "الإقلاب", c: "#0d9488" },
    a: { n: "إدغام بغنة", c: "#16a34a" },
    u: { n: "إدغام بلا غنة", c: "#65a30d" },
    w: { n: "الإدغام الشفوي", c: "#15803d" },
    d: { n: "إدغام متجانسين", c: "#0891b2" },
    b: { n: "إدغام متقاربين", c: "#0891b2" },
    g: { n: "الغنة", c: "#db2777" }
  };
  var TAJ_BASE = "#243024";
  var TAJ_CACHE = {};
  /* القديم: [code:digits[text — مفيش أي تخمين بتعبيرات نمطية */
  function tajSegments(text) {
    var out = [], re = /\[([a-z])(?::\d+)?\[([^\]]*)\]/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push({ text: text.slice(last, m.index), color: TAJ_BASE });
      var rule = TAJ[m[1]];
      out.push({ text: m[2], color: rule ? rule.c : TAJ_BASE });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ text: text.slice(last), color: TAJ_BASE });
    return out;
  }
  /* طبعة التجويد من نفس المصدر اللي القديم بيقرأ منه */
  function fetchTajweed(sn, from, count, cb) {
    var done = function (arr) { cb(arr ? arr.slice(from - 1, from - 1 + count) : null); };
    if (TAJ_CACHE[sn]) return done(TAJ_CACHE[sn]);
    fetch("https://api.alquran.cloud/v1/surah/" + sn + "/quran-tajweed")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var ayahs = (j && j.data && j.data.ayahs) || [];
        if (!ayahs.length) throw new Error("empty");
        TAJ_CACHE[sn] = ayahs.map(function (a) { return a.text; });
        done(TAJ_CACHE[sn]);
      })
      .catch(function () { cb(null); });
  }
  function toAr(n) {
    return window.__nurAr ? window.__nurAr(n) : String(n);
  }

  /* القديم: يبني div بعرض ١٢٠٠ وحشوة ٣٢ وخط 52px/2 Amiri، ثم toPng(pixelRatio 1.5).
     الرسم على canvas كلمة كلمة بيقطع تشكيل الحروف، فبنرسم نفس الـ div كصورة SVG. */
  var AYAH_W = 1200, AYAH_PAD = 32, AYAH_FS = 52, AYAH_BASE = "#243024";
  var AMIRI_B64 = null;
  function loadAmiri(cb) {
    if (AMIRI_B64 !== null) return cb(AMIRI_B64);
    var url = null;
    try {
      for (var i = 0; i < document.styleSheets.length && !url; i++) {
        var rules = null;
        try { rules = document.styleSheets[i].cssRules; } catch (e) { continue; }
        if (!rules) continue;
        for (var j = 0; j < rules.length; j++) {
          var r = rules[j];
          if (r.type === 5 && /Amiri/i.test(r.fontFamily || "") && r.src) {
            var m = /url\(["']?([^"')]+)["']?\)/.exec(r.src);
            if (m) { url = m[1]; break; }
          }
        }
      }
    } catch (e) {}
    /* الورقة جاية من fonts.googleapis.com فهي cross-origin وcssRules بترفض —
       فبنجيب نص الورقة نفسه بالـ fetch ونطلّع منه ملف الخط */
    var grab = function (u) {
      return fetch(u).then(function (r) { return r.text(); }).then(function (css) {
        var m = /@font-face\{[^}]*Amiri[^}]*src:\s*url\(["']?([^"')]+)["']?\)/i.exec(css);
        return m ? m[1] : null;
      });
    };
    if (!url) {
      grab("https://fonts.googleapis.com/css2?family=Amiri:wght@400&display=swap")
        .catch(function () { return null; })
        .then(function (u2) {
          if (!u2) return cb("");
          fetch(u2).then(function (r) { return r.arrayBuffer(); }).then(function (buf) { finish(buf); }).catch(function () { cb(""); });
        });
      return;
    }
    fetch(url).then(function (r) { return r.arrayBuffer(); }).then(finish)
      .catch(function () { AMIRI_B64 = ""; cb(""); });
    function finish(buf) {
      var bytes = new Uint8Array(buf), bin = "";
      for (var k = 0; k < bytes.length; k += 8192) {
        bin += String.fromCharCode.apply(null, bytes.subarray(k, k + 8192));
      }
      AMIRI_B64 = btoa(bin);
      cb(AMIRI_B64);
    }
  }
  function escXml(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function ayahBlockHtml(surah, a, tajTexts, from) {
    var markup = tajTexts ? tajTexts[a - from] : null;
    var inner = markup
      ? tajSegments(markup).map(function (seg) {
          return '<span style="color:' + seg.color + '">' + escXml(seg.text) + "</span>";
        }).join("")
      : escXml(surah.ayahs[a - 1] || "");
    return inner + ' <span style="color:#c9a227">﴿' + toAr(a) + "﴾</span>";
  }
  function drawAyahs(surah, from, to, tajTexts) {
    var blocks = [];
    for (var a = from; a <= to; a++) blocks.push(ayahBlockHtml(surah, a, tajTexts, from));
    var inner = blocks.join(" ");
    var textW = AYAH_W - AYAH_PAD * 2;
    var font = AYAH_FS + "px/2 Amiri,serif";
    var box = document.createElement("div");
    box.setAttribute("dir", "rtl");
    box.style.cssText = "position:fixed;left:-99999px;top:0;width:" + textW + "px;font:" + font +
      ";color:" + AYAH_BASE + ";text-align:justify;direction:rtl";
    box.innerHTML = inner;
    document.body.appendChild(box);
    var hA = box.offsetHeight;
    box.style.font = AYAH_FS + "px/2 serif";
    var hB = box.offsetHeight;
    box.remove();
    var h = Math.ceil(Math.max(hA, hB) * 1.08) + AYAH_PAD * 2;
    function placeAyahImage(img, srcH) {
      S.v++;
      var dpr = window.devicePixelRatio || 1;
      var railW = 0;
      if ((S.bar.dock === "left" || S.bar.dock === "right") && el.tools && !S.bar.hidden) {
        /* كل الحسابات هنا بيكسل الصورة مش CSS — الرف ٨٠px = ١٦٠ بيكسل على شاشة 2x */
        railW = Math.round((el.tools.offsetWidth + 16) * dpr);
      }
      var avail = Math.max(240, el.canvas.width - railW);
      var x0 = S.bar.dock === "left" ? railW : 0;
      var scale = avail / AYAH_W;
      var dh = srcH * scale;
      var drawn = 0, first = true;
      while (drawn < dh) {
        if (!first) { persist(); addPage(); }
        first = false;
        var ctx2 = el.canvas.getContext("2d");
        var sliceH = Math.min(dh - drawn, el.canvas.height);
        var sH = sliceH / scale;
        ctx2.drawImage(img, 0, drawn / scale, AYAH_W, sH, x0, drawn === 0 ? 6 : 0, avail, sliceH);
        drawn += sliceH;
      }
      persist();
      label();
      /* الصفحة ممكن تكون أطول من المسرح فيبقى هو متزحزح — نرجّعه لأول الصفحة */
      if (el.stage) el.stage.scrollTop = 0;
      toast("تم إدراج " + (to - from + 1) + " آية");
    }
    loadAmiri(function (b64) {
      var fontCss = b64
        ? '<style>@font-face{font-family:Amiri;src:url(data:font/woff2;base64,' + b64 + ') format("woff2")}</style>'
        : "";
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + AYAH_W + '" height="' + h + '">' +
        '<foreignObject x="0" y="0" width="' + AYAH_W + '" height="' + h + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style="width:' + textW + "px;padding:" + AYAH_PAD +
        "px;font:" + font + ";color:" + AYAH_BASE + ';text-align:justify;background:#ffffff">' +
        fontCss + inner + "</div></foreignObject></svg>";
      var img = new Image();
      img.onload = function () { placeAyahImage(img, h); };
      img.onerror = function () { toast("تعذر رسم الآيات"); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function placeBlockImage(img, srcW, srcH) {
    S.v++;
    var dpr = window.devicePixelRatio || 1;
    var railW = 0;
    if ((S.bar.dock === "left" || S.bar.dock === "right") && el.tools && !S.bar.hidden) {
      railW = Math.round((el.tools.offsetWidth + 16) * dpr);
    }
    var avail = Math.max(240, el.canvas.width - railW);
    var x0 = S.bar.dock === "left" ? railW : 0;
    var scale = avail / srcW;
    var dh = srcH * scale;
    var drawn = 0, first = true;
    while (drawn < dh) {
      if (!first) { persist(); addPage(); }
      first = false;
      var ctx2 = el.canvas.getContext("2d");
      var sliceH = Math.min(dh - drawn, el.canvas.height);
      var sH = sliceH / scale;
      ctx2.drawImage(img, 0, drawn / scale, srcW, sH, x0, drawn === 0 ? 6 : 0, avail, sliceH);
      drawn += sliceH;
    }
    persist();
    label();
    if (el.stage) el.stage.scrollTop = 0;
  }
  /* أي بلوك HTML (صفحة مصحف) يترسم صورة واحدة بنفس مقاسات القديم */
  function insertHtmlBlock(html, cssW, cssH, fs, lh, pad, done) {
    var fontCss2 = "font-family:'Amiri Quran',Amiri,serif;font-size:" + fs + "px;line-height:" + lh;
    var h = Math.ceil(cssH) + 8;
    loadAmiri(function (b64) {
      var fontCss = b64
        ? '<style>@font-face{font-family:Amiri;src:url(data:font/woff2;base64,' + b64 + ') format("woff2")}</style>'
        : "";
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + cssW + '" height="' + h + '">' +
        '<foreignObject x="0" y="0" width="' + cssW + '" height="' + h + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style="width:' + cssW + "px;padding:" + pad + "px;box-sizing:border-box;" + fontCss2 +
        ';color:#111111;text-align:justify;text-align-last:start;background:#ffffff">' + fontCss + html + "</div></foreignObject></svg>";
      var img = new Image();
      img.onload = function () { placeBlockImage(img, cssW, h); if (done) done(); };
      img.onerror = function () { toast("تعذر إدراج الصفحة"); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  /* ---------- إدراج صفحة من القرآن (نص، مش صورة) ---------- */
  var PAGES = null, PAGE_FS = 52, PAGE_W = 1200;
  function loadPages(cb) {
    if (PAGES) return cb(PAGES);
    fetch("./quran-pages.json").then(function (r) { return r.json(); }).then(function (d) {
      PAGES = d; cb(d);
    }).catch(function () { toast("تعذر تحميل فهرس الصفحات"); });
  }
  function pageAyahs(page, cb) {
    loadSurahs(function (list) {
      loadPages(function (map) {
        var segs = map[String(page)] || [];
        var out = [];
        segs.forEach(function (sg) {
          var s = null;
          for (var i = 0; i < list.length; i++) if (list[i].n === sg[0]) { s = list[i]; break; }
          if (!s) return;
          for (var a = sg[1]; a <= sg[2]; a++) out.push({ surah: s.n, name: s.name, n: a, text: s.ayahs[a - 1] || "" });
        });
        cb(out);
      });
    });
  }
  var BASMALA = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
  /* زي MushafText في القديم: اسم السورة في سطر، البسملة في سطر، ورقم الآية ﴿N﴾ */
  function mushafHtml(ayahs, page) {
    var out = "";
    ayahs.forEach(function (a) {
      if (a.n === 1) {
        out += '<div style="margin:8px 0;border:1px solid rgba(183,138,46,.45);background:rgba(183,138,46,.10);border-radius:10px;padding:6px;text-align:center;text-align-last:center;font-size:40px;font-weight:700;color:#8a6d2f">' +
          escXml(a.name) + "</div>";
      }
      var t = String(a.text).replace(/^\ufeff/, "");
      var hasB = a.n === 1 && a.surah !== 1 && a.surah !== 9 && t.indexOf(BASMALA) === 0;
      if (hasB) {
        out += '<div style="text-align:center">' + escXml(BASMALA) + "</div>";
        t = t.slice(BASMALA.length).trim();
      }
      out += escXml(t) + ' <span style="color:#B78A2E">﴿' + toAr(a.n) + "﴾</span> ";
    });
    if (page) out += '<p style="margin:10px 0 0;text-align:center;text-align-last:center;font-size:28px;font-weight:700">صفحة ' + toAr(page) + "</p>";
    return out;
  }

  /* ---------- محرر شهادات التقدير ---------- */
  var CERT_W = 1000, CERT_H = 707;
  var CERT_FONTS = [
    ["أميري", "Amiri, serif"], ["ريم كوفي", "'Reem Kufi', sans-serif"], ["رقعة", "'Aref Ruqaa', serif"],
    ["القاهرة", "Cairo, sans-serif"], ["تجوال", "Tajawal, sans-serif"], ["المسيري", "'El Messiri', sans-serif"],
    ["لطيف", "Lateef, serif"], ["شهرزاد", "'Scheherazade New', serif"], ["لاله‌زار", "Lalezar, sans-serif"],
    ["رقّاص", "Rakkas, serif"], ["مرحى", "Marhey, sans-serif"], ["تشانجا", "Changa, sans-serif"],
    ["كاتبة", "Katibeh, serif"], ["ميرزا", "Mirza, serif"], ["نوتو كوفي", "'Noto Kufi Arabic', sans-serif"],
    ["هارمتان", "Harmattan, sans-serif"], ["نوتو نسخ", "'Noto Naskh Arabic', serif"]
  ];
  var CERT_COLORS = ["#3b2f1e", "#000000", "#1f5f3a", "#0b3d91", "#8b1e1e", "#8a6a12", "#b8860b", "#c9a227", "#e3c158", "#e6c35c", "#f3d98b", "#a67c00", "#ffffff"];
  var CERT_TEXT_GRAD = [
    ["ذهبي كلاسيكي", "linear-gradient(180deg,#f9e79f,#e3c158 45%,#8a6a12)"],
    ["ذهبي لامع", "linear-gradient(90deg,#bf953f,#fcf6ba,#b38728,#fbf5b7,#aa771c)"],
    ["ذهبي وردي", "linear-gradient(135deg,#e6b980,#eacda3,#b76e4b)"],
    ["ذهبي داكن", "linear-gradient(180deg,#d4a017,#8a6a12 60%,#4a3608)"],
    ["ذهبي أخضر", "linear-gradient(90deg,#c9a227,#1f5f3a)"],
    ["فضي", "linear-gradient(180deg,#f5f5f5,#a8a8a8 50%,#5f5f5f)"]
  ];
  var CERT_BG = [
    ["ذهبي فاتح", "linear-gradient(135deg,#fffaf0,#f3e3b5 60%,#e7cf8a)"],
    ["بيج", "linear-gradient(160deg,#fdf8ee,#efe3c8)"],
    ["أخضر", "linear-gradient(135deg,#f1f8f1,#cfe8d2)"],
    ["أزرق", "linear-gradient(135deg,#f2f7ff,#cfdff5)"],
    ["وردي", "linear-gradient(135deg,#fff5f8,#f6d3df)"],
    ["أبيض", "#ffffff"]
  ];
  function certId() { return Math.random().toString(36).slice(2, 9); }
  function certDefaults() {
    return [
      { id: certId(), text: "شهادة تقدير", x: 500, y: 150, size: 64, color: "#8a6a12", font: CERT_FONTS[1][1], bold: true },
      { id: certId(), text: "تتشرف أكاديمية نور الدين بمنح الطالب", x: 500, y: 260, size: 30, color: "#3b2f1e", font: CERT_FONTS[0][1], bold: false },
      { id: certId(), text: "اسم الطالب", x: 500, y: 340, size: 52, color: "#1f5f3a", font: CERT_FONTS[2][1], bold: true },
      { id: certId(), text: "هذه الشهادة تقديرًا لتميزه في حفظ كتاب الله", x: 500, y: 430, size: 28, color: "#3b2f1e", font: CERT_FONTS[0][1], bold: false },
      { id: certId(), text: "المعلم: ..........", x: 250, y: 600, size: 24, color: "#3b2f1e", font: CERT_FONTS[0][1], bold: false },
      { id: certId(), text: "التاريخ: ..........", x: 750, y: 600, size: 24, color: "#3b2f1e", font: CERT_FONTS[0][1], bold: false }
    ];
  }
  var certState = { items: null, bg: CERT_BG[0][1], sel: null, name: "", tplId: "", editingId: "", templates: [], history: [] };
  var CDB = null;
  function cdb(cb) {
    if (CDB) return cb(CDB);
    var rq = indexedDB.open("nurboard-certificates", 1);
    rq.onupgradeneeded = function () {
      var db = rq.result;
      if (!db.objectStoreNames.contains("t")) db.createObjectStore("t", { keyPath: "id" });
      if (!db.objectStoreNames.contains("h")) db.createObjectStore("h", { keyPath: "id" });
    };
    rq.onsuccess = function () { CDB = rq.result; cb(CDB); };
    rq.onerror = function () { toast("تعذر حفظ القوالب على الجهاز"); };
  }
  function cPut(store, val, cb) {
    cdb(function (db) {
      var tx = db.transaction(store, "readwrite");
      tx.objectStore(store).put(val);
      tx.oncomplete = function () { if (cb) cb(); };
      tx.onerror = function () { toast("تعذر حفظ القوالب على الجهاز"); };
    });
  }
  function cDel(store, id, cb) {
    cdb(function (db) {
      var tx = db.transaction(store, "readwrite");
      tx.objectStore(store).delete(id);
      tx.oncomplete = function () { if (cb) cb(); };
    });
  }
  function cAll(store, cb) {
    cdb(function (db) {
      var r = db.transaction(store, "readonly").objectStore(store).getAll();
      r.onsuccess = function () { cb(r.result || []); };
      r.onerror = function () { cb([]); };
    });
  }
  function shrinkImage(file, cb) {
    var im = new Image();
    im.onload = function () {
      var sc = Math.min(1, 1600 / Math.max(im.width, im.height));
      var cv = document.createElement("canvas");
      cv.width = Math.round(im.width * sc);
      cv.height = Math.round(im.height * sc);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      cb(cv.toDataURL("image/jpeg", 0.88));
    };
    im.onerror = function () { toast("تعذر قراءة الصورة"); };
    im.src = URL.createObjectURL(file);
  }
  function openCert() {
    var m = el.modal;
    m.innerHTML = "";
    var card = ce("div", "bp-card");
    card.appendChild(ce("h3", "", "محرر شهادات التقدير"));
    if (!certState.items) certState.items = certDefaults();

    var wrap = ce("div", "bp-cert-wrap");
    var surface = ce("div", "bp-cert-surface");
    wrap.appendChild(surface);
    card.appendChild(wrap);

    var hint = ce("p", "bp-cert-hint", "اضغط على أي نص في الشهادة لتعديله أو اسحبه لتحريكه.");
    card.appendChild(hint);

    var editor = ce("div", "bp-cert-editor");
    card.appendChild(editor);

    var tools = ce("div", "bp-cert-tools");
    function tb(label, fn, main) {
      var b = ce("button", "bp-btn" + (main ? " bp-btn-main" : ""), label);
      b.type = "button";
      b.onclick = fn;
      tools.appendChild(b);
      return b;
    }
    tb("نص جديد", function () {
      var it = { id: certId(), text: "نص جديد", x: 500, y: 520, size: 32, color: "#3b2f1e", font: CERT_FONTS[0][1], bold: false };
      certState.items.push(it); certState.sel = it.id; render();
    });
    var tplInput = ce("input");
    tplInput.type = "file"; tplInput.accept = "image/*"; tplInput.style.display = "none";
    card.appendChild(tplInput);
    tb("قالب جديد", function () { tplInput.click(); });
    var bSave = tb("حفظ في السجل", function () { saveCert(); });
    tb("حفظ صورة", function () { saveCertImage(false); });
    tb("مشاركة", function () { saveCertImage(true); });
    tb("إعادة التصميم الافتراضي", function () {
      certState.items = certDefaults(); certState.bg = CERT_BG[0][1]; certState.tplId = ""; certState.editingId = ""; certState.name = "";
      render(); renderSections();
    });
    tb("إدراج في السبورة", function () { insertCertPage(); }, true);
    tb("إغلاق", function () { m.classList.remove("on"); });
    card.appendChild(tools);

    var sections = ce("div", "bp-cert-sections");
    card.appendChild(sections);

    tplInput.onchange = function () {
      var f = tplInput.files && tplInput.files[0];
      tplInput.value = "";
      if (!f) return;
      shrinkImage(f, function (dataUrl) {
        var t = { id: certId(), name: (f.name || "قالب").replace(/\.[^.]+$/, ""), src: dataUrl };
        certState.templates.unshift(t);
        cPut("t", t, function () { certState.tplId = t.id; render(); renderSections(); toast("تمت إضافة القالب"); });
      });
    };

    /* v391: كارت «قوالب فارغة (0)» بيتشال بالكامل لما مفيش قوالب — بلوك فاضي باين إنه مكسور */
    function hideEmptyTplNote() {
      var els = document.querySelectorAll("div,span,p,h1,h2,h3,h4");
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (e.children.length) continue;
        var t = (e.textContent || "").trim();
        if (!/^قوالب فارغة \(0\)$/.test(t)) continue;
        var node = e;
        for (var k = 0; k < 5 && node.parentElement; k++) {
          node = node.parentElement;
          if (String(node.className || "").indexOf("rounded-xl") > -1) { node.style.display = "none"; break; }
        }
      }
      var notes = document.querySelectorAll("div,span,p");
      for (var j = 0; j < notes.length; j++) {
        var n = notes[j];
        if (n.children.length) continue;
        if ((n.textContent || "").trim() !== "لا توجد قوالب محفوظة") continue;
        n.style.display = "none";
      }
    }

    function renderSections() {
      sections.innerHTML = "";
      var tpls = certState.templates || [];

      var h1 = ce("p", "bp-cert-sec", "قوالب فارغة (" + tpls.length + ")");
      h1.setAttribute("data-keep-latin", "1");
      sections.appendChild(h1);
      var row1 = ce("div", "bp-cert-tplrow");
      var builtin = ce("button", "bp-btn bp-cert-tpl" + (!certState.tplId ? " on" : ""), "التصميم المدمج");
      builtin.type = "button";
      builtin.onclick = function () { certState.tplId = ""; render(); renderSections(); };
      row1.appendChild(builtin);
      tpls.forEach(function (t) {
        var box = ce("div", "bp-cert-tplbox");
        var b = ce("button", "bp-btn bp-cert-tpl" + (certState.tplId === t.id ? " on" : ""));
        b.type = "button"; b.title = t.name;
        var im = document.createElement("img");
        im.src = t.src; im.alt = t.name;
        b.appendChild(im);
        b.onclick = function () { certState.tplId = t.id; render(); renderSections(); };
        var del = ce("button", "bp-cert-tpldel", "✕");
        del.type = "button"; del.setAttribute("aria-label", "حذف القالب"); del.title = "حذف القالب";
        del.onclick = async function () {
          if (!(await window.__nurAsk({ title: "حذف قالب", body: "حذف القالب «" + t.name + "»؟ الشهادات المحفوظة لن تُحذف.", okText: "حذف", danger: true }))) return;
          certState.templates = tpls.filter(function (x) { return x.id !== t.id; });
          cDel("t", t.id, function () { if (certState.tplId === t.id) certState.tplId = ""; render(); renderSections(); });
        };
        box.appendChild(b); box.appendChild(del);
        row1.appendChild(box);
      });
      if (!tpls.length) row1.appendChild(ce("span", "bp-cert-note", "اضغط «قالب جديد» لإضافة صورة شهادة فارغة من جهازك."));
      sections.appendChild(row1);
      /* v391: مفيش قوالب محفوظة = مفيش بلوك فاضي باين إنه مكسور (الأب: اخفيه لما يبقى صفر) */
      if (!tpls.length) { h1.style.display = "none"; row1.style.display = "none"; }
      hideEmptyTplNote();

      var hist = certState.history || [];
      if (hist.length) {
        var hh = ce("p", "bp-cert-sec", "سجل الشهادات (" + hist.length + ")");
        hh.setAttribute("data-keep-latin", "1");
        sections.appendChild(hh);
        var list = ce("div", "bp-cert-hist");
        hist.forEach(function (h) {
          var r = ce("div", "bp-cert-hrow");
          r.appendChild(ce("span", "bp-cert-hname", h.name));
          var d = new Date(h.at);
          var ds = "";
          try { ds = d.toLocaleDateString("ar-EG"); } catch (e) { ds = d.toISOString().slice(0, 10); }
          var dd = ce("span", "bp-cert-hdate", ds);
          dd.setAttribute("data-keep-latin", "1");
          r.appendChild(dd);
          var open = ce("button", "bp-btn bp-cert-hopen", "فتح للتعديل");
          open.type = "button";
          open.onclick = function () {
            certState.items = (h.items || []).map(function (x) { var y = {}; for (var k in x) y[k] = x[k]; return y; });
            certState.bg = h.bg || CERT_BG[0][1];
            certState.tplId = h.tpl || "";
            certState.editingId = h.id;
            certState.name = h.name;
            certState.sel = null;
            render(); renderSections();
            toast("فُتحت الشهادة للتعديل");
          };
          r.appendChild(open);
          var del = ce("button", "bp-btn bp-cert-hdel", "🗑");
          del.type = "button"; del.title = "حذف من السجل"; del.setAttribute("aria-label", "حذف من السجل");
          del.onclick = async function () {
            if (!(await window.__nurAsk({ title: "حذف شهادة", body: "حذف هذه الشهادة من السجل؟", okText: "حذف", danger: true }))) return;
            certState.history = hist.filter(function (x) { return x.id !== h.id; });
            cDel("h", h.id, function () { renderSections(); });
          };
          r.appendChild(del);
          list.appendChild(r);
        });
        sections.appendChild(list);
      }

      var nameLab = ce("p", "bp-cert-sec", "اسم الشهادة");
      sections.appendChild(nameLab);
      var nameInp = ce("input", "bp-cert-input bp-cert-name");
      nameInp.value = certState.name || "";
      nameInp.setAttribute("aria-label", "اسم الشهادة");
      nameInp.oninput = function () { certState.name = nameInp.value; };
      sections.appendChild(nameInp);

      sections.appendChild(ce("p", "bp-cert-sec", "الخلفية (تدرج)"));
      var brow = ce("div", "bp-cert-row");
      CERT_BG.forEach(function (b) {
        var bt = ce("button", "bp-cert-bg" + (certState.bg === b[1] && !certState.tplId ? " on" : ""));
        bt.type = "button"; bt.title = b[0]; bt.style.background = b[1];
        bt.onclick = function () { certState.bg = b[1]; certState.tplId = ""; render(); renderSections(); };
        brow.appendChild(bt);
      });
      sections.appendChild(brow);
    }

    function currentSrc() {
      if (!certState.tplId) return "";
      var t = (certState.templates || []).filter(function (x) { return x.id === certState.tplId; })[0];
      return t ? t.src : "";
    }

    function certName() {
      if (certState.name && certState.name.trim()) return certState.name.trim();
      var big = certState.items.filter(function (x) { return x.text && x.text !== "اسم الطالب" && x.size >= 40; })[0];
      if (big) return big.text;
      var any = certState.items.filter(function (x) { return x.text && x.text.trim(); })[0];
      return any ? any.text : "شهادة";
    }

    function saveCert() {
      var h = {
        id: certState.editingId || certId(),
        name: certName(),
        at: new Date().toISOString(),
        items: certState.items.map(function (x) { var y = {}; for (var k in x) y[k] = x[k]; return y; }),
        bg: certState.bg,
        tpl: certState.tplId || ""
      };
      var exists = (certState.history || []).some(function (x) { return x.id === h.id; });
      certState.history = exists ? certState.history.map(function (x) { return x.id === h.id ? h : x; }) : [h].concat(certState.history || []);
      certState.editingId = h.id;
      certState.name = h.name;
      cPut("h", h, function () { renderSections(); toast("حُفظت الشهادة في السجل"); });
    }

    function saveCertImage(share) {
      withFonts(function () { saveCertImageNow(share); });
    }
    function saveCertImageNow(share) {
      var cv = renderCertCanvas();
      var name = "شهادة تقدير.jpg";
      cv.toBlob(function (blob) {
        if (!blob) { toast("تعذر إنشاء الصورة"); return; }
        var file;
        try { file = new File([blob], name, { type: "image/jpeg" }); } catch (e) { file = null; }
        if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: "شهادة تقدير" }).catch(function () {});
          return;
        }
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
      }, "image/jpeg", 0.85);
    }

    m.appendChild(card);

    function scaleNow() {
      var cw = wrap.clientWidth || 320;
      var sc = Math.min(1, cw / CERT_W);
      surface.style.transform = "scale(" + sc + ")";
      wrap.style.height = Math.round(CERT_H * sc) + "px";
      return sc;
    }

    function render() {
      var sc = scaleNow();
      var tplSrc = certState.tplId ? ((certState.templates || []).filter(function (x) { return x.id === certState.tplId; })[0] || {}).src : "";
      if (tplSrc) {
        surface.style.background = "#fff";
        surface.style.backgroundImage = "url(" + tplSrc + ")";
        surface.style.backgroundSize = "100% 100%";
        surface.style.backgroundPosition = "center";
      } else {
        surface.style.backgroundImage = "";
        surface.style.background = certState.bg;
      }
      surface.innerHTML = "";
      if (!tplSrc) {
        surface.appendChild(ce("div", "bp-cert-frame"));
        surface.appendChild(ce("div", "bp-cert-frame2"));
      }
      certState.items.forEach(function (it) {
        var d = ce("div", "bp-cert-item" + (certState.sel === it.id ? " on" : ""), it.text || " ");
        d.style.left = it.x + "px"; d.style.top = it.y + "px";
        d.style.fontSize = it.size + "px";
        d.style.fontFamily = it.font;
        d.style.fontWeight = it.bold ? 700 : 400;
        d.style.color = it.color;
        d.setAttribute("data-keep-latin", "1");
        d.onpointerdown = function (ev) {
          ev.stopPropagation();
          certState.sel = it.id;
          var sx = ev.clientX, sy = ev.clientY, ox = it.x, oy = it.y;
          function move(e2) {
            it.x = Math.round(ox + (e2.clientX - sx) / sc);
            it.y = Math.round(oy + (e2.clientY - sy) / sc);
            d.style.left = it.x + "px"; d.style.top = it.y + "px";
          }
          function up() {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            render();
          }
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", up);
        };
        surface.appendChild(d);
      });
      surface.onpointerdown = function (ev) { if (ev.target === surface || ev.target === frame) { certState.sel = null; render(); } };
      renderEditor();
    }

    function renderEditor() {
      editor.innerHTML = "";
      var it = certState.items.filter(function (x) { return x.id === certState.sel; })[0];
      if (!it) return;
      var row1 = ce("div", "bp-cert-row");
      var lab = ce("label", "bp-cert-lab", "النص");
      row1.appendChild(lab);
      var inp = ce("input", "bp-cert-input");
      inp.value = it.text;
      inp.setAttribute("data-keep-latin", "1");
      inp.oninput = function () { it.text = inp.value; renderSurfaceOnly(); };
      row1.appendChild(inp);
      editor.appendChild(row1);

      var row2 = ce("div", "bp-cert-row");
      var fsel = ce("select", "bp-sel bp-cert-font");
      fsel.setAttribute("data-keep-latin", "1");
      CERT_FONTS.forEach(function (f) {
        var o = document.createElement("option"); o.value = f[1]; o.textContent = f[0];
        if (f[1] === it.font) o.selected = true;
        fsel.appendChild(o);
      });
      fsel.onchange = function () { it.font = fsel.value; renderSurfaceOnly(); };
      var fw = ce("div", "bp-cert-fld");
      fw.appendChild(ce("span", "bp-cert-lab", "الخط"));
      fw.appendChild(fsel);
      row2.appendChild(fw);

      var sizeWrap = ce("div", "bp-cert-fld");
      sizeWrap.appendChild(ce("span", "bp-cert-lab", "الحجم: " + it.size));
      var srow = ce("div", "bp-cert-row");
      var minus = ce("button", "bp-btn bp-cert-sz", "−"); minus.type = "button";
      minus.title = "تصغير";
      minus.onclick = function () { it.size = Math.max(12, it.size - 2); renderEditor(); renderSurfaceOnly(); };
      var range = ce("input", "bp-cert-range");
      range.type = "range"; range.min = "12"; range.max = "120"; range.value = String(it.size);
      range.oninput = function () { it.size = +range.value; renderSurfaceOnly(); renderEditor(); };
      var plus = ce("button", "bp-btn bp-cert-sz", "+"); plus.type = "button";
      plus.title = "تكبير";
      plus.onclick = function () { it.size = Math.min(120, it.size + 2); renderEditor(); renderSurfaceOnly(); };
      srow.appendChild(minus); srow.appendChild(range); srow.appendChild(plus);
      sizeWrap.appendChild(srow);
      row2.appendChild(sizeWrap);
      editor.appendChild(row2);

      var crow = ce("div", "bp-cert-row bp-cert-sw");
      CERT_COLORS.forEach(function (c) {
        var b = ce("button", "bp-cert-dot" + (!it.gradient && it.color === c ? " on" : ""));
        b.type = "button"; b.title = c; b.style.background = c;
        b.onclick = function () { it.color = c; it.gradient = ""; renderSurfaceOnly(); renderEditor(); };
        crow.appendChild(b);
      });
      editor.appendChild(crow);

      var grow = ce("div", "bp-cert-row");
      grow.appendChild(ce("span", "bp-cert-lab", "تدرج:"));
      CERT_TEXT_GRAD.forEach(function (g) {
        var b = ce("button", "bp-cert-grad" + (it.gradient === g[1] ? " on" : ""));
        b.type = "button"; b.title = g[0]; b.style.background = g[1];
        b.onclick = function () { it.gradient = g[1]; renderSurfaceOnly(); renderEditor(); };
        grow.appendChild(b);
      });
      if (it.gradient) {
        var none = ce("button", "bp-btn bp-cert-none", "بدون تدرج");
        none.type = "button";
        none.onclick = function () { it.gradient = ""; renderSurfaceOnly(); renderEditor(); };
        grow.appendChild(none);
      }
      editor.appendChild(grow);

      var arow = ce("div", "bp-cert-row");
      var colorInp = ce("input", "bp-cert-color");
      colorInp.type = "color"; colorInp.value = it.color; colorInp.title = "اختيار لون";
      colorInp.oninput = function () { it.color = colorInp.value; it.gradient = ""; renderSurfaceOnly(); };
      arow.appendChild(colorInp);
      [["عريض", "B", function () { it.bold = !it.bold; }],
       ["أعلى", "▲", function () { it.y -= 5; }],
       ["أسفل", "▼", function () { it.y += 5; }],
       ["يمين", "◀", function () { it.x += 5; }],
       ["يسار", "▶", function () { it.x -= 5; }]].forEach(function (b) {
        var bt = ce("button", "bp-btn bp-cert-act", b[1]);
        bt.type = "button"; bt.title = b[0];
        if (b[0] === "عريض" && it.bold) bt.classList.add("on");
        bt.onclick = function () { b[2](); renderSurfaceOnly(); renderEditor(); };
        arow.appendChild(bt);
      });
      var del = ce("button", "bp-btn bp-del bp-cert-act", "🗑");
      del.type = "button"; del.title = "حذف النص";
      del.onclick = function () {
        certState.items = certState.items.filter(function (x) { return x.id !== it.id; });
        certState.sel = null; render();
      };
      arow.appendChild(del);
      editor.appendChild(arow);
    }

    function renderSurfaceOnly() {
      var it = certState.items.filter(function (x) { return x.id === certState.sel; })[0];
      var nodes = surface.querySelectorAll(".bp-cert-item");
      for (var i = 0; i < certState.items.length; i++) {
        var d = nodes[i]; if (!d) continue;
        var v = certState.items[i];
        d.textContent = v.text || " ";
        d.style.fontSize = v.size + "px";
        d.style.fontFamily = v.font;
        d.style.fontWeight = v.bold ? 700 : 400;
        d.style.left = v.x + "px"; d.style.top = v.y + "px";
        if (v.gradient) {
          d.style.backgroundImage = v.gradient;
          d.style.webkitBackgroundClip = "text";
          d.style.backgroundClip = "text";
          d.style.color = "transparent";
        } else {
          d.style.backgroundImage = "";
          d.style.color = v.color;
        }
      }
    }

    function insertCertPage() {
      withFonts(insertCertPageNow);
    }
    function insertCertPageNow() {
      var cv = renderCertCanvas();
      var tmp = document.createElement("canvas");
      tmp.width = 1200; tmp.height = PH;
      var x = tmp.getContext("2d");
      x.fillStyle = "#fffaf0"; x.fillRect(0, 0, 1200, PH);
      var sc = Math.min(1200 / CERT_W, PH / CERT_H);
      var w = CERT_W * sc, h = CERT_H * sc;
      x.drawImage(cv, (1200 - w) / 2, (PH - h) / 2, w, h);
      S.pages.push(tmp.toDataURL("image/png"));
      S.pdfTags.push(null);
      S.noGrid.push(true);
      strokes.push([]);
      S.i = S.pages.length - 1;
      redraw(); label(); autosave();
      m.classList.remove("on");
      toast("اتضافت الشهادة صفحة في السبورة");
    }

    m.classList.add("on");
    render();
    cAll("t", function (rows) {
      certState.templates = rows.slice().reverse();
      cAll("h", function (hs) {
        certState.history = hs.slice().sort(function (a, b) { return (b.at || "").localeCompare(a.at || ""); });
        renderSections();
        if (!certState.name && certState.history[0]) {}
      });
    });
  }

  function certParseGrad(css) {
    var m = /linear-gradient\((\d+)deg,([^)]+)\)/.exec(css || "");
    if (!m) return null;
    var parts = m[2].split(",").map(function (s) { return s.trim(); });
    var stops = parts.map(function (s, i) {
      var pm = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))\s*(\d+(?:\.\d+)?%)?$/.exec(s);
      if (!pm) return { color: s, pct: null };
      return { color: pm[1], pct: pm[2] ? parseFloat(pm[2]) : null };
    });
    return { deg: +m[1], stops: stops };
  }
  function gradStop(stops, i) {
    if (stops[i].pct != null) return stops[i].pct / 100;
    return stops.length === 1 ? 0 : i / (stops.length - 1);
  }
  function withFonts(fn) {
    var f = document.fonts;
    if (f && f.ready && f.ready.then) { f.ready.then(function () { fn(); }).catch(function () { fn(); }); }
    else fn();
  }
  function renderCertCanvas() {
    var cv = document.createElement("canvas");
    cv.width = CERT_W; cv.height = CERT_H;
    var x = cv.getContext("2d");
    var g = certParseGrad(certState.bg);
    if (g) {
      var rad = (g.deg - 90) * Math.PI / 180;
      var cx = CERT_W / 2, cy = CERT_H / 2;
      var len = Math.abs(CERT_W * Math.cos(rad)) + Math.abs(CERT_H * Math.sin(rad));
      var grd = x.createLinearGradient(cx - Math.cos(rad) * len / 2, cy - Math.sin(rad) * len / 2, cx + Math.cos(rad) * len / 2, cy + Math.sin(rad) * len / 2);
      g.stops.forEach(function (st, i) { grd.addColorStop(gradStop(g.stops, i), st.color); });
      x.fillStyle = grd;
    } else {
      x.fillStyle = certState.bg || "#ffffff";
    }
    x.fillRect(0, 0, CERT_W, CERT_H);
    x.strokeStyle = "#c9a227"; x.lineWidth = 6; x.strokeRect(16, 16, CERT_W - 32, CERT_H - 32);
    x.strokeStyle = "rgba(201,162,39,.53)"; x.lineWidth = 2; x.strokeRect(32, 32, CERT_W - 64, CERT_H - 64);
    x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl";
    certState.items.forEach(function (it) {
      x.font = (it.bold ? "700 " : "400 ") + it.size + "px " + it.font;
      var tw = x.measureText(it.text).width;
      if (it.gradient) {
        var gg = certParseGrad(it.gradient);
        if (gg) {
          var rad2 = (gg.deg - 90) * Math.PI / 180;
          var l2 = Math.abs(tw * Math.cos(rad2)) + Math.abs(it.size * Math.sin(rad2));
          var lg = x.createLinearGradient(it.x - Math.cos(rad2) * l2 / 2, it.y - Math.sin(rad2) * l2 / 2, it.x + Math.cos(rad2) * l2 / 2, it.y + Math.sin(rad2) * l2 / 2);
          gg.stops.forEach(function (st, i) { lg.addColorStop(gradStop(gg.stops, i), st.color); });
          x.fillStyle = lg;
        } else { x.fillStyle = it.color; }
      } else { x.fillStyle = it.color; }
      x.fillText(it.text, it.x, it.y);
    });
    return cv;
  }

  /* ---------- فتح الكتاب بجانب السبورة (iframe على أداة الكتاب) ---------- */
  var bookEl = null;
  function bookClose() {
    if (bookEl && bookEl.parentNode) bookEl.parentNode.removeChild(bookEl);
    bookEl = null;
  }
  function openBookBeside() {
    if (bookEl) { bookClose(); toast("اتقفل الكتاب"); return; }
    var pan = ce("div", "bp-book");
    pan.id = "bp-book";
    var head = ce("div", "bp-book-head");
    head.appendChild(ce("b", "", "الكتاب"));
    var x = ce("button", "bp-btn", "✕");
    x.type = "button"; x.title = "إغلاق الكتاب"; x.setAttribute("aria-label", "إغلاق الكتاب");
    x.style.cssText = "margin:0;padding:4px 8px;font-size:12px";
    x.onclick = function () { bookClose(); };
    head.appendChild(x);
    pan.appendChild(head);
    var fr = ce("iframe", "bp-book-frame");
    fr.setAttribute("title", "الكتاب");
    fr.setAttribute("loading", "eager");
    fr.addEventListener("load", function () {
      try {
        var d = fr.contentDocument;
        if (!d || d.getElementById("bp-embed-css")) return;
        var st = d.createElement("style");
        st.id = "bp-embed-css";
        st.textContent = "a[href$=\"/home\"],header,nav,footer,[class*=app-header],[class*=bottom-nav],[class*=bottomnav],[class*=tabbar],[class*=appbar],[class*=app-bar]{display:none!important}"
          + "main.app-main{padding:0!important;margin:0!important;max-width:100%!important}"
          + "body{padding:0!important;margin:0!important;background:#fffdf7}";
        d.head.appendChild(st);
      } catch (e) {}
    });
    fr.src = location.pathname + "#/tools/book";
    pan.appendChild(fr);
    document.body.appendChild(pan);
    bookEl = pan;
    toast("الكتاب اتفتح جانب السبورة");
  }

  function openQuranPage() {
    var m = el.modal;
    m.innerHTML = "";
    var card = ce("div", "bp-card");
    card.appendChild(ce("h3", "", "إدراج صفحة من القرآن الكريم"));

    var top = ce("div", "bp-row");
    var fS = ce("label", "bp-field", "السورة");
    var sel = ce("select");
    sel.innerHTML = "<option>جارٍ التحميل…</option>";
    fS.appendChild(sel);
    top.appendChild(fS);
    var fP = ce("label", "bp-field", "رقم الصفحة");
    var inP = ce("input");
    inP.type = "number"; inP.min = 1; inP.max = 604; inP.value = 1;
    inP.setAttribute("aria-label", "رقم الصفحة");
    fP.appendChild(inP);
    top.appendChild(fP);
    card.appendChild(top);

    var prevBox = ce("div", "bp-preview");
    var block = ce("div", "bp-mushaf");
    block.setAttribute("dir", "rtl");
    prevBox.appendChild(block);
    card.appendChild(prevBox);

    var acts = ce("div", "bp-pagebar");
    var bPrev = btn("السابقة", "الصفحة السابقة", function () { goPage(page - 1); });
    var bNext = btn("التالية", "الصفحة التالية", function () { goPage(page + 1); });
    var bIns = btn("إدراج الصفحة", "إدراج الصفحة في السبورة", function () {
      if (!block.innerHTML) return;
      insertHtmlBlock(block.innerHTML, PAGE_W, Math.ceil(block.offsetHeight), PAGE_FS, 1.9, 32, function () {
        m.classList.remove("on");
        toast("تم إدراج صفحة " + toAr(page));
      });
    });
    acts.appendChild(bNext);
    acts.appendChild(bIns);
    acts.appendChild(bPrev);
    card.appendChild(acts);

    m.appendChild(card);
    m.classList.add("on");

    var page = 1;
    function render() {
      inP.value = page;
      bPrev.disabled = page <= 1;
      bNext.disabled = page >= 604;
      pageAyahs(page, function (list) {
        block.innerHTML = list.length ? mushafHtml(list, page) : '<p style="text-align:center">لا توجد آيات</p>';
        bIns.disabled = !list.length;
        fitPreview();
      });
    }
    function fitPreview() {
      var k = Math.min(1, (prevBox.clientWidth - 2) / PAGE_W);
      block.style.width = PAGE_W + "px";
      block.style.transformOrigin = "top right";
      block.style.transform = "scale(" + k + ")";
      var need = Math.ceil(block.offsetHeight * k) + 2, cap = Math.round(window.innerHeight * 0.5);
      prevBox.style.minHeight = "";
      prevBox.style.height = Math.min(need, cap) + "px";
      prevBox.style.overflowY = need > cap ? "auto" : "hidden";
    }
    function goPage(n) { page = Math.min(604, Math.max(1, n)); render(); }
    inP.addEventListener("change", function () { goPage(Number(inP.value) || 1); });
    loadSurahs(function (list) {
      sel.innerHTML = '<option value="">السورة</option>';
      list.forEach(function (s) {
        var o = ce("option", "", toAr(s.n) + ". " + s.name);
        o.value = String(s.n);
        sel.appendChild(o);
      });
    });
    /* اختيار السورة ينقل لأول صفحة فيها — نفس القديم */
    sel.addEventListener("change", function () {
      var sn = Number(sel.value);
      if (!sn) return;
      loadPages(function (map) {
        for (var p = 1; p <= 604; p++) {
          var segs = map[String(p)] || [];
          for (var i = 0; i < segs.length; i++) if (segs[i][0] === sn) { goPage(p); return; }
        }
      });
    });
    render();
  }

  /* ---------- حفظ/فتح/تلقائي ---------- */
  /* عناصر الصفحة: الصورة المرسومة (طبقة احتياطية دايمًا موجودة) + أي عناصر
     حقيقية فوقها (فيديو دلوقتي). الرسم لسه بيتحول صورة وقت الحفظ. */
  var PAGE_W = 1200, PAGE_H = PH;
  function pageEls(i) {
    var out = [];
    if (S.pages[i]) out.push({ t: "image", x: 0, y: 0, w: PAGE_W, h: PAGE_H });
    (S.vids[i] || []).forEach(function (v) {
      out.push({ t: "video", id: v.id, x: Math.round(v.x), y: Math.round(v.y), w: Math.round(v.w), h: Math.round(v.h) });
    });
    (strokes[i] || []).forEach(function (st) {
      if (st.pts) {
        out.push({ t: st.t, c: st.color, w: st.w, p: st.pts.map(function (q) { return [Math.round(q.x), Math.round(q.y)]; }) });
      } else if (st.a && st.b) {
        out.push({ t: st.t, c: st.color, w: st.w, a: [Math.round(st.a.x), Math.round(st.a.y)], b: [Math.round(st.b.x), Math.round(st.b.y)] });
      }
    });
    return out;
  }
  function pageRecord(i) {
    return { img: S.pages[i] || null, h: pageUnitsH(), els: pageEls(i) };
  }
  /* بيقرا صفحات v2 (كائنات فيها img و els) وصفحات v1 (نصوص صور) */
  function readPages(list) {
    var imgs = [], vids = {}, sts = {};
    (list || []).forEach(function (p, i) {
      if (typeof p === "string") { imgs.push(p); return; }
      if (!p || typeof p !== "object") { imgs.push(null); return; }
      imgs.push(p.img || null);
      var vs = (p.els || []).filter(function (e) { return e && e.t === "video" && e.id; });
      if (vs.length) vids[i] = vs.map(function (e) { return { id: e.id, x: e.x, y: e.y, w: e.w, h: e.h }; });
      var ss = [];
      (p.els || []).forEach(function (e) {
        if (!e || !e.t || e.t === "image" || e.t === "video") return;
        if (e.p && e.p.length) ss.push({ t: e.t, color: e.c, w: e.w, pts: e.p.map(function (q) { return { x: q[0], y: q[1] }; }) });
        else if (e.a && e.b) ss.push({ t: e.t, color: e.c, w: e.w, a: { x: e.a[0], y: e.a[1] }, b: { x: e.b[0], y: e.b[1] } });
      });
      if (ss.length) sts[i] = ss;
    });
    return { pages: imgs, vids: vids, strokes: sts };
  }
  function boardFileName() {
    var d = new Date();
    var p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    return "nur-board-" + d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + ".json";
  }
  function boardPayload() {
    return { v: 2, app: "noor-board", pages: S.pages.map(function (_, i) { return pageRecord(i); }) };
  }
  /* تنزيل بالرابط — الخطة ب لو حوار الحفظ مش متاح */
  function anchorSave(blob, name) {
    try {
      var a = ce("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 8000);
      toast("نزل الملف في مجلد التنزيلات: " + name);
    } catch (e) {
      toast("تعذر حفظ الملف — جرّب متصفح تاني");
    }
  }
  function saveFile() {
    var name = boardFileName();
    var blob = new Blob([JSON.stringify(boardPayload())], { type: "application/json" });
    /* حوار حفظ حقيقي: التوست مايظهرش غير بعد ما الملف يتكتب فعلًا */
    if (window.showSaveFilePicker) {
      window.showSaveFilePicker({
        suggestedName: name,
        types: [{ description: "ملف سبورة", accept: { "application/json": [".json"] } }]
      })
        .then(function (h) { return h.createWritable(); })
        .then(function (w) { return w.write(blob).then(function () { return w.close(); }); })
        .then(function () { toast("تم حفظ الملف: " + name); })
        .catch(function (err) {
          if (err && err.name === "AbortError") return; /* المستخدم قفل الحوار بنفسه */
          anchorSave(blob, name);
        });
      return;
    }
    anchorSave(blob, name);
  }
  function loadBoardFile(f) {
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var d = JSON.parse(fr.result);
        if (!d || !d.pages || !d.pages.length) throw new Error("bad");
        var rd = readPages(d.pages);
        S.pages = rd.pages.slice(0, MAX_PAGES).map(function (p) { return p || newPage(1200, PH); });
        S.vids = rd.vids;
        strokes = rd.pages.map(function (_, i) { return rd.strokes[i] || []; });
        fitStrokes();
        S.pdfTags = S.pages.map(function () { return null; });
        S.i = 0; S.undo = []; S.redo = [];
        redraw(); label(); autosave();
        toast("تم فتح ملف السبورة");
      } catch (e) { toast("الملف غير صالح"); }
    };
    fr.readAsText(f);
  }
  function fallbackOpen() {
    var inp = ce("input");
    inp.type = "file"; inp.accept = ".json,application/json";
    inp.setAttribute("data-nur-board-open", "1");
    inp.style.display = "none";
    /* لازم يكون في الصفحة وقت الضغط، وإلا بعض المتصفحات بتتجاهل الفتح */
    document.body.appendChild(inp);
    var taken = false;
    var take = function () {
      if (taken) return;
      var f = inp.files && inp.files[0];
      if (!f) return;
      taken = true;
      loadBoardFile(f);
      setTimeout(function () { if (inp.parentNode) inp.parentNode.removeChild(inp); }, 1500);
    };
    inp.addEventListener("change", function (e) { e.stopPropagation(); take(); });
    inp.addEventListener("input", take);
    inp.click();
  }
  function openFile() {
    if (window.showOpenFilePicker) {
      window.showOpenFilePicker({
        multiple: false,
        types: [{ description: "ملف سبورة", accept: { "application/json": [".json"] } }]
      })
        .then(function (hs) { return hs[0].getFile(); })
        .then(loadBoardFile)
        .catch(function (err) {
          if (err && err.name === "AbortError") return;
          fallbackOpen();
        });
      return;
    }
    fallbackOpen();
  }
  /* القديم: «صورة الصفحة الحالية» و«صور كل الصفحات» — سبورة-صفحة-N.png */
  function saveDataUrl(u, name) {
    var a = document.createElement("a");
    a.href = u; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function exportPage() {
    var u = S.pages[S.i];
    if (!u) { toast("لا يوجد ما يُحفظ"); return; }
    saveDataUrl(u, "سبورة-صفحة-" + (S.i + 1) + ".png");
    toast("تم حفظ الصورة");
  }
  function exportAll() {
    var n = 0;
    S.pages.forEach(function (u, i) {
      if (!u) return;
      setTimeout(function () { saveDataUrl(u, "سبورة-صفحة-" + (i + 1) + ".png"); }, i * 350);
      n++;
    });
    if (!n) { toast("لا يوجد ما يُحفظ"); return; }
    toast("تم حفظ " + toAr(n) + " صفحة");
  }

  var autoT = null;
  function autosave() {
    if (autoT) return;
    autoT = setTimeout(function () {
      autoT = null;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({ v: 2, pages: S.pages.map(function (_, i) { return pageRecord(i); }), pdfTags: S.pdfTags, i: S.i }));
      } catch (e) {
        toast("تعذر الحفظ التلقائي (المساحة ممتلئة)");
      }
    }, 700);
  }
  function loadAuto() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.pages && d.pages.length) {
          var rd = readPages(d.pages);
          S.pages = rd.pages.slice(0, MAX_PAGES).map(function (p) { return p || newPage(1200, PH); });
          S.pdfTags = (d.pdfTags || []).slice(0, MAX_PAGES);
          while (S.pdfTags.length < S.pages.length) S.pdfTags.push(null);
          S.vids = Object.keys(rd.vids).length ? rd.vids : (d.vids || {});
          strokes = S.pages.map(function (_, i) { return rd.strokes[i] || []; });
          fitStrokes();
          S.i = Math.min(d.i || 0, S.pages.length - 1);
        }
      }
    } catch (e) {}
  }

  function bindKeys() {
    document.addEventListener("keydown", function (ev) {
      if (!el.root.classList.contains("on")) return;
      var meta = ev.ctrlKey || ev.metaKey;
      if (meta && ev.key.toLowerCase() === "s") { ev.preventDefault(); saveFile(); }
      if (meta && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
      if (meta && ev.key.toLowerCase() === "y") { ev.preventDefault(); redo(); }
      if (ev.key === "Escape") { S.focus = false; sync(); }
    });
  }

  /* ---------- تشغيل ---------- */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
