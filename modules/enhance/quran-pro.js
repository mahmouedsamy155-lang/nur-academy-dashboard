/* ============================================================
   quran-pro.js — إضافات صفحة القرآن (موديول مستقل)
   يُحمَّل بسطر واحد في index.html:
   <script src="./modules/enhance/quran-pro.js" defer></script>
   يضيف شريط تحكم فوق صفحة #/tools/quran:
   اختيار القارئ · تلاوة الصفحة آية آية · تكرار الآية · تظليل الآية اللي بتتقرأ
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurQuranPro) return;
  window.__nurQuranPro = true;

  var ROUTE = "#/tools/quran";
  var CDN_SURAH = "https://cdn.islamic.network/quran/audio-surah/128/";
  var CDN_AYAH = "https://cdn.islamic.network/quran/audio/128/";
  var RECITERS = [
    { id: "ar.alafasy", name: "مشاري العفاسي" },
    { id: "ar.husary", name: "محمود خليل الحصري" },
    { id: "ar.husarymujawwad", name: "الحصري (مجوّد)" },
    { id: "ar.abdulbasitmurattal", name: "عبد الباسط عبد الصمد" },
    { id: "ar.minshawi", name: "محمد صديق المنشاوي" },
    { id: "ar.shaatree", name: "أبو بكر الشاطري" },
    { id: "ar.mahermuaiqly", name: "ماهر المعيقلي" },
    { id: "ar.saoodshuraym", name: "سعود الشريم" }
  ];

  var S = {
    reciter: "ar.alafasy",
    playing: false,
    repeat: false,
    idx: 0,
    queue: [],
    audio: null,
    lastSurah: 0,
    offsets: null
  };

  var el = {};
  var obs = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function onRoute() { return (location.hash || "").indexOf(ROUTE) !== -1; }
  function toast(msg) {
    var t = ce("div", "qrp-toast", msg);
    el.bar.appendChild(t);
    setTimeout(function () { t.style.opacity = "0"; }, 1500);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2100);
  }

  var CSS = [
    ".qrp-bar{position:fixed;bottom:74px;left:50%;transform:translateX(-50%);z-index:65;display:none;flex-wrap:wrap;align-items:center;gap:6px;",
    "padding:8px 10px;border-radius:999px;background:rgba(255,255,255,.97);border:1px solid #e6ddcb;",
    "box-shadow:0 10px 30px -12px rgba(119,94,59,.45);font-family:Cairo,system-ui,sans-serif;direction:rtl;max-width:min(96vw,720px)}",
    ".qrp-bar.on{display:flex}",
    ".qrp-btn{border:1px solid #e6ddcb;background:#fff;color:#2b2419;border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer;font-family:inherit}",
    ".qrp-btn:hover{background:#f7f0e2}",
    ".qrp-btn.on{background:#B78A2E;border-color:#B78A2E;color:#fff}",
    ".qrp-sel{border:1px solid #e6ddcb;background:#fff;color:#2b2419;border-radius:999px;padding:6px 8px;font-size:12px;font-family:inherit;max-width:150px}",
    ".qrp-toast{position:absolute;bottom:56px;left:50%;transform:translateX(-50%);background:#2b2419;color:#fff;padding:7px 14px;border-radius:999px;font-size:12px;transition:opacity .4s;white-space:nowrap}",
    ".qrp-hl{background:#f6e7c4 !important;border-radius:6px;box-shadow:0 0 0 2px #d9b25e inset}",
    ".qrp-now{font-size:11px;color:#6b6255;min-width:52px;text-align:center}"
  ].join("\n");

  function build() {
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);

    var bar = ce("div", "qrp-bar");
    el.bar = bar;

    var sel = ce("select", "qrp-sel");
    sel.title = "القارئ";
    sel.setAttribute("aria-label", "القارئ");
    RECITERS.forEach(function (r) {
      var o = ce("option", "", r.name);
      o.value = r.id;
      sel.appendChild(o);
    });
    sel.value = S.reciter;
    sel.addEventListener("change", function () { S.reciter = sel.value; applyReciter(); });
    el.sel = sel;
    bar.appendChild(sel);

    el.btnPlay = ce("button", "qrp-btn", "▶ تلاوة الصفحة");
    el.btnPlay.type = "button";
    el.btnPlay.addEventListener("click", togglePlay);
    bar.appendChild(el.btnPlay);

    el.btnRepeat = ce("button", "qrp-btn", "تكرار الآية");
    el.btnRepeat.type = "button";
    el.btnRepeat.addEventListener("click", function () {
      S.repeat = !S.repeat;
      el.btnRepeat.classList.toggle("on", S.repeat);
    });
    bar.appendChild(el.btnRepeat);

    el.now = ce("span", "qrp-now", "—");
    bar.appendChild(el.now);

    document.body.appendChild(bar);

    S.audio = new Audio();
    S.audio.preload = "none";
    S.audio.addEventListener("ended", next);
    S.audio.addEventListener("error", function () { toast("تعذر تحميل التلاوة"); });

    window.addEventListener("hashchange", sync);
    document.addEventListener("change", function (e) {
      if (e.target && e.target.classList && e.target.classList.contains("qr__select")) {
        setTimeout(function () { applyReciter(); }, 60);
      }
    }, true);
    setInterval(sync, 900);
    sync();
  }

  function sync() {
    var show = onRoute() && !!document.querySelector(".qr");
    el.bar.classList.toggle("on", show);
    if (!show && S.playing) stop();
  }

  function surahSelect() { return document.querySelector(".qr__select"); }
  function curSurah() { var s = surahSelect(); return s ? Number(s.value) : 1; }

  function audioEl() { return document.querySelector(".qr__audio audio"); }

  function applyReciter() {
    var a = audioEl();
    var s = curSurah();
    if (!a || !s) return;
    if (S.lastSurah === s && a.src.indexOf("/" + S.reciter + "/") !== -1) return;
    var wasPlaying = !a.paused;
    a.src = CDN_SURAH + S.reciter + "/" + s + ".mp3";
    a.load();
    S.lastSurah = s;
    if (wasPlaying) a.play().catch(function () {});
    if (S.playing) { stop(); toast("تم تغيير القارئ"); }
  }

  /* ---------- تلاوة الصفحة آية آية ---------- */
  function loadOffsets() {
    if (S.offsets) return Promise.resolve(S.offsets);
    return fetch("./quran-parts/manifest.json")
      .then(function (r) { return r.json(); })
      .then(function (m) {
        return Promise.all((m.parts || []).map(function (p) {
          return fetch("./quran-parts/" + p).then(function (r) { return r.json(); });
        }));
      })
      .then(function (lists) {
        var all = [];
        lists.forEach(function (l) { l.forEach(function (s) { all.push(s); }); });
        all.sort(function (a, b) { return a.n - b.n; });
        var off = {}, acc = 0;
        all.forEach(function (s) { off[s.n] = acc; acc += s.ayahs.length; });
        S.offsets = off;
        return off;
      })
      .catch(function () { S.offsets = {}; return {}; });
  }

  function collectQueue() {
    var spans = Array.prototype.slice.call(document.querySelectorAll(".qr__ayah"));
    var surah = curSurah();
    return spans.map(function (sp) {
      return { el: sp, ayah: Number(sp.getAttribute("data-ayah")) || 0, surah: surah };
    }).filter(function (x) { return x.ayah > 0; });
  }

  function togglePlay() { S.playing ? stop() : play(); }

  function play() {
    loadOffsets().then(function (off) {
      S.queue = collectQueue();
      if (!S.queue.length) return toast("مفيش آيات في الصفحة");
      S.playing = true;
      S.idx = 0;
      el.btnPlay.textContent = "⏸ إيقاف";
      el.btnPlay.classList.add("on");
      var a = audioEl(); if (a && !a.paused) a.pause();
      playAt(0);
    });
  }

  function playAt(i) {
    if (!S.playing) return;
    if (i >= S.queue.length) { stop(); return toast("خلصت الصفحة"); }
    S.idx = i;
    var item = S.queue[i];
    var off = (S.offsets && S.offsets[item.surah]) || 0;
    var global = off + item.ayah;
    highlight(item.el);
    el.now.textContent = "آية " + toAr(item.ayah);
    var src = CDN_AYAH + S.reciter + "/" + global + ".mp3";
    S.audio.src = src;
    S.audio.play().catch(function () {
      // المتصفح ممكن يمنع التشغيل التلقائي قبل أول لمسة — منوقفش الشريط
      toast("اضغط «تلاوة الصفحة» تاني للتشغيل");
    });
    if (item.el.scrollIntoView) item.el.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function next() {
    if (!S.playing) return;
    if (S.repeat) { S.audio.currentTime = 0; S.audio.play().catch(function () {}); return; }
    playAt(S.idx + 1);
  }

  function stop() {
    S.playing = false;
    S.audio.pause();
    el.btnPlay.textContent = "▶ تلاوة الصفحة";
    el.btnPlay.classList.remove("on");
    el.now.textContent = "—";
    clearHighlight();
  }

  function highlight(span) {
    clearHighlight();
    if (span) span.classList.add("qrp-hl");
  }
  function clearHighlight() {
    Array.prototype.forEach.call(document.querySelectorAll(".qrp-hl"), function (n) { n.classList.remove("qrp-hl"); });
  }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
