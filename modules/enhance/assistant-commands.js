/* assistant-commands.js — زرار «مساعد الأوامر» العائم (زي القديم: دايرة ذهبية تحت
   شمال) + لوحة أوامر بسيطة: «افتح صفحة الحصص»، «رواتب سبتمبر»، «ابحث عن الطالب أحمد».
   القديم: fixed bottom-20 left-4, 48px, دائري، ولوحة w=min(92vw,340px) فوقه. */
(function () {
  "use strict";
  /* على مسار السبورة الزرار العائم بيغطي ٤ ألوان من البالتة — بنرفعه ونصغّره */
  function boardShift() {
    try {
      var h = location.hash || "";
      var onBoard = h.indexOf("#/tools/whiteboard") === 0;
      var onGames = h.indexOf("#/tools/games") === 0;
      if (document.body) {
        document.body.classList.toggle("nur-on-board", onBoard);
        /* مسار الألعاب: الشبكة مالية الشاشة، فأي زرار عائم بيغطي كارت — بنخفي الزرار هنا */
        document.body.classList.toggle("nur-on-games", onGames);
      }
    } catch (e) { }
  }
  window.addEventListener("hashchange", boardShift);
  setTimeout(boardShift, 600); setTimeout(boardShift, 2500); setInterval(boardShift, 1200);

  if (window.__nurAssistantCommands) return;
  window.__nurAssistantCommands = true;

  var ROUTES = [
    { k: ["الحصص", "حصص", "الدروس", "الجدول"], h: "#/calendar", n: "الحصص" },
    { k: ["الطلاب", "طالب"], h: "#/noor/الطلاب", n: "الطلاب" },
    { k: ["المعلمين", "المعلمون", "معلم"], h: "#/noor/المعلمون", n: "المعلمون" },
    { k: ["الرواتب", "راتب", "رواتب"], h: "#/salaries", n: "الرواتب" },
    { k: ["الاشتراكات", "اشتراك"], h: "#/salaries/الاشتراكات", n: "الاشتراكات" },
    { k: ["الأكاديميات", "اكاديميات", "أكاديمية", "اكاديمية"], h: "#/academies", n: "الأكاديميات" },
    { k: ["التقارير", "تقرير"], h: "#/noor/التقارير", n: "التقارير" },
    { k: ["المتابعة", "متابعة"], h: "#/tools/follow-up", n: "تقرير المتابعة" },
    { k: ["الشهادات", "شهادة"], h: "#/tools/certificates", n: "الشهادات" },
    { k: ["السبورة", "سبورة"], h: "#/tools/whiteboard", n: "السبورة" },
    { k: ["القرآن", "قرآن", "المصحف"], h: "#/tools/quran", n: "القرآن" },
    { k: ["المهام", "مهمة", "مهام"], h: "#/tools/tasks", n: "المهام" },
    { k: ["الألعاب", "لعبة", "ألعاب"], h: "#/tools/games", n: "الألعاب" },
    { k: ["التسميع", "تسميع"], h: "#/tools/tasmi", n: "التسميع" },
    { k: ["الكتاب", "كتاب"], h: "#/tools/book", n: "الكتاب" },
    { k: ["الروابط", "روابط"], h: "#/tools/links", n: "الروابط" },
    { k: ["الإعدادات", "اعدادات", "ضبط"], h: "#/home", n: "الإعدادات" },
    { k: ["الرئيسية", "رئيسية", "البيت"], h: "#/home", n: "الرئيسية" }
  ];

  var CSS = [
    ".nur-on-board .nur-ac-btn{bottom:96px!important;left:10px!important;width:42px!important;height:42px!important}",
    ".nur-ac-btn{position:fixed;left:16px;bottom:80px;width:48px;height:48px;border-radius:999px;z-index:2147482000;",
    "display:flex;align-items:center;justify-content:center;border:0;cursor:pointer;color:#3a2f16;",
    "background:linear-gradient(135deg,#e8c968,#c9a13c);box-shadow:0 6px 18px rgba(201,161,60,.42)}",
    ".nur-ac-btn svg{width:20px;height:20px}",
    ".nur-on-games .nur-ac-btn{display:none!important}",
    ".nur-ac-pan{position:fixed;left:16px;bottom:140px;width:min(92vw,340px);z-index:2147482001;display:none;",
    "background:#fff;border:1px solid #ecdfc0;border-radius:16px;box-shadow:0 18px 44px rgba(40,32,12,.22);overflow:hidden;direction:rtl}",
    ".nur-ac-pan.on{display:block}",
    ".nur-ac-head{background:#fbf6e7;border-bottom:1px solid #eee2c6;padding:9px 12px;font-size:13px;font-weight:800;color:#5a4a22}",
    ".nur-ac-log{max-height:220px;overflow:auto;padding:10px 12px;font-size:12.5px;color:#3d3527;line-height:1.7}",
    ".nur-ac-log .u{color:#8a6d1f;font-weight:700}",
    ".nur-ac-form{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #f0e8d4;background:#fff}",
    ".nur-ac-in{flex:1;height:34px;border:1px solid #e6dcc4;border-radius:10px;padding:0 10px;font-family:inherit;font-size:13px}",
    ".nur-ac-go{height:34px;padding:0 12px;border-radius:10px;border:0;background:#c9a227;color:#fff;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer}"
  ].join("\n");

  var SP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>' +
    '<path d="M20 3v4"/><path d="M22 5h-4"/></svg>';

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  var log = null;
  function say(who, text) {
    if (!log) return;
    var row = ce("div");
    var b = ce("span", who === "u" ? "u" : "", who === "u" ? "أنت: " : "المساعد: ");
    row.appendChild(b);
    row.appendChild(document.createTextNode(text));
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function go(hash) {
    location.hash = hash;
    setTimeout(function () {
      var inp = document.querySelector('.nur-hs-search input, input[type=search]');
      return inp;
    }, 600);
  }

  function run(raw) {
    var q = (raw || "").replace(/\s+/g, " ").trim();
    if (!q) return;
    say("u", q);
    var low = q;

    /* بحث: «ابحث عن الطالب أحمد» / «دوّر على أحمد» */
    var m = low.match(/(?:ابحث|دور|دوّر)\s*(?:عن|علي|على)?\s*(?:الطالب|الطالبة)?\s*(.+)$/);
    if (m && m[1]) {
      var name = m[1].trim();
      go("#/noor/الطلاب");
      setTimeout(function () {
        var inp = document.querySelector('.nur-hs-search input') || document.querySelector('input[type=search]');
        if (inp) {
          inp.value = name;
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          say("a", "ببحث عن «" + name + "» في الطلاب.");
        } else {
          say("a", "فتحت صفحة الطلاب — اكتب «" + name + "» في خانة البحث.");
        }
      }, 900);
      return;
    }

    /* افتح صفحة X */
    var hit = null;
    for (var i = 0; i < ROUTES.length; i++) {
      var r = ROUTES[i];
      for (var j = 0; j < r.k.length; j++) if (low.indexOf(r.k[j]) > -1) { hit = r; break; }
      if (hit) break;
    }
    if (hit) {
      go(hit.h);
      say("a", "فتحت " + hit.n + ".");
      return;
    }
    say("a", "مش فاهم الأمر ده. جرّب مثلًا: «افتح صفحة الحصص»، «الرواتب»، «ابحث عن الطالب أحمد».");
  }

  function build() {
    if (document.querySelector(".nur-ac-btn")) return;
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);

    var btn = ce("button", "nur-ac-btn");
    btn.type = "button";
    btn.setAttribute("aria-label", "مساعد الأوامر");
    btn.setAttribute("title", "مساعد الأوامر");
    btn.innerHTML = SP;

    var pan = ce("div", "nur-ac-pan");
    pan.appendChild(ce("div", "nur-ac-head", "مساعد الأوامر"));
    log = ce("div", "nur-ac-log");
    pan.appendChild(log);
    var form = ce("form", "nur-ac-form");
    var inp = ce("input", "nur-ac-in");
    inp.type = "text";
    inp.placeholder = "اكتب أمرك…";
    inp.setAttribute("aria-label", "أمر");
    var gob = ce("button", "nur-ac-go", "تنفيذ");
    gob.type = "submit";
    form.appendChild(inp); form.appendChild(gob);
    pan.appendChild(form);

    form.onsubmit = function (e) {
      e.preventDefault();
      var v = inp.value; inp.value = "";
      run(v);
    };
    btn.onclick = function () {
      pan.classList.toggle("on");
      if (pan.classList.contains("on")) setTimeout(function () { try { inp.focus(); } catch (e) { } }, 60);
    };

    document.body.appendChild(pan);
    document.body.appendChild(btn);
  }

  function boot() { build(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
