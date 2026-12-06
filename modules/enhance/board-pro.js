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
  var COLORS = ["#2B2B2B", "#B78A2E", "#2f6f4f", "#c0392b", "#2c5aa0", "#8e44ad", "#d35400", "#0f766e"];
  var MAX_PAGES = 12;
  var PH = 800;

  var S = {
    pages: [],
    i: 0,
    color: "#2B2B2B",
    width: 3,
    eraser: false,
    grid: false,
    dark: false,
    focus: false,
    enabled: true,
    undo: [],
    redo: [],
    drawing: false,
    v: 0,
    dirty: false
  };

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
    x.fillStyle = "#ffffff";
    x.fillRect(0, 0, w, h);
    return c.toDataURL("image/png");
  }

  /* ---------- التنسيق ---------- */
  var CSS = [
    ".bp-overlay{position:fixed;inset:0;z-index:70;display:none;flex-direction:column;background:#FBFBF6;color:#243024;font-family:Cairo,system-ui,sans-serif}",
    ".bp-overlay.on{display:flex}",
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
    ".bp-stage{flex:1;position:relative;overflow:auto;padding:0;display:block;background:#fff}",
    ".bp-canvas{display:block;background:#fff;border-radius:0;box-shadow:none;touch-action:none;max-width:none}",
    ".bp-canvas.grid{background-image:linear-gradient(rgba(0,0,0,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.08) 1px,transparent 1px);background-size:28px 28px}",
    ".bp-foot{display:flex;align-items:center;justify-content:center;gap:10px;padding:8px;font-size:12px;border-top:1px solid rgba(0,0,0,.08);background:#fff}",
    ".bp-overlay.dark .bp-foot{background:#1b231c;border-color:rgba(255,255,255,.08)}",
    ".bp-modal{position:absolute;inset:0;background:rgba(20,26,21,.45);display:none;align-items:center;justify-content:center;padding:16px;z-index:5}",
    ".bp-modal.on{display:flex}",
    ".bp-card{background:#fff;color:#243024;border-radius:16px;padding:16px;width:min(520px,100%);max-height:86vh;overflow:auto;box-shadow:0 20px 50px -20px rgba(0,0,0,.5)}",
    ".bp-card h3{margin:0 0 10px;font-family:Amiri,serif;font-size:18px}",
    ".bp-field{display:block;margin:8px 0;font-size:13px}",
    ".bp-field select,.bp-field input{width:100%;margin-top:4px;padding:8px;border-radius:10px;border:1px solid rgba(0,0,0,.16);font-family:inherit;font-size:13px;background:#fff;color:#243024}",
    ".bp-row{display:flex;gap:8px}.bp-row>*{flex:1}",
    ".bp-actions{display:flex;gap:8px;justify-content:flex-start;margin-top:12px}",
    ".bp-legend{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}",
    ".bp-chip{display:inline-flex;align-items:center;gap:5px;font-size:11px;border:1px solid rgba(0,0,0,.12);border-radius:999px;padding:3px 8px;background:#fff}",
    ".bp-chip i{width:9px;height:9px;border-radius:999px;display:inline-block}",
    ".bp-toast{position:absolute;bottom:64px;left:50%;transform:translateX(-50%);background:#243024;color:#fff;padding:9px 16px;border-radius:999px;font-size:13px;opacity:1;transition:opacity .4s}",
    ".bp-toast.out{opacity:0}",
    ".bp-focus .bp-head,.bp-focus .bp-tools,.bp-focus .bp-foot{display:none}",
    ".bp-title{flex:none}",".bp-foot{padding:4px}",".bp-hint{font-size:11px;opacity:.6;padding:0 12px 6px}"
  ].join("\n");

  /* ---------- بناء الواجهة ---------- */
  function build() {
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);

    var root = ce("div", "bp-overlay");
    root.dir = "rtl";
    el.root = root;

    var head = ce("div", "bp-head");
    el.title = ce("div", "bp-title", "سبورة نور الدين");
    head.appendChild(el.title);

    head.appendChild(btn("إدراج آيات", "إدراج صفحة من القرآن الكريم", openQuran));
    head.appendChild(btn("إدراج صورة", "إدراج صورة من الجهاز", insertImage));
    head.appendChild(btn("حفظ ملف", "حفظ ملف السبورة (Ctrl+S)", saveFile));
    head.appendChild(btn("فتح ملف", "فتح ملف سبورة", openFile));
    head.appendChild(btn("إدراج PDF", "إدراج صفحات من ملف PDF", insertPdf));
    head.appendChild(btn("طباعة", "طباعة صفحات السبورة", printAll));
    el.btnGrid = btn("شبكة", "شبكة", function () { S.grid = !S.grid; sync(); });
    head.appendChild(el.btnGrid);
    el.btnDark = btn("وضع ليلي", "الوضع الليلي", function () { S.dark = !S.dark; sync(); });
    head.appendChild(el.btnDark);
    el.btnFocus = btn("وضع التركيز", "وضع التركيز", function () { S.focus = !S.focus; sync(); });
    head.appendChild(el.btnFocus);
    head.appendChild(btn("الرئيسية", "العودة إلى الرئيسية", function () { location.hash = "#/home"; }));
    head.appendChild(btn("إغلاق", "إغلاق السبورة الكاملة", function () { S.enabled = false; sync(); }));
    root.appendChild(head);

    var tools = ce("div", "bp-tools");
    COLORS.forEach(function (c) {
      var b = ce("button", "bp-sw");
      b.type = "button"; b.style.background = c; b.dataset.c = c;
      b.title = "لون"; b.setAttribute("aria-label", "لون " + c);
      b.addEventListener("click", function () { S.color = c; S.eraser = false; sync(); });
      tools.appendChild(b);
    });
    var custom = ce("input");
    custom.type = "color"; custom.value = "#2B2B2B"; custom.className = "bp-sw";
    custom.title = "لون مخصص"; custom.style.padding = "0"; custom.style.border = "2px dashed rgba(0,0,0,.25)";
    custom.addEventListener("input", function () { S.color = custom.value; S.eraser = false; sync(); });
    tools.appendChild(custom);

    tools.appendChild(ce("span", "bp-sep"));
    [2, 3, 6, 10].forEach(function (w) {
      var b = btn(w + "px", "سُمك القلم", function () { S.width = w; S.eraser = false; sync(); });
      b.dataset.w = w;
      tools.appendChild(b);
    });
    tools.appendChild(ce("span", "bp-sep"));
    el.btnEraser = btn("ممحاة", "ممحاة", function () { S.eraser = !S.eraser; sync(); });
    tools.appendChild(el.btnEraser);
    tools.appendChild(btn("تراجع", "تراجع", undo));
    tools.appendChild(btn("إعادة", "إعادة", redo));
    tools.appendChild(btn("مسح الصفحة", "مسح كل محتوى الصفحة", clearPage));
    root.appendChild(tools);

    var stage = ce("div", "bp-stage");
    var canvas = ce("canvas", "bp-canvas");
    el.canvas = canvas;
    stage.appendChild(canvas);
    root.appendChild(stage);

    var foot = ce("div", "bp-foot");
    foot.appendChild(btn("+ صفحة", "إضافة صفحة", addPage));
    foot.appendChild(btn("السابقة", "الصفحة السابقة", function () { go(-1); }));
    el.pageLabel = ce("span", "", "صفحة ١ / ١");
    foot.appendChild(el.pageLabel);
    foot.appendChild(btn("التالية", "الصفحة التالية", function () { go(1); }));
    foot.appendChild(btn("حذف الصفحة", "حذف هذه الصفحة", delPage));
    root.appendChild(foot);

    var modal = ce("div", "bp-modal");
    el.modal = modal;
    root.appendChild(modal);

    document.body.appendChild(root);
    bindCanvas();
    bindKeys();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("hashchange", sync);
    setInterval(sync, 800);
    loadAuto();
    sync();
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
    Array.prototype.forEach.call(el.root.querySelectorAll(".bp-btn[data-w]"), function (b) {
      b.classList.toggle("on", !S.eraser && Number(b.dataset.w) === S.width);
    });
    if (show) {
      var st = el.canvas.parentNode;
      var w = st ? st.clientWidth : 0;
      if (!el.canvas.width || w !== el._lastW) {
        el._lastW = w;
        resizeCanvas();
      }
    }
  }

  /* ---------- الصفحات ---------- */
  function cur() { return S.pages[S.i]; }
  function resizeCanvas() {
    var stage = el.canvas.parentNode;
    var sw = stage.clientWidth || window.innerWidth, sh = stage.clientHeight || window.innerHeight - 120;
    if (!S.pages.length) { PH = Math.max(600, Math.round(1200 * sh / sw)); S.pages.push(newPage(1200, PH)); }
    var w = sw;
    var h = Math.round(w * PH / 1200);
    el.canvas.style.width = w + "px";
    el.canvas.style.height = h + "px";
    el.canvas.width = Math.round(w * (window.devicePixelRatio || 1));
    el.canvas.height = Math.round(h * (window.devicePixelRatio || 1));
    redraw();
  }
  var imgCache = {};
  function getImg(src) {
    if (!imgCache[src]) { var im = new Image(); im.src = src; imgCache[src] = im; }
    return imgCache[src];
  }
  function paintGrid(ctx, W, H) {
    if (!S.grid) return;
    var step = 28 * (W / 1200);
    ctx.save();
    ctx.strokeStyle = "rgba(36,48,36,.12)";
    ctx.lineWidth = 1;
    for (var x = 0; x <= W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (var y = 0; y <= H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
  }
  function redraw() {
    var ctx = el.canvas.getContext("2d");
    var W = el.canvas.width, H = el.canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    if (!cur()) return;
    var v = S.v;
    var src = cur();
    var img = getImg(src);
    var paint = function (im) {
      if (v !== S.v) return; // المستخدم بدأ يرسم — منمسحش شغله
      var c2 = el.canvas.getContext("2d");
      c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.fillStyle = "#fff";
      c2.fillRect(0, 0, W, H);
      c2.drawImage(im, 0, 0, W, H);
      paintGrid(c2, W, H);
    };
    if (img.complete && img.naturalWidth) {
      paint(img);
    } else {
      img.onload = function () { paint(img); };
      paintGrid(ctx, W, H);
    }
  }
  function go(d) {
    var n = S.i + d;
    if (n < 0 || n >= S.pages.length) return;
    S.i = n; redraw(); label();
  }
  function addPage() {
    if (S.pages.length >= MAX_PAGES) return toast("الحد " + MAX_PAGES + " صفحات");
    S.pages.push(newPage(1200, PH));
    S.i = S.pages.length - 1;
    redraw(); label(); autosave();
  }
  function delPage() {
    if (S.pages.length <= 1) return toast("لازم تفضل صفحة واحدة على الأقل");
    if (!confirm("حذف هذه الصفحة؟")) return;
    S.pages.splice(S.i, 1);
    S.i = Math.max(0, S.i - 1);
    redraw(); label(); autosave();
  }
  function label() { el.pageLabel.textContent = "صفحة " + (S.i + 1) + " / " + S.pages.length; }

  /* ---------- الرسم ---------- */
  function pos(ev) {
    var r = el.canvas.getBoundingClientRect();
    var sx = el.canvas.width / r.width, sy = el.canvas.height / r.height;
    return { x: (ev.clientX - r.left) * sx, y: (ev.clientY - r.top) * sy };
  }
  function bindCanvas() {
    var c = el.canvas, ctx = c.getContext("2d");
    var last = null;
    c.addEventListener("pointerdown", function (ev) {
      if (!cur()) return;
      S.drawing = true;
      try { c.setPointerCapture(ev.pointerId); } catch (e) {}
      pushUndo();
      last = pos(ev);
      drawSeg(last, last);
    });
    c.addEventListener("pointermove", function (ev) {
      if (!S.drawing) return;
      var p = pos(ev);
      drawSeg(last, p);
      last = p;
    });
    c.addEventListener("pointerup", function () {
      if (!S.drawing) return;
      S.drawing = false;
      persist();
    });
    c.addEventListener("pointercancel", function () {
      if (!S.drawing) return;
      S.drawing = false; persist();
    });
    function drawSeg(a, b) {
      S.v++;
      var ctx2 = c.getContext("2d");
      var scale = c.width / 1200;
      ctx2.save();
      ctx2.lineCap = "round";
      ctx2.lineJoin = "round";
      ctx2.lineWidth = (S.eraser ? S.width * 4 : S.width) * scale;
      ctx2.strokeStyle = S.eraser ? "#ffffff" : S.color;
      ctx2.beginPath();
      ctx2.moveTo(a.x, a.y);
      ctx2.lineTo(b.x + 0.01, b.y + 0.01);
      ctx2.stroke();
      ctx2.restore();
    }
  }
  function persist() {
    if (!cur()) return;
    // نُخزّن بنفس دقة 1200×800
    var tmp = document.createElement("canvas");
    tmp.width = 1200; tmp.height = PH;
    var x = tmp.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, 1200, PH);
    x.drawImage(el.canvas, 0, 0, 1200, PH);
    S.pages[S.i] = tmp.toDataURL("image/png");
    autosave();
  }
  function pushUndo() {
    if (!cur()) return;
    S.undo.push(cur());
    if (S.undo.length > 15) S.undo.shift();
    S.redo.length = 0;
  }
  function undo() {
    if (!S.undo.length) return;
    S.redo.push(cur());
    S.pages[S.i] = S.undo.pop();
    redraw(); autosave();
  }
  function redo() {
    if (!S.redo.length) return;
    S.undo.push(cur());
    S.pages[S.i] = S.redo.pop();
    redraw(); autosave();
  }
  function clearPage() {
    if (!cur()) return;
    if (!confirm("مسح كل محتوى الصفحة؟")) return;
    pushUndo();
    S.pages[S.i] = newPage(1200, PH);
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
  function insertPdf() {
    var inp = ce("input");
    inp.type = "file"; inp.accept = "application/pdf";
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      toast("جاري قراءة الملف…");
      loadPdfLib(function (lib) {
        var fr = new FileReader();
        fr.onload = function () {
          lib.getDocument({ data: new Uint8Array(fr.result) }).promise.then(function (doc) {
            var n = Math.min(doc.numPages, 10);
            var chain = Promise.resolve();
            for (var i = 1; i <= n; i++) {
              (function (pg) {
                chain = chain.then(function () {
                  return doc.getPage(pg).then(function (page) {
                    var vp = page.getViewport({ scale: 2 });
                    var cv = document.createElement("canvas");
                    cv.width = vp.width; cv.height = vp.height;
                    page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise.then(function () {
                      var img = cv.toDataURL("image/png");
                      pushUndo();
                      var dst = el.canvas, W = dst.width, H = dst.height;
                      var ctx = dst.getContext("2d");
                      var r = Math.min(W / vp.width, H / vp.height, 1);
                      var w2 = vp.width * r, h2 = vp.height * r;
                      ctx.drawImage(cv, (W - w2) / 2, (H - h2) / 2, w2, h2);
                      persist();
                    });
                  });
                });
              })(i);
            }
            chain.then(function () { toast("تم إدراج " + n + " صفحة من PDF"); });
          }).catch(function () { toast("تعذر قراءة ملف PDF"); });
        };
        fr.readAsArrayBuffer(f);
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
    card.appendChild(ce("h3", "", "إدراج صفحة من القرآن الكريم"));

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

    var fT = ce("label", "bp-field", "");
    var chk = ce("input"); chk.type = "checkbox"; chk.style.width = "auto";
    var span = ce("span", "", " تلوين أحكام التجويد");
    fT.appendChild(chk); fT.appendChild(span);
    card.appendChild(fT);
    var lg = ce("div", "bp-legend");
    TAJ.forEach(function (r) {
      var chip = ce("span", "bp-chip");
      var dot = ce("i"); dot.style.background = r.c;
      chip.appendChild(dot); chip.appendChild(document.createTextNode(r.n));
      lg.appendChild(chip);
    });
    card.appendChild(lg);

    var fSz = ce("label", "bp-field", "حجم الخط");
    var rng = ce("input"); rng.type = "range"; rng.min = 26; rng.max = 72; rng.value = 40;
    fSz.appendChild(rng);
    card.appendChild(fSz);

    var acts = ce("div", "bp-actions");
    acts.appendChild(btn("إدراج في السبورة", "إدراج", function () {
      var s = surahs ? surahs[Number(sel.value)] : null;
      if (!s) return toast("اختر السورة");
      var from = Math.max(1, Number(inA.value) || 1);
      var to = Math.min(s.ayahs.length, Number(inB.value) || from);
      if (to < from) { var t = from; from = to; to = t; }
      drawAyahs(s, from, to, Number(rng.value), chk.checked);
      m.classList.remove("on");
    }));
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

  var TAJ = [
    { n: "غنة (نّ / مّ)", re: /[\u064B-\u0652]*[\u0646\u0645]\u0651/, c: "#c0392b" },
    { n: "قلقلة (ق ط ب ج د)", re: /[\u0642\u0637\u0628\u062c\u062f]\u0652/, c: "#2c5aa0" },
    { n: "مد (آ / و / ي)", re: /[\u0627\u0648\u064a]\u0653/, c: "#2f6f4f" },
    { n: "إدغام (ن ساكنة)", re: /[\u0646\u0645]\u0652\s*[\u064a\u0631\u0645\u0644\u0648\u0646]/, c: "#8e44ad" },
    { n: "ميم مشددة", re: /\u0645\u0651/, c: "#c0392b" },
    { n: "إخفاء شفوي (م قبل ب)", re: /\u0645\u0652\s*\u0628/, c: "#1f7a8c" },
    { n: "إقلاب (ن قبل ب)", re: /\u0646\u0652\s*\u0628/, c: "#d97706" },
    { n: "إظهار (ن قبل حروف الحلق)", re: /\u0646\u0652\s*[\u0621\u0647\u0639\u062d\u063a\u062e]/, c: "#4d7c0f" },
    { n: "إدغام بغنة (ن قبل ي ن م و)", re: /\u0646\u0652\s*[\u064a\u0646\u0645\u0648]/, c: "#7c3aed" },
    { n: "مد لازم", re: /[\u0627\u0648\u064a]\u0651/, c: "#0f766e" },
    { n: "مد عارض للسكون", re: /\u0627[\u064b\u064c]?$/, c: "#b45309" },
    { n: "لام شمسية", re: /\u0627\u0644[\u062a\u062b\u062f\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0644\u0646]/, c: "#9d174d" },
    { n: "لام قمرية", re: /\u0627\u0644[\u0621\u0628\u062c\u062d\u062e\u0639\u063a\u0641\u0642\u0643\u0645\u0647\u0648\u064a]/, c: "#1e40af" },
    { n: "تفخيم (خ ص ض غ ط ظ ق)", re: /[\u062e\u0635\u0636\u063a\u0637\u0638\u0642]/, c: "#57534e" }
  ];
  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; });
  }
  function tajColor(w) {
    for (var i = 0; i < TAJ.length; i++) if (TAJ[i].re.test(w)) return TAJ[i].c;
    return "#243024";
  }

  function drawAyahs(surah, from, to, size, taj) {
    S.v++; // نلغي أي إعادة رسم معلّقة
    var ctx = el.canvas.getContext("2d");
    var W = el.canvas.width, H = el.canvas.height;
    var scale = W / 1200;
    var pad = 60 * scale;
    var fs = size * scale;
    ctx.save();
    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";

    // عنوان السورة
    var y = pad + fs;
    ctx.fillStyle = "#8a6d2f";
    ctx.font = "700 " + Math.round(fs * 0.95) + "px Amiri, serif";
    ctx.fillText(surah.name, W - pad, y);
    y += fs * 1.2;
    ctx.fillStyle = "#243024";
    ctx.font = Math.round(fs) + "px Amiri, 'Scheherazade New', serif";

    var lineH = fs * 1.75;
    var maxW = W - pad * 2;

    for (var a = from; a <= to; a++) {
      var text = (surah.ayahs[a - 1] || "") + " ﴿" + toAr(a) + "﴾";
      var words = text.split(/\s+/).filter(Boolean);
      var line = [];
      var lineW = 0;
      var drawLine = function () {
        if (!line.length) return;
        if (y > H - pad) { // صفحة جديدة
          persist();      // نحفظ اللي اتكتب في الصفحة الحالية الأول
          addPage();
          ctx = el.canvas.getContext("2d");
          W = el.canvas.width; H = el.canvas.height;
          scale = W / 1200; pad = 60 * scale; fs = size * scale;
          maxW = W - pad * 2; lineH = fs * 1.75;
          ctx.save(); ctx.direction = "rtl"; ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
          ctx.font = Math.round(fs) + "px Amiri, 'Scheherazade New', serif";
          y = pad + fs;
        }
        var x = W - pad;
        for (var k = 0; k < line.length; k++) {
          var w = line[k];
          ctx.fillStyle = taj ? tajColor(w) : "#243024";
          ctx.fillText(w, x, y);
          x -= ctx.measureText(w + " ").width;
        }
        y += lineH;
        line = []; lineW = 0;
      };
      for (var i = 0; i < words.length; i++) {
        var wd = words[i];
        var wW = ctx.measureText(wd + " ").width;
        if (lineW + wW > maxW && line.length) drawLine();
        line.push(wd); lineW += wW;
      }
      drawLine();
      y += fs * 0.35;
    }
    ctx.restore();
    persist();
    toast("تم إدراج " + (to - from + 1) + " آية");
  }

  /* ---------- حفظ/فتح/تلقائي ---------- */
  function saveFile() {
    var data = { v: 1, app: "noor-board", pages: S.pages };
    var blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    var a = ce("a");
    a.href = URL.createObjectURL(blob);
    a.download = "سبورة-نور-الدين.noorboard.json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast("تم حفظ ملف السبورة");
  }
  function openFile() {
    var inp = ce("input");
    inp.type = "file"; inp.accept = ".json,application/json";
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var d = JSON.parse(fr.result);
          if (!d || !d.pages || !d.pages.length) throw new Error("bad");
          S.pages = d.pages.slice(0, MAX_PAGES);
          S.i = 0; S.undo = []; S.redo = [];
          redraw(); label(); autosave();
          toast("تم فتح ملف السبورة");
        } catch (e) { toast("الملف غير صالح"); }
      };
      fr.readAsText(f);
    });
    inp.click();
  }
  var autoT = null;
  function autosave() {
    if (autoT) return;
    autoT = setTimeout(function () {
      autoT = null;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, pages: S.pages, i: S.i }));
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
          S.pages = d.pages.slice(0, MAX_PAGES);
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
