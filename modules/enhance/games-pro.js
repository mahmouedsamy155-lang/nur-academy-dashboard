/* ============================================================
   games-pro.js — وضع التسميع والتقييم فوق صفحة الألعاب
   يُحمَّل بسطر في index.html:
   <script src="./modules/enhance/games-pro.js" defer></script>
   بيضيف زر «جلسة تسميع» في صفحة #/tools/games:
   اختيار سور + عدد أسئلة + صوت + تقييم ⭐ لكل سؤال + ملخص الجلسة + سجل
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurGamesPro) return;
  window.__nurGamesPro = true;

  var ROUTE = "#/tools/games";
  var LS_LOG = "nur-games-pro-log";
  var LS_CFG = "nur-games-pro-cfg";

  var S = {
    surahs: null,
    picked: {},
    count: 5,
    qs: [],
    i: 0,
    answers: [],
    sound: true,
    started: false,
    t0: 0
  };

  var el = {};

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function onRoute() { return (location.hash || "").indexOf(ROUTE) !== -1; }
  function toAr(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var CSS = [
    ".gpx-fab{position:fixed;bottom:78px;inset-inline-start:16px;z-index:66;display:none;align-items:center;gap:6px;",
    "padding:10px 16px;border-radius:999px;background:#B78A2E;color:#fff;border:0;font-family:Cairo,system-ui,sans-serif;",
    "font-size:13px;box-shadow:0 10px 26px -10px rgba(119,94,59,.6);cursor:pointer}",
    ".gpx-fab.on{display:inline-flex}",
    ".gpx-wrap{position:fixed;inset:0;z-index:68;display:none;align-items:center;justify-content:center;background:rgba(20,26,21,.45);padding:14px;font-family:Cairo,system-ui,sans-serif;direction:rtl}",
    ".gpx-wrap.on{display:flex}",
    ".gpx-card{background:#fff;color:#2b2419;border-radius:18px;width:min(560px,100%);max-height:92vh;overflow:auto;padding:18px;box-shadow:0 24px 60px -24px rgba(0,0,0,.5)}",
    ".gpx-card h3{margin:0 0 4px;font-family:Amiri,serif;font-size:20px}",
    ".gpx-sub{font-size:12px;color:#6b6255;margin-bottom:12px}",
    ".gpx-field{display:block;margin:10px 0;font-size:13px}",
    ".gpx-field select,.gpx-field input{width:100%;margin-top:5px;padding:9px;border-radius:11px;border:1px solid #e6ddcb;font-family:inherit;font-size:13px;background:#fff;color:#2b2419}",
    ".gpx-chips{display:flex;flex-wrap:wrap;gap:6px;max-height:150px;overflow:auto;padding:6px;border:1px solid #e6ddcb;border-radius:12px;margin-top:6px}",
    ".gpx-chip{border:1px solid #e6ddcb;background:#fff;border-radius:999px;padding:5px 10px;font-size:12px;cursor:pointer;font-family:inherit;color:#2b2419}",
    ".gpx-chip.on{background:#B78A2E;border-color:#B78A2E;color:#fff}",
    ".gpx-btn{border:1px solid #e6ddcb;background:#fff;color:#2b2419;border-radius:12px;padding:9px 14px;font-size:13px;cursor:pointer;font-family:inherit}",
    ".gpx-btn.gold{background:#B78A2E;border-color:#B78A2E;color:#fff}",
    ".gpx-actions{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}",
    ".gpx-q{font-size:19px;line-height:1.7;margin:6px 0 14px;font-family:Amiri,serif}",
    ".gpx-opt{display:block;width:100%;text-align:right;border:1px solid #e6ddcb;background:#fff;color:#2b2419;border-radius:12px;padding:12px;font-size:15px;margin-bottom:8px;cursor:pointer;font-family:inherit}",
    ".gpx-opt:hover{background:#faf5ea}",
    ".gpx-opt.right{background:#e8f5e9;border-color:#7cb342}",
    ".gpx-opt.wrong{background:#fdecea;border-color:#e57373}",
    ".gpx-bar{height:8px;border-radius:999px;background:#f0e8d8;overflow:hidden;margin-bottom:10px}",
    ".gpx-bar i{display:block;height:100%;background:#B78A2E;transition:width .3s}",
    ".gpx-eval{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}",
    ".gpx-tag{font-size:12px;padding:6px 10px;border-radius:999px;background:#f6efe0;color:#6b6255}",
    ".gpx-stars{font-size:22px;letter-spacing:2px}",
    ".gpx-log{margin-top:12px;font-size:12px;color:#6b6255;max-height:130px;overflow:auto}",
    ".gpx-log li{margin-bottom:4px}"
  ].join("\n");

  /* ---------- تحميل السور ---------- */
  function loadSurahs() {
    if (S.surahs) return Promise.resolve(S.surahs);
    return fetch("./quran-parts/manifest.json").then(function (r) { return r.json(); }).then(function (m) {
      return Promise.all((m.parts || []).map(function (p) {
        return fetch("./quran-parts/" + p).then(function (r) { return r.json(); });
      }));
    }).then(function (lists) {
      var all = [];
      lists.forEach(function (l) { l.forEach(function (s) { all.push(s); }); });
      all.sort(function (a, b) { return a.n - b.n; });
      S.surahs = all;
      return all;
    });
  }

  /* ---------- بناء الأسئلة ---------- */
  function buildQuestions() {
    var pool = (S.surahs || []).filter(function (s) { return S.picked[s.n]; });
    if (!pool.length) pool = (S.surahs || []).slice(0, 20);
    var qs = [];
    for (var i = 0; i < S.count; i++) {
      var s = pool[Math.floor(Math.random() * pool.length)];
      var kind = Math.floor(Math.random() * 3);
      if (kind === 0) {
        var right = s.ayahs.length;
        var opts = new Set([right]);
        while (opts.size < 3) { var d = right + (Math.floor(Math.random() * 7) - 3); if (d > 0) opts.add(d); }
        qs.push({ q: "كم عدد آيات " + s.name + "؟", answer: toAr(right), options: shuffle(Array.from(opts).map(toAr)), surah: s.name });
      } else if (kind === 1) {
        var others = shuffle(S.surahs.filter(function (x) { return x.n !== s.n; })).slice(0, 2).map(function (x) { return x.name; });
        qs.push({ q: "أي سورة عدد آياتها " + toAr(s.ayahs.length) + "؟", answer: s.name, options: shuffle([s.name].concat(others)), surah: s.name });
      } else {
        var nxt = (S.surahs.filter(function (x) { return x.n === s.n + 1; })[0]) || S.surahs[0];
        var o2 = shuffle(S.surahs.filter(function (x) { return x.n !== nxt.n; })).slice(0, 2).map(function (x) { return x.name; });
        qs.push({ q: "ما السورة التي بعد " + s.name + "؟", answer: nxt.name, options: shuffle([nxt.name].concat(o2)), surah: s.name });
      }
    }
    return qs;
  }

  /* ---------- صوت ---------- */
  var actx = null;
  function beep(ok) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.connect(g); g.connect(actx.destination);
      o.frequency.value = ok ? 880 : 220;
      o.type = ok ? "sine" : "triangle";
      g.gain.setValueAtTime(0.12, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.25);
      o.start(); o.stop(actx.currentTime + 0.26);
    } catch (e) {}
  }

  /* ---------- الواجهة ---------- */
  function build() {
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);

    var fab = ce("button", "gpx-fab", ""); fab.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> جلسة تسميع';
    fab.type = "button";
    fab.addEventListener("click", openPanel);
    el.fab = fab;
    document.body.appendChild(fab);

    var wrap = ce("div", "gpx-wrap");
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.classList.remove("on"); });
    el.wrap = wrap;
    document.body.appendChild(wrap);

    try {
      var cfg = JSON.parse(localStorage.getItem(LS_CFG) || "{}");
      if (cfg.count) S.count = cfg.count;
      if (typeof cfg.sound === "boolean") S.sound = cfg.sound;
      if (cfg.picked) S.picked = cfg.picked;
    } catch (e) {}

    window.addEventListener("hashchange", sync);
    setInterval(sync, 900);
    sync();
  }

  function sync() {
    el.fab.classList.toggle("on", onRoute());
    if (!onRoute()) el.wrap.classList.remove("on");
  }

  function saveCfg() {
    try { localStorage.setItem(LS_CFG, JSON.stringify({ count: S.count, sound: S.sound, picked: S.picked })); } catch (e) {}
  }

  function openPanel() {
    el.wrap.innerHTML = "";
    var card = ce("div", "gpx-card");
    card.appendChild(ce("h3", "", "جلسة تسميع"));
    card.appendChild(ce("div", "gpx-sub", "اختار السور اللي عايز تسأل فيها، وعدد الأسئلة، وبعد كل سؤال قيّم الطالب."));

    var fCount = ce("label", "gpx-field", "عدد الأسئلة");
    var selCount = ce("select");
    [5, 8, 10, 15].forEach(function (n) {
      var o = ce("option", "", toAr(n) + " أسئلة");
      o.value = String(n);
      selCount.appendChild(o);
    });
    selCount.value = String(S.count);
    selCount.addEventListener("change", function () { S.count = Number(selCount.value); saveCfg(); });
    fCount.appendChild(selCount);
    card.appendChild(fCount);

    var fSound = ce("label", "gpx-field", "الصوت");
    var chk = ce("input");
    chk.type = "checkbox"; chk.checked = S.sound; chk.style.width = "auto";
    chk.addEventListener("change", function () { S.sound = chk.checked; saveCfg(); });
    fSound.appendChild(chk);
    fSound.appendChild(ce("span", "", " تشغيل صوت الإجابة"));
    card.appendChild(fSound);

    card.appendChild(ce("div", "gpx-field", "السور (سيبها فاضية = عشوائي)"));
    var chips = ce("div", "gpx-chips");
    chips.appendChild(ce("span", "gpx-tag", "جارٍ تحميل السور…"));
    card.appendChild(chips);

    var acts = ce("div", "gpx-actions");
    var start = ce("button", "gpx-btn gold", "ابدأ الجلسة");
    start.type = "button";
    start.addEventListener("click", startSession);
    acts.appendChild(start);
    acts.appendChild(ce("button", "gpx-btn", "إغلاق")).addEventListener("click", function () { el.wrap.classList.remove("on"); });
    card.appendChild(acts);

    el.wrap.appendChild(card);
    el.wrap.classList.add("on");

    loadSurahs().then(function (list) {
      chips.innerHTML = "";
      list.forEach(function (s) {
        var b = ce("button", "gpx-chip" + (S.picked[s.n] ? " on" : ""), s.n + ". " + s.name.replace("سُورَةُ ", ""));
        b.type = "button";
        b.addEventListener("click", function () {
          S.picked[s.n] = !S.picked[s.n];
          b.classList.toggle("on", !!S.picked[s.n]);
          saveCfg();
        });
        chips.appendChild(b);
      });
    }).catch(function () { chips.textContent = "تعذر تحميل السور"; });
  }

  function startSession() {
    loadSurahs().then(function () {
      S.qs = buildQuestions();
      S.i = 0; S.answers = []; S.started = true; S.t0 = Date.now();
      renderQuestion();
    });
  }

  function renderQuestion() {
    el.wrap.innerHTML = "";
    var card = ce("div", "gpx-card");
    var q = S.qs[S.i];

    var bar = ce("div", "gpx-bar");
    var fill = ce("i");
    fill.style.width = Math.round((S.i / S.qs.length) * 100) + "%";
    bar.appendChild(fill);
    card.appendChild(bar);

    card.appendChild(ce("div", "gpx-tag", "سؤال " + toAr(S.i + 1) + " من " + toAr(S.qs.length)));
    card.appendChild(ce("div", "gpx-q", q.q));

    q.options.forEach(function (opt) {
      var b = ce("button", "gpx-opt", opt);
      b.type = "button";
      b.addEventListener("click", function () { answer(b, opt); });
      card.appendChild(b);
    });
    el.wrap.appendChild(card);
  }

  function answer(btn, opt) {
    var q = S.qs[S.i];
    var ok = opt === q.answer;
    btn.classList.add(ok ? "right" : "wrong");
    if (!ok) {
      Array.prototype.forEach.call(el.wrap.querySelectorAll(".gpx-opt"), function (b) {
        if (b.textContent === q.answer) b.classList.add("right");
      });
    }
    beep(ok);
    Array.prototype.forEach.call(el.wrap.querySelectorAll(".gpx-opt"), function (b) { b.disabled = true; });
    S.answers.push({ q: q.q, ok: ok, surah: q.surah });

    var acts = ce("div", "gpx-actions");
    var next = ce("button", "gpx-btn gold", S.i + 1 < S.qs.length ? "السؤال التالي" : "النتيجة");
    next.type = "button";
    next.addEventListener("click", function () {
      S.i++;
      if (S.i < S.qs.length) renderQuestion(); else renderSummary();
    });
    acts.appendChild(next);
    el.wrap.querySelector(".gpx-card").appendChild(acts);
  }

  function renderSummary() {
    var right = S.answers.filter(function (a) { return a.ok; }).length;
    var total = S.answers.length;
    var pct = total ? Math.round((right / total) * 100) : 0;
    var stars = pct >= 90 ? "★★★" : pct >= 70 ? "★★" : pct >= 50 ? "★" : "↻";
    var label = pct >= 90 ? "ممتاز" : pct >= 70 ? "جيد جدًا" : pct >= 50 ? "جيد" : "يحتاج مراجعة";
    var mins = Math.max(1, Math.round((Date.now() - S.t0) / 60000));

    el.wrap.innerHTML = "";
    var card = ce("div", "gpx-card");
    card.appendChild(ce("h3", "", "نتيجة الجلسة"));
    card.appendChild(ce("div", "gpx-stars", stars));
    card.appendChild(ce("div", "gpx-sub", label + " — " + toAr(right) + " من " + toAr(total) + " (" + toAr(pct) + "٪) · " + toAr(mins) + " دقيقة"));

    var weak = S.answers.filter(function (a) { return !a.ok; });
    if (weak.length) {
      var ul = ce("ul", "gpx-log");
      weak.forEach(function (a) { ul.appendChild(ce("li", "", "مراجعة: " + a.q.replace(/[؟?]$/, ""))); });
      card.appendChild(ce("div", "gpx-tag", "محتاج مراجعة"));
      card.appendChild(ul);
    }

    var acts = ce("div", "gpx-actions");
    var again = ce("button", "gpx-btn gold", "جلسة جديدة");
    again.type = "button";
    again.addEventListener("click", startSession);
    acts.appendChild(again);
    var close = ce("button", "gpx-btn", "إغلاق");
    close.type = "button";
    close.addEventListener("click", function () { el.wrap.classList.remove("on"); });
    acts.appendChild(close);
    card.appendChild(acts);

    // سجل محلي
    var log = [];
    try { log = JSON.parse(localStorage.getItem(LS_LOG) || "[]"); } catch (e) {}
    log.unshift({ at: new Date().toISOString(), right: right, total: total, pct: pct, mins: mins });
    log = log.slice(0, 20);
    try { localStorage.setItem(LS_LOG, JSON.stringify(log)); } catch (e) {}

    if (log.length > 1) {
      card.appendChild(ce("div", "gpx-tag", "آخر الجلسات"));
      var ul2 = ce("ul", "gpx-log");
      log.slice(0, 6).forEach(function (r) {
        var d = new Date(r.at);
        ul2.appendChild(ce("li", "", toAr(r.pct) + "٪ — " + toAr(r.right) + "/" + toAr(r.total) + " · " + (function(x){var M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];return x.getDate()+" "+M[x.getMonth()];})(d)));
      });
      card.appendChild(ul2);
    }

    el.wrap.appendChild(card);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
